/* KOMBINARA — antarmuka guru */
(() => {
const { esc, $, $$, icon } = KB;
const NAV = KB.TNAV = () => [
  { href: '/teacher', label: 'Dasbor', icon: 'home', exact: true },
  { h: 'Kelas' },
  { href: '/teacher/kelas/1', label: 'Kendali Kelas P1', icon: 'play' },
  { href: '/teacher/kelas/2', label: 'Kendali Kelas P2', icon: 'play' },
  { href: '/teacher/presentasi', label: 'Presentasi', icon: 'present' },
  { href: '/teacher/jawaban', label: 'Jawaban & Penilaian', icon: 'pen' },
  { href: '/teacher/laporan', label: 'Laporan', icon: 'chart' },
  { h: 'Pengelolaan' },
  { href: '/teacher/siswa', label: 'Siswa', icon: 'users' },
  { href: '/teacher/kelompok', label: 'Kelompok & Peran', icon: 'users' },
  { href: '/teacher/tantangan', label: 'Kartu Tantangan', icon: 'puzzle' },
  { href: '/teacher/akun', label: 'Akun', icon: 'key' }
];
const shell = (t, h) => KB.shell(t, h, NAV());
const mTabs = (base, m) => `<div class="steps-tabs">${[1, 2].map(x => `<a class="btn ${+m === x ? 'navy' : 'ghost'} sm" data-link href="${base}/${x}">Pertemuan ${x} · ${CONTENT[x].title}</a>`).join('')}</div>`;
/* Sintaks PBL — sumber tunggal window.PBL (pbl.js) sehingga nama fase, urutan, dan alokasi waktu sama di halaman guru, halaman siswa, dan Modul Ajar. `stu` = nama kegiatan di halaman siswa. */
const PHASES = PBL.map(p => ({ key: p.key, no: p.no, label: p.phase, short: p.short || p.phase, minutes: p.minutes, stu: p.name }));
const ST = { locked: { id: 'Terkunci', cls: '' }, active: { id: 'Sedang berlangsung', cls: 'ok' }, completed: { id: 'Selesai', cls: 'info' } };
const curName = m => m.current ? PHASES.find(p => p.key === m.current).label : 'Belum ada aktivitas aktif';
const KINDS = { pemantik: 'Pertanyaan pemantik', orientation: 'Langkah 1–2 (individu)', group_orient: 'Dugaan kelompok', group_lkpd: 'LKPD kelompok', individual: 'LKPD individu', conclusion: 'Kesimpulan', reflection: 'Refleksi', quiz: 'Kuis latihan' };
const KIND_PHASE = { pemantik: 'Pendahuluan', orientation: 'Fase 1', group_orient: 'Fase 2', group_lkpd: 'Fase 3', individual: 'Fase 5', conclusion: 'Penutup', reflection: 'Penutup', quiz: 'Penutup' };

/* kendali manual: kegiatan yang menjadi ukuran progres tiap aktivitas */
const ACT_KINDS = {
  pendahuluan: { kinds: ['pemantik'], per: 'student' }, orientasi: { kinds: ['orientation'], per: 'student' },
  organisasi: { kinds: ['group_orient'], per: 'group' }, investigasi: { kinds: ['group_lkpd'], per: 'group' },
  evaluasi: { kinds: ['individual'], per: 'student' }, penutup: { kinds: ['conclusion', 'reflection'], per: 'student' }
};
const isDoneSub = x => x && (x.status === 'submitted' || x.status === 'reviewed');
function progressOf(slug, d) {
  const def = ACT_KINDS[slug]; if (!def) return null;
  const list = def.per === 'group' ? d.groups.filter(g => g.members.length) : d.students;
  return { k: list.filter(x => def.kinds.every(kd => isDoneSub((x.subs || []).find(s => s.kind === kd)))).length, n: list.length, unit: def.per === 'group' ? 'kelompok' : 'siswa' };
}
const miniBar = pr => pr ? `<div class="row" style="flex-wrap:nowrap;gap:.6rem;margin-top:.35rem"><div class="progress" style="flex:1;height:8px"><i style="width:${pr.n ? Math.round(pr.k / pr.n * 100) : 0}%"></i></div><small><b>${pr.k}</b>/${pr.n} ${pr.unit} mengumpulkan</small></div>` : '';
function nextOf(acts, cur) {
  const keys = PHASES.map(p => p.key);
  let base = cur ? keys.indexOf(cur) : -1;
  if (!cur) keys.forEach((k, i) => { if (acts[k] === 'completed') base = i; });
  const k = keys.slice(base + 1).find(x => acts[x] === 'locked');
  return k ? PHASES.find(p => p.key === k) : null;
}
function controlPanel(d) {
  const acts = d.state.acts, cur = d.state.current, curP = PHASES.find(p => p.key === cur), nx = nextOf(acts, cur), pr = cur ? progressOf(cur, d) : null;
  return `<div class="ctl-now ${cur ? 'on' : ''}"><div style="flex:1;min-width:240px"><span class="eyebrow">Sedang dibuka untuk siswa</span>
      <h2>${curP ? esc(curP.label) : 'Belum ada aktivitas yang dibuka'}</h2>
      <p class="muted" style="margin:0">${curP ? `Siswa melihat: <b>${esc(curP.stu)}</b>` : 'Siswa menunggu. Buka aktivitas untuk memulai kelas.'}</p>${miniBar(pr)}</div>
    <div class="ctl-btns">
      ${cur ? `<button class="btn big" data-adv>${icon('ff')} Selesaikan & Lanjutkan</button><small class="muted">${nx ? 'Berikutnya: ' + esc(nx.label) : 'Ini aktivitas terakhir.'}</small>
        <button class="btn ghost" data-st="completed" data-slug="${cur}">${icon('pause')} Selesaikan saja</button>`
      : nx ? `<button class="btn big" data-adv>${icon('play')} Buka: ${esc(nx.label)}</button>` : ''}
      <button class="btn ghost sm" data-reset>${icon('lock')} Kunci semua</button></div></div>
    <div class="act-list">${PHASES.map((p, i) => { const st = acts[p.key];
      return `<div class="act-row s-${st}"><span class="ar-n">${i + 1}</span>
        <div class="ar-main"><b>${esc(p.label)}</b><small class="muted">Halaman siswa: ${esc(p.stu)} · alokasi ${p.minutes} menit</small>${st !== 'locked' ? miniBar(progressOf(p.key, d)) : ''}</div>
        <span class="pill ${ST[st].cls}">${ST[st].id}</span>
        <div class="ar-btns">${st === 'locked' ? `<button class="btn sm" data-st="active" data-slug="${p.key}">${icon('unlock')} Buka</button>`
          : st === 'active' ? `<button class="btn sm ghost" data-st="completed" data-slug="${p.key}">Selesaikan</button>`
          : `<button class="btn sm ghost" data-st="active" data-slug="${p.key}">${icon('rotate')} Buka kembali</button><button class="btn sm ghost" data-st="locked" data-slug="${p.key}">Kunci</button>`}</div></div>`; }).join('')}</div>
    <small class="muted">Kendali sepenuhnya di tangan guru: siswa hanya dapat mengerjakan tahap yang <b>Sedang berlangsung</b> dan melihat kembali tahap yang <b>Selesai</b>. Tahap tidak berpindah otomatis berdasarkan waktu; alokasi waktu hanya panduan (Pendahuluan 10, Inti 70, Penutup 10 menit).</small>`;
}
function bindControl(root, m, d, refresh) {
  const run = async (fn, msg) => { try { await fn(); if (msg) KB.toast(msg); } catch (e) { KB.toast(e.message, true); } refresh(); };
  const acts = d.state.acts, cur = d.state.current;
  const adv = $('[data-adv]', root);
  if (adv) adv.onclick = () => {
    const pr = cur ? progressOf(cur, d) : null;
    if (pr && pr.n && pr.k < pr.n && !confirm(`Baru ${pr.k} dari ${pr.n} ${pr.unit} yang mengumpulkan. Tetap selesaikan dan lanjutkan?`)) return;
    run(async () => { const r = await KB.post('/api/t/advance/' + m); KB.toast(r.opened ? 'Dibuka untuk siswa: ' + PHASES.find(p => p.key === r.opened).stu : 'Aktivitas diselesaikan.'); });
  };
  $$('[data-st]', root).forEach(b => b.onclick = () => {
    const slug = b.dataset.slug, st = b.dataset.st, idx = PHASES.findIndex(p => p.key === slug);
    if (st === 'active' && PHASES.slice(0, idx).some(p => acts[p.key] === 'locked') && !confirm('Ada aktivitas sebelumnya yang belum dibuka. Tetap buka aktivitas ini?')) return;
    if (st === 'locked' && !confirm('Kunci kembali aktivitas ini? Siswa tidak akan melihatnya lagi.')) return;
    run(() => KB.put(`/api/t/activity/${m}/${slug}`, { status: st }), `${PHASES[idx].short}: ${ST[st].id}.`);
  });
  const rs = $('[data-reset]', root);
  if (rs) rs.onclick = () => { if (confirm('Kunci semua aktivitas Pertemuan ' + m + '? Siswa akan kembali menunggu.')) run(() => KB.post('/api/t/activity-reset/' + m), 'Semua aktivitas dikunci.'); };
}

/* ───────── Dasbor ───────── */
KB.route('/teacher', async () => {
  shell('Dasbor Guru', '<div class="spinner"></div>');
  const o = await KB.get('/api/t/overview');
  const cnt = (m, kind, st) => o.meetings[m].counts.filter(c => c.kind === kind && (!st || st.includes(c.status))).reduce((a, c) => a + c.n, 0);
  const sumK = (kind) => [1, 2].map(m => cnt(m, kind, ['submitted', 'reviewed']));
  const c = shell('Dasbor Guru', `<span class="eyebrow">Dasbor Guru · KOMBINARA</span><h1>Selamat datang, ${esc(KB.me.name)}</h1>
    <p class="muted" style="max-width:75ch;margin-top:-.2rem">Ringkasan kelas Kombinatorika berbasis PBL. Buka <b>Kendali Kelas</b> untuk membuka tahap PBL satu per satu, lalu nilai LKPD di <b>Jawaban & Penilaian</b>.</p>
    <div class="grid g4 mt">
      <div class="card stat"><b>${o.students}</b><span>Siswa terdaftar</span></div>
      <div class="card stat"><b>${o.groups}</b><span>Kelompok</span></div>
      <div class="card stat"><b>${sumK('group_lkpd')[0]} / ${sumK('group_lkpd')[1]}</b><span>LKPD Kelompok dikumpulkan (P1 / P2)</span></div>
      <div class="card stat"><b>${sumK('individual')[0]} / ${sumK('individual')[1]}</b><span>LKPD Individu dikumpulkan (P1 / P2)</span></div></div>
    <div class="grid g2 mt">${[1, 2].map(m => `<div class="card"><div class="row spread"><h3 style="margin:0">Pertemuan ${m} · ${CONTENT[m].title}</h3><span class="pill info">${esc(curName(o.meetings[m]))}</span></div>
      <table class="t mt"><tr><th>Kegiatan</th><th>Tahap PBL</th><th style="text-align:right">Dikumpulkan · tersimpan</th></tr>${Object.entries(KINDS).map(([k, l]) => `<tr><td>${l}</td><td><small class="muted">${esc(KIND_PHASE[k])}</small></td><td style="text-align:right"><b>${cnt(m, k, ['submitted', 'reviewed'])}</b> · ${cnt(m, k, ['saved'])}</td></tr>`).join('')}</table>
      <p class="muted" style="font-size:.85rem">${o.meetings[m].assigned} siswa sudah masuk kelompok.</p>
      <a class="btn" data-link href="/teacher/kelas/${m}">${icon('play')} Kendali Kelas P${m}</a></div>`).join('')}</div>
    <div class="card mt"><h3>${icon('flag')} Alur PBL dan alokasi waktu (2 × 45 menit)</h3><ol class="pbl-flow">${PBL.map(p => `<li><span class="pf-n">${KB.pblMark(p)}</span><div><b>${esc(p.phase)}</b> · ${p.minutes} menit<br><small class="muted">Halaman siswa: ${esc(p.name)} — ${esc(p.student)}</small></div></li>`).join('')}</ol></div>
    ${!o.students ? `<div class="callout yellow mt"><b>Mulai di sini:</b> tambahkan siswa di menu <a data-link href="/teacher/siswa">Siswa</a>, lalu bentuk kelompok di <a data-link href="/teacher/kelompok/1">Kelompok & Peran</a>.</div>` : ''}
    <div class="card mt"><h3>${icon('bell')} Pengumuman kelas</h3><form id="an" class="row" style="align-items:flex-end"><div style="flex:1;min-width:220px"><label class="f" for="at">Pengumuman baru</label><input id="at" type="text" required placeholder="mis. Siapkan perangkat dan buka Pertemuan 1."></div><button class="btn">Kirim</button></form>
      ${o.announcements.map(a => `<div class="resp row spread"><div>${esc(a.text)}<br><small>${KB.fmtTime(a.created_at)}</small></div><button class="btn ghost sm" data-del="${a.id}">Hapus</button></div>`).join('')}</div>`);
  $('#an', c).onsubmit = async e => { e.preventDefault(); try { await KB.post('/api/t/announcements', { text: $('#at', c).value }); KB.render(); } catch (er) { KB.toast(er.message, true); } };
  $$('[data-del]', c).forEach(b => b.onclick = async () => { await KB.del('/api/t/announcements/' + b.dataset.del); KB.render(); });
});

/* ───────── Kendali kelas & pemantauan ───────── */
KB.route('/teacher/kelas/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/teacher');
  shell('Kendali Kelas', '<div class="spinner"></div>');
  const c = shell(`Kendali Kelas · Pertemuan ${m}`, `${mTabs('/teacher/kelas', m)}<div class="card ctl"><div class="row spread"><h3 style="margin:0">Kendali aktivitas siswa</h3><span id="live" class="pill ok">● Sinkron langsung (4 dtk)</span></div><div id="pc" class="mt"></div></div>
    <div class="card mt"><h3>Kelompok</h3><div id="gt" class="scroll-x"></div></div><div class="card mt"><h3>Siswa</h3><div id="st" class="scroll-x"></div></div>`);
  const draw = async () => {
    const d = await KB.get('/api/t/monitor/' + m);
    $('#pc', c).innerHTML = controlPanel(d); bindControl($('#pc', c), m, d, draw);
    const gk = ['group_orient', 'group_lkpd'];
    $('#gt', c).innerHTML = d.groups.length ? `<table class="t"><tr><th>Kelompok</th><th>Anggota & peran</th>${gk.map(k => `<th>${KINDS[k]}</th>`).join('')}<th>Kartu petunjuk</th><th>Nilai</th><th></th></tr>
      ${d.groups.map(g => { const sc = d.scores.find(s => s.kind === 'lkpd_k' && s.target_key === 'g:' + g.id);
        return `<tr><td><b>${esc(g.name)}</b></td><td><small>${g.members.map(x => `${esc(x.name)} <span class="muted">(${esc(x.role || '-')})</span>`).join('<br>') || '<span class="muted">kosong</span>'}</small></td>
        ${gk.map(k => { const s = g.subs.find(x => x.kind === k); return `<td>${KB.statusPill(s?.status)}${s ? `<br><small class="muted">${KB.fmtTime(s.updated_at)}</small>` : ''}</td>`; }).join('')}
        <td>${g.hints.map(h => `<span class="pill warn" title="${KB.fmtTime(h.opened_at)}">${h.code}</span>`).join(' ') || '<small class="muted">—</small>'}</td>
        <td>${sc && sc.value != null ? (+sc.value).toFixed(0) : '—'}</td><td><a class="btn ghost sm" data-link href="/teacher/nilai/${m}/g:${g.id}">Lihat</a></td></tr>`; }).join('')}</table>` : '<div class="empty">Belum ada kelompok.</div>';
    const uk = ['pemantik', 'orientation', 'individual', 'conclusion', 'reflection', 'quiz'];
    $('#st', c).innerHTML = d.students.length ? `<table class="t"><tr><th>Nama</th>${uk.map(k => `<th>${KINDS[k]}</th>`).join('')}<th></th></tr>${d.students.map(s => `<tr><td>${esc(s.name)}</td>${uk.map(k => {
      const x = s.subs.find(y => y.kind === k); return `<td title="${x ? x.status : 'belum'}">${!x ? '<span class="muted">—</span>' : x.status === 'submitted' || x.status === 'reviewed' ? `<span style="color:var(--ok);font-weight:800">✓</span>${k === 'quiz' && x.auto_score != null ? ` <small>${(+x.auto_score).toFixed(0)}</small>` : ''}` : '<span class="pill info">simpan</span>'}</td>`; }).join('')}
      <td><a class="btn ghost sm" data-link href="/teacher/nilai/${m}/u:${s.id}">Lihat</a></td></tr>`).join('')}</table>` : '<div class="empty">Belum ada siswa.</div>';
  };
  await draw(); KB.poll(draw, 4000);
});

