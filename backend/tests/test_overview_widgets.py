from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from app import service
from app.body_measurements_models import BodyCircumference
from app.health_models import HealthConnectDevice, HealthConnectRecord
from app.lab_models import LabDocument, LabResult
from app.mi_fitness_models import MiFitnessCoverage, MiFitnessRecord, MiFitnessSource


TZ = ZoneInfo("Europe/Moscow")
NOW = datetime(2026, 12, 30, 21, 30, tzinfo=timezone.utc)  # 31 December in Moscow


def test_overview_empty_and_no_extra_weight_query(db, monkeypatch):
    def forbidden(*args):
        raise AssertionError("Overview must reuse program weights and skip correlation")

    monkeypatch.setattr(service, "weight_daily", forbidden)
    monkeypatch.setattr(service, "weekly_weight_pressure_correlation", forbidden)
    payload = service.overview(db, TZ, NOW)
    assert payload["circumference"] == {
        "latest_waist_cm": None, "latest_hip_cm": None, "measured_on": None,
        "waist_change_since_first_cm": None, "hip_change_since_first_cm": None, "count": 0,
    }
    assert payload["labs_review"] == {
        "unverified_documents": 0, "unverified_results": 0, "total_documents": 0,
    }
    assert payload["week_comparison"] == {
        "current_from": "2026-12-25", "current_to": "2026-12-31",
        "previous_from": "2026-12-18", "previous_to": "2026-12-24",
        "weight_avg_kg": None, "weight_prev_avg_kg": None, "weight_delta_kg": None,
        "weight_days": 0, "weight_prev_days": 0,
        "steps_avg": None, "steps_prev_avg": None, "steps_delta": None,
        "steps_days": 0, "steps_prev_days": 0,
        "sleep_avg_minutes": None, "sleep_prev_avg_minutes": None, "sleep_delta_minutes": None,
        "sleep_days": 0, "sleep_prev_days": 0,
        "workouts": 0, "workouts_prev": 0,
    }


def test_overview_partial_measurements_and_independent_lab_counts(db):
    db.add_all([
        BodyCircumference(measured_on=date(2026, 12, 29), waist_cm=95.12),
        BodyCircumference(measured_on=date(2026, 12, 1), waist_cm=99, hip_cm=110),
        BodyCircumference(measured_on=date(2026, 12, 31), hip_cm=107.46),
    ])
    for key, status, verified in [
        ("a", "complete", False), ("b", "complete", True), ("c", "queued", False)
    ]:
        db.add(LabDocument(
            id=key, storage_key=key, original_filename="fixture", file_sha256=key * 64,
            media_type="application/pdf", size_bytes=1, status=status, verified=verified,
        ))
    db.flush()
    for i, (state, deleted) in enumerate([
        ("verified", False), ("unverified", False), ("corrected", False), ("unverified", True)
    ]):
        db.add(LabResult(
            id=str(i), document_id="a", source_index=i, analyte_name="test",
            verification_status=state, deleted=deleted,
        ))
    payload = service.overview(db, TZ, NOW)
    assert payload["circumference"] == {
        "latest_waist_cm": 95.12, "latest_hip_cm": 107.46, "measured_on": "2026-12-31",
        "waist_change_since_first_cm": -3.9, "hip_change_since_first_cm": -2.5, "count": 3,
    }
    assert payload["labs_review"] == {
        "unverified_documents": 1, "unverified_results": 2, "total_documents": 2,
    }


def test_week_compares_measured_days_only_and_uses_finalized_xiaomi_steps(db, add_group, monkeypatch):
    def at(day):
        return datetime(2026, 12, day, 0, 10, tzinfo=TZ).astimezone(timezone.utc)

    for i, (day, kg) in enumerate([(18, 101), (24, 100.5), (25, 99), (25, 101), (28, 180), (31, 99.5)]):
        add_group(str(i), at(day) + timedelta(minutes=i), {"weight": (kg, "kg")})

    db.add(HealthConnectDevice(
        id="phone", label="test", status="approved", public_key_pem="test",
        public_key_fingerprint="e" * 64,
    ))
    db.add(MiFitnessSource(
        device_id="phone", enabled=True, account_fingerprint="a" * 64, activated_at=at(17),
    ))
    for i, (kind, day, seconds) in enumerate([
        ("steps", 26, 9000), ("sleep", 24, 360 * 60), ("sleep", 25, 420 * 60),
        ("exercise", 17, 60), ("exercise", 18, 60), ("exercise", 25, 60),
        ("exercise", 25, 60), ("exercise", 29, 60),
    ]):
        end = at(day)
        db.add(HealthConnectRecord(
            device_id="phone", external_record_id=str(i), data_origin="test.origin",
            record_type=kind, primary_value=seconds, end_time=end,
            start_time=end - timedelta(seconds=seconds if kind == "sleep" else 60),
        ))
    assert service.overview(db, TZ, NOW)["week_comparison"]["steps_avg"] is None
    db.add(MiFitnessCoverage(
        device_id="phone", snapshot_id="final", record_type="steps",
        account_fingerprint="a" * 64, range_start=at(17), range_end=NOW, finalised_at=NOW,
    ))
    for i, (day, count, snapshot) in enumerate([
        (17, 999, "final"), (18, 300, "final"), (25, 100, "final"), (25, 300, "final"),
        (27, 9999, "partial"), (31, 0, "final"),
    ]):
        db.add(MiFitnessRecord(
            device_id="phone", external_record_id=str(i), record_type="steps",
            snapshot_id=snapshot, account_fingerprint="a" * 64, start_time=at(day),
            end_time=at(day) + timedelta(minutes=1), primary_value=count,
        ))
    original = service._records

    def bounded(*args, start):
        assert start == date(2026, 12, 16)
        return original(*args, start=start)

    monkeypatch.setattr(service, "_records", bounded)
    assert service.overview(db, TZ, NOW)["week_comparison"] == {
        "current_from": "2026-12-25", "current_to": "2026-12-31",
        "previous_from": "2026-12-18", "previous_to": "2026-12-24",
        "weight_avg_kg": 99.75, "weight_prev_avg_kg": 100.75, "weight_delta_kg": -1,
        "weight_days": 2, "weight_prev_days": 2,
        "steps_avg": 200, "steps_prev_avg": 300, "steps_delta": -100,
        "steps_days": 2, "steps_prev_days": 1,
        "sleep_avg_minutes": 420, "sleep_prev_avg_minutes": 360, "sleep_delta_minutes": 60,
        "sleep_days": 1, "sleep_prev_days": 1,
        "workouts": 3, "workouts_prev": 1,
    }
