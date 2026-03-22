"""
Google Sheetsアンケートデータ取得・解析サービス

過去・現在・未来・金融リテラシーの4軸でアスリートのセカンドキャリア準備状況を診断
"""
from __future__ import annotations
import csv
import io
from typing import Any

import httpx

from app.core.config import get_settings

settings = get_settings()

# ============================================================
# カラム定義
# ============================================================

SCORE_COLUMNS = {
    "career_consideration":  "これまで引退後のセカンドキャリアについてどれくらい考えてきましたか？",
    "support_opportunity":   "これまでセカンドキャリアについてサポートを受けられる機会はどれくらいありましたか？",
    "skill_clarity":         "セカンドキャリアで活かせる強み・スキルは明確化していますか？",
    "support_system":        "これからのキャリアをサポートしてくれる体制が周囲にありますか？",
    "vision_clarity":        "セカンドキャリアとして実現したいビジョン・目標は明確化していますか？",
    "action_level":          "セカンドキャリアとしてのビジョン・目標の実現に向けて具体的に行動できていますか？",
    "missing_skill_clarity": "セカンドキャリアに向けて足りないと思うスキルや知識は明確化していますか？",
    "sport_involvement":     "セカンドキャリアにおいても現在のスポーツに関わっていたいと思いますか？",
    "career_anxiety":        "将来のキャリアに対する不安をどれくらい感じますか？",
    # 金融リテラシー軸専用
    "asset_knowledge":       "引退後の資産形成に関する知識を持っていますか？",
    "asset_preparation":     "引退後の生活に向けた資産形成の準備はできていますか？",
    "asset_plan":            "将来的な資産形成に関する目標と計画は明確化していますか？",
    "economic_anxiety":      "引退後の経済的安定に不安は感じますか？",
}

# ============================================================
# 4軸の定義
# ============================================================

AXIS_DEFINITION = {
    "past": {
        "label":    "過去",
        "sublabel": "これまでの経験・蓄積",
        "keys":     ["career_consideration", "support_opportunity", "skill_clarity"],
        "key_labels": {
            "career_consideration": "キャリア考慮度",
            "support_opportunity":  "サポート機会",
            "skill_clarity":        "スキル認識",
        },
        "anxiety_keys": [],
    },
    "present": {
        "label":    "現在",
        "sublabel": "今の準備・行動・状態",
        "keys":     ["support_system", "vision_clarity", "action_level"],
        "key_labels": {
            "support_system": "サポート体制",
            "vision_clarity": "ビジョン明確度",
            "action_level":   "行動実践度",
        },
        "anxiety_keys": [],
    },
    "future": {
        "label":    "未来",
        "sublabel": "これからの計画・展望",
        "keys":     ["sport_involvement", "missing_skill_clarity"],
        "key_labels": {
            "sport_involvement":     "スポーツ関与希望",
            "missing_skill_clarity": "不足スキル把握",
        },
        "anxiety_keys": ["career_anxiety"],
        "anxiety_labels": {
            "career_anxiety": "キャリア不安",
        },
    },
    "financial": {
        "label":    "金融リテラシー",
        "sublabel": "資産形成・経済的自立",
        "keys":     ["asset_knowledge", "asset_preparation", "asset_plan"],
        "key_labels": {
            "asset_knowledge":   "資産知識",
            "asset_preparation": "資産準備度",
            "asset_plan":        "資産計画",
        },
        "anxiety_keys": ["economic_anxiety"],
        "anxiety_labels": {
            "economic_anxiety": "経済的不安",
        },
    },
}

# ============================================================
# 評価テキスト（言語化ルール）
# ============================================================

def _eval_past(score: float) -> dict[str, str]:
    if score >= 4.5:
        return {"grade": "A", "color": "#22C55E",
                "title": "強固な基盤が整っている",
                "text":  "現役時代からセカンドキャリアへの意識が高く、スキルの棚卸しも十分です。サポート環境にも恵まれており、これまでの歩みが今後の飛躍への強固な土台となっています。過去の経験資産を最大限に活かす戦略を立てましょう。"}
    elif score >= 3.5:
        return {"grade": "B", "color": "#818CF8",
                "title": "意識はあるが環境に限界があった",
                "text":  "セカンドキャリアを意識してきたものの、サポート環境や自己分析の機会に限りがありました。これまでの経験を改めて整理・言語化することで、埋もれていた強みが明確になります。過去の経験を『資産』として再定義するステップが重要です。"}
    elif score >= 2.5:
        return {"grade": "C", "color": "#EAB308",
                "title": "考える機会・環境が不足していた",
                "text":  "これまでセカンドキャリアについて考える機会や環境が十分ではありませんでした。競技に集中してきた証でもあります。今から始めても遅くはなく、まずは経験の棚卸しから始めましょう。"}
    else:
        return {"grade": "D", "color": "#F97316",
                "title": "準備が初期段階 — 今こそ起点に",
                "text":  "セカンドキャリアへの意識・準備がまだ初期段階です。しかしそれは、現役に完全に集中してきた強さの裏返しでもあります。今から自己分析と情報収集を始めることで、大きな伸び代があります。"}


