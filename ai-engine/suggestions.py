import random

def generate_suggestions(text, skills_found):
    """
    Generate Smart AI Rewriting suggestions based on resume content.
    """
    suggestions = []
    
    # 1. Bullet Improvement Logic
    weak_verbs = ["worked on", "helped", "assisted", "used", "responsible for"]
    strong_verbs = ["Architected", "Spearheaded", "Engineered", "Optimized", "Deployed"]
    
    found_weak = [v for v in weak_verbs if v in text.lower()]
    if found_weak:
        suggestions.append({
            "type": "improvement",
            "original": f"Used {random.choice(skills_found)} for project tasks.",
            "suggested": f"Developed and deployed a scalable {random.choice(skills_found)}-based application, improving processing speed by 30%."
        })

    # 2. Professional Summary Suggestion
    if len(text.split()) < 300:
        suggestions.append({
            "type": "summary",
            "original": "Short profile summary detected.",
            "suggested": f"Highly motivated Professional with expertise in {', '.join(skills_found[:3])}. Proven track record of delivering high-impact solutions."
        })

    # 3. Action Verb Injection
    suggestions.append({
        "type": "clarity",
        "original": "Generic phrasing in experience section.",
        "suggested": f"Quantify your results using metrics (e.g., 'Reduced costs by 20% using {random.choice(skills_found)}')."
    })

    return suggestions

def generate_ats_tips(text, skills_found):
    """
    Generate specialized ATS-friendliness suggestions.
    """
    tips = []
    text_lower = text.lower()
    
    if "education" not in text_lower:
        tips.append("CRITICAL: 'Education' section not detected. ATS systems may fail to verify academic credentials.")
    if len(skills_found) < 5:
        tips.append("WARNING: Low technical keyword density. Increase focus on role-specific technologies.")
    if "experience" not in text_lower and "work" not in text_lower:
        tips.append("ERROR: Professional experience headers missing or non-standard.")
        
    tips.append("TIP: Use standard fonts like Inter or Arial. Avoid complex graphics that obscure text extraction.")
    tips.append("TIP: Ensure your contact info is in plain text, not embedded in a header image.")
    tips.append("STRATEGY: Mirror keywords from the job description precisely to maximize semantic matching.")
    
    return tips

def record_suggestion_hit(text):
    # Simulated hit tracking for heatmap
    return True
