"""
マッチング結果モデル
"""
from __future__ import annotations
import uuid
from sqlalchemy import Column, Float, ForeignKey, Enum, Text, JSON, Boolean, String
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class MatchingStatus(str, enum.Enum):
    SUGGESTED = "suggested"
    INTRODUCED = "introduced"
    IN_DISCUSSION = "in_discussion"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class Matching(Base, TimestampMixin):
    __tablename__ = "matchings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    athlete_id = Column(String(36), ForeignKey("athletes.id"), nullable=False, index=True)
    sponsor_id = Column(String(36), ForeignKey("sponsors.id"), nullable=False, index=True)

    overall_score = Column(Float, nullable=False)
    skill_score = Column(Float)
    values_score = Column(Float)
    sport_category_score = Column(Float)
    score_breakdown = Column(JSON, default=dict)

    status = Column(Enum(MatchingStatus), default=MatchingStatus.SUGGESTED, nullable=False)
    is_agent_approved = Column(Boolean, default=False)
    rejection_reason = Column(Text)
    notes = Column(Text)

    athlete = relationship("Athlete", back_populates="matchings")
    sponsor = relationship("Sponsor", back_populates="matchings")

    def __repr__(self):
        return f"<Matching athlete={self.athlete_id} sponsor={self.sponsor_id} score={self.overall_score:.1f}>"
