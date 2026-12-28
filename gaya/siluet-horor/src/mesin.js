/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
/* engine.js — skill7 bi1mp-siluet-horor (kelirmalam style).
   Pure SVG scene renderer, 1080x1920, 30fps. Every frame is a pure function
   of the frame number: window.renderFrame(F) fills #stage.
   Technique reference: bayang-eyang (MIT) src/stage + src/choreo — lamp
   flicker, depth-to-shadow, 4-phase move templates. All art below is drawn
   fresh for this skill; no wayang rigs, no copied assets. */
const W = 1080, H = 1920, FPS = 30;

/* ---------- palette (skillpedia Shadow Puppet recipe + kelirmalam frames) ---------- */
const PAL = {
  sil: "#150C0B",      // near-black silhouette (skillpedia #150C0B)
  silDeep: "#0B0705",  // deeper black for foreground masses
  screenC: "#FFE7A6", screenM: "#F6A54A", screenR: "#B8472A", screenE: "#3A1420", // backlit radial
  glowEye: "#FFF2C4",  // only light sources + eyes are pale, blur-4 glow
  gold: "#C9A24B",     // title gold
  sub: "#F5EFE2",      // subtitle off-white
  amberWall0: "#6B4A2F", amberWall1: "#2E2015", amberFloor: "#120C07",
  door0: "#3A2415", door1: "#1E1209", bar: "#0F0805",
  blueWall0: "#232E40", blueWall1: "#0D1117", moonBar: "#8FA8C8", moonGlow: "#B9CBE4",
  creamWall0: "#C9BFA8", creamWall1: "#8A7F68", creamGrid: "#7A6F58",
  shroud: "#D8D2C4",
};

/* ---------- math helpers ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = t => { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* smooth value noise in [-1,1] at `hz` knots/sec (bayang-eyang light.ts) */
const _noiseCache = {};
function vnoise(t, hz, seed, channel) {
  const key = seed + ":" + channel;
  let k = _noiseCache[key];
  if (!k) {
    const rand = mulberry32(seed * 7919 + channel.length * 131 + channel.charCodeAt(0));
    k = new Float32Array(512);
    for (let i = 0; i < 512; i++) k[i] = rand() * 2 - 1;
    _noiseCache[key] = k;
  }
  const f = t * hz, i = Math.floor(f), u = f - i;
  const s = (1 - Math.cos(Math.PI * u)) / 2;
  const a = k[((i % 512) + 512) % 512], b = k[(((i + 1) % 512) + 512) % 512];
  return a + (b - a) * s;
}
/* stepped 12fps time for puppet rock (skillpedia: animate at 12 fps) */
const step12 = t => Math.floor(t * 12) / 12;

/* ---------- lamp + depth (bayang-eyang numbers) ---------- */
/* flicker: brightness +/-6%, position +/-2px x / +/-1.2px y, all under 2 Hz */
function lampAt(t, seed) {
  const fl = 0.6 * vnoise(t, 0.7, seed, "a") + 0.4 * vnoise(t, 1.6, seed, "b");
  return {
    intensity: 1 + 0.06 * fl,
    dx: 2 * vnoise(t, 0.9, seed, "x"),
    dy: 1.2 * vnoise(t, 1.1, seed, "y"),
  };
}
/* shadow near the lamp: scale 1/(1-d), blur d*24, opacity 1-d*0.6, d max 0.6 */
function depthToShadow(d) {
  d = clamp(d, 0, 0.6);
  return { scale: 1 / (1 - d), blur: d * 24, opacity: 1 - d * 0.6 };
}

