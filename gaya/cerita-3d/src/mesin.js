/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Cerita bergaya 3D (2,5D: gradasi, bayangan, kedalaman; bukan model 3D sungguhan). Tokoh kapsul "Pukki". */
HURUF.utama = 'Baloo 2';
const DEFS = `<radialGradient id="kulit" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFE3CC"/><stop offset=".6" stop-color="#F6C4A4"/><stop offset="1" stop-color="#D08E6C"/></radialGradient>
<linearGradient id="hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A4A4E"/><stop offset=".5" stop-color="#1E1E1E"/><stop offset="1" stop-color="#0B0B0C"/></linearGradient>
<linearGradient id="oran" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA24D"/><stop offset="1" stop-color="#D95F00"/></linearGradient>
<linearGradient id="dinding" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D9B4"/><stop offset="1" stop-color="#D9AE7C"/></linearGradient><linearGradient id="lantai" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9683E"/><stop offset="1" stop-color="#5E3520"/></linearGradient>
<linearGradient id="meja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98B55"/><stop offset="1" stop-color="#7E4B28"/></linearGradient><radialGradient id="kilau" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFF6C9"/><stop offset=".5" stop-color="#F6C445"/><stop offset="1" stop-color="#B57A12"/></radialGradient>
<radialGradient id="lampu"><stop offset="0" stop-color="#FFF1C4" stop-opacity=".85"/><stop offset="1" stop-color="#FFF1C4" stop-opacity="0"/></radialGradient><filter id="lembut" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>`;
/** Rumah Indonesia: jendela kayu, lantai, lampu; geser = parallax kamera. o: {malam} */
function rumah(T, o = {}) {
  const k = Math.sin(T * 0.35) * 16;
  return R(0, 0, W, 1180, 0, 'url(#dinding)') + R(0, 1180, W, 740, 0, 'url(#lantai)') + [0, 1, 2, 3, 4, 5, 6].map((i) => LN(540 + (i - 3) * 90, 1180, 540 + (i - 3) * 330, 1920, '#4A2817', 3, 'opacity=".5"')).join('') + R(0, 1160, W, 28, 0, '#8A5A35')
    + G(R(0, 0, 340, 400, 12, '#6E4322') + R(22, 22, 296, 356, 4, o.malam ? '#1C2B52' : '#A9DDF2') + (o.malam ? C(230, 110, 34, '#F5EBC8') : C(230, 110, 40, '#FFE27A')) + PATH('M22 378 V300 Q110 230 190 300 T318 290 V378Z', o.malam ? '#16321F' : '#7DBE6E') + LN(170, 22, 170, 378, '#6E4322', 14) + LN(22, 200, 318, 200, '#6E4322', 14), {x: 110 + k, y: 420})
    + C(800 + k, 470, 300, 'url(#lampu)') + LN(800 + k, 0, 800 + k, 380, '#4A3323', 7) + PATH(`M${720 + k} 450 Q${800 + k} 330 ${880 + k} 450Z`, '#D9542B') + E(800 + k, 450, 80, 14, '#FFF3C4');
}
/** Pukki; ekspresi: biasa|kaget|senang|sedih; o: {tangan: [[x,y],[x,y]] relatif, hadap} y = telapak kaki. */
function pukki(x, y, s, T, eks = 'biasa', o = {}) {
  const b = Math.sin(T * 2.4) * 5, buka = bicara(T) && eks !== 'kaget' ? 5 + Math.abs(Math.sin(T * 12)) * 13 : 0, kd = T % 3.1 < 0.12 ? 0.12 : 1, m = eks === 'kaget' ? 1.3 : 1, [L, Rr] = o.tangan || [[-150, -150], [150, -150]], h = (o.hadap || 0) * 14;
  const lengan = ([px, py], sx) => SP(`M${sx * 84} -230 Q${(sx * 84 + px) / 2 + sx * 26} ${(py - 230) / 2 + 24} ${px} ${py + b}`, '#1E1E1E', 24) + C(px, py + b, 23, 'url(#kulit)');
  return G(E(0, 6, 170, 28, '#000', 'opacity=".38" filter="url(#lembut)"') + R(-72, -70, 52, 74, 24, '#2A3350') + R(20, -70, 52, 74, 24, '#2A3350') + E(-48, 0, 46, 20, 'url(#oran)') + E(48, 0, 46, 20, 'url(#oran)')
    + lengan(L, -1) + R(-108, -290, 216, 240, 96, 'url(#hood)') + PATH('M-104 -120 Q0 -86 104 -120 V-96 Q0 -62 -104 -96Z', 'url(#oran)') + R(-44, -210, 88, 62, 20, '#000', 'opacity=".3"') + lengan(Rr, 1)
    + G(E(0, 8, 172, 160, 'url(#kulit)') + PATH('M-172 0 C-180 -150 -70 -186 0 -178 C80 -186 180 -140 172 0 C140 -70 90 -96 20 -92 C-60 -96 -130 -60 -172 0Z', '#2B1B17') + R(92, -96, 62, 20, 10, '#4CC9F0', 'transform="rotate(24 120 -86)"')
      + [-1, 1].map((q) => E(q * 62 + h, 22, 19 * m, 25 * m * kd, '#23150F') + C(q * 62 + h + 7, 12, 7 * kd, '#fff') + C(q * 104 + h, 70, 24, '#FF8E78', 'opacity=".45"') + (eks === 'sedih' ? LN(q * 40 + h, -22, q * 84 + h, -8, '#2B1B17', 8) : eks === 'kaget' ? LN(q * 42 + h, -36, q * 82 + h, -40, '#2B1B17', 8) : '')).join('')
      + (eks === 'kaget' ? E(h, 88, 18, 24, '#7A2F2A') : buka ? E(h, 82, 24, buka, '#7A2F2A') : eks === 'sedih' ? SP(`M${h - 24} 94 Q${h} 74 ${h + 24} 94`, '#7A2F2A', 8) : SP(`M${h - 28} 76 Q${h} ${eks === 'senang' ? 112 : 94} ${h + 28} 76`, '#7A2F2A', 8)), {y: -420 + b, r: Math.sin(T * 1.3) * 2}), {x, y, s});
}
const koin = (x, y, s = 1) => G(E(0, 6, 46, 46, '#8A5A0A') + C(0, 0, 46, 'url(#kilau)') + TX(0, 17, 'Rp', 40, '#8A5A0A', 800), {x, y, s});
const meja = (x, y, w) => E(x, y + 246, w * 0.55, 22, '#000', 'opacity=".3" filter="url(#lembut)"') + R(x - w / 2 + 24, y + 20, 34, 220, 8, '#6B3F22') + R(x + w / 2 - 58, y + 20, 34, 220, 8, '#6B3F22') + R(x - w / 2, y, w, 44, 14, 'url(#meja)');
/** Celengan ayam. */
const celengan = (x, y, s, T) => G(E(0, 4, 120, 18, '#000', 'opacity=".35" filter="url(#lembut)"') + E(0, -80, 116, 84, 'url(#oran)') + C(92, -150, 46, 'url(#oran)') + P([[134, -156], [172, -144], [134, -132]], '#F6C445') + C(104, -160, 7, '#23150F') + P([[76, -188], [92, -222], [104, -192], [122, -214], [122, -180]], '#D8322A') + PATH('M-100 -110 Q-170 -190 -120 -210 Q-90 -170 -70 -140Z', '#D95F00') + R(-30, -168, 60, 12, 6, '#5E2A00'), {x, y, s: s * (1 + Math.sin(T * 3) * 0.01)});
/** Panel infografis navy di tengah layar. */
const panel = (isi, t0, T) => pop(540, 640, R(80, 330, 920, 640, 48, '#0C0C24', 'stroke="#FF7A00" stroke-width="5"') + isi, t0, T, 0.4);
pasangMesin({defs: DEFS, trans: 'silang', durTrans: 0.35, kapsi: (T) => { const w = CUES.words.find((x) => T >= x.s - 0.02 && T < x.e + 0.15) || (T < CUES.words[0]?.s ? CUES.words[0] : null); return w ? G(TX(0, 0, w.w, 96, '#fff', 800, 'middle', 'Baloo 2', 'stroke="#1A0F0A" stroke-width="22" paint-order="stroke" stroke-linejoin="round"'), {x: 540, y: 1500, s: lerp(0.88, 1, clamp((T - w.s) / 0.1))}) : ''; }});
