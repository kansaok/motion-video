/* dasar.js — primitif gambar bersama untuk gaya yang mesinnya ditulis ulang (tanpa mesin JS asli).
   Semua fungsi mengembalikan potongan SVG (string); kanvas 1080x1920; T = detik mutlak. */
const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOutCubic = (p) => 1 - Math.pow(1 - clamp(p), 3);
const easeInOut = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const easeOutBack = (p) => { p = clamp(p); const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n1 = (v) => (Number.isFinite(v) ? +v.toFixed(1) : 0);
let _kc = null;
const HURUF = {utama: 'Inter'};
function measure(txt, px, weight = 800, family = HURUF.utama) {
  _kc ||= document.createElement('canvas').getContext('2d');
  _kc.font = `${weight} ${px}px "${family}"`;
  return _kc.measureText(txt).width;
}
const R = (x, y, w, h, r, fill, ex = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(w, 0.1))}" height="${n1(Math.max(h, 0.1))}" rx="${r}" fill="${fill}" ${ex}/>`;
const C = (x, y, r, fill, ex = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(r, 0.1))}" fill="${fill}" ${ex}/>`;
const E = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(Math.max(rx, 0.1))}" ry="${n1(Math.max(ry, 0.1))}" fill="${fill}" ${ex}/>`;
const P = (pts, fill, ex = '') => `<polygon points="${pts.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' ')}" fill="${fill}" stroke-linejoin="round" ${ex}/>`;
const LN = (x1, y1, x2, y2, col, w, ex = '') => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
const PATH = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
/** Garis yang tergambar: p 0..1 = bagian yang sudah tampil. */
const SP = (d, col, w, p = 1, ex = '') => (p <= 0 ? '' : `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${p < 1 ? `pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - p).toFixed(3)}"` : ''} ${ex}/>`);
const TX = (x, y, txt, px, fill, weight = 800, anchor = 'middle', family = HURUF.utama, ex = '') =>
  `<text x="${n1(x)}" y="${n1(y)}" font-family="'${family}'" font-size="${px}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve" ${ex}>${esc(txt)}</text>`;
/** Pecah teks menjadi baris selebar maks px. */
function baris(txt, px, maks, weight = 800, family = HURUF.utama) {
  const out = [''];
  for (const w of String(txt).split(/\s+/)) {
    const c = out.at(-1) ? `${out.at(-1)} ${w}` : w;
    if (out.at(-1) && measure(c, px, weight, family) > maks) out.push(w); else out[out.length - 1] = c;
  }
  return out;
}
/** Blok teks terbungkus; y = baseline baris pertama. */
const TB = (x, y, txt, px, fill, maks = 900, weight = 800, anchor = 'middle', family = HURUF.utama, lh = 1.2) =>
  baris(txt, px, maks, weight, family).map((b, i) => TX(x, y + i * px * lh, b, px, fill, weight, anchor, family)).join('');
/** Kelompok: geser, skala, putar di sekitar (0,0) isi. */
const G = (isi, {x = 0, y = 0, s = 1, r = 0, op = 1} = {}) => (op <= 0.005 || s <= 0.005 ? '' : `<g opacity="${clamp(op).toFixed(3)}" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${(+s).toFixed(4)})">${isi}</g>`);
/** Muncul memantul di detik t0, berpusat di (cx, cy). isi digambar pada koordinat layar. */
function pop(cx, cy, isi, t0, T, dur = 0.35) {
  if (t0 == null || T < t0) return '';
  const p = (T - t0) / dur, s = Math.max(0.01, easeOutBack(p));
  return `<g opacity="${clamp(p * 2).toFixed(2)}" transform="translate(${cx} ${cy}) scale(${s.toFixed(3)}) translate(${-cx} ${-cy})">${isi}</g>`;
}
const muncul = (isi, t0, T, dur = 0.4) => (t0 == null || T < t0 ? '' : `<g opacity="${clamp((T - t0) / dur).toFixed(2)}">${isi}</g>`);
/** Detik sebuah frasa diucapkan; bila tidak ada di naskah, pakai cadangan. */
const kata = (frasa, cadangan) => CUES.anchors[frasa] ?? cadangan;
const bicara = (T) => CUES.words.some((w) => T >= w.s && T <= w.e);
const potongan = (T) => CUES.chunks.find((c) => T >= c.s && T < c.e);
/** Angka berjalan menuju nilai; format id-ID. */
const angka = (nilai, t0, T, dur = 1.1) => Math.round(nilai * easeOutCubic((T - t0) / dur)).toLocaleString('id-ID');
const ketik = (txt, t0, T, kec = 28) => String(txt).slice(0, Math.max(0, Math.floor((T - t0) * kec)));

