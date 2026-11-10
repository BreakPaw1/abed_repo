require('./env');
const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const { q, tx, migrate } = require('./db');
const KEYS = require('./keys');

const app = express();
const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
if (!process.env.JWT_SECRET) console.warn('[KOMBINARA] JWT_SECRET belum diatur — wajib diatur di produksi.');
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));
app.use(cookieParser());

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const MEETINGS = [1, 2];
const GROUP_KINDS = ['group_lkpd', 'group_orient'];
const USER_KINDS = ['pemantik', 'orientation', 'individual', 'reflection', 'quiz', 'conclusion'];
/* Kendali manual guru: setiap aktivitas berstatus locked | active | completed.
   Urutan SLUGS = urutan aktivitas. Hanya guru yang dapat mengubah status (endpoint /api/t/activity, /api/t/advance). */
const SLUGS = ['pendahuluan', 'orientasi', 'organisasi', 'investigasi', 'presentasi', 'evaluasi', 'penutup'];
// aktivitas pemilik setiap jenis jawaban
const KIND_SLUG = { pemantik: 'pendahuluan', orientation: 'orientasi', group_orient: 'organisasi', group_lkpd: 'investigasi', individual: 'evaluasi', conclusion: 'penutup', reflection: 'penutup', quiz: 'penutup' };
const json = s => { try { return JSON.parse(s); } catch { return {}; } };
const meetingOk = m => MEETINGS.includes(+m);

