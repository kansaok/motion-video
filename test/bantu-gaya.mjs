/* Pemeriksaan berat satu kelompok gaya: tata letak seluruh scene, tidak ada GALAT ADEGAN, urutan frame acak
   memberi gambar yang sama, dan render 60 frame. Dipakai gaya-render-*.test.mjs. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

process.env.MOTION_VIEWPORT ||= '800x1200';
const Gaya = await import('../lib/gaya.mjs');
const K = await import('../lib/komposisi.mjs');
const R = await import('../lib/render.mjs');
const {durasi} = await import('../lib/ff.mjs');
let ada = false;
// Diluncurkan sungguhan: executablePath() menunjuk Chromium penuh, padahal render memakai chromium-headless-shell,
// sehingga mesin yang hanya punya headless-shell melewati semua tes ini tanpa ketahuan.
try { const b = await R.muatPlaywright().pw.chromium.launch(R.OPSI_CHROMIUM); await b.close(); ada = true; } catch { /* tanpa Chromium: dilewati */ }

export function ujiKelompok(ke, dari) {
  for (const n of Gaya.daftar().map((g) => g.nama).filter((_, i) => i % dari === ke)) {
    test(`gaya ${n}: tata letak bersih, frame deterministik, render 60 frame`, {skip: !ada && 'Chromium tidak terpasang', timeout: 180_000}, async () => {
      const dir = mkdtempSync(path.join(os.tmpdir(), `motion-gaya-${n}-`));
      try {
        Gaya.pasang(n, path.join(dir, 'p'));
        const src = path.join(dir, 'p', 'src'), sc = K.bacaScenes(path.join(src, 'Video.html')), {C} = K.jadwal(sc), m = Gaya.buka(n).meta;
        // Lirik menampilkan kode, bukan kalimat VO; kapsinya memang bukan naskah.
        const kapsi = n === 'lirik-musik' ? undefined : m.vo[0][1];
        const titik = [{t: 0, alasan: 'sampul', kapsi}, ...sc.flatMap((s) => [0.45, 0.9].map((p) => ({t: C[s.name] + s.dur * p, alasan: `${s.name} ${p}`})))];
        assert.deepEqual(await R.periksaVisual(src, 'Video.html', titik), []);

        const {pw} = R.muatPlaywright(), b = await pw.chromium.launch(R.OPSI_CHROMIUM), srv = await R.layani(src);
        try {
          const pg = await b.newPage({viewport: {width: 800, height: 1200}}), galat = [];
          pg.on('pageerror', (e) => galat.push(e.message));
          await pg.goto(`http://127.0.0.1:${srv.port}/Video.html`);
          await pg.waitForFunction(() => typeof window.gambar === 'function' && document.fonts.status === 'loaded');
          // Id clipPath yang berputar boleh beda antarpanggilan; gambarnya harus sama.
          const isi = (t) => pg.evaluate((x) => { window.gambar(x); const s = document.getElementById('stage'), c = s.querySelector('canvas');
            return s.innerHTML.replace(/kp\d+/g, 'kp') + (c ? c.toDataURL() : ''); }, t);
          const uji = titik.map((x) => x.t), maju = [];
          for (const t of uji) { const h = await isi(t); assert.doesNotMatch(h, /GALAT ADEGAN/, `${n} ${t}: ${h.slice(0, 300)}`); maju.push(h); }
          for (let i = uji.length - 1; i >= 0; i--) assert.ok(await isi(uji[i]) === maju[i], `${n}: frame ${uji[i]} berbeda bila digambar mundur`);
          assert.deepEqual(galat, []);
          /* Font yang tidak dibawa proyek tampak benar di mesin yang kebetulan memasangnya, lalu jadi serif di
             container (infografis meminta Poppins tetapi hanya membawa Inter, 2026-12-28). `sans-serif` untuk emoji. */
          const asing = await pg.evaluate((T) => {
            const nama = (f) => f.split(',')[0].trim().replace(/["']/g, ''), punya = new Set([...document.fonts].map((f) => nama(f.family))), x = new Set();
            for (const t of T) {
              window.gambar(t);
              const w = document.createTreeWalker(document.getElementById('stage'), NodeFilter.SHOW_TEXT);
              for (let e = w.nextNode(); e; e = w.nextNode()) if (/[\p{L}\p{N}]/u.test(e.textContent)) x.add(nama(getComputedStyle(e.parentElement).fontFamily));
            }
            return [...x].filter((f) => !punya.has(f));
          }, uji);
          assert.deepEqual(asing, [], `${n}: font dipakai tetapi tidak ada di "font" gaya.json`);
        } finally { await b.close(); srv.tutup(); }

        const audio = path.join(dir, 'master.wav'), keluaran = path.join(dir, 'uji.mp4');
        mkdirSync(path.join(dir, 'p', 'aset'), {recursive: true});
        execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo:d=40', audio]);
        const r = await R.render({dirSrc: src, berkas: 'Video.html', audio, keluaran, batasFrame: 60, tab: 2, dirProyek: path.join(dir, 'p')});
        assert.deepEqual([r.lebar, r.tinggi, r.frame], [1080, 1920, 60]);
        assert.ok(Math.abs(durasi(keluaran) - 2) < 0.15);
      } finally { rmSync(dir, {recursive: true, force: true}); }
    });
  }
}
