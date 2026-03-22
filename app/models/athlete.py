"""
アスリート・カルテモデル
競技実績、診断スコア、プロフィールを管理する中核モデル
"""
from __future__ import annotations
import uuid
from sqlalchemy import Column, String, Integer, Float, Date, Text, Enum, JSON
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class SportCategory(str, enum.Enum):
    TEAM = "team"
    INDIVIDUAL = "individual"
    COMBAT = "combat"
    OTHER = "other"


class AthleteStatus(str, enum.Enum):
    ACTIVE = "active"
    TRANSITIONING = "transitioning"
    RETIRED = "retired"


class Athlete(Base, TimestampMixin):
    __tablename__ = "athletes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    # --- 基本属性 ---
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    birth_date = Column(Date)
    gender = Column(String(10))

    # --- 競技情報 ---
    sport = Column(String(100), nullable=False)
    sport_category = Column(Enum(SportCategory), nullable=False)
    team_or_club = Column(String(200))
    career_start_year = Column(Integer)
    planned_retirement_date = Column(Date)
    status = Column(Enum(AthleteStatus), default=AthleteStatus.ACTIVE, nullable=False)

    # --- 競技実績 ---
    achievements = Column(JSON, default=list)
    skill_scores = Column(JSON, default=dict)
    personality_score = Column(JSON, default=dict)
    values_score = Column(JSON, default=dict)
    market_value_score = Column(Float)

    # --- その他 ---
    bio = Column(Text)
    notes = Column(Text)

    # --- リレーション ---
    consultations = relationship("Consultation", back_populates="athlete", cascade="all, delete-orphan")
    matchings = relationship("Matching", back_populates="athlete", cascade="all, delete-orphan")
    career_path = relationship("CareerPath", back_populates="athlete", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Athlete {self.full_name} ({self.sport})>"
