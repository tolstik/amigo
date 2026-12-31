from __future__ import annotations

import json
import logging
import threading
from time import monotonic
from typing import Annotated, Literal

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from .ai_snapshot import enqueue_current_analysis
from .config import Settings, get_settings
from .data_quality import DataQualityRange, data_quality
from .db import SessionLocal, get_db
from .health_analytics import activity_series, recovery_series
from .swimming import swimming_series
from .health_ingest import (
    HealthIngestError,
    get_device_status,
    ingest_signed_batch,
    register_device,
)
from .mi_fitness_ingest import ingest_signed_mi_fitness_batch, report_signed_status
from .health_schemas import (
    BatchAcceptedResponse,
    DeviceRegistrationRequest,
    DeviceRegistrationResponse,
    DeviceStatusResponse,
    MiFitnessBatchAcceptedResponse,
    MiFitnessStatusResponse,
)


logger = logging.getLogger("amigo.health_api")
HealthRangeParam = Annotated[Literal["30d", "90d", "1y", "all"], Query()]
DataQualityRangeParam = Annotated[DataQualityRange, Query()]
public_router = APIRouter(prefix="/api/v1", tags=["health-analytics"])
ingest_router = APIRouter(prefix="/amigo-ingest/v1", tags=["health-connect-ingest"])
_ai_enqueue_lock = threading.Lock()
_ai_enqueue_running = False
_ai_enqueue_last_at: float | None = None


def _schedule_ai_enqueue_after_ingest(settings: Settings, trigger: Literal["activity", "measurement"]) -> None:
    global _ai_enqueue_running, _ai_enqueue_last_at
    if settings.ai_enabled is False:
        return
    with _ai_enqueue_lock:
        now = monotonic()
        if _ai_enqueue_running:
            return
        if _ai_enqueue_last_at is not None and now - _ai_enqueue_last_at < 30:
            return
        _ai_enqueue_running = True
        _ai_enqueue_last_at = now
    try:
        with SessionLocal() as bg_db:
            enqueue_current_analysis(bg_db, settings, trigger=trigger)
    except Exception as exc:
        logger.warning("AI enqueue after ingest failed: %s", type(exc).__name__)
    finally:
        with _ai_enqueue_lock:
            _ai_enqueue_running = False


def _raise_http(exc: HealthIngestError) -> None:
    raise HTTPException(status_code=exc.status_code, detail={"code": exc.code}) from exc


@public_router.get("/series/activity")
def get_activity_series(
    range: HealthRangeParam = "90d",
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    return activity_series(db, settings.tz, range)


@public_router.get("/series/recovery")
def get_recovery_series(
    range: HealthRangeParam = "90d",
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    return recovery_series(db, settings.tz, range)


@public_router.get("/series/swimming")
def get_swimming_series(
    range: HealthRangeParam = "90d",
    offset: Annotated[int, Query(ge=0, le=1_000_000)] = 0,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    return swimming_series(db, settings.tz, range, offset=offset)


@public_router.get("/data-quality")
def get_data_quality(
    range: DataQualityRangeParam = "30d",
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    return data_quality(db, settings.tz, range)


@ingest_router.post(
    "/devices/register",
    response_model=DeviceRegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
def post_device_registration(
    payload: DeviceRegistrationRequest,
    db: Session = Depends(get_db),
) -> DeviceRegistrationResponse:
    try:
        return register_device(db, payload)
    except HealthIngestError as exc:
        _raise_http(exc)


@ingest_router.get(
    "/devices/{device_id}/status",
    response_model=DeviceStatusResponse,
)
def get_registration_status(
    device_id: str,
    db: Session = Depends(get_db),
) -> DeviceStatusResponse:
    try:
        return get_device_status(db, device_id)
    except HealthIngestError as exc:
        _raise_http(exc)


@ingest_router.post(
    "/health-connect/batches",
    response_model=BatchAcceptedResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def post_health_connect_batch(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> BatchAcceptedResponse:
    required = _signed_headers(request)
    raw_body = await request.body()
    try:
        response = await run_in_threadpool(
            ingest_signed_batch, db, raw_body=raw_body, **required
        )
    except HealthIngestError as exc:
        # This endpoint accepts sensitive health records. Keep rejection telemetry
        # deliberately limited to the stable, non-identifying error code: never
        # log bodies, headers, device IDs, batch IDs, or validation errors.
        logger.warning("Health ingest rejected detail.code=%s", exc.code)
        _raise_http(exc)
    if settings.ai_enabled and not response.idempotent:
        record_type = json.loads(raw_body)["record_type"]
        background_tasks.add_task(
            _schedule_ai_enqueue_after_ingest,
            settings,
            "measurement" if record_type in {"sleep", "exercise"} else "activity",
        )
    return response


def _signed_headers(request: Request) -> dict[str, str]:
    headers = request.headers
    required = {
        "device_id": headers.get("x-amigo-device-id"),
        "timestamp": headers.get("x-amigo-timestamp"),
        "nonce": headers.get("x-amigo-nonce"),
        "batch_id": headers.get("x-amigo-batch-id"),
        "signature": headers.get("x-amigo-signature"),
    }
    if any(value is None for value in required.values()):
        raise HTTPException(status_code=400, detail={"code": "missing_signature_header"})
    return required  # type: ignore[return-value]


@ingest_router.post(
    "/mi-fitness/batches",
    response_model=MiFitnessBatchAcceptedResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def post_mi_fitness_batch(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> MiFitnessBatchAcceptedResponse:
    required = _signed_headers(request)
    raw_body = await request.body()
    try:
        response = await run_in_threadpool(
            ingest_signed_mi_fitness_batch, db, raw_body=raw_body, **required
        )
    except HealthIngestError as exc:
        logger.warning("Mi Fitness ingest rejected detail.code=%s", exc.code)
        _raise_http(exc)
    if settings.ai_enabled and not response.idempotent and response.coverage_published and response.changed_count > 0:
        record_type = json.loads(raw_body)["record_type"]
        background_tasks.add_task(
            _schedule_ai_enqueue_after_ingest,
            settings,
            "measurement" if record_type in {"sleep", "exercise"} else "activity",
        )
    return response


@ingest_router.post(
    "/mi-fitness/status",
    response_model=MiFitnessStatusResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def post_mi_fitness_status(
    request: Request,
    db: Session = Depends(get_db),
) -> MiFitnessStatusResponse:
    required = _signed_headers(request)
    report_id = required.pop("batch_id")
    raw_body = await request.body()
    try:
        return await run_in_threadpool(
            report_signed_status,
            db,
            report_id=report_id,
            raw_body=raw_body,
            **required,
        )
    except HealthIngestError as exc:
        logger.warning("Mi Fitness status rejected detail.code=%s", exc.code)
        _raise_http(exc)
