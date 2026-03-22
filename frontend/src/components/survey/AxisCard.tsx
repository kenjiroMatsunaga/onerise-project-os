import type { AxisEval } from "../../hooks/useSurveyData";

interface Props {
  axis: "past" | "present" | "future" | "financial";
  label: string;
  sublabel: string;
  score: number | null;
  eval: AxisEval;
  details: Record<string, number | null>;
  detailLabels: Record<string, string>;
  // 未来軸専用
  anxietyScore?: number | null;
  anxietyDetails?: Record<string, number | null>;
  anxietyLabels?: Record<string, string>;
}

const AXIS_META = {
  past:      { icon: "◎", accent: "#818CF8", bg: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.2)" },
  present:   { icon: "●", accent: "#22C55E", bg: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.2)" },
  future:    { icon: "◆", accent: "#F97316", bg: "rgba(249,115,22,0.08)",  border: "rgba(249,115,22,0.2)" },
  financial: { icon: "¥", accent: "#F59E0B", bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.2)" },
};

const GRADE_BG: Record<string, string> = {
  A: "rgba(34,197,94,0.15)",
  B: "rgba(129,140,248,0.15)",
  C: "rgba(234,179,8,0.15)",
  D: "rgba(239,68,68,0.15)",
};

function MiniGauge({ score, color }: { score: number | null; color: string }) {
  if (score === null) return null;
  const pct = ((score - 1) / 5) * 100;
  const r = 28;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ * 0.75; // 3/4 circle
  const offset = circ * 0.125;            // start at 225deg

  return (
    <div className="relative flex-shrink-0" style={{ width: 72, height: 72 }}>
      <svg width="72" height="72" style={{ transform: "rotate(135deg)" }}>
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5"
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeDashoffset={-offset} strokeLinecap="round" />
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={`${fill} ${circ - fill}`} strokeDashoffset={-offset}
          strokeLinecap="round" style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[15px] font-bold font-mono leading-none" style={{ color }}>
          {score.toFixed(1)}
        </span>
        <span className="text-[8px] mt-0.5" style={{ color: "#4B5563" }}>/6</span>
      </div>
    </div>
  );
}

export function AxisCard(props: Props) {
  const meta = AXIS_META[props.axis];
  const ev = props.eval;

  return (
    <div className="flex flex-col gap-0 rounded-[20px] overflow-hidden"
      style={{ border: `1px solid ${meta.border}`, background: meta.bg }}>

      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
            style={{ background: `${meta.accent}22`, border: `1px solid ${meta.accent}44` }}>
            <span style={{ color: meta.accent }}>{meta.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-bold" style={{ color: "#EDEDEF" }}>{props.label}</h3>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: `${meta.accent}22`, color: meta.accent }}>
                {props.sublabel}
              </span>
            </div>
          </div>
        </div>
        <MiniGauge score={props.score} color={meta.accent} />
      </div>

      {/* Grade + title */}
      <div className="mx-5 mb-3 flex items-center gap-3 p-3 rounded-xl"
        style={{ background: GRADE_BG[ev.grade] ?? "rgba(255,255,255,0.05)" }}>
        <span className="text-[22px] font-black font-mono flex-shrink-0" style={{ color: ev.color }}>
          {ev.grade}
        </span>
        <span className="text-[13px] font-semibold leading-tight" style={{ color: ev.color }}>
          {ev.title}
        </span>
      </div>

      {/* Evaluation text */}
      <p className="px-5 pb-4 text-[12px] leading-relaxed" style={{ color: "#8A8F98" }}>
        {ev.text}
      </p>

      {/* Divider */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", margin: "0 20px" }} />

      {/* Detail scores */}
      <div className="p-5 pt-4 flex flex-col gap-2.5">
        <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "#4B5563" }}>
          {props.axis === "future" ? "計画指標" : props.axis === "financial" ? "金融指標" : "スコア内訳"}
        </p>
        {Object.entries(props.detailLabels).map(([key, lbl]) => {
          const val = props.details[key];
          const pct = val ? ((val - 1) / 5) * 100 : 0;
          const barColor = val ? (val >= 4 ? "#22C55E" : val >= 3 ? meta.accent : "#EAB308") : "#4B5563";
          return (
            <div key={key} className="flex items-center gap-2.5">
              <span className="text-[11px] w-24 flex-shrink-0 text-right" style={{ color: "#8A8F98" }}>{lbl}</span>
              <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: barColor }} />
              </div>
              <span className="text-[11px] font-mono font-bold w-4 text-right"
                style={{ color: val ? barColor : "#4B5563" }}>
                {val ?? "—"}
              </span>
            </div>
          );
        })}

        {/* 未来軸の不安指標 */}
        {props.anxietyDetails && props.anxietyLabels && (
          <>
            <p className="text-[10px] uppercase tracking-widest font-medium mt-2 mb-1" style={{ color: "#4B5563" }}>
              不安指標
            </p>
            {Object.entries(props.anxietyLabels).map(([key, lbl]) => {
              const val = props.anxietyDetails![key];
              // 不安は高いほど警告色
              const barColor = val ? (val >= 4 ? "#EF4444" : val >= 3 ? "#EAB308" : "#22C55E") : "#4B5563";
              const pct = val ? ((val - 1) / 5) * 100 : 0;
              return (
                <div key={key} className="flex items-center gap-2.5">
                  <span className="text-[11px] w-24 flex-shrink-0 text-right" style={{ color: "#8A8F98" }}>{lbl}</span>
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: barColor }} />
                  </div>
                  <span className="text-[11px] font-mono font-bold w-4 text-right" style={{ color: val ? barColor : "#4B5563" }}>
                    {val ?? "—"}
                  </span>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
