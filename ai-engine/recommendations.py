def recommend_jobs(skills_found, current_score):
    """
    AI Job Recommendation System based on analyzed profile.
    """
    job_market = [
        {"role": "Full Stack Developer", "req": ["React", "Node", "SQL"], "level": "Senior"},
        {"role": "DevOps Engineer", "req": ["Docker", "AWS", "Kubernetes"], "level": "Mid"},
        {"role": "Data Scientist", "req": ["Python", "ML", "SQL"], "level": "Senior"},
        {"role": "Backend Architect", "req": ["Java", "Spring", "Microservices"], "level": "Expert"},
        {"role": "Frontend Specialist", "req": ["React", "TypeScript", "Tailwind"], "level": "Mid"},
    ]
    
    recommendations = []
    for job in job_market:
        matched = [s for s in job["req"] if s.lower() in [sf.lower() for sf in skills_found]]
        match_rate = len(matched) / len(job["req"])
        
        # Calculate gap for each role
        gap = [s for s in job["req"] if s.lower() not in [sf.lower() for sf in skills_found]]
        
        recommendations.append({
            "role": job["role"],
            "match_score": round(match_rate * 100),
            "missing_skills": gap,
            "level": job["level"]
        })

    # Sort by best match
    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    
    return recommendations[:5]
