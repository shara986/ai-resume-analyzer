from skills_db import SKILLS

def calculate_ats(skills_found):

    total = len(SKILLS)

    score = int((len(skills_found) / total) * 100)

    return min(score, 95)  # makes it realistic 😄
