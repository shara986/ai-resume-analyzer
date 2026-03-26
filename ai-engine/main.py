from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from database.database import engine
from routes import auth_routes, candidate_routes, recruiter_routes, job_routes, resume_routes, recruiter_dashboard_routes
from models import models
from resume_parser import extract_text, extract_skills
from services import analysis_service
from config import get_settings
import os
import uuid
import shutil
import sqlite3
import logging
from logging.handlers import RotatingFileHandler

# Initialize Database
models.Base.metadata.create_all(bind=engine)


def _ensure_sqlite_columns():
    db_path = os.path.join(os.path.dirname(__file__), "resume_analyzer.db")
    if not os.path.exists(db_path):
        return

    conn = sqlite3.connect(db_path)
    try:
        cur = conn.cursor()

        def table_exists(name: str) -> bool:
            cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (name,))
            return cur.fetchone() is not None

        def existing_columns(name: str) -> set[str]:
            cur.execute(f"PRAGMA table_info({name})")
            return {row[1] for row in cur.fetchall()}

        def add_column_if_missing(table: str, column_sql: str, col_name: str):
            cols = existing_columns(table)
            if col_name not in cols:
                cur.execute(f"ALTER TABLE {table} ADD COLUMN {column_sql}")

        def index_exists(table: str, index_name: str) -> bool:
            cur.execute(f"PRAGMA index_list({table})")
            return any(row[1] == index_name for row in cur.fetchall())

        def add_index_if_missing(table: str, index_name: str, columns: str):
            if not index_exists(table, index_name):
                cur.execute(f"CREATE INDEX {index_name} ON {table} ({columns})")

        if table_exists("candidate_profiles"):
            add_column_if_missing("candidate_profiles", "phone TEXT", "phone")
            add_column_if_missing("candidate_profiles", "skills TEXT DEFAULT '[]'", "skills")
            add_column_if_missing("candidate_profiles", "resume_file_path TEXT", "resume_file_path")
            add_column_if_missing("candidate_profiles", "created_at DATETIME", "created_at")
            add_column_if_missing("candidate_profiles", "updated_at DATETIME", "updated_at")

        if table_exists("recruiter_profiles"):
            add_column_if_missing("recruiter_profiles", "company_website TEXT", "company_website")
            add_column_if_missing("recruiter_profiles", "designation TEXT", "designation")
            add_column_if_missing("recruiter_profiles", "total_jobs_posted INTEGER DEFAULT 0", "total_jobs_posted")
            add_column_if_missing("recruiter_profiles", "created_at DATETIME", "created_at")

        if table_exists("resume_analyses"):
            add_column_if_missing("resume_analyses", "skill_match_score FLOAT", "skill_match_score")
            add_column_if_missing("resume_analyses", "experience_score FLOAT", "experience_score")
            add_column_if_missing("resume_analyses", "project_score FLOAT", "project_score")
            add_column_if_missing("resume_analyses", "education_score FLOAT", "education_score")
            add_column_if_missing("resume_analyses", "resume_quality_score FLOAT", "resume_quality_score")
            add_column_if_missing("resume_analyses", "keyword_stuffing_flag BOOLEAN", "keyword_stuffing_flag")
            add_column_if_missing("resume_analyses", "industry_average_score FLOAT", "industry_average_score")
            add_column_if_missing("resume_analyses", "top_candidate_score FLOAT", "top_candidate_score")
            add_column_if_missing("resume_analyses", "percentile_rank FLOAT", "percentile_rank")

        if table_exists("career_recommendations"):
            add_column_if_missing("career_recommendations", "created_at DATETIME", "created_at")

        if table_exists("interview_questions"):
            add_column_if_missing("interview_questions", "created_at DATETIME", "created_at")

        if table_exists("growth_roadmaps"):
            add_column_if_missing("growth_roadmaps", "target_role TEXT", "target_role")
            add_column_if_missing("growth_roadmaps", "timeline_plan TEXT", "timeline_plan")
            add_column_if_missing("growth_roadmaps", "created_at DATETIME", "created_at")

        if table_exists("resume_analyses"):
            add_index_if_missing("resume_analyses", "idx_resume_analyses_job_id", "job_id")
            add_index_if_missing("resume_analyses", "idx_resume_analyses_candidate_id", "candidate_id")
            add_index_if_missing("resume_analyses", "idx_resume_analyses_ats_score", "ats_score")

        if table_exists("resumes"):
            add_column_if_missing("resumes", "keyword_stuffing_flag BOOLEAN DEFAULT 0", "keyword_stuffing_flag")
            add_column_if_missing("resumes", "created_at DATETIME", "created_at")
            add_index_if_missing("resumes", "idx_resumes_job_role_id", "job_role_id")
            add_index_if_missing("resumes", "idx_resumes_recruiter_id", "recruiter_id")
            add_index_if_missing("resumes", "idx_resumes_ats_score", "ats_score")

        conn.commit()
    finally:
        conn.close()


