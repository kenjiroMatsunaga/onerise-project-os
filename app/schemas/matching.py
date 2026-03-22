from __future__ import annotations
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field

from app.models.matching import MatchingStatus


class MatchingResponse(BaseModel):
    id: str
    athlete_id: str
    sponsor_id: str
    overall_score: float
    skill_score: Optional[float] = None
    values_score: Optional[float] = None
    sport_category_score: Optional[float] = None
    score_breakdown: dict[str, Any] = {}
    status: MatchingStatus
    is_agent_approved: bool
    rejection_reason: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MatchingStatusUpdate(BaseModel):
    status: MatchingStatus
    is_agent_approved: Optional[bool] = None
    rejection_reason: Optional[str] = None
    notes: Optional[str] = None


class MatchingRequest(BaseModel):
    athlete_id: str
    top_k: int = Field(default=5, ge=1, le=20)
    min_score: float = Field(default=50.0, ge=0, le=100)
