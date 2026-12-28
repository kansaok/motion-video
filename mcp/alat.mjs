// Alat MCP. Satu McpServer per permintaan HTTP, terikat ke satu pelanggan (uid).
import {readFileSync, writeFileSync, existsSync, mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {z} from 'zod';
import * as Pipa from '../lib/pipa.mjs';
import * as K from '../lib/komposisi.mjs';
import * as Stok from '../lib/stok.mjs';
import * as Pr from './proyek.mjs';
import * as A from './antrean.mjs';
import {hitung} from './ekspresi.mjs';
import * as Log from './log.mjs';
import * as M from './metrik.mjs';
import {kesiapan} from './sehat.mjs';
import {migrasiConfig} from './skema.mjs';
import * as W from './webhook.mjs';
import * as Tpl from '../lib/templat.mjs';
import * as Gaya from '../lib/gaya.mjs';
import {kolam} from '../lib/kolam.mjs';
import * as EL from '../lib/el.mjs';
import {vo as buatVo, rencanaVo, segarVo} from '../lib/vo.mjs';
import * as RK from './rahasia.mjs';

// Versi yang diumumkan ke klien MCP mengikuti package.json; lihat CHANGELOG.md.
const VERSI = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

const PANDUAN = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'PANDUAN.md'), 'utf8');

const INSTRUKSI = `Motion MCP merender komposisi HTML menjadi video MP4 dengan voice-over, SFX, musik, dan kapsi.
Panggil \`panduan\` sekali sebelum membuat video pertama: isinya kontrak komposisi dan skema config.
GAYA: ada pustaka gaya visual siap pakai. Panggil \`daftar_gaya\`; bila pengguna menyebut gaya, pakai itu; bila tidak, pilihkan
gaya yang paling cocok dengan topik/ceritanya, sebut alasannya dan 1-2 alternatif, lalu \`pakai_gaya\`.
VO: bila pengguna punya kunci API ElevenLabs, simpan sekali dengan \`kunci_elevenlabs\` lalu \`buat_vo\` membuat semua baris
di server. Tanpa kunci: buat VO per baris dengan connector ElevenLabs (creative_generate_speech, bahasa id), lalu kirim
URL-nya ke \`unggah_vo\` (banyak baris sekaligus) atau \`unggah\` jenis "vo". Render berjalan di antrean: panggil \`render\`, lalu poll \`status_render\`.`;

const teks = (x) => ({content: [{type: 'text', text: typeof x === 'string' ? x : JSON.stringify(x, null, 1)}]});
const gagal = (e) => ({isError: true, content: [{type: 'text', text: `✖ ${e.message || e}`}]});
const aman = (fn) => async (a) => { try { return await fn(a); } catch (e) { return gagal(e); } };

/* Token bucket cukup di memori: tujuan utamanya menahan satu akun yang membanjiri alat mahal,
   bukan menjadi catatan kuota permanen. Entri lama dibuang saat bucket berikutnya dibuat. */
const bucket = new Map();
const LAJU = {unggah: [12, 60_000], impor_zip: [2, 60_000], render: [2, 10 * 60_000], cuplik: [6, 60_000],
  // BYOK (P8-12): tiap simpan memanggil ElevenLabs untuk memeriksa kunci; buat_vo membakar kredit pelanggan.
  kunci_elevenlabs: [5, 60_000], buat_vo: [4, 10 * 60_000]};

/* Cache VO lintas proyek (~/.motion/cache-vo) dipakai bersama SEMUA akun di proses ini: akun B akan
   memakai audio yang dibayar dengan kunci akun A, dan bisa menebak teks yang pernah diucapkan suara
   tertentu. Server MCP selalu mematikannya, apa pun env-nya (P8-12). */
process.env.MOTION_CACHE_VO = 'off';
export function batasiLaju(uid, alat, sekarang = Date.now()) {
  const [kapasitas, jendela] = LAJU[alat] || [];
  if (!kapasitas) return;
  const kunci = `${uid}:${alat}`, lama = bucket.get(kunci) || {isi: kapasitas, pada: sekarang};
  const isi = Math.min(kapasitas, lama.isi + (sekarang - lama.pada) * kapasitas / jendela);
  /* `jendela` dalam ms, pesan dalam detik. Dulu ms ditulis "dtk": render yang cuma perlu ±173 dtk
     tampil sebagai "172801 dtk" (±2 hari) dan pengguna mengira diblokir lama. */
  if (isi < 1) throw new Error(`batas laju ${alat} tercapai — coba lagi dalam ${Math.ceil((1 - isi) * jendela / kapasitas / 1000)} dtk`);
  bucket.set(kunci, {isi: isi - 1, pada: sekarang});
  if (bucket.size > 10_000) bucket.delete(bucket.keys().next().value);
}

/* Skema config. Semua yang sampai ke string filter ffmpeg harus angka, dan objek `mixer`
   disebarkan Pipa.mix ke opsi mixer — kunci di luar daftar ini (dir, vo, cue…) bisa
   membelokkan tempat tulis. Karena itu strict di semua tingkat. */
