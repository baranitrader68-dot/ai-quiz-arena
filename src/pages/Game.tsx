import { useEffect, useReducer, useRef, useState } from "react";
import type { Question, QuestionResult } from "../types";
import { useApp } from "../context/AppContext";
import { usePlayer } from "../context/PlayerContext";
import type { GameOutcome } from "../context/PlayerContext";
import { buildQuestionPlan } from "../lib/questionService";
import { perQuestionTime, xpForAnswer } from "../lib/gameEngine";
import { quizMasterLine } from "../data/quizMaster";
import { CATEGORY_MAP, HINT_CONFIG } from "../config";
import { sfx } from "../lib/sound";
import { burst, firework } from "../lib/confetti";
import { LoadingBrain } from "../components/ui/Loading";
import { QuizMaster } from "../components/QuizMaster";
import { Button } from "../components/ui/Button";
import { aiConfigured } from "../lib/aiService";
import { storage } from "../lib/storage";

interface Feedback {
  selected: number | null;
  correct: boolean;
  timeUsed: number;
}

interface GameState {
  questions: Question[];
  mode: string;
  phase: "loading" | "countdown" | "question" | "feedback" | "finished";
  index: number;
  timeLeft: number;
  timeLimit: number;
  globalLeft: number | null;
  results: QuestionResult[];
  score: number;
  streak: number;
  bestStreak: number;
  correct: number;
  wrong: number;
  skipped: number;
  xp: number;
  coins: number;
  removed: number[];
  hint: string | null;
  feedback: Feedback | null;
  fastestCorrectMs: number | null;
  startedAt: number | null;
  finishedAt: number | null;
}

type Action =
  | { type: "loaded"; questions: Question[]; timeLimit: number }
  | { type: "go" }
  | { type: "tick" }
  | { type: "globalTick" }
  | { type: "answer"; index: number }
  | { type: "next" }
  | { type: "skip" }
  | { type: "finish" }
  | { type: "remove"; options: number[] }
  | { type: "revealHint"; text: string };

function initialState(mode: string, timeLimit: number, globalLimit: number | null): GameState {
  return {
    questions: [],
    mode,
    phase: "loading",
    index: 0,
    timeLeft: timeLimit,
    timeLimit,
    globalLeft: globalLimit,
    results: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    wrong: 0,
    skipped: 0,
    xp: 0,
    coins: 0,
    removed: [],
    hint: null,
    feedback: null,
    fastestCorrectMs: null,
    startedAt: null,
    finishedAt: null,
  };
}

