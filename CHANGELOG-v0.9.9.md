# Changelog v0.9.9 — Ular Tangga I‘rab

## Mini Games
- Menghapus tiga mode mini games yang sebelumnya memiliki pola tantangan serupa.
- Mengganti menu Mini Games dengan satu permainan utama: Ular Tangga I‘rab.
- Papan permainan berisi 100 kotak; setiap kotak memiliki satu pertanyaan yang dibuat dari bank soal `data/curriculum.ts`.
- Mendukung 1–8 pemain secara bergantian pada satu perangkat (pass-and-play), dengan nama dan warna pion yang dapat dibedakan.
- Menyediakan 10 zona tingkat kesulitan, masing-masing mencakup 10 kotak dan fokus materi yang berbeda: jenis kalimah; mu‘rab/mabnī; ma‘rifah/nakirah; bentuk isim; status i‘rab; tanda i‘rab; jumlah ismiyyah; jumlah fi‘liyyah; tawābi/idhafah; serta analisis i‘rab lanjutan.
- Jawaban benar memberikan 10 poin dan membuka kesempatan naik tangga. Jawaban salah membuat pemain mundur satu kotak; jika berada di kepala ular, pion turun mengikuti ular. Pemenang adalah pemain pertama yang menjawab benar di kotak 100.
- Skor Ular Tangga tidak mengubah XP, nilai, atau progres latihan utama.

## Audio
- Mengembangkan backsound menjadi ambient music yang terus berjalan setelah diaktifkan, dengan progresi harmoni, variasi melodi, dan lapisan nada lembut agar tidak monoton.
- Menambahkan efek suara khusus untuk lempar dadu, jawaban benar/salah, naik tangga, turun ular, pergantian giliran, dan kemenangan.
- Audio tetap memerlukan aktivasi pengguna melalui tombol musik di topbar karena pembatasan autoplay browser.

## Kompatibilitas
- Tidak menambahkan dependensi npm.
- Tidak mengubah skema Supabase, endpoint API, autentikasi, kurikulum, atau aturan kelulusan materi.

## Validasi
- Bank kurikulum tetap berisi 23 topik, 69 latihan, dan 219 unsur kata.
- Pemeriksaan generator: 100 kotak terisi; setiap zona memiliki 10 pertanyaan berbeda dan opsi yang memuat jawaban benar.
- Transpilasi sintaks TSX: PASS.
- Pemeriksaan tipe komponen Ular Tangga secara terisolasi: PASS.
- Build Next.js penuh belum dapat dijalankan di lingkungan ini karena instalasi dependensi `npm ci` tidak selesai sebelum batas waktu. Jalankan `npm ci` lalu `npm run build` setelah ZIP diekstrak di lingkungan dengan akses registry npm.
