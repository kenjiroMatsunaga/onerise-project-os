from __future__ import annotations
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel

from app.models.career_path import CareerType, CareerStatus


class CareerPathBase(BaseModel):
    primary_career_type: CareerType = CareerType.UNDECIDED
    secondary_career_type: Optional[CareerType] = None
    career_status: CareerStatus = CareerStatus.EXPLORING
    target_industries: list[str] = []
    target_roles: list[str] = []
    target_companies: list[dict[str, Any]] = []
    certifications_planned: list[str] = []
    certifications_completed: list[str] = []
    milestones: list[dict[str, Any]] = []
    notes: Optional[str] = None
    is_placed: bool = False


class CareerPathCreate(CareerPathBase):
    athlete_id: str


class CareerPathUpdate(BaseModel):
    primary_career_type: Optional[CareerType] = None
    secondary_career_type: Optional[CareerType] = None
    career_status: Optional[CareerStatus] = None
    target_industries: Optional[list[str]] = None
    target_roles: Optional[list[str]] = None
    target_companies: Optional[list[dict[str, Any]]] = None
    certifications_planned: Optional[list[str]] = None
    certifications_completed: Optional[list[str]] = None
    milestones: Optional[list[dict[str, Any]]] = None
    notes: Optional[str] = None
    is_placed: Optional[bool] = None


class CareerPathResponse(CareerPathBase):
    id: str
    athlete_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
