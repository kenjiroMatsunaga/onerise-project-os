from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.matching import Matching
from app.schemas.matching import MatchingResponse, MatchingStatusUpdate, MatchingRequest
from app.services.matching_engine import run_matching_for_athlete

router = APIRouter(prefix="/matching", tags=["Matching"])


@router.post("/run", response_model=list[MatchingResponse])
async def run_matching(payload: MatchingRequest, db: AsyncSession = Depends(get_db)):
    """診断スコアに基づくマッチングを実行し、上位スポンサーを返す"""
    try:
        matchings = await run_matching_for_athlete(
            db=db,
            athlete_id=str(payload.athlete_id),
            top_k=payload.top_k,
            min_score=payload.min_score,
        )
        return matchings
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/athlete/{athlete_id}", response_model=list[MatchingResponse])
async def get_matchings_for_athlete(athlete_id: str, db: AsyncSession = Depends(get_db)):
    """アスリートのマッチング結果一覧を取得する"""
    result = await db.execute(
        select(Matching)
        .where(Matching.athlete_id == athlete_id)
        .order_by(Matching.overall_score.desc())
    )
    return result.scalars().all()


@router.patch("/{matching_id}/status", response_model=MatchingResponse)
async def update_matching_status(
    matching_id: str, payload: MatchingStatusUpdate, db: AsyncSession = Depends(get_db)
):
    """マッチングのステータスを更新する（紹介→商談中→成立/不成立）"""
    matching = await db.get(Matching, matching_id)
    if not matching:
        raise HTTPException(status_code=404, detail="マッチングが見つかりません")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(matching, field, value)

    await db.flush()
    await db.refresh(matching)
    return matching
