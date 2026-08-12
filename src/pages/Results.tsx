import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { usePlayer } from "../context/PlayerContext";
import { Button } from "../components/ui/Button";
import { Card, SectionTitle } from "../components/ui/Card";
import { RingProgress } from "../components/ui/ProgressBar";
import { QuizMaster } from "../components/QuizMaster";
import { MODE_MAP } from "../config";
import { summaryLine } from "../data/quizMaster";
import { generateAISummary, aiConfigured } from "../lib/aiService";
import { firework, burst } from "../lib/confetti";
import { sfx } from "../lib/sound";

export function Results() {
  const { outcome, reward, playAgain, backToHome } = useApp();
  const { player } = usePlayer();
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    if (!outcome) return;
    sfx.fanfare();
    firework();
    if (reward?.newAchievements.length) burst(90);
    if (aiConfigured()) {
      setLoadingSummary(true);
      generateAISummary({
        accuracy: outcome.accuracy,
        correct: outcome.correct,
        total: outcome.total,
        bestStreak: outcome.bestStreak,
        mode: outcome.mode,
        xp: outcome.xpEarned,
      })
        .then(setAiSummary)
        .catch(() => setAiSummary(null))
        .finally(() => setLoadingSummary(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!outcome) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="mb-4 text-white/60">No results to show.</p>
        <Button onClick={backToHome}>Back home</Button>
      </div>
    );
  }

  const mode = MODE_MAP[outcome.mode];
  const fallback = summaryLine(outcome.accuracy, outcome.xpEarned, outcome.correct, outcome.total);
  const summary = aiSummary ?? fallback;
  const lv = reward?.leveledUp ? reward : null;

  const stats = [
    { label: "Correct", value: outcome.correct, icon: "✅", color: "text-emerald-300" },
    { label: "Wrong", value: outcome.wrong, icon: "❌", color: "text-rose-300" },
    { label: "XP earned", value: `+${outcome.xpEarned}`, icon: "⚡", color: "text-violet-300" },
    { label: "Coins", value: `+${outcome.coinsEarned}`, icon: "🪙", color: "text-amber-300" },
    { label: "Best streak", value: outcome.bestStreak, icon: "🔥", color: "text-orange-300" },
    { label: "Time", value: `${outcome.timeTakenSec}s`, icon: "⏱️", color: "text-cyan-300" },
  ];

  return (
    <div className="animate-slide-up space-y-4">
      {lv && (
        <div className="animate-pop rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 p-4 text-center">
          <p className="text-3xl">🎖️</p>
          <p className="font-display text-xl font-bold text-amber-300">LEVEL UP! Now Level {lv.level} — {lv.title}</p>
        </div>
      )}

      {outcome.perfect && (
        <div className="animate-pop rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-center">
          <p className="text-3xl">💯</p>
          <p className="font-display text-lg font-bold text-emerald-300">PERFECT GAME!</p>
        </div>
      )}

      <Card glow className="p-5 text-center">
        <div className="mx-auto mb-3 flex justify-center">
          <RingProgress value={outcome.accuracy / 100} size={110} color={outcome.accuracy >= 70 ? "#34d399" : outcome.accuracy >= 40 ? "#a78bfa" : "#fb7185"}>
            <div>
              <p className="font-display text-2xl font-bold">{outcome.accuracy}%</p>
              <p className="text-[10px] uppercase tracking-widest text-white/50">accuracy</p>
            </div>
          </RingProgress>
        </div>
        <h1 className="font-display text-2xl font-bold">
          {mode.emoji} {mode.name} Complete!
        </h1>
        <p className="mt-1 text-sm text-white/55">
          Final score: <span className="font-display font-bold text-amber-300">{outcome.score} pts</span>
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-xl p-2.5">
              <p className="text-lg">{s.icon}</p>
              <p className={`font-display text-sm font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] uppercase tracking-wide text-white/45">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Quiz Master summary */}
      <div>
        <SectionTitle className="mb-2">Quiz Master AI</SectionTitle>
        <QuizMaster message={loadingSummary ? undefined : summary} thinking={loadingSummary} tone={outcome.accuracy >= 70 ? "happy" : "neutral"} />
      </div>

      {/* New achievements */}
      {reward && reward.newAchievements.length > 0 && (
        <div>
          <SectionTitle className="mb-2">New achievements unlocked!</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {reward.newAchievements.map((a) => (
              <div key={a.id} className="glass animate-pop flex items-center gap-3 rounded-2xl p-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400/30 to-orange-500/30 text-2xl">
                  {a.icon}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-amber-300">{a.name}</p>
                  <p className="text-xs text-white/55">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button onClick={playAgain} size="lg" className="btn-glow flex-1">
          🔁 Play Again
        </Button>
        <Button onClick={backToHome} variant="secondary" size="lg" className="flex-1">
          🏠 Home
        </Button>
      </div>

      <p className="text-center text-xs text-white/35">
        {player.name} · total XP {player.xp.toLocaleString()} · level {player.level}
      </p>
    </div>
  );
}
