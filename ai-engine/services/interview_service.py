import random
from typing import List, Dict

def generate_questions_for_candidate(skills: List[str], role: str) -> Dict[str, List[str]]:
    primary_skill = skills[0] if skills else "Technical Leadership"
    
    # Mocked categorization for demo
    technical = [
        f"Explain the lifecycle of a {primary_skill} project in production.",
        f"What are the common pitfalls when using {primary_skill} for large-scale data?",
        f"How do you optimize performance in {primary_skill} applications?",
        f"Discuss a complex bug you fixed in a {primary_skill} environment.",
        f"Compare {primary_skill} with its main alternatives in the industry."
    ]
    
    behavioral = [
        f"Describe a time you led a team through a difficult {role} challenge.",
        "How do you handle conflicting priorities from different stakeholders?",
        "Tell me about a time you had to learn a new technology quickly.",
        "Describe your ideal work environment and team structure.",
        "How do you stay updated with the latest trends in AI and Recruitment?"
    ]
    
    scenario = [
        f"You are given a legacy {primary_skill} system that is failing. How do you approach the refactor?",
        f"A client wants a feature that {primary_skill} cannot easily support. How do you negotiate?",
        "How would you design a system to handle millions of resume uploads per hour?",
        "Imagine your main database goes down during peak recruitment season. What's your plan?",
        "A recruiter reports that the AI is biased against certain keywords. How do you investigate?"
    ]
    
    return {
        "technical": random.sample(technical, 3),
        "behavioral": random.sample(behavioral, 3),
        "scenario": random.sample(scenario, 3)
    }
