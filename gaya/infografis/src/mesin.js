/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
/* engine.js — helpers untuk bi1mp-infografis (skill4) renderer.
   DITULIS BARU untuk paket ini dari resep di SKILL.md: tidak ada engine
   infografis yang pernah dibangun sebelumnya (semua build lama bernama
   "skill4" ternyata engine paper-craft). Flat modern 9:16, 1080x1920.
   Setiap adegan: 1 fokus besar (>=40% lebar), 1-2 pendukung, maks ~15 elemen.
   Mode gaya per grup dibaca dari scenes.js: GROUP_MODE = {id: 'TERANG'|'A'..'F'},
   GROUP_BG = {id: '#hex'} untuk latar per adegan (mode B/C),
   GROUP_TRANS = {id: 'slide'|'wipe'|'carousel'}.
   rect(x,y,w,h,r,fill) WAJIB 6 argumen. Semua keacakan pakai seed (hash),
   jangan Math.random per frame. */
const W = 1080, H = 1920, FPS = 30;
const CUES = window.CUES;

/* --- mode gaya & palet (SKILL.md) --- */
const MODES = {
  TERANG: { bg: "#F3F5FA", surface: "#FFFFFF", surface2: "#E9EDF3", grid: "#DCE1EA",
            accent: "#FF5A5F", text: "#14213D", muted: "#5C6B85", capBg: "#FFFFFF",
            capActive: "#FF5A5F", capActiveText: "#FFFFFF", font: "Poppins" },
  A: { bg: "#0C0C0C", surface: "#1C1C1C", surface2: "#262626", grid: "#343434",
       accent: "#A8D8BC", text: "#F2F2F2", muted: "#8A8A8A", capBg: "#1C1C1C",
       capActive: "#A8D8BC", capActiveText: "#111111", font: "Inter" },
  B: { bg: "#F4CC74", surface: "#FCF4DC", surface2: "#EE9F4A", grid: "#5A3A1E",
       accent: "#EE9F4A", text: "#111111", muted: "#5A3A1E", capBg: "#FCF4DC",
       capActive: "#EE9F4A", capActiveText: "#111111", font: "Poppins" },
  C: { bg: "#B4AC3C", surface: "#14341C", surface2: "#5C143C", grid: "#FCFCFC",
       accent: "#FCFCFC", text: "#FCFCFC", muted: "#E8E4C8", capBg: "#14341C",
       capActive: "#B4AC3C", capActiveText: "#14341C", font: "Poppins" },
  D: { bg: "#0C0C0F", surface: "#0F0F18", surface2: "#3A3170", grid: "#3A3170",
       accent: "#7B5CE0", text: "#E8E6F2", muted: "#9A96B5", capBg: "#0F0F18",
       capActive: "#7B5CE0", capActiveText: "#FFFFFF", font: "Poppins" },
  E: { bg: "#6414FC", surface: "#FFFFFF", surface2: "#340C7C", grid: "#C4B4EC",
       accent: "#340C7C", text: "#14102A", muted: "#5C6B85", capBg: "#FFFFFF",
       capActive: "#6414FC", capActiveText: "#FFFFFF", font: "Poppins" },
  F: { bg: "#FCFCFC", surface: "#D4F4F4", surface2: "#0CACB4", grid: "#0CACB4",
       accent: "#D8E64C", text: "#0CACB4", muted: "#5C6B85", capBg: "#FFFFFF",
       capActive: "#0CACB4", capActiveText: "#111111", font: "Poppins" },
};
const modeOf = gid => {
  const m = (typeof GROUP_MODE !== "undefined" && GROUP_MODE[gid]) || "TERANG";
  return MODES[m] || MODES.TERANG;
};
const modeName = gid => (typeof GROUP_MODE !== "undefined" && GROUP_MODE[gid]) || "TERANG";
const bgOf = gid => {
  if (typeof GROUP_BG !== "undefined" && GROUP_BG[gid]) return GROUP_BG[gid];
  return modeOf(gid).bg;
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeInOutCubic = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
const easeOutBack = p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtID = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
let _mc = null;
function measure(txt, px, weight, family) {
  if (!_mc) _mc = document.createElement("canvas").getContext("2d");
  _mc.font = `${weight || 800} ${px}px ${family || "Poppins"}`;
  return _mc.measureText(txt).width;
}

/* --- primitif SVG --- */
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
const SH4 = `filter="url(#SH4)"`;  /* bayangan kartu: dy=8 std=10 opacity .12 */

/* --- latar per mode (dipanggil awal tiap adegan) --- */
function bg(gid) {
  const m = modeOf(gid), name = modeName(gid), c = bgOf(gid);
  let s = R(0, 0, 1080, 1920, 0, c);
  if (name === "TERANG") {
    s += `<rect x="0" y="0" width="1080" height="1920" fill="url(#dots)"/>`;
  } else if (name === "A") {
    for (let x = 0; x <= 1080; x += 135) s += LN(x, 0, x, 1920, m.grid, 1);
    for (let y = 0; y <= 1920; y += 135) s += LN(0, y, 1080, y, m.grid, 1);
  } else if (name === "D") {
    s += `<rect x="0" y="0" width="1080" height="1920" fill="url(#glowD)"/>`;
  }
  return s;
}
function glowBg() { return `<rect x="0" y="0" width="1080" height="1920" fill="url(#glowD)"/>`; }

/* --- kartu (surface mode + bayangan lembut) --- */
function card(x, y, w, h, r, mode, extra = "") {
  return R(x, y, w, h, r, mode.surface, SH4 + " " + extra);
}
function cardAccent(x, y, w, h, r, accent) {
  return R(x, y, w, h, r, accent, SH4);
}

/* --- counter: angka menghitung naik 0 -> value (easeOutCubic 1.1 dtk) --- */
function counterVal(value, t, t0, dur = 1.1) {
  const p = easeOutCubic(clamp((t - t0) / dur, 0, 1));
  return Math.round(value * p);
}
function counterText(cx, cy, value, t, t0, px, fill, o = {}) {
  const v = counterVal(value, t, t0, o.dur || 1.1);
  const txt = (o.prefix || "") + fmtID(v) + (o.suffix || "");
  return TX(cx, cy, txt, px, fill, o.weight || 800, "middle", o.family || "Poppins");
}
/* --- rollingNumber: digit bergeser vertikal per karakter (stagger 0.05 dtk) --- */
function rollingNumber(cx, cy, value, t, t0, px, fill, o = {}) {
  const str = String(value);
  const widths = [...str].map(ch => measure(ch, px, o.weight || 800, o.family || "Poppins"));
  const total = widths.reduce((a, b) => a + b, 0);
  let x = cx - total / 2, s = "";
  [...str].forEach((ch, i) => {
    const p = easeOutCubic(clamp((t - t0 - i * 0.05) / 0.35, 0, 1));
    const dy = (1 - p) * 46;
    s += `<g opacity="${p.toFixed(2)}" transform="translate(0 ${dy.toFixed(1)})">` +
      TX(x, cy, ch, px, fill, o.weight || 800, "start", o.family || "Poppins") + `</g>`;
    x += widths[i];
  });
  return s;
}

/* --- barChart: batang tumbuh stagger 0.08 dtk --- */
function barChart(x, y, w, h, items, accent, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  const max = Math.max(...items.map(i => i.v), 1);
  const bw = (w - (items.length - 1) * 24) / items.length;
  let s = "";
  items.forEach((it, i) => {
    const p = easeOutCubic(clamp((t - t0 - i * 0.08) / 0.45, 0, 1));
    const bh = Math.max((it.v / max) * (h - 90) * p, 0.1);
    const bx = x + i * (bw + 24);
    const col = it.accent || accent;
    s += R(bx, y + (h - 90) - bh, bw, bh, 10, col);
    if (p > 0.85) s += TX(bx + bw / 2, y + (h - 90) - bh - 16, fmtID(it.v), 34, m.text, 800, "middle");
    s += TX(bx + bw / 2, y + h - 40, it.label, 30, m.muted, 600, "middle");
  });
  s += LN(x, y + h - 90, x + w, y + h - 90, m.muted, 3);
  return s;
}

/* --- donutChart: cincin proporsi (stroke-dasharray) --- */
function donutChart(cx, cy, r, frac, accent, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  const circ = 2 * Math.PI * r;
  const p = easeOutCubic(clamp((t - t0) / 1.0, 0, 1));
  const shown = frac * p;
  return C(cx, cy, r, "none", `fill="none" stroke="${o.track || m.surface2}" stroke-width="${o.sw || 46}"`) +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${accent}" stroke-width="${o.sw || 46}" stroke-linecap="round" stroke-dasharray="${(shown * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`;
}

/* --- pictogram: grid ikon orang, menyala satu-satu --- */
function pictogram(cx, cy, n, total, accent, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  const cols = o.cols || 5, gap = o.gap || 96, s = o.s || 1;
  const rows = Math.ceil(total / cols);
  const w = (cols - 1) * gap, h = (rows - 1) * gap;
  let out = "";
  for (let i = 0; i < total; i++) {
    const lit = i < n && t >= t0 + i * 0.15;
    const px = cx - w / 2 + (i % cols) * gap, py = cy - h / 2 + Math.floor(i / cols) * gap;
    const col = lit ? accent : m.surface2;
    const pop = lit ? easeOutBack(clamp((t - (t0 + i * 0.15)) / 0.25, 0, 1)) : 1;
    out += `<g transform="translate(${px} ${py}) scale(${(s * Math.max(pop, 0.01)).toFixed(2)})">` +
      C(0, -16, 15, col) +
      PATH(`M -22 34 Q -20 2 0 0 Q 20 2 22 34 Z`, col) + `</g>`;
  }
  return out;
}

/* --- trendLineDraw: garis digambar mengikuti progress (pathLength=1) --- */
function trendLine(points, x, y, w, h, drawT, accent, o = {}) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const px = v => x + ((v - x0) / ((x1 - x0) || 1)) * w;
  const py = v => y + h - ((v - y0) / ((y1 - y0) || 1)) * h;
  const pts = points.map(p => [px(p[0]), py(p[1])]);
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [cx0, cy0] = pts[i - 1], [cx1, cy1] = pts[i];
    d += ` L ${cx1.toFixed(1)} ${cy1.toFixed(1)}`;
  }
  const endX = lerp(pts[0][0], pts[pts.length - 1][0], drawT);
  let s = "";
  for (let i = 0; i < pts.length; i++) {
    const f = i / (pts.length - 1);
    if (f <= drawT) s += LN(pts[i][0], pts[i][1], pts[i][0], y + h, accent, 2, `opacity="0.18"`);
  }
  s += `<path d="${d}" fill="none" stroke="${accent}" stroke-width="${o.sw || 7}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - clamp(drawT, 0, 1)).toFixed(3)}"/>`;
  if (drawT > 0.02) {
    const ex = pts[pts.length - 1][0] * drawT + pts[0][0] * (1 - drawT);
    const ey = pts[pts.length - 1][1] * drawT + pts[0][1] * (1 - drawT);
    const pulse = 1 + 0.25 * Math.sin(drawT * 40);
    s += C(ex, ey, 12 * pulse, accent, `stroke="#FFFFFF" stroke-width="4"`);
  }
  return s;
}

/* --- badge: lingkaran ikon + label --- */
function badge(cx, cy, txt, accent, o = {}) {
  const m = o.mode || MODES.TERANG;
  const w = measure(txt, 34, 800) + 110;
  return R(cx - w / 2, cy - 34, w, 68, 34, m.surface, SH4) +
    C(cx - w / 2 + 34, cy, 20, accent) +
    TX(cx - w / 2 + 34, cy + 11, "✓", 30, "#FFFFFF", 900, "middle") +
    TX(cx + 24, cy + 12, txt, 34, m.text, 800, "middle");
}

/* --- arrowTrend: panah naik / turun --- */
function arrowTrend(x, y, up, accent, s = 1) {
  const dir = up ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    LN(-46, dir * 34, 46, dir * -34, accent, 12) +
    P(`${46},${dir * -34} ${10},${dir * -34} ${46},${dir * 2}`, accent) + `</g>`;
}

/* --- magnifier: lensa pembesar (clip lingkaran + gagang) --- */
function magnifier(cx, cy, r, inner, o = {}) {
  const m = o.mode || MODES.TERANG;
  const id = "mag" + Math.round(cx) + "_" + Math.round(cy);
  return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>` +
    `<g clip-path="url(#${id})">${inner}</g>` +
    C(cx, cy, r, "none", `fill="none" stroke="${m.text}" stroke-width="10"`) +
    LN(cx + r * 0.7, cy + r * 0.7, cx + r * 1.35, cy + r * 1.35, m.text, 16);
}

/* --- person: tokoh flat (kepala bulat + badan trapesium). pose:
   'berdiri' | 'menunjuk' | 'kaget' | 'berpikir' --- */
function person(x, y, s, color, pose = "berdiri", o = {}) {
  const m = o.mode || MODES.TERANG;
  const F = o.F || 0, T = o.T || 0;
  const jy = (hash(Math.floor(F / 3), 5) - 0.5) * 3;
  let g = "";
  /* kaki */
  g += R(x - 46 * s, y + 300 * s, 36 * s, 130 * s, 14, m.text, SH4);
  g += R(x + 10 * s, y + 300 * s, 36 * s, 130 * s, 14, m.text, SH4);
  /* badan trapesium */
  g += PATH(`M ${x - 84 * s} ${y + 110 * s} L ${x + 84 * s} ${y + 110 * s} L ${x + 62 * s} ${y + 310 * s} L ${x - 62 * s} ${y + 310 * s} Z`, color, SH4);
  /* lengan sesuai pose */
  if (pose === "menunjuk") {
    g += LN(x - 78 * s, y + 150 * s, x - 96 * s, y + 268 * s, "#FFD9B0", 40 * s);
    g += LN(x + 78 * s, y + 150 * s, x + 205 * s, y + 130 * s, "#FFD9B0", 40 * s);
    g += C(x + 208 * s, y + 130 * s, 22 * s, "#FFD9B0");
  } else if (pose === "kaget") {
    g += LN(x - 78 * s, y + 150 * s, x - 120 * s, y + 40 * s, "#FFD9B0", 40 * s);
    g += LN(x + 78 * s, y + 150 * s, x + 120 * s, y + 40 * s, "#FFD9B0", 40 * s);
    g += C(x - 122 * s, y + 36 * s, 22 * s, "#FFD9B0") + C(x + 122 * s, y + 36 * s, 22 * s, "#FFD9B0");
  } else if (pose === "berpikir") {
    g += LN(x - 78 * s, y + 150 * s, x - 96 * s, y + 268 * s, "#FFD9B0", 40 * s);
    g += LN(x + 78 * s, y + 150 * s, x + 40 * s, y + 60 * s, "#FFD9B0", 40 * s);
    g += C(x + 42 * s, y + 56 * s, 22 * s, "#FFD9B0");
  } else {
    g += LN(x - 78 * s, y + 150 * s, x - 96 * s, y + 268 * s, "#FFD9B0", 40 * s);
    g += LN(x + 78 * s, y + 150 * s, x + 96 * s, y + 268 * s, "#FFD9B0", 40 * s);
    g += C(x - 96 * s, y + 272 * s, 22 * s, "#FFD9B0") + C(x + 96 * s, y + 272 * s, 22 * s, "#FFD9B0");
  }
  /* kepala + wajah titik-garis */
  g += C(x, y + jy, 92 * s, "#FFD9B0", SH4);
  const ex = 32 * s;
  if (pose === "kaget") {
    g += C(x - ex, y - 4 * s, 10 * s, m.text) + C(x + ex, y - 4 * s, 10 * s, m.text);
    g += E(x, y + 46 * s, 22 * s, 28 * s, "#7A2E2E");
  } else if (pose === "berpikir") {
    g += C(x - ex, y - 4 * s, 9 * s, m.text) + C(x + ex, y - 4 * s, 9 * s, m.text);
    g += SP(`M ${x - 18 * s} ${y + 40 * s} L ${x + 18 * s} ${y + 40 * s}`, m.text, 6 * s);
    g += C(x + 150 * s, y - 60 * s, 8 * s, m.muted) + C(x + 178 * s, y - 92 * s, 6 * s, m.muted);
  } else {
    g += C(x - ex, y - 4 * s, 10 * s, m.text) + C(x + ex, y - 4 * s, 10 * s, m.text);
    g += SP(`M ${x - 22 * s} ${y + 34 * s} Q ${x} ${y + 52 * s} ${x + 22 * s} ${y + 34 * s}`, m.text, 6 * s);
  }
  return g;
}

/* --- bentoGrid: sel kartu muncul stagger; sel aksen terisi penuh --- */
function bentoGrid(cells, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  let s = "";
  cells.forEach((c, i) => {
    const p = easeOutBack(clamp((t - t0 - i * (o.stagger || 0.2)) / 0.35, 0, 1));
    if (p <= 0) return;
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    const fill = c.accent ? c.accent : m.surface;
    const txt = c.accent ? "#FFFFFF" : m.text;
    s += `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">` +
      R(c.x, c.y, c.w, c.h, 28, fill, SH4);
    if (c.label) s += TX(cx, c.y + 58, c.label, 30, c.accent ? "#FFFFFF" : m.muted, 700, "middle");
    if (c.value) s += TX(cx, c.y + c.h / 2 + 30, c.value, c.big || 84, txt, 800, "middle");
    if (c.sub) s += TX(cx, c.y + c.h - 44, c.sub, 30, c.accent ? "#FFFFFF" : m.muted, 600, "middle");
    s += `</g>`;
  });
  return s;
}

/* --- docIcon: dokumen sudut terlipat + isi (garis / gambar / tabel) --- */
function docIcon(x, y, w, h, type, color, o = {}) {
  const m = o.mode || MODES.TERANG;
  const fold = 26;
  let s = PATH(`M ${x} ${y} L ${x + w - fold} ${y} L ${x + w} ${y + fold} L ${x + w} ${y + h} L ${x} ${y + h} Z`, m.surface, SH4) +
    P(`${x + w - fold},${y} ${x + w},${y + fold} ${x + w - fold},${y + fold}`, color);
  if (type === "teks") {
    for (let i = 0; i < 4; i++) s += R(x + 22, y + 34 + i * 26, w - 44 - (i === 3 ? 60 : 0), 10, 5, m.surface2);
  } else if (type === "gambar") {
    s += R(x + 22, y + 30, w - 44, h * 0.45, 10, color) +
      C(x + w * 0.32, y + h * 0.2, 14, "#FFFFFF") +
      P(`${x + 22},${y + h * 0.45} ${x + w * 0.45},${y + h * 0.22} ${x + w - 22},${y + h * 0.45}`, "#FFFFFF");
    for (let i = 0; i < 2; i++) s += R(x + 22, y + h * 0.55 + i * 24, w - 44, 10, 5, m.surface2);
  } else { /* tabel */
    for (let r = 0; r < 3; r++) for (let cI = 0; cI < 3; cI++)
      s += R(x + 22 + cI * ((w - 44) / 3), y + 30 + r * 30, (w - 44) / 3 - 8, 20, 6, r === 0 ? color : m.surface2);
  }
  return s;
}

/* --- stampCheck: lingkaran pembesar kecil lewat dulu, lalu centang tebal --- */
function stampCheck(cx, cy, t0, T, accent, o = {}) {
  const age = T - t0;
  if (age < 0 || age > 1.4) return "";
  const m = o.mode || MODES.TERANG;
  const mag = age < 0.25 ? 1 : 0;
  const p = easeOutBack(clamp((age - 0.2) / 0.25, 0, 1));
  let s = "";
  if (mag) s += C(cx, cy, 46, "none", `fill="none" stroke="${m.muted}" stroke-width="6" opacity="0.7"`);
  if (p > 0) s += `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">` +
    C(cx, cy, 52, accent, SH4) +
    SP(`M ${cx - 26} ${cy} L ${cx - 8} ${cy + 18} L ${cx + 28} ${cy - 20}`, "#FFFFFF", 9) + `</g>`;
  return s;
}

/* --- timelineBraces: garis digambar antar-node + kurung durasi --- */
function timelineBraces(x, y, w, nodes, spanLabel, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  const accent = o.accent || m.accent;
  const step = nodes.length > 1 ? w / (nodes.length - 1) : 0;
  const drawP = clamp((t - t0) / (0.4 * Math.max(nodes.length - 1, 1)), 0, 1);
  let s = LN(x, y, x + w * drawP, y, m.surface2, 6) +
    SP(`M ${x} ${y + 46} L ${x} ${y + 66} L ${x + w} ${y + 66} L ${x + w} ${y + 46}`, m.muted, 3);
  s += TX(x + w / 2, y + 116, spanLabel, 40, m.text, 800, "middle");
  nodes.forEach((nd, i) => {
    const nx = x + i * step;
    const p = easeOutBack(clamp((t - t0 - i * 0.4) / 0.25, 0, 1));
    if (p <= 0) return;
    const active = i === nodes.length - 1;
    s += `<g transform="translate(${nx} ${y}) scale(${Math.max(p, 0.01)})">` +
      C(0, 0, 34, active ? accent : m.surface, `stroke="${m.text}" stroke-width="3"`) +
      TX(0, 12, String(nd), 34, active ? "#FFFFFF" : m.text, 800, "middle") + `</g>`;
    if (nd.label) s += TX(nx, y + 150, nd.label, 28, m.muted, 600, "middle");
  });
  return s;
}

/* --- sliceNumber: angka dibelah pita horizontal yang bergeser berlawanan --- */
let _sliceUid = 0;
function sliceNumber(cx, cy, txt, t, t0, px, fill, o = {}) {
  const age = t - t0;
  if (age < 0 || age > 1.4) return "";
  const p = clamp(age / 0.5, 0, 1);
  const fade = age > 1.0 ? clamp((1.4 - age) / 0.4, 0, 1) : 1;
  const w = measure(txt, px, o.weight || 800);
  const N = 6, sh = (px * 1.1) / N;
  const uid = "sl" + (_sliceUid++);
  let s = `<defs>`;
  for (let i = 0; i < N; i++)
    s += `<clipPath id="${uid}_${i}"><rect x="${cx - w / 2}" y="${cy - px * 0.55 + i * sh}" width="${w}" height="${sh}"/></clipPath>`;
  s += `</defs><g opacity="${fade.toFixed(2)}">`;
  for (let i = 0; i < N; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const dx = dir * (1 - p) * 90;
    s += `<g clip-path="url(#${uid}_${i})" transform="translate(${dx.toFixed(1)} 0)">` +
      TX(cx, cy, txt, px, fill, o.weight || 800, "middle") + `</g>`;
  }
  return s + `</g>`;
}

/* --- patternWall: wallpaper karakter mengerucut jadi satu karakter --- */
function patternWall(ch, t, t0, fill, o = {}) {
  const m = o.mode || MODES.TERANG;
  const p = clamp((t - t0) / 1.2, 0, 1);
  let s = "";
  if (p < 0.75) {
    for (let rI = 0; rI < 6; rI++) for (let cI = 0; cI < 4; cI++) {
      const x = 140 + cI * 270, y = 260 + rI * 260;
      const rot = (hash(rI * 4 + cI, 3) - 0.5) * 40 * (1 - p);
      const sc = 1 - p * 0.55;
      s += `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(2)})" opacity="${(0.35 * (1 - p)).toFixed(2)}">` +
        TX(0, 0, ch, 150, fill, 800, "middle") + `</g>`;
    }
  }
  const cp = easeOutBack(clamp((p - 0.6) / 0.4, 0, 1));
  if (cp > 0) s += `<g opacity="${cp.toFixed(2)}" transform="translate(540 800) scale(${Math.max(cp, 0.01)}) translate(-540 -800)">` +
    TX(540, 860, ch, 420, fill, 800, "middle") + `</g>`;
  return s;
}

/* --- glassSquares: dua kotak rounded tumpang tindih (satu kaca berpendar) --- */
function glassSquares(cx, cy, t, t0, o = {}) {
  const m = o.mode || MODES.TERANG;
  const p = easeOutBack(clamp((t - t0) / 0.5, 0, 1));
  if (p <= 0) return "";
  const rot = lerp(6, 0, p);
  return `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) rotate(${-rot}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">` +
    R(cx - 260, cy - 200, 420, 420, 48, m.accent, SH4) +
    `<rect x="${cx - 120}" y="${cy - 120}" width="420" height="420" rx="48" fill="url(#glassG)" stroke="${m.accent}" stroke-width="2"/>` +
    `</g>`;
}

/* --- fadeBars: batang ramping tumbuh stagger, gradasi memudar ke bawah --- */
function fadeBars(x, y, w, h, n, seed, t, t0, accent) {
  const bw = w / n;
  let s = "";
  for (let i = 0; i < n; i++) {
    const p = easeOutCubic(clamp((t - t0 - i * 0.05) / 0.4, 0, 1));
    const bh = Math.max(h * (0.25 + hash(i, seed) * 0.75) * p, 0.1);
    s += R(x + i * bw + bw * 0.22, y + h - bh, bw * 0.56, bh, 4, accent, `fill="url(#fadeG)" opacity="${(0.35 + 0.65 * p).toFixed(2)}"`);
  }
  return s;
}

/* --- pinDrop: pin jatuh + pantul, label, cincin denyut --- */
function pinDrop(x, y, label, t0, T, accent, o = {}) {
  const age = T - t0;
  if (age < 0 || age > 2.2) return "";
  const m = o.mode || MODES.TERANG;
  const drop = easeOutBack(clamp(age / 0.45, 0, 1));
  const py = lerp(y - 260, y, drop);
  let s = "";
  for (let k = 0; k < 2; k++) {
    const rp = clamp((age - 0.45 - k * 0.5) / 0.7, 0, 1);
    if (rp > 0) s += C(x, y, 20 + rp * 90, "none", `fill="none" stroke="${accent}" stroke-width="5" opacity="${(0.8 * (1 - rp)).toFixed(2)}"`);
  }
  s += `<g transform="translate(${x} ${py})">` +
    PATH(`M 0 46 C -52 0 -40 -62 0 -62 C 40 -62 52 0 0 46 Z`, accent, SH4) +
    C(0, -16, 16, "#FFFFFF") + `</g>`;
  if (age > 0.5) {
    const lp = easeOutBack(clamp((age - 0.5) / 0.3, 0, 1));
    s += `<g opacity="${lp.toFixed(2)}">` + R(x - 150, y + 70, 300, 64, 32, m.surface, SH4) +
      TX(x, y + 112, label, 34, m.text, 800, "middle") + `</g>`;
  }
  return s;
}

/* --- highlightWord: kata kunci dibungkus pil aksen --- */
function highlightWord(cx, cy, txt, key, accent, px, o = {}) {
  const m = o.mode || MODES.TERANG;
  const parts = txt.split(key);
  const before = parts[0] || "", after = parts[1] || "";
  const wBefore = measure(before, px, 800), wKey = measure(key, px, 800);
  const total = wBefore + wKey + measure(after, px, 800) + 30;
  let x = cx - total / 2, s = "";
  s += TX(x, cy, before, px, m.text, 800, "start");
  x += wBefore;
  s += R(x - 8, cy - px * 0.78, wKey + 46, px * 1.05, px * 0.5, accent);
  s += TX(x + 15, cy, key, px, "#FFFFFF", 800, "start");
  x += wKey + 30;
  s += TX(x, cy, after, px, m.text, 800, "start");
  return s;
}

/* --- caption: pil putih, kata aktif berlatar aksen teks putih --- */
function caption(T, gid) {
  const m = modeOf(gid || 1);
  const ch = CUES.chunks.find(c => T >= c.s && T < c.e);
  if (!ch) return "";
  let s = "";
  let cursor = 0;
  const lineWidths = ch.lines.map(line => {
    const wordsInLine = line.split(" ");
    const ws = ch.words.slice(cursor, cursor + wordsInLine.length);
    cursor += wordsInLine.length;
    return ws.reduce((a, w) => a + measure(w.w, 46, 800), 0) + (ws.length - 1) * 14;
  });
  const cardW = Math.max(...lineWidths) + 56;
  const cardH = 62 + (ch.lines.length - 1) * 78 + 28;
  s += R(540 - cardW / 2, 1405 - cardH / 2, cardW, cardH, 31, m.capBg, SH4);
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
      if (active) s += R(x - 7, y - 40, widths[i] + 14, 56, 10, m.capActive);
      s += TX(x, y + 6, w.w, 46, active ? (m.capActiveText || "#FFFFFF") : m.text, 800, "start");
      x += widths[i] + 14;
    });
  });
  return s;
}

