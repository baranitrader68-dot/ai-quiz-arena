export function LoadingBrain({ label = "Quiz Master is crafting your questions…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-10 text-center">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-violet-500/30" />
        <div className="relative animate-bounce text-6xl" style={{ animationDuration: "1.6s" }}>
          🧠
        </div>
      </div>
      <div className="space-y-2">
        <p className="font-display text-sm font-semibold text-white/85">{label}</p>
        <div className="mx-auto flex w-40 items-center justify-center gap-1.5">
          <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:150ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-fuchsia-400 [animation-delay:300ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:450ms]" />
        </div>
      </div>
    </div>
  );
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-white/20 border-t-violet-400"
      style={{ width: size, height: size }}
    />
  );
}
