interface Props {
  distribution: Record<string, Record<string, number>>;
  total: number;
}

const GRADE_COLOR: Record<string, string> = {
  A: "#22C55E", B: "#818CF8", C: "#EAB308", D: "#EF4444",
};

const AXIS_META: Record<string, { label: string; accent: string }> = {
  past:      { label: "過去",   accent: "#818CF8" },
  present:   { label: "現在",   accent: "#22C55E" },
  future:    { label: "未来",   accent: "#F97316" },
  financial: { label: "金融",   accent: "#F59E0B" },
};

export function GradeDistribution({ distribution, total }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {(["past", "present", "future", "financial"] as const).map(axis => {
        const dist = distribution[axis] ?? {};
        const meta = AXIS_META[axis];

        return (
          <div key={axis} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold" style={{ color: meta.accent }}>{meta.label}</span>
            </div>

            {/* Stacked bar */}
            <div className="flex rounded-full overflow-hidden h-5" style={{ gap: 1 }}>
              {(["A", "B", "C", "D"] as const).map(grade => {
                const count = dist[grade] ?? 0;
                const pct = total > 0 ? (count / total) * 100 : 0;
                if (pct === 0) return null;
                return (
                  <div key={grade} className="flex items-center justify-center text-[9px] font-bold transition-all duration-700"
                    title={`${grade}: ${count}名`}
                    style={{ width: `${pct}%`, background: GRADE_COLOR[grade], color: "#020203", minWidth: 20 }}>
                    {count}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex gap-3">
              {(["A", "B", "C", "D"] as const).map(grade => {
                const count = dist[grade] ?? 0;
                return (
                  <div key={grade} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-sm" style={{ background: GRADE_COLOR[grade] }} />
                    <span className="text-[10px] font-mono" style={{ color: "#8A8F98" }}>
                      {grade}:{count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
