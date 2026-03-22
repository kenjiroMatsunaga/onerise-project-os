"""
アンケートデータAPI

Google Sheetsのフォーム回答をリアルタイムで取得・分析して返す
"""
from __future__ import annotations
from fastapi import APIRouter, HTTPException
import httpx

from app.services.survey_service import fetch_raw_csv, parse_responses, compute_analytics

router = APIRouter(prefix="/survey", tags=["Survey"])


@router.get("/responses")
async def get_survey_responses():
    """Google Sheetsから全回答者のデータを取得する"""
    try:
        csv_text = await fetch_raw_csv()
        responses = parse_responses(csv_text)
        return {"total": len(responses), "responses": responses}
    except httpx.HTTPError as e:
        raise HTTPException(status_code=503, detail=f"Google Sheetsへのアクセスに失敗しました: {str(e)}")


@router.get("/analytics")
async def get_survey_analytics():
    """Google Sheetsデータを集計してダッシュボード用の分析データを返す"""
    try:
        csv_text = await fetch_raw_csv()
        responses = parse_responses(csv_text)
        analytics = compute_analytics(responses)
        return analytics
    except httpx.HTTPError as e:
        raise HTTPException(status_code=503, detail=f"Google Sheetsへのアクセスに失敗しました: {str(e)}")


@router.get("/athlete/{name}")
async def get_athlete_survey(name: str):
    """特定アスリートのアンケート回答を全件取得する（タイムスタンプ降順）"""
    try:
        csv_text = await fetch_raw_csv()
        responses = parse_responses(csv_text)
        matched = [r for r in responses if name in r["name"]]
        if not matched:
            raise HTTPException(status_code=404, detail=f"'{name}' のアンケート回答が見つかりません")
        # Sort by timestamp descending (newest first)
        matched.sort(key=lambda r: r.get("timestamp", ""), reverse=True)
        return matched
    except httpx.HTTPError as e:
        raise HTTPException(status_code=503, detail=f"Google Sheetsへのアクセスに失敗しました: {str(e)}")
