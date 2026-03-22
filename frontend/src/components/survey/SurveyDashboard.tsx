import { RefreshCw, AlertTriangle, FileSpreadsheet, Clock } from "lucide-react";
import { useSurveyAnalytics, useSurveyResponses } from "../../hooks/useSurveyData";
import { AxisCard }           from "./AxisCard";
import { AthleteReportCard }  from "./AthleteReportCard";
import { GradeDistribution }  from "./GradeDistribution";

// 過去・現在・未来・金融 の詳細ラベル定義
const AXIS_META = {
  past: {
    label:    "過去",
    sublabel: "これまでの経験・蓄積",
    detailLabels: {
      career_consideration: "キャリア考慮度",
      support_opportunity:  "サポート機会",
      skill_clarity:        "スキル認識",
    },
  },
  present: {
    label:    "現在",
    sublabel: "今の準備・行動・状態",
    detailLabels: {
      support_system:        "サポート体制",
      vision_clarity:        "ビジョン明確度",
      action_level:          "行動実践度",
      missing_skill_clarity: "不足スキル把握",
    },
  },
  future: {
    label:    "未来",
    sublabel: "これからの計画・展望",
    detailLabels: {
      sport_involvement: "スポーツ関与希望",
    },
    anxietyLabels: {
      career_anxiety: "キャリア不安",
    },
  },
  financial: {
    label:    "金融リテラシー",
    sublabel: "資産・経済知識",
    detailLabels: {
      asset_knowledge:   "資産知識",
      asset_preparation: "資産準備度",
      asset_plan:        "資産計画",
    },
    anxietyLabels: {
      economic_anxiety: "経済的不安",
    },
  },
} as const;