/** Kapsi per kata. o: {y, px, warna, aktif, latarAktif, kotak, family, weight, jarak, garis} */
function kapsiKata(T, o = {}) {
  const c = potongan(T);
  if (!c) return '';
  const px = o.px || 50, f = o.family || HURUF.utama, wt = o.weight || 800, sp = o.jarak || px * 0.3, lh = o.lh || px * 1.45;
  let k = 0, s = '';
  c.lines.forEach((b, li) => {
    const n = b.split(' ').length, ws = c.words.slice(k, k + n); k += n;
    const L = ws.map((w) => measure(w.w, px, wt, f)), tot = L.reduce((a, x) => a + x, 0) + (n - 1) * sp;
    const y = (o.y || 1400) + li * lh;
    let x = 540 - tot / 2;
    if (o.kotak) s += R(x - 26, y - px * 0.98, tot + 52, px * 1.38, o.radius ?? 20, o.kotak);
    ws.forEach((w, i) => {
      const on = T >= w.s && T < w.e + 0.02;
      if (on && o.latarAktif) s += R(x - 8, y - px * 0.88, L[i] + 16, px * 1.18, 10, o.latarAktif);
      s += TX(x, y, w.w, px, on ? (o.aktif || o.warna || '#fff') : (T >= w.e && o.lewat) || o.warna || '#fff', wt, 'start', f, o.garis ? `stroke="${o.garis}" stroke-width="${o.tebalGaris || 10}" paint-order="stroke" stroke-linejoin="round"` : '');
      x += L[i] + sp;
    });
  });
  return s;
}

/** Pasang mesin: adegan dibaca dari ADEGAN[namaScene] = (T, u, g) => svg (u = 0..1 sepanjang scene).
    o: {latar(T,g), depan(T,g), kapsi(T,g), trans: 'potong'|'geser'|'silang'|'naik', durTrans, defs} */
function pasangMesin(o) {
  const isi = (g, T) => {
    const f = ADEGAN[g.nama];
    if (!f) throw new Error(`scene "${g.nama}" belum ada di ADEGAN (adegan.js)`);
    return (o.latar ? o.latar(T, g) : '') + f(T, clamp((T - g.start) / Math.max(0.1, g.end - g.start)), g);
  };
  window.renderFrame = (F) => {
    const T = F / FPS, gs = CUES.groups, g = gs.find((x) => T >= x.start && T < x.end) || gs.at(-1);
    const d = o.durTrans ?? 0.4, lalu = gs[g.id - 2], p = lalu ? clamp((T - g.start) / d) : 1;
    const jenis = (typeof TRANSISI !== 'undefined' && TRANSISI[g.nama]) || o.trans || 'potong';
    let b = isi(g, T);
    if (lalu && p < 1 && jenis !== 'potong') {
      const e = easeInOut(p), a = isi(lalu, T);
      if (jenis === 'geser') b = G(a, {x: -W * e}) + G(b, {x: W * (1 - e)});
      else if (jenis === 'naik') b = G(a, {y: -H * e}) + G(b, {y: H * (1 - e)});
      else b = a + G(b, {op: e});
    }
    document.getElementById('stage').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${o.defs || ''}</defs>${b}${o.depan ? o.depan(T, g) : ''}${o.kapsi ? o.kapsi(T, g) : ''}</svg>`;
  };
}
