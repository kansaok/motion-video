/* scenes.js — TEMPLATE bi1mp-bedah-produk (skill3, MODE 1 BONGKAR, Gaya B)
   ======================================================================
   CARA PAKAI: salin folder proyek ini per video, lalu ubah HANYA
   bagian yang ditandai CONTOH di bawah:
   1. GROUP_META — kicker + judul 2 baris (<=19 karakter/baris) +
      kw (kata yang jadi oranye). Bila GROUP_META dibuat dari
      Python, tulis kw dengan json.dumps(m["kw"]) — JANGAN
      f-string list (pernah bikin highlight oranye mati total).
   2. CAM_KEYS — dihitung dari CUES.groups di bawah, jadi ikut
      panjang VO apa pun. Ubah titik zoom (cx,cy,s) per produk.
      L0 lebar -> L1 bodi (x3-4) -> L2 mekanisme (x2-3) ->
      L3 mikro (x5-8) -> pull-back ke hasil.
   3. worldSVG — ganti isi dunia dengan duniamu. Satu dunia
      kontinu 1080x1920; kamera yang bergerak, bukan adegan
      yang diganti. Penampang yang diasumsikan WAJIB lencana
      "ILUSTRASI" (ilustrasiBadge di bawah).
   4. wordTime() sudah strip : ; — anchor kata yang di naskah
      diikuti titik dua ("gampang:") tetap ketemu.
   5. Sticker di engine.js ini SUDAH pakai radius ikut lebar
      teks (port perbaikan skill6 2026-11-27) — teks panjang
      tidak meluber dari starburst.
   6. MODE 2 (tumpukan lapisan/hitungan) TIDAK punya template
      engine — bangun per SKILL.md bagian MODE 2 (satu wadah +
      daftar lapisan + counter). Template ini MODE 1 saja.
   Produk contoh: botol baja isi ulang. Naskah contoh:
   examples/script.txt (6 kalimat, 6 grup). */