def _eval_present(score: float) -> dict[str, str]:
    if score >= 4.5:
        return {"grade": "A", "color": "#22C55E",
                "title": "ビジョンと行動が揃っている",
                "text":  "現時点でビジョンが明確で具体的な行動を実践しており、サポート体制も整っています。あとはスピードとネットワーク拡充で目標達成を加速させる段階です。"}
    elif score >= 3.5:
        return {"grade": "B", "color": "#818CF8",
                "title": "方向性は見え始めている",
                "text":  "方向性は見え始めているものの、行動量とサポート体制の強化でさらに加速できる段階です。具体的なアクションプランの策定とメンターの確保が次の鍵となります。"}
    elif score >= 2.5:
        return {"grade": "C", "color": "#EAB308",
                "title": "ビジョン・行動ともに強化が必要",
                "text":  "ビジョンや行動計画がまだ曖昧な状態です。コンサルティングを通じて現状を整理し、優先すべき行動を明確にすることが重要です。まず棚卸しセッションが効果的です。"}
    else:
        return {"grade": "D", "color": "#EF4444",
                "title": "今すぐ行動開始が必要な段階",
                "text":  "現状は準備がほとんど進んでいない段階ですが、だからこそ伸び代が最も大きい状態です。まずは現状把握と目標設定から一緒に取り組むことで、短期間で大きく前進できます。"}


def _eval_future(anxiety_score: float) -> dict[str, str]:
    """未来軸：キャリア不安スコアで評価（高い＝不安大＝課題）"""
    if anxiety_score <= 2.0:
        return {"grade": "A", "color": "#22C55E",
                "title": "不安が少なく前向きに描けている",
                "text":  "将来キャリアへの不安が低く、前向きに未来を描けています。この精神的な安定感は大きな強みです。具体的な行動計画と組み合わせることで、理想のキャリアを着実に実現できます。"}
    elif anxiety_score <= 3.0:
        return {"grade": "B", "color": "#818CF8",
                "title": "適度な緊張感を持って向き合えている",
                "text":  "適度な不安は行動を促す健全なモチベーションです。その不安を具体的な課題として整理することで、エネルギーを正しい方向に向けられます。キャリアロードマップの策定が次のステップです。"}
    elif anxiety_score <= 4.0:
        return {"grade": "C", "color": "#EAB308",
                "title": "不安が行動の妨げになり始めている",
                "text":  "将来への不安が高まっています。不安の根源を具体的に分解し、一つひとつ対処策を立てることで不安が軽減されます。コンサルティングで「不安の正体」を言語化することから始めましょう。"}
    else:
        return {"grade": "D", "color": "#EF4444",
                "title": "強い不安を抱えており早急なサポートが必要",
                "text":  "将来への不安が非常に高い状態です。この不安は放置するとキャリア移行の大きな障壁になります。まず安心できる環境でコンサルタントと対話し、不安を整理・言語化することが最優先です。"}


def _eval_financial(literacy_score: float, anxiety_score: float) -> dict[str, str]:
    """金融リテラシー軸：知識・準備・計画スコア × 経済的不安の組み合わせ"""
    high_literacy = literacy_score >= 3.5
    high_anxiety  = anxiety_score  >= 3.5

    if high_literacy and not high_anxiety:
        return {"grade": "A", "color": "#22C55E",
                "title": "資産形成の知識・計画が整っている",
                "text":  "引退後の資産形成について知識・準備・計画が揃っており、経済的不安も少ない理想的な状態です。長期的な資産運用の最適化と、引退後のキャッシュフロー管理に集中できる段階にあります。"}
    elif high_literacy and high_anxiety:
        return {"grade": "B", "color": "#818CF8",
                "title": "知識はあるが経済的不安が残存",
                "text":  "資産形成の知識・準備はあるものの、経済的な不安が残っています。知識を具体的な行動計画に落とし込み、数字で見える化することで不安を解消できます。資産シミュレーションの実施が効果的です。"}
    elif not high_literacy and not high_anxiety:
        return {"grade": "C", "color": "#EAB308",
                "title": "知識・準備が不十分 — 不安は低め",
                "text":  "資産形成の知識・準備・計画が不十分ですが、不安はまだ低い状態です。今の精神的余裕があるうちに金融リテラシーを高め、具体的な資産形成計画を立てることを強くお勧めします。"}
    else:
        return {"grade": "D", "color": "#EF4444",
                "title": "知識・準備が不足 × 経済的不安が高い",
                "text":  "資産形成の知識・準備が不十分で、かつ経済的な不安も高い状態です。まず基礎的な金融知識の習得と引退後の収支シミュレーションから始めることで、不安の正体が明確になり対処策が見えてきます。早急なサポートが必要です。"}


