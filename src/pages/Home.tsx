import { usePlayer } from "../context/PlayerContext";
import { useApp } from "../context/AppContext";
import { Button } from "../components/ui/Button";
import { Card, SectionTitle } from "../components/ui/Card";
import { StatChip } from "../components/ui/StatChip";
import { ProgressBar } from "../components/ui/ProgressBar";
import { MODES, CATEGORIES } from "../config";
import { xpForLevel } from "../lib/levels";

export function Home() {
  const { player, playerRank, leaderboard } = usePlayer();
  const { startGame, navigate } = useApp();
  const lv = xpForLevel(player.xp);
  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = player.lastPlayedDaily === today;
  const top3 = leaderboard.slice(0, 3);

  return (
    <div className="animate-slide-up space-y-5">
      {/* Hero / profile */}
      <Card glow className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-3xl shadow-lg shadow-violet-500/30">
              {player.avatar}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold leading-tight">{player.name}</h1>
              <p className="text-xs font-semibold text-violet-300">
                {lv.icon} Level {lv.level} · {lv.title}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate("leaderboard")}
            className="glass rounded-xl px-3 py-2 text-center transition hover:bg-white/10"
          >
            <p className="text-[10px] font-bold uppercase text-white/45">Rank</p>
            <p className="font-display text-lg font-bold text-amber-300">#{playerRank || "—"}</p>
          </button>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs font-semibold text-white/55">
            <span>{lv.xpNow}/{lv.xpForNext} XP</span>
            {lv.nextXp !== null ? <span>{Math.round(lv.progressInto * 100)}% to level {lv.level + 1}</span> : <span>MAX LEVEL</span>}
          </div>
          <ProgressBar value={lv.xpNow} max={lv.xpForNext} />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <StatChip icon="🪙" label="Coins" value={player.coins.toLocaleString()} />
          <StatChip icon="🔥" label="Best streak" value={player.bestStreak} />
          <StatChip icon="📈" label="XP" value={player.xp.toLocaleString()} />
        </div>
      </Card>

      {/* Daily challenge */}
      <button
        onClick={() => {
          if (!dailyDone) startGame({ mode: "daily", categories: ["mix"], questionCount: 8 });
        }}
        className={`group block w-full text-left ${dailyDone ? "cursor-default" : ""}`}
      >
        <div
          className={`relative overflow-hidden rounded-2xl p-5 transition ${
            dailyDone
              ? "border border-white/10 bg-white/5"
              : "border border-amber-400/30 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:brightness-110"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-4xl">{dailyDone ? "✅" : "📅"}</span>
            <div className="flex-1">
              <p className="font-display font-bold">
                {dailyDone ? "Daily Challenge completed!" : "Daily Challenge"}
              </p>
              <p className="text-xs text-white/55">
                {dailyDone ? "Come back tomorrow for a fresh one." : "8 questions · every player gets the same quiz today · bonus XP"}
              </p>
            </div>
            {!dailyDone && <span className="animate-pulse text-xs font-bold text-amber-300">+50 XP</span>}
          </div>
        </div>
      </button>

      {/* START QUIZ */}
      <div className="relative">
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 opacity-60 blur-xl" />
        <Button
          onClick={() => startGame({ mode: "quick", categories: ["mix"], questionCount: 10 })}
          size="lg"
          className="btn-glow relative w-full py-5 text-xl"
        >
          ⚡ START QUIZ
        </Button>
      </div>
      <p className="-mt-2 text-center text-xs text-white/40">Quick Quiz · 10 random questions</p>
      <button onClick={() => navigate("setup")} className="mx-auto block text-xs font-semibold text-cyan-300 hover:underline">
        or build a custom quiz →
      </button>

      {/* Game modes */}
      <div>
        <SectionTitle className="mb-2">Game modes</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => startGame(m.defaultConfig)}
              className={`group rounded-2xl border border-white/10 bg-gradient-to-br ${m.gradient} bg-[length:100%_100%] p-0.5 transition hover:scale-[1.02]`}
            >
              <div className="flex h-full flex-col rounded-[14px] bg-night-900/70 p-3 text-left transition group-hover:bg-night-900/50">
                <span className="text-2xl">{m.emoji}</span>
                <span className="mt-1.5 font-display text-sm font-bold leading-tight">{m.name}</span>
                <span className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-white/50">{m.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <SectionTitle className="mb-2">Categories</SectionTitle>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => startGame({ mode: "quick", categories: [c.id], questionCount: 10 })}
              className={`shrink-0 rounded-xl bg-gradient-to-br ${c.gradient} p-[1.5px] transition hover:scale-105`}
            >
              <span className="flex items-center gap-1.5 rounded-[10px] bg-night-900/80 px-3 py-2 text-xs font-semibold text-white/90">
                <span>{c.emoji}</span> {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 mini leaderboard */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <SectionTitle>Leaderboard</SectionTitle>
          <button onClick={() => navigate("leaderboard")} className="text-xs font-semibold text-cyan-300 hover:underline">
            See all →
          </button>
        </div>
        <Card className="space-y-2">
          {top3.map((e, i) => (
            <div key={e.id} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${e.isPlayer ? "bg-violet-500/15 ring-1 ring-violet-400/40" : "bg-white/5"}`}>
              <span className="w-5 text-center font-display font-bold text-white/50">{["🥇", "🥈", "🥉"][i]}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-base">{e.isPlayer ? player.avatar : "🤖"}</span>
              <div className="flex-1">
                <p className="text-sm font-bold leading-tight">{e.name} {e.isPlayer && <span className="text-[10px] text-cyan-300">(you)</span>}</p>
                <p className="text-[11px] text-white/45">Level {e.level}</p>
              </div>
              <span className="font-display text-sm font-bold text-amber-300">{e.xp.toLocaleString()} XP</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
