/* Pustaka gaya (gaya/): metadata, naskah, config CLI = MCP, dan alat MCP diuji tanpa Chromium.
   Tata letak dan render tiap gaya ada di gaya-render-*.test.mjs, dipecah supaya node:test menjalankannya paralel. */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL, fileURLToPath} from 'node:url';

process.env.DATA_DIR ||= mkdtempSync(path.join(os.tmpdir(), 'motion-gaya-data-'));
const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const Gaya = await import('../lib/gaya.mjs');
const K = await import('../lib/komposisi.mjs');
const Stok = await import('../lib/stok.mjs');
const {hitung} = await import('../mcp/ekspresi.mjs');

const SEMUA = Gaya.daftar(), NAMA = SEMUA.map((g) => g.nama);
const DELAPAN_BELAS = ['bedah-produk', 'bedah-tubuh', 'buku-anak', 'cerita-3d', 'flat-meter', 'horor-twist', 'infografis', 'isometrik-3d',
  'jurnal-kinetik', 'lirik-musik', 'metafora-diagram', 'metafora-video', 'papan-tulis', 'papercraft', 'siluet-horor', 'stickman',
  'sutradara-stickman', 'video-affiliate'];

test('18 gaya terdaftar, tiap satunya punya bahan untuk dipilihkan menurut topik dan panduan sendiri', () => {
  assert.deepEqual(NAMA, DELAPAN_BELAS);
  for (const g of SEMUA) {
    assert.ok(g.judul && g.deskripsi && g.cocok && g.hindari && g.topik.length >= 4, g.nama);
    const p = Gaya.panduan(g.nama);
    assert.ok(p.startsWith('# Gaya: ') && p.includes('Yang ditulis ulang') && p.includes('# Aturan bersama semua gaya'), g.nama);
    const m = Gaya.buka(g.nama).meta;
    assert.deepEqual([...new Set(m.vo.map(([s]) => s))], g.scene, `${g.nama}: tiap scene butuh VO, urut (tata alir menurunkan durasi dari VO)`);
  }
  assert.throws(() => Gaya.buka('../lib'), /gaya "..\/lib" tidak ada; pilihan: bedah-produk/);
  assert.throws(() => Gaya.buka('_bersama'), /tidak ada/);
});

