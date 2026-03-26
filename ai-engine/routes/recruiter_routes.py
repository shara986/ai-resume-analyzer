from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.database import get_db
from models import models
from auth.dependencies import get_recruiter
from recruiter import analytics_controller, ranking_controller, comparison_controller
import json

router = APIRouter(
    prefix="/recruiter",
    tags=["recruiter"]
)


class RecruiterProfilePayload(BaseModel):
    company_name: str | None = None
    company_website: str | None = None
    designation: str | None = None


def _profile_payload(profile: models.RecruiterProfile) -> dict:
    return {
        "recruiter_id": profile.recruiter_id,
        "company_name": profile.company_name,
        "company_website": profile.company_website,
        "designation": profile.designation,
        "total_jobs_posted": profile.total_jobs_posted,
        "created_at": profile.created_at,
    }


@router.post("/profile")
def create_or_complete_recruiter_profile(
    payload: RecruiterProfilePayload,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    profile = db.query(models.RecruiterProfile).filter(models.RecruiterProfile.recruiter_id == recruiter.id).first()
    if not profile:
        profile = models.RecruiterProfile(recruiter_id=recruiter.id)
        db.add(profile)
        db.flush()

    profile.company_name = payload.company_name or profile.company_name
    profile.company_website = payload.company_website or profile.company_website
    profile.designation = payload.designation or profile.designation
    db.commit()
    db.refresh(profile)
    return {"message": "Recruiter profile saved", "profile": _profile_payload(profile)}


@router.get("/profile")
def get_recruiter_profile(
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    profile = db.query(models.RecruiterProfile).filter(models.RecruiterProfile.recruiter_id == recruiter.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Recruiter profile not found")
    return _profile_payload(profile)


@router.put("/profile")
def update_recruiter_profile(
    payload: RecruiterProfilePayload,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    profile = db.query(models.RecruiterProfile).filter(models.RecruiterProfile.recruiter_id == recruiter.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Recruiter profile not found")

    if payload.company_name is not None:
        profile.company_name = payload.company_name
    if payload.company_website is not None:
        profile.company_website = payload.company_website
    if payload.designation is not None:
        profile.designation = payload.designation

    db.commit()
    db.refresh(profile)
    return {"message": "Recruiter profile updated", "profile": _profile_payload(profile)}


@router.get("/candidates")
def list_candidates(
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter)
):
    candidates = db.query(models.User, models.CandidateProfile)\
        .join(models.CandidateProfile, models.User.id == models.CandidateProfile.candidate_id)\
        .all()

    results = []
    for user, profile in candidates:
        skills = []
        if profile.skills:
            try:
                parsed = json.loads(profile.skills)
                skills = parsed if isinstance(parsed, list) else []
            except Exception:
                skills = []

        results.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "skills": skills,
            "score": profile.last_analysis_score,
            "eligibility": profile.eligibility_status
        })

    return results


@router.get("/analytics")
def get_recruiter_analytics(
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter)
):
    return analytics_controller.get_analytics_payload(db, recruiter.id)


@router.get("/dashboard/summary")
def get_recruiter_summary(
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter)
):
    return analytics_controller.get_dashboard_metrics(db, recruiter.id)


@router.get("/ranking")
def get_candidate_rankings(
    job_id: int | None = None,
    job_role: str | None = None,
    eligibility: str | None = None,
    min_score: float | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter)
):
    return ranking_controller.get_rankings(
        db=db,
        recruiter_id=recruiter.id,
        job_id=job_id,
        job_role=job_role,
        eligibility=eligibility,
        min_score=min_score,
        start_date=start_date,
        end_date=end_date,
    )


@router.get("/candidate/{candidate_id}")
def get_candidate_detail(
    candidate_id: int,
    analysis_id: int | None = None,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    detail = ranking_controller.get_candidate_detail(db, recruiter.id, candidate_id, analysis_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Candidate detail not found.")
    return detail


@router.post("/compare")
def compare_candidates(
    payload: dict,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    candidate_ids = payload.get("candidate_ids", [])
    job_id = payload.get("job_id")
    if not isinstance(candidate_ids, list) or not candidate_ids:
        raise HTTPException(status_code=400, detail="candidate_ids must be a non-empty list.")
    return comparison_controller.compare_candidates(db, recruiter.id, candidate_ids, job_id)


@router.get("/compare/{can_id_1}/{can_id_2}")
def compare_profiles(
    can_id_1: int,
    can_id_2: int,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter)
):
    p1 = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == can_id_1).first()
    p2 = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == can_id_2).first()

    if not p1 or not p2:
        raise HTTPException(status_code=404, detail="Candidate not found")

    return {
        "candidate_1": {
            "name": db.query(models.User.name).filter(models.User.id == can_id_1).scalar(),
            "score": p1.last_analysis_score,
            "skills": p1.skills
        },
        "candidate_2": {
            "name": db.query(models.User.name).filter(models.User.id == can_id_2).scalar(),
            "score": p2.last_analysis_score,
            "skills": p2.skills
        },
        "verdict": "Candidate 1" if (p1.last_analysis_score or 0) > (p2.last_analysis_score or 0) else "Candidate 2"
    }
