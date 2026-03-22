"""
進路管理モデル
"""
from __future__ import annotations
import uuid
from sqlalchemy import Column, String, Text, ForeignKey, Enum, JSON, Boolean
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class CareerType(str, enum.Enum):
    EMPLOYMENT = "employment"
    ENTREPRENEURSHIP = "entrepreneurship"
    SCHOOL = "school"
    COACHING = "coaching"
    MEDIA = "media"
    BUSINESS_OWNER = "business_owner"
    UNDECIDED = "undecided"


class CareerStatus(str, enum.Enum):
    EXPLORING = "exploring"
    IN_PROGRESS = "in_progress"
    DECIDED = "decided"
    COMPLETED = "completed"


class CareerPath(Base, TimestampMixin):
    __tablename__ = "career_paths"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    athlete_id = Column(String(36), ForeignKey("athletes.id"), nullable=False, unique=True)

    primary_career_type = Column(Enum(CareerType), default=CareerType.UNDECIDED, nullable=False)
    secondary_career_type = Column(Enum(CareerType))
    career_status = Column(Enum(CareerStatus), default=CareerStatus.EXPLORING, nullable=False)

    target_industries = Column(JSON, default=list)
    target_roles = Column(JSON, default=list)
    target_companies = Column(JSON, default=list)
    certifications_planned = Column(JSON, default=list)
    certifications_completed = Column(JSON, default=list)
    milestones = Column(JSON, default=list)
    notes = Column(Text)
    is_placed = Column(Boolean, default=False)

    athlete = relationship("Athlete", back_populates="career_path")

    def __repr__(self):
        return f"<CareerPath athlete_id={self.athlete_id} type={self.primary_career_type}>"
