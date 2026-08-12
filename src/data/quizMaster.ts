export type QmEvent =
  | "intro"
  | "correct"
  | "wrong"
  | "streak"
  | "hint"
  | "timeup"
  | "modeIntro"
  | "levelUp"
  | "daily"
  | "summary";

const LINES: Record<QmEvent, string[]> = {
  intro: [
    "Welcome, challenger! Let's see what your brain is made of. 😏",
    "I've prepared something special for you. Try not to break a sweat. ...Actually, do.",
    "Every genius started somewhere. Let's find out where YOU start.",
    "The arena is ready. Are you?",
  ],
  correct: [
    "Correct! And you made that look easy. 🤩",
    "Nice! Your brain is heating up. 🔥",
    "Boom! One more for the good guys. 💥",
    "Exactly right. I'm watching you... and I'm impressed.",
    "Clean hit! That's how it's done. 🎯",
  ],
  wrong: [
    "Oof. That one stings, doesn't it? 😬",
    "The right answer was right there... probably. 😅",
    "Don't worry — even geniuses miss sometimes. (Allegedly.)",
    "Ouch. Let's pretend I didn't see that.",
    "That answer just joined the gym. It's taking a day off.",
  ],
  streak: [
    "{n} in a row! You're on fire! 🔥",
    "{n} streak! At this point I should just hand over my crown. 👑",
    "Whoa, {n} straight answers?! Someone's been studying. 📚",
    "{n} correct in a row! The arena is watching you now. 👀",
  ],
  hint: [
    "Here's a hint — don't waste it. 🤫",
    "The Quiz Master speaks... listen closely. 🧙",
    "Consider this a gift. From me, to you.",
  ],
  timeup: [
    "Tick... tock... and... time's up! ⏰",
    "The clock doesn't forgive. And neither do I. 🕐",
  ],
  modeIntro: [
    "Here we go — may the odds be ever in your favor. 🍀",
    "Starting in 3... 2... 1... GO! 🚀",
    "Let's make some memories. And some correct answers.",
  ],
  levelUp: [
    "LEVEL UP! Your brain just got a firmware update. 🧠⬆️",
    "New level unlocked! The Quiz Master salutes you. 🎖️",
  ],
  daily: [
    "The Daily Challenge has arrived. Same quiz for every player on Earth today — let's see how you stack up. 🌍",
  ],
  summary: [
    "A {accuracy}% accuracy? My circuits are... impressed. 🎉",
    "That run earned you {xp} XP. Spend it wisely — on more quizzes.",
    "You're either a genius or very lucky. Either way, well played. 🤝",
  ],
};

function pick(arr: string[], rnd: () => number = Math.random): string {
  return arr[Math.floor(rnd() * arr.length)];
}

export function quizMasterLine(event: QmEvent, ctx?: Record<string, string | number>): string {
  let line = pick(LINES[event]);
  if (ctx) {
    for (const [k, v] of Object.entries(ctx)) {
      line = line.split(`{${k}}`).join(String(v));
    }
  }
  return line;
}

export function summaryLine(accuracy: number, _xp: number, correct: number, total: number): string {
  if (accuracy >= 90) {
    return `Flawless, absolutely flawless. ${correct}/${total} — the Quiz Master is genuinely impressed. 🤯`;
  }
  if (accuracy >= 60) {
    return `Solid work! ${correct}/${total} correct. Your brain deserves a raise. 💪`;
  }
  if (accuracy >= 30) {
    return `A valiant effort! ${correct}/${total} — every wrong answer is just a lesson with style. 😅`;
  }
  return `Tough round, huh? ${correct}/${total}. Even I struggle sometimes. (I don't.) Come back stronger! 💥`;
}
