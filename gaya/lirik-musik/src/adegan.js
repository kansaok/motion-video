/* adegan.js — isi video lirik. Satu objek `baris` = satu baris VO/lirik (urutannya sama dengan `vo` di config).
   Lagu utuh satu berkas: isi `mulai`/`selesai` (detik) per baris; tanpa itu waktunya ikut VO.
   Pakai HANYA lirik yang haknya dimiliki pengguna atau karya asli. */
window.LIRIK_VIDEO = {
  judul: 'Pagi Kecil', berkas: 'pagi_kecil.js', tema: 'pink' /* pink | blue | gold | navy */, bpm: 84,
  baris: [
    {kode: 'pagi.buka("jendela");', status: 'pagi: jendela == terbuka', oval: 'jendela'},
    {kode: 'aku.tulis("hari ini");', status: 'aku: menulis pelan-pelan', pilihan: ['"hari ini"', '"kemarin"']},
    {kode: 'if (hujan) tunggu();', status: 'cuaca: hujan, tetap di sini', garis: 'hujan'},
    {kode: 'kita.jalan("pulang");', status: 'arah: pulang', oval: 'pulang', warnaOval: 'yellow'},
    {kode: 'while (ada) cukup++;', status: 'cukup: bertambah terus'},
    {kode: 'return "rumah";', status: 'selesai: sampai di rumah'},
  ],
  hati: 'rumah',   // kata di baris terakhir yang dilingkari hati; null = tanpa
};
