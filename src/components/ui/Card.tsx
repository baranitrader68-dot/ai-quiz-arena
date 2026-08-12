import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function Card({ children, className = "", glow }: CardProps) {
  return (
    <div
      className={`glass rounded-2xl p-4 ${glow ? "btn-glow" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`font-display text-sm font-bold uppercase tracking-widest text-white/50 ${className}`}>
      {children}
    </h2>
  );
}
