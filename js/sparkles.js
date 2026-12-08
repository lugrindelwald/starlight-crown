// ============================================================
//  sparkles.js — the floating magical sparkles in the background
//  plus a little burst of stars when you click a choice.
// ============================================================

const canvas = document.getElementById("sparkles");
const ctx = canvas.getContext("2d");
const COLORS = ["#fff6c9", "#ffd1ec", "#cfe8ff", "#ffffff", "#f5cf6b"];
let particles = [];
let enabled = true;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function makeFloater() {
  return {
    x: Math.random() * innerWidth,
    y: innerHeight + 10,
    vx: (Math.random() - 0.5) * 0.3,
    vy: -0.25 - Math.random() * 0.5,
    size: 1 + Math.random() * 2.5,
    life: 1,
    fade: 0.0015 + Math.random() * 0.002,
    color: COLORS[(Math.random() * COLORS.length) | 0],
    twinkle: Math.random() * Math.PI * 2,
  };
}

function drawStar(x, y, r, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2);
  ctx.quadraticCurveTo(x, y, x + r * 2, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 2);
  ctx.quadraticCurveTo(x, y, x - r * 2, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 2);
  ctx.fill();
}

function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (enabled && particles.length < 70 && Math.random() < 0.3) particles.push(makeFloater());
  particles = particles.filter((p) => p.life > 0 && p.y > -20);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.burst) p.vy += 0.04;
    p.life -= p.fade;
    p.twinkle += 0.08;
    drawStar(p.x, p.y, p.size, p.color, Math.max(0, p.life) * (0.6 + 0.4 * Math.sin(p.twinkle)));
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(tick);
}

export function burst(x, y) {
  if (!enabled) return;
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const speed = 1.5 + Math.random() * 2;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      size: 1.5 + Math.random() * 2,
      life: 1,
      fade: 0.02,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      twinkle: 0,
      burst: true,
    });
  }
}

export function setSparkles(on) {
  enabled = on && !reduceMotion;
  if (!enabled) particles = [];
}

addEventListener("resize", resize);
resize();
setSparkles(true);
tick();
