/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Diorama isometrik: dunia (x kanan-bawah, y kiri-bawah, z atas) diproyeksikan 2:1; tiga nada sisi. */
const INK = '#231A2C', TANAH = '#EEE9DC', MERAH = '#C83028';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const campur = (a, b, p) => { const A = rgb(a), B = rgb(b); return `#${A.map((v, i) => Math.round(lerp(v, B[i], p)).toString(16).padStart(2, '0')).join('')}`; };
/** Kamera: titik dunia (cx,cy,cz) berada di tengah gambar (540, 800); k = skala. */
let KAM = {cx: 0, cy: 0, cz: 0, k: 1};
const iso = (x, y, z) => { const dx = x - KAM.cx, dy = y - KAM.cy, dz = z - KAM.cz; return [540 + (dx - dy) * 0.866 * KAM.k, 800 + ((dx + dy) / 2 - dz) * KAM.k]; };
const kamera = (a, b, p) => { const e = easeInOut(p); KAM = {cx: lerp(a[0], b[0], e), cy: lerp(a[1], b[1], e), cz: lerp(a[2], b[2], e), k: a[3] * Math.pow(b[3] / a[3], e)}; return ''; };
const st = (w = 3) => `stroke="${INK}" stroke-width="${w}"`;
/** Balok: sudut (x,y,z), ukuran (w,d,h). op = tembus pandang (X-Ray). */
function balok(x, y, z, w, d, h, col, op = 1) {
  const f = (pts, c) => P(pts.map((p) => iso(...p)), c, st());
  const s = f([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], col) + f([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], campur(col, INK, 0.22)) + f([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], campur(col, '#FFF6DC', 0.35));
  return op < 1 ? `<g opacity="${op.toFixed(2)}">${s}</g>` : s;
}
const lempeng = (x, y, z, w, d, col, ex = '') => P([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]].map((p) => iso(...p)), col, ex || st());
/** Tabung tegak. */
const tabung = (x, y, z, r, h, col) => { const [ax, ay] = iso(x, y, z), [bx, by] = iso(x, y, z + h), a = r * 1.22 * KAM.k, b = a * 0.5; return PATH(`M${n1(ax - a)} ${n1(ay)} V${n1(by)} H${n1(bx + a)} V${n1(ay)} A${n1(a)} ${n1(b)} 0 0 1 ${n1(ax - a)} ${n1(ay)}Z`, col, st()) + E(bx, by, a, b, campur(col, '#FFF6DC', 0.35), st()); };
/** Label pil menunjuk titik dunia; dx,dy = geser layar. */
const label = (x, y, z, s, t0, T, dx = 170, dy = -130) => { const [px, py] = iso(x, y, z), w = measure(s, 36, 800) + 52, lx = clamp(px + dx, w / 2 + 40, W - w / 2 - 40), ly = py + dy; return T < t0 ? '' : LN(px, py, lx, ly, INK, 4) + C(px, py, 9, MERAH, st()) + pop(lx, ly, R(lx - w / 2, ly - 34, w, 68, 34, '#fff', st(4)) + TX(lx, ly + 13, s, 36, INK), t0, T, 0.25); };
/** Titik mengalir sepanjang lintasan titik dunia. */
const alir = (pts, T, n, col, r = 11, kec = 0.35) => Array.from({length: n}, (_, i) => { const p = ((T * kec + i / n) % 1) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(p)), q = p - j, [x, y] = iso(...[0, 1, 2].map((k) => lerp(pts[j][k], pts[j + 1][k], q))); return C(x, y, r * Math.sqrt(KAM.k), col, st(2)); }).join('');
const judul = (s) => TX(540, 270, s, 58, INK, 900);
/** Kata muncul satu per satu; kata di KUNCI diberi kotak garis merah. */
function kapsi(T) {
  const c = potongan(T); if (!c) return ''; let k = 0, s = ''; const px = 66;
  c.lines.forEach((b, li) => { const n = b.split(' ').length, ws = c.words.slice(k, k + n); k += n; const L = ws.map((w) => measure(w.w, px, 900)); let x = 540 - (L.reduce((a, v) => a + v, 0) + (n - 1) * 20) / 2; const y = 1420 + li * 92;
    ws.forEach((w, i) => { if (T >= w.s - 0.05 || c.s <= 0) { s += TX(x, y, w.w, px, INK, 900, 'start'); if (KUNCI.includes(w.w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''))) s += R(x - 10, y - 62, L[i] + 20, 82, 10, 'none', `stroke="${MERAH}" stroke-width="6"`); } x += L[i] + 20; }); });
  return s;
}
pasangMesin({trans: 'potong', latar: () => R(0, 0, W, H, 0, TANAH), kapsi});
