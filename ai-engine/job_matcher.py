def job_match(resume_skills, job_description):

    job_description = job_description.lower()

    matched = [skill for skill in resume_skills if skill in job_description]

    if len(resume_skills) == 0:
        return 0

    score = int((len(matched) / len(resume_skills)) * 100)

    return score
