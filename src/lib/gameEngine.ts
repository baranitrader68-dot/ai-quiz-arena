import type { Difficulty, GameMode, Question, QuestionResult } from "../types";

export const DIFFICULTY_BASE: Record<Difficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 25,
  impossible: 40,
};

export function timeBonusFor(timeUsedSec: number, limitSec: number): number {
  if (timeUsedSec <= 0) return 0;
  const ratio = Math.max(0, 1 - timeUsedSec / limitSec);
  return Math.round(ratio * 5);
}

export function xpForAnswer(params: {
  correct: boolean;
  difficulty: Difficulty;
  timeUsedSec: number;
  timeLimitSec: number;
  streak: number;
}): { xp: number; coins: number; score: number } {
  if (!params.correct) return { xp: 0, coins: 0, score: 0 };
  const base = DIFFICULTY_BASE[params.difficulty];
  const timeBonus = timeBonusFor(params.timeUsedSec, params.timeLimitSec);
  const streakBonus = Math.min(params.streak, 10);
  const xp = base + timeBonus + streakBonus;
  const coins = 4 + timeBonus;
  const score = base * 2 + streakBonus;
  return { xp, coins, score };
}

export function perfectBonus(total: number): number {
  return Math.round(total * 0.25);
}

export function survivalBonus(streak: number): number {
  return streak * 5;
}

export function nextGameMode(mode: GameMode): GameMode {
  return mode;
}

export interface GameFlow {
  question: Question;
  index: number;
  total: number;
  score: number;
  streak: number;
  bestStreak: number;
  correct: number;
  wrong: number;
  skipped: number;
  timeLimitSec: number;
  timeLeftSec: number;
  phase: "countdown" | "question" | "feedback" | "over";
  results: QuestionResult[];
  mode: GameMode;
  coins: number;
  xp: number;
  hintUsed: boolean;
}

export function perQuestionTime(mode: GameMode, configSeconds?: number): number {
  if (configSeconds) return configSeconds;
  switch (mode) {
    case "quick": return 20;
    case "timeattack": return 15;
    case "survival": return 18;
    case "aichallenge": return 20;
    case "daily": return 25;
    case "madness": return 20;
    case "battle": return 18;
    default: return 20;
  }
}

export function initialCoins(): number {
  return 200;
}

export function canAffordHint(coins: number, cost: number): boolean {
  return coins >= cost;
}