export function SurveyDashboard() {
  const { data: analytics, loading, error, lastUpdated, refresh } = useSurveyAnalytics();
  const { data: responses } = useSurveyResponses();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw size={28} className="animate-spin" style={{ color: "#5E6AD2" }} />
          <p className="text-[14px]" style={{ color: "#8A8F98" }}>Googleフォームのデータを取得中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="glass-card p-10 max-w-md text-center space-y-4">
          <AlertTriangle size={36} style={{ color: "#F97316", margin: "0 auto" }} />
          <p className="font-semibold text-[15px]" style={{ color: "#EDEDEF" }}>データ取得エラー</p>
          <p className="text-[13px]" style={{ color: "#8A8F98" }}>{error}</p>
          <button className="btn-accent" onClick={refresh}>再試行</button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const aa = analytics.axis_averages;
  const oe = analytics.overall_evals;

  return (
    <div className="space-y-8 animate-slide-up">

      {/* ── ヘッダー ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(94,106,210,0.15)", border: "1px solid rgba(94,106,210,0.25)" }}>
            <FileSpreadsheet size={18} style={{ color: "#818CF8" }} />
          </div>
          <div>
            <h2 className="text-[17px] font-bold" style={{ color: "#EDEDEF" }}>アンケート分析レポート</h2>
            <p className="text-[11px] flex items-center gap-1.5" style={{ color: "#4B5563" }}>
              <span>Googleフォーム回答を過去・現在・未来・金融の4軸で診断</span>
              {lastUpdated && (
                <>
                  <span>·</span>
                  <Clock size={10} />
                  <span>{lastUpdated.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })} 更新</span>
                </>
              )}
            </p>
          </div>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-medium transition-all duration-200 cursor-pointer"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#8A8F98" }}
          onClick={refresh}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#EDEDEF"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#8A8F98"; }}
        >
          <RefreshCw size={13} />
          手動更新
        </button>
      </div>

      {/* ── KPI ── */}
      <div className="grid grid-cols-5 gap-4">
        {/* 総合得点 — 大きく目立たせる */}
        <div className="col-span-1 rounded-2xl p-4 flex flex-col gap-2.5"
          style={{ background: "linear-gradient(135deg, rgba(94,106,210,0.2), rgba(129,140,248,0.1))", border: "1px solid rgba(94,106,210,0.35)" }}>
          <div className="w-8 h-1 rounded-full" style={{ background: "#818CF8" }} />
          <p className="text-[12px]" style={{ color: "#8A8F98" }}>総合得点</p>
          <div className="flex items-end gap-1">
            <p className="text-3xl font-bold font-mono leading-none" style={{ color: "#818CF8" }}>
              {analytics.overall_score !== null ? analytics.overall_score : "—"}
            </p>
            <span className="text-[12px] font-mono mb-0.5" style={{ color: "#4B5563" }}>/100</span>
          </div>
        </div>
        {[
          { label: "回答者数",       value: `${analytics.total}名`,                              color: "#5E6AD2" },
          { label: "平均年齢",       value: analytics.avg_age ? `${analytics.avg_age}歳` : "—", color: "#22C55E" },
          { label: "要支援アスリート", value: `${analytics.alert_athletes.length}名`,             color: "#EF4444" },
          { label: "平均不安スコア",  value: aa.anxiety ? `${aa.anxiety.toFixed(1)}/6` : "—",   color: "#EAB308" },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card p-4 flex flex-col gap-2.5">
            <div className="w-8 h-1 rounded-full" style={{ background: color }} />
            <p className="text-[12px]" style={{ color: "#8A8F98" }}>{label}</p>
            <p className="text-2xl font-bold font-mono" style={{ color: "#EDEDEF" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── 4軸メイン診断 ── */}
      <div>
        <h3 className="text-[14px] font-semibold mb-4 flex items-center gap-2" style={{ color: "#EDEDEF" }}>
          <span>全体診断 — 4軸評価</span>
          <span className="text-[11px] font-normal px-2 py-0.5 rounded-full"
            style={{ background: "rgba(94,106,210,0.12)", color: "#818CF8", border: "1px solid rgba(94,106,210,0.2)" }}>
            {analytics.total}名の平均
          </span>
        </h3>

        <div className="grid grid-cols-4 gap-4">
          {/* 過去 */}
          <AxisCard
            axis="past"
            label={AXIS_META.past.label}
            sublabel={AXIS_META.past.sublabel}
            score={aa.past}
            eval={oe.past}
            details={Object.fromEntries(
              Object.keys(AXIS_META.past.detailLabels).map(k => [k, analytics.score_averages[k] ?? null])
            )}
            detailLabels={AXIS_META.past.detailLabels}
          />

          {/* 現在 */}
          <AxisCard
            axis="present"
            label={AXIS_META.present.label}
            sublabel={AXIS_META.present.sublabel}
            score={aa.present}
            eval={oe.present}
            details={Object.fromEntries(
              Object.keys(AXIS_META.present.detailLabels).map(k => [k, analytics.score_averages[k] ?? null])
            )}
            detailLabels={AXIS_META.present.detailLabels}
          />

          {/* 未来 */}
          <AxisCard
            axis="future"
            label={AXIS_META.future.label}
            sublabel={AXIS_META.future.sublabel}
            score={aa.future_plan}
            eval={oe.future}
            details={{ sport_involvement: analytics.score_averages.sport_involvement ?? null }}
            detailLabels={AXIS_META.future.detailLabels}
            anxietyScore={aa.anxiety}
            anxietyDetails={{
              career_anxiety: analytics.score_averages.career_anxiety ?? null,
            }}
            anxietyLabels={AXIS_META.future.anxietyLabels}
          />

          {/* 金融リテラシー */}
          <AxisCard
            axis="financial"
            label={AXIS_META.financial.label}
            sublabel={AXIS_META.financial.sublabel}
            score={aa.financial}
            eval={oe.financial}
            details={Object.fromEntries(
              Object.keys(AXIS_META.financial.detailLabels).map(k => [k, analytics.score_averages[k] ?? null])
            )}
            detailLabels={AXIS_META.financial.detailLabels}
            anxietyScore={aa.economic_anxiety}
            anxietyDetails={{
              economic_anxiety: analytics.score_averages.economic_anxiety ?? null,
            }}
            anxietyLabels={AXIS_META.financial.anxietyLabels}
          />
        </div>
      </div>

      {/* ── Grade分布 + 要支援アラート ── */}
      <div className="grid grid-cols-12 gap-4">

        {/* Grade分布 */}
        <div className="col-span-4 glass-card-static p-5 flex flex-col gap-4">
          <h3 className="text-[13px] font-semibold" style={{ color: "#EDEDEF" }}>Grade分布</h3>
          <GradeDistribution distribution={analytics.grade_distribution} total={analytics.total} />

          {/* 総評 */}
          <div className="pt-3 mt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: "#4B5563" }}>総括</p>
            <p className="text-[11px] leading-relaxed" style={{ color: "#8A8F98" }}>
              回答者全体では過去・現在・未来のすべての軸で準備が不十分な状態にある選手が多く、
              特に「現在」の行動実践度と「未来」の計画明確度が低い傾向にあります。
              早期のコンサルティング介入が重要です。
            </p>
          </div>
        </div>

        {/* 要支援アラート */}
        <div className="col-span-8 glass-card-static flex flex-col">
          <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <AlertTriangle size={14} style={{ color: "#EF4444" }} />
            <h3 className="text-[13px] font-semibold" style={{ color: "#EDEDEF" }}>要支援アスリート</h3>
            <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: "rgba(239,68,68,0.12)", color: "#F87171", border: "1px solid rgba(239,68,68,0.2)" }}>
              複数軸でC/D判定
            </span>
          </div>

          <div className="overflow-y-auto" style={{ maxHeight: 300 }}>
            {analytics.alert_athletes.length === 0 ? (
              <div className="flex items-center justify-center py-10">
                <p className="text-[13px]" style={{ color: "#4B5563" }}>要支援者なし</p>
              </div>
            ) : analytics.alert_athletes.map((a, i) => {
              const grades = [
                { label: "過去", g: a.past_grade },
                { label: "現在", g: a.present_grade },
                { label: "未来", g: a.future_grade },
                { label: "金融", g: a.financial_grade },
              ];
              const GCOL: Record<string, string> = { A: "#22C55E", B: "#818CF8", C: "#EAB308", D: "#EF4444" };
              const isLast = i === analytics.alert_athletes.length - 1;
              return (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5"
                  style={{ borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0"
                    style={{ background: "rgba(239,68,68,0.15)", color: "#F87171" }}>
                    {a.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium" style={{ color: "#EDEDEF" }}>{a.name}</p>
                    <p className="text-[11px]" style={{ color: "#8A8F98" }}>{a.sport}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {grades.map(({ label, g }) => (
                      <div key={label} className="flex flex-col items-center gap-0.5">
                        <span className="text-[8px]" style={{ color: "#4B5563" }}>{label}</span>
                        <span className="text-[13px] font-black font-mono w-7 h-7 flex items-center justify-center rounded-lg"
                          style={{ color: GCOL[g] ?? "#8A8F98", background: `${GCOL[g] ?? "#8A8F98"}20` }}>
                          {g}
                        </span>
                      </div>
                    ))}
                    {/* 総合得点 */}
                    <div className="flex flex-col items-center gap-0.5 ml-1">
                      <span className="text-[8px]" style={{ color: "#4B5563" }}>総合</span>
                      <span className="text-[11px] font-bold font-mono px-1.5 py-0.5 rounded-lg"
                        style={{ color: "#818CF8", background: "rgba(129,140,248,0.15)", minWidth: 36, textAlign: "center" }}>
                        {a.overall_score !== null ? `${a.overall_score}` : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── 個人別 3軸レポート ── */}
      {responses.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-[14px] font-semibold flex items-center gap-2" style={{ color: "#EDEDEF" }}>
            個人別 4軸診断レポート
            <span className="text-[11px] font-normal" style={{ color: "#4B5563" }}>
              — クリックで詳細展開
            </span>
          </h3>
          {responses.map((r, i) => (
            <AthleteReportCard key={i} response={r} />
          ))}
        </div>
      )}
    </div>
  );
}
