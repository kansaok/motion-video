/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
// engine.js — skill10 (bi1mp-lirik-musik)
// Gambar bingkai video lirik-kode 1080x1920 sebagai SVG.
// Semua konstanta terukur dari 4 video referensi (lihat ANALISIS.md).
// renderFrame(F) ada di scenes.js; file ini berisi primitif + tema + bintang.
(function () {
"use strict";
const W = 1080, H = 1920, FPS = 30;
const CHAR_W = 36;            // lebar 1 karakter, font 60px (0.6em)
const FONT = 60;              // ukuran font kode @1080
const PITCH = 116;            // jarak antar baris kode @1080
const CODE_X = 195;           // x awal kode
const NUM_X = 168;            // x kanan nomor baris
const LINE1_Y = 976;          // baseline baris 1 (kamera y=0)
const TAB_X = 175;            // x kiri tab
const TAB_BASE_Y = 850;       // baseline teks tab (kamera y=0)
const ACTIVE_BASE_Y = 890;    // baseline baris aktif di layar (target kamera y)

// ---------------------------------------------------------------- palet
const COLORS = {
  white: "#F5F0E8", pink: "#F04890", orange: "#F0A830", cyan: "#18F0F0",
  yellow: "#F0F060", comment: "#7A86D8", dim: "#8A8496",
  // ---- palet v1.5 "Kedua" (TERUKUR dari referensi v5, lihat SPEC §8)
  lime: "#8FD07A", magenta: "#B35DCF", sky: "#77C0F2", ident: "#61C0F4",
  gold15: "#EFC765",
};
const ACCENTS = ["#FF5252", "#FF9F1C", "#FFD60A", "#4ADE80", "#3B82F6", "#2DD4BF"];
const THEMES = {
  pink: { name: "pink", bgC: "#3D2A3D", bgE: "#1B1221", accent: "#F04890",
          bar: "#F04890", tab: "#F04890", popup: "#F04890", family: ["#F04890", "#FF6B9D", "#FF8FAB", "#E0407A"] },
  blue: { name: "blue", bgC: "#2E3242", bgE: "#12141F", accent: "#48CEFF",
          bar: "#48CEFF", tab: "#48CEFF", popup: "#48CEFF", family: ["#48CEFF", "#6BD5FF", "#3B82F6", "#2DD4BF"] },
  gold: { name: "gold", bgC: "#3A2E22", bgE: "#1A130D", accent: "#E8A93D",
          bar: "#E8A93D", tab: "#E8A93D", popup: "#E8A93D", family: ["#E8A93D", "#F0C060", "#FF9F1C", "#FFD60A"] },
  // ---- tema v1.5 "navy" (referensi v5): latar hampir hitam navy, tab biru
  navy: { name: "navy", bgC: "#050B1B", bgE: "#010207", accent: "#4A98CE",
          bar: "#0D1424", tab: "#4A98CE", popup: "#4A98CE", family: ["#4A98CE", "#77C0F2", "#61C0F4", "#8FD07A"] },
};
// warna pill v1.5 (TERUKUR — SPEC §5)
const PILL_COLORS = {
  warn: { fill: "#471E34", border: "#8D4662", text: "#F09CB9" },
  ok:   { fill: "#153F3A", border: "#49937B", text: "#94EECE" },
};
const HEART_STROKE = "#F97792";

// ---------------------------------------------------------------- util
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, p) { return a + (b - a) * p; }
function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ---------------------------------------------------------------- bintang
// Lapangan bintang tetap (seeded) — bergerak drift pelan, TIDAK ikut kamera.
const STARS = (function () {
  const rnd = mulberry32(20261206);
  const arr = [];
  for (let i = 0; i < 90; i++) arr.push({ kind: "+", x: -100 + rnd() * 2600, y: -100 + rnd() * 2800,
    s: 10 + rnd() * 14, tw: 0.5 + rnd() * 2.2, ph: rnd() * 6.28, a: 0.35 + rnd() * 0.5 });
  for (let i = 0; i < 120; i++) arr.push({ kind: "o", x: -100 + rnd() * 2600, y: -100 + rnd() * 2800,
    r: 1.5 + rnd() * 3.5, tw: 0.4 + rnd() * 1.8, ph: rnd() * 6.28, a: 0.25 + rnd() * 0.45 });
  return arr;
})();

function drawBackground(t, theme) {
  let s = "";
  s += `<defs><radialGradient id="bg" cx="50%" cy="26%" r="75%">`
     + `<stop offset="0%" stop-color="${theme.bgC}"/><stop offset="100%" stop-color="${theme.bgE}"/></radialGradient></defs>`;
  s += `<rect x="-200" y="-200" width="1480" height="2320" fill="url(#bg)"/>`;
  // drift pelan: 3 px/dtk ke kiri, 2 px/dtk ke atas (wrap di lapangan 2600x2800)
  const dx = (t * 3) % 2600, dy = (t * 2) % 2800;
  for (const st of STARS) {
    let x = st.x - dx, y = st.y - dy;
    if (x < -120) x += 2600; if (y < -120) y += 2800;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    const op = clamp(st.a * (0.55 + 0.45 * Math.sin(t * st.tw + st.ph)), 0.05, 1).toFixed(2);
    if (st.kind === "+") {
      const h = st.s / 2;
      s += `<path d="M ${x - h} ${y} H ${x + h} M ${x} ${y - h} V ${y + h}" stroke="#FFFFFF" stroke-width="2.5" opacity="${op}" stroke-linecap="round"/>`;
    } else {
      s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${st.r.toFixed(1)}" fill="#FFFFFF" opacity="${op}"/>`;
    }
  }
  // vignette halus (overlay.png di finalize menambah grain + vignette kuat)
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#000000" stroke-opacity="0.25" stroke-width="60"/>`;
  return s;
}

// ---------------------------------------------------------------- bokeh v1.5
// Latar "Kedua": titik bulat warna-warni REDUP di atas navy hampir hitam.
// TIDAK ADA sparkle "+" (beda dengan v1.3). ~160 titik di lapangan
// 2600x2800 -> ~45 terlihat per frame. Drift 1,5 px/dtk + kedip sinus.
const BOKEH15_COLORS = ["#F04890", "#18F0F0", "#F0F060", "#4ADE80", "#FFFFFF"];
const BOKEH15 = (function () {
  const rnd = mulberry32(20261206);
  const arr = [];
  for (let i = 0; i < 160; i++) arr.push({ x: -100 + rnd() * 2600, y: -100 + rnd() * 2800,
    r: 2.5 + rnd() * 2.5, tw: 0.3 + rnd() * 0.7, ph: rnd() * 6.28,
    a: 0.1 + rnd() * 0.4, c: BOKEH15_COLORS[Math.floor(rnd() * BOKEH15_COLORS.length)] });
  return arr;
})();
function drawBackground15(t, theme) {
  let s = "";
  s += `<defs><radialGradient id="bg15" cx="50%" cy="40%" r="75%">`
     + `<stop offset="0%" stop-color="${theme.bgC}"/><stop offset="100%" stop-color="${theme.bgE}"/></radialGradient></defs>`;
  s += `<rect x="-200" y="-200" width="1480" height="2320" fill="url(#bg15)"/>`;
  const dx = (t * 1.5) % 2600, dy = (t * 1) % 2800;
  for (const b of BOKEH15) {
    let x = b.x - dx, y = b.y - dy;
    if (x < -120) x += 2600; if (y < -120) y += 2800;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    const op = clamp(b.a * (0.55 + 0.45 * Math.sin(t * b.tw + b.ph)), 0.05, 0.5).toFixed(2);
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${b.r.toFixed(1)}" fill="${b.c}" opacity="${op}"/>`;
  }
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#000000" stroke-opacity="0.25" stroke-width="60"/>`;
  return s;
}

// ---------------------------------------------------------------- pill v1.5
// Pill inline (SPEC §5, geometri DIKOREKSI dari OCR — lihat SKILL.md §3.6):
// rect x = x0 string + 48, top = baseline(`);`) − 68, tinggi 60, radius 15,
// border 3 px. Isi: ikon + spasi + kata, font mono 42 px (70% kode).
// Ikon digambar sebagai teks glyph (⚠ / ✓); bila glyph jadi kotak tofu di
// still QA, ganti ke segitiga path (lihat drawPillIcon).
function drawPill(word, type, x, top) {
  const col = PILL_COLORS[type] || PILL_COLORS.warn;
  const icon = type === "ok" ? "\u2713" : "\u26A0";
  const label = icon + " " + word;
  const cw = 25; // lebar karakter pill @1080 (font 42 px, 0,6 em)
  const pad = 15, gap = 0; // gap sudah dihitung dalam label ("ikon + spasi")
  const w = pad * 2 + label.length * cw;
  const h = 60;
  let s = `<g>`
    + `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${h}" rx="15" fill="${col.fill}" stroke="${col.border}" stroke-width="3"/>`
    + `<text x="${(x + pad).toFixed(0)}" y="${(top + 42).toFixed(0)}" font-family="'JetBrains Mono', monospace" font-size="42" fill="${col.text}">${esc(label)}</text>`
    + `</g>`;
  return s;
}

// ---------------------------------------------------------------- teks kode
// Gambar K karakter pertama sebuah baris (token terpotong di batas K).
function drawTypedLine(line, k, x0, baseline) {
  let s = `<text x="${x0}" y="${baseline}" font-family="'JetBrains Mono', monospace" font-style="italic" font-size="${FONT}">`;
  let used = 0;
  for (const tk of line.tokens) {
    if (used >= k) break;
    const take = tk.t.slice(0, k - used);
    used += take.length;
    if (take.length) s += `<tspan fill="${COLORS[tk.c] || COLORS.white}">${esc(take)}</tspan>`;
  }
  s += `</text>`;
  return s;
}
// x editor untuk indeks karakter ke-i (0-based) di sebuah baris
function charX(i) { return CODE_X + i * CHAR_W; }
// cari rentang karakter substring di baris (indeks mulai, panjang)
function wordRange(code, word) {
  const i = code.indexOf(word);
  return i < 0 ? null : { i, len: word.length };
}

// ---------------------------------------------------------------- dekorasi
function drawOval(code, word, color, baseline) {
  const r = wordRange(code, word);
  if (!r) return "";
  const x0 = charX(r.i), x1 = charX(r.i + r.len);
  const cx = (x0 + x1) / 2, cy = baseline - 26;
  const rx = (x1 - x0) / 2 + 26, ry = 44;
  const col = color === "cyan" ? COLORS.cyan : color === "yellow" ? COLORS.yellow : COLORS.pink;
  return `<ellipse cx="${cx.toFixed(0)}" cy="${cy}" rx="${rx.toFixed(0)}" ry="${ry}" fill="none" stroke="${col}" stroke-width="5" transform="rotate(-3 ${cx.toFixed(0)} ${cy})"/>`;
}
function drawSquiggly(code, word, baseline) {
  const r = wordRange(code, word);
  if (!r) return "";
  const x0 = charX(r.i), x1 = charX(r.i + r.len), y = baseline + 20;
  let d = `M ${x0} ${y}`;
  let up = true;
  for (let x = x0; x < x1; x += 9) {
    d += ` Q ${x + 4.5} ${up ? y - 7 : y + 7} ${Math.min(x + 9, x1)} ${y}`;
    up = !up;
  }
  return `<path d="${d}" fill="none" stroke="${COLORS.pink}" stroke-width="5" stroke-linecap="round"/>`;
}
function drawPopup(options, px, py, border, prefix) {
  const f = 24, cw = 14.4, rowH = 44;
  const pre = prefix === undefined || prefix === null ? "ab" : prefix;
  const maxLen = Math.max(...options.map(o => o.length));
  const w = Math.round((pre.length + maxLen) * cw + 44);
  const h = rowH * options.length + 16;
  let s = `<g><rect x="${px}" y="${py}" width="${w}" height="${h}" rx="12" fill="#1E1A24" stroke="${border}" stroke-width="2.5"/>`;
  options.forEach((opt, i) => {
    const y = py + 16 + rowH * i + 28;
    s += `<text x="${px + 16}" y="${y}" font-family="'JetBrains Mono', monospace" font-size="${f}" fill="${COLORS.dim}">${esc(pre)}</text>`
       + `<text x="${px + 16 + pre.length * cw}" y="${y}" font-family="'JetBrains Mono', monospace" font-size="${f}" fill="${COLORS.white}">${esc(opt)}</text>`;
  });
  return s + `</g>`;
}
function heartPath(cx, cy, w, h) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  const my = cy - h * 0.12;
  return `M ${cx} ${y1} C ${x0} ${my + h * 0.18} ${x0} ${y0 + h * 0.1} ${cx - w * 0.22} ${y0 + h * 0.12} `
       + `C ${cx - w * 0.08} ${y0 - h * 0.06} ${cx + w * 0.08} ${y0 - h * 0.06} ${cx + w * 0.22} ${y0 + h * 0.12} `
       + `C ${x1} ${y0 + h * 0.1} ${x1} ${my + h * 0.18} ${cx} ${y1} Z`;
}
function drawHeart(code, word, baseline, progress) {
  const r = wordRange(code, word);
  if (!r) return "";
  const cx = (charX(r.i) + charX(r.i + r.len)) / 2, cy = baseline - 30;
  const w = (r.len * CHAR_W) + 90, h = 150;
  const d = heartPath(cx, cy, w, h);
  const total = 900; // perkiraan panjang path (untuk animasi dash)
  const off = (total * (1 - clamp(progress, 0, 1))).toFixed(0);
  return `<path d="${d}" fill="none" stroke="${HEART_STROKE}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${total}" stroke-dashoffset="${off}"/>`;
}

