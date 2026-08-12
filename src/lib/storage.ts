import type { AiSettings, PlayerState } from "../types";
import { DEFAULT_AI_SETTINGS } from "../config";

const KEYS = {
  player: "aqa.player.v1",
  ai: "aqa.ai.v1",
  muted: "aqa.muted.v1",
  session: "aqa.session.v1",
  leaderboard: "aqa.leaderboard.v1",
  seenQuestions: "aqa.seen.v1",
  onboarded: "aqa.onboarded.v1",
};

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / unavailable — ignore */
  }
}

export const storage = {
  loadPlayer(): PlayerState {
    const base: PlayerState = {
      name: "",
      avatar: "🎮",
      xp: 0,
      coins: 200,
      level: 1,
      bestStreak: 0,
      bestScores: {},
      badges: [],
      unlockedAchievements: [],
      unlockedCategories: ["world", "space", "science"],
      history: [],
      lastPlayedDaily: null,
      stats: {
        gamesPlayed: 0,
        questionsAnswered: 0,
        correctAnswers: 0,
        totalXpEarned: 0,
        totalCoinsEarned: 0,
        perfectGames: 0,
        fastestCorrectMs: null,
        dailyPlayed: 0,
        timeAttackBest: 0,
        survivalBest: 0,
      },
    };
    return loadJSON<PlayerState>(KEYS.player, base);
  },
  savePlayer(p: PlayerState) {
    saveJSON(KEYS.player, p);
  },
  loadAi(): AiSettings {
    const envKey = import.meta.env.VITE_AI_API_KEY as string | undefined;
    const stored = loadJSON<AiSettings>(KEYS.ai, {
      ...DEFAULT_AI_SETTINGS,
      apiKey: envKey ?? "",
      baseUrl: (import.meta.env.VITE_AI_BASE_URL as string) ?? DEFAULT_AI_SETTINGS.baseUrl,
      model: (import.meta.env.VITE_AI_MODEL as string) ?? DEFAULT_AI_SETTINGS.model,
    });
    return stored;
  },
  saveAi(s: AiSettings) {
    saveJSON(KEYS.ai, s);
  },
  loadMuted(): boolean {
    return localStorage.getItem(KEYS.muted) === "1";
  },
  saveMuted(m: boolean) {
    try {
      localStorage.setItem(KEYS.muted, m ? "1" : "0");
    } catch {
      /* ignore */
    }
  },
  loadSeenQuestions(): string[] {
    return loadJSON<string[]>(KEYS.seenQuestions, []);
  },
  addSeenQuestions(ids: string[]) {
    const seen = this.loadSeenQuestions();
    const next = [...seen, ...ids].slice(-600);
    saveJSON(KEYS.seenQuestions, next);
  },
  loadLeaderboard() {
    return loadJSON<unknown[]>(KEYS.leaderboard, []);
  },
  saveLeaderboard(v: unknown[]) {
    saveJSON(KEYS.leaderboard, v);
  },
  loadOnboarded(): boolean {
    return localStorage.getItem(KEYS.onboarded) === "1";
  },
  saveOnboarded() {
    try {
      localStorage.setItem(KEYS.onboarded, "1");
    } catch {
      /* ignore */
    }
  },
  resetPlayer() {
    try {
      localStorage.removeItem(KEYS.player);
    } catch {
      /* ignore */
    }
  },
};
