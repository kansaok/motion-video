/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
/* engine.js — helpers for bi1mp-bedah-produk (skill3) renderer.
   World space 1080x1920. All world drawing goes inside ONE <g> with the
   camera transform; header/caption/stickers/labels are screen-space.
   Strokes in the world use vector-effect="non-scaling-stroke". */
const W = 1080, H = 1920, FPS = 30;
const CUES = window.CUES;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeInOutCubic = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
const easeOutBack = p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* --- text measure (canvas, same fonts as render) --- */
let _mc = null;
function measure(txt, px, weight, family) {
  if (!_mc) _mc = document.createElement("canvas").getContext("2d");
  _mc.font = `${weight || 800} ${px}px ${family || "Inter"}`;
  return _mc.measureText(txt).width;
}

/* --- SVG primitives. rect(x,y,w,h,r,fill) is ALWAYS 6 args (skill rule). --- */
const R = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 0.1).toFixed(1)}" height="${Math.max(h, 0.1).toFixed(1)}" rx="${r}" fill="${fill}" ${extra}/>`;
const C = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.max(r, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = "") =>
  `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.max(rx, 0.1).toFixed(1)}" ry="${Math.max(ry, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const P = (pts, fill, extra = "") =>
  `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const LN = (x1, y1, x2, y2, stroke, w, extra = "") =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" ${extra}/>`;
const PATH = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const TX = (x, y, txt, px, fill, weight = 800, anchor = "start", family = "Inter", extra = "") =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${family}" font-size="${px}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve" ${extra}>${esc(txt)}</text>`;
const SW = w => `stroke="#151618" stroke-width="${w}" vector-effect="non-scaling-stroke"`;

/* --- camera keyframes: CAM_KEYS lives in scenes.js (per-video timings) --- */
function camAt(T) {
  if (T <= CAM_KEYS[0][0]) { const k = CAM_KEYS[0]; return { s: k[1], cx: k[2], cy: k[3] }; }
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i], b = CAM_KEYS[i + 1];
    if (T >= a[0] && T <= b[0]) {
      const p = easeInOutCubic((T - a[0]) / (b[0] - a[0]));
      return { s: Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)), cx: lerp(a[2], b[2], p), cy: lerp(a[3], b[3], p) };
    }
  }
  const k = CAM_KEYS[CAM_KEYS.length - 1]; return { s: k[1], cx: k[2], cy: k[3] };
}
const w2s = (wx, wy, cam) => [540 + (wx - cam.cx) * cam.s, 960 + (wy - cam.cy) * cam.s];

/* --- header (skill7, diadaptasi ke Gaya B): latar krem penuh y 0-645,
   kicker mono, judul 2 baris kata kunci oranye, lencana kanan atas,
   kotak caption 2-4 kata di bawah judul --- */
// BADGE (lencana kanan atas) didefinisikan di adegan.js
function header(T, g) {
  const meta = GROUP_META[g.id - 1];
  const [l1, l2] = meta.title;
  let s = R(0, 0, 1080, 645, 0, "#F3EEE2");
  s += TX(60, 185, meta.kicker || "KUTU KASUR & TUNGAU", 27, "#6B6B66", 700, "start", "DejaVu Sans Mono", 'letter-spacing="4"');
  const drawLine = (txt, y) => {
    let x = 60, out = "";
    const parts = txt.split("|");
    for (const part of parts) {
      const kw = meta.kw.some(k => part.includes(k));
      out += TX(x, y, part, 72, kw ? "#D9480F" : "#151618", 800, "start");
      x += measure(part, 72, 800);
    }
    return out;
  };
  s += drawLine(l1, 272) + drawLine(l2, 352);
  // kotak caption 2-4 kata (skill7): biasa gelap, kunci kuning
  const cap = meta.cap || "";
  if (cap) {
    const cw = measure(cap, 28, 700, "DejaVu Sans Mono") + 56;
    const cx = 540 - cw / 2, cy = 415;
    const key = !!meta.capKey;
    s += R(cx, cy, cw, 62, 14, key ? "#FFE45C" : "#282638");
    s += TX(540, cy + 42, cap, 28, key ? "#151618" : "#FFFFFF", 700, "middle", "DejaVu Sans Mono", 'letter-spacing="2"');
  }
  // lencana seri kanan atas
  const num = BADGE[0], name = BADGE[1];
  const nw = measure(num, 26, 700, "DejaVu Sans Mono") + 24;
  const ww = measure(name, 28, 800) + 24;
  const bx = 1020 - nw - 10 - ww - 16, by = 148;
  s += R(bx, by, nw + 10 + ww + 16, 57, 28, "#282638");
  s += R(bx + 6, by + 6, nw, 45, 22, "#FBD34A");
  s += TX(bx + 6 + nw / 2, by + 39, num, 26, "#151618", 700, "middle", "DejaVu Sans Mono");
  s += TX(bx + 6 + nw + 10, by + 39, name, 28, "#FFFFFF", 800, "start");
  return s;
}

