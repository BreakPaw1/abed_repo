# Audit dan Pengujian KOMBINARA — 15 Desember 2026

Dokumen ini berisi audit website lama (kombinara-final.zip), daftar yang dipertahankan, diperbaiki, dan dibangun, serta hasil pengujian. Perubahan sengaja dibuat terbatas: fitur yang sudah berjalan dan dipakai pada penelitian 19–27 November 2026 tidak dirombak.

## 1. Audit website lama

| Komponen | Kondisi lama | Tindakan |
|---|---|---|
| Teknologi | HTML/CSS/JS tanpa framework + Node.js/Express 5 + MySQL; deploy Railway (GitHub) | **Pertahankan.** Layak dan sudah berjalan |
| Login & peran | JWT dalam cookie httpOnly, sandi bcrypt; API guru menolak akun siswa; akun guru dibuat dari variabel lingkungan, bukan ditulis di frontend | **Pertahankan.** Sudah diuji (§3) |
| Halaman login | Halaman tersendiri (`/login`) dengan routing, bukan form yang digeser dalam satu halaman | **Pertahankan** |
| Kendali guru | Guru membuka, menyelesaikan, dan mengunci tiap tahap; siswa hanya mengakses tahap yang dibuka | **Pertahankan** |
| Navigasi siswa antartahap | Hanya memuat aktivitas yang sudah dibuka, sehingga jumlah dan urutannya berubah-ubah; tidak ada tombol kembali/lanjut | **Perbaiki** → stepper 7 tahap + tombol kembali/lanjut |
| Struktur PBL | Sengaja disembunyikan dari siswa (nama netral) | **Perbaiki** → nama fase, tujuan tahap, dan alur PBL ditampilkan |
| Dasbor guru | Statistik hanya P1, label campuran Inggris–Indonesia | **Perbaiki** |
| Alokasi waktu di website | 10/6/4/30/12/20/8 menit, tidak sama dengan Modul Ajar | **Perbaiki** → 10/7/5/30/10/18/10 (sama dengan Modul Ajar revisi) |
| Kalkulator | Hanya P dan C, n ≤ 15 lewat pilihan tetap | **Ganti** → 6 mode, n diketik sampai 100, langkah, pemeriksa klaim |
| Simulator susunan | Calon 2–5, jabatan ≤ 3, nama tetap | **Perbaiki** → objek dan posisi dinamis (tambah/hapus/ganti nama, ≤ 10 objek), mode urutan penting/tidak, kartu hasil vertikal |
| Diagram pohon, tabel pengelompokan | Berfungsi | **Pertahankan** |
| LKPD-K1/K2, LKPD-I1/I2, kartu petunjuk | Sesuai LKPD yang dipakai di kelas; setiap butir punya isian sesuai jenisnya (tabel, kotak pengisian tempat, pilihan, alasan, foto pendukung) | **Pertahankan isi** (sudah dikerjakan siswa) |
| Simpan jawaban | Simpan otomatis 8 detik, peringatan saat meninggalkan halaman, peringatan isian kosong sebelum kumpul, guru dapat membuka kembali | **Pertahankan** |
| Penilaian | Rubrik 0–4 oleh guru, status "menunggu penilaian"; tidak ada nilai otomatis untuk LKPD | **Pertahankan** |
| Kuis | Ditandai sebagai latihan mandiri, tidak dipakai sebagai data penelitian | **Pertahankan** |
| Pretest/posttest | Tidak ada di website; dilaksanakan di kertas sesuai rancangan penelitian | **Tidak dibangun.** Penelitian sudah selesai dan soal tidak boleh diubah |
| Studi kasus | Hanya masalah LKPD | **Bangun** → 9 studi kasus kontekstual Medan (pengayaan) |
| Reset data | Tidak ada mekanisme | **Bangun** → `npm run reset-data` |
| Responsif | Baik; stepper baru perlu bentuk HP | **Perbaiki** → stepper ringkas di HP |

## 2. Pemetaan komponen ke tujuan dan indikator

