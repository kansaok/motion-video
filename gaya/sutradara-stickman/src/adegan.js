/* adegan.js — film pendek: satu keinginan, satu halangan, satu perubahan. Cerita terbaca walau tanpa suara.
   Kapsi di atas tanah berwarna terang: jaga warna tanah tetap muda. */
const LATAR = {Hujan: '#C9CFD0', Sendiri: '#C9CFD0', Datang: '#D3D4CC', Berdua: WARNA.ivory, Terang: '#F3E3C3'};
const ADEGAN = {
  Hujan: (T, u) => pohon(860, 1240, 1.1, T, '#98A596') + tanah(1240, '#DAD6CB') + lidi(430, 1240, 470, T, 'sedih', {muka: 'sedih'}) + hujan(T),
  Sendiri: (T, u, g) => tanah(1240, '#DAD6CB') + [180, 900].map((x, i) => lidi(x + (i ? 1 : -1) * 160 * u * 2, 1230, 330, T, 'berdiri', {jalan: 1, hadap: i ? 1 : -1})).join('') + lidi(540, 1240, 430, T, ['berdiri', 'sedih', u * 2], {muka: 'sedih'}) + hujan(T),
  Datang: (T, u, g) => { const x = lerp(1240, 760, easeOutCubic(u * 1.3)), j = clamp(1 - u * 1.3); return tanah(1240, '#DDD8CB') + lidi(360, 1240, 450, T, 'berdiri', {muka: u > 0.5 ? 'kaget' : 'sedih'}) + lidi(x, 1240, 450, T, 'pegang', {jalan: j, hadap: -1, syal: WARNA.brick, muka: 'senang'}) + payung(x - 90, 1030, 1.15) + hujan(T, 45); },
  Berdua: (T, u) => pohon(150, 1240, 0.9, T) + tanah(1240, '#E9E2D0') + lidi(430, 1240, 450, T, 'berdiri', {muka: 'senang', jalan: 0.5}) + lidi(660, 1240, 450, T, 'pegang', {muka: 'senang', hadap: -1, syal: WARNA.brick, jalan: 0.5}) + payung(560, 1010, 1.45) + hujan(T, 24),
  Terang: (T, u, g) => C(540, lerp(700, 520, easeOutCubic(u)), 150, '#F0B95E') + pohon(140, 1240, 1, T) + pohon(960, 1240, 0.85, T) + tanah(1240, '#EDE4CE') + lidi(410, 1240, 450, T, ['berdiri', 'angkat', u * 2.5], {muka: 'senang', lompat: Math.abs(Math.sin(T * 4)) * 40 * clamp(u * 2)}) + lidi(690, 1240, 450, T, ['berdiri', 'angkat', u * 2.5], {muka: 'senang', hadap: -1, syal: WARNA.brick, lompat: Math.abs(Math.sin(T * 4 + 1)) * 40 * clamp(u * 2)}),
};
