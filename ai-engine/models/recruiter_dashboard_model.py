from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base


class RecruiterAccount(Base):
    __tablename__ = "recruiters"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    company_name = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    job_roles = relationship("JobRole", back_populates="recruiter")
    resumes = relationship("ResumeRecord", back_populates="recruiter")


class JobRole(Base):
    __tablename__ = "job_roles"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), index=True, nullable=False)
    role_name = Column(String(255), nullable=False)
    job_description = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    recruiter = relationship("RecruiterAccount", back_populates="job_roles")
    resumes = relationship("ResumeRecord", back_populates="job_role")


class ResumeRecord(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), index=True, nullable=False)
    job_role_id = Column(Integer, ForeignKey("job_roles.id"), index=True, nullable=False)
    candidate_name = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    ats_score = Column(Float, default=0, index=True)
    skill_match_score = Column(Float, default=0)
    experience_score = Column(Float, default=0)
    eligibility_status = Column(String(80))
    missing_skills = Column(Text)  # JSON string
    keyword_stuffing_flag = Column(Boolean, default=False)
    analysis_date = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    recruiter = relationship("RecruiterAccount", back_populates="resumes")
    job_role = relationship("JobRole", back_populates="resumes")
