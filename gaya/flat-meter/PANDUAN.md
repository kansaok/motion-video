# Gaya: Flat Meter

Nasihat keluarga 2D flat: header judul, meter HUD, tag, bubble mengetik, tokoh ayah, ibu, dan anak.

**Cocok:** parenting, nasihat rumah tangga, hubungan, kesehatan mental ringan, etika sehari-hari.
**Hindari untuk:** bongkar produk, horor.

## Yang ditulis ulang

`adegan.js`: `META[scene]` = `{set: ruang|teras|jalan|cta, kicker, judul: [2 baris, kata kunci |diapit|], cap, sorot}` dan `ADEGAN[scene]`. Perabot: `orang({who, pose, expr, x, y, s, flip})`, `meter`, `tag`, `bubble`.

## Aturan gaya

- Judul maks 16 huruf per baris. Panggung di y 660-1380.
- Tokoh yang diam memakai `bicara: false`. `who`: ayah, ibu, anak_l, anak_p, orang.
- Bubble dan tag jangan menutupi kepala. Meter hanya gambaran, bukan data; jangan disebut sebagai statistik.
- Nada nasihat hangat, tidak menyalahkan. Tutup dengan pertanyaan.
