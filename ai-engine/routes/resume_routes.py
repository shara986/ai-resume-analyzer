from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session
import os
import uuid
import logging
import hashlib

from auth.dependencies import get_candidate
from database.database import get_db
from models import models
from services import nlp_engine, scoring_engine, career_engine, interview_generator, growth_engine, benchmark_engine, authenticity_engine
from services.cache_store import TTLCache
import json


router = APIRouter(
    prefix="/resume",
    tags=["resume"]
)
logger = logging.getLogger(__name__)
analysis_cache = TTLCache(ttl_seconds=600)

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


def _validate_resume_file(file: UploadFile, size_bytes: int) -> None:
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed.")
    if file.content_type and file.content_type not in ALLOWED_TYPES and file.content_type != "application/octet-stream":
        raise HTTPException(status_code=400, detail="Invalid file content type.")
    if size_bytes > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds 5MB size limit.")


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    data = await file.read()
    _validate_resume_file(file, len(data))

    os.makedirs("uploads/resumes", exist_ok=True)
    ext = os.path.splitext(file.filename)[1].lower()
    safe_name = f"{candidate.id}_{uuid.uuid4().hex}{ext}"
    file_path = os.path.join("uploads", "resumes", safe_name)

    try:
        with open(file_path, "wb") as out:
            out.write(data)
    except Exception as exc:
        logger.exception("Resume upload storage failed")
        raise HTTPException(status_code=500, detail=f"Unable to store file: {exc}")

    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    if not profile:
        profile = models.CandidateProfile(candidate_id=candidate.id)
        db.add(profile)

    profile.resume_file_path = file_path
    db.commit()
    logger.info("Resume uploaded: candidate=%s file=%s", candidate.id, file_path)

    return {"message": "Resume uploaded successfully", "file_path": file_path}


