// Interactive name for the top section. Plain canvas, no libraries.
// startHeroEffect(section, canvas, { intro }) → cleanup function. Redraws the section's <h1> as particles.
// intro: "sweep" runs one invisible brush through the letters and shows a small label under the
// name; comets only start once it has finished. It keeps playing if the visitor moves onto the
// name, and stops only if they scroll away.
// Drifting comets push only the blue copy behind the letters; the black letters stay put.

const INK = "17,20,24";
const BLUE = "31,78,156";
const BRIGHT = "59,130,246"; // the blue layer behind the name: brighter than the site blue
// hold colours: pulled dots heat from the site blue toward a bright electric blue the longer
// you hold, then carry that colour home on release and cool back to ink over about a second
const RGB_INK = [17, 20, 24], RGB_BLUE = [31, 78, 156], RGB_HOT = [24, 146, 255];
const mix = (a, b, t) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)).join(",");

export function startHeroEffect(section, canvas, opts = {}) {
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const S = { W: 0, H: 0, mouse: null, visible: true, raf: 0, alive: true, reduce };
  let effect;

  function resize() {
    const r = section.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    S.W = r.width; S.H = r.height;
    canvas.width = S.W * dpr; canvas.height = S.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    effect.resize();
    effect.draw();
  }
  const pos = (e) => {
    const r = section.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  let interacted = false;
  const interact = () => {
    if (interacted) return; interacted = true;
    window.dispatchEvent(new Event("hero:interact")); // the intro sweep keeps playing; it has its own brush
  };
  const onMove = (e) => {
    interact(); S.mouse = pos(e); effect.move?.(S.mouse);
    if (e.pointerType === "mouse" && effect.nearLetters?.(S.mouse)) labelOnLetters();
    if (reduce) effect.draw();
  };
  const onLeave = () => { S.mouse = null; effect.leave?.(); if (reduce) effect.draw(); };
  const onDown = (e) => {
    if (e.target.closest("a,button,input,textarea")) return;
    interact(); S.mouse = pos(e);
    labelOnPress();
    if (effect.down?.(pos(e))) e.preventDefault();
    if (reduce) effect.draw();
  };
  const onUp = () => { clearTimeout(pressTimer); effect.up?.(); };

  // ── one-time intro demo ──
  const label = section.querySelector("[data-intro-label]");
  let intro = null; // { t0 } while the sweep runs
  let introDone = false;
  const finishIntro = () => { if (introDone) return; introDone = true; effect.cometsFrom?.(performance.now() + 500); window.dispatchEvent(new Event("hero:introdone")); };
  function stopIntro() {
    if (!intro) { finishIntro(); return; }
    S.brush = null;
    intro = null; finishIntro();
  }
  // The hint under the name teaches one thing at a time. With a mouse it starts as "hover over my
  // name" as soon as the page loads; the moment the cursor is actually on the letters it crossfades
  // to "now click & hold", which stays 2.5 s or until they click and hold. Touch screens
  // get a single "touch & hold". It hides early only when scrolled fully off screen.
  const canHover = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  const TEXT = { hover: "hover over my name", hold: "now click & hold", touch: "touch & hold" };
  let labelStep = "hidden", labelTimer = 0, pressTimer = 0; // hidden → hover|touch → hold → gone
  const labelText = label?.querySelector("[data-label-text]");
  const hideLabel = () => {
    clearTimeout(labelTimer);
    if (label && labelStep !== "hidden" && labelStep !== "gone") label.style.opacity = "0";
    labelStep = "gone";
  };
  const swapText = (key) => { // short crossfade between the two hints
    if (!labelText) return;
    labelText.style.opacity = "0";
    setTimeout(() => { labelText.textContent = TEXT[key]; labelText.style.opacity = "1"; }, 250);
  };
  const toHold = () => {
    if (labelStep !== "hover") return;
    labelStep = "hold"; swapText("hold");
    clearTimeout(labelTimer); labelTimer = setTimeout(hideLabel, 250 + 2500);
  };
  function labelOnLetters() { // the moment the cursor reaches the letters, switch to the next hint
    if (labelStep === "hover") toHold();
  }
  function labelOnPress() { // pressing and holding means they found it: hide the hint
    if (labelStep === "hidden" || labelStep === "gone") return;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(hideLabel, 300);
  }
  const labelOffScreen = () => label.getBoundingClientRect().bottom <= 0;
  const showLabel = () => {
    if (!label || labelStep !== "hidden" || !opts.intro) return;
    label.style.display = "block";
    if (labelOffScreen()) { label.style.display = "none"; return; }
    labelStep = canHover ? "hover" : "touch";
    if (labelText) labelText.textContent = TEXT[labelStep];
    requestAnimationFrame(() => (label.style.opacity = "1"));
  };
  function startIntro() {
    showLabel();
    if (reduce || window.scrollY > 40 || !opts.intro) { finishIntro(); return; }
    intro = { t0: performance.now() };
  }
  const ease = (t) => t * t * (3 - 2 * t);
  function runIntro() {
    if (!intro) return;
    const b = effect.box?.(); if (!b || !b.w) return;
    const t = performance.now() - intro.t0;
    const y = b.y + b.h * 0.55, xA = b.x - 60, xB = b.x + b.w + 60;
    // an invisible brush from left to right
    const D = 1600;
    if (t > D) { S.brush = null; intro = null; finishIntro(); return; }
    const k = ease(t / D);
    S.brush = { x: xA + (xB - xA) * k, y: y + Math.sin(k * Math.PI * 2) * b.h * 0.12 };
  }
  const onScroll = () => {
    if (window.scrollY > 40 && intro) stopIntro();
    if (label && labelStep !== "hidden" && labelStep !== "gone" && labelOffScreen()) hideLabel();
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // Motion runs on a fixed clock of 120 steps a second, whatever the screen's refresh rate, so the
  // comets, the push and snap-back, and the hold feel the same on a 60 Hz monitor as on a 120 Hz one.
  const STEP_MS = 1000 / 120;
  let last = 0, acc = 0;
  function loop(now) {
    if (!S.alive) return;
    runIntro();
    if (!last) last = now;
    acc += Math.min(now - last, 100); last = now; // cap catch-up after a pause (e.g. a background tab)
    let steps = 0;
    while (acc >= STEP_MS) { effect.step(); acc -= STEP_MS; steps++; }
    effect.draw(steps);
    S.raf = S.visible ? requestAnimationFrame(loop) : 0;
    if (!S.raf) last = 0;
  }

  effect = particles(ctx, S, section, opts);

  const ro = new ResizeObserver(resize);
  ro.observe(section);
  const io = new IntersectionObserver(([en]) => {
    S.visible = en.isIntersecting;
    if (S.visible && !S.raf && !reduce) S.raf = requestAnimationFrame(loop);
  });
  io.observe(section);
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  section.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  const begin = () => { resize(); showLabel(); if (!reduce) S.raf = requestAnimationFrame(loop); setTimeout(startIntro, 1000); };
  (document.fonts?.ready || Promise.resolve()).then(begin);

  return () => {
    S.alive = false; cancelAnimationFrame(S.raf);
    ro.disconnect(); io.disconnect();
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerleave", onLeave);
    section.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("scroll", onScroll);
    clearTimeout(labelTimer); clearTimeout(pressTimer);
    effect.cleanup?.();
    ctx.clearRect(0, 0, S.W, S.H);
  };
}

// ── Name made of particles ───────────────────────────────────
// Approach adapted from Steven Le's portfolio, redone in plain 2D canvas:
// • the name is only dots, traced evenly along each letter's edges (outer edges and inner holes)
// • hover: four in five dots are pushed away from the cursor; every fifth stays put in blue,
//   which leaves a dotted copy of the letters behind
// • hold: the push becomes a pull that is strong up close and fades with distance, while the
//   spring that brings each dot home is weakened. Each dot settles where the two balance, which
//   stretches the name into streams. The pull builds up slowly the longer you hold.
// • release: the spring returns to full strength and the dots fly home.
function particles(ctx, S, section, opts = {}) {
  const h1 = section.querySelector("h1");
  const holder = h1?.parentElement;
  const prevColor = h1 ? h1.style.color : "";
  const prevTouch = holder ? holder.style.touchAction : "", prevSelect = holder ? holder.style.userSelect : "";
  if (holder) { holder.style.touchAction = "none"; holder.style.userSelect = "none"; }
  // ps: points along each letter's outline, in order, so they can be joined into a solid line.
  // bs: the blue layer behind ("grid" = a sparse dot grid filling the letters, "outline" = a sparse dotted outline).
  let ps = [], bs = [], box = { x: 0, y: 0, w: 0, h: 0 }, scale = 1, seg = 2;
  const blueStyle = opts.blue === "grid" ? "grid" : "outline";
  let dragging = false, downAt = 0, downPos = null, power = 0;
  // small comets: dotted streaks that drift across the name band from the left or right
  let comets = [], nextComet = opts.intro ? Infinity : performance.now() + 800, nextIn = 0, flashes = [];

  function sample() {
    if (!h1) return;
    const sr = section.getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(h1);
    const rects = [...range.getClientRects()];
    const cs = getComputedStyle(h1);
    const fs = parseFloat(cs.fontSize);
    scale = fs / 150; // effect strengths are tuned for a 150px name
    const words = h1.textContent.trim().split(/\s+/);
    const lines = rects.length <= 1 ? [[words.join(" "), rects[0] || h1.getBoundingClientRect()]] : rects.map((r, k) => [words[k] ?? "", r]);
    // draw the filled name once at 2x, then keep only edge pixels
    const k = 2, W = Math.ceil(S.W * k), H = Math.ceil(S.H * k);
    const f = document.createElement("canvas"); f.width = W; f.height = H;
    const fo = f.getContext("2d"); fo.scale(k, k);
    fo.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; fo.textBaseline = "middle"; fo.fillStyle = "#000";
    if ("letterSpacing" in fo) fo.letterSpacing = cs.letterSpacing; // match the heading's tracking
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [str, r] of lines) {
      fo.fillText(str, r.left - sr.left, r.top - sr.top + r.height / 2);
      x0 = Math.min(x0, r.left - sr.left); y0 = Math.min(y0, r.top - sr.top);
      x1 = Math.max(x1, r.right - sr.left); y1 = Math.max(y1, r.bottom - sr.top);
    }
    box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    const A = fo.getImageData(0, 0, W, H).data;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && A[(y * W + x) * 4 + 3] > 127;
    // trace each letter's outline with marching squares, then walk it and drop points at even spacing
    const xs = Math.max(1, Math.floor(x0 * k) - 40), xe = Math.min(W - 1, Math.ceil(x1 * k) + 40);
    const ys = Math.max(1, Math.floor(y0 * k) - 8), ye = Math.min(H - 1, Math.ceil(y1 * k) + 8);
    const on = (x, y) => (inside(x, y) ? 1 : 0);
    const adj = new Map(); // edge-midpoint key → neighbouring midpoints
    const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    const K = (x2, y2) => x2 * 65536 + y2; // midpoints in half-pixel units
    for (let y = ys; y < ye; y++) for (let x = xs; x < xe; x++) {
      const c = on(x, y) * 8 + on(x + 1, y) * 4 + on(x + 1, y + 1) * 2 + on(x, y + 1);
      if (c === 0 || c === 15) continue;
      const T = K(2 * x + 1, 2 * y), R = K(2 * x + 2, 2 * y + 1), B = K(2 * x + 1, 2 * y + 2), L = K(2 * x, 2 * y + 1);
      switch (c) {
        case 1: case 14: link(L, B); break;
        case 2: case 13: link(B, R); break;
        case 3: case 12: link(L, R); break;
        case 4: case 11: link(T, R); break;
        case 6: case 9: link(T, B); break;
        case 7: case 8: link(L, T); break;
        case 5: link(L, T); link(B, R); break;
        case 10: link(T, R); link(L, B); break;
      }
    }
    const loops = [], used = new Set();
    for (const start of adj.keys()) {
      if (used.has(start)) continue;
      const loop = []; let prev = -1, cur = start;
      while (cur !== undefined && !used.has(cur)) {
        used.add(cur); loop.push([((cur / 65536) | 0) / 2 / k, (cur % 65536) / 2 / k]);
        const n = adj.get(cur); const nx = n[0] !== prev ? n[0] : n[1]; prev = cur; cur = nx;
      }
      if (loop.length > 8) loops.push(loop);
    }
    const resample = (loop, step) => { // points every `step` px along a closed loop
      const out = []; let carry = 0;
      for (let i = 0; i < loop.length; i++) {
        const [ax, ay] = loop[i], [bx, by] = loop[(i + 1) % loop.length], L = Math.hypot(bx - ax, by - ay);
        let t = carry; while (t < L) { out.push([ax + ((bx - ax) * t) / L, ay + ((by - ay) * t) / L]); t += step; }
        carry = t - L;
      }
      return out;
    };
    seg = Math.max(1.6, Math.min(3, fs / 55));
    const homes = [];
    for (const loop of loops) {
      const pts = resample(loop, seg), base = homes.length;
      pts.forEach(([hx, hy], i) => homes.push({ hx, hy, next: base + ((i + 1) % pts.length) }));
    }
    const old = ps; ps = homes.map((h, i) => {
      const p = old[i];
      return { ...h, vx: 0, vy: 0,
        x: p ? p.x : S.reduce ? h.hx : h.hx + (Math.random() - 0.5) * 600,
        y: p ? p.y : S.reduce ? h.hy : h.hy + (Math.random() - 0.5) * 360 };
    });
    // blue layer: fewer, bigger, brighter dots
    const blue = [];
    if (blueStyle === "grid") {
      const g = Math.max(5, Math.min(9, fs / 20));
      for (let y = y0 + g / 2; y < y1; y += g) for (let x = x0 + g / 2; x < x1; x += g)
        if (inside(Math.round(x * k), Math.round(y * k))) blue.push([x, y]);
    } else {
      const g = Math.max(4.5, Math.min(8, fs / 22));
      for (const loop of loops) blue.push(...resample(loop, g));
    }
    bs = blue.map(([hx, hy]) => ({ hx, hy, cx: 0, cy: 0, cvx: 0, cvy: 0 }));
    h1.style.color = "transparent";
  }

  const nearName = (p) => p && p.x > box.x - 40 && p.x < box.x + box.w + 40 && p.y > box.y - 40 && p.y < box.y + box.h + 40;

  return {
    resize: sample,
    box: () => box,
    nearLetters(p) { // is the point on the letters themselves, not just somewhere in the section?
      if (!box.w || p.x < box.x - 12 || p.x > box.x + box.w + 12 || p.y < box.y - 12 || p.y > box.y + box.h + 12) return false;
      const r = Math.max(10, 14 * scale);
      for (const q of ps) if (Math.abs(q.hx - p.x) < r && Math.abs(q.hy - p.y) < r) return true;
      return false;
    },
    cometsFrom(t) { nextComet = t; },
    down(p) {
      if (S.reduce || !nearName(p)) return false;
      dragging = true; downAt = performance.now(); downPos = p; S.mouse = p; return true;
    },
    up() {
      if (!dragging) return;
      dragging = false;
      if (performance.now() - downAt < 200 && downPos) { // a quick click is a small burst
        for (const q of ps) { const dx = q.x - downPos.x, dy = q.y - downPos.y, d = Math.hypot(dx, dy) || 1; if (d < 220 * scale + 60) { const f = (1 - d / (220 * scale + 60)) * 14; q.vx += (dx / d) * f; q.vy += (dy / d) * f; } }
      }
    },
    leave() { dragging = false; },
    step() {
      const tNow = performance.now();
      const holding = dragging && S.mouse && tNow - downAt > 150;
      const newComet = (x, y, vx, vy, depth, mode) => comets.push({
        x, y, vx, vy, depth, mode, life: 0, trailMax: Math.round(14 + depth * 20), trail: [], dead: false,
      });
      // At rest: comets drift across the name band at different depths (far = small, faint, slow).
      if (!S.reduce && S.W && !holding && tNow > nextComet && comets.length < 3) {
        const dir = Math.random() < 0.5 ? 1 : -1, depth = 0.3 + Math.random() * 0.7;
        const top = Math.max(8, box.y - 40), bot = Math.min(S.H - 8, box.y + box.h + 40);
        const yy = Math.random() < 0.7 ? box.y + box.h * (0.15 + Math.random() * 0.7) : top + Math.random() * (bot - top);
        newComet(dir > 0 ? -20 : S.W + 20, yy, dir * (2.35 + depth * 4.95 + Math.random() * 1.45), (Math.random() - 0.5) * 0.5, depth, "drift");
        nextComet = tNow + 1100 + Math.random() * 2200;
      }
      // While holding: a couple at a time zoom in from around the section, and a couple shoot back out.
      if (!S.reduce && holding) {
        const m = S.mouse, R = Math.max(S.W, S.H) * 0.55;
        if (tNow > nextIn) {
          for (let i = 0; i < 2; i++) {
            const a = Math.random() * Math.PI * 2, depth = 0.5 + Math.random() * 0.5;
            const x = Math.max(-10, Math.min(S.W + 10, m.x + Math.cos(a) * R)), y = Math.max(-10, Math.min(S.H + 10, m.y + Math.sin(a) * R * 0.6));
            const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 1;
            newComet(x, y, (dx / d) * 2 - (dy / d) * 1.2, (dy / d) * 2 + (dx / d) * 1.2, depth, "in"); // slight curve to start
          }
          nextIn = tNow + 550 + Math.random() * 350;
        }
      }
      for (const c of comets) {
        c.life++;
        if (holding) { // pulled straight in, faster and faster
          const dx = S.mouse.x - c.x, dy = S.mouse.y - c.y, d = Math.hypot(dx, dy) || 1;
          c.vx = c.vx * 0.9 + (dx / d) * 2.2; c.vy = c.vy * 0.9 + (dy / d) * 2.2;
          const v = Math.hypot(c.vx, c.vy), vmax = 16 + 6 * c.depth;
          if (v > vmax) { c.vx *= vmax / v; c.vy *= vmax / v; }
          if (d < 16 || d < v) { c.dead = true; flashes.push({ x: S.mouse.x, y: S.mouse.y, t: 0 }); } // lands in the cursor
        }
        c.trail.unshift([c.x, c.y]); if (c.trail.length > c.trailMax) c.trail.pop();
        c.x += c.vx; c.y += c.vy;
      }
      comets = comets.filter((c) => {
        const keep = !c.dead && c.x > -200 && c.x < S.W + 200 && c.y > -200 && c.y < S.H + 200;
        if (!keep) c.gone = true;
        return keep;
      });
      // drifting comets push the blue copy behind the letters aside as they pass;
      // the black letters are never touched, so the name stays readable
      const sh = Math.max(3, 5 * scale);
      if (!holding && !S.reduce) for (const c of comets) {
        if (c.mode !== "drift") continue;
        const r = (9 + 9 * c.depth) * Math.max(1, scale), sp = Math.hypot(c.vx, c.vy) || 1, ux = c.vx / sp, uy = c.vy / sp;
        if (c.y < box.y + sh - r || c.y > box.y + box.h + sh + r) continue;
        for (const q of bs) {
          const dx = q.hx + sh + q.cx - c.x, dy = q.hy + sh + q.cy - c.y;
          if (Math.abs(dx) > r || Math.abs(dy) > r) continue;
          const d = Math.hypot(dx, dy); if (d > r) continue;
          // push sideways off the comet's path, like a wake
          const along = dx * ux + dy * uy, px = dx - along * ux, py = dy - along * uy, pl = Math.hypot(px, py) || 1;
          const f = (1 - d / r) * (1.3 + 1.7 * c.depth);
          q.cvx += (px / pl) * f + ux * f * 0.3; q.cvy += (py / pl) * f + uy * f * 0.3;
        }
      }
      for (const q of bs) { // the copy springs back quickly
        q.cvx = (q.cvx - q.cx * 0.07) * 0.84; q.cvy = (q.cvy - q.cy * 0.07) * 0.84;
        q.cx += q.cvx; q.cy += q.cvy;
      }

      for (const f of flashes) f.t++;
      flashes = flashes.filter((f) => f.t < 18);
      const held = dragging && S.mouse && performance.now() - downAt > 150;
      power = held ? Math.min(1, (performance.now() - downAt - 150) / 7000) : 0; // pull builds over ~7 s
      const ease = held ? 0.05 - 0.04 * power : dragging ? 0.05 : 0.1; // the spring home weakens while you hold; after hovering it snaps back faster
      const m = S.mouse;
      const HOVER = 110 * scale + 30, PUSH = 2600 * scale * scale + 600, PULL = 260000 * scale * scale + 30000;
      const FLING = Math.max(S.W, S.H) * 0.6; // farthest a single kick can throw a dot
      for (const q of ps) {
        // momentum from a click burst
        q.x += q.vx; q.y += q.vy; q.vx *= 0.86; q.vy *= 0.86;
        // the intro sweep is its own brush, so it plays on even while the visitor's cursor is on the name
        if (S.brush && !held) {
          const b = S.brush, dx = b.x - q.x, dy = b.y - q.y, d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2);
          if (d < HOVER) { const f = Math.min(PUSH / d2, 9); q.x -= (dx / d) * f; q.y -= (dy / d) * f; }
        }
        if (m) {
          const dx = m.x - q.x, dy = m.y - q.y, d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2);
          if (held) {
            // Pull toward the cursor, strong up close and fading with distance. Like Steven's, the pull is not
            // capped near the cursor: a dot that gets close is thrown straight past it and far across the
            // section, then drifts back and gets pulled in again. That churn fills the space around the name
            // with dots streaming in toward the cursor.
            const f = Math.min((PULL * (0.15 + 0.85 * power)) / d2, FLING);
            q.x += (dx / d) * f; q.y += (dy / d) * f;
          } else if (!dragging && d < HOVER) { // hover: push the outline away
            const f = Math.min(PUSH / d2, 9);
            q.x -= (dx / d) * f; q.y -= (dy / d) * f;
          }
        }
        q.x += (q.hx - q.x) * ease; q.y += (q.hy - q.y) * ease;
        if (held) { // bounce thrown dots back into the section
          if (q.x < 0) q.x = -q.x; else if (q.x > S.W) q.x = 2 * S.W - q.x;
          if (q.y < 0) q.y = -q.y; else if (q.y > S.H) q.y = 2 * S.H - q.y;
        }
      }
    },
    draw(steps = 1) {
      ctx.clearRect(0, 0, S.W, S.H);
      const m = S.mouse, HOVER = 110 * scale + 30;
      const z = Math.max(1.3, Math.min(2.2, scale * 2));
      // comets: a leading dot with a dotted tail that shrinks and fades; size and strength follow depth
      for (const c of comets) {
        const big = 0.55 + c.depth * 0.75;
        const fade = 0.4 + c.depth * 0.6;
        // dots placed evenly along the path behind the comet, so fast comets still read as a solid streak
        const gap = 5 * big, pts = [[c.x, c.y], ...c.trail];
        let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const maxLen = Math.min(total, 26 * c.trailMax * 0.5 + 40);
        for (let i = 1, walked = 0, next = gap; i < pts.length && walked < maxLen; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], seg = Math.hypot(x1 - x0, y1 - y0);
          while (next <= walked + seg && next < maxLen) {
            const f = (next - walked) / (seg || 1), a = 1 - next / maxLen, s = z * (0.8 + 1.5 * a) * big;
            ctx.fillStyle = `rgba(${BLUE},${(0.9 * a * fade).toFixed(3)})`;
            ctx.fillRect(x0 + (x1 - x0) * f - s / 2, y0 + (y1 - y0) * f - s / 2, s, s);
            next += gap;
          }
          walked += seg;
        }
        const s = z * 2.6 * big;
        ctx.fillStyle = `rgba(${BLUE},${fade.toFixed(3)})`;
        ctx.fillRect(c.x - s / 2, c.y - s / 2, s, s);
      }
      // a small ring where a comet lands in the cursor
      for (const f of flashes) {
        const k = f.t / 18;
        ctx.strokeStyle = `rgba(${BLUE},${(0.6 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(f.x, f.y, 4 + k * 18, 0, Math.PI * 2); ctx.stroke();
      }
      // where has the black outline moved away? a coarse grid, so the blue layer can light up there
      const CELL = 16, gw = Math.ceil(S.W / CELL) + 1, reveal = new Float32Array(gw * (Math.ceil(S.H / CELL) + 1));
      for (const q of ps) {
        const mv = Math.min(1, Math.hypot(q.x - q.hx, q.y - q.hy) / 12);
        if (mv < 0.05) continue;
        const i = ((q.hy / CELL) | 0) * gw + ((q.hx / CELL) | 0);
        if (mv > reveal[i]) reveal[i] = mv;
      }
      // blue layer, just behind and down-right of the black outline: visible at rest, brighter wherever
      // the outline has moved away, and bent aside by passing comets
      const sh = Math.max(3, 4.5 * scale);
      const bsz = blueStyle === "grid" ? Math.max(1.8, 2.6 * scale) : Math.max(1.6, 2.3 * scale);
      const base = blueStyle === "grid" ? 0.42 : 0.5;
      for (const q of bs) {
        const r = reveal[((q.hy / CELL) | 0) * gw + ((q.hx / CELL) | 0)] || 0;
        const a = Math.min(1, base + 0.55 * Math.max(r, Math.min(1, Math.hypot(q.cx, q.cy) / 5)));
        ctx.fillStyle = `rgba(${BRIGHT},${a.toFixed(3)})`;
        ctx.fillRect(q.hx + sh + q.cx - bsz / 2, q.hy + sh + q.cy - bsz / 2, bsz, bsz);
      }
      // black outline: neighbouring points are joined into a solid line; a joint that is stretched too
      // far breaks, so the outline tears apart where it is pushed. Loose points are drawn as dots.
      const paths = new Map(), dots = new Map();
      const add = (map, col) => map.get(col) || map.set(col, new Path2D()).get(col);
      const BREAK = seg * 3.2 + 3;
      for (const q of ps) {
        const off = Math.hypot(q.x - q.hx, q.y - q.hy);
        if (dragging) {
          q.heat = (q.heat || 0) + (Math.sqrt(power) - (q.heat || 0)) * (1 - Math.pow(0.94, steps));
          if (off > 8) q.glow = 1;
        } else if (q.glow) {
          q.glow = Math.max(0, q.glow - steps / 140); // cools back to ink over ~1.2 s
          if (!q.glow) q.heat = 0;
        }
        const hue = mix(RGB_BLUE, RGB_HOT, Math.round((q.heat || 0) * 6) / 6); // a few shades, so lines batch
        if (dragging) q.col = off > 8 ? hue : INK;
        else if (q.glow > 0.01) { const g = Math.round(q.glow * q.glow * (3 - 2 * q.glow) * 5) / 5; q.col = mix(RGB_INK, hue.split(",").map(Number), g); }
        else q.col = off > 10 ? BLUE : INK;
        q.joined = false;
      }
      for (const q of ps) {
        const n = ps[q.next];
        if (Math.abs(n.x - q.x) > BREAK || Math.abs(n.y - q.y) > BREAK) continue;
        const path = add(paths, q.col === INK ? n.col : q.col);
        path.moveTo(q.x, q.y); path.lineTo(n.x, n.y);
        q.joined = n.joined = true;
      }
      ctx.lineWidth = Math.max(1.4, 2 * scale); ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const [col, path] of paths) { ctx.strokeStyle = `rgba(${col},0.92)`; ctx.stroke(path); }
      for (const q of ps) if (!q.joined) { const d = add(dots, q.col); d.rect(q.x - z / 2, q.y - z / 2, z, z); }
      for (const [col, path] of dots) { ctx.fillStyle = `rgba(${col},0.9)`; ctx.fill(path); }
    },
    cleanup() { if (h1) h1.style.color = prevColor; if (holder) { holder.style.touchAction = prevTouch; holder.style.userSelect = prevSelect; } },
  };
}