/* ============ PORT SKILL7 (koordinat 720x1280, digambar dalam <g scale(1.5)>) ============ */
const INK7 = "#282638";
const CAST7 = {
  ayah: { skin: "#CD966E", shirt: "#C49262", inner: "#F6ECD8", pants: "#434962", hair: "#282629", size: 1.0, rambut: "tuft", kacamata: 1, kumis: 1 },
  ibu: { skin: "#D6A07C", shirt: "#CD7058", pants: "#CD7058", hijab: "#7FB09A", gaun: 12, size: 0.97 },
  anak_p: { skin: "#D6A07C", shirt: "#FAD478", pants: "#D6A07C", hair: "#282629", rambut: "kuncir", gaun: 58, size: 0.62 },
  anak_l: { skin: "#D6A07C", shirt: "#2E8C82", pants: "#434962", hair: "#282629", rambut: "tuft", short: 1, size: 0.62 },
  orang: { skin: "#CD966E", shirt: "#8299B3", pants: "#434962", hair: "#282629", rambut: "tuft", size: 1.0 },
};
const EXPR7 = {
  netral: [0, 1.0, "line"], takut: [16, 1.35, "o_s"], kaget: [-6, 1.5, "o"],
  lega: [4, 0.12, "smile"], curiga: [-14, 0.75, "line"], sedih: [14, 0.9, "frown"],
  senyum: [0, 1.0, "smile"], serius: [-8, 1.0, "line"], capek: [10, 0.55, "frown"],
  marah: [-16, 1.0, "frown"], nangis: [14, 0.12, "o"], bangga: [0, 0.12, "smile"],
};
const POSE7 = {
  idle: [-1, 8, 5, 1, -6, -4], point: [1, 8, 5, 1, 88, 92], hold: [1, 46, 96, 1, 54, 100],
  raise: [1, 8, 5, 1, 150, 172], cover: [1, 8, 5, 1, 38, 168], write: [1, 8, 5, 1, 62, 96],
  duduk: [1, 8, 5, 1, 40, 80], jongkok: [1, 8, 5, 1, 70, 88], lambai: [1, 8, 5, 1, 150, 170],
  peluk: [1, 62, 90, 1, 62, 90], pinggang: [-1, 38, -30, 1, 38, -30],
  walk: [1, 8, 5, 1, 8, 5], // jalan: lengan menggantung, ayunan ditambah di puppet()
};
function limb7(sx, sy, a1, a2, L1, L2, fx) {
  const r1 = a1 * Math.PI / 180, r2 = a2 * Math.PI / 180;
  const ex = sx + L1 * Math.sin(r1) * fx, ey = sy + L1 * Math.cos(r1);
  return [[ex, ey], [ex + L2 * Math.sin(r2) * fx, ey + L2 * Math.cos(r2)]];
}
/* capsule 720-space: garis tebal round-cap, outline tinta + isi */
const cap7 = (a, b, r, col, ol = INK7) => {
  let s = "";
  if (ol) s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ol}" stroke-width="${(2 * r + 4).toFixed(1)}" stroke-linecap="round"/>`;
  return s + `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${(2 * r).toFixed(1)}" stroke-linecap="round"/>`;
};
const R7 = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 0.1).toFixed(1)}" height="${Math.max(h, 0.1).toFixed(1)}" rx="${r}" fill="${fill}" ${extra}/>`;
const C7 = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.max(r, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const E7 = (cx, cy, rx, ry, fill, extra = "") =>
  `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.max(rx, 0.1).toFixed(1)}" ry="${Math.max(ry, 0.1).toFixed(1)}" fill="${fill}" ${extra}/>`;
const L7 = (x1, y1, x2, y2, col, w, extra = "") =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const P7 = (pts, fill, extra = "") =>
  `<polygon points="${pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="${fill}" ${extra}/>`;

/* puppet skill7 -> SVG. ch: {who,x,y,s,pose,expr,flip,angles?}
   angles = [bd,b1,b2,fd,f1,f2] hasil interpolasi pose (bila ada).
   Semua koordinat ruang 720; pemanggil membungkus <g transform="scale(1.5)">. */
function puppet(ch, T, talking) {
  const d = CAST7[ch.who || "anak_l"];
  const u = (ch.s || 1) * d.size * 1.1;
  const x = ch.x, y = ch.y, fx = ch.flip ? -1 : 1;
  const pose = ch.angles || POSE7[ch.pose || "idle"];
  let [bd, b1, b2, fd, f1, f2] = pose;
  if (ch.pose === "lambai") f2 += Math.sin(T * 9) * 16;
  // --- siklus jalan 8 frame (v2): kaki 2 ruas mengayun berlawanan fase,
  // lutut menekuk saat kaki tertinggal, badan naik-turun tiap langkah,
  // lengan mengayun berlawanan dengan kaki. legAmp mengecil di akhir
  // jalan supaya kaki mendarat halus ke pose target (tanpa sentakan). ---
  const isWalk = ch.pose === "walk";
  const walkPh = T * (30 / 8) * Math.PI * 2; // 8 frame per siklus = 3,75 langkah/dtk
  const legAmp = isWalk ? (ch.legAmp ?? 1) : 0;
  const armAmp = isWalk ? 16 * (1 - (ch.walkBlend || 0)) * (ch.walkRamp != null ? ch.walkRamp : 1) : 0;
  if (isWalk) { f1 += -armAmp * Math.sin(walkPh); b1 += armAmp * Math.sin(walkPh); }
  const sit = ch.pose === "duduk" || ch.pose === "jongkok";
  const bob = Math.sin(T * 2.2 + x) * 1.6 * u;
  const bobWalk = isWalk ? Math.abs(Math.cos(walkPh)) * 4 * u * legAmp : 0;
  const hipy = y - (sit ? 62 : 125) * u + bob - bobWalk, hx = x;
  let s = "";
  s += E7(hx, y + 4, 62 * u, 9 * u, "#BEAA87");
  for (const side of [-1, 1]) { // kaki 2 ruas
    let kn, ft;
    if (sit) { kn = [hx + side * 18 * u + 80 * u * fx * (side > 0 ? 1 : 0.85), hipy + 4 * u]; ft = [kn[0] + 2 * u * fx, y - 8 * u]; }
    else {
      let a1 = 0, a2 = 0;
      if (isWalk) {
        const sw = Math.sin(walkPh + (side > 0 ? 0 : Math.PI)) * legAmp;
        a1 = 26 * sw; // paha mengayun ±26 derajat
        a2 = a1 * 0.4 + (a1 < 0 ? a1 * 0.5 : 0); // lutut menekuk saat kaki tertinggal
      }
      const r = limb7(hx + side * 18 * u, hipy, a1, a2, 64 * u, 62 * u, fx); kn = r[0]; ft = r[1];
    }
    const hp = [hx + side * 18 * u, hipy];
    if (d.short) {
      const mid = [hp[0] + (kn[0] - hp[0]) * 0.55, hp[1] + (kn[1] - hp[1]) * 0.55];
      s += cap7(hp, mid, 15 * u, d.pants) + cap7(mid, kn, 12 * u, d.skin) + cap7(kn, ft, 11 * u, d.skin);
    } else s += cap7(hp, kn, 15 * u, d.pants) + cap7(kn, ft, 14 * u, d.pants);
    s += E7(ft[0] + 10 * u * fx, ft[1] + 6 * u, 24 * u, 11 * u, d.short ? "#DE785D" : "#46352E", `stroke="${INK7}" stroke-width="2"`);
  }
  const sho = hipy - 132 * u, shx = 34 * u;
  const ab = limb7(hx - shx * fx, sho, b1, b2, 62 * u, 58 * u, bd * fx); // lengan belakang
  s += cap7([hx - shx * fx, sho], ab[0], 13 * u, d.shirt) + cap7(ab[0], ab[1], 12 * u, d.skin);
  const g = d.gaun;
  if (g !== undefined) {
    s += P7([[hx - 44 * u, hipy - 150 * u], [hx + 44 * u, hipy - 150 * u], [hx + 60 * u, y - g * u], [hx - 60 * u, y - g * u]], d.shirt, `stroke="${INK7}" stroke-width="2.5"`);
    s += R7(hx - 46 * u, hipy - 156 * u, 92 * u, 40 * u, 18 * u, d.shirt, `stroke="${INK7}" stroke-width="2.5"`);
  } else {
    s += R7(hx - 46 * u, hipy - 152 * u, 92 * u, 160 * u, 26 * u, d.shirt, `stroke="${INK7}" stroke-width="2.5"`);
    if (d.inner) {
      s += R7(hx - 15 * u, hipy - 148 * u, 30 * u, 150 * u, 6 * u, d.inner, `stroke="${INK7}" stroke-width="1.5"`);
      for (let k = 0; k < 3; k++) s += C7(hx + 2 * u, hipy - 110 * u + k * 34 * u, 2.6 * u, "#966E46");
    }
  }
  const hc = [hx, hipy - 198 * u], Rr = 46 * u;
  s += cap7([hx, hipy - 150 * u], [hx, hc[1] + Rr * 0.6], 12 * u, d.skin); // leher
  const hj = d.hijab;
  if (hj) {
    s += P7([[hc[0] - Rr * 1.18, hc[1] + Rr * 0.55], [hc[0] + Rr * 1.18, hc[1] + Rr * 0.55], [hx + 52 * u, hipy - 96 * u], [hx - 52 * u, hipy - 96 * u]], hj, `stroke="${INK7}" stroke-width="2.5"`);
    s += E7(hc[0], hc[1] + 5 * u, Rr * 1.26, Rr * 1.3, hj, `stroke="${INK7}" stroke-width="2.5"`);
  }
  s += C7(hc[0], hc[1] + (hj ? 3 * u : 0), Rr * (hj ? 0.86 : 1), d.skin, `stroke="${INK7}" stroke-width="2.5"`);
  if (!hj) { // rambut: cap busur + tuft
    const capPts = [];
    for (let a = 190; a <= 350; a += 10) capPts.push([hc[0] + Rr * Math.cos(a * Math.PI / 180), hc[1] + Rr * Math.sin(a * Math.PI / 180) * 1.02]);
    capPts.push([hc[0] + Rr * 0.9, hc[1] - Rr * 0.45], [hc[0] - Rr * 0.9, hc[1] - Rr * 0.45]);
    if (d.rambut === "kuncir") for (const sd of [-1, 1]) s += C7(hc[0] + sd * Rr * 0.95, hc[1] - Rr * 0.7, 17 * u, d.hair, `stroke="${INK7}" stroke-width="2"`);
    s += P7(capPts, d.hair, `stroke="${INK7}" stroke-width="2"`);
    if (d.rambut === "tuft") s += E7(hc[0] + 6 * u * fx, hc[1] - Rr * 1.12, 6 * u, 13 * u, d.hair, `stroke="${INK7}" stroke-width="2" transform="rotate(${25 * fx} ${hc[0] + 6 * u * fx} ${hc[1] - Rr * 1.12})"`);
  }
  // wajah
  const [bw, eo0, mo0] = EXPR7[ch.expr || "netral"];
  let eo = eo0;
  if ((T % 3.3) < 0.12) eo = Math.min(eo, 0.1); // kedip tiap ~3,3 dtk
  const gz = (ch.gaze || 0) * 7 * u + 5 * u * fx;
  for (const side of [-1, 1]) {
    const ex = hc[0] + side * 17 * u + 4 * u * fx, ey = hc[1] + 4 * u + (hj ? 3 * u : 0);
    const er = d.kacamata ? 8.5 : 11;
    s += E7(ex, ey, er * u, er * u * eo, "#FCFCFC", `stroke="${INK7}" stroke-width="2"`);
    s += C7(ex + gz * 0.5, ey, (d.kacamata ? 3.8 : 5) * u * Math.min(1, eo + 0.2), INK7);
    const ba = bw * (-side * fx);
    s += L7(ex - 12 * u, ey - 20 * u - bw * 0.3 + ba * 0.05 * u, ex + 12 * u, ey - 20 * u - bw * 0.3 - ba * 0.05 * u, INK7, 3 * u);
  }
  const mx = hc[0] + 4 * u * fx, my = hc[1] + 33 * u + (hj ? 3 * u : 0);
  let mo = mo0;
  if (talking && (mo === "line" || mo === "smile" || mo === "frown") && Math.sin(T * 15) > -0.2) mo = "open";
  if (mo === "line") s += L7(mx - 9 * u, my, mx + 9 * u, my, INK7, 3 * u);
  else if (mo === "smile") s += E7(mx, my - 2 * u, 12 * u, 7 * u, "#964646") + E7(mx, my - 6 * u, 14 * u, 7 * u, d.skin);
  else if (mo === "frown") s += E7(mx, my + 3 * u, 11 * u, 6 * u, INK7) + E7(mx, my + 7 * u, 13 * u, 6 * u, d.skin);
  else if (mo === "o_s") s += E7(mx, my, 6 * u, 8 * u, "#6E3238", `stroke="${INK7}" stroke-width="2"`);
  else if (mo === "o") s += E7(mx, my + 2 * u, 9 * u, 13 * u, "#6E3238", `stroke="${INK7}" stroke-width="2"`);
  else if (mo === "open") s += E7(mx, my, 10 * u, 8 * u, "#6E3238", `stroke="${INK7}" stroke-width="2"`);
  const af = limb7(hx + shx * fx, sho, f1, f2, 62 * u, 58 * u, fd * fx); // lengan depan
  s += cap7([hx + shx * fx, sho], af[0], 13 * u, d.shirt) + cap7(af[0], af[1], 12 * u, d.skin);
  return s;
}

/* --- meter persen skill7 (kotak 645x99, y≈700) --- */
const METER_COL = { orange: "#DE785D", mid: "#E8BE46", teal: "#7FB09A" };
function meterSVG(m, T) {
  const tt = T - m.atT;
  if (tt < 0) return "";
  const v = m.dari + (m.ke - m.dari) * smooth(m.ubahT, m.ubahT + 0.9, T);
  const pct = Math.round(v);
  const col = m.baik
    ? (v >= 66 ? METER_COL.teal : v >= 33 ? METER_COL.mid : METER_COL.orange)
    : (v >= 66 ? METER_COL.orange : v >= 33 ? METER_COL.mid : METER_COL.teal);
  const pop = 0.92 + 0.08 * smooth(0, 0.15, tt);
  return `<g transform="translate(392.5 749.5) scale(${pop.toFixed(3)}) translate(-392.5 -749.5)">` +
    R(70, 700, 645, 99, 20, "#FCFAF5", SW(3)) +
    TX(88, 748, m.label, 26, "#282638", 700, "start", "DejaVu Sans Mono", 'letter-spacing="2"') +
    TX(697, 748, pct + "%", 26, col, 700, "end", "DejaVu Sans Mono") +
    R(88, 764, 609, 21, 10, "#EBE6DA") +
    (pct > 0 ? R(88, 764, Math.max(609 * pct / 100, 21), 21, 10, col) : "") + `</g>`;
}

/* --- tag mono skill7 (pil, pop 0,15 dtk) --- */
const TAG_STYLE = { gelap: ["#282638", "#F6C538"], hijau: ["#7FB09A", "#282638"], merah: ["#D64842", "#FFFFFF"], kuning: ["#F6C538", "#282638"], putih: ["#FCFAF5", "#282638"] };
function tagSVG(g, T) {
  const tt = T - g.atT;
  if (tt < 0) return "";
  const [bg, fg] = TAG_STYLE[g.gaya || "gelap"];
  const tw = measure(g.teks, 26, 700, "DejaVu Sans Mono") + 40;
  const pop = 0.8 + 0.2 * smooth(0, 0.15, tt);
  const cx = g.x + tw / 2, cy = g.y + 27;
  return `<g transform="translate(${cx} ${cy}) scale(${pop.toFixed(3)}) translate(${-cx} ${-cy})">` +
    R(g.x + 5, g.y + 5, tw, 54, 9, "#282638", `opacity="0.35"`) +
    R(g.x, g.y, tw, 54, 9, bg, SW(3)) +
    TX(g.x + 20, g.y + 37, g.teks, 26, fg, 700, "start", "DejaVu Sans Mono", 'letter-spacing="1"') + `</g>`;
}

/* --- bubble mengetik skill7 (kotak putih + ekor, huruf per huruf) --- */
function bubbleSVG(b, T) {
  const tt = T - b.atT;
  if (tt < 0) return "";
  const size = b.ukuran || 40, pad = 33, lh = size * 1.32;
  const w = b.w || 900;
  // wrap kata ke baris (segmen *oranye*)
  const segs = [];
  let hi = false;
  for (const p of b.teks.split("*")) { if (p) segs.push([p, hi]); hi = !hi; }
  const words = [];
  for (const [p, h] of segs) for (const wd of p.split(" ")) if (wd) words.push([wd, h]);
  const maxw = w - 2 * pad;
  const lines = [];
  let cur = [], cw = 0;
  for (const [wd, h] of words) {
    const wl = measure(wd + " ", size, 800);
    if (cur.length && cw + wl > maxw) { lines.push(cur); cur = []; cw = 0; }
    cur.push([wd, h]); cw += wl;
  }
  if (cur.length) lines.push(cur);
  const h = pad * 2 + lh * lines.length - 9;
  const total = b.teks.replace(/\*/g, "").length + 40;
  const n = b.ketik ? Math.floor(tt * (b.kec || 30)) : total;
  const pop = 0.9 + 0.1 * smooth(0, 0.15, tt);
  const cx = b.x, cy = b.y;
  let s = `<g transform="translate(${cx} ${cy}) rotate(${b.rot || 0}) scale(${pop.toFixed(3)})">`;
  s += R(-w / 2, -h / 2, w, h, 27, "#FFFFFF", SW(5));
  const ex = b.ekor || 0;
  s += P([[ex - 21, h / 2 - 5], [ex + 21, h / 2 - 5], [ex + 6, h / 2 + 39]], "#282638") +
    P([[ex - 15, h / 2 - 6], [ex + 15, h / 2 - 6], [ex + 5, h / 2 + 30]], "#FFFFFF");
  let shown = 0;
  lines.forEach((ln, li) => {
    let x = -w / 2 + pad;
    const y = -h / 2 + pad + li * lh + size * 0.78;
    for (const [wd, hhi] of ln) {
      for (let i = 0; i < wd.length + 1; i++) {
        if (shown >= n) break;
        const ch = i < wd.length ? wd[i] : " ";
        if (ch !== " ") s += TX(x, y, ch, size, hhi ? "#D9480F" : "#282638", 800, "start");
        x += measure(ch, size, 800);
        shown++;
      }
    }
  });
  return s + `</g>`;
}

/* --- label pill (yellow) with leader line to a world point --- */
function labelPill(cam, wx, wy, txt, appearT, T, side = 1) {
  const p = easeOutBack(clamp((T - appearT) / 0.25, 0, 1));
  if (p < 0.01) return ""; // FP guard: easeOutBack(0) is 2.2e-16, not 0 — without this,
  // the leader+dot (outside the fade group) showed at full opacity for the
  // whole group before the pill appeared.
  const [sx, sy] = w2s(wx, wy, cam);
  const tw = measure(txt, 30, 800) + 36;
  const px = clamp(sx + side * 40 - (side > 0 ? 0 : tw), 40, 1080 - 40 - tw);
  const py = clamp(sy - 130, 380, 1180);
  const cx0 = px + tw / 2, cy0 = py + 26;
  const op = clamp(p, 0, 1);
  return `<g opacity="${op}">` +
    LN(sx, sy, cx0, py + 52, "#151618", 3) + C(sx, sy, 6, "#D9480F") +
    `<g transform="translate(${cx0},${cy0}) scale(${Math.max(p, 0.01)}) translate(${-cx0},${-cy0})">` +
    R(px, py, tw, 52, 18, "#FFE45C", SW(2.5)) +
    TX(cx0, py + 36, txt, 30, "#151618", 800, "middle") + `</g></g>`;
}

/* --- onomatopoeia sticker: starburst + bold text --- */
function sticker(x, y, txt, t0, T, rot = -8) {
  const age = T - t0;
  if (age < 0 || age > 1.1) return "";
  const p = easeOutBack(clamp(age / 0.2, 0, 1));
  const fade = age > 0.85 ? clamp((1.1 - age) / 0.25, 0, 1) : 1;
  // FIX 2026-11-27 (jaring kasa): starburst radius follows measured text
  // width — fixed r=78 let long text spill outside the starburst.
  const tw = measure(txt, 58, 900);
  const rO = Math.max(78, tw / 2 + 34), rI = rO * 0.72;
  let pts = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = i % 2 === 0 ? rO : rI;
    pts += `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)} `;
  }
  return `<g opacity="${(p * fade).toFixed(2)}" transform="translate(${x},${y}) rotate(${rot}) scale(${Math.max(p, 0.01)}) translate(${-x},${-y})">` +
    P(pts, "#F3D44A", SW(4)) +
    TX(x, y + 22, txt, 58, "#151618", 900, "middle") + `</g>`;
}

