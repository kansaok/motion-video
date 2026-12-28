CUES.title = "KETUKAN KETIGA";   // judul emas di atas layar
/* scenes.js — skill7 demo "KETUKAN KETIGA" (cerita asli, bukan kelirmalam).
   4 grup adegan, 15.0 detik, 450 frame. Kamera: slow push-in / pan / pull-back.
   Transisi antar grup: hard cut (gaya referensi). */
const SCENES = {
  /* G1 — ruang amber: pintu berjeruji, pelita menyala di kiri. Push-in pelan. */
  1(T, t, F) {
    const u = T / 3.8;
    const camT = cam(540, 1000, 540, 1000, 1.00, 1.05, u);
    return `<g transform="${camT}">` +
      rect(0, 0, W, H, 0, "#0B0907") +
      amberScreen(540, 700, 900, 1.0) +
      gridWall(0, 0, W, 1520, PAL.amberWall0, PAL.amberWall1, "#000000", 90, 0.14) +
      floorBand(1520, PAL.amberFloor) +
      barredDoor(360, 480, 360, 1020, 1.0) +
      /* meja + pelita di kiri */
      rect(110, 1240, 240, 16, 3, PAL.silDeep) +
      rect(130, 1256, 12, 260, 2, PAL.silDeep) + rect(318, 1256, 12, 260, 2, PAL.silDeep) +
      oilLamp(230, 1232, 1.0, t, 7) +
      dust(11, 22, 80, 200, 1000, 1450, t, PAL.screenC, 3.0) +
      `</g>`;
  },
  /* G2 — close-up pintu: kunci berputar pelan di lubang kunci. Push-in ke keyhole. */
  2(T, t, F) {
    const u = T / 3.8;
    const camT = cam(540, 950, 540, 950, 1.05, 1.14, u);
    // kunci: diam -55° sampai T=0.8, berputar ke 0° (easeInOut) sampai T=3.0, getar kecil di akhir
    let ang = -55;
    if (T >= 0.8 && T < 3.0) ang = lerp(-55, 0, easeInOut((T - 0.8) / 2.2));
    else if (T >= 3.0) ang = 1.5 * Math.sin((T - 3.0) * 50);
    return `<g transform="${camT}">` +
      rect(0, 0, W, H, 0, "#0B0907") +
      amberScreen(540, 800, 1000, 0.8) +
      barredDoor(140, 280, 800, 1340, 0.9) +
      keyhole(540, 950) +
      `<g transform="translate(540 950)">${keyShape(ang)}</g>` +
      circ(830, 950, 26, "none", `fill="none" stroke="#2E1D10" stroke-width="7"`) +
      dust(23, 14, 200, 400, 880, 1400, t, PAL.screenC, 2.6) +
      `</g>`;
  },
  /* G3 — bulan biru: sosok berdiri di pintu, kepala menoleh pelan ke kamera, mata menyala. */
  3(T, t, F) {
    const u = T / 3.8;
    const camT = cam(560, 1000, 470, 1000, 1.03, 1.07, u);
    // kepala menoleh: -14° -> 0° antara T=1.0-2.6; mata muncul 2.2-2.6
    const headTilt = lerp(-14, 0, easeInOut((T - 1.0) / 1.6));
    const eyes = smooth((T - 2.2) / 0.4);
    // goyang halus 12fps: +-0.25° (skillpedia)
    const rock = 0.25 * (hash(Math.floor(step12(T) * 12)) * 2 - 1);
    return `<g transform="${camT}">` +
      `<defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${PAL.blueWall0}"/><stop offset="1" stop-color="${PAL.blueWall1}"/></linearGradient>` +
      `<linearGradient id="mw" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="#B9CBE4" stop-opacity="0"/>` +
      `<stop offset="0.5" stop-color="#B9CBE4" stop-opacity="0.24"/>` +
      `<stop offset="1" stop-color="#B9CBE4" stop-opacity="0"/></linearGradient></defs>` +
      rect(-300, 0, W + 600, H, 0, "url(#bl)") +
      gridWall(-300, 0, W + 600, 1500, PAL.blueWall0, PAL.blueWall1, "#000000", 90, 0.07) +
      blindBars(120, 150, 840, 150, 900) +
      circ(880, 260, 320, PAL.moonGlow, `opacity="0.16" filter="url(#blur12)"`) +
      rect(-300, 1500, W + 600, 500, 0, "#0B0E13") + floorBand(1500, "#0B0E13") +
      /* siraman cahaya bulan di dinding, lalu pintu gelap, lalu sosok di depannya */
      rect(480, 380, 540, 1140, 0, "url(#mw)") +
      rect(690, 420, 300, 1080, 2, "#080B10") +
      line(690, 420, 690, 1500, "#1A2230", 2, `opacity="0.8"`) +
      figure(560, 1060, 2.0, { tilt: rock, headTilt, eyes, arm: "down" }) +
      dust(37, 18, 100, 200, 980, 1450, t, PAL.moonGlow, 2.8) +
      `</g>`;
  },
  /* G4 — lebar: pintu sedikit terbuka, celah cahaya biru dingin, sosok hilang. */
  4(T, t, F) {
    const u = T / 3.6;
    const camT = cam(540, 950, 540, 950, 1.07, 1.01, u);
    return `<g transform="${camT}">` +
      `<defs><linearGradient id="w4" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#241608"/><stop offset="1" stop-color="#0B0705"/></linearGradient>` +
      `<linearGradient id="dl" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#A8BCDC" stop-opacity="0.6"/>` +
      `<stop offset="1" stop-color="#4A5A74" stop-opacity="0.35"/></linearGradient></defs>` +
      rect(0, 0, W, H, 0, "url(#w4)") +
      gridWall(0, 0, W, 1520, "#3A2A18", "#140D06", "#000000", 90, 0.12) +
      floorBand(1520, "#0D0906") +
      /* kusen pintu (gelap) + cahaya dingin di baliknya */
      rect(330, 450, 460, 1080, 2, "#050403") +
      rect(360, 480, 400, 1020, 0, "url(#dl)") +
      /* daun pintu setengah terbuka: menyusut (foreshortening) + miring 3°,
         celah terang tampak di kanan; tepi daun menangkap cahaya */
      `<g transform="translate(360 480) rotate(-1.5)">${barredDoor(0, 0, 270, 1020, 1.0)}</g>` +
      line(632, 490, 626, 1490, "#C9D6E8", 4, `opacity="0.45"`) +
      `<polygon points="400,1500 740,1500 820,1660 340,1660" fill="${PAL.moonGlow}" opacity="0.07" filter="url(#blur12)"/>` +
      dust(51, 26, 120, 300, 960, 1500, t, PAL.moonGlow, 3.0) +
      `</g>`;
  },
};

/* renderFrame: pure function of frame number. Dipakai render.mjs + still.mjs. */
window.renderFrame = function (F) {
  _ambSeq = 0;   // id sama di tiap frame, apa pun urutan render
  const t = F / FPS;
  const C = window.CUES;
  let g = C.groups[C.groups.length - 1];
  for (const gr of C.groups) if (t >= gr.start && t < gr.end) { g = gr; break; }
  const T = t - g.start;
  const chunk = chunkAt(C.chunks, t);
  let subOp = 0;
  if (chunk) {
    subOp = Math.min(1, chunk.s <= 0 ? 1 : (t - chunk.s) / 0.15) * Math.min(1, (chunk.e - t) / 0.15);
  }
  const fade = lerp(0.8, 1, smooth(t / 0.4)) *   /* frame 0 = sampul, jangan hitam */ (1 - smooth((t - (C.duration - 0.6)) / 0.6));
  document.getElementById("stage").innerHTML =
    openSvg() +
    `<g opacity="${clamp(fade, 0, 1).toFixed(3)}">` +
    SCENES[g.id](T, t, F) +
    titleBlock(C.title) +
    subtitle(chunk ? chunk.lines : null, subOp) +
    `</g></svg>`;
};