function runAnswer(state: GameState, selected: number | null): GameState {
  const q = state.questions[state.index];
  const timeUsed = Math.max(0, state.timeLimit - state.timeLeft);
  const correct = selected !== null && selected === q.correctIndex;
  const streak = correct ? state.streak + 1 : 0;
  const reward = xpForAnswer({
    correct,
    difficulty: q.difficulty,
    timeUsedSec: timeUsed,
    timeLimitSec: state.timeLimit,
    streak,
  });
  const result: QuestionResult = {
    question: q,
    selectedIndex: selected,
    correct,
    timeUsedSec: timeUsed,
    pointsEarned: reward.score,
    xpEarned: reward.xp,
  };
  const results = [...state.results, result];
  const bestStreak = Math.max(state.bestStreak, streak);
  const fastestCorrectMs =
    correct && selected !== null
      ? Math.min(state.fastestCorrectMs ?? Infinity, timeUsed * 1000)
      : state.fastestCorrectMs;
  const survivalDead = state.mode === "survival" && !correct;
  return {
    ...state,
    results,
    streak,
    bestStreak,
    correct: state.correct + (correct ? 1 : 0),
    wrong: state.wrong + (correct ? 0 : 1),
    score: state.score + reward.score,
    xp: state.xp + reward.xp,
    coins: state.coins + reward.coins,
    feedback: { selected, correct, timeUsed },
    fastestCorrectMs,
    phase: survivalDead ? "finished" : "feedback",
    finishedAt: survivalDead ? Date.now() : state.finishedAt,
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "loaded":
      return { ...state, questions: action.questions, timeLimit: action.timeLimit, timeLeft: action.timeLimit, phase: "countdown", startedAt: Date.now() };
    case "go":
      return { ...state, phase: "question" };
    case "tick": {
      if (state.phase !== "question" || state.feedback) return state;
      const next = state.timeLeft - 1;
      if (next <= 0) return runAnswer(state, null);
      return { ...state, timeLeft: next };
    }
    case "globalTick": {
      if (state.phase === "finished") return state;
      const next = (state.globalLeft ?? 0) - 1;
      if (next <= 0) return { ...state, globalLeft: 0, phase: "finished", finishedAt: Date.now() };
      return { ...state, globalLeft: next };
    }
    case "answer":
      if (state.phase !== "question" || state.feedback) return state;
      return runAnswer(state, action.index);
    case "next": {
      const nextIndex = state.index + 1;
      if (nextIndex >= state.questions.length) return { ...state, phase: "finished", finishedAt: Date.now() };
      return {
        ...state,
        index: nextIndex,
        timeLeft: state.timeLimit,
        removed: [],
        hint: null,
        feedback: null,
      };
    }
    case "skip": {
      if (state.phase !== "question" || state.feedback) return state;
      const result: QuestionResult = {
        question: state.questions[state.index],
        selectedIndex: null,
        correct: false,
        timeUsedSec: 0,
        pointsEarned: 0,
        xpEarned: 0,
      };
      const results = [...state.results, result];
      const nextIndex = state.index + 1;
      const done = nextIndex >= state.questions.length;
      return {
        ...state,
        results,
        skipped: state.skipped + 1,
        feedback: { selected: null, correct: false, timeUsed: 0 },
        index: done ? state.index : nextIndex,
        phase: done ? "finished" : "feedback",
        finishedAt: done ? Date.now() : state.finishedAt,
      };
    }
    case "remove":
      return { ...state, removed: action.options };
    case "revealHint":
      return { ...state, hint: action.text };
    case "finish":
      return { ...state, phase: "finished", finishedAt: Date.now() };
    default:
      return state;
  }
}

