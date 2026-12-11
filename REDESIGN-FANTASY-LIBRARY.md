# I'rab Labs — Redesign Fantasy Library

Tema visual baru mengikuti mockup: perpustakaan fantasi, panel perkamen, papan hijau-emas, dan Lufi si burung hantu penyihir.

## Yang berubah (tampilan saja)
- `app/fantasy-library.css` (baru, dimuat terakhir): navigasi atas menggantikan sidebar, panel perkamen berbingkai emas, tombol hijau-emas 3D, kartu/kata yang timbul saat hover, animasi Lufi dan pulau melayang, tema Ular Tangga dan Peta Materi.
- `public/owl-mascot.svg` dan `public/mascot.svg`: maskot Lufi versi penyihir.
- `public/bg-library.svg`, `public/island-hero.svg`: latar perpustakaan dan pulau hero.
- `app/layout.tsx`: hanya menambah satu baris import CSS.

## Tidak berubah
Materi, soal, kunci jawaban, alur masuk/login, API, database, dan logika progres (`data/`, `lib/`, `app/api/`, `app/page.tsx`, `app/components/`).

## Rollback
Hapus baris `import './fantasy-library.css';` di `app/layout.tsx`.

## Catatan
Halaman Pencapaian dan Profil pada mockup belum ada di aplikasi, jadi tidak ditambahkan karena itu fitur baru.
