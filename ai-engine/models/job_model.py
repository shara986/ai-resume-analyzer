from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base


class JobPost(Base):
    __tablename__ = "job_posts"

    job_id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("users.user_id"), index=True, nullable=False)
    job_title = Column(String(255), nullable=False)
    required_skills = Column(Text, default="[]")  # JSON array string
    job_description = Column(Text, nullable=False)
    experience_required = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    recruiter = relationship("User")
    analyses = relationship("ResumeAnalysis", back_populates="job")
