import { ATHLETES } from "../data/mock";

const SKILLS = ["leadership", "communication", "resilience", "teamwork"] as const;
const SKILL_JP: Record<string, string> = {
  leadership: "リーダーシップ", communication: "コミュニケーション",
  resilience: "メンタル強さ",   teamwork: "チームワーク",
};

// Horizontal bar chart for skills
function SkillBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[11px] w-20 flex-shrink-0 text-right" style={{ color: "#8A8F98" }}>{label}</span>
      <div className="flex-1 progress-track">
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-[11px] font-mono w-7 flex-shrink-0" style={{ color: "#EDEDEF" }}>{value}</span>
    </div>
  );
}

export function SkillRadarCard() {
  // Highlight top athlete
  const top = ATHLETES.find(a => a.id === "3")!;
  const colors = ["#5E6AD2", "#22C55E", "#F97316", "#818CF8"];

  return (
    <div className="glass-card-static flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-[15px] font-semibold" style={{ color: "#EDEDEF" }}>スキル分析</h2>
        <span className="text-[12px]" style={{ color: "#8A8F98" }}>{top.name}</span>
      </div>

      <div className="flex-1 flex flex-col gap-3 px-5 py-4">
        {/* Market value big number */}
        <div className="flex items-end gap-2 mb-2">
          <span className="text-4xl font-bold font-mono text-gradient">{top.marketValue}</span>
          <span className="text-[13px] mb-1" style={{ color: "#8A8F98" }}>市場価値スコア</span>
        </div>

        {SKILLS.map((sk, i) => (
          <SkillBar key={sk} label={SKILL_JP[sk]} value={top.skills[sk]} color={colors[i]} />
        ))}
      </div>
    </div>
  );
}
