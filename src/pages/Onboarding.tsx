import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { Button } from "../components/ui/Button";
import { sfx } from "../lib/sound";

const AVATARS = ["🎮", "🦊", "🚀", "🐯", "🤖", "👑", "🦁", "⭐", "🐸", "🦄"];

export function Onboarding() {
  const { rename } = usePlayer();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("🎮");
  const [error, setError] = useState("");

  const submit = () => {
    if (!name.trim()) {
      setError("Give yourself a gamer tag first!");
      return;
    }
    sfx.fanfare();
    rename(name, avatar);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 inline-block animate-float text-6xl">🎮</div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            AI Quiz <span className="text-gradient">Arena</span>
          </h1>
          <p className="mt-2 text-sm text-white/60">
            The addictive AI-powered quiz game. Pick a name, grab a face, let's play.
          </p>
        </div>

        <div className="glass-strong animate-pop rounded-3xl p-6 shadow-2xl">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
            Your gamer tag
          </label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            maxLength={20}
            placeholder="e.g. QuizKing99"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-lg font-semibold outline-none transition placeholder:text-white/30 focus:border-violet-400/60 focus:bg-white/10"
          />
          {error && <p className="mt-2 text-xs font-semibold text-rose-400">{error}</p>}

          <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-widest text-white/50">Pick your avatar</p>
          <div className="grid grid-cols-5 gap-2">
            {AVATARS.map((a) => (
              <button
                key={a}
                onClick={() => {
                  setAvatar(a);
                  sfx.select();
                }}
                className={`flex aspect-square items-center justify-center rounded-xl text-2xl transition ${
                  avatar === a
                    ? "bg-violet-500/30 ring-2 ring-violet-400"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <Button onClick={submit} size="lg" className="mt-6 w-full">
            Enter the Arena 🚀
          </Button>
        </div>
      </div>
    </div>
  );
}
