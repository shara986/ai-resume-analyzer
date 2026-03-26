from typing import List, Dict
from recommendations import recommend_jobs

def get_career_recommendations(skills: List[str], current_score: float) -> List[Dict]:
    roles = recommend_jobs(skills, current_score)
    # Enhance with explanations
    enhanced_roles = []
    for role in roles:
        enhanced_roles.append({
            "role": role,
            "match_percentage": min(95, current_score + 5), # Simplified logic
            "explanation": f"Based on your expertise in {', '.join(skills[:3])}, you are a strong fit for a {role} position."
        })
    return enhanced_roles

def generate_growth_roadmap(skills: List[str], missing_skills: List[str]) -> Dict:
    roadmap = {
        "missing_skills": missing_skills,
        "suggested_projects": [
            {
                "title": f"Open Source {missing_skills[0] if missing_skills else 'API'} Integration",
                "description": "Build a robust integration layer to demonstrate architectural proficiency."
            },
            {
                "title": "Scalable Microservices Architecture",
                "description": "Design and implement a system that showcases your ability to handle high loads."
            }
        ],
        "certifications": [
            f"AWS Certified {skills[0] if skills else 'Developer'}",
            f"Google Professional {missing_skills[0] if missing_skills else 'Cloud Architect'}"
        ],
        "estimated_timeline": "3-6 Months"
    }
    return roadmap
