/* adegan.js — satu diagram per gagasan: batang, coret, grid, kurva, kurung. Label pendek dan kapital. */
const ADEGAN = {
  Batang: (T, u, g) => { const p = easeOutCubic((T - g.start) / 0.9 + (g.id === 1 ? 0.35 : 0)), q = easeOutCubic((T - kata('dikerjakan', g.start + 1.6)) / 0.8);
    return garis(200, 1180, 880, 1180) + R(280, 1180 - 620 * p, 180, 620 * p, 0, PUTIH) + R(620, 1180 - 90 * q, 180, 90 * q, 0, GELAP) + kapital(370, 1240, 'rencana') + kapital(710, 1240, 'dikerjakan'); },
  Coret: (T, u, g) => { const p = easeInOut((T - kata('motivasi', g.start + 0.5) - 0.2) / 0.4), q = easeOutCubic((T - kata('sistem', g.start + 1.8)) / 0.4);
    return kapital(540, 720, 'motivasi', 92, p >= 1 ? ABU : PUTIH) + garis(230, 690, 850, 690, p, PUTIH, 10) + (q > 0 ? panah(540, 790, 540, 930, q) + G(kapital(0, 0, 'sistem', 120), {x: 540, y: 1080, op: q}) : ''); },
  Grid: (T, u, g) => { let s = kapital(540, 500, 'tiga puluh hari'); const n = Math.floor(easeInOut(u * 1.15) * 30);
    for (let i = 0; i < 30; i++) { const x = 210 + (i % 6) * 114, y = 570 + Math.floor(i / 6) * 124; s += kotak(x, y, 90, 90, i < n, i < n ? PUTIH : GELAP); } return s; },
  Kurva: (T, u, g) => { const p = easeInOut(u * 1.2); return garis(180, 1200, 900, 1200, 1, ABU) + garis(180, 1200, 180, 500, 1, ABU) + SP('M180 1190 C520 1180 700 1080 880 520', PUTIH, 7, p) + garis(180, 1140, 880, 1050, p, GELAP, 4) + kapital(540, 1260, 'waktu', 30, ABU) + (p > 0.95 ? kapital(800, 480, 'kecil tapi rutin', 30) : ''); },
  Kurung: (T, u, g) => { const p = easeOutBack((T - g.start) / 0.5), d = lerp(80, 300, clamp(p)); return SP(`M${540 - d} 600 H${540 - d - 50} V1050 H${540 - d}`, PUTIH, 8) + SP(`M${540 + d} 600 H${540 + d + 50} V1050 H${540 + d}`, PUTIH, 8) + muncul(kapital(540, 800, 'satu hal', 72) + kapital(540, 900, 'hari ini', 72), g.start + 0.35, T) + centang(540, 1160, 44, (T - g.start - 1.2) / 0.5); },
};
