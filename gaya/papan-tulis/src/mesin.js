/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Papan tulis kapur: tulisan terungkap dari kiri dengan batang kapur, garis goresan ganda. Papan y 140-1330. */
HURUF.utama = 'Caveat';
const KAPUR = '#F4F1E6', KUNING = '#F7DD72', MERAH = '#F2968A', BIRU = '#9AD0EC';
const DEFS = '<linearGradient id="papan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C4A3B"/><stop offset="1" stop-color="#17261F"/></linearGradient><linearGradient id="kayu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8743F"/><stop offset="1" stop-color="#7A4F27"/></linearGradient>';
const kapurPen = (x, y) => G(R(-7, -64, 16, 66, 5, '#fff', 'stroke="#cfcabb" stroke-width="2"'), {x, y, r: 28});
let _idk = 0;
/** Teks kapur yang tertulis mulai t0; o: {dur, a: 'middle'|'start', col} */
function tulis(x, y, txt, px, t0, T, o = {}) {
  if (T < t0) return '';
  const w = measure(txt, px, 700, 'Caveat'), p = clamp((T - t0) / (o.dur || Math.max(0.4, txt.length * 0.045))), x0 = o.a === 'start' ? x : x - w / 2, id = `kp${_idk++ % 400}`, col = o.col || KAPUR;
  return `<clipPath id="${id}"><rect x="${n1(x0 - 12)}" y="${n1(y - px)}" width="${n1((w + 60) * p)}" height="${n1(px * 1.5)}"/></clipPath><g clip-path="url(#${id})">${TX(x0 + 1.5, y + 1.5, txt, px, col, 700, 'start', 'Caveat', 'opacity=".45"')}${TX(x0, y, txt, px, col, 700, 'start', 'Caveat')}</g>${p < 1 ? kapurPen(x0 + w * p, y - px * 0.2 + Math.sin(T * 40) * 8) : ''}`;
}
/** Goresan kapur (path) mulai t0. */
const gores = (d, t0, T, o = {}) => { const p = clamp((T - t0) / (o.dur || 0.6)); return SP(d, o.col || KAPUR, (o.w || 7), p, 'opacity=".92"') + SP(d, o.col || KAPUR, (o.w || 7) * 0.4, p, 'opacity=".5" transform="translate(4 3)"'); };
const panah = (x1, y1, x2, y2, t0, T, col) => { const a = Math.atan2(y2 - y1, x2 - x1), k = (d) => `${n1(x2 - 34 * Math.cos(a + d))} ${n1(y2 - 34 * Math.sin(a + d))}`; return gores(`M${x1} ${y1} L${x2} ${y2}`, t0, T, {col, dur: 0.4}) + gores(`M${k(0.5)} L${x2} ${y2} L${k(-0.5)}`, t0 + 0.35, T, {col, dur: 0.2}); };
const lingkar = (cx, cy, rx, ry, t0, T, col = KUNING) => gores(`M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.4} ${cx + rx} ${cy - ry * 1.4} ${cx + rx} ${cy} C${cx + rx} ${cy + ry * 1.4} ${cx - rx} ${cy + ry * 1.4} ${cx - rx + 8} ${cy - 14}`, t0, T, {col, dur: 0.6});
const latar = () => R(0, 0, W, H, 0, '#E9E0CF') + R(24, 116, 1032, 1238, 18, 'url(#kayu)') + R(54, 146, 972, 1178, 6, 'url(#papan)') + Array.from({length: 9}, (_, i) => E(120 + hash(i) * 840, 220 + hash(i, 1) * 1020, 150, 26, '#fff', `opacity=".025" transform="rotate(${n1(hash(i, 2) * 30 - 15)} 540 700)"`)).join('') + R(120, 1340, 840, 30, 8, '#7A4F27') + R(200, 1326, 90, 16, 5, '#fff') + R(320, 1326, 60, 16, 5, KUNING) + R(740, 1312, 150, 30, 6, '#4A5A66');
pasangMesin({defs: DEFS, trans: 'potong', latar, kapsi: (T) => kapsiKata(T, {y: 1455, px: 54, weight: 700, family: 'Patrick Hand', jarak: 14, lh: 70, warna: '#3A2E20', aktif: '#C2452D'}),
  depan: (T, g) => { const p = (T - g.start) / 0.45; if (g.id === 1 || p >= 1) return ''; const y = 146 + 1178 * easeInOut(p); return `<g opacity="${(1 - p).toFixed(2)}">${R(54, y, 972, 1324 - y, 0, '#2C4A3B')}</g>` + G(R(-110, -36, 220, 72, 10, '#3F4C57') + R(-110, 14, 220, 24, 4, '#EDE6D6'), {x: 540 + Math.sin(p * 20) * 330, y: Math.min(y, 1280), r: -8}); }});
