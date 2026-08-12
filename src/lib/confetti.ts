type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  shape: "rect" | "circle";
  wobble: number;
};

const COLORS = ["#a78bfa", "#22d3ee", "#f472b6", "#fde047", "#34d399", "#fb923c", "#e879f9", "#60a5fa"];

let canvas: HTMLCanvasElement | null = null;
let rafId = 0;
let particles: Particle[] = [];

function ensureCanvas(): HTMLCanvasElement {
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    document.body.appendChild(canvas);
  }
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  return canvas;
}

function tick() {
  const c = canvas;
  if (!c) return;
  const ctx2d = c.getContext("2d");
  if (!ctx2d) return;
  ctx2d.clearRect(0, 0, c.width, c.height);
  const now = Date.now();
  particles = particles.filter((p) => now < p.wobble + p.vy * 0 + 4000);
  particles = particles.filter((p) => p.y < c.height + 30);
  for (const p of particles) {
    p.vy += 0.12;
    p.vx *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.vr;
    ctx2d.save();
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate(p.rotation);
    ctx2d.globalAlpha = Math.max(0, Math.min(1, (4000 - (now - p.wobble)) / 800));
    ctx2d.fillStyle = p.color;
    if (p.shape === "circle") {
      ctx2d.beginPath();
      ctx2d.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx2d.fill();
    } else {
      ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    }
    ctx2d.restore();
  }
  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    ctx2d.clearRect(0, 0, c.width, c.height);
  }
}

function spawn(count: number, origin?: { x: number; y: number }) {
  const c = ensureCanvas();
  const x0 = origin?.x ?? Math.random() * c.width;
  const y0 = origin?.y ?? -20;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 7;
    particles.push({
      x: x0,
      y: y0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 6 + Math.random() * 8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      shape: Math.random() > 0.4 ? "rect" : "circle",
      wobble: Date.now(),
    });
  }
  if (!rafId) {
    rafId = requestAnimationFrame(tick);
  }
}

export function burst(count = 120, origin?: { x: number; y: number }) {
  spawn(count, origin);
}

export function firework() {
  const c = ensureCanvas();
  const bursts = 5;
  for (let i = 0; i < bursts; i++) {
    setTimeout(() => {
      spawn(90, {
        x: Math.random() * c.width,
        y: Math.random() * c.height * 0.5,
      });
    }, i * 220);
  }
}

export function cleanupConfetti() {
  particles = [];
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  if (canvas) {
    const c = canvas.getContext("2d");
    c?.clearRect(0, 0, canvas.width, canvas.height);
  }
}
