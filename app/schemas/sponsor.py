from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr

from app.models.sponsor import SponsorType


class SponsorBase(BaseModel):
    company_name: str
    industry: Optional[str] = None
    sponsor_type: SponsorType
    contact_name: Optional[str] = None
    contact_email: EmailStr
    website: Optional[str] = None
    description: Optional[str] = None
    is_active: bool = True
    desired_skills: dict[str, float] = {}
    desired_sport_categories: list[str] = []
    desired_athlete_status: list[str] = []
    support_type: list[str] = []
    support_description: Optional[str] = None
    budget_range: Optional[str] = None
    matching_weights: dict[str, float] = {}


class SponsorCreate(SponsorBase):
    pass


class SponsorUpdate(BaseModel):
    company_name: Optional[str] = None
    industry: Optional[str] = None
    contact_name: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    desired_skills: Optional[dict[str, float]] = None
    desired_sport_categories: Optional[list[str]] = None
    desired_athlete_status: Optional[list[str]] = None
    support_type: Optional[list[str]] = None
    support_description: Optional[str] = None
    budget_range: Optional[str] = None
    matching_weights: Optional[dict[str, float]] = None


class SponsorResponse(SponsorBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