/* ───────── Siswa ───────── */
KB.route('/teacher/siswa', async () => {
  shell('Siswa', '<div class="spinner"></div>');
  const list = await KB.get('/api/t/students');
  const c = shell('Siswa', `<div class="row spread"><h1>Siswa (${list.length})</h1></div>
    <div class="grid g2"><div class="card"><h3>Tambah satu siswa</h3><form id="one">
      <div class="grid g2"><div><label class="f">Nama lengkap</label><input name="name" type="text" required></div><div><label class="f">NIS</label><input name="nis" type="text"></div>
      <div><label class="f">Nama pengguna</label><input name="username" type="text" required pattern="[a-zA-Z0-9._\\-]{3,40}"></div><div><label class="f">Kata sandi awal</label><input name="password" type="text" minlength="6" required></div></div>
      <button class="btn mt">Tambah</button></form></div>
    <div class="card"><h3>Impor banyak siswa</h3><p class="muted" style="font-size:.88rem">Satu baris per siswa: <code>NIS;Nama Lengkap;nama_pengguna;katasandi</code> (bisa disalin dari Excel — pemisah titik koma, koma, atau tab).</p>
      <form id="bulk"><textarea name="t" rows="6" placeholder="2627001;Ani Lestari;ani;ani12345"></textarea><button class="btn mt">Impor</button></form><div id="br"></div></div></div>
    <div class="card mt scroll-x"><table class="t"><tr><th>Nama</th><th>NIS</th><th>Pengguna</th><th>Kelompok P1</th><th>Kelompok P2</th><th></th></tr>
      ${list.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.nis || '')}</td><td><code>${esc(s.username)}</code></td><td>${esc(s.g1 || '—')}</td><td>${esc(s.g2 || '—')}</td>
      <td style="white-space:nowrap"><button class="btn ghost sm" data-pw="${s.id}">Atur ulang sandi</button> <button class="btn ghost sm" data-rm="${s.id}" data-n="${esc(s.name)}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Belum ada siswa.</td></tr>'}</table></div>`);
  $('#one', c).onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target); const r = await KB.post('/api/t/students', Object.fromEntries(f)); if (r.errors.length) KB.toast(r.errors[0], true); else { KB.toast('Siswa ditambahkan.'); KB.render(); } };
  $('#bulk', c).onsubmit = async e => {
    e.preventDefault();
    const students = e.target.t.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const p = l.split(/[;\t,]/).map(x => x.trim()); return { nis: p[0], name: p[1], username: p[2], password: p[3] }; });
    const r = await KB.post('/api/t/students', { students });
    $('#br', c).innerHTML = `<p class="mt"><b>${r.created.length}</b> siswa dibuat.</p>${r.errors.map(x => `<div class="callout coral mt">${esc(x)}</div>`).join('')}`;
    if (r.created.length) setTimeout(() => KB.render(), 1500);
  };
  $$('[data-pw]', c).forEach(b => b.onclick = async () => { const p = prompt('Kata sandi baru (min. 6 karakter):'); if (!p) return; try { await KB.put('/api/t/students/' + b.dataset.pw, { password: p }); KB.toast('Kata sandi diatur ulang.'); } catch (e) { KB.toast(e.message, true); } });
  $$('[data-rm]', c).forEach(b => b.onclick = async () => { if (!confirm(`Hapus ${b.dataset.n} beserta seluruh jawabannya?`)) return; await KB.del('/api/t/students/' + b.dataset.rm); KB.render(); });
});

