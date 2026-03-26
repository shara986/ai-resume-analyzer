from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Tuple

from services import authenticity_engine
from services.nlp_engine import extract_resume_text, preprocess_text
from skills_db import SKILLS

try:
    import spacy
    from spacy.pipeline import EntityRuler
except Exception:  # pragma: no cover - optional dependency
    spacy = None
    EntityRuler = None


_NLP = None


def _load_spacy() -> Optional["spacy.language.Language"]:
    global _NLP
    if _NLP is not None:
        return _NLP
    if spacy is None:
        return None
    try:
        nlp = spacy.load("en_core_web_sm")
    except Exception:
        nlp = spacy.blank("en")

    if EntityRuler is not None:
        try:
            if "entity_ruler" not in nlp.pipe_names:
                ruler = nlp.add_pipe("entity_ruler", before="ner" if "ner" in nlp.pipe_names else None)
            else:
                ruler = nlp.get_pipe("entity_ruler")
            patterns = [{"label": "SKILL", "pattern": skill} for skill in SKILLS]
            ruler.add_patterns(patterns)
        except Exception:
            pass

    _NLP = nlp
    return _NLP


def extract_skills(text: str) -> List[str]:
    if not text:
        return []

    lowered = text.lower()
    skills = {skill for skill in SKILLS if skill in lowered}

    nlp = _load_spacy()
    if nlp is not None:
        doc = nlp(text)
        for ent in doc.ents:
            if ent.label_ == "SKILL":
                skills.add(ent.text.strip().lower())

    return sorted(skills)


def _extract_years(text: str) -> int:
    if not text:
        return 0
    matches = re.findall(r"(\d+)\+?\s*(?:years|yrs)", text.lower())
    years = [int(m) for m in matches if m.isdigit()]
    return max(years) if years else 0


def _experience_score(resume_text: str, job_text: str) -> float:
    resume_years = _extract_years(resume_text)
    required_years = _extract_years(job_text)

    if required_years > 0:
        return min(100.0, (resume_years / required_years) * 100.0)

    if resume_years > 0:
        return min(100.0, 50.0 + resume_years * 6.0)

    return 40.0


def _quality_score(resume_text: str, keyword_flag: bool) -> float:
    words = preprocess_text(resume_text).split()
    word_count = len(words)

    if word_count > 350:
        score = 85.0
    elif word_count > 220:
        score = 75.0
    elif word_count > 140:
        score = 65.0
    else:
        score = 50.0

    if keyword_flag:
        score = max(0.0, score - 8.0)

    return score


def _skill_match_score(resume_skills: List[str], job_skills: List[str]) -> float:
    if not job_skills:
        return 0.0
    resume_set = {s.lower() for s in resume_skills}
    job_set = {s.lower() for s in job_skills}
    matched = len(resume_set.intersection(job_set))
    return round((matched / max(len(job_set), 1)) * 100.0, 2)


def _eligibility_status(ats_score: float, skill_match: float, keyword_flag: bool) -> Tuple[str, List[str]]:
    risks: List[str] = []
    if keyword_flag:
        risks.append("Suspicious Resume")

    if ats_score > 80 and skill_match > 75:
        return "Highly Eligible", risks
    if ats_score >= 60:
        return "Eligible", risks
    return "Not Eligible", risks


def analyze_resume(
    file_path: str,
    job_description: str,
) -> Dict[str, Any]:
    resume_text = extract_resume_text(file_path)
    cleaned_text = preprocess_text(resume_text)

    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_description or "")

    skill_match = _skill_match_score(resume_skills, job_skills)
    experience_score = _experience_score(resume_text, job_description or "")

    stuffing = authenticity_engine.detect_keyword_stuffing(resume_text, resume_skills)
    keyword_flag = stuffing.get("flag", False)

    quality_score = _quality_score(resume_text, keyword_flag)

    ats_score = round(
        (skill_match * 0.55) +
        (experience_score * 0.25) +
        (quality_score * 0.20),
        2,
    )

    eligibility_status, risk_flags = _eligibility_status(ats_score, skill_match, keyword_flag)

    missing_skills = sorted({s for s in job_skills if s not in resume_skills})
    if missing_skills:
        risk_flags.append(f"Missing critical skills: {', '.join(missing_skills[:6])}")

    recommendation = "Recommended for Interview" if eligibility_status == "Highly Eligible" else "Review Needed"

    return {
        "resume_text": resume_text,
        "cleaned_text": cleaned_text,
        "ats_score": ats_score,
        "skill_match": round(skill_match, 2),
        "experience_score": round(experience_score, 2),
        "eligibility_status": eligibility_status,
        "missing_skills": missing_skills,
        "keyword_stuffing_flag": keyword_flag,
        "risk_flags": risk_flags,
        "recommendation": recommendation,
    }
