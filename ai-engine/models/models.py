from database.database import Base
from .user_model import User
from .candidate_model import CandidateProfile
from .recruiter_model import RecruiterProfile
from .job_model import JobPost
from .analysis_model import ResumeAnalysis, CareerRecommendation, InterviewQuestion, GrowthRoadmap
from .recruiter_dashboard_model import RecruiterAccount, JobRole, ResumeRecord

# Backward compatibility alias for existing code paths.
JobDescription = JobPost