/* ───────── auth ───────── */
function setSession(res, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '12h' });
  res.cookie('kb_token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 12 * 3600e3 });
}
const auth = role => wrap(async (req, res, next) => {
  try {
    const p = jwt.verify(req.cookies.kb_token || '', SECRET);
    const [u] = await q('SELECT id, username, name, role, nis, class_name FROM users WHERE id=?', [p.id]);
    if (!u) throw 0;
    if (role && u.role !== role) return res.status(403).json({ error: 'Akses ditolak.' });
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Silakan login terlebih dahulu.' }); }
});

const attempts = new Map();
app.post('/api/login', wrap(async (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const k = req.ip + '|' + username.toLowerCase();
  const a = attempts.get(k) || { n: 0, t: Date.now() };
  if (a.n >= 8 && Date.now() - a.t < 5 * 60e3) return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi 5 menit lagi.' });
  const [u] = await q('SELECT * FROM users WHERE username=?', [username.trim().toLowerCase()]);
  if (!u || !(await bcrypt.compare(password, u.password_hash))) {
    attempts.set(k, { n: a.n + 1, t: a.n ? a.t : Date.now() });
    return res.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' });
  }
  attempts.delete(k);
  setSession(res, u);
  res.json({ id: u.id, name: u.name, role: u.role });
}));
app.post('/api/logout', (req, res) => { res.clearCookie('kb_token'); res.json({ ok: true }); });
app.get('/api/me', auth(), (req, res) => res.json(req.user));
app.put('/api/me/password', auth(), wrap(async (req, res) => {
  const { old_password, new_password } = req.body || {};
  if (!new_password || new_password.length < 6) return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
  const [u] = await q('SELECT password_hash FROM users WHERE id=?', [req.user.id]);
  if (!(await bcrypt.compare(old_password || '', u.password_hash))) return res.status(400).json({ error: 'Kata sandi lama salah.' });
  await q('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(new_password, 10), req.user.id]);
  res.json({ ok: true });
}));

/* ───────── helpers ───────── */
async function membership(meeting, userId) {
  const [m] = await q(`SELECT gm.group_id, gm.role, g.name group_name FROM group_members gm JOIN kgroups g ON g.id=gm.group_id
                       WHERE gm.meeting_no=? AND gm.user_id=?`, [meeting, userId]);
  return m || null;
}
async function groupMembers(meeting, groupId) {
  return q(`SELECT u.id, u.name, gm.role FROM group_members gm JOIN users u ON u.id=gm.user_id
            WHERE gm.meeting_no=? AND gm.group_id=? ORDER BY FIELD(gm.role,'Pencatat','Pemeriksa','Penyaji','Pengatur Waktu'), u.name`, [meeting, groupId]);
}
const currentSlug = acts => [...SLUGS].reverse().find(s => acts[s] === 'active') || null;
const legacyPhase = acts => { const c = currentSlug(acts); if (c) return SLUGS.indexOf(c); let mx = -1; SLUGS.forEach((s, i) => { if (acts[s] === 'completed') mx = i; }); return mx; };
async function actStates(meeting) {
  const out = Object.fromEntries(SLUGS.map(s => [s, 'locked']));
  for (const r of await q('SELECT slug, status FROM activity_state WHERE meeting_no=?', [meeting])) out[r.slug] = r.status;
  return out;
}
async function state(meeting) {
  const [s] = await q('SELECT * FROM class_state WHERE meeting_no=?', [meeting]);
  const acts = await actStates(meeting);
  return { ...s, acts, current: currentSlug(acts), phase: legacyPhase(acts) };
}
// Hak akses siswa — diterapkan di server, bukan hanya di tampilan.
// Menulis: aktivitas harus Active (kuis latihan mandiri boleh selama Penutup sudah dibuka). Membaca: aktivitas tidak boleh Locked.
const canWrite = (st, kind) => kind === 'quiz' ? st.acts[KIND_SLUG[kind]] !== 'locked' : st.acts[KIND_SLUG[kind]] === 'active';
const canRead = (st, kind) => st.acts[KIND_SLUG[kind]] !== 'locked';
const closedMsg = (st, kind) => st.acts[KIND_SLUG[kind]] === 'completed' ? 'Aktivitas ini sudah ditutup oleh guru.' : 'Kegiatan ini belum dibuka oleh guru.';
async function syncLegacy(t, m) {
  const acts = Object.fromEntries(SLUGS.map(s => [s, 'locked']));
  for (const r of await t('SELECT slug, status FROM activity_state WHERE meeting_no=?', [m])) acts[r.slug] = r.status;
  await t('UPDATE class_state SET phase=? WHERE meeting_no=?', [legacyPhase(acts), m]);
}
function subOut(s) { return s ? { ...s, data: json(s.data) } : null; }

/* ───────── siswa ───────── */
app.get('/api/student/overview', auth('student'), wrap(async (req, res) => {
  const uid = req.user.id;
  const meetings = {};
  for (const m of MEETINGS) {
    const mem = await membership(m, uid);
    const st = await state(m);
    const subs = await q(`SELECT kind, status, submitted_at, auto_score, updated_at FROM submissions
                          WHERE meeting_no=? AND (owner_key=? OR (owner_key=? AND kind IN ('group_lkpd','group_orient')))`,
      [m, 'u:' + uid, mem ? 'g:' + mem.group_id : '-']);
    meetings[m] = {
      phase: st.phase, acts: st.acts, current: st.current, presenting_group_id: st.presenting_group_id,
      group: mem ? { id: mem.group_id, name: mem.group_name, role: mem.role, members: await groupMembers(m, mem.group_id) } : null,
      subs: Object.fromEntries(subs.map(s => [s.kind, s]))
    };
  }
  const scores = await q(`SELECT meeting_no, kind, value, feedback, data FROM scores WHERE target_key=? OR target_key IN
    (SELECT CONCAT('g:', group_id) FROM group_members WHERE user_id=? AND meeting_no=scores.meeting_no)`, ['u:' + uid, uid]);
  const ann = await q('SELECT id, text, created_at FROM announcements ORDER BY id DESC LIMIT 5');
  res.json({ user: req.user, meetings, scores: scores.map(s => ({ ...s, data: json(s.data) })), announcements: ann });
}));

async function ownerFor(req, meeting, kind) {
  if (GROUP_KINDS.includes(kind)) {
    const mem = await membership(meeting, req.user.id);
    if (!mem) return { error: 'Kamu belum dimasukkan ke kelompok oleh guru.' };
    return { key: 'g:' + mem.group_id, group_id: mem.group_id, role: mem.role };
  }
  if (USER_KINDS.includes(kind)) return { key: 'u:' + req.user.id, user_id: req.user.id };
  return { error: 'Jenis aktivitas tidak dikenal.' };
}

app.get('/api/sub/:m/:kind', auth('student'), wrap(async (req, res) => {
  const { m, kind } = req.params;
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  const o = await ownerFor(req, +m, kind);
  if (o.error) return res.status(400).json(o);
  const st = await state(+m);
  if (!canRead(st, kind)) return res.status(403).json({ error: 'Kegiatan ini belum dibuka oleh guru.' });
  const [s] = await q('SELECT * FROM submissions WHERE meeting_no=? AND kind=? AND owner_key=?', [m, kind, o.key]);
  let extra = {};
  if (kind === 'quiz' && s && s.status === 'submitted') extra.review = KEYS[m].kuis;
  if (kind === 'group_orient' || kind === 'group_lkpd') {
    // jawaban individu anggota kelompok pada Langkah 1–2 sebagai bahan diskusi
    const members = await groupMembers(+m, o.group_id);
    const rows = members.length ? await q(`SELECT user_id, data FROM submissions WHERE meeting_no=? AND kind='orientation' AND user_id IN (?)`, [m, members.map(x => x.id)]) : [];
    extra.memberOrientation = rows.map(r => ({ name: members.find(x => x.id === r.user_id)?.name, data: json(r.data) }));
    extra.hints = (await q('SELECT code, opened_at FROM hint_openings WHERE meeting_no=? AND group_id=?', [m, o.group_id]));
  }
  const [sc] = await q("SELECT value, feedback, data FROM scores WHERE meeting_no=? AND target_key=? AND kind=?",
    [m, o.key, kind === 'group_lkpd' ? 'lkpd_k' : kind === 'individual' ? 'lkpd_i' : '-']);
  res.json({ sub: subOut(s), role: o.role || null, open: canWrite(st, kind), score: sc ? { ...sc, data: json(sc.data) } : null, ...extra });
}));

app.put('/api/sub/:m/:kind', auth('student'), wrap(async (req, res) => {
  const { m, kind } = req.params;
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  const o = await ownerFor(req, +m, kind);
  if (o.error) return res.status(400).json(o);
  const st = await state(+m);
  if (!canWrite(st, kind)) return res.status(403).json({ error: closedMsg(st, kind) });
  if (GROUP_KINDS.includes(kind) && o.role !== 'Pencatat')
    return res.status(403).json({ error: 'Hanya Pencatat kelompok yang dapat menulis jawaban kelompok.' });
  const { data = {}, version = 0, submit = false, photo } = req.body || {};
  const dataStr = JSON.stringify(data);
  if (dataStr.length > 200000) return res.status(413).json({ error: 'Jawaban terlalu panjang.' });
  if (photo && photo.length > 4.5e6) return res.status(413).json({ error: 'Foto terlalu besar (maks ±3 MB).' });
  const [cur] = await q('SELECT * FROM submissions WHERE meeting_no=? AND kind=? AND owner_key=?', [m, kind, o.key]);
  if (cur && ['submitted', 'reviewed'].includes(cur.status))
    return res.status(409).json({ error: 'Jawaban sudah dikumpulkan dan dikunci.', sub: subOut(cur) });
  if (cur && +version !== cur.version)
    return res.status(409).json({ error: 'Jawaban sudah diubah dari perangkat lain. Muat ulang untuk melihat versi terbaru.', sub: subOut(cur) });
  let auto = null;
  if (kind === 'quiz' && submit) {
    const key = KEYS[m].kuis; auto = 0;
    key.forEach((k, i) => { if (+data[i] === k.key) auto++; });
    auto = auto / key.length * 100;
  }
  const status = submit ? 'submitted' : 'saved';
  if (!cur) {
    await q(`INSERT INTO submissions (meeting_no, kind, owner_key, user_id, group_id, data, photo, status, version, auto_score, updated_by, submitted_at)
             VALUES (?,?,?,?,?,?,?,?,1,?,?,?)`, [m, kind, o.key, o.user_id || null, o.group_id || null, dataStr, photo || null, status, auto, req.user.id, submit ? new Date() : null]);
  } else {
    await q(`UPDATE submissions SET data=?, photo=COALESCE(?, photo), status=?, version=version+1, auto_score=?, updated_by=?, submitted_at=?
             WHERE id=?`, [dataStr, photo === '' ? null : (photo || null), status, auto, req.user.id, submit ? new Date() : null, cur.id]);
    if (photo === '') await q('UPDATE submissions SET photo=NULL WHERE id=?', [cur.id]);
  }
  if (kind === 'group_lkpd' && submit)
  {
    const [{ mx }] = await q('SELECT COALESCE(MAX(order_no),0) mx FROM presentations WHERE meeting_no=?', [m]);
    await q('INSERT IGNORE INTO presentations (meeting_no, group_id, order_no) VALUES (?,?,?)', [m, o.group_id, mx + 1]);
  }
  const [s] = await q('SELECT * FROM submissions WHERE meeting_no=? AND kind=? AND owner_key=?', [m, kind, o.key]);
  res.json({ sub: subOut(s), review: kind === 'quiz' && submit ? KEYS[m].kuis : undefined });
}));

app.post('/api/hint/:m/:code', auth('student'), wrap(async (req, res) => {
  const { m, code } = req.params;
  const mem = await membership(+m, req.user.id);
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  if (!mem) return res.status(400).json({ error: 'Kamu belum memiliki kelompok.' });
  if ((await state(+m)).acts.investigasi !== 'active') return res.status(403).json({ error: 'Kartu petunjuk hanya dapat dibuka saat aktivitas berlangsung.' });
  if (!/^P[1-6]$/.test(code)) return res.status(400).json({ error: 'Kartu tidak dikenal.' });
  await q('INSERT IGNORE INTO hint_openings (meeting_no, group_id, user_id, code) VALUES (?,?,?,?)', [m, mem.group_id, req.user.id, code]);
  res.json({ ok: true });
}));

async function galleryData(m) {
  const subs = await q(`SELECT s.group_id, s.data, s.photo IS NOT NULL has_photo, s.submitted_at, s.status, g.name
                        FROM submissions s JOIN kgroups g ON g.id=s.group_id WHERE s.meeting_no=? AND s.kind='group_lkpd'
                        AND s.status IN ('submitted','reviewed')`, [m]);
  const pres = await q('SELECT group_id, order_no, status FROM presentations WHERE meeting_no=? ORDER BY order_no', [m]);
  const resp = await q(`SELECT r.id, r.target_group_id, r.stance, r.text, r.created_at, u.name, g.name group_name FROM responses r
                        JOIN users u ON u.id=r.user_id LEFT JOIN kgroups g ON g.id=r.from_group_id WHERE r.meeting_no=? ORDER BY r.id`, [m]);
  const groups = [];
  for (const s of subs) groups.push({ id: s.group_id, name: s.name, data: json(s.data), has_photo: !!s.has_photo,
    submitted_at: s.submitted_at, members: await groupMembers(m, s.group_id),
    order: pres.find(p => p.group_id === s.group_id)?.order_no ?? 99, pstatus: pres.find(p => p.group_id === s.group_id)?.status || 'queued' });
  groups.sort((a, b) => a.order - b.order);
  const st = await state(m);
  return { groups, responses: resp, presenting_group_id: st.presenting_group_id, phase: st.phase };
}
app.get('/api/gallery/:m', auth(), wrap(async (req, res) => {
  if (!meetingOk(req.params.m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  const st = await state(+req.params.m);
  if (req.user.role === 'student' && st.acts.presentasi === 'locked') return res.json({ groups: [], responses: [], locked: true, phase: st.phase });
  res.json(await galleryData(+req.params.m));
}));
app.get('/api/photo/:m/:groupId', auth(), wrap(async (req, res) => {
  const [s] = await q("SELECT photo, status FROM submissions WHERE meeting_no=? AND kind='group_lkpd' AND group_id=?", [req.params.m, req.params.groupId]);
  if (!s || !s.photo) return res.status(404).end();
  if (req.user.role === 'student') {
    const mem = await membership(+req.params.m, req.user.id);
    const own = mem && mem.group_id === +req.params.groupId;
    if (!own && ((await state(+req.params.m)).acts.presentasi === 'locked' || s.status === 'saved')) return res.status(403).end();
  }
  const mt = /^data:(image\/(png|jpeg|webp));base64,(.*)$/.exec(s.photo);
  if (!mt) return res.status(404).end();
  res.type(mt[1]).send(Buffer.from(mt[3], 'base64'));
}));
app.post('/api/response/:m/:gid', auth('student'), wrap(async (req, res) => {
  const { m, gid } = req.params;
  const { stance, text } = req.body || {};
  if (!['setuju', 'tidak setuju'].includes(stance) || !text || text.trim().length < 5)
    return res.status(400).json({ error: 'Lengkapi tanggapan: "Kami setuju/tidak setuju dengan ... karena ..."' });
  const st = await state(+m);
  if (st.acts.presentasi !== 'active') return res.status(403).json({ error: st.acts.presentasi === 'completed' ? 'Aktivitas ini sudah ditutup oleh guru.' : 'Aktivitas ini belum dibuka oleh guru.' });
  const mem = await membership(+m, req.user.id);
  if (mem && mem.group_id === +gid) return res.status(400).json({ error: 'Tanggapan diberikan untuk kelompok lain.' });
  await q('INSERT INTO responses (meeting_no, target_group_id, from_group_id, user_id, stance, text) VALUES (?,?,?,?,?,?)',
    [m, gid, mem ? mem.group_id : null, req.user.id, stance, text.trim().slice(0, 1500)]);
  res.json({ ok: true });
}));
app.get('/api/challenges', auth(), wrap(async (req, res) => {
  if (req.user.role === 'student') {
    // kartu tantangan ada di aktivitas penutup; tidak dikirim selama penutup masih terkunci
    const locked = (await Promise.all(MEETINGS.map(actStates))).every(a => a.penutup === 'locked');
    if (locked) return res.json([]);
  }
  res.json(await q('SELECT * FROM challenges ORDER BY code'));
}));
app.get('/api/state/:m', auth(), wrap(async (req, res) => {
  if (!meetingOk(req.params.m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  res.json(await state(+req.params.m));
}));

/* ───────── guru ───────── */
const T = auth('teacher');
app.get('/api/t/overview', T, wrap(async (req, res) => {
  const [{ students }] = await q("SELECT COUNT(*) students FROM users WHERE role='student'");
  const [{ groups }] = await q('SELECT COUNT(*) AS `groups` FROM kgroups');
  const out = { students, groups, meetings: {} };
  for (const m of MEETINGS) {
    const st = await state(m);
    const counts = await q("SELECT kind, status, COUNT(*) n FROM submissions WHERE meeting_no=? GROUP BY kind, status", [m]);
    const [{ assigned }] = await q('SELECT COUNT(*) assigned FROM group_members WHERE meeting_no=?', [m]);
    out.meetings[m] = { phase: st.phase, acts: st.acts, current: st.current, counts, assigned };
  }
  out.announcements = await q('SELECT * FROM announcements ORDER BY id DESC');
  res.json(out);
}));

app.get('/api/t/students', T, wrap(async (req, res) => {
  res.json(await q(`SELECT u.id, u.username, u.name, u.nis, u.class_name,
    (SELECT g.name FROM group_members gm JOIN kgroups g ON g.id=gm.group_id WHERE gm.user_id=u.id AND gm.meeting_no=1) g1,
    (SELECT g.name FROM group_members gm JOIN kgroups g ON g.id=gm.group_id WHERE gm.user_id=u.id AND gm.meeting_no=2) g2
    FROM users u WHERE role='student' ORDER BY u.name`));
}));
app.post('/api/t/students', T, wrap(async (req, res) => {
  const list = Array.isArray(req.body.students) ? req.body.students : [req.body];
  const created = [], errors = [];
  for (const s of list) {
    const username = String(s.username || '').trim().toLowerCase();
    const name = String(s.name || '').trim();
    const password = String(s.password || '');
    if (!/^[a-z0-9._-]{3,40}$/.test(username) || !name || password.length < 6) { errors.push(`${username || name || '?'}: data tidak lengkap (username 3–40 huruf/angka, sandi ≥ 6)`); continue; }
    try {
      await q("INSERT INTO users (username, password_hash, name, nis, class_name, role) VALUES (?,?,?,?,?, 'student')",
        [username, await bcrypt.hash(password, 10), name, s.nis || null, s.class_name || 'XII-7']);
      created.push(username);
    } catch (e) { errors.push(`${username}: ${e.code === 'ER_DUP_ENTRY' ? 'username sudah dipakai' : 'gagal'}`); }
  }
  res.json({ created, errors });
}));
app.put('/api/t/students/:id', T, wrap(async (req, res) => {
  const { name, nis, password } = req.body || {};
  if (name) await q("UPDATE users SET name=?, nis=? WHERE id=? AND role='student'", [name, nis || null, req.params.id]);
  if (password) {
    if (password.length < 6) return res.status(400).json({ error: 'Sandi minimal 6 karakter.' });
    await q("UPDATE users SET password_hash=? WHERE id=? AND role='student'", [await bcrypt.hash(password, 10), req.params.id]);
  }
  res.json({ ok: true });
}));
app.delete('/api/t/students/:id', T, wrap(async (req, res) => {
  await q("DELETE FROM submissions WHERE user_id=?", [req.params.id]);
  await q("DELETE FROM users WHERE id=? AND role='student'", [req.params.id]);
  res.json({ ok: true });
}));

app.get('/api/t/groups/:m', T, wrap(async (req, res) => {
  const groups = await q('SELECT * FROM kgroups ORDER BY id');
  for (const g of groups) g.members = await groupMembers(+req.params.m, g.id);
  const unassigned = await q(`SELECT id, name FROM users WHERE role='student' AND id NOT IN
    (SELECT user_id FROM group_members WHERE meeting_no=?) ORDER BY name`, [req.params.m]);
  res.json({ groups, unassigned });
}));
app.post('/api/t/groups', T, wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Nama kelompok wajib diisi.' });
  try { await q('INSERT INTO kgroups (name) VALUES (?)', [name]); } catch { return res.status(400).json({ error: 'Nama kelompok sudah ada.' }); }
  res.json({ ok: true });
}));
app.delete('/api/t/groups/:id', T, wrap(async (req, res) => {
  const [{ n }] = await q("SELECT COUNT(*) n FROM submissions WHERE group_id=?", [req.params.id]);
  if (n) return res.status(400).json({ error: 'Kelompok sudah memiliki jawaban; tidak dapat dihapus.' });
  await q('DELETE FROM kgroups WHERE id=?', [req.params.id]); res.json({ ok: true });
}));
app.put('/api/t/members/:m', T, wrap(async (req, res) => {
  const { user_id, group_id, role } = req.body || {};
  const m = +req.params.m;
  if (!group_id) await q('DELETE FROM group_members WHERE meeting_no=? AND user_id=?', [m, user_id]);
  else await q(`INSERT INTO group_members (meeting_no, user_id, group_id, role) VALUES (?,?,?,?)
               ON DUPLICATE KEY UPDATE group_id=VALUES(group_id), role=VALUES(role)`, [m, user_id, group_id, role || null]);
  res.json({ ok: true });
}));
// Pertemuan 2: salin kelompok Pertemuan 1 dan gilir peran
app.post('/api/t/members/copy', T, wrap(async (req, res) => {
  const R = ['Pencatat', 'Pemeriksa', 'Penyaji', 'Pengatur Waktu'];
  const rows = await q('SELECT * FROM group_members WHERE meeting_no=1');
  for (const r of rows) {
    const i = R.indexOf(r.role);
    await q(`INSERT INTO group_members (meeting_no, user_id, group_id, role) VALUES (2,?,?,?)
             ON DUPLICATE KEY UPDATE group_id=VALUES(group_id), role=VALUES(role)`, [r.user_id, r.group_id, i < 0 ? null : R[(i + 1) % 4]]);
  }
  res.json({ copied: rows.length });
}));

app.put('/api/t/state/:m', T, wrap(async (req, res) => {
  if (!meetingOk(req.params.m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  const { presenting_group_id } = req.body || {};
  if (presenting_group_id !== undefined) {
    await q('UPDATE class_state SET presenting_group_id=? WHERE meeting_no=?', [presenting_group_id || null, req.params.m]);
    if (presenting_group_id) {
      await q("UPDATE presentations SET status='done' WHERE meeting_no=? AND status='presenting'", [req.params.m]);
      await q("UPDATE presentations SET status='presenting' WHERE meeting_no=? AND group_id=?", [req.params.m, presenting_group_id]);
    }
  }
  res.json(await state(+req.params.m));
}));
/* ── Kendali manual guru atas aktivitas (Locked / Active / Completed) ── */
async function applyActivity(m, slug, status) {
  const idx = SLUGS.indexOf(slug);
  await tx(async t => {
    if (status === 'active') {
      // hanya satu aktivitas aktif: yang lain ditutup (bila lebih awal) atau dikunci kembali (bila lebih akhir)
      for (const r of await t("SELECT slug FROM activity_state WHERE meeting_no=? AND status='active' AND slug<>?", [m, slug]))
        await t('UPDATE activity_state SET status=? WHERE meeting_no=? AND slug=?', [SLUGS.indexOf(r.slug) < idx ? 'completed' : 'locked', m, r.slug]);
    }
    await t('UPDATE activity_state SET status=? WHERE meeting_no=? AND slug=?', [status, m, slug]);
    await syncLegacy(t, m);
  });
}
app.put('/api/t/activity/:m/:slug', T, wrap(async (req, res) => {
  const { m, slug } = req.params;
  const status = (req.body || {}).status;
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  if (!SLUGS.includes(slug) || !['locked', 'active', 'completed'].includes(status)) return res.status(400).json({ error: 'Status aktivitas tidak valid.' });
  await applyActivity(+m, slug, status);
  res.json(await state(+m));
}));
// Selesaikan & Lanjutkan: tutup aktivitas yang sedang aktif lalu buka aktivitas berikutnya (satu transaksi)
app.post('/api/t/advance/:m', T, wrap(async (req, res) => {
  const m = +req.params.m;
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  const result = await tx(async t => {
    const acts = Object.fromEntries(SLUGS.map(s => [s, 'locked']));
    for (const r of await t('SELECT slug, status FROM activity_state WHERE meeting_no=? FOR UPDATE', [m])) acts[r.slug] = r.status;
    const cur = currentSlug(acts);
    let base = cur ? SLUGS.indexOf(cur) : -1;
    if (!cur) SLUGS.forEach((s, i) => { if (acts[s] === 'completed') base = i; });
    const next = SLUGS.slice(base + 1).find(s => acts[s] === 'locked') || null;
    if (cur) await t("UPDATE activity_state SET status='completed' WHERE meeting_no=? AND slug=?", [m, cur]);
    if (next) await t("UPDATE activity_state SET status='active' WHERE meeting_no=? AND slug=?", [m, next]);
    await syncLegacy(t, m);
    return { completed: cur, opened: next };
  });
  res.json({ ...result, state: await state(m) });
}));
app.post('/api/t/activity-reset/:m', T, wrap(async (req, res) => {
  const m = +req.params.m;
  if (!meetingOk(m)) return res.status(404).json({ error: 'Pertemuan tidak ada.' });
  await tx(async t => { await t("UPDATE activity_state SET status='locked' WHERE meeting_no=?", [m]); await syncLegacy(t, m); });
  res.json(await state(m));
}));

app.put('/api/t/present-order/:m', T, wrap(async (req, res) => {
  const order = req.body.order || [];
  for (let i = 0; i < order.length; i++) await q('UPDATE presentations SET order_no=? WHERE meeting_no=? AND group_id=?', [i + 1, req.params.m, order[i]]);
  res.json({ ok: true });
}));
app.delete('/api/t/response/:id', T, wrap(async (req, res) => { await q('DELETE FROM responses WHERE id=?', [req.params.id]); res.json({ ok: true }); }));

app.get('/api/t/monitor/:m', T, wrap(async (req, res) => {
  const m = +req.params.m;
  const st = await state(m);
  const groups = await q('SELECT * FROM kgroups ORDER BY id');
  const subs = await q('SELECT id, kind, owner_key, user_id, group_id, status, auto_score, submitted_at, updated_at FROM submissions WHERE meeting_no=?', [m]);
  const hints = await q('SELECT group_id, code, opened_at FROM hint_openings WHERE meeting_no=?', [m]);
  const scores = await q('SELECT kind, target_key, value FROM scores WHERE meeting_no=?', [m]);
  for (const g of groups) {
    g.members = await groupMembers(m, g.id);
    g.subs = subs.filter(s => s.group_id === g.id && s.owner_key === 'g:' + g.id);
    g.hints = hints.filter(h => h.group_id === g.id);
  }
  const students = await q("SELECT id, name, nis FROM users WHERE role='student' ORDER BY name");
  for (const s of students) s.subs = subs.filter(x => x.owner_key === 'u:' + s.id);
  res.json({ state: st, groups, students, scores });
}));
app.get('/api/t/keys/:m', T, wrap(async (req, res) => res.json({ ...KEYS[req.params.m], PRES_RUBRIC: KEYS.PRES_RUBRIC, COLLAB_RUBRIC: KEYS.COLLAB_RUBRIC })));
app.get('/api/t/sub/:m/:kind/:owner', T, wrap(async (req, res) => {
  const { m, kind, owner } = req.params;
  const [s] = await q('SELECT * FROM submissions WHERE meeting_no=? AND kind=? AND owner_key=?', [m, kind, owner]);
  const scores = await q('SELECT * FROM scores WHERE meeting_no=? AND target_key=?', [m, owner]);
  let members = [];
  if (owner.startsWith('g:')) members = await groupMembers(+m, +owner.slice(2));
  const [u] = owner.startsWith('u:') ? await q('SELECT id, name, nis FROM users WHERE id=?', [owner.slice(2)]) : [null];
  const [g] = owner.startsWith('g:') ? await q('SELECT id, name FROM kgroups WHERE id=?', [owner.slice(2)]) : [null];
  res.json({ sub: subOut(s), scores: scores.map(x => ({ ...x, data: json(x.data) })), members, user: u, group: g });
}));
app.put('/api/t/sub/:id/reopen', T, wrap(async (req, res) => {
  await q("UPDATE submissions SET status='saved', submitted_at=NULL, version=version+1 WHERE id=?", [req.params.id]); res.json({ ok: true });
}));

function computeScore(kind, data, m) {
  if (kind === 'lkpd_k' || kind === 'lkpd_i') {
    const vals = Object.values(data.items || {}).map(Number).filter(v => v >= 0 && v <= 4);
    if (vals.length < 5) return null;
    return vals.reduce((a, b) => a + b, 0) / 20 * 100; // K: (jumlah ÷ 20) × 100 ; I: skor × 5
  }
  const R = kind === 'presentation' ? KEYS.PRES_RUBRIC : KEYS.COLLAB_RUBRIC;
  let t = 0;
  for (const r of R) { const v = +(data.items || {})[r.key]; if (!(v >= 1 && v <= 4)) return null; t += r.w * v; }
  return t / 4 * 100;
}
app.put('/api/t/score', T, wrap(async (req, res) => {
  const { meeting_no, kind, target_key, data = {}, feedback = '' } = req.body || {};
  if (!meetingOk(meeting_no) || !['lkpd_k', 'lkpd_i', 'presentation', 'collab'].includes(kind) || !/^[ug]:\d+$/.test(target_key))
    return res.status(400).json({ error: 'Data penilaian tidak valid.' });
  const value = computeScore(kind, data, meeting_no);
  await q(`INSERT INTO scores (meeting_no, kind, target_key, data, value, feedback, scored_by) VALUES (?,?,?,?,?,?,?)
           ON DUPLICATE KEY UPDATE data=VALUES(data), value=VALUES(value), feedback=VALUES(feedback), scored_by=VALUES(scored_by)`,
    [meeting_no, kind, target_key, JSON.stringify(data), value, feedback, req.user.id]);
  if (value !== null && (kind === 'lkpd_k' || kind === 'lkpd_i'))
    await q("UPDATE submissions SET status='reviewed' WHERE meeting_no=? AND owner_key=? AND kind=? AND status='submitted'",
      [meeting_no, target_key, kind === 'lkpd_k' ? 'group_lkpd' : 'individual']);
  res.json({ value });
}));

async function reportRows(m) {
  const students = await q("SELECT id, name, nis FROM users WHERE role='student' ORDER BY name");
  const scores = await q('SELECT kind, target_key, value, data FROM scores WHERE meeting_no=?', [m]);
  const subs = await q("SELECT owner_key, kind, auto_score, status FROM submissions WHERE meeting_no=?", [m]);
  const rows = [];
  for (const s of students) {
    const mem = await membership(m, s.id);
    const gk = mem ? 'g:' + mem.group_id : '-';
    const get = (kind, key) => scores.find(x => x.kind === kind && x.target_key === key);
    const K = get('lkpd_k', gk), I = get('lkpd_i', 'u:' + s.id), P = get('presentation', gk), C = get('collab', 'u:' + s.id);
    const v = x => (x && x.value !== null ? +x.value : null);
    const all = [v(K), v(I), v(P), v(C)];
    const formatif = all.every(x => x !== null) ? 0.30 * all[0] + 0.35 * all[1] + 0.20 * all[2] + 0.15 * all[3] : null;
    const Iitems = I ? json(I.data).items || {} : {};
    const quiz = subs.find(x => x.owner_key === 'u:' + s.id && x.kind === 'quiz' && x.status === 'submitted');
    rows.push({ id: s.id, nis: s.nis || '', name: s.name, group: mem ? mem.group_name : '', role: mem ? mem.role || '' : '',
      lkpd_k: v(K), lkpd_i: v(I), presentasi: v(P), kolaborasi: v(C), formatif,
      i1: Iitems['1'] ?? null, i2: Iitems['2'] ?? null, i3: Iitems['3'] ?? null, i4: Iitems['4'] ?? null, i5: Iitems['5'] ?? null,
      kuis: quiz ? +quiz.auto_score : null });
  }
  return rows;
}
app.get('/api/t/report/:m.csv', T, wrap(async (req, res) => {
  const rows = await reportRows(+req.params.m);
  const head = ['NIS', 'Nama', 'Kelompok', 'Peran', 'LKPD Kelompok', 'LKPD Individu', 'Presentasi', 'Kolaborasi', 'Nilai Formatif',
    'LKPD-I Ind.1', 'LKPD-I Ind.2', 'LKPD-I Ind.3', 'LKPD-I Ind.4', 'LKPD-I Ind.5', 'Kuis (latihan)'];
  const f = x => x === null || x === undefined ? '' : typeof x === 'number' ? x.toFixed(2).replace(/\.00$/, '') : `"${String(x).replace(/"/g, '""')}"`;
  const csv = [head.join(';'), ...rows.map(r => [r.nis, r.name, r.group, r.role, r.lkpd_k, r.lkpd_i, r.presentasi, r.kolaborasi, r.formatif,
    r.i1, r.i2, r.i3, r.i4, r.i5, r.kuis].map(f).join(';'))].join('\r\n');
  res.setHeader('Content-Disposition', `attachment; filename="kombinara-pertemuan-${req.params.m}.csv"`);
  res.type('text/csv').send('﻿' + csv);
}));
app.get('/api/t/report/:m', T, wrap(async (req, res) => res.json(await reportRows(+req.params.m))));
// Jawaban mentah (untuk arsip penelitian)
app.get('/api/t/export/:m.json', T, wrap(async (req, res) => {
  const subs = await q('SELECT s.meeting_no, s.kind, s.owner_key, s.status, s.data, s.auto_score, s.submitted_at, s.updated_at FROM submissions s WHERE meeting_no=?', [req.params.m]);
  const resp = await q('SELECT * FROM responses WHERE meeting_no=?', [req.params.m]);
  const hints = await q('SELECT * FROM hint_openings WHERE meeting_no=?', [req.params.m]);
  res.setHeader('Content-Disposition', `attachment; filename="kombinara-jawaban-p${req.params.m}.json"`);
  res.json({ submissions: subs.map(s => ({ ...s, data: json(s.data) })), responses: resp, hints });
}));

app.post('/api/t/announcements', T, wrap(async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Pengumuman kosong.' });
  await q('INSERT INTO announcements (text, author_id) VALUES (?,?)', [text.slice(0, 2000), req.user.id]); res.json({ ok: true });
}));
app.delete('/api/t/announcements/:id', T, wrap(async (req, res) => { await q('DELETE FROM announcements WHERE id=?', [req.params.id]); res.json({ ok: true }); }));
app.put('/api/t/challenges/:code', T, wrap(async (req, res) => {
  await q('UPDATE challenges SET title=?, text=? WHERE code=?', [String(req.body.title || '').slice(0, 120), req.body.text || null, req.params.code]); res.json({ ok: true });
}));

/* ───────── static & SPA fallback ───────── */
app.use('/api', (req, res) => res.status(404).json({ error: 'Tidak ditemukan.' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));
app.get(/.*/, (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Terjadi kesalahan server.' }); });

const PORT = process.env.PORT || 3000;
migrate().then(() => app.listen(PORT, () => console.log(`[KOMBINARA] berjalan di http://localhost:${PORT}`)))
  .catch(e => { console.error('Gagal terhubung ke database:', e.message); process.exit(1); });
