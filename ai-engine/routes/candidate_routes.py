from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import shutil
import os
import json
import uuid
import logging

from database.database import get_db
from models import models
from auth.dependencies import get_candidate
from services import analysis_service, recommendation_service, interview_service, growth_engine
from resume_parser import extract_text, extract_skills

router = APIRouter(
    prefix="/candidate",
    tags=["candidate"]
)
logger = logging.getLogger("candidate")

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


def _validate_upload(file: UploadFile) -> None:
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed.")
    if file.content_type and file.content_type not in ALLOWED_TYPES and file.content_type != "application/octet-stream":
        raise HTTPException(status_code=400, detail="Invalid file content type.")
    file.file.seek(0, os.SEEK_END)
    size_bytes = file.file.tell()
    file.file.seek(0)
    if size_bytes > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds 5MB size limit.")


class CandidateProfileUpdate(BaseModel):
    phone: str | None = None
    education: str | None = None
    experience_years: float | None = None
    skills: list[str] | None = None


def _skills_to_json(skills: list[str] | None) -> str:
    return json.dumps(skills or [])


def _skills_from_json(skills_raw: str | None) -> list[str]:
    if not skills_raw:
        return []
    try:
        parsed = json.loads(skills_raw)
        return parsed if isinstance(parsed, list) else []
    except Exception:
        return []


def _profile_payload(profile: models.CandidateProfile) -> dict:
    return {
        "candidate_id": profile.candidate_id,
        "phone": profile.phone,
        "education": profile.education,
        "experience_years": profile.experience_years,
        "skills": _skills_from_json(profile.skills),
        "resume_file_path": profile.resume_file_path,
        "created_at": profile.created_at,
        "updated_at": profile.updated_at,
    }


