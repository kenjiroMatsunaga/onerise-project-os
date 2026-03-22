export const STATS = [
  { label: "登録アスリート", value: "24", delta: "+3", trend: "up",  color: "#5E6AD2" },
  { label: "今月セッション",  value: "18", delta: "+5", trend: "up",  color: "#22C55E" },
  { label: "マッチング成立",  value: "7",  delta: "+2", trend: "up",  color: "#F97316" },
  { label: "進路決定率",      value: "83%", delta: "+4%", trend: "up", color: "#818CF8" },
];

export const ATHLETES = [
  {
    id: "1",
    name: "田中 雄大",
    sport: "野球",
    category: "team",
    status: "transitioning",
    sessionProgress: 10,
    marketValue: 78,
    skills: { leadership: 85, communication: 70, resilience: 90, teamwork: 88 },
    careerPath: "employment",
    matchScore: 82,
  },
  {
    id: "2",
    name: "佐藤 美咲",
    sport: "水泳",
    category: "individual",
    status: "active",
    sessionProgress: 5,
    marketValue: 65,
    skills: { leadership: 60, communication: 80, resilience: 95, teamwork: 70 },
    careerPath: "entrepreneurship",
    matchScore: 71,
  },
  {
    id: "3",
    name: "鈴木 健太",
    sport: "柔道",
    category: "combat",
    status: "retired",
    sessionProgress: 15,
    marketValue: 91,
    skills: { leadership: 92, communication: 75, resilience: 88, teamwork: 80 },
    careerPath: "coaching",
    matchScore: 95,
  },
  {
    id: "4",
    name: "高橋 彩花",
    sport: "バレーボール",
    category: "team",
    status: "transitioning",
    sessionProgress: 8,
    marketValue: 74,
    skills: { leadership: 78, communication: 85, resilience: 80, teamwork: 92 },
    careerPath: "media",
    matchScore: 67,
  },
  {
    id: "5",
    name: "伊藤 拓也",
    sport: "陸上",
    category: "individual",
    status: "active",
    sessionProgress: 3,
    marketValue: 58,
    skills: { leadership: 55, communication: 65, resilience: 88, teamwork: 60 },
    careerPath: "undecided",
    matchScore: 54,
  },
];

export const SPONSORS = [
  { id: "s1", name: "株式会社フロンティア", industry: "IT・テクノロジー", type: "corporate", matchCount: 8, status: "active" },
  { id: "s2", name: "NextPlay スクール",   industry: "教育",              type: "school",   matchCount: 5, status: "active" },
  { id: "s3", name: "Sports Ventures",      industry: "スポーツビジネス",  type: "startup",  matchCount: 3, status: "active" },
  { id: "s4", name: "ヒューマンHD",         industry: "人材・HR",          type: "corporate", matchCount: 6, status: "active" },
];

export const MATCHINGS = [
  { athleteName: "鈴木 健太",  sponsorName: "株式会社フロンティア", score: 95, status: "in_discussion", updatedAt: "2日前" },
  { athleteName: "田中 雄大",  sponsorName: "Sports Ventures",      score: 82, status: "introduced",    updatedAt: "4日前" },
  { athleteName: "高橋 彩花",  sponsorName: "ヒューマンHD",          score: 79, status: "suggested",     updatedAt: "6日前" },
  { athleteName: "佐藤 美咲",  sponsorName: "NextPlay スクール",     score: 71, status: "accepted",      updatedAt: "1週前" },
];

export const STATUS_LABELS: Record<string, string> = {
  active:        "現役",
  transitioning: "移行中",
  retired:       "引退済",
};

export const CAREER_LABELS: Record<string, string> = {
  employment:     "転職・就職",
  entrepreneurship: "起業",
  coaching:       "指導者",
  media:          "メディア",
  school:         "スクール",
  undecided:      "未決定",
};

export const MATCHING_STATUS_LABELS: Record<string, string> = {
  suggested:    "提案中",
  introduced:   "紹介済",
  in_discussion: "商談中",
  accepted:     "成立",
  rejected:     "不成立",
};
