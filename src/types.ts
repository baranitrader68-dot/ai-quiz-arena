export type Difficulty = "easy" | "medium" | "hard" | "impossible";

export interface Question {
  id: string;
  category: CategoryId;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
  source?: "ai" | "bank";
}

export type CategoryId =
  | "world"
  | "history"
  | "science"
  | "body"
  | "space"
  | "tech"
  | "movies"
  | "sports"
  | "animals"
  | "money"
  | "current"
  | "weird"
  | "logic"
  | "india"
  | "mix";

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
  gradient: string;
  description: string;
}

export type GameMode =
  | "quick"
  | "timeattack"
  | "survival"
  | "aichallenge"
  | "daily"
  | "madness"
  | "battle";

export interface GameConfig {
  mode: GameMode;
  categories: CategoryId[];
  questionCount: number;
  /** seconds allowed per question (per-mode default overrides) */
  perQuestionSeconds?: number;
  /** total time for time attack */
  timeAttackSeconds?: number;
}

export type HintKind = "fifty" | "remove" | "ai" | "skip";

export interface HintState {
  used: Partial<Record<HintKind, number>>;
}

export interface GameStats {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  bestStreak: number;
  accuracy: number;
  xpEarned: number;
  coinsEarned: number;
  score: number;
  timeTakenSec: number;
  perfect: boolean;
  survival: boolean;
}

export interface QuestionResult {
  question: Question;
  selectedIndex: number | null;
  correct: boolean;
  timeUsedSec: number;
  pointsEarned: number;
  xpEarned: number;
}

export interface QuizHistoryEntry {
  id: string;
  mode: GameMode;
  date: string;
  score: number;
  xpEarned: number;
  coinsEarned: number;
  correct: number;
  total: number;
  accuracy: number;
  bestStreak: number;
  categories: CategoryId[];
}

export interface Achievement {
  id: string;
  icon: string;
  name: string;
  description: string;
}

export interface PlayerState {
  name: string;
  avatar: string;
  xp: number;
  coins: number;
  level: number;
  bestStreak: number;
  bestScores: Partial<Record<GameMode, number>>;
  badges: string[];
  unlockedAchievements: string[];
  unlockedCategories: CategoryId[];
  history: QuizHistoryEntry[];
  lastPlayedDaily: string | null;
  stats: {
    gamesPlayed: number;
    questionsAnswered: number;
    correctAnswers: number;
    totalXpEarned: number;
    totalCoinsEarned: number;
    perfectGames: number;
    fastestCorrectMs: number | null;
    dailyPlayed: number;
    timeAttackBest: number;
    survivalBest: number;
  };
  leaderboardName?: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  isPlayer?: boolean;
  xp: number;
  bestScore: number;
  level: number;
  streak: number;
}

export interface AiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
  enabled: boolean;
}