# ============================================================
# データ取得・パース
# ============================================================

def _csv_url() -> str:
    return (
        f"https://docs.google.com/spreadsheets/d/{settings.GOOGLE_SHEET_ID}"
        f"/export?format=csv&gid={settings.GOOGLE_SHEET_GID}"
    )


async def fetch_raw_csv() -> str:
    async with httpx.AsyncClient(follow_redirects=True, timeout=15.0) as client:
        resp = await client.get(_csv_url())
        resp.raise_for_status()
        return resp.text


def _safe_int(val: str) -> int | None:
    try:
        return int(val.strip())
    except (ValueError, AttributeError):
        return None


def parse_responses(csv_text: str) -> list[dict[str, Any]]:
    reader = csv.DictReader(io.StringIO(csv_text))
    responses = []

    for row in reader:
        record: dict[str, Any] = {
            "timestamp":    row.get("Timestamp", ""),
            "name":         row.get("氏名", ""),
            "email":        row.get("メールアドレス", ""),
            "age":          _safe_int(row.get("年齢", "")),
            "gender":       row.get("性別", ""),
            "sport":        row.get("スポーツ種目（例：プロ野球、社会人野球）", ""),
            "career_years": _safe_int(row.get("最終キャリアにおける年数", "")),
            "scores":       {},
        }

        for key, header_keyword in SCORE_COLUMNS.items():
            matched_val = None
            for col_name, col_val in row.items():
                if header_keyword in col_name or col_name in header_keyword:
                    matched_val = _safe_int(col_val)
                    if matched_val is not None:
                        break
            record["scores"][key] = matched_val

        if not record["name"].strip():
            continue

        record["axis_scores"] = _compute_axis_scores(record["scores"])
        record["axis_evals"]  = _compute_axis_evals(record["axis_scores"])

        responses.append(record)

    return responses


# ============================================================
# 4軸スコア計算
# ============================================================

def _avg(vals: list[int | None]) -> float | None:
    clean = [v for v in vals if v is not None]
    return round(sum(clean) / len(clean), 2) if clean else None


def _compute_axis_scores(scores: dict[str, int | None]) -> dict[str, Any]:
    past_keys        = AXIS_DEFINITION["past"]["keys"]
    present_keys     = AXIS_DEFINITION["present"]["keys"]
    future_keys      = AXIS_DEFINITION["future"]["keys"]
    future_anx_keys  = AXIS_DEFINITION["future"]["anxiety_keys"]
    financial_keys   = AXIS_DEFINITION["financial"]["keys"]
    fin_anxiety_keys = AXIS_DEFINITION["financial"]["anxiety_keys"]

    past_score         = _avg([scores.get(k) for k in past_keys])
    present_score      = _avg([scores.get(k) for k in present_keys])
    future_plan_score  = _avg([scores.get(k) for k in future_keys])
    anxiety_score      = _avg([scores.get(k) for k in future_anx_keys])
    financial_score    = _avg([scores.get(k) for k in financial_keys])
    economic_anx_score = _avg([scores.get(k) for k in fin_anxiety_keys])

    return {
        "past":             past_score,
        "present":          present_score,
        "future_plan":      future_plan_score,
        "anxiety":          anxiety_score,
        "financial":        financial_score,
        "economic_anxiety": economic_anx_score,
        # 詳細内訳
        "past_detail":      {k: scores.get(k) for k in past_keys},
        "present_detail":   {k: scores.get(k) for k in present_keys},
        "future_detail":    {k: scores.get(k) for k in future_keys},
        "financial_detail": {k: scores.get(k) for k in financial_keys},
    }


def _compute_axis_evals(axis_scores: dict[str, Any]) -> dict[str, Any]:
    return {
        "past":      _eval_past(axis_scores.get("past") or 1.0),
        "present":   _eval_present(axis_scores.get("present") or 1.0),
        "future":    _eval_future(axis_scores.get("anxiety") or 1.0),
        "financial": _eval_financial(
            axis_scores.get("financial") or 1.0,
            axis_scores.get("economic_anxiety") or 1.0,
        ),
    }


# ============================================================
# 集計・分析
# ============================================================

