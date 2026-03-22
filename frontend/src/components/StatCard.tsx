import { TrendingUp } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  delta: string;
  color: string;
}

export function StatCard({ label, value, delta, color }: StatCardProps) {
  return (
    <div className="glass-card p-5 flex flex-col gap-3">
      {/* Color indicator bar */}
      <div className="w-8 h-1 rounded-full" style={{ background: color }} />

      <div>
        <p className="text-[13px] font-medium mb-1.5" style={{ color: "#8A8F98" }}>{label}</p>
        <p className="text-3xl font-semibold font-mono leading-none" style={{ color: "#EDEDEF" }}>{value}</p>
      </div>

      <div className="flex items-center gap-1.5">
        <TrendingUp size={12} style={{ color: "#22C55E" }} />
        <span className="text-[12px] font-medium" style={{ color: "#22C55E" }}>{delta}</span>
        <span className="text-[11px]" style={{ color: "#4B5563" }}>先月比</span>
      </div>
    </div>
  );
}
