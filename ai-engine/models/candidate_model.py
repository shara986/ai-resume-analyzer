from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"

    candidate_id = Column(Integer, ForeignKey("users.user_id"), primary_key=True, index=True)
    phone = Column(String(25))
    education = Column(String(255))
    experience_years = Column(Float, default=0)
    skills = Column(Text, default="[]")  # JSON array string
    resume_file_path = Column(String(512))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Keep compatibility fields used by existing analysis routes
    resume_text = Column(Text)
    extracted_skills = Column(Text)
    last_analysis_score = Column(Float)
    eligibility_status = Column(String(80))

    user = relationship("User", back_populates="candidate_profile")
    analyses = relationship("ResumeAnalysis", back_populates="candidate")
    recommendations = relationship("CareerRecommendation", back_populates="candidate")
    interview_questions = relationship("InterviewQuestion", back_populates="candidate")
    growth_roadmaps = relationship("GrowthRoadmap", back_populates="candidate")
