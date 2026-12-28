/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
/* engine.js — helpers for bi1mp-papercraft (skill2) renderer.
   Flat 2D paper-craft, world space 1080x1920, NO camera system: every scene
   is a flat paper composition. Screen-space: caption card (paper label +
   yellow tape, y~1405). Transitions: torn paper sheet rising from bottom.
   rect(x,y,w,h,r,fill) is ALWAYS 6 args (skill rule). */
const W = 1080, H = 1920, FPS = 30;
const CUES = window.CUES;

/* palette (skill) */
const SKY = "#78C6F0", SKY2 = "#A8DCF6", CORAL = "#FF6B5E", SUN = "#FFC93C",
  NAVY = "#24365C", CREAM = "#FFF4DC", GREEN = "#58B98A", DROP = "#4FA3E0",
  PAPER = "#FFFDF6", TAPE = "#FFD54A", INK = "#151618", SKIN = "#FFD9B0",
  HAIR = "#4A3226", ROACH = "#7A5233", ROACH_D = "#5E3D24", NIGHT = "#1B2A4A";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeInOutCubic = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
const easeOutBack = p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* stop-motion jitter, 10 fps */
const jit = (F, seed, amp = 2) => (hash(Math.floor(F / 3), seed) - 0.5) * 2 * amp;

let _mc = null;
function measure(txt, px, weight, family) {
  if (!_mc) _mc = document.createElement("canvas").getContext("2d");
  _mc.font = `${weight || 800} ${px}px ${family || "Poppins"}`;
  return _mc.measureText(txt).width;
}

/* --- SVG primitives --- */
const R = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 0.1).toFixed(1)}" height="${Math.max(h, 0.1).toFixed(1)}" rx="${r}" fill="${fill}" ${extra}/>`;
const C = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.max(r, 0.03).toFixed(1)}" fill="${fill}" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = "") =>
  `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.max(rx, 0.03).toFixed(1)}" ry="${Math.max(ry, 0.03).toFixed(1)}" fill="${fill}" ${extra}/>`;
