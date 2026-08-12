import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { GameConfig, GameMode } from "../types";
import type { GameOutcome, GameRewardResult } from "./PlayerContext";
import { usePlayer } from "./PlayerContext";
import { cleanupConfetti } from "../lib/confetti";

export type View = "home" | "setup" | "game" | "results" | "leaderboard" | "achievements" | "settings";

interface AppContextValue {
  view: View;
  navigate: (v: View) => void;
  config: GameConfig | null;
  startGame: (cfg: GameConfig) => void;
  outcome: GameOutcome | null;
  reward: GameRewardResult | null;
  finalizeGame: (o: GameOutcome) => void;
  backToHome: () => void;
  playAgain: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { applyOutcome } = usePlayer();
  const [view, setView] = useState<View>("home");
  const [config, setConfig] = useState<GameConfig | null>(null);
  const lastConfigRef = useRef<GameConfig | null>(null);
  const [outcome, setOutcome] = useState<GameOutcome | null>(null);
  const [reward, setReward] = useState<GameRewardResult | null>(null);

  const navigate = useCallback((v: View) => {
    cleanupConfetti();
    setView(v);
    window.scrollTo({ top: 0 });
  }, []);

  const startGame = useCallback(
    (cfg: GameConfig) => {
      lastConfigRef.current = cfg;
      setConfig(cfg);
      setOutcome(null);
      setReward(null);
      setView("game");
      window.scrollTo({ top: 0 });
    },
    [],
  );

  const finalizeGame = useCallback(
    (o: GameOutcome) => {
      const r = applyOutcome(o);
      setOutcome(o);
      setReward(r);
      setView("results");
      window.scrollTo({ top: 0 });
    },
    [applyOutcome],
  );

  const backToHome = useCallback(() => {
    cleanupConfetti();
    setView("home");
  }, []);

  const playAgain = useCallback(() => {
    if (!lastConfigRef.current) return;
    cleanupConfetti();
    setOutcome(null);
    setReward(null);
    setView("game");
    window.scrollTo({ top: 0 });
  }, []);

  const value = useMemo(
    () => ({ view, navigate, config, startGame, outcome, reward, finalizeGame, backToHome, playAgain }),
    [view, navigate, config, startGame, outcome, reward, finalizeGame, backToHome, playAgain],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export type { GameMode };
