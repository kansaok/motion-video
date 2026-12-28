/* Pustaka gaya video: `gaya/<nama>/` = satu gaya visual lengkap (mesin gambar + adegan contoh +
   panduan), hasil porting skill video BI1MP ke kontrak komposisi v2.
     gaya.json    judul, cocok/hindari (dipakai Claude untuk MEMILIH gaya dari topik), scene, naskah
                  contoh, SFX stok, cue, arah musik, opsi kapsi
     PANDUAN.md   aturan gaya + daftar fungsi gambar; dibaca sebelum menulis adegan
     src/         mesin.js (alat gambar, jarang disentuh) + adegan.js (yang ditulis per video)
   Beda dengan templat/: templat = alur iklan yang tinggal diganti teksnya; gaya = bahasa visual,
   adegannya ditulis ulang per naskah. Host, waktu, dan font bersama ada di gaya/_bersama supaya satu
   perbaikan berlaku ke semua gaya. */
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {AKAR} from './env.mjs';

export const DIR = path.join(AKAR, 'gaya');
const NAMA = /^[a-z0-9][a-z0-9-]{1,40}$/;
const BERSAMA = '_bersama';

/** Font yang dibundel: image produksi hanya membawa font bawaan Playwright, sedangkan mesin gaya
    mengukur lebar teks — font pengganti membuat kotak dan sorotan kata meleset. */
const FONT = {
  inter: [['Inter', '400 900', 'inter']],
  mono: [['JetBrains Mono', '400 800', 'jetbrains-mono'], ['DejaVu Sans Mono', '400 800', 'jetbrains-mono'], ['Liberation Mono', '400 800', 'jetbrains-mono']],
  poppins: [['Poppins', '500', 'poppins-500'], ['Poppins', '700', 'poppins-700'], ['Poppins', '800', 'poppins-800'], ['Poppins', '900', 'poppins-900']],
  serif: [['Noto Serif', '400 700', 'noto-serif']],
  kapur: [['Caveat', '400 700', 'caveat'], ['Patrick Hand', '400', 'patrick-hand']],
  anak: [['Baloo 2', '400 800', 'baloo-2']],
};

const bacaMeta = (dir, nama) => JSON.parse(readFileSync(path.join(dir, nama, 'gaya.json'), 'utf8'));
const jumlah = (scene) => +scene.reduce((a, [, d]) => a + d, 0).toFixed(2);

/** Ringkasan untuk memilih gaya. */
export function daftar(dir = DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => NAMA.test(n) && existsSync(path.join(dir, n, 'gaya.json'))).sort().map((nama) => {
    const m = bacaMeta(dir, nama);
    return {nama, judul: m.judul, deskripsi: m.deskripsi, cocok: m.cocok, hindari: m.hindari, topik: m.topik, scene: m.scene.map(([s]) => s), detik: jumlah(m.scene)};
  });
}

/** @param {string} nama */
export function buka(nama, dir = DIR) {
  if (!NAMA.test(String(nama)) || !existsSync(path.join(dir, nama, 'gaya.json'))) {
    throw new Error(`gaya "${nama}" tidak ada; pilihan: ${daftar(dir).map((g) => g.nama).join(', ')}`);
  }
  return {dir: path.join(dir, nama), meta: bacaMeta(dir, nama)};
}

/** Panduan gaya + aturan bersama. @param {string} nama */
export function panduan(nama, dir = DIR) {
  const g = buka(nama, dir);
  return `${readFileSync(path.join(g.dir, 'PANDUAN.md'), 'utf8').trim()}\n\n${readFileSync(path.join(dir, BERSAMA, 'PANDUAN.md'), 'utf8').trim()}\n`;
}

/** Isi naskah.js: teks VO untuk kapsi. Config tetap satu-satunya sumber naskah.
    @param {Array<{no?: number, sc?: string, text?: string}>} vo */
export const isiNaskah = (vo) => `window.NASKAH = ${JSON.stringify(vo.map((l) => ({no: l.no, sc: l.sc, teks: l.text})))};\n`;

/** Hanya komposisi yang memang membawa naskah.js yang ditulis ulang; komposisi lain tidak disentuh.
    @param {string} src @param {Array<{no?: number, sc?: string, text?: string}>} vo */
export function tulisNaskah(src, vo) {
  const f = path.join(src, 'naskah.js');
  if (!existsSync(f)) return false;
  writeFileSync(f, isiNaskah(vo));
  return true;
}

/** Berkas src gaya sebagai [jalur relatif, isi]. @param {string} nama @returns {Array<[string, string | Buffer]>} */
export function berkasSrc(nama, dir = DIR) {
  const g = buka(nama, dir), m = g.meta, B = path.join(dir, BERSAMA);
  const font = (m.font || ['inter']).flatMap((f) => { if (!FONT[f]) throw new Error(`gaya ${nama}: font "${f}" tidak dikenal`); return FONT[f]; });
  const berkasFont = [...new Set(font.map(([, , f]) => f))];
  const isiSrc = readdirSync(path.join(g.dir, 'src')).sort();
  const skrip = m.skrip || ['mesin.js', 'adegan.js'];
  const bersama = m.bersama || [];
  const html = readFileSync(path.join(B, 'Video.html'), 'utf8')
    .replace('__SCENES__', () => JSON.stringify(m.scene.map(([name, dur]) => ({name, dur}))))
    .replace('__GAYA__', () => JSON.stringify({nama, ...(m.kapsi || {})}))
    .replace('__DETIK__', String(jumlah(m.scene)))
    .replace('__FONT__', () => font.map(([k, w, f]) => `  @font-face{font-family:"${k}";font-weight:${w};src:url(font/${f}.woff2) format("woff2")}`).join('\n'))
    .replace('__MUAT__', () => JSON.stringify(font.map(([k, w]) => `${w.split(' ').at(-1)} 40px "${k}"`)))
    .replace('__SKRIP__', () => [...bersama, ...skrip].map((s) => `<script src="${s}"></script>`).join('\n'));
  return [
    ['Video.html', html],
    ['naskah.js', isiNaskah(vo(m))],
    ['waktu.js', readFileSync(path.join(B, 'waktu.js'))],
    ...bersama.map((f) => /** @type {[string, Buffer]} */ ([f, readFileSync(path.join(B, f))])),
    ...berkasFont.map((f) => /** @type {[string, Buffer]} */ ([`font/${f}.woff2`, readFileSync(path.join(B, 'font', `${f}.woff2`))])),
    ...isiSrc.map((f) => /** @type {[string, Buffer]} */ ([f, readFileSync(path.join(g.dir, 'src', f))])),
  ];
}

