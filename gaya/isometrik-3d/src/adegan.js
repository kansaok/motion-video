/* adegan.js — bedah cara kerja kulkas. kamera(dari, ke, p): [cx, cy, cz, skala]. Gambar dari belakang ke depan. */
const KUNCI = ['panas', 'kulkas', 'kompresor', 'dibuang', 'dipindahkan'];
/** Kulkas; buka 0..1 = X-Ray. */
function kulkas(T, buka = 0) {
  const isi = [150, 290, 430].map((z) => lempeng(12, 12, z, 176, 176, '#BFE0EE') + balok(30, 30, z, 46, 60, 56, '#F2B33D') + tabung(130, 60, z, 18, 64, '#5DA271') + balok(96, 120, z, 60, 40, 34, '#D9604A')).join('');
  return lempeng(-160, -160, 0, 540, 540, '#E3DBC7', ' ') + (buka > 0.05 ? balok(20, 20, 6, 160, 160, 90, '#5B6472') + isi : '') + balok(0, 0, 0, 200, 200, 600, '#D8E3E8', 1 - 0.82 * buka) + (buka < 0.6 ? G(balok(30, 200, 380, 12, 10, 130, '#5B6472'), {op: 1 - buka}) : '');
}
const pipa = [[100, 200, 60], [210, 100, 80], [210, 60, 300], [210, 60, 560], [100, 60, 560], [60, 100, 430], [60, 100, 150], [100, 200, 60]];
const ADEGAN = {
  Tanya: (T, u) => kamera([90, 90, 290, 0.95], [90, 90, 290, 1.12], u) + kulkas(T) + judul('KULKAS BIKIN DINGIN?'),
  XRay: (T, u, g) => kamera([90, 90, 290, 1.12], [100, 100, 330, 1.5], u * 1.4) + kulkas(T, easeInOut((T - g.start) / 0.8)) + label(110, 110, 460, 'ISI KULKAS', g.start + 0.9, T, 230, -170),
  Alir: (T, u, g) => kamera([100, 100, 330, 1.5], [110, 110, 300, 1.25], u) + kulkas(T, 1) + alir(pipa, T, 16, '#E4572E') + label(210, 60, 420, 'PANAS DIANGKUT', kata('panas', g.start + 0.8), T, 180, -220),
  Kompresor: (T, u, g) => kamera([110, 110, 300, 1.25], [100, 100, 60, 3.1], u * 1.8) + lempeng(-160, -160, 0, 540, 540, '#E3DBC7', ' ') + balok(20, 20, 6, 160, 160, 26, '#5B6472') + tabung(100, 100, 32 + Math.abs(Math.sin(T * 9)) * 3, 48, 62, '#2F3A4A') + alir([[180, 100, 40], [148, 100, 60], [100, 100, 98], [52, 100, 60], [20, 100, 40]], T, 7, '#E4572E', 11, 0.8) + label(100, 100, 98, 'KOMPRESOR', g.start + 0.8, T, 190, -260),
  Hasil: (T, u, g) => kamera([100, 100, 200, 1.6], [90, 90, 290, 0.95], u * 1.6) + kulkas(T, 0) + alir([[200, 100, 300], [330, 40, 330], [420, 0, 380]], T, 8, '#E4572E', 12, 0.6) + label(300, 40, 340, 'PANAS KELUAR KE DAPUR', kata('dibuang', g.start + 0.9), T, 60, -230),
};
