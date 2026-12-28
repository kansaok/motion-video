/* adegan.js — META = header + set tiap scene (ruang|teras|jalan|cta); ADEGAN = isi panggung di y 660-1380. */
const META = {
  Masalah: {set: 'ruang', kicker: 'OBROLAN RUMAH', judul: ['ANAK SUSAH', '|BERHENTI| MAIN HP'], cap: 'TIAP MALAM RIBUT'},
  Akibat: {set: 'ruang', kicker: 'KALAU DIREBUT', judul: ['YANG NAIK', 'MALAH |EMOSI|'], cap: 'BUKAN DISIPLIN'},
  Cara: {set: 'teras', kicker: 'COBA BEGINI', judul: ['KASIH |ABA-ABA|', 'LIMA MENIT'], cap: 'SEBELUM WAKTUNYA HABIS', sorot: true},
  Hasil: {set: 'teras', kicker: 'PELAN-PELAN', judul: ['ANAK BELAJAR', '|MENUTUP| SENDIRI'], cap: 'TANPA TERIAK'},
  Tanya: {set: 'cta', kicker: 'GILIRAN KAMU', judul: ['DI RUMAHMU', 'PAKAI |CARA APA|?'], cap: 'TULIS DI KOMENTAR', sorot: true},
};
const ADEGAN = {
  Masalah: (T, u, g) => orang({who: 'ibu', pose: 'point', expr: 'marah', x: 260, y: 1370, s: 1.45}, T) + orang({who: 'anak_l', pose: 'hold', expr: 'netral', x: 760, y: 1370, s: 1.5, flip: 1, bicara: false}, T) + R(664, 1190, 60, 92, 10, TINTA) + R(672, 1200, 44, 72, 4, '#7FD0F0') + tag(560, 690, 'LAGI SERU', 'kuning', g.start + 0.8, T),
  Akibat: (T, u, g) => meter('EMOSI', 20, 92, g.start + 0.2, T, false) + orang({who: 'ibu', pose: 'raise', expr: 'capek', x: 270, y: 1370, s: 1.4}, T) + orang({who: 'anak_l', pose: 'cover', expr: 'nangis', x: 780, y: 1370, s: 1.5, flip: 1, bicara: false}, T) + tag(700, 830, 'DIREBUT', 'merah', kata('direbut', g.start + 0.7), T),
  Cara: (T, u, g) => orang({who: 'ayah', pose: 'point', expr: 'senyum', x: 260, y: 1375, s: 1.14}, T) + orang({who: 'anak_l', pose: 'hold', expr: 'senyum', x: 800, y: 1370, s: 1.5, flip: 1, bicara: false}, T) + bubble(120, 672, 800, 'Lima menit lagi selesai, ya. Kamu yang tutup.', 300, g.start + 0.5, T),
  Hasil: (T, u, g) => meter('KENDALI DIRI', 25, 80, g.start + 0.2, T) + orang({who: 'anak_l', pose: 'raise', expr: 'bangga', x: 560, y: 1370, s: 1.9, bicara: false}, T) + orang({who: 'ayah', pose: 'idle', expr: 'senyum', x: 190, y: 1370, s: 1.35}, T) + orang({who: 'ibu', pose: 'idle', expr: 'senyum', x: 900, y: 1370, s: 1.35, flip: 1, bicara: false}, T) + tag(720, 700, 'DITUTUP SENDIRI', 'hijau', kata('menutup', g.start + 1.2), T),
  Tanya: (T, u, g) => bubble(110, 700, 860, 'Di rumahmu biasanya pakai cara apa?', 540, g.start + 0.2, T) + orang({who: 'ayah', pose: 'idle', expr: 'senyum', x: 260, y: 1380, s: 1.35}, T) + orang({who: 'ibu', pose: 'lambai', expr: 'senyum', x: 800, y: 1380, s: 1.35, flip: 1}, T) + orang({who: 'anak_l', pose: 'idle', expr: 'senyum', x: 540, y: 1380, s: 1.4, bicara: false}, T),
};
