/* =====================================================
   Level 2 - Alphabet Tracing (English and Malayalam)
   1. A hand shows how to trace (demo with arrows).
   2. The child traces each stroke IN ORDER, staying inside the outline.
   3. "Super!" is given only when every stroke is finished without
      crossing the boundary.
   ===================================================== */
let traceIndex = 0;
let stripStart = 0;
let tr = null;                         // current layout
let inkStrokes = [];                   // kept ink: {z, si, pts:[[nx,ny]], done}
let cur = null;                        // stroke being drawn right now
let _audioCtx = null;
const demo = { run: false, token: 0 };
const TRACE_COUNT = () => getList().length;
const mlCache = {};
const glyphFor = ch => !isMalayalam() ? TRACE_GLYPHS[ch]
  : mlCache[ch] || (mlCache[ch] = mlSnap(TRACE_SHAPES_ML[ch], TRACE_GLYPHS_ML[ch]));
const allZones = () => Object.values(tr.zones);
const zoneDone = z => z.active >= z.strokes.length;

/* ---- tuning (in "letter units": the letter is 100 units tall) ---- */
const BOUND = 6.6;     // ink centre must stay this close to the dotted line (the outline is 8.5 wide)
const MATCH = 7.6;     // how close counts as "on" a dotted point
const LOOK = 6;        // how many dots ahead a stroke can jump
const GRACE = 3;       // tiny wobble allowed outside the outline (in units)
const DEMO_SPEED = 70; // units per second for the demonstration
const END_TOL = 5;     // a stroke finishes when the ink is this close to its end point
const LIFT_TOL = 11;   // ...or when the finger is lifted this close to the end

/* ---------- entry / exit ---------- */
function openLevelTwo() {
  showScreen("traceScreen");
  requestAnimationFrame(() => goTrace(0, true));
}
function leaveTrace() { endDemo(false); }
function leaveTraceToLevels() { stopSpeech(); endDemo(false); showScreen("levelsScreen"); }

/* ---------- header (letter strip, picture, word) ---------- */
function goTrace(i, speak) {
  endDemo(false);
  traceIndex = Math.max(0, Math.min(TRACE_COUNT() - 1, i));
  currentIndex = traceIndex;                      // lets the voice code reuse Level 1 audio
  inkStrokes = []; cur = null;
  const item = getList()[traceIndex];
  const hasWord = !!item.word;
  document.getElementById("traceScreen").classList.toggle("trace-ml", isMalayalam());
  document.getElementById("traceIsFor").style.display = hasWord ? "" : "none";
  document.getElementById("tracePicBtn").style.display = hasWord ? "" : "none";
  document.querySelector("#traceIsFor span").textContent = isMalayalam() ? "" : "is for";

  document.getElementById("traceBox").textContent = item.letter;
  document.getElementById("traceWord").textContent = item.word.toLowerCase();
  const img = document.getElementById("tracePic"), em = document.getElementById("traceEmoji");
  img.style.display = "none"; em.style.display = "none"; em.textContent = item.emoji;
  if (item.image) {
    img.onload = () => { img.style.display = "block"; };
    img.onerror = () => { em.style.display = "block"; };
    img.src = `assets/${currentLanguage}/${item.image}`;
  } else { em.style.display = "block"; }
  document.getElementById("traceCount").textContent = `${traceIndex + 1} / ${TRACE_COUNT()}`;

  if (traceIndex < stripStart || traceIndex >= stripStart + 5) stripStart = Math.max(0, Math.min(TRACE_COUNT() - 5, traceIndex - 2));
  renderStrip();
  layoutTrace();
  updateStars();
  if (speak) setTimeout(playIntro, 250);
  setTimeout(() => { if (currentScreen === "traceScreen" && traceIndex === i) startDemo(); }, 700);
}
function renderStrip() {
  const strip = document.getElementById("traceStrip");
  strip.innerHTML = "";
  const mk = (cls, txt, fn, label) => { const b = document.createElement("button"); b.className = cls; b.textContent = txt; b.onclick = fn; if (label) b.setAttribute("aria-label", label); strip.appendChild(b); return b; };
  mk("tr-strip-arrow tr-sl", "", () => { stripStart = Math.max(0, stripStart - 5); renderStrip(); }, "Earlier letters");
  for (let k = stripStart; k < Math.min(TRACE_COUNT(), stripStart + 5); k++) {
    mk("tr-strip-box" + (k === traceIndex ? " on" : ""), getList()[k].letter, () => goTrace(k, true));
  }
  mk("tr-strip-arrow tr-sr", "", () => { stripStart = Math.min(TRACE_COUNT() - 5, stripStart + 5); renderStrip(); }, "Later letters");
}
function tracePrev() { if (traceIndex > 0) goTrace(traceIndex - 1, true); }
function traceNext() {
  if (traceIndex < TRACE_COUNT() - 1) goTrace(traceIndex + 1, true);
  else { showToast(isMalayalam() ? "വളരെ നന്നായി! 🎉" : "Wonderful! You traced A to Z! 🎉"); playChime(); }
}
function traceShuffle() {
  let r; do { r = Math.floor(Math.random() * TRACE_COUNT()); } while (r === traceIndex && TRACE_COUNT() > 1);
  goTrace(r, true);
}
// touching the letter says the LETTER only; touching the picture / word says the WORD only
function traceSpeakLetter() { stopSpeech(); sayItem(getList()[traceIndex], "letter"); }
function traceSpeakWord() { stopSpeech(); animate("tracePicBtn", "bounce"); sayItem(getList()[traceIndex], "word"); }
function traceClear() {
  endDemo(false);
  inkStrokes = []; cur = null;
  layoutTrace(); updateStars();
}

