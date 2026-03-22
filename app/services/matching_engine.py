from __future__ import annotations
"""
マッチングエンジン
アスリートの診断スコアとスポンサーのニーズを比較し、適合度スコアを算出
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.athlete import Athlete
from app.models.sponsor import Sponsor
from app.models.matching import Matching, MatchingStatus


DEFAULT_WEIGHTS = {
    "skills": 0.50,
    "sport_category": 0.25,
    "values": 0.25,
}


def _cosine_similarity(vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
    """2つのスコアベクトルのコサイン類似度（簡易実装）"""
    common_keys = set(vec_a.keys()) & set(vec_b.keys())
    if not common_keys:
        return 0.0

    dot = sum(vec_a[k] * vec_b[k] for k in common_keys)
    norm_a = sum(v ** 2 for v in vec_a.values()) ** 0.5
    norm_b = sum(v ** 2 for v in vec_b.values()) ** 0.5

    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def _calc_skill_score(athlete: Athlete, sponsor: Sponsor) -> float:
    """スキル適合度スコア（0〜100）"""
    if not sponsor.desired_skills or not athlete.skill_scores:
        return 0.0
    similarity = _cosine_similarity(athlete.skill_scores, sponsor.desired_skills)
    return round(similarity * 100, 2)


def _calc_sport_category_score(athlete: Athlete, sponsor: Sponsor) -> float:
    """競技カテゴリ適合度スコア（0 or 100）"""
    if not sponsor.desired_sport_categories:
        return 100.0  # 制限なしなら満点
    return 100.0 if athlete.sport_category in sponsor.desired_sport_categories else 0.0


def _calc_values_score(athlete: Athlete, sponsor: Sponsor) -> float:
    """価値観適合度スコア（0〜100）"""
    if not athlete.values_score:
        return 50.0  # 未診断の場合は中間値
    # 将来的にスポンサー側の価値観設定も追加予定
    return 50.0


def calculate_matching_score(
    athlete: Athlete,
    sponsor: Sponsor,
    weights: dict[str, float] | None = None,
) -> dict:
    """
    アスリートとスポンサーのマッチングスコアを計算して返す

    Returns:
        {
            "overall_score": float,
            "skill_score": float,
            "values_score": float,
            "sport_category_score": float,
            "score_breakdown": dict,
        }
    """
    w = weights or sponsor.matching_weights or DEFAULT_WEIGHTS

    skill_score = _calc_skill_score(athlete, sponsor)
    sport_category_score = _calc_sport_category_score(athlete, sponsor)
    values_score = _calc_values_score(athlete, sponsor)

    overall = (
        skill_score * w.get("skills", DEFAULT_WEIGHTS["skills"])
        + sport_category_score * w.get("sport_category", DEFAULT_WEIGHTS["sport_category"])
        + values_score * w.get("values", DEFAULT_WEIGHTS["values"])
    )

    return {
        "overall_score": round(overall, 2),
        "skill_score": skill_score,
        "values_score": values_score,
        "sport_category_score": sport_category_score,
        "score_breakdown": {
            "weights_used": w,
            "skill_score": skill_score,
            "sport_category_score": sport_category_score,
            "values_score": values_score,
        },
    }


async def run_matching_for_athlete(
    db: AsyncSession,
    athlete_id: str,
    top_k: int = 5,
    min_score: float = 50.0,
) -> list[Matching]:
    """
    1名のアスリートに対して全スポンサーとのマッチングを実行し、
    スコア上位 top_k 件をDBに保存して返す
    """
    # アスリート取得
    athlete = await db.get(Athlete, athlete_id)
    if not athlete:
        raise ValueError(f"Athlete not found: {athlete_id}")

    # アクティブなスポンサー全件取得
    result = await db.execute(select(Sponsor).where(Sponsor.is_active == True))
    sponsors = result.scalars().all()

    scored = []
    for sponsor in sponsors:
        scores = calculate_matching_score(athlete, sponsor)
        if scores["overall_score"] >= min_score:
            scored.append((sponsor, scores))

    # スコア降順でソートしてtop_k件
    scored.sort(key=lambda x: x[1]["overall_score"], reverse=True)
    top_matches = scored[:top_k]

    # 既存マッチングを削除して再生成（SUGGESTED状態のみ）
    existing = await db.execute(
        select(Matching).where(
            Matching.athlete_id == athlete_id,
            Matching.status == MatchingStatus.SUGGESTED,
        )
    )
    for m in existing.scalars().all():
        await db.delete(m)

    new_matchings = []
    for sponsor, scores in top_matches:
        matching = Matching(
            athlete_id=athlete_id,
            sponsor_id=sponsor.id,
            **scores,
        )
        db.add(matching)
        new_matchings.append(matching)

    await db.flush()
    return new_matchings
