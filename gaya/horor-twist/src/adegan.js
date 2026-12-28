/* adegan.js — orang pertama, bukti makin janggal, lalu twist. LATAR = {set, pal, label}. Tanpa gambar sadis. */
const LATAR = {
  Jaga: {set: 'pos', pal: 'malam', label: 'POS JAGA'}, Tamu: {set: 'gerbang', pal: 'malam', label: 'MAKAM DESA'}, Buku: {set: 'ruang', pal: 'dalam'},
  Foto: {set: 'kamar', pal: 'dalam'}, Twist: {set: 'gerbang', pal: 'malam', label: 'MAKAM DESA'}, Pagi: {set: 'jalan', pal: 'pagi'},
};
const ADEGAN = {
  Jaga: (T, u, g) => orang({who: 'narator', pose: 'idle', expr: 'serius', x: 760, y: 1390, s: 1.5, flip: 1, bicara: true}, T) + PROP.jam(860, 500, 100, 1, 50 + u * 10) + chip(740, 860, 'malam pertama', 'putih', g.start + 0.6, T),
  Tamu: (T, u, g) => orang({hantu: true, pose: 'walk', expr: 'netral', x: lerp(60, 420, easeOutCubic(u * 1.2)), y: 1390, s: 1.35, op: 0.95}, T) + orang({who: 'narator', pose: 'idle', expr: 'curiga', x: 860, y: 1400, s: 1.45, flip: 1}, T) + chip(400, 620, 'titip nama, Mas', 'kuning', g.start + 1.2, T),
  Buku: (T, u, g) => PROP.buku(540, 860, [['Darmo', '01.50', '—'], ['Darmo', '01.50', '—'], ['Darmo', '01.50', '—']], g.start + 0.2, T, 2) + orang({who: 'narator', pose: 'point', expr: 'takut', x: 220, y: 1560, s: 1.2}, T),
  Foto: (T, u, g) => PROP.foto(560, 860, 'warga', 'Pak Darmo', g.start + 0.2, T) + PROP.kalender(860, 1130, 'MARET', '1998', kata('sembilan', g.start + 1.6), T),
  Twist: (T, u, g) => PROP.nisan(640, 1390, 'PENJAGA', 'malam ini', g.start + 0.2, T) + orang({hantu: true, pose: 'point', expr: 'senyum', x: 190, y: 1400, s: 1.35, op: 0.5 + 0.4 * Math.sin(T * 9) ** 2}, T) + chip(700, 830, 'giliranmu', 'merah', kata('giliranmu', g.start + 1.5), T),
  Pagi: (T, u, g) => orang({who: 'warga', pose: 'point', expr: 'kaget', x: 260, y: 1400, s: 1.4, bicara: true}, T) + orang({hantu: true, pose: 'idle', expr: 'sedih', x: 760, y: 1400, s: 1.4, op: lerp(0.8, 0.12, u)}, T) + chip(290, 740, 'pos ini kosong', 'putih', g.start + 0.6, T),
};