/* --- caption: capsule rows, active word = yellow box ---
   v2: caption MENGHINDARI puppet (avoid = {x0,x1} kotak puppet pada
   tinggi caption, atau null). Bila caption tidak muat di sisi mana
   pun, caption MEMUDAR (bukan menutupi puppet) — opacity dihitung
   dari seberapa jauh sisi terbaik meleset, jadi transisinya halus. */
function caption(T, avoid) {
  const ch = CUES.chunks.find(c => T >= c.s && T < c.e);
  if (!ch) return ""; // gaps between sentences: no caption (never show a stale chunk)
  let cursor = 0;
  const rows = ch.lines.map(line => {
    const n = line.split(" ").length;
    const ws = ch.words.slice(cursor, cursor + n);
    cursor += n;
    const widths = ws.map(w => measure(w.w, 42, 800));
    const total = widths.reduce((a, b) => a + b, 0) + (ws.length - 1) * 14;
    return { ws, widths, total };
  });
  const W = Math.max(...rows.map(r => r.total)) + 48;
  let cx = 540, op = 1;
  if (avoid) {
    // sisi kanan: tepi kiri caption di kanan kotak puppet (+12 px)
    const cR = avoid.x1 + 12 + W / 2, cL = avoid.x0 - 12 - W / 2;
    const dR = (cR + W / 2) - 1070, dL = (10 + W / 2) - cL; // >0 = tidak muat
    if (dR <= 0) cx = cR;
    else if (dL <= 0) cx = cL;
    else {
      const d = Math.min(dR, dL);
      cx = dR <= dL ? Math.min(cR, 1070 - W / 2) : Math.max(cL, W / 2 + 10);
      op = 1 - smooth(0, 40, d); // memudar halus saat puppet melintas tengah
    }
    cx = clamp(cx, W / 2 + 10, 1070 - W / 2);
  }
  if (op <= 0.01) return "";
  let s = `<g opacity="${op.toFixed(2)}">`;
  rows.forEach((r, li) => {
    const y = 1270 + li * 78;
    const x0 = cx - r.total / 2;
    s += R(x0 - 24, y - 46, r.total + 48, 66, 20, "rgba(28,28,32,0.92)");
    let x = x0;
    r.ws.forEach((w, i) => {
      const active = T >= w.s && T < w.e;
      if (active) s += R(x - 7, y - 40, r.widths[i] + 14, 56, 10, "#FFE45C");
      s += TX(x, y + 6, w.w, 42, active ? "#151618" : "#FFFFFF", 800, "start");
      x += r.widths[i] + 14;
    });
  });
  return s + `</g>`;
}