/* ---------- SVG primitives ---------- */
const rect = (x, y, w, h, r, fill, ex = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
const circ = (cx, cy, r, fill, ex = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${ex}/>`;
const ell = (cx, cy, rx, ry, fill, ex = "") =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${ex}/>`;
const path = (d, fill, ex = "") => `<path d="${d}" fill="${fill}" ${ex}/>`;
const line = (x1, y1, x2, y2, stroke, w, ex = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
const txt = (x, y, str, size, fill, ex = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${ex}>${str}</text>`;
const FONT = `font-family="'Noto Serif','DejaVu Serif',serif"`;

/* camera: slow push-in / pan. transform zooms toward focus point (fx, fy). */
function cam(fx0, fy0, fx1, fy1, s0, s1, u) {
  const e = easeInOut(u);
  const fx = lerp(fx0, fx1, e), fy = lerp(fy0, fy1, e), s = lerp(s0, s1, e);
  return `translate(540 960) scale(${s.toFixed(4)}) translate(${(-fx).toFixed(1)} ${(-fy).toFixed(1)})`;
}

/* ---------- room builders ---------- */
function gridWall(x, y, w, h, c0, c1, lineCol, step = 90, lineOp = 0.16) {
  let s = `<defs><linearGradient id="gw${x}${y}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>` +
    rect(x, y, w, h, 0, `url(#gw${x}${y})`);
  for (let gx = x + step; gx < x + w; gx += step)
    s += line(gx, y, gx, y + h, lineCol, 2, `opacity="${lineOp}"`);
  for (let gy = y + step; gy < y + h; gy += step)
    s += line(x, gy, x + w, gy, lineCol, 2, `opacity="${lineOp}"`);
  return s;
}
let _ambSeq = 0;
function amberScreen(cx, cy, r, dim = 1) {
  // Soft halo behind a figure, NOT a second lamp: small bright core, dim
  // peaks, long fade. Radius capped so the wash never spans the frame.
  // NOTE: each call gets a UNIQUE gradient id — duplicate ids made every
  // wash in a frame share the FIRST call's dim (v2 bug: the "dim" layers
  // all rendered at full brightness, which is why the circle dominated).
  r = Math.min(r, 640);
  const id = "amb" + (_ambSeq++);
  return `<defs><radialGradient id="${id}" cx="0.5" cy="0.42" r="0.58">` +
    `<stop offset="0" stop-color="${PAL.screenC}" stop-opacity="${0.78 * dim}"/>` +
    `<stop offset="0.14" stop-color="${PAL.screenM}" stop-opacity="${0.60 * dim}"/>` +
    `<stop offset="0.42" stop-color="${PAL.screenR}" stop-opacity="${0.38 * dim}"/>` +
    `<stop offset="0.72" stop-color="${PAL.screenE}" stop-opacity="${0.22 * dim}"/>` +
    `<stop offset="0.92" stop-color="${PAL.screenE}" stop-opacity="${0.06 * dim}"/>` +
    `<stop offset="1" stop-color="#0B0907" stop-opacity="0"/></radialGradient></defs>` +
    circ(cx, cy, r, `url(#${id})`);
}
function floorBand(y, fill) { return rect(0, y, W, H - y, 0, fill); }
/* barred door: panel + vertical bars + keyhole + ring handle */
function barredDoor(x, y, w, h, dim = 1) {
  let s = `<defs><linearGradient id="dr" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${PAL.door0}"/><stop offset="1" stop-color="${PAL.door1}"/></linearGradient></defs>` +
    rect(x, y, w, h, 4, "url(#dr)", `opacity="${dim}"`);
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const bx = x + (w * i) / (n + 1);
    s += rect(bx - 5, y + 10, 10, h - 20, 3, PAL.bar, `opacity="${0.85 * dim}"`);
  }
  s += rect(x + 8, y + h * 0.42, w - 16, 12, 4, PAL.bar, `opacity="${0.8 * dim}"`);
  return s;
}
function keyhole(cx, cy, r = 11) {
  return circ(cx, cy, r, "#050302") + rect(cx - 3, cy + 4, 6, 16, 2, "#050302");
}
/* oil lamp: silhouette body + flickering pale flame with glow */
function oilLamp(x, y, s, t, seed) {
  const L = lampAt(t, seed);
  const fl = L.intensity, fy = -78 + L.dy * 2;
  const fh = (30 + 5 * (fl - 1) * 8) * s;
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<defs><radialGradient id="lg"><stop offset="0" stop-color="${PAL.screenC}" stop-opacity="${(0.5 * fl).toFixed(3)}"/>` +
    `<stop offset="1" stop-color="${PAL.screenC}" stop-opacity="0"/></radialGradient></defs>` +
    circ(0, -70, 150, "url(#lg)") +
    rect(-30, -8, 60, 10, 3, PAL.sil) +
    rect(-4, -52, 8, 46, 2, PAL.sil) +
    ell(0, -60, 23, 15, PAL.sil) +
    path("M20,-66 L44,-76 L42,-70 L20,-60 Z", PAL.sil) +
    `<g opacity="${(0.92 + 0.08 * fl).toFixed(3)}">` +
    `<circle cx="0" cy="${fy}" r="13" fill="${PAL.glowEye}" opacity="0.35" filter="url(#blur4)"/>` +
    path(`M0,${fy - fh} C9,${fy - fh * 0.6} 9,${fy - fh * 0.2} 0,${fy} C-9,${fy - fh * 0.2} -9,${fy - fh * 0.6} 0,${fy - fh} Z`, PAL.glowEye) +
    `</g></g>`;
}
/* Complete human silhouette (v2: head, torso, TWO arms with hands, TWO legs
   with feet — no more robe/ghost blob). Local box: HEAD-TOP anchored,
   100 wide, 220 tall (head top at y=0, feet at y=220). Never draw a lone
   arm or a detached hand: every hand ends an arm that starts at a shoulder.
   opts: tilt, headTilt (deg), arm ('down'|'raise'|'point'|'pour'|'write'),
   eyes 0..1, flip, mouth 0..1 (0 = closed slit; omit = no mouth at all). */
function figure(x, y, s, o = {}) {
  const tilt = o.tilt || 0, headTilt = o.headTilt || 0, eyes = o.eyes || 0;
  const flip = o.flip ? -1 : 1;
  const arm = o.arm || "down";
  const mouth = (o.mouth === undefined) ? -1 : clamp(o.mouth, 0, 1);
  const armLine = (x1, y1, x2, y2) => line(x1, y1, x2, y2, PAL.sil, 10) + circ(x2, y2, 6.5, PAL.sil);
  let arms = "";
  if (arm === "down") arms = armLine(34, 52, 26, 132) + armLine(66, 52, 74, 132);
  else if (arm === "raise") arms = armLine(34, 52, 26, 132) + armLine(66, 52, 104, 28);
  else if (arm === "point") arms = armLine(34, 52, 26, 132) + armLine(66, 52, 110, 58);
  else if (arm === "pour") arms = armLine(34, 52, 26, 132) + armLine(66, 52, 136, -1); // hand lands ON the kettle handle (G21)
  else if (arm === "write") arms = armLine(66, 52, 74, 132) + armLine(34, 52, -40, 47);
  /* Draped sash (v3): a DIAGONAL band across the chest (left shoulder ->
     right hip) + a hanging end with a fold and a knot. The old version
     (straight chest band + straight strip) read as a white "1" at any
     distance. The hanging end is angled down-left and flared at the
     bottom — a straight vertical strip reads as a "1", cloth never hangs
     in a perfect bar. */
  const scarf = o.scarf
    ? path("M30,42 L46,38 L70,104 L56,112 Z", PAL.shroud, `opacity="0.92"`) +
      path("M56,106 L68,100 L54,154 L38,150 Z", PAL.shroud, `opacity="0.88"`) +
      path("M58,108 L64,104 L52,148 L46,146 Z", "#C4BCA8", `opacity="0.85"`) +
      ell(62, 108, 8, 6, PAL.shroud, `opacity="0.92"`)
    : "";
  const mouthSvg = mouth >= 0
    ? `<ellipse cx="50" cy="30" rx="6" ry="${(1.2 + 5 * mouth).toFixed(1)}" fill="${PAL.sub}" opacity="0.85"/>`
    : "";
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) rotate(${tilt} 50 200)">` +
    /* legs: two bars with a gap between them + feet (feet at y=220) */
    line(42, 118, 40, 206, PAL.sil, 11) + line(58, 118, 60, 206, PAL.sil, 11) +
    ell(38, 212, 12, 5, PAL.sil) + ell(62, 212, 12, 5, PAL.sil) +
    /* torso: shoulders -> waist -> hips (top meets the chin, no gap) */
    path("M32,40 C28,70 30,100 34,128 L66,128 C70,100 72,70 68,40 C60,34 40,34 32,40 Z", PAL.sil) +
    `<g transform="rotate(${headTilt} 50 20)">` +
    ell(50, 20, 14, 17, PAL.sil) + mouthSvg + `</g>` +
    scarf + arms +
    (eyes > 0 ? `<g opacity="${eyes.toFixed(2)}">` +
      ell(50, 18, 14, 5, PAL.glowEye, `opacity="0.30" filter="url(#blur4)"`) +
      circ(44, 18, 2.3, PAL.glowEye) +
      circ(56, 18, 2.3, PAL.glowEye) + `</g>` : "") +
    `</g>`;
}
/* Mouth open amount (0..1) for a dialogue line, driven by the real word
   timings in window.CUES: open inside each spoken word, closed between
   words and outside [s0, s1] (the quoted words only — the narration tag
   after the quote stays shut). */
function mouthOpen(t, s0, s1) {
  if (t < s0 || t > s1) return 0;
  const C = window.CUES;
  if (!C || !C.words) return 0.3;
  const w = C.words.find(w => t >= w.s && t < w.e);
  if (!w) return 0.08;
  const u = (t - w.s) / Math.max(0.05, w.e - w.s);
  return 0.15 + 0.85 * Math.sin(Math.PI * clamp(u, 0, 1));
}
/* birdcage silhouette */
function birdcage(x, y, s) {
  let s2 = `<g transform="translate(${x} ${y}) scale(${s})">`;
  s2 += rect(-52, -14, 104, 12, 4, PAL.sil) + rect(-34, -30, 68, 18, 4, PAL.sil);
  s2 += path("M-52,-14 L-52,120 L52,120 L52,-14 Z", "none", `stroke="${PAL.sil}" stroke-width="5" fill="none"`);
  for (let i = -40; i <= 40; i += 13) s2 += line(i, -14, i, 120, PAL.sil, 3);
  s2 += rect(-58, 118, 116, 10, 4, PAL.sil) + circ(0, -38, 6, PAL.sil);
  return s2 + `</g>`;
}
/* moonlight blind bars: horizontal pale strips, brighter near the top */
function blindBars(x, y, w, top, bottom, step = 46) {
  let s = "";
  for (let by = top; by < bottom; by += step) {
    const op = (0.28 - (by - top) / (bottom - top) * 0.16).toFixed(2);
    s += rect(x, by, w, 13, 2, PAL.moonBar, `opacity="${op}"`);
  }
  return s;
}
/* drifting dust motes (seeded, slow sine float) */
function dust(seed, n, x0, y0, x1, y1, t, col, rMax = 3.2) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const px = x0 + hash(seed + i * 3.1) * (x1 - x0) + 14 * Math.sin(t * 0.11 + i * 1.7);
    const py = y0 + hash(seed + i * 7.7) * (y1 - y0) + 9 * Math.sin(t * 0.07 + i * 2.3);
    const r = 1.2 + hash(seed + i * 5.3) * rMax;
    const op = (0.10 + 0.22 * hash(seed + i * 9.1)).toFixed(2);
    s += circ(px.toFixed(1), py.toFixed(1), r.toFixed(1), col, `opacity="${op}"`);
  }
  return s;
}
/* key silhouette, rotates around its bow (pivot at 0,0) */
function keyShape(angle) {
  return `<g transform="rotate(${angle.toFixed(1)})">` +
    circ(-16, 0, 13, PAL.sil, `fill="none" stroke="${PAL.sil}" stroke-width="7"`) +
    rect(0, -4, 74, 8, 3, PAL.sil) +
    rect(58, 4, 8, 16, 2, PAL.sil) + rect(70, 4, 8, 11, 2, PAL.sil) + `</g>`;
}

