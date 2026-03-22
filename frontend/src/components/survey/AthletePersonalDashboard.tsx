import { useState, useCallback } from "react";
import { ArrowLeft, User, RefreshCw, AlertTriangle, X, CheckCircle } from "lucide-react";
import {
  useAthleteByName,
  useAthleteProgress,
  useAthleteSurvey,
} from "../../hooks/useSurveyData";

interface Props {
  searchName: string;
  onBack: () => void;
}

const GRADE_STYLE: Record<string, { color: string; bg: string; border: string }> = {
  A: { color: "#22C55E", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)" },
  B: { color: "#818CF8", bg: "rgba(129,140,248,0.12)", border: "rgba(129,140,248,0.25)" },
  C: { color: "#EAB308", bg: "rgba(234,179,8,0.12)",   border: "rgba(234,179,8,0.25)" },
  D: { color: "#EF4444", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)" },
};

const AXIS_CONFIG = [
  { key: "past",      label: "過去",       sublabel: "経験・蓄積",   accent: "#818CF8", scoreKey: "past" },
  { key: "present",   label: "現在",       sublabel: "準備・行動",   accent: "#22C55E", scoreKey: "present" },
  { key: "future",    label: "未来",       sublabel: "計画・展望",   accent: "#F97316", scoreKey: "future_plan" },
  { key: "financial", label: "金融リテラシー", sublabel: "資産・経済知識", accent: "#F59E0B", scoreKey: "financial" },
] as const;

// ─── 問題提起 質問ラベル ───
const QUESTION_KEYS = [
  "career_consideration", "support_opportunity", "support_system",
  "career_anxiety", "vision_clarity", "sport_involvement", "action_level",
  "skill_clarity", "missing_skill_clarity",
  "asset_knowledge", "asset_preparation", "asset_plan", "economic_anxiety",
] as const;

const QUESTION_LABELS: Record<string, string> = {
  career_consideration:  "セカンドキャリアについてどれくらい考えてきたか",
  support_opportunity:   "セカンドキャリアのサポートを受けられる機会があったか",
  support_system:        "キャリアをサポートしてくれる体制が周囲にあるか",
  career_anxiety:        "将来のキャリアに対する不安をどれくらい感じるか",
  vision_clarity:        "実現したいビジョン・目標は明確化しているか",
  sport_involvement:     "セカンドキャリアでもスポーツに関わりたいか",
  action_level:          "ビジョンに向けた具体的な計画が明確化しているか",
  skill_clarity:         "活かせる強み・スキルは明確化しているか",
  missing_skill_clarity: "必要な新たなスキル・知識は明確化しているか",
  asset_knowledge:       "引退後の資産形成に関する知識を持っているか",
  asset_preparation:     "生活に向けた資産形成の準備はできているか",
  asset_plan:            "資産形成に関する目標と計画は明確化しているか",
  economic_anxiety:      "引退後の経済的安定に不安は感じるか",
};


// ─── ガントチャート定義（12ヶ月 4月〜3月）───
const GANTT_ROWS = [
  { label: "キャリアの土台作り",     phase: 1, start: 0, end: 2 },
  { label: "課題解決と行動計画",     phase: 2, start: 2, end: 4 },
  { label: "自己の能力を定義する",   phase: 3, start: 4, end: 6 },
  { label: "キャリアの軸を確立する", phase: 4, start: 6, end: 9 },
  { label: "新しい自分としての実践", phase: 5, start: 9, end: 12 },
];
const GANTT_MONTHS = ["4月","5月","6月","7月","8月","9月","10月","11月","12月","1月","2月","3月"];
const GANTT_YEAR1_SPAN = 9; // 4月-12月

// ─── フェーズ開始セッション（大型モーダル対象）───
const PHASE_START_SESSIONS = new Set([1, 4, 7, 10, 13]);

// ─── レーダーチャート軸定義 ───
const RADAR_AXES = [
  { label: "過去",     key: "past",              invert: false },
  { label: "現在",     key: "present",            invert: false },
  { label: "将来計画", key: "future_plan",         invert: false },
  { label: "安心感",   key: "anxiety",             invert: true  },
  { label: "金融力",   key: "financial",           invert: false },
  { label: "経済安定", key: "economic_anxiety",    invert: true  },
] as const;

function normalizeAxis(score: number | null, invert: boolean): number {
  if (score === null) return 0;
  const v = invert ? 7 - score : score;
  return Math.max(0, Math.min(1, (v - 1) / 5));
}

function radarPoints(vals: number[], cx: number, cy: number, maxR: number): string {
  const n = vals.length;
  return vals.map((v, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return `${cx + v * maxR * Math.cos(a)},${cy + v * maxR * Math.sin(a)}`;
  }).join(" ");
}