const P = (pts, fill, extra = "") => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const LN = (x1, y1, x2, y2, stroke, w, extra = "") =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const PATH = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const SP = (d, color, w, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const TX = (x, y, txt, px, fill, weight = 800, anchor = "start", family = "Poppins", extra = "") =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${family}" font-size="${px}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve" ${extra}>${esc(txt)}</text>`;
const SW = w => `stroke="${INK}" stroke-width="${w}"`;
const SH = `filter="url(#SH)"`;

/* --- paper label card (cream) + yellow tape strip on top --- */
function paperLabel(cx, cy, w, h, tapeW = 150) {
  return R(cx - w / 2, cy - h / 2, w, h, 26, PAPER, SH) +
    P(`${cx - tapeW / 2},${cy - h / 2 - 14} ${cx + tapeW / 2},${cy - h / 2 - 14} ${cx + tapeW / 2 - 14},${cy - h / 2 + 26} ${cx - tapeW / 2 + 14},${cy - h / 2 + 26}`, TAPE);
}
/* --- yellow pill badge --- */
function badge(cx, cy, txt, px = 34) {
  const w = measure(txt, px, 800) + 44;
  return R(cx - w / 2, cy - 30, w, 60, 30, SUN, SW(2.5)) +
    TX(cx, cy + 12, txt, px, INK, 800, "middle");
}

/* --- sky / clouds / sun / moon --- */
function cloud(x, y, s, face = false) {
  let g = `<g ${SH}>` +
    E(x, y, 110 * s, 52 * s, "#FFFFFF") +
    E(x - 78 * s, y + 12 * s, 70 * s, 44 * s, "#FFFFFF") +
    E(x + 82 * s, y + 12 * s, 72 * s, 44 * s, "#FFFFFF") +
    R(x - 130 * s, y - 6 * s, 260 * s, 58 * s, 29, "#FFFFFF") + `</g>`;
  if (face) {
    g += C(x - 30 * s, y - 4 * s, 7 * s, NAVY) + C(x + 30 * s, y - 4 * s, 7 * s, NAVY) +
      SP(`M ${x - 18 * s} ${y + 22 * s} Q ${x} ${y + 34 * s} ${x + 18 * s} ${y + 22 * s}`, NAVY, 5 * s);
  }
  return g;
}
function sun(x, y, r = 90) {
  let rays = "";
  for (let a = 0; a < 360; a += 45) {
    const x1 = x + Math.cos(a * Math.PI / 180) * (r + 20), y1 = y + Math.sin(a * Math.PI / 180) * (r + 20);
    const x2 = x + Math.cos(a * Math.PI / 180) * (r + 62), y2 = y + Math.sin(a * Math.PI / 180) * (r + 62);
    rays += LN(x1, y1, x2, y2, SUN, 14);
  }
  return rays + C(x, y, r, SUN, SH) +
    C(x - 30, y - 12, 8, NAVY) + C(x + 30, y - 12, 8, NAVY) +
    SP(`M ${x - 22} ${y + 22} Q ${x} ${y + 40} ${x + 22} ${y + 22}`, NAVY, 6);
}
function moon(x, y, r = 70) {
  return C(x, y, r, "#FFE9A8", SH) + C(x + r * 0.45, y - r * 0.25, r * 0.82, NIGHT) +
    C(x - 18, y + 8, 6, "#E8C86A") + C(x + 12, y - 22, 4, "#E8C86A");
}
function stars(n, seed, yMax = 500) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = hash(i, seed) * 1080, y = hash(i, seed + 1) * yMax + 30, r = 3 + hash(i, seed + 2) * 4;
    s += C(x, y, r, "#FFE45C");
  }
  return s;
}
/* hills that MUST reach y=1920 (skill rule) */
function hills(c1 = GREEN, c2 = "#4CAF7D") {
  return PATH(`M 0 1560 Q 270 1420 540 1560 T 1080 1560 L 1080 1920 L 0 1920 Z`, c1) +
    PATH(`M 0 1700 Q 360 1580 720 1700 T 1080 1700 L 1080 1920 L 0 1920 Z`, c2);
}
/* indoor bathroom: tiled wall + floor, baseboard at 724 */
function bathroom(wall = "#D6ECF7", floor = "#EFEAE0") {
  let s = R(0, 0, 1080, 724, 0, wall);
  for (let y = 120; y < 720; y += 120) s += LN(0, y, 1080, y, "rgba(255,255,255,0.55)", 3);
  for (let x = 180; x < 1080; x += 180) s += LN(x, 0, x, 720, "rgba(255,255,255,0.45)", 3);
  s += R(0, 700, 1080, 26, 0, "#C9D8DE");
  s += R(0, 726, 1080, 1194, 0, floor);
  for (let y = 856; y < 1920; y += 130) s += LN(0, y, 1080, y, "#E0DAD0", 2);
  for (let x = 150; x < 1080; x += 150) s += LN(x, 726, x, 1920, "#E3DED4", 2);
  return s;
}

/* --- paper kid. (x,y) = head center. Returns {svg, hand:{x,y}|null, armAngle}.
   arm: 'down'|'point'|'run'|'hold'|'scared'; look: 'normal'|'worried'|'scream'|'happy'|'sleep'|'proud' */
