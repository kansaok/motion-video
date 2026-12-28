/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
document.getElementById('stage').innerHTML = '<canvas id="c" width="1080" height="1920" style="position:absolute;inset:0"></canvas><svg id="kapsi" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0"></svg>';
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const EZ = { lin: t => t, io: t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t*t*t,
  back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
const seg = (t, a, b, f = EZ.io) => f(clamp((t - a) / (b - a)));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CU = window.CUES;
const S = i => CU.sentences[i].s, EN = i => CU.sentences[i].e;
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function wt(i, k) { const ws = CU.sentences[i].words; if (typeof k === 'number') return ws[k < 0 ? ws.length + k : k].s;
  const j = ws.findIndex(w => norm(w.w) === norm(k)); return (j < 0 ? ws[0] : ws[j]).s; }
const wordsAt = (t) => { for (const s of CU.sentences) if (t >= s.s - 0.05 && t <= s.e + 0.25) return s; return null; };
function captionAt(t, maxChars = 20) {
  const s = wordsAt(t); if (!s) return null;
  const lines = []; let line = [];
  for (const w of s.words) { if (line.length && line.concat([w]).map(x => x.w).join(' ').length > maxChars) { lines.push(line); line = []; } line.push(w); }
  if (line.length) lines.push(line);
  const chunks = []; for (let i = 0; i < lines.length; i += 2) chunks.push(lines.slice(i, i + 2));
  let ch = chunks[0]; for (const c of chunks) if (t >= c[0][0].s - 0.03) ch = c;   // potongan baru tampil tepat saat kata pertamanya, bukan saat jeda
  return { lines: ch, chunkStart: ch[0][0].s };
}
{ const FD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', { set(v) { FD.set.call(this, String(v).replace(/Inter$/, 'Inter, Poppins, DejaVu Sans, sans-serif')); }, get() { return FD.get.call(this); } }); }
function txt(c, s, x, y, o = {}) { c.save(); c.font = `${o.w || 800} ${o.size || 60}px ${o.font || 'Inter'}`; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.fit) { const mw = c.measureText(s).width; if (mw > o.fit) c.font = `${o.w || 800} ${Math.floor((o.size || 60) * o.fit / mw)}px ${o.font || 'Inter'}`; }   // fit = lebar maks px (teks mengecil otomatis)
  if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
  if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || 8; c.strokeStyle = o.stroke; c.strokeText(s, x, y); }
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.sb || 20; }
  c.fillStyle = o.fill || '#fff'; c.globalAlpha = o.a == null ? 1 : o.a; c.fillText(s, x, y); c.restore(); }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const GR = document.createElement('canvas'); GR.width = 540; GR.height = 960; { const g = GR.getContext('2d'), d = g.createImageData(540, 960);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (hash(i * .37) - .5) * 255; d.data[i] = d.data[i+1] = d.data[i+2] = v; d.data[i+3] = 255; } g.putImageData(d, 0, 0); }