// ─── OneRise キャリア変革プログラム（全5フェーズ × 3セッション = 15回）───
const PHASE_COLOR: Record<number, { accent: string; bg: string; border: string }> = {
  1: { accent: "#818CF8", bg: "rgba(129,140,248,0.10)", border: "rgba(129,140,248,0.3)" },
  2: { accent: "#22C55E", bg: "rgba(34,197,94,0.10)",   border: "rgba(34,197,94,0.3)" },
  3: { accent: "#F97316", bg: "rgba(249,115,22,0.10)",  border: "rgba(249,115,22,0.3)" },
  4: { accent: "#F59E0B", bg: "rgba(245,158,11,0.10)",  border: "rgba(245,158,11,0.3)" },
  5: { accent: "#EC4899", bg: "rgba(236,72,153,0.10)",  border: "rgba(236,72,153,0.3)" },
};

interface SessionPlan {
  num: number;
  phase: number;
  phaseName: string;
  sessionName: string;
  theme: string;
  neurologicalLevel: string;
  works: string[];
}

const SESSION_PLAN: SessionPlan[] = [
  // ── Phase 1: キャリアの土台作り ──
  {
    num: 1, phase: 1,
    phaseName: "キャリアの土台作り",
    sessionName: "初回ヒアリング・現状把握",
    theme: "現状把握と自己分析",
    neurologicalLevel: "環境",
    works: [
      "現在の仕事・生活・人間関係といった「環境」を客観的に見つめ直す",
      "キャリアに関する現状の課題を明確化する",
      "プログラム全体のゴール・期待値を共有する",
    ],
  },
  {
    num: 2, phase: 1,
    phaseName: "キャリアの土台作り",
    sessionName: "自己分析ワーク",
    theme: "現状把握と自己分析",
    neurologicalLevel: "環境",
    works: [
      "これまでの経験を振り返り、強み・弱みを言語化する",
      "興味・関心・得意なことを整理する",
      "競技経験から得たスキル・能力を棚卸しする",
    ],
  },
  {
    num: 3, phase: 1,
    phaseName: "キャリアの土台作り",
    sessionName: "方向性の明確化",
    theme: "現状把握と自己分析",
    neurologicalLevel: "環境",
    works: [
      "自己分析の結果を統合し、方向性の仮説を立てる",
      "どのようなキャリアを歩んでいきたいか大まかな方向性を設定する",
      "次フェーズに向けたアクション課題を設定する",
    ],
  },
  // ── Phase 2: 課題解決と行動計画 ──
  {
    num: 4, phase: 2,
    phaseName: "課題解決と行動計画",
    sessionName: "課題の構造化",
    theme: "課題解決と改善",
    neurologicalLevel: "環境・行動",
    works: [
      "目標達成を妨げている根本的な課題を特定する",
      "課題を「環境・行動・スキル」の層で構造化する",
      "優先して取り組むべき課題を絞り込む",
    ],
  },
  {
    num: 5, phase: 2,
    phaseName: "課題解決と行動計画",
    sessionName: "自己理解の深化",
    theme: "課題解決と改善",
    neurologicalLevel: "環境・行動",
    works: [
      "課題を通じて、自身の思考や行動の癖（パターン）を深く理解する",
      "行動を阻む信念・思い込みを見つける",
      "新しい行動パターンの可能性を探る",
    ],
  },
  {
    num: 6, phase: 2,
    phaseName: "課題解決と行動計画",
    sessionName: "行動計画の策定",
    theme: "課題解決と改善",
    neurologicalLevel: "環境・行動",
    works: [
      "課題解決に向けた具体的で実行可能な行動計画を作成する",
      "短期・中期の行動目標を設定する",
      "計画の実行を支える仕組み・サポート体制を整える",
    ],
  },
  // ── Phase 3: 自己の能力を定義する ──
  {
    num: 7, phase: 3,
    phaseName: "自己の能力を定義する",
    sessionName: "能力の棚卸し",
    theme: "能力構築",
    neurologicalLevel: "能力",
    works: [
      "これまでの経験から得たスキルや知識をすべて洗い出す",
      "競技・仕事・生活で培った能力を客観的に把握する",
      "強みとなる能力を言語化・定義する",
    ],
  },
  {
    num: 8, phase: 3,
    phaseName: "自己の能力を定義する",
    sessionName: "必要能力の特定",
    theme: "能力構築",
    neurologicalLevel: "能力",
    works: [
      "キャリアの方向性に対し、現在備わっている能力を評価する",
      "今後強化すべき能力・スキルを明確化する",
      "能力ギャップを可視化する",
    ],
  },
  {
    num: 9, phase: 3,
    phaseName: "自己の能力を定義する",
    sessionName: "能力開発プランの策定",
    theme: "能力構築",
    neurologicalLevel: "能力",
    works: [
      "不足している能力を効率的に身につけるための学習計画を作成する",
      "具体的な学習リソース・方法を選定する",
      "能力開発の進捗を測る指標を設定する",
    ],
  },
  // ── Phase 4: キャリアの軸を確立する ──
  {
    num: 10, phase: 4,
    phaseName: "キャリアの軸を確立する",
    sessionName: "前半セッション統合振り返り",
    theme: "価値観の相互理解",
    neurologicalLevel: "価値観・信念",
    works: [
      "環境・行動・能力の繋がりを統合的に理解する",
      "これまでのセッションで得た気づきを整理する",
      "自分のキャリアパターン・傾向を俯瞰する",
    ],
  },
  {
    num: 11, phase: 4,
    phaseName: "キャリアの軸を確立する",
    sessionName: "価値観の言語化",
    theme: "価値観の相互理解",
    neurologicalLevel: "価値観・信念",
    works: [
      "「こうありたい」という内面的な価値観・信念を明確に言語化する",
      "キャリアにおいて譲れない大切なことを定義する",
      "価値観に基づいたキャリアの軸を確立する",
    ],
  },
  {
    num: 12, phase: 4,
    phaseName: "キャリアの軸を確立する",
    sessionName: "ネクストステップ設定",
    theme: "価値観の相互理解",
    neurologicalLevel: "価値観・信念",
    works: [
      "確立したキャリアの軸に基づき、今後の具体的な実践内容を定義する",
      "第5フェーズに向けた準備・課題を設定する",
      "サポートネットワーク・リソースを確認する",
    ],
  },
  // ── Phase 5: 新しい自分としての実践 ──
  {
    num: 13, phase: 5,
    phaseName: "新しい自分としての実践",
    sessionName: "アイデンティティの言語化",
    theme: "自己認識と実践アクション",
    neurologicalLevel: "自己認識（アイデンティティ）",
    works: [
      "「私は〇〇のプロです」と断言できる、新しい自分の定義を確立する",
      "セカンドキャリアにおける自分のブランドを言語化する",
      "新しいアイデンティティを体現するための行動指針を定める",
    ],
  },
  {
    num: 14, phase: 5,
    phaseName: "新しい自分としての実践",
    sessionName: "キャリアストーリー構築",
    theme: "自己認識と実践アクション",
    neurologicalLevel: "自己認識（アイデンティティ）",
    works: [
      "過去から未来の「ありたい姿」までを繋ぐ、一貫性のある自分の物語を構築する",
      "競技経験をセカンドキャリアの強みとして語り直す",
      "面接・自己紹介・ネットワーキングで使えるキャリアストーリーを完成させる",
    ],
  },
  {
    num: 15, phase: 5,
    phaseName: "新しい自分としての実践",
    sessionName: "90日ロードマップ策定",
    theme: "自己認識と実践アクション",
    neurologicalLevel: "自己認識（アイデンティティ）",
    works: [
      "明日から踏み出すための超具体的な90日間の行動計画を作成する",
      "プログラム全体の振り返りと成長の確認をする",
      "継続的な自己成長のための仕組みを設計する",
    ],
  },
];

