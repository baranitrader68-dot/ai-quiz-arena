import { usePlayer } from "../context/PlayerContext";
import { Card, SectionTitle } from "../components/ui/Card";

export function Leaderboard() {
  const { leaderboard, player } = usePlayer();

  return (
    <div className="animate-slide-up space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">🏅 Leaderboard</h1>
        <p className="text-sm text-white/50">Ranked by total XP. The bots are tough — beat them all.</p>
      </div>

      <Card className="space-y-1.5 p-3">
        {leaderboard.map((e, i) => {
          const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
          return (
            <div
              key={e.id}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                e.isPlayer ? "bg-violet-500/15 ring-1 ring-violet-400/40" : i < 3 ? "bg-white/5" : "bg-transparent"
              }`}
            >
              <span className="w-8 text-center font-display font-bold">
                {medal ?? <span className={i < 3 ? "text-amber-300" : "text-white/40"}>{i + 1}</span>}
              </span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${e.isPlayer ? "bg-gradient-to-br from-violet-600 to-cyan-500" : "bg-white/10"}`}>
                {e.isPlayer ? player.avatar : "🤖"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {e.name}
                  {e.isPlayer && <span className="ml-1.5 rounded bg-cyan-400/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">YOU</span>}
                </p>
                <p className="text-[11px] text-white/45">Level {e.level} · best streak {e.streak}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-sm font-bold text-amber-300">{e.xp.toLocaleString()} XP</p>
                <p className="text-[11px] text-white/45">best {e.bestScore} pts</p>
              </div>
            </div>
          );
        })}
      </Card>

      <SectionTitle>Tips to climb</SectionTitle>
      <p className="text-sm text-white/55">
        Answer fast for bonus XP, keep streaks alive, and play the Daily Challenge. The gap between you and the top is just a few quizzes away. 💪
      </p>
    </div>
  );
}
