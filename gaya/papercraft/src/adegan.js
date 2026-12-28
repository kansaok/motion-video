/* scenes.js — STARTER untuk bi1mp-papercraft (skill2).
   Proyek contoh "botol minum di meja" (6 kalimat, 5 grup, tanpa merek).
   Ganti file ini per naskah baru: tiap grup = 1 ide, susun dari helper
   engine.js (kid, cloud, sun, hills, paperLabel, badge, sticker, dll).
   Aturan: ilustrasi y 0-1250, caption ~1405 (sudah ditangani caption()),
   latar bawah harus menutup sampai y=1920 (pakai hills() atau rect penuh).
   Produk: IMG(window.PRODUCT_BOTTLE, ...) untuk DIPEGANG (gambar produk
   DULU, lalu fingers() DI ATAS tepinya), IMG(window.PRODUCT_STICKER, ...)
   untuk DEMO di atas meja kertas + bayangan kontak. Isi product.js dengan
   scripts/make_product_js.py dari cutout-mu sendiri.
   Contoh lengkap yang sudah terbukti jalan (9 grup, produk ProdukContoh):
   examples/contoh-semprotan-scenes.js — baca sebagai referensi pola. */
const GROUP = id => CUES.groups[id - 1];
const A = k => CUES.anchors[k];
const WT = (sent, word) => {
  const w = CUES.words.find(w => w.sent === sent && w.w.toLowerCase().replace(/[?.,!:;]/g, "") === word);
  return w ? w.s : null;
};

/* <image> produk (data URL dari product.js) + bayangan kertas */
const IMG = (src, x, y, w, h, extra = "") =>
  `<image href="${src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet" filter="url(#SH)" ${extra}/>`;

/* gelembung pikiran (awan + ekor) */
function thought(cx, cy, w, txt, px = 40) {
  const h = 110;
  return C(cx - w * 0.32, cy + h * 0.62, 14, PAPER, SH) +
    C(cx - w * 0.2, cy + h * 0.85, 20, PAPER, SH) +
    E(cx, cy, w / 2, h / 2, PAPER, SH) +
    TX(cx, cy + px * 0.36, txt, px, NAVY, 800, "middle");
}

/* label kertas kecil yang pop di t0 (dipakai untuk daftar) */
function popLabel(cx, cy, txt, t0, T, px = 38) {
  if (t0 == null) return "";
  const p = easeOutBack(clamp((T - t0) / 0.3, 0, 1));
  if (p <= 0) return "";
  const w = measure(txt, px, 800) + 90;
  return `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">` +
    paperLabel(cx, cy, w, 92) + TX(cx, cy + 13, txt, px, NAVY, 800, "middle") + `</g>`;
}

/* badge centang hijau, pop di t0 */
function checkBadge(cx, cy, txt, t0, T, px = 34) {
  if (t0 == null) return "";
  const p = easeOutBack(clamp((T - t0) / 0.3, 0, 1));
  if (p <= 0) return "";
  const w = measure(txt, px, 800) + 96;
  return `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">` +
    R(cx - w / 2, cy - 34, w, 68, 34, "#FFFFFF", SH) +
    C(cx - w / 2 + 34, cy, 20, GREEN, SW(2)) +
    SP(`M ${cx - w / 2 + 24} ${cy} L ${cx - w / 2 + 31} ${cy + 8} L ${cx - w / 2 + 45} ${cy - 9}`, "#FFFFFF", 5) +
    TX(cx + 24, cy + 12, txt, px, NAVY, 800, "middle") + `</g>`;
}

/* ---------- G1: hook — "gue kira kurang tidur" ---------- */
function g1(T) {
  const g = GROUP(1), lt = T - g.start;
  const pop = lerp(0.94, 1, easeOutBack(clamp(lt / 0.5, 0, 1)));   // frame 0 = sampul: tokoh sudah tampil
  let s = R(0, 0, 1080, 1920, 0, SKY);
  s += sun(880, 200) + cloud(220, 220, 0.9, true) + hills();
  const k = kid(400, 620, 1.15, { arm: "scared", look: "worried", T, F: Math.round(T * 30) });
  s += `<g transform="translate(0 0) scale(${Math.max(pop, 0.01)})">${k.svg}</g>`;
  s += thought(740, 290, 430, "kurang tidur?", 40);
  s += sticker(830, 600, "CAPEK!", A("capek"), T, -6);
  return s;
}