| Komponen website | Aktivitas siswa | TP (Modul Ajar) | Indikator penalaran |
|---|---|---|---|
| Fase 1 · Memahami Masalah | Menulis diketahui/ditanya, dugaan awal | P1 TP 3; P2 TP 2 | I1, I2 |
| Fase 2 · Kelompok & Dugaan | Menyepakati dugaan kelompok | P1 TP 3 | I2 |
| Fase 3 · LKPD Kelompok + simulator, pohon, tabel | Kasus kecil, pola, rumus | P1 TP 1–2, 4; P2 TP 1–4 | I1, I3, I4, I5 |
| Fase 4 · Galeri & Tanggapan | Presentasi, "setuju/tidak setuju karena…" | semua TP | I3, I4 |
| Fase 5 · Konsep & LKPD Individu | Konsep dinamai, LKPD individu | semua TP | I1–I5 |
| Penutup · Kesimpulan, refleksi, kuis | Menarik kesimpulan | TP 2, 4 | I5 |
| Studi kasus kontekstual | Uji tukar, memilih P/C, menjelaskan | P1 TP 1, 4; P2 TP 2, 4 | I1, I3, I4 |
| Kalkulator (dibuka setelah Fase 5) | Memeriksa hitungan dan klaim | P1 TP 4; P2 TP 3 | I4 |

## 3. Hasil pengujian

Pengujian dijalankan dengan MariaDB 10.11 dan Chromium (Playwright), memakai akun uji yang dihapus lagi dengan skrip reset.

### Matematika (unit)
| Uji | Hasil |
|---|---|
| 0! = 1, 1! = 1, 5! = 120, 20! = 2.432.902.008.176.640.000 | PASS |
| P(5,3) = 60, P(5,0) = 1, P(5,5) = 120, P(0,0) = 1, P(100,3) = 970.200 | PASS |
| C(5,3) = 10, C(10,0) = 1, C(9,7) = C(9,2) = 36, C(100,50) eksak (30 digit) | PASS |
| Banyak daftar permutasi 5P3 = 60, daftar kombinasi 6C3 = 20 | PASS |
| P(9,3) = 3! × C(9,3) = 504 | PASS |

### Fungsional dan validasi input
| Uji | Hasil |
|---|---|
| Login guru (sandi salah ditolak, sandi benar diterima), login siswa | PASS |
| Akun siswa tidak dapat membuka API guru | PASS |
| Stepper menampilkan 7 tahap; tahap terkunci tidak dapat diklik | PASS |
| Tombol lanjut menuju tahap berikutnya yang dibuka; nonaktif bila tahap berikutnya terkunci | PASS |
| Simulator: tambah objek, P(5,3) = 60, mode kombinasi C(5,3) = 10, daftar 10 kartu, nama kembar ditolak, susunan tercatat | PASS |
| Kalkulator: r > n diberi pesan, n negatif dibatasi ke 0, C(100,50) eksak, klaim nonnumerik diberi pesan | PASS |
| Dasbor guru memuat; tidak ada error JavaScript | PASS |
| HP 390 px: tanpa scroll horizontal | PASS |
| Reset data: uji kering tidak menghapus; `--confirm` menghapus 2 akun siswa uji beserta kelompoknya; login siswa lama ditolak (401); login guru tetap jalan | PASS |

### Perlu dicek setelah deploy
| Uji | Status | Alasan |
|---|---|---|
| Tampilan rumus KaTeX dan font Google | NEEDS REVIEW | CDN diblokir di lingkungan uji; di internet biasa akan termuat |
| Deploy di Railway | NEEDS REVIEW | Butuh akses akun Railway milik peneliti (lihat PANDUAN.md) |
| Penghapusan data lama di database produksi | NEEDS REVIEW | Harus dijalankan peneliti setelah membuat cadangan (lihat PANDUAN.md) |

## 4. Yang tidak dikerjakan dan alasannya
- **Pretest/posttest online:** tes sudah dilaksanakan di kertas (19 dan 27 November 2026), dan soal final tidak boleh diubah.
- **Kanvas menggambar:** sebagai alternatif, setiap LKPD sudah punya unggah foto coretan/diagram.
- **Input jawaban LKPD dan pemantik dari file Word "Simulasi":** tidak dimasukkan ke database karena dokumen tersebut menyatakan jawabannya hasil simulasi. Hanya jawaban yang ditranskrip dari lembar asli siswa yang boleh diinput.
