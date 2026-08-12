import { useEffect, useMemo, useState } from "react";

export function QuizMaster({
  message,
  thinking = false,
  tone = "neutral",
  className = "",
}: {
  message?: string;
  thinking?: boolean;
  tone?: "neutral" | "happy" | "sad" | "excited";
  className?: string;
}) {
  const [shown, setShown] = useState(0);
  const display = useMemo(() => message ?? "", [message]);

  useEffect(() => {
    setShown(0);
    if (!display) return;
    const iv = setInterval(() => {
      setShown((s) => {
        if (s >= display.length) {
          clearInterval(iv);
          return s;
        }
        return s + 2;
      });
    }, 16);
    return () => clearInterval(iv);
  }, [display]);

  const toneFace = tone === "happy" ? "😄" : tone === "sad" ? "😅" : tone === "excited" ? "🤩" : "😎";
  const border =
    tone === "happy" ? "border-emerald-400/40" : tone === "sad" ? "border-rose-400/40" : tone === "excited" ? "border-amber-400/40" : "border-violet-400/40";

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="relative shrink-0">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-xl shadow-lg shadow-violet-500/30">
          🤖
        </div>
        <span className="absolute -right-1 -bottom-1 text-sm">{toneFace}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className={`glass inline-block max-w-full rounded-2xl rounded-tl-sm border-l-2 ${border} px-4 py-3`}>
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-violet-300/80">Quiz Master AI</p>
          {thinking ? (
            <span className="inline-flex items-center gap-1 py-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-fuchsia-400 [animation-delay:300ms]" />
            </span>
          ) : (
            <p className="whitespace-pre-wrap text-sm text-white/90">{display.slice(0, shown)}{shown < display.length && <span className="text-cyan-300">▌</span>}</p>
          )}
        </div>
      </div>
    </div>
  );
}