function kid(x, y, s, o = {}) {
  const arm = o.arm || "down", look = o.look || "normal", T = o.T || 0, F = o.F || 0;
  const jx = jit(F, 11, 2), jy = jit(F, 12, 2);
  let g = "";
  /* legs */
  const runSwing = arm === "run" ? Math.sin(T * 9) * 26 * s : 0;
  g += R(x - 52 * s + jx, y + 300 * s + runSwing, 40 * s, 150 * s, 16, NAVY, SH);
  g += R(x + 12 * s + jx, y + 300 * s - runSwing, 40 * s, 150 * s, 16, NAVY, SH);
  /* body */
  g += R(x - 88 * s + jx, y + 100 * s, 176 * s, 215 * s, 42, CORAL, SH);
  g += C(x + jx, y + 205 * s, 12 * s, "#FFFFFF") + C(x + jx, y + 245 * s, 12 * s, "#FFFFFF");
  /* arms */
  let hand = null, armAngle = 0;
  const shL = [x - 78 * s + jx, y + 140 * s], shR = [x + 78 * s + jx, y + 140 * s];
  if (arm === "down") {
    g += LN(shL[0], shL[1], x - 96 * s + jx, y + 268 * s, SKIN, 46 * s);
    g += LN(shR[0], shR[1], x + 96 * s + jx, y + 268 * s, SKIN, 46 * s);
    g += C(x - 96 * s + jx, y + 272 * s, 26 * s, SKIN) + C(x + 96 * s + jx, y + 272 * s, 26 * s, SKIN);
  } else if (arm === "point") {
    g += LN(shL[0], shL[1], x - 96 * s + jx, y + 268 * s, SKIN, 46 * s);
    g += C(x - 96 * s + jx, y + 272 * s, 26 * s, SKIN);
    g += LN(shR[0], shR[1], x + 205 * s, y + 130 * s, SKIN, 46 * s);
    g += C(x + 208 * s, y + 130 * s, 26 * s, SKIN);
  } else if (arm === "run") {
    const sw = Math.sin(T * 9) * 30 * s;
    g += LN(shL[0], shL[1], x - 130 * s + sw, y + 200 * s, SKIN, 46 * s);
    g += LN(shR[0], shR[1], x + 130 * s - sw, y + 200 * s, SKIN, 46 * s);
    g += C(x - 132 * s + sw, y + 202 * s, 26 * s, SKIN) + C(x + 132 * s - sw, y + 202 * s, 26 * s, SKIN);
  } else if (arm === "scared") {
    g += LN(shL[0], shL[1], x - 96 * s + jx, y + 268 * s, SKIN, 46 * s);
    g += C(x - 96 * s + jx, y + 272 * s, 26 * s, SKIN);
    g += LN(shR[0], shR[1], x + 60 * s + jx, y - 30 * s, SKIN, 46 * s);
    g += C(x + 62 * s + jx, y - 34 * s, 26 * s, SKIN);
  } else if (arm === "hold") {
    /* right arm raised forward to chest; hand anchor returned, hand itself
       is drawn by the scene AFTER the product (grip reads). */
    g += LN(shL[0], shL[1], x - 96 * s + jx, y + 268 * s, SKIN, 46 * s);
    g += C(x - 96 * s + jx, y + 272 * s, 26 * s, SKIN);
    const hx = x + 215 * s + jx, hy = y + 205 * s + jy;
    g += LN(shR[0], shR[1], hx, hy, SKIN, 46 * s);
    hand = { x: hx, y: hy };
    armAngle = Math.atan2(hy - shR[1], hx - shR[0]) * 180 / Math.PI;
  }
  /* head */
  g += C(x + jx, y + jy, 95 * s, SKIN, SH);
  g += PATH(`M ${x - 95 * s + jx} ${y - 10 * s + jy} A ${95 * s} ${95 * s} 0 0 1 ${x + 95 * s + jx} ${y - 10 * s + jy} L ${x + 95 * s + jx} ${y - 42 * s + jy} A ${95 * s} ${95 * s} 0 0 0 ${x - 95 * s + jx} ${y - 42 * s + jy} Z`, HAIR);
  g += C(x - 88 * s + jx, y - 62 * s + jy, 16 * s, HAIR);
  /* face */
  const ex = 34 * s, ey = -2 * s;
  if (look === "worried") {
    g += SP(`M ${x - ex - 12 * s + jx} ${y + ey - 8 * s + jy} Q ${x - ex + jx} ${y + ey - 20 * s + jy} ${x - ex + 12 * s + jx} ${y + ey - 8 * s + jy}`, NAVY, 6 * s);
    g += SP(`M ${x + ex - 12 * s + jx} ${y + ey - 8 * s + jy} Q ${x + ex + jx} ${y + ey - 20 * s + jy} ${x + ex + 12 * s + jx} ${y + ey - 8 * s + jy}`, NAVY, 6 * s);
    g += SP(`M ${x - 22 * s + jx} ${y + 52 * s + jy} Q ${x + jx} ${y + 34 * s + jy} ${x + 22 * s + jx} ${y + 52 * s + jy}`, NAVY, 6 * s);
  } else if (look === "scream") {
    g += C(x - ex + jx, y + ey + jy, 11 * s, NAVY) + C(x + ex + jx, y + ey + jy, 11 * s, NAVY);
    g += E(x + jx, y + 48 * s + jy, 26 * s, 32 * s, "#7A2E2E", SW(3));
  } else if (look === "happy" || look === "proud") {
    g += C(x - ex + jx, y + ey + jy, 10 * s, NAVY) + C(x + ex + jx, y + ey + jy, 10 * s, NAVY);
    g += SP(`M ${x - 30 * s + jx} ${y + 30 * s + jy} Q ${x + jx} ${y + 66 * s + jy} ${x + 30 * s + jx} ${y + 30 * s + jy}`, NAVY, 7 * s);
    if (look === "proud") g += C(x - 62 * s + jx, y + 18 * s + jy, 10 * s, "#FF9DB0") + C(x + 62 * s + jx, y + 18 * s + jy, 10 * s, "#FF9DB0");
  } else if (look === "sleep") {
    g += SP(`M ${x - ex - 12 * s + jx} ${y + ey + jy} Q ${x - ex + jx} ${y + ey + 10 * s + jy} ${x - ex + 12 * s + jx} ${y + ey + jy}`, NAVY, 6 * s);
    g += SP(`M ${x + ex - 12 * s + jx} ${y + ey + jy} Q ${x + ex + jx} ${y + ey + 10 * s + jy} ${x + ex + 12 * s + jx} ${y + ey + jy}`, NAVY, 6 * s);
    g += SP(`M ${x - 14 * s + jx} ${y + 44 * s + jy} Q ${x + jx} ${y + 54 * s + jy} ${x + 14 * s + jx} ${y + 44 * s + jy}`, NAVY, 6 * s);
  } else {
    g += C(x - ex + jx, y + ey + jy, 10 * s, NAVY) + C(x + ex + jx, y + ey + jy, 10 * s, NAVY);
    g += SP(`M ${x - 22 * s + jx} ${y + 34 * s + jy} Q ${x + jx} ${y + 52 * s + jy} ${x + 22 * s + jx} ${y + 34 * s + jy}`, NAVY, 6 * s);
  }
  return { svg: g, hand, armAngle };
}
/* fingers drawn OVER a held product: 3 strips across its edge = grip */
function fingers(x, y, s = 1, rot = 0) {
  const w = 120 * s, h = 30 * s, gap = 40 * s;
  let g = `<g transform="rotate(${rot} ${x} ${y})">`;
  for (let i = 0; i < 3; i++) {
    g += R(x - w / 2, y + i * gap - h / 2, w, h, h / 2, SKIN, `stroke="#E8B98F" stroke-width="3"`);
  }
  return g + `</g>`;
}

