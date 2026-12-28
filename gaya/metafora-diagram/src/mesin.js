/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Diagram hitam-putih mono. Hanya empat warna; tanpa glow. Isi y 450-1250. */
HURUF.utama = 'JetBrains Mono';
const PUTIH = '#FFFFFF', ABU = '#6B6B6B', GELAP = '#4A4A4A';
const kapital = (x, y, s, px = 34, col = PUTIH, a = 'middle') => TX(x, y, s.toUpperCase(), px, col, 700, a, HURUF.utama, `letter-spacing="${(px * 0.12).toFixed(1)}"`);
const garis = (x1, y1, x2, y2, p = 1, col = PUTIH, w = 4) => (p <= 0 ? '' : LN(x1, y1, lerp(x1, x2, clamp(p)), lerp(y1, y2, clamp(p)), col, w));
const panah = (x1, y1, x2, y2, p, col = PUTIH) => { const a = Math.atan2(y2 - y1, x2 - x1), q = clamp(p), x = lerp(x1, x2, q), y = lerp(y1, y2, q); return garis(x1, y1, x2, y2, p, col) + (p > 0.1 ? P([[x, y], [x - 26 * Math.cos(a - 0.45), y - 26 * Math.sin(a - 0.45)], [x - 26 * Math.cos(a + 0.45), y - 26 * Math.sin(a + 0.45)]], col) : ''); };
const silang = (x, y, r, p) => garis(x - r, y - r, x + r, y + r, p * 2, PUTIH, 6) + garis(x + r, y - r, x - r, y + r, p * 2 - 1, PUTIH, 6);
const centang = (x, y, r, p) => SP(`M${x - r} ${y} L${x - r * 0.25} ${y + r * 0.75} L${x + r} ${y - r * 0.8}`, PUTIH, 6, clamp(p));
const kotak = (x, y, w, h, isi, col = PUTIH) => R(x, y, w, h, 0, isi ? col : 'none', `stroke="${col}" stroke-width="4"`);
pasangMesin({trans: 'potong', latar: () => R(0, 0, W, H, 0, '#000000'), kapsi: (T) => kapsiKata(T, {y: 1480, px: 34, weight: 500, jarak: 20, lh: 54, warna: '#FFFFFF', aktif: PUTIH, lewat: ABU})});
