from __future__ import annotations

from sqlalchemy.orm import Session

from services import recruiter_analytics


def compare_candidates(db: Session, recruiter_id: int, candidate_ids: list[int], job_id: int | None = None) -> list[dict]:
    return recruiter_analytics.get_comparison(db, recruiter_id, candidate_ids, job_id)
