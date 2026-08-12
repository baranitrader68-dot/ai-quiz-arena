import { usePlayer } from "../context/PlayerContext";
import { ACHIEVEMENTS } from "../lib/achievements";
import { Card } from "../components/ui/Card";

export function Achievements() {
  const { player } = usePlayer();
  const unlocked = new Set(player.unlockedAchievements);

  return (
    <div className="animate-slide-up space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">🏆 Achievements</h1>
          <p className="text-sm text-white/50">
            {unlocked.size} / {ACHIEVEMENTS.length} unlocked
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const has = unlocked.has(a.id);
          return (
            <Card key={a.id} className={`flex flex-col items-center gap-1 p-3 text-center ${has ? "border-amber-400/30" : "opacity-60"}`}>
              <span className={`text-3xl ${has ? "" : "grayscale"}`}>{has ? a.icon : "🔒"}</span>
              <p className={`font-display text-xs font-bold leading-tight ${has ? "text-amber-300" : "text-white/60"}`}>{a.name}</p>
              <p className="text-[10px] leading-tight text-white/45">{a.description}</p>
              {has && <span className="mt-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] font-bold text-amber-300">UNLOCKED</span>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
