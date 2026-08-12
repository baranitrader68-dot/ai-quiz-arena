import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { Card, SectionTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { storage } from "../lib/storage";
import type { AiSettings } from "../types";
import { aiConfigured } from "../lib/aiService";
import { setMuted } from "../lib/sound";
import { MODE_MAP } from "../config";

export function Settings() {
  const { player } = usePlayer();
  const [ai, setAi] = useState<AiSettings>(() => storage.loadAi());
  const [muted, setMutedState] = useState(() => storage.loadMuted());
  const [confirmReset, setConfirmReset] = useState(false);
  const [saved, setSaved] = useState(false);
  const aiOn = aiConfigured();

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    storage.saveMuted(next);
  };

  const saveAi = () => {
    storage.saveAi({ ...ai, apiKey: ai.apiKey.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const reset = () => {
    storage.resetPlayer();
    window.location.reload();
  };

  const recents = player.history.slice(0, 5);

  return (
    <div className="animate-slide-up space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">⚙️ Settings</h1>
        <p className="text-sm text-white/50">Tune your experience.</p>
      </div>

      <div>
        <SectionTitle className="mb-2">Sound</SectionTitle>
        <Card className="flex items-center justify-between">
          <div>
            <p className="font-display text-sm font-bold">Sound effects</p>
            <p className="text-xs text-white/50">Clicks, correct chimes, fanfares & more</p>
          </div>
          <button
            onClick={toggleMute}
            className={`relative h-8 w-14 rounded-full transition ${muted ? "bg-white/15" : "bg-emerald-500/80"}`}
            aria-label="Toggle sound"
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${muted ? "left-1" : "left-7"}`}
            />
          </button>
        </Card>
      </div>

      <div>
        <SectionTitle className="mb-2">🤖 AI — Quiz Master</SectionTitle>
        <Card className="space-y-3">
          <p className="text-xs text-white/55">
            {aiOn ? (
              <span className="font-bold text-emerald-300">● Live AI connected</span>
            ) : (
              <span>No API key yet — using the built-in question bank. Add an OpenAI-compatible key to unlock AI-generated questions, hints and performance summaries.</span>
            )}
          </p>
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-widest text-white/45">API key</span>
            <input
              type="password"
              value={ai.apiKey}
              onChange={(e) => setAi({ ...ai, apiKey: e.target.value })}
              placeholder="sk-…"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none placeholder:text-white/25 focus:border-violet-400/60"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/45">Base URL</span>
              <input
                type="text"
                value={ai.baseUrl}
                onChange={(e) => setAi({ ...ai, baseUrl: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs outline-none focus:border-violet-400/60"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/45">Model</span>
              <input
                type="text"
                value={ai.model}
                onChange={(e) => setAi({ ...ai, model: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs outline-none focus:border-violet-400/60"
              />
            </label>
          </div>
          <Button onClick={saveAi} variant={saved ? "success" : "primary"} className="w-full">
            {saved ? "Saved ✓" : "Save AI settings"}
          </Button>
          <p className="text-[11px] text-white/40">
            Or set <code className="rounded bg-white/10 px-1">VITE_AI_API_KEY</code> in a <code className="rounded bg-white/10 px-1">.env</code> file (see <code className="rounded bg-white/10 px-1">.env.example</code>). Never share your key.
          </p>
        </Card>
      </div>

      <div>
        <SectionTitle className="mb-2">Recent games</SectionTitle>
        {recents.length === 0 ? (
          <Card>
            <p className="text-sm text-white/50">No games yet. Go play! 🎮</p>
          </Card>
        ) : (
          <Card className="space-y-1.5 p-3">
            {recents.map((h) => (
              <div key={h.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span>{MODE_MAP[h.mode].emoji}</span>
                  <span className="text-xs font-semibold text-white/75">{MODE_MAP[h.mode].name}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-emerald-300">{h.correct}/{h.total} ✅</span>
                  <span className="font-bold text-violet-300">+{h.xpEarned} XP</span>
                  <span className="text-amber-300">+{h.coinsEarned} 🪙</span>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>

      <div>
        <SectionTitle className="mb-2">Danger zone</SectionTitle>
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-bold text-rose-300">Reset all progress</p>
              <p className="text-xs text-white/50">Wipes XP, coins, achievements & history.</p>
            </div>
            <Button variant="danger" onClick={() => setConfirmReset(true)}>Reset</Button>
          </div>
        </Card>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Are you sure?" icon="⚠️">
        <p className="text-sm text-white/70">
          This will permanently delete all of your progress. This cannot be undone. And the Quiz Master will be very disappointed.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>Keep playing</Button>
          <Button variant="danger" className="flex-1" onClick={reset}>Wipe everything</Button>
        </div>
      </Modal>

      <p className="text-center text-xs text-white/30">
        AI Quiz Arena v1.0 · made with 🧠 + ☕
      </p>
    </div>
  );
}
