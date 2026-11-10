const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const url = process.env.DATABASE_URL || process.env.MYSQL_URL;
const pool = url
  ? mysql.createPool({ uri: url, connectionLimit: 10, dateStrings: true })
  : mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: +(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'kombinara',
      connectionLimit: 10,
      dateStrings: true
    });

async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Transaksi: semua perubahan status aktivitas dilakukan atomik agar siswa tidak pernah melihat keadaan setengah jadi.
async function tx(fn) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const r = await fn(async (sql, params = []) => (await c.query(sql, params))[0]);
    await c.commit();
    return r;
  } catch (e) { await c.rollback(); throw e; }
  finally { c.release(); }
}

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  for (const stmt of sql.split(/;\s*\n/).map(s => s.replace(/--.*$/gm, '').trim()).filter(Boolean)) {
    await pool.query(stmt);
  }
  for (const m of [1, 2]) await q('INSERT IGNORE INTO class_state (meeting_no, phase) VALUES (?, -1)', [m]);
  // Status aktivitas (kendali manual guru). Data lama (kolom phase) diterjemahkan sekali saat tabel masih kosong.
  const SLUGS = ['pendahuluan', 'orientasi', 'organisasi', 'investigasi', 'presentasi', 'evaluasi', 'penutup'];
  for (const m of [1, 2]) {
    const [{ n }] = await q('SELECT COUNT(*) n FROM activity_state WHERE meeting_no=?', [m]);
    if (n) continue;
    const [cs] = await q('SELECT phase FROM class_state WHERE meeting_no=?', [m]);
    const ph = cs ? cs.phase : -1;
    for (let i = 0; i < SLUGS.length; i++)
      await q('INSERT IGNORE INTO activity_state (meeting_no, slug, status) VALUES (?,?,?)', [m, SLUGS[i], ph < 0 ? 'locked' : i < ph ? 'completed' : i === ph ? 'active' : 'locked']);
  }
  const ch = [['T1', 'Susunan huruf dengan unsur yang sama'], ['T2', 'Duduk melingkar'], ['T3', 'Kombinasi gabungan dua kelompok']];
  for (const [c, t] of ch) await q('INSERT IGNORE INTO challenges (code, title, text) VALUES (?,?,NULL)', [c, t]);
  // Akun guru awal (ubah kata sandi setelah login pertama)
  const [{ n }] = await q("SELECT COUNT(*) n FROM users WHERE role='teacher'");
  if (!n) {
    const user = process.env.TEACHER_USERNAME || 'guru';
    const pass = process.env.TEACHER_PASSWORD || 'kombinara2026';
    await q("INSERT INTO users (username, password_hash, name, role) VALUES (?,?,?, 'teacher')",
      [user, await bcrypt.hash(pass, 10), process.env.TEACHER_NAME || 'Guru Matematika']);
    console.log(`[KOMBINARA] Akun guru dibuat: ${user}`);
  }
}

module.exports = { pool, q, tx, migrate };
