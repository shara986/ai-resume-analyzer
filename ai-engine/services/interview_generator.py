import json
import os
import random
from typing import Any


def _load_question_bank() -> dict[str, Any]:
    path = os.path.join(os.path.dirname(__file__), "interview_question_bank.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def _pick_unique(items: list[str], count: int) -> list[str]:
    if not items:
        return []
    if len(items) <= count:
        return list(dict.fromkeys(items))
    return random.sample(list(dict.fromkeys(items)), count)


def _inject_skill_specific_questions(technical_pool: list[str], skills: list[str]) -> list[str]:
    skill_set = {s.lower() for s in skills}
    additions = []
    if "tensorflow" in skill_set or "pytorch" in skill_set:
        additions.append("How do you tune deep learning model hyperparameters effectively?")
    if "sql" in skill_set:
        additions.append("How would you optimize a slow SQL query on large tables?")
    if "react" in skill_set:
        additions.append("How does React virtual DOM diffing affect performance optimization?")

    merged = additions + technical_pool
    return list(dict.fromkeys(merged))


def generate_interview_questions(top_role: str, candidate_skills: list[str]) -> dict[str, Any]:
    bank = _load_question_bank()
    role = top_role if top_role in bank else "Data Analyst"
    role_questions = bank[role]

    technical_pool = role_questions.get("technical", [])
    behavioral_pool = role_questions.get("behavioral", [])
    scenario_pool = role_questions.get("scenario", [])

    technical_pool = _inject_skill_specific_questions(technical_pool, candidate_skills)

    technical = _pick_unique(technical_pool, 5)
    behavioral = _pick_unique(behavioral_pool, 3)
    scenario = _pick_unique(scenario_pool, 2)

    return {
        "job_role": role,
        "technical_questions": technical,
        "behavioral_questions": behavioral,
        "scenario_questions": scenario,
    }