/* ───────── Kelompok & peran ───────── */
KB.route('/teacher/kelompok/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/teacher');
  shell('Kelompok', '<div class="spinner"></div>');
  const d = await KB.get('/api/t/groups/' + m);
  const all = [...d.groups.flatMap(g => g.members.map(x => ({ ...x, gid: g.id }))), ...d.unassigned.map(x => ({ ...x, gid: null, role: null }))].sort((a, b) => a.name.localeCompare(b.name));
  const c = shell(`Kelompok & Peran · Pertemuan ${m}`, `${mTabs('/teacher/kelompok', m)}
    <div class="callout" style="margin-bottom:1rem">${m == 1 ? 'Bentuk kelompok heterogen 4 orang berdasarkan pengamatan dan asesmen diagnostik yang Anda lakukan sendiri (tidak ada di website siswa).' : 'Pertemuan 2 memakai kelompok Pertemuan 1 (disusun ulang bila perlu berdasarkan skor LKPD-I1) dan peran digilir.'}
      Peran: Pencatat, Pemeriksa, Penyaji, Pengatur Waktu. <b>Setiap kelompok wajib punya satu Pencatat</b> (hanya Pencatat yang menulis LKPD kelompok).</div>
    <div class="grid"><div class="card"><h3>Buat kelompok</h3><form id="ng" class="row"><input name="n" type="text" placeholder="mis. Kelompok 1" required style="flex:1"><button class="btn">Tambah</button></form>
      ${m == 2 ? '<button class="btn ghost mt" id="cp">Salin dari Pertemuan 1 & gilir peran</button>' : ''}
      <div class="mt">${d.groups.map(g => { const roles = g.members.map(x => x.role); const pc = roles.filter(r => r === 'Pencatat').length;
        return `<div class="resp row spread"><div><b>${esc(g.name)}</b> · ${g.members.length} anggota ${pc === 1 ? '' : `<span class="pill hot">${pc ? 'Pencatat lebih dari satu' : 'belum ada Pencatat'}</span>`}</div>${g.members.length ? '' : `<button class="btn ghost sm" data-dg="${g.id}">Hapus</button>`}</div>`; }).join('') || '<p class="muted">Belum ada kelompok.</p>'}</div></div>
    </div>
    <div class="card mt scroll-x"><h3>Penempatan siswa</h3><table class="t"><tr><th>Siswa</th><th>Kelompok</th><th>Peran</th></tr>
      ${all.map(s => `<tr data-u="${s.id}"><td>${esc(s.name)}</td><td><select data-g aria-label="Kelompok ${esc(s.name)}"><option value="">— belum —</option>${d.groups.map(g => `<option value="${g.id}" ${g.id === s.gid ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></td>
      <td><select data-r aria-label="Peran ${esc(s.name)}"><option value="">—</option>${ROLES.map(r => `<option ${r === s.role ? 'selected' : ''}>${r}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="3" class="empty">Tambahkan siswa terlebih dahulu.</td></tr>'}</table></div>`);
  $('#ng', c).onsubmit = async e => { e.preventDefault(); try { await KB.post('/api/t/groups', { name: e.target.n.value }); KB.render(); } catch (er) { KB.toast(er.message, true); } };
  $$('[data-dg]', c).forEach(b => b.onclick = async () => { try { await KB.del('/api/t/groups/' + b.dataset.dg); KB.render(); } catch (e) { KB.toast(e.message, true); } });
  if ($('#cp', c)) $('#cp', c).onclick = async () => { if (!confirm('Salin semua penempatan Pertemuan 1 ke Pertemuan 2 dan gilir peran (Pencatat→Pemeriksa→Penyaji→Pengatur Waktu→Pencatat)?')) return; const r = await KB.post('/api/t/members/copy'); KB.toast(r.copied + ' siswa disalin.'); KB.render(); };
  $$('tr[data-u]', c).forEach(tr => $$('select', tr).forEach(s => s.onchange = async () => {
    try { await KB.put('/api/t/members/' + m, { user_id: +tr.dataset.u, group_id: +$('[data-g]', tr).value || null, role: $('[data-r]', tr).value || null }); KB.toast('Tersimpan.'); }
    catch (e) { KB.toast(e.message, true); }
  }));
});

/* ───────── Jawaban & penilaian ───────── */
KB.route('/teacher/jawaban/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/teacher');
  shell('Jawaban', '<div class="spinner"></div>');
  const tabQ = new URLSearchParams(location.search).get('tab');
  const tab = tabQ === 'individu' ? 'individu' : 'kelompok';
  const d = await KB.get('/api/t/monitor/' + m);
  const sc = (kind, key) => { const s = d.scores.find(x => x.kind === kind && x.target_key === key); return s && s.value != null ? (+s.value).toFixed(0) : '—'; };
  const T = ['kelompok', 'individu'];
  let body = '';
  if (tab === 'kelompok') body = `<table class="t"><tr><th>Kelompok</th><th>LKPD-${CONTENT[m].code}</th><th>Nilai LKPD</th><th>Presentasi</th><th></th></tr>${d.groups.map(g => { const s = g.subs.find(x => x.kind === 'group_lkpd');
    return `<tr><td><b>${esc(g.name)}</b></td><td>${KB.statusPill(s?.status)}</td><td>${sc('lkpd_k', 'g:' + g.id)}</td><td>${sc('presentation', 'g:' + g.id)}</td><td><a class="btn sm" data-link href="/teacher/nilai/${m}/g:${g.id}">Periksa & nilai</a></td></tr>`; }).join('')}</table>`;
  else if (tab === 'individu') body = `<table class="t"><tr><th>Siswa</th><th>LKPD-${CONTENT[m].individu.code}</th><th>Nilai</th><th>Kolaborasi</th><th></th></tr>${d.students.map(s => { const x = s.subs.find(y => y.kind === 'individual');
    return `<tr><td>${esc(s.name)}</td><td>${KB.statusPill(x?.status)}${x?.submitted_at ? `<br><small class="muted">${KB.fmtTime(x.submitted_at)}</small>` : ''}</td><td>${sc('lkpd_i', 'u:' + s.id)}</td><td>${sc('collab', 'u:' + s.id)}</td><td><a class="btn sm" data-link href="/teacher/nilai/${m}/u:${s.id}">Periksa & nilai</a></td></tr>`; }).join('')}</table>`;
  shell(`Jawaban · Pertemuan ${m}`, `${mTabs('/teacher/jawaban', m)}<div class="steps-tabs">${T.map(t => `<a class="btn ${t === tab ? 'navy' : 'ghost'} sm" data-link href="/teacher/jawaban/${m}?tab=${t}">${t[0].toUpperCase() + t.slice(1)}</a>`).join('')}</div><div class="card scroll-x">${body}</div>`);
});

