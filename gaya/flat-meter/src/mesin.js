/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Nasihat flat: header krem, meter HUD, tag, bubble mengetik, tokoh keluarga di set rumah. Tokoh dari tokoh.js. */
const TINTA = '#282638', ORANYE = '#D9480F', KREM = '#F3EEE2', MONO = 'JetBrains Mono';
const st = (w = 4) => `stroke="${TINTA}" stroke-width="${w}"`;
/** Header; judul: 2 baris, kata kunci diapit |…|. cap = kotak kecil. */
function kepala(m) {
  const brs = (s, y) => { let x = 60; return s.split('|').map((p, i) => { const o = p ? TX(x, y, p, 78, i % 2 ? ORANYE : '#151618', 900, 'start') : ''; x += measure(p, 78, 900); return o; }).join(''); };
  const w = measure(m.cap, 28, 700, MONO) + 50;
  return R(0, 0, W, 645, 0, KREM) + LN(0, 645, W, 645, '#CFC8B6', 4) + TX(60, 240, m.kicker, 28, '#6B6B66', 700, 'start', MONO) + brs(m.judul[0], 345) + brs(m.judul[1], 435) + R(60, 490, w, 60, 12, m.sorot ? '#F6C538' : TINTA) + TX(60 + w / 2, 530, m.cap, 28, m.sorot ? TINTA : '#fff', 700, 'middle', MONO);
}
function latarSet(nama, T) {
  if (nama === 'cta') return R(0, 0, W, H, 0, '#F4BE77') + C(540, 1180, 520, '#FCE4B0', 'opacity=".8"');
  if (nama === 'jalan' || nama === 'teras') return R(0, 0, W, 1300, 0, '#CFE8F2') + [0, 1, 2].map((i) => E(((i * 420 + T * 14) % 1400) - 150, 760 + i * 40, 110, 30, '#fff')).join('') + PATH('M0 1130 Q260 1040 540 1120 T1080 1090 V1400 H0Z', '#9CC58A') + R(0, 1300, W, 620, 0, nama === 'jalan' ? '#8E8F98' : '#D9B98A') + (nama === 'jalan' ? [0, 1, 2, 3].map((i) => R(60 + i * 290, 1640, 170, 18, 6, '#F3EEE2')).join('') : R(90, 780, 60, 560, 6, '#A9703F', st()) + R(930, 780, 60, 560, 6, '#A9703F', st()) + R(40, 720, 1000, 66, 8, '#B9502F', st()));
  return R(0, 0, W, 1330, 0, '#F2EEE5') + R(0, 1306, W, 24, 0, '#D8D4CA') + R(0, 1330, W, 590, 0, '#D9C6A2') + R(700, 730, 290, 300, 10, '#BFE3F5', st()) + LN(845, 730, 845, 1030, TINTA, 4) + LN(700, 880, 990, 880, TINTA, 4) + R(560, 1130, 460, 200, 26, '#8FC0AB', st()) + R(520, 1220, 540, 140, 26, '#7FB09A', st()) + R(110, 1480, 860, 260, 20, '#E8D9B8', st(3));
}
/** Meter HUD; baik=true: penuh itu bagus. */
function meter(label, dari, ke, t0, T, baik = true, y = 690) {
  const v = lerp(dari, ke, easeInOut((T - t0 - 0.35) / 1)), k = baik ? v : 100 - v, c = k >= 66 ? '#7FB09A' : k >= 33 ? '#E8BE46' : '#DE785D';
  return pop(370, y + 50, R(60, y, 620, 104, 16, '#fff', st()) + TX(86, y + 42, label, 28, TINTA, 700, 'start', MONO) + TX(654, y + 42, `${Math.round(v)}%`, 30, TINTA, 700, 'end', MONO) + R(86, y + 60, 568, 24, 12, '#E8E3D6') + R(86, y + 60, Math.max(24, 568 * v / 100), 24, 12, c), t0, T, 0.25);
}
const tag = (x, y, s, gaya, t0, T) => { const [b, f] = {gelap: [TINTA, '#F6C538'], hijau: ['#7FB09A', TINTA], merah: ['#D64842', '#fff'], kuning: ['#F6C538', TINTA]}[gaya], w = measure(s, 28, 700, MONO) + 44; return pop(x + w / 2, y + 29, R(x + 5, y + 6, w, 58, 10, TINTA, 'opacity=".35"') + R(x, y, w, 58, 10, b, st(3)) + TX(x + w / 2, y + 39, s, 28, f, 700, 'middle', MONO), t0, T, 0.2); };
/** Bubble mengetik; ekorX = posisi ekor. */
const bubble = (x, y, w, s, ekorX, t0, T) => { if (T < t0) return ''; const b = baris(s, 40, w - 70, 700), n = Math.floor((T - t0) * 30); let k = 0; const h = 50 + b.length * 54; return pop(ekorX, y + h, R(x, y, w, h, 26, '#fff', st()) + P([[ekorX - 22, y + h - 3], [ekorX + 22, y + h - 3], [ekorX, y + h + 38]], '#fff', st()) + R(ekorX - 24, y + h - 14, 48, 12, 0, '#fff') + b.map((l, i) => { const p = l.slice(0, Math.max(0, n - k)); k += l.length; return TX(x + 35, y + 62 + i * 54, p, 40, TINTA, 700, 'start'); }).join(''), t0, T, 0.25); };
/** Tokoh; o = argumen puppet dalam ruang layar 1080. Mulut bergerak bila o.bicara. */
const orang = (o, T) => puppet(o, T, o.bicara !== false && bicara(T));
pasangMesin({trans: 'potong', latar: (T, g) => latarSet(META[g.nama].set, T), depan: (T, g) => kepala(META[g.nama]), kapsi: (T) => kapsiKata(T, {y: 1440, px: 46, weight: 800, kotak: '#1B1B1F', radius: 14, warna: '#fff', aktif: '#FFE45C', lh: 74})});
