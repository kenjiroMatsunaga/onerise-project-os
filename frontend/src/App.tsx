import { useState, useRef } from "react";
import "./index.css";
import { Bell, Search, LayoutDashboard, FileSpreadsheet, User } from "lucide-react";

import { Sidebar }                    from "./components/Sidebar";
import { StatCard }                    from "./components/StatCard";
import { AthleteTable }                from "./components/AthleteTable";
import { MatchingCard }                from "./components/MatchingCard";
import { SessionProgressCard }         from "./components/SessionProgressCard";
import { SkillRadarCard }              from "./components/SkillRadarCard";
import { SponsorCard }                 from "./components/SponsorCard";
import { SurveyDashboard }             from "./components/survey/SurveyDashboard";
import { AthletePersonalDashboard }    from "./components/survey/AthletePersonalDashboard";
import { STATS }                       from "./data/mock";

type Tab = "dashboard" | "survey" | "athlete-detail";

const TABS: { id: Exclude<Tab, "athlete-detail">; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "ダッシュボード",   icon: LayoutDashboard },
  { id: "survey",    label: "アンケート分析",   icon: FileSpreadsheet },
];

export default function App() {
  const [tab, setTab]           = useState<Tab>("dashboard");
  const [searchName, setSearchName] = useState("");
  const [activeName, setActiveName] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  function handleSearchSubmit() {
    const name = searchName.trim();
    if (!name) return;
    setActiveName(name);
    setTab("athlete-detail");
  }

  return (
    <div className="flex min-h-screen" style={{ background: "#020203" }}>
      {/* Ambient background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="ambient-blob" style={{ width: 500, height: 500, background: "#5E6AD2", top: -100, left: -100 }} />
        <div className="ambient-blob" style={{ width: 400, height: 400, background: "#F97316", bottom: 0, right: 200, animationDelay: "3s" }} />
        <div className="ambient-blob" style={{ width: 300, height: 300, background: "#22C55E", top: "50%", left: "40%", animationDelay: "5s" }} />
      </div>

      <Sidebar />

      <main className="flex-1 ml-[220px] min-h-screen flex flex-col z-10 relative">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-8 py-4"
          style={{ background: "rgba(2,2,3,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-[18px] font-semibold" style={{ color: "#EDEDEF" }}>
                {tab === "dashboard" ? "ダッシュボード" : tab === "survey" ? "アンケート分析" : activeName}
              </h1>
              <p className="text-[12px]" style={{ color: "#4B5563" }}>
                {tab === "dashboard" ? "OneRise Core — エージェント管理画面"
                  : tab === "survey" ? "Googleフォーム回答 リアルタイム集計"
                  : "個人 4軸診断 + セッション進捗"}
              </p>
            </div>

            {/* Tab switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {TABS.map(({ id, label, icon: Icon }) => (
                <button key={id}
                  onClick={() => setTab(id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-200 cursor-pointer"
                  style={(tab === id || (tab === "athlete-detail" && id === "survey"))
                    ? { background: "rgba(94,106,210,0.2)", color: "#818CF8", border: "1px solid rgba(94,106,210,0.3)" }
                    : { color: "#8A8F98", border: "1px solid transparent" }
                  }
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
              {tab === "athlete-detail" && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium"
                  style={{ background: "rgba(94,106,210,0.2)", color: "#818CF8", border: "1px solid rgba(94,106,210,0.3)" }}>
                  <User size={13} />
                  {activeName}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <Search size={14} style={{ color: "#4B5563" }} />
              <input
                ref={searchRef}
                placeholder="氏名で検索 → Enter"
                className="bg-transparent outline-none text-[13px] w-44"
                style={{ color: "#EDEDEF" }}
                value={searchName}
                onChange={e => setSearchName(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") handleSearchSubmit(); }}
                onFocus={e => (e.currentTarget.parentElement as HTMLElement).style.borderColor = "rgba(94,106,210,0.5)"}
                onBlur={e => (e.currentTarget.parentElement as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"}
              />
            </div>

            <button className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              aria-label="通知"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"}
            >
              <Bell size={15} style={{ color: "#8A8F98" }} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#F97316" }} />
            </button>

            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-bold cursor-pointer"
              style={{ background: "linear-gradient(135deg, #5E6AD2, #818CF8)" }}>
              松
            </div>
          </div>
        </header>

        {/* Page body */}
        <div className="flex-1 px-8 py-6">

          {/* ── Dashboard Tab ── */}
          {tab === "dashboard" && (
            <div className="space-y-6 animate-slide-up">
              <div className="grid grid-cols-4 gap-4">
                {STATS.map(s => <StatCard key={s.label} {...s} />)}
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-3"><SessionProgressCard /></div>
                <div className="col-span-3"><SkillRadarCard /></div>
                <div className="col-span-3"><MatchingCard /></div>
                <div className="col-span-3"><SponsorCard /></div>
              </div>

              <AthleteTable />
            </div>
          )}

          {/* ── Survey Tab ── */}
          {tab === "survey" && <SurveyDashboard />}

          {/* ── Athlete Personal Dashboard ── */}
          {tab === "athlete-detail" && (
            <AthletePersonalDashboard
              searchName={activeName}
              onBack={() => setTab("survey")}
            />
          )}
        </div>

        <footer className="px-8 py-4 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <p className="text-[11px] font-mono" style={{ color: "#4B5563" }}>
            OneRise Core ORC v0.1.0 — API: localhost:8000 · Sheets: 60秒自動更新
          </p>
        </footer>
      </main>
    </div>
  );
}