function rubricTable(rows, sel, keyName) {
  return `<div class="scroll-x"><table class="t rub"><tr><th>Indikator</th><th>Bukti</th>${[4, 3, 2, 1, 0].map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => {
    const id = r[keyName]; const v = sel[id];
    return `<tr><td><span class="ind">Ind. ${r.ind}</span>${r.id ? `<br><b>No. ${r.id}</b>` : ''}</td><td><small>${esc(r.ev || r.key)}</small></td>${[4, 3, 2, 1, 0].map(x => `<td class="${+v === x ? 'sel' : ''}"><button type="button" class="lv ${+v === x ? 'on' : ''}" data-k="${id}" data-v="${x}">${x}</button><br><small>${esc(r.l[x])}</small></td>`).join('')}</tr>`;
  }).join('')}</table></div>`;
}
function weightedForm(R, sel, desc) {
  return `<table class="t rub"><tr><th>Aspek</th><th>Bobot</th>${[4, 3, 2, 1].map(x => `<th>${x}</th>`).join('')}</tr>${R.map(r => `<tr><td><b>${r.label}</b>${desc && desc[r.key] ? `<br><small class="muted">${esc(desc[r.key])}</small>` : ''}</td><td>${r.w * 100}%</td>${[4, 3, 2, 1].map(x => `<td><button type="button" class="lv ${+sel[r.key] === x ? 'on' : ''}" data-k="${r.key}" data-v="${x}">${x}</button></td>`).join('')}</tr>`).join('')}</table><small class="muted">4 = sangat baik, 3 = baik, 2 = cukup, 1 = kurang. Nilai = (Σ bobot × skor ÷ 4) × 100.</small>`;
}
function scoreBox(el, { m, kind, target, rubricHtml, init, note }) {
  const sel = { ...(init?.data?.items || {}) };
  el.innerHTML = `${rubricHtml(sel)}<label class="f mt">Umpan balik tertulis untuk ${target.startsWith('g:') ? 'kelompok' : 'siswa'}</label><textarea data-fb>${esc(init?.feedback || '')}</textarea>
    ${note ? `<small class="muted">${note}</small>` : ''}<div class="row mt"><button class="btn" data-save>Simpan nilai</button><span data-val class="pill ${init?.value != null ? 'ok' : ''}">${init?.value != null ? 'Nilai: ' + (+init.value).toFixed(0) : 'Belum dinilai'}</span></div>`;
  el.onclick = async e => {
    const b = e.target.closest('.lv');
    if (b) { sel[b.dataset.k] = +b.dataset.v; $$(`.lv[data-k="${b.dataset.k}"]`, el).forEach(x => { x.classList.toggle('on', x === b); x.closest('td').classList.toggle('sel', x === b); }); return; }
    if (e.target.closest('[data-save]')) {
      try { const r = await KB.put('/api/t/score', { meeting_no: +m, kind, target_key: target, data: { items: sel }, feedback: $('[data-fb]', el).value });
        $('[data-val]', el).textContent = r.value != null ? 'Nilai: ' + (+r.value).toFixed(0) : 'Tersimpan (belum lengkap)'; KB.toast('Penilaian tersimpan.'); }
      catch (er) { KB.toast(er.message, true); }
    }
  };
}

