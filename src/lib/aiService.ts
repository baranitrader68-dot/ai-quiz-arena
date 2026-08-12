import type { AiSettings, CategoryId, Difficulty, Question } from "../types";
import { storage } from "./storage";

const TIMEOUT_MS = 15000;

export function aiConfigured(): boolean {
  return storage.loadAi().apiKey.trim().length > 0;
}

async function chat(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  temperature = 0.9,
  maxTokens = 2600,
): Promise<string> {
  const s: AiSettings = storage.loadAi();
  if (!s.apiKey.trim()) throw new Error("No AI API key configured");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${s.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${s.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: s.model,
        temperature,
        max_tokens: maxTokens,
        messages,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`AI request failed (${res.status}): ${body.slice(0, 200)}`);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");
    return content;
  } finally {
    clearTimeout(timer);
  }
}

function extractJson(text: string): unknown {
  const cleaned = text.trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  throw new Error("AI response contained no JSON object");
}

function sanitize(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
  hint?: string;
}

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "impossible"];

function normalizeQuestion(raw: Record<string, unknown>, idx: number, category: CategoryId): Question | null {
  try {
    const question = sanitize(String(raw.question ?? ""));
    const options = Array.isArray(raw.options)
      ? (raw.options as unknown[]).map((o) => sanitize(String(o))).filter(Boolean)
      : [];
    const correctAnswer = sanitize(String(raw.correctAnswer ?? raw.answer ?? ""));
    const explanation = sanitize(String(raw.explanation ?? ""));
    if (!question || options.length < 4 || !correctAnswer || !explanation) return null;
    const correctIndex = options.findIndex((o) => o.toLowerCase() === correctAnswer.toLowerCase());
    if (correctIndex === -1) return null;
    let difficulty: Difficulty = "medium";
    const d = String(raw.difficulty ?? "").toLowerCase();
    if (DIFFICULTIES.includes(d as Difficulty)) difficulty = d as Difficulty;
    return {
      id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      category,
      difficulty,
      question,
      options,
      correctIndex,
      explanation,
      hint: raw.hint ? sanitize(String(raw.hint)) : undefined,
      source: "ai",
    };
  } catch {
    return null;
  }
}

function buildQuestionsSystem(category: CategoryId, difficulty: Difficulty, count: number, seenIds: string[]): string {
  return [
    "You are the Quiz Master for an addictive trivia game called 'AI Quiz Arena'.",
    `Generate exactly ${count} multiple-choice questions.`,
    `Category: ${category}. Target difficulty: ${difficulty}.`,
    "Rules:",
    "- Questions must be FUN and curiosity-driven (like 'Which animal never drinks water?'), NOT dry textbook facts.",
    "- Each question needs exactly 4 options with only 1 correct.",
    "- Provide a short (1-2 sentence) interesting explanation.",
    "- Optionally a one-line hint.",
    `- Never repeat these questions or themes: ${seenIds.slice(0, 8).join(" | ") || "none"}.`,
    "Respond with ONLY a JSON object in this exact shape:",
    `{"questions":[{"question":"...","options":["a","b","c","d"],"correctAnswer":"a","explanation":"...","difficulty":"${difficulty}","hint":"optional"}]}`,
  ].join("\n");
}

export async function generateQuestions(
  category: CategoryId,
  difficulty: Difficulty,
  count: number,
  seenIds: string[],
): Promise<Question[]> {
  const content = await chat([
    { role: "system", content: buildQuestionsSystem(category, difficulty, count, seenIds) },
    { role: "user", content: `Generate ${count} questions for the '${category}' category.` },
  ]);
  const json = extractJson(content) as { questions?: Record<string, unknown>[] };
  const list = Array.isArray(json.questions) ? json.questions : [];
  return list
    .map((q, i) => normalizeQuestion(q, i, category))
    .filter((q): q is Question => q !== null)
    .slice(0, count);
}

export async function generateAISummary(params: {
  accuracy: number;
  correct: number;
  total: number;
  bestStreak: number;
  mode: string;
  xp: number;
}): Promise<string> {
  const content = await chat([
    {
      role: "system",
      content:
        "You are 'Quiz Master AI', a witty, encouraging game show host. Reply with 1-2 punchy sentences (under 180 chars) summarising the player's quiz performance. Be fun, slightly sarcastic, and motivational.",
    },
    {
      role: "user",
      content: `Player scored ${params.correct}/${params.total} (${params.accuracy}% accuracy), best streak ${params.bestStreak}, in ${params.mode} mode, earned ${params.xp} XP.`,
    },
  ], 1.0, 200);
  return content.replace(/["'\n]+/g, " ").trim();
}

export async function generateQM(message: string): Promise<string> {
  const content = await chat([
    {
      role: "system",
      content:
        "You are 'Quiz Master AI' in a quiz game. Reply with ONE short, punchy line (under 100 chars) that is fun, witty, and fits the mood.",
    },
    { role: "user", content: message },
  ], 1.0, 120);
  return content.replace(/["'\n]+/g, " ").trim();
}

export async function generateDailyQuiz(): Promise<Question[]> {
  const content = await chat([
    {
      role: "system",
      content: [
        "You are the Quiz Master for 'AI Quiz Arena'.",
        "Generate exactly 8 general-knowledge multiple-choice questions of mixed difficulty.",
        "Make them FUN and curiosity-driven.",
        "Respond ONLY with a JSON object:",
        '{"questions":[{"question":"...","options":["a","b","c","d"],"correctAnswer":"a","explanation":"...","difficulty":"easy|medium|hard"}]}',
      ].join("\n"),
    },
    { role: "user", content: "Give me today's daily challenge questions." },
  ], 1.0, 3000);
  const json = extractJson(content) as { questions?: Record<string, unknown>[] };
  const list = Array.isArray(json.questions) ? json.questions : [];
  return list
    .map((q, i) => normalizeQuestion(q, i, "mix"))
    .filter((q): q is Question => q !== null)
    .slice(0, 8);
}

/** Parse the "impossible" difficulty seed from AI — returns canned impossible question if AI unavailable */
export async function generateImpossibleQuestion(): Promise<Question | null> {
  try {
    const [q] = await generateQuestions("mix", "impossible", 1, []);
    return q;
  } catch {
    return null;
  }
}
