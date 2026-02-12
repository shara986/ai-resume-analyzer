from fastapi import FastAPI, UploadFile, File, Form
import shutil

from resume_parser import extract_text, extract_skills
from ats_score import calculate_ats
from job_matcher import job_match
from skill_gap import find_skill_gap
from grammar import grammar_check

app = FastAPI()


@app.get("/")
def home():
    return {"message": "AI Resume Analyzer Running 🚀"}


@app.post("/analyze")
async def analyze_resume(
        file: UploadFile = File(...),
        job_description: str = Form(default="")
):

    file_location = file.filename

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # ✅ Extract text
    text = extract_text(file_location)

    # ✅ DEBUG PRINT (VERY IMPORTANT)
    print("\n=========== RESUME TEXT ===========\n")
    print(text)
    print("\n==================================\n")

    skills = extract_skills(text)

    ats = calculate_ats(skills)

    match_score = job_match(skills, job_description)

    gap = find_skill_gap(skills)

    grammar = grammar_check(text[:1000])  # limit for speed

    return {
        "skills_found": skills,
        "ATS_score": ats,
        "job_match_percent": match_score,
        "skill_gap": gap,
        "grammar": grammar
    }