/* ---------- G2: penyebab — cuma 2 gelas + akibatnya ---------- */
function g2(T) {
  let s = R(0, 0, 1080, 1920, 0, SKY);
  s += cloud(200, 180, 0.9) + hills();
  s += paperLabel(540, 200, 640, 100, 140) + TX(540, 216, "SEHARI CUMA SEGINI:", 40, NAVY, 900, "middle");
  const k = kid(540, 470, 0.9, { arm: "point", look: "worried", T, F: Math.round(T * 30) });
  s += k.svg;
  /* dua gelas kecil di atas meja */
  s += R(120, 900, 840, 36, 10, "#8A5A3B", SH) +
    R(160, 936, 30, 200, 8, "#8A5A3B") + R(890, 936, 30, 200, 8, "#8A5A3B");
  for (const [gx, label] of [[330, "GELAS 1"], [750, "GELAS 2"]]) {
    s += R(gx - 55, 760, 110, 140, 16, "#D6ECF7", SH) +
      R(gx - 55, 830, 110, 70, 0, DROP) + TX(gx, 992, label, 30, NAVY, 800, "middle");
  }
  s += popLabel(540, 1060, "GAMPANG PUSING", A("pusing"), T);
  s += popLabel(540, 1170, "SUSAH FOKUS", WT(2, "fokus"), T);
  return s;
}

/* ---------- G3: HELD — kid pegang botol minum ---------- */
function g3(T) {
  let s = R(0, 0, 1080, 1920, 0, SKY);
  s += cloud(200, 170, 0.9) + hills();
  s += paperLabel(540, 200, 620, 100, 140) + TX(540, 216, "SOLUSINYA GAMPANG!", 44, NAVY, 900, "middle");
  const k = kid(380, 620, 1.15, { arm: "hold", look: "happy", T, F: Math.round(T * 30) });
  s += k.svg;
  if (k.hand) {
    const hx = k.hand.x, hy = k.hand.y;
    const bw = 230, bh = 410;
    /* produk DULU, jari DI ATAS tepi produk = genggaman terbaca */
    s += `<g transform="rotate(12 ${hx} ${hy})">${IMG(window.PRODUCT_BOTTLE, hx - 90, hy - bh + 30, bw, bh)}</g>`;
    s += fingers(hx, hy, 1, 12);
  }
  s += checkBadge(540, 340, "TARUH DI MEJA", A("botol minum"), T, 32);
  s += checkBadge(540, 430, "KELIHATAN TERUS", WT(3, "kelihatan"), T, 32);
  return s;
}

/* ---------- G4: DEMO — botol di atas meja + 8 gelas ---------- */
function g4(T) {
  let s = R(0, 0, 1080, 1920, 0, SKY);
  s += sun(880, 200) + cloud(200, 180, 0.9) + hills();
  const k = kid(220, 640, 0.95, { arm: "point", look: "happy", T, F: Math.round(T * 30) });
  s += k.svg;
  /* meja kertas + bayangan kontak + botol stiker berdiri di atasnya */
  s += R(240, 1090, 600, 36, 10, "#8A5A3B", SH) +
    R(280, 1126, 30, 180, 8, "#8A5A3B") + R(770, 1126, 30, 180, 8, "#8A5A3B");
  s += E(540, 1096, 190, 22, "rgba(0,0,0,0.25)");
  s += IMG(window.PRODUCT_STICKER, 370, 480, 340, 607);
  s += paperLabel(540, 330, 560, 96, 130) +
    TX(540, 322, "BOTOL MINUM", 46, "#D93A2B", 900, "middle") +
    TX(540, 362, "TEMAN DI MEJA KERJA", 28, NAVY, 800, "middle");
  /* angka besar 8 GELAS, pop saat kata diucapkan */
  const ap = easeOutBack(clamp((T - A("delapan gelas")) / 0.35, 0, 1));
  if (ap > 0) {
    s += `<g opacity="${ap.toFixed(2)}" transform="translate(860 620) scale(${Math.max(ap, 0.01)}) translate(-860 -620)">` +
      TX(860, 600, "8", 170, CORAL, 900, "middle") +
      TX(860, 680, "GELAS", 54, NAVY, 900, "middle") + `</g>`;
  }
  s += checkBadge(860, 800, "ISI LAGI", WT(4, "lagi"), T, 30);
  return s;
}

