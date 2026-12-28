/* adegan.js — 7 babak "bedah masalah". Ganti teks, tokoh, dan organ sesuai naskah; detik ambil dari kata('frasa').
   Organ: ORGAN.otak|otot|tulang|gigi|usus|kulit|mata|lutut|leher(x, y, skala, t, mood, {}); mood: senang|capek|kaget|lega|marah. */
const ZOOM = ['Dalam'];   // scene yang dibuka dengan lubang kaca pembesar, bukan geser
const ILUSTRASI = T(540, 210, 'ILUSTRASI, BUKAN SARAN MEDIS', 28, '#A34A63', 700);
const ADEGAN = {
  Hook: (t, u, s) => rumah(t * 20)
    + nenek(330, 1390, 1.02, u < 1 ? 'wow' : 'confused', 38, 120, t, sin(t * 2) * 5)
    + kakek(760, 1390, 1.02, u < 1 ? 'wow' : 'confused', -120, -34, t, sin(t * 2 + 1) * 5)
    + stamp(540, 330, 'STOP DULU!', Math.max(.85, pop(t, .05, .4)), -5, '#C93A2E', 110)
    + label(540, 520, 'BAPAK IBU DI RUMAH', pop(t, kata('bapak', .4)), -2, '#FFF6DF', '#7A2E1D', 46),
  Sebab: (t, u, s) => rumah(300 + t * 30)
    + `<rect x="600" y="400" width="400" height="500" rx="18" fill="#7A4A22"/><rect x="626" y="426" width="348" height="448" fill="#CDEAE4"/><path d="M626 874 L740 720 L830 800 L974 700 V874Z" fill="#5E8C5A"/><path d="M800 426 V874 M626 640 H974" stroke="#7A4A22" stroke-width="16"/>`
    + ORGAN.matahari(800, 560, pop(t, kata('matahari', s.start + .3)) * .62, t, 'senang', {teks: false, tangan: false})
    + nenek(330, 1390, 1.02, 'sad', 26, 96, t, sin(t * 1.6) * 4)
    + badge(130, 330, '1', pop(t, s.start + .3))
    + label(560, 300, 'JARANG KENA MATAHARI', pop(t, s.start + .4), -2, '#FFF6DF', '#7A2E1D', 42),
  Dalam: (t, u, s) => {
    const z = eio(cl(u / 1.1));
    const dalam = pinkWorldPolos(t) + ILUSTRASI
      + sunChar(270, 640, pop(t, s.start + .9), t)
      + ORGAN.usus(770, 960, pop(t, s.start + 1.1) * .9, t, 'senang', {})
      + [0, 1, 2, 3, 4].map((k) => { const q = ((u - 1.4) / 2.4 + 1 - k * .2) % 1; return u < 1.4 + k * .3 ? '' : ball(lp(340, 700, q), 700 + q * 260 + sin(q * 6 + k) * 50, 38, '#E8B64C', 'Ca', t); }).join('')
      + label(540, 330, 'DI DALAM TUBUH', pop(t, s.start + 1), -2, '#FFF6DF', '#A34A63', 50);
    if (z >= 1) return dalam;
    const r = lp(60, 1300, z);
    return rumah(500) + nenek(540, 1390, 1.1, 'calm', 22, 40, t) + `<clipPath id="lubang"><circle cx="540" cy="900" r="${r}"/></clipPath><g clip-path="url(#lubang)">${dalam}</g><circle cx="540" cy="900" r="${r}" fill="none" stroke="#3B2416" stroke-width="20"/>`;
  },
  Organ: (t, u, s) => pinkWorldPolos(t) + ILUSTRASI
    + ORGAN.tulang(300, 840 + sin(t * 2.4) * 12, .85, t, 'senang', {})
    + ORGAN.gigi(780, 860 + sin(t * 2.4 + 1.5) * 12, .8, t, 'senang', {})
    + label(300, 1200, 'TULANG', pop(t, kata('tulang', s.start + .6)), -3, '#FFF6DF', '#A34A63', 44)
    + label(780, 1200, 'GIGI', pop(t, kata('gigi', s.start + 1)), 3, '#FFF6DF', '#A34A63', 44)
    + label(540, 330, 'DIPAKAI TIAP HARI', pop(t, s.start + .3), -2, '#FFF6DF', '#A34A63', 46),
  Produk: (t, u, s) => sunburst(t)
    + label(540, 270, 'EMPAT DALAM SATU', pop(t, kata('empat', s.start + .4)), -2, '#1B7A6E', '#FFF6DF', 48)
    + [['Ca', '#C9A15A', 190, 600], ['Mg', '#57B7A5', 890, 600], ['Zn', '#6FA8DC', 190, 1060], ['D3', '#E8A21C', 890, 1060]].map(([n, c, x, y], k) =>
      grp(x, y + sin(t * 2.2 + k) * 14, pop(t, s.start + .9 + k * .3), ball(0, 0, 104, c, n, t))).join('')
    + grp(540, 830 + sin(t * 1.8) * 10, pop(t, s.start + .15, .5), `<ellipse cx="0" cy="470" rx="220" ry="36" fill="#00000030"/><image href="produk.png" x="-240" y="-470" width="480" height="936" preserveAspectRatio="xMidYMid meet"/>`),
  Cara: (t, u, s) => rumah(900 + t * 12)
    + nenek(330, 1390, 1.02, 'happy', 30, 128, t, sin(t * 2) * 5)
    + softgel(690, 760 + sin(t * 3) * 10, pop(t, kata('satu', s.start + .5)) * 1.1, -16, t)
    + label(560, 300, 'SESUAI LABEL KEMASAN', pop(t, s.start + .3), -2, '#1B7A6E', '#FFF6DF', 44)
    + label(720, 1010, 'sesudah makan', pop(t, kata('sesudah', s.start + 1.2)), 2, '#FFF6DF', '#7A2E1D', 42),
  CTA: (t, u, s) => sunburst(t)
    + label(540, 270, 'BUAT BAPAK IBU DI RUMAH', pop(t, s.start + .2), -2, '#FFF6DF', '#7A2E1D', 44)
    + nenek(200, 1370, .9, 'happy', 30, 132, t, sin(t * 2.6) * 7) + kakek(880, 1370, .9, 'happy', -132, -30, t, sin(t * 2.6 + 1) * 7)
    + grp(540, 720 + sin(t * 1.8) * 9, 1, `<image href="produk.png" x="-190" y="-370" width="380" height="741" preserveAspectRatio="xMidYMid meet"/>`)
    + cart(540, 1230, pop(t, kata('keranjang', s.start + .8), .45) * .7, t),
};
/** Dunia dalam tubuh tanpa tulisan. */
function pinkWorldPolos(t) { return pinkWorld(t).replace(/<text[\s\S]*?<\/text>/, ''); }
