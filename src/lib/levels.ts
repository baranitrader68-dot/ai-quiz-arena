export interface LevelDef {
  level: number;
  title: string;
  icon: string;
  /** total XP required to reach this level */
  xpRequired: number;
}

export const LEVELS: LevelDef[] = [
  { level: 1, title: "Curious", icon: "🌱", xpRequired: 0 },
  { level: 2, title: "Learner", icon: "📘", xpRequired: 150 },
  { level: 3, title: "Smart Mind", icon: "🧠", xpRequired: 400 },
  { level: 4, title: "Brain Master", icon: "🏆", xpRequired: 900 },
  { level: 5, title: "Genius", icon: "💎", xpRequired: 1600 },
  { level: 6, title: "Quiz Legend", icon: "👑", xpRequired: 2600 },
];

export function levelFromXp(xp: number): { level: number; title: string; icon: string; nextXp: number | null; progressInto: number } {
  let level = 1;
  let def = LEVELS[0];
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xpRequired) {
      def = LEVELS[i];
      level = LEVELS[i].level;
      break;
    }
  }
  const next = LEVELS[level] ?? null;
  if (!next) {
    // beyond the final named level
    const extra = Math.floor((xp - def.xpRequired) / 1000) + 1;
    return {
      level: level + extra,
      title: def.title,
      icon: def.icon,
      nextXp: null,
      progressInto: 1,
    };
  }
  const base = def.xpRequired;
  const span = next.xpRequired - base;
  const progressInto = Math.max(0, Math.min(1, (xp - base) / span));
  return { level, title: def.title, icon: def.icon, nextXp: next.xpRequired, progressInto };
}

export function xpForLevel(xp: number): { level: number; title: string; icon: string; nextXp: number | null; progressInto: number; xpNow: number; xpForNext: number } {
  const info = levelFromXp(xp);
  const xpNow = xp - (LEVELS[info.level - 1]?.xpRequired ?? 0);
  const xpForNext = info.nextXp === null ? 1000 : info.nextXp - (LEVELS[info.level - 1]?.xpRequired ?? 0);
  return { ...info, xpNow, xpForNext };
}