/* ---------- G5: closing — seminggu, badan enteng + ajakan ---------- */
function g5(T) {
  let s = R(0, 0, 1080, 1920, 0, NIGHT);
  s += stars(24, 21, 420) + moon(880, 190);
  const k = kid(420, 980, 1.05, { arm: "down", look: "sleep", T, F: Math.round(T * 30) });
  s += k.svg;
  s += TX(620, 900, "Z", 44, "#FFE45C", 900, "middle") +
    TX(660, 840, "Z", 54, "#FFE45C", 900, "middle") +
    TX(710, 770, "Z", 64, "#FFE45C", 900, "middle");
  const ctaT = A("besok");
  const cp = easeOutBack(clamp((T - ctaT) / 0.35, 0, 1));
  if (cp > 0) {
    s += `<g opacity="${cp.toFixed(2)}" transform="translate(540 620) scale(${Math.max(cp, 0.01)}) translate(-540 -620)">` +
      paperLabel(540, 620, 760, 260, 170) +
      TX(540, 580, "COBA BESOK YA!", 64, "#D93A2B", 900, "middle") +
      TX(540, 648, "botolnya taruh di meja malam ini.", 40, NAVY, 800, "middle") +
      TX(540, 706, "Komen di bawah ya!", 40, NAVY, 800, "middle") + `</g>`;
  }
  return s;
}

const SCENES = { 1: g1, 2: g2, 3: g3, 4: g4, 5: g5 };

/* ---------- renderFrame: transisi sobek + adegan + caption ---------- */
window.renderFrame = function (F) {
  const T = F / 30;
  const g = CUES.groups.find(gr => T >= gr.start && T < gr.end) ||
    CUES.groups[CUES.groups.length - 1];
  const TRANS = 0.25;
  let s = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><filter id="SH" x="-20%" y="-20%" width="140%" height="140%">` +
    `<feDropShadow dx="0" dy="9" stdDeviation="6" flood-color="#000000" flood-opacity="0.30"/></filter></defs>`;
  if (g.id > 1 && T < g.start + TRANS) {
    const p = clamp((T - (g.start - TRANS)) / (2 * TRANS), 0, 1);
    const tearY = lerp(1920, 0, p);
    s += `<defs><clipPath id="clipOld"><rect x="0" y="0" width="1080" height="${Math.max(tearY, 0.1)}"/></clipPath>` +
      `<clipPath id="clipNew"><rect x="0" y="${tearY}" width="1080" height="${Math.max(1920 - tearY, 0.1)}"/></clipPath></defs>`;
    s += `<g clip-path="url(#clipOld)">${SCENES[g.id - 1](T)}</g>`;
    s += `<g clip-path="url(#clipNew)">${SCENES[g.id](T)}</g>`;
    let zig = `M 0 ${tearY}`;
    for (let x = 0; x <= 1080; x += 54) zig += ` L ${x} ${tearY + (hash(x, 9) - 0.5) * 26}`;
    zig += ` L 1080 ${tearY + 30} L 0 ${tearY + 30} Z`;
    s += PATH(zig, CREAM, SH);
  } else {
    s += SCENES[g.id](T);
  }
  s += caption(T);
  s += `</svg>`;
  document.getElementById("stage").innerHTML = s;
};