/* ---------- warung additions (project: bi1mp-siluet-horor / warung kopi) ---------- */
/* basket-weave wall (BEDAH-2: interior walls MUST be woven, period ~36px h / ~34px v @1080) */
function weaveWall(x, y, w, h, c0, c1, lineCol, lineOp = 0.13) {
  let s = `<defs><linearGradient id="wv${x}${y}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>` +
    rect(x, y, w, h, 0, `url(#wv${x}${y})`);
  const px = 36, py = 34;
  let row = 0;
  for (let gy = y + 10; gy < y + h - 10; gy += py, row++) {
    const off = (row % 2) * px / 2;
    for (let gx = x + 6 + off; gx < x + w - 22; gx += px)
      s += line(gx, gy, gx + 20, gy, lineCol, 2, `opacity="${lineOp}"`);
  }
  let col = 0;
  for (let gx = x + 10; gx < x + w - 10; gx += px, col++) {
    const off = (col % 2) * py / 2;
    for (let gy = y + 6 + off; gy < y + h - 20; gy += py)
      s += line(gx, gy, gx, gy + 18, lineCol, 2, `opacity="${(lineOp * 0.8).toFixed(3)}"`);
  }
  return s;
}
/* Seated figure + the chair it sits on (v3: TRUE seated pose — v2 kept full
   standing height with straight vertical legs, so it read as standing.
   A seated figure is SHORTER: head-to-floor ~77% of standing height.
   Thighs run FORWARD (horizontal, foreshortened in this frontal view)
   from hip to knee, shins drop VERTICALLY from knee to feet flat on the
   floor, buttocks ON the seat slab. Anchor: FEET on the floor — call as
   seatedFigure(x, floorY, s); the table top sits at chest height, i.e.
   tableY = floorY - 100*s. The chair is drawn in furniture tone
   (#1E1209) so it reads apart from the figure (#150C0B): backrest posts
   + top rail visible beside/above the torso, seat slab wider than the
   torso, front legs to the floor. Local box: head top y=0, seat
   y=100-112, feet y=170. opts: tilt, headTilt, arm
   ('down'|'cup'|'rest'), eyes 0..1, flip, mouth 0..1, scarf. */
