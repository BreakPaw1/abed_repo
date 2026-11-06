# KOMBINARA — Think Beyond Possibilities.
Media pembelajaran interaktif Kombinatorika berbasis **Problem Based Learning** (Arends, 2012) untuk kelas XII-7 SMA Negeri 8 Medan.
Isi pembelajaran (masalah, LKPD-K1/K2, LKPD-I1/I2, kartu petunjuk P1–P6, diagnostik, kuis, refleksi, rubrik) diambil persis dari Modul Ajar Pertemuan 1 & 2.

Teknologi: HTML, CSS, JavaScript (sesuai variabel penelitian) · Node.js/Express · MySQL · KaTeX.

## Menjalankan di komputer
1. Pasang Node.js 18+ dan MySQL 8 (atau MariaDB).
2. Buat database `kombinara`, salin `.env.example` → `.env`, isi `DATABASE_URL` (atau `DB_HOST/DB_USER/DB_PASSWORD/DB_NAME`).
3. `npm install` lalu `npm start` → buka http://localhost:3000
Tabel dibuat otomatis saat server pertama kali berjalan, termasuk akun guru dari `TEACHER_USERNAME` / `TEACHER_PASSWORD`.

## Online di Railway (satu layanan untuk web + database)
1. Unggah folder ini ke repositori GitHub.
2. Railway → New Project → Deploy from GitHub repo.
3. Di proyek yang sama: New → Database → MySQL.
4. Di layanan web → Variables: `DATABASE_URL=${{MySQL.MYSQL_URL}}`, `JWT_SECRET`, `TEACHER_USERNAME`, `TEACHER_PASSWORD`, `NODE_ENV=production`.
5. Settings → Networking → Generate Domain. Selesai.

## Alur di kelas
1. Guru masuk → **Siswa**: impor akun (`NIS;Nama;username;sandi`).
2. **Kendali Kelas P1**: buka *Pendahuluan* → siswa mengerjakan diagnostik & pemantik.
3. **Kelompok & Peran**: bentuk kelompok heterogen 4 orang dari hasil diagnostik; tetapkan satu Pencatat per kelompok.
4. Buka Fase 1 → 6 sesuai waktu modul. Halaman siswa terbuka otomatis.
5. LKPD kelompok yang dikumpulkan langsung masuk **Presentasi**; guru memilih kelompok dan menampilkan *Layar proyektor*.
6. **Jawaban & Penilaian**: rubrik 0–4 (LKPD-K, LKPD-I), rubrik presentasi & kolaborasi 1–4.
7. **Laporan**: nilai formatif (0,30·K + 0,35·I + 0,20·presentasi + 0,15·kolaborasi), capaian per indikator, unduh CSV/JSON.
8. Pertemuan 2: **Kelompok & Peran → P2 → Salin dari Pertemuan 1 & gilir peran**.

Pre-test/post-test tidak ada di website (dikerjakan di kertas). Kuis = latihan mandiri, bukan data penelitian.
Kartu tantangan T1–T3: isi soalnya diisi guru di menu **Kartu Tantangan** (tidak ada di modul).