function finishFX(c, t, o = {}) { // o: vig (0..1), grain (0..1), tint:[r,g,b,a]
  if (o.grain) { c.save(); c.globalAlpha = o.grain; c.globalCompositeOperation = 'overlay'; c.translate((Math.floor(t * 12) * 97) % 200, (Math.floor(t * 12) * 53) % 200); c.drawImage(GR, -200, -200, W + 400, H + 400); c.restore(); }
  if (o.vig) { const g = c.createRadialGradient(W/2, H/2, H*.28, W/2, H/2, H*.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${o.vc || '0,0,0'},${o.vig})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (o.tint) { c.save(); c.globalCompositeOperation = o.tmode || 'soft-light'; c.fillStyle = `rgba(${o.tint})`; c.fillRect(0, 0, W, H); c.restore(); } }
function camState(sh, p, t) { const c = sh.cam || {}, a = Object.assign({ z: 1, x: 0, y: 0, r: 0 }, c.from), b = Object.assign({}, a, c.to || {}), e = (EZ[c.ease || 'io'] || EZ.io)(p);
  const d = sh.drift || 0; return { z: lerp(a.z, b.z, e), x: lerp(a.x, b.x, e) + Math.sin(t * 1.7) * 5 * d, y: lerp(a.y, b.y, e) + Math.cos(t * 2.3) * 4 * d, r: lerp(a.r, b.r, e) + Math.sin(t * 1.1) * .002 * d, at: c.at || null, ae: zb(a.z, b.z, lerp(a.z, b.z, e), e) }; }
function zb(za, zb2, z, e) { const m = Math.max(za, zb2); return m > 1.001 ? clamp((z - 1) / (m - 1)) : e; }
function camApply(c, cs, cx, cy) { let ax = cx, ay = cy;
  if (cs.at) { ax = lerp(cx, cs.at[0], cs.ae); ay = lerp(cy, cs.at[1], cs.ae); }
  c.translate(cx + cs.x, cy + cs.y); c.rotate(cs.r); c.scale(cs.z, cs.z); c.translate(-ax, -ay); }
const EXW = [540, 470];
const exLayer = (c, X, d, fn) => { c.save(); c.translate(-X.cam.x * (d - 1) * .5, 0); fn(); c.restore(); };
function winBox(c, x, y, w, h, lit, t, i, warm, wc, uc) {
  c.fillStyle = '#0A0D16'; c.fillRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10);
  if (!lit) { c.fillStyle = `rgba(${uc || '30,40,60'},.75)`; c.fillRect(x - w / 2, y - h / 2, w, h); return; }
  const fl = .86 + .1 * Math.sin(t * (2.1 + (i % 5) * .3) + i);
  c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 0, x, y, w * 1.9); g.addColorStop(0, `rgba(255,205,130,${.5 * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - w * 2, y - w * 2, w * 4, w * 4); c.restore();
  c.fillStyle = `rgba(${wc || '246,200,124'},${fl * (warm ? 1 : .9)})`; c.fillRect(x - w / 2, y - h / 2, w, h);
  c.strokeStyle = 'rgba(20,24,34,.85)'; c.lineWidth = 6; c.strokeRect(x - w / 2, y - h / 2, w, h);
  c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x, y + h / 2); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
}
function exterior(c, X, kind = 'rumah', o = {}) {
  const t = X.t, md = o.mood || 'malam', wx = o.wx == null ? EXW[0] : o.wx, wy = o.wy == null ? EXW[1] : o.wy, gy = 1010;
  const P = Object.assign({ skyS: ['#22406A', '#DE8B4C'], skyH: ['#070B14', '#1B2432'], skyN: ['#070C18', '#1E2C48'], gnd: '#18212E', gndH: '#121821', wall: '#23242E', roof: '#1A1B24', wallH: '#1A1A20', roofH: '#14141A', far: '#0A0F1C', tree: '#0B1218', treeH: '#0C131A', treeS: '#1D3324', fg: '#06090E', glow: '255,196,110', win: '246,200,124', path: '190,200,215', slab: '#161E2C', unlit: '30,40,60' }, o.pal || {});
  const SKY = md === 'senja' ? P.skyS : md === 'horor' ? P.skyH : P.skyN;
  const g = c.createLinearGradient(0, -120, 0, gy); g.addColorStop(0, SKY[0]); g.addColorStop(1, SKY[1]); c.fillStyle = g; c.fillRect(-700, -900, 2500, gy + 900);
  for (let i = 0; i < 46; i++) { const sx = -300 + hash(i * 1.7) * 1700, sy = -80 + hash(i * 3.3) * 620, a = (.25 + .5 * hash(i * 5.1)) * (.6 + .4 * Math.sin(t * 1.6 + i)); c.fillStyle = `rgba(226,235,255,${md === 'senja' ? a * .3 : a})`; c.fillRect(sx, sy, 3, 3); }
  if (md !== 'senja') { c.save(); c.globalCompositeOperation = 'screen'; const mg = c.createRadialGradient(880, 180, 0, 880, 180, 320); mg.addColorStop(0, 'rgba(190,210,255,.5)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = mg; c.fillRect(500, -200, 800, 800); c.restore();
    c.fillStyle = '#DCE6FF'; c.beginPath(); c.arc(880, 180, 44, 0, 7); c.fill(); }
  exLayer(c, X, .68, () => {
    if (kind === 'gedung') { c.fillStyle = md === 'senja' ? '#1B2740' : P.far; for (let i = 0; i < 7; i++) { const bx = -300 + i * 270, bw = 170 + (i % 3) * 60, bh = 320 + ((i * 97) % 5) * 90; c.fillRect(bx, gy - bh, bw, bh); } }
    else { c.fillStyle = md === 'senja' ? P.treeS : md === 'horor' ? P.treeH : P.tree; for (let i = 0; i < 16; i++) { const tx = -320 + i * 120 + hash(i * 2.1) * 50, th = 300 + hash(i * 4.4) * 280, sw = Math.sin(t * .5 + i) * 7; c.beginPath(); c.moveTo(tx - 62, gy); c.lineTo(tx + sw, gy - th); c.lineTo(tx + 62, gy); c.closePath(); c.fill(); } }
  });
  c.fillStyle = md === 'horor' ? P.gndH : P.gnd; c.fillRect(-700, gy, 2500, 1400);
  c.strokeStyle = md === 'horor' ? 'rgba(150,170,190,.12)' : 'rgba(160,185,220,.14)'; c.lineWidth = 7;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-300 + i * 420, gy + 40 + i * 60); c.lineTo(1400, gy + 30 + i * 70); c.stroke(); }
  exLayer(c, X, 1, () => {
    if (kind === 'gedung') {
      c.fillStyle = P.slab; c.fillRect(170, 110, 740, gy - 110);
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(170, 110, 740, 14);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { const x = 250 + k * 148, y = 190 + r * 100; if (Math.abs(x - wx) < 80 && Math.abs(y - wy) < 70) continue; winBox(c, x, y, 92, 62, hash(r * 9.1 + k * 2.7) > .42, t, r * 5 + k, false, P.win, P.unlit); }
    } else {
      c.fillStyle = md === 'horor' ? P.wallH : P.wall; c.fillRect(215, 600, 650, gy - 600);
      c.fillStyle = md === 'horor' ? P.roofH : P.roof; c.beginPath(); c.moveTo(165, 612); c.lineTo(540, 330); c.lineTo(915, 612); c.closePath(); c.fill();
      c.fillStyle = '#0D0E14'; c.fillRect(492, 790, 96, gy - 790);
      c.fillStyle = 'rgba(246,200,124,.5)'; c.fillRect(498, 800, 84, 10);
      winBox(c, 330, 760, 120, 96, hash(3.3) > .5, t, 2, false, P.win); winBox(c, 752, 760, 120, 96, true, t, 3, false, P.win);
      c.save(); c.globalCompositeOperation = 'screen'; const pg = c.createRadialGradient(540, 772, 0, 540, 772, 210); pg.addColorStop(0, `rgba(${P.glow},${.42 + .05 * Math.sin(t * 3.1)})`); pg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = pg; c.fillRect(300, 560, 480, 480); c.restore();
      c.fillStyle = `rgb(${P.win})`; c.fillRect(530, 756, 20, 26);
      c.fillStyle = `rgba(${P.path},.1)`; c.beginPath(); c.moveTo(470, gy); c.lineTo(610, gy); c.lineTo(760, 1210); c.lineTo(320, 1210); c.closePath(); c.fill();
    }
    c.save(); c.globalCompositeOperation = 'screen'; const wg = c.createRadialGradient(wx, wy, 0, wx, wy, 300); wg.addColorStop(0, `rgba(${P.glow},.55)`); wg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = wg; c.fillRect(wx - 320, wy - 320, 640, 640); c.restore();
    c.fillStyle = '#0A0D16'; c.fillRect(wx - 105, wy - 90, 210, 180);
    const ig = c.createLinearGradient(0, wy - 80, 0, wy + 80); ig.addColorStop(0, o.inA || '#FBD68E'); ig.addColorStop(1, o.inB || '#E09A4B'); c.fillStyle = ig; c.fillRect(wx - 96, wy - 81, 192, 162);
    if (o.fig !== false) { c.fillStyle = o.figC || 'rgba(14,16,22,.82)'; c.beginPath(); c.arc(wx + 20, wy - 10 + Math.sin(t * 1.2) * 2, 20, 0, 7); c.fill(); c.fillRect(wx + 6, wy + 8, 28, 62); }
    c.strokeStyle = '#14181F'; c.lineWidth = 9; c.strokeRect(wx - 96, wy - 81, 192, 162);
    c.beginPath(); c.moveTo(wx, wy - 81); c.lineTo(wx, wy + 81); c.moveTo(wx - 96, wy); c.lineTo(wx + 96, wy); c.stroke();
  });
  if (kind === 'hutan' || md === 'horor') { exLayer(c, X, 1.35, () => { c.fillStyle = P.fg; for (let i = 0; i < 4; i++) { const tx = -220 + i * 520 + hash(i * 7.7) * 90, sw = Math.sin(t * .6 + i * 2) * 10; c.beginPath(); c.moveTo(tx - 90, 1210); c.lineTo(tx + sw, 180); c.lineTo(tx + 90, 1210); c.closePath(); c.fill(); } }); }
  for (let i = 0; i < 3; i++) { const fy2 = 770 + i * 110, fx = ((t * (7 + i * 4)) % 2600) - 800;
    c.save(); c.globalAlpha = md === 'horor' ? .34 : .16;
    for (let k = 0; k < 2; k++) { const cx2 = fx - k * 1100, fg = c.createRadialGradient(cx2, fy2, 0, cx2, fy2, 520); fg.addColorStop(0, 'rgba(188,206,228,.9)'); fg.addColorStop(.55, 'rgba(188,206,228,.35)'); fg.addColorStop(1, 'rgba(188,206,228,0)'); c.fillStyle = fg; c.save(); c.translate(cx2, fy2); c.scale(1, .13); c.beginPath(); c.arc(0, 0, 520, 0, 7); c.fill(); c.restore(); }
    c.restore(); }
  if (o.rain) { c.save(); c.globalAlpha = .75; particles(c, t, 'rain', { x: -300, y: -100, w: 1700, h: 1300, n: 70, speed: 2.6, col: '200,220,245' }); c.restore(); }
  else particles(c, t, 'dust', { x: -300, y: 0, w: 1700, h: 1100, n: 18, col: '200,220,255', speed: .5 });
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(${md === 'senja' ? '60,40,20' : '12,18,38'},${md === 'horor' ? .26 : .2})`; c.fillRect(-700, -900, 2500, 3000); c.restore();
}
function setDraw(c, X, kind = 'living', o = {}) {
  const dk = o.dark || 0, fy = 820, wallC = { living: '#2A3550', kitchen: '#2F4A3E', bath: '#9AA8A4', hall: '#4A3F36' }[kind];
  layer(c, X, 1.4, o.blur || 0, () => { c.fillStyle = wallC; c.fillRect(-700, -900, 2500, fy + 900); if (kind === 'bath') { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; for (let k = -6; k < 16; k++) { c.beginPath(); c.moveTo(k * 110, 0); c.lineTo(k * 110, fy); c.stroke(); } for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-500, k * 110); c.lineTo(1600, k * 110); c.stroke(); } }
    if (kind === 'living') { c.fillStyle = '#0c1020'; c.fillRect(700, 120, 300, 420); c.fillStyle = '#1D2B4A'; c.fillRect(712, 132, 276, 396); c.fillStyle = '#F4EAD0'; c.beginPath(); c.arc(900, 220, 38, 0, 7); c.fill(); c.fillStyle = '#0c1020'; for (let k = 0; k < 7; k++) c.fillRect(712 + k * 40, 400 - (k % 3) * 40, 36, 130 + (k % 3) * 40); }
    if (kind === 'hall') { c.fillStyle = '#2A211B'; c.fillRect(420, 140, 240, 680); c.fillStyle = '#C9A15A'; c.beginPath(); c.arc(630, 500, 10, 0, 7); c.fill(); }
    if (kind === 'kitchen') { c.fillStyle = '#243A30'; c.fillRect(60, 120, 360, 180); c.fillRect(640, 120, 360, 180); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(60, 120, 360, 12); } });
  layer(c, X, 1.15, o.blur ? o.blur * .6 : 0, () => { c.fillStyle = kind === 'bath' ? '#6F7E7B' : '#3B2E24'; c.fillRect(-700, fy, 2500, 1400);
    if (kind === 'living') { c.fillStyle = '#3A4A6E'; c.beginPath(); c.roundRect(60, 560, 440, 260, 30); c.fill(); c.fillRect(40, 520, 80, 300); c.fillRect(440, 520, 80, 300); c.fillStyle = '#1b2234'; c.fillRect(780, 690, 220, 130); }
    if (kind === 'kitchen') { c.fillStyle = '#6B4A2E'; c.fillRect(120, 700, 840, 40); c.fillRect(150, 740, 20, 100); c.fillRect(910, 740, 20, 100); }
    if (kind === 'bath') { c.fillStyle = '#C9D2D0'; c.beginPath(); c.roundRect(560, 620, 480, 210, 24); c.fill(); c.fillStyle = '#5BA8D8'; const wl = o.water == null ? 1 : o.water; c.fillRect(580, 800 - 150 * wl, 440, 150 * wl); if (o.water != null && wl < 1) { c.fillStyle = 'rgba(170,215,240,.8)'; c.fillRect(540, 440, 8, 360 - 150 * wl); particles(c, X.t, 'steam', { x: 700, y: 800 - 150 * wl, w: 300, h: 60, n: 6 }); } } });
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(${kind === 'living' ? '18,26,60' : '40,24,10'},${.22 + dk * .5})`; c.fillRect(-700, -900, 2500, 3000); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; const gx = kind === 'living' ? 850 : 540, gy = kind === 'living' ? 330 : 120, g = c.createRadialGradient(gx, gy, 0, gx, gy, 700); g.addColorStop(0, kind === 'living' ? 'rgba(120,150,230,.4)' : 'rgba(255,190,110,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-700, -900, 2500, 3000); c.restore();
}
const JUG = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(160,200,235,.8)'; c.beginPath(); c.roundRect(-40, -150, 80, 150, 14); c.fill(); c.fillStyle = '#5C7BA6'; c.fillRect(-18, -170, 36, 22); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-30, -130, 10, 100); c.restore(); };
const CAN = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#B8523A'; c.fillRect(-28, -70, 56, 70); c.fillStyle = '#E8DCC0'; c.fillRect(-28, -48, 56, 26); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(8, -70, 20, 70); c.restore(); };
function glove(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = PAL.amber; c.beginPath(); c.roundRect(-96, -66, 200, 140, 40); c.fill(); c.fillStyle = PAL.black; c.beginPath(); c.roundRect(-100, -62, 200, 140, 40); c.fill(); for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(60 + k * 4, -70 + k * 34, 120, 30, 15); c.fill(); } c.beginPath(); c.roundRect(-40, -110, 110, 50, 24); c.fill(); c.restore(); }
function pill(c, X, s, x, y, at = 0) { const k = EZ.back(clamp((X.t - at) / .15)); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = '800 56px Inter'; const w = c.measureText(s).width + 80; c.fillStyle = PAL.navy; rrect(c, 0, -46, w, 92, 46); c.fill(); txt(c, s, 40, 3, { align: 'left', w: 800, size: 56, fill: '#fff' }); c.restore(); }
function counter(c, X, n, x, y, at = 0) { const k = EZ.back(clamp((X.t - at) / .15)); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = PAL.gold; c.beginPath(); c.arc(0, 0, 58, 0, 7); c.fill(); c.fillStyle = PAL.navy; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.fill(); txt(c, String(n), 0, 3, { w: 900, size: 54, fill: PAL.gold }); c.restore(); }
function stepCard(c, X, num, label, at = 0) { const k = EZ.out(clamp((X.t - at) / .3)); if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = PAL.navy; c.fillRect(-500, -100, 2100, 1400); const cl = (s, y, sz) => { txt(c, s, 540, y, { w: 900, size: sz, fit: 900, fill: PAL.gold, shadow: 'rgba(255,190,90,.8)', sb: 40 }); }; cl(num, 470, 330); cl(label, 740, 96); c.restore(); }
function stamp(c, X, s, x, y, at = 0, rot = -.12) { const k = EZ.back(clamp((X.t - at) / .2)); if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * 1.0, k * 1.0); c.strokeStyle = PAL.red; c.lineWidth = 10; c.strokeRect(-190, -75, 380, 150); txt(c, s, 0, 4, { w: 900, size: 110, fill: PAL.red }); c.restore(); }
function ui(c, X, fn) { if (!X.base) { fn(); return; } c.save(); c.setTransform(X.base); fn(); c.restore(); }
function inFx(sh, u) { const d = sh.ind || .3, k = clamp(u / d); return { type: sh.in || 'cut', k, e: EZ.out(k) }; }
function kf(t, keys, ease = 'io') { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t <= b[0]) return lerp(a[1], b[1], (EZ[ease] || EZ.io)(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])))); } return keys[keys.length - 1][1]; }
function path(t, keys, ease = 'io') { const xs = kf(t, keys.map(k => [k[0], k[1]]), ease), ys = kf(t, keys.map(k => [k[0], k[2]]), ease), x2 = kf(t + .05, keys.map(k => [k[0], k[1]]), ease); return { x: xs, y: ys, vx: x2 - xs, moving: Math.abs(x2 - xs) > .004 }; }
function particles(c, t, kind, o = {}) { const n = o.n || 20, sp = o.speed || 1; c.save();
  for (let i = 0; i < n; i++) { const ph = ((t * .25 * sp + hash(i * 3.1)) % 1), r0 = hash(i * 1.7), r1 = hash(i * 5.3);
    if (kind === 'steam') { const x = o.x + Math.sin(t * 1.3 + i) * 12 * ph + (r0 - .5) * (o.w || 30), y = o.y - ph * (o.h || 120), a = Math.sin(Math.PI * ph) * .32; c.fillStyle = `rgba(${o.col || '235,235,235'},${a})`; c.beginPath(); c.arc(x, y, (o.size || 8) + ph * 22, 0, 7); c.fill(); }
    else if (kind === 'dust') { const x = o.x + ((r0 * (o.w || W) + t * 14 * sp * (.4 + r1)) % (o.w || W)), y = o.y + ((r1 * (o.h || H) - t * 6 * sp * (.4 + r0) + 4 * (o.h || H)) % (o.h || H)); c.fillStyle = `rgba(${o.col || '255,225,170'},${.2 + .4 * r0})`; c.beginPath(); c.arc(x, y, 1.2 + r1 * 2.6, 0, 7); c.fill(); }
    else if (kind === 'rain') { const x = o.x + r0 * (o.w || W), y = o.y + ((ph * 3 + r1) % 1) * (o.h || H); c.strokeStyle = `rgba(${o.col || '200,215,235'},.45)`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 26); c.stroke(); }
    else if (kind === 'spark') { const a = r0 * 6.283, d = ph * (o.h || 160) * (.4 + r1); c.fillStyle = `rgba(${o.col || '255,200,110'},${1 - ph})`; c.beginPath(); c.arc(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d + ph * ph * 60, 2 + 3 * (1 - ph), 0, 7); c.fill(); }
    else if (kind === 'ember') { const x = o.x + (r0 - .5) * (o.w || 300) + Math.sin(t + i) * 14, y = o.y - ph * (o.h || 300); c.fillStyle = `rgba(${o.col || '255,90,40'},${Math.sin(Math.PI * ph) * .8})`; c.beginPath(); c.arc(x, y, 2 + r1 * 3, 0, 7); c.fill(); } }
  c.restore(); }
const reveal = (s, t, at, dur = .6) => s.slice(0, Math.floor(s.length * clamp((t - at) / dur)));
const popIn = (t, at, dur = .3) => t < at ? 0 : EZ.back(clamp((t - at) / dur));
function shotAt(t) { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t) k = i; return k; }
const OCV = document.createElement('canvas'); OCV.width = W; OCV.height = H; const OCTX = OCV.getContext('2d');
function shotSpan(i) { const sh = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : CU.duration; return { sh, dur: Math.max(.1, end - sh.t) }; }
function paint(c, i, t, fx) {
  const sp = shotSpan(i), sh = sp.sh, dur = sp.dur, u = t - sh.t, p = clamp(u / dur), X = { c, t, u, p, dur, i, sh, W, H };
  const cs = camState(sh, p, t); X.cam = cs; c.save();
  if (fx) { if (fx.type === 'punch') cs.z *= 1 + .16 * (1 - fx.e); if (fx.type === 'whip') cs.x += (1 - fx.e) * -260; if (fx.type === 'slide') cs.x += (1 - fx.e) * 700;
    if (fx.type === 'iris') { c.beginPath(); c.arc(W / 2, H / 2, 40 + fx.e * 1500, 0, 7); c.clip(); }
    if (fx.type === 'wipeL') { c.beginPath(); c.rect(0, 0, W * fx.e, H); c.clip(); }
    if (fx.type === 'wipeU') { c.beginPath(); c.rect(0, H * (1 - fx.e), W, H * fx.e); c.clip(); } }
  X.base = c.getTransform(); if (!sh.nocam) camApply(c, cs, W / 2, H / 2);
  sh.draw(X); c.restore(); return X; }
window.renderFrame = function (F) {
  const t = F / FPS, i = shotAt(t), sh = SHOTS[i], ie = inFx(sh, t - sh.t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const X = paint(ctx, i, t, ie.type === 'mix' ? null : ie);
  if (ie.type === 'mix' && i > 0 && ie.k < 1) {
    OCTX.setTransform(1, 0, 0, 1, 0, 0); OCTX.globalAlpha = 1; OCTX.fillStyle = '#000'; OCTX.fillRect(0, 0, W, H);
    paint(OCTX, i - 1, t, null);
    ctx.save(); ctx.globalAlpha = 1 - EZ.io(ie.k); ctx.drawImage(OCV, 0, 0); ctx.restore(); }
  if (window.POST) window.POST(X);
  if (ie.type === 'flash') { ctx.fillStyle = `rgba(${sh.flash || '255,250,235'},${.9 * Math.pow(1 - ie.k, 2)})`; ctx.fillRect(0, 0, W, H); }
  if (ie.type === 'dip') { ctx.fillStyle = `rgba(${sh.dipc || '0,0,0'},${1 - ie.k})`; ctx.fillRect(0, 0, W, H); }
  if (ie.type === 'whip' && ie.k < 1) { ctx.save(); ctx.globalAlpha = .4 * (1 - ie.k); ctx.drawImage(cv, -50 * (1 - ie.k), 0); ctx.drawImage(cv, 50 * (1 - ie.k), 0); ctx.restore(); }
};
window.exportSfx = () => SHOTS.flatMap(s => (s.sfx || []).map(e => ({ t: e.t, k: e.k, g: e.g == null ? 1 : e.g })));
window.READY = false; window.addEventListener('load', async () => { try { await Promise.all(window.WAIT || []); await document.fonts.ready; } catch (e) {} setTimeout(() => { window.READY = true; }, 300); });
const PAL = { black: '#0E1016', rust: '#D2622A', amber: '#F2B266', beige: '#CDBFA8', green: '#7E9A86', navy: '#1B2234', blue: '#5C7BA6', sage: '#8A957F', red: '#C8372D', gold: '#FFD27A', cream: '#F1E6D0' };
const PY = 270, PHt = 840, SKS = .7;                                      // jendela gambar 1080x1200 di antara dua bar hitam (sinema)
const layer = (c, X, depth, blur, fn) => { c.save(); c.translate(-X.cam.x * (depth - 1) * .5, 0); if (blur) c.filter = `blur(${blur}px)`; fn(); c.restore(); };
function stick(c, X, x, y, h, o = {}) {
  const u = h / 100, t = X.t, pose = o.pose || 'stand', face = o.faces ? ([...o.faces].reverse().find(a => t >= a[0]) || [0, o.face || 'calm'])[1] : (o.face || 'calm'), kind = o.kind || 'hero', f = o.flip ? -1 : 1, mv = pose === 'walk' || o.moving, sw = mv ? Math.sin(t * 8) * 10 : 0, br = mv ? -Math.abs(Math.cos(t * 8)) * 2 : Math.sin(t * 2) * .5;
  const body = kind === 'infected' ? '#3A3A33' : PAL.black, hood = o.hood || (kind === 'hero' ? PAL.rust : kind === 'infected' ? '#8A8A7A' : PAL.blue);
  const draw = (rim) => { c.save(); c.translate(x + (rim ? 3 * f : 0), y + (rim ? -2 : 0)); c.scale(f, 1); const B = rim ? PAL.amber : body, Hd = rim ? PAL.amber : hood;
    const L = (a, b, d, e, w, col) => { c.strokeStyle = col; c.lineWidth = w * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(d * u, e * u); c.stroke(); };
    L(-3, -46, -4 - sw, -3, 5.5, B); L(3, -46, 4 + sw, -3, 5.5, B); c.fillStyle = B; c.beginPath(); c.ellipse((-5 - sw) * u, -2 * u, 5.5 * u, 2.6 * u, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse((5 + sw) * u, -2 * u, 5.5 * u, 2.6 * u, 0, 0, 7); c.fill();
    const AR = { stand: [[-9, -72, -11, -50], [9, -72, 11, -50]], walk: [[-9, -72, -10 + sw * .5, -50], [9, -72, 10 - sw * .5, -50]], reach: [[-9, -72, -11, -50], [9, -72, 26, -70]], point: [[-9, -72, -11, -50], [9, -72, 28, -80]], hold: [[-9, -72, 4, -58], [9, -72, 10, -62]], up: [[-9, -72, -16, -92], [9, -72, 16, -92]], shrug: [[-9, -72, -16, -66], [9, -72, 16, -66]], cover: [[-9, -72, 6, -88], [9, -72, -2, -90]] };
    const aA = AR[pose] || AR.stand, aB = o.to ? (AR[o.to] || AR.stand) : aA, kk = o.k == null ? 0 : EZ.io(clamp(o.k)), arm = aA.map((q, i) => q.map((v, j) => lerp(v, aB[i][j], kk)));
    arm.forEach(a => { L(a[0], a[1], a[2], a[3], 4.6, kind === 'infected' ? B : Hd); c.fillStyle = B; c.beginPath(); c.arc(a[2] * u, a[3] * u, 3.4 * u, 0, 7); c.fill(); });
    c.fillStyle = Hd; c.beginPath(); c.moveTo(-10 * u, -48 * u); c.lineTo(10 * u, -48 * u); c.lineTo(11 * u, -80 * u + br); c.lineTo(-11 * u, -80 * u + br); c.closePath(); c.fill();
    c.fillStyle = kind === 'infected' ? (rim ? PAL.amber : '#7E8A66') : B; c.beginPath(); c.arc(0, -92 * u + br, 14 * u, 0, 7); c.fill();       // kepala = 0.28 tinggi
    c.restore(); };
  draw(true); draw(false);
  if (!rim_skip) { c.save(); c.translate(x, y); c.scale(f, 1); const ex = 5.5 * u, ey = -93 * u + br, r = 3.4 * u, blink = (t % 3.8) < .1; c.fillStyle = kind === 'infected' ? '#F4F0A0' : '#fff';
    const eye = (sx) => { c.save(); c.translate(sx * ex + 1.5 * u, ey); if (blink) { c.fillRect(-r, 0, 2 * r, 1.2 * u); } else if (face === 'shocked') { c.beginPath(); c.arc(0, 0, r * 1.5, 0, 7); c.fill(); c.fillStyle = PAL.black; c.beginPath(); c.arc(0, 0, r * .55, 0, 7); c.fill(); } else if (face === 'relieved') { c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(0, 1 * u, r, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.beginPath(); c.ellipse(0, 0, r, face === 'calm' ? r * .65 : r * 1.15, 0, 0, 7); c.fill(); if (face === 'calm' || face === 'determined') { c.fillStyle = body; c.fillRect(-r, -r * 1.3, 2 * r, r * (face === 'calm' ? 1.1 : 1.2)); } } c.restore(); };
    eye(-1); eye(1); c.strokeStyle = '#fff'; c.lineWidth = 1.5 * u; c.lineCap = 'round';
    if (face === 'worried' || face === 'scared') { [-1, 1].forEach(s => { c.beginPath(); c.moveTo((s * ex + 1.5 * u) - s * 2 * u, ey - 6 * u + (s < 0 ? 0 : 0)); c.lineTo((s * ex + 1.5 * u) + s * 3.5 * u, ey - 8 * u); c.stroke(); }); }
    if (face === 'determined') { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * ex + 1.5 * u - s * 3.5 * u, ey - 8 * u); c.lineTo(s * ex + 1.5 * u + s * 2.5 * u, ey - 5 * u); c.stroke(); }); }
    if (face === 'shocked') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(1.5 * u, -86 * u + br, 1.8 * u, 2.4 * u, 0, 0, 7); c.fill(); }
    if (face === 'relieved') { c.beginPath(); c.arc(1.5 * u, -87 * u + br, 3 * u, .2, Math.PI - .2); c.stroke(); }
    c.restore(); } }
const rim_skip = false;
function cutaway(c, X, o = {}) {
  const t = X.t, at = o.at || 0, k = EZ.out(clamp((t - at) / .45)); if (k <= 0) return;
  const x = o.x == null ? 130 : o.x, y = o.y == null ? 600 : o.y, w = o.w == null ? 820 : o.w, h = o.h == null ? 400 : o.h;
  const kind = o.kind || 'tumpukan', pf = o.p == null ? 1 : o.p;
  c.save(); c.beginPath(); c.rect(x, y, w * k, h); c.clip();
  c.fillStyle = '#141A26'; c.fillRect(x, y, w, h);
  c.save(); c.globalAlpha = .5; c.strokeStyle = '#0A0E16'; c.lineWidth = 3;
  for (let i = -8; i < 40; i++) { c.beginPath(); c.moveTo(x + i * 44, y); c.lineTo(x + i * 44 - 120, y + h); c.stroke(); } c.restore();
  if (kind === 'tumpukan') { const n = Math.round(pf * 13); for (let i = 0; i < n; i++) { const cy = y + h - 34 - i * 26, cx = x + w / 2 + Math.sin(i * 1.7) * 26; c.fillStyle = i % 2 ? '#B5892E' : '#F2C660'; c.beginPath(); c.ellipse(cx, cy, 104, 17, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke(); } }
  if (kind === 'pipa') { for (let r = 0; r < 2; r++) { const py = y + 110 + r * 150; c.strokeStyle = '#49566B'; c.lineWidth = 46; c.beginPath(); c.moveTo(x - 40, py); c.lineTo(x + w + 40, py); c.stroke(); c.strokeStyle = '#2B3444'; c.lineWidth = 36; c.stroke();
    for (let i = 0; i < 7; i++) { const dx = x + ((t * (160 + r * 60) + i * 170) % (w + 120)) - 40; c.fillStyle = PAL.blue; c.beginPath(); c.arc(dx, py, 11 * pf + 4, 0, 7); c.fill(); } } }
  if (kind === 'ruang') { c.fillStyle = '#1E2638'; c.fillRect(x + 40, y + 40, w - 80, h - 80); c.fillStyle = '#2A3550'; c.fillRect(x + 40, y + h - 150, w - 80, 110);
    stick(c, X, x + w / 2, y + h - 150, 210, { pose: 'stand', kind: 'plain', face: 'calm' }); }
  if (kind === 'akar') { c.strokeStyle = '#6B4A2E'; c.lineCap = 'round'; const br = (x0, y0, a, L, d) => { if (d > 3 || L < 16) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; c.lineWidth = 16 - d * 3.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); br(x1, y1, a - .5 - d * .06, L * .72 * (.6 + .4 * pf), d + 1); br(x1, y1, a + .52, L * .68 * (.6 + .4 * pf), d + 1); };
    br(x + w / 2, y + 10, 1.57, 120 * (.5 + .5 * pf), 0); }
  c.restore();
  c.save(); c.strokeStyle = PAL.gold; c.lineWidth = 5; c.globalAlpha = .9; c.setLineDash([22, 14]); c.lineDashOffset = -t * 30; c.strokeRect(x, y, w * k, h); c.restore();
  if (o.label) { c.save(); const lw = Math.max(260, o.label.length * 24 + 64); c.globalAlpha = k * .96; c.fillStyle = 'rgba(14,16,22,.92)'; rrect(c, x + 22, y + h - 76, lw, 56, 28); c.fill(); c.strokeStyle = PAL.gold; c.lineWidth = 3; c.stroke();
    txt(c, o.label, x + 22 + lw / 2, y + h - 48, { size: 32, w: 800, fill: PAL.gold, fit: lw - 40 }); c.restore(); }
}
function endCard(c, X, lines, cta, at = 0) {
  const k = EZ.out(clamp((X.t - at) / .5)); if (k <= 0) return; const ls = [].concat(lines);
  const h = 150 + ls.length * 86, y = 560 - h / 2;
  c.save(); c.globalAlpha = k; c.translate(540, y + h / 2); c.scale(.92 + .08 * k, .92 + .08 * k); c.translate(-540, -(y + h / 2));
  c.fillStyle = PAL.navy; rrect(c, 120, y, 840, h, 34); c.fill();
  c.strokeStyle = PAL.gold; c.lineWidth = 5; c.stroke();
  c.save(); c.globalCompositeOperation = 'screen'; const gg = c.createRadialGradient(540, y + 50, 0, 540, y + 50, 520); gg.addColorStop(0, 'rgba(255,210,122,.22)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(120, y, 840, h); c.restore();
  ls.forEach((ln, i) => txt(c, ln, 540, y + 82 + i * 86, { size: 64, w: 800, fill: PAL.cream, fit: 760 }));
  if (cta) txt(c, cta, 540, y + h - 52, { size: 40, w: 800, fill: PAL.gold, fit: 720 });
  c.restore();
}
function set(c, X, kind = 'living', o = {}) { if (o.ang === 'balik') { c.save(); c.translate(1080, 0); c.scale(-1, 1); setDraw(c, X, kind, o); c.restore(); } else setDraw(c, X, kind, o); }
function stickShot(fn, o = {}) { return Object.assign({ nocam: true, draw: X => { const c = X.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, PY, W, PHt); c.clip(); c.translate(0, PY); c.scale(SKS, SKS); c.translate((W / SKS - 1080) / 2, 0); const cs = X.cam; X.base = c.getTransform(); camApply(c, cs, 540, 600); X.cam = cs; fn(X, c); c.restore(); finishFX(c, X.t, { vig: .0 }); } }, o); }
window.POST = X => { const c = ctx; c.save(); c.beginPath(); c.rect(0, PY, W, PHt); c.clip(); finishFX(c, X.t, { vig: .35, grain: .08, tint: '255,170,90,.06' }); c.restore();
  if (!X.sh.nocap) { const cp = captionAt(X.t, 24); if (cp) { const y0 = 1170 - (cp.lines.length - 1) * 34; cp.lines.forEach((ln, i) => { c.font = '800 52px Inter'; const full = ln.map(w => w.w).join(' '), tw = c.measureText(full).width; let px = W / 2 - tw / 2; ln.forEach(w => { const on = X.t >= w.s && X.t < w.e + .02, ww = c.measureText(w.w + ' ').width; txt(c, w.w, px, y0 + i * 68, { align: 'left', w: 800, size: 52, fill: on ? PAL.gold : '#fff' }); px += ww; }); }); } } };
function faucet(c, X, x, y, flow = 1) { c.fillStyle = '#B8C0C8'; c.fillRect(x - 20, y - 160, 40, 160); c.fillRect(x - 70, y - 180, 140, 40); c.fillRect(x - 70, y - 180, 30, 80); if (flow > .02) { c.fillStyle = `rgba(150,205,240,${.5 + .4 * flow})`; c.fillRect(x - 70 - 5 * flow, y - 100, 10 * flow, 420); } const d = (X.t * 1.4) % 1; if (flow <= .02) { c.fillStyle = 'rgba(150,205,240,.9)'; c.beginPath(); c.ellipse(x - 70, y - 100 + d * d * 420, 8, 8 + d * 8, 0, 0, 7); c.fill(); } }
function dim(c, lv) { if (lv <= 0) return; c.save(); c.fillStyle = `rgba(6,8,20,${lv})`; c.fillRect(-500, -100, 2100, 1400); c.restore(); }
function alarm(c, X, x, y, at = 0) { const d = X.t - at; if (d < 0) return; c.strokeStyle = `rgba(200,55,45,${.8 * (1 - (d * 1.2 % 1))})`; c.lineWidth = 10; c.beginPath(); c.arc(x, y, 40 + (d * 1.2 % 1) * 160, 0, 7); c.stroke(); }
/* Kapsi digambar sebagai SVG di atas kanvas (aslinya teks kanvas) supaya `motion check` bisa membacanya. */
{ const POST0 = window.POST, GAMBAR = window.renderFrame;
  window.POST = (X) => { const s = X.sh.nocap; X.sh.nocap = true; try { POST0(X); } finally { X.sh.nocap = s; } };
  window.renderFrame = (F) => {
    GAMBAR(F);
    const t = F / FPS, c = CU.chunks.find((x) => t >= x.s && t < x.e), sh = SHOTS[shotAt(t)];
    let s = '';
    if (c && !sh.nocap) { let k = 0; ctx.font = '800 52px Inter';
      c.lines.forEach((b, i) => { const n = b.split(' ').length, ws = c.words.slice(k, k + n); k += n;
        const L = ws.map((w) => ctx.measureText(w.w + ' ').width); let x = 540 - L.reduce((a, v) => a + v, 0) / 2 + 7;
        ws.forEach((w, j) => { s += `<text x="${x.toFixed(1)}" y="${1200 + i * 68}" font-family="Inter" font-weight="800" font-size="52" fill="${t >= w.s && t < w.e + .02 ? PAL.gold : '#fff'}">${w.w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`; x += L[j]; }); }); }
    document.getElementById('kapsi').innerHTML = s;
  }; }