const Ekspr = z.union([z.number(), z.string().max(200)]);
const Angka = z.number().finite();
const PetaAngka = z.record(z.string().max(60), Angka);
const Config = z.object({
  versiSkema: z.number().int().min(1).optional(),
  komposisi: z.string().max(200),
  jugaTulis: z.array(z.string().max(200)).max(4).optional(),
  jsx: z.string().max(200).optional(),
  kapsi: z.boolean().optional(),
  jangkar: z.record(z.string().regex(/^\w{1,40}$/), z.number().int()).optional(),
  deret: z.record(z.string().regex(/^\w{1,40}$/), z.array(z.number().int()).max(20)).optional(),
  vo: z.array(z.object({
    no: z.number().int().min(1).max(99), sc: z.string().max(60), off: Angka.optional(), text: z.string().max(600),
  }).strict()).max(60),
  tata: z.object({
    mode: z.enum(['jangkar', 'alir']).optional(), jeda: Angka.optional(), ekorBiasa: Angka.optional(),
    jedaKhusus: PetaAngka.optional(), ekor: PetaAngka.optional(), geserAwal: PetaAngka.optional(),
  }).strict().optional(),
  sfx: z.array(z.tuple([z.string().max(41), z.string().max(80)])).max(60),
  cue: z.array(z.object({
    at: Ekspr, nama: z.string().max(41), gain: z.number().min(0).max(2).optional(),
    nada: z.number().min(-24).max(24).optional(), pan: z.number().min(-1).max(1).optional(),
  }).strict()).min(1).max(400),
  musik: z.array(z.object({
    nama: z.string().max(41), mulai: Ekspr.optional(), lewati: z.number().min(0).max(600).optional(),
    fadeOut: z.tuple([Ekspr, z.number().min(0).max(10)]).optional(),
    titik: z.array(z.tuple([z.string().max(60), Angka, z.number().min(-60).max(6)])).max(60).optional(),
  }).strict()).max(3).optional(),
  gate: z.array(z.tuple([Ekspr, Ekspr])).max(20).optional(),
  sampul: z.object({
    detik: z.number().min(0).optional(), mulai: z.number().min(0).optional(), ms: z.number().min(0).max(2000).optional(),
    gambar: z.union([z.string().max(200), z.record(z.enum(['9x16', '16x9', '4x5', '1x1']), z.string().max(200))]).optional(),
  }).strict().optional(),
  mixer: z.object({
    gainVO: z.number().min(0).max(4).optional(), gainSFX: z.number().min(0).max(4).optional(),
    lufsTarget: z.number().min(-24).max(-8).optional(),
    duckMusik: z.object({th: z.number().min(0.001).max(1), ratio: z.number().min(1).max(20),
      attack: z.number().min(1).max(2000), release: z.number().min(1).max(9000)}).partial().strict().optional(),
    bedMusik: z.object({mati: z.boolean(), th: z.number().min(0.001).max(1), ratio: z.number().min(1).max(20),
      attack: z.number().min(1).max(2000), release: z.number().min(1).max(9000), makeup: z.number().min(1).max(64),
      hpf: z.number().min(20).max(400), subF: z.number().min(30).max(400), subG: z.number().min(-24).max(6)}).partial().strict().optional(),
  }).strict().optional(),
}).strict();

