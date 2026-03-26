from __future__ import annotations

import math
from typing import Any

from sqlalchemy import func
from sqlalchemy.orm import Session

from models import models


def _get_scores_for_job(db: Session | None, job_id: int | None):
    if db is None:
        return []
    query = db.query(models.ResumeAnalysis.ats_score)
    if job_id:
        query = query.filter(models.ResumeAnalysis.job_id == job_id)
    return [float(row[0]) for row in query.all() if row[0] is not None]


def _percentile_rank(score: float, scores: list[float]) -> float:
    if not scores:
        return 0.0
    below = sum(1 for s in scores if s < score)
    total = len(scores)
    return round((below / total) * 100, 2)


def _top_10_avg(scores: list[float]) -> float:
    if not scores:
        return 0.0
    scores_sorted = sorted(scores, reverse=True)
    top_n = max(1, int(math.ceil(len(scores_sorted) * 0.1)))
    top_scores = scores_sorted[:top_n]
    return round(sum(top_scores) / len(top_scores), 2)


def compute_benchmark(
    db: Session | None,
    job_id: int | None,
    candidate_score: float,
) -> dict[str, Any]:
    scores = _get_scores_for_job(db, job_id)

    if not scores:
        industry_avg = 70.0
        top_avg = 85.0
        percentile = 50.0
    else:
        scores_with_current = scores + [candidate_score]
        industry_avg = round(sum(scores_with_current) / len(scores_with_current), 2)
        top_avg = _top_10_avg(scores_with_current)
        percentile = _percentile_rank(candidate_score, scores_with_current)

    return {
        "industry_average_score": industry_avg,
        "top_candidate_score": top_avg,
        "percentile_rank": percentile,
    }
