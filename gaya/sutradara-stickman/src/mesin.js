/* Gaya BI1MP digambar ulang ke SVG untuk kontrak komposisi v2. (c) 2026 BI1MP. */
/* Film pendek manusia lidi: garis tipis, muka bulat putih, dua jambul; palet teduh; akting lewat pose dan jeda. */
const INK = '#2B2A28', WARNA = {sage: '#B9C4AE', pearl: '#ECE8DF', taupe: '#B8A999', ivory: '#F6F1E4', brick: '#B4553F'};
/** Pose: sudut derajat [badan, lenganKi, sikuKi, lenganKa, sikuKa, kakiKi, lututKi, kakiKa, lututKa]; 0 = lurus ke bawah. */
const POSE = {berdiri: [0, 12, 8, -12, -8, 7, 4, -7, -4], sedih: [14, 6, 4, -2, 0, 6, 4, -6, -2], angkat: [-4, 142, 160, -142, -160, 12, 6, -12, -6], tunjuk: [4, -14, -10, 84, 92, 10, 6, -12, -6], pegang: [6, 52, 96, 62, 100, 8, 4, -8, -4], duduk: [6, -26, 40, 30, 64, 84, 0, 78, -4], pikir: [8, -20, 40, 48, 152, 7, 4, -7, -4]};
/** Orang lidi; pose = nama, atau [dari, ke, p]. o: {muka: biasa|senang|sedih|kaget, jalan, hadap 1|-1, syal} y = telapak kaki. */
function lidi(x, y, h, T, pose = 'berdiri', o = {}) {
  const [a, b, p] = Array.isArray(pose) ? pose : [pose, pose, 0], q = POSE[a].map((v, i) => lerp(v, POSE[b][i], easeInOut(p))), u = h / 100, f = o.hadap || 1;
  if (o.jalan) { const s = Math.sin(T * 7) * o.jalan; q[1] += -26 * s; q[3] += 26 * s; q[5] = 26 * s; q[6] = 26 * s - 18 * Math.max(0, -s); q[7] = -26 * s; q[8] = -26 * s - 18 * Math.max(0, s); }
  q[0] += Math.sin(T * 2.1) * 1.4;
  const ujung = ([px, py], d, L) => [px + Math.sin(d * Math.PI / 180) * L * u * f, py + Math.cos(d * Math.PI / 180) * L * u];
  const kiri = ujung([0, 0], q[5], 23), kiB = ujung(kiri, q[6], 23), kanan = ujung([0, 0], q[7], 23), kaB = ujung(kanan, q[8], 23), turun = Math.max(kiB[1], kaB[1]), bahu = ujung([0, 0], 180 - q[0], 30), leher = ujung([0, 0], 180 - q[0], 34), kp = ujung(leher, 180 - q[0] * 1.4, 14);
  const g = (...pp) => SP(`M${pp.map((v) => v.map(n1).join(' ')).join(' L')}`, INK, Math.max(5, u * 1.9)), s1 = ujung(bahu, q[1], 17), t1 = ujung(s1, q[2], 16), s2 = ujung(bahu, q[3], 17), t2 = ujung(s2, q[4], 16), m = o.muka || 'biasa', kd = T % 3.3 < 0.12 ? 0.15 : 1, r = 14 * u, [cx, cy] = kp;
  const isi = g([0, 0], kiri, kiB) + g([0, 0], kanan, kaB) + g([0, 0], leher) + g(bahu, s1, t1) + (o.syal ? SP(`M${n1(leher[0] - 5 * u)} ${n1(leher[1])} h${n1(10 * u)} l${n1(-3 * u * f)} ${n1(12 * u)}`, o.syal, u * 4) : '') + C(cx, cy, r, '#fff', `stroke="${INK}" stroke-width="${n1(Math.max(5, u * 1.7))}"`)
    + SP(`M${n1(cx - 2 * u)} ${n1(cy - r)} q${n1(-4 * u)} ${n1(-9 * u)} ${n1(-9 * u)} ${n1(-8 * u)} M${n1(cx + u)} ${n1(cy - r)} q${n1(2 * u)} ${n1(-10 * u)} ${n1(8 * u)} ${n1(-10 * u)}`, INK, u * 1.7)
    + [-1, 1].map((k) => E(cx + k * 5 * u + 2.5 * u * f, cy - u, 1.6 * u, (m === 'kaget' ? 2.8 : 2.1) * u * kd, INK)).join('')
    + (m === 'kaget' ? E(cx + 2.5 * u * f, cy + 6 * u, 2 * u, 2.8 * u, INK) : SP(`M${n1(cx + 2.5 * u * f - 4 * u)} ${n1(cy + 5.5 * u + (m === 'sedih' ? 2 * u : 0))} q${n1(4 * u)} ${n1({senang: 5, sedih: -4, biasa: 1}[m] * u)} ${n1(8 * u)} 0`, INK, u * 1.5)) + g(bahu, s2, t2);
  return E(x, y + 6, 26 * u, 4 * u, '#000', 'opacity=".12"') + G(isi, {x, y: y - turun - (o.lompat || 0)});
}
const tanah = (y, col) => PATH(`M0 ${y} Q270 ${y - 24} 540 ${y} T1080 ${y - 6} V1920 H0Z`, col) + SP(`M0 ${y} Q270 ${y - 24} 540 ${y} T1080 ${y - 6}`, INK, 5);
const pohon = (x, y, s, T, daun = WARNA.sage) => G(SP('M0 0 C-10 -90 12 -160 0 -260 M0 -150 L60 -220 M0 -120 L-56 -190', INK, 8) + [[0, -300, 92], [78, -250, 62], [-74, -226, 60]].map(([a, b, r]) => C(a, b, r, daun, `stroke="${INK}" stroke-width="5"`)).join(''), {x, y, s, r: Math.sin(T * 0.9 + x) * 1.2});
const hujan = (T, n = 60) => Array.from({length: n}, (_, i) => { const x = hash(i) * 1140 - 20, y = (hash(i, 1) * 1350 + T * 900) % 1350; return LN(x, y, x - 8, y + 34, '#7E8C98', 3, 'opacity=".6"'); }).join('');
/** Payung terbuka, gagang di (x, y). */
const payung = (x, y, s = 1, r = 0) => G(LN(0, 0, 0, -230, INK, 8) + PATH('M-190 -220 Q-170 -390 0 -400 Q170 -390 190 -220 Q142 -254 95 -220 Q48 -254 0 -220 Q-48 -254 -95 -220 Q-142 -254 -190 -220Z', WARNA.brick, `stroke="${INK}" stroke-width="6"`) + SP('M0 0 q0 26 22 22', INK, 8), {x, y, s, r});
pasangMesin({trans: 'potong', latar: (T, g) => R(0, 0, W, H, 0, (typeof LATAR !== 'undefined' && LATAR[g.nama]) || WARNA.pearl), kapsi: (T) => kapsiKata(T, {y: 1500, px: 48, weight: 600, warna: '#2B2A28', aktif: '#B4553F', lh: 68})});
