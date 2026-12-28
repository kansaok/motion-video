/* Porting skill video BI1MP ke kontrak komposisi v2. (c) 2026 BI1MP. Mesin gambar: jarang perlu disunting. */
// ============================================================
// LIBRARY ORGAN skill11 BI1MP-BEDAH-TUBUH — organ.js
// Dibuat 11 Des 2026 dari bedah ulang 4 video contoh asli
// (BEDAH.md + frames/ frames2/ frames3/ frames4/), menjawab
// kritik pengguna atas contoh ProdukContoh: "Kurang di bagian
// pengambaran organnya."
//
// APA YANG DITIRU DARI CONTOH ASLI (dilihat frame per frame):
//  - Outline coklat-tua TEBAL di semua organ, bukan tanpa garis.
//  - Cel-shading satu lapis di perut/bawah organ + satu kilau
//    (gloss) oval putih-pink di kiri-atas. Ini yang bikin organ
//    contoh terasa "jadi", padahal bentuk dasarnya sederhana.
//  - Mata PUTIH BESAR (sklera kelihatan) + pupil hitam besar +
//    titik cahaya, alis tebal, pipi pink, mulut kecil. Bukan
//    mata titik. Ekspresi diganti lewat kelopak+alis+mulut:
//    capek = kelopak turun separuh + kantung mata (otak v2 17s),
//    kaget = mata membelalak + mulut O (otot v4 17s).
//  - Tangan stik kecil berkepala lingkaran + kaki kecil (otak v2).
//  - Label kurung [OTAK] / [OTOT] putih bold outline gelap.
//  - Dunia organ: pink dengan garis gelombang jaringan + lantai
//    pink muda (v2/v4), atau biru muda di atas lapisan kulit (v3).
//  - Kulit v3/v4: potongan melintang berlapis — sel mati coklat
//    berwajah menumpuk di atas, epidermis, dermis pink bergelombang,
//    kelenjar keringat biru melingkar, lemak kuning di bawah.
//  - Tulang v1: krem berwajah, selang nutrisi digambar dari tabung
//    ke tulang. v4: zoom lingkaran bingkai emas memperlihatkan
//    isi tulang + bola kalsium merah/putih berwajah; diagram
//    usus -> garis putus aliran -> tulang menyala di latar gelap.
//  - Sendi v4 aslinya cuma sketsa garis putih "bantalan sendi" —
//    di sini digambar penuh (lutut berwarna), jauh di atas aslinya.
//
// YANG SENGAJA DIATAS CONTOH ASLI: detail anatomi terbaca.
// Contoh asli organnya ikonik (otot = sosis merah bergaris,
// tulang = ikon dog-bone, usus = kotak bertitik). Library ini
// mempertahankan kelucuan + polesan yang sama, tapi tiap organ
// punya struktur asli yang bisa ditunjuk narasi: 7 ruas leher +
// bantalan ruas + saraf tulang belakang, sumsum + tulang spons,
// akar gigi + pulpa, usus besar berhaustra + lilitan usus halus,
// girus otak + otak kecil, serat otot + tendon, 4 lapis kulit +
// folikel rambut, iris + saraf optik, tempurung + meniskus.
//
// CARA PAKAI: <script src="organ.js"></script> sebelum scenes.js.
// Semua fungsi mengembalikan string SVG, koordinat pusat organ
// di (x,y), ukuran nominal +-500x420 pada s=1 (canvas 1080x1920).
//   ORGAN.otak(x, y, s, t, 'capek')
//   ORGAN.leher(x, y, s, t, 'lega', {bengkok:0, label:true})
// mood: 'senang' | 'capek' | 'kaget' | 'lega' | 'netral'
//       (alias lama tetap jalan: happy/sad/wow/calm)
// t = waktu detik (kedip, napas/memantul halus, bola bergerak).
// Tanpa dependensi, tidak menimpa fungsi scenes.js mana pun.
// ============================================================
(function (root) {
'use strict';
const OL = '#4A1F2B';            // outline coklat-plum tua (contoh v2/v4)
const P = {                      // palet dikunci dari contoh asli
  pinkDunia:'#F28BA8', pinkGelap:'#E05E86', pinkLantai:'#F9C3D4',
  otak:'#F7A8C4', otakGaris:'#E87CA3', otakBayang:'#EE8FB2',
  otot:'#D93A55', ototGaris:'#B3243F', ototBayang:'#C42C48', ototMuda:'#EE6B82',
  tulang:'#FFF3DC', tulangBayang:'#F0D9B4', tulangGaris:'#D9BC8C',
  rawan:'#7FC8E8', rawanGelap:'#3E8FB8',
  kulit:'#D98E5F', kulitMuda:'#E8A878',
  dermis:'#F58CAE', dermisGaris:'#E06B92', epi:'#E8A06B', selMati:'#A9714B',
  lemak:'#FBE3B0', lemakGaris:'#E8C37E',
  usus:'#F49AB4', ususGaris:'#DE6E92', ususBesar:'#EE7FA0',
  saraf:'#FFD66B', darah:'#D93A3A', vena:'#3E7FC8',
  krem:'#FFF6DF', coklat:'#3B2416', merah:'#C93A2E', emas:'#E9B64C'
};
let _uid = 0;
const uid = p => p + (++_uid);
window.ulangId = () => { _uid = 0; };
const cl = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lp = (a,b,t)=>a+(b-a)*t;
const f1 = n=>Math.round(n*10)/10;
function moodOf(m){ return {happy:'senang',sad:'capek',wow:'kaget',calm:'lega',
  sakit:'capek',senang:'senang',capek:'capek',kaget:'kaget',lega:'lega'}[m] || 'netral'; }
function grp(x,y,s,inner,rot=0,op=1){
  if(s<=0.001||op<=0.01) return '';
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})" opacity="${op}">${inner}</g>`;
}
function txt(x,y,str,size,fill=P.coklat,w=800,anchor='middle',extra=''){
  return `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" font-family="Poppins,sans-serif" ${extra}>${str}</text>`;
}
// Gabung beberapa bentuk jadi SATU siluet ber-outline bersih:
// pass 1 semua bentuk di-stroke tebal, pass 2 semua diisi polos
// di atasnya sehingga garis dalam tertutup, sisa outline luar.
// shapes = array fungsi (attrs)=>svg
function uni(shapes, fill, stroke=OL, w=13){
  return shapes.map(s=>s(`fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"`)).join('')
       + shapes.map(s=>s(`fill="${fill}"`)).join('');
}
const circ = (cx,cy,r)=>a=>`<circle cx="${cx}" cy="${cy}" r="${r}" ${a}/>`;
const ell  = (cx,cy,rx,ry,rot=0)=>a=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" ${a}/>`;
const pth  = d=>a=>`<path d="${d}" ${a}/>`;
const rrect= (x,y,w,h,r)=>a=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
// kilau gloss khas contoh: oval miring kiri-atas
function gloss(x,y,rx=34,ry=15,rot=-24,op=.75,c='#FFFFFF'){
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>
  <ellipse cx="${x+rx*.9}" cy="${y+ry*1.5}" rx="${rx*.28}" ry="${ry*.55}" fill="${c}" opacity="${op*.8}" transform="rotate(${rot} ${x+rx*.9} ${y+ry*1.5})"/>`;
}
// bintang sakit / kaget (petir kecil khas otot pegal v4)
function bintang(x,y,s=1,c='#FFC93C',rot=0){
  let d=''; for(let i=0;i<16;i++){ const a=i*Math.PI/8, r=i%2?20:46;
    d+=(i?'L':'M')+f1(Math.cos(a)*r)+' '+f1(Math.sin(a)*r); }
  return grp(x,y,s,`<path d="${d}Z" fill="${c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <circle r="9" fill="#FFF3C4"/>`,rot);
}
function zigzag(x,y,s=1,c=OL,flip=1){
  return grp(x,y,s*flip,`<path d="M0 -34 L26 -8 L2 -2 L30 26" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);
}
function keringat(x,y,s=1,t=0){
  const d=(t*1.4)%1;
  return grp(x,y+d*26,s,`<path d="M0 -26 C16 -4 20 8 20 18 A20 20 0 1 1 -20 18 C-20 8 -16 -4 0 -26Z"
    fill="#8FD4F2" stroke="${OL}" stroke-width="5"/><ellipse cx="-7" cy="14" rx="5" ry="9" fill="#FFFFFF" opacity=".85"/>`,0,1-d*.35);
}
function sparkle(x,y,s=1,c='#FFD66B'){
  return grp(x,y,s,`<path d="M0 -34 C4 -10 10 -4 34 0 C10 4 4 10 0 34 C-4 10 -10 4 -34 0 C-10 -4 -4 -10 0 -34Z"
    fill="${c}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`);
}
// tangan stik kecil + telapak lingkaran (otak v2), pose: turun|naik|tunjuk|lemas
function lengan(x,y,side=1,pose='turun',c='#F6C6A8',t=0){
  const w = Math.sin(t*3+side)*6;
  const P2 = {turun:[58,34,86,86], naik:[52,-40,70,-104], tunjuk:[66,-6,122,-14],
              lemas:[40,52,44,112], pegang:[60,10,96,44]}[pose]||[58,34,86,86];
  const [ex,ey,hx,hy]=P2;
  return `<g transform="translate(${x} ${y}) scale(${side} 1)">
    <path d="M0 0 Q${ex} ${ey+w*.4} ${hx} ${hy+w}" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="${hx}" cy="${hy+w}" r="19" fill="${c}" stroke="${OL}" stroke-width="6"/>
    <path d="M${hx-8} ${hy+w-4} v10 M${hx+3} ${hy+w-6} v11" stroke="${OL}" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`;
}
function kaki(x,y,side=1,c='#5A2E3E'){
  return `<path d="M${x} ${y} v46" stroke="${OL}" stroke-width="13" stroke-linecap="round"/>
  <g transform="translate(${x} ${y+46}) scale(${side} 1)">
    <path d="M-13 -6 L16 -6 C36 -6 50 4 50 15 C50 24 42 28 30 28 L-13 28Z"
      fill="${c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-13 19 H49" stroke="#FFF6DF" stroke-width="7"/></g>`;
}

// ---- WAJAH ORGAN: mata putih besar, 5 ekspresi -----------------
// o: {gap:58 jarak mata, r:1 skala mata, look:[-1..1,-1..1],
//     lid:'#warna kelopak', pipi:true, mulut:true, alis:true}
function wajah(x,y,s,mood,t=0,o={}){
  mood = moodOf(mood);
  const gap=o.gap??60, r=o.r??1, look=o.look||[0,0], lid=o.lid||'#F2A0B8';
  const kedip = ((t+(o.fase||0))%3.3)<.12 && mood!=='lega' && mood!=='kaget';
  const kaget = mood==='kaget', capek = mood==='capek';
  const rx=(kaget?31:27)*r, ry=(kaget?36:32)*r;
  function mata(cx){
    if(mood==='lega')   // mata merem melengkung ke bawah = lega/nikmat
      return `<path d="M${cx-28*r} ${-2*r} Q${cx} ${22*r} ${cx+28*r} ${-2*r}" fill="none" stroke="${OL}" stroke-width="${9*r}" stroke-linecap="round"/>
              <path d="M${cx-30*r} ${-4*r} l${-9*r} ${-8*r} M${cx+30*r} ${-4*r} l${9*r} ${-8*r}" stroke="${OL}" stroke-width="${6*r}" stroke-linecap="round"/>`;
    if(kedip)
      return `<path d="M${cx-26*r} 0 Q${cx} ${12*r} ${cx+26*r} 0" fill="none" stroke="${OL}" stroke-width="${8*r}" stroke-linecap="round"/>`;
    const px=cx+look[0]*9*r, py=(capek?10:2)*r+look[1]*8*r;
    const pr=(kaget?10:14.5)*r;
    const id=uid('mata');
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}"/></clipPath>
      <ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>
      <g clip-path="url(#${id})">
        <circle cx="${px}" cy="${py}" r="${pr+5*r}" fill="#6E3B22"/>
        <circle cx="${px}" cy="${py}" r="${pr}" fill="#2B1410"/>
        <circle cx="${px-pr*.35}" cy="${py-pr*.4}" r="${pr*.38}" fill="#FFFFFF"/>
        <circle cx="${px+pr*.4}" cy="${py+pr*.45}" r="${pr*.16}" fill="#FFFFFF" opacity=".9"/>
        ${capek?`<rect x="${cx-rx-4}" y="${-ry-4}" width="${rx*2+8}" height="${ry*1.12}" fill="${lid}"/>
                 <path d="M${cx-rx} ${ry*.10} Q${cx} ${ry*.30} ${cx+rx} ${ry*.10}" fill="none" stroke="${OL}" stroke-width="${7*r}"/>`:''}
      </g>
      <ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}" fill="none" stroke="${OL}" stroke-width="${7*r}"/>
      ${capek?`<path d="M${cx-20*r} ${ry+13*r} Q${cx} ${ry+22*r} ${cx+20*r} ${ry+13*r}" fill="none" stroke="${OL}" stroke-width="${5*r}" stroke-linecap="round" opacity=".45"/>`:''}`;
  }
  const ay = kaget?-62*r : capek?-44*r : -52*r;
  const alis = o.alis===false?'': capek
    ? `<path d="M${-gap-30*r} ${ay+16*r} L${-gap+24*r} ${ay-6*r} M${gap+30*r} ${ay+16*r} L${gap-24*r} ${ay-6*r}" stroke="${OL}" stroke-width="${9*r}" stroke-linecap="round"/>`
    : `<path d="M${-gap-30*r} ${ay+8*r} Q${-gap} ${ay-12*r} ${-gap+30*r} ${ay+4*r} M${gap-30*r} ${ay+4*r} Q${gap} ${ay-12*r} ${gap+30*r} ${ay+8*r}" fill="none" stroke="${OL}" stroke-width="${9*r}" stroke-linecap="round"/>`;
  const my = 62*r;
  const mulut = o.mulut===false?''
    : kaget ? `<ellipse cx="0" cy="${my+8*r}" rx="${17*r}" ry="${22*r}" fill="#5E1F2A" stroke="${OL}" stroke-width="${6*r}"/>
               <ellipse cx="0" cy="${my+20*r}" rx="${10*r}" ry="${8*r}" fill="#F28BA8"/>`
    : capek ? `<path d="M${-24*r} ${my+16*r} Q0 ${my-4*r} ${24*r} ${my+16*r}" fill="none" stroke="${OL}" stroke-width="${8*r}" stroke-linecap="round"/>
               <path d="M${34*r} ${my+22*r} q${16*r} ${4*r} ${10*r} ${18*r}" fill="none" stroke="#FFFFFF" stroke-width="${6*r}" stroke-linecap="round" opacity=".8"/>`
    : mood==='senang' ? `<path d="M${-32*r} ${my-6*r} Q0 ${my+52*r} ${32*r} ${my-6*r} Q0 ${my+12*r} ${-32*r} ${my-6*r}Z" fill="#5E1F2A" stroke="${OL}" stroke-width="${6*r}" stroke-linejoin="round"/>
               <path d="M${-19*r} ${my+22*r} Q0 ${my+8*r} ${19*r} ${my+22*r} Q0 ${my+40*r} ${-19*r} ${my+22*r}Z" fill="#F28BA8"/>
               <path d="M${-30*r} ${my-4*r} Q0 ${my+10*r} ${30*r} ${my-4*r} L${26*r} ${my+8*r} Q0 ${my+20*r} ${-26*r} ${my+8*r}Z" fill="#FFFFFF"/>`
    : mood==='lega' ? `<path d="M${-26*r} ${my-2*r} Q0 ${my+30*r} ${26*r} ${my-2*r}" fill="none" stroke="${OL}" stroke-width="${8*r}" stroke-linecap="round"/>`
    : `<path d="M${-20*r} ${my+4*r} Q0 ${my+18*r} ${20*r} ${my+4*r}" fill="none" stroke="${OL}" stroke-width="${8*r}" stroke-linecap="round"/>`;
  const pipi = o.pipi===false?''
    : `<ellipse cx="${-gap-52*r}" cy="${44*r}" rx="${24*r}" ry="${14*r}" fill="#F2708F" opacity=".55"/>
       <ellipse cx="${gap+52*r}" cy="${44*r}" rx="${24*r}" ry="${14*r}" fill="#F2708F" opacity=".55"/>`;
  return grp(x,y,s, pipi+alis+mata(-gap)+mata(gap)+mulut);
}
// label kurung [OTAK] persis gaya v2/v4
function labelOrgan(x,y,str,s=1,c='#FFFFFF'){
  return grp(x,y,s, txt(0,6,'['+str+']',54,OL,800,'middle',
      `stroke="${OL}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"`)
    + txt(0,6,'['+str+']',54,c,800));
}
// label penunjuk kecil: titik di organ + garis + pill teks
function penunjuk(x1,y1,x2,y2,str,anchor='start',c=P.coklat,bg='#FFF6DF'){
  const w=str.length*19+38, bx = anchor==='start'? x2 : x2-w;
  return `<path d="M${x1} ${y1} L${x2+(anchor==='start'?-8:8)} ${y2}" stroke="${OL}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>
  <circle cx="${x1}" cy="${y1}" r="10" fill="#FFD66B" stroke="${OL}" stroke-width="5"/>
  <rect x="${bx}" y="${y2-27}" width="${w}" height="54" rx="27" fill="${bg}" stroke="${OL}" stroke-width="5"/>
  ${txt(bx+w/2,y2+11,str,30,c,800)}`;
}

// ============================================================
// ORGAN. Semua: fn(x, y, s, t, mood, opts) -> string SVG.
// opts umum: {tangan:true, kaki:false, label:false, rot:0,
//             look:[x,y], napas:true}
// ============================================================

// ---- OTAK: dua belahan, girus, otak kecil bergaris, batang otak
function otak(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const bob = o.napas===false?0:Math.sin(t*2.2)*7;
  const id=uid('otak');
  const badan=`M-206 78 C-252 44 -248 -28 -202 -58 C-222 -116 -168 -168 -112 -154
    C-104 -206 -28 -228 22 -198 C54 -240 142 -228 164 -176 C222 -172 256 -104 222 -62
    C264 -24 246 58 196 76 C208 128 142 166 96 140 C74 176 6 180 -22 148
    C-58 182 -132 172 -146 128 C-186 128 -206 108 -206 78Z`;
  // girus: lengkung-lengkung pendek, dijauhkan dari wajah (tengah)
  const girus=[[-168,-96,-120,-128,-84,-104],[-196,-6,-156,-30,-128,2],[-150,86,-112,66,-88,96],
    [-64,-168,-30,-140,2,-166],[70,-186,104,-156,140,-178],[150,-96,188,-116,206,-82],
    [168,6,200,-14,214,22],[120,102,154,82,182,104],[-36,-96,-8,-118,22,-94],
    [58,-110,88,-88,116,-108],[-96,-34,-124,-58,-152,-38],[128,-30,154,-52,178,-30]]
    .map(g=>`<path d="M${g[0]} ${g[1]} Q${g[2]} ${g[3]} ${g[4]} ${g[5]}" fill="none" stroke="${P.otakGaris}" stroke-width="11" stroke-linecap="round"/>
             <path d="M${g[0]} ${g[1]+7} Q${g[2]} ${g[3]+7} ${g[4]} ${g[5]+7}" fill="none" stroke="#FFC9DA" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
  const cere = `<g transform="translate(150 150) rotate(-12)">
      <ellipse rx="86" ry="54" fill="#F191B4" stroke="${OL}" stroke-width="7"/>
      ${[-32,-16,0,16,32].map(yy=>`<path d="M-78 ${yy} Q0 ${yy+16} 78 ${yy}" fill="none" stroke="${P.otakGaris}" stroke-width="7" stroke-linecap="round"/>`).join('')}
      <path d="M0 -52 V52" stroke="${P.otakGaris}" stroke-width="7"/></g>
    <path d="M52 150 C48 182 52 200 48 222 L92 222 C88 196 92 176 96 152Z" fill="#F6B9CE" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  const pose = mood==='senang'?'naik':mood==='capek'?'lemas':mood==='kaget'?'naik':'turun';
  return grp(x,y+bob,s,`
    ${o.kaki?kaki(-70,168,-1)+kaki(46,172,1):''}
    ${cere}
    ${o.tangan===false?'':lengan(-212,40,-1,pose,'#F7C3D6',t)+lengan(218,34,1,mood==='capek'?'lemas':pose,'#F7C3D6',t+1)}
    <path d="${badan}" fill="${P.otak}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${badan}"/></clipPath>
    <g clip-path="url(#${id})">
      <path d="M-270 92 Q0 150 270 84 L270 220 L-270 220Z" fill="${P.otakBayang}"/>
      <path d="M14 -240 C-6 -160 26 -90 6 -18" fill="none" stroke="${P.otakGaris}" stroke-width="13" stroke-linecap="round"/>
      ${girus}
    </g>
    ${gloss(-128,-142,42,17,-26,.8)}
    ${mood==='capek'?keringat(-238,-120,1,t)+`<g opacity=".9">${txt(238,-150,'z',64,'#7A3B52',800)}${txt(282,-196,'z',44,'#7A3B52',800)}</g>`:''}
    ${mood==='kaget'?bintang(-252,-168,.9)+bintang(262,-140,.7,'#FFD66B',20):''}
    ${mood==='lega'?sparkle(-246,-130,1)+sparkle(256,-96,.8):''}
    ${wajah(2,26,1.12,mood,t,{gap:66,lid:'#EE93B4',look:o.look})}
    ${o.label?penunjuk(-150,-120,-330,-210,'lipatan otak','end')+penunjuk(168,158,300,238,'otak kecil'):''}
  `,o.rot||0);
}

// ---- OTOT: perut otot + berkas serat + tendon ke tulang.
// opts.kontraksi 0..1 (menggembung), opts.pegal 0..1 (petir sakit)
function otot(x,y,s,t=0,mood='capek',o={}){
  mood=moodOf(mood);
  const k=cl(o.kontraksi??.35), pegal=o.pegal??(mood==='capek'?1:0);
  const L=252-k*34, Hh=118+k*46+Math.sin(t*2.6)*4;
  const id=uid('otot');
  const badan=`M${-L} 0 C${-L+40} ${-Hh} ${-90} ${-Hh-14} 0 ${-Hh-10}
    C100 ${-Hh-14} ${L-40} ${-Hh} ${L} 0 C${L-40} ${Hh} 100 ${Hh+14} 0 ${Hh+10}
    C-100 ${Hh+14} ${-L+40} ${Hh} ${-L} 0Z`;
  let serat='';
  for(let i=-5;i<=5;i++){ if(!i) continue;
    const yy=i*Hh/5.6, sag=(1-Math.abs(i)/6)*16*Math.sign(i);
    serat+=`<path d="M${-L+16} ${yy*.32} Q0 ${yy+sag} ${L-16} ${yy*.32}" fill="none"
      stroke="${i%2?P.ototGaris:P.ototMuda}" stroke-width="${i%2?8:6}" stroke-linecap="round" opacity="${i%2?.85:.6}"/>`;
  }
  // garis Z serat (striasi halus tegak) — tekstur yang tidak ada di contoh
  let stria='';
  for(let i=-8;i<=8;i++){ const xx=i*L/9.5, hh=Hh*Math.sqrt(Math.max(0,1-(xx/L)**2))*.92;
    stria+=`<path d="M${f1(xx)} ${f1(-hh)} Q${f1(xx+12)} 0 ${f1(xx)} ${f1(hh)}" fill="none" stroke="${P.ototGaris}" stroke-width="4" opacity=".28"/>`; }
  const tendon=side=>`<g transform="scale(${side} 1)">
      <path d="M${L-26} -34 L${L+96} -20 L${L+96} 20 L${L-26} 34Z" fill="#FBEED6" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M${L+2} -14 L${L+88} -8 M${L+2} 2 L${L+88} 2 M${L+2} 17 L${L+88} 12" stroke="${P.tulangGaris}" stroke-width="5" stroke-linecap="round"/>
      ${uni([circ(L+118,-34,38),circ(L+118,34,38),rrect(L+92,-34,52,68,20)],P.tulang,OL,12)}
      <circle cx="${L+118}" cy="-34" r="12" fill="${P.tulangBayang}"/><circle cx="${L+118}" cy="34" r="12" fill="${P.tulangBayang}"/></g>`;
  return grp(x,y,s,`
    ${o.tulang===false?'':tendon(-1)+tendon(1)}
    <path d="${badan}" fill="${P.otot}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${badan}"/></clipPath>
    <g clip-path="url(#${id})">
      <path d="M${-L-20} ${Hh*.42} Q0 ${Hh*.78} ${L+20} ${Hh*.36} L${L+20} ${Hh+40} L${-L-20} ${Hh+40}Z" fill="${P.ototBayang}"/>
      ${serat}${stria}
      <path d="M${-L+10} 0 Q0 ${-8} ${L-10} 0" fill="none" stroke="${P.ototGaris}" stroke-width="7" opacity=".5"/>
    </g>
    ${gloss(-128,-Hh*.62,46,16,-18,.55,'#FFC2CC')}
    ${pegal>0?`<g opacity="${cl(pegal)}">${zigzag(-L-58,-Hh-38,1.1,OL,-1)}${zigzag(L+40,-Hh-30,1)}${bintang(150,-Hh-56,.85)}${keringat(-196,-Hh-30,1,t)}</g>`:''}
    ${mood==='lega'||mood==='senang'?sparkle(-210,-Hh-44,1)+sparkle(222,-Hh-30,.8):''}
    ${wajah(0,-6,1.1,mood,t,{gap:64,lid:'#C42C48',look:o.look})}
    ${o.label?penunjuk(-120,-Hh*.7,-300,-Hh-96,'serat otot','end')+penunjuk(L+52,0,L+120,120,'tendon'):''}
  `,o.rot||0);
}

// ---- TULANG panjang: bonggol sendi, batang, JENDELA POTONGAN
// memperlihatkan kulit tulang tebal + tulang spons berongga +
// sumsum. opts.isi 0..1 = rongga terisi bola kalsium (0 kopong,
// 1 padat) — ini alat cerita utamanya, bukan hiasan.
// opts.potongan:false = tulang utuh berwajah saja.
function tulang(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const isi=cl(o.isi??.75), id=uid('tulang'), id2=uid('spons');
  const shapes=[circ(-238,-62,66),circ(-238,62,66),circ(238,-62,66),circ(238,62,66),
                rrect(-252,-56,504,112,50)];
  // tulang spons: jaring trabekula (garis menyilang + simpul)
  let trab='', rongga='';
  const rng=(i,j)=>{ const v=Math.sin(i*127.1+j*311.7)*43758.5453; return v-Math.floor(v); };
  const titik=[];
  for(let i=0;i<7;i++) for(let j=0;j<3;j++)
    titik.push([66+i*30+(rng(i,j)-.5)*16, -38+j*38+(rng(j,i+9)-.5)*14]);
  titik.forEach((p,i)=>{ titik.forEach((q,j)=>{ if(j<=i) return;
    const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d<58) trab+=`<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])}" stroke="#FFF3DC" stroke-width="9" stroke-linecap="round"/>`; }); });
  titik.forEach((p,i)=>{ trab+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="8" fill="#FFF3DC"/>`;
    if(rng(i,3)<isi) rongga+=`<circle cx="${f1(p[0]+13)}" cy="${f1(p[1]+15)}" r="${9+rng(i,5)*5}" fill="#FFD66B" stroke="${OL}" stroke-width="4"/>
      <circle cx="${f1(p[0]+9)}" cy="${f1(p[1]+11)}" r="3.4" fill="#FFFFFF"/>`; });
  const potongan = o.potongan===false?'':`
    <clipPath id="${id2}"><rect x="48" y="-56" width="212" height="112" rx="34"/></clipPath>
    <g clip-path="url(#${id2})">
      <rect x="48" y="-56" width="212" height="112" fill="#E8896B"/>
      <rect x="48" y="-56" width="212" height="20" fill="#FFF3DC"/>
      <rect x="48" y="36" width="212" height="20" fill="#F0D9B4"/>
      <ellipse cx="154" cy="0" rx="104" ry="30" fill="#D96A52"/>
      ${trab}${rongga}
    </g>
    <rect x="48" y="-56" width="212" height="112" rx="34" fill="none" stroke="${OL}" stroke-width="7"/>
    <path d="M48 -36 H260 M48 36 H260" stroke="${OL}" stroke-width="4" opacity=".5"/>`;
  const pose = mood==='senang'?'naik':mood==='capek'?'lemas':'turun';
  return grp(x,y+(o.napas===false?0:Math.sin(t*2.2+1)*6),s,`
    ${o.kaki?kaki(-120,58,-1)+kaki(-30,58,1):''}
    ${o.tangan===false?'':lengan(-286,16,-1,pose,'#FFF3DC',t)+lengan(292,10,1,pose,'#FFF3DC',t+2)}
    ${uni(shapes,P.tulang,OL,14)}
    <clipPath id="${id}">${shapes.map(sh=>sh('')).join('')}</clipPath>
    <g clip-path="url(#${id})">
      <path d="M-330 34 Q0 74 330 30 L330 150 L-330 150Z" fill="${P.tulangBayang}"/>
      ${[[-238,-62],[-238,62],[238,-62],[238,62]].map(c=>`
        <circle cx="${c[0]}" cy="${c[1]}" r="34" fill="none" stroke="${P.tulangGaris}" stroke-width="6" opacity=".75"/>
        <circle cx="${c[0]}" cy="${c[1]}" r="13" fill="${P.tulangBayang}"/>`).join('')}
      <path d="M-190 -34 H30 M-180 40 H20" stroke="${P.tulangGaris}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
    </g>
    ${potongan}
    ${gloss(-206,-92,34,13,-30,.95)}
    ${mood==='capek'?`<path d="M-58 -54 L-38 -26 L-56 -8 L-34 16" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round" opacity=".7"/>${keringat(-300,-130,1,t)}`:''}
    ${mood==='senang'||mood==='lega'?sparkle(-292,-140,1)+sparkle(300,-128,.85):''}
    ${wajah(o.potongan===false?0:-122,-4,1.02,mood,t,{gap:58,lid:'#F0D9B4',look:o.look})}
    ${o.label?penunjuk(154,-46,190,-168,'kulit tulang')+penunjuk(120,18,60,168,'tulang spons','end'):''}
  `,o.rot??-6);
}

// ---- GIGI geraham: mahkota berbonjol, email mengkilap, gusi,
// dua akar + pulpa + saraf terlihat di potongan rahang.
// opts.plak 0..1 bercak kuning, opts.gusi:false = gigi lepas saja.
function gigi(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const id=uid('gigi'), plak=cl(o.plak||0);
  const mahkota=`M-148 -196 C-168 -120 -158 -40 -132 22 C-116 58 -70 66 -38 44
    C-14 28 14 28 38 44 C70 66 116 58 132 22 C158 -40 168 -120 148 -196
    C128 -238 74 -232 48 -206 C28 -188 -28 -188 -48 -206 C-74 -232 -128 -238 -148 -196Z`;
  const akar=side=>`<path d="M${side*34} 30 C${side*96} 44 ${side*116} 96 ${side*104} 168
      C${side*96} 216 ${side*74} 248 ${side*58} 246 C${side*38} 244 ${side*40} 176 ${side*30} 128
      C${side*22} 92 ${side*14} 60 ${side*34} 30Z" fill="#FFF0D8" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M${side*58} 44 C${side*74} 110 ${side*72} 180 ${side*60} 228" fill="none" stroke="#E87CA3" stroke-width="15" stroke-linecap="round"/>
    <path d="M${side*58} 44 C${side*74} 110 ${side*72} 180 ${side*60} 228" fill="none" stroke="${P.darah}" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 10"/>`;
  const rahang = o.gusi===false?'':`
    <path d="M-268 268 L-268 66 Q-200 30 -150 58 Q-96 18 -40 46 Q0 22 40 46 Q96 18 150 58 Q200 30 268 66 L268 268Z"
      fill="#E86B8C" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-268 120 Q0 84 268 120 L268 268 L-268 268Z" fill="#D9577C"/>
    ${[-210,-150,150,212].map(xx=>`<path d="M${xx} 150 q22 30 4 66 M${xx+26} 140 q-8 34 10 58" fill="none" stroke="${P.darah}" stroke-width="7" stroke-linecap="round" opacity=".65"/>
      <path d="M${xx+12} 156 q16 26 2 54" fill="none" stroke="${P.vena}" stroke-width="6" stroke-linecap="round" opacity=".6"/>`).join('')}
    ${[-232,-186,186,234].map((xx,i)=>`<circle cx="${xx}" cy="${96+(i%2)*22}" r="9" fill="#F49AB4"/>`).join('')}`;
  return grp(x,y+(o.napas===false?0:Math.sin(t*2.4+2)*5),s,`
    ${rahang}
    ${o.gusi===false?akar(-1)+akar(1):''}
    ${o.tangan===false?'':lengan(-152,-70,-1,mood==='senang'?'naik':'turun','#FFFFFF',t)+lengan(152,-70,1,mood==='senang'?'naik':'turun','#FFFFFF',t+1.4)}
    <path d="${mahkota}" fill="#FFFFFF" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${mahkota}"/></clipPath>
    <g clip-path="url(#${id})">
      <path d="M76 -260 C120 -140 112 -20 138 80 L190 80 L190 -260Z" fill="#DCEBF2"/>
      <path d="M-180 18 Q0 62 180 14 L180 90 L-180 90Z" fill="#F2E3C8"/>
      <path d="M-96 -212 Q-60 -178 -22 -198 M22 -198 Q60 -178 96 -212" fill="none" stroke="#C9DCE6" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="0" cy="-6" rx="46" ry="34" fill="#F6B9CE" opacity=".85"/>
      ${plak>0?`<g opacity="${plak}">${[[-104,26,30],[-58,44,22],[86,34,34],[126,6,20],[30,50,18]].map(p=>
        `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[2]*.55}" fill="#E8C37E"/>
         <circle cx="${p[0]-8}" cy="${p[1]-4}" r="6" fill="#C79A4E"/><circle cx="${p[0]+12}" cy="${p[1]+4}" r="5" fill="#C79A4E"/>`).join('')}</g>`:''}
    </g>
    ${o.gusi===false?'':akar(-1)+akar(1)}
    ${gloss(-92,-168,30,46,14,.95)}
    ${mood==='senang'||mood==='lega'?sparkle(-196,-214,1.1,'#FFFFFF')+sparkle(202,-180,.9)+sparkle(168,-252,.7,'#FFFFFF'):''}
    ${mood==='capek'?bintang(196,-60,.9)+keringat(-206,-150,1,t):''}
    ${wajah(0,-96,1.06,mood,t,{gap:60,lid:'#DCEBF2',look:o.look})}
    ${o.label?penunjuk(-120,-196,-268,-262,'email','end')+penunjuk(66,150,236,196,'akar + saraf'):''}
  `,o.rot||0);
}

// ---- USUS: usus besar berhaustra (kantong-kantong) membingkai
// lilitan usus halus, umbai cacing, mesenterium + pembuluh.
// opts.serap 0..1 = bola nutrisi kuning menyerap keluar dinding
// usus halus (buat babak "D3 bantu serap kalsium").
// opts.vili:true = jendela zoom jonjot usus di kanan-atas.
function usus(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const serap=cl(o.serap??0);
  // jalur usus besar: buntu kanan-bawah -> naik -> melintang ->
  // turun kiri -> sigmoid ke tengah bawah
  const jalur=[[196,168],[214,96],[218,10],[214,-84],[196,-158],[138,-196],[58,-208],
    [-30,-210],[-118,-202],[-182,-172],[-212,-104],[-218,-18],[-212,72],[-186,142],
    [-128,182],[-56,166],[-8,188],[2,214]];
  // haustra: lingkaran-lingkaran rapat di sepanjang jalur
  const kantong=[];
  for(let i=0;i<jalur.length-1;i++){
    const [ax,ay]=jalur[i],[bx,by]=jalur[i+1], d=Math.hypot(bx-ax,by-ay), n=Math.max(1,Math.round(d/34));
    for(let j=0;j<n;j++) kantong.push([lp(ax,bx,j/n), lp(ay,by,j/n)]);
  }
  kantong.push(jalur[jalur.length-1]);
  const ususBesar = `
    <path d="M${jalur.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="${OL}" stroke-width="86" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${jalur.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="${P.ususBesar}" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/>
    ${kantong.map((p,i)=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${37+(i%2)*3}" fill="${i%2?'#F191B4':P.ususBesar}" stroke="${P.ususGaris}" stroke-width="5"/>`).join('')}
    <path d="M${jalur.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#FFC9DA" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".55" stroke-dasharray="4 30"/>`;
  // lilitan usus halus: baris gelombang bertumpuk, stroke berlapis
  let halus='';
  const baris=[[-132,40],[-58,52],[16,44],[90,52],[156,36]];
  baris.forEach((b,r)=>{
    const yy=b[0], amp=b[1]*.42, fase=r%2?1:-1;
    let d=`M-158 ${yy}`;
    for(let i=0;i<5;i++){ const x0=-158+i*66;
      d+=` C${x0+18} ${yy-amp*fase} ${x0+48} ${yy-amp*fase} ${x0+66} ${yy}`; }
    const geser=Math.sin(t*2+r)*4;
    halus+=`<g transform="translate(0 ${f1(geser)})">
      <path d="${d}" fill="none" stroke="${OL}" stroke-width="62" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${r%2?'#F7AEC2':P.usus}" stroke-width="50" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${P.ususGaris}" stroke-width="50" stroke-linecap="round" stroke-dasharray="3 26" opacity=".5"/>
      <path d="${d}" fill="none" stroke="#FFD3E0" stroke-width="12" stroke-linecap="round" opacity=".8" transform="translate(0 -13)"/></g>`;
  });
  // bola nutrisi menyerap: dari lilitan naik keluar
  let bolaSerap='';
  if(serap>0) for(let i=0;i<9;i++){
    const p=((t*.35+i/9)%1), bx=-140+i*36+Math.sin(i*7)*10, by=lp(60,-262,p);
    bolaSerap+=`<g opacity="${f1(serap*Math.sin(p*Math.PI))}">
      <circle cx="${f1(bx)}" cy="${f1(by)}" r="15" fill="#FFD66B" stroke="${OL}" stroke-width="5"/>
      <circle cx="${f1(bx-5)}" cy="${f1(by-5)}" r="4.5" fill="#FFFFFF"/></g>`;
  }
  const vili = o.vili?`<g transform="translate(272 -212)">
      <circle r="104" fill="#FBDCE6" stroke="${OL}" stroke-width="8"/>
      <clipPath id="${uid('vili')}"><circle r="98"/></clipPath>
      ${[-70,-36,0,36,70].map((xx,i)=>`<path d="M${xx-15} 96 C${xx-20} 20 ${xx-14} -30 ${xx} -${52+(i%2)*22} C${xx+14} -30 ${xx+20} 20 ${xx+15} 96Z"
        fill="${i%2?'#F7AEC2':P.usus}" stroke="${OL}" stroke-width="6"/>
        <path d="M${xx} 88 V-${34+(i%2)*20}" stroke="${P.darah}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="${xx}" cy="-${66+(i%2)*20}" r="11" fill="#FFD66B" stroke="${OL}" stroke-width="4"/>`).join('')}
      <path d="M-104 96 H104" stroke="${OL}" stroke-width="8"/></g>`:'';
  return grp(x,y,s,`
    <path d="M196 196 q40 26 26 66 q-6 20 -26 16 q-18 -4 -14 -30 q4 -30 -8 -44Z" fill="${P.ususBesar}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    ${ususBesar}
    <ellipse cx="4" cy="14" rx="182" ry="188" fill="#E86B8C"/>
    ${[-120,-40,50,130].map(xx=>`<path d="M${xx} -150 q26 90 0 190 M${xx} 40 q30 40 12 120" fill="none" stroke="${P.darah}" stroke-width="6" opacity=".5" stroke-linecap="round"/>`).join('')}
    ${halus}
    ${o.tangan===false?'':lengan(-246,-40,-1,mood==='senang'?'naik':'turun','#F7C3D6',t)+lengan(250,-52,1,mood==='senang'?'naik':'turun','#F7C3D6',t+1)}
    ${bolaSerap}${vili}
    ${mood==='capek'?keringat(-262,-190,1,t)+zigzag(238,120,1):''}
    ${mood==='senang'||mood==='lega'?sparkle(-268,-216,1)+sparkle(276,60,.8):''}
    <ellipse cx="2" cy="6" rx="128" ry="92" fill="#FBD0DC" opacity=".92"/>
    ${wajah(2,-6,1.08,mood,t,{gap:62,lid:'#F191B4',look:o.look})}
    ${o.label?penunjuk(214,-40,320,-120,'usus besar')+penunjuk(-110,150,-300,240,'usus halus','end'):''}
  `,o.rot||0);
}

// ---- KULIT potongan melintang (gaya v3, diperdalam): tumpukan
// sel mati berwajah, epidermis, dermis + serat kolagen, folikel
// rambut + kelenjar minyak, kelenjar keringat melingkar, pembuluh
// merah/biru, lemak. opts.selMati 0..1 (tebal tumpukan),
// opts.angkat 0..1 (sel mati terangkat beterbangan — babak peeling),
// opts.lembap 0..1 (tetes + kilau), opts.w:620 lebar blok.
function kulit(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const W=o.w||620, hw=W/2, id=uid('kulit');
  const tebal=cl(o.selMati??.8), angkat=cl(o.angkat||0), lembap=cl(o.lembap||0);
  const rng=(i,j)=>{ const v=Math.sin(i*149.3+j*271.9)*24634.63; return v-Math.floor(v); };
  // gelombang dermis
  let gel='';
  for(let r=0;r<4;r++){ const yy=6+r*46; let d=`M${-hw} ${yy}`;
    for(let i=0;i<10;i++) d+=` q${W/20} ${r%2?20:-20} ${W/10} 0`;
    gel+=`<path d="${d}" fill="none" stroke="${P.dermisGaris}" stroke-width="7" opacity=".55"/>`; }
  // serat kolagen: pita bergelombang krem menyilang
  let kol='';
  for(let i=0;i<7;i++){ const yy=-6+i*28, x0=-hw+30+(i%3)*60;
    kol+=`<path d="M${x0} ${yy+40} q60 -26 120 0 q60 26 120 0 q60 -26 120 0" fill="none"
      stroke="#FFE3C2" stroke-width="10" stroke-linecap="round" opacity=".8"/>
      <path d="M${x0} ${yy+40} q60 -26 120 0 q60 26 120 0 q60 -26 120 0" fill="none"
      stroke="#E8B98A" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 12" opacity=".8"/>`; }
  // lemak: lobulus kuning rapat
  let lemak='';
  for(let i=0;i<9;i++) for(let j=0;j<2;j++){
    const cx=-hw+42+i*(W-70)/8+(j?26:0), cy=218+j*52;
    lemak+=`<circle cx="${f1(cx)}" cy="${cy}" r="${40+rng(i,j)*10}" fill="${j?'#F8D894':P.lemak}" stroke="${P.lemakGaris}" stroke-width="6"/>
      <circle cx="${f1(cx+16)}" cy="${cy+10}" r="7" fill="#FFF6DF"/>`; }
  // folikel rambut kiri + kelenjar minyak
  const folikel=`<g>
    <path d="M-196 -236 C-176 -160 -188 -96 -176 -40" fill="none" stroke="${OL}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-196 -236 C-176 -160 -188 -96 -176 -40" fill="none" stroke="#5A4636" stroke-width="7" stroke-linecap="round"/>
    <path d="M-206 -44 C-214 40 -200 96 -178 138 C-160 170 -116 172 -104 138 C-88 92 -104 20 -128 -40Z"
      fill="#F7C3D6" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M-178 -40 C-172 40 -164 100 -150 146" fill="none" stroke="#3B2416" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="-148" cy="150" rx="34" ry="26" fill="#8A5A3B" stroke="${OL}" stroke-width="6"/>
    ${[[-96,26],[-72,58],[-102,72],[-66,14]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="24" fill="#F8D894" stroke="${OL}" stroke-width="6"/>
      <circle cx="${p[0]-6}" cy="${p[1]-6}" r="7" fill="#FFF6DF"/>`).join('')}
    <path d="M-118 44 L-142 30" stroke="${OL}" stroke-width="8" stroke-linecap="round"/></g>`;
  // kelenjar keringat kanan: saluran melingkar biru (ciri v3)
  const kelenjar=xx=>`<g>
    <path d="M${xx} -52 C${xx+34} 6 ${xx-30} 44 ${xx+8} 96" fill="none" stroke="${OL}" stroke-width="40" stroke-linecap="round"/>
    <path d="M${xx} -52 C${xx+34} 6 ${xx-30} 44 ${xx+8} 96" fill="none" stroke="#BFE6F5" stroke-width="29" stroke-linecap="round"/>
    ${[[0,128,34],[-38,152,28],[36,158,29],[2,178,26]].map(p=>`<circle cx="${xx+p[0]}" cy="${p[1]}" r="${p[2]}" fill="#CDEFFA" stroke="${OL}" stroke-width="6"/>
      <circle cx="${xx+p[0]}" cy="${p[1]}" r="${p[2]*.5}" fill="#8FD4F2"/>`).join('')}
    <ellipse cx="${xx}" cy="-56" rx="17" ry="9" fill="${OL}"/></g>`;
  // sel mati coklat berwajah menumpuk / terangkat
  let sel='';
  const lapis=Math.round(1+tebal*2.4);
  for(let r=0;r<lapis;r++) for(let i=0;i<11;i++){
    const cx0=-hw+34+i*(W-60)/10+(r%2?24:0), cy0=-86-r*40;
    const terbang = angkat>0 && rng(i,r+7)<angkat;
    const p = terbang? cl(angkat*1.3-rng(i,r)*.3) : 0;
    const cx=cx0+p*(rng(i,1)-.5)*260, cy=cy0-p*(150+rng(i,2)*170)+Math.sin(t*3+i)*3*p;
    const rr=27+rng(i,r)*7, rot=p*(rng(i,4)-.5)*160;
    sel+=`<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(rot)})" opacity="${1-p*.25}">
      <ellipse rx="${rr+6}" ry="${rr*.82}" fill="${r%2?'#96613C':P.selMati}" stroke="${OL}" stroke-width="6"/>
      <ellipse cx="-6" cy="-6" rx="${rr*.5}" ry="${rr*.3}" fill="#C08A5C" opacity=".8"/>
      ${terbang?`<circle cx="-9" cy="-2" r="6.5" fill="#FFF"/><circle cx="10" cy="-2" r="6.5" fill="#FFF"/>
        <circle cx="-9" cy="-2" r="3.2" fill="${OL}"/><circle cx="10" cy="-2" r="3.2" fill="${OL}"/>
        <ellipse cx="0" cy="12" rx="6" ry="8" fill="${OL}"/>`
      :`<path d="M-16 -6 l11 9 M-5 -6 l-11 9 M6 -6 l11 9 M17 -6 l-11 9" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>
        <path d="M-9 14 Q0 6 9 14" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`}</g>`;
  }
  return grp(x,y,s,`
    <clipPath id="${id}"><rect x="${-hw}" y="-64" width="${W}" height="356" rx="26"/></clipPath>
    <rect x="${-hw}" y="-64" width="${W}" height="356" rx="26" fill="${P.dermis}"/>
    <g clip-path="url(#${id})">
      ${gel}${kol}
      <path d="M${-hw} 186 Q0 160 ${hw} 186 L${hw} 300 L${-hw} 300Z" fill="#F2CE96"/>${lemak}
      <path d="M${-hw} 168 C-160 140 -60 186 40 162 C140 138 220 178 ${hw} 156" fill="none" stroke="${P.darah}" stroke-width="13" stroke-linecap="round"/>
      <path d="M${-hw} 190 C-150 166 -40 206 60 184 C150 164 230 198 ${hw} 180" fill="none" stroke="${P.vena}" stroke-width="11" stroke-linecap="round"/>
      ${[-210,-90,30,150,250].map(xx=>`<path d="M${xx} 168 q10 -44 -6 -76 M${xx+18} 172 q22 -34 8 -66" fill="none" stroke="${P.darah}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`).join('')}
      ${kelenjar(206)}${folikel}
      <path d="M${-hw} -64 L${hw} -64 L${hw} -18 ${Array.from({length:12},(_,i)=>`q${-W/24} 26 ${-W/12} 0`).join(' ')}Z" fill="${P.epi}"/>
      <path d="M${-hw} -18 ${Array.from({length:12},(_,i)=>`q${W/24} 26 ${W/12} 0`).join(' ')}" fill="none" stroke="${OL}" stroke-width="6"/>
      ${Array.from({length:16},(_,i)=>`<circle cx="${f1(-hw+24+i*(W-40)/15)}" cy="${-42+(i%2)*12}" r="8" fill="#C97E52"/>`).join('')}
    </g>
    <rect x="${-hw}" y="-64" width="${W}" height="356" rx="26" fill="none" stroke="${OL}" stroke-width="8"/>
    ${sel}
    ${lembap>0?`<g opacity="${lembap}">${[[-240,-120],[-60,-150],[130,-118],[252,-146]].map((p,i)=>keringat(p[0],p[1],1.1,t+i*.4)).join('')}
      ${sparkle(-150,-196,1,'#FFFFFF')}${sparkle(190,-206,.9,'#FFFFFF')}</g>`:''}
    ${o.wajah===false?'':`<ellipse cx="22" cy="76" rx="98" ry="72" fill="#FBD0DC" opacity=".94"/>
      ${wajah(22,64,.86,mood,t,{gap:56,lid:'#EE93B4',look:o.look})}`}
    ${o.label?penunjuk(-hw+70,-96,-hw-40,-196,'sel mati','end')+penunjuk(206,140,hw+30,60,'kelenjar keringat')+penunjuk(-148,150,-hw-30,238,'akar rambut','end'):''}
  `,o.rot||0);
}

// ---- MATA: bola mata, iris berserat, kelopak+bulu mata,
// pembuluh halus, saraf optik. mood menggerakkan kelopak & pupil.
// opts.kering 0..1 = urat merah makin banyak + kelopak berat.
function mata(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const id=uid('bola'), kering=cl(o.kering??(mood==='capek'?.8:0));
  const look=o.look||[0,0];
  const tutup = mood==='lega'?1 : mood==='capek'?.46 : ((t%3.3)<.12? .92 : 0);
  const pr = mood==='kaget'?26:40;
  const ix=look[0]*34, iy=look[1]*24+(mood==='capek'?14:0);
  let serat='';
  for(let i=0;i<36;i++){ const a=i*Math.PI/18, r1=pr+8, r2=82+((i*37)%14);
    serat+=`<path d="M${f1(Math.cos(a)*r1)} ${f1(Math.sin(a)*r1)} L${f1(Math.cos(a+.05)*r2)} ${f1(Math.sin(a+.05)*r2)}"
      stroke="${i%3?'#8A4E1F':'#D99A4E'}" stroke-width="${i%3?5:7}" stroke-linecap="round"/>`; }
  let urat='';
  const nUrat=Math.round(3+kering*7);
  for(let i=0;i<nUrat;i++){ const a=(i/nUrat)*Math.PI*2+.4, c=Math.cos(a), sn=Math.sin(a);
    if(Math.abs(c)<.35) continue;
    urat+=`<path d="M${f1(c*178)} ${f1(sn*168)} q${f1(-c*40)} ${f1(sn*16+10)} ${f1(-c*66)} ${f1(-sn*8)}
      M${f1(c*150)} ${f1(sn*150)} q${f1(-c*22)} ${f1(-22)} ${f1(-c*40)} ${f1(-34)}"
      fill="none" stroke="${P.darah}" stroke-width="${4+kering*3}" stroke-linecap="round" opacity="${.45+kering*.5}"/>`; }
  const kelopakY = lp(-196, 26, tutup);
  return grp(x,y+(o.napas===false?0:Math.sin(t*2.2+3)*6),s,`
    <path d="M150 30 C216 44 258 78 300 82 L306 140 C252 140 200 118 142 96Z" fill="${P.saraf}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M168 62 C222 76 258 100 300 104 M160 84 C210 102 250 120 298 126" fill="none" stroke="#D9A83C" stroke-width="7" stroke-linecap="round"/>
    ${o.kaki?kaki(-60,178,-1)+kaki(50,178,1):''}
    ${o.tangan===false?'':lengan(-178,60,-1,mood==='senang'?'naik':'turun','#F6C6A8',t)+lengan(178,44,1,mood==='capek'?'lemas':'turun','#F6C6A8',t+1)}
    <circle r="188" fill="#FFFFFF" stroke="${OL}" stroke-width="8"/>
    <clipPath id="${id}"><circle r="184"/></clipPath>
    <g clip-path="url(#${id})">
      <ellipse cx="0" cy="196" rx="200" ry="86" fill="#F2D7DE"/>
      ${urat}
      <g transform="translate(${f1(ix)} ${f1(iy)})">
        <circle r="98" fill="#5E3418" stroke="${OL}" stroke-width="7"/>
        <circle r="90" fill="#7A4520"/>${serat}
        <circle r="${pr+14}" fill="none" stroke="#3E2410" stroke-width="8" opacity=".8"/>
        <circle r="${pr}" fill="#1E0F0C"/>
        <circle cx="${-pr*.4}" cy="${-pr*.45}" r="${pr*.36}" fill="#FFFFFF"/>
        <circle cx="${pr*.45}" cy="${pr*.5}" r="${pr*.15}" fill="#FFFFFF" opacity=".9"/>
        <path d="M-84 -40 A92 92 0 0 1 -30 -86" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity=".55"/>
      </g>
      <path d="M-200 -210 L200 -210 L200 ${f1(kelopakY-46)} Q0 ${f1(kelopakY+58)} -200 ${f1(kelopakY-46)}Z" fill="${P.kulitMuda}"/>
      <path d="M-200 ${f1(kelopakY-46)} Q0 ${f1(kelopakY+58)} 200 ${f1(kelopakY-46)}" fill="none" stroke="${OL}" stroke-width="8"/>
      <path d="M-200 210 L200 210 L200 ${f1(196-tutup*120)} Q0 ${f1(150-tutup*116)} -200 ${f1(196-tutup*120)}Z" fill="${P.kulit}"/>
    </g>
    <circle r="188" fill="none" stroke="${OL}" stroke-width="8"/>
    ${[-146,-98,-46,10,66,122].map(xx=>{
      const tepi=-Math.sqrt(Math.max(0,188*188-xx*xx))+4;
      const yy=Math.max(tepi, kelopakY+40-Math.abs(xx)*.30);
      return `<path d="M${xx} ${f1(yy)} q${f1(xx*.14)} -26 ${f1(xx*.24)} -40" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>`; }).join('')}
    ${tutup>.08?`<path d="M-122 ${f1(kelopakY-58)} Q0 ${f1(kelopakY-96)} 122 ${f1(kelopakY-58)}" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round" opacity=".5"/>`:''}
    ${mood==='capek'?`<path d="M-96 206 Q0 238 96 206" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round" opacity=".5"/>${keringat(216,-120,1,t)}`:''}
    ${mood==='senang'||mood==='lega'?sparkle(-226,-170,1)+sparkle(232,-140,.85):''}
    ${mood==='kaget'?bintang(-238,-150,.9)+bintang(244,-180,.75,'#FFD66B',18):''}
    <ellipse cx="-128" cy="128" rx="30" ry="17" fill="#F2708F" opacity=".5"/>
    <ellipse cx="132" cy="128" rx="30" ry="17" fill="#F2708F" opacity=".5"/>
    ${mood==='kaget'?`<ellipse cx="2" cy="152" rx="18" ry="23" fill="#5E1F2A" stroke="${OL}" stroke-width="6"/>`
      : mood==='capek'?`<path d="M-24 162 Q2 142 28 162" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`
      : `<path d="M-30 140 Q2 176 34 140 Q2 154 -30 140Z" fill="#5E1F2A" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
         <path d="M-16 156 Q2 146 20 156 Q2 170 -16 156Z" fill="#F28BA8"/>`}
    ${o.label?penunjuk(ix+70,iy-60,250,-216,'iris')+penunjuk(268,108,330,196,'saraf optik'):''}
  `,o.rot||0);
}

// ---- SENDI LUTUT: tulang paha berbonggol, tulang rawan biru,
// meniskus (bantalan sendi) dua baji, ligamen silang, tulang
// kering + betis, tempurung lutut berwajah di depan, cairan sendi.
// opts.bantal 0..1 = tebal bantalan + lebar celah sendi
// (0 = tipis/bergesekan + bintang sakit, 1 = tebal empuk).
// opts.tekuk 0..1 = menekuk (paha miring) buat adegan naik tangga.
function lutut(x,y,s,t=0,mood='senang',o={}){
  mood=moodOf(mood);
  const b=cl(o.bantal??.8), tekuk=cl(o.tekuk||0);
  const celah=lp(6,42,b), tebalM=lp(12,38,b);
  const id=uid('lutut');
  // tulang paha (atas) — berputar di titik sendi saat menekuk
  const paha=`<g transform="rotate(${f1(-tekuk*26)} 20 ${f1(-celah)})">
    ${uni([pth(`M-58 -330 L74 -330 C84 -240 78 -180 96 -128 L-84 -128 C-70 -190 -66 -260 -58 -330Z`),
           circ(-52,-96,62), circ(66,-92,58), rrect(-92,-140,196,80,38)],P.tulang,OL,14)}
    <path d="M52 -330 C60 -240 56 -190 72 -140 L104 -140 C92 -200 88 -270 84 -330Z" fill="${P.tulangBayang}"/>
    <path d="M-6 -318 V-168" stroke="${P.tulangGaris}" stroke-width="26" stroke-linecap="round" opacity=".55"/>
    <path d="M-6 -318 V-168" stroke="#E8896B" stroke-width="13" stroke-linecap="round" opacity=".8"/>
    ${[[-52,-96],[66,-92]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="30" fill="none" stroke="${P.tulangGaris}" stroke-width="6"/>
      <circle cx="${c[0]}" cy="${c[1]}" r="11" fill="${P.tulangBayang}"/>`).join('')}
    <path d="M-112 -74 C-104 -30 -58 ${f1(-celah-6)} -18 ${f1(-celah-16)} C6 ${f1(-celah-24)} 22 ${f1(-celah-24)} 44 ${f1(-celah-14)}
      C86 ${f1(-celah-4)} 118 -34 122 -70 C96 -44 60 -34 20 -38 C-30 -42 -82 -46 -112 -74Z"
      fill="${P.rawan}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M-88 -58 Q0 -30 96 -54" fill="none" stroke="#CDEFFA" stroke-width="9" stroke-linecap="round"/>
  </g>`;
  // tulang kering + betis (bawah)
  const kering2=`
    ${uni([pth(`M-52 330 L66 330 C60 250 66 190 84 132 L-78 132 C-64 200 -58 268 -52 330Z`),
           rrect(-104,52,222,92,40), circ(-72,84,44), circ(86,84,42)],P.tulang,OL,14)}
    <path d="M44 330 C40 250 48 190 62 140 L92 140 C80 210 76 275 74 330Z" fill="${P.tulangBayang}"/>
    <path d="M2 322 V168" stroke="${P.tulangGaris}" stroke-width="24" stroke-linecap="round" opacity=".55"/>
    <path d="M2 322 V168" stroke="#E8896B" stroke-width="12" stroke-linecap="round" opacity=".8"/>
    ${uni([circ(168,128,40),pth('M146 150 L192 150 L186 330 L152 330Z')],P.tulang,OL,12)}
    <circle cx="168" cy="128" r="16" fill="${P.tulangBayang}"/>
    <path d="M-100 66 C-60 44 60 44 112 66 C70 82 -58 82 -100 66Z" fill="${P.rawan}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  // meniskus: dua baji teal, tebal mengikuti opts.bantal
  const meniskus=side=>`<path d="M${side*118} ${f1(58-tebalM)} C${side*126} ${f1(30-tebalM)} ${side*104} ${f1(8-tebalM*.4)} ${side*70} ${f1(16-tebalM*.2)}
      C${side*40} 22 ${side*22} 34 ${side*18} 46 C${side*46} 62 ${side*96} 68 ${side*118} ${f1(58-tebalM+18)}Z"
      fill="${b<.35?'#C86A5E':'#2E8FA8'}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M${side*104} ${f1(44-tebalM*.6)} Q${side*66} 30 ${side*34} 44" fill="none" stroke="#BFE6F5" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
  // ligamen silang + samping
  const ligamen=`
    <path d="M-16 ${f1(-celah-8)} L44 58" stroke="${OL}" stroke-width="30" stroke-linecap="round"/>
    <path d="M-16 ${f1(-celah-8)} L44 58" stroke="#F2C9A0" stroke-width="20" stroke-linecap="round"/>
    <path d="M48 ${f1(-celah-6)} L-22 60" stroke="${OL}" stroke-width="30" stroke-linecap="round"/>
    <path d="M48 ${f1(-celah-6)} L-22 60" stroke="#E8A878" stroke-width="20" stroke-linecap="round"/>
    <path d="M48 ${f1(-celah-6)} L-22 60" stroke="#C97E52" stroke-width="20" stroke-linecap="round" stroke-dasharray="4 13"/>
    <path d="M126 -96 C142 -20 140 60 160 118" fill="none" stroke="${OL}" stroke-width="26" stroke-linecap="round"/>
    <path d="M126 -96 C142 -20 140 60 160 118" fill="none" stroke="#F2C9A0" stroke-width="17" stroke-linecap="round"/>
    <path d="M126 -96 C142 -20 140 60 160 118" fill="none" stroke="#C97E52" stroke-width="17" stroke-linecap="round" stroke-dasharray="3 18" opacity=".6"/>`;
  // tempurung lutut berwajah di depan-kiri + tendon paha
  const tempurung=`<g transform="translate(${f1(-146-tekuk*14)} ${f1(-6+tekuk*22)}) rotate(${-8-tekuk*10})">
    <path d="M-6 -80 C16 -128 44 -162 82 -184" fill="none" stroke="${OL}" stroke-width="46" stroke-linecap="round"/>
    <path d="M-6 -80 C16 -128 44 -162 82 -184" fill="none" stroke="#FBEED6" stroke-width="35" stroke-linecap="round"/>
    <path d="M34 -146 C54 -168 72 -180 92 -190" fill="none" stroke="${P.otot}" stroke-width="38" stroke-linecap="round"/>
    <path d="M34 -146 C54 -168 72 -180 92 -190" fill="none" stroke="${P.ototGaris}" stroke-width="38" stroke-linecap="round" stroke-dasharray="4 16" opacity=".7"/>
    <path d="M-2 -84 C18 -124 40 -152 66 -170" fill="none" stroke="${P.tulangGaris}" stroke-width="6" stroke-linecap="round"/>
    <path d="M6 84 C22 140 52 178 88 198" fill="none" stroke="${OL}" stroke-width="30" stroke-linecap="round"/>
    <path d="M6 84 C22 140 52 178 88 198" fill="none" stroke="#FBEED6" stroke-width="20" stroke-linecap="round"/>
    <path d="M0 -96 C58 -96 88 -48 82 6 C76 62 40 104 2 108 C-38 104 -76 58 -82 2 C-88 -50 -58 -96 0 -96Z"
      fill="${P.tulang}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M34 -88 C72 -60 84 -6 70 52 C60 92 30 108 6 108 C40 60 46 -20 34 -88Z" fill="${P.tulangBayang}"/>
    <path d="M-52 -52 Q0 -74 50 -50" fill="none" stroke="${P.tulangGaris}" stroke-width="7" stroke-linecap="round"/>
    ${gloss(-38,-66,24,11,-32,.95)}
    ${wajah(-4,2,.92,mood,t,{gap:44,r:.92,lid:'#F0D9B4',look:o.look})}
  </g>`;
  const cairan = b>.4? [ [-40,6],[30,-6],[86,14],[-84,20] ].map((p,i)=>
    `<g transform="translate(${p[0]} ${f1(p[1]+Math.sin(t*2.6+i*1.7)*5)})">
      <path d="M0 -17 C10 -2 13 5 13 12 A13 13 0 1 1 -13 12 C-13 5 -10 -2 0 -17Z" fill="#8FD4F2" stroke="${OL}" stroke-width="4"/>
      <circle cx="-4" cy="9" r="3.4" fill="#FFFFFF"/></g>`).join('') : '';
  return grp(x,y,s,`
    <ellipse cx="16" cy="6" rx="196" ry="150" fill="#F6B9CE" opacity=".85"/>
    <ellipse cx="16" cy="6" rx="196" ry="150" fill="none" stroke="${P.otakGaris}" stroke-width="7" stroke-dasharray="16 13"/>
    ${kering2}${ligamen}${meniskus(-1)}${meniskus(1)}${paha}${cairan}${tempurung}
    ${b<.35?bintang(150,-30,1)+bintang(-40,-64,.8,'#FF8A5C',16)+zigzag(196,60,1.1)+keringat(-252,-150,1,t):''}
    ${b>=.7&&(mood==='senang'||mood==='lega')?sparkle(216,-120,1)+sparkle(-262,-210,.85):''}
    ${o.label?penunjuk(86,30,268,-40,'bantalan sendi')+penunjuk(10,24,282,86,'ligamen silang')+penunjuk(-158,-6,-300,150,'tempurung','end'):''}
  `,o.rot||0);
}

// ---- LEHER + TULANG BELAKANG LEHER + OTOT BAHU (pahlawan ProdukContoh)
// Kepala nenek tampak samping dengan JENDELA POTONGAN di leher:
// 7 ruas leher bertumpuk mengikuti lengkung alami, bantalan ruas
// biru di antaranya, saraf tulang belakang kuning + cabang saraf,
// tenggorokan bercincin di depan, otot leher depan, otot bahu
// (trapezius) merah berserat ke bahu, tulang selangka + bonggol
// lengan. Ruas tengah berwajah (maskot organnya).
// opts.bengkok 0..1 : 0 lengkung alami sejajar, 1 kepala terdorong
//   ke depan, bantalan depan terjepit tipis, bintang sakit muncul.
//   Animasikan 0->1 / 1->0 buat "bantal kempes -> lekukan ketopang".
// opts.kacamata (default true), opts.sanggul (true), opts.label,
// opts.wajahRuas (true), opts.garis:true = garis lurus kepala-punggung.
function leher(x,y,s,t=0,mood='lega',o={}){
  mood=moodOf(mood);
  const bk=cl(o.bengkok||0), id=uid('leher'), id2=uid('jendela');
  const kepalaGeser=-bk*46, kepalaPutar=-bk*13;
  // siluet kulit: kepala + leher + dada + bahu (menghadap kiri)
  const siluet=`M-86 -116 C-78 -60 -80 34 -98 96
    C-134 156 -168 200 -178 306 L292 306
    C286 206 252 132 178 84 C128 50 92 -6 84 -116
    C40 -146 -44 -146 -86 -116Z`;
  const siluetKepala=`M-118 -338 C-172 -316 -192 -262 -186 -224
    C-206 -200 -216 -182 -208 -168 C-202 -158 -188 -158 -182 -162
    C-190 -146 -186 -136 -176 -132 C-184 -114 -168 -96 -140 -94
    C-104 -92 -90 -108 -76 -88 C-40 -64 34 -66 80 -100
    C122 -150 132 -252 86 -314 C38 -372 -66 -374 -118 -338Z`;
  // posisi 7 ruas: lengkung alami (cembung ke depan) -> terdorong
  const ruas=[];
  for(let i=0;i<7;i++){
    const p=i/6;
    const alami = 26-Math.sin(p*Math.PI)*30;                 // lordosis
    const dorong = 26-Math.sin(p*Math.PI)*6-(1-p)*(1-p)*74; // atas maju
    ruas.push({x:lp(alami,dorong,bk), y:-104+i*53, rot:lp((p-.5)*10,(p-.5)*10-(1-p)*22,bk), p});
  }
  const sarafJalur = ruas.map(r=>[r.x+66,r.y]);
  const saraf=`<path d="M${sarafJalur[0][0]+6} -196 L${sarafJalur.map(p=>p.map(f1).join(' ')).join(' L')} L${f1(sarafJalur[6][0]+10)} 300"
      fill="none" stroke="${OL}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${sarafJalur[0][0]+6} -196 L${sarafJalur.map(p=>p.map(f1).join(' ')).join(' L')} L${f1(sarafJalur[6][0]+10)} 300"
      fill="none" stroke="${P.saraf}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${sarafJalur[0][0]+6} -196 L${sarafJalur.map(p=>p.map(f1).join(' ')).join(' L')} L${f1(sarafJalur[6][0]+10)} 300"
      fill="none" stroke="#D9A83C" stroke-width="27" stroke-linecap="round" stroke-dasharray="4 22" opacity=".7"/>
    ${ruas.slice(1,6).map(r=>`<path d="M${f1(r.x+72)} ${r.y+16} q52 6 78 38 M${f1(r.x+70)} ${r.y+22} q38 22 48 56"
      fill="none" stroke="${P.saraf}" stroke-width="9" stroke-linecap="round"/>`).join('')}`;
  // satu ruas: badan ruas + tonjolan belakang + tonjolan samping
  function satuRuas(r,i){
    const w=94-i*1.5, h=37;
    return `<g transform="translate(${f1(r.x)} ${r.y}) rotate(${f1(r.rot)})">
      <path d="M46 -10 L${92+(i>4?14:0)} ${10+i*3} L88 ${36+i*3} L42 16Z" fill="${P.tulang}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="${90+(i>4?14:0)}" cy="${23+i*3}" r="14" fill="${P.tulang}" stroke="${OL}" stroke-width="6"/>
      ${uni([rrect(-w/2,-h/2,w,h,15), circ(44,-14,17), circ(44,15,16), rrect(28,-20,34,40,14)],P.tulang,OL,12)}
      <path d="M${-w/2+6} 8 Q0 20 ${w/2-4} 6 L${w/2-4} 18 Q0 26 ${-w/2+6} 18Z" fill="${P.tulangBayang}"/>
      <ellipse cx="-8" cy="-2" rx="26" ry="11" fill="#F6E3C2"/>
      ${[-30,-10,10,28].map(xx=>`<circle cx="${xx}" cy="${(xx%20)?-6:4}" r="4.6" fill="${P.tulangGaris}"/>`).join('')}
      <path d="M${-w/2+10} ${-h/2+5} H${w/2-16}" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
    </g>`;
  }
  // bantalan ruas: baji biru; saat bengkok sisi depan terjepit
  let bantalan='';
  for(let i=0;i<6;i++){
    const a=ruas[i], b2=ruas[i+1], cx=(a.x+b2.x)/2-4, cy=(a.y+b2.y)/2+2;
    const jepit=bk*(1-i/7);
    const hDepan=lp(15,4,jepit), hBelakang=lp(15,20,jepit);
    bantalan+=`<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1((a.rot+b2.rot)/2)})">
      <path d="M-44 ${f1(-hDepan/2)} L40 ${f1(-hBelakang/2)} Q50 0 40 ${f1(hBelakang/2)} L-44 ${f1(hDepan/2)} Q-54 0 -44 ${f1(-hDepan/2)}Z"
        fill="${jepit>.55?'#E8896B':P.rawan}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
      <ellipse cx="-2" cy="0" rx="20" ry="${f1(Math.max(3,lp(6,3,jepit)))}" fill="#CDEFFA"/></g>`;
  }
  // tenggorokan bercincin + kelenjar tiroid
  let cincin='';
  for(let i=0;i<9;i++){ const yy=-64+i*30, xx=-62-Math.sin(i/8*Math.PI)*8-bk*(1-i/9)*26;
    cincin+=`<rect x="${f1(xx-24)}" y="${yy}" width="48" height="17" rx="8.5" fill="#F2C9A0" stroke="${OL}" stroke-width="5"/>`; }
  const tenggorokan=`<path d="M${-62-bk*26} -96 C-74 10 -70 110 -58 210" fill="none" stroke="#D9577C" stroke-width="34" stroke-linecap="round"/>
    ${cincin}
    <path d="M-104 66 C-128 96 -122 148 -96 162 C-72 172 -58 140 -64 104 C-68 74 -86 50 -104 66Z" fill="#B45A8C" stroke="${OL}" stroke-width="6"/>
    <circle cx="-94" cy="108" r="8" fill="#D98AB4"/><circle cx="-82" cy="136" r="6" fill="#D98AB4"/>`;
  // otot bahu trapezius berserat + otot leher depan
  let seratBahu='';
  for(let i=0;i<8;i++){ const p=i/7;
    seratBahu+=`<path d="M${f1(lp(96,150,p))} ${f1(lp(-120,190,p))} Q${f1(lp(170,232,p))} ${f1(lp(-40,210,p))} ${f1(lp(238,282,p))} ${f1(lp(60,232,p))}"
      fill="none" stroke="${i%2?P.ototGaris:P.ototMuda}" stroke-width="${i%2?8:6}" stroke-linecap="round" opacity=".85"/>`; }
  const ototBahu=`<path d="M84 -138 C130 -60 176 6 244 52 C286 82 300 150 296 306 L150 306
      C168 200 150 60 112 -40 C96 -82 84 -112 84 -138Z" fill="${P.otot}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    ${seratBahu}
    <path d="M${6-bk*30} -132 C-16 -50 -34 60 -66 176 L-24 192 C6 80 26 -30 40 -118Z"
      fill="${P.otot}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    ${[0,1,2,3].map(i=>`<path d="M${18-bk*30-i*4} ${-116+i*8} C${-2-i*5} -20 ${-18-i*5} 80 ${-46+i*6} 176"
      fill="none" stroke="${i%2?P.ototGaris:P.ototMuda}" stroke-width="6" stroke-linecap="round" opacity=".85"/>`).join('')}`;
  const tulangBahu=`
    <path d="M-72 246 C-14 224 64 226 132 244" fill="none" stroke="${OL}" stroke-width="24" stroke-linecap="round"/>
    <path d="M-72 246 C-14 224 64 226 132 244" fill="none" stroke="${P.tulang}" stroke-width="15" stroke-linecap="round"/>
    <circle cx="-74" cy="247" r="14" fill="${P.tulang}" stroke="${OL}" stroke-width="6"/>
    ${uni([circ(216,238,52),pth('M186 268 L250 268 L258 330 L180 330Z')],P.tulang,OL,12)}
    <circle cx="216" cy="238" r="26" fill="none" stroke="${P.tulangGaris}" stroke-width="6"/>
    <path d="M128 206 C168 182 216 180 252 200 L244 226 C206 208 164 210 134 228Z" fill="${P.tulang}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  // jendela potongan: bidang jaringan pink di dalam siluet
  const jendela=`M-118 -60 C-96 -128 -20 -158 44 -146 C120 -132 158 -66 210 -6
    C262 54 292 120 292 306 L-178 306 C-172 210 -150 150 -128 96 C-108 46 -130 4 -118 -60Z`;
  const sakit = bk>.35?`<g opacity="${cl((bk-.3)*1.6)}">
      ${bintang(ruas[2].x-96,ruas[2].y+8,1)}${bintang(ruas[4].x+196,ruas[4].y-16,.85,'#FF8A5C',14)}
      ${zigzag(238,-40,1.1)}${keringat(-262,-286,1.1,t)}</g>`:'';
  const mataProfil = mood==='lega'
    ? `<path d="M-152 -222 Q-130 -204 -108 -222" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`
    : `<ellipse cx="-130" cy="-222" rx="21" ry="${mood==='capek'?15:24}" fill="#FFFFFF" stroke="${OL}" stroke-width="6"/>
       <circle cx="${-138+(o.look?o.look[0]*6:0)}" cy="${mood==='capek'?-214:-220}" r="${mood==='kaget'?8:11}" fill="#2B1410"/>
       <circle cx="-142" cy="-228" r="4" fill="#FFFFFF"/>
       ${mood==='capek'?`<path d="M-152 -196 Q-130 -186 -108 -196" fill="none" stroke="${OL}" stroke-width="5" opacity=".5"/>`:''}`;
  const kepala=`<g transform="translate(${f1(kepalaGeser)} 0) rotate(${f1(kepalaPutar)} -10 -96)">
    <path d="${siluetKepala}" fill="${P.kulitMuda}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M52 -360 C104 -320 126 -230 96 -150 C86 -122 84 -108 80 -100 C40 -66 -6 -62 -40 -72 C30 -110 52 -240 52 -360Z" fill="${P.kulit}" opacity=".65"/>
    ${o.sanggul===false?'':`<circle cx="96" cy="-322" r="46" fill="#8D8578" stroke="${OL}" stroke-width="7"/>
      <path d="M62 -344 q34 -22 68 2 M58 -314 q38 -18 76 4" fill="none" stroke="#655D4F" stroke-width="7" stroke-linecap="round"/>
      <circle cx="96" cy="-322" r="11" fill="${P.emas}" stroke="${OL}" stroke-width="5"/>`}
    <path d="M-168 -268 C-176 -344 -104 -392 -22 -386 C62 -380 118 -326 116 -252
      C114 -196 92 -152 66 -128 C76 -190 66 -252 26 -288 C-30 -336 -122 -330 -168 -268Z"
      fill="#9A9184" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
    ${[-330,-300,-268].map((yy,i)=>`<path d="M${-140+i*16} ${yy} C-70 ${yy-34} 30 ${yy-30} 88 ${yy+16}" fill="none" stroke="#7A7264" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <path d="M-6 -238 C22 -246 36 -218 28 -188 C22 -162 -4 -150 -18 -168 C-32 -186 -30 -230 -6 -238Z"
      fill="${P.kulit}" stroke="${OL}" stroke-width="6"/>
    <path d="M2 -220 q14 8 6 26 q-6 14 -18 10" fill="none" stroke="#B96A44" stroke-width="6" stroke-linecap="round"/>
    <circle cx="2" cy="-156" r="9" fill="${P.emas}" stroke="${OL}" stroke-width="4"/>
    ${mataProfil}
    <path d="${mood==='capek'?'M-158 -262 L-104 -276':'M-160 -268 Q-130 -284 -102 -270'}" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>
    ${o.kacamata===false?'':`<circle cx="-130" cy="-220" r="40" fill="#FFFFFF" opacity=".16"/>
      <circle cx="-130" cy="-220" r="40" fill="none" stroke="#4A2E1B" stroke-width="7"/>
      <path d="M-92 -232 L-6 -226" stroke="#4A2E1B" stroke-width="7" stroke-linecap="round"/>`}
    <ellipse cx="-116" cy="-166" rx="26" ry="15" fill="#F2708F" opacity=".5"/>
    ${mood==='capek'?`<path d="M-182 -118 Q-162 -132 -144 -120" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`
      : mood==='kaget'?`<ellipse cx="-168" cy="-122" rx="12" ry="16" fill="#5E1F2A" stroke="${OL}" stroke-width="5"/>`
      : `<path d="M-184 -128 Q-162 -106 -138 -118" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`}
    <path d="M-150 -92 q22 10 44 2 M-96 -196 q10 26 2 48" fill="none" stroke="#B96A44" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  </g>`;
  return grp(x,y,s,`
    <path d="${siluet}" fill="${P.kulitMuda}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${siluet}"/></clipPath>
    <g clip-path="url(#${id})">
      <path d="M120 -400 C170 -200 190 60 292 306 L340 306 L340 -400Z" fill="${P.kulit}"/>
      <clipPath id="${id2}"><path d="${jendela}"/></clipPath>
      <path d="${jendela}" fill="#F6B9CE"/>
      <g clip-path="url(#${id2})">
        ${[[-60,20],[60,250],[220,290],[-120,240]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="66" fill="#F191B4" opacity=".6"/>`).join('')}
        ${ototBahu}${saraf}${tenggorokan}${bantalan}
        ${ruas.map(satuRuas).join('')}
        ${tulangBahu}
      </g>
      <path d="${jendela}" fill="none" stroke="${OL}" stroke-width="7" stroke-dasharray="18 12"/>
    </g>
    ${kepala}
    ${o.wajahRuas===false?'':`<g transform="translate(${f1(ruas[3].x-6)} ${ruas[3].y})">
        <ellipse rx="52" ry="34" fill="#FFF6DF" opacity=".96"/>
        ${wajah(0,-8,.52,mood,t,{gap:40,r:.9,lid:'#F0D9B4',pipi:true})}</g>`}
    ${o.garis?`<path d="M${f1(-190+kepalaGeser)} -180 L${f1(ruas[6].x+150)} 296" stroke="${bk>.35?P.merah:'#1B7A6E'}" stroke-width="9" stroke-dasharray="20 14" stroke-linecap="round" opacity=".9"/>
      <circle cx="${f1(-190+kepalaGeser)}" cy="-180" r="13" fill="#FFD66B" stroke="${OL}" stroke-width="6"/>
      <circle cx="${f1(ruas[6].x+150)}" cy="296" r="13" fill="#FFD66B" stroke="${OL}" stroke-width="6"/>`:''}
    ${sakit}
    ${bk<=.35&&(mood==='lega'||mood==='senang')?sparkle(268,-96,1)+sparkle(-230,-300,.85):''}
    ${o.label?penunjuk(ruas[1].x-30,ruas[1].y,-196,-196,'7 ruas leher','end')
      +penunjuk(ruas[4].x-34,ruas[4].y+28,-200,178,'bantalan ruas','end')
      +penunjuk(214,72,286,-6,'otot bahu')
      +penunjuk(ruas[5].x+70,ruas[5].y+6,292,252,'saraf'):''}
  `,o.rot||0);
}

// ============================================================
// ALAT CERITA: dunia organ, zoom lingkaran, jalur kandungan,
// bola nutrisi, tabung, matahari D3
// ============================================================

// latar dunia dalam tubuh (v2/v4): pink + gelombang jaringan
// berjalan pelan + sel melayang + lantai pink muda.
// o: {w:1080,h:1920, lantai:1330, gelap:false}
function duniaOrgan(t=0,o={}){
  const W=o.w||1080, H=o.h||1920, lantai=o.lantai??1330;
  const dasar=o.gelap?'#2A1650':P.pinkDunia, garis=o.gelap?'#4A2E7A':P.pinkGelap;
  let gel='';
  for(let r=0;r<9;r++){ const yy=140+r*170, geser=((t*22+r*60)%240)-240;
    let d=`M${geser-240} ${yy}`;
    for(let i=0;i<9;i++) d+=` q60 ${r%2?34:-34} 120 0 q60 ${r%2?-34:34} 120 0`;
    gel+=`<path d="${d}" fill="none" stroke="${garis}" stroke-width="13" opacity="${o.gelap?.7:.55}"/>`; }
  let sel='';
  for(let i=0;i<16;i++){
    const cx=((i*263)%W), cy=((i*397)%(lantai-160))+90+Math.sin(t*1.3+i*2)*18, r=18+(i*29)%34;
    sel+=`<g opacity="${o.gelap?.5:.65}"><circle cx="${cx}" cy="${f1(cy)}" r="${r}" fill="${o.gelap?'#5A3E96':'#F6A8C0'}"/>
      <circle cx="${cx+r*.25}" cy="${f1(cy+r*.15)}" r="${r*.42}" fill="${o.gelap?'#7A5CC0':'#EE7FA0'}"/></g>`;
  }
  return `<rect width="${W}" height="${H}" fill="${dasar}"/>${gel}${sel}
    ${lantai<H?`<rect y="${lantai}" width="${W}" height="${H-lantai}" fill="${o.gelap?'#1E0F3E':P.pinkLantai}"/>
    <path d="M0 ${lantai} H${W}" stroke="${OL}" stroke-width="7" opacity=".7"/>
    <rect y="${lantai+210}" width="${W}" height="70" fill="${o.gelap?'#170B30':P.pinkGelap}" opacity=".8"/>`:''}`;
}

// ZOOM LINGKARAN kaca pembesar — ciri khas skill11.
// inner = SVG organ yang digambar berpusat di (0,0).
// Animasikan r dari kecil (di badan karakter) ke besar (scene
// penuh) lalu balik: itu persis gerak zoom contoh v3/v4.
// o: {gagang:true, latar:'#FBDCE6', bingkai:'#C98A2E', kilau:true,
//     skalaIsi:1, geserIsi:[0,0]}
function zoomLingkaran(cx,cy,r,inner,o={}){
  if(r<=4) return '';
  const id=uid('zoom'), bingkai=o.bingkai||'#C98A2E';
  let gel='';
  for(let i=-3;i<=3;i++){ let d=`M${-r-60} ${i*r/3.4}`;
    for(let j=0;j<8;j++) d+=` q${r/7} ${i%2?22:-22} ${r/3.5} 0`;
    gel+=`<path d="${d}" fill="none" stroke="${P.pinkGelap}" stroke-width="10" opacity=".4"/>`; }
  return `<g transform="translate(${f1(cx)} ${f1(cy)})">
    <circle cy="${f1(r*.045+10)}" r="${r}" fill="#00000030"/>
    ${o.gagang===false?'':`<g transform="rotate(42)">
      <rect x="-26" y="${f1(r-16)}" width="52" height="${f1(Math.min(260,r*.85))}" rx="26" fill="#7A3B16" stroke="${OL}" stroke-width="7"/>
      <rect x="-26" y="${f1(r-16)}" width="20" height="${f1(Math.min(260,r*.85))}" rx="10" fill="#9A5A28"/>
      <rect x="-34" y="${f1(r-34)}" width="68" height="44" rx="14" fill="${bingkai}" stroke="${OL}" stroke-width="7"/></g>`}
    <clipPath id="${id}"><circle r="${r}"/></clipPath>
    <circle r="${r}" fill="${o.latar||'#FBDCE6'}"/>
    <g clip-path="url(#${id})">${o.gelombang===false?'':gel}
      <g transform="translate(${(o.geserIsi||[0,0])[0]} ${(o.geserIsi||[0,0])[1]}) scale(${o.skalaIsi||1})">${inner}</g>
      ${o.kilau===false?'':`<path d="M${f1(-r*.72)} ${f1(-r*.30)} A${f1(r*.82)} ${f1(r*.82)} 0 0 1 ${f1(-r*.18)} ${f1(-r*.80)}"
          fill="none" stroke="#FFFFFF" stroke-width="${f1(Math.max(10,r*.07))}" stroke-linecap="round" opacity=".75"/>
        <path d="M${f1(-r*.80)} ${f1(-r*.02)} A${f1(r*.82)} ${f1(r*.82)} 0 0 1 ${f1(-r*.76)} ${f1(-r*.20)}"
          fill="none" stroke="#FFFFFF" stroke-width="${f1(Math.max(7,r*.045))}" stroke-linecap="round" opacity=".6"/>`}
    </g>
    <circle r="${r}" fill="none" stroke="${OL}" stroke-width="${f1(Math.max(7,r*.055))}"/>
    <circle r="${f1(r+Math.max(9,r*.05))}" fill="none" stroke="${bingkai}" stroke-width="${f1(Math.max(10,r*.075))}"/>
    <circle r="${f1(r+Math.max(20,r*.11))}" fill="none" stroke="${OL}" stroke-width="6"/>
    ${Array.from({length:8},(_,i)=>{ const a=i*Math.PI/4+.4, rr=r+Math.max(9,r*.05);
      return `<circle cx="${f1(Math.cos(a)*rr)}" cy="${f1(Math.sin(a)*rr)}" r="${f1(Math.max(5,r*.026))}" fill="#FFE3A8" stroke="${OL}" stroke-width="3.5"/>`; }).join('')}
  </g>`;
}

// bola kandungan berwajah (kalsium putih/merah v4, D3 kuning, dst)
function bolaNutrisi(x,y,r=34,warna='#FFD66B',teks='',t=0,mood='senang',o={}){
  const bob=o.diam?0:Math.sin(t*3.4+x*.01)*5;
  return grp(x,y+bob,1,`
    <circle r="${r}" fill="${warna}" stroke="${OL}" stroke-width="6"/>
    <path d="M${-r} ${r*.36} Q0 ${r*.72} ${r} ${r*.3} A${r} ${r} 0 0 1 ${-r} ${r*.36}Z" fill="#00000018"/>
    ${gloss(-r*.42,-r*.52,r*.34,r*.15,-28,.9)}
    ${o.wajah===false?'':wajah(0,-r*.08,r/62,mood,t,{gap:34,r:.82,lid:warna,pipi:false,alis:false})}
    ${teks?txt(0,r+34,teks,30,P.coklat,800,'middle',`stroke="#FFF6DF" stroke-width="8" paint-order="stroke" stroke-linejoin="round"`):''}`);
}

// JALUR KANDUNGAN: selang / garis putus / pembuluh darah dari
// sumber (tabung, usus, produk) ke organ tujuan, bola nutrisi
// mengalir di dalamnya. o: {jenis:'selang'|'putus'|'darah',
// warna:'#FFD66B', lengkung:180 (tegak lurus jalur, + / -),
// gambar:0..1 (garis tergambar), bola:5, teksBola:'Ca',
// kecepatan:.28, panah:true}
function jalurKandungan(x1,y1,x2,y2,t=0,o={}){
  const jenis=o.jenis||'selang', warna=o.warna||'#FFD66B';
  const mx=(x1+x2)/2, my=(y1+y2)/2, dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy)||1;
  const lengkung=o.lengkung??170;
  const cx=o.cx??(mx-dy/d*lengkung), cy=o.cy??(my+dx/d*lengkung);
  const g=cl(o.gambar??1);
  const titik=p=>[ (1-p)*(1-p)*x1+2*(1-p)*p*cx+p*p*x2, (1-p)*(1-p)*y1+2*(1-p)*p*cy+p*p*y2 ];
  // potongan kurva sampai g (efek digambar)
  let dJalur=`M${x1} ${y1}`;
  const langkah=Math.max(2,Math.round(g*36));
  for(let i=1;i<=langkah;i++){ const p=titik(g*i/langkah); dJalur+=` L${f1(p[0])} ${f1(p[1])}`; }
  const ujung=titik(g);
  let badan='';
  if(jenis==='putus'){
    badan=`<path d="${dJalur}" fill="none" stroke="${OL}" stroke-width="17" stroke-linecap="round" stroke-dasharray="4 34"/>
           <path d="${dJalur}" fill="none" stroke="${warna}" stroke-width="11" stroke-linecap="round" stroke-dasharray="4 34"/>`;
  } else if(jenis==='darah'){
    badan=`<path d="${dJalur}" fill="none" stroke="${OL}" stroke-width="52" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="#C93A4A" stroke-width="42" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="#8E1F30" stroke-width="26" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="#F28BA8" stroke-width="42" stroke-linecap="round" stroke-dasharray="3 46" opacity=".7"/>`;
  } else {
    badan=`<path d="${dJalur}" fill="none" stroke="${OL}" stroke-width="38" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="#FFF6DF" stroke-width="29" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="${warna}" stroke-width="19" stroke-linecap="round"/>
           <path d="${dJalur}" fill="none" stroke="#FFFFFF" stroke-width="19" stroke-linecap="round" stroke-dasharray="4 40" opacity=".75"/>`;
  }
  let bola='';
  const n=o.bola??5;
  if(g>.55) for(let i=0;i<n;i++){
    const p=((t*(o.kecepatan??.26)+i/n)%1)*g, q=titik(p);
    bola+= jenis==='darah'
      ? `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${i*37})">
          <ellipse rx="19" ry="13" fill="#E84A5A" stroke="${OL}" stroke-width="4"/>
          <ellipse rx="9" ry="6" fill="#B3243F"/></g>
         ${bolaNutrisi(q[0]+6,q[1]-4,15,warna,'',t+i,'senang',{wajah:false,diam:true})}`
      : bolaNutrisi(q[0],q[1],o.rBola||21,warna,'',t+i*1.3,'senang',{diam:true});
  }
  const sebelum=titik(Math.max(0,g-.04));
  const sudut=Math.atan2(ujung[1]-sebelum[1],ujung[0]-sebelum[0])*180/Math.PI;
  return `${badan}${bola}
    <circle cx="${x1}" cy="${y1}" r="${jenis==='putus'?14:24}" fill="${warna}" stroke="${OL}" stroke-width="6"/>
    ${o.panah===false||g<.98?'':`<g transform="translate(${f1(ujung[0])} ${f1(ujung[1])}) rotate(${f1(sudut)})">
      <path d="M38 0 L-14 -30 L-2 0 L-14 30Z" fill="${warna}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/></g>
      ${sparkle(ujung[0]+34,ujung[1]-46,.9)}`}
    ${o.teksBola&&g>.6?(()=>{ const q=titik(.5);
      return `<g transform="translate(${f1(q[0])} ${f1(q[1]-58)})">
        <rect x="${-o.teksBola.length*15-22}" y="-30" width="${o.teksBola.length*30+44}" height="60" rx="30" fill="#FFF6DF" stroke="${OL}" stroke-width="6"/>
        ${txt(0,12,o.teksBola,36,P.coklat,800)}</g>`; })():''}`;
}

// tabung nutrisi kaca terisi naik (v1) + gelembung + label nama
function tabung(x,y,w=130,h=380,isi=.7,warna='#FFD66B',nama='',t=0,o={}){
  const id=uid('tabung'), tinggi=cl(isi)*(h-46);
  let gelem='';
  for(let i=0;i<8;i++){ const p=((t*.3+i/8)%1);
    gelem+=`<circle cx="${f1(-w/2+24+((i*47)%(w-44)))}" cy="${f1(h/2-24-p*Math.max(10,tinggi-30))}"
      r="${6+(i*13)%9}" fill="#FFFFFF" opacity="${f1(.85*(1-p*.6))}"/>`; }
  return grp(x,y,1,`
    <clipPath id="${id}"><path d="M${-w/2} ${-h/2} L${w/2} ${-h/2} L${w/2} ${h/2-w/2} A${w/2} ${w/2} 0 0 1 ${-w/2} ${h/2-w/2}Z"/></clipPath>
    <path d="M${-w/2} ${-h/2} L${w/2} ${-h/2} L${w/2} ${h/2-w/2} A${w/2} ${w/2} 0 0 1 ${-w/2} ${h/2-w/2}Z" fill="#FFFFFF" opacity=".55"/>
    <g clip-path="url(#${id})">
      <path d="M${-w/2-10} ${f1(h/2-tinggi+Math.sin(t*3)*5)} q${w/4} -18 ${w/2} 0 q${w/4} 18 ${w/2+10} 0 L${w/2+10} ${h/2+10} L${-w/2-10} ${h/2+10}Z" fill="${warna}"/>
      <rect x="${w*.16}" y="${-h/2}" width="${w*.4}" height="${h}" fill="#00000014"/>${gelem}
      ${Array.from({length:6},(_,i)=>`<path d="M${w/2-30} ${-h/2+56+i*(h-110)/5} h20" stroke="${OL}" stroke-width="5" opacity=".45"/>`).join('')}
    </g>
    <path d="M${-w/2} ${-h/2} L${w/2} ${-h/2} L${w/2} ${h/2-w/2} A${w/2} ${w/2} 0 0 1 ${-w/2} ${h/2-w/2}Z"
      fill="none" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="${-w/2-14}" y="${-h/2-30}" width="${w+28}" height="38" rx="12" fill="#7A3B16" stroke="${OL}" stroke-width="7"/>
    <path d="M${-w/2+18} ${-h/2+34} V${h/2-70}" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" opacity=".8"/>
    ${nama?`<g transform="translate(0 ${h/2+52}) rotate(-2)">
      <rect x="${-nama.length*16-26}" y="-32" width="${nama.length*32+52}" height="64" rx="10" fill="#FFF6DF" stroke="${OL}" stroke-width="6"/>
      ${txt(0,13,nama,38,P.coklat,800)}</g>`:''}`,o.rot||0);
}

// matahari D3 berwajah (v2) — sinar berputar pelan
function matahari(x,y,s=1,t=0,mood='senang',o={}){
  let sinar='';
  for(let i=0;i<12;i++){ const a=i*Math.PI/6+t*.25, r1=104, r2=i%2?148:176;
    sinar+=`<path d="M${f1(Math.cos(a)*r1)} ${f1(Math.sin(a)*r1)} L${f1(Math.cos(a)*r2)} ${f1(Math.sin(a)*r2)}"
      stroke="${OL}" stroke-width="26" stroke-linecap="round"/>
      <path d="M${f1(Math.cos(a)*r1)} ${f1(Math.sin(a)*r1)} L${f1(Math.cos(a)*r2)} ${f1(Math.sin(a)*r2)}"
      stroke="${i%2?'#FFC93C':'#F5A623'}" stroke-width="17" stroke-linecap="round"/>`; }
  return grp(x,y+Math.sin(t*2)*7,s,`${sinar}
    <circle r="116" fill="#FFD66B" stroke="${OL}" stroke-width="8"/>
    <path d="M-116 42 Q0 84 116 38 A116 116 0 0 1 -116 42Z" fill="#F5B93C"/>
    <circle r="94" fill="none" stroke="#F5A623" stroke-width="7" stroke-dasharray="4 18"/>
    ${gloss(-52,-66,32,14,-30,.9)}
    ${o.tangan===false?'':lengan(-110,40,-1,'naik','#FFE3A8',t)+lengan(110,40,1,'naik','#FFE3A8',t+1)}
    ${wajah(0,-8,.96,mood,t,{gap:50,lid:'#F5B93C'})}
    ${o.teks===false?'':`<g transform="translate(0 128)"><rect x="-52" y="-30" width="104" height="60" rx="30" fill="#FFF6DF" stroke="${OL}" stroke-width="6"/>
      ${txt(0,13,o.teks||'D3',40,'#B36A00',800)}</g>`}`,o.rot||0);
}

const ORGAN = { otak, otot, tulang, gigi, usus, kulit, mata, lutut, leher,
  wajah, labelOrgan, penunjuk, duniaOrgan, zoomLingkaran, jalurKandungan,
  bolaNutrisi, tabung, matahari, bintang, zigzag, keringat, sparkle,
  lengan, kaki, gloss, PALET:P, OUTLINE:OL, versi:'1.0 — 11 Des 2026' };
if (typeof module !== 'undefined' && module.exports) module.exports = ORGAN;
root.ORGAN = ORGAN;
})(typeof window !== 'undefined' ? window : globalThis);

// skill11 BI1MP-BEDAH-TUBUH — contoh ProdukContoh, kulit Rumah Jawa
const W=1080,H=1920,FPS=30,S=CUES.sentences;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-Math.pow(1-cl(t),3);
const eio=t=>{t=cl(t);return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
const back=t=>{t=cl(t);const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const pop=(t,t0,d=.45)=>t<t0?0:back((t-t0)/d);
const fade=(t,t0,d=.4)=>cl((t-t0)/d);
const sin=Math.sin;
function wordT(i,w){const s=S[i],txt=s.text.toLowerCase(),k=txt.indexOf(w.toLowerCase());
 return s.start+(s.end-s.start)*(k<0?.2:k/s.text.length)}
function T(x,y,str,size,fill='#3B2416',w=800,anchor='middle',extra=''){
 return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" ${extra}>${str}</text>`}
function grp(x,y,sc,inner,op=1,rot=0){if(sc<=0.001||op<=0.01)return'';
 return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${op}">${inner}</g>`}
function label(x,y,str,sc=1,rot=-3,bg='#FFF6DF',fg='#7A2E1D',size=40){
 const w=str.length*size*.62+56;
 return grp(x,y,sc,`<g transform="rotate(${rot})"><rect x="${-w/2+6}" y="-38" width="${w}" height="82" rx="10" fill="#00000022"/>
 <rect x="${-w/2}" y="-44" width="${w}" height="82" rx="10" fill="${bg}" stroke="#D9B77C" stroke-width="3"/>
 <circle cx="0" cy="-44" r="14" fill="#C93A2E"/><circle cx="-4" cy="-49" r="4" fill="#FFB3A7"/>
 ${T(0,12,str,size,fg,800)}</g>`)}
function badge(x,y,n,sc){return grp(x,y,sc,`<circle r="46" fill="#C93A2E" stroke="#FFF6DF" stroke-width="7"/>${T(0,18,n,52,'#FFF6DF')}`)}
function stamp(x,y,str,sc,rot=-10,color='#C93A2E',size=92){
 const w=str.length*size*.72+50;
 return grp(x,y,sc,`<g transform="rotate(${rot})" opacity=".94"><rect x="${-w/2}" y="${-size*.72}" width="${w}" height="${size*1.35}" rx="16" fill="none" stroke="${color}" stroke-width="10"/>
 <rect x="${-w/2+14}" y="${-size*.72+14}" width="${w-28}" height="${size*1.35-28}" rx="10" fill="none" stroke="${color}" stroke-width="4"/>
 ${T(0,size*.36,str,size,color,800)}</g>`)}
function face(mood,Tm,glasses=true){
 const blink=(Tm%3.4)<.13, ey=blink?2:9;
 const mouth=mood=='happy'?`<path d="M-22 34 Q0 58 22 34 Q0 44 -22 34Z" fill="#6E2B1E"/>`
  :mood=='wow'?`<ellipse cx="0" cy="42" rx="13" ry="17" fill="#6E2B1E"/>`
  :mood=='sad'?`<path d="M-20 50 Q0 32 20 50" stroke="#6E2B1E" stroke-width="6" fill="none" stroke-linecap="round"/>`
  :`<path d="M-18 40 Q0 50 18 40" stroke="#6E2B1E" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 const brow=mood=='sad'||mood=='confused'
  ?`<path d="M-46 -18 L-14 -30 M46 -18 L14 -30" stroke="#5A4636" stroke-width="7" stroke-linecap="round"/>`
  :`<path d="M-46 -26 Q-30 -36 -14 -27 M14 -27 Q30 -36 46 -26" stroke="#5A4636" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 return `${brow}<ellipse cx="-30" cy="0" rx="8" ry="${ey}" fill="#2B1A10"/><ellipse cx="30" cy="0" rx="8" ry="${ey}" fill="#2B1A10"/>
 <circle cx="-58" cy="28" r="13" fill="#E8906F" opacity=".55"/><circle cx="58" cy="28" r="13" fill="#E8906F" opacity=".55"/>
 <path d="M0 4 Q7 20 0 26" stroke="#B96A44" stroke-width="5" fill="none" stroke-linecap="round"/>${mouth}
 ${glasses?`<g fill="none" stroke="#4A2E1B" stroke-width="6"><circle cx="-30" cy="0" r="27"/><circle cx="30" cy="0" r="27"/><path d="M-3 -4 H3 M-57 -6 L-82 -14 M57 -6 L82 -14"/></g>`:''}`}
function arm(x,y,ang,len,sleeve,skin='#C97E52'){
 const a=ang*Math.PI/180, ex=x+sin(a)*len*.55, ey=y+Math.cos(a)*len*.55;
 const a2=(ang+(ang>0?-28:28))*Math.PI/180, hx=ex+sin(a2)*len*.5, hy=ey+Math.cos(a2)*len*.5;
 return {svg:`<path d="M${x} ${y} L${ex} ${ey}" stroke="${sleeve}" stroke-width="52" stroke-linecap="round"/>
 <path d="M${ex} ${ey} L${hx} ${hy}" stroke="${skin}" stroke-width="30" stroke-linecap="round"/>
 <circle cx="${hx}" cy="${hy}" r="21" fill="${skin}"/>`,hx,hy}}
function batik(x,y,w,h,c1,c2){let d='';
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){const cx=x+((i+.5+(j%2?.25:-.25))/5)*w,cy=y+(j+.5)/4*h;
  d+=`<g opacity=".8"><circle cx="${cx}" cy="${cy}" r="17" fill="none" stroke="${c2}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="5" fill="${c2}"/></g>`}
 return d}
// nenek kebaya, y = kaki. armL/armR derajat (0=turun, + keluar)
function nenek(x,y,s,mood,aL,aR,Tm,bob=0){
 const yy=y+bob, L=arm(-78,-468,-Math.abs(aL)*(aL<0?-1:1)*0+ (aL),210,'#176B63'), R=arm(78,-468,aR,210,'#176B63');
 return grp(x,yy,s,`
 <ellipse cx="0" cy="8" rx="150" ry="24" fill="#00000026"/>
 <path d="M-92 -300 L92 -300 L122 0 L-122 0Z" fill="#6E3418"/>
 <clipPath id="sk${Math.round(x)}"><path d="M-92 -300 L92 -300 L122 0 L-122 0Z"/></clipPath>
 <g clip-path="url(#sk${Math.round(x)})">${batik(-125,-300,250,300,'#6E3418','#E3A857')}</g>
 <path d="M-96 -520 Q0 -562 96 -520 L88 -288 Q0 -262 -88 -288Z" fill="#1B7A6E"/>
 <path d="M-96 -520 Q0 -562 96 -520 L92 -440 Q0 -478 -92 -440Z" fill="#22907F"/>
 <path d="M-34 -540 L0 -430 L34 -540 L18 -548 L0 -470 L-18 -548Z" fill="#F3D9A4"/>
 <rect x="-90" y="-318" width="180" height="34" rx="10" fill="#C93A2E"/>
 <circle cx="0" cy="-301" r="17" fill="#E9B64C" stroke="#A8741A" stroke-width="5"/>
 ${L.svg}${R.svg}
 <rect x="-22" y="-586" width="44" height="52" rx="16" fill="#C97E52"/>
 <ellipse cx="0" cy="-648" rx="86" ry="94" fill="#D98E5F"/>
 <path d="M-86 -660 Q-90 -752 0 -756 Q90 -752 86 -660 Q60 -706 0 -702 Q-60 -706 -86 -660Z" fill="#8D8578"/>
 <circle cx="58" cy="-748" r="42" fill="#7A7264"/><circle cx="58" cy="-748" r="42" fill="none" stroke="#655D4F" stroke-width="6" stroke-dasharray="10 9"/>
 <circle cx="58" cy="-748" r="10" fill="#E9B64C"/>
 <g transform="translate(0 -640)">${face(mood,Tm)}</g>`)}
function kakek(x,y,s,mood,aL,aR,Tm,bob=0){
 const L=arm(-82,-478,aL,215,'#7A3B16'), R=arm(82,-478,aR,215,'#7A3B16');
 return grp(x,y+bob,s,`
 <ellipse cx="0" cy="8" rx="150" ry="24" fill="#00000026"/>
 <path d="M-94 -300 L94 -300 L118 0 L-118 0Z" fill="#31424F"/>
 <clipPath id="kk${Math.round(x)}"><path d="M-94 -300 L94 -300 L118 0 L-118 0Z"/></clipPath>
 <g clip-path="url(#kk${Math.round(x)})">${batik(-120,-300,240,300,'#31424F','#C9A15A')}</g>
 <path d="M-100 -528 Q0 -568 100 -528 L92 -288 Q0 -264 -92 -288Z" fill="#8A451B"/>
 <clipPath id="kb${Math.round(x)}"><path d="M-100 -528 Q0 -568 100 -528 L92 -288 Q0 -264 -92 -288Z"/></clipPath>
 <g clip-path="url(#kb${Math.round(x)})">${batik(-100,-560,200,280,'#8A451B','#E3A857')}</g>
 <path d="M0 -556 L0 -292" stroke="#5E2C0E" stroke-width="7"/>
 ${[-500,-440,-380,-325].map(cy=>`<circle cx="0" cy="${cy}" r="8" fill="#E9B64C"/>`).join('')}
 ${L.svg}${R.svg}
 <rect x="-22" y="-592" width="44" height="52" rx="16" fill="#B96F42"/>
 <ellipse cx="0" cy="-652" rx="84" ry="92" fill="#C97E52"/>
 <path d="M-70 -606 Q0 -566 70 -606 Q58 -540 0 -536 Q-58 -540 -70 -606Z" fill="#B9B0A0"/>
 <path d="M-84 -700 L-78 -786 Q0 -824 78 -786 L84 -700 Q0 -728 -84 -700Z" fill="#241812"/>
 <path d="M-84 -700 Q0 -728 84 -700 L84 -682 Q0 -710 -84 -682Z" fill="#3B2416"/>
 <g transform="translate(0 -646)">${face(mood,Tm+1.7,false)}</g>`)}
function rumah(pan=0,warm=0){
 let pil='',tiles='';
 for(let i=-1;i<6;i++){const x=i*380-(pan%380);
  pil+=`<rect x="${x}" y="250" width="46" height="1120" fill="#6E3B1A"/><rect x="${x-14}" y="250" width="74" height="42" fill="#8A5224"/>
  <rect x="${x-14}" y="1300" width="74" height="70" fill="#5A2E12"/>
  <g><rect x="${x+90}" y="430" width="200" height="300" rx="12" fill="#7A4A22"/>
  <rect x="${x+106}" y="446" width="168" height="268" fill="#BFE3DE"/>
  <circle cx="${x+240}" cy="500" r="34" fill="#FFD66B"/><path d="M${x+106} 714 L${x+170} 610 L${x+220} 670 L${x+274} 600 L${x+274} 714Z" fill="#5E8C5A"/>
  <path d="M${x+190} 446 V714 M${x+106} 580 H${x+274}" stroke="#7A4A22" stroke-width="12"/></g>`}
 for(let i=0;i<9;i++){const y=1370+i*i*7+i*38;tiles+=`<path d="M0 ${y} H1080" stroke="#8E3B28" stroke-width="6" opacity=".65"/>`}
 for(let i=-4;i<9;i++){const x=i*180-(pan%180);tiles+=`<path d="M${x+90} 1370 L${x-60+i*30} 1920" stroke="#8E3B28" stroke-width="6" opacity=".5"/>`}
 return `<rect width="1080" height="1920" fill="#F6E7C8"/>
 <rect y="240" width="1080" height="1140" fill="#F1DDB4"/>
 ${batik(-40,760,1160,240,'',' #E0C491'.trim())}
 <path d="M-60 300 L240 120 L380 40 L700 40 L840 120 L1140 300 L1040 300 L790 170 L700 120 L380 120 L290 170 L40 300Z" fill="#4A2812"/>
 <path d="M330 60 L540 -30 L750 60 L700 60 L540 6 L380 60Z" fill="#33200F"/>
 <rect y="282" width="1080" height="34" fill="#6E3B1A"/>
 ${pil}
 <rect y="1370" width="1080" height="550" fill="#B4553A"/>${tiles}
 ${warm?`<rect width="1080" height="1920" fill="#7A3B10" opacity="${warm}"/>`:''}`}
function pinkWorld(Tm){
 let blobs='';
 const P=[[120,300,90],[950,240,70],[80,1500,110],[980,1420,90],[540,150,55],[180,900,48],[930,850,58],[400,1720,70],[760,1760,52]];
 P.forEach((p,i)=>{blobs+=`<circle cx="${p[0]+sin(Tm*.8+i)*16}" cy="${p[1]+Math.cos(Tm*.7+i*2)*14}" r="${p[2]}" fill="${i%2?'#F6A8B8':'#F28CA2'}" opacity=".65"/>
 <circle cx="${p[0]}" cy="${p[1]}" r="${p[2]*.45}" fill="#E86B8C" opacity=".5"/>`});
 return `<rect width="1080" height="1920" fill="#FBD3DC"/>${blobs}
 ${T(540,86,'ILUSTRASI — BUKAN SARAN MEDIS',30,'#A34A63',700)}`}
function sunChar(x,y,s,Tm,labelTxt='D3'){
 let rays='';for(let i=0;i<12;i++){const a=(i*30+Tm*14)*Math.PI/180;
  rays+=`<path d="M${Math.cos(a)*108} ${Math.sin(a)*108} L${Math.cos(a)*158} ${Math.sin(a)*158}" stroke="#F2A51F" stroke-width="22" stroke-linecap="round"/>`}
 return grp(x,y,s,`${rays}<circle r="112" fill="#FFC93C" stroke="#E8930C" stroke-width="8"/>
 <g transform="scale(.92)">${face('happy',Tm,false)}</g>
 <rect x="-52" y="62" width="104" height="52" rx="26" fill="#C93A2E"/>${T(0,100,labelTxt,38,'#FFF6DF')}`)}
function boneChar(x,y,s,Tm,mood='happy'){
 return grp(x,y,s,`<g transform="rotate(-14)">
 <path d="M-46 -190 a62 62 0 1 1 52 -58 a62 62 0 1 1 40 58 L40 190 a62 62 0 1 1 -40 58 a62 62 0 1 1 -52 -58Z" fill="#FFF8EA" stroke="#E2CDA4" stroke-width="9"/>
 </g><g transform="translate(0 -10) scale(.95)">${face(mood,Tm,false)}</g>
 <path d="M-70 90 Q-140 60 -150 -10 M70 90 Q140 130 165 80" stroke="#E2CDA4" stroke-width="26" fill="none" stroke-linecap="round"/>`)}
function toothChar(x,y,s,Tm){
 return grp(x,y,s,`<path d="M-105 -120 Q-130 -210 -40 -205 Q0 -188 40 -205 Q130 -210 105 -120 Q92 -40 78 90 Q68 190 34 185 Q8 180 0 90 Q-8 180 -34 185 Q-68 190 -78 90 Q-92 -40 -105 -120Z" fill="#FFFFFF" stroke="#D8E4EA" stroke-width="9"/>
 <g transform="translate(0 -80) scale(.9)">${face('happy',Tm+2,false)}</g>`)}
function ball(x,y,r,c,txt,Tm){
 return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#00000018" stroke-width="4"/>
 <circle cx="${x-r*.35}" cy="${y-r*.38}" r="${r*.22}" fill="#FFFFFF" opacity=".75"/>
 ${txt?T(x,y+r*.22,txt,r*.72,'#FFFFFF',800):''}</g>`}
function tube(x,y,w,h,fillP,c,name,sc=1){
 const fh=h*cl(fillP);
 return grp(x,y,sc,`<clipPath id="tb${name}"><path d="M${-w/2} ${-h} H${w/2} V${-w/2} a${w/2} ${w/2} 0 0 1 ${-w} 0Z"/></clipPath>
 <g clip-path="url(#tb${name})"><rect x="${-w/2}" y="${-fh}" width="${w}" height="${fh}" fill="${c}"/>
 ${[0,1,2,3,4].map(i=>`<circle cx="${-w/4+(i%3)*w/4}" cy="${-fh+30+i*44}" r="10" fill="#FFFFFF" opacity=".55"/>`).join('')}</g>
 <path d="M${-w/2} ${-h} H${w/2} V${-w/2} a${w/2} ${w/2} 0 0 1 ${-w} 0Z" fill="#FFFFFF33" stroke="#7A5A3A" stroke-width="8"/>
 <rect x="${-w/2-10}" y="${-h-18}" width="${w+20}" height="24" rx="12" fill="#7A5A3A"/>
 <rect x="-58" y="26" width="116" height="60" rx="30" fill="#3B2416"/>${T(0,68,name,40,'#FFF6DF')}`)}
function softgel(x,y,s,rot,Tm){
 return grp(x,y,s,`<g transform="rotate(${rot})"><rect x="-95" y="-46" width="190" height="92" rx="46" fill="#F2B01E" opacity=".94"/>
 <rect x="-95" y="-46" width="190" height="92" rx="46" fill="none" stroke="#D18A00" stroke-width="6"/>
 <ellipse cx="-38" cy="-18" rx="42" ry="13" fill="#FFE29A"/>
 <g transform="scale(.62)">${face('happy',Tm,false)}</g></g>`)}
function bottle(x,y,s,c,name,rot=0){
 return grp(x,y,s,`<g transform="rotate(${rot})"><rect x="-62" y="-330" width="124" height="62" rx="12" fill="#EDE6DA"/>
 ${[-40,-16,8,32].map(i=>`<path d="M${i} -326 V-272" stroke="#C9BFA9" stroke-width="7"/>`).join('')}
 <path d="M-52 -268 Q-96 -240 -96 -190 L-96 0 Q-96 24 -66 24 L66 24 Q96 24 96 0 L96 -190 Q96 -240 52 -268Z" fill="#F4E3C2"/>
 <rect x="-96" y="-196" width="192" height="168" fill="${c}"/>
 <circle cx="0" cy="-140" r="46" fill="#FFF6DF"/>${T(0,-122,name,name.length>2?34:44,'#3B2416')}
 <rect x="-62" y="-72" width="124" height="12" rx="6" fill="#FFF6DF" opacity=".8"/>
 <rect x="-44" y="-48" width="88" height="12" rx="6" fill="#FFF6DF" opacity=".6"/></g>`)}
function sunburst(Tm,c1='#FBE3B0',c2='#F6C96B'){
 let r='';for(let i=0;i<24;i++){const a=(i*15+Tm*4)*Math.PI/180,b=a+7.5*Math.PI/180;
  r+=`<path d="M540 900 L${540+Math.cos(a)*1400} ${900+Math.sin(a)*1400} L${540+Math.cos(b)*1400} ${900+Math.sin(b)*1400}Z" fill="${i%2?c1:c2}"/>`}
 return `<rect width="1080" height="1920" fill="${c1}"/>${r}
 <circle cx="540" cy="900" r="430" fill="#FFF3D6" opacity=".85"/>
 <rect y="1470" width="1080" height="450" fill="#B4553A"/>
 <path d="M0 1470 H1080" stroke="#8E3B28" stroke-width="10"/>`}
function table(x,y,w){
 return `<g><rect x="${x-w/2}" y="${y}" width="${w}" height="42" rx="14" fill="#7A4A22"/>
 <rect x="${x-w/2+40}" y="${y+42}" width="42" height="300" fill="#5A3414"/>
 <rect x="${x+w/2-82}" y="${y+42}" width="42" height="300" fill="#5A3414"/>
 <path d="M${x-w/2+30} ${y+14} H${x+w/2-30}" stroke="#96622E" stroke-width="8" stroke-linecap="round"/></g>`}
function cart(x,y,s,Tm){
 return grp(x,y,s,`<path d="M-230 -170 L-160 -170 L-105 90 L190 90 L240 -110 L-120 -110" fill="none" stroke="#3B2416" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>
 <path d="M-128 -84 L222 -84 L182 66 L-96 66Z" fill="#FFC93C"/>
 <path d="M-70 -84 L-56 66 M10 -84 L14 66 M92 -84 L84 66 M-118 -30 L206 -30 M-106 20 L194 20" stroke="#E8930C" stroke-width="12"/>
 <circle cx="-60" cy="170" r="42" fill="#3B2416"/><circle cx="150" cy="170" r="42" fill="#3B2416"/>
 <circle cx="-60" cy="170" r="16" fill="#FFF6DF"/><circle cx="150" cy="170" r="16" fill="#FFF6DF"/>`)}

/* ---- host adegan: ADEGAN[nama scene] = (t, u, s) => svg; t detik mutlak, u detik sejak scene mulai ---- */
const kata = (frasa, cadangan) => CUES.anchors[frasa] ?? cadangan;
function caption(t){
 const c=CUES.chunks.find(x=>t>=x.s&&t<x.e); if(!c)return'';
 const str=c.lines.join(' '), size=str.length>30?40:46;
 const w=Math.min(1020,str.length*size*.60+80);
 return `<rect x="${540-w/2}" y="1416" width="${w}" height="104" rx="52" fill="#2B1A10" opacity=".92"/>
 <text x="540" y="1484" font-size="${size}" font-weight="800" text-anchor="middle" font-family="Poppins" xml:space="preserve">${c.words.map((o,k)=>`<tspan fill="${t>=o.s&&t<o.e+.02?'#FFD66B':'#FFF6DF'}">${k?' ':''}${o.w}</tspan>`).join('')}</text>`;
}
window.renderFrame=function(F){
  window.ulangId();   // id sama di tiap frame, apa pun urutan render
 const t=F/FPS, gs=CUES.groups, g=gs.find(x=>t>=x.start&&t<x.end)||gs[gs.length-1];
 const u=t-g.start, f=ADEGAN[g.nama], lalu=gs[g.id-2];
 if(!f) throw new Error(`scene "${g.nama}" belum ada di ADEGAN (adegan.js)`);
 let body=f(t,u,g);
 // babak bergeser dalam satu dunia; masuk tubuh memakai zoom lingkaran, jadi tidak digeser
 if(lalu && !(typeof ZOOM!=='undefined'&&ZOOM.includes(g.nama)) && u<.48){
  const q=eio(u/.48);
  body=`<g transform="translate(${lp(0,-1080,q)} 0)">${ADEGAN[lalu.nama](t,t-lalu.start,lalu)}</g><g transform="translate(${lp(1080,0,q)} 0)">${body}</g>`;
 }
 document.getElementById('stage').innerHTML=`<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg" font-family="Poppins">${body}${caption(t)}</svg>`;
};
