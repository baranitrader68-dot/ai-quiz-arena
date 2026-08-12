import { useState } from "react";
import type { CategoryId, GameConfig, GameMode } from "../types";
import { useApp } from "../context/AppContext";
import { Button } from "../components/ui/Button";
import { Card, SectionTitle } from "../components/ui/Card";
import { MODES, CATEGORIES } from "../config";
import { sfx } from "../lib/sound";

const CATEGORY_OPTIONS: CategoryId[] = ["mix", "world", "history", "science", "body", "space", "tech", "movies", "sports", "animals", "money", "current", "weird", "logic", "india"];

export function Setup() {
  const { startGame, backToHome } = useApp();
  const [mode, setMode] = useState<GameMode>("quick");
  const [cats, setCats] = useState<CategoryId[]>(["mix"]);
  const [count, setCount] = useState(10);

  const selected = MODES.find((m) => m.id === mode) ?? MODES[0];

  const toggleCat = (c: CategoryId) => {
    sfx.select();
    setCats((prev) => {
      if (c === "mix") return ["mix"];
      const withoutMix = prev.filter((x) => x !== "mix");
      return withoutMix.includes(c) ? withoutMix.filter((x) => x !== c) : [...withoutMix, c];
    });
  };

  const start = () => {
    const effectiveCats: CategoryId[] = cats.length === 0 ? ["mix"] : cats;
    const cfg: GameConfig = { mode, categories: effectiveCats, questionCount: count };
    startGame(cfg);
  };

  return (
    <div className="animate-slide-up space-y-5">
      <button onClick={backToHome} className="text-sm font-semibold text-white/50 transition hover:text-white">
        ← Back
      </button>
      <div>
        <h1 className="font-display text-2xl font-bold">Custom Quiz</h1>
        <p className="text-sm text-white/50">Tune your quiz exactly how you like it.</p>
      </div>

      <div>
        <SectionTitle className="mb-2">1 · Mode</SectionTitle>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                sfx.select();
              }}
              className={`rounded-xl border p-3 text-left transition ${
                mode === m.id
                  ? "border-violet-400/60 bg-violet-500/15"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <p className="font-display text-sm font-bold">
                {m.emoji} {m.name}
              </p>
              <p className="mt-0.5 text-xs text-white/50">{m.description}</p>
            </button>
          ))}
        </div>
      </div>

      {(mode === "quick" || mode === "battle" || mode === "madness") && (
        <div>
          <SectionTitle className="mb-2">2 · Categories</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((c) => {
              const cat = CATEGORIES.find((x) => x.id === c)!;
              const active = cats.includes(c);
              return (
                <button
                  key={c}
                  onClick={() => toggleCat(c)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/25"
                      : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  }`}
                >
                  {cat.emoji} {cat.name}
                </button>
              );
            })}
          </div>
          {cats.length > 0 && cats[0] !== "mix" && (
            <p className="mt-2 text-xs text-white/45">
              {cats.length} selected: {cats.map((c) => CATEGORIES.find((x) => x.id === c)!.name).join(", ")}
            </p>
          )}
        </div>
      )}

      {(mode === "quick" || mode === "battle") && (
        <div>
          <SectionTitle className="mb-2">3 · Questions ({count})</SectionTitle>
          <input
            type="range"
            min={5}
            max={20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-[11px] text-white/40">
            <span>5</span>
            <span>20</span>
          </div>
        </div>
      )}

      <Card className="flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-sm font-bold">{selected.emoji} {selected.name}</p>
          <p className="text-xs text-white/50">
            {mode === "timeattack" ? "30 questions · 90 seconds total" : mode === "daily" ? "8 questions · fixed set" : mode === "survival" ? "Endless until you err" : `${count} questions`}
          </p>
        </div>
        <Button onClick={start} size="lg">Start 🚀</Button>
      </Card>
    </div>
  );
}
