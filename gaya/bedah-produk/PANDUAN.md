# Gaya: Bedah Produk

Satu dunia dengan kamera zoom menembus produk sampai detail mekanismenya, label pil kuning.

**Cocok:** cara kerja produk, kenapa mahal/awet, membongkar isi, membuktikan mekanisme satu benda.
**Hindari untuk:** jasa tanpa benda, cerita personal.

## Yang ditulis ulang

`adegan.js`: `GROUP_META` (judul 2 baris, maks 19 huruf per baris, kata kunci diapit `|`), `CAM_KEYS` (kamera `[detik, zoom, x, y]`), `worldSVG` (satu dunia), `labels`, `stickers`, `questionCard`.

## Aturan gaya

- Satu dunia kontinu: kamera yang bergerak dari benda utuh (1x), badan (2-3x), mekanisme (4x), lalu mundur ke hasil.
- Penampang yang tidak difoto wajib berlencana ILUSTRASI.
- Teks di dunia yang keluar layar saat zoom disembunyikan (`camAt(T).s < 3`).
- Ganti `produk.png` dengan foto produk tanpa latar.
