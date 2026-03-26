from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base


class RecruiterProfile(Base):
    __tablename__ = "recruiter_profiles"

    recruiter_id = Column(Integer, ForeignKey("users.user_id"), primary_key=True, index=True)
    company_name = Column(String(255))
    company_website = Column(String(255))
    designation = Column(String(120))
    total_jobs_posted = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Legacy compatibility field used in existing dashboards
    total_resumes_analyzed = Column(Integer, default=0)

    user = relationship("User", back_populates="recruiter_profile")
