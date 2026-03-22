"""
スポンサー企業モデル
"""
from __future__ import annotations
import uuid
from sqlalchemy import Column, String, Text, Float, Boolean, Enum, JSON
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class SponsorType(str, enum.Enum):
    CORPORATE = "corporate"
    SCHOOL = "school"
    STARTUP = "startup"
    NPO = "npo"
    OTHER = "other"


class Sponsor(Base, TimestampMixin):
    __tablename__ = "sponsors"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    company_name = Column(String(200), nullable=False)
    industry = Column(String(100))
    sponsor_type = Column(Enum(SponsorType), nullable=False)
    contact_name = Column(String(100))
    contact_email = Column(String(255), unique=True, nullable=False)
    website = Column(String(500))
    description = Column(Text)
    is_active = Column(Boolean, default=True, nullable=False)

    desired_skills = Column(JSON, default=dict)
    desired_sport_categories = Column(JSON, default=list)
    desired_athlete_status = Column(JSON, default=list)
    support_type = Column(JSON, default=list)
    support_description = Column(Text)
    budget_range = Column(String(100))
    matching_weights = Column(JSON, default=dict)

    matchings = relationship("Matching", back_populates="sponsor", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Sponsor {self.company_name}>"