@router.post("/profile")
async def create_or_complete_candidate_profile(
    phone: str = Form(default=""),
    education: str = Form(default=""),
    experience_years: float = Form(default=0),
    skills: str = Form(default="[]"),
    resume: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    if not profile:
        profile = models.CandidateProfile(candidate_id=candidate.id)
        db.add(profile)
        db.flush()

    profile.phone = phone or None
    profile.education = education or None
    profile.experience_years = experience_years
    profile.skills = skills

    if resume:
        os.makedirs("uploads/resumes", exist_ok=True)
        safe_name = f"{candidate.id}_{uuid.uuid4().hex}_{resume.filename}"
        file_path = os.path.join("uploads", "resumes", safe_name)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(resume.file, buffer)
        profile.resume_file_path = file_path

    db.commit()
    db.refresh(profile)
    return {"message": "Candidate profile saved", "profile": _profile_payload(profile)}


@router.get("/profile")
def get_candidate_profile(
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Candidate profile not found")
    return _profile_payload(profile)


@router.put("/profile")
async def update_candidate_profile(
    phone: str = Form(default=""),
    education: str = Form(default=""),
    experience_years: float = Form(default=0),
    skills: str = Form(default="[]"),
    resume: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Candidate profile not found")

    profile.phone = phone or profile.phone
    profile.education = education or profile.education
    profile.experience_years = experience_years
    profile.skills = skills

    if resume:
        os.makedirs("uploads/resumes", exist_ok=True)
        safe_name = f"{candidate.id}_{uuid.uuid4().hex}_{resume.filename}"
        file_path = os.path.join("uploads", "resumes", safe_name)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(resume.file, buffer)
        profile.resume_file_path = file_path

    db.commit()
    db.refresh(profile)
    return {"message": "Candidate profile updated", "profile": _profile_payload(profile)}


@router.post("/analyze")
async def upload_and_analyze(
    file: UploadFile = File(...),
    job_description: str = Form(default=""),
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate)
):
    # 1. Save File
    file_path = f"uploads/{candidate.id}_{file.filename}"
    _validate_upload(file)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        # 2. Extract Text & Skills
        text = extract_text(file_path)
        skills = extract_skills(text)

        # 3. Analyze
        results = analysis_service.analyze_resume_logic(text, skills, job_description)

        # 4. Save to Database
        profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
        profile.resume_text = text
        profile.extracted_skills = ", ".join(skills)
        profile.last_analysis_score = results["ATS_score"]
        profile.eligibility_status = results["eligibility"]["status"]
        profile.skills = _skills_to_json(skills)
        profile.resume_file_path = file_path

        analysis_record = models.ResumeAnalysis(
            candidate_id=candidate.id,
            ats_score=results["ATS_score"],
            skill_match_score=results["score_breakdown"]["Skill Match"],
            experience_score=results["score_breakdown"].get("Experience", 0),
            project_score=results["score_breakdown"].get("Projects", 0),
            education_score=results["score_breakdown"].get("Education", 0),
            resume_quality_score=results["score_breakdown"].get("Formatting & Integrity", 0),
            keyword_stuffing_flag=results["keyword_stuffing"],
            benchmark_score=results["benchmark_score"],
            industry_average_score=results.get("benchmark", {}).get("industry_average_score", 0),
            top_candidate_score=results.get("benchmark", {}).get("top_candidate_score", 0),
            percentile_rank=results.get("benchmark", {}).get("percentile_rank", 0),
            eligibility_status=results["eligibility"]["status"]
        )
        db.add(analysis_record)

        recommendations = recommendation_service.get_career_recommendations(skills, results["ATS_score"])
        for rec in recommendations:
            db_rec = models.CareerRecommendation(
                candidate_id=candidate.id,
                recommended_role=rec["role"],
                match_percentage=rec["match_percentage"],
                explanation=rec["explanation"]
            )
            db.add(db_rec)

        questions = interview_service.generate_questions_for_candidate(skills, "Professional")
        db_questions = models.InterviewQuestion(
            candidate_id=candidate.id,
            job_role="Professional",
            technical_questions=json.dumps(questions["technical"]),
            behavioral_questions=json.dumps(questions["behavioral"]),
            scenario_questions=json.dumps(questions["scenario"])
        )
        db.add(db_questions)

        target_role = recommendations[0]["role"] if recommendations else "Professional"
        roadmap = growth_engine.generate_growth_roadmap(
            eligibility_status=results["eligibility"]["status"],
            ats_score=results["ATS_score"],
            target_role=target_role,
            missing_skills=results.get("skill_gap", []),
            score_breakdown={
                "skill_match_score": results["score_breakdown"].get("skills", 0),
                "experience_score": results["score_breakdown"].get("experience", 0),
                "project_score": results["score_breakdown"].get("keywords", 0),
                "education_score": results["score_breakdown"].get("education", 0),
                "resume_quality_score": results["score_breakdown"].get("grammar", 0),
            },
        )

        db_roadmap = models.GrowthRoadmap(
            candidate_id=candidate.id,
            target_role=roadmap.get("target_role"),
            missing_skills=", ".join(roadmap.get("missing_skills", [])),
            suggested_projects=json.dumps(roadmap.get("phases", {}).get("phase_2", {})),
            certifications=json.dumps(roadmap.get("phases", {}).get("phase_3", {}).get("certifications", [])),
            timeline_plan=json.dumps(roadmap),
        )
        db.add(db_roadmap)

        db.commit()
        logger.info("Candidate analysis completed: candidate=%s ats=%s", candidate.id, results["ATS_score"])

        return {
            "message": "Analysis completed successfully",
            "results": results,
            "recommendations": recommendations,
            "interview_questions": questions,
            "roadmap": roadmap
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)


@router.get("/dashboard")
def get_dashboard_data(
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate)
):
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    analyses = db.query(models.ResumeAnalysis).filter(models.ResumeAnalysis.candidate_id == candidate.id).order_by(models.ResumeAnalysis.created_at.desc()).all()
    recs = db.query(models.CareerRecommendation).filter(models.CareerRecommendation.candidate_id == candidate.id).all()
    questions = db.query(models.InterviewQuestion).filter(models.InterviewQuestion.candidate_id == candidate.id).order_by(models.InterviewQuestion.question_id.desc()).first()
    roadmap = db.query(models.GrowthRoadmap).filter(models.GrowthRoadmap.candidate_id == candidate.id).order_by(models.GrowthRoadmap.roadmap_id.desc()).first()

    roadmap_payload = None
    if roadmap and roadmap.timeline_plan:
        try:
            roadmap_payload = json.loads(roadmap.timeline_plan)
        except Exception:
            roadmap_payload = None

    return {
        "profile": profile,
        "history": analyses,
        "recommendations": recs,
        "interview_questions": {
            "technical": json.loads(questions.technical_questions) if questions else [],
            "behavioral": json.loads(questions.behavioral_questions) if questions else [],
            "scenario": json.loads(questions.scenario_questions) if questions else []
        } if questions else None,
        "roadmap": (
            roadmap_payload
            if roadmap_payload is not None
            else {
                "mode": "roadmap",
                "target_role": roadmap.target_role if roadmap else "",
                "missing_skills": roadmap.missing_skills.split(", ") if roadmap and roadmap.missing_skills else [],
                "phases": {
                    "phase_2": json.loads(roadmap.suggested_projects) if roadmap and roadmap.suggested_projects else {},
                    "phase_3": {
                        "certifications": json.loads(roadmap.certifications) if roadmap and roadmap.certifications else []
                    },
                },
            } if roadmap else None
        )
    }


@router.get("/analysis-history")
def get_analysis_history(
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate)
):
    history = db.query(models.ResumeAnalysis).filter(
        models.ResumeAnalysis.candidate_id == candidate.id
    ).order_by(models.ResumeAnalysis.created_at.desc()).all()

    response = []
    for item in history:
        job_title = "Manual Job Description"
        if item.job_id:
            job = db.query(models.JobPost).filter(models.JobPost.job_id == item.job_id).first()
            if job:
                job_title = job.job_title
        response.append({
            "analysis_id": item.analysis_id,
            "job_id": item.job_id,
            "job_title": job_title,
            "ats_score": item.ats_score,
            "eligibility_status": item.eligibility_status,
            "created_at": item.created_at,
        })
    return response
