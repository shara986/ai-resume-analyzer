import json
import os
import re
from typing import Any


SKILL_ALIAS = {
    "nodejs": "node.js",
    "node": "node.js",
    "js": "javascript",
    "rest": "rest api",
    "apis": "rest api",
    "powerbi": "power bi",
    "tensorflow": "tensorflow",
    "pytorch": "pytorch",
    "ml": "machine learning",
    "uiux": "ui design",
}


def _normalize_skill(skill: str) -> str:
    raw = (skill or "").strip().lower()
    raw = re.sub(r"\s+", " ", raw)
    if raw in SKILL_ALIAS:
        return SKILL_ALIAS[raw]
    return raw


def normalize_skills(skills: list[str]) -> list[str]:
    normalized = []
    seen = set()
    for s in skills:
        n = _normalize_skill(s)
        if not n or n in seen:
            continue
        seen.add(n)
        normalized.append(n)
    return normalized


def load_role_clusters() -> list[dict[str, Any]]:
    file_path = os.path.join(os.path.dirname(__file__), "role_skill_clusters.json")
    with open(file_path, "r", encoding="utf-8") as f:
        rows = json.load(f)
    payload = []
    for row in rows:
        payload.append({
            "role": row["role"],
            "skills": normalize_skills(row.get("skills", [])),
        })
    return payload


def _extract_resume_skill_hits(resume_text: str, known_skills: set[str]) -> list[str]:
    lower = (resume_text or "").lower()
    hits = []
    for skill in known_skills:
        if skill and skill in lower:
            hits.append(skill)
    return hits


def get_candidate_skill_set(
    profile_skills: list[str],
    extracted_skills_csv: str,
    resume_text: str,
) -> list[str]:
    clusters = load_role_clusters()
    known = set()
    for c in clusters:
        known.update(c["skills"])

    csv_skills = []
    if extracted_skills_csv:
        csv_skills = [x.strip() for x in extracted_skills_csv.split(",") if x.strip()]

    resume_hits = _extract_resume_skill_hits(resume_text, known)
    merged = normalize_skills((profile_skills or []) + csv_skills + resume_hits)
    return merged


def _explanation(match_percentage: int) -> str:
    if match_percentage > 80:
        return "Strong alignment with required technical competencies."
    if 60 <= match_percentage <= 80:
        return "Good foundation but improvement required in some skills."
    return "Partial alignment. Consider strengthening domain skills."


def recommend_roles(candidate_skills: list[str], top_k: int = 3) -> list[dict[str, Any]]:
    candidate_set = set(normalize_skills(candidate_skills))
    clusters = load_role_clusters()
    scored = []
    for cluster in clusters:
        role_skills = set(cluster["skills"])
        matched = sorted(candidate_set.intersection(role_skills))
        missing = sorted(role_skills.difference(candidate_set))
        pct = int(round((len(matched) / max(len(role_skills), 1)) * 100))
        scored.append({
            "recommended_role": cluster["role"],
            "match_percentage": pct,
            "explanation": _explanation(pct),
            "matched_skills": matched,
            "missing_skills": missing,
        })

    scored.sort(key=lambda x: x["match_percentage"], reverse=True)
    return scored[:top_k]


def role_breakdown_for_result(candidate_skills: list[str], role_name: str, match_percentage: int, explanation: str) -> dict[str, Any]:
    clusters = load_role_clusters()
    role_obj = next((c for c in clusters if c["role"].lower() == role_name.lower()), None)
    if not role_obj:
        return {
            "recommended_role": role_name,
            "match_percentage": match_percentage,
            "explanation": explanation,
            "matched_skills": [],
            "missing_skills": [],
        }

    cset = set(normalize_skills(candidate_skills))
    rset = set(role_obj["skills"])
    matched = sorted(cset.intersection(rset))
    missing = sorted(rset.difference(cset))
    return {
        "recommended_role": role_name,
        "match_percentage": int(match_percentage),
        "explanation": explanation,
        "matched_skills": matched,
        "missing_skills": missing,
    }