function seatedFigure(x, floorY, s, o = {}) {
  const tilt = o.tilt || 0, headTilt = o.headTilt || 0, eyes = o.eyes || 0;
  const flip = o.flip ? -1 : 1;
  const arm = o.arm || "down";
  const mouth = (o.mouth === undefined) ? -1 : clamp(o.mouth, 0, 1);
  /* chair: backrest posts + top rail (beside/above the torso), seat slab
     (wider than the torso, under the buttocks), front legs to the floor. */
  const chair =
    rect(2, 30, 10, 72, 2, "#1E1209") + rect(88, 30, 10, 72, 2, "#1E1209") +
    rect(2, 28, 96, 10, 2, "#3A2415") +
    rect(0, 100, 100, 12, 2, "#1E1209") +
    rect(8, 112, 9, 58, 2, "#1E1209") +
    rect(83, 112, 9, 58, 2, "#1E1209");
  /* legs: thighs FORWARD (hip -> knee, foreshortened), knees as bumps,
     shins VERTICAL (knee -> floor), feet flat on the floor. */
  const legs =
    line(40, 100, 30, 122, PAL.sil, 12) + line(60, 100, 70, 122, PAL.sil, 12) +
    circ(30, 122, 8, PAL.sil) + circ(70, 122, 8, PAL.sil) +
    line(30, 122, 28, 164, PAL.sil, 10) + line(70, 122, 72, 164, PAL.sil, 10) +
    ell(26, 167, 12, 5, PAL.sil) + ell(74, 167, 12, 5, PAL.sil);
  const armLine = (x1, y1, x2, y2) => line(x1, y1, x2, y2, PAL.sil, 9) + circ(x2, y2, 6, PAL.sil);
  let arms = "";
  if (arm === "down") arms = armLine(36, 56, 24, 108) + armLine(64, 56, 76, 108);
  else if (arm === "cup") arms = armLine(36, 56, 24, 108) + armLine(64, 56, 88, 66);
  else if (arm === "rest") arms = armLine(36, 56, 26, 122) + armLine(64, 56, 74, 122);
  else if (arm === "restL") arms = armLine(36, 56, 26, 122); // left arm only, resting — the right arm is drawn as a scene overlay (e.g. sipping)
  const mouthSvg = mouth >= 0
    ? `<ellipse cx="50" cy="30" rx="6" ry="${(1.2 + 5 * mouth).toFixed(1)}" fill="${PAL.sub}" opacity="0.85"/>`
    : "";
  return `<g transform="translate(${x} ${floorY - 170 * s}) scale(${s * flip} ${s}) rotate(${tilt} 50 120)">` +
    chair + legs +
    path("M50,42 C60,42 66,50 67,62 C68,78 69,92 70,102 L30,102 C31,92 32,78 33,62 C34,50 40,42 50,42 Z", PAL.sil) +
    `<g transform="rotate(${headTilt} 50 20)">` + ell(50, 20, 15, 18, PAL.sil) + mouthSvg + `</g>` +
    arms +
    (o.scarf ? path("M28,66 C36,54 64,54 72,66 C68,76 60,80 50,80 C40,80 32,76 28,66 Z", PAL.shroud, `opacity="0.9"`) : "") +
    (eyes > 0 ? `<g opacity="${eyes.toFixed(2)}">` +
      ell(50, 20, 14, 5, PAL.glowEye, `opacity="0.30" filter="url(#blur4)"`) +
      circ(44, 20, 2.3, PAL.glowEye) + circ(56, 20, 2.3, PAL.glowEye) + `</g>` : "") +
    `</g>`;
}
/* coffee cup + saucer + animated steam wisps.
   A cup must ALWAYS rest on a visible surface: pass {surface:true} in
   close-ups with no table/counter (draws a wide table band under the cup);
   on a table/counter the existing furniture is the surface. Steam rises
   from the cup rim. Never attach a detached hand here. */
