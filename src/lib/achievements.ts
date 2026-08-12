import type { Achievement } from "../types";
import type { PlayerState } from "../types";

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_victory", icon: "🏆", name: "First Victory", description: "Finish your first quiz" },
  { id: "streak_10", icon: "🔥", name: "On Fire", description: "Reach a 10-answer streak" },
  { id: "streak_20", icon: "🌋", name: "Unstoppable", description: "Reach a 20-answer streak" },
  { id: "perfect", icon: "💯", name: "Perfect Score", description: "Finish a quiz with 100% accuracy" },
  { id: "speed", icon: "⚡", name: "Speed Master", description: "Answer correctly in under 3 seconds" },
  { id: "brain_master", icon: "🧠", name: "Brain Master", description: "Reach level 4" },
  { id: "quiz_legend", icon: "👑", name: "Quiz Legend", description: "Reach level 6" },
  { id: "explorer", icon: "🌎", name: "GK Explorer", description: "Play quizzes in 5 different categories" },
  { id: "daily", icon: "📅", name: "Daily Devotee", description: "Play your first Daily Challenge" },
  { id: "coins_500", icon: "💰", name: "Coin Hoarder", description: "Save up 500 coins" },
  { id: "survivor", icon: "🔥", name: "Last One Standing", description: "Survive 10 questions in Survival mode" },
  { id: "time_attack", icon: "⏱️", name: "Clock Breaker", description: "Score 100+ in a Time Attack run" },
  { id: "perfect_survival", icon: "⚔️", name: "Flawless Run", description: "Finish Survival mode without a wrong answer" },
  { id: "level_3", icon: "📘", name: "Smart Mind", description: "Reach level 3" },
  { id: "games_25", icon: "🎮", name: "Addicted", description: "Play 25 quizzes" },
  { id: "ai_challenge", icon: "🤖", name: "AI's Nemesis", description: "Beat the AI Challenge" },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
) as Record<string, Achievement>;

export function evaluateAchievements(p: PlayerState, ctx: {
  accuracy: number;
  bestStreak: number;
  mode: string;
  survivalClear: boolean;
  score: number;
  perfect: boolean;
  fastestCorrectMs: number | null;
  categoriesCount: number;
  coins: number;
  level: number;
  gamesPlayed: number;
}): string[] {
  const unlocked = new Set(p.unlockedAchievements);
  const now = (id: string) => unlocked.add(id);
  if (p.history.length >= 1) now("first_victory");
  if (ctx.bestStreak >= 10) now("streak_10");
  if (ctx.bestStreak >= 20) now("streak_20");
  if (ctx.perfect || ctx.accuracy >= 100) now("perfect");
  if (ctx.fastestCorrectMs !== null && ctx.fastestCorrectMs < 3000) now("speed");
  if (ctx.level >= 4) now("brain_master");
  if (ctx.level >= 6) now("quiz_legend");
  if (ctx.categoriesCount >= 5) now("explorer");
  if (ctx.mode === "daily" || p.stats.dailyPlayed >= 1) now("daily");
  if (ctx.coins >= 500) now("coins_500");
  if (ctx.mode === "survival" && ctx.score >= 10) now("survivor");
  if (ctx.mode === "timeattack" && ctx.score >= 100) now("time_attack");
  if (ctx.mode === "survival" && ctx.survivalClear) now("perfect_survival");
  if (ctx.level >= 3) now("level_3");
  if (ctx.gamesPlayed >= 25) now("games_25");
  if (ctx.mode === "aichallenge" && ctx.score > 0) now("ai_challenge");
  return [...unlocked];
}
