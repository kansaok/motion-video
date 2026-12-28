/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
/* engine.js — helpers for bi1mp-bedah-produk (skill3) renderer.
   World space 1080x1920. All world drawing goes inside ONE <g> with the
   camera transform; header/caption/stickers/labels are screen-space.
   Strokes in the world use vector-effect="non-scaling-stroke". */
const W = 1080, H = 1920, FPS = 30;
const CUES = window.CUES;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeInOutCubic = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
const easeOutBack = p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* --- text measure (canvas, same fonts as render) --- */
let _mc = null;
function measure(txt, px, weight, family) {
  if (!_mc) _mc = document.createElement("canvas").getContext("2d");
  _mc.font = `${weight || 800} ${px}px ${family || "Inter"}`;
  return _mc.measureText(txt).width;
}

/* --- SVG primitives. rect(x,y,w,h,r,fill) is ALWAYS 6 args (skill rule). --- */
const R = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 0.1).toFixed(1)}" height="${Math.max(h, 0.1).toFixed(1)}" rx="${r}" fill="${fill}" ${extra}/>`;
const C = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.max(r, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = "") =>
  `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.max(rx, 0.1).toFixed(1)}" ry="${Math.max(ry, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const P = (pts, fill, extra = "") =>
  `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const LN = (x1, y1, x2, y2, stroke, w, extra = "") =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" ${extra}/>`;
const PATH = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const TX = (x, y, txt, px, fill, weight = 800, anchor = "start", family = "Inter", extra = "") =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${family}" font-size="${px}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve" ${extra}>${esc(txt)}</text>`;
const SW = w => `stroke="#151618" stroke-width="${w}" vector-effect="non-scaling-stroke"`;

/* --- camera keyframes: CAM_KEYS lives in scenes.js (per-video timings) --- */
function camAt(T) {
  if (T <= CAM_KEYS[0][0]) { const k = CAM_KEYS[0]; return { s: k[1], cx: k[2], cy: k[3] }; }
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i], b = CAM_KEYS[i + 1];
    if (T >= a[0] && T <= b[0]) {
      const p = easeInOutCubic((T - a[0]) / (b[0] - a[0]));
      return { s: Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)), cx: lerp(a[2], b[2], p), cy: lerp(a[3], b[3], p) };
    }
  }
  const k = CAM_KEYS[CAM_KEYS.length - 1]; return { s: k[1], cx: k[2], cy: k[3] };
}
const w2s = (wx, wy, cam) => [540 + (wx - cam.cx) * cam.s, 960 + (wy - cam.cy) * cam.s];

/* --- header (Gaya B): kicker mono + 2-line title, keyword orange --- */
function header(T, g) {
  const meta = GROUP_META[g.id - 1];
  const [l1, l2] = meta.title;
  let s = `<rect x="0" y="140" width="1080" height="220" fill="url(#headfade)"/>`;
  s += TX(60, 196, meta.kicker || "KUTU KASUR & TUNGAU", 27, "#6B6B66", 700, "start", "DejaVu Sans Mono", 'letter-spacing="4"');
  const drawLine = (txt, y) => {
    let x = 60, out = "";
    const parts = txt.split("|");
    for (const part of parts) {
      const kw = meta.kw.some(k => part.includes(k));
      out += TX(x, y, part, 60, kw ? "#D9480F" : "#151618", 800, "start");
      x += measure(part, 60, 800);
    }
    return out;
  };
  s += drawLine(l1, 262) + drawLine(l2, 326);
  return s;
}

/* --- label pill (yellow) with leader line to a world point --- */
function labelPill(cam, wx, wy, txt, appearT, T, side = 1) {
  const p = easeOutBack(clamp((T - appearT) / 0.25, 0, 1));
  if (p < 0.01) return ""; // FP guard: easeOutBack(0) is 2.2e-16, not 0 — without this,
  // the leader+dot (outside the fade group) showed at full opacity for the
  // whole group before the pill appeared.
  const [sx, sy] = w2s(wx, wy, cam);
  const tw = measure(txt, 30, 800) + 36;
  const px = clamp(sx + side * 40 - (side > 0 ? 0 : tw), 40, 1080 - 40 - tw);
  const py = clamp(sy - 130, 380, 1180);
  const cx0 = px + tw / 2, cy0 = py + 26;
  const op = clamp(p, 0, 1);
  return `<g opacity="${op}">` +
    LN(sx, sy, cx0, py + 52, "#151618", 3) + C(sx, sy, 6, "#D9480F") +
    `<g transform="translate(${cx0},${cy0}) scale(${Math.max(p, 0.01)}) translate(${-cx0},${-cy0})">` +
    R(px, py, tw, 52, 18, "#FFE45C", SW(2.5)) +
    TX(cx0, py + 36, txt, 30, "#151618", 800, "middle") + `</g></g>`;
}

/* --- onomatopoeia sticker: starburst + bold text --- */
function sticker(x, y, txt, t0, T, rot = -8) {
  const age = T - t0;
  if (age < 0 || age > 1.1) return "";
  const p = easeOutBack(clamp(age / 0.2, 0, 1));
  const fade = age > 0.85 ? clamp((1.1 - age) / 0.25, 0, 1) : 1;
  // FIX (port skill6 2026-11-27, jaring kasa): radius starburst ikut
  // lebar teks — r tetap (78/56) bikin teks panjang meluber keluar.
  const tw = measure(txt, 58, 900);
  const rO = Math.max(78, tw / 2 + 34), rI = rO * 0.72;
  let pts = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = i % 2 === 0 ? rO : rI;
    pts += `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)} `;
  }
  return `<g opacity="${(p * fade).toFixed(2)}" transform="translate(${x},${y}) rotate(${rot}) scale(${Math.max(p, 0.01)}) translate(${-x},${-y})">` +
    P(pts, "#F3D44A", SW(4)) +
    TX(x, y + 22, txt, 58, "#151618", 900, "middle") + `</g>`;
}

/* --- caption: capsule rows, active word = yellow box --- */
function caption(T) {
  const ch = CUES.chunks.find(c => T >= c.s && T < c.e);
  if (!ch) return ""; // gaps between sentences: no caption (never show a stale chunk)
  let s = "";
  let cursor = 0;
  ch.lines.forEach((line, li) => {
    const y = 1270 + li * 78;
    const wordsInLine = line.split(" ");
    const lineWords = ch.words.slice(cursor, cursor + wordsInLine.length);
    cursor += wordsInLine.length;
    const widths = lineWords.map(w => measure(w.w, 46, 800));
    const total = widths.reduce((a, b) => a + b, 0) + (lineWords.length - 1) * 14;
    const x0 = 540 - total / 2;
    s += R(x0 - 24, y - 46, total + 48, 66, 20, "rgba(28,28,32,0.92)");
    let x = x0;
    lineWords.forEach((w, i) => {
      const active = T >= w.s && T < w.e;
      if (active) s += R(x - 7, y - 40, widths[i] + 14, 56, 10, "#FFE45C");
      s += TX(x, y + 6, w.w, 46, active ? "#151618" : "#FFFFFF", 800, "start");
      x += widths[i] + 14;
    });
  });
  return s;
}
