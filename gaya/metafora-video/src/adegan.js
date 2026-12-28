/* adegan.js — satu metafora benda per kalimat. Aksen emas hanya untuk hal yang dibicarakan. */
const ADEGAN = {
  Beban: (T, u, g) => {
    let s = sosok(540, 1180, 420, {tunduk: 0.6 + 0.2 * u});
    for (let i = 0; i < 5; i++) { const p = g.id === 1 && i < 2 ? 1 : easeOutCubic((T - g.start - 0.3 * i) / 0.6), y = 735 - i * 92; s += G(R(-100 + i * 8, -40, 200 - i * 16, 80, 6, 'none', `stroke="${PUTIH}" stroke-width="3.5"`), {x: 590 + Math.sin(T * 1.6 + i) * 5 * i, y: y - (1 - p) * 260, op: p}); }
    return s + garis(180, 1184, 900, 1184, 1, REDUP, 2);
  },
  Tali: (T, u, g) => {
    const cx = 540 + Math.sin(T * 2.3) * 26, cy = 760 + Math.cos(T * 1.9) * 20;
    return [[160, 330], [900, 300], [980, 800], [840, 1240], [220, 1260], [90, 780]].map(([x, y], i) => { const p = easeInOut((T - g.start - i * 0.15) / 0.5); return garis(cx, cy, x, y, p, REDUP, 2.5) + (p >= 1 ? C(x, y, 9, PUTIH) : ''); }).join('') + orb(cx, cy, 46, T, true);
  },
  Lepas: (T, u, g) => {
    const t0 = kata('lepaskan', g.start + 0.6), j = clamp((T - t0) / 1.4);
    return orb(540, 700, 46, T, true) + garis(540, 700, 160, 330, 1, REDUP, 2.5) + garis(540, 700, 920, 330, 1, REDUP, 2.5) + C(160, 330, 9, PUTIH) + C(920, 330, 9, PUTIH)
      + G(LN(0, 0, 0, 420, PUTIH, 3) + R(-60, 420, 120, 120, 8, 'none', `stroke="${PUTIH}" stroke-width="3.5"`), {x: 540, y: 748 + j * j * 900, r: j * 14, op: 1 - j * 1.9})
      + (j > 0 && j < 0.5 ? C(540, 748, 20 + j * 160, 'none', `stroke="${EMAS}" stroke-width="3" opacity="${(1 - j * 2).toFixed(2)}"`) : '');
  },
  Ringan: (T, u) => { const y = 1120 - easeInOut(u) * 620; return SP(`M540 1180 Q${540 + Math.sin(T * 2) * 40} ${(1180 + y) / 2} 540 ${y}`, REDUP, 2) + orb(540, y, 50, T, true) + sosok(540, 1240, 190, {buka: easeOutCubic(u * 1.6)}); },
  Jalan: (T, u, g) => {
    let s = '';
    for (let i = 0; i < 7; i++) { const y = 1230 - i * 125 * (1 - i * 0.045), w = 520 * Math.pow(0.8, i), p = easeOutCubic((T - g.start - 0.35 * i) / 0.5); s += G(garis(-w / 2, 0, w / 2, 0, 1, i === Math.floor((T - g.start) / 0.35) ? EMAS : PUTIH, 4), {x: 540, y, op: 0.12 + 0.88 * p}); }
    return s + sosok(540, 1225 - easeInOut(u) * 118, 230 - 30 * u) + orb(540, 330, 34, T, true, easeOutCubic(u * 1.5));
  },
};
