import type { ButtonHTMLAttributes, ReactNode } from "react";
import { sfx } from "../../lib/sound";

type Variant = "primary" | "secondary" | "ghost" | "success" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  silent?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/30 hover:brightness-110 active:scale-[0.98]",
  secondary:
    "bg-white/10 text-white border border-white/15 hover:bg-white/15 active:scale-[0.98]",
  ghost: "text-white/70 hover:text-white hover:bg-white/10 active:scale-[0.98]",
  success:
    "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98]",
  danger:
    "bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/30 hover:brightness-110 active:scale-[0.98]",
  gold: "bg-gradient-to-r from-amber-400 to-yellow-500 text-night-900 shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-8 py-4 text-lg rounded-2xl gap-2.5",
};

export function Button({ variant = "primary", size = "md", children, className = "", silent, onClick, ...rest }: ButtonProps) {
  return (
    <button
      onClick={(e) => {
        if (!silent) sfx.click();
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center font-bold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 disabled:opacity-40 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
