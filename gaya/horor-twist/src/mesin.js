/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Horor urban legend 2D flat: set gerbang|pos|jalan|ruang|kamar × palet senja|malam|dalam|pagi, prop bukti, chip. */
const INK = '#1E1A22';
const PAL = {senja: ['#CE786E', '#FFC476', '#966248', '#785446'], malam: ['#0C122E', '#2C3868', '#222842', '#3A3436'], dalam: ['#28242A', '#342C2C', '#34281F', '#584A40'], pagi: ['#ECE2CC', '#FCF0D6', '#D6BE94', '#CEAA76']};
const st = (w = 4) => `stroke="${INK}" stroke-width="${w}"`;
const DEFS = Object.entries(PAL).map(([k, [a, b]]) => `<linearGradient id="l_${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('') + '<radialGradient id="hangat"><stop offset="0" stop-color="#FFD68C" stop-opacity=".75"/><stop offset="1" stop-color="#FFD68C" stop-opacity="0"/></radialGradient><radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>';
const nisanJauh = (x) => PATH(`M${x} 1240 V1190 Q${x + 30} 1150 ${x + 60} 1190 V1240Z`, '#9A9AA6', st(3));
function latarSet({set, pal, label}, T) {
  const p = PAL[pal], hy = 1230; let s = R(0, 0, W, H, 0, `url(#l_${pal})`);
  if (set === 'ruang' || set === 'kamar') {
    s = R(0, 0, W, H, 0, p[3]) + Array.from({length: 13}, (_, i) => LN(i * 90, 0, i * 90, 1400, INK, 3, 'opacity=".3"')).join('') + R(0, 1390, W, 530, 0, p[2]) + LN(0, 1390, W, 1390, INK, 5);
    s += R(620, 450, 320, 340, 8, pal === 'pagi' ? '#FBF3D8' : '#1A2448', st(6)) + LN(780, 450, 780, 790, INK, 6) + LN(620, 620, 940, 620, INK, 6);
    if (set === 'kamar') s += R(110, 570, 290, 820, 8, '#604434', st(6)) + C(360, 990, 12, '#E6BE5A');
    else if (pal !== 'pagi') s += LN(330, 0, 330, 260, INK, 4) + C(330, 290, 280, 'url(#hangat)', `opacity="${(0.85 + 0.15 * Math.sin(T * 17) * Math.sin(T * 3.1)).toFixed(2)}"`) + C(330, 285, 26, '#FFE3A0', st(3));
    return s;
  }
  if (pal === 'malam') s += Array.from({length: 30}, (_, i) => C(hash(i) * W, hash(i, 1) * 760, 1.5 + hash(i, 2) * 2, '#E6EBFF', `opacity="${(0.5 + 0.4 * Math.sin(T * 2 + i)).toFixed(2)}"`)).join('') + C(830, 280, 44, '#F0F0E1') + C(850, 268, 40, p[0]);
  s += R(0, hy, W, H - hy, 0, p[2]);
  if (set === 'gerbang') s += [40, 180, 820, 950].map(nisanJauh).join('') + R(230, 760, 64, 590, 6, '#96969C', st()) + R(786, 760, 64, 590, 6, '#96969C', st()) + Array.from({length: 11}, (_, i) => { const x = 318 + i * 44; return LN(x, 880 - 90 * Math.sin(Math.PI * i / 10), x, 1340, '#3C363E', 7); }).join('') + LN(296, 960, 786, 960, '#3C363E', 7) + R(320, 700, 440, 76, 10, '#805C46', st()) + TX(540, 751, label || 'GERBANG', 38, '#F5EBD7');
  if (set === 'jalan') s += [0, 270, 560, 850].map((x, i) => R(x, 1040, 220, 190, 4, p[3], st(3)) + P([[x - 14, 1040], [x + 234, 1040], [x + 175, 950], [x + 45, 950]], '#8A4034', st(3)) + R(x + 30, 1090, 46, 50, 3, i % 2 ? '#3A4668' : '#FFD68C')).join('') + R(840, 640, 14, 600, 3, '#46424E') + (pal === 'pagi' ? '' : C(847, 650, 210, 'url(#hangat)')) + C(847, 650, 20, '#FFE9B8');
  if (set === 'pos') s += R(120, 860, 430, 480, 6, '#4C3A32', st()) + R(190, 910, 290, 230, 6, '#241C20', st(3)) + C(335, 1020, 230, 'url(#hangat)') + P([[70, 870], [335, 720], [600, 870]], '#6E4E40', st()) + R(215, 820, 240, 54, 8, '#7E5C46', st(3)) + TX(335, 859, label || 'POS', 32, '#F5EBD7');
  return s;
}
const kabut = (T) => [0, 1, 2, 3].map((i) => E(((i * 390 + T * (20 + 8 * i)) % 1500) - 210, 1370 + i * 36, 290, 40, '#E1E8FA', 'opacity=".13"')).join('');
/** Prop bukti. buku: baris [[nama, datang, pulang]], panas = indeks baris yang dilingkari. */
const PROP = {
  buku: (x, y, rows, t0, T, panas = -1) => pop(x, y, R(x - 400, y - 250, 800, 500, 14, '#704E38', st(6)) + R(x - 380, y - 232, 760, 464, 6, '#FAF4E4') + [['NAMA', -220], ['DATANG', 80], ['PULANG', 280]].map(([s, dx]) => TX(x + dx, y - 180, s, 28, '#5A5A64', 800)).join('') + rows.map((r, i) => { const yy = y - 100 + i * 88, h = i === panas, c = h ? '#C43434' : '#3246AA'; return muncul(TX(x - 220, yy, r[0], 42, c, 700) + TX(x + 80, yy, r[1], 42, c, 700) + TX(x + 280, yy, r[2], 42, c, 700) + LN(x - 360, yy + 24, x + 360, yy + 24, '#96AAD2', 2) + (h ? E(x + 280, yy - 14, 100, 44, 'none', 'stroke="#C82828" stroke-width="6"') : ''), t0 + 0.35 * i + 0.2, T, 0.25); }).join(''), t0, T),
  nisan: (x, y, nama, wafat, t0, T) => pop(x, y - 200, E(x, y + 8, 260, 36, '#96343A') + PATH(`M${x - 180} ${y} V${y - 260} Q${x - 180} ${y - 440} ${x} ${y - 440} Q${x + 180} ${y - 440} ${x + 180} ${y - 260} V${y}Z`, '#CECED4', st(6)) + TX(x, y - 270, nama, 62, '#3C3C46') + TX(x, y - 190, 'Wafat', 32, '#46465A', 600) + TX(x, y - 130, wafat, 38, '#3C3C46'), t0, T),
  foto: (x, y, who, label, t0, T) => pop(x, y, R(x - 180, y - 230, 360, 460, 10, '#6E4C34', st(6)) + R(x - 156, y - 206, 312, 412, 4, '#ECDEBE') + `<svg x="${x - 156}" y="${y - 206}" width="312" height="412" viewBox="0 0 312 412">${puppet({who, x: 156, y: 640, s: 1.45, expr: 'senyum'}, 1, false)}</svg>` + R(x - 130, y + 140, 260, 50, 6, '#FAF6EB', st(3)) + TX(x, y + 176, label, 30, INK), t0, T),
  kalender: (x, y, bulan, tgl, t0, T) => pop(x, y, R(x - 130, y - 140, 260, 290, 14, '#FAF8F4', st(5)) + R(x - 130, y - 140, 260, 74, 14, '#C83034', st(5)) + TX(x, y - 90, bulan, 36, '#fff') + TX(x, y + (String(tgl).length > 2 ? 66 : 92), tgl, String(tgl).length > 2 ? 86 : 140, '#282832'), t0, T),
  jam: (x, y, r, jam, menit) => { const a = ((jam % 12) * 30 + menit * 0.5) * Math.PI / 180, b = menit * 6 * Math.PI / 180; return C(x, y, r, '#FAF6EC', st(7)) + LN(x, y, x + r * 0.5 * Math.sin(a), y - r * 0.5 * Math.cos(a), INK, 9) + LN(x, y, x + r * 0.78 * Math.sin(b), y - r * 0.78 * Math.cos(b), '#B42828', 6) + C(x, y, 9, INK); },
};
const chip = (x, y, s, gaya, t0, T, dur = 2.4) => { if (T > t0 + dur) return ''; const [b, f] = {putih: ['#F6F4FA', '#322E3C'], merah: ['#FAE2E2', '#AA1E28'], kuning: ['#FCE896', '#50360A']}[gaya], w = measure(s, 40, 800) + 56; return pop(x, y, R(x - w / 2, y - 40, w, 76, 24, b, st(3)) + P([[x - 14, y + 34], [x + 14, y + 34], [x, y + 58]], b) + TX(x, y + 14, s, 40, f), t0, T, 0.2); };
/** Tokoh; hantu: true = tembus pandang dan melayang. */
const orang = (o, T) => (o.hantu ? G(puppet({...o, who: 'hantu', y: o.y - 14 + Math.sin(T * 1.6) * 9}, T, false), {op: o.op ?? 0.8}) : puppet(o, T, o.bicara === true && bicara(T)));
pasangMesin({defs: DEFS, trans: 'silang', durTrans: 0.45, latar: (T, g) => latarSet(LATAR[g.nama], T), depan: (T, g) => (LATAR[g.nama].pal === 'pagi' ? '' : kabut(T) + R(0, 0, W, H, 0, 'url(#vig)')), kapsi: (T) => kapsiKata(T, {y: 1465, px: 60, weight: 900, warna: '#fff', aktif: '#fff', latarAktif: '#F06A28', garis: '#17121A', tebalGaris: 12, lh: 86, jarak: 22})});
