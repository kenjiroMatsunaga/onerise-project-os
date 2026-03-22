import { LayoutDashboard, Users, CalendarDays, Handshake, TrendingUp, Settings, Zap } from "lucide-react";

const NAV = [
  { icon: LayoutDashboard, label: "ダッシュボード", active: true },
  { icon: Users,           label: "アスリート" },
  { icon: CalendarDays,    label: "セッション" },
  { icon: Handshake,       label: "マッチング" },
  { icon: TrendingUp,      label: "進路管理" },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-[220px] flex flex-col py-6 px-4 z-40"
      style={{ background: "rgba(5,5,6,0.9)", borderRight: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-2 mb-8">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #5E6AD2, #818CF8)", boxShadow: "0 0 20px rgba(94,106,210,0.4)" }}>
          <Zap size={16} className="text-white" />
        </div>
        <div>
          <p className="text-[13px] font-semibold leading-none" style={{ color: "#EDEDEF" }}>OneRise</p>
          <p className="text-[10px] leading-none mt-0.5 font-mono" style={{ color: "#5E6AD2" }}>Core ORC</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {NAV.map(({ icon: Icon, label, active }) => (
          <button key={label}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 cursor-pointer"
            style={active
              ? { background: "rgba(94,106,210,0.15)", color: "#818CF8", border: "1px solid rgba(94,106,210,0.25)" }
              : { color: "#8A8F98", border: "1px solid transparent" }
            }
            onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; (e.currentTarget as HTMLElement).style.color = "#EDEDEF"; } }}
            onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#8A8F98"; } }}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 cursor-pointer"
        style={{ color: "#8A8F98" }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#EDEDEF"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#8A8F98"; }}
      >
        <Settings size={16} />
        設定
      </button>
    </aside>
  );
}
