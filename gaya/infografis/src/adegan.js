/* scenes.js — STARTER untuk bi1mp-infografis (skill4).
   Proyek contoh "baca 10 menit sehari" (6 kalimat, 6 grup).
   PERINGATAN: angka di contoh ini (10 menit, 7 hari, 80%) adalah ILUSTRASI
   dari naskah contoh — ganti dengan angka ASLI dari naskahmu. Jangan pakai
   angka contoh untuk video sungguhan.
   Klasifikasi per grup (SKILL.md): DATA = kartu/angka/chart, CERITA = tokoh
   flat + latar sederhana. Campur keduanya; satu adegan = 1 fokus besar
   (>=40% lebar) + 1-2 pendukung, maks ~15 elemen.
   Mode gaya per grup: GROUP_MODE (TERANG default; A-F lihat engine.js).
   Transisi masuk tiap grup: GROUP_TRANS ('slide' default, 'wipe', 'carousel').
   Zona aman: ilustrasi/kartu y 150-1250, caption ~1405. */
const GROUP = id => CUES.groups[id - 1];
const A = k => CUES.anchors[k];
const WT = (sent, word) => {
  const w = CUES.words.find(w => w.sent === sent && w.w.toLowerCase().replace(/[?.,!:;]/g, "") === word);
  return w ? w.s : null;
};
const GROUP_MODE = { 1: "TERANG", 2: "TERANG", 3: "TERANG", 4: "A", 5: "TERANG", 6: "TERANG" };
const GROUP_TRANS = { 3: "wipe", 5: "carousel" };

/* bungkus pop easeOutBack di t0 (untuk badge/kartu yang muncul per kata) */
function pop(cx, cy, inner, t0, T, dur = 0.3) {
  if (t0 == null) return "";
  const p = easeOutBack(clamp((T - t0) / dur, 0, 1));
  if (p <= 0) return "";
  return `<g opacity="${p.toFixed(2)}" transform="translate(${cx} ${cy}) scale(${Math.max(p, 0.01)}) translate(${-cx} ${-cy})">${inner}</g>`;
}

/* ---------- G1: DATA — judul bookend + counter 10 menit ---------- */
function g1(T) {
  const m = modeOf(1);
  let s = bg(1);
  s += card(140, 300, 800, 560, 36, m);
  s += TX(540, 420, "BACA TIAP HARI", 54, m.muted, 800, "middle");
  s += counterText(540, 640, 10, T, A("sepuluh menit"), 230, m.accent, { weight: 800 });
  s += TX(540, 740, "MENIT", 64, m.text, 800, "middle");
  s += TX(540, 800, "kedengarannya kecil, efeknya numpuk", 36, m.muted, 600, "middle");
  s += person(540, 980, 0.85, m.accent, "berpikir", { mode: m, T, F: Math.round(T * 30) });
  return s;
}

/* ---------- G2: DATA — timeline 7 hari + 1 bab ---------- */
function g2(T) {
  const m = modeOf(2);
  let s = bg(2);
  s += card(140, 260, 800, 420, 36, m);
  s += TX(540, 350, "DALAM 7 HARI", 52, m.text, 800, "middle");
  s += counterText(540, 520, 1, T, A("tujuh hari"), 150, m.accent, { suffix: " BAB", weight: 800 });
  s += TX(540, 600, "selesai tanpa dikejar deadline", 36, m.muted, 600, "middle");
  s += timelineBraces(140, 900, 800, [1, 2, 3, 4, 5, 6, 7], "TUJUH HARI", T, A("tujuh hari"), { accent: m.accent, mode: m });
  s += person(180, 1100, 0.6, "#00A6A6", "berdiri", { mode: m, T, F: Math.round(T * 30) });
  return s;
}