function MiniGauge({ score, color }: { score: number | null; color: string }) {
  if (score === null) return <span className="text-[11px]" style={{ color: "#4B5563" }}>—</span>;
  const pct = ((score - 1) / 5) * 100;
  const r = 22;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ * 0.75;
  const offset = circ * 0.125;
  return (
    <div className="relative flex-shrink-0" style={{ width: 56, height: 56 }}>
      <svg width="56" height="56" style={{ transform: "rotate(135deg)" }}>
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4"
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeDashoffset={-offset} strokeLinecap="round" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${fill} ${circ - fill}`} strokeDashoffset={-offset}
          strokeLinecap="round" style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[12px] font-bold font-mono leading-none" style={{ color }}>{score.toFixed(1)}</span>
        <span className="text-[7px]" style={{ color: "#4B5563" }}>/6</span>
      </div>
    </div>
  );
}

export function AthletePersonalDashboard({ searchName, onBack }: Props) {
  const { data: athlete, loading: athleteLoading } = useAthleteByName(searchName);
  const { data: progress, loading: progressLoading } = useAthleteProgress(athlete?.id ?? null);
  const { data: surveys, loading: surveyLoading, error: surveyError } = useAthleteSurvey(searchName);
  const survey = surveys[0] ?? null;        // latest (newest first)
  const prevSurvey = surveys[1] ?? null;    // previous phase survey

  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [localCompleted, setLocalCompleted] = useState<Set<number>>(new Set());
  const [completing, setCompleting] = useState(false);

  // DBから完了済みセッションを初期化（progressが変わった時だけ）
  const completedFromDB = new Set(
    progress?.sessions.filter(s => s.status === "completed").map(s => s.session_number) ?? []
  );
  // ローカルの完了 + DBの完了をマージ
  const allCompleted = new Set([...completedFromDB, ...localCompleted]);

  const handleComplete = useCallback(async (num: number) => {
    if (allCompleted.has(num)) return;
    setCompleting(true);
    // ローカル即時反映
    setLocalCompleted(prev => new Set([...prev, num]));

    // ORC登録済みならAPIにも記録
    if (athlete?.id) {
      const today = new Date().toISOString().split("T")[0];
      try {
        await fetch("http://localhost:8000/api/v1/consultations/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            athlete_id: athlete.id,
            session_number: num,
            status: "completed",
            session_date: today,
          }),
        });
      } catch {
        // APIエラーはローカル反映のみで続行
      }
    }
    setCompleting(false);
    setSelectedNum(null);
  }, [allCompleted, athlete?.id]);

  const loading = athleteLoading || surveyLoading;
  const selectedPlan = selectedNum !== null ? SESSION_PLAN.find(s => s.num === selectedNum) ?? null : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <RefreshCw size={24} className="animate-spin" style={{ color: "#5E6AD2" }} />
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="flex flex-col gap-6 animate-slide-up">
        <button onClick={onBack} className="flex items-center gap-2 text-[13px] cursor-pointer w-fit transition-colors duration-150"
          style={{ color: "#8A8F98" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#EDEDEF"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#8A8F98"}>
          <ArrowLeft size={14} /> 戻る
        </button>
        <div className="glass-card p-10 text-center space-y-3">
          <AlertTriangle size={32} style={{ color: "#EAB308", margin: "0 auto" }} />
          <p className="text-[14px] font-semibold" style={{ color: "#EDEDEF" }}>
            「{searchName}」のアンケート回答が見つかりません
          </p>
          <p className="text-[12px]" style={{ color: "#4B5563" }}>
            {surveyError ?? "Googleフォームに該当する回答が存在しないか、氏名が一致しませんでした"}
          </p>
        </div>
      </div>
    );
  }

  const completedCount = allCompleted.size;
  const totalSessions = 15;
  const progressPct = Math.round((completedCount / totalSessions) * 100);

  const ax = survey.axis_scores;
  const sc = survey.scores;
  // 合計点数: 各質問の生スコア合計（不安系は7-スコアで反転）
  // 過去3問(max18) + 現在3問(max18) + 未来3問(max18) + 金融4問(max24) = max78
  const rawPoints: (number | null)[] = [
    sc.career_consideration, sc.support_opportunity, sc.skill_clarity,   // 過去
    sc.support_system, sc.vision_clarity, sc.action_level,               // 現在
    sc.sport_involvement, sc.missing_skill_clarity,                       // 未来（ポジティブ）
    sc.career_anxiety !== null && sc.career_anxiety !== undefined ? 7 - sc.career_anxiety : null, // 未来（不安反転）
    sc.asset_knowledge, sc.asset_preparation, sc.asset_plan,             // 金融（ポジティブ）
    sc.economic_anxiety !== null && sc.economic_anxiety !== undefined ? 7 - sc.economic_anxiety : null, // 金融（不安反転）
  ];
  const answeredPoints = rawPoints.filter((v): v is number => v !== null);
  const totalPoints = answeredPoints.length > 0 ? answeredPoints.reduce((a, b) => a + b, 0) : null;
  const overallScore = totalPoints;
  const overallGrade = totalPoints === null ? null
    : totalPoints >= 63 ? "A"
    : totalPoints >= 47 ? "B"
    : totalPoints >= 31 ? "C"
    : "D";

  return (
    <div className="space-y-6 animate-slide-up">

      {/* ── Back ── */}
      <button onClick={onBack} className="flex items-center gap-2 text-[13px] cursor-pointer w-fit transition-colors duration-150"
        style={{ color: "#8A8F98" }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#EDEDEF"}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#8A8F98"}>
        <ArrowLeft size={14} /> アンケート一覧に戻る
      </button>

      {/* ── Profile header ── */}
      <div className="glass-card p-6 flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
          style={{ background: "linear-gradient(135deg, rgba(94,106,210,0.3), rgba(129,140,248,0.2))", border: "1px solid rgba(94,106,210,0.3)", color: "#818CF8" }}>
          {survey.name[0]}
        </div>
        <div className="flex-1">
          <h2 className="text-[20px] font-bold" style={{ color: "#EDEDEF" }}>{survey.name}</h2>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-[12px]" style={{ color: "#8A8F98" }}>{survey.sport}</span>
            {survey.age && <span className="text-[12px]" style={{ color: "#8A8F98" }}>{survey.age}歳</span>}
            {survey.career_years && <span className="text-[12px]" style={{ color: "#8A8F98" }}>競技歴 {survey.career_years}年</span>}
            <span className="text-[12px]" style={{ color: "#4B5563" }}>{survey.gender}</span>
          </div>
        </div>
        <div className="flex flex-col items-center px-5 py-3 rounded-2xl"
          style={{ background: "linear-gradient(135deg, rgba(94,106,210,0.2), rgba(129,140,248,0.1))", border: "1px solid rgba(94,106,210,0.35)" }}>
          <span className="text-[10px] font-medium mb-0.5" style={{ color: "#8A8F98" }}>総合得点</span>
          <div className="flex items-end gap-1.5">
            <span className="text-[32px] font-black font-mono leading-none" style={{ color: "#818CF8" }}>
              {overallScore !== null ? overallScore : "—"}
            </span>
            <span className="text-[12px] font-mono mb-1" style={{ color: "#4B5563" }}>/78</span>
            {overallGrade && (
              <span className="text-[14px] font-black mb-0.5 ml-1"
                style={{ color: overallGrade === "A" ? "#22C55E" : overallGrade === "B" ? "#818CF8" : overallGrade === "C" ? "#EAB308" : "#EF4444" }}>
                {overallGrade}
              </span>
            )}
          </div>
        </div>
        {athlete ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px]"
            style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.2)", color: "#22C55E" }}>
            <User size={11} /> ORC登録済
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px]"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#4B5563" }}>
            <User size={11} /> 未登録
          </div>
        )}
      </div>

      {/* ── 4軸評価 ── */}
      <div>
        <h3 className="text-[13px] font-semibold mb-3" style={{ color: "#EDEDEF" }}>4軸診断結果</h3>
        <div className="grid grid-cols-4 gap-4">
          {AXIS_CONFIG.map(({ key, label, sublabel, accent, scoreKey }) => {
            const ev = survey.axis_evals[key as keyof typeof survey.axis_evals];
            const score = survey.axis_scores[scoreKey as keyof typeof survey.axis_scores] as number | null;
            const gs = GRADE_STYLE[ev.grade] ?? GRADE_STYLE.C;
            return (
              <div key={key} className="flex flex-col gap-3 p-4 rounded-[16px]"
                style={{ background: `${accent}0d`, border: `1px solid ${accent}33` }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-bold" style={{ color: "#EDEDEF" }}>{label}</p>
                    <p className="text-[10px]" style={{ color: accent + "99" }}>{sublabel}</p>
                  </div>
                  <div className="px-2 py-0.5 rounded-lg text-[14px] font-black"
                    style={{ background: gs.bg, border: `1px solid ${gs.border}`, color: gs.color }}>
                    {ev.grade}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MiniGauge score={score} color={accent} />
                  <p className="text-[10px] leading-relaxed flex-1" style={{ color: "#8A8F98" }}>
                    {ev.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── セッション進捗 ── */}
      <div className="glass-card-static p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[14px] font-semibold" style={{ color: "#EDEDEF" }}>
              コンサルティングセッション進捗
            </h3>
            <p className="text-[11px] mt-0.5" style={{ color: "#4B5563" }}>
              15セッションプログラム — セルをクリックで内容確認
            </p>
          </div>
          <div className="flex items-center gap-2">
            {progressLoading ? (
              <RefreshCw size={12} className="animate-spin" style={{ color: "#5E6AD2" }} />
            ) : (
              <p className="text-[20px] font-bold font-mono" style={{ color: "#5E6AD2" }}>
                {completedCount}<span className="text-[13px] font-normal" style={{ color: "#4B5563" }}>/{totalSessions}</span>
              </p>
            )}
            <p className="text-[10px]" style={{ color: "#8A8F98" }}>{progressPct}% 完了</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full mb-5" style={{ background: "rgba(255,255,255,0.06)" }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${progressPct}%`, background: "linear-gradient(90deg, #5E6AD2, #818CF8)" }} />
        </div>

        {/* Phase legend */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[1,2,3,4,5].map(ph => {
            const plan = SESSION_PLAN.find(s => s.phase === ph)!;
            const c = PHASE_COLOR[ph];
            return (
              <div key={ph} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px]"
                style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.accent }}>
                <span className="font-bold">Ph{ph}</span>
                <span style={{ color: "#8A8F98" }}>{plan.phaseName}</span>
              </div>
            );
          })}
        </div>

        {/* Session grid — 5列 × 3行 */}
        <div className="grid grid-cols-5 gap-2.5">
          {SESSION_PLAN.map(plan => {
            const sessionData = progress?.sessions.find(s => s.session_number === plan.num);
            const sessionScore = sessionData?.score ?? null;
            const isCompleted = allCompleted.has(plan.num);
            const c = PHASE_COLOR[plan.phase];

            const scoreColor = sessionScore === null ? c.accent
              : sessionScore >= 80 ? "#22C55E"
              : sessionScore >= 60 ? "#818CF8"
              : sessionScore >= 40 ? "#EAB308"
              : "#EF4444";

            const bg     = isCompleted ? c.bg                    : "rgba(255,255,255,0.04)";
            const border = isCompleted ? c.border                 : "rgba(255,255,255,0.06)";
            const numCol = isCompleted ? c.accent                 : "#4B5563";
            const textCol = isCompleted ? "#8A8F98"               : "#4B5563";

            return (
              <button
                key={plan.num}
                onClick={() => setSelectedNum(plan.num)}
                className="flex flex-col items-center gap-1 p-2.5 rounded-xl text-left cursor-pointer transition-all duration-150"
                style={{
                  background: bg,
                  border: `1px solid ${border}`,
                  opacity: isCompleted ? 1 : 0.45,
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = "0.8"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = isCompleted ? "1" : "0.45"; }}
              >
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-bold" style={{ color: isCompleted ? c.accent : "#4B5563" }}>
                    Ph{plan.phase}
                  </span>
                  <span className="text-[11px] font-bold font-mono" style={{ color: numCol }}>
                    {plan.num}
                  </span>
                </div>
                {isCompleted ? (
                  <span className="text-[14px] font-black font-mono leading-none" style={{ color: sessionScore !== null ? scoreColor : c.accent }}>
                    {sessionScore !== null ? sessionScore : "✓"}
                  </span>
                ) : (
                  <span className="text-[14px] font-black font-mono leading-none" style={{ color: "#2D3748" }}>—</span>
                )}
                <span className="text-[7px] text-center leading-tight mt-0.5" style={{ color: textCol }}>
                  {plan.sessionName.length > 8 ? plan.sessionName.slice(0, 8) + "…" : plan.sessionName}
                </span>
              </button>
            );
          })}
        </div>

        {!athlete && (
          <p className="mt-4 text-[11px] text-center" style={{ color: "#4B5563" }}>
            ※ セッション進捗はORC登録後にDBに記録されます
          </p>
        )}
      </div>

      {/* ── スコア詳細 ── */}
      <div className="glass-card-static p-5">
        <h3 className="text-[13px] font-semibold mb-4" style={{ color: "#EDEDEF" }}>スコア詳細</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
          {Object.entries(survey.scores).map(([key, val]) => {
            if (val === null) return null;
            const pct = ((val - 1) / 5) * 100;
            const barColor = val >= 4 ? "#22C55E" : val >= 3 ? "#5E6AD2" : "#EAB308";
            return (
              <div key={key} className="flex items-center gap-2.5">
                <span className="text-[10px] w-32 flex-shrink-0 text-right" style={{ color: "#8A8F98" }}>
                  {key.replace(/_/g, " ")}
                </span>
                <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: barColor }} />
                </div>
                <span className="text-[10px] font-mono w-4 text-right" style={{ color: barColor }}>{val}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ════════════ SESSION DETAIL MODAL ════════════ */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)" }}
          onClick={() => setSelectedNum(null)}
        >
          {PHASE_START_SESSIONS.has(selectedPlan.num) ? (
            /* ── Session 1: 大型レポートモーダル ── */
            <div
              className="relative rounded-2xl w-full animate-slide-up overflow-hidden"
              style={{
                maxWidth: "900px",
                maxHeight: "90vh",
                background: "#14151A",
                border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`,
                boxShadow: `0 24px 80px rgba(0,0,0,0.7)`,
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => setSelectedNum(null)}
                className="absolute top-4 right-4 z-10 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                style={{ background: "rgba(255,255,255,0.08)", color: "#8A8F98" }}
              >
                <X size={14} />
              </button>

              <div className="overflow-y-auto" style={{ maxHeight: "90vh" }}>
                {/* Header */}
                <div className="flex items-center gap-3 px-6 pt-6 pb-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black flex-shrink-0"
                    style={{ background: PHASE_COLOR[selectedPlan.phase].bg, border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`, color: PHASE_COLOR[selectedPlan.phase].accent }}>
                    {selectedPlan.num}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: PHASE_COLOR[selectedPlan.phase].bg, border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`, color: PHASE_COLOR[selectedPlan.phase].accent }}>
                        Phase {selectedPlan.phase} — {selectedPlan.phaseName}
                      </span>
                      {allCompleted.has(selectedPlan.num) && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full"
                          style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", color: "#22C55E" }}>
                          ✓ 完了済み
                        </span>
                      )}
                    </div>
                    <h3 className="text-[16px] font-bold mt-0.5" style={{ color: "#EDEDEF" }}>初回ヒアリング・現状把握</h3>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* ── 上段 2列 ── */}
                  <div className="grid grid-cols-2 gap-4">

                    {/* 01 スケジュール */}
                    <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      <p className="text-[11px] font-bold mb-3 flex items-center gap-2" style={{ color: "#EDEDEF" }}>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-black" style={{ background: PHASE_COLOR[selectedPlan.phase].bg, color: PHASE_COLOR[selectedPlan.phase].accent }}>01</span>
                        スケジュール
                      </p>
                      {/* Gantt */}
                      <div style={{ fontSize: "9px" }}>
                        {/* Year header */}
                        <div className="flex mb-1">
                          <div style={{ width: "90px", flexShrink: 0 }} />
                          <div className="flex-1 grid" style={{ gridTemplateColumns: `${GANTT_YEAR1_SPAN}fr ${12 - GANTT_YEAR1_SPAN}fr` }}>
                            <div className="text-center py-0.5 rounded-l font-bold" style={{ background: "rgba(129,140,248,0.2)", color: "#818CF8" }}>2025年</div>
                            <div className="text-center py-0.5 rounded-r font-bold" style={{ background: "rgba(249,115,22,0.2)", color: "#F97316" }}>2026年</div>
                          </div>
                        </div>
                        {/* Month labels */}
                        <div className="flex mb-1.5">
                          <div style={{ width: "90px", flexShrink: 0 }} />
                          <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(12, 1fr)` }}>
                            {GANTT_MONTHS.map(m => (
                              <div key={m} className="text-center py-0.5 font-medium" style={{ color: "#4B5563", borderLeft: "1px solid rgba(255,255,255,0.04)" }}>{m}</div>
                            ))}
                          </div>
                        </div>
                        {/* Gantt rows */}
                        {GANTT_ROWS.map(row => {
                          const c = PHASE_COLOR[row.phase];
                          return (
                            <div key={row.label} className="flex items-center mb-1.5">
                              <div className="pr-2 text-right truncate" style={{ width: "90px", flexShrink: 0, color: "#8A8F98", fontSize: "8px" }}>{row.label}</div>
                              <div className="flex-1 grid relative" style={{ gridTemplateColumns: "repeat(12, 1fr)", height: "16px" }}>
                                {GANTT_MONTHS.map((_, i) => (
                                  <div key={i} style={{ borderLeft: "1px solid rgba(255,255,255,0.04)", background: (i >= row.start && i < row.end) ? c.accent : "transparent", opacity: (i >= row.start && i < row.end) ? 0.85 : 1, borderRadius: i === row.start ? "4px 0 0 4px" : i === row.end - 1 ? "0 4px 4px 0" : "0" }} />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 02 現状分析 */}
                    <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      <p className="text-[11px] font-bold mb-3 flex items-center gap-2" style={{ color: "#EDEDEF" }}>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-black" style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E" }}>02</span>
                        現状分析
                      </p>
                      {/* ── レーダーチャート ── */}
                      {(() => {
                        const axS = survey.axis_scores;
                        const prevAxS = prevSurvey?.axis_scores ?? null;

                        const CX = 100, CY = 100, RMAX = 62, RLABEL = 82;
                        const N = RADAR_AXES.length;
                        const angles = RADAR_AXES.map((_, i) => ((-90 + (360 / N) * i) * Math.PI) / 180);

                        const gridLevels = [0.33, 0.67, 1.0];
                        const gridPolys = gridLevels.map(lv =>
                          angles.map(a => `${CX + lv * RMAX * Math.cos(a)},${CY + lv * RMAX * Math.sin(a)}`).join(" ")
                        );

                        const curVals = RADAR_AXES.map(ax => normalizeAxis((axS as Record<string, number | null>)[ax.key], ax.invert));
                        const prevVals = prevAxS
                          ? RADAR_AXES.map(ax => normalizeAxis((prevAxS as Record<string, number | null>)[ax.key], ax.invert))
                          : null;

                        const curPoly  = radarPoints(curVals,  CX, CY, RMAX);
                        const prevPoly = prevVals ? radarPoints(prevVals, CX, CY, RMAX) : null;

                        return (
                          <div className="flex flex-col items-center gap-2">
                            <svg viewBox="0 0 200 200" width="180" height="180">
                              {/* Grid */}
                              {gridPolys.map((pts, i) => (
                                <polygon key={i} points={pts} fill="none"
                                  stroke={i === 2 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.05)"}
                                  strokeWidth={i === 2 ? "1" : "0.8"} />
                              ))}
                              {/* Axis lines */}
                              {angles.map((a, i) => (
                                <line key={i}
                                  x1={CX} y1={CY}
                                  x2={CX + RMAX * Math.cos(a)}
                                  y2={CY + RMAX * Math.sin(a)}
                                  stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                              ))}
                              {/* Previous survey (comparison) */}
                              {prevPoly && (
                                <polygon points={prevPoly}
                                  fill="rgba(156,163,175,0.08)"
                                  stroke="rgba(156,163,175,0.5)"
                                  strokeWidth="1.5" strokeDasharray="4,3" />
                              )}
                              {/* Current survey */}
                              <polygon points={curPoly}
                                fill="rgba(99,102,241,0.18)"
                                stroke="#818CF8"
                                strokeWidth="2" />
                              {/* Data points on current */}
                              {curVals.map((v, i) => {
                                const x = CX + v * RMAX * Math.cos(angles[i]);
                                const y = CY + v * RMAX * Math.sin(angles[i]);
                                return <circle key={i} cx={x} cy={y} r="3" fill="#818CF8" />;
                              })}
                              {/* Axis labels */}
                              {RADAR_AXES.map((ax, i) => {
                                const x = CX + RLABEL * Math.cos(angles[i]);
                                const y = CY + RLABEL * Math.sin(angles[i]);
                                const anchor = Math.abs(x - CX) < 5 ? "middle" : x < CX ? "end" : "start";
                                return (
                                  <text key={i} x={x} y={y} textAnchor={anchor}
                                    dominantBaseline="middle" fill="#8A8F98" fontSize="8.5">
                                    {ax.label}
                                  </text>
                                );
                              })}
                            </svg>
                            {/* 凡例 */}
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1.5">
                                <div className="w-5 h-0.5 rounded" style={{ background: "#818CF8" }} />
                                <span className="text-[9px]" style={{ color: "#8A8F98" }}>
                                  {survey.timestamp ? survey.timestamp.slice(0, 10) : "現在"}
                                </span>
                              </div>
                              {prevSurvey && (
                                <div className="flex items-center gap-1.5">
                                  <svg width="20" height="3"><line x1="0" y1="1.5" x2="20" y2="1.5" stroke="rgba(156,163,175,0.6)" strokeWidth="1.5" strokeDasharray="4,3" /></svg>
                                  <span className="text-[9px]" style={{ color: "#4B5563" }}>
                                    {prevSurvey.timestamp ? prevSurvey.timestamp.slice(0, 10) : "前回"}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* 03 問題提起 */}
                  <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <p className="text-[11px] font-bold mb-3 flex items-center gap-2" style={{ color: "#EDEDEF" }}>
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-black" style={{ background: "rgba(245,158,11,0.15)", color: "#F59E0B" }}>03</span>
                      問題提起
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                      {QUESTION_KEYS.map((key, i) => {
                        const score = survey.scores[key] ?? null;
                        const isLow = score !== null && score <= 2;
                        return (
                          <div key={key} className="flex items-start gap-2">
                            <span className="text-[9px] font-bold flex-shrink-0 mt-0.5" style={{ color: isLow ? "#EF4444" : "#4B5563" }}>
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] leading-relaxed flex-1" style={{ color: isLow ? "#EDEDEF" : "#8A8F98" }}>
                              {QUESTION_LABELS[key]}
                            </span>
                            <span className="text-[9px] font-mono font-bold flex-shrink-0" style={{ color: isLow ? "#EF4444" : "#4B5563" }}>
                              ({score ?? "—"})
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Complete button */}
                  {allCompleted.has(selectedPlan.num) ? (
                    <div className="flex items-center justify-center gap-2 py-3 rounded-xl"
                      style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                      <CheckCircle size={14} style={{ color: "#22C55E" }} />
                      <span className="text-[13px] font-semibold" style={{ color: "#22C55E" }}>このセッションは完了済みです</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleComplete(selectedPlan.num)}
                      disabled={completing}
                      className="w-full py-3 rounded-xl text-[13px] font-bold cursor-pointer transition-all duration-200 flex items-center justify-center gap-2"
                      style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.1))", border: "1px solid rgba(34,197,94,0.35)", color: "#22C55E" }}
                    >
                      {completing ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                      {completing ? "記録中..." : "セッション完了"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ── Session 2-15: コンパクトモーダル ── */
            <div
              className="relative rounded-2xl p-7 w-full max-w-lg animate-slide-up"
              style={{
                background: "#14151A",
                border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`,
                boxShadow: `0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px ${PHASE_COLOR[selectedPlan.phase].accent}22`,
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => setSelectedNum(null)}
                className="absolute top-4 right-4 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors duration-150"
                style={{ background: "rgba(255,255,255,0.06)", color: "#8A8F98" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#EDEDEF"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#8A8F98"; }}
              >
                <X size={14} />
              </button>

              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black flex-shrink-0"
                  style={{ background: PHASE_COLOR[selectedPlan.phase].bg, border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`, color: PHASE_COLOR[selectedPlan.phase].accent }}>
                  {selectedPlan.num}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: PHASE_COLOR[selectedPlan.phase].bg, border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`, color: PHASE_COLOR[selectedPlan.phase].accent }}>
                      Phase {selectedPlan.phase} — {selectedPlan.phaseName}
                    </span>
                    {allCompleted.has(selectedPlan.num) && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", color: "#22C55E" }}>
                        ✓ 完了済み
                      </span>
                    )}
                  </div>
                  <h3 className="text-[17px] font-bold" style={{ color: "#EDEDEF" }}>
                    {selectedPlan.sessionName}
                  </h3>
                </div>
              </div>

              {/* Theme & Level */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: "#4B5563" }}>主テーマ</p>
                  <p className="text-[12px] font-semibold" style={{ color: "#EDEDEF" }}>{selectedPlan.theme}</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: "#4B5563" }}>ニューロロジカルレベル</p>
                  <p className="text-[12px] font-semibold" style={{ color: "#EDEDEF" }}>{selectedPlan.neurologicalLevel}</p>
                </div>
              </div>

              {/* Work items */}
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "#4B5563" }}>主なワーク</p>
                <div className="flex flex-col gap-2.5">
                  {selectedPlan.works.map((work, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[9px] font-bold"
                        style={{ background: PHASE_COLOR[selectedPlan.phase].bg, border: `1px solid ${PHASE_COLOR[selectedPlan.phase].border}`, color: PHASE_COLOR[selectedPlan.phase].accent }}>
                        {i + 1}
                      </div>
                      <p className="text-[12.5px] leading-relaxed" style={{ color: "#8A8F98" }}>{work}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete button */}
              {allCompleted.has(selectedPlan.num) ? (
                <div className="flex items-center justify-center gap-2 py-3 rounded-xl"
                  style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                  <CheckCircle size={14} style={{ color: "#22C55E" }} />
                  <span className="text-[13px] font-semibold" style={{ color: "#22C55E" }}>このセッションは完了済みです</span>
                </div>
              ) : (
                <button
                  onClick={() => handleComplete(selectedPlan.num)}
                  disabled={completing}
                  className="w-full py-3 rounded-xl text-[13px] font-bold cursor-pointer transition-all duration-200 flex items-center justify-center gap-2"
                  style={{
                    background: completing ? "rgba(34,197,94,0.08)" : "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.1))",
                    border: "1px solid rgba(34,197,94,0.35)",
                    color: "#22C55E",
                  }}
                  onMouseEnter={e => { if (!completing) (e.currentTarget as HTMLElement).style.background = "linear-gradient(135deg, rgba(34,197,94,0.3), rgba(34,197,94,0.15))"; }}
                  onMouseLeave={e => { if (!completing) (e.currentTarget as HTMLElement).style.background = "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.1))"; }}
                >
                  {completing ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle size={14} />
                  )}
                  {completing ? "記録中..." : "セッション完了"}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
