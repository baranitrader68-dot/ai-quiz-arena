import type { ReactNode } from "react";

export function StatChip({ icon, label, value, className = "", onClick }: { icon?: string; label?: string; value: ReactNode; className?: string; onClick?: () => void }) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className={`glass flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${onClick ? "cursor-pointer transition hover:bg-white/10" : ""} ${className}`}
    >
      {icon && <span className="text-lg leading-none">{icon}</span>}
      <div className="flex flex-col leading-tight">
        {label && <span className="text-[10px] font-semibold uppercase tracking-wide text-white/45">{label}</span>}
        <span className="font-display font-bold">{value}</span>
      </div>
    </Comp>
  );
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-white/80 ${className}`}>
      {children}
    </span>
  );
}
