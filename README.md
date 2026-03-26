# ResumeIntel AI

Enterprise-grade resume intelligence platform with ATS scoring, career recommendations, growth roadmaps, and recruiter analytics.

**Core Capabilities**
- Resume parsing and ATS scoring
- Explainable score breakdowns
- Career recommendations and interview prep
- AI growth roadmaps and benchmark comparison
- Recruiter analytics and candidate ranking

**Architecture Overview**
```
Frontend (static + optional React)
  |  -> FastAPI API (ai-engine)
          |-> Services (scoring, career, growth, benchmark, authenticity)
          |-> Routes (auth, candidate, recruiter, resume, job)
          |-> SQLite / Postgres
```

## Quick Start (Local)
1. Backend
   - `cd ai-engine`
   - `python -m venv venv`
   - `venv\Scripts\activate` (Windows) or `source venv/bin/activate`
   - `pip install -r requirements.txt`
   - Copy `.env.example` to `.env` and update values
   - `uvicorn main:app --reload --port 8000`
2. Frontend
   - Open `frontend/index.html` (static flow), or run `frontend-react` if needed

## Environment Configuration
Values are loaded from `.env`:
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_ALGORITHM`
- `JWT_EXPIRES_SECONDS`
- `CORS_ORIGINS`
- `LOG_LEVEL`

## API Routes (Key)
**Auth**
- `POST /register`
- `POST /login`

**Candidate**
- `POST /candidate/profile`
- `POST /candidate/analyze`
- `GET /candidate/dashboard`

**Resume**
- `POST /resume/upload`
- `POST /resume/analyze`
- `GET /resume/result/{analysis_id}`

**Recruiter**
- `GET /recruiter/dashboard/summary`
- `GET /recruiter/ranking`
- `POST /recruiter/compare`
- `GET /recruiter/analytics`
- `GET /recruiter/candidate/{candidate_id}`

## Database Schema (Core Tables)
- `users`
- `candidate_profiles`
- `recruiter_profiles`
- `job_posts`
- `resume_analyses`
- `career_recommendations`
- `interview_questions`
- `growth_roadmaps`

## Deployment
**Backend**
- Recommended: Render / Railway / AWS / Azure
- Command: `uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2`

**Frontend**
- Static pages: Netlify / Vercel
- Configure `CORS_ORIGINS` to match your deployed frontend domain

## Security Notes
- Ensure HTTPS at the edge (proxy or platform)
- Keep `.env` secrets out of version control
- Configure tight CORS origins
