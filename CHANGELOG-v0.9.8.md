# Changelog v0.9.8 — Learning Adventure

## Pengalaman visual
- Menghidupkan kembali animasi ringan pada maskot, gelembung sapaan, kartu, progres, tombol, dan perpindahan soal.
- Menambahkan animasi khusus untuk umpan balik jawaban benar dan salah.
- Menambahkan preferensi `prefers-reduced-motion` tetap dihormati agar animasi dapat diminimalkan bagi pengguna yang membutuhkannya.

## Audio
- Menambahkan tombol audio di topbar untuk mengaktifkan atau mematikan backsound ambient sintetis.
- Menambahkan efek nada berbeda untuk jawaban benar dan salah pada latihan utama serta Mini Games.
- Audio tidak berjalan otomatis saat halaman dibuka; pengguna mengaktifkannya sendiri agar sesuai dengan kebijakan autoplay browser.

## Mini Games
- Menambahkan menu Mini Games dengan tiga mode: Tebak Kedudukan, Detektif Status I‘rab, dan Misi Kilat Nahwu.
- Setiap sesi terdiri dari 10 ronde dengan batas waktu 15 detik per ronde.
- Pertanyaan diambil dari bank kurikulum aktif; jawaban dilengkapi penjelasan dan uraian i‘rab.
- Skor permainan bersifat per sesi dan tidak mengubah XP, nilai, atau progres latihan utama.

## Kompatibilitas data
- Tidak mengubah skema Supabase, endpoint API, autentikasi, kurikulum, maupun aturan kelulusan materi.
- Tidak menambahkan dependensi npm baru.
