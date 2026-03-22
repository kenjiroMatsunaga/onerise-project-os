from __future__ import annotations
from datetime import date, datetime
from typing import Optional, Any
from pydantic import BaseModel, EmailStr, Field

from app.models.athlete import SportCategory, AthleteStatus


class AthleteBase(BaseModel):
    full_name: str = Field(..., max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    birth_date: Optional[date] = None
    gender: Optional[str] = None
    sport: str
    sport_category: SportCategory
    team_or_club: Optional[str] = None
    career_start_year: Optional[int] = None
    planned_retirement_date: Optional[date] = None
    status: AthleteStatus = AthleteStatus.ACTIVE
    achievements: list[dict[str, Any]] = []
    skill_scores: dict[str, float] = {}
    personality_score: dict[str, float] = {}
    values_score: dict[str, float] = {}
    market_value_score: Optional[float] = Field(None, ge=0, le=100)
    bio: Optional[str] = None
    notes: Optional[str] = None


class AthleteCreate(AthleteBase):
    pass


class AthleteUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = None
    planned_retirement_date: Optional[date] = None
    status: Optional[AthleteStatus] = None
    achievements: Optional[list[dict[str, Any]]] = None
    skill_scores: Optional[dict[str, float]] = None
    personality_score: Optional[dict[str, float]] = None
    values_score: Optional[dict[str, float]] = None
    market_value_score: Optional[float] = Field(None, ge=0, le=100)
    bio: Optional[str] = None
    notes: Optional[str] = None


class AthleteResponse(AthleteBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AthleteListResponse(BaseModel):
    total: int
    athletes: list[AthleteResponse]
