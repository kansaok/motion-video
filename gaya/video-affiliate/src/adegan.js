/* scenes.js — TEMPLATE bi1mp-video-affiliate (skill6 baru)
   ============================================================
   CARA PAKAI: salin folder proyek ini per video, lalu ubah HANYA
   bagian yang ditandai CONTOH di bawah:
   1. GROUP_META — kicker + judul 2 baris (<=19 karakter/baris) +
      kw (kata yang jadi oranye) + cap (kotak caption header).
      Bila GROUP_META dibuat dari Python, tulis kw dengan
      json.dumps(m["kw"]) — JANGAN f-string list (pernah bikin
      highlight oranye mati total, kumis kucing 28 Nov).
   2. SENT_POSE — pose per KALIMAT. Presenter SELALU di kiri
      x=110 (bila di kanan, caption lebar tidak muat lalu memudar
      sampai 0 — jaring kasa, 11 chunk hilang). Pindah posisi
      WAJIB jalan (poseNow sudah menangani, jangan teleport).
   3. CAM_KEYS — dihitung dari CUES.groups di bawah, jadi ikut
      panjang VO apa pun. Ubah titik zoom (cx,cy,s) per produk.
   4. worldSVG — ganti isi ruangan + produk dengan duniamu.
      Produk cutout: public/product/contoh-produk.png (ganti
      dengan cutoutmu; lihat tools/cutout_product.py).
   5. BADGE ada di engine.js (const BADGE) — GANTI per video:
      ["00","NAMA PRODUK"]. Lupa ganti = badge video lama
      tampil di semua frame.
   6. Demo frame dan kartu info HARUS di grup berbeda (demo di
      G4, kartu di G3 di template ini) — kalau satu grup, kartu
      (x480-1020) menutup demo frame (x740-980).
   7. wordTime() sudah strip : ; — anchor kata yang di naskah
      diikuti titik dua ("gampang:") tetap ketemu.
   Produk contoh template ini: botol baja isi ulang (netral,
   tanpa klaim kesehatan). Naskah contoh: examples/script.txt
   (6 kalimat, 5 grup). */

const BADGE = ["01", "BOTOL BAJA"];   // lencana kanan atas: ["nomor", "nama produk"]
const CTA_GROUP = 5;

/* --- meta header per grup (id 1..5) --- */
const GROUP_META = [
  { kicker: "DULU GUE KIRA", title: ["BOTOL PLASTIK", "PALING |GAMPANG|"], kw: ["GAMPANG"], cap: "SEHARI 3 BOTOL" },
  { kicker: "SAMPAH NUMPUK", title: ["DOMPET IKUT", "|TIPIS|"], kw: ["TIPIS"], cap: "TIAP MINGGU" },
  { kicker: "TERUS KETEMU", title: ["BOTOL |BAJA|", "SEKALI BELI"], kw: ["BAJA"], cap: "BERTAHUN-TAHUN", capKey: true },
  { kicker: "KENAPA AWET", title: ["DINDING |DOBEL|", "TUTUP RAPAT"], kw: ["DOBEL"], cap: "DINGIN SEHARIAN" },
  { kicker: "LO TIM YANG MANA", title: ["TIM PLASTIK", "ATAU TIM |BAJA|?"], kw: ["BAJA"], cap: "KOMEN DI BAWAH", capKey: true },
];

/* --- kamera: dihitung dari grup cues (ikut panjang VO) ---
   G1-G2 L0 lebar | G3 zoom bedah ke produk (s 2,2) |
   G4 tahan zoom | G5 pull-back ke lebar. */
const _G = CUES.groups;
const CAM_KEYS = [
  [0, 1.0, 540, 920],
  [_G[2].start, 1.0, 540, 920],
  [_G[2].start + 1.2, 2.2, 800, 1020],
  [_G[4].start, 2.2, 800, 1020],
  [_G[4].start + 0.8, 1.0, 540, 920],
  [_G[4].end, 1.0, 540, 920],
];

/* --- tone per grup (id -> kelabu/biru/sore) --- */
const TONE = { "2": "kelabu" };