export function buatServer(uid) {
  const s = new McpServer({name: 'motion-mcp', version: VERSI}, {instructions: INSTRUKSI});
  const alat = (nama, deskripsi, skema, fn, anotasi = {}) =>
    s.registerTool(nama, {description: deskripsi, inputSchema: skema, annotations: anotasi}, aman(fn));
  const Proyek = z.string().describe('id proyek dari buat_proyek / daftar_proyek');

  alat('panduan', 'Kontrak komposisi HTML, alur kerja dengan connector ElevenLabs, dan skema config. Baca sebelum membuat video pertama.',
    {gaya: z.string().max(40).optional().describe('nama gaya dari daftar_gaya: kembalikan panduan gaya itu saja')},
    async ({gaya}) => teks(gaya ? Gaya.panduan(gaya) : PANDUAN), {readOnlyHint: true});

  alat('buat_proyek', 'Buat proyek video baru. Mengembalikan id proyek.',
    {nama: z.string().min(1).max(80).describe('nama video, misal "Iklan Promo Ramadan 9x16"')},
    async ({nama}) => teks(Pr.buat(uid, nama)));

  alat('daftar_proyek', 'Daftar proyek milik akun ini, terbaru dulu.', {}, async () => teks(Pr.daftar(uid).map((m) => ({
    ...m, render: A.statusProyek(Pr.buka(uid, m.id))?.status ?? null,
  }))), {readOnlyHint: true});

  alat('info_proyek', 'Isi proyek: berkas src, aset audio yang sudah diunggah, scene di komposisi, config, status render terakhir, '
    + 'dan berapa hari lagi proyek dihapus bila tidak disentuh.',
    {proyek: Proyek}, async ({proyek}) => {
      const p = Pr.buka(uid, proyek);
      const cfgF = path.join(p.dir, 'config.json');
      const cfg = existsSync(cfgF) ? JSON.parse(readFileSync(cfgF, 'utf8')) : null;
      let scenes = null;
      if (cfg) { try { scenes = K.bacaScenes(Pr.jalurAman(p.src, cfg.komposisi)); } catch (e) { scenes = e.message; } }
      return teks({meta: p.meta, dihapusDalamHari: Pr.sisaHari(p), src: Pr.berkasSrc(p), aset: Pr.asetAda(p), scenes, config: cfg,
        render: A.statusProyek(p)});
    }, {readOnlyHint: true});

  alat('hapus_proyek', 'Hapus proyek beserta semua berkas dan videonya. Tidak bisa dibatalkan.',
    {proyek: Proyek}, async ({proyek}) => { Pr.hapus(uid, proyek); return teks(`proyek ${proyek} dihapus`); },
    {destructiveHint: true});

  alat('tulis_berkas', 'Tulis atau timpa satu berkas teks di src/ proyek (komposisi .html, .jsx, .js, .css, .svg). '
    + 'Menulis ulang komposisi mengatur ulang durasi scene ke nilai di berkas baru.',
  {proyek: Proyek, berkas: z.string().max(200).describe('jalur relatif di src/, misal "Video 9x16.dc.html"'),
    isi: z.string().max(2_000_000)},
  async ({proyek, berkas, isi}) => {
    if (!/\.(html?|jsx?|mjs|css|svg|json|txt|md)$/i.test(berkas)) throw new Error('hanya berkas teks: html, js, jsx, css, svg, json');
    const p = Pr.buka(uid, proyek);
    Pr.periksaKuota(p, Buffer.byteLength(isi));
    Pr.tulisSrc(p, berkas, isi);
    Pr.sentuh(p);
    let catatan = '';
    if (/\.html?$/i.test(berkas)) {
      try {
        const sc = K.bacaScenes(Pr.jalurAman(p.src, berkas));
        catatan = ` · ${sc.length} scene, ${sc.reduce((a, x) => a + x.dur, 0).toFixed(1)} dtk: ${sc.map((x) => `${x.name} ${x.dur}`).join(' · ')}`;
      } catch (e) { catatan = ` · ! ${e.message}`; }
      if (!/data-om-exportable-video-with-duration-secs/.test(isi)) catatan += ' · ! stage tanpa atribut data-om-exportable-video-with-duration-secs';
      if (!/data-om-seek-to-time-frame/.test(isi)) catatan += ' · ! tidak mendengarkan event data-om-seek-to-time-frame';
    }
    return teks(`✓ ${berkas} (${Buffer.byteLength(isi)} byte)${catatan}`);
  });

  alat('baca_berkas', 'Baca satu berkas teks dari src/ proyek.',
    {proyek: Proyek, berkas: z.string().max(200)},
    async ({proyek, berkas}) => {
      const f = Pr.jalurAman(Pr.buka(uid, proyek).src, berkas);
      if (!existsSync(f)) throw new Error(`${berkas} tidak ada`);
      return teks(readFileSync(f, 'utf8'));
    }, {readOnlyHint: true});

  alat('impor_zip', 'Impor zip ekspor Claude Design (komposisi .dc.html + .jsx) dari URL https ke src/.',
    {proyek: Proyek, url: z.string().url()},
    async ({proyek, url}) => {
      batasiLaju(uid, 'impor_zip');
      const p = Pr.buka(uid, proyek);
      const buf = await Pr.unduh(url);
      const zip = path.join(os.tmpdir(), `impor-${proyek}-${Date.now()}.zip`);
      writeFileSync(zip, buf);
      try {
        const batasZip = {maksBytes: Pr.BATAS.ekstrakMb * 1048576};
        const infoZip = Pipa.periksaZip(zip, batasZip);
        Pr.periksaKuota(p, infoZip.ukuran);
        Pipa.bongkar(zip, p.dir, batasZip);
        const symlink = Pr.buangSymlink(p.src);
        // Dihitung ulang sesudah symlink dibuang: komposisi yang ternyata symlink tidak boleh terdaftar.
        const {html, jsx} = K.temukan(p.src);
        if (!html.length) throw new Error('tidak ada berkas .html yang memuat OM_SCENES di dalam zip');
        if (symlink) Log.peringatan('impor_zip: symlink dibuang', {uid, proyek, jumlah: symlink});
        for (const f of html) for (const x of ['.asli', '.terap']) rmSync(path.join(p.src, f + x), {force: true});
        Pr.sentuh(p);
        const info = html.map((f) => {
          const x = K.jsxUtama(path.join(p.src, f), p.src), kontrak = K.kontrak(path.join(p.src, f), p.src);
          // v2 tidak ditambal, jadi laporan keselarasan JSX tidak berlaku untuknya.
          return {komposisi: f, ...x, kontrak, scenes: K.bacaScenes(path.join(p.src, f)),
            keselarasan: x.utama && kontrak === 1 ? K.laporanKeselarasan(path.join(p.src, x.utama)) : null};
        });
        return teks({html, jsx, info});
      } finally { rmSync(zip, {force: true}); }
    });

  alat('unggah', 'Unggah berkas dari URL https (misalnya audio hasil connector ElevenLabs) atau base64. '
    + 'jenis "vo": satu baris naskah, wajib `no` — senyap kepala/ekor dipotong otomatis, `tempo` opsional. '
    + 'jenis "sfx"/"musik": wajib `nama` (huruf kecil-angka-minus). jenis "gambar": `nama` = jalur di src/, misal "img/logo.png".',
  {
    proyek: Proyek, jenis: z.enum(['vo', 'sfx', 'musik', 'gambar']),
    url: z.string().url().optional(), base64: z.string().optional(),
    no: z.number().int().min(1).max(99).optional(), nama: z.string().max(120).optional(),
    tempo: z.number().min(0.5).max(2).optional().describe('khusus vo: 1.1 = 10% lebih cepat, nada tetap'),
  },
  async ({proyek, jenis, url, base64, no, nama, tempo}) => {
    batasiLaju(uid, 'unggah');
    const p = Pr.buka(uid, proyek);
    const buf = await Pr.ambilIsi({url, base64});
    Pr.periksaKuota(p, buf.length);
    let r;
    if (jenis === 'vo') {
      if (!no) throw new Error('jenis vo butuh `no`');
      r = Pr.simpanVo(p, no, buf, tempo);
    } else if (jenis === 'gambar') {
      if (!nama || !/\.(png|jpe?g|webp|gif|svg|mp4|woff2?)$/i.test(nama)) throw new Error('nama gambar harus berakhiran png/jpg/webp/gif/svg/mp4/woff2');
      const f = Pr.jalurAman(p.src, nama);
      mkdirSync(path.dirname(f), {recursive: true});
      writeFileSync(f, buf);
      r = {berkas: nama, kb: Math.ceil(buf.length / 1024)};
    } else {
      if (!nama) throw new Error(`jenis ${jenis} butuh \`nama\``);
      r = Pr.simpanAudio(p, jenis, nama, buf);
    }
    Pr.sentuh(p);
    return teks({jenis, ...r});
  });

  /* Unggah banyak baris VO (P8-11). Satu video 23 baris dulu berarti 23 panggilan `unggah` di atas
     23 generate + poll connector. Tiap baris diproses sama persis dengan `unggah` jenis vo
     (simpanVo, kuota per berkas); yang gagal dilaporkan per baris dan tidak menggagalkan baris lain,
     supaya klien cukup mengulang yang gagal. Laju dihitung satu token per 5 baris. */
  alat('unggah_vo', 'Unggah BANYAK baris VO sekaligus (maks 60) dari URL https atau base64 — sama dengan `unggah` jenis "vo" '
    + 'per baris (senyap kepala/ekor dipotong, `tempo` opsional), tetapi satu panggilan. Hasil per baris; baris yang gagal '
    + 'disebut dengan sebabnya tanpa menggagalkan baris lain — ulangi hanya yang gagal.',
  {proyek: Proyek, baris: z.array(z.object({
    no: z.number().int().min(1).max(99), url: z.string().url().optional(), base64: z.string().optional(),
    tempo: z.number().min(0.5).max(2).optional(),
  }).strict()).min(1).max(60)},
  async ({proyek, baris}) => {
    const no = baris.map((b) => b.no);
    if (new Set(no).size !== no.length) throw new Error('nomor VO ganda di `baris`');
    const tanpaIsi = baris.filter((b) => !b.url === !b.base64).map((b) => b.no);
    if (tanpaIsi.length) throw new Error(`tiap baris butuh tepat satu dari url/base64: VO ${tanpaIsi.join(', ')}`);
    for (let i = 0; i < Math.ceil(baris.length / 5); i++) batasiLaju(uid, 'unggah');
    const p = Pr.buka(uid, proyek);
    /** @type {Array<Record<string, any>>} */
    const hasil = [];
    // Unduhan bersamaan (3), pemangkasan per baris; galat ditangkap per baris, jadi kolam tidak berhenti.
    await kolam(baris, 3, async (b, i) => {
      try {
        const buf = await Pr.ambilIsi({url: b.url, base64: b.base64});
        Pr.periksaKuota(p, buf.length);
        hasil[i] = {no: b.no, ...Pr.simpanVo(p, b.no, buf, b.tempo)};
      } catch (e) { hasil[i] = {no: b.no, galat: String(e.message || e).slice(0, 300)}; }
      return true;
    });
    Pr.sentuh(p);
    const gagal = hasil.filter((h) => h.galat);
    return teks({berhasil: hasil.length - gagal.length, gagal: gagal.length, vo: hasil});
  });

  /* BYOK (P8-12): mcp/rahasia.mjs. Kunci diperiksa ke ElevenLabs sebelum disimpan, tidak pernah
     dikembalikan, dan hanya dipakai di proses server (pekerja/Chromium tidak pernah melihatnya). */
  alat('kunci_elevenlabs', 'Simpan kunci API ElevenLabs akun ini (terenkripsi di server) supaya `buat_vo` bisa membuat VO '
    + 'langsung. Kunci diperiksa ke ElevenLabs dulu, tidak pernah dikembalikan, dan tidak dicatat. Tanpa argumen: status. '
    + '`hapus: true`: hapus kunci.',
  {kunci: z.string().min(20).max(200).optional(), hapus: z.boolean().optional()},
  async ({kunci, hapus}) => {
    if (!RK.aktif()) throw new Error('fitur kunci ElevenLabs belum diaktifkan di server ini');
    if (hapus) { RK.hapus(uid); return teks({kunci: 'dihapus'}); }
    if (!kunci) return teks({kunci: RK.ada(uid) ? 'tersimpan' : 'belum ada'});
    batasiLaju(uid, 'kunci_elevenlabs');
    let q;
    try { q = await EL.denganKunci(kunci, () => EL.kuota()); } catch (e) {
      throw new Error(`kunci ditolak ElevenLabs (${String(e.message || e).slice(0, 120)}) — tidak disimpan`);
    }
    RK.simpan(uid, kunci);
    return teks({kunci: 'tersimpan', sisaKredit: q.sisa, batasKredit: q.batas});
  });

  alat('buat_vo', 'Buat VO semua baris naskah config LANGSUNG di server dengan kunci ElevenLabs akun ini (simpan dulu lewat '
    + '`kunci_elevenlabs`). Pengganti generate + poll + `unggah` per baris lewat connector. Baris yang sudah dibuat dengan '
    + 'permintaan sama dilewati tanpa biaya; ubah `suara.seed` untuk meminta take baru. Kredit = jumlah karakter baris yang dibuat.',
  {proyek: Proyek,
    suara: z.object({
      id: z.string().regex(/^[A-Za-z0-9]{8,40}$/), model: z.string().regex(/^[a-z0-9_]{3,60}$/).optional(),
      speed: z.number().min(0.7).max(1.2).optional(), stability: z.number().min(0).max(1).optional(),
      similarity: z.number().min(0).max(1).optional(), style: z.number().min(0).max(1).optional(),
      seed: z.number().int().min(0).max(4294967295).optional(), bahasa: z.string().regex(/^[a-z]{2}$/).optional(),
    }).strict(),
    lafal: z.record(z.string().min(1).max(40), z.string().max(80)).optional(),
    maks_kredit: z.number().int().min(1).max(200_000).optional().describe('tolak bila perkiraan melebihi ini (bawaan 20000)')},
  async ({proyek, suara, lafal, maks_kredit: maks = 20_000}) => {
    if (!RK.aktif()) throw new Error('fitur buat_vo belum diaktifkan di server ini');
    const kunci = RK.baca(uid);
    if (!kunci) throw new Error('belum ada kunci ElevenLabs — simpan dulu dengan kunci_elevenlabs');
    batasiLaju(uid, 'buat_vo');
    const p = Pr.buka(uid, proyek);
    const j = /** @type {any} */ (Pr.bacaConfig(p));
    /** @type {any} */
    const c = {nama: p.meta.id, dir: p.dir, aset: p.aset, suara, lafal: lafal || {},
      vo: (j.vo || []).map((/** @type {any} */ l) => ({no: l.no, sc: l.sc, off: l.off ?? 0, text: l.text}))};
    if (!c.vo.length) throw new Error('config belum punya baris vo');
    mkdirSync(path.join(p.aset, 'vo'), {recursive: true});
    // Perkiraan dengan aturan "segar" yang sama dengan generate (vo.segarVo), sebelum satu kredit pun.
    const baru = rencanaVo(c).baris.filter((b) => !segarVo(b.file, b.kunci));
    const kredit = baru.reduce((a, b) => a + b.kunci.teks.length, 0);
    if (kredit > maks) throw new Error(`perkiraan ${kredit} kredit (${baru.length} baris) melebihi maks_kredit ${maks}`);
    Pr.periksaKuota(p, baru.length * 200_000);
    await EL.denganKunci(kunci, () => buatVo(c));
    Pr.sentuh(p);
    const q = await EL.denganKunci(kunci, () => EL.kuota()).catch(() => null);
    return teks({dibuat: baru.map((b) => b.l.no), dilewati: c.vo.length - baru.length, kredit,
      vo: c.vo.map((/** @type {any} */ l) => ({no: l.no, detik: +l.dur.toFixed(3)})),
      ...(q ? {sisaKredit: q.sisa} : {}),
      catatan: 'render memakai berkas VO ini seperti unggahan; tidak perlu unggah'});
  });

  alat('cari_sfx', 'Cari bunyi di stok SFX (±700 bunyi, gratis). Hasil diurutkan dari yang paling cocok (nama > cocok-untuk > '
    + 'prompt > kategori); kata Indonesia dan Inggris sama-sama dikenali (kasir/cash register, klik/click, pintu/door). '
    + 'Contoh: "whoosh cepat", "klik tombol", "kasir", "notifikasi", "riser". `mirip` = id stok untuk mencari bunyi serupa. '
    + 'Pakai hasilnya di config sebagai ["nama", "@stok/<id>"].',
  {kata: z.string().max(100).optional(), mirip: z.string().max(120).optional(), maks: z.number().int().min(1).max(60).optional()},
  async ({kata, mirip, maks = 25}) => {
    if (!kata && !mirip) throw new Error('isi `kata` atau `mirip`');
    const ringkas = (d) => ({id: d.id, detik: d.detik, kategori: d.kategori, cocok: d.cocok[0], prompt: d.prompt});
    const h = (mirip ? Stok.mirip(mirip, undefined, maks) : Stok.cari(kata).slice(0, maks)).map(ringkas);
    if (h.length) return teks(h);
    const s = Stok.saran(kata);
    return teks(`tidak ada yang cocok dengan "${kata ?? mirip}"${s.length ? ` — maksudnya: ${s.join(', ')}?` : ''} `
      + '(stok tidak memuat semua bunyi; kalau memang tidak ada, generate lewat connector ElevenLabs)');
  }, {readOnlyHint: true});

  /* Validasi + simpan config; dipakai `simpan_config` dan `pakai_templat`, supaya config dari
     templat tidak pernah melewati jalur yang lebih longgar daripada config tulisan klien. */
  const simpanConfig = (p, config) => {
    // Config dari klien yang masih memakai skema lama dimigrasikan dulu, baru divalidasi.
    const cek = Config.safeParse(migrasiConfig(config));
    if (!cek.success) throw new Error(cek.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
    const j = cek.data;
    const {scenes, total} = Pr.periksaConfig(p, j);
    // Ekspresi diuji dengan peta tiruan: nama yang salah ketik ketahuan sekarang, bukan setelah antre render.
    const C = {}, S = {}; let a = 0;
    for (const x of scenes) { C[x.name] = a; S[x.name] = x.dur; a += x.dur; }
    const P = {}, E = {};
    for (const l of j.vo) { P[l.no] = C[l.sc] + (l.off || 0); E[l.no] = P[l.no] + 1; }
    const L = {C, S, P, E, total};
    j.cue.forEach((c, i) => { try { hitung(c.at, L); } catch (e) { throw new Error(`cue ke-${i + 1}: ${e.message}`); } });
    for (const [x, y] of j.gate || []) { hitung(x, L); hitung(y, L); }
    for (const m of j.musik || []) { if (m.mulai !== undefined) hitung(m.mulai, L); if (m.fadeOut) hitung(m.fadeOut[0], L); }
    if (j.sampul?.gambar) {
      const g = typeof j.sampul.gambar === 'string' ? [j.sampul.gambar] : Object.values(j.sampul.gambar);
      for (const f of g) if (!existsSync(Pr.jalurAman(p.src, f))) throw new Error(`gambar sampul "${f}" tidak ada di src`);
    }
    Pr.tulisAtomik(path.join(p.dir, 'config.json'), JSON.stringify(j, null, 1));
    Gaya.tulisNaskah(p.src, j.vo);   // kapsi gaya mengikuti naskah config, juga di `cuplik` sebelum render
    Pr.sentuh(p);
    const ada = new Set(Pr.asetAda(p).vo);
    const belumVo = j.vo.filter((l) => !ada.has(`vo-${String(l.no).padStart(2, '0')}.mp3`)).map((l) => l.no);
    const sfxAda = new Set(Pr.asetAda(p).sfx);
    const belumSfx = j.sfx.filter(([n, s]) => s === '@luar' && !sfxAda.has(n)).map(([n]) => n);
    const musAda = new Set(Pr.asetAda(p).musik);
    const belumMus = (j.musik || []).filter((m) => !musAda.has(m.nama)).map((m) => m.nama);
    return {ok: true, scene: scenes.length, durasi_komposisi: +total.toFixed(2),
      belum_diunggah: {vo: belumVo, sfx: belumSfx, musik: belumMus}};
  };

  alat('daftar_templat', 'Templat komposisi siap pakai (kontrak v2): komposisi + config contoh lengkap dengan SFX stok dan '
    + 'amplop musik. Mulai dengan `pakai_templat`, lalu ganti naskah dan teks layar (src/isi.js).', {},
  async () => teks(Tpl.daftar()), {readOnlyHint: true});

  alat('pakai_templat', 'Buat proyek baru dari templat: src (komposisi + isi.js) dan config tervalidasi. Sesudahnya: ganti naskah '
    + 'VO lewat simpan_config dan teks layar lewat tulis_berkas src/isi.js, unggah VO (dan musik), lalu render.',
  {templat: z.string().max(40), nama: z.string().min(1).max(80)},
  async ({templat, nama}) => {
    const src = Tpl.berkasSrc(templat);
    const config = Tpl.configMcp(templat);
    const meta = Pr.buat(uid, nama);
    const p = Pr.buka(uid, meta.id);
    try {
      for (const [rel, isi] of src) Pr.tulisSrc(p, rel, isi);
      return teks({proyek: meta.id, templat, ...simpanConfig(p, config)});
    } catch (e) {
      // Templat rusak tidak boleh meninggalkan proyek setengah jadi yang memakan kuota proyek.
      Pr.hapus(uid, meta.id);
      throw e;
    }
  });

  alat('daftar_gaya', 'Pustaka GAYA VISUAL siap pakai (infografis, papan tulis kapur, stickman, isometrik, siluet horor, bedah '
    + 'produk, dll.). Panggil ini setiap kali pengguna ingin membuat video. Kalau pengguna menyebut gaya, pakai itu. Kalau tidak, '
    + 'cocokkan topik/cerita dan nadanya dengan `cocok`/`hindari`/`topik`, lalu usulkan SATU gaya utama + 1-2 alternatif dengan alasan singkat.',
  {}, async () => teks(Gaya.daftar()), {readOnlyHint: true});

  alat('pakai_gaya', 'Buat proyek baru dari satu gaya: mesin gambar, adegan contoh, dan config tervalidasi, sekaligus mengembalikan '
    + 'PANDUAN gaya itu. Isinya CONTOH: tulis ulang naskah (simpan_config) dan adegan (tulis_berkas adegan.js) sesuai topik '
    + 'pengguna, cek dengan cuplik, buat VO, lalu render.',
  {gaya: z.string().max(40), nama: z.string().min(1).max(80)},
  async ({gaya, nama}) => {
    const src = Gaya.berkasSrc(gaya);
    const config = Gaya.configMcp(gaya), panduan = Gaya.panduan(gaya);
    const meta = Pr.buat(uid, nama);
    const p = Pr.buka(uid, meta.id);
    try {
      for (const [rel, isi] of src) Pr.tulisSrc(p, rel, isi);
      const h = simpanConfig(p, config);
      return teks(`${JSON.stringify({proyek: meta.id, gaya, berkas: src.map(([f]) => f).filter((f) => !f.startsWith('font/')), ...h}, null, 1)}\n\n${panduan}`);
    } catch (e) { Pr.hapus(uid, meta.id); throw e; }
  });

  /* Bahasa/angle lain (P8-12): komposisi asli + SFX + musik ikut, VO tidak. Durasi scene menyesuaikan
     VO baru sendiri saat render (tata), jadi terjemahan yang lebih panjang tidak memotong apa pun. */
  alat('salin_proyek', 'Salin proyek jadi proyek baru untuk BAHASA lain atau angle lain dari video yang sama. Komposisi (versi '
    + 'asli sebelum durasi disesuaikan), config, SFX, dan musik ikut; VO TIDAK. `vo`: naskah pengganti per nomor baris '
    + '(misal terjemahan). Teks layar (src/isi.js atau komposisi) diganti terpisah lewat tulis_berkas. Sesudahnya: buat_vo '
    + 'atau unggah VO dengan suara bahasa itu, lalu render; durasi scene menyesuaikan VO baru sendiri.',
  {proyek: Proyek, nama: z.string().min(1).max(80),
    vo: z.array(z.object({no: z.number().int().min(1).max(99), text: z.string().min(1).max(600)}).strict()).max(60).optional()},
  async ({proyek, nama, vo}) => {
    const asal = Pr.buka(uid, proyek);
    const j = /** @type {any} */ (Pr.bacaConfig(asal));
    const ganti = new Map((vo || []).map((l) => [l.no, l.text]));
    const asing = [...ganti.keys()].filter((n) => !(j.vo || []).some((/** @type {any} */ l) => l.no === n));
    if (asing.length) throw new Error(`nomor VO tidak ada di config asal: ${asing.join(', ')}`);
    const config = {...j, vo: (j.vo || []).map((/** @type {any} */ l) => (ganti.has(l.no) ? {...l, text: ganti.get(l.no)} : l))};
    const meta = Pr.salin(uid, asal, nama);
    const p = Pr.buka(uid, meta.id);
    try {
      const h = simpanConfig(p, config);
      return teks({proyek: meta.id, dari: proyek, ...h, naskahDiganti: ganti.size,
        belumDiganti: config.vo.filter((/** @type {any} */ l) => !ganti.has(l.no)).map((/** @type {any} */ l) => l.no),
        catatan: 'VO belum ada: buat_vo atau unggah_vo dengan suara bahasa ini, ganti teks layar, lalu render'});
    } catch (e) { Pr.hapus(uid, meta.id); throw e; }
  });

  alat('simpan_config', 'Simpan config proyek (naskah VO + posisi, SFX, cue, musik, mixer). Skema lengkap ada di `panduan`. '
    + 'Divalidasi terhadap komposisi saat disimpan.',
  {proyek: Proyek, config: z.record(z.any()).describe('objek config, lihat panduan')},
  async ({proyek, config}) => teks(simpanConfig(Pr.buka(uid, proyek), config)));

  alat('cuplik', 'Ambil gambar frame komposisi pada detik tertentu untuk memeriksa tata letak (tanpa audio). Maks 6 detik per panggilan.',
    {proyek: Proyek, detik: z.array(z.number().min(0)).min(1).max(6), komposisi: z.string().max(200).optional()},
    async ({proyek, detik, komposisi}) => {
      batasiLaju(uid, 'cuplik');
      const p = Pr.buka(uid, proyek);
      let komp = komposisi;
      if (!komp) {
        const cfg = existsSync(path.join(p.dir, 'config.json')) ? JSON.parse(readFileSync(path.join(p.dir, 'config.json'), 'utf8')) : null;
        komp = cfg?.komposisi || K.temukan(p.src).html[0];
      }
      if (!komp) throw new Error('belum ada komposisi .html ber-OM_SCENES di src');
      Pr.jalurAman(p.src, komp);
      let f;
      try { f = await A.cuplikGiliran(uid, () => A.cuplikPekerja(uid, p, komp, detik)); }
      catch (e) { M.cuplikTotal.tambah({status: 'gagal'}); throw e; }
      M.cuplikTotal.tambah({status: 'selesai'});
      return {content: f.flatMap((x, i) => [
        {type: 'text', text: `t = ${detik[i]} dtk`},
        {type: 'image', data: readFileSync(x).toString('base64'), mimeType: 'image/jpeg'},
      ])};
    }, {readOnlyHint: true});

  alat('render', 'Masukkan proyek ke antrean render: tempatkan VO, sesuaikan durasi scene, mix audio, render MP4, periksa. '
    + 'Kembali segera dengan id render; poll status_render. `frames` (misal 60) untuk uji cepat beberapa detik pertama. '
    + '`scene` (nama atau nomor mulai 1) atau `dari`/`sampai` (detik video sesudah penempatan VO) merender potongan saja, '
    + 'audio ikut dipotong, ke berkas terpisah tanpa sampul dan tanpa pemeriksaan; MP4 penuh tidak tertimpa. '
    + '`semua_rasio: true` merender komposisi utama DAN tiap komposisi di `jugaTulis` config (4:5, 1:1, 16:9) dari satu master '
    + 'audio; hasilnya `varian` berisi tautan MP4 + sampul + nilai tiap rasio. '
    + '`draf: true` untuk review cepat: 540p, 15 fps, ke berkas `-draf` terpisah tanpa sampul, subtitle, dan pemeriksaan '
    + '(boleh digabung dengan `scene`/`dari`/`sampai`); jangan kirim draf ke iklan. '
    + '`webhook` (https publik) dipanggil POST saat render selesai/gagal, ditandatangani dengan rahasia yang dikembalikan di sini.',
  {proyek: Proyek, frames: z.number().int().min(1).max(600).optional(),
    scene: z.union([z.string().min(1).max(120), z.number().int().min(1)]).optional(),
    dari: z.number().min(0).optional(), sampai: z.number().positive().optional(),
    draf: z.boolean().optional(), semua_rasio: z.boolean().optional(),
    webhook: z.string().max(W.WEBHOOK.maksPanjangUrl).optional()},
  async ({proyek, frames, scene, dari, sampai, draf, semua_rasio: semuaRasio, webhook}) => {
    if (scene !== undefined && (dari !== undefined || sampai !== undefined)) throw new Error('pakai `scene` ATAU `dari`/`sampai`, bukan keduanya');
    if (semuaRasio && (scene !== undefined || dari !== undefined || sampai !== undefined)) {
      throw new Error('`semua_rasio` merender video utuh; potongan (`scene`/`dari`/`sampai`) hanya untuk satu komposisi');
    }
    if (dari !== undefined && sampai !== undefined && sampai <= dari) throw new Error('`sampai` harus lebih besar dari `dari`');
    // URL privat/http ditolak SEBELUM apa pun, bukan sesudah render beberapa menit.
    if (webhook) await W.periksaWebhook(webhook);
    batasiLaju(uid, 'render');
    const p = Pr.buka(uid, proyek);
    const j = Pr.bacaConfig(p);
    Pr.periksaConfig(p, j);
    // Tolak di pintu masuk: render yang diterima saat disk hampir penuh gagal di tengah encode.
    const k = kesiapan({dir: Pr.DATA});
    if (!k.siap) throw new Error(`server belum siap menerima render: ${k.alasan.join('; ')} — coba lagi nanti`);
    /* Semua rasio (P8-11): komposisi utama + `jugaTulis`, yang memang daftar komposisi berdurasi scene
       sama (Pipa.terap menulis OM_SCENES-nya). `rasio` = jumlah render, untuk batas waktu total. */
    let rasio;
    if (semuaRasio) {
      rasio = 1 + (/** @type {{jugaTulis?: string[]}} */ (j).jugaTulis || []).length;
      if (rasio < 2) throw new Error('`semua_rasio` butuh komposisi rasio lain di `jugaTulis` config (misal "Video 4x5.dc.html")');
    }
    const t = A.kirim(uid, p, {frames, scene, dari, sampai, draf, webhook, ...(rasio ? {semuaRasio: true, rasio} : {})});
    return teks({render: t.id, status: t.status,
      catatan: webhook ? 'webhook akan dipanggil saat selesai/gagal; status_render tetap bisa dipoll' : 'poll status_render tiap ±20 detik',
      ...(webhook ? {webhook: {rahasia: W.rahasiaWebhook(t.id),
        verifikasi: 'X-Motion-Tanda = "sha256=" + hex(HMAC-SHA256(rahasia, X-Motion-Waktu + "." + body mentah)); tolak bila X-Motion-Waktu > 5 menit'}} : {})});
  });

  alat('status_render', 'Status render: antre (dengan urutan), jalan (dengan langkah), selesai (tautan MP4 + sampul + laporan), atau gagal (galat).',
    {render: z.string().optional(), proyek: Proyek.optional()},
    async ({render, proyek}) => {
      const t = render ? A.status(uid, render) : proyek ? A.statusProyek(Pr.buka(uid, proyek)) : null;
      if (!t) throw new Error('render tidak ditemukan — sebutkan `render` atau `proyek`');
      return teks(t);
    }, {readOnlyHint: true});

  alat('batalkan_render', 'Batalkan render milik sendiri yang masih antre atau sedang jalan (misal macet, atau config salah). '
    + 'Yang antre langsung dikeluarkan; yang jalan dihentikan beserta Chromium/ffmpeg-nya, lalu status_render menjadi "dibatalkan". '
    + 'Webhook render (bila ada) ikut dipanggil.',
  {render: z.string().max(40).optional(), proyek: Proyek.optional()},
  async ({render, proyek}) => {
    const id = render || (proyek ? A.statusProyek(Pr.buka(uid, proyek))?.id : null);
    if (!id) throw new Error('sebutkan `render` atau `proyek`');
    return teks(A.batalkan(uid, id));
  });

  return s;
}
