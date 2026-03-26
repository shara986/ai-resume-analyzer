import re
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


ACTION_VERBS = {
    "led", "built", "developed", "designed", "created", "implemented", "managed",
    "optimized", "improved", "delivered", "launched", "scaled", "automated",
    "analyzed", "engineered", "deployed", "architected", "coordinated",
}

PROJECT_KEYWORDS = {
    "project", "projects", "implemented", "developed", "built", "designed",
    "deployed", "architecture", "module", "solution", "portfolio",
}


def _tfidf_similarity(text_a: str, text_b: str) -> float:
    if not text_a or not text_b:
        return 0.0
    vec = TfidfVectorizer()
    mat = vec.fit_transform([text_a, text_b])
    return float(cosine_similarity(mat[0:1], mat[1:2])[0][0])


def _tokens(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", (text or "").lower())


def _score_skill_match(candidate_skills: list[str], job_skills: list[str], clean_resume: str, clean_jd: str) -> int:
    cand = {s.strip().lower() for s in candidate_skills if s and s.strip()}
    req = {s.strip().lower() for s in job_skills if s and s.strip()}
    if req:
        overlap = len(cand.intersection(req))
        return int(round((overlap / max(len(req), 1)) * 100))
    return int(round(_tfidf_similarity(clean_resume, clean_jd) * 100))


def _score_experience(candidate_years: float, required_years: int) -> int:
    c = max(float(candidate_years or 0), 0)
    r = max(int(required_years or 0), 0)
    if r == 0:
        return 85 if c > 0 else 65
    if c >= r:
        return 100
    return int(round((c / r) * 100))


def _score_projects(raw_resume: str, clean_resume: str, clean_jd: str) -> int:
    resume_tokens = set(_tokens(clean_resume))
    jd_tokens = [t for t in _tokens(clean_jd) if len(t) > 3]
    domain_tokens = set(jd_tokens[:30]) if jd_tokens else set()

    project_hits = sum(1 for kw in PROJECT_KEYWORDS if kw in raw_resume.lower())
    project_signal = min(100, project_hits * 14)

    if domain_tokens:
        overlap = len(resume_tokens.intersection(domain_tokens))
        domain_signal = min(100, int(round((overlap / len(domain_tokens)) * 130)))
    else:
        domain_signal = 50

    return int(round((project_signal * 0.6) + (domain_signal * 0.4)))


def _education_level(text: str) -> int:
    t = (text or "").lower()
    if any(k in t for k in ["phd", "doctorate"]):
        return 4
    if any(k in t for k in ["master", "m.tech", "mtech", "mba", "ms "]):
        return 3
    if any(k in t for k in ["bachelor", "b.tech", "btech", "be ", "bs "]):
        return 2
    if any(k in t for k in ["diploma", "associate"]):
        return 1
    return 0


def _score_education(candidate_education: str, job_description: str) -> int:
    cand = _education_level(candidate_education)
    req = _education_level(job_description)
    if req == 0:
        return 80 if cand > 0 else 55
    if cand >= req:
        return 100
    if cand == req - 1:
        return 70
    return 45


def _score_resume_quality(raw_resume: str, clean_resume: str) -> int:
    tokens = _tokens(clean_resume)
    word_count = len(tokens)

    if word_count < 150:
        length_score = 40
    elif word_count > 1400:
        length_score = 55
    elif 300 <= word_count <= 1000:
        length_score = 100
    else:
        length_score = 80

    lower_raw = raw_resume.lower()
    action_count = sum(1 for v in ACTION_VERBS if v in lower_raw)
    action_score = min(100, action_count * 12)

    section_hits = 0
    for section in ["experience", "education", "skills", "project", "summary"]:
        if section in lower_raw:
            section_hits += 1
    structure_score = min(100, section_hits * 20)

    repetition_penalty = 0
    if tokens:
        freq = Counter(tokens)
        max_ratio = max(freq.values()) / len(tokens)
        if max_ratio > 0.06:
            repetition_penalty = min(35, int((max_ratio - 0.06) * 300))

    quality = int(round(
        (length_score * 0.30) +
        (action_score * 0.30) +
        (structure_score * 0.25) +
        ((100 - repetition_penalty) * 0.15)
    ))
    return max(0, min(100, quality))


def classify_eligibility(ats_score: int) -> str:
    if ats_score > 75:
        return "Eligible"
    if 60 <= ats_score <= 75:
        return "Partially Eligible"
    return "Not Eligible"


def explanation_text(score: int, component_name: str) -> str:
    if score > 80:
        prefix = "Excellent alignment."
    elif score >= 60:
        prefix = "Moderate alignment."
    else:
        prefix = "Improvement required."

    detail_map = {
        "skill_match": "Strong alignment with required technical skills." if score > 80 else "Technical skill overlap can be improved.",
        "experience": "Experience level aligns well with role expectations." if score > 80 else "Experience depth is partially aligned.",
        "projects": "Project evidence supports the job domain." if score > 80 else "Add more domain-relevant project outcomes.",
        "education": "Education background matches role requirements." if score > 80 else "Education criteria is partially satisfied.",
        "resume_quality": "Resume structure and writing quality are strong." if score > 80 else "Improve clarity, action verbs, and consistency.",
    }
    return f"{prefix} {detail_map.get(component_name, '')}".strip()


def calculate_explainable_scores(
    raw_resume_text: str,
    clean_resume_text: str,
    clean_job_text: str,
    candidate_skills: list[str],
    job_required_skills: list[str],
    candidate_experience_years: float,
    required_experience_years: int,
    candidate_education: str,
    job_description_text: str,
) -> dict:
    skill_match = _score_skill_match(candidate_skills, job_required_skills, clean_resume_text, clean_job_text)
    experience = _score_experience(candidate_experience_years, required_experience_years)
    project = _score_projects(raw_resume_text, clean_resume_text, clean_job_text)
    education = _score_education(candidate_education, job_description_text)
    resume_quality = _score_resume_quality(raw_resume_text, clean_resume_text)

    final_ats = int(round(
        (0.40 * skill_match) +
        (0.25 * experience) +
        (0.20 * project) +
        (0.10 * education) +
        (0.05 * resume_quality)
    ))

    return {
        "ats_score": final_ats,
        "eligibility_status": classify_eligibility(final_ats),
        "breakdown": {
            "skill_match_score": skill_match,
            "experience_score": experience,
            "project_score": project,
            "education_score": education,
            "resume_quality_score": resume_quality,
        },
        "explanations": {
            "skill_match_score": explanation_text(skill_match, "skill_match"),
            "experience_score": explanation_text(experience, "experience"),
            "project_score": explanation_text(project, "projects"),
            "education_score": explanation_text(education, "education"),
            "resume_quality_score": explanation_text(resume_quality, "resume_quality"),
        }
    }
