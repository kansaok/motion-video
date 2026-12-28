/* adegan.js — isi jurnal. JURNAL.halaman[nama scene]; judul = daftar kata, awali * untuk sorotan hijau.
   Kata judul muncul tepat saat diucapkan bila katanya ada di naskah. `saat` = frasa pemicu dari naskah.
   visual.jenis: kartu {isi:[{ikon,judul,sub,saat}], stiker} | langkah {judul, isi} | hp {judul, ikon, teks, ketik}
                 | angka {nilai, akhiran, sub, saat} | ikuti {sub, tombol}. gelap: true = layar gelap satu pernyataan. */
window.JURNAL = {
  seri: 'Video Pertamaku', akun: '@akunkamu', inisial: 'AK',
  halaman: {
    Buka: {label: 'Jadi gini →', judul: ['Video', '*pertamaku'], ekspresi: 'wow'},
    Dulu: {label: 'Dulu kupikir →', judul: ['Harus', '*ribet'],
      visual: {jenis: 'kartu', isi: [{ikon: '📷', judul: 'Kamera mahal', sub: 'katanya harus 4K', saat: 'kamera'}, {ikon: '✂️', judul: 'Editan susah', sub: 'timeline-nya serem', saat: 'editan'}], stiker: 'ribet!'}},
    Balik: {gelap: true, judul: ['Ternyata', 'cukup', 'HP.'], ekspresi: 'wow'},
    Langkah: {label: 'Tiga langkah →', judul: ['Rekam,', 'potong,', '*posting'], ukuran: 76,
      visual: {jenis: 'langkah', judul: 'tiga langkah doang ↓', isi: [{judul: 'Rekam sepuluh detik', sub: 'apa adanya', saat: 'rekam'}, {judul: 'Potong yang jelek', sub: 'sisanya biarin', saat: 'potong'}, {judul: 'Posting', sub: 'selesai lebih baik', saat: 'posting'}]}},
    Coba: {label: 'Aku coba →', judul: ['Sepuluh', '*detik'], visual: {jenis: 'hp', judul: '🎬 Video Pertamaku', ikon: '🎥', teks: 'rekaman 1', ketik: 'halo, ini video pertamaku'}},
    Ajak: {label: 'Sekarang giliranmu →', judul: ['Mulai', '*hari ini'], visual: {jenis: 'ikuti', sub: 'jurnal belajar bikin video'}},
  },
};
