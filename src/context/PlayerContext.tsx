import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Achievement, CategoryId, GameMode, LeaderboardEntry, PlayerState } from "../types";
import { storage } from "../lib/storage";
import { evaluateAchievements, ACHIEVEMENT_MAP } from "../lib/achievements";
import { levelFromXp } from "../lib/levels";
import { SAMPLE_LEADERBOARD_NAMES } from "../config";
import { sfx } from "../lib/sound";

export interface GameOutcome {
  mode: GameMode;
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  accuracy: number;
  bestStreak: number;
  xpEarned: number;
  coinsEarned: number;
  score: number;
  perfect: boolean;
  survival: boolean;
  survivalClear: boolean;
  categories: CategoryId[];
  fastestCorrectMs: number | null;
  timeTakenSec: number;
}

export interface GameRewardResult {
  leveledUp: boolean;
  newAchievements: Achievement[];
  xpGained: number;
  coinsGained: number;
  level: number;
  title: string;
}

interface PlayerContextValue {
  player: PlayerState;
  rename: (name: string, avatar: string) => void;
  applyOutcome: (o: GameOutcome) => GameRewardResult;
  spendCoins: (amount: number) => boolean;
  levelInfo: ReturnType<typeof levelFromXp>;
  leaderboard: LeaderboardEntry[];
  playerRank: number;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<PlayerState>(() => storage.loadPlayer());
  const saveTimer = useRef<number | null>(null);
  const coinsRef = useRef(player.coins);

  useEffect(() => {
    coinsRef.current = player.coins;
  }, [player.coins]);

  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => storage.savePlayer(player), 150);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [player]);

  const rename = useCallback((name: string, avatar: string) => {
    setPlayer((p) => {
      const next = { ...p, name: name.trim().slice(0, 20), avatar };
      return { ...next, leaderboardName: next.name };
    });
  }, []);

  const spendCoins = useCallback((amount: number) => {
    if (coinsRef.current < amount) return false;
    coinsRef.current -= amount;
    setPlayer((p) => ({ ...p, coins: p.coins - amount }));
    return true;
  }, []);

  const applyOutcome = useCallback((o: GameOutcome): GameRewardResult => {
    let reward: GameRewardResult = {
      leveledUp: false,
      newAchievements: [],
      xpGained: o.xpEarned,
      coinsGained: o.coinsEarned,
      level: 1,
      title: "Curious",
    };
    setPlayer((p) => {
      const newXp = p.xp + o.xpEarned;
      const newCoins = p.coins + o.coinsEarned;
      const prevLevel = levelFromXp(p.xp).level;
      const nextLevelInfo = levelFromXp(newXp);
      const leveledUp = nextLevelInfo.level > prevLevel;

      const unlockedCategories = [...new Set([...p.unlockedCategories, ...o.categories])];
      const categoriesCount = unlockedCategories.length;

      const history = [
        {
          id: `h-${Date.now()}`,
          mode: o.mode,
          date: new Date().toISOString(),
          score: o.score,
          xpEarned: o.xpEarned,
          coinsEarned: o.coinsEarned,
          correct: o.correct,
          total: o.total,
          accuracy: o.accuracy,
          bestStreak: o.bestStreak,
          categories: o.categories,
        },
        ...p.history,
      ].slice(0, 100);

      const today = new Date().toISOString().slice(0, 10);
      const base: PlayerState = {
        ...p,
        xp: newXp,
        coins: newCoins,
        level: nextLevelInfo.level,
        bestStreak: Math.max(p.bestStreak, o.bestStreak),
        bestScores: {
          ...p.bestScores,
          [o.mode]: Math.max(p.bestScores[o.mode] ?? 0, o.score),
        },
        history,
        unlockedCategories,
        lastPlayedDaily: o.mode === "daily" ? today : p.lastPlayedDaily,
        stats: {
          gamesPlayed: p.stats.gamesPlayed + 1,
          questionsAnswered: p.stats.questionsAnswered + o.total,
          correctAnswers: p.stats.correctAnswers + o.correct,
          totalXpEarned: p.stats.totalXpEarned + o.xpEarned,
          totalCoinsEarned: p.stats.totalCoinsEarned + o.coinsEarned,
          perfectGames: p.stats.perfectGames + (o.perfect ? 1 : 0),
          fastestCorrectMs:
            o.fastestCorrectMs !== null
              ? Math.min(p.stats.fastestCorrectMs ?? Infinity, o.fastestCorrectMs)
              : p.stats.fastestCorrectMs,
          dailyPlayed: p.stats.dailyPlayed + (o.mode === "daily" ? 1 : 0),
          timeAttackBest: o.mode === "timeattack" ? Math.max(p.stats.timeAttackBest, o.score) : p.stats.timeAttackBest,
          survivalBest: o.mode === "survival" ? Math.max(p.stats.survivalBest, o.bestStreak) : p.stats.survivalBest,
        },
      };

      const unlocked = evaluateAchievements(base, {
        accuracy: o.accuracy,
        bestStreak: o.bestStreak,
        mode: o.mode,
        survivalClear: o.survivalClear,
        score: o.score,
        perfect: o.perfect,
        fastestCorrectMs: o.fastestCorrectMs,
        categoriesCount,
        coins: newCoins,
        level: nextLevelInfo.level,
        gamesPlayed: base.stats.gamesPlayed,
      });

      const newIds = unlocked.filter((id) => !p.unlockedAchievements.includes(id));
      const finalCoins = newCoins + newIds.length * 25;

      reward = {
        leveledUp,
        newAchievements: newIds.map((id) => ACHIEVEMENT_MAP[id]).filter(Boolean),
        xpGained: o.xpEarned,
        coinsGained: o.coinsEarned + newIds.length * 25,
        level: nextLevelInfo.level,
        title: nextLevelInfo.title,
      };

      if (leveledUp) sfx.levelUp();
      if (newIds.length > 0) sfx.achievement();

      return {
        ...base,
        coins: finalCoins,
        badges: [...new Set([...p.badges, ...newIds])],
        unlockedAchievements: unlocked,
      };
    });
    return reward;
  }, []);

  const leaderboard = useMemo<LeaderboardEntry[]>(() => {
    const bots: LeaderboardEntry[] = SAMPLE_LEADERBOARD_NAMES.map((name, i) => ({
      id: `bot-${i}`,
      name,
      xp: Math.round(4000 - i * 340 + Math.sin(i * 7.3) * 120),
      bestScore: Math.round(900 - i * 70),
      level: Math.max(1, Math.min(6, Math.round(6 - i * 0.5))),
      streak: Math.max(0, 22 - i * 2),
    }));
    const playerEntry: LeaderboardEntry = {
      id: "player",
      name: player.name || "You",
      isPlayer: true,
      xp: player.xp,
      bestScore: Math.max(...Object.values(player.bestScores).map((s) => s ?? 0), 0),
      level: levelFromXp(player.xp).level,
      streak: player.bestStreak,
    };
    return [...bots, playerEntry].sort((a, b) => b.xp - a.xp);
  }, [player]);

  const playerRank = useMemo(() => {
    const idx = leaderboard.findIndex((e) => e.id === "player");
    return idx === -1 ? 0 : idx + 1;
  }, [leaderboard]);

  const value = useMemo(
    () => ({
      player,
      rename,
      applyOutcome,
      spendCoins,
      levelInfo: levelFromXp(player.xp),
      leaderboard,
      playerRank,
    }),
    [player, rename, applyOutcome, spendCoins, leaderboard, playerRank],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
