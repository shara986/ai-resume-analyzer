from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base


class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    analysis_id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidate_profiles.candidate_id"), index=True, nullable=False)
    job_id = Column(Integer, ForeignKey("job_posts.job_id"), nullable=True)
    ats_score = Column(Float)
    eligibility_status = Column(String(80))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Keep extra scoring fields for existing features
    skill_match_score = Column(Float)
    experience_score = Column(Float)
    project_score = Column(Float)
    education_score = Column(Float)
    resume_quality_score = Column(Float)
    keyword_stuffing_flag = Column(Boolean, default=False)
    benchmark_score = Column(Float)
    industry_average_score = Column(Float)
    top_candidate_score = Column(Float)
    percentile_rank = Column(Float)

    candidate = relationship("CandidateProfile", back_populates="analyses")
    job = relationship("JobPost", back_populates="analyses")


class CareerRecommendation(Base):
    __tablename__ = "career_recommendations"

    recommendation_id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidate_profiles.candidate_id"), index=True)
    recommended_role = Column(String(255))
    match_percentage = Column(Float)
    explanation = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    candidate = relationship("CandidateProfile", back_populates="recommendations")


class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    question_id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidate_profiles.candidate_id"), index=True)
    job_role = Column(String(255))
    technical_questions = Column(Text)  # JSON string
    behavioral_questions = Column(Text)  # JSON string
    scenario_questions = Column(Text)  # JSON string
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    candidate = relationship("CandidateProfile", back_populates="interview_questions")


class GrowthRoadmap(Base):
    __tablename__ = "growth_roadmaps"

    roadmap_id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidate_profiles.candidate_id"), index=True)
    target_role = Column(String(255))
    missing_skills = Column(Text)  # comma separated
    suggested_projects = Column(Text)  # JSON string
    certifications = Column(Text)  # JSON string
    timeline_plan = Column(Text)  # JSON string
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    candidate = relationship("CandidateProfile", back_populates="growth_roadmaps")
