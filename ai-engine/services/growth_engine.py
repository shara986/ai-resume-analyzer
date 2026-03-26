from __future__ import annotations

from typing import Any


def _normalize_role(role: str | None) -> str:
    return (role or "Professional").strip()


def _dedupe(items: list[str]) -> list[str]:
    seen: set[str] = set()
    cleaned: list[str] = []
    for item in items:
        val = (item or "").strip()
        if not val:
            continue
        key = val.lower()
        if key in seen:
            continue
        seen.add(key)
        cleaned.append(val)
    return cleaned


ROLE_TEMPLATES = [
    {
        "keywords": ["machine learning", "ml", "ai", "data scientist", "ml engineer"],
        "foundations": ["Statistics & probability", "Model evaluation", "Feature engineering", "ML system design"],
        "mini_projects": [
            {"title": "Spam classifier", "description": "Build and evaluate a text classifier with precision/recall tracking."},
            {"title": "House price prediction", "description": "Train a regression model and interpret feature importance."},
            {"title": "Churn prediction", "description": "Model churn risk and explain drivers with SHAP or similar tools."},
        ],
        "major_project": {
            "title": "End-to-end ML product",
            "description": "Deploy a model with an API, monitoring, and a retraining pipeline."
        },
        "certifications": [
            "Google Professional Machine Learning Engineer",
            "AWS Certified Machine Learning - Specialty",
        ],
        "platforms": ["Coursera", "edX", "Udacity"],
    },
    {
        "keywords": ["data analyst", "analytics", "business intelligence", "bi"],
        "foundations": ["SQL analytics", "Data visualization", "Experimentation basics", "Business metrics"],
        "mini_projects": [
            {"title": "Sales performance dashboard", "description": "Build a KPI dashboard with filters and drill-downs."},
            {"title": "Cohort retention analysis", "description": "Analyze retention curves and segment by acquisition channel."},
            {"title": "Marketing funnel analysis", "description": "Identify drop-offs and quantify conversion rates."},
        ],
        "major_project": {
            "title": "Executive BI dashboard",
            "description": "Create a multi-source BI dashboard with an ETL pipeline."
        },
        "certifications": [
            "Google Data Analytics Professional Certificate",
            "Microsoft Power BI Data Analyst",
        ],
        "platforms": ["Coursera", "Udemy", "DataCamp"],
    },
    {
        "keywords": ["frontend", "react", "ui", "web"],
        "foundations": ["Modern JavaScript", "Component architecture", "Accessibility", "UI performance"],
        "mini_projects": [
            {"title": "Responsive landing page", "description": "Ship a pixel-perfect marketing page with mobile-first layout."},
            {"title": "Component library", "description": "Build reusable UI components with documentation."},
            {"title": "Dashboard UI", "description": "Create a data-driven dashboard with charts and filters."},
        ],
        "major_project": {
            "title": "Product-grade front-end",
            "description": "Deliver a full app with routing, state management, and auth."
        },
        "certifications": [
            "Meta Front-End Developer",
            "Google UX Design Professional Certificate",
        ],
        "platforms": ["Coursera", "Udemy", "Frontend Masters"],
    },
    {
        "keywords": ["backend", "api", "server", "software engineer"],
        "foundations": ["API design", "Database modeling", "Distributed systems basics", "Testing & reliability"],
        "mini_projects": [
            {"title": "REST API service", "description": "Build a CRUD API with auth and pagination."},
            {"title": "Queue-based worker", "description": "Process background jobs with retries and observability."},
            {"title": "Caching layer", "description": "Improve latency with Redis and cache invalidation."},
        ],
        "major_project": {
            "title": "Scalable backend system",
            "description": "Design a multi-service architecture with CI/CD and monitoring."
        },
        "certifications": [
            "AWS Certified Developer - Associate",
            "Azure Developer Associate",
        ],
        "platforms": ["Coursera", "Udemy", "Pluralsight"],
    },
    {
        "keywords": ["devops", "sre", "cloud", "platform"],
        "foundations": ["Linux fundamentals", "Infrastructure as code", "Observability", "Release management"],
        "mini_projects": [
            {"title": "Terraform infra setup", "description": "Provision a VPC and services with Terraform."},
            {"title": "CI/CD pipeline", "description": "Automate build/test/deploy with GitHub Actions."},
            {"title": "Monitoring stack", "description": "Instrument metrics/logs with Prometheus and Grafana."},
        ],
        "major_project": {
            "title": "Production-ready cloud platform",
            "description": "Build a secure, monitored, autoscaling environment."
        },
        "certifications": [
            "AWS Certified Solutions Architect - Associate",
            "Google Associate Cloud Engineer",
        ],
        "platforms": ["Coursera", "A Cloud Guru", "Udemy"],
    },
]