function cupSteam(x, y, s, t, seed, o = {}) {
  const w1 = 3 * Math.sin(t * 0.9 + seed), w2 = 2.5 * Math.sin(t * 0.7 + seed + 2);
  const surf = o.surface
    ? rect(-400, 28, 800, 320, 0, "#1E1209") + rect(-400, 28, 800, 8, 2, "#3A2415")
    : "";
  return `<g transform="translate(${x} ${y}) scale(${s})">` + surf +
    ell(0, 26, 46, 7, PAL.silDeep) +
    path("M-30,-6 L30,-6 L22,22 L-22,22 Z", PAL.sil) +
    rect(30, -2, 14, 12, 5, "none", `stroke="${PAL.sil}" stroke-width="5" fill="none"`) +
    ell(0, -6, 28, 5, "#1E0F08") +
    path(`M-12,-14 C${(-12 + w1).toFixed(1)},-34 ${(-6 + w1).toFixed(1)},-44 -8,-62`, "none", `stroke="${PAL.glowEye}" stroke-width="3" fill="none" opacity="0.35"`) +
    path(`M8,-14 C${(8 + w2).toFixed(1)},-32 ${(12 + w2).toFixed(1)},-44 10,-58`, "none", `stroke="${PAL.glowEye}" stroke-width="3" fill="none" opacity="0.30"`) +
    `</g>`;
}
/* wall clock (BEDAH-2): round face #7A471C, dots not numbers, hands at 9:00, pendulum below in glass panel. Stopped = pendulum still. */
function wallClock(x, y, r) {
  let s = `<g transform="translate(${x} ${y})">`;
  s += circ(0, 0, r, "#7A471C");
  s += circ(0, 0, r, "none", `stroke="${PAL.silDeep}" stroke-width="6" fill="none"`);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    s += circ((Math.sin(a) * (r - 16)).toFixed(1), (-Math.cos(a) * (r - 16)).toFixed(1), 5, PAL.silDeep);
  }
  s += line(0, 0, -r * 0.55, 0, PAL.silDeep, 8);
  s += line(0, 0, 0, -r * 0.8, PAL.silDeep, 6);
  s += circ(0, 0, 8, PAL.silDeep);
  const ph = r * 1.1;
  s += rect(-r * 0.5, r * 0.9, r, ph, 4, "#2A1A0E", `stroke="${PAL.silDeep}" stroke-width="4"`);
  s += rect(-r * 0.34, r * 1.0, r * 0.68, ph * 0.8, 3, "#C9BFA8", `opacity="0.18"`);
  s += line(0, r * 0.95, 0, r * 1.55, PAL.silDeep, 5);
  s += circ(0, r * 1.65, r * 0.22, "#B08A4A");
  return s + `</g>`;
}
/* Interior door with the small wall clock above it (motif: the clock is
   introduced SMALL in the wide shots, then pushed-in as a close-up).
   The clock's pendulum box ends just above the door top. */
