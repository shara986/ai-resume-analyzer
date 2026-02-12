import PyPDF2
from skills import skills_list


def extract_text_from_pdf(file):
    text = ""

    with open(file, "rb") as f:
        reader = PyPDF2.PdfReader(f)

        for page in reader.pages:
            text += page.extract_text()

    return text.lower()


def analyze_resume(file):

    text = extract_text_from_pdf(file)

    found_skills = []

    for skill in skills_list:
        if skill in text:
            found_skills.append(skill)

    score = len(found_skills) * 10

    if score > 100:
        score = 100

    return {
        "skills_found": found_skills,
        "resume_score": score,
        "suggestion": "Add more technical skills to improve your resume."
    }
