# Panduan Menjalankan, Deploy Ulang, dan Reset Data KOMBINARA

## 1. Variabel lingkungan
| Variabel | Isi |
|---|---|
| `DATABASE_URL` | `mysql://user:password@host:3306/kombinara`. Di Railway otomatis tersedia sebagai `MYSQL_URL`, dan keduanya diterima |
| `JWT_SECRET` | Teks acak panjang (min. 32 karakter). Mengubahnya membuat semua sesi lama keluar |
| `TEACHER_USERNAME`, `TEACHER_PASSWORD`, `TEACHER_NAME` | Akun guru dibuat otomatis saat server pertama kali menyala jika belum ada |
| `NODE_ENV` | `production` |

Kredensial tidak ditulis di kode frontend. Tabel dibuat otomatis dari `server/schema.sql` saat server menyala (`CREATE TABLE IF NOT EXISTS`), jadi tidak perlu migrasi manual.

## 2. Menjalankan di komputer sendiri
1. Pasang Node.js 18+ dan MySQL/MariaDB, lalu buat database `kombinara`.
2. Salin `.env.example` menjadi `.env`, lalu isi seperti tabel di atas.
3. Jalankan `npm install`, lalu `npm start`.
4. Buka http://localhost:3000 dan masuk dengan akun guru.

## 3. Deploy ulang di Railway (sama dengan sebelumnya)
1. Ganti isi repositori GitHub dengan folder ini. Jangan sertakan `node_modules` dan `.env`.
2. Commit dan push. Railway akan membangun ulang otomatis dengan `npm start`.
3. Pastikan layanan web punya variabel pada §1 dan terhubung ke layanan MySQL Railway.
4. Setelah status **Active**, buka domain Railway lalu cek: halaman utama, login guru, Dasbor Guru, dan Kendali Kelas P1.

## 4. Mengosongkan data lama (siswa, kelompok, jawaban, nilai)
Data lama tersimpan di database MySQL Railway, bukan di kode. Mengganti kode saja tidak menghapusnya. Browser hanya menyimpan pilihan tema terang/gelap.

1. **Cadangkan dulu.** Pakai menu Backups di Railway, atau dari komputer:
   `mysqldump --single-transaction "<MYSQL_URL Railway>" > cadangan-sebelum-reset.sql`
2. **Uji kering**, untuk melihat jumlah data yang akan dihapus tanpa menghapus apa pun:
   `DATABASE_URL="<MYSQL_URL Railway>" npm run reset-data`
3. **Hapus:**
   `DATABASE_URL="<MYSQL_URL Railway>" npm run reset-data -- --confirm`
4. **Verifikasi:**
   - Dasbor Guru menunjukkan 0 siswa dan 0 kelompok.
   - Akun siswa lama tidak bisa masuk.
   - Semua tahap berstatus Terkunci.
5. Simpan file cadangan di tempat aman dan **jangan** impor kembali ke database baru.

Yang dihapus:
- akun siswa;
- kelompok dan anggotanya;
- semua jawaban dan nilai;
- catatan pembukaan kartu petunjuk;
- urutan presentasi dan tanggapan galeri;
- pengumuman;
- status tahap (dikembalikan ke Terkunci).

Yang dipertahankan: akun guru, struktur tabel, isi kartu tantangan, serta seluruh materi, LKPD, dan fitur.

Langkah 1–3 harus kau jalankan sendiri, karena butuh akses ke database Railway-mu. Saya tidak punya akses ke sana.

## 5. Mendaftarkan siswa baru
Dasbor Guru → **Siswa**: tambah satu per satu atau tempel daftar sekaligus. Lalu buka **Kelompok & Peran** untuk membuat kelompok dan menempatkan siswa.