/* ---------- layout: lines, dotted letters ---------- */
function layoutTrace() {
  const wrap = document.getElementById("writeArea");
  const r = wrap.getBoundingClientRect();
  if (r.width < 50 || r.height < 50) return;
  const dpr = window.devicePixelRatio || 1;
  const cv = ["traceGuide", "traceDemo", "traceInk"].map(id => document.getElementById(id));
  cv.forEach(c => { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); c.style.width = r.width + "px"; c.style.height = r.height + "px"; });
  const [g, d, k] = cv.map(c => { const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); return x; });

  const W = r.width, H = r.height;
  const ml = isMalayalam(), ch = getList()[traceIndex].letter;
  let s = Math.min(H * 0.88 / 135, W * 0.0043);
  if (ml) {                                          // one letter, centred, as big as fits (tails included)
    const xs = TRACE_SHAPES_ML[ch].flat().map(q => q[0]);
    const ys = TRACE_SHAPES_ML[ch].flat().map(q => q[1]);
    s = Math.min(H * 0.82 / (Math.max(...ys) - Math.min(...ys) + 18), W * 0.86 / (Math.max(...xs) - Math.min(...xs) + 20));
  }
  let y0 = (H - 135 * s) / 2;
  if (ml) {
    const ys = TRACE_SHAPES_ML[ch].flat().map(q => q[1]);
    y0 = H / 2 - (Math.max(...ys) + Math.min(...ys)) / 2 * s;
  }
  // keep only finished strokes when the window is resized
  inkStrokes = inkStrokes.filter(e => e.done);
  tr = { W, H, s, y0, g, d, k, ml, split: W * 0.55, zones: ml
    ? { letter: buildZone("letter", ch, W * 0.5, s, y0) }
    : { upper: buildZone("upper", ch.toUpperCase(), W * 0.36, s, y0),
        lower: buildZone("lower", ch.toLowerCase(), W * 0.74, s, y0) } };
  Object.keys(tr.zones).forEach(key => {
    const z = tr.zones[key];
    z.active = new Set(inkStrokes.filter(e => e.z === key).map(e => e.si)).size;
  });
  drawGuide();
  redrawInk();
}
const tr_isMl = () => isMalayalam();
function buildZone(key, ch, cx, s, y0) {
  const glyph = glyphFor(ch);
  let minX = 1e9, maxX = -1e9;
  const shape = tr_isMl() ? TRACE_SHAPES_ML[ch] : glyph;
  shape.forEach(st => st.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); }));
  const mid = (minX + maxX) / 2;
  const strokes = glyph.map(st => st.map(p => [cx + (p[0] - mid) * s, y0 + p[1] * s]));
  const samplesBy = strokes.map(st => {
    const step = 3.2 * s, out = [{ x: st[0][0], y: st[0][1] }];
    let carry = 0;
    for (let i = 1; i < st.length; i++) {
      const [ax, ay] = st[i - 1], [bx, by] = st[i], len = Math.hypot(bx - ax, by - ay);
      let dd = step - carry;
      while (dd <= len) { const t = dd / len; out.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t }); dd += step; }
      carry = len - (dd - step);
    }
    const last = st[st.length - 1], ls = out[out.length - 1];
    if (Math.hypot(last[0] - ls.x, last[1] - ls.y) > step * 0.4) out.push({ x: last[0], y: last[1] });
    if (out.length < 2) out.push({ x: last[0], y: last[1] });
    return out;
  });
  const base = shape.map(st => st.map(p => [cx + (p[0] - mid) * s, y0 + p[1] * s]));
  return { key, ch, cx, base, strokes, samplesBy, active: 0, cursor: 0, cheered: false };
}

