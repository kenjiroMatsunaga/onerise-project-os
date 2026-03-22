from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db.session import get_db
from app.models.athlete import Athlete
from app.schemas.athlete import AthleteCreate, AthleteUpdate, AthleteResponse, AthleteListResponse

router = APIRouter(prefix="/athletes", tags=["Athletes"])


@router.post("/", response_model=AthleteResponse, status_code=status.HTTP_201_CREATED)
async def create_athlete(payload: AthleteCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(Athlete).where(Athlete.email == payload.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="このメールアドレスは既に登録済みです")

    athlete = Athlete(**payload.model_dump())
    db.add(athlete)
    await db.flush()
    await db.refresh(athlete)
    return athlete


@router.get("/", response_model=AthleteListResponse)
async def list_athletes(
    skip: int = 0,
    limit: int = 20,
    name: str | None = None,
    sport: str | None = None,
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Athlete)
    if name:
        query = query.where(Athlete.full_name.ilike(f"%{name}%"))
    if sport:
        query = query.where(Athlete.sport.ilike(f"%{sport}%"))
    if status:
        query = query.where(Athlete.status == status)

    total_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = total_result.scalar()

    result = await db.execute(query.offset(skip).limit(limit))
    athletes = result.scalars().all()

    return AthleteListResponse(total=total, athletes=athletes)


@router.get("/{athlete_id}", response_model=AthleteResponse)
async def get_athlete(athlete_id: str, db: AsyncSession = Depends(get_db)):
    athlete = await db.get(Athlete, athlete_id)
    if not athlete:
        raise HTTPException(status_code=404, detail="アスリートが見つかりません")
    return athlete


@router.patch("/{athlete_id}", response_model=AthleteResponse)
async def update_athlete(athlete_id: str, payload: AthleteUpdate, db: AsyncSession = Depends(get_db)):
    athlete = await db.get(Athlete, athlete_id)
    if not athlete:
        raise HTTPException(status_code=404, detail="アスリートが見つかりません")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(athlete, field, value)

    await db.flush()
    await db.refresh(athlete)
    return athlete


@router.delete("/{athlete_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_athlete(athlete_id: str, db: AsyncSession = Depends(get_db)):
    athlete = await db.get(Athlete, athlete_id)
    if not athlete:
        raise HTTPException(status_code=404, detail="アスリートが見つかりません")
    await db.delete(athlete)
