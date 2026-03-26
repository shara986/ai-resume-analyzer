=======
=======

=======
# 🚀 AI Resume Analyzer

An AI-powered web application that automatically analyzes resumes and matches them with job descriptions using Machine Learning and NLP techniques.

This project helps recruiters and students quickly evaluate resumes by generating ATS scores, identifying skill gaps, and checking grammar.

---

## 📌 Features

✅ ATS Score Calculation  
✅ Resume vs Job Description Matching  
✅ Skill Extraction  
✅ Skill Gap Analysis  
✅ Grammar Check  
✅ Admin Dashboard (Optional Enhancement)  
✅ REST API Integration  
✅ Upload PDF Resume  

---

## 🧠 Technologies Used

### 🔹 Backend
- Spring Boot → Main Application Server
- FastAPI → AI/ML Microservice
- REST APIs → Communication between Spring Boot & Python

### 🔹 Machine Learning / NLP
- Python  
- Text Processing  
- OCR (Tesseract)  
- NLP Libraries  

### 🔹 Tools
- VS Code / IntelliJ  
- Postman  
- GitHub  
- Maven  

---

## 🏗️ System Architecture


### Flow:
1️⃣ User uploads resume  
2️⃣ Spring Boot sends file to Python AI engine  
3️⃣ AI extracts text & skills  
4️⃣ ATS score is generated  
5️⃣ Job match percentage calculated  
6️⃣ Skill gaps identified  
7️⃣ Grammar checked  
8️⃣ Results returned to user  

---

## 📂 Project Structure
AI-Based-Resume-Analyzer
│
├── ai-engine (FastAPI + ML)
│ ├── main.py
│ ├── resume_parser.py
│ ├── ats_score.py
│ ├── job_matcher.py
│ ├── skill_gap.py
│ ├── grammar.py
│
├── resumeanalyzer (Spring Boot)
│ ├── controller
│ ├── service
│ ├── model
│ ├── application.properties
│
└── README.md





## 🚀 Advanced Features & Capabilities
- **Enterprise ATS Scoring**: Explainable breakdowns and benchmarks
- **Career Intelligence**: Growth roadmaps, interview preparation
- **Recruiter Dashboard**: Candidate ranking, comparison analytics
- **AI Services**: Authenticity check, skill clustering, recommendation engines

## Architecture Diagram
```
Frontend (HTML/JS/React) 
  ↕ REST
Spring Boot Gateway
  ↕ Python gRPC/REST
FastAPI AI Engine (scoring, NLP, growth services)
  ↕ ORM
SQLite/Postgres
```

## Quick Start Guide
### 1. Python AI Engine
```bash
cd ai-engine
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Configure DB, JWT
uvicorn main:app --reload --port 8000
```

### 2. Java Spring Boot
```bash
cd resumeanalyzer
mvn clean spring-boot:run
```

### 3. Frontend
- Static: Open `frontend/index.html` in browser
- React: `cd frontend-react && npm install && npm run dev`

## Key API Endpoints
| Category | Endpoint | Method |
|----------|----------|--------|
| Auth | /auth/register | POST |
| Resume | /resume/analyze | POST |
| Candidate | /candidate/dashboard | GET |
| Recruiter | /recruiter/analytics | GET |
| Comparison | /recruiter/compare | POST |

## Database Schema
- `users` (auth)
- `resume_analyses` (scores, skills)
- `candidate_profiles`
- `job_posts`, `skill_clusters`
- `recommendations`, `growth_roadmaps`

## Production Deployment
- **Heroku/Render/Railway**: Backend services
- **Netlify/Vercel**: Frontend static
- Docker: `docker-compose up` (future)
- Env vars: DATABASE_URL, JWT_SECRET, CORS_ORIGINS

## Security Best Practices
- JWT with short expiry
- HTTPS enforcement
- Rate limiting
- Input validation/sanitization
- Secrets management (no .env in git)

**Ready for production!** 🎯





