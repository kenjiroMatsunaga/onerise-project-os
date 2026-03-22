from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.sponsor import Sponsor
from app.schemas.sponsor import SponsorCreate, SponsorUpdate, SponsorResponse

router = APIRouter(prefix="/sponsors", tags=["Sponsors"])


@router.post("/", response_model=SponsorResponse, status_code=status.HTTP_201_CREATED)
async def create_sponsor(payload: SponsorCreate, db: AsyncSession = Depends(get_db)):
    sponsor = Sponsor(**payload.model_dump())
    db.add(sponsor)
    await db.flush()
    await db.refresh(sponsor)
    return sponsor


@router.get("/", response_model=list[SponsorResponse])
async def list_sponsors(active_only: bool = True, db: AsyncSession = Depends(get_db)):
    query = select(Sponsor)
    if active_only:
        query = query.where(Sponsor.is_active == True)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{sponsor_id}", response_model=SponsorResponse)
async def get_sponsor(sponsor_id: str, db: AsyncSession = Depends(get_db)):
    sponsor = await db.get(Sponsor, sponsor_id)
    if not sponsor:
        raise HTTPException(status_code=404, detail="スポンサーが見つかりません")
    return sponsor


@router.patch("/{sponsor_id}", response_model=SponsorResponse)
async def update_sponsor(sponsor_id: str, payload: SponsorUpdate, db: AsyncSession = Depends(get_db)):
    sponsor = await db.get(Sponsor, sponsor_id)
    if not sponsor:
        raise HTTPException(status_code=404, detail="スポンサーが見つかりません")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(sponsor, field, value)

    await db.flush()
    await db.refresh(sponsor)
    return sponsor
