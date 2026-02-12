from skills_db import SKILLS

def find_skill_gap(resume_skills):

    missing = []

    for skill in SKILLS:
        if skill not in resume_skills:
            missing.append(skill)

    return missing[:5]   # suggest only 5 (clean UI)
