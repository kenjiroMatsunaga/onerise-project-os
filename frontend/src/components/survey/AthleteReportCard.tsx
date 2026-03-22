import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { SurveyResponse } from "../../hooks/useSurveyData";

const GRADE_STYLE: Record<string, { color: string; bg: string }> = {
  A: { color: "#22C55E", bg: "rgba(34,197,94,0.15)" },
  B: { color: "#818CF8", bg: "rgba(129,140,248,0.15)" },
  C: { color: "#EAB308", bg: "rgba(234,179,8,0.15)" },
  D: { color: "#EF4444", bg: "rgba(239,68,68,0.15)" },
};

const AXIS_LABELS = { past: "過去", present: "現在", future: "未来", financial: "金融" } as const;

interface Props {
  response: SurveyResponse;
}

export function AthleteReportCard({ response: r }: Props) {
  const [open, setOpen] = useState(false);

  const axes = (["past", "present", "future", "financial"] as const).map(axis => ({
    axis,
    label: AXIS_LABELS[axis],
    ev:    r.axis_evals[axis],
    score: axis === "future" ? r.axis_scores.future_plan
         : axis === "financial" ? r.axis_scores.financial
         : r.axis_scores[axis],
  }));

  return (
    <div className="rounded-[16px] overflow-hidden transition-all duration-200"
      style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>

      {/* Row header */}
      <button
        className="w-full flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors duration-150"
        style={{ textAlign: "left" }}
        onClick={() => setOpen(o => !o)}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
      >
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold flex-shrink-0"
          style={{ background: "rgba(94,106,210,0.2)", color: "#818CF8" }}>
          {r.name[0]}
        </div>

        {/* Name + sport */}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold" style={{ color: "#EDEDEF" }}>{r.name}</p>
          <p className="text-[11px]" style={{ color: "#8A8F98" }}>{r.sport} · {r.career_years ?? "?"}年</p>
        </div>

        {/* Axis grades */}
        <div className="flex items-center gap-2">
          {axes.map(({ label, ev }) => {
            const st = GRADE_STYLE[ev.grade];
            return (
              <div key={label} className="flex flex-col items-center gap-0.5">
                <span className="text-[8px] font-medium" style={{ color: "#4B5563" }}>{label}</span>
                <span className="text-[13px] font-black font-mono w-7 h-7 flex items-center justify-center rounded-lg"
                  style={{ color: st.color, background: st.bg }}>
                  {ev.grade}
                </span>
              </div>
            );
          })}
        </div>

        {/* Expand icon */}
        <div style={{ color: "#4B5563" }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </button>

      {/* Expanded detail */}
      {open && (
        <div className="px-5 pb-5 space-y-4 animate-fade-in"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="grid grid-cols-4 gap-4 pt-4">
            {axes.map(({ axis, label, ev, score }) => {
              const st = GRADE_STYLE[ev.grade];
              return (
                <div key={axis} className="flex flex-col gap-2 p-4 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium" style={{ color: "#8A8F98" }}>{label}</span>
                    <span className="text-[14px] font-black font-mono px-2 py-0.5 rounded-lg"
                      style={{ color: st.color, background: st.bg }}>
                      {ev.grade}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold" style={{ color: ev.color }}>{ev.title}</p>
                  <p className="text-[10px] leading-relaxed" style={{ color: "#4B5563" }}>{ev.text}</p>
                  {score !== null && score !== undefined && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                        <div className="h-full rounded-full"
                          style={{ width: `${((score - 1) / 5) * 100}%`, background: ev.color }} />
                      </div>
                      <span className="text-[10px] font-mono" style={{ color: ev.color }}>{score.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
