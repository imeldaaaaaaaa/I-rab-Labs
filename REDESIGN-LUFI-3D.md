# I'rab Labs — Lufi 3D Visual Refresh

## Tujuan
Meningkatkan kesan visual I'rab Labs dari antarmuka datar menjadi **soft 3D** yang lebih hidup, hangat, dan interaktif tanpa mengubah isi pembelajaran.

## Perubahan visual
- Memperkenalkan Lufi sebagai nama maskot burung hantu I'rab Labs.
- Memperbarui `public/owl-mascot.svg` dengan ilustrasi burung hantu berlapis, gradasi volumetrik, pencahayaan, dan bayangan yang lebih terasa seperti karakter 3D.
- Menambahkan gerakan mengambang yang lembut pada Lufi, orbit cahaya, dan label nama maskot di area hero.
- Menambahkan kedalaman pada navigasi, tombol, kartu progres, statistik, area latihan, peta materi, kartu submateri, formulir, modal, serta permainan Ular Tangga I'rab melalui gradasi, highlight, bayangan bertingkat, dan respons hover.
- Menyesuaikan efek gerak untuk perangkat yang mengaktifkan `prefers-reduced-motion`.
- Menyamakan maskot pada tampilan perayaan dengan Lufi.

## Batas perubahan
- Tidak mengubah `data/curriculum.ts`, `data/exercises.ts`, atau `data/materials.ts`.
- Tidak mengubah bank soal, kunci jawaban, materi, urutan pembelajaran, perhitungan nilai, atau progres.
- Tidak mengubah API, autentikasi, database, skema Supabase, maupun migrasi.
- Perubahan dilakukan pada lapisan CSS, aset maskot, teks alternatif/label maskot, dan impor stylesheet.

## File yang ditambahkan/diubah
- Ditambahkan: `app/lufi-depth.css`
- Ditambahkan: `REDESIGN-LUFI-3D.md`
- Diubah: `app/layout.tsx`
- Diubah: `app/page.tsx` (hanya label/alt maskot dan aset maskot pada dialog perayaan)
- Diubah: `public/owl-mascot.svg`
