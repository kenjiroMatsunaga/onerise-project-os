from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.consultation import Consultation
from app.models.athlete import Athlete
from app.schemas.consultation import ConsultationCreate, ConsultationUpdate, ConsultationResponse

router = APIRouter(prefix="/consultations", tags=["Consultations"])


@router.post("/", response_model=ConsultationResponse, status_code=status.HTTP_201_CREATED)
async def create_consultation(payload: ConsultationCreate, db: AsyncSession = Depends(get_db)):
    athlete = await db.get(Athlete, payload.athlete_id)
    if not athlete:
        raise HTTPException(status_code=404, detail="アスリートが見つかりません")

    existing = await db.execute(
        select(Consultation).where(
            Consultation.athlete_id == payload.athlete_id,
            Consultation.session_number == payload.session_number,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail=f"Session #{payload.session_number} は既に記録済みです")

    consultation = Consultation(**payload.model_dump())
    db.add(consultation)
    await db.flush()
    await db.refresh(consultation)
    return consultation


@router.get("/athlete/{athlete_id}", response_model=list[ConsultationResponse])
async def list_consultations_by_athlete(athlete_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Consultation)
        .where(Consultation.athlete_id == athlete_id)
        .order_by(Consultation.session_number)
    )
    return result.scalars().all()


@router.get("/athlete/{athlete_id}/progress")
async def get_consultation_progress(athlete_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Consultation).where(Consultation.athlete_id == athlete_id)
    )
    sessions = result.scalars().all()

    completed = [s for s in sessions if s.status == "completed"]
    scored = [s.score for s in completed if s.score is not None]
    avg_score = round(sum(scored) / len(scored), 1) if scored else None

    return {
        "athlete_id": athlete_id,
        "total_sessions": 15,
        "completed_sessions": len(completed),
        "progress_percentage": round(len(completed) / 15 * 100, 1),
        "avg_session_score": avg_score,
        "sessions": [
            {
                "session_number": s.session_number,
                "status": s.status,
                "session_date": s.session_date,
                "score": s.score,
            }
            for s in sorted(sessions, key=lambda x: x.session_number)
        ],
    }


@router.patch("/{consultation_id}", response_model=ConsultationResponse)
async def update_consultation(
    consultation_id: str, payload: ConsultationUpdate, db: AsyncSession = Depends(get_db)
):
    consultation = await db.get(Consultation, consultation_id)
    if not consultation:
        raise HTTPException(status_code=404, detail="セッションが見つかりません")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(consultation, field, value)

    await db.flush()
    await db.refresh(consultation)
    return consultation
