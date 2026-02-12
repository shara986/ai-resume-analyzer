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




