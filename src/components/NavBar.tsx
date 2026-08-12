import { useApp } from "../context/AppContext";

const items = [
  { view: "home" as const, icon: "🏠", label: "Home" },
  { view: "leaderboard" as const, icon: "🏅", label: "Ranks" },
  { view: "achievements" as const, icon: "🏆", label: "Badges" },
  { view: "settings" as const, icon: "⚙️", label: "Settings" },
];

export function NavBar() {
  const { view, navigate } = useApp();
  const active = items.find((i) => i.view === view) ?? null;

  return (
    <>
      {/* Bottom bar (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night-900/90 backdrop-blur-xl md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid grid-cols-4">
          {items.map((it) => (
            <button
              key={it.view}
              onClick={() => navigate(it.view)}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition ${
                view === it.view ? "text-cyan-300" : "text-white/45 hover:text-white/80"
              }`}
            >
              <span className="text-xl leading-none">{it.icon}</span>
              {it.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Top bar (desktop) */}
      <nav className="sticky top-0 z-40 hidden items-center justify-between border-b border-white/10 bg-night-950/80 px-6 py-3 backdrop-blur-xl md:flex">
        <button onClick={() => navigate("home")} className="flex items-center gap-2">
          <span className="text-2xl">🎮</span>
          <span className="font-display text-lg font-bold tracking-tight">
            AI Quiz <span className="text-gradient">Arena</span>
          </span>
        </button>
        <div className="flex gap-1">
          {items.map((it) => (
            <button
              key={it.view}
              onClick={() => navigate(it.view)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === it.view ? "bg-white/10 text-cyan-300" : "text-white/50 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="mr-1.5">{it.icon}</span>
              {it.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-white/60">
          <span>Level {active ? "" : ""}</span>
        </div>
      </nav>
    </>
  );
}