function drawGuide() {
  const { W, H, s, y0, g } = tr;
  g.clearRect(0, 0, W, H);
  const yMid = y0 + 42 * s, yBase = y0 + 100 * s, yTop = y0, yDesc = y0 + 135 * s;
  const lines = tr.ml ? [yTop, yBase] : [yTop, yMid, yBase, yDesc];
  if (!tr.ml) {
  g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(0, yMid, W, yBase - yMid);
  g.fillStyle = "rgba(190,222,238,0.30)"; g.fillRect(0, yTop, W, yMid - yTop);
  }
  g.strokeStyle = "#a9cde0"; g.lineWidth = 1.6;
  lines.forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });

  const zones = allZones();
  const thin = tr.ml ? 0.8 : 1;                        // Malayalam loops are close together
  g.lineCap = "round"; g.lineJoin = "round";
  zones.forEach(z => z.base.forEach(st => { path(g, st); g.setLineDash([]); g.lineWidth = 17 * s * thin; g.strokeStyle = "#a9cfe3"; g.stroke(); }));
  zones.forEach(z => z.base.forEach(st => { path(g, st); g.lineWidth = 13.6 * s * thin; g.strokeStyle = "#eef8fd"; g.stroke(); }));
  zones.forEach(z => z.base.forEach((st, i) => { path(g, st); g.lineWidth = 3.4 * s; g.setLineDash([0.1, 5.6 * s]); g.strokeStyle = !tr.ml && i < z.active ? "#8fcf9a" : "#5f9fc6"; g.stroke(); }));
  g.setLineDash([]);

  zones.forEach(z => {
    const placed = [];
    z.strokes.forEach((st, i) => {
      if (i < z.active) return;                              // finished strokes lose their number
      const isNow = i === z.active;
      const rad = Math.max(10, 3.4 * s) * (isNow ? 1.2 : 1), col = isNow ? "#ff8a3d" : "#4b97c8";
      let [x, y] = st[0];
      const dir = pointAlong(st, Math.min(14 * s, totalLen(st) * 0.4));
      g.save(); g.translate(dir.x, dir.y); g.rotate(dir.ang); g.fillStyle = col;
      g.beginPath(); g.moveTo(3 * s, 0); g.lineTo(-2 * s, -2.4 * s); g.lineTo(-2 * s, 2.4 * s); g.closePath(); g.fill(); g.restore();
      if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < rad * 2.1)) { x -= Math.cos(dir.ang) * rad * 2.4; y -= Math.sin(dir.ang) * rad * 2.4; }
      y = Math.max(rad + 3, y);
      placed.push([x, y]);
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fillStyle = col; g.fill();
      g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke();
      g.fillStyle = "#fff"; g.font = `600 ${Math.round(rad * 1.25)}px Fredoka, "Trebuchet MS", sans-serif`;
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), x, y + 1);
    });
  });
}
function path(g, st) { g.beginPath(); st.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (st.length === 1) g.lineTo(st[0][0] + 0.1, st[0][1]); }
function totalLen(st) { let L = 0; for (let i = 1; i < st.length; i++) L += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); return L; }
function pointAlong(st, d) {
  let acc = 0;
  for (let i = 1; i < st.length; i++) {
    const [ax, ay] = st[i - 1], [bx, by] = st[i], len = Math.hypot(bx - ax, by - ay);
    if (acc + len >= d) { const t = (d - acc) / (len || 1); return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, ang: Math.atan2(by - ay, bx - ax) }; }
    acc += len;
  }
  const a = st[st.length - 2] || st[0], b = st[st.length - 1];
  return { x: b[0], y: b[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function distToPoly(px, py, st) {
  let best = 1e9;
  for (let i = 1; i < st.length; i++) {
    const [ax, ay] = st[i - 1], [bx, by] = st[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
    best = Math.min(best, Math.hypot(px - (ax + t * dx), py - (ay + t * dy)));
  }
  if (st.length === 1) best = Math.hypot(px - st[0][0], py - st[0][1]);
  return best;
}

/* ---------- ink ---------- */
function inkStyle(color) { const k = tr.k; k.lineCap = "round"; k.lineJoin = "round"; k.lineWidth = 4.2 * tr.s; k.strokeStyle = color || "#1f2430"; k.fillStyle = color || "#1f2430"; }
function redrawInk() {
  const { W, H, k } = tr; k.clearRect(0, 0, W, H); inkStyle();
  inkStrokes.forEach(e => {
    const st = e.pts;
    if (st.length === 1) { k.beginPath(); k.arc(st[0][0] * W, st[0][1] * H, 2.1 * tr.s, 0, 7); k.fill(); return; }
    k.beginPath(); st.forEach((p, i) => i ? k.lineTo(p[0] * W, p[1] * H) : k.moveTo(p[0] * W, p[1] * H)); k.stroke();
  });
}
function ptFromEvent(e) { const r = document.getElementById("traceInk").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

/* ---------- pointer handling ---------- */
function onDown(e) {
  if (!tr || (e.pointerType === "mouse" && e.button !== 0)) return;
  e.preventDefault();
  if (demo.run) { endDemo(false); return; }                       // a touch skips the demonstration
  const p = ptFromEvent(e);
  const z = tr.ml ? tr.zones.letter : p[0] < tr.split ? tr.zones.upper : tr.zones.lower;
  if (z.active >= z.strokes.length) return;                        // this letter is already finished
  e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
  cur = { z, si: z.active, pts: [p], last: p, out: 0, cursorStart: z.cursor, finished: false };
  inkStyle(); tr.k.beginPath(); tr.k.arc(p[0], p[1], 2.1 * tr.s, 0, 7); tr.k.fill();
  step(p, null);
}
function onMove(e) {
  if (!cur || cur.finished || !tr) return;
  e.preventDefault();
  const p = ptFromEvent(e);
  step(p, cur.last);
}
function onUp() {
  if (!cur) return;
  const c = cur;
  if (!c.finished) finishStroke(c, false);
  cur = null;
}
function step(p, prev) {
  const c = cur, z = c.z, s = tr.s;
  let outNow = false;
  const from = prev || p;
  const d = Math.hypot(p[0] - from[0], p[1] - from[1]), n = Math.max(1, Math.ceil(d / (0.8 * s)));
  for (let i = 1; i <= n && !c.finished; i++) {
    const x = from[0] + (p[0] - from[0]) * i / n, y = from[1] + (p[1] - from[1]) * i / n;
    const inside = distToPoly(x, y, z.strokes[z.active]) <= BOUND * s;
    if (!inside) { outNow = true; c.out += d / n; }
    else advance(z, x, y);
    const stk = z.strokes[z.active], endPt = stk[stk.length - 1];
    if (z.cursor >= Math.max(1, z.samplesBy[z.active].length - 1) && Math.hypot(x - endPt[0], y - endPt[1]) <= END_TOL * s) { c.finished = true; completeStroke(c); }
    else if (c.out > GRACE * s) { c.finished = true; violation(c); }
  }
  if (!c.finished || c.violated) {
    inkStyle(outNow ? "#e8574a" : "#1f2430");
    tr.k.beginPath(); tr.k.moveTo(from[0], from[1]); tr.k.lineTo(p[0], p[1]); tr.k.stroke();
  }
  c.pts.push(p); c.last = p;
}
function advance(z, x, y) {
  const S = z.samplesBy[z.active], R = MATCH * tr.s;
  let best = -1;
  const look = z.cursor === 0 ? 1 : LOOK;                // at the very start only the first dots count
  for (let j = z.cursor; j < Math.min(S.length, z.cursor + look + 1); j++) if (Math.hypot(S[j].x - x, S[j].y - y) <= R) best = j;
  if (best >= 0) z.cursor = Math.max(z.cursor, best + 1);
}
function keep(c, done) { inkStrokes.push({ z: c.z.key, si: c.si, pts: c.pts.map(p => [p[0] / tr.W, p[1] / tr.H]), done }); }
function completeStroke(c) {
  const z = c.z, W = tr.W, H = tr.H, s = tr.s;
  // join earlier pieces of this stroke (if the finger was lifted) with the current one
  const parts = inkStrokes.filter(e => e.z === z.key && e.si === c.si);
  inkStrokes = inkStrokes.filter(e => !(e.z === z.key && e.si === c.si));
  let pts = [];
  parts.forEach(e => e.pts.forEach(p => pts.push([p[0] * W, p[1] * H])));
  c.pts.forEach(p => pts.push(p));
  // close the small gaps at the start and the end so the line is complete
  const st = z.strokes[c.si], a = st[0], b = st[st.length - 1];
  if (Math.hypot(pts[0][0] - a[0], pts[0][1] - a[1]) > 0.6 * s) pts.unshift([a[0], a[1]]);
  if (Math.hypot(pts[pts.length - 1][0] - b[0], pts[pts.length - 1][1] - b[1]) > 0.6 * s) pts.push([b[0], b[1]]);
  inkStrokes.push({ z: z.key, si: c.si, pts: pts.map(p => [p[0] / W, p[1] / H]), done: true });
  z.active++; z.cursor = 0;
  redrawInk(); drawGuide(); updateStars();
  if (z.active >= z.strokes.length && !z.cheered) { z.cheered = true; celebrate(z); }
  else playTick();
}
function violation(c) {                       // crossed the outline: this stroke is wiped, try again
  const z = c.z; c.violated = true;
  z.cursor = c.cursorStart;
  setTimeout(() => { if (tr) redrawInk(); }, 380);
  tryAgainPop(z);
}
function finishStroke(c) {                    // pointer lifted before the stroke was finished
  const z = c.z, st = z.strokes[z.active], endPt = st[st.length - 1], last = c.last;
  const n = z.samplesBy[z.active].length;
  if (z.cursor >= Math.max(1, n - 1) && Math.hypot(last[0] - endPt[0], last[1] - endPt[1]) <= LIFT_TOL * tr.s) {
    c.finished = true; completeStroke(c); return;                 // lifted right at the end: counts as finished
  }
  const gained = z.cursor - c.cursorStart;
  if (gained >= 3 && c.pts.length > 2) keep(c, false);          // partial progress is kept; continue from there
  else { z.cursor = c.cursorStart; }
  redrawInk();
}

/* ---------- demonstration (hand shows how to trace) ---------- */
function startDemo() {
  if (!tr || currentScreen !== "traceScreen") return;
  const token = ++demo.token; demo.run = true;
  const items = [];
  allZones().forEach(z => z.strokes.forEach(st => items.push({ st, len: totalLen(st) })));
  const speed = DEMO_SPEED * tr.s, pause = 0.35;
  let acc = 0; items.forEach(it => { it.t0 = acc; it.dur = Math.max(0.35, it.len / speed); acc += it.dur + pause; });
  const total = acc, { d, W, H, s } = tr;
  showBanner("Watch me! 👀", 0);
  let t0 = null;
  const frame = ts => {
    if (token !== demo.token || !demo.run) return;
    if (t0 === null) t0 = ts;
    const t = (ts - t0) / 1000;
    d.clearRect(0, 0, W, H);
    d.lineCap = "round"; d.lineJoin = "round"; d.lineWidth = 4.4 * s; d.strokeStyle = "#ff8a3d";
    let tip = null;
    for (const it of items) {
      if (t < it.t0) break;
      const frac = Math.min(1, (t - it.t0) / it.dur), L = it.len * frac;
      const pts = slicePoly(it.st, L);
      d.beginPath(); pts.forEach((p, i) => i ? d.lineTo(p[0], p[1]) : d.moveTo(p[0], p[1]));
      if (pts.length === 1) d.lineTo(pts[0][0] + 0.1, pts[0][1]);
      d.stroke();
      if (frac < 1 || t < it.t0 + it.dur + 0.2) tip = pts[pts.length - 1];
    }
    if (tip) {
      d.save(); d.fillStyle = "rgba(255,138,61,.35)"; d.beginPath(); d.arc(tip[0], tip[1], 6 * s, 0, 7); d.fill();
      d.font = `${Math.round(11 * s)}px sans-serif`; d.textAlign = "center"; d.textBaseline = "top"; d.fillText("👆", tip[0], tip[1] - 1.5 * s); d.restore();
    }
    if (t >= total) { endDemo(true); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function slicePoly(st, L) {
  const out = [st[0]]; let acc = 0;
  for (let i = 1; i < st.length; i++) {
    const [ax, ay] = st[i - 1], [bx, by] = st[i], len = Math.hypot(bx - ax, by - ay);
    if (acc + len >= L) { const t = (L - acc) / (len || 1); out.push([ax + (bx - ax) * t, ay + (by - ay) * t]); return out; }
    out.push([bx, by]); acc += len;
  }
  return out;
}
function endDemo(finished) {
  demo.token++;
  const was = demo.run; demo.run = false;
  if (tr) tr.d.clearRect(0, 0, tr.W, tr.H);
  if (finished) showBanner("Your turn! ✏️", 1800); else hideBanner();
  return was;
}
function showBanner(text, ms) {
  const b = document.getElementById("traceBanner");
  b.textContent = text; b.classList.add("show");
  clearTimeout(showBanner._t);
  if (ms) showBanner._t = setTimeout(hideBanner, ms);
}
function hideBanner() { document.getElementById("traceBanner").classList.remove("show"); }

/* ---------- sounds + pop-ups ---------- */
function tone(freqs, gain, dur, type) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    _audioCtx = _audioCtx || new AC();
    if (_audioCtx.state === "suspended") _audioCtx.resume();
    const t = _audioCtx.currentTime;
    freqs.forEach(([f, dl]) => {
      const o = _audioCtx.createOscillator(), g = _audioCtx.createGain();
      o.type = type || "triangle"; o.frequency.value = f; o.connect(g); g.connect(_audioCtx.destination);
      g.gain.setValueAtTime(0.0001, t + dl); g.gain.exponentialRampToValueAtTime(gain, t + dl + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dl + dur);
      o.start(t + dl); o.stop(t + dl + dur + 0.05);
    });
  } catch (e) {}
}
function playChime() { tone([[523.25, 0], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.34]], 0.35, 0.4); }
function playTick() { tone([[880, 0]], 0.18, 0.18, "sine"); }            // small "stroke finished" sound
function playOops() { tone([[392, 0], [330, 0.14]], 0.22, 0.3, "sine"); }  // soft, kind "try again"

function popup(z, html, cls) {
  const wrap = document.getElementById("writeArea");
  const pop = document.createElement("div");
  pop.className = "super-pop " + (cls || "");
  pop.innerHTML = html;
  pop.style.left = z.cx + "px"; pop.style.top = Math.min(tr.H - 95, tr.y0 + 112 * tr.s) + "px";   // below the base line, clear of the letter
  wrap.appendChild(pop);
  setTimeout(() => pop.remove(), 2000);
}
function celebrate(z) {
  popup(z, '<span class="sp-star">⭐</span>Super!<span class="sp-star">⭐</span>');
  playChime();
  setTimeout(() => playRecorded("assets/audio/english/super.mp3", "Super!", "en-US"), 260);
  updateStars();
  if (allZones().every(zoneDone))
    setTimeout(() => document.getElementById("traceStars").classList.add("cheer"), 300);
}
function tryAgainPop(z) {
  popup(z, "Try again 🙂", "soft");
  playOops();
}
function updateStars() {
  const box = document.getElementById("traceStars");
  box.classList.remove("cheer");
  // English: capital, small, both. Malayalam: stars fill as the strokes are finished.
  let on = [false, false, false];
  if (tr && tr.ml) {
    const z = tr.zones.letter, part = z.active / z.strokes.length;
    on = [part >= 1 / 3, part >= 2 / 3, part >= 1];
  } else if (tr) {
    const u = zoneDone(tr.zones.upper), l = zoneDone(tr.zones.lower);
    on = [u, l, u && l];
  }
  on.forEach((v, i) => document.getElementById("tstar" + (i + 1)).classList.toggle("on", v));
}

/* ---------- set up ---------- */
(function initTrace() {
  const ink = document.getElementById("traceInk");
  ink.addEventListener("pointerdown", onDown);
  ink.addEventListener("pointermove", onMove);
  ink.addEventListener("pointerup", onUp);
  ink.addEventListener("pointercancel", onUp);
  window.addEventListener("resize", () => { if (currentScreen === "traceScreen") { endDemo(false); layoutTrace(); } });
})();
