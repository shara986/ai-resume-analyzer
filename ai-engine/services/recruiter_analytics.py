from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from sqlalchemy import func, desc
from sqlalchemy.orm import Session

from models import models


def _parse_date(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        return datetime.strptime(value, "%Y-%m-%d")
    except Exception:
        return None


def _analysis_base(db: Session, recruiter_id: int):
    return (
        db.query(models.ResumeAnalysis, models.JobPost, models.User)
        .join(models.JobPost, models.ResumeAnalysis.job_id == models.JobPost.job_id)
        .join(models.User, models.ResumeAnalysis.candidate_id == models.User.id)
        .filter(models.JobPost.recruiter_id == recruiter_id)
    )


def _latest_analysis_subquery(db: Session, recruiter_id: int):
    return (
        db.query(
            models.ResumeAnalysis.candidate_id.label("candidate_id"),
            models.ResumeAnalysis.job_id.label("job_id"),
            func.max(models.ResumeAnalysis.created_at).label("latest_at"),
        )
        .join(models.JobPost, models.ResumeAnalysis.job_id == models.JobPost.job_id)
        .filter(models.JobPost.recruiter_id == recruiter_id)
        .group_by(models.ResumeAnalysis.candidate_id, models.ResumeAnalysis.job_id)
        .subquery()
    )


def _apply_filters(query, job_id: int | None, job_role: str | None, eligibility: str | None,
                   min_score: float | None, start_date: str | None, end_date: str | None):
    if job_id:
        query = query.filter(models.JobPost.job_id == job_id)
    elif job_role:
        query = query.filter(models.JobPost.job_title.ilike(f"%{job_role}%"))

    if eligibility:
        query = query.filter(models.ResumeAnalysis.eligibility_status == eligibility)

    if min_score is not None:
        try:
            min_score_val = float(min_score)
            query = query.filter(models.ResumeAnalysis.ats_score >= min_score_val)
        except Exception:
            pass

    start_dt = _parse_date(start_date)
    end_dt = _parse_date(end_date)
    if start_dt:
        query = query.filter(models.ResumeAnalysis.created_at >= start_dt)
    if end_dt:
        query = query.filter(models.ResumeAnalysis.created_at < end_dt + timedelta(days=1))

    return query


def get_summary_metrics(db: Session, recruiter_id: int) -> dict[str, Any]:
    total_jobs = db.query(models.JobPost).filter(models.JobPost.recruiter_id == recruiter_id).count()

    base = _analysis_base(db, recruiter_id)
    total_analyzed = base.count()

    avg_score = base.with_entities(func.avg(models.ResumeAnalysis.ats_score)).scalar() or 0
    eligible = base.filter(models.ResumeAnalysis.eligibility_status.in_(["Eligible", "Highly Eligible"])).distinct(
        models.ResumeAnalysis.candidate_id
    ).count()

    return {
        "total_jobs_posted": total_jobs,
        "total_resumes_analyzed": total_analyzed,
        "average_ats_score": round(float(avg_score), 2),
        "eligible_candidates": eligible,
    }


def get_ranked_candidates(
    db: Session,
    recruiter_id: int,
    job_id: int | None = None,
    job_role: str | None = None,
    eligibility: str | None = None,
    min_score: float | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> list[dict[str, Any]]:
    latest = _latest_analysis_subquery(db, recruiter_id)
    query = (
        db.query(models.ResumeAnalysis, models.JobPost, models.User)
        .join(latest, (models.ResumeAnalysis.candidate_id == latest.c.candidate_id) &
              (models.ResumeAnalysis.job_id == latest.c.job_id) &
              (models.ResumeAnalysis.created_at == latest.c.latest_at))
        .join(models.JobPost, models.ResumeAnalysis.job_id == models.JobPost.job_id)
        .join(models.User, models.ResumeAnalysis.candidate_id == models.User.id)
        .filter(models.JobPost.recruiter_id == recruiter_id)
    )

    query = _apply_filters(query, job_id, job_role, eligibility, min_score, start_date, end_date)

    rows = query.order_by(
        desc(models.ResumeAnalysis.ats_score),
        desc(models.ResumeAnalysis.skill_match_score),
        desc(models.ResumeAnalysis.experience_score),
        desc(models.ResumeAnalysis.created_at),
    ).all()

    payload = []
    for analysis, job, user in rows:
        payload.append({
            "analysis_id": analysis.analysis_id,
            "candidate_id": user.id,
            "candidate_name": user.name,
            "job_id": job.job_id,
            "job_role": job.job_title,
            "ats_score": float(analysis.ats_score or 0),
            "eligibility_status": analysis.eligibility_status or "Unknown",
            "skill_match_score": float(analysis.skill_match_score or 0),
            "experience_score": float(analysis.experience_score or 0),
            "created_at": analysis.created_at,
        })
    return payload


def get_score_distribution(db: Session, recruiter_id: int) -> dict[str, int]:
    scores = (
        _analysis_base(db, recruiter_id)
        .with_entities(models.ResumeAnalysis.ats_score)
        .all()
    )
    buckets = {
        "0-50": 0,
        "50-70": 0,
        "70-85": 0,
        "85-100": 0,
    }
    for (score,) in scores:
        if score is None:
            continue
        s = float(score)
        if s < 50:
            buckets["0-50"] += 1
        elif s < 70:
            buckets["50-70"] += 1
        elif s < 85:
            buckets["70-85"] += 1
        else:
            buckets["85-100"] += 1
    return buckets


def get_common_missing_skills(db: Session, recruiter_id: int, limit: int = 5) -> list[dict[str, Any]]:
    latest = (
        db.query(
            models.GrowthRoadmap.candidate_id.label("candidate_id"),
            func.max(models.GrowthRoadmap.roadmap_id).label("latest_id"),
        )
        .group_by(models.GrowthRoadmap.candidate_id)
        .subquery()
    )

    candidate_ids = (
        db.query(models.ResumeAnalysis.candidate_id)
        .join(models.JobPost, models.ResumeAnalysis.job_id == models.JobPost.job_id)
        .filter(models.JobPost.recruiter_id == recruiter_id)
        .distinct()
        .subquery()
    )

    roadmaps = (
        db.query(models.GrowthRoadmap.missing_skills)
        .join(latest, models.GrowthRoadmap.roadmap_id == latest.c.latest_id)
        .filter(models.GrowthRoadmap.candidate_id.in_(candidate_ids))
        .all()
    )

    counts: dict[str, int] = {}
    for (missing,) in roadmaps:
        if not missing:
            continue
        for skill in [s.strip() for s in missing.split(",") if s.strip()]:
            key = skill
            counts[key] = counts.get(key, 0) + 1

    ranked = sorted(counts.items(), key=lambda x: x[1], reverse=True)[:limit]
    return [{"skill": k, "count": v} for k, v in ranked]


def get_monthly_trends(db: Session, recruiter_id: int) -> list[dict[str, Any]]:
    rows = (
        _analysis_base(db, recruiter_id)
        .with_entities(
            func.strftime("%Y-%m", models.ResumeAnalysis.created_at).label("month"),
            func.count(models.ResumeAnalysis.analysis_id).label("count"),
        )
        .group_by("month")
        .order_by("month")
        .all()
    )
    return [{"month": r[0], "count": r[1]} for r in rows if r[0]]


def get_role_popularity(db: Session, recruiter_id: int) -> list[dict[str, Any]]:
    rows = (
        _analysis_base(db, recruiter_id)
        .with_entities(models.JobPost.job_title, func.count(models.ResumeAnalysis.analysis_id).label("count"))
        .group_by(models.JobPost.job_title)
        .order_by(desc("count"))
        .all()
    )
    return [{"role": r[0], "count": r[1]} for r in rows]


def get_candidate_detail(db: Session, recruiter_id: int, candidate_id: int, analysis_id: int | None = None) -> dict[str, Any] | None:
    base = _analysis_base(db, recruiter_id).filter(models.ResumeAnalysis.candidate_id == candidate_id)

    if analysis_id:
        analysis_row = base.filter(models.ResumeAnalysis.analysis_id == analysis_id).first()
    else:
        analysis_row = base.order_by(desc(models.ResumeAnalysis.created_at)).first()

    if not analysis_row:
        return None

    analysis, job, user = analysis_row
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate_id).first()

    recs = db.query(models.CareerRecommendation).filter(
        models.CareerRecommendation.candidate_id == candidate_id
    ).order_by(desc(models.CareerRecommendation.match_percentage)).all()

    latest_questions = db.query(models.InterviewQuestion).filter(
        models.InterviewQuestion.candidate_id == candidate_id
    ).order_by(desc(models.InterviewQuestion.question_id)).first()

    latest_roadmap = db.query(models.GrowthRoadmap).filter(
        models.GrowthRoadmap.candidate_id == candidate_id
    ).order_by(desc(models.GrowthRoadmap.roadmap_id)).first()

    return {
        "candidate": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
        },
        "job": {
            "job_id": job.job_id,
            "job_title": job.job_title,
        },
        "analysis": {
            "analysis_id": analysis.analysis_id,
            "ats_score": analysis.ats_score or 0,
            "eligibility_status": analysis.eligibility_status or "Unknown",
            "created_at": analysis.created_at,
            "score_breakdown": {
                "skill_match_score": analysis.skill_match_score or 0,
                "experience_score": analysis.experience_score or 0,
                "project_score": analysis.project_score or 0,
                "education_score": analysis.education_score or 0,
                "resume_quality_score": analysis.resume_quality_score or 0,
            },
        },
        "profile": {
            "education": profile.education if profile else "",
            "experience_years": profile.experience_years if profile else 0,
            "resume_file_path": profile.resume_file_path if profile else "",
            "resume_text": profile.resume_text if profile else "",
            "skills": profile.skills if profile else "[]",
        },
        "career_recommendations": [
            {
                "role": r.recommended_role,
                "match_percentage": r.match_percentage,
                "explanation": r.explanation,
            } for r in recs
        ],
        "interview_questions": {
            "technical": [] if not latest_questions else latest_questions.technical_questions,
            "behavioral": [] if not latest_questions else latest_questions.behavioral_questions,
            "scenario": [] if not latest_questions else latest_questions.scenario_questions,
        },
        "growth_roadmap": {
            "missing_skills": latest_roadmap.missing_skills.split(", ") if latest_roadmap and latest_roadmap.missing_skills else [],
            "timeline_plan": latest_roadmap.timeline_plan if latest_roadmap and latest_roadmap.timeline_plan else "",
        },
    }