KB.route('/teacher/nilai/:m/:owner', async ({ m, owner }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/teacher');
  owner = decodeURIComponent(owner);
  shell('Penilaian', '<div class="spinner"></div>');
  const keys = await KB.get('/api/t/keys/' + m);
  const keyNote = id => keys.keyK[id] ? `<div class="key"><b>Kunci guru:</b> ${esc(keys.keyK[id])}</div>` : '';
  if (owner.startsWith('g:')) {
    const [lk, go] = await Promise.all([KB.get(`/api/t/sub/${m}/group_lkpd/${owner}`), KB.get(`/api/t/sub/${m}/group_orient/${owner}`)]);
    const s = lk.sub, so = go.sub;
    const its = C.investigasi.flatMap(x => x.items);
    const c = shell(`Penilaian kelompok · P${m}`, `<a class="btn ghost sm" data-link href="/teacher/jawaban/${m}?tab=kelompok">← Daftar</a>
      <div class="card mt"><div class="row spread"><div><span class="eyebrow">LKPD-${C.code} · ${esc(C.problemTitle)}</span><h2 style="margin:0">${esc(lk.group?.name || owner)}</h2></div>${KB.statusPill(s?.status)}</div>
      <p class="muted">${lk.members.map(x => `${esc(x.name)} (${esc(x.role || '-')})`).join(' · ') || 'Belum ada anggota'}</p>
      ${s && ['submitted', 'reviewed'].includes(s.status) ? `<button class="btn ghost sm" id="reo">Buka kembali agar kelompok dapat merevisi</button>` : ''}</div>
      <div class="layout-2 mt"><div class="card"><h3>Langkah 1–2 (kesepakatan kelompok)</h3>${C.orientasi.flatMap(x => x.items).map(it => KB.answerView(it, so?.data[it.id]) + keyNote(it.id)).join('')}
        <h3 class="mt2">Langkah 3–6</h3>${its.map(it => KB.answerView(it, s?.data[it.id]) + keyNote(it.id)).join('')}
        ${s?.photo ? `<img src="/api/photo/${m}/${owner.slice(2)}?v=${s.version}" alt="Foto LKPD" style="max-width:100%;border-radius:12px">` : ''}</div>
      <div class="sticky"><div class="card"><h3>Rubrik penalaran LKPD-${C.code}</h3><div id="rk"></div></div>
        <div class="card mt"><h3>Rubrik presentasi</h3><div id="rp"></div></div></div></div>`);
    const gid = owner;
    scoreBox($('#rk', c), { m, kind: 'lkpd_k', target: gid, init: lk.scores.find(x => x.kind === 'lkpd_k'), rubricHtml: sel => rubricTable(keys.rubricK, sel, 'ind'), note: 'Nilai LKPD kelompok = (jumlah skor ÷ 20) × 100.' });
    scoreBox($('#rp', c), { m, kind: 'presentation', target: gid, init: lk.scores.find(x => x.kind === 'presentation'), rubricHtml: sel => weightedForm(keys.PRES_RUBRIC, sel, keys.presDesc) });
    if ($('#reo', c)) $('#reo', c).onclick = async () => { if (!confirm('Buka kembali LKPD ini? Kelompok dapat mengubah dan mengumpulkan ulang.')) return; await KB.put(`/api/t/sub/${s.id}/reopen`); KB.render(); };
    KB.math(c);
  } else {
    const kinds = ['pemantik', 'orientation', 'individual', 'conclusion', 'reflection', 'quiz'];
    const subs = Object.fromEntries(await Promise.all(kinds.map(k => KB.get(`/api/t/sub/${m}/${k}/${owner}`).then(r => [k, r]))));
    const ind = subs.individual, I = C.individu, u = ind.user;
    const simple = (k, items) => subs[k].sub ? items.map(it => KB.answerView(it, subs[k].sub.data[it.id])).join('') : '<p class="muted">Belum ada jawaban.</p>';
    const c = shell(`Penilaian siswa · P${m}`, `<a class="btn ghost sm" data-link href="/teacher/jawaban/${m}?tab=individu">← Daftar</a>
      <div class="card mt"><div class="row spread"><div><span class="eyebrow">Pertemuan ${m}</span><h2 style="margin:0">${esc(u?.name || owner)}</h2></div>${KB.statusPill(ind.sub?.status)}</div>
      ${ind.sub && ['submitted', 'reviewed'].includes(ind.sub.status) ? `<small class="muted">Dikumpulkan ${KB.fmtTime(ind.sub.submitted_at)}</small> <button class="btn ghost sm" id="reo">Buka kembali (remedial)</button>` : ''}</div>
      <div class="layout-2 mt"><div><div class="card"><h3>LKPD-${I.code} · ${esc(I.title)}</h3><div class="callout mint"><i>${esc(I.context)}</i></div>
        ${I.items.map(it => KB.answerView(it, ind.sub?.data[it.id]) + `<div class="key"><b>Kunci:</b> ${esc(keys.rubricI.find(r => r.id === it.id).key)}</div>`).join('')}</div>
        <details class="card mt"><summary style="cursor:pointer;font-weight:700">Jawaban lain (pemantik, Langkah 1–2, kesimpulan, refleksi, kuis)</summary>
          <h4 class="mt">Pemantik</h4>${simple('pemantik', C.pemantik.map((q, i) => ({ id: 'Q' + (i + 1), q })))}
          <h4 class="mt">Langkah 1–2 (individu)</h4>${simple('orientation', C.orientasi.flatMap(x => x.items))}
          <h4 class="mt">Kesimpulan</h4>${simple('conclusion', [{ id: 'K', q: C.kesimpulanQ }])}
          <h4 class="mt">Refleksi</h4>${simple('reflection', C.refleksi.map((q, i) => ({ id: 'R' + (i + 1), q })))}
          <h4 class="mt">Kuis (latihan)</h4><p>${subs.quiz.sub?.status === 'submitted' ? 'Skor ' + (+subs.quiz.sub.auto_score).toFixed(0) : 'Belum dikumpulkan'}</p></details></div>
      <div class="sticky"><div class="card"><h3>Rubrik analitik LKPD-${I.code}</h3><div id="ri"></div></div>
        <div class="card mt"><h3>Rubrik kolaborasi</h3><div id="rc"></div></div></div></div>`);
    scoreBox($('#ri', c), { m, kind: 'lkpd_i', target: owner, init: ind.scores.find(x => x.kind === 'lkpd_i'), rubricHtml: sel => rubricTable(keys.rubricI, sel, 'id'),
      note: 'Skor maksimum 20; nilai = skor × 5. Kode kesalahan: K (konsep, maks 1), P (prosedur, maks 3), A (argumentasi, maks 2) — tulis di umpan balik.' });
    scoreBox($('#rc', c), { m, kind: 'collab', target: owner, init: ind.scores.find(x => x.kind === 'collab'), rubricHtml: sel => weightedForm(keys.COLLAB_RUBRIC, sel) });
    if ($('#reo', c)) $('#reo', c).onclick = async () => { if (!confirm('Buka kembali LKPD individu agar siswa dapat mengerjakan ulang?')) return; await KB.put(`/api/t/sub/${ind.sub.id}/reopen`); KB.render(); };
    KB.math(c);
  }
});

