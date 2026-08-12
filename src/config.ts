import type { Category, CategoryId, GameMode, GameConfig } from "./types";

export const APP_NAME = "AI Quiz Arena";

export const CATEGORIES: Category[] = [
  { id: "world", name: "World & Geography", emoji: "🌍", gradient: "from-emerald-500 to-teal-500", description: "Countries, capitals, oceans & hidden places" },
  { id: "history", name: "History", emoji: "🏛️", gradient: "from-amber-500 to-orange-500", description: "Ancient empires, wars & legends" },
  { id: "science", name: "Science", emoji: "🔬", gradient: "from-cyan-500 to-sky-500", description: "Physics, chemistry & wild experiments" },
  { id: "body", name: "Human Body", emoji: "🧠", gradient: "from-rose-500 to-pink-500", description: "The incredible machine that is you" },
  { id: "space", name: "Space", emoji: "🚀", gradient: "from-indigo-500 to-purple-500", description: "Planets, stars & the great unknown" },
  { id: "tech", name: "Technology & AI", emoji: "💻", gradient: "from-blue-500 to-indigo-500", description: "Gadgets, code & thinking machines" },
  { id: "movies", name: "Movies & Entertainment", emoji: "🎬", gradient: "from-fuchsia-500 to-purple-500", description: "Cinema, music & pop culture" },
  { id: "sports", name: "Sports", emoji: "⚽", gradient: "from-green-500 to-lime-500", description: "Records, legends & underdogs" },
  { id: "animals", name: "Animals & Nature", emoji: "🐾", gradient: "from-orange-500 to-amber-500", description: "Creatures big, small & bizarre" },
  { id: "money", name: "Money & Business", emoji: "💰", gradient: "from-yellow-500 to-amber-600", description: "Wealth, markets & big ideas" },
  { id: "current", name: "Current World", emoji: "🌐", gradient: "from-sky-500 to-cyan-500", description: "The world as it is today" },
  { id: "weird", name: "Weird & Amazing Facts", emoji: "🤯", gradient: "from-violet-500 to-fuchsia-500", description: "Facts that break your brain" },
  { id: "logic", name: "Logic & Brain Teasers", emoji: "🧩", gradient: "from-teal-500 to-emerald-500", description: "Puzzles, patterns & lateral thinking" },
  { id: "india", name: "India GK", emoji: "🇮🇳", gradient: "from-orange-400 to-saffron-600", description: "India — history, culture & records" },
  { id: "mix", name: "Random Mix", emoji: "🎲", gradient: "from-slate-500 to-slate-700", description: "A little bit of everything" },
];

export const CATEGORY_MAP: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

export const MODES: {
  id: GameMode;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  gradient: string;
  defaultConfig: GameConfig;
}[] = [
  {
    id: "quick",
    name: "Quick Quiz",
    emoji: "⚡",
    tagline: "10 questions, pure fun",
    description: "A fast 10-question round mixing your chosen categories.",
    gradient: "from-cyan-500 to-blue-500",
    defaultConfig: { mode: "quick", categories: ["mix"], questionCount: 10, perQuestionSeconds: 20 },
  },
  {
    id: "timeattack",
    name: "Time Attack",
    emoji: "⏱️",
    tagline: "Race the clock",
    description: "Answer as many questions as you can before 90 seconds run out.",
    gradient: "from-amber-500 to-orange-500",
    defaultConfig: { mode: "timeattack", categories: ["mix"], questionCount: 30, timeAttackSeconds: 90, perQuestionSeconds: 15 },
  },
  {
    id: "survival",
    name: "Survival Mode",
    emoji: "🔥",
    tagline: "One wrong = game over",
    description: "Keep the streak alive. A single mistake ends the run.",
    gradient: "from-rose-500 to-red-500",
    defaultConfig: { mode: "survival", categories: ["mix"], questionCount: 40, perQuestionSeconds: 18 },
  },
  {
    id: "aichallenge",
    name: "AI Challenge",
    emoji: "🤖",
    tagline: "The AI knows you",
    description: "The Quiz Master reads your history and serves questions tuned to your skill.",
    gradient: "from-violet-500 to-fuchsia-500",
    defaultConfig: { mode: "aichallenge", categories: ["mix"], questionCount: 10, perQuestionSeconds: 20 },
  },
  {
    id: "daily",
    name: "Daily Challenge",
    emoji: "📅",
    tagline: "A fresh quiz every day",
    description: "One special quiz per day, the same for every player on Earth. Beat the bots!",
    gradient: "from-emerald-500 to-teal-500",
    defaultConfig: { mode: "daily", categories: ["mix"], questionCount: 8, perQuestionSeconds: 25 },
  },
  {
    id: "madness",
    name: "Random Madness",
    emoji: "🎢",
    tagline: "Anything goes",
    description: "Random category, random difficulty, no mercy. Even the AI doesn't know what's next.",
    gradient: "from-pink-500 to-rose-500",
    defaultConfig: { mode: "madness", categories: ["mix"], questionCount: 10, perQuestionSeconds: 20 },
  },
  {
    id: "battle",
    name: "Brain Battle",
    emoji: "🥊",
    tagline: "Rising intensity",
    description: "12 questions that get harder as you survive. Pure focus test.",
    gradient: "from-yellow-500 to-amber-600",
    defaultConfig: { mode: "battle", categories: ["mix"], questionCount: 12, perQuestionSeconds: 20 },
  },
];

export const MODE_MAP = Object.fromEntries(MODES.map((m) => [m.id, m])) as Record<
  GameMode,
  (typeof MODES)[number]
>;

export const HINT_CONFIG: {
  kind: "fifty" | "remove" | "ai" | "skip";
  name: string;
  emoji: string;
  cost: number;
  description: string;
}[] = [
  { kind: "fifty", name: "50 / 50", emoji: "✂️", cost: 15, description: "Remove two wrong answers" },
  { kind: "remove", name: "Remove One", emoji: "🧹", cost: 10, description: "Remove one wrong answer" },
  { kind: "ai", name: "AI Hint", emoji: "🤖", cost: 20, description: "The Quiz Master whispers a clue" },
  { kind: "skip", name: "Skip", emoji: "⏭️", cost: 25, description: "Skip to the next question" },
];

export const DEFAULT_AI_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  enabled: true,
};

export const SAMPLE_LEADERBOARD_NAMES = [
  "NeonNinja",
  "BrainBuster",
  "QuizWizard99",
  "TriviaTitan",
  "PixelPanda",
  "StormSage",
  "LuckyLama",
  "CosmicCat",
  "RapidRaccoon",
  "SageSphinx",
];