export function Game() {
  const { config, finalizeGame, backToHome } = useApp();
  const { player, spendCoins } = usePlayer();
  const mode = config?.mode ?? "quick";
  const perQuestion = perQuestionTime(mode, config?.perQuestionSeconds);
  const globalLimit = mode === "timeattack" ? (config?.timeAttackSeconds ?? 90) : null;
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(mode, perQuestion, globalLimit));
  const [qmMsg, setQmMsg] = useState({ text: "", tone: "neutral" as "neutral" | "happy" | "sad" | "excited" });
  const [toast, setToast] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(3);
  const finalizedRef = useRef(false);
  const playerCoins = player.coins;
  const aiOn = aiConfigured();

  // Load questions (AI-first when configured, bank otherwise)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const plan = await buildQuestionPlan(config!, { xp: player.xp, level: player.level });
        if (cancelled) return;
        if (plan.questions.length === 0) {
          dispatch({ type: "finish" });
          return;
        }
        dispatch({ type: "loaded", questions: plan.questions, timeLimit: perQuestion });
        storage.addSeenQuestions(plan.questions.map((qq) => qq.id));
        setQmMsg({ text: quizMasterLine("modeIntro"), tone: "excited" });
      } catch {
        if (cancelled) return;
        dispatch({ type: "finish" });
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // countdown
  useEffect(() => {
    if (state.phase !== "countdown") return;
    sfx.countdown();
    const iv = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(iv);
          dispatch({ type: "go" });
          sfx.go();
          return 0;
        }
        sfx.countdown();
        return c - 1;
      });
    }, 800);
    return () => clearInterval(iv);
  }, [state.phase]);

  // per-question timer
  useEffect(() => {
    if (state.phase !== "question" || state.feedback) return;
    const iv = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(iv);
  }, [state.phase, state.feedback, state.index]);

  // low-time tick sound
  useEffect(() => {
    if (state.phase === "question" && state.timeLeft <= 3 && state.timeLeft > 0) sfx.tick();
  }, [state.timeLeft, state.phase]);

  // time attack global clock
  useEffect(() => {
    if (mode !== "timeattack" || state.phase === "finished" || state.phase === "loading") return;
    const iv = setInterval(() => dispatch({ type: "globalTick" }), 1000);
    return () => clearInterval(iv);
  }, [mode, state.phase]);

  // feedback side-effects
  const feedback = state.feedback;
  useEffect(() => {
    if (!feedback) return;
    if (feedback.correct) {
      sfx.correct();
      if (state.bestStreak > 0 && state.bestStreak % 5 === 0) {
        sfx.streak(state.bestStreak);
        burst(70);
      }
      setQmMsg({
        text: state.streak >= 3 ? quizMasterLine("streak", { n: state.streak }) : quizMasterLine("correct"),
        tone: "happy",
      });
    } else if (feedback.selected === null) {
      sfx.timeup();
      setQmMsg({ text: quizMasterLine("timeup"), tone: "sad" });
    } else {
      sfx.wrong();
      setQmMsg({ text: quizMasterLine("wrong"), tone: "sad" });
    }
  }, [feedback, state.streak, state.bestStreak]);

  // finish → compute outcome
  useEffect(() => {
    if (state.phase !== "finished" || finalizedRef.current) return;
    finalizedRef.current = true;
    const total = state.results.length;
    const correct = state.results.filter((r) => r.correct).length;
    const wrong = state.results.filter((r) => !r.correct && r.selectedIndex !== null).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const perfect = total > 0 && wrong === 0 && state.skipped === 0;
    const timeTakenSec = Math.max(1, Math.round(((state.finishedAt ?? Date.now()) - (state.startedAt ?? Date.now())) / 1000));
    if (accuracy >= 70) firework();
    const outcome: GameOutcome = {
      mode,
      correct,
      wrong,
      skipped: state.skipped,
      total,
      accuracy,
      bestStreak: state.bestStreak,
      xpEarned: state.xp,
      coinsEarned: state.coins,
      score: state.score,
      perfect,
      survival: mode === "survival",
      survivalClear: mode === "survival" && wrong === 0 && state.skipped === 0 && total > 0,
      categories: Array.from(new Set(state.results.map((r) => r.question.category))),
      fastestCorrectMs: state.fastestCorrectMs,
      timeTakenSec,
    };
    setTimeout(() => finalizeGame(outcome), 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  const q = state.questions[state.index];

  if (state.phase === "loading") {
    return (
      <div className="animate-slide-up space-y-4">
        <button onClick={backToHome} className="text-sm font-semibold text-white/50 hover:text-white">← Quit</button>
        <QuizMaster message={aiOn ? "Connecting to my neural network…" : "Let me pick some juicy questions…"} thinking />
        <LoadingBrain label={aiOn ? "Quiz Master AI is generating fresh questions…" : "Preparing your quiz…"} />
      </div>
    );
  }

  if (state.phase === "countdown") {
    const cat = state.questions[0] ? CATEGORY_MAP[state.questions[0].category] : null;
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-white/50">
          {cat ? `${cat.emoji} ${cat.name}` : ""} {mode === "daily" ? "· Daily Challenge" : ""}
        </p>
        <div className="animate-pop font-display text-8xl font-bold text-gradient">{countdown > 0 ? countdown : "GO!"}</div>
        <p className="mt-6 animate-pulse text-xs text-white/40">READY… SET… BRAIN!</p>
      </div>
    );
  }

  if (state.phase === "finished") {
    if (state.mode === "survival") {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <div className="animate-pop text-7xl">💀</div>
          <h2 className="mt-4 font-display text-3xl font-bold">Run over!</h2>
          <p className="mt-2 text-sm text-white/60">
            You survived <span className="font-bold text-emerald-300">{state.correct} questions</span> with a best streak of{" "}
            <span className="font-bold text-orange-400">{state.bestStreak}</span>.
          </p>
          <p className="mt-4 animate-pulse text-xs text-white/40">Crunching results…</p>
        </div>
      );
    }
    return <LoadingBrain label="Crunching your results…" />;
  }

  if (!q) {
    return <LoadingBrain label="Almost there…" />;
  }

  const cat = CATEGORY_MAP[q.category];
  const answered = state.feedback !== null;
  const removed = state.removed;
  const hintUsed = state.hint !== null;
  const timePct = state.timeLeft / state.timeLimit;

  const onAnswer = (idx: number) => {
    if (answered || state.phase !== "question") return;
    dispatch({ type: "answer", index: idx });
  };

  const onSkip = () => {
    if (answered || state.phase !== "question") return;
    if (!spendCoins(25)) return setToast("Not enough coins");
    sfx.coin();
    dispatch({ type: "skip" });
  };

  const onRemove = (count: number, cost: number) => {
    if (answered || state.phase !== "question" || removed.length > 0) return;
    if (!spendCoins(cost)) return setToast("Not enough coins");
    const wrongIdx = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex);
    const shuffled = [...wrongIdx].sort(() => Math.random() - 0.5);
    const drop = shuffled.slice(0, Math.min(count, wrongIdx.length));
    dispatch({ type: "remove", options: drop });
    sfx.hint();
  };

  const onAiHint = () => {
    if (answered || hintUsed || state.phase !== "question") return;
    if (!spendCoins(20)) return setToast("Not enough coins");
    sfx.hint();
    if (q.hint) {
      dispatch({ type: "revealHint", text: q.hint });
      setQmMsg({ text: `Here's a clue: ${q.hint}`, tone: "neutral" });
    } else {
      dispatch({ type: "revealHint", text: "Think about the most 'classic' or surprising answer — this one is a crowd favourite." });
      setQmMsg({ text: quizMasterLine("hint"), tone: "neutral" });
    }
  };

  return (
    <div className="animate-slide-up space-y-3">
      {toast && (
        <div className="glass-strong fixed left-1/2 top-4 z-50 -translate-x-1/2 animate-pop rounded-xl px-4 py-2 text-sm font-semibold text-rose-300" onClick={() => setToast(null)}>
          {toast}
        </div>
      )}

      {/* HUD */}
      <div className="flex items-center justify-between gap-2">
        <button onClick={backToHome} className="glass rounded-lg px-2.5 py-1 text-sm text-white/60 transition hover:bg-white/10" aria-label="Quit">
          ✕
        </button>
        <div className="flex items-center gap-2">
          <span className="glass rounded-lg px-2.5 py-1 text-sm font-bold text-cyan-300">Q {state.index + 1}/{state.questions.length}</span>
          <span className="glass rounded-lg px-2.5 py-1 text-sm font-bold text-amber-300">{state.score} pts</span>
          {state.streak > 1 && (
            <span key={state.streak} className="glass animate-pop rounded-lg px-2.5 py-1 text-sm font-bold text-orange-400">🔥 {state.streak}</span>
          )}
        </div>
        <span className="glass rounded-lg px-2.5 py-1 text-sm font-bold text-emerald-300">🪙 {playerCoins}</span>
      </div>

      {/* timer */}
      <div className="flex items-center gap-2">
        {mode === "timeattack" && (
          <span className={`shrink-0 rounded-lg px-2.5 py-1 font-display text-sm font-bold ${(state.globalLeft ?? 0) <= 10 ? "animate-pulse text-rose-400" : "text-cyan-300"}`}>
            ⏱️ {state.globalLeft}s
          </span>
        )}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              timePct > 0.5 ? "bg-gradient-to-r from-emerald-500 to-cyan-400" : timePct > 0.25 ? "bg-gradient-to-r from-amber-500 to-orange-400" : "bg-gradient-to-r from-rose-500 to-red-500"
            }`}
            style={{ width: `${timePct * 100}%` }}
          />
        </div>
        <span className={`w-8 text-right font-display text-sm font-bold ${state.timeLeft <= 5 ? "text-rose-400" : "text-white/70"}`}>{state.timeLeft}</span>
      </div>

      {/* Quiz Master */}
      <QuizMaster message={qmMsg.text} tone={qmMsg.tone} />

      {/* Question card */}
      <div key={q.id} className="glass-strong animate-pop rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className={`rounded-lg bg-gradient-to-br ${cat.gradient} px-2 py-0.5 text-[11px] font-bold text-night-900`}>{cat.emoji} {cat.name}</span>
          <span className="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold uppercase text-white/60">
            {q.difficulty === "impossible" ? "😈 Impossible" : q.difficulty}
          </span>
        </div>
        <h2 className="font-display text-lg font-bold leading-snug sm:text-xl">{q.question}</h2>

        {hintUsed && state.hint && (
          <div className="mt-3 animate-pop rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            💡 {state.hint}
          </div>
        )}

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correctIndex;
            const isSelected = state.feedback?.selected === i;
            const isRemoved = removed.includes(i);
            let cls = "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20";
            if (answered) {
              if (isCorrect) cls = "border-emerald-400/70 bg-emerald-500/15";
              else if (isSelected) cls = "animate-shake border-rose-400/70 bg-rose-500/15";
              else cls = "border-white/5 bg-white/[0.03] opacity-40";
            }
            if (isRemoved) cls = "border-white/5 bg-white/[0.02] opacity-20 pointer-events-none";
            return (
              <button
                key={i}
                disabled={answered || isRemoved}
                onClick={() => onAnswer(i)}
                className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all duration-150 ${cls} ${!answered && !isRemoved ? "active:scale-[0.98]" : ""}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  answered && isCorrect ? "bg-emerald-400 text-night-900" : answered && isSelected ? "bg-rose-400 text-night-900" : "bg-white/10 text-white/70"
                }`}>
                  {answered && isCorrect ? "✓" : answered && isSelected ? "✗" : String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback + explanation */}
        {answered && state.feedback && (
          <div className="mt-4 animate-slide-up space-y-3">
            <div className={`rounded-xl px-4 py-3 text-sm font-bold ${state.feedback.correct ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
              {state.feedback.correct ? "✅ CORRECT!" : "❌ WRONG"}
              {!state.feedback.correct && <span className="font-semibold text-white/70"> · The answer was {q.options[q.correctIndex]}</span>}
            </div>
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-white/80">
              <span className="font-bold text-cyan-300">💡 Why? </span>
              {q.explanation}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => dispatch({ type: "next" })} size="md">
                {state.index + 1 >= state.questions.length ? "Finish 🏁" : "Next →"}
              </Button>
            </div>
          </div>
        )}

        {/* Hints */}
        {!answered && state.phase === "question" && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
            {HINT_CONFIG.map((h) => {
              const disabled =
                playerCoins < h.cost ||
                (h.kind === "remove" && removed.length > 0) ||
                (h.kind === "ai" && hintUsed);
              const fn = () => {
                if (h.kind === "fifty") onRemove(2, h.cost);
                else if (h.kind === "remove") onRemove(1, h.cost);
                else if (h.kind === "ai") onAiHint();
                else onSkip();
              };
              return (
                <button
                  key={h.kind}
                  onClick={fn}
                  disabled={disabled}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white/75 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
                >
                  {h.emoji} {h.name} <span className="text-amber-300">· {h.cost}🪙</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