function doorWithClock(x, doorTop, doorW, doorH, clockR) {
  const cx = x + doorW / 2;
  const cy = doorTop - clockR * 2 - 14;
  return amberScreen(cx, cy, clockR * 3.2, 0.4) +
    wallClock(cx, cy, clockR) +
    barredDoor(x, doorTop, doorW, doorH, 1.0);
}
/* open book. rows: [{t, size, hot}] or null (wavy line). detail=true renders readable text. */
function bookOpen(x, y, w, h, o = {}) {
  const detail = o.detail || false;
  const rowsL = o.rowsL || [], rowsR = o.rowsR || [];
  let s = `<g transform="translate(${x} ${y})">`;
  s += rect(-8, -6, w + 16, h + 14, 6, "#0B0705");
  s += path(`M0,0 L${w / 2},0 L${w / 2},${h} L0,${h} Z`, "#D8D2C4");
  s += path(`M${w / 2},0 L${w},0 L${w},${h} L${w / 2},${h} Z`, "#CFC8B4");
  s += line(w / 2, 0, w / 2, h, "#8A7F58", 3);
  const wavy = (x0, y0, len) => {
    let d = `M${x0},${y0} `;
    for (let i = 0; i < Math.max(2, Math.floor(len / 24)); i++) d += `q 12,-5 24,0 `;
    return `<path d="${d}" fill="none" stroke="#6B5B45" stroke-width="3" opacity="0.7"/>`;
  };
  rowsL.forEach((r, i) => {
    const ry = 64 + i * 64;
    if (r && detail) s += txt(w / 4, ry, r.t, r.size || 30, "#150C0B", `${FONT} font-weight="600"`);
    else s += wavy(28, ry - 8, w / 2 - 56);
  });
  rowsR.forEach((r, i) => {
    const ry = 64 + i * 64;
    if (r && detail) {
      const col = r.hot ? "#7A1F1F" : "#150C0B";
      s += txt(w * 0.75, ry, r.t, r.size || 30, col, `${FONT} font-weight="${r.hot ? 700 : 600}"`);
      if (r.hot) s += `<ellipse cx="${w * 0.75}" cy="${ry - 12}" rx="${w * 0.24}" ry="36" fill="none" stroke="#7A1F1F" stroke-width="3" opacity="0.85"/>`;
    } else s += wavy(w / 2 + 28, ry - 8, w / 2 - 56);
  });
  return s + `</g>`;
}
/* small radio with antenna */
function radioBox(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    rect(-52, -34, 104, 68, 6, PAL.sil) +
    circ(-24, 0, 18, "#1E0F08", `stroke="#3A2415" stroke-width="3"`) +
    rect(6, -18, 36, 10, 2, "#3A2415") + rect(6, -2, 36, 10, 2, "#3A2415") + rect(6, 14, 36, 10, 2, "#3A2415") +
    line(30, -34, 62, -78, PAL.sil, 4) + circ(62, -78, 4, PAL.sil) +
    `</g>`;
}
/* kettle / teapot silhouette */
function kettle(x, y, s, tilt) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${tilt || 0})">` +
    path("M-34,0 C-40,-26 -26,-44 0,-44 C26,-44 40,-26 34,0 Z", PAL.sil) +
    path("M-34,-8 L-58,-26 L-52,-16 L-36,2 Z", PAL.sil) +
    path("M34,-20 C52,-30 52,-6 34,2", "none", `stroke="${PAL.sil}" stroke-width="7" fill="none"`) +
    rect(-8, -52, 16, 10, 3, PAL.sil) +
    `</g>`;
}
/* thin pouring stream, slight wobble */
function pourStream(x0, y0, x1, y1, t) {
  const wob = 3 * Math.sin(t * 9);
  return `<path d="M${x0},${y0} Q${((x0 + x1) / 2 + wob).toFixed(1)},${((y0 + y1) / 2).toFixed(1)} ${x1},${y1}" fill="none" stroke="${PAL.glowEye}" stroke-width="4" opacity="0.75"/>`;
}
/* giant blurred shadow of a figure on the wall (BEDAH-2: 2-3x the figure) */
function giantShadow(x, y, s, op) {
  return `<g opacity="${op || 0.5}" filter="url(#blur12)">${figure(x, y, s, {})}</g>`;
}

