/* Reset data pengguna & aktivitas KOMBINARA (untuk deployment ulang dengan kelas baru).
   DIHAPUS : semua akun siswa, kelompok & anggota, jawaban, nilai, pembukaan kartu petunjuk, urutan presentasi,
             tanggapan galeri, pengumuman, dan status kegiatan (dikembalikan ke "Terkunci").
   DIPERTAHANKAN : struktur tabel, akun guru, isi kartu tantangan, seluruh kode dan konten pembelajaran.
   Pemakaian (database yang ditunjuk DATABASE_URL):
     node server/reset-data.js            → hanya menampilkan jumlah baris yang akan dihapus (aman)
     node server/reset-data.js --confirm  → menghapus
   Buat cadangan dulu, mis.: mysqldump --single-transaction <database> > cadangan-sebelum-reset.sql */
require('./env');
const { pool, q, migrate } = require('./db');

const TABLES = ['responses', 'presentations', 'hint_openings', 'scores', 'submissions', 'group_members', 'kgroups', 'announcements'];

(async () => {
  const confirm = process.argv.includes('--confirm');
  await migrate();
  const counts = {};
  for (const t of TABLES) counts[t] = (await q(`SELECT COUNT(*) n FROM ${t}`))[0].n;
  counts['users (siswa)'] = (await q("SELECT COUNT(*) n FROM users WHERE role='student'"))[0].n;
  console.log('Data yang akan dihapus:', counts);
  if (!confirm) { console.log('\nUji kering: belum ada yang dihapus. Jalankan dengan --confirm untuk menghapus.'); await pool.end(); return; }
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    for (const t of TABLES) await c.query(`DELETE FROM ${t}`);
    await c.query("DELETE FROM users WHERE role='student'");
    await c.query("UPDATE activity_state SET status='locked'");
    await c.query('UPDATE class_state SET phase=-1, presenting_group_id=NULL');
    await c.commit();
  } catch (e) { await c.rollback(); console.error('Reset dibatalkan:', e.message); process.exitCode = 1; c.release(); await pool.end(); return; }
  c.release();
  const left = {};
  for (const t of TABLES) left[t] = (await q(`SELECT COUNT(*) n FROM ${t}`))[0].n;
  left['users (siswa)'] = (await q("SELECT COUNT(*) n FROM users WHERE role='student'"))[0].n;
  left['users (guru)'] = (await q("SELECT COUNT(*) n FROM users WHERE role='teacher'"))[0].n;
  console.log('Selesai. Sisa baris:', left);
  await pool.end();
})().catch(e => { console.error(e); process.exit(1); });
