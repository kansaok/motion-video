# Gaya: Papan Tulis

Tulisan kapur yang tertulis perlahan, rumus, panah, siklus, lingkaran sorotan, penghapus.

**Cocok:** pelajaran sekolah, rumus, proses bertahap, siklus, konsep sains dan ekonomi.
**Hindari untuk:** jualan produk, horor.

## Yang ditulis ulang

`adegan.js`: `ADEGAN[scene](T, u, g)`. Perabot: `tulis(x, y, teks, px, t0, T, {a, col, dur})`, `gores(path, t0, T)`, `panah`, `lingkar`; warna KAPUR, KUNING, MERAH, BIRU.

## Aturan gaya

- Tulisan muncul ketika diucapkan (`kata('frasa')`), tidak sekaligus. Isi di y 200-1280.
- Maksimum 5 baris per papan; papan dihapus otomatis saat ganti scene.
- Lingkaran sorotan untuk satu hal terpenting. Periksa kebenaran rumus sebelum ditulis.
