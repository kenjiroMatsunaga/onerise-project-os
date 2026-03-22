import { Building2, GraduationCap, Rocket, Heart } from "lucide-react";
import { SPONSORS } from "../data/mock";

const TYPE_ICONS: Record<string, React.ComponentType<{ size: number }>> = {
  corporate: Building2,
  school:    GraduationCap,
  startup:   Rocket,
  npo:       Heart,
};

export function SponsorCard() {
  return (
    <div className="glass-card-static flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-[15px] font-semibold" style={{ color: "#EDEDEF" }}>スポンサー</h2>
        <button className="btn-accent text-[11px] py-1 px-3">+ 追加</button>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-3 p-4">
        {SPONSORS.map(s => {
          const Icon = TYPE_ICONS[s.type] ?? Building2;
          return (
            <div key={s.id}
              className="flex flex-col gap-2 p-3 rounded-xl transition-all duration-200 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(94,106,210,0.3)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)"; }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(94,106,210,0.15)" }}>
                <Icon size={14} />
              </div>
              <p className="text-[12px] font-medium leading-tight" style={{ color: "#EDEDEF" }}>{s.name}</p>
              <p className="text-[11px]" style={{ color: "#8A8F98" }}>{s.industry}</p>
              <div className="flex items-center gap-1 mt-auto">
                <span className="text-[10px] font-mono font-semibold" style={{ color: "#5E6AD2" }}>{s.matchCount}</span>
                <span className="text-[10px]" style={{ color: "#4B5563" }}>マッチ</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