/* --- pose per KALIMAT (indeks kalimat 0..5). x=110 = kiri. --- */
const SENT_POSE = [
  { who: "ayah", pose: "point", expr: "kaget", x: 110, y: 1072, s: 1.25 },
  { who: "ayah", pose: "point", expr: "sedih", x: 110, y: 1072, s: 1.25 },
  { who: "ayah", pose: "point", expr: "senyum", x: 110, y: 1072, s: 1.25 },
  { who: "ayah", pose: "hold", expr: "senyum", x: 110, y: 1072, s: 1.25 },
  { who: "ayah", pose: "point", expr: "bangga", x: 110, y: 1072, s: 1.25 },
  { who: "ayah", pose: "point", expr: "senyum", x: 110, y: 1210, s: 1.05 },
];
const SP = (d, color, w, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" ${extra}/>`;
function wordTime(sent, word) {
  const w = CUES.words.find(x => x.sent === sent && x.w.toLowerCase().replace(/[?.,!:;—]/g, "") === word.toLowerCase());
  return w ? w.s : null;
}
function curSent(T) {
  const w = CUES.words.find(w => T >= w.s && T < w.e);
  if (w) return w.sent;
  let s = 0;
  for (const wd of CUES.words) { if (wd.e <= T) s = wd.sent; else break; }
  return s;
}
function speak(T) { return CUES.words.some(w => T >= w.s && T <= w.e); }
const WALK_SPEED = 580;
function poseNow(T) {
  const si = curSent(T);
  const cur = SENT_POSE[si], prev = SENT_POSE[Math.max(0, si - 1)];
  const start = (CUES.words.find(w => w.sent === si) || { s: 0 }).s;
  const dx = cur.x - prev.x, dy = cur.y - prev.y, ds = cur.s - prev.s;
  const dist = Math.hypot(dx, dy);
  const walkDur = dist > 4 ? clamp(dist / WALK_SPEED, 0.5, 1.2) : 0;
  const wp = walkDur > 0 ? clamp((T - start) / walkDur, 0, 1) : 1;
  const we = easeInOutCubic(wp);
  const x = lerp(prev.x, cur.x, we), y = lerp(prev.y, cur.y, we), s = lerp(prev.s, cur.s, we);
  const a1 = POSE7[cur.pose];
  let angles, pose = cur.pose, walkBlend = 0, legAmp = 0, walkRamp = 1;
  if (walkDur > 0 && wp < 1) {
    pose = "walk";
    walkBlend = smooth(0.6, 1, wp);
    walkRamp = smooth(0, 0.15, wp);
    legAmp = walkRamp * (1 - smooth(0.7, 1, wp));
    angles = POSE7.walk.map((v, i) => lerp(v, a1[i], walkBlend));
  } else if (walkDur > 0) {
    angles = a1;
  } else {
    const q = smooth(start, start + 0.4, T);
    const a0 = POSE7[prev.pose];
    angles = a1.map((v, i) => lerp(a0[i], v, q));
  }
  return { ...cur, x, y, s, pose, angles, walking: wp < 1, walkBlend, legAmp, walkRamp };
}

/* --- latar dasar: dinding + lis + lantai ubin --- */
function zoneBase(x0, wall, line, floor, floorLine, dark) {
  let s = "";
  s += R(x0, 0, 1080, 900, 0, wall);
  for (let y = 120; y < 900; y += 120) s += LN(x0, y, x0 + 1080, y, line, 2);
  s += R(x0, 876, 1080, 24, 0, dark ? "#232838" : "#D8D4CA");
  s += R(x0, 900, 1080, 1020, 0, floor);
  for (let y = 1030; y < 1920; y += 130) s += LN(x0, y, x0 + 1080, y, floorLine, 2);
  for (let x = x0 + 150; x < x0 + 1080; x += 150) s += LN(x, 900, x, 1920, floorLine, 2);
  return s;
}
function windowAt(x, y, w, h, sky, cloudOp) {
  let s = R(x, y, w, h, 10, sky, SW(4));
  s += E(x + w * 0.3, y + h * 0.25, w * 0.2, h * 0.07, "#FFFFFF", `opacity="${cloudOp}"`);
  s += E(x + w * 0.65, y + h * 0.45, w * 0.22, h * 0.08, "#FFFFFF", `opacity="${cloudOp}"`);
  s += LN(x + w / 2, y, x + w / 2, y + h, "#151618", 4) + LN(x, y + h / 2, x + w, y + h / 2, "#151618", 4);
  return s;
}
function wallClock(cx, cy, r, T) {
  const a1 = -Math.PI / 2;
  return C(cx, cy, r, "#FCFAF5", SW(4)) +
    C(cx, cy, 5, "#151618") +
    LN(cx, cy, cx + r * 0.55 * Math.cos(a1 + 2.1), cy + r * 0.55 * Math.sin(a1 + 2.1), "#151618", 6) +
    LN(cx, cy, cx + r * 0.8 * Math.cos(a1 + 0.35), cy + r * 0.8 * Math.sin(a1 + 0.35), "#151618", 4);
}

/* --- DUNIA CONTOH: satu ruang — sofa kiri, meja kanan (permukaan
   y=1180) + produk cutout di atas meja. Ganti dengan duniamu. --- */
function roomZone(T, g) {
  let s = zoneBase(0, "#F2EEE5", "#E4DFD4", "#ECE9E0", "#DFDBD1", false);
  s += windowAt(120, 660, 300, 340, "#BFE3F5", 0.6);
  s += wallClock(880, 730, 72, T);
  s += R(80, 1150, 560, 260, 22, "#7FB09A", SW(4)) +
    R(80, 980, 560, 200, 22, "#8FC0AB", SW(4)) +
    R(120, 1030, 200, 130, 16, "#F6C453", SW(3)) + R(360, 1030, 200, 130, 16, "#E8A96B", SW(3));
  s += R(120, 1520, 840, 300, 16, "#E8D9B8", SW(3)) + R(160, 1560, 760, 220, 12, "#D9C69A");
  s += R(700, 1180, 340, 26, 8, "#8A5A2B", SW(3)) +
    R(720, 1206, 24, 240, 4, "#6E4522", SW(2)) + R(996, 1206, 24, 240, 4, "#6E4522", SW(2));
  return s;
}

/* --- produk hero: cutout PNG di atas meja (skill rule: entrance
   easeOutBack 0,6 dtk, skala 0,86->1, naik +24->0, opasitas 0->1;
   bayangan kontak mendarat BERBARENGAN). File cutoutmu ganti
   contoh-produk.png; isi alpha 440x750, dasar isi 99,9% tinggi. --- */
const HERO_FADE = CUES.groups[CUES.groups.length - 1].start;
function heroProduct(T) {
  const t0 = CUES.anchors["baja"];
  if (t0 === undefined || T < t0) return "";
  const q = clamp((T - t0) / 0.6, 0, 1);
  const p = easeOutBack(q);
  const fade = 1 - smooth(HERO_FADE - 0.3, HERO_FADE, T);
  if (fade <= 0.01) return "";
  const sc = lerp(0.86, 1.0, p), dy = lerp(24, 0, p);
  const cx = 870, baseY = 1180, w = 230, h = w * 750 / 440;
  const imgX = cx - 0.5 * w, imgY = baseY - 0.999 * h;
  return `<g opacity="${(q * fade).toFixed(2)}">` +
    `<ellipse cx="${cx}" cy="${baseY}" rx="${(88 + 22 * q).toFixed(1)}" ry="12" fill="#000000" opacity="${(0.31 * q * fade).toFixed(2)}"/>` +
    `<g transform="translate(${cx} ${baseY + dy}) scale(${sc.toFixed(3)}) translate(${-cx} ${-baseY})">` +
    `<image href="produk.png" x="${imgX.toFixed(1)}" y="${imgY.toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>` +
    `</g></g>`;
}

/* --- demo berbingkai (screen-space, kanan): foto asli, pop-in
   easeOutBack 0,3 dtk di kata anchor. --- */
function demoFrame(T, file, iw, ih, t0, t1, fw = 300, fx = 700) {
  if (t0 === null || t0 === undefined || T < t0) return "";
  const env = 1 - smooth(t1 - 0.3, t1, T);
  if (env <= 0.01) return "";
  const p = easeOutBack(clamp((T - t0) / 0.3, 0, 1));
  const imgW = fw - 24, imgH = imgW * ih / iw;
  const fh = imgH + 24;
  const fy = 700 + (519 - fh) / 2;
  const cx = fx + fw / 2, cy = fy + fh / 2;
  return `<g opacity="${env.toFixed(2)}"><g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${Math.max(p, 0.01).toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})">` +
    R(fx + 8, fy + 12, fw, fh, 14, "rgba(0,0,0,0.22)") +
    R(fx, fy, fw, fh, 14, "#FEFFFA", SW(3)) +
    `<image href="${file}" x="${fx + 12}" y="${(fy + 12).toFixed(1)}" width="${imgW}" height="${imgH.toFixed(1)}"/>` +
    `</g></g>`;
}

/* --- kartu angka (screen-space): angka HANYA dari naskah. --- */
function numCard(T, t0, t1, x, y, w, h, big, sub, accent, bigPx = 64) {
  if (t0 === null || t0 === undefined || T < t0) return "";
  const env = 1 - smooth(t1 - 0.3, t1, T);
  if (env <= 0.01) return "";
  const p = easeOutBack(clamp((T - t0) / 0.3, 0, 1));
  const cx = x + w / 2, cy = y + h / 2;
  return `<g opacity="${env.toFixed(2)}"><g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${Math.max(p, 0.01).toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})">` +
    R(x + 6, y + 10, w, h, 20, "rgba(0,0,0,0.22)") +
    R(x, y, w, h, 20, "#FEFFFA", SW(3)) +
    R(x, y, w, 52, 20, accent) + R(x, y + 26, w, 26, 0, accent) +
    TX(cx, y + 38, sub, 24, "#FFFFFF", 800, "middle", "DejaVu Sans Mono", 'letter-spacing="2"') +
    TX(cx, y + h - 52, big, bigPx, "#D9480F", 800, "middle") +
    `</g></g>`;
}

/* --- KARTU di G3, DEMO di G4 — JANGAN satu grup (menutup). --- */
function cards(T, g) {
  const A = CUES.anchors;
  let s = "";
  if (g.id === 3) s += numCard(T, A["baja"], _G[3].start, 60, 980, 380, 180, "TAHUNAN", "SEKALI BELI", "#2E8C82", 48);
  return s;
}
function screenPill(px, py, tx, ty, txt, t0, T) {
  if (t0 === null || t0 === undefined) return "";
  const p = easeOutBack(clamp((T - t0) / 0.25, 0, 1));
  if (p < 0.01) return "";
  const tw = measure(txt, 30, 800) + 36;
  const op = clamp(p, 0, 1);
  const cx0 = px + tw / 2, cy0 = py + 26;
  return `<g opacity="${op}">` +
    LN(tx, ty, cx0, py + 52, "#151618", 3) + C(tx, ty, 6, "#D9480F") +
    `<g transform="translate(${cx0.toFixed(1)},${cy0.toFixed(1)}) scale(${Math.max(p, 0.01)}) translate(${(-cx0).toFixed(1)},${(-cy0).toFixed(1)})">` +
    R(px, py, tw, 52, 18, "#FFE45C", SW(2.5)) +
    TX(cx0, py + 36, txt, 30, "#151618", 800, "middle") + `</g></g>`;
}

function worldSVG(T, g) {
  let s = "";
  s += roomZone(T, g);
  s += heroProduct(T);
  return s;
}

function metersTags(T, g) {
  let s = "";
  if (g.id === 2) {
    const atT = wordTime(1, "tipis");
    if (atT !== null) s += meterSVG({ label: "ISI DOMPET", dari: 100, ke: 20, baik: true, atT, ubahT: atT + 0.3 }, T);
    const tigaT = wordTime(0, "tiga");
    if (tigaT !== null) s += tagSVG({ teks: "SEHARI 3 BOTOL", gaya: "merah", atT: tigaT, x: 70, y: 820 }, T);
  }
  if (g.id === 3) {
    const bajaT = wordTime(2, "baja"), beliT = wordTime(2, "beli");
    if (bajaT !== null) s += tagSVG({ teks: "BOTOL BAJA", gaya: "kuning", atT: bajaT, x: 70, y: 700 }, T);
    if (beliT !== null) s += tagSVG({ teks: "SEKALI BELI", gaya: "hijau", atT: beliT, x: 70, y: 764 }, T);
  }
  return s;
}
function tanyaBubble(T, g) {
  if (g.id === 5) return bubbleSVG({
    teks: "Lo tim botol sekali pakai, atau tim *botol baja*?",
    x: 540, y: 960, w: 900, ekor: 0, ketik: true, kec: 30, rot: -2, ukuran: 40,
    atT: wordTime(5, "botol"),
  }, T);
  return "";
}
/* --- kotak puppet untuk penghindaran caption (screen-space, v2) --- */
function puppetCapBox(T) {
  const cam = camAt(T);
  const fade = 1 - smooth(1.7, 1.8, cam.s);
  if (fade <= 0.05) return null;
  const ch = poseNow(T);
  const d = CAST7[ch.who || "ayah"];
  const u = (ch.s || 1) * d.size * 1.1;
  const cx = ch.x * 1.5;
  const hipY = ch.y - 125 * u;
  const headTop = (hipY - 198 * u - 60 * u) * 1.5;
  const feet = ch.y * 1.5;
  if (headTop - 25 > 1368 || feet < 1224) return null;
  const halfTorso = 46 * u * 1.5;
  let x0 = cx - halfTorso, x1 = cx + halfTorso;
  const [bd, b1, b2, fd, f1, f2] = ch.angles;
  const shoY = (hipY - 132 * u) * 1.5;
  const fx = ch.flip ? -1 : 1;
  const hand = (dir, a1, a2) => {
    const shx = cx + 34 * u * 1.5 * dir * fx;
    const hx2 = shx + (62 * u * Math.sin(a1 * Math.PI / 180) + 58 * u * Math.sin(a2 * Math.PI / 180)) * dir * fx * 1.5;
    const hy = shoY + (62 * u * Math.cos(a1 * Math.PI / 180) + 58 * u * Math.cos(a2 * Math.PI / 180)) * 1.5;
    return { x: hx2, y: hy };
  };
  for (const h of [hand(fd, f1, f2), hand(bd, b1, b2)]) {
    if (h.y > 1150 && h.y < 1420) { x0 = Math.min(x0, h.x); x1 = Math.max(x1, h.x); }
  }
  x0 -= 25; x1 += 25;
  return { x0: cx + (x0 - cx) * fade, x1: cx + (x1 - cx) * fade };
}

/* --- tokoh (screen-space; MEMUDAR saat zoom bedah s>~1,7) --- */
function puppetLayer(T, g, cam) {
  const fade = 1 - smooth(1.7, 1.8, cam.s);
  if (fade <= 0.01) return "";
  const ch = { who: "ayah", ...poseNow(T) };
  return `<g opacity="${fade.toFixed(2)}"><g transform="scale(1.5)">${puppet(ch, T, speak(T))}</g></g>`;
}

function labels(T, g, cam) {
  const A = CUES.anchors;
  let s = "";
  if (g.id === 3 && A["baja"] !== undefined) s += labelPill(cam, 870, 900, "BOTOL BAJA", A["baja"], T, 1);
  if (g.id === 4) s += screenPill(430, 660, 850, 900, "TUTUP RAPAT", A["rapat"], T);
  return s;
}
function stickers(T) {
  const A = CUES.anchors;
  let s = "";
  if (A["baja"] !== undefined) s += sticker(540, 940, "KETEMU!", A["baja"], T, 6);
  const rapatT = wordTime(4, "rapat");
  if (rapatT !== null) s += sticker(540, 940, "KLAK!", rapatT, T, -6);
  return s;
}
function demoFrames(T, g) {
  const A = CUES.anchors;
  if (g.id === 4) return demoFrame(T, "contoh-demo.jpg", 800, 600, A["rapat"], _G[4].start);
  return "";
}
function defs(T) {
  return `<defs>
    <linearGradient id="headfade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ECE9E0" stop-opacity="0.97"/>
      <stop offset="1" stop-color="#ECE9E0" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="ctaGrad" cx="50%" cy="68%" r="62%">
      <stop offset="0" stop-color="#FCE4B0"/>
      <stop offset="1" stop-color="#F0B46C"/>
    </radialGradient>
    <filter id="greyTone" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0.28"/>
    </filter>
  </defs>`;
}

/* --- CTA: latar gradasi hangat + meja kecil + produk --- */
function ctaBack(T) {
  let s = R(0, 0, 1080, 1920, 0, "url(#ctaGrad)");
  s += C(540, 1450, 420, "#F6C453", `opacity="0.25"`) + C(180, 1750, 260, "#F6C453", `opacity="0.18"`) + C(920, 1650, 300, "#F6C453", `opacity="0.15"`);
  s += E(910, 1660, 130, 14, "rgba(0,0,0,0.18)");
  s += R(790, 1450, 240, 26, 8, "#8A5A2B", SW(3)) +
    R(810, 1476, 20, 180, 4, "#6E4522", SW(2)) + R(990, 1476, 20, 180, 4, "#6E4522", SW(2));
  const cx = 910, baseY = 1450, w = 120, h = w * 750 / 440;
  const imgX = cx - 0.5 * w, imgY = baseY - 0.999 * h;
  s += `<ellipse cx="${cx}" cy="${baseY}" rx="62" ry="12" fill="#000000" opacity="0.31"/>` +
    `<image href="produk.png" x="${imgX.toFixed(1)}" y="${imgY.toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>`;
  return s;
}

window.renderFrame = function (F) {
  const T = F / FPS;
  const g = CUES.groups.find(gr => T >= gr.start && T < gr.end) ||
    CUES.groups[CUES.groups.length - 1];
  const cam = camAt(T);
  const cam2 = camAt(T + 0.06);
  const rate = Math.abs(Math.log(cam2.s) - Math.log(cam.s)) / 0.06;
  const isCTA = g.id === CTA_GROUP;
  const world = isCTA ? "" : worldSVG(T, g);
  const wrap = w => `<g transform="translate(540 960) scale(${w.s}) translate(${-w.cx} ${-w.cy})">${world}</g>`;
  let camGroup = isCTA ? "" : wrap(cam);
  if (!isCTA && rate > 0.8) camGroup = `<g transform="translate(540 960) scale(${(cam.s * 0.92).toFixed(3)}) translate(${-cam.cx} ${-cam.cy})" opacity="0.35">${world}</g>` + camGroup;
  const tone = TONE[g.id];
  if (tone === "kelabu") camGroup = `<g filter="url(#greyTone)">${camGroup}</g>`;
  let toneOverlay = "";
  if (tone === "kelabu") toneOverlay = `<rect x="0" y="645" width="1080" height="1275" fill="#000000" opacity="0.07"/>`;
  if (tone === "biru") toneOverlay = `<rect x="0" y="645" width="1080" height="1275" fill="#A9B6D6" opacity="0.38"/>`;
  if (tone === "sore") toneOverlay = `<rect x="0" y="645" width="1080" height="1275" fill="#F5A55C" opacity="0.10"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${defs(T)}${isCTA ? ctaBack(T) : ""}${camGroup}${toneOverlay}${puppetLayer(T, g, cam)}${header(T, g)}${metersTags(T, g)}${tanyaBubble(T, g)}${labels(T, g, cam)}${stickers(T)}${cards(T, g)}${demoFrames(T, g)}${caption(T, puppetCapBox(T))}</svg>`;
  document.getElementById("stage").innerHTML = svg;
};
