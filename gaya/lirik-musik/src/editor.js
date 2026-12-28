/* editor.js — mengubah LIRIK_VIDEO (adegan.js) + waktu VO menjadi CUES editor kode, lalu menggambar.
   Porting skill video BI1MP. (c) 2026 BI1MP. */
(() => {
  const D = window.LIRIK_VIDEO, W0 = window.CUES;
  const warna = (kode) => {
    const out = [];
    const re = /("[^"]*"?|\/\/.*$)|([\p{L}_$][\p{L}\p{N}_$]*)|(\d+)|(\s+)|(.)/gu;
    let m, titik = false;
    while ((m = re.exec(kode))) {
      const [t, str, id, num, sp] = m;
      const c = str ? (str.startsWith('//') ? 'comment' : 'orange') : id ? (/^(const|let|if|else|while|return|function|await|for)$/.test(id) ? 'pink' : titik ? 'cyan' : 'white') : num ? 'yellow' : sp ? 'white' : 'dim';
      titik = t === '.'; out.push({t, c});
    }
    return out;
  };
  const kal = W0.sentences;
  const lines = D.baris.map((b, i) => {
    const s = kal[i];
    const start = b.mulai ?? s?.s ?? (i * W0.duration) / D.baris.length;
    const end = b.selesai ?? s?.e ?? start + 2;
    const ln = {n: i + 1, start, end: Math.max(end, start + 0.4), code: b.kode, tokens: warna(b.kode), status: `> ${b.status || ''}`, badge: b.badge ?? i + 1, zoom: b.zoom};
    const pada = (w) => start + (ln.end - start) * Math.min(1, (b.kode.indexOf(w) + w.length) / b.kode.length);
    if (b.oval) ln.oval = {word: b.oval, color: b.warnaOval || 'cyan', t: pada(b.oval), dur: 2.5};
    if (b.garis) ln.squiggly = {word: b.garis, t: pada(b.garis), dur: 2.5};
    if (b.pilihan) ln.popup = {options: b.pilihan, t: start + 0.2, dur: 1.1};
    return ln;
  });
  if (lines[0]) lines[0].start = -1.5;   // frame 0 = sampul: baris 1 sudah setengah terketik
  const beats = [];
  for (let t = 0; t <= W0.duration + 2; t += 60 / (D.bpm || 90)) beats.push(+t.toFixed(3));
  const akhir = lines.at(-1);
  window.CUES = {...W0, lines, beats, outro: {start: W0.duration - 1.2},
    meta: {title: D.judul, filename: D.berkas || 'lagu.js', theme: D.tema || 'pink', duration_s: W0.duration, style: D.gaya, tabs: D.tab, breadcrumb: D.jejak, outro_fade: D.redupAkhir !== false},
    shape: D.hati ? {line: lines.length, word: D.hati, t: akhir.end + 0.1, draw_dur: 0.8} : null};
})();
// scenes.js — skill10 (bi1mp-lirik-musik)
// Timeline: ketik per karakter (sinkron vokal) + kamera pan/scroll + status bar.
// renderFrame(F) murni fungsi dari F (kamera dihitung dulu untuk semua frame
// lewat ensureCamera(), jadi still di frame mana pun tetap benar).
//
// GAYA V2 "Kedua" (dulu disebut v1.5 — lihat SKILL.md §3.6): mode/tema yang bisa dipilih —
// `"style": "v2"` di meta JSON ("v1.5" tetap jalan sebagai alias). Semua perilaku v1.3 (goyang translasi,
// zoom-follow per baris, status bar, popup, oval, outro fade) TETAP jalan
// untuk video lama; v1.5 menggantinya dengan: roll (rotateZ) + perspektif
// rotateX + zoom plateau per frasa + pill inline + refleksi cermin.
// Semua cabang v1.5 dijaga `if (V15)` — jangan ubah jalur v1.3.
(function () {
"use strict";
const L = window.LIRIK;
const CUES = window.CUES;
const theme = L.THEMES[CUES.meta.theme] || L.THEMES.pink;
const FPS = CUES.fps || 30;
const TOTAL = CUES.total_frames;
const LINES = CUES.lines;
const V15 = CUES.meta.style === "v2" || CUES.meta.style === "v1.5"; // V15 = gaya V2 "Kedua" ("v2"; "v1.5" alias lama, tetap jalan)
// ---- toggle v1.5 (default MATI di v1.5, HIDUP di gaya lama)
const SHOW_STATUS = V15 ? CUES.meta.status_bar === true : CUES.meta.status_bar !== false;
const SHOW_POPUP = V15 ? CUES.meta.popup === true : CUES.meta.popup !== false;
const SHOW_OVAL = V15 ? CUES.meta.oval === true : CUES.meta.oval !== false;
const SHOW_SQUIGGLY = V15 ? CUES.meta.squiggly === true : CUES.meta.squiggly !== false;
const OUTRO_FADE = V15 ? CUES.meta.outro_fade === true : CUES.meta.outro_fade !== false;
// ---- parameter kamera v1.5 (dari meta.camera, default = SPEC §2/§9)
const CAM15 = CUES.meta.camera || {};
const ROLL_AMP = CAM15.roll_amp_deg !== undefined ? CAM15.roll_amp_deg : 12;
const ROLL_PERIOD = CAM15.roll_period_s || 7.0;
const ROLL_PHASE = (CAM15.roll_phase_deg !== undefined ? CAM15.roll_phase_deg : -90) * Math.PI / 180;
const ROLL_MODE = CAM15.roll_mode || "sine";
const ROTATE_X = CAM15.rotate_x_deg !== undefined ? CAM15.rotate_x_deg : 20;
const PERSP = CAM15.perspective_px || 8000;
// KALIBRASI 6 Des (sweep pitch; Chromium flatten CSS 3D SVG -> affine):
// rx20/persp8000 -> pitch 102,6 px @1080 (target ref ~111 px).
// rx40/persp1800 (nilai awal SPEC) -> pitch 49 px: teks terlalu kecil.
// Gradien slope/pitch (keystone ref 2,2x / 1,15x) TIDAK tercapai dgn CSS 3D
// di SVG — slope seragam di semua ketinggian (lihat SKILL.md §3.6).
const ACTIVE_Y15 = 840; // baseline baris aktif di layar (v1.5: 44% tinggi)
const PAN_X15 = 780;    // ambang pan kanan (v1.5: kursor boleh ke x~780)

// ---------------------------------------------------------------- roll v1.5
// Roll (rotateZ) = GOYANG UTAMA v1.5 — osilasi lambat ±12°, periode ~7 dtk,
// TIDAK terkunci beat (beda dengan goyang translasi v1.2/v1.3).
// Dua model: "sine" (roll = A·sin(2πt/T + φ), φ=−90° supaya roll(0)≈−12°)
// dan "perlin" (drift acak halus, knot 3,5 dtk — kurva referensi v5 TIDAK
// sinus murni: datar di −8° selama ~3 dtk, amplitudo kuat di awal/akhir,
// lemah di tengah; lihat SKILL.md §3.6 untuk perbandingan ukur).
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function smooth01(p) { return p * p * (3 - 2 * p); }
function perlin1(t) {
  const KNOT = 3.5;
  const x = t / KNOT;
  const i = Math.floor(x), f = x - i;
  const a = hash1(i) * 2 - 1, b = hash1(i + 1) * 2 - 1;
  return a + (b - a) * smooth01(f); // [-1, 1]
}
function rollAt(t) {
  if (ROLL_MODE === "perlin") return ROLL_AMP * perlin1(t);
  return ROLL_AMP * Math.sin(2 * Math.PI * t / ROLL_PERIOD + ROLL_PHASE);
}
window.__ROLLAT = rollAt; // hook QA: kurva roll bisa dibaca dari luar
window.__V15 = V15;

// ---------------------------------------------------------------- kamera
// camX: target = max(0, cursorX - 700) [v1.3] / max(0, cursorX - 780) [v1.5], ease 0.06/frame.
// camY: target = baseline(baris aktif) - 890 [v1.3] / - 840 [v1.5], ease 0.08/frame.
// camZ: v1.3 = zoom-follow per baris (lihat bawah); v1.5 = zoom plateau per
// frasa (smoothstep 0,7 dtk di batas frasa — SPEC §3).
let CAM = null;
// ---- zoom-follow (skill10 v1.3): zoom in perlahan ke teks aktif selagi
// baris diketik, ease out saat ganti baris. Target = ZMIN + (ZMAX-ZMIN)*p,
// p = progres ketik baris aktif (0 di awal baris, 1 di akhir); di-smoothing
// lerp per frame supaya pergantian baris tidak berupa step (tanpa loncatan).
// Pusat zoom = posisi kursor di layar saat steady-state (700, 890):
// camX menarget cursorX-700 -> kursor di x~700; camY menarget
// baseline-890 -> baris aktif di y~890. Zoom diterapkan sebagai wrapper
// di ruang layar di sekeliling editor SAJA (status bar & kartu tidak ikut
// zoom; goyang root tetap berlaku untuk semuanya). CUES.zoom null = mati
// (zf=1); tidak ada kunci zoom = default aktif.
const ZOOM = CUES.zoom === null ? { min: 1, max: 1, lerp: 1, lerp_down: 1, ax: 700, ay: 890 } : (CUES.zoom || {});
const Z_MIN = (ZOOM.min !== undefined) ? ZOOM.min : 1.0;
const Z_MAX = (ZOOM.max !== undefined) ? ZOOM.max : 1.09;
const Z_LERP = (ZOOM.lerp !== undefined) ? ZOOM.lerp : 0.05;
const Z_LERP_DOWN = (ZOOM.lerp_down !== undefined) ? ZOOM.lerp_down : 0.12;
const Z_AX = (ZOOM.ax !== undefined) ? ZOOM.ax : 700;
const Z_AY = (ZOOM.ay !== undefined) ? ZOOM.ay : 890;
function ensureCamera() {
  if (CAM) return CAM;
  const camX = new Float32Array(TOTAL + 1), camY = new Float32Array(TOTAL + 1);
  const camZ = new Float32Array(TOTAL + 1);
  let x = 0, y = 0, z = Z_MIN;
  // ---- zoom per frasa (v1.5): transisi smoothstep 0,7 dtk di batas frasa.
  // Zoom diambil dari baris pertama tiap frasa (ln.zoom); baris tanpa zoom
  // mewarisi nilai terakhir. Transisi = {t0, from, to}.
  let zoomInit = 1.0;
  const zoomTrans = [];
  if (V15) {
    let cur = null;
    for (const ln of LINES) {
      if (ln.zoom === undefined || ln.zoom === null) continue;
      if (cur === null) { cur = ln.zoom; zoomInit = ln.zoom; continue; }
      if (ln.zoom !== cur) { zoomTrans.push({ t0: ln.start, from: cur, to: ln.zoom }); cur = ln.zoom; }
    }
    z = zoomInit;
  }
  function zoomPhraseAt(t) {
    let zv = zoomInit;
    for (const tr of zoomTrans) {
      if (t < tr.t0) break;
      const p = Math.min(1, (t - tr.t0) / 0.7);
      const s = p * p * (3 - 2 * p);
      zv = tr.from + (tr.to - tr.from) * s;
    }
    return zv;
  }
  for (let f = 0; f <= TOTAL; f++) {
    const t = f / FPS;
    // baris aktif = baris yang sedang diketik, atau baris terakhir selesai
    let active = LINES[0], typed = 0;
    for (const ln of LINES) {
      if (t >= ln.start) { active = ln; }
    }
    // jumlah karakter sudah diketik di baris aktif
    if (t >= active.start && t <= active.end) {
      const p = (t - active.start) / (active.end - active.start);
      typed = Math.floor(p * active.code.length);
    } else if (t > active.end) {
      typed = active.code.length;
    }
    const ax0 = active.x0 !== undefined ? active.x0 : L.CODE_X;
    const cursorX = ax0 + typed * L.CHAR_W;
    const tx = V15 ? Math.max(0, cursorX - PAN_X15) : Math.max(0, cursorX - 940);   // 940: baris s.d. 24 huruf tetap utuh di layar
    const baseY = L.LINE1_Y + (active.n - 1) * L.PITCH;
    const ty = Math.max(0, baseY - (V15 ? ACTIVE_Y15 : L.ACTIVE_BASE_Y));
    x += (tx - x) * (V15 && tx < x ? 0.12 : 0.06); // v1.5: kembali ke kiri CEPAT (0,12) saat baris panjang selesai — kalau tidak, tepi kiri (awal baris + nomor) terpotong ~0,5 dtk; mengikuti kursor ke kanan tetap pelan (0,06). v1.3 tidak diubah.
    y += (ty - y) * 0.08;
    if (V15) {
      z = zoomPhraseAt(t);
    } else {
      // zoom-follow v1.3: target naik 1.00 -> 1.09 selama baris diketik, lalu
      // jatuh kembali saat baris berganti. Lerp ASIMETRIS: naik pelan (0.05,
      // zoom in halus) tapi turun CEPAT (0.12, ~0,33 dtk ke <1.03) — supaya
      // baris baru cepat terlihat lebar saat kamera masih kembali dari ujung
      // baris panjang sebelumnya. Tanpa ini, zoom masih ~1.08 di detik
      // pertama baris baru (lerp simetris butuh ~1,3 dtk) dan awal baris
      // (hook!) tidak terbaca. Max |dz|/frame tetap kecil (0,0104).
      let zp = 1;
      if (t >= active.start && t <= active.end) {
        zp = (t - active.start) / (active.end - active.start);
      } else if (t > active.end) {
        zp = 1;
      }
      const zt = Z_MIN + (Z_MAX - Z_MIN) * zp;
      z += (zt - z) * (zt < z ? Z_LERP_DOWN : Z_LERP);
    }
    camX[f] = x; camY[f] = y; camZ[f] = z;
  }
  CAM = { x: camX, y: camY, z: camZ, zoomTrans, zoomInit };
  window.__CAMDEBUG = CAM; // hook QA: kurva kamera bisa dibaca dari luar
  return CAM;
}
function lineBaseline(n) { return L.LINE1_Y + (n - 1) * L.PITCH; }

// ---------------------------------------------------------------- status
// Status bar: teks status baris terbaru mulai diketik 0.15 dtk sesudah baris
// mulai, 30 karakter/dtk. Badge = nomor status baris itu.
function statusAt(t) {
  let cur = LINES[0];
  for (const ln of LINES) {
    if (t >= ln.start + 0.15) cur = ln;
  }
  const t0 = cur.start + 0.15;
  const k = Math.max(0, Math.floor((t - t0) * 30));
  const text = cur.status.slice(0, k + 2); // "+2" agar "> " ikut sejak awal
  const badge = cur.badge || cur.n;
  const accent = (CUES.meta.badge_cycle === "theme")
    ? theme.family[(badge - 1) % theme.family.length]
    : L.ACCENTS[(badge - 1) % L.ACCENTS.length];
  return { text, badge, accent };
}

// ---------------------------------------------------------------- konten editor
// Menggambar isi bidang editor (tab + baris + kursor + pill/dll.) di ruang
// lokal editor (sebelum transform kamera). Dipakai 2x di v1.5: sekali normal
// (withTabs=true) dan sekali sebagai refleksi cermin (withTabs=false —
// tanpa tab/breadcrumb/kursor; pill ikut terpantul seperti di referensi).
// refl = null (editor normal) atau { axisLocal, zf } (refleksi): tiap baris
// diberi opacity 0,35*exp(-d/195) dgn d = jarak baris di atas sumbu * zf
// (SPEC §4; mask gradasi TIDAK dipakai — mask di dalam grup CSS-3D
// Chromium ter-flatten koordinatnya sehingga fade tidak mengikuti sumbu).
function drawEditorContent(t, withTabs, refl) {
  let s = "";
  const reflOp = (base) => {
    if (!refl) return 1;
    const d = (refl.axisLocal - base) * refl.zf;
    return 0.35 * Math.exp(-Math.max(0, d) / 195);
  };
  if (withTabs) {
    if (V15) {
      // ---- 3 tab + breadcrumb (v1.5): tab aktif + 2 tidak aktif.
      const tabs = CUES.meta.tabs || [CUES.meta.filename];
      const activeIdx = CUES.meta.active_tab || 0;
      let tx = L.TAB_X;
      tabs.forEach((name, i) => {
        const w = 60 + name.length * 28;
        const active = i === activeIdx;
        s += `<text x="${tx + 50}" y="${L.TAB_BASE_Y}" font-family="'JetBrains Mono', monospace" font-style="italic" font-size="36" fill="${active ? "#E6EFFF" : "#AFB8DC"}">${L.esc(name)}</text>`;
        if (active) {
          s += `<text x="${tx + w - 42}" y="${L.TAB_BASE_Y}" font-family="'JetBrains Mono', monospace" font-size="30" fill="#8A8496">\u00D7</text>`;
          s += `<line x1="${tx}" y1="${L.TAB_BASE_Y + 22}" x2="${tx + w}" y2="${L.TAB_BASE_Y + 22}" stroke="${theme.tab}" stroke-width="4" stroke-linecap="round"/>`;
        }
        tx += w + 30;
      });
      const bc = CUES.meta.breadcrumb || "";
      if (bc) {
        s += `<text x="${L.TAB_X}" y="${L.TAB_BASE_Y + 78}" font-family="'JetBrains Mono', monospace" font-style="italic" font-size="39" fill="#616B89">${L.esc(bc)}</text>`;
      }
    } else {
      // ---- tab mengambang (v1.3, satu tab)
      const fname = CUES.meta.filename;
      const tabW = 60 + fname.length * 28;
      s += `<text x="${L.TAB_X + 50}" y="${L.TAB_BASE_Y}" font-family="'JetBrains Mono', monospace" font-style="italic" font-size="36" fill="#E8E2D8">${L.esc(fname)}</text>`;
      s += `<text x="${L.TAB_X + tabW - 42}" y="${L.TAB_BASE_Y}" font-family="'JetBrains Mono', monospace" font-size="30" fill="#8A8496">\u00D7</text>`;
      s += `<line x1="${L.TAB_X}" y1="${L.TAB_BASE_Y + 22}" x2="${L.TAB_X + tabW}" y2="${L.TAB_BASE_Y + 22}" stroke="${theme.tab}" stroke-width="4" stroke-linecap="round"/>`;
    }
  }

  // baris aktif: pita penuh lebar #0D1424 (v1.5) / batang warna tema (v1.3)
  let activeLine = LINES[0];
  for (const ln of LINES) if (t >= ln.start) activeLine = ln;
  const aBase = lineBaseline(activeLine.n);
  if (V15) {
    const bandOp = refl ? reflOp(aBase).toFixed(3) : 1;
    s += `<rect x="0" y="${aBase - 78}" width="1080" height="128" fill="#0D1424"${refl ? ` opacity="${bandOp}"` : ""}/>`;
  } else {
    s += `<rect x="0" y="${aBase - 52}" width="10" height="68" rx="5" fill="${theme.bar}"/>`;
  }

  // nomor baris + isi baris
  let cursor = null; // {x, y, color}
  for (const ln of LINES) {
    if (t < ln.start) break;
    const base = lineBaseline(ln.n);
    const x0 = ln.x0 !== undefined ? ln.x0 : L.CODE_X;
    // refleksi: tiap baris memudar menurut jaraknya di atas sumbu;
    // baris yang opasitasnya < 0,01 tidak digambar sama sekali.
    const lineOp = reflOp(base);
    if (refl && lineOp < 0.01) continue;
    if (refl) s += `<g opacity="${lineOp.toFixed(3)}">`;
    s += `<text x="${L.NUM_X}" y="${base}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="54" fill="${V15 ? "#232531" : "#5E5870"}">${ln.n}</text>`;
    const k = t >= ln.end ? ln.code.length
      : Math.max(0, Math.floor(((t - ln.start) / (ln.end - ln.start)) * ln.code.length));
    s += L.drawTypedLine(ln, k, x0, base);
    // kursor di ujung ketikan baris yang sedang aktif
    if (withTabs && ln === activeLine && t <= ln.end) {
      const nextCh = ln.code[Math.min(k, ln.code.length - 1)];
      let col = L.COLORS.white;
      let used = 0;
      for (const tk of ln.tokens) {
        if (k >= used && k < used + tk.t.length) { col = L.COLORS[tk.c] || col; break; }
        used += tk.t.length;
      }
      cursor = { x: x0 + k * L.CHAR_W, y: base, color: col };
    }
    // ---- pill inline (v1.5): muncul saat kata target selesai diketik,
    // tahan sampai scroll keluar. Posisi: rect x = x0 baris string + 48,
    // top = baseline(`);`) − 68 (DIKOREKSI dari OCR — SPEC §5 salah tulis
    // "baseline + 35"; pill duduk DI ATAS baseline `);`, di celah antara
    // baris string dan `);`, bukan di bawahnya).
    if (V15 && ln.pill && t >= ln.pill.t) {
      const strLine = LINES[(ln.pill.stringLine || ln.n) - 1] || ln;
      const sx0 = strLine.x0 !== undefined ? strLine.x0 : L.CODE_X;
      s += L.drawPill(ln.pill.word, ln.pill.type, sx0 + 48, base - 68);
    }
    // oval / squiggly (muncul saat kata selesai diketik, tahan 2.5 dtk)
    if (SHOW_OVAL && ln.oval && t >= ln.oval.t && t <= ln.oval.t + ln.oval.dur) {
      const p = L.clamp((t - ln.oval.t) / 0.15, 0, 1);
      s += `<g opacity="${p.toFixed(2)}">${L.drawOval(ln.code, ln.oval.word, ln.oval.color, base)}</g>`;
    }
    if (SHOW_SQUIGGLY && ln.squiggly && t >= ln.squiggly.t && t <= ln.squiggly.t + ln.squiggly.dur) {
      const p = L.clamp((t - ln.squiggly.t) / 0.15, 0, 1);
      s += `<g opacity="${p.toFixed(2)}">${L.drawSquiggly(ln.code, ln.squiggly.word, base)}</g>`;
    }
    // popup autocomplete (0.8 dtk sejak trigger mulai diketik)
    if (SHOW_POPUP && ln.popup && t >= ln.popup.t && t <= ln.popup.t + ln.popup.dur) {
      const p = L.clamp((t - ln.popup.t) / 0.1, 0, 1);
      const trig = ln.code.indexOf(ln.popup.options[0].replace(/^"|"$/g, "").slice(0, 4));
      const px = Math.max(20, L.CODE_X + Math.max(0, trig) * L.CHAR_W + 70);
      const py = base + 30;
      s += `<g opacity="${p.toFixed(2)}">${L.drawPopup(ln.popup.options, px, py, theme.popup, ln.popup.prefix)}</g>`;
    }
    if (refl) s += `</g>`; // tutup grup opacity per-baris (refleksi)
  }
  // kursor: blok padat saat mengetik; sesudah baris terakhir, berkedip pelan.
  // v1.5: putih solid (referensi: balok putih/kuning — bukan warna token).
  if (withTabs) {
    if (cursor) {
      s += `<rect x="${cursor.x}" y="${cursor.y - 52}" width="26" height="58" fill="${V15 ? "#FFFFFF" : cursor.color}"/>`;
    } else {
      const last = LINES[LINES.length - 1];
      const blink = Math.sin(t * Math.PI * 1.6) > 0 ? 1 : 0.25;
      const lx = (last.x0 !== undefined ? last.x0 : L.CODE_X) + last.code.length * L.CHAR_W;
      s += `<rect x="${lx}" y="${lineBaseline(last.n) - 52}" width="26" height="58" fill="#FFFFFF" opacity="${blink}"/>`;
    }
    // bentuk akhir (hati) di sekitar kata target
    if (CUES.shape) {
      const sh = CUES.shape;
      const ln = LINES[sh.line - 1];
      if (t >= sh.t) {
        const p = L.clamp((t - sh.t) / sh.draw_dur, 0, 1);
        s += L.drawHeart(ln.code, sh.word, lineBaseline(ln.n), p);
      }
    }
  }
  return s;
}

// ---------------------------------------------------------------- refleksi
// Geometri cermin v1.5 (SPEC §4): sumbu = baseline baris aktif + 68 px
// @1080 (45 px @720), di ruang lokal editor. Di ruang layar (sesudah
// kamera): axisY = 960 + z·(axisLocal − 960 − cy). Opacity per baris
// 0,35·exp(−d/195 px @1080) diterapkan langsung di drawEditorContent
// (bukan mask — mask di dalam grup CSS-3D Chromium koordinatnya rusak).
function reflectionGeom(t, cx, cy, zf) {
  let activeLine = LINES[0];
  for (const ln of LINES) if (t >= ln.start) activeLine = ln;
  const axisLocal = lineBaseline(activeLine.n) + 68;
  const axisY = 960 + zf * (axisLocal - 960 - cy);
  return { axisLocal, axisY };
}

// ---------------------------------------------------------------- render
window.renderFrame = function (F) {
  const t = F / FPS;
  const cam = ensureCamera();
  const cx = cam.x[Math.min(F, TOTAL)], cy = cam.y[Math.min(F, TOTAL)];
  const zf = cam.z[Math.min(F, TOTAL)];
  const roll = rollAt(t);
  // ---- goyang gerak (skill10 v1.2): osilasi SINUS halus pada ROOT seluruh frame
  // Menggantikan pulse per beat v1.1 (denyut eksponensial tau 0,12 dtk =
  // "jedug-jedug": teks mental terhadap background yang diam — dikoreksi
  // pengguna 6 Des 13:33: "Goyang gerak ya bukan jedug jedug").
  // Sway lateral sinus + scale breathing sefase, periode 1 bar (4 beat),
  // fase terkunci ke grid beat: tiap beat maju 1/4 siklus, jadi
  // fase = (bi + f) * PI/2 — ekstrem goyang jatuh di beat ganjil,
  // nol di beat genap. Gerakan kontinyu tanpa loncatan:
  // max |d(sway)/dt| = A*2*PI/T ≈ 0,72 px/frame (A=7, T=2,04 dtk).
  // Transform diterapkan ke ROOT (bintang + editor + kartu + status bar)
  // supaya seluruh frame bergerak BERSAMA; teks tidak bergerak relatif
  // terhadap background. Tanpa beats -> video sama persis seperti v1.0.
  // v1.5: goyang translasi MATI (roll menggantikannya).
  const SWAY = V15 ? {} : (CUES.sway || {});
  const SWAY_PERIOD_BEATS = SWAY.period_beats || 4;
  const SWAY_AMP = (SWAY.amp_px === undefined) ? 7 : SWAY.amp_px;
  const SWAY_SCALE = (SWAY.scale_amp === undefined) ? 0.005 : SWAY.scale_amp;
  const BEATS = CUES.beats || [];
  let swayX = 0, swayS = 1;
  if (!V15 && BEATS.length >= 2) {
    // interval beat yang mengandung t (di luar rentang: ekstrapolasi interval ujung)
    let bi = 0;
    for (let i = 0; i < BEATS.length - 1; i++) {
      if (t >= BEATS[i]) bi = i; else break;
    }
    const dt = BEATS[bi + 1] - BEATS[bi];
    const f = dt > 0 ? (t - BEATS[bi]) / dt : 0;
    const ph = (bi + f) * (2 * Math.PI / SWAY_PERIOD_BEATS);
    swayX = SWAY_AMP * Math.sin(ph);
    swayS = 1 + SWAY_SCALE * Math.sin(ph);
  }
  const scale = V15 ? 1 : 1 + 0.05 * (t / (CUES.meta.duration_s || 1));
  const outroP = OUTRO_FADE ? L.clamp((t - CUES.outro.start) / 1.0, 0, 1) : 0;
  const editorOp = (1 - 0.7 * outroP).toFixed(2);

  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}">`;
  // root: seluruh frame ikut goyang (bintang + editor + kartu + status bar)
  s += `<g transform="translate(540 960) scale(${swayS.toFixed(4)}) translate(${(-540 + swayX).toFixed(2)} ${-960})">`;
  s += V15 ? L.drawBackground15(t, theme) : L.drawBackground(t, theme);

  if (V15) {
    // ---- bidang editor 3D (v1.5): perspektif + rotateX + roll (CSS 3D).
    // Urutan CSS (kiri ke kanan = luar ke dalam): perspective -> rotateX
    // -> rotateZ — roll dulu di bidang lokal, lalu rebah, lalu proyeksi.
    // Pusat rotasi = tengah frame (540, 960) supaya baris aktif (y~840)
    // tidak bergeser jauh saat roll berubah.
    s += `<g style="transform: perspective(${PERSP}px) rotateX(${ROTATE_X}deg) rotateZ(${roll.toFixed(3)}deg); transform-box: view-box; transform-origin: 540px 960px;">`;
    // editor (kamera in-plane: pan/scroll + zoom per frasa sebagai scale)
    s += `<g opacity="${editorOp}" transform="translate(540 960) scale(${zf.toFixed(4)}) translate(${(-540 - cx).toFixed(1)} ${-960 - cy})">`;
    s += drawEditorContent(t, true);
    s += `</g>`;
    // ---- refleksi cermin (v1.5, SPEC §4): salinan konten yang di-flip
    // vertikal terhadap sumbu di bawah baseline baris aktif; tiap baris
    // memudar 0,35*exp(-d/195) menurut jaraknya di atas sumbu (tanpa mask).
    const refl = reflectionGeom(t, cx, cy, zf);
    s += `<g transform="translate(540 960) scale(${zf.toFixed(4)}) translate(${(-540 - cx).toFixed(1)} ${-960 - cy}) translate(0 ${(2 * refl.axisLocal).toFixed(1)}) scale(1 -1)">`;
    s += drawEditorContent(t, false, { axisLocal: refl.axisLocal, zf });
    s += `</g>`;
    s += `</g>`; // tutup plane3d
  } else {
    // ---- editor v1.3 (ikut kamera saja; goyang sudah di root) ----
    // zoom-follow (v1.3): wrapper ruang layar di sekeliling editor, pusat di
    // titik teks aktif (700, 890) — teks yang diketik tetap jadi fokus zoom,
    // bukan malah menjauh. Status bar & kartu di luar wrapper: tidak ikut zoom.
    s += `<g transform="translate(${Z_AX} ${Z_AY}) scale(${zf.toFixed(4)}) translate(${(-Z_AX).toFixed(1)} ${(-Z_AY).toFixed(1)})">`;
    s += `<g opacity="${editorOp}" transform="translate(540 960) scale(${scale.toFixed(4)}) translate(${(-540 - cx).toFixed(1)} ${-960 - cy})">`;
    s += drawEditorContent(t, true);
    s += `</g>`; // tutup editor
    s += `</g>`; // tutup zoom-follow
  }

  // ---- kartu trilingual (di dalam root, ikut goyang) ----
  if (CUES.card) s += L.drawCard(CUES.card, t, CUES.meta.sync_total);

  // ---- status bar (di dalam root, ikut goyang) — MATI di v1.5 ----
  if (SHOW_STATUS) {
    const st = statusAt(t);
    s += L.drawStatusBar(st.text, st.badge, st.accent, t);
  }

  s += `</g>`; // tutup root (seluruh frame)
  s += `</svg>`;
  document.getElementById("stage").innerHTML = s;
};
})();
