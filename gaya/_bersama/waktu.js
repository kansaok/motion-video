/* waktu.js — menerjemahkan OM_SCENES + VO_TIMING (timing.js) + NASKAH (naskah.js) menjadi
   window.CUES yang dibaca mesin gaya. Jangan disunting per video: detik selalu ikut VO.
     CUES.groups[i]     {id, nama, start, end, text, sents}   satu per scene
     CUES.sentences[i]  {i, no, sc, text, s, e, start, end, words}   satu per baris VO
     CUES.words         {w, s, e, sent}
     CUES.chunks        {s, e, lines, words}   potongan kapsi
     CUES.anchors.frasa / CUES.anchors['dua kata']   detik frasa itu diucapkan (undefined bila tidak ada) */
window.CUES = (() => {
  const SC = JSON.parse(window.OM_SCENES), G = window.GAYA || {}, mulai = {};
  let total = 0;
  const groups = SC.map((s, i) => {
    mulai[s.name] = total; total += s.dur;
    return {id: i + 1, nama: s.name, start: mulai[s.name], end: total, text: '', sents: []};
  });
  const rapi = (w) => w.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, '');
  const naskah = window.NASKAH || [];
  const vo = new Map((window.VO_TIMING || []).map((v) => [v.no, v]));
  const perScene = {};
  for (const n of naskah) (perScene[n.sc] ||= []).push(n);
  const words = [], sentences = [], chunks = [];
  naskah.forEach((n, i) => {
    const g = groups.find((x) => x.nama === n.sc) || groups[0];
    const kata = n.teks.split(/\s+/).filter(Boolean);
    let v = vo.get(n.no);
    if (!v) {
      // Cadangan `cuplik` sebelum VO ada: baris membagi scene-nya menurut panjang teks.
      const s = perScene[n.sc], L = s.reduce((a, x) => a + x.teks.length, 0);
      const ruang = Math.max(0.5, g.end - g.start - 0.5), k = s.indexOf(n);
      const lalu = s.slice(0, k).reduce((a, x) => a + x.teks.length, 0);
      v = {pos: g.start + 0.15 + ruang * lalu / L, dur: ruang * n.teks.length / L - 0.1};
    }
    const berat = kata.map((w) => rapi(w).length + 1.5 + (/[.,!?:;]$/.test(w) ? 2 : 0));
    const jum = berat.reduce((a, b) => a + b, 0) || 1;
    let cur = v.pos;
    const ws = kata.map((w, k) => {
      const d = v.dur * berat[k] / jum;
      // Waktu kata asli dipakai bila jumlahnya cocok; kalau tidak, dibagi menurut panjang kata.
      const asli = v.kata && v.kata.length === kata.length ? v.kata[k] : null;
      const h = asli ? {w, s: asli.a, e: Math.max(asli.b, asli.a + 0.05), sent: i} : {w, s: cur, e: cur + d, sent: i};
      cur += d;
      return h;
    });
    words.push(...ws);
    sentences.push({i, no: n.no, sc: n.sc, text: n.teks, s: v.pos, e: v.pos + v.dur, start: v.pos, end: v.pos + v.dur, words: ws});
    g.text += (g.text ? ' ' : '') + n.teks; g.sents.push(i);
    // Potongan kapsi: maks G.maks baris x G.baris karakter, putus juga di akhir klausa.
    const lebar = G.baris || 24, maks = G.maks || 2;
    let baris = [[]], isi = [];
    const tutup = () => {
      if (isi.length) chunks.push({s: isi[0].s, e: isi.at(-1).e, sent: i, lines: baris.filter((b) => b.length).map((b) => b.join(' ')), words: isi});
      baris = [[]]; isi = [];
    };
    for (const w of ws) {
      const b = baris.at(-1);
      if (b.length && b.join(' ').length + 1 + w.w.length > lebar) { if (baris.length >= maks) tutup(); else baris.push([]); }
      baris.at(-1).push(w.w); isi.push(w);
      if (/[.!?]$/.test(w.w) || (/[,;:]$/.test(w.w) && isi.map((x) => x.w).join(' ').length > lebar * 0.6)) tutup();
    }
    tutup();
  });
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    c.e = n && n.s - c.e < 0.4 ? n.s : c.e + 0.2;
  });
  // Frame 0 = sampul: kapsi pertama sudah tampil (IKLAN.md §5).
  if (chunks[0]) chunks[0].s = 0;
  if (groups.length) groups.at(-1).end = total + 1;
  const cari = (frasa) => {
    const f = String(frasa).split(/\s+/).map(rapi).filter(Boolean);
    if (!f.length) return undefined;
    for (let i = 0; i + f.length <= words.length; i++) if (f.every((x, k) => rapi(words[i + k].w) === x)) return words[i].s;
    return undefined;
  };
  return {duration: total, dur: total, fps: 30, total_frames: Math.ceil(total * 30), words, sentences, chunks, groups, sfx: window.OM_CUES || [],
    anchors: new Proxy({}, {get: (_, k) => (typeof k === 'string' ? cari(k) : undefined), has: (_, k) => typeof k === 'string' && cari(k) !== undefined})};
})();