/* ---------- text ---------- */
function titleBlock(title) {
  return txt(540, 118, title, 34, PAL.gold,
    `${FONT} font-weight="600" letter-spacing="8" opacity="0.92"`);
}
function subtitle(lines, op, opts = {}) {
  if (!lines || op <= 0) return "";
  const color = opts.color || PAL.sub;
  const label = opts.label || null;
  let s = `<g opacity="${op.toFixed(3)}" ${FONT} font-weight="400">`;
  const ys = lines.length === 1 ? [1452] : [1418, 1484];
  if (label) {
    const ly = lines.length === 1 ? 1404 : 1370;
    s += txt(540, ly, label, 22, PAL.gold, `${FONT} font-weight="600" letter-spacing="3" opacity="0.95"`);
  }
  lines.forEach((ln, i) => {
    s += txt(540, ys[i], ln, 46, color,
      `style="paint-order:stroke" stroke="#00000066" stroke-width="5" stroke-linejoin="round"`);
  });
  return s + "</g>";
}
function chunkAt(chunks, t) {
  for (const c of chunks) if (t >= c.s && t < c.e) return c;
  return null;
}

/* ---------- defs shared by every frame ---------- */
const DEFS = `<defs>
<filter id="blur4" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="blur12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
</defs>`;

function openSvg() {
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
}
