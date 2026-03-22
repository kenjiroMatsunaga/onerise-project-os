import { ChevronRight } from "lucide-react";
import { ATHLETES, STATUS_LABELS, CAREER_LABELS } from "../data/mock";

const STATUS_STYLE: Record<string, { bg: string; color: string; dot: string }> = {
  active:        { bg: "rgba(34,197,94,0.12)",  color: "#22C55E", dot: "#22C55E" },
  transitioning: { bg: "rgba(234,179,8,0.12)",  color: "#EAB308", dot: "#EAB308" },
  retired:       { bg: "rgba(139,92,246,0.12)", color: "#A78BFA", dot: "#A78BFA" },
};

export function AthleteTable() {
  return (
    <div className="glass-card-static flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-[15px] font-semibold" style={{ color: "#EDEDEF" }}>アスリート一覧</h2>
        <button className="text-[12px] font-medium flex items-center gap-1 transition-colors duration-150 cursor-pointer"
          style={{ color: "#5E6AD2" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#818CF8"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#5E6AD2"}
        >
          全員表示 <ChevronRight size={13} />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              {["名前", "競技", "ステータス", "セッション", "市場価値", "進路"].map(h => (
                <th key={h} className="px-5 py-3 text-left text-[11px] font-medium tracking-wider uppercase"
                  style={{ color: "#4B5563" }}>{h}</th>
              ))}
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {ATHLETES.map((a, i) => {
              const st = STATUS_STYLE[a.status] ?? STATUS_STYLE.active;
              const pct = Math.round((a.sessionProgress / 15) * 100);
              const isLast = i === ATHLETES.length - 1;
              return (
                <tr key={a.id}
                  className="transition-colors duration-150 cursor-pointer"
                  style={{ borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.04)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
                >
                  {/* Name */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0"
                        style={{ background: "rgba(94,106,210,0.2)", color: "#818CF8" }}>
                        {a.name[0]}
                      </div>
                      <span className="text-[13px] font-medium" style={{ color: "#EDEDEF" }}>{a.name}</span>
                    </div>
                  </td>

                  {/* Sport */}
                  <td className="px-5 py-3.5">
                    <span className="text-[13px]" style={{ color: "#8A8F98" }}>{a.sport}</span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
                      style={{ background: st.bg, color: st.color }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.dot }} />
                      {STATUS_LABELS[a.status]}
                    </span>
                  </td>

                  {/* Session progress */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5 min-w-[100px]">
                      <div className="progress-track flex-1">
                        <div className="progress-fill"
                          style={{
                            width: `${pct}%`,
                            background: pct >= 80
                              ? "linear-gradient(90deg, #22C55E, #4ADE80)"
                              : pct >= 40
                              ? "linear-gradient(90deg, #5E6AD2, #818CF8)"
                              : "linear-gradient(90deg, #EAB308, #FDE047)",
                          }} />
                      </div>
                      <span className="text-[11px] font-mono flex-shrink-0" style={{ color: "#8A8F98" }}>
                        {a.sessionProgress}/15
                      </span>
                    </div>
                  </td>

                  {/* Market value */}
                  <td className="px-5 py-3.5">
                    <span className="text-[13px] font-mono font-medium"
                      style={{ color: a.marketValue >= 80 ? "#22C55E" : a.marketValue >= 60 ? "#818CF8" : "#EAB308" }}>
                      {a.marketValue}
                    </span>
                  </td>

                  {/* Career */}
                  <td className="px-5 py-3.5">
                    <span className="text-[12px]" style={{ color: "#8A8F98" }}>
                      {CAREER_LABELS[a.careerPath] ?? "—"}
                    </span>
                  </td>

                  {/* Arrow */}
                  <td className="px-5 py-3.5">
                    <ChevronRight size={14} style={{ color: "#4B5563" }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
