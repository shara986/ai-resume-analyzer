from __future__ import annotations

import json
import os
import uuid
from typing import Any, Dict, List

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from auth import password_utils, auth_handler
from models import models
from services import recruiter_resume_analysis
from sqlalchemy import func


MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf"}
ALLOWED_TYPES = {"application/pdf"}


def register_recruiter(db: Session, name: str, email: str, password: str, company_name: str | None):
    existing = db.query(models.RecruiterAccount).filter(models.RecruiterAccount.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered.")

    recruiter = models.RecruiterAccount(
        name=name,
        email=email,
        password_hash=password_utils.get_password_hash(password),
        company_name=company_name,
    )
    db.add(recruiter)
    db.commit()
    db.refresh(recruiter)

    token = auth_handler.signJWT(str(recruiter.id), "recruiter")
    return {
        "access_token": token["access_token"],
        "token_type": "bearer",
        "recruiter_id": recruiter.id,
        "name": recruiter.name,
    }


def login_recruiter(db: Session, email: str, password: str):
    recruiter = db.query(models.RecruiterAccount).filter(models.RecruiterAccount.email == email).first()
    if not recruiter or not password_utils.verify_password(password, recruiter.password_hash):
        raise HTTPException(status_code=403, detail="Invalid credentials.")

    token = auth_handler.signJWT(str(recruiter.id), "recruiter")
    return {
        "access_token": token["access_token"],
        "token_type": "bearer",
        "recruiter_id": recruiter.id,
        "name": recruiter.name,
    }


def create_job_role(db: Session, recruiter_id: int, role_name: str, job_description: str):
    role = models.JobRole(
        recruiter_id=recruiter_id,
        role_name=role_name,
        job_description=job_description,
    )
    db.add(role)
    db.commit()
    db.refresh(role)
    return role


def list_job_roles(db: Session, recruiter_id: int):
    return db.query(models.JobRole).filter(models.JobRole.recruiter_id == recruiter_id).order_by(models.JobRole.created_at.desc()).all()


def _validate_upload(file: UploadFile):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed.")
    if file.content_type and file.content_type not in ALLOWED_TYPES and file.content_type != "application/octet-stream":
        raise HTTPException(status_code=400, detail="Invalid file content type.")


def upload_resume(
    db: Session,
    recruiter_id: int,
    job_role_id: int,
    candidate_name: str,
    file: UploadFile,
) -> Dict[str, Any]:
    _validate_upload(file)
    data = file.file.read()
    if len(data) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds 5MB size limit.")

    job_role = db.query(models.JobRole).filter(models.JobRole.id == job_role_id, models.JobRole.recruiter_id == recruiter_id).first()
    if not job_role:
        raise HTTPException(status_code=404, detail="Job role not found.")

    os.makedirs("uploads/recruiter_resumes", exist_ok=True)
    ext = os.path.splitext(file.filename or "")[1].lower()
    safe_name = f"{recruiter_id}_{uuid.uuid4().hex}{ext}"
    file_path = os.path.join("uploads", "recruiter_resumes", safe_name)
    with open(file_path, "wb") as out:
        out.write(data)

    analysis = recruiter_resume_analysis.analyze_resume(file_path, job_role.job_description)
    resume_record = models.ResumeRecord(
        recruiter_id=recruiter_id,
        job_role_id=job_role_id,
        candidate_name=candidate_name,
        file_path=file_path,
        ats_score=analysis.get("ats_score", 0),
        skill_match_score=analysis.get("skill_match", 0),
        experience_score=analysis.get("experience_score", 0),
        eligibility_status=analysis.get("eligibility_status", "Unknown"),
        missing_skills=json.dumps(analysis.get("missing_skills", [])),
        keyword_stuffing_flag=analysis.get("keyword_stuffing_flag", False),
    )
    db.add(resume_record)
    db.commit()
    db.refresh(resume_record)
    return {
        "id": resume_record.id,
        "candidate_name": resume_record.candidate_name,
        "role_name": job_role.role_name,
        "ats_score": resume_record.ats_score,
        "skill_match": resume_record.skill_match_score,
        "experience_score": resume_record.experience_score,
        "eligibility_status": resume_record.eligibility_status,
        "missing_skills": analysis.get("missing_skills", []),
        "keyword_stuffing_flag": analysis.get("keyword_stuffing_flag", False),
        "risk_flags": analysis.get("risk_flags", []),
        "recommendation": analysis.get("recommendation", "Review Needed"),
    }


def list_resumes(db: Session, recruiter_id: int):
    rows = (
        db.query(models.ResumeRecord, models.JobRole)
        .join(models.JobRole, models.ResumeRecord.job_role_id == models.JobRole.id)
        .filter(models.ResumeRecord.recruiter_id == recruiter_id)
        .order_by(models.ResumeRecord.ats_score.desc(), models.ResumeRecord.skill_match_score.desc(), models.ResumeRecord.experience_score.desc())
        .all()
    )
    payload = []
    for resume, role in rows:
        payload.append({
            "id": resume.id,
            "candidate_name": resume.candidate_name,
            "role_name": role.role_name,
            "ats_score": resume.ats_score,
            "skill_match_score": resume.skill_match_score,
            "experience_score": resume.experience_score,
            "eligibility_status": resume.eligibility_status,
            "missing_skills": json.loads(resume.missing_skills) if resume.missing_skills else [],
            "keyword_stuffing_flag": bool(resume.keyword_stuffing_flag),
            "analysis_date": resume.analysis_date,
        })
    return payload


def dashboard_summary(db: Session, recruiter_id: int) -> dict[str, Any]:
    resumes = db.query(models.ResumeRecord).filter(models.ResumeRecord.recruiter_id == recruiter_id).all()
    if not resumes:
        return {
            "total_resumes": 0,
            "average_ats_score": 0,
            "eligible_candidates": 0,
            "top_skill_gap": "None",
        }

    total = len(resumes)
    avg_score = sum(r.ats_score or 0 for r in resumes) / total
    eligible = sum(1 for r in resumes if (r.eligibility_status or "").lower().startswith("eligible"))

    skill_counts: dict[str, int] = {}
    for r in resumes:
        if r.missing_skills:
            try:
                skills = json.loads(r.missing_skills)
                for s in skills:
                    skill_counts[s] = skill_counts.get(s, 0) + 1
            except Exception:
                continue

    top_skill_gap = "None"
    if skill_counts:
        top_skill_gap = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[0][0]

    return {
        "total_resumes": total,
        "average_ats_score": round(avg_score, 2),
        "eligible_candidates": eligible,
        "top_skill_gap": top_skill_gap,
    }


def compare_candidates(db: Session, recruiter_id: int, resume_ids: List[int]) -> Dict[str, Any]:
    if len(resume_ids) < 2 or len(resume_ids) > 3:
        raise HTTPException(status_code=400, detail="Select 2-3 candidates for comparison.")

    rows = (
        db.query(models.ResumeRecord)
        .filter(models.ResumeRecord.recruiter_id == recruiter_id, models.ResumeRecord.id.in_(resume_ids))
        .all()
    )
    if len(rows) < 2:
        raise HTTPException(status_code=404, detail="Not enough resumes found for comparison.")

    def parse_missing(row: models.ResumeRecord) -> List[str]:
        if not row.missing_skills:
            return []
        try:
            return json.loads(row.missing_skills)
        except Exception:
            return []

    candidates = []
    for row in rows:
        candidates.append({
            "id": row.id,
            "name": row.candidate_name,
            "ats_score": row.ats_score or 0,
            "skill_match_score": row.skill_match_score or 0,
            "experience_score": row.experience_score or 0,
            "eligibility_status": row.eligibility_status or "Unknown",
            "missing_skills": parse_missing(row),
            "keyword_stuffing_flag": bool(row.keyword_stuffing_flag),
        })

    best_overall = max(candidates, key=lambda c: (c["ats_score"], c["skill_match_score"], c["experience_score"]))
    best_skill = max(candidates, key=lambda c: c["skill_match_score"])
    best_experience = max(candidates, key=lambda c: c["experience_score"])

    common_missing = set(candidates[0]["missing_skills"])
    for c in candidates[1:]:
        common_missing &= set(c["missing_skills"])

    risk_notes = []
    for c in candidates:
        if c["keyword_stuffing_flag"]:
            risk_notes.append(f"{c['name']} flagged for potential keyword stuffing.")
        if c["missing_skills"]:
            risk_notes.append(f"{c['name']} missing skills: {', '.join(c['missing_skills'][:5])}.")

    comparison_summary = f"{best_overall['name']} is strongest overall based on ATS and skill alignment."
    risk_analysis = " ".join(risk_notes) if risk_notes else "No major risk signals detected."
    recommendation = "Recommended for Interview" if best_overall["eligibility_status"] == "Highly Eligible" else "Review Needed"

    return {
        "best_overall": best_overall["name"],
        "best_skill_match": best_skill["name"],
        "best_experience": best_experience["name"],
        "comparison_summary": comparison_summary,
        "risk_analysis": risk_analysis,
        "recommendation": recommendation,
        "common_skill_gaps": sorted(common_missing),
        "candidates": candidates,
    }


def analytics_score_distribution(db: Session, recruiter_id: int) -> Dict[str, Any]:
    resumes = db.query(models.ResumeRecord.ats_score).filter(models.ResumeRecord.recruiter_id == recruiter_id).all()
    buckets = {"0-50": 0, "50-70": 0, "70-85": 0, "85-100": 0}
    for (score,) in resumes:
        val = score or 0
        if val < 50:
            buckets["0-50"] += 1
        elif val < 70:
            buckets["50-70"] += 1
        elif val < 85:
            buckets["70-85"] += 1
        else:
            buckets["85-100"] += 1
    return {"labels": list(buckets.keys()), "values": list(buckets.values())}


def analytics_missing_skills(db: Session, recruiter_id: int) -> Dict[str, Any]:
    resumes = db.query(models.ResumeRecord.missing_skills).filter(models.ResumeRecord.recruiter_id == recruiter_id).all()
    counts: Dict[str, int] = {}
    for (missing,) in resumes:
        if not missing:
            continue
        try:
            skills = json.loads(missing)
        except Exception:
            continue
        for skill in skills:
            counts[skill] = counts.get(skill, 0) + 1

    top = sorted(counts.items(), key=lambda item: item[1], reverse=True)[:5]
    return {"labels": [s for s, _ in top], "values": [c for _, c in top]}


def analytics_monthly_trend(db: Session, recruiter_id: int) -> Dict[str, Any]:
    rows = db.query(models.ResumeRecord.created_at, models.ResumeRecord.analysis_date).filter(models.ResumeRecord.recruiter_id == recruiter_id).all()
    counts: Dict[str, int] = {}
    for created_at, analysis_date in rows:
        date_val = created_at or analysis_date
        if not date_val:
            continue
        key = date_val.strftime("%Y-%m")
        counts[key] = counts.get(key, 0) + 1

    labels = sorted(counts.keys())
    return {"labels": labels, "values": [counts[l] for l in labels]}


def analytics_role_popularity(db: Session, recruiter_id: int) -> Dict[str, Any]:
    rows = (
        db.query(models.JobRole.role_name, func.count(models.ResumeRecord.id))
        .join(models.ResumeRecord, models.ResumeRecord.job_role_id == models.JobRole.id)
        .filter(models.JobRole.recruiter_id == recruiter_id)
        .group_by(models.JobRole.role_name)
        .order_by(func.count(models.ResumeRecord.id).desc())
        .all()
    )
    labels = [r[0] for r in rows]
    values = [r[1] for r in rows]
    return {"labels": labels, "values": values}
