from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.ai_models import AiAnalysisJob, AiAnalysisResult
from app.models import JobRun
from app.worker import cleanup_operational_history


def _job(now, key, created, status):
    return AiAnalysisJob(
        request_key=key,
        snapshot_hash=key,
        snapshot={},
        source_through=now,
        prompt_version="prompt",
        model="model",
        trigger="activity",
        status=status,
        created_at=created,
    )


def test_cleanup_keeps_results_latest_jobs_and_recent_runs(db):
    now = datetime(2026, 12, 31, tzinfo=timezone.utc)
    old_run = JobRun(job_name="old", status="failed", started_at=now - timedelta(days=61))
    recent_run = JobRun(job_name="recent", status="failed", started_at=now - timedelta(days=1))
    referenced = _job(now, "referenced", now - timedelta(days=40), "failed")
    referenced_result = AiAnalysisResult(
        job_id=1,
        snapshot_hash="referenced",
        prompt_version="prompt",
        model="model",
        analysis={},
        source_through=now,
    )
    old_without_result = _job(now, "old-without-result", now - timedelta(days=40), "failed")
    latest = _job(now, "latest", now - timedelta(days=10), "pending")
    db.add_all([old_run, recent_run, referenced, old_without_result, latest])
    db.flush()
    referenced_result.job_id = referenced.id
    db.add(referenced_result)
    db.commit()

    result = cleanup_operational_history(db, now)

    assert result == {"job_runs": 1, "ai_analysis_jobs": 1}
    assert db.get(JobRun, old_run.id) is None
    assert db.get(JobRun, recent_run.id) is not None
    assert db.get(AiAnalysisJob, referenced.id) is not None
    assert db.get(AiAnalysisJob, old_without_result.id) is None
    assert db.get(AiAnalysisJob, latest.id) is not None
    assert db.get(AiAnalysisResult, referenced_result.id) is not None
