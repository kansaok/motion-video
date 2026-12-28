/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Buku cerita anak: langit pastel, bukit, maskot Momo (beruang kecil orisinal) yang mulutnya ikut kata. */
HURUF.utama = 'Baloo 2';
const INK = '#3B2A4A', KOR = '#FF8A7A', KUN = '#FFD24D', HIJ = '#7CCB7A', UNG = '#A98BE0', BIR = '#5CB8E6';
const DEFS = '<linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6F5"/><stop offset="1" stop-color="#FFF3C9"/></linearGradient>';
const awan = (x, y, s) => G(E(0, 0, 90, 40, '#fff') + C(-40, -22, 40, '#fff') + C(26, -32, 50, '#fff'), {x, y, s, op: 0.9});
const bunga = (x, y, c, T) => G(LN(0, 0, 0, 46, '#5BA85A', 6) + [0, 1, 2, 3, 4].map((i) => C(Math.cos(i * 1.257) * 15, Math.sin(i * 1.257) * 15, 11, c)).join('') + C(0, 0, 9, KUN), {x, y, r: Math.sin(T * 1.5 + x) * 6});
function latar(T) {
  return R(0, 0, W, H, 0, 'url(#langit)') + C(900, 260, 90, KUN) + C(900, 260, 118, KUN, 'opacity=".3"') + awan((180 + T * 9) % 1300 - 100, 260, 1) + awan((760 + T * 6) % 1300 - 100, 420, 0.7)
    + PATH('M0 1330 Q270 1180 560 1320 T1080 1290 V1920 H0Z', '#A6DB8F') + PATH('M0 1480 Q300 1360 620 1480 T1080 1450 V1920 H0Z', HIJ) + [[90, 1640, KOR], [260, 1720, UNG], [820, 1690, KOR], [980, 1620, UNG], [560, 1760, '#fff']].map(([x, y, c]) => bunga(x, y, c, T)).join('');
}
/** Momo; o: {senang, angkat 0..1}. y = telapak kaki. */
function momo(x, y, s, T, o = {}) {
  const b = Math.sin(T * 3) * 6, buka = bicara(T) ? 8 + Math.abs(Math.sin(T * 13)) * 18 : 0, kd = T % 3.4 < 0.12 ? 0.1 : 1, st = `stroke="${INK}" stroke-width="7"`, a = (o.angkat || 0) * 110 + Math.sin(T * 6) * (o.angkat ? 10 : 3);
  return G(E(0, 4, 130, 18, '#0002') + E(-48, -18, 44, 26, '#B9794A', st) + E(48, -18, 44, 26, '#B9794A', st)
    + G(E(0, 46, 24, 54, '#C98A58', st), {x: -96, y: -210, r: 20}) + G(E(0, 46, 24, 54, '#C98A58', st), {x: 96, y: -210, r: -20 - a})
    + E(0, -140, 108, 122, '#C98A58', st) + E(0, -124, 66, 82, '#F6DDBB')
    + G(C(-82, -92, 36, '#C98A58', st) + C(82, -92, 36, '#C98A58', st) + C(-82, -92, 17, '#F6B7A8') + C(82, -92, 17, '#F6B7A8') + C(0, 0, 122, '#C98A58', st) + E(0, 40, 58, 44, '#F6DDBB')
      + E(-44, -10, 14, 18 * kd, INK) + E(44, -10, 14, 18 * kd, INK) + C(-39, -16, 5 * kd, '#fff') + C(49, -16, 5 * kd, '#fff') + E(0, 22, 16, 11, INK) + C(-78, 28, 17, KOR, 'opacity=".55"') + C(78, 28, 17, KOR, 'opacity=".55"')
      + (buka ? E(0, 54, 20, buka, '#8C3B45', `stroke="${INK}" stroke-width="5"`) : SP('M-22 46 Q0 70 22 46', INK, 6)), {y: -340 + b, r: Math.sin(T * 2) * 3}), {x, y: y + (o.senang ? -Math.abs(Math.sin(T * 5)) * 40 : 0), s});
}
const apel = (x, y, s) => G(PATH('M0 -30 C-60 -70 -92 0 -50 52 C-26 80 -10 66 0 60 C10 66 26 80 50 52 C92 0 60 -70 0 -30Z', '#F2574B', `stroke="${INK}" stroke-width="7"`) + LN(0, -30, 8, -66, '#6B4226', 9) + E(30, -62, 24, 11, HIJ, 'transform="rotate(-20 30 -62)"'), {x, y, s});
const kartu = (x, y, w, h, isi, col = '#fff') => R(x + 6, y + 12, w, h, 44, '#0002') + R(x, y, w, h, 44, col, `stroke="${INK}" stroke-width="7"`) + isi;
const bintang = (x, y, r, col = KUN, putar = 0) => P(Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5 + putar, q = i % 2 ? r * 0.5 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), col, `stroke="${INK}" stroke-width="7"`);
const judul = (txt, px = 96, y = 280) => TX(540, y, txt, px, '#fff', 800, 'middle', 'Baloo 2', `stroke="${INK}" stroke-width="20" paint-order="stroke" stroke-linejoin="round"`);
pasangMesin({defs: DEFS, trans: 'geser', durTrans: 0.5, latar, kapsi: (T) => kapsiKata(T, {y: 1470, px: 52, weight: 700, warna: INK, aktif: '#E0513F', kotak: '#FFFFFF', radius: 34, lh: 80})});