@router.post("/analyze")
def analyze_resume(
    job_id: int | None = Form(default=None),
    job_description: str = Form(default=""),
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    if not profile or not profile.resume_file_path:
        raise HTTPException(status_code=400, detail="Resume not uploaded. Please upload a resume first.")

    if not os.path.exists(profile.resume_file_path):
        raise HTTPException(status_code=400, detail="Uploaded resume file not found on server.")

    selected_job = None
    final_job_description = (job_description or "").strip()
    if job_id is not None:
        selected_job = db.query(models.JobPost).filter(models.JobPost.job_id == job_id).first()
        if not selected_job:
            raise HTTPException(status_code=400, detail="Invalid job selection.")
        final_job_description = selected_job.job_description or ""

    if not final_job_description:
        raise HTTPException(status_code=400, detail="Provide either a valid job selection or manual job description.")

    try:
        resume_text = nlp_engine.extract_resume_text(profile.resume_file_path)
        clean_resume = nlp_engine.preprocess_text(resume_text)
        clean_jd = nlp_engine.preprocess_text(final_job_description)

        candidate_skills = []
        if profile.skills:
            try:
                parsed_skills = json.loads(profile.skills)
                candidate_skills = parsed_skills if isinstance(parsed_skills, list) else []
            except Exception:
                candidate_skills = []

        job_required_skills = []
        required_experience = 0
        if selected_job:
            try:
                parsed_job_skills = json.loads(selected_job.required_skills) if selected_job.required_skills else []
                job_required_skills = parsed_job_skills if isinstance(parsed_job_skills, list) else []
            except Exception:
                job_required_skills = []
            required_experience = selected_job.experience_required or 0

        cache_key_raw = f"{resume_text}|{final_job_description}|{','.join(candidate_skills)}|{required_experience}|{profile.education or ''}"
        cache_key = hashlib.sha256(cache_key_raw.encode("utf-8", errors="ignore")).hexdigest()
        explainable = analysis_cache.get(cache_key)
        if not explainable:
            explainable = scoring_engine.calculate_explainable_scores(
                raw_resume_text=resume_text,
                clean_resume_text=clean_resume,
                clean_job_text=clean_jd,
                candidate_skills=candidate_skills,
                job_required_skills=job_required_skills,
                candidate_experience_years=profile.experience_years or 0,
                required_experience_years=required_experience,
                candidate_education=profile.education or "",
                job_description_text=final_job_description,
            )
            analysis_cache.set(cache_key, explainable)
        stuffing = authenticity_engine.detect_keyword_stuffing(
            resume_text,
            keywords=career_engine.normalize_skills(candidate_skills + job_required_skills),
        )
        adjusted_quality = authenticity_engine.apply_quality_penalty(
            explainable["breakdown"]["resume_quality_score"],
            stuffing["flag"],
        )
        if adjusted_quality != explainable["breakdown"]["resume_quality_score"]:
            explainable["breakdown"]["resume_quality_score"] = adjusted_quality
            ats_score = int(round(
                (0.40 * explainable["breakdown"]["skill_match_score"]) +
                (0.25 * explainable["breakdown"]["experience_score"]) +
                (0.20 * explainable["breakdown"]["project_score"]) +
                (0.10 * explainable["breakdown"]["education_score"]) +
                (0.05 * explainable["breakdown"]["resume_quality_score"])
            ))
            explainable["ats_score"] = ats_score
        else:
            ats_score = explainable["ats_score"]
        eligibility = explainable["eligibility_status"]

        extracted_skill_set = career_engine.get_candidate_skill_set(
            profile_skills=candidate_skills,
            extracted_skills_csv=profile.extracted_skills or "",
            resume_text=resume_text,
        )
        profile.extracted_skills = ", ".join(extracted_skill_set)
        profile.skills = json.dumps(extracted_skill_set)

        recommendations = career_engine.recommend_roles(extracted_skill_set, top_k=3)
        top_role = recommendations[0]["recommended_role"] if recommendations else "Data Analyst"
        generated_questions = interview_generator.generate_interview_questions(top_role, extracted_skill_set)
    except Exception as exc:
        logger.exception("Resume analysis failed")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}")

    benchmark = benchmark_engine.compute_benchmark(db, selected_job.job_id if selected_job else None, ats_score)

    analysis = models.ResumeAnalysis(
        candidate_id=candidate.id,
        job_id=selected_job.job_id if selected_job else None,
        ats_score=ats_score,
        eligibility_status=eligibility,
        skill_match_score=explainable["breakdown"]["skill_match_score"],
        experience_score=explainable["breakdown"]["experience_score"],
        project_score=explainable["breakdown"]["project_score"],
        education_score=explainable["breakdown"]["education_score"],
        resume_quality_score=explainable["breakdown"]["resume_quality_score"],
        keyword_stuffing_flag=stuffing["flag"],
        industry_average_score=benchmark["industry_average_score"],
        top_candidate_score=benchmark["top_candidate_score"],
        percentile_rank=benchmark["percentile_rank"],
    )
    db.add(analysis)

    profile.resume_text = resume_text
    profile.last_analysis_score = ats_score
    profile.eligibility_status = eligibility

    db.query(models.CareerRecommendation).filter(models.CareerRecommendation.candidate_id == candidate.id).delete(synchronize_session=False)
    for rec in recommendations:
        db.add(models.CareerRecommendation(
            candidate_id=candidate.id,
            recommended_role=rec["recommended_role"],
            match_percentage=rec["match_percentage"],
            explanation=rec["explanation"],
        ))

    db.add(models.InterviewQuestion(
        candidate_id=candidate.id,
        job_role=generated_questions["job_role"],
        technical_questions=json.dumps(generated_questions["technical_questions"]),
        behavioral_questions=json.dumps(generated_questions["behavioral_questions"]),
        scenario_questions=json.dumps(generated_questions["scenario_questions"]),
    ))

    missing_from_role = recommendations[0]["missing_skills"] if recommendations else []
    missing_from_job = []
    if job_required_skills:
        norm_job = set(career_engine.normalize_skills(job_required_skills))
        norm_cand = set(career_engine.normalize_skills(candidate_skills))
        missing_from_job = sorted(norm_job.difference(norm_cand))
    missing_skills = career_engine.normalize_skills(missing_from_role + missing_from_job)

    target_role = selected_job.job_title if selected_job else top_role
    roadmap = growth_engine.generate_growth_roadmap(
        eligibility_status=eligibility,
        ats_score=ats_score,
        target_role=target_role,
        missing_skills=missing_skills,
        score_breakdown=explainable["breakdown"],
    )

    db.add(models.GrowthRoadmap(
        candidate_id=candidate.id,
        target_role=roadmap.get("target_role"),
        missing_skills=", ".join(roadmap.get("missing_skills", [])),
        suggested_projects=json.dumps(roadmap.get("phases", {}).get("phase_2", {})),
        certifications=json.dumps(roadmap.get("phases", {}).get("phase_3", {}).get("certifications", [])),
        timeline_plan=json.dumps(roadmap),
    ))

    db.commit()
    db.refresh(analysis)
    logger.info("Resume analyzed: candidate=%s analysis_id=%s job_id=%s", candidate.id, analysis.analysis_id, analysis.job_id)

    return {
        "analysis_id": analysis.analysis_id,
        "ats_score": ats_score,
        "eligibility_status": eligibility,
        "job_id": analysis.job_id,
        "job_title": selected_job.job_title if selected_job else "Manual Job Description",
        "created_at": analysis.created_at,
        "score_breakdown": explainable["breakdown"],
        "explanations": explainable["explanations"],
        "career_recommendations": recommendations,
        "interview_questions": generated_questions,
        "growth_roadmap": roadmap,
        "keyword_stuffing_flag": stuffing["flag"],
        "benchmark": benchmark,
    }


