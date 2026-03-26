from fastapi import APIRouter, Depends, Form, UploadFile, File, Header, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
import json
import logging

from database.database import get_db
from controllers import recruiter_dashboard_controller as controller
from auth.auth_handler import decodeJWT
from services import recruiter_resume_analysis
from models import models

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/recruiter-dashboard", tags=["recruiter-dashboard"])
public_router = APIRouter(tags=["recruiter-dashboard"])


class RecruiterRegisterPayload(BaseModel):
    name: str
    email: EmailStr
    password: str
    company_name: str | None = None


class RecruiterLoginPayload(BaseModel):
    email: EmailStr
    password: str


class JobRolePayload(BaseModel):
    role_name: str
    job_description: str


class ComparePayload(BaseModel):
    resume_ids: list[int]


def get_recruiter_id(token: str) -> int:
    payload = decodeJWT(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return int(payload.get("user_id"))


def _extract_token(authorization: str | None) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization required")
    return authorization.replace("Bearer ", "")


@router.post("/auth/register")
def register(payload: RecruiterRegisterPayload, db: Session = Depends(get_db)):
    return controller.register_recruiter(db, payload.name, payload.email, payload.password, payload.company_name)


@router.post("/auth/login")
def login(payload: RecruiterLoginPayload, db: Session = Depends(get_db)):
    return controller.login_recruiter(db, payload.email, payload.password)


@router.post("/job-roles")
def create_role(
    payload: JobRolePayload,
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    role = controller.create_job_role(db, recruiter_id, payload.role_name, payload.job_description)
    return {
        "id": role.id,
        "role_name": role.role_name,
        "job_description": role.job_description,
        "created_at": role.created_at,
    }


@router.get("/job-roles")
def list_roles(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    roles = controller.list_job_roles(db, recruiter_id)
    return [
        {"id": r.id, "role_name": r.role_name, "job_description": r.job_description, "created_at": r.created_at}
        for r in roles
    ]


@router.post("/resumes/upload")
def upload_resume(
    job_role_id: int = Form(...),
    candidate_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.upload_resume(db, recruiter_id, job_role_id, candidate_name, file)


@router.get("/resumes")
def list_resumes(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.list_resumes(db, recruiter_id)


@router.get("/dashboard/summary")
def dashboard_summary(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.dashboard_summary(db, recruiter_id)


@router.post("/compare")
def compare_candidates(payload: ComparePayload, authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.compare_candidates(db, recruiter_id, payload.resume_ids)


@router.get("/analytics/score-distribution")
def analytics_score_distribution(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_score_distribution(db, recruiter_id)


@router.get("/analytics/missing-skills")
def analytics_missing_skills(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_missing_skills(db, recruiter_id)


@router.get("/analytics/monthly-trend")
def analytics_monthly_trend(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_monthly_trend(db, recruiter_id)


@router.get("/analytics/role-popularity")
def analytics_role_popularity(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_role_popularity(db, recruiter_id)


# Public alias routes (no prefix) for dashboard integration
@public_router.post("/analyze-resume")
def analyze_resume_alias(
    job_role_id: int = Form(...),
    candidate_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    """
    Analyze resume endpoint - uploads and analyzes the resume against a job role.
    Returns analysis results including ATS score, skill match, eligibility status, etc.
    """
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    
    # First upload the resume to get the file path
    resume_record = controller.upload_resume(db, recruiter_id, job_role_id, candidate_name, file)
    
    # Now analyze the resume
    try:
        # Get the job role to get the job description for analysis
        job_role = db.query(models.JobRole).filter(models.JobRole.id == job_role_id).first()
        if not job_role:
            raise HTTPException(status_code=404, detail="Job role not found")
        
        # Analyze the resume using the recruiter_resume_analysis service
        analysis_result = recruiter_resume_analysis.analyze_resume(
            file_path=resume_record["file_path"],
            job_description=job_role.job_description
        )
        
        # Update the resume record with analysis results in database
        resume_db = db.query(models.ResumeRecord).filter(models.ResumeRecord.id == resume_record["id"]).first()
        if resume_db:
            resume_db.ats_score = analysis_result.get("ats_score", 0)
            resume_db.skill_match_score = analysis_result.get("skill_match", 0)
            resume_db.experience_score = analysis_result.get("experience_score", 0)
            resume_db.eligibility_status = analysis_result.get("eligibility_status", "Unknown")
            resume_db.missing_skills = json.dumps(analysis_result.get("missing_skills", []))
            resume_db.keyword_stuffing_flag = analysis_result.get("keyword_stuffing_flag", False)
            db.commit()
        
        return {
            "id": resume_record["id"],
            "candidate_name": candidate_name,
            "ats_score": analysis_result.get("ats_score", 0),
            "skill_match_score": analysis_result.get("skill_match", 0),
            "experience_score": analysis_result.get("experience_score", 0),
            "eligibility_status": analysis_result.get("eligibility_status", "Unknown"),
            "missing_skills": analysis_result.get("missing_skills", []),
            "keyword_stuffing_flag": analysis_result.get("keyword_stuffing_flag", False),
            "recommendation": analysis_result.get("recommendation", ""),
            "risk_flags": analysis_result.get("risk_flags", []),
            "created_at": resume_record.get("created_at"),
        }
    except Exception as e:
        logger.exception("Resume analysis failed: %s", str(e))
        return {
            "id": resume_record["id"],
            "candidate_name": candidate_name,
            "ats_score": 0,
            "skill_match_score": 0,
            "experience_score": 0,
            "eligibility_status": "Analysis Failed",
            "missing_skills": [],
            "keyword_stuffing_flag": False,
            "recommendation": "Upload successful but analysis failed",
            "error": str(e),
            "created_at": resume_record.get("created_at"),
        }


@public_router.get("/dashboard-metrics")
def dashboard_metrics_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    summary = controller.dashboard_summary(db, recruiter_id)
    return {
        "total_resumes": summary.get("total_resumes", 0),
        "avg_ats": summary.get("average_ats_score", 0),
        "eligible_count": summary.get("eligible_candidates", 0),
        "top_skill_gap": summary.get("top_skill_gap", "None"),
    }


@public_router.get("/resumes")
def resumes_alias(
    recruiter_id: int | None = None,
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.list_resumes(db, recruiter_id)


@public_router.post("/compare-resumes")
def compare_resumes_alias(payload: ComparePayload, authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.compare_candidates(db, recruiter_id, payload.resume_ids)


@public_router.get("/analytics/score-distribution")
def analytics_score_distribution_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_score_distribution(db, recruiter_id)


@public_router.get("/analytics/missing-skills")
def analytics_missing_skills_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_missing_skills(db, recruiter_id)


@public_router.get("/analytics/monthly-trend")
def analytics_monthly_trend_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_monthly_trend(db, recruiter_id)


@public_router.get("/analytics/role-popularity")
def analytics_role_popularity_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    return controller.analytics_role_popularity(db, recruiter_id)


@public_router.get("/job-roles")
def job_roles_alias(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    roles = controller.list_job_roles(db, recruiter_id)
    return [
        {"id": r.id, "role_name": r.role_name, "job_description": r.job_description, "created_at": r.created_at}
        for r in roles
    ]


@public_router.post("/job-roles")
def create_job_role_alias(
    payload: JobRolePayload,
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    recruiter_id = get_recruiter_id(_extract_token(authorization))
    role = controller.create_job_role(db, recruiter_id, payload.role_name, payload.job_description)
    return {
        "id": role.id,
        "role_name": role.role_name,
        "job_description": role.job_description,
        "created_at": role.created_at,
    }
