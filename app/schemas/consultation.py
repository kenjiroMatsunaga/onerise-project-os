from __future__ import annotations
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field

from app.models.consultation import SessionStatus


class ConsultationBase(BaseModel):
    session_number: int = Field(..., ge=1, le=15)
    session_date: Optional[str] = None
    status: SessionStatus = SessionStatus.SCHEDULED
    duration_minutes: int = 60
    score: Optional[int] = Field(None, ge=0, le=100)
    agenda: Optional[str] = None
    summary: Optional[str] = None
    feedback: Optional[str] = None
    action_items: list[dict[str, Any]] = []
    diagnosis_snapshot: dict[str, Any] = {}


class ConsultationCreate(ConsultationBase):
    athlete_id: str


class ConsultationUpdate(BaseModel):
    session_date: Optional[str] = None
    status: Optional[SessionStatus] = None
    duration_minutes: Optional[int] = None
    score: Optional[int] = Field(None, ge=0, le=100)
    agenda: Optional[str] = None
    summary: Optional[str] = None
    feedback: Optional[str] = None
    action_items: Optional[list[dict[str, Any]]] = None
    diagnosis_snapshot: Optional[dict[str, Any]] = None


class ConsultationResponse(ConsultationBase):
    id: str
    athlete_id: str
    progress_percentage: float
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
