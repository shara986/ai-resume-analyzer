from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
import json

from database.database import get_db
from models import models
from auth.dependencies import get_recruiter, get_current_user

router = APIRouter(
    prefix="/job",
    tags=["job"]
)


class JobCreatePayload(BaseModel):
    job_title: str = Field(min_length=2, max_length=255)
    required_skills: list[str] = Field(default_factory=list)
    job_description: str = Field(min_length=10)
    experience_required: int = Field(default=0, ge=0)


@router.post("/create")
def create_job(
    payload: JobCreatePayload,
    db: Session = Depends(get_db),
    recruiter: models.User = Depends(get_recruiter),
):
    profile = db.query(models.RecruiterProfile).filter(models.RecruiterProfile.recruiter_id == recruiter.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Recruiter profile not found")

    job = models.JobPost(
        recruiter_id=recruiter.id,
        job_title=payload.job_title,
        required_skills=json.dumps(payload.required_skills),
        job_description=payload.job_description,
        experience_required=payload.experience_required,
    )
    db.add(job)
    profile.total_jobs_posted = (profile.total_jobs_posted or 0) + 1
    db.commit()
    db.refresh(job)

    return {
        "message": "Job created",
        "job": {
            "job_id": job.job_id,
            "recruiter_id": job.recruiter_id,
            "job_title": job.job_title,
            "required_skills": payload.required_skills,
            "job_description": job.job_description,
            "experience_required": job.experience_required,
            "created_at": job.created_at,
        }
    }


@router.get("/list")
def list_jobs(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    jobs = db.query(models.JobPost).order_by(models.JobPost.created_at.desc()).all()
    payload = []
    for job in jobs:
        try:
            required_skills = json.loads(job.required_skills) if job.required_skills else []
        except Exception:
            required_skills = []
        payload.append({
            "job_id": job.job_id,
            "recruiter_id": job.recruiter_id,
            "job_title": job.job_title,
            "required_skills": required_skills,
            "job_description": job.job_description,
            "experience_required": job.experience_required,
            "created_at": job.created_at,
        })
    return payload