/* ───────── Presentasi (kendali + layar proyektor) ───────── */
KB.route('/teacher/presentasi/:m', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/teacher');
  shell('Presentasi', '<div class="spinner"></div>');
  const c = shell(`Presentasi · Pertemuan ${m}`, `${mTabs('/teacher/presentasi', m)}
    <div class="callout yellow" style="margin-bottom:1rem">Pilih dua kelompok dengan strategi berbeda (masing-masing 3 menit). Data diambil langsung dari LKPD yang dikumpulkan — tidak ada isian ulang.</div>
    <div class="layout-2"><div class="card" id="stage"></div><div class="sticky card"><h3>Urutan kelompok</h3><div id="order"></div></div></div>`);
  let G = null, sel = null, proj = false;
  const items = C.investigasi.flatMap(s => s.items).filter(i => C.presentKeys.includes(i.id));
  const stageHtml = (g, big) => !g ? '<div class="empty">' + icon('present') + '<p>Belum ada LKPD kelompok yang dikumpulkan.</p></div>' : `
    <div class="row spread"><div><span class="eyebrow">LKPD-${C.code} · ${esc(C.problemTitle)}</span><h1 style="margin:.2rem 0">${esc(g.name)}</h1>
      <p class="muted">${g.members.map(x => `${esc(x.name)} (${esc(x.role || '-')})`).join(' · ')}</p></div>${g.id === G.presenting_group_id ? '<span class="pill hot">● Tampil di kelas</span>' : ''}</div>
    <div class="callout">${esc(C.presentasi)}</div>
    ${items.map(it => KB.answerView(it, g.data[it.id])).join('')}
    ${g.has_photo ? `<img src="/api/photo/${m}/${g.id}" alt="Foto LKPD" style="max-width:100%;border-radius:12px">` : ''}
    <h3 class="mt">${icon('msg')} Tanggapan kelompok lain</h3>${G.responses.filter(r => r.target_group_id === g.id).map(r => `<div class="resp ${r.stance === 'tidak setuju' ? 'tidak' : ''} row spread"><div><b>${esc(r.group_name || r.name)}</b>: Kami ${esc(r.stance)} dengan ${esc(r.text)}</div>${big ? '' : `<button class="btn ghost sm" data-dr="${r.id}" title="Hapus tanggapan tidak pantas">×</button>`}</div>`).join('') || '<p class="muted">Belum ada tanggapan.</p>'}`;
  const draw = async () => {
    G = await KB.get('/api/gallery/' + m);
    if (!sel || !G.groups.find(g => g.id === sel)) sel = G.presenting_group_id || G.groups[0]?.id;
    const g = G.groups.find(x => x.id === sel);
    $('#stage', c).innerHTML = (g ? `<div class="row" style="justify-content:flex-end;margin-bottom:.5rem"><button class="btn ${g.id === G.presenting_group_id ? 'ghost' : ''}" id="live">${g.id === G.presenting_group_id ? 'Sedang tampil' : '▶ Tampilkan ke siswa'}</button>
      <button class="btn navy" id="full">${icon('expand')} Layar proyektor</button></div>` : '') + stageHtml(g);
    $('#order', c).innerHTML = G.groups.length ? G.groups.map((x, i) => `<div class="resp row spread" style="${x.id === sel ? 'border-color:var(--yellow)' : ''}"><button class="btn ghost sm" data-sel="${x.id}" style="flex:1;justify-content:flex-start">${i + 1}. ${esc(x.name)} ${x.pstatus === 'presenting' ? '●' : x.pstatus === 'done' ? '✓' : ''}</button>
      <span><button class="btn ghost sm" data-up="${i}" aria-label="Naikkan" ${i ? '' : 'disabled'}>↑</button><button class="btn ghost sm" data-dn="${i}" aria-label="Turunkan" ${i < G.groups.length - 1 ? '' : 'disabled'}>↓</button></span></div>`).join('')
      + `<button class="btn ghost sm mt" id="stop">Hentikan tampilan</button>` : '<p class="muted">Kelompok muncul otomatis setelah mengumpulkan LKPD.</p>';
    KB.math(c);
    if (proj) openProj(g);
    $$('[data-sel]', c).forEach(b => b.onclick = () => { sel = +b.dataset.sel; draw(); });
    const move = async (i, d) => { const o = G.groups.map(x => x.id); [o[i], o[i + d]] = [o[i + d], o[i]]; await KB.put('/api/t/present-order/' + m, { order: o }); draw(); };
    $$('[data-up]', c).forEach(b => b.onclick = () => move(+b.dataset.up, -1));
    $$('[data-dn]', c).forEach(b => b.onclick = () => move(+b.dataset.dn, 1));
    $$('[data-dr]', c).forEach(b => b.onclick = async () => { if (confirm('Hapus tanggapan ini?')) { await KB.del('/api/t/response/' + b.dataset.dr); draw(); } });
    if ($('#live', c)) $('#live', c).onclick = async () => { await KB.put('/api/t/state/' + m, { presenting_group_id: sel }); draw(); };
    if ($('#stop', c)) $('#stop', c).onclick = async () => { await KB.put('/api/t/state/' + m, { presenting_group_id: null }); draw(); };
    if ($('#full', c)) $('#full', c).onclick = () => { proj = true; openProj(g); document.documentElement.requestFullscreen?.().catch(() => {}); };
  };
  function openProj(g) {
    let p = $('#proj'); if (!p) { p = document.createElement('div'); p.id = 'proj'; p.className = 'proj'; document.body.appendChild(p); }
    p.innerHTML = `<button class="btn ghost close" id="pclose">Tutup ✕</button>${stageHtml(g, true)}`;
    KB.math(p);
    $('#pclose').onclick = closeProj;
  }
  function closeProj() { proj = false; $('#proj')?.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  const esc_ = e => { if (e.key === 'Escape') closeProj(); };
  document.addEventListener('keydown', esc_);
  KB.cleanup = () => { closeProj(); document.removeEventListener('keydown', esc_); };
  await draw(); KB.poll(draw, 5000);
});

