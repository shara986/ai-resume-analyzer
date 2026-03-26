import re
from typing import List, Dict
from resume_parser import extract_text, extract_skills
from scoring_service import calculate_granular_scores, determine_eligibility
from skill_gap import find_skill_gap
from suggestions import generate_suggestions, generate_ats_tips
from services import career_engine, growth_engine, benchmark_engine, authenticity_engine
from services.cache_store import TTLCache
import hashlib

def analyze_resume_logic(text: str, skills: List[str], job_description: str) -> Dict:
    cache = getattr(analyze_resume_logic, "_cache", None)
    if cache is None:
        cache = TTLCache(ttl_seconds=600)
        setattr(analyze_resume_logic, "_cache", cache)

    key_raw = f"{text}|{job_description}|{','.join(skills)}"
    cache_key = hashlib.sha256(key_raw.encode("utf-8", errors="ignore")).hexdigest()
    cached = cache.get(cache_key)
    if cached:
        return cached
    # 1. AI-Powered NLP Scoring
    scores = calculate_granular_scores(skills, job_description, text)
    
    # 2. Keyword Stuffing Detection
    stuffing = authenticity_engine.detect_keyword_stuffing(text, skills)
    keyword_stuffing = stuffing["flag"]
    
    # 4. Eligibility Hub
    status, badge, explanation = determine_eligibility(skills, job_description, scores["final_score"])
    
    # 5. Smart Content Analysis
    gap = find_skill_gap(skills)
    ai_suggestions = generate_suggestions(text, skills)
    ats_suggestions = generate_ats_tips(text, skills)

    recommendations = career_engine.recommend_roles(skills, top_k=1)
    target_role = recommendations[0]["recommended_role"] if recommendations else "Professional"
    role_missing = recommendations[0]["missing_skills"] if recommendations else []
    merged_missing = career_engine.normalize_skills(gap + role_missing)

    adjusted_grammar = authenticity_engine.apply_quality_penalty(scores["breakdown"].get("grammar", 0), stuffing["flag"])
    if scores["breakdown"].get("grammar", 0) != adjusted_grammar:
        scores["breakdown"]["grammar"] = adjusted_grammar
        scores["final_score"] = round(
            (scores["breakdown"].get("skills", 0) * 0.30) +
            (scores["breakdown"].get("experience", 0) * 0.25) +
            (scores["breakdown"].get("education", 0) * 0.15) +
            (scores["breakdown"].get("keywords", 0) * 0.10) +
            (scores["breakdown"].get("grammar", 0) * 0.20)
        )

    benchmark = benchmark_engine.compute_benchmark(db=None, job_id=None, candidate_score=scores["final_score"])
    benchmark_score = benchmark.get("industry_average_score", 70.0)

    roadmap = growth_engine.generate_growth_roadmap(
        eligibility_status=status,
        ats_score=scores["final_score"],
        target_role=target_role,
        missing_skills=merged_missing,
        score_breakdown={
            "skill_match_score": scores["breakdown"].get("skills", 0),
            "experience_score": scores["breakdown"].get("experience", 0),
            "project_score": scores["breakdown"].get("keywords", 0),
            "education_score": scores["breakdown"].get("education", 0),
            "resume_quality_score": scores["breakdown"].get("grammar", 0),
        },
    )
    
    result = {
        "skills_found": skills,
        "ATS_score": scores["final_score"],
        "score_breakdown": scores["breakdown"],
        "eligibility": {
            "status": status,
            "badge": badge,
            "explanation": explanation
        },
        "keyword_stuffing": keyword_stuffing,
        "benchmark_score": benchmark_score,
        "skill_gap": gap,
        "ai_suggestions": ai_suggestions,
        "ats_suggestions": ats_suggestions,
        "semantic_match": scores.get("semantic_similarity", 0),
        "keyword_stuffing_flag": keyword_stuffing,
        "benchmark": benchmark,
        "growth_roadmap": roadmap,
    }
    cache.set(cache_key, result)
    return result

def detect_keyword_stuffing(text: str, skills: List[str]) -> bool:
    """Check if skills are mentioned excessively without context."""
    if not skills:
        return False
        
    text_lower = text.lower()
    total_words = len(text_lower.split())
    if total_words == 0:
        return False

    stuffing_count = 0
    for skill in skills:
        # Count occurrences of exact skill
        count = len(re.findall(r'\b' + re.escape(skill.lower()) + r'\b', text_lower))
        # If a single skill takes up more than 3% of the text, flag it
        if (count / total_words) > 0.03:
            stuffing_count += 1
            
    return stuffing_count > 2 # Flag if multiple skills are over-represented
