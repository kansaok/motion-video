// scenes.js - CONTOH UJI TEKNIS STICKMAN (7 shot terkunci, naskah netral). Bukan pola cerita: ganti isi sesuai naskah pengguna, urutan shot TETAP.
// Shot 1 LUAR bangunan + masuk lewat jendela -> 2 interior wide -> 3 wajah -> 4 POTONGAN RUMAH -> 5 sudut balik + napas -> 6 pukulan -> 7 kartu penutup.
// Koordinat logis 1080x1200 di dalam jendela (tampil x 162-918, y 270-1110). Transisi mix (silang) 0,5-0,8 dtk; kamera TIDAK PERNAH diam.
const ST = (fn, o) => Object.assign(stickShot(fn), o);
// prop: celengan kaca. fill 0..1 = tinggi tumpukan koin
function jar(c, x, y, s = 1, fill = 0) { c.save(); c.translate(x, y); c.scale(s, s); const n = Math.round(fill * 10); for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? '#F2C660' : '#E5B24C'; c.beginPath(); c.ellipse(((k * 37) % 60) - 30, -14 - k * 13, 52, 11, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(190,220,240,.22)'; c.beginPath(); c.roundRect(-82, -170, 164, 170, 22); c.fill(); c.strokeStyle = 'rgba(220,240,255,.7)'; c.lineWidth = 5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-64, -150, 16, 120); c.restore(); }
function cup(c, x, y, s = 1, a = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.fillStyle = '#E8DCC0'; c.beginPath(); c.moveTo(-34, -110); c.lineTo(34, -110); c.lineTo(26, 0); c.lineTo(-26, 0); c.closePath(); c.fill(); c.fillStyle = '#C86A3C'; c.fillRect(-30, -96, 60, 70); c.strokeStyle = '#E8DCC0'; c.lineWidth = 7; c.beginPath(); c.moveTo(10, -150); c.lineTo(-4, -112); c.stroke(); c.restore(); }
function coin(c, x, y, r = 34, a = 1) { c.save(); c.globalAlpha = a; c.fillStyle = '#B5892E'; c.beginPath(); c.arc(x, y + 5, r, 0, 7); c.fill(); c.fillStyle = '#F2C660'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
const SHOTS = [
  // 1 LUAR + MASUK JENDELA (kalimat 1-2). Kamera menembus jendela yang menyala; chip tempat+waktu. Set luar mengikuti [TEMPAT] naskah: rumah | gedung | hutan.
  ST((X, c) => { exterior(c, X, 'rumah', { mood: 'malam' });
    ui(c, X, () => pill(c, X, 'TIAP SORE', 540, 1120, .5)); },
    { t: 0, in: 'cut', drift: .5, cam: { from: { z: 1, y: 40 }, to: { z: 6.4 }, at: [540, 470], ease: 'in' },
      sfx: [{ t: .3, k: 'air', g: .5 }, { t: .6, k: 'blip', g: .5 }, { t: S(1) + .1, k: 'riser', g: .5 }] }),
  // 2 INTERIOR WIDE (kalimat 3-4): keluar dari jendela ke ruangan utuh; uang masuk ke celengan di kata 'celengan'
  ST((X, c) => { set(c, X, 'living'); const w = wt(3, 'celengan'), mv = kf(X.t, [[w - .6, 0], [w + .1, 1]]), cy = clamp((X.t - w) / .5);
    jar(c, 780, 780, 1.8, kf(X.t, [[w + .4, 0], [w + .9, .1]]));
    cup(c, 300, 764, 1.2, kf(X.t, [[S(2), 1], [EN(2), .9], [w, .2]]));
    if (X.t > w - .6 && X.t < w + .6) coin(c, lerp(430, 780, mv), lerp(700, 640 + cy * 60, mv), 30, 1);
    stick(c, X, 470, 860, 460, { pose: 'shrug', to: 'reach', k: mv, faces: [[0, 'calm'], [wt(2, 'mahal'), 'worried'], [w, 'determined']] });
    ui(c, X, () => pill(c, X, X.t < w ? 'Rp20.000 TIAP SORE' : 'MASUK CELENGAN', 540, 300, S(2) + .2)); },
    { t: S(2) - .1, in: 'mix', ind: .8, drift: .35, cam: { from: { z: 2.5 }, to: { z: 1.04 }, at: [860, 330] },
      sfx: [{ t: wt(3, 'celengan') + .3, k: 'pop', g: .8 }, { t: wt(3, 'celengan') + .6, k: 'chime', g: .5 }] }),
  // 3 WAJAH DEKAT (kalimat 5-6): punch-in ke wajah; lega lalu mantap di kata 'lagi'
  ST((X, c) => { set(c, X, 'living', { blur: 5 });
    stick(c, X, 540, 1120, 760, { pose: 'stand', to: 'point', k: kf(X.t, [[wt(5, 'lagi') - .2, 0], [wt(5, 'lagi') + .4, 1]]), faces: [[0, 'relieved'], [wt(5, 'lagi'), 'determined']] });
    ui(c, X, () => pill(c, X, 'HARI 2', 540, 300, S(5) + .1)); },
    { t: S(4) - .1, in: 'mix', ind: .5, drift: .7, cam: { from: { z: 1.5, y: -60 }, to: { z: 1.9, y: -120 }, at: [540, 420] },
      sfx: [{ t: S(4) + .2, k: 'air', g: .4 }, { t: wt(5, 'lagi'), k: 'pop', g: .6 }] }),
  // 4 POTONGAN RUMAH (kalimat 7-8) = JURUS KHAS: lantai dibelah, tumpukan di bawah tumbuh; counter + pil angka
  ST((X, c) => { set(c, X, 'living', { dark: .12 });
    stick(c, X, 250, 820, 330, { pose: 'point', faces: [[0, 'calm'], [wt(6, 'seratus'), 'determined']] });
    jar(c, 790, 820, 1, kf(X.t, [[S(6), .1], [wt(7, 'enam'), .4]]));
    cutaway(c, X, { x: 130, y: 830, w: 820, h: 250, at: S(6) + .15, kind: 'tumpukan', label: 'YANG TIDAK TERLIHAT', p: kf(X.t, [[S(6) + .4, .15], [wt(6, 'seratus'), .45], [wt(7, 'enam'), 1]]) });
    ui(c, X, () => pill(c, X, X.t < S(7) ? '7 HARI - Rp140.000' : '30 HARI - Rp600.000', 540, 330, S(6) + .3)); },
    { t: S(6) - .1, in: 'mix', ind: .5, drift: .3, cam: { from: { z: 1.0, y: -30 }, to: { z: 1.28, y: 30 }, at: [540, 940] },
      sfx: [{ t: S(6) + .15, k: 'whoosh', g: .7 }, { t: wt(6, 'seratus'), k: 'blip', g: .8 }, { t: wt(7, 'enam'), k: 'hit', g: .7 }] }),
  // 5 SUDUT BALIK + NAPAS (kalimat 9-10): ruangan sama dari sisi lain, tokoh memeluk celengan, teman lewat membawa minuman
  ST((X, c) => { set(c, X, 'living', { ang: 'balik', dark: .22 });
    const b = Math.sin(X.t * 1.8) * .5 + .5, p = path(X.t, [[S(9), 1180, 0], [EN(9) - .2, 560, 0]], 'io');
    jar(c, 300, 770, 1.2, .55);
    stick(c, X, 300, 880 - b * 6, 450, { pose: 'hold', faces: [[0, 'calm'], [wt(9, 'teman'), 'worried']] });
    if (X.t > S(9) - .2) { stick(c, X, p.x, 880, 420, { kind: 'plain', pose: 'walk', moving: p.moving, flip: true }); cup(c, p.x + 60, 720, 1, .95); }
    particles(c, X.t, 'dust', { x: 0, y: 200, w: 1080, h: 800, n: 14, speed: .4 }); },
    { t: S(8) - .1, in: 'mix', ind: .7, drift: .9, cam: { from: { z: 1.22, x: 40 }, to: { z: 1.0, x: -30 } },
      sfx: [{ t: wt(8, 'berat'), k: 'swell', g: .4 }, { t: S(9) + .5, k: 'step' }, { t: S(9) + 1.1, k: 'step' }, { t: S(9) + 1.7, k: 'step' }] }),
  // 6 PUKULAN DEKAT + STEMPEL (kalimat 11-12): angka besar di kata 'tujuh', stempel di kata 'terasa'
  ST((X, c) => { set(c, X, 'living', { blur: 4 });
    jar(c, 730, 1000, 2.0, kf(X.t, [[S(10), .6], [wt(10, 'tujuh') + .5, 1]]));
    stick(c, X, 250, 980, 560, { pose: 'stand', to: 'cover', k: kf(X.t, [[wt(11, 'terasa'), 0], [wt(11, 'terasa') + .5, 1]]), faces: [[0, 'determined'], [wt(10, 'tujuh'), 'shocked']] });
    ui(c, X, () => { pill(c, X, 'Rp7.300.000', 540, 330, wt(10, 'tujuh'));
      stamp(c, X, 'TAK TERASA', 600, 640, wt(11, 'terasa')); }); },
    { t: S(10) - .1, in: 'flash', ind: .25, drift: .6, cam: { from: { z: 1.0 }, to: { z: 1.45 }, at: [640, 760] },
      sfx: [{ t: wt(10, 'tujuh'), k: 'hit', g: .9 }, { t: wt(11, 'terasa'), k: 'stamp', g: .9 }] }),
  // 7 AKIBAT WIDE + KARTU PENUTUP (kalimat 13-15): celengan dibelah, koin memantul, lalu kartu pertanyaan
  ST((X, c) => { set(c, X, 'living', { dark: kf(X.t, [[S(14), 0], [EN(14), .3]]) });
    const w = wt(12, 'belah'), d = X.t - w;
    if (d < 0) jar(c, 600, 820, 2.2, 1);
    else { const fade = 1 - clamp((d - 1.6) / .6); for (let k = 0; k < 9; k++) { const vx = (k - 4) * 95, tt = Math.min(d, 1.4); coin(c, 600 + vx * tt, 820 - 420 * tt + 300 * tt * tt, 28, fade); }
      c.fillStyle = 'rgba(190,220,240,.18)'; c.beginPath(); c.arc(600, 760, 90, 0, 7); c.fill(); }
    stick(c, X, 230, 900, 460, { pose: 'stand', to: 'up', k: kf(X.t, [[w + .3, 0], [w + .8, 1]]), faces: [[0, 'shocked'], [wt(13, 'gaji'), 'relieved']] });
    ui(c, X, () => { if (X.t < S(14) - .2) pill(c, X, 'GAJI TETAP SAMA', 540, 330, wt(13, 'gaji'));
      endCard(c, X, ['Kebiasaan kecil mana', 'yang mau kamu mulai?'], 'Tulis di komentar', S(14) + .1); }); },
    { t: S(12) - .1, in: 'mix', ind: .5, drift: .4, cam: { from: { z: 1.3, y: 30 }, to: { z: 1.0, y: -10 } },
      sfx: [{ t: wt(12, 'belah'), k: 'hit', g: 1 }, { t: wt(12, 'belah') + .35, k: 'chime', g: .7 }, { t: S(14) + .15, k: 'swell', g: .6 }] }),
];