/* ───────── Laporan ───────── */
KB.route('/teacher/laporan/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/teacher');
  shell('Laporan', '<div class="spinner"></div>');
  const rows = await KB.get('/api/t/report/' + m);
  const f = x => x == null ? '<span class="muted">—</span>' : (+x).toFixed(0);
  const pct = k => { const v = rows.filter(r => r['i' + k] != null); return v.length ? Math.round(v.filter(r => r['i' + k] >= 3).length / v.length * 100) : null; };
  shell(`Laporan · Pertemuan ${m}`, `${mTabs('/teacher/laporan', m)}
    <div class="row spread"><p class="muted" style="margin:0">Nilai formatif = 0,30 × LKPD kelompok + 0,35 × LKPD individu + 0,20 × presentasi + 0,15 × kolaborasi. Dipakai untuk umpan balik, <b>bukan</b> data efektivitas penelitian (data efektivitas berasal dari pre-test dan post-test).</p>
    <div class="row"><a class="btn" href="/api/t/report/${m}.csv">${icon('down')} Unduh CSV</a><a class="btn ghost" href="/api/t/export/${m}.json">${icon('down')} Arsip jawaban (JSON)</a></div></div>
    <div class="card mt"><h3>Refleksi guru: ketercapaian LKPD-${CONTENT[m].individu.code}</h3><p class="muted">Persentase siswa dengan skor ≥ 3 per nomor (indikator).</p>
      ${[1, 2, 3, 4, 5].map(k => { const p = pct(k); return `<div class="row" style="flex-wrap:nowrap;margin:.35rem 0"><span class="ind" style="min-width:52px">Ind. ${k}</span><div class="progress" style="flex:1"><i style="width:${p || 0}%"></i></div><b style="min-width:48px;text-align:right">${p == null ? '—' : p + '%'}</b></div>`; }).join('')}</div>
    <div class="card mt scroll-x"><table class="t"><tr><th>Nama</th><th>Kelompok</th><th>LKPD-K</th><th>LKPD-I</th><th>Presentasi</th><th>Kolaborasi</th><th>Formatif</th><th>I.1</th><th>I.2</th><th>I.3</th><th>I.4</th><th>I.5</th><th>Kuis*</th></tr>
      ${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.group)}<br><small class="muted">${esc(r.role)}</small></td><td>${f(r.lkpd_k)}</td><td>${f(r.lkpd_i)}</td><td>${f(r.presentasi)}</td><td>${f(r.kolaborasi)}</td><td><b>${f(r.formatif)}</b></td>${[1, 2, 3, 4, 5].map(k => `<td>${r['i' + k] ?? '—'}</td>`).join('')}<td>${f(r.kuis)}</td></tr>`).join('') || '<tr><td colspan="13" class="empty">Belum ada siswa.</td></tr>'}</table>
      <small class="muted">*Kuis adalah latihan mandiri; tidak masuk nilai formatif dan tidak dipakai sebagai data penelitian.</small></div>`);
});

/* ───────── Kartu tantangan ───────── */
KB.route('/teacher/tantangan', async () => {
  shell('Kartu Tantangan', '<div class="spinner"></div>');
  const ch = await KB.get('/api/challenges');
  const c = shell('Kartu Tantangan', `<h1>Kartu Tantangan</h1><p class="muted">Pengayaan untuk siswa yang cepat selesai — tidak dinilai dan tidak diujikan. T1–T2 tampil di Pertemuan 1, T3 di Pertemuan 2. Tulis soalnya di sini; siswa melihatnya di halaman Penutup.</p>
    ${ch.map(x => `<form class="card mt" data-c="${x.code}"><div class="row"><span class="pill warn">${x.code}</span><input name="title" type="text" value="${esc(x.title)}" style="flex:1" aria-label="Judul ${x.code}"></div>
      <label class="f mt">Isi soal</label><textarea name="text" rows="4">${esc(x.text || '')}</textarea><button class="btn mt">Simpan ${x.code}</button></form>`).join('')}`);
  $$('[data-c]', c).forEach(f => f.onsubmit = async e => { e.preventDefault(); await KB.put('/api/t/challenges/' + f.dataset.c, { title: f.title.value, text: f.text.value }); KB.toast(f.dataset.c + ' tersimpan.'); });
});
['presentasi','jawaban','laporan','kelompok'].forEach(k => KB.route('/teacher/' + k, async () => KB.go(`/teacher/${k}/1`, true)));
KB.route('/teacher/akun', async () => KB.accountPage());
})();