_ensure_sqlite_columns()

settings = get_settings()

def _configure_logging():
    os.makedirs("logs", exist_ok=True)
    handler = RotatingFileHandler("logs/app.log", maxBytes=2_000_000, backupCount=3)
    formatter = logging.Formatter("%(asctime)s | %(levelname)s | %(name)s | %(message)s")
    handler.setFormatter(formatter)
    logging.basicConfig(level=getattr(logging, settings.log_level.upper(), logging.INFO), handlers=[handler])

_configure_logging()
logger = logging.getLogger("app")

app = FastAPI(title="AI Recruitment & Career Intelligence Platform")

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx"}

# CORS Middleware
origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routes
app.include_router(auth_routes.router)
app.include_router(candidate_routes.router)
app.include_router(recruiter_routes.router)
app.include_router(job_routes.router)
app.include_router(resume_routes.router)
app.include_router(recruiter_dashboard_routes.router)
app.include_router(recruiter_dashboard_routes.public_router)


@app.get("/")
def home():
    return {"message": "AI Recruitment & Career Intelligence Platform API Running"}

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    logger.warning("HTTP error: %s %s", exc.status_code, exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.detail, "type": "http_error", "status_code": exc.status_code}},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error")
    return JSONResponse(
        status_code=500,
        content={"error": {"message": "Internal server error", "type": "server_error"}},
    )


@app.post("/analyze")
async def analyze_legacy(
    file: UploadFile = File(...),
    job_description: str = Form(default="")
):
    """
    Legacy unauthenticated endpoint for static frontend compatibility.
    Returns a flat payload expected by frontend/result.js.
    """
    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/legacy_{file.filename}"

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed.")

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        if os.path.getsize(file_path) > MAX_FILE_SIZE_BYTES:
            os.remove(file_path)
            raise HTTPException(status_code=400, detail="File exceeds 5MB size limit.")

        text = extract_text(file_path)
        skills = extract_skills(text)
        results = analysis_service.analyze_resume_logic(text, skills, job_description)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)


@app.post("/analyze_v1")
async def analyze_v1():
    return {"message": "Please use /analyze or /candidate/analyze"}


@app.post("/compare")
async def compare_resumes(
    resume_a: UploadFile = File(..., alias="resume_a"),
    resume_b: UploadFile = File(..., alias="resume_b"),
):
    """
    Compare two resumes against each other.
    Returns scores and a verdict for both resumes.
    """
    import shutil
    
    os.makedirs("uploads", exist_ok=True)
    
    # Save resume A
    ext_a = os.path.splitext(resume_a.filename or "")[1].lower()
    file_path_a = f"uploads/compare_a_{uuid.uuid4().hex}{ext_a}"
    with open(file_path_a, "wb") as buffer:
        shutil.copyfileobj(resume_a.file, buffer)
    
    # Save resume B  
    ext_b = os.path.splitext(resume_b.filename or "")[1].lower()
    file_path_b = f"uploads/compare_b_{uuid.uuid4().hex}{ext_b}"
    with open(file_path_b, "wb") as buffer:
        shutil.copyfileobj(resume_b.file, buffer)
    
    try:
        # Extract text from both resumes
        text_a = extract_text(file_path_a)
        text_b = extract_text(file_path_b)
        
        # Extract skills from both resumes
        skills_a = extract_skills(text_a)
        skills_b = extract_skills(text_b)
        
        # Simple scoring based on resume quality and skills
        # In a real implementation, this would be more sophisticated
        
        def calculate_score(text: str, skills: list) -> int:
            word_count = len(text.split())
            # Base score on word count (longer resumes get higher scores)
            base = min(100, max(30, word_count // 10))
            # Bonus for skills found
            skill_bonus = min(30, len(skills) * 5)
            return min(100, base + skill_bonus)
        
        score_a = calculate_score(text_a, skills_a)
        score_b = calculate_score(text_b, skills_b)
        
        # Determine winner
        if score_a > score_b:
            winner = "resume_a"
            reason = f"Candidate A has a higher score ({score_a} vs {score_b}) with {len(skills_a)} identified skills."
        elif score_b > score_a:
            winner = "resume_b"
            reason = f"Candidate B has a higher score ({score_b} vs {score_a}) with {len(skills_b)} identified skills."
        else:
            winner = "tie"
            reason = "Both candidates have equal scores. Further manual review recommended."
        
        return {
            "resume_a": {
                "score": score_a,
                "skills": skills_a[:10],  # Top 10 skills
                "word_count": len(text_a.split())
            },
            "resume_b": {
                "score": score_b,
                "skills": skills_b[:10],  # Top 10 skills
                "word_count": len(text_b.split())
            },
            "verdict": {
                "winner": winner,
                "reason": reason
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")
    finally:
        # Clean up uploaded files
        if os.path.exists(file_path_a):
            os.remove(file_path_a)
        if os.path.exists(file_path_b):
            os.remove(file_path_b)