// ---------------------------------------------------------------- status bar
function drawStatusBar(text, badge, accent, t) {
  const x = 18, y = 1440, w = 1044, h = 100;
  let s = `<g>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#12101A" stroke="${accent}" stroke-opacity="0.35" stroke-width="9"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#12101A" stroke="${accent}" stroke-width="2.5"/>`;
  const body = text.replace(/^>\s*/, "");
  s += `<text x="48" y="1503" font-family="'JetBrains Mono', monospace" font-style="italic" font-size="34"><tspan fill="${accent}">&gt; </tspan><tspan fill="${COLORS.white}">${esc(body)}</tspan></text>`;
  // badge angka di kanan
  const bx = 952, by = 1457, bw = 92, bh = 66;
  s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="12" fill="#12101A" stroke="${accent}" stroke-width="2"/>`
     + `<text x="${bx + bw / 2}" y="${by + 44}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="34" fill="#FFFFFF">${badge}</text>`;
  return s + `</g>`;
}

// ---------------------------------------------------------------- kartu trilingual
function drawCard(card, t, syncTotal) {
  const start = card.start;
  const p = clamp((t - start) / 0.25, 0, 1);
  if (p <= 0) return "";
  const op = easeOutCubic(p).toFixed(2);
  const scale = (0.96 + 0.04 * easeOutCubic(p)).toFixed(3);
  const cx = 540, cy = 1372;
  const syncN = card.sync_total || syncTotal || 13;
  const syncP = clamp((t - start - 0.3) / card.sync_dur, 0, 1);
  const syncCur = Math.max(1, Math.round(1 + syncP * (syncN - 1)));
  let s = `<g opacity="${op}" transform="translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})">`
    + `<rect x="90" y="1215" width="900" height="315" rx="18" fill="#1E1A16" stroke="#FFD60A" stroke-width="3"/>`
    + `<text x="120" y="1320" font-family="serif" font-size="110" fill="#FFD60A">\u201C</text>`
    + `<text x="930" y="1520" font-family="serif" font-size="110" fill="#FFD60A">\u201D</text>`
    + `<text x="540" y="1345" text-anchor="middle" font-family="'Noto Sans', sans-serif" font-size="54" fill="#FFFFFF">${esc(card.hanzi)}</text>`
    + `<text x="540" y="1415" text-anchor="middle" font-family="'Noto Sans', sans-serif" font-style="italic" font-size="30" fill="#FFD60A">${esc(card.pinyin)}</text>`
    + `<text x="540" y="1475" text-anchor="middle" font-family="'Noto Sans', sans-serif" font-size="28" fill="#D8D2C8">${esc(card.arti)}</text>`
    + `<text x="950" y="1252" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="26" fill="#FFD60A">sync ${syncCur}/${syncN}</text>`
    + `</g>`;
  return s;
}

window.LIRIK = {
  W, H, FPS, CHAR_W, FONT, PITCH, CODE_X, NUM_X, LINE1_Y, TAB_X, TAB_BASE_Y,
  ACTIVE_BASE_Y, COLORS, ACCENTS, THEMES, HEART_STROKE, PILL_COLORS,
  clamp, lerp, easeOutCubic, esc,
  drawBackground, drawBackground15, drawTypedLine, charX, wordRange,
  drawOval, drawSquiggly, drawPopup, drawHeart, drawStatusBar, drawCard, drawPill,
};
})();