/* --- flat paper cockroach, facing +x, body center (0,0). s=scale.
   state: 'walk'|'fly'|'panic'|'eat'|'dead'. dead -> on its back, X eyes. --- */
function roach(x, y, s, rot, T, state = "walk", phase = 0) {
  const dead = state === "dead";
  const wig = (i, side) => dead ? 0 : Math.sin(T * (state === "panic" ? 14 : 7) + i * 1.3 + side * 2 + phase) * 7;
  let legs = "";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bx = -60 + i * 58, by = side * 28;
      const kx = bx - 18, ky = by + side * (dead ? -52 : 52);
      const fx = bx - 42 + wig(i, side), fy = by + side * (dead ? -82 : 82);
      legs += SP(`M ${bx} ${by} L ${kx} ${ky} L ${fx} ${fy}`, "#3E2A18", 7);
    }
  }
  const body = E(0, 0, 105, 46, ROACH, SW(3)) +
    SP("M -92 -6 Q 0 -42 88 -4", "#4A2E1C", 3) +
    SP("M -92 10 Q 0 -22 88 12", "#4A2E1C", 3) +
    SP("M -40 -38 Q -20 0 -40 38", "#5E3D24", 3) +
    SP("M 10 -42 Q 30 0 10 42", "#5E3D24", 3) +
    SP("M -70 -28 L 40 -34", "rgba(255,255,255,0.35)", 4);
  const antSway = dead ? 0 : Math.sin(T * 3 + phase) * 7;
  const eye = dead
    ? SP("M 114 -22 L 130 -6 M 130 -22 L 114 -6", "#FFFFFF", 4) + SP("M 114 0 L 130 16 M 130 0 L 114 16", "#FFFFFF", 4)
    : C(122, -14, 6, "#FFFFFF") + C(124, -14, 3, INK) + C(122, 7, 6, "#FFFFFF") + C(124, 7, 3, INK);
  const head = C(112, -4, 32, ROACH_D, SW(3)) + eye +
    SP(`M 138 -16 Q 178 -44 ${196 + antSway} ${-30 + (dead ? 42 : 0)}`, "#3E2A18", 4) +
    SP(`M 138 8 Q 176 34 ${196 + antSway} ${30 + (dead ? 42 : 0)}`, "#3E2A18", 4);
  let wings = "";
  if (state === "fly") {
    const flap = Math.sin(T * 22 + phase) * 0.5 + 0.6;
    wings = E(-10, -52, 95, 30 * flap + 8, "rgba(255,255,255,0.55)", SW(2)) +
      E(-10, 52, 95, 30 * flap + 8, "rgba(255,255,255,0.55)", SW(2));
  }
  const inner = wings + legs + body + head;
  const bob = state === "fly" ? Math.sin(T * 6 + phase) * 14 : 0;
  return `<g transform="translate(${x} ${y + bob}) rotate(${rot}) scale(${s})">${inner}</g>`;
}

