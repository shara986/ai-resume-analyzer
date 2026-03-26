from __future__ import annotations

from sqlalchemy.orm import Session

from services import recruiter_analytics


def get_rankings(
    db: Session,
    recruiter_id: int,
    job_id: int | None = None,
    job_role: str | None = None,
    eligibility: str | None = None,
    min_score: float | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> list[dict]:
    return recruiter_analytics.get_ranked_candidates(
        db=db,
        recruiter_id=recruiter_id,
        job_id=job_id,
        job_role=job_role,
        eligibility=eligibility,
        min_score=min_score,
        start_date=start_date,
        end_date=end_date,
    )


def get_candidate_detail(db: Session, recruiter_id: int, candidate_id: int, analysis_id: int | None = None) -> dict | None:
    return recruiter_analytics.get_candidate_detail(db, recruiter_id, candidate_id, analysis_id)