def compute_analytics(responses: list[dict[str, Any]]) -> dict[str, Any]:
    if not responses:
        return {"total": 0}

    total = len(responses)
    ages = [r["age"] for r in responses if r["age"]]
    avg_age = round(sum(ages) / len(ages), 1) if ages else None

    sport_counts: dict[str, int] = {}
    for r in responses:
        sp = r["sport"].strip()
        sport_counts[sp] = sport_counts.get(sp, 0) + 1

    gender_counts: dict[str, int] = {}
    for r in responses:
        g = r["gender"].strip()
        gender_counts[g] = gender_counts.get(g, 0) + 1

    def _gavg(key: str) -> float | None:
        vals = [r["axis_scores"][key] for r in responses if r["axis_scores"].get(key) is not None]
        return round(sum(vals) / len(vals), 2) if vals else None

    avg_past         = _gavg("past")
    avg_present      = _gavg("present")
    avg_future_plan  = _gavg("future_plan")
    avg_anxiety      = _gavg("anxiety")
    avg_financial    = _gavg("financial")
    avg_econ_anx     = _gavg("economic_anxiety")

    overall_evals = {
        "past":      _eval_past(avg_past or 1.0),
        "present":   _eval_present(avg_present or 1.0),
        "future":    _eval_future(avg_anxiety or 1.0),
        "financial": _eval_financial(avg_financial or 1.0, avg_econ_anx or 1.0),
    }

    # Grade 分布（4軸）
    grade_dist: dict[str, dict[str, int]] = {"past": {}, "present": {}, "future": {}, "financial": {}}
    for r in responses:
        for axis in ["past", "present", "future", "financial"]:
            g = r["axis_evals"][axis]["grade"]
            grade_dist[axis][g] = grade_dist[axis].get(g, 0) + 1

    # 設問スコア分布
    score_averages: dict[str, float | None] = {}
    score_distributions: dict[str, dict[str, int]] = {}
    for key in SCORE_COLUMNS:
        vals = [r["scores"].get(key) for r in responses if r["scores"].get(key) is not None]
        score_averages[key] = round(sum(vals) / len(vals), 2) if vals else None
        dist = {str(i): 0 for i in range(1, 7)}
        for v in vals:
            dist[str(v)] = dist.get(str(v), 0) + 1
        score_distributions[key] = dist

    # 個人別総合得点（0-100）を計算してから集計
    def _individual_overall(r: dict[str, Any]) -> float | None:
        ax = r["axis_scores"]
        components = [
            ax.get("past"),
            ax.get("present"),
            ax.get("future_plan"),
            (7 - ax["anxiety"]) if ax.get("anxiety") is not None else None,
            ax.get("financial"),
            (7 - ax["economic_anxiety"]) if ax.get("economic_anxiety") is not None else None,
        ]
        valid = [c for c in components if c is not None]
        if not valid:
            return None
        raw = sum(valid) / len(valid)  # 1–6 scale
        return round((raw - 1) / 5 * 100, 1)

    overall_scores = [s for r in responses if (s := _individual_overall(r)) is not None]
    avg_overall = round(sum(overall_scores) / len(overall_scores), 1) if overall_scores else None

    # 要支援アラート（4軸のいずれかがD、または3軸以上がC）
    alert_athletes = []
    for r in responses:
        grades = [r["axis_evals"][ax]["grade"] for ax in ["past", "present", "future", "financial"]]
        if "D" in grades or grades.count("C") >= 2:
            alert_athletes.append({
                "name":             r["name"],
                "sport":            r["sport"],
                "past_grade":       r["axis_evals"]["past"]["grade"],
                "present_grade":    r["axis_evals"]["present"]["grade"],
                "future_grade":     r["axis_evals"]["future"]["grade"],
                "financial_grade":  r["axis_evals"]["financial"]["grade"],
                "past_score":       r["axis_scores"]["past"],
                "present_score":    r["axis_scores"]["present"],
                "career_anxiety":   r["axis_scores"]["anxiety"],
                "financial_score":  r["axis_scores"]["financial"],
                "overall_score":    _individual_overall(r),
            })

    return {
        "total":          total,
        "avg_age":        avg_age,
        "sport_counts":   sport_counts,
        "gender_counts":  gender_counts,
        "axis_averages": {
            "past":             avg_past,
            "present":          avg_present,
            "future_plan":      avg_future_plan,
            "anxiety":          avg_anxiety,
            "financial":        avg_financial,
            "economic_anxiety": avg_econ_anx,
        },
        "overall_score":       avg_overall,
        "overall_evals":       overall_evals,
        "grade_distribution":  grade_dist,
        "score_averages":      score_averages,
        "score_distributions": score_distributions,
        "alert_athletes":      alert_athletes,
    }