/* --- spray can (red) with optional mist cone toward (tx,ty) --- */
function sprayCan(x, y, s, rot, T, spraying, tx, ty) {
  let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
  g += R(-42, -150, 84, 260, 18, "#D93A2B", SW(3) + " " + SH);
  g += R(-42, -60, 84, 70, 0, "#FFFFFF");
  g += TX(0, -8, "SPRAY", 30, "#D93A2B", 800, "middle");
  g += R(-20, -186, 40, 40, 8, "#8C1F14", SW(3));
  g += R(-8, -200, 16, 18, 4, "#3A3A3A");
  g += `</g>`;
  if (spraying) {
    const mist = [];
    for (let i = 0; i < 14; i++) {
      const p = i / 14, mx = lerp(x, tx, p) + (hash(i, 3) - 0.5) * 60 * p,
        my = lerp(y - 200 * s, ty, p) + (hash(i, 4) - 0.5) * 60 * p;
      mist.push(C(mx, my, (6 + p * 16) * (0.7 + 0.3 * Math.sin(T * 20 + i)), `rgba(255,255,255,${(0.55 * (1 - p)).toFixed(2)})`));
    }
    g += mist.join("");
  }
  return g;
}

/* --- floor drain: dark grate ellipse --- */
function drain(x, y, rx = 130, ry = 34) {
  let s = E(x, y, rx, ry, "#3A3A3A", SH);
  for (let i = -3; i <= 3; i++) s += LN(x + i * 30, y - ry * 0.7, x + i * 30, y + ry * 0.7, "#6B6B6B", 6);
  return s + E(x, y, rx, ry, "none", `fill="none" stroke="#151618" stroke-width="4"`);
}

/* --- comic starburst sticker (skill3 pattern, paper palette) --- */
function sticker(x, y, txt, t0, T, rot = -8) {
  const age = T - t0;
  if (age < 0 || age > 1.1) return "";
  const p = easeOutBack(clamp(age / 0.2, 0, 1));
  const fade = age > 0.85 ? clamp((1.1 - age) / 0.25, 0, 1) : 1;
  const r0 = Math.max(90, measure(txt, 58, 900) / 2 + 70);
  let pts = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = i % 2 === 0 ? r0 : r0 * 0.78;
    pts += `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)} `;
  }
  return `<g opacity="${(p * fade).toFixed(2)}" transform="translate(${x},${y}) rotate(${rot}) scale(${Math.max(p, 0.01)}) translate(${-x},${-y})">` +
    P(pts, "#F3D44A", SW(4)) + TX(x, y + 22, txt, 58, INK, 900, "middle") + `</g>`;
}

/* --- caption: paper label card + yellow tape, active word highlighted --- */
function caption(T) {
  const ch = CUES.chunks.find(c => T >= c.s && T < c.e);
  if (!ch) return "";
  let s = "";
  let cursor = 0;
  const lineWidths = ch.lines.map((line, li) => {
    const wordsInLine = line.split(" ");
    const ws = ch.words.slice(cursor, cursor + wordsInLine.length);
    cursor += wordsInLine.length;
    return ws.reduce((a, w) => a + measure(w.w, 46, 800), 0) + (ws.length - 1) * 14;
  });
  const cardW = Math.max(...lineWidths) + 56;
  const cardH = 62 + (ch.lines.length - 1) * 78 + 28;
  s += paperLabel(540, 1405, cardW, cardH);
  cursor = 0;
  ch.lines.forEach((line, li) => {
    const y = 1405 + li * 78 + (ch.lines.length === 1 ? 0 : -39);
    const wordsInLine = line.split(" ");
    const lineWords = ch.words.slice(cursor, cursor + wordsInLine.length);
    cursor += wordsInLine.length;
    const widths = lineWords.map(w => measure(w.w, 46, 800));
    const total = widths.reduce((a, b) => a + b, 0) + (lineWords.length - 1) * 14;
    let x = 540 - total / 2;
    lineWords.forEach((w, i) => {
      const active = T >= w.s && T < w.e;
      if (active) s += R(x - 7, y - 40, widths[i] + 14, 56, 10, TAPE);
      s += TX(x, y + 6, w.w, 46, active ? INK : NAVY, 800, "start");
      x += widths[i] + 14;
    });
  });
  return s;
}
