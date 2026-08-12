# AI Quiz Arena 🎮

A fun, fast, **addictive AI-powered quiz game** with a premium gaming UI —
XP, levels, streaks, coins, badges, leaderboards, seven game modes and a
witty **Quiz Master AI** that reacts to everything you do.

Built with React + TypeScript + Vite + Tailwind. No backend required —
all progress is saved in `localStorage`.

## ✨ Features

- **15 categories** — World, History, Science, Human Body, Space, Tech & AI,
  Movies, Sports, Animals, Money, Current World, Weird Facts, Logic Puzzles,
  India GK, and Random Mix.
- **7 game modes**
  - ⚡ **Quick Quiz** — 10 fast questions
  - ⏱️ **Time Attack** — as many as possible in 90 seconds
  - 🔥 **Survival** — one wrong answer ends the run
  - 🤖 **AI Challenge** — questions tuned to your skill level
  - 📅 **Daily Challenge** — one shared quiz per day (seeded, same for everyone)
  - 🎢 **Random Madness** — random categories, random difficulty, no mercy
  - 🥊 **Brain Battle** — difficulty ramps up as you survive
- **Gamification** — XP, coins, levels (Curious → Quiz Legend), streak
  bonuses, perfect-round rewards, 16 achievements/badges, personal bests,
  and a leaderboard with AI bots.
- **Quiz Master AI** — animated assistant that introduces quizzes, cheers
  streaks, ribs you on wrong answers, gives hints, and writes your
  performance summary.
- **Hint system** — 50/50, Remove One, AI Hint, and Skip (cost coins).
- **AI integration** — when you provide an OpenAI-compatible API key, the
  Quiz Master *generates fresh questions, explanations, hints, and a
  personalized post-game summary* based on your performance.
  Without a key the app still works fully offline using the built-in
  question bank (~180 hand-written questions) and canned Quiz Master lines.
- **Polish** — confetti bursts, fireworks, level-up fanfares, Web Audio
  sound effects (mutable), loading animations, and a responsive dark
  gaming UI for mobile, tablet, and desktop.

## 🚀 Getting started

```bash
npm install
npm run dev        # local dev server (Vite)
```

```bash
npm run build      # type-check + production build → dist/
npm run preview    # preview the production build
```

## 🤖 Enabling live AI

Copy `.env.example` to `.env` and add a key:

```
VITE_AI_API_KEY=sk-...
VITE_AI_BASE_URL=https://api.openai.com/v1
VITE_AI_MODEL=gpt-4o-mini
```

You can also paste an API key directly in the app: **Settings → AI → Quiz
Master**. The key is stored only in your browser's `localStorage`. Any
OpenAI-compatible chat-completions endpoint works (OpenAI, Groq, OpenRouter,
local Ollama, etc.).

When the AI is unavailable or times out, the game transparently falls back
to the built-in question bank — you'll never be stuck.

> ⚠️ Never commit a real API key. `.env` is git-ignored.

## 🗂️ Project structure

```
ai-quiz-arena/
├── index.html
├── src/
│   ├── main.tsx / App.tsx      # entry + view router
│   ├── config.ts               # categories, modes, hints, defaults
│   ├── types.ts                # shared types
│   ├── data/
│   │   ├── questionBank.ts     # ~180 fun questions + explanations
│   │   └── quizMaster.ts       # Quiz Master dialogue lines
│   ├── lib/
│   │   ├── storage.ts          # localStorage persistence
│   │   ├── levels.ts           # XP → level curve
│   │   ├── achievements.ts     # badge definitions + evaluation
│   │   ├── gameEngine.ts       # scoring / XP / coins / timing
│   │   ├── questionService.ts  # question selection, modes, dedupe
│   │   ├── aiService.ts        # AI client (env/UI key + fallback)
│   │   ├── sound.ts            # Web Audio sound effects
│   │   └── confetti.ts         # canvas confetti / fireworks
│   ├── context/                # Player (state) + App (navigation)
│   ├── components/             # QuizMaster, NavBar, UI kit
│   └── pages/                  # Onboarding, Home, Setup, Game,
│                               # Results, Leaderboard, Achievements, Settings
```

## 🕹️ How the game works

1. **Onboarding** — pick a gamer tag + avatar.
2. **Home** — dashboard with level/XP bar, coins, streak, daily challenge,
   one-tap game modes, category shortcuts, and the top-3 leaderboard.
3. **Game** — countdown → questions with timer, streaks, score, hints, and
   the Quiz Master reacting after every answer.
4. **Results** — accuracy ring, score breakdown, XP/coins earned, new
   achievements, an AI performance summary, and a Play Again button.
5. Progress (XP, coins, level, bests, achievements, history) persists in
   `localStorage`.

## License

Free to use for learning, fun, and college projects. Have fun! 🧠
