import { ATHLETES } from "../data/mock";

// Show session dot grid for one athlete
function SessionGrid({ name, progress, total = 15 }: { name: string; progress: number; total?: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium" style={{ color: "#EDEDEF" }}>{name}</span>
        <span className="text-[11px] font-mono" style={{ color: "#8A8F98" }}>{progress}/{total}</span>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: total }, (_, i) => {
          const done = i < progress;
          const current = i === progress;
          return (
            <div key={i}
              title={`Session ${i + 1}: ${done ? "完了" : current ? "進行中" : "未実施"}`}
              className="session-dot"
              style={{
                background: done
                  ? "linear-gradient(135deg, #5E6AD2, #818CF8)"
                  : current
                  ? "rgba(94,106,210,0.5)"
                  : "rgba(255,255,255,0.08)",
                boxShadow: done ? "0 0 6px rgba(94,106,210,0.4)" : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function SessionProgressCard() {
  // Show top 4 athletes by progress
  const sorted = [...ATHLETES].sort((a, b) => b.sessionProgress - a.sessionProgress).slice(0, 4);

  return (
    <div className="glass-card-static flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-[15px] font-semibold" style={{ color: "#EDEDEF" }}>セッション進捗</h2>
        <span className="text-[11px]" style={{ color: "#8A8F98" }}>全15回</span>
      </div>

      <div className="flex-1 flex flex-col gap-5 px-5 py-4">
        {sorted.map(a => (
          <SessionGrid key={a.id} name={a.name} progress={a.sessionProgress} />
        ))}
      </div>
    </div>
  );
}