def get_comparison(db: Session, recruiter_id: int, candidate_ids: list[int], job_id: int | None = None) -> list[dict[str, Any]]:
    if not candidate_ids:
        return []

    latest = _latest_analysis_subquery(db, recruiter_id)
    query = (
        db.query(models.ResumeAnalysis, models.JobPost, models.User)
        .join(latest, (models.ResumeAnalysis.candidate_id == latest.c.candidate_id) &
              (models.ResumeAnalysis.job_id == latest.c.job_id) &
              (models.ResumeAnalysis.created_at == latest.c.latest_at))
        .join(models.JobPost, models.ResumeAnalysis.job_id == models.JobPost.job_id)
        .join(models.User, models.ResumeAnalysis.candidate_id == models.User.id)
        .filter(models.JobPost.recruiter_id == recruiter_id)
        .filter(models.ResumeAnalysis.candidate_id.in_(candidate_ids))
    )

    if job_id:
        query = query.filter(models.JobPost.job_id == job_id)

    rows = query.order_by(desc(models.ResumeAnalysis.ats_score)).all()

    payload = []
    for analysis, job, user in rows:
        payload.append({
            "candidate_id": user.id,
            "candidate_name": user.name,
            "job_role": job.job_title,
            "ats_score": float(analysis.ats_score or 0),
            "skill_match_score": float(analysis.skill_match_score or 0),
            "experience_score": float(analysis.experience_score or 0),
            "project_score": float(analysis.project_score or 0),
            "education_score": float(analysis.education_score or 0),
            "resume_quality_score": float(analysis.resume_quality_score or 0),
        })
    return payload
