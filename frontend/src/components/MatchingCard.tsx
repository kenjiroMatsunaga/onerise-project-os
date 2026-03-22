import { ArrowRight } from "lucide-react";
import { MATCHINGS, MATCHING_STATUS_LABELS } from "../data/mock";

const MATCH_STYLE: Record<string, { bg: string; color: string }> = {
  suggested:     { bg: "rgba(139,92,246,0.12)", color: "#A78BFA" },
  introduced:    { bg: "rgba(59,130,246,0.12)", color: "#60A5FA" },
  in_discussion: { bg: "rgba(234,179,8,0.12)",  color: "#EAB308" },
  accepted:      { bg: "rgba(34,197,94,0.12)",  color: "#22C55E" },
  rejected:      { bg: "rgba(239,68,68,0.12)",  color: "#F87171" },
};

function ScoreRing({ score }: { score: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 80 ? "#22C55E" : score >= 60 ? "#5E6AD2" : "#EAB308";

  return (
    <div className="relative flex-shrink-0" style={{ width: 44, height: 44 }}>
      <svg width="44" height="44" className="-rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
        <circle cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${fill} ${circ - fill}`} strokeLinecap="round" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold font-mono"
        style={{ color }}>{score}</span>
    </div>
  );
}

export function MatchingCard() {
  return (
    <div className="glass-card-static flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-[15px] font-semibold" style={{ color: "#EDEDEF" }}>最近のマッチング</h2>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full"
          style={{ background: "rgba(94,106,210,0.15)", color: "#818CF8" }}>
          {MATCHINGS.length}件
        </span>
      </div>

      <div className="flex-1 divide-y" style={{ '--tw-divide-opacity': 1 } as React.CSSProperties}>
        {MATCHINGS.map((m, i) => {
          const st = MATCH_STYLE[m.status] ?? MATCH_STYLE.suggested;
          return (
            <div key={i}
              className="flex items-center gap-3 px-5 py-3.5 transition-colors duration-150 cursor-pointer"
              style={{ borderColor: "rgba(255,255,255,0.04)" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
            >
              <ScoreRing score={m.score} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[13px] font-medium truncate" style={{ color: "#EDEDEF" }}>{m.athleteName}</span>
                  <ArrowRight size={11} style={{ color: "#4B5563", flexShrink: 0 }} />
                  <span className="text-[12px] truncate" style={{ color: "#8A8F98" }}>{m.sponsorName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{ background: st.bg, color: st.color }}>
                    {MATCHING_STATUS_LABELS[m.status]}
                  </span>
                  <span className="text-[11px]" style={{ color: "#4B5563" }}>{m.updatedAt}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