const GROUP_META = [
  { kicker: "BOTOL BAJA", title: ["GUE KIRA BOTOL", "CUMA |DICAT|"], kw: ["DICAT"] },
  { kicker: "BOTOL BAJA", title: ["GUE POTONG SATU,", "DINDINGNYA |DOBEL|"], kw: ["DOBEL"] },
  { kicker: "BOTOL BAJA", title: ["LUAR BAJA, DALAM", "BAJA, TENGAH |VAKUM|"], kw: ["VAKUM"] },
  { kicker: "BOTOL BAJA", title: ["VAKUM BIKIN PANAS", "NGGAK BISA |KABUR|"], kw: ["KABUR"] },
  { kicker: "BOTOL BAJA", title: ["AIR DINGIN TETAP", "|DINGIN| SEHARIAN"], kw: ["DINGIN"] },
  { kicker: "BOTOL BAJA", title: ["BUKAN CATNYA", "YANG MAHAL, |VAKUM|NYA"], kw: ["VAKUM"] },
];
/* --- kamera: dihitung dari grup cues (ikut panjang VO) --- */
const _G = CUES.groups;
const CAM_KEYS = [
  [0, 1.0, 540, 920],
  [_G[1].start, 1.0, 540, 920],
  [_G[1].start + 1.2, 2.6, 540, 950],
  [_G[2].start, 2.6, 540, 950],
  [_G[2].start + 0.9, 4.2, 540, 900],
  [_G[4].start, 4.2, 540, 900],
  [_G[4].start + 0.8, 1.25, 600, 1000],
  [_G[5].start, 1.25, 600, 1000],
  [_G[5].start + 0.8, 1.0, 540, 920],
  [_G[5].end, 1.0, 540, 920],
];
const SP = (d, color, w, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" ${extra}/>`;
function wordTime(sent, word) {
  const w = CUES.words.find(x => x.sent === sent && x.w.toLowerCase().replace(/[?.,!:;—]/g, "") === word.toLowerCase());
  return w ? w.s : null;
}

/* --- DUNIA CONTOH: ruang + meja (permukaan y=1400) + botol baja
   besar di tengah. Penampang dinding dobel digambar sebagai pita
   potong di badan botol (y 980-1120): baja luar | vakum | baja
   dalam — pita inilah yang di-zoom di L2. --- */
function room(T) {
  let s = "";
  // dunia dilebihkan ke segala sisi supaya kamera tidak pernah memperlihatkan tepi hitam
  s += R(-600, -600, 2280, 1500, 0, "#F2EEE5") + R(-600, 900, 2280, 1700, 0, "#ECE9E0");
  for (let y = 120; y < 900; y += 120) s += LN(0, y, 1080, y, "#E4DFD4", 2);
  s += R(0, 876, 1080, 24, 0, "#D8D4CA");
  s += R(0, 900, 1080, 1020, 0, "#ECE9E0");
  for (let y = 1030; y < 1920; y += 130) s += LN(0, y, 1080, y, "#DFDBD1", 2);
  for (let x = 150; x < 1080; x += 150) s += LN(x, 900, x, 1920, "#DFDBD1", 2);
  // jendela + jam
  s += R(120, 660, 300, 340, 10, "#BFE3F5", SW(4));
  s += LN(270, 660, 270, 1000, "#151618", 4) + LN(120, 830, 420, 830, "#151618", 4);
  s += C(880, 730, 72, "#FCFAF5", SW(4)) + C(880, 730, 5, "#151618");
  // meja (permukaan y=1400)
  s += R(140, 1400, 800, 26, 8, "#8A5A2B", SW(3)) +
    R(170, 1426, 24, 260, 4, "#6E4522", SW(2)) + R(886, 1426, 24, 260, 4, "#6E4522", SW(2));
  s += E(540, 1400, 260, 18, "rgba(0,0,0,0.18)");
  return s;
}

/* --- botol baja: tutup + badan + label; pita potong penampang --- */
function bottle(T) {
  let s = "";
  // tutup
  s += R(480, 640, 120, 70, 14, "#2E8C82", SW(3)) + R(480, 640, 120, 22, 14, "#257067");
  // badan luar
  s += R(420, 710, 240, 690, 40, "#B9C4C9", SW(3));
  s += R(440, 710, 26, 690, 12, "#DDE5E8") + R(620, 710, 14, 690, 7, "#8A979C");
  // label
  s += R(420, 1180, 240, 120, 10, "#D9480F") +
    (camAt(T).s < 3 ? TX(540, 1256, "BAJA", 54, "#FFFFFF", 800, "middle") : "");   // saat zoom dalam, teks ini di luar layar
  // pita potong penampang (y 980-1120): baja luar | vakum | baja dalam
  s += R(420, 980, 240, 140, 0, "#909398", SW(3));
  s += R(436, 980, 34, 140, 0, "#3E454C") + R(610, 980, 34, 140, 0, "#3E454C");
  s += R(470, 980, 140, 140, 0, "#DCE6EE");
  for (let i = 0; i < 5; i++) {
    const dx = 490 + i * 26, dy = 1010 + ((T * 22 + i * 47) % 80);
    s += C(dx, dy, 7, "#6FA8DC") + C(dx + 12, dy + 18, 5, "#6FA8DC");
  }
  // garis panas: panah oranye keluar (hanya G4, saat kata "panas")
  const g4 = _G[3].start, g5 = _G[4].start;
  const heat = smooth(g4, g4 + 0.4, T) * (1 - smooth(g5 - 0.3, g5, T));
  if (heat > 0.01) {
    for (let i = 0; i < 3; i++) {
      const yy = 860 - ((T * 60 + i * 70) % 180);
      s += `<g opacity="${heat.toFixed(2)}">` +
        SP(`M 620 ${yy + 40} L 620 ${yy}`, "#F26B2A", 6) +
        P(`620,${yy - 14} 608,${yy + 8} 632,${yy + 8}`, "#F26B2A") + `</g>`;
    }
  }
  return s;
}

/* --- cutout produk asli (opsional): ganti contoh-produk.png dengan
   cutoutmu (tools/cutout_product.py). Muncul di G5 pull-back,
   entrance easeOutBack 0,6 dtk + bayangan kontak. --- */
function heroProduct(T) {
  const t0 = _G[4].start;
  if (T < t0) return "";
  const q = clamp((T - t0) / 0.6, 0, 1);
  const p = easeOutBack(q);
  const sc = lerp(0.86, 1.0, p), dy = lerp(24, 0, p);
  const cx = 830, baseY = 1400, w = 170, h = w * 750 / 440;
  const imgX = cx - 0.5 * w, imgY = baseY - 0.999 * h;
  return `<g opacity="${q.toFixed(2)}">` +
    `<ellipse cx="${cx}" cy="${baseY}" rx="${(66 + 16 * q).toFixed(1)}" ry="10" fill="#000000" opacity="${(0.31 * q).toFixed(2)}"/>` +
    `<g transform="translate(${cx} ${baseY + dy}) scale(${sc.toFixed(3)}) translate(${-cx} ${-baseY})">` +
    `<image href="produk.png" x="${imgX.toFixed(1)}" y="${imgY.toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>` +
    `</g></g>`;
}

function worldSVG(T, g) {
  let s = "";
  s += room(T);
  s += bottle(T);
  s += heroProduct(T);
  return s;
}

/* --- lencana ILUSTRASI: penampang diasumsikan, tampil G3-G4 --- */
function ilustrasiBadge(T) {
  const env = smooth(_G[2].start, _G[2].start + 0.3, T) * (1 - smooth(_G[4].start - 0.3, _G[4].start, T));
  if (env <= 0.01) return "";
  return `<g opacity="${env.toFixed(2)}">` + R(60, 400, 210, 52, 16, "#1B1B1F") +
    TX(165, 435, "ILUSTRASI", 26, "#FFFFFF", 700, "middle", "DejaVu Sans Mono", 'letter-spacing="3"') + `</g>`;
}

function labels(T, g, cam) {
  const A = CUES.anchors;
  let s = "";
  if (g.id === 2 && A["dobel"] !== undefined) s += labelPill(cam, 540, 780, "DINDING DOBEL", A["dobel"], T, 1);
  if (g.id === 3 && A["vakum"] !== undefined) {
    s += labelPill(cam, 470, 1050, "VAKUM", A["vakum"], T, -1);
    s += labelPill(cam, 436, 1000, "BAJA LUAR", A["vakum"], T, -1);
    s += ilustrasiBadge(T);
  }
  if (g.id === 4 && A["panas"] !== undefined) s += labelPill(cam, 620, 860, "PANAS NGGAK KABUR", A["panas"], T, 1);
  if (g.id === 5 && A["dingin"] !== undefined) s += labelPill(cam, 540, 1250, "DINGIN SEHARIAN", A["dingin"], T, 1);
  return s;
}

function stickers(T) {
  const A = CUES.anchors;
  let s = "";
  const potongT = wordTime(1, "potong");
  if (potongT !== null) s += sticker(850, 880, "KLAK!", potongT, T, -8);
  if (A["vakum"] !== undefined) s += sticker(800, 600, "KETEMU!", A["vakum"], T, 6);
  return s;
}

/* --- kartu penutup (screen-space, G6): pertanyaan akhir --- */
function questionCard(T) {
  const t0 = _G[5].start;
  if (T < t0) return "";
  const p = easeOutBack(clamp((T - t0) / 0.3, 0, 1));
  if (p < 0.01) return "";
  return `<g opacity="${clamp(p, 0, 1).toFixed(2)}">` +
    R(90, 860, 900, 220, 24, "#FEFFFA", SW(3)) +
    TX(540, 950, "JADI BUKAN CATNYA", 44, "#151618", 800, "middle") +
    TX(540, 1010, "YANG MAHAL, TAPI VAKUMNYA.", 40, "#D9480F", 800, "middle") + `</g>`;
}

function defs(T) {
  return `<defs>
    <linearGradient id="headfade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ECE9E0" stop-opacity="0.97"/>
      <stop offset="1" stop-color="#ECE9E0" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
}

window.renderFrame = function (F) {
  const T = F / FPS;
  const g = CUES.groups.find(gr => T >= gr.start && T < gr.end) ||
    CUES.groups[CUES.groups.length - 1];
  const cam = camAt(T);
  const cam2 = camAt(T + 0.06);
  const rate = Math.abs(Math.log(cam2.s) - Math.log(cam.s)) / 0.06;
  const world = worldSVG(T, g);
  const wrap = w => `<g transform="translate(540 960) scale(${w.s}) translate(${-w.cx} ${-w.cy})">${world}</g>`;
  let camGroup = wrap(cam);
  if (rate > 0.8) camGroup = `<g transform="translate(540 960) scale(${(cam.s * 0.92).toFixed(3)}) translate(${-cam.cx} ${-cam.cy})" opacity="0.35">${world}</g>` + camGroup;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${defs(T)}${camGroup}${header(T, g)}${labels(T, g, cam)}${stickers(T)}${questionCard(T)}${caption(T)}</svg>`;
  document.getElementById("stage").innerHTML = svg;
};