def _select_template(role: str) -> dict[str, Any]:
    role_lower = role.lower()
    for template in ROLE_TEMPLATES:
        if any(k in role_lower for k in template["keywords"]):
            return template
    # Default template
    return {
        "foundations": ["Problem solving", "System fundamentals", "Professional communication", "Domain knowledge"],
        "mini_projects": [
            {"title": "Process automation", "description": "Automate a repetitive workflow with clear documentation."},
            {"title": "Data reporting", "description": "Build a reporting workflow with visual summaries."},
            {"title": "Customer-impact case study", "description": "Deliver a measurable improvement project end-to-end."},
        ],
        "major_project": {
            "title": "Role-aligned portfolio project",
            "description": "Ship a project that mirrors the target role’s responsibilities."
        },
        "certifications": ["Google Project Management", "IBM Professional Certificate"],
        "platforms": ["Coursera", "Udemy", "LinkedIn Learning"],
    }


def _low_score_flags(breakdown: dict[str, Any] | None) -> dict[str, bool]:
    breakdown = breakdown or {}
    return {
        "skill_match": float(breakdown.get("skill_match_score", 0)) < 60,
        "experience": float(breakdown.get("experience_score", 0)) < 60,
        "projects": float(breakdown.get("project_score", 0)) < 60,
        "education": float(breakdown.get("education_score", 0)) < 60,
        "resume_quality": float(breakdown.get("resume_quality_score", 0)) < 60,
    }


def _motivation_message(ats_score: float | int | None) -> str | None:
    if ats_score is None:
        return None
    try:
        score = float(ats_score)
    except Exception:
        return None
    if score < 60:
        return "Your profile needs structured improvement. Follow this roadmap consistently."
    if 60 <= score <= 75:
        return "You are close to eligibility. Strengthening key skills can significantly boost your profile."
    return None


def generate_growth_roadmap(
    eligibility_status: str | None,
    ats_score: float | int | None,
    target_role: str | None,
    missing_skills: list[str] | None,
    score_breakdown: dict[str, Any] | None,
) -> dict[str, Any]:
    role = _normalize_role(target_role)
    missing_list = _dedupe(missing_skills or [])
    template = _select_template(role)
    low_flags = _low_score_flags(score_breakdown)
    motivation = _motivation_message(ats_score)

    status = (eligibility_status or "").strip().lower()
    needs_roadmap = status in {"partially eligible", "not eligible"}

    foundations = list(template.get("foundations", []))
    if low_flags["skill_match"]:
        foundations.append("Role-aligned fundamentals")
    if low_flags["resume_quality"]:
        foundations.append("Impactful resume writing")

    foundations = _dedupe(foundations)
    core_skills = missing_list[:8]

    mini_projects = list(template.get("mini_projects", []))
    major_project = dict(template.get("major_project", {}))

    if missing_list:
        mini_projects[0] = {
            "title": f"{missing_list[0].title()} focused mini project",
            "description": f"Build a small project that demonstrates {missing_list[0]} proficiency."
        }

    notes: list[str] = []
    if low_flags["experience"]:
        notes.append("Prioritize internships, freelance, or volunteer work to strengthen experience depth.")
    if low_flags["projects"]:
        notes.append("Build a GitHub portfolio with 3+ role-aligned projects.")

    certifications = list(template.get("certifications", []))
    if low_flags["education"]:
        certifications.insert(0, "Advanced role-aligned certification or postgraduate course")

    certifications = _dedupe(certifications)

    timeline = {
        "foundation_weeks": 4,
        "projects_weeks": 4,
        "advanced_weeks": "2-4",
        "total_weeks": "8-12",
        "summary": "8-12 weeks structured plan",
    }

    if not needs_roadmap:
        suggestions = _dedupe(core_skills + foundations)[:6]
        return {
            "mode": "suggestions",
            "target_role": role,
            "missing_skills": missing_list,
            "suggestions": suggestions,
            "motivation_message": motivation,
        }

    return {
        "mode": "roadmap",
        "target_role": role,
        "missing_skills": missing_list,
        "phases": {
            "phase_1": {
                "title": "Core Skills to Learn",
                "skills": core_skills,
                "concepts": foundations,
            },
            "phase_2": {
                "title": "Practical Projects",
                "mini_projects": mini_projects[:3],
                "major_project": major_project,
                "notes": notes,
            },
            "phase_3": {
                "title": "Certifications",
                "certifications": certifications,
                "platforms": template.get("platforms", []),
            },
            "phase_4": {
                "title": "Estimated Timeline",
                "timeline": timeline,
            },
        },
        "motivation_message": motivation,
    }
