// Small dotted icons for the project rows, drawn the same way as the name at the top:
// each frame is drawn as thin lines, then only the line pixels are kept as evenly spaced dots.
// The parts that move are drawn in blue.
// The icons loop all the time (paused while off screen, still for reduced-motion visitors).
// startProjectIcon(kind, canvas) → cleanup function.

const INK = "17,20,24";
const BLUE = "31,78,156";
const ACCENT = "#ff0000"; // marks strokes that should show in blue while animating
const HIDE = "#E9EDF2";   // light fill used to hide lines behind shapes (never becomes dots)

const lerp = (a, b, f) => a + (b - a) * f;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const line = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); };

// Each drawing works in a 100 × 100 box and takes t = seconds since the hover started.
const DRAW = {
  // AgentDock: a checklist that checks itself off and scrolls up, three rows visible at a time
  checklist(c, t0) {
    const T = 1.4, rowH = 30, t = t0 + T * 0.45; // start (and rest) with the first row already checked
    const n = Math.floor(t / T), f = (t % T) / T;
    const scroll = ease(clamp01((f - 0.55) / 0.45)) * rowH;
    c.save(); c.beginPath(); c.rect(2, 4, 96, 92); c.clip();
    for (let k = n; k < n + 4; k++) {
      const y = 20 + (k - n) * rowH - scroll;
      c.strokeRect(8, y - 8, 16, 16);
      line(c, [[34, y], [k % 2 ? 78 : 90, y]]);
      // check mark: earlier rows done, the current row is being checked
      const p = k < n ? 1 : k === n ? clamp01((f - 0.1) / 0.35) : 0;
      if (p > 0) {
        c.save(); c.strokeStyle = ACCENT; c.lineWidth = 3;
        const a = [11, y], b = [15, y + 4], d = [22, y - 6];
        const pts = p < 0.4 ? [a, [lerp(a[0], b[0], p / 0.4), lerp(a[1], b[1], p / 0.4)]]
          : [a, b, [lerp(b[0], d[0], (p - 0.4) / 0.6), lerp(b[1], d[1], (p - 0.4) / 0.6)]];
        line(c, pts); c.restore();
      }
    }
    c.restore();
  },

  // MySQLytix: a database cylinder with a heartbeat line; on hover the trace sweeps across like a monitor
  database(c, t) {
    c.beginPath(); c.ellipse(50, 18, 30, 9, 0, 0, Math.PI * 2); c.stroke();
    line(c, [[20, 18], [20, 82]]); line(c, [[80, 18], [80, 82]]);
    c.beginPath(); c.ellipse(50, 82, 30, 9, 0, 0, Math.PI); c.stroke();
    // two band lines, so it reads as the classic stacked-disk database
    c.beginPath(); c.ellipse(50, 39, 30, 9, 0, 0, Math.PI); c.stroke();
    c.beginPath(); c.ellipse(50, 60, 30, 9, 0, 0, Math.PI); c.stroke();
    // heartbeat: one beat per 96 units (so only one shows at a time), scrolling left over time
    const P = 96;
    const beat = (u) => {
      const k = [[0, 0], [26, 0], [33, -14], [41, 14], [48, -8], [53, 0], [P, 0]];
      for (let i = 1; i < k.length; i++) if (u <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (u - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
      return 0;
    };
    const pts = [];
    for (let x = 6; x <= 94; x += 1) pts.push([x, 52 + 0.7 * beat((((x - 8 + t * 70) % P) + P) % P)]); // sits in the middle band
    // knock a thin gap out of the cylinder lines along the heartbeat, then draw the heartbeat on top
    c.save(); c.strokeStyle = HIDE; c.lineWidth = 8; line(c, pts); c.restore();
    c.save(); if (t > 0) c.strokeStyle = ACCENT; line(c, pts); c.restore();
  },

  // QuantForge: candlesticks; on hover new candles keep forming on the right and the chart scrolls left
  candles(c, t) {
    const T = 0.9, gap = 18, n = Math.floor(t / T), f = (t % T) / T;
    const ohlc = (k) => candle(k);
    c.save(); c.beginPath(); c.rect(2, 4, 96, 84); c.clip();
    for (let k = t > 0 ? n - 1 : n; k <= n + 5; k++) {
      const x = 16 + (k - n) * gap - (t > 0 ? f * gap : 0);
      let { o, h, l, cl } = ohlc(k);
      const live = t > 0 && k === n + 5; // the newest candle is still trading
      if (live) { // its close wanders toward the final value as the period runs
        cl = lerp(o, cl, f) + Math.sin(t * 9) * 3 * (1 - f);
        h = Math.min(h, Math.min(o, cl)); l = Math.max(l, Math.max(o, cl));
      }
      const top = Math.min(o, cl), bot = Math.max(o, cl) + 0.5, up = cl < o; // smaller y = higher price
      c.save(); if (live) c.strokeStyle = ACCENT;
      line(c, [[x, h], [x, top]]); line(c, [[x, bot], [x, l]]);
      c.beginPath(); c.rect(x - 6, top, 12, bot - top);
      if (!up) { c.fillStyle = live ? ACCENT : "#000"; c.fill(); }
      c.stroke(); c.restore();
    }
    c.restore();
    line(c, [[4, 90], [96, 90]]);
  },

  // Knowledge OS: an open book with a play button; on hover the pages flip from right to left
  book(c, t) {
    const page = (side) => { // side = +1 right page, -1 left page
      c.beginPath(); c.moveTo(50, 26); c.quadraticCurveTo(50 + side * 20, 16, 50 + side * 42, 22);
      c.lineTo(50 + side * 42, 80); c.quadraticCurveTo(50 + side * 20, 74, 50, 84); c.stroke();
    };
    page(-1); page(1);
    for (const y of [38, 48, 58]) line(c, [[16, y], [41, y + 1.5]]);
    c.beginPath(); c.moveTo(63, 38); c.lineTo(63, 64); c.lineTo(83, 51); c.closePath(); c.stroke();
    if (t > 0) { // a page turning: its far edge sweeps from the right side over to the left
      const T = 1.5, f = clamp01(((t % T) / T) / 0.7);
      if (f > 0 && f < 1) {
        const w = Math.cos(ease(f) * Math.PI) * 42, lift = Math.sin(ease(f) * Math.PI) * 8;
        c.save(); c.strokeStyle = ACCENT;
        c.beginPath(); c.moveTo(50, 26); c.quadraticCurveTo(50 + w * 0.5, 16 - lift, 50 + w, 22 - lift);
        c.lineTo(50 + w, 80 - lift); c.quadraticCurveTo(50 + w * 0.5, 74 - lift, 50, 84); c.stroke();
        c.restore();
      }
    }
  },
};
DRAW.agents = DRAW.checklist; // older name

// Candlestick data: a seeded random walk so the same candle always looks the same
const candleCache = new Map();
function candle(k) {
  if (candleCache.has(k)) return candleCache.get(k);
  const rnd = (i) => { const x = Math.sin(k * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
  // the still icon always shows the same five candles (smaller y = higher price)
  const fixed = {
    "-1": { o: 70, cl: 76, h: 62, l: 82 },
    0: { o: 72, cl: 54, h: 46, l: 80 },
    1: { o: 38, cl: 58, h: 30, l: 66 },
    2: { o: 60, cl: 46, h: 40, l: 70 },
    3: { o: 22, cl: 44, h: 14, l: 52 },
    4: { o: 40, cl: 28, h: 22, l: 48 },
  };
  let v = fixed[k];
  if (!v) { // later candles: a random walk that drifts back toward the middle
    const o = Math.max(18, Math.min(76, candle(k - 1).cl + (rnd(1) - 0.5) * 6));
    const cl = Math.max(16, Math.min(78, o + (rnd(2) - 0.5) * 28 + (48 - o) * 0.3));
    v = { o, cl, h: Math.min(o, cl) - 4 - rnd(3) * 8, l: Math.max(o, cl) + 4 + rnd(4) * 8 };
  }
  candleCache.set(k, v);
  return v;
}

export function startProjectIcon(kind, canvas) {
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const draw = DRAW[kind] || DRAW.checklist;
  const SPEED = 0.7; // calmer than real time, so four icons don't compete with the text
  let W = 0, o = null, k = 3, S = 0;
  let raf = 0, alive = true, visible = true, start = performance.now();

  // draw one frame offscreen and keep evenly spaced dots on its lines; accent strokes are flagged
  function sampleFrame(t) {
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, S, S);
    o.setTransform(S / 100, 0, 0, S / 100, 0, 0);
    o.lineWidth = 2.4; o.lineJoin = "round"; o.lineCap = "round"; o.strokeStyle = "#000"; o.fillStyle = HIDE;
    draw(o, t);
    const data = o.getImageData(0, 0, S, S).data;
    const step = Math.max(1.6, W / 34) * k, seen = new Set(), pts = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (data[i + 3] < 128 || data[i + 1] > 128) continue; // empty, or the light hiding fill
      const key = ((x / step) | 0) + "," + ((y / step) | 0);
      if (seen.has(key)) continue;
      seen.add(key); pts.push({ x: x / k, y: y / k, accent: data[i] > 128 });
    }
    return pts;
  }

  function setup() {
    W = canvas.clientWidth;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = W * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.ceil(W * k);
    const off = document.createElement("canvas"); off.width = S; off.height = S;
    o = off.getContext("2d", { willReadFrequently: true });
    paint(sampleFrame(reduce ? 0 : now()));
  }
  const now = () => ((performance.now() - start) / 1000) * SPEED + 0.001;

  function paint(pts) {
    ctx.clearRect(0, 0, W, W);
    const s = Math.max(1.4, W / 48);
    for (const p of pts) {
      ctx.fillStyle = p.accent ? `rgba(${BLUE},0.92)` : `rgba(${INK},0.72)`;
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
  }

  let last = 0;
  function loop(ts) {
    if (!alive) return;
    if (ts - last > 33) { last = ts; paint(sampleFrame(now())); } // ~30 fps is plenty for these loops
    raf = visible ? requestAnimationFrame(loop) : 0;
  }

  const ro = new ResizeObserver(setup);
  ro.observe(canvas);
  const io = new IntersectionObserver(([en]) => { // pause while scrolled off screen
    visible = en.isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
  });
  io.observe(canvas);
  setup();
  if (!reduce) raf = requestAnimationFrame(loop);

  return () => {
    alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
  };
}
