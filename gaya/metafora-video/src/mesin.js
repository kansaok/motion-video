/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Hitam, garis putih tipis, bola cahaya, satu aksen emas. orb/tali/sosok = perabot; adegan di adegan.js. */
const PUTIH = '#F2F0EA', REDUP = '#8A8880', EMAS = '#E8C468';
const DEFS = `<radialGradient id="gP"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="gE"><stop offset="0" stop-color="${EMAS}" stop-opacity=".6"/><stop offset="1" stop-color="${EMAS}" stop-opacity="0"/></radialGradient>`;
/** Bola cahaya; emas = aksen (pakai untuk satu benda saja per adegan). */
const orb = (x, y, r, T, emas = false, op = 1) => { const n = 1 + Math.sin(T * 2 + x) * 0.05; return G(C(0, 0, r * 3.2 * n, `url(#${emas ? 'gE' : 'gP'})`) + C(0, 0, r, emas ? EMAS : PUTIH), {x, y, op}); };
const garis = (x1, y1, x2, y2, p = 1, col = PUTIH, w = 3) => (p <= 0 ? '' : LN(x1, y1, lerp(x1, x2, p), lerp(y1, y2, p), col, w));
/** Sosok manusia garis. o: {tunduk 0..1, emas, buka 0..1 (lengan)} y = telapak kaki, h = tinggi. */
function sosok(x, y, h, o = {}) {
  const u = h / 100, k = (o.tunduk || 0) * 14 * u, a = o.buka || 0, col = o.emas ? EMAS : PUTIH, kp = [x + k, y - 88 * u + (o.tunduk || 0) * 8 * u];
  return C(kp[0], kp[1], 11 * u, 'none', `stroke="${col}" stroke-width="3.5"`)
    + SP(`M${x + k * 0.8} ${y - 76 * u} Q${x + k * 0.4} ${y - 58 * u} ${x} ${y - 40 * u} L${x - 12 * u} ${y} M${x} ${y - 40 * u} L${x + 12 * u} ${y}`, col, 3.5)
    + SP(`M${x + k * 0.7} ${y - 70 * u} L${x - (16 + 16 * a) * u} ${y - (46 + 34 * a) * u} M${x + k * 0.7} ${y - 70 * u} L${x + (16 + 16 * a) * u} ${y - (46 + 34 * a) * u}`, col, 3.5);
}
const latar = (T) => R(0, 0, W, H, 0, '#050506') + Array.from({length: 26}, (_, i) => C(hash(i) * W, (hash(i, 2) * H + T * (4 + hash(i, 3) * 8)) % H, 1 + hash(i, 4) * 1.6, '#fff', `opacity="${(0.08 + 0.14 * hash(i, 5)).toFixed(2)}"`)).join('');
pasangMesin({defs: DEFS, trans: 'silang', durTrans: 0.6, latar, kapsi: (T) => kapsiKata(T, {y: 1440, px: 46, weight: 500, jarak: 13, lh: 64, warna: '#D9D6CE', aktif: EMAS})});
