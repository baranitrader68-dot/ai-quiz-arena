import type { CategoryId, Difficulty, GameConfig, GameMode, Question } from "../types";
import { QUESTION_BANK, seededRandom } from "../data/questionBank";
import { storage } from "./storage";
import { aiConfigured, generateQuestions } from "./aiService";
import { levelFromXp } from "./levels";

function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Difficulty for a given question index based on mode + player level */
export function difficultyForIndex(mode: GameMode, index: number, _total: number, playerLevel: number): Difficulty {
  const base = playerLevel >= 4 ? 1 : playerLevel >= 2 ? 0.4 : 0;
  switch (mode) {
    case "battle":
      if (index < 4) return "easy";
      if (index < 8) return "medium";
      if (index < 11) return "hard";
      return "impossible";
    case "survival":
      if (index < 5) return "easy";
      if (index < 12) return "medium";
      if (index < 20) return "hard";
      return "impossible";
    case "madness": {
      const r = Math.random();
      if (r < 0.3) return "easy";
      if (r < 0.65) return "medium";
      if (r < 0.9) return "hard";
      return "impossible";
    }
    case "aichallenge":
      return index % 3 === 2 ? "hard" : index % 3 === 1 ? "medium" : "easy";
    default:
      if (base > 0.4) return index < 4 ? "easy" : index < 8 ? "medium" : "hard";
      return index < 3 ? "easy" : index < 6 ? "easy" : index < 9 ? "medium" : "hard";
  }
}

function pickBank(
  categories: CategoryId[],
  difficulty: Difficulty,
  count: number,
  seen: Set<string>,
  rnd: () => number,
): Question[] {
  const inCategory = (q: Question) => categories.includes("mix") || categories.includes(q.category);
  const pool = QUESTION_BANK.filter(inCategory)
    .filter((q) => difficulty === "medium" || q.difficulty === difficulty)
    .filter((q) => !seen.has(q.id));

  // if the filtered pool is too small, loosen difficulty filter
  const finalPool =
    pool.length >= count
      ? pool
      : QUESTION_BANK.filter((q) => !seen.has(q.id)).filter(inCategory);

  return shuffle(finalPool, rnd).slice(0, count);
}

export interface QuestionPlan {
  questions: Question[];
  categories: CategoryId[];
  source: "ai" | "bank";
}

/** Build the full question list for a game, blending AI (when configured) and the bank. */
export async function buildQuestionPlan(config: GameConfig, player: { xp: number; level: number }): Promise<QuestionPlan> {
  const seen = new Set(storage.loadSeenQuestions());
  const rnd = Math.random;
  const cats: CategoryId[] =
    config.mode === "daily"
      ? ["mix"]
      : config.mode === "madness" || config.mode === "survival" || config.mode === "aichallenge"
        ? [CATEGORY_FOR_MODE(config.mode)]
        : config.categories;

  // Daily: deterministic seed from date
  if (config.mode === "daily") {
    const daySeed = new Date().toISOString().slice(0, 10);
    const questions = buildDailyBank(daySeed, config.questionCount, seen);
    return { questions, categories: ["mix"], source: "bank" };
  }

  const useAi = aiConfigured();
  let aiQuestions: Question[] = [];
  if (useAi) {
    try {
      const difficulty = config.mode === "aichallenge"
        ? player.level >= 4 ? "hard" : player.level >= 2 ? "medium" : "easy"
        : "medium";
      const aiCount = Math.min(6, Math.max(3, config.questionCount));
      aiQuestions = await generateQuestions(cats[0] ?? "mix", difficulty, aiCount, [...seen]);
    } catch {
      aiQuestions = [];
    }
  }

  const bankQuestions = pickBank(cats, "medium", config.questionCount, seen, rnd);
  const all = [...aiQuestions, ...bankQuestions];
  const mixed = shuffle(all, rnd);
  return { questions: mixed.slice(0, config.questionCount), categories: cats, source: all.length ? (aiQuestions.length ? "ai" : "bank") : "bank" };
}

function buildDailyBank(daySeed: string, count: number, seen: Set<string>): Question[] {
  const rnd = seededRandom("daily-" + daySeed);
  const cats: CategoryId[] = ["world", "history", "science", "space", "tech", "animals", "money", "india", "logic", "movies", "sports", "current", "weird", "body"];
  const picked: Question[] = [];
  const usedCat = new Set<CategoryId>();
  let guard = 0;
  while (picked.length < count && guard < 200) {
    guard++;
    const cat = cats[Math.floor(rnd() * cats.length)];
    const pool = QUESTION_BANK.filter((q) => q.category === cat && !usedCat.has(cat) && !seen.has(q.id));
    if (pool.length === 0) continue;
    const q = pool[Math.floor(rnd() * pool.length)];
    picked.push(q);
    usedCat.add(cat);
  }
  return picked;
}

function CATEGORY_FOR_MODE(mode: GameMode): CategoryId {
  if (mode === "survival") return "mix";
  if (mode === "madness") {
    const cats: CategoryId[] = ["world", "history", "science", "space", "tech", "animals", "weird", "movies", "sports", "logic", "india", "money"];
    return cats[Math.floor(Math.random() * cats.length)];
  }
  if (mode === "aichallenge") return "mix";
  return "mix";
}

/** Personal difficulty for AI Challenge based on player performance */
export function aiChallengeDifficulty(player: {
  xp: number;
  stats: { correctAnswers: number; questionsAnswered: number };
}): Difficulty {
  const acc = player.stats.questionsAnswered > 0 ? player.stats.correctAnswers / player.stats.questionsAnswered : 0.5;
  const lvl = levelFromXp(player.xp).level;
  if (acc > 0.8 && lvl >= 4) return "hard";
  if (acc > 0.7 || lvl >= 2) return "medium";
  return "easy";
}