const vo = (m) => m.vo.map(([sc, text], i) => ({no: i + 1, sc, off: 0, text}));
/* `alir`: baris mengalir dengan jeda kecil dan durasi scene diturunkan dari VO, sehingga naskah
   pengganti yang lebih pendek/panjang tidak meninggalkan lubang diam. */
const tata = (m) => ({mode: 'alir', jeda: 0.18, ekorBiasa: 1.0, ...(m.tata || {})});

/** Config MCP (JSON) dari gaya.json. @param {string} nama */
export function configMcp(nama, dir = DIR) {
  const m = buka(nama, dir).meta, awal = m.scene[0][0];
  return {
    komposisi: 'Video.html', vo: vo(m), tata: tata(m),
    sfx: Object.entries(m.sfx).map(([n, id]) => [n, `@stok/${id}`]),
    cue: m.cue.map(([at, n, gain, nada]) => ({at, nama: n, gain, ...(nada ? {nada} : {})})),
    musik: [{nama: 'bgm', titik: [[awal, 0, m.musik.lufs ?? -19]], fadeOut: ['total - 0.8', 0.8]}],
    mixer: {gainVO: 1.55, gainSFX: 0.8},
    sampul: {detik: 0},
  };
}

/* `motion init --gaya=<nama> <folder>`. Config CLI diturunkan dari gaya.json yang sama dengan config
   MCP, jadi keduanya tidak bisa berbeda; ekspresi cue gaya hanya memakai C/P/E/S/total dan + - * /.
   @param {string} nama @param {string} tujuan */
export function pasang(nama, tujuan, dir = DIR) {
  const g = buka(nama, dir), m = g.meta, j = configMcp(nama, dir);
  const cfg = path.join(tujuan, 'motion.config.mjs'), src = path.join(tujuan, 'src');
  if (existsSync(cfg)) throw new Error(`config sudah ada, tidak ditimpa: ${cfg}`);
  if (existsSync(src) && readdirSync(src).length) throw new Error(`${src} sudah berisi berkas; pakai folder kosong`);
  for (const [rel, isi] of berkasSrc(nama, dir)) {
    mkdirSync(path.dirname(path.join(src, rel)), {recursive: true});
    writeFileSync(path.join(src, rel), isi);
  }
  const np = path.basename(path.resolve(tujuan)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || nama;
  const J = JSON.stringify, sc = m.scene.map(([s]) => s), tengah = sc[Math.floor(sc.length / 2)];
  writeFileSync(cfg, `// Gaya "${nama}" (${m.judul}). Dibuat \`motion init --gaya=${nama}\`; aturan gayanya: gaya/${nama}/PANDUAN.md.
// Ganti naskah \`vo\` dan adegan di src/adegan.js, lalu: motion plan --kering, motion all.
export default {
  nama: '${np}',
  komposisi: 'Video.html',
  keluaran: '${np}-9x16.mp4',
  suara: {id: 'iWydkXKoiVtvdn4vLKp9', seed: 1, style: 0.72, stability: 0.14, speed: 1.2},
  vo: [
${j.vo.map((l) => `    {no: ${l.no}, sc: ${J(l.sc)}, off: 0, text: ${J(l.text)}},`).join('\n')}
  ],
  tata: ${J(j.tata)},
  sfx: ${J(j.sfx)},
  cue: ({C, P, E, S, total}) => [
${j.cue.map((c) => `    {at: ${c.at}, nama: ${J(c.nama)}, gain: ${c.gain}${c.nada ? `, nada: ${c.nada}` : ''}},`).join('\n')}
  ],
  musik: [{
    nama: 'bgm',
    rencana: ({C, total}) => {
      const dasar = ${J([...m.musik.gaya, 'steady and continuous', 'always present'])};
      const b = (dari, sampai, teks, gaya) => ({detik: +(sampai - dari).toFixed(2), teks, gaya: [...dasar, ...gaya],
        hindari: ['vocals', 'lyrics', 'silence', 'quiet intro', 'fade in', 'sparse', 'breakdown']});
      return [
        b(0, C[${J(tengah)}], '[open]', ${J([m.musik.awal])}),
        b(C[${J(tengah)}], total, '[lift]', ${J([m.musik.akhir])}),
        b(total, total + 8, '[tail]', ['groove continues']),
      ];
    },
    titik: ${J(j.musik[0].titik)},
    fadeOut: ({total}) => [total - 0.8, 0.8],
  }],
  mixer: ${J(j.mixer)},
  sampul: {detik: 0},
};
`);
  return {gaya: g.meta, src, config: cfg};
}
