/**
 * カテゴリスコアをSVGで六角形レーダーチャート風に表示
 */
interface Props {
  scores: Record<string, number | null>;
}

const CATEGORIES = ["キャリア意識", "サポート環境", "スキル認識", "財務準備度", "不安度"];
const MAX_SCORE = 6;

export function CategoryRadar({ scores }: Props) {
  const cx = 110, cy = 110, r = 80;
  const n = CATEGORIES.length;

  // 頂点座標の計算（上から時計回り）
  const point = (i: number, radius: number): [number, number] => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  // グリッド（同心円）
  const gridLevels = [1, 2, 3, 4, 5, 6];

  // データポリゴン
  const dataPoints = CATEGORIES.map((cat, i) => {
    const score = scores[cat] ?? 0;
    const ratio = score / MAX_SCORE;
    return point(i, r * ratio);
  });
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";

  const scoreColor = (s: number | null) => {
    if (!s) return "#4B5563";
    return s >= 4.5 ? "#22C55E" : s >= 3 ? "#818CF8" : "#F97316";
  };

  return (
    <svg viewBox="0 0 220 220" className="w-full max-w-[220px] mx-auto">
      {/* Grid rings */}
      {gridLevels.map(level => {
        const pts = Array.from({ length: n }, (_, i) => point(i, r * (level / MAX_SCORE)));
        const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
        return (
          <path key={level} d={path}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={level === MAX_SCORE ? 1.5 : 0.8} />
        );
      })}

      {/* Axis lines */}
      {CATEGORIES.map((_, i) => {
        const [x, y] = point(i, r);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={0.8} />;
      })}

      {/* Data polygon */}
      <path d={dataPath} fill="rgba(94,106,210,0.2)" stroke="#5E6AD2" strokeWidth={2} strokeLinejoin="round" />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="#5E6AD2" stroke="#0a0a0c" strokeWidth={1.5} />
      ))}

      {/* Labels */}
      {CATEGORIES.map((cat, i) => {
        const [x, y] = point(i, r + 20);
        const score = scores[cat];
        const anchor = x < cx - 5 ? "end" : x > cx + 5 ? "start" : "middle";
        return (
          <g key={cat}>
            <text x={x} y={y - 2} textAnchor={anchor} fontSize={9} fill="#8A8F98">{cat}</text>
            <text x={x} y={y + 9} textAnchor={anchor} fontSize={10} fontWeight="bold"
              fill={scoreColor(score)} fontFamily="'Fira Code', monospace">
              {score !== null && score !== undefined ? score.toFixed(1) : "—"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
