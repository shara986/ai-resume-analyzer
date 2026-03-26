from __future__ import annotations

from sqlalchemy.orm import Session

from services import recruiter_analytics


def get_dashboard_metrics(db: Session, recruiter_id: int) -> dict:
    return recruiter_analytics.get_summary_metrics(db, recruiter_id)


def get_analytics_payload(db: Session, recruiter_id: int) -> dict:
    return {
        "score_distribution": recruiter_analytics.get_score_distribution(db, recruiter_id),
        "common_missing_skills": recruiter_analytics.get_common_missing_skills(db, recruiter_id),
        "analysis_trends": recruiter_analytics.get_monthly_trends(db, recruiter_id),
        "role_popularity": recruiter_analytics.get_role_popularity(db, recruiter_id),
    }
