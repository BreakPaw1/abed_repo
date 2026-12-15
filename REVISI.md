# Catatan Revisi KOMBINARA — 15 Desember 2026

Revisi ini menindaklanjuti lima komentar validator media (Ichwanul Muslim Karo Karo, M.Kom., Ph.D.) dan menyamakan website dengan Modul Ajar revisi (alokasi waktu per fase).
Isi LKPD-K1/K2 dan LKPD-I1/I2 **tidak diubah**, karena sudah dikerjakan siswa pada 25 dan 27 November 2026.

| No | Komentar validator | Perubahan di website | File |
|---|---|---|---|
| 1 | Perbaiki tulisan dashboard | Dasbor guru ditulis ulang. Kalimat pengantar menjelaskan alur kerja guru. Kartu statistik menghitung P1 dan P2 (sebelumnya hanya P1). Tabel kegiatan diberi kolom "Tahap PBL". Status memakai satu bahasa (Terkunci / Sedang berlangsung / Selesai), tidak lagi campuran "Locked · Terkunci". Label diseragamkan ("Kuis latihan", "Langkah 1–2 (individu)", "Kendali Kelas P1"). Beranda publik memakai bahasa Indonesia dan menyebut fitur baru. | `public/js/teacher.js`, `public/js/boot.js` |
| 2 | Perbaiki point 5 (stepper/navigasi antarfase PBL berfungsi akurat dan konsisten) | Penanda tahap (stepper) baru ada di atas setiap halaman kegiatan siswa. Ketujuh tahap (Pendahuluan, Fase 1–5, Penutup) selalu tampil dengan urutan, nama, dan nomor yang sama seperti di halaman guru. Setiap tahap berstatus Terkunci (tidak dapat diklik), Sedang berlangsung, atau Selesai (dapat dibuka kembali). Ada bilah progres. Di HP hanya nomor tahap yang tampil, ditambah nama tahap yang sedang dibuka. Sebelumnya navigasi hanya memuat aktivitas yang sudah dibuka, sehingga jumlah dan urutannya berubah-ubah. | `public/js/student.js`, `public/css/style.css` |
| 3 | Struktur PBL belum sepenuhnya terlihat di web | Struktur PBL kini tampil di setiap halaman kegiatan siswa: nama fase Arends di judul (mis. "Fase 3 · Membimbing Penyelidikan Kelompok"), kotak "Tujuan tahap ini / Yang kamu lakukan", dan alur PBL lengkap di halaman awal pertemuan. Halaman Petunjuk diberi kartu "Tahapan PBL", dan dasbor guru menampilkan alur PBL beserta alokasi waktunya. Nama fase dan alokasi waktu diambil dari satu sumber (`pbl.js`), sehingga siswa, guru, dan Modul Ajar selalu sama: Pendahuluan 10, Fase 1 = 7, Fase 2 = 5, Fase 3 = 30, Fase 4 = 10, Fase 5 = 18, Penutup 10 menit. | `public/js/pbl.js` (baru), `student.js`, `teacher.js` |
| 4 | Kalkulator permutasi sangat terbatas | Kalkulator ditulis ulang menjadi **Kalkulator Kombinatorika** (lihat rincian di bawah tabel). | `public/js/tools.js` |
| 5 | Studi kasus sangat general | Menu baru **Studi Kasus Kontekstual** berisi 9 kasus dengan konteks SMA Negeri 8 Medan dan kota Medan (lihat rincian di bawah tabel). Studi kasus ini latihan pengayaan dan tidak menggantikan masalah utama LKPD. | `public/js/pbl.js`, `student.js` |

**Rincian Kalkulator Kombinatorika (butir 4)**
- **Mode:** 6 mode, yaitu permutasi P(n, r), kombinasi C(n, r), faktorial, permutasi unsur sama (mis. kata MEDAN atau SIANTAR), permutasi siklis, dan susunan dengan pengulangan nʳ.
- **Rentang:** n sampai 100, dengan hasil eksak (BigInt). Sebelumnya n hanya sampai 15.
- **Langkah:** setiap hasil ditampilkan dengan langkah dan alasan.
- **Periksa klaim:** mengecek jawaban teman dan mendiagnosis empat kekeliruan umum: memakai P padahal seharusnya C, memakai C padahal seharusnya P, menghitung n × r, dan menghitung nʳ.
- **Daftar susunan:** semua susunan bisa ditampilkan untuk kasus kecil.
- **Akses:** kalkulator terbuka setelah guru membuka Fase 5, agar rumus tetap ditemukan sendiri oleh siswa.

**Rincian Studi Kasus Kontekstual (butir 5)**
- **Permutasi:** Paskibra upacara hari Senin, kode loker perpustakaan, juara futsal class meeting, dan urutan pentas seni (termasuk tari Tor-Tor).
- **Kombinasi:** utusan rapat OSIS, tim OSN Kota Medan, paket kantin (ikan arsik, ayam penyet), dan jabat tangan kepala sekolah se-Kota Medan.
- **Permutasi dan kombinasi:** satu kasus perbandingan panitia HUT sekolah, untuk menunjukkan P(n, r) = r! × C(n, r).
- **Isi tiap kasus:** pertanyaan uji tukar, pilihan permutasi/kombinasi dengan umpan balik, kolom jawaban, dan langkah penyelesaian yang dapat dibuka.

## Tambahan revisi (tahap 2)
- **Tombol kembali/lanjut:** ada di bawah penanda tahap di setiap halaman kegiatan. Tombol hanya aktif untuk tahap yang sudah dibuka guru, dan menunjukkan tahap yang sedang ditunggu.
- **Simulator Susunan dinamis:**
  - Objek dan posisi bisa ditambah, dihapus, dan diganti namanya (sampai 10 objek). Nama kembar ditolak.
  - Ada pilihan urutan penting atau tidak; pada mode kombinasi, susunan dengan anggota yang sama terdeteksi sebagai dobel.
  - Hasil ditampilkan sebagai kartu vertikal, dan daftar lengkap tersedia bila ≤ 120 susunan.
  - Tersedia penjelasan P(n, r) dan C(n, r) = P(n, r) : r!.
- **Reset data:** skrip `npm run reset-data` (lihat PANDUAN.md).
- **Dokumentasi:** AUDIT_DAN_PENGUJIAN.md (audit, pemetaan TP–indikator, hasil uji PASS/NEEDS REVIEW) dan PANDUAN.md.

## Yang tidak berubah
- Isi soal LKPD, kartu petunjuk, kuis, rubrik, server/API, dan struktur database. Tidak ada migrasi yang perlu dijalankan.
- Alur kendali guru (Buka / Selesaikan & Lanjutkan) tetap sama.

## Uji yang sudah dilakukan
Server dijalankan dengan MariaDB 10.11. Dua akun siswa uji dan satu kelompok uji dibuat, lalu halaman-halaman berikut dibuka di Chromium tanpa error JavaScript:
- dasbor guru dan kendali kelas;
- halaman pertemuan dan LKPD kelompok (stepper Fase 3);
- Fase 5 di desktop dan HP (390 px);
- kalkulator dalam keadaan terkunci, lalu terbuka (mode kombinasi dan pemeriksa klaim 60 → keliru, hasil benar 10; mode unsur sama dengan daftar susunan);
- studi kasus, termasuk umpan balik pilihan permutasi.

## Cara memperbarui di Railway
Ganti isi repositori dengan folder ini (tanpa `node_modules`), lalu commit dan push. Railway akan men-deploy ulang otomatis. Tidak perlu mengubah variabel lingkungan.