@router.get("/result/{analysis_id}")
def get_analysis_result(
    analysis_id: int,
    db: Session = Depends(get_db),
    candidate: models.User = Depends(get_candidate),
):
    analysis = db.query(models.ResumeAnalysis).filter(models.ResumeAnalysis.analysis_id == analysis_id).first()
    if not analysis or analysis.candidate_id != candidate.id:
        raise HTTPException(status_code=404, detail="Analysis result not found.")

    job_title = "Manual Job Description"
    if analysis.job_id:
        job = db.query(models.JobPost).filter(models.JobPost.job_id == analysis.job_id).first()
        if job:
            job_title = job.job_title

    profile = db.query(models.CandidateProfile).filter(models.CandidateProfile.candidate_id == candidate.id).first()
    candidate_skill_set = career_engine.normalize_skills(
        [x.strip() for x in (profile.extracted_skills or "").split(",") if x.strip()]
    ) if profile else []

    db_recs = db.query(models.CareerRecommendation).filter(
        models.CareerRecommendation.candidate_id == candidate.id
    ).order_by(models.CareerRecommendation.match_percentage.desc()).limit(3).all()

    recommendations = [
        career_engine.role_breakdown_for_result(
            candidate_skills=candidate_skill_set,
            role_name=r.recommended_role,
            match_percentage=int(r.match_percentage or 0),
            explanation=r.explanation or "",
        )
        for r in db_recs
    ]

    latest_questions = db.query(models.InterviewQuestion).filter(
        models.InterviewQuestion.candidate_id == candidate.id
    ).order_by(models.InterviewQuestion.question_id.desc()).first()

    latest_roadmap = db.query(models.GrowthRoadmap).filter(
        models.GrowthRoadmap.candidate_id == candidate.id
    ).order_by(models.GrowthRoadmap.roadmap_id.desc()).first()

    interview_payload = {
        "job_role": latest_questions.job_role if latest_questions else "",
        "technical_questions": json.loads(latest_questions.technical_questions) if latest_questions and latest_questions.technical_questions else [],
        "behavioral_questions": json.loads(latest_questions.behavioral_questions) if latest_questions and latest_questions.behavioral_questions else [],
        "scenario_questions": json.loads(latest_questions.scenario_questions) if latest_questions and latest_questions.scenario_questions else [],
    }

    return {
        "analysis_id": analysis.analysis_id,
        "ats_score": analysis.ats_score,
        "eligibility_status": analysis.eligibility_status,
        "job_id": analysis.job_id,
        "job_title": job_title,
        "created_at": analysis.created_at,
        "keyword_stuffing_flag": analysis.keyword_stuffing_flag or False,
        "benchmark": {
            "industry_average_score": analysis.industry_average_score or 0,
            "top_candidate_score": analysis.top_candidate_score or 0,
            "percentile_rank": analysis.percentile_rank or 0,
        },
        "score_breakdown": {
            "skill_match_score": analysis.skill_match_score or 0,
            "experience_score": analysis.experience_score or 0,
            "project_score": analysis.project_score or 0,
            "education_score": analysis.education_score or 0,
            "resume_quality_score": analysis.resume_quality_score or 0,
        },
        "explanations": {
            "skill_match_score": scoring_engine.explanation_text(int(analysis.skill_match_score or 0), "skill_match"),
            "experience_score": scoring_engine.explanation_text(int(analysis.experience_score or 0), "experience"),
            "project_score": scoring_engine.explanation_text(int(analysis.project_score or 0), "projects"),
            "education_score": scoring_engine.explanation_text(int(analysis.education_score or 0), "education"),
            "resume_quality_score": scoring_engine.explanation_text(int(analysis.resume_quality_score or 0), "resume_quality"),
        },
        "career_recommendations": recommendations,
        "interview_questions": interview_payload,
        "growth_roadmap": (
            json.loads(latest_roadmap.timeline_plan) if latest_roadmap and latest_roadmap.timeline_plan else None
        ),
    }