/* ---------- renderFrame: latar mode + transisi + adegan + caption ---------- */
window.renderFrame = function (F) {
  const T = F / 30;
  const g = CUES.groups.find(gr => T >= gr.start && T < gr.end) ||
    CUES.groups[CUES.groups.length - 1];
  const TRANS = 0.45;
  const trans = (typeof GROUP_TRANS !== "undefined" && GROUP_TRANS[g.id]) || "slide";
  let s = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<filter id="SH4" x="-20%" y="-20%" width="140%" height="140%">` +
    `<feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="0.12"/></filter>` +
    `<pattern id="dots" width="46" height="46" patternUnits="userSpaceOnUse">` +
    `<rect width="46" height="46" fill="#F3F5FA"/><circle cx="23" cy="23" r="2.5" fill="#DCE1EA"/></pattern>` +
    `<radialGradient id="glowD" cx="50%" cy="0%" r="90%">` +
    `<stop offset="0%" stop-color="#342C64"/><stop offset="100%" stop-color="#141424"/></radialGradient>` +
    `<radialGradient id="glassG" cx="35%" cy="30%" r="80%">` +
    `<stop offset="0%" stop-color="#A78BFA" stop-opacity="0.55"/>` +
    `<stop offset="100%" stop-color="#7B5CE0" stop-opacity="0.25"/></radialGradient>` +
    `<linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#7B5CE0" stop-opacity="1"/>` +
    `<stop offset="100%" stop-color="#7B5CE0" stop-opacity="0.05"/></linearGradient>` +
    `</defs>`;
  if (g.id > 1 && T < g.start + TRANS) {
    const p = clamp((T - (g.start - TRANS)) / (2 * TRANS), 0, 1);
    if (trans === "wipe") {
      const wy = lerp(0, 1920, easeInOutCubic(p));
      s += `<defs><clipPath id="clipNew"><rect x="0" y="0" width="1080" height="${Math.max(wy, 0.1)}"/></clipPath></defs>`;
      s += SCENES[g.id - 1](T);
      s += `<g clip-path="url(#clipNew)">${SCENES[g.id](T)}</g>`;
      s += R(0, wy - 14, 1080, 28, 0, bgOf(g.id));
    } else if (trans === "carousel") {
      const dx = easeInOutCubic(p) * 1080;
      s += `<g transform="translate(${(-dx).toFixed(1)} 0)">${SCENES[g.id - 1](T)}</g>`;
      s += `<g transform="translate(${(1080 - dx).toFixed(1)} 0)">${SCENES[g.id](T)}</g>`;
    } else { /* slide: kartu baru menggeser naik menimpa kartu lama */
      const cy = lerp(1920, 0, easeInOutCubic(p));
      s += `<defs><clipPath id="clipNew"><rect x="0" y="${cy}" width="1080" height="${Math.max(1920 - cy, 0.1)}"/></clipPath></defs>`;
      s += SCENES[g.id - 1](T);
      s += `<g clip-path="url(#clipNew)">${SCENES[g.id](T)}</g>`;
    }
  } else {
    s += SCENES[g.id](T);
  }
  s += caption(T, g.id);
  s += `</svg>`;
  document.getElementById("stage").innerHTML = s;
};
