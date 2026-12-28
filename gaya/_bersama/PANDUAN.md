# Aturan bersama semua gaya

Proyek dari `pakai_gaya` sudah bisa dirender, tetapi isinya **contoh**. Yang ditulis ulang per video: naskah dan adegan.

## Alur

1. Tulis naskah sesuai topik pengguna (lihat "Naskah"). Bila fakta atau angka tidak diberikan pengguna, tanyakan atau jangan dipakai.
2. Tentukan scene: 4-8 scene, tiap scene satu gagasan visual dan **minimal satu baris VO**. Nama scene satu kata.
3. Ubah daftar scene di `Video.html` (`window.OM_SCENES`), lalu `simpan_config` dengan `vo` baru (`sc` = nama scene). `simpan_config`
   menulis `src/naskah.js` sendiri; kapsi ikut naskah itu. Sesuaikan juga `cue` dan amplop musik ke nama scene baru.
4. `baca_berkas` `src/adegan.js` dan `src/mesin.js` (perabot gambar yang tersedia), lalu tulis ulang `src/adegan.js` dengan `tulis_berkas`.
   Adegan harus menggambarkan **isi kalimatnya**, bukan memakai ulang benda dari contoh.
5. `cuplik` detik 0, tengah, dan akhir tiap scene. LIHAT gambarnya: teks keluar layar, benda menutupi kapsi, layar kosong. Perbaiki, ulangi.
6. Buat VO, unggah musik, `render`.

Jangan menyunting `waktu.js`, `naskah.js`, `timing.js`, dan `dasar.js`. `mesin.js` hanya disunting bila perabotnya memang kurang.

## Waktu: selalu ikut VO

Durasi scene diturunkan dari panjang VO, jadi **jangan menulis detik mutlak**. Pakai:

- `CUES.groups[i]` = scene ke-i: `{id (mulai 1), nama, start, end}`; `CUES.sentences[i]` = baris VO ke-i (mulai 0): `{s, e, text, words}`.
- `CUES.words` = `{w, s, e, sent}`; `CUES.anchors['frasa dari naskah']` = detik frasa itu diucapkan (undefined bila tidak ada).
- Gaya berbasis `ADEGAN` menerima `(T, u, g)`: detik mutlak, kemajuan 0..1, dan scene-nya. `kata('frasa', g.start + 1)` = detik frasa, dengan cadangan.

Frasa untuk `anchors`/`kata` harus sama dengan naskah. Kalau naskah berubah, periksa semua frasa.

## Gambar

- Frame harus murni dari waktu: tanpa `setTimeout`, `Date.now`, `Math.random`, CSS animation/transition. Untuk acak pakai `hash(i)`.
- Frame 0 adalah sampul: benda utama dan kapsi pertama sudah tampil, tidak hitam, tidak kosong.
- Kanvas 1080x1920. Isi penting di y 200-1380, kapsi sampai y 1540; bawahnya tertutup UI Reels/TikTok, tepi kanan 120 px juga.
- Tiap 1,5-3 detik ada yang berubah (benda masuk, angka naik, kamera bergeser). Satu fokus per saat.
- Teks layar pendek (maks 5 kata), tidak mengulang kapsi kata demi kata. Teks tidak boleh keluar layar.
- Gambar pengguna diunggah dengan `unggah` jenis "gambar", dipakai dengan `<image href="nama-berkas">`.

## Naskah

- Kalimat orang bercerita, bukan potongan daftar. Sambungan antarkalimat "tapi" atau "makanya", bukan "dan" (situasi, masalah, akibat).
- Masalah atau kejadian terdengar dalam 9 kata pertama. Jangan dibuka dengan salam, nama produk, atau "kali ini saya mau bahas".
- Produk baru disebut sesudah masalahnya jelas. Fitur hanya disebut bila menjawab masalah itu. Penutup membalik keadaan awal.
- Jangan mengarang harga, diskon, testimoni, rating, atau statistik. Klaim harus sesuai label atau pernyataan pengguna.
- Produk kesehatan/herbal: tanpa nama penyakit, tanpa kata menyembuhkan/mengobati/menurunkan, tanpa melarang ke dokter.
- 30-60 detik kira-kira 75-140 kata. Bilangan ditulis dengan huruf di `text` VO, angkanya ditampilkan di layar.

## SFX dan musik

- SFX selalu di bawah narasi (gain 0,15-0,4). Cari dengan `cari_sfx`, pakai `@stok/<id>`. Bunyi hanya untuk kejadian yang terlihat.
- Suara yang sama paling banyak 4-5 kali; variasikan `nada`. Hentakan besar cukup sekali per video. Gaya horor: bunyi dari dunia cerita saja, tanpa "ting".
- Musik memakai `rencana` per suasana. Jangan meminta "sparse", "quiet", atau "patient": hasilnya senyap.

## Hak cipta

Tokoh, merek, lagu, dan foto harus milik pengguna atau karya baru. Jangan meniru tokoh terkenal atau wajah orang sungguhan.
