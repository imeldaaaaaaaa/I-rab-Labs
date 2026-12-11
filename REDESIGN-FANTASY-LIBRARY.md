# I'rab Labs — Redesign Fantasy Library

Tema visual baru mengikuti mockup: perpustakaan fantasi, panel perkamen, papan hijau-emas, dan Lufi si burung hantu penyihir.

## Yang berubah (tampilan saja)
- `app/fantasy-library.css` (baru, dimuat terakhir): navigasi atas menggantikan sidebar, panel perkamen berbingkai emas, tombol hijau-emas 3D, kartu/kata yang timbul saat hover, animasi Lufi dan pulau melayang, tema Ular Tangga dan Peta Materi.
- `public/owl-mascot.svg` dan `public/mascot.svg`: maskot Lufi versi penyihir.
- `public/bg-library.svg`, `public/island-hero.svg`: latar perpustakaan dan pulau hero.
- `app/layout.tsx`: hanya menambah satu baris import CSS.

## Revisi 2
- Ular Tangga: papan 100 kotak berwarna seperti papan asli, tangga kayu dan ular bergaris berkepala/berlidah (`SnakesAndLadders.tsx`, hanya tampilan; aturan, posisi ular/tangga, dan soal tetap).
- Menu **Beranda** baru: hero, progres, penjelasan bahwa tanpa login progres tidak tersimpan di akun, dan pintasan. Halaman lain tidak lagi menampilkan hero di atasnya.
- Setiap pindah menu/bab/submateri/soal, halaman otomatis scroll ke atas; saat permainan dimulai, layar langsung ke papan.

## Revisi 3
- Peta Materi dibuat seperti peta dunia fantasi: lima pulau melayang dengan bangunan berbeda tiap bab (istana pasir, masjid kubah biru, istana emas, pergola wisteria, observatorium), jalur titik-titik emas, awan, kompas, dan plakat nama. Tombol bab tetap sama fungsinya (`public/island-1..5.svg`, `public/world-map.svg`).
- `app/page.tsx`: hanya membungkus teks kartu bab dalam `<span className="node-plate">`.
- Di layar HP (<760px) peta tetap berupa daftar bab agar mudah ditekan.

## Revisi 4
- **Kunci berurutan:** peta materi, daftar submateri, dan latihan Bedah I'rab terbuka berurutan. Materi/latihan berikutnya baru terbuka setelah materi sebelumnya mencapai nilai minimal 80 (memakai `topicScore` dan `topicUnlocked` yang sudah ada di `data/curriculum.ts`, tanpa mengubahnya). Akun Guru/Admin tetap bisa mengakses semua. Pesan penguncian muncul sebagai toast; ada jalur topik berurutan (centang/angka/gembok) di halaman Bedah Kalimat.
- **Backsound:** musik latar sintetis ceria (C mayor, 120 BPM, progresi C-G-Am-F: melodi bouncy, bass melompat, perkusi ringan) menyala otomatis pada interaksi pertama (syarat browser), dapat dimatikan lewat tombol Musik, pilihan tersimpan di browser, dan otomatis jeda saat tab disembunyikan.
- **Ular Tangga:** dadu kubus 3D berputar dan memantul sesuai angka yang keluar; pion bergaya bidak catur dengan warna pemain, mulai dari kotak START, bergoyang saat gilirannya.

## Tidak berubah
Materi, soal, kunci jawaban, alur masuk/login, API, database, dan logika progres (`data/`, `lib/`, `app/api/`). `app/page.tsx` hanya ditambah menu Beranda, catatan login, dan scroll otomatis..

## Rollback
Hapus baris `import './fantasy-library.css';` di `app/layout.tsx`.

## Catatan
Halaman Pencapaian dan Profil pada mockup belum ada di aplikasi, jadi tidak ditambahkan karena itu fitur baru.
