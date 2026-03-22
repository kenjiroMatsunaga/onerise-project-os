"""
コンサルティング・セッションモデル
年間15回のセッション履歴と進捗を管理
"""
from __future__ import annotations
import uuid
from sqlalchemy import Column, String, Integer, Text, ForeignKey, Enum, JSON, CheckConstraint
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class SessionStatus(str, enum.Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    RESCHEDULED = "rescheduled"


class Consultation(Base, TimestampMixin):
    __tablename__ = "consultations"
    __table_args__ = (
        CheckConstraint("session_number >= 1 AND session_number <= 15", name="check_session_number"),
    )

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    athlete_id = Column(String(36), ForeignKey("athletes.id"), nullable=False, index=True)

    session_number = Column(Integer, nullable=False)
    session_date = Column(String(20))
    status = Column(Enum(SessionStatus), default=SessionStatus.SCHEDULED, nullable=False)
    duration_minutes = Column(Integer, default=60)

    score = Column(Integer, nullable=True)  # セッション評価点 0-100

    agenda = Column(Text)
    summary = Column(Text)
    feedback = Column(Text)
    action_items = Column(JSON, default=list)
    diagnosis_snapshot = Column(JSON, default=dict)

    athlete = relationship("Athlete", back_populates="consultations")

    @property
    def progress_percentage(self) -> float:
        return (self.session_number / 15) * 100

    def __repr__(self):
        return f"<Consultation Session#{self.session_number} athlete_id={self.athlete_id}>"
