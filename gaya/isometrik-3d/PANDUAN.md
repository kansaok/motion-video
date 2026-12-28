# Gaya: Isometrik 3D

Diorama isometrik cara kerja benda: X-Ray di tempat, zoom ekstrem ke dalam, partikel mengalir.

**Cocok:** cara kerja mesin dan benda sehari-hari, sains populer, proses pabrik, infrastruktur.
**Hindari untuk:** cerita emosional, kutipan.

## Yang ditulis ulang

`adegan.js`: `ADEGAN[scene](T, u, g)` dan `KUNCI` (kata berkotak merah, huruf kecil). Perabot: `kamera([cx, cy, cz, skala], [...], p)`, `balok(x, y, z, w, d, h, warna, op)`, `tabung`, `lempeng`, `alir`, `label`.

## Aturan gaya

- Panggil `kamera(...)` lebih dulu di tiap scene. Gambar dari belakang (x, y kecil) ke depan, dari bawah ke atas.
- Pola: benda utuh, X-Ray, aliran, zoom ke komponen inti, mundur ke hasil.
- Cara kerja harus benar. Bila disederhanakan, sebut "gambaran sederhana".
