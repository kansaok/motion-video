/* tokoh.js — tokoh flat bersama (ayah, ibu, anak, warga, hantu). Dari mesin video-affiliate BI1MP. (c) 2026 BI1MP.
   puppet({who, pose, expr, x, y, s, flip, gaze}, T, bicara) → svg; y = telapak kaki; x,y dalam ruang layar.
   pose: idle walk point hold raise cover write duduk jongkok lambai; expr: netral takut kaget lega curiga sedih senyum serius capek marah nangis bangga. */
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

Object.assign(CAST7, {
  narator: {skin: '#C88E62', shirt: '#688AB0', pants: '#343A54', hair: '#1E1A22', size: 1, rambut: 'tuft'},
  warga: {skin: '#C48A60', shirt: '#D6CEBC', pants: '#46523C', hair: '#BEBEC4', size: 1, rambut: 'cap'},
  bapak: {skin: '#C48C62', shirt: '#968260', pants: '#343A4C', hair: '#1E1A22', size: 1, rambut: 'cap'},
  hantu: {skin: '#96A6BA', shirt: '#7E8EA8', pants: '#64708C', hair: '#D2D6E2', size: 1, rambut: 'cap'},
});
