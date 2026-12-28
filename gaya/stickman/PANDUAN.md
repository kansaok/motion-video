# Gaya: Stickman

Tokoh lidi berhoodie oranye yang berakting di ruangan ilustrasi, bar sinema, potongan rumah.

**Cocok:** cerita "bagaimana jika", kebiasaan uang, akibat pilihan kecil, sains sehari-hari yang diceritakan.
**Hindari untuk:** demo produk detail, materi rumus.

## Yang ditulis ulang

`adegan.js`: `SHOTS`, satu shot per scene, digambar di kanvas 1080x1200. `S(i)`/`EN(i)` = awal/akhir baris VO ke-i (mulai 0), `wt(i, 'kata')` = detik kata. Perabot: `stick`, `set` (living|kitchen|bath|hall), `exterior`, `cutaway`, `pill`, `stamp`, `endCard`, `kf`, `path`.

## Aturan gaya

- Pola: luar bangunan, ruangan, wajah dekat, potongan rumah, sudut balik, pukulan, kartu penutup.
- Kamera tidak pernah diam; tokoh berakting lewat pose dan wajah (`faces: [[detik, 'calm'], ...]`).
- `t` tiap shot memakai `S(i) - .1`, jadi ikut VO. Shot pertama `t: 0, in: 'cut'`.
- Teks penting cukup di kapsi; kapsi sudah digambar mesin.