/* ---------- G3: DATA — 3 badge berubah, pop satu-satu ---------- */
function g3(T) {
  const m = modeOf(3);
  let s = bg(3);
  s += card(140, 220, 800, 220, 36, m);
  s += TX(540, 300, "3 HAL YANG BERUBAH", 52, m.text, 800, "middle");
  s += TX(540, 370, "dalam seminggu pertama", 34, m.muted, 600, "middle");
  const items = [
    ["FOKUS LEBIH PANJANG", A("tiga hal"), "#FF5A5F"],
    ["KOSAKATA NAMBAH", WT(2, "kosakata"), "#00A6A6"],
    ["TIDUR LEBIH NYENYAK", WT(2, "tidur"), "#3D5AFE"],
  ];
  items.forEach(([txt, t0, col], i) => {
    const cy = 560 + i * 190;
    s += pop(540, cy, badge(540, cy, txt, col, { mode: m }), t0, T);
  });
  return s;
}

/* ---------- G4: DATA (mode A gelap) — banding 2 kartu ---------- */
function g4(T) {
  const m = modeOf(4);
  let s = bg(4);
  s += TX(540, 260, "BANDINGIN:", 54, m.text, 800, "middle");
  /* kiri redup + silang: scroll 1 jam */
  s += pop(300, 560, card(90, 340, 420, 440, 32, m) +
    TX(300, 470, "SCROLL", 46, m.muted, 800, "middle") +
    TX(300, 580, "1 JAM", 80, m.muted, 800, "middle") +
    TX(300, 660, "hilang, nggak ada", 32, m.muted, 600, "middle") +
    TX(300, 700, "yang nyangkut", 32, m.muted, 600, "middle"), A("scroll"), T);
  s += pop(300, 560, SP("M 240 500 L 360 620 M 360 500 L 240 620", "#FF5A5F", 12), WT(3, "nyangkut"), T, 0.25);
  /* kanan menyala + centang: baca 10 menit */
  s += pop(780, 560, cardAccent(570, 340, 420, 440, 32, m.accent) +
    TX(780, 470, "BACA", 46, "#0C0C0C", 800, "middle") +
    TX(780, 580, "10 MENIT", 72, "#0C0C0C", 800, "middle") +
    TX(780, 660, "satu bab selesai", 32, "#0C0C0C", 600, "middle") +
    TX(780, 700, "tanpa dikejar", 32, "#0C0C0C", 600, "middle"), WT(3, "henti"), T);
  s += pop(920, 400, C(920, 400, 36, "#0C0C0C") +
    SP("M 902 400 L 916 414 L 940 384", "#A8D8BC", 9), WT(3, "henti"), T, 0.25);
  s += arrowTrend(540, 1000, true, m.accent, 1.2);
  s += TX(540, 1120, "yang satu numpuk, yang satu hilang", 36, m.muted, 600, "middle");
  return s;
}

/* ---------- G5: DATA — donut 80% + pictogram 8 dari 10 ---------- */
function g5(T) {
  const m = modeOf(5);
  const acc = "#00A6A6";
  let s = bg(5);
  s += card(140, 220, 800, 560, 36, m);
  s += donutChart(540, 480, 150, 0.8, acc, T, A("delapan puluh persen"), { mode: m });
  s += counterText(540, 510, 80, T, A("delapan puluh persen"), 110, m.text, { suffix: "%", weight: 800 });
  s += TX(540, 700, "yang nyoba, jadi lebih gampang mulai lagi", 34, m.muted, 600, "middle");
  s += TX(540, 880, "8 DARI 10 ORANG", 44, m.text, 800, "middle");
  s += pictogram(540, 1030, 8, 10, acc, T, A("delapan puluh persen"), { mode: m });
  return s;
}

/* ---------- G6: CERITA — closing bookend, sama seperti judul ---------- */
function g6(T) {
  const m = modeOf(6);
  let s = bg(6);
  s += card(140, 300, 800, 560, 36, m);
  s += TX(540, 420, "MULAI MALAM INI", 54, m.text, 800, "middle");
  s += counterText(540, 640, 10, T, A("malam ini"), 230, m.accent, { weight: 800 });
  s += TX(540, 740, "MENIT AJA", 64, m.text, 800, "middle");
  s += TX(540, 800, "bukunya taruh di samping bantal", 36, m.muted, 600, "middle");
  s += person(540, 980, 0.85, m.accent, "berdiri", { mode: m, T, F: Math.round(T * 30) });
  return s;
}

const SCENES = { 1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6 };