test('berkas komposisi: semua skrip, font, dan gambar yang dirujuk ikut; tidak ada sumber waktu atau acak yang merusak frame', () => {
  for (const n of NAMA) {
    const src = new Map(Gaya.berkasSrc(n)), html = String(src.get('Video.html'));
    assert.match(html, /data-om-kontrak="2"/, n);
    assert.doesNotMatch(html, /__[A-Z]+__/, `${n}: penanda templat tersisa`);
    for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) assert.ok(f === 'timing.js' || src.has(f), `${n}: ${f} tidak ikut`);
    for (const [, f] of html.matchAll(/url\(["']?(font\/[^"')]+)/g)) assert.ok(src.has(f), `${n}: ${f} tidak ikut`);
    for (const [f, isi] of src) {
      if (!f.endsWith('.js')) continue;
      const kode = String(isi).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '');
      // Pemuatan sekali di awal (READY) milik mesin stickman bukan penggerak frame.
      const bersih = kode.replace(/window\.READY[^\n]*/g, '');
      const x = bersih.match(/Date\.now|Math\.random|setInterval|setTimeout|requestAnimationFrame|https?:\/\/(?!www\.w3\.org)/);
      assert.equal(x, null, `${n}/${f} memakai ${x?.[0]}`);
      for (const [, g] of kode.matchAll(/href="([\w-]+\.(?:png|jpg))"/g)) assert.ok(src.has(g), `${n}/${f}: ${g} tidak ikut`);
    }
  }
});

test('semua berkas gaya terbaca oleh user non-root container', () => {
  // Deploy 2026-12-28: berkas bermode 600 ikut ter-COPY apa adanya dan pakai_gaya gagal EACCES di produksi.
  for (const f of readdirSync(Gaya.DIR, {recursive: true})) {
    assert.ok(statSync(path.join(Gaya.DIR, String(f))).mode & 0o004, `gaya/${f}: jalankan chmod -R go+rX gaya`);
  }
});

test('config CLI dan MCP sama; SFX ada di stok; musik memakai rencana tanpa kata yang berarti senyap', async () => {
  const ada = new Set(Stok.muatKatalog().map((d) => d.id));
  const akar = mkdtempSync(path.join(os.tmpdir(), 'motion-gaya-'));
  try {
    for (const n of NAMA) {
      const dir = path.join(akar, n);
      Gaya.pasang(n, dir);
      const c = (await import(pathToFileURL(path.join(dir, 'motion.config.mjs')).href)).default, j = Gaya.configMcp(n);
      const sc = K.bacaScenes(path.join(dir, 'src', 'Video.html'));
      assert.deepEqual(c.vo.map(({no, sc: s, text}) => ({no, sc: s, text})), j.vo.map(({no, sc: s, text}) => ({no, sc: s, text})), n);
      assert.deepEqual(c.sfx, j.sfx, n);
      for (const [nama, sumber] of c.sfx) assert.ok(ada.has(sumber.replace('@stok/', '')), `${n}: ${nama} ${sumber} tidak ada di stok`);
      const C = {}, S = {}, P = {}, E = {}; let a = 0;
      sc.forEach((s, i) => { S[s.name] = 5 + i * 0.7; C[s.name] = a; a += S[s.name]; });
      c.vo.forEach((l) => { P[l.no] = C[l.sc] + 0.2; E[l.no] = P[l.no] + 2; });
      const L = {C, P, E, S, total: a};
      const cli = c.cue(L).map((x) => [x.nama, +x.at.toFixed(4), x.gain, x.nada ?? 0]);
      assert.deepEqual(cli, j.cue.map((x) => [x.nama, +hitung(x.at, L).toFixed(4), x.gain, x.nada ?? 0]), `${n}: cue`);
      assert.ok(cli.every(([nama, at]) => c.sfx.some(([s]) => s === nama) && at >= 0 && at < a), `${n}: cue di luar video atau tanpa SFX`);
      const r = c.musik[0].rencana(L);
      assert.equal(r.at(-1).teks, '[tail]', n);
      for (const b of r) {
        assert.ok(b.detik >= 3 && b.detik <= 120, `${n}: bagian ${b.detik} dtk`);
        assert.ok(!b.gaya.some((x) => /sparse|quiet|patient|silence/i.test(x)), `${n}: ${b.gaya}`);
      }
    }
  } finally { rmSync(akar, {recursive: true, force: true}); }
});

test('motion init --gaya: daftar, pasang, tidak menimpa, dan plan --kering lolos', () => {
  const cli = (...a) => spawnSync(process.execPath, [path.join(AKAR, 'bin/motion.mjs'), ...a], {encoding: 'utf8',
    env: {...process.env, MOTION_ENV: '/nonexistent', MOTION_CACHE_VO: 'off', ELEVENLABS_API_KEY: 'kunci-uji-bukan-asli'}});
  const r0 = cli('init', '--gaya');
  assert.equal(r0.status, 0, r0.stderr);
  for (const n of NAMA) assert.match(r0.stdout, new RegExp(`^  ${n} `, 'm'));
  const akar = mkdtempSync(path.join(os.tmpdir(), 'motion-gaya-cli-'));
  try {
    // Dua yang paling berbeda: scene ber-banyak baris VO, dan mesin dari modul bersama.
    for (const n of ['stickman', 'horor-twist']) {
      const dir = path.join(akar, n);
      assert.equal(cli('init', `--gaya=${n}`, dir).status, 0);
      const k = cli('plan', dir, '--kering');
      assert.equal(k.status, 0, `${n}: ${k.stdout}${k.stderr}`);
      assert.doesNotMatch(k.stdout, /✖|! cue/, `${n}: ${k.stdout}`);
      assert.match(cli('init', `--gaya=${n}`, dir).stderr, /tidak ditimpa/);
    }
  } finally { rmSync(akar, {recursive: true, force: true}); }
});

test('alat MCP: daftar_gaya, pakai_gaya untuk semua gaya, panduan per gaya; naskah.js mengikuti simpan_config', async () => {
  const {Client} = await import('@modelcontextprotocol/sdk/client/index.js');
  const {InMemoryTransport} = await import('@modelcontextprotocol/sdk/inMemory.js');
  const {buatServer} = await import('../mcp/alat.mjs');
  const Pr = await import('../mcp/proyek.mjs');
  const uid = 727272, [a, b] = InMemoryTransport.createLinkedPair(), s = buatServer(uid);
  await s.connect(a);
  const k = new Client({name: 'uji', version: '0'});
  await k.connect(b);
  const panggil = async (name, args) => { const r = await k.callTool({name, arguments: args}); return {galat: Boolean(r.isError), teks: r.content.map((x) => x.text).join(' ')}; };
  try {
    assert.match(k.getInstructions(), /daftar_gaya/);
    assert.deepEqual(JSON.parse((await panggil('daftar_gaya', {})).teks).map((g) => g.nama), NAMA);
    let proyek, id;
    for (const n of NAMA) {
      const r = await panggil('pakai_gaya', {gaya: n, nama: `Uji ${n}`});
      assert.equal(r.galat, false, `${n}: ${r.teks.slice(0, 400)}`);
      const h = JSON.parse(r.teks.slice(0, r.teks.indexOf('\n\n# Gaya')));
      assert.equal(h.ok, true, n);
      assert.ok(h.berkas.includes('adegan.js'), n);
      id = h.proyek; proyek = Pr.buka(uid, id);
      if (n !== NAMA.at(-1)) Pr.hapus(uid, h.proyek);
    }
    const c = Gaya.configMcp(NAMA.at(-1));
    c.vo[0].text = 'Kalimat pengganti dari pengguna.';
    const rc = await panggil('simpan_config', {proyek: id, config: c});
    assert.equal(rc.galat, false, rc.teks);
    assert.match(readFileSync(path.join(proyek.src, 'naskah.js'), 'utf8'), /Kalimat pengganti dari pengguna/);
    assert.match((await panggil('panduan', {gaya: 'papan-tulis'})).teks, /^# Gaya: Papan Tulis/);
    assert.match((await panggil('panduan', {})).teks, /pakai_gaya/);
    const sebelum = Pr.daftar(uid).length;
    assert.match((await panggil('pakai_gaya', {gaya: 'tidak-ada', nama: 'x'})).teks, /gaya "tidak-ada" tidak ada/);
    assert.equal(Pr.daftar(uid).length, sebelum);
    // Proyek biasa (tanpa naskah.js) tidak ikut mendapat berkas gaya.
    const t = JSON.parse((await panggil('pakai_templat', {templat: 'iklan', nama: 'biasa'})).teks);
    assert.equal(existsSync(path.join(Pr.buka(uid, t.proyek).src, 'naskah.js')), false);
  } finally { await k.close(); await s.close(); }
});
