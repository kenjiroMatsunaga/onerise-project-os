type ScoreDistribution = Record<string, number>;

// スコアに対応する色（1=低→赤、6=高→緑）
const SCORE_COLORS: Record<string, string> = {
  "1": "#EF4444", "2": "#F97316", "3": "#EAB308",
  "4": "#84CC16", "5": "#22C55E", "6": "#10B981",
};

interface Props {
  label: string;
  average: number | null;
  distribution: ScoreDistribution;
  maxCount: number;
}

export function ScoreBar({ label, average, distribution, maxCount }: Props) {
  const avg = average ?? 0;
  // 平均スコアの色（線形補間）
  const avgColor = avg >= 4.5 ? "#22C55E" : avg >= 3 ? "#5E6AD2" : "#F97316";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] leading-tight flex-1" style={{ color: "#8A8F98" }}>{label}</p>
        <span className="text-[13px] font-bold font-mono flex-shrink-0" style={{ color: avgColor }}>
          {average !== null ? average.toFixed(1) : "—"}
        </span>
      </div>

      {/* Distribution mini bar chart */}
      <div className="flex items-end gap-0.5 h-10">
        {[1, 2, 3, 4, 5, 6].map(score => {
          const count = distribution?.[String(score)] ?? 0;
          const height = maxCount > 0 ? Math.max((count / maxCount) * 100, count > 0 ? 8 : 0) : 0;
          return (
            <div key={score} className="flex flex-col items-center gap-0.5 flex-1" title={`${score}点: ${count}人`}>
              <div className="w-full rounded-sm transition-all duration-500"
                style={{ height: `${height}%`, background: SCORE_COLORS[String(score)], opacity: 0.85, minHeight: count > 0 ? 2 : 0 }} />
            </div>
          );
        })}
      </div>

      {/* Score axis labels */}
      <div className="flex justify-between">
        <span className="text-[9px]" style={{ color: "#4B5563" }}>低 1</span>
        <span className="text-[9px]" style={{ color: "#4B5563" }}>高 6</span>
      </div>
    </div>
  );
}
