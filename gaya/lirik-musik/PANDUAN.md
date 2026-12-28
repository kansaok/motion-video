# Gaya: Lirik Editor Kode

Lirik diketik sebagai baris kode berwarna di langit berbintang, kamera mengikuti kursor.

**Cocok:** lirik lagu, puisi, kutipan pendek, konten programmer dan nada puitis-teknis.
**Hindari untuk:** penjelasan panjang, jualan produk fisik.

## Yang ditulis ulang

`adegan.js`: hanya data `LIRIK_VIDEO`: `judul`, `berkas`, `tema` (pink|blue|gold|navy), `bpm`, dan `baris` (satu per baris VO/lirik): `kode`, `status`, opsional `oval`, `garis`, `pilihan`. `hati` = kata di baris terakhir.

## Aturan gaya

- `kode` maks 22 huruf supaya utuh di layar. Lirik diubah jadi kode yang masih terbaca artinya.
- Ada lagu utuh? Isi `mulai`/`selesai` (detik) per baris dan pakai lagunya sebagai musik. Config tetap perlu baris VO, jadi tanyakan dulu apakah pengguna ingin liriknya dibacakan.
- Hanya lirik milik pengguna, berizin, atau karya baru. Jangan menulis lirik lagu terkenal.
