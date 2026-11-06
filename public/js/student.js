/* KOMBINARA — antarmuka siswa */
(() => {
const { esc, $, $$, icon } = KB;
const NAV = () => [
  { href: '/student', label: 'Beranda', icon: 'home', exact: true },
  { h: 'Pertemuan' },
  { href: '/student/m/1', label: 'P1 · Permutasi', icon: 'book' },
  { href: '/student/m/2', label: 'P2 · Kombinasi', icon: 'book' },
  { h: 'Lainnya' },
  { href: '/student/hasil', label: 'Hasil Belajar', icon: 'chart' },
  { href: '/student/petunjuk', label: 'Petunjuk Penggunaan', icon: 'bulb' },
  { href: '/student/akun', label: 'Akun', icon: 'key' }
];
const shell = (t, h) => KB.shell(t, h, NAV());

const PAGES = [
  { slug: 'pendahuluan', phase: 0, label: 'Pendahuluan', desc: 'Tujuan, diagnostik & pemantik', icon: 'target' },
  { slug: 'orientasi', phase: 1, label: 'Orientasi Masalah', desc: 'Pahami masalah & menduga', icon: 'bulb' },
  { slug: 'organisasi', phase: 2, label: 'Organisasi Belajar', desc: 'Kelompok, peran & dugaan kelompok', icon: 'users' },
  { slug: 'investigasi', phase: 3, label: 'Penyelidikan', desc: 'LKPD kelompok Langkah 3–6', icon: 'puzzle' },
  { slug: 'presentasi', phase: 4, label: 'Presentasi', desc: 'Galeri hasil & tanggapan', icon: 'present' },
  { slug: 'evaluasi', phase: 5, label: 'Analisis & Evaluasi', desc: 'Konsep & LKPD individu', icon: 'check' },
  { slug: 'penutup', phase: 6, label: 'Penutup', desc: 'Kesimpulan, refleksi, kuis', icon: 'flag' }
];
const ACTS = [
  { kind: 'diagnostic', label: 'Asesmen diagnostik', page: 'pendahuluan' },
  { kind: 'pemantik', label: 'Pertanyaan pemantik', page: 'pendahuluan' },
  { kind: 'orientation', label: 'Langkah 1–2 (individu)', page: 'orientasi' },
  { kind: 'group_orient', label: 'Dugaan kelompok', page: 'organisasi', group: true },
  { kind: 'group_lkpd', label: 'LKPD kelompok', page: 'investigasi', group: true },
  { kind: 'individual', label: 'LKPD individu', page: 'lkpd-individu' },
  { kind: 'conclusion', label: 'Kesimpulan', page: 'penutup' },
  { kind: 'reflection', label: 'Refleksi', page: 'penutup' },
  { kind: 'quiz', label: 'Kuis latihan', page: 'kuis' }
];
const isDone = s => s && (s.status === 'submitted' || s.status === 'reviewed');
const progressOf = mt => { const d = ACTS.filter(a => isDone(mt.subs[a.kind])).length; return { d, n: ACTS.length, pct: Math.round(d / ACTS.length * 100) }; };
let OV = null;
const overview = async () => (OV = await KB.get('/api/student/overview'));

/* ───────── Beranda ───────── */
KB.route('/student', async () => {
  shell('Beranda', '<div class="spinner"></div>');
  const ov = await overview();
  const first = ov.user.name.split(' ')[0];
  const cards = [1, 2].map(m => {
    const mt = ov.meetings[m], pr = progressOf(mt), C = CONTENT[m];
    const ph = PHASES.find(p => p.no === mt.phase);
    return `<a class="card hover-lift" href="/student/m/${m}" data-link style="text-decoration:none;color:inherit">
      <div class="row spread"><span class="eyebrow">Pertemuan ${m}</span>${mt.phase < 0 ? '<span class="pill">Belum dibuka guru</span>' : `<span class="pill info">Sekarang: ${esc(ph ? ph.short : '')}</span>`}</div>
      <h2 style="margin:.3rem 0 .1rem">${C.title}</h2><p class="muted">${esc(C.problemTitle)}</p>
      <div class="progress" aria-label="Progres ${pr.pct}%"><i style="width:${pr.pct}%"></i></div>
      <div class="row spread mt"><small>${pr.d} dari ${pr.n} kegiatan selesai</small><b style="color:var(--teal)">${pr.pct}%</b></div></a>`;
  }).join('');
  const cur = [1, 2].find(m => ov.meetings[m].phase >= 0 && progressOf(ov.meetings[m]).pct < 100) || 1;
  const mt = ov.meetings[cur];
  const nextAct = ACTS.find(a => !isDone(mt.subs[a.kind]) && PAGES.find(p => p.slug === a.page || a.page === 'lkpd-individu' && p.slug === 'evaluasi' || a.page === 'kuis' && p.slug === 'penutup')?.phase <= mt.phase);
  const g = mt.group;
  const c = shell('Beranda', `
    <div class="row spread"><div><span class="eyebrow">Kelas ${esc(ov.user.class_name)}</span><h1>Selamat datang kembali, ${esc(first)}!</h1>
    <p class="muted">Setiap masalah punya banyak kemungkinan. Hari ini kita bernalar untuk menghitungnya dengan yakin.</p></div>
    ${nextAct ? `<a class="btn" data-link href="/student/m/${cur}/${nextAct.page}">${icon('play')} Lanjutkan: ${esc(nextAct.label)}</a>` : ''}</div>
    <div class="grid g2 mt">${cards}</div>
    <div class="grid g2 mt">
      <div class="card"><h3>${icon('users', '')} Kelompok Pertemuan ${cur}</h3>${g ? `<p><b>${esc(g.name)}</b> · peranmu: <span class="pill warn">${esc(g.role || 'belum ditetapkan')}</span></p>
        <table class="t">${g.members.map(x => `<tr><td>${esc(x.name)}${x.id === ov.user.id ? ' <small>(kamu)</small>' : ''}</td><td><small>${esc(x.role || '-')}</small></td></tr>`).join('')}</table>`
        : '<div class="empty">Guru belum memasukkanmu ke kelompok. Kelompok dibentuk guru berdasarkan hasil diagnostik.</div>'}</div>
      <div class="card"><h3>${icon('bell')} Pengumuman</h3>${ov.announcements.length ? ov.announcements.map(a => `<div class="resp"><div>${esc(a.text)}</div><small>${KB.fmtTime(a.created_at)}</small></div>`).join('') : '<div class="empty">Belum ada pengumuman dari guru.</div>'}</div>
    </div>
    <div class="card mt"><h3>Perjalanan belajar · Pertemuan ${cur}</h3>${journey(cur, mt)}</div>`);
});

function journey(m, mt) {
  return `<div class="journey">${PAGES.map(p => {
    const locked = mt.phase < p.phase;
    const acts = ACTS.filter(a => a.page === p.slug || (p.slug === 'evaluasi' && a.page === 'lkpd-individu') || (p.slug === 'penutup' && a.page === 'kuis'));
    const done = acts.length ? acts.every(a => isDone(mt.subs[a.kind])) : mt.phase > p.phase;
    return `<a href="/student/m/${m}/${p.slug}" data-link class="jstep ${locked ? 'locked' : done ? 'done' : mt.phase === p.phase ? 'now' : ''}">
      <span class="n">${p.phase === 0 ? 'Awal' : p.phase === 6 ? 'Akhir' : 'Fase ' + p.phase}</span><b>${p.label}</b><small class="muted">${p.desc}</small>
      <span class="st">${locked ? '🔒 Menunggu guru' : done ? '✓ Selesai' : mt.phase === p.phase ? '● Sedang berlangsung' : 'Terbuka'}</span></a>`;
  }).join('')}</div>`;
}

/* ───────── Hub pertemuan ───────── */
KB.route('/student/m/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/student', true);
  shell(`Pertemuan ${m}`, '<div class="spinner"></div>');
  const ov = await overview(), mt = ov.meetings[m], C = CONTENT[m], pr = progressOf(mt);
  shell(`Pertemuan ${m} · ${C.title}`, `
    ${problemCard(C, m)}
    <div class="card mt"><div class="row spread"><h3 style="margin:0">Alur PBL Pertemuan ${m}</h3><span class="pill info">${pr.pct}% selesai</span></div>
    <p class="muted">Fase dibuka oleh guru sesuai jalannya pembelajaran di kelas. Kamu tetap dapat kembali ke fase yang sudah terbuka.</p>${journey(m, mt)}</div>
    <div class="card mt"><h3>Kegiatan</h3><table class="t">${ACTS.map(a => `<tr><td>${esc(a.label)}${a.group ? ' <span class="pill">kelompok</span>' : ''}</td><td>${KB.statusPill(mt.subs[a.kind]?.status)}</td>
      <td style="text-align:right"><a class="btn ghost sm" data-link href="/student/m/${m}/${a.page}">Buka</a></td></tr>`).join('')}</table></div>`);
});

function problemCard(C, m, big) {
  return `<section class="problem"><span class="eyebrow" style="color:var(--yellow)">Masalah Pertemuan ${m}</span>
    <h2>${esc(C.problemTitle)}</h2><p>${esc(C.problem.split(/(?=Dimas langsung|Eka berkata)/)[0])}</p>
    ${/Dimas langsung|Eka berkata/.test(C.problem) ? `<p class="quote">${esc(C.problem.match(/(Dimas langsung.*|Eka berkata.*)/)[0])}</p>` : ''}
    ${big ? `<div class="chips mt">${C.people.map(p => `<span class="chip">${p}</span>`).join('')}</div>
    <div class="seats">${(m == 1 ? C.seats : ['Utusan 1', 'Utusan 2', 'Utusan 3']).map(s => `<div class="seat">${icon('seat')}<div>${s}</div></div>`).join('')}</div>` : ''}</section>`;
}

function lockedCard(phase) {
  const p = PHASES.find(x => x.no === phase);
  return `<div class="card"><div class="lock">${icon('lock')}<div><h3 style="margin:0">${esc(p.label)} belum dibuka</h3><p class="muted" style="margin:0">Guru akan membuka fase ini saat kelas siap. Halaman ini memeriksa secara otomatis.</p></div></div></div>`;
}
async function gate(m, phase, title) {
  const ov = await overview();
  const mt = ov.meetings[m];
  if (mt.phase < phase) {
    shell(title, lockedCard(phase));
    KB.poll(async () => { const s = await KB.get('/api/state/' + m); if (s.phase >= phase) KB.render(); }, 5000);
    return null;
  }
  return mt;
}
const phaseHeader = (m, phase, extra = '') => {
  const p = PHASES.find(x => x.no === phase);
  return `<div class="row spread"><div><span class="eyebrow">Pertemuan ${m} · ${CONTENT[m].title}</span><h1>${esc(p.label)}</h1></div>
    <div class="row">${extra}<a class="btn ghost sm" data-link href="/student/m/${m}">← Alur PBL</a></div></div>`;
};
const nextBtn = (m, slug, label) => `<div class="row mt" style="justify-content:flex-end"><a class="btn navy" data-link href="/student/m/${m}/${slug}">${label} →</a></div>`;

/* ───────── Lembar kerja generik (simpan / kumpulkan / kunci / sinkron) ───────── */
async function worksheet(el, o) {
  // o: {m, kind, items, render(editable, data) -> html, group, photo, submitLabel, confirm, onDone}
  let res = await KB.get(`/api/sub/${o.m}/${o.kind}`);
  let dirty = false;
  const draw = () => {
    const sub = res.sub, data = sub ? sub.data : {};
    const locked = sub && (sub.status === 'submitted' || sub.status === 'reviewed');
    const writer = !o.group || res.role === 'Pencatat';
    const editable = !locked && writer;
    el.innerHTML = `
      ${o.group ? `<div class="callout ${writer ? 'yellow' : ''}" style="margin-bottom:1rem">${writer ? '<b>Kamu Pencatat.</b> Hanya kamu yang menulis jawaban kelompok. Diskusikan dulu, lalu tulis kesepakatan kelompok.' : `<b>Peranmu: ${esc(res.role || '-')}.</b> Jawaban ditulis oleh Pencatat dan tampil di sini otomatis setiap beberapa detik.`}</div>` : ''}
      <div class="ws-body">${o.render(editable, data, res)}</div>
      ${o.photo ? photoBlock(sub, editable, o.m) : ''}
      <div class="statusbar mt"><span>${KB.statusPill(sub?.status)}</span><small class="muted">${sub ? 'Terakhir disimpan ' + KB.fmtTime(sub.updated_at) : 'Belum disimpan'}</small>
        <span style="flex:1"></span>
        ${editable ? `<button class="btn ghost" id="wsSave">Simpan</button><button class="btn" id="wsSubmit">${icon('check')} ${o.submitLabel || 'Kumpulkan'}</button>` : ''}
      </div>
      ${res.score && res.score.value != null ? `<div class="callout mint mt"><b>Nilai dari guru: ${(+res.score.value).toFixed(0)}</b>${res.score.feedback ? `<br>${esc(res.score.feedback)}` : ''}</div>` : res.score && res.score.feedback ? `<div class="callout mint mt"><b>Umpan balik guru:</b> ${esc(res.score.feedback)}</div>` : ''}`;
    KB.math(el);
    KB.bindChoices(el);
    $$('input,textarea', $('.ws-body', el)).forEach(i => i.addEventListener('input', () => (dirty = true)));
    if (editable) {
      $('#wsSave', el).onclick = () => save(false);
      $('#wsSubmit', el).onclick = () => {
        const d = KB.collect(el, o.items);
        const empty = o.items.filter(it => !KB.filled(d[it.id])).map(it => it.id);
        const msg = (empty.length ? `Masih ada ${empty.length} isian kosong (${empty.join(', ')}). ` : '') + (o.confirm || 'Setelah dikumpulkan, jawaban terkunci dan tidak dapat diubah. Kumpulkan sekarang?');
        if (confirm(msg)) save(true);
      };
      if (o.photo) bindPhoto(el, o.m);
    }
    o.after && o.after(el, res, editable);
  };
  let pendingPhoto;
  const photoBlock = (sub, editable, m) => `<div class="card mt" style="box-shadow:none"><h4>${icon('camera')} Foto pendukung (opsional)</h4>
    <p class="muted" style="font-size:.88rem">Unggah foto coretan, diagram pohon, atau kotak pengisian tempat bila diperlukan.</p>
    ${sub && sub.photo ? `<img src="/api/photo/${m}/${sub.group_id}?v=${sub.version}" alt="Foto LKPD kelompok" style="max-width:100%;border-radius:12px;border:1px solid var(--line)">` : '<small class="muted">Belum ada foto.</small>'}
    ${editable ? `<div class="row mt"><input type="file" accept="image/*" id="photoIn" aria-label="Pilih foto">${sub && sub.photo ? '<button class="btn ghost sm" id="photoDel">Hapus foto</button>' : ''}</div><small id="photoMsg" class="muted"></small>` : ''}</div>`;
  const bindPhoto = el => {
    const inp = $('#photoIn', el); if (!inp) return;
    inp.onchange = async () => { try { pendingPhoto = await KB.readImage(inp.files[0]); $('#photoMsg', el).textContent = 'Foto siap — tekan Simpan.'; dirty = true; } catch (e) { KB.toast(e.message, true); } };
    const d = $('#photoDel', el); if (d) d.onclick = () => { pendingPhoto = ''; $('#photoMsg', el).textContent = 'Foto akan dihapus saat disimpan.'; };
  };
  async function save(submit) {
    const data = KB.collect(el, o.items);
    try {
      const body = { data, version: res.sub ? res.sub.version : 0, submit };
      if (pendingPhoto !== undefined) body.photo = pendingPhoto;
      const r = await KB.put(`/api/sub/${o.m}/${o.kind}`, body);
      res.sub = r.sub; pendingPhoto = undefined; dirty = false;
      if (r.review) res.review = r.review;
      KB.toast(submit ? '✓ Jawaban dikumpulkan!' : 'Tersimpan.');
      draw();
      if (submit && o.onDone) o.onDone(r);
    } catch (e) {
      KB.toast(e.message, true);
      if (e.status === 409 && e.data.sub) { res.sub = e.data.sub; draw(); }
    }
  }
  draw();
  // anggota non-Pencatat: sinkron berkala
  if (o.group) KB.poll(async () => {
    if (dirty) return;
    const n = await KB.get(`/api/sub/${o.m}/${o.kind}`);
    if ((n.sub?.version || 0) !== (res.sub?.version || 0) || (n.sub?.status !== res.sub?.status)) { res = n; draw(); }
  }, 5000);
  const warn = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', warn);
  KB.cleanup = () => window.removeEventListener('beforeunload', warn);
  return { get res() { return res; } };
}

/* ───────── Pendahuluan ───────── */
KB.route('/student/m/:m/pendahuluan', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Pendahuluan', '<div class="spinner"></div>');
  if (!(await gate(m, 0, 'Pendahuluan'))) return;
  const c = shell(`P${m} · Pendahuluan`, `${phaseHeader(m, 0)}
    <div class="grid g2"><div class="card"><h3>${icon('target')} Tujuan Pembelajaran</h3>
      <p class="muted">Melalui penyelidikan masalah dengan model PBL berbantuan KOMBINARA, kamu dapat:</p>
      ${C.tujuan.map(([k, t]) => `<div class="row" style="align-items:flex-start;margin:.4rem 0;flex-wrap:nowrap"><span class="pill info">${k}</span><div>${t}</div></div>`).join('')}
      <div class="callout yellow mt"><b>Manfaat:</b> ${esc(C.manfaat)}</div></div>
    <div class="card"><h3>${icon('bulb')} Alur hari ini</h3><table class="t">${PHASES.map(p => `<tr><td>${esc(p.label)}</td><td style="text-align:right"><small>${p.minutes} menit</small></td></tr>`).join('')}</table>
      <small class="muted">Total 90 menit. Perangkat dipakai hanya untuk KOMBINARA selama kegiatan.</small></div></div>
    <div class="card mt"><h3>Asesmen diagnostik</h3><p class="muted">Jawab sendiri. Tidak dinilai — hanya untuk membantu guru menyusun kelompok.</p><div id="diag"></div></div>
    <div class="card mt"><h3>Pertanyaan pemantik</h3><p class="muted">Tuliskan pendapatmu. Tidak ada jawaban salah di sini.</p><div id="pem"></div></div>
    <div id="nx"></div>`);
  const D = C.diagnostik.map((q, i) => ({ id: 'D' + (i + 1), q, type: 'text' }));
  const PM = C.pemantik.map((q, i) => ({ id: 'Q' + (i + 1), q, type: 'text' }));
  let d1 = false, d2 = false;
  const showNext = () => { $('#nx', c).innerHTML = d1 && d2 ? nextBtn(m, 'orientasi', 'Lanjut ke Orientasi Masalah') : '<p class="muted mt" style="text-align:right">Kumpulkan diagnostik dan pemantik untuk melanjutkan.</p>'; };
  await worksheet($('#diag', c), { m, kind: 'diagnostic', items: D, render: (ed, d) => D.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''), after: (el, r) => { d1 = isDone(r.sub); showNext(); } });
  await worksheet($('#pem', c), { m, kind: 'pemantik', items: PM, render: (ed, d) => PM.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''), after: (el, r) => { d2 = isDone(r.sub); showNext(); } });
});

/* ───────── Fase 1: Orientasi ───────── */
const orientItems = C => C.orientasi.flatMap(s => s.items);
KB.route('/student/m/:m/orientasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Orientasi', '<div class="spinner"></div>');
  if (!(await gate(m, 1, 'Fase 1 · Orientasi'))) return;
  const c = shell(`P${m} · Orientasi Masalah`, `${phaseHeader(m, 1)}${problemCard(C, m, true)}
    <div class="card mt"><div class="row spread"><h3 style="margin:0">Langkah 1 & 2 — dikerjakan sendiri</h3><span class="pill">Individu</span></div>
    <p class="muted">Tulis pemahamanmu dan dugaanmu <b>sebelum menghitung apa pun</b>. Guru tidak menilai benar-salahnya dugaan — dugaan akan diuji kelompokmu nanti.</p><div id="ws"></div></div>
    <div id="nx"></div>`);
  const items = orientItems(C);
  await worksheet($('#ws', c), { m, kind: 'orientation', items, submitLabel: 'Kirim jawabanku',
    confirm: 'Kirim jawaban Langkah 1–2? Jawabanmu akan terlihat oleh anggota kelompokmu saat diskusi.',
    render: (ed, d) => C.orientasi.map(s => `<h4 class="mt">${esc(s.title)} <small class="muted">· ${esc(s.phase)}</small></h4>${s.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('')}`).join(''),
    after: (el, r) => { $('#nx', c).innerHTML = isDone(r.sub) ? nextBtn(m, 'organisasi', 'Lanjut ke Organisasi Belajar') : ''; } });
});

/* ───────── Fase 2: Organisasi ───────── */
KB.route('/student/m/:m/organisasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Organisasi', '<div class="spinner"></div>');
  const mt = await gate(m, 2, 'Fase 2 · Organisasi'); if (!mt) return;
  const g = mt.group;
  if (!g) { shell('Organisasi', `${phaseHeader(m, 2)}<div class="card"><div class="empty">${icon('users')}<p>Guru belum memasukkanmu ke kelompok. Tunggu sebentar — halaman ini memeriksa otomatis.</p></div></div>`); KB.poll(async () => { const o = await KB.get('/api/student/overview'); if (o.meetings[m].group) KB.render(); }); return; }
  const c = shell(`P${m} · Organisasi Belajar`, `${phaseHeader(m, 2)}
    <div class="grid g2"><div class="card"><span class="eyebrow">Kelompokmu</span><h2>${esc(g.name)}</h2>
      <table class="t">${g.members.map(x => `<tr><td><b>${esc(x.name)}</b>${x.id === KB.me.id ? ' <small>(kamu)</small>' : ''}</td><td><span class="pill ${x.role === 'Pencatat' ? 'warn' : ''}">${esc(x.role || 'belum ada peran')}</span></td></tr>`).join('')}</table></div>
    <div class="card"><h3>Peran dalam kelompok</h3>${ROLES.map(r => `<p style="margin:.3rem 0"><b>${r}</b> — <span class="muted">${ROLE_DESC[r]}</span>${g.role === r ? ' <span class="pill ok">peranmu</span>' : ''}</p>`).join('')}
      <div class="callout mt">Alur LKPD kelompok: Langkah 3 (8 menit) → Langkah 4 (8 menit) → Langkah 5 (8 menit) → Langkah 6 (6 menit). Timer tampil di halaman Penyelidikan.</div></div></div>
    <div class="card mt"><h3>Jawaban individu anggota (Langkah 1–2)</h3><div id="mo"></div></div>
    <div class="card mt"><div class="row spread"><h3 style="margin:0">Kesepakatan kelompok — Langkah 1 & 2</h3><span class="pill">Kelompok</span></div>
      <p class="muted">Bandingkan dugaan anggota, lalu sepakati satu dugaan kelompok. Pencatat menyalinnya ke LKPD.</p><div id="ws"></div></div><div id="nx"></div>`);
  const items = orientItems(C);
  await worksheet($('#ws', c), { m, kind: 'group_orient', items, group: true, submitLabel: 'Tetapkan dugaan kelompok',
    confirm: 'Tetapkan jawaban Langkah 1–2 kelompok? Setelah ditetapkan, jawaban ini terkunci dan menjadi bagian LKPD kelompok.',
    render: (ed, d) => items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''),
    after: (el, r) => {
      const mo = r.memberOrientation || [];
      $('#mo', c).innerHTML = mo.length ? `<div class="scroll-x"><table class="t"><tr><th>Nama</th><th>Dugaan (2.1)</th><th>Alasan</th></tr>${mo.map(x => `<tr><td>${esc(x.name)}</td><td><b>${esc(x.data['2.1']?.choice || '-')}</b></td><td>${esc(x.data['2.1']?.reason || '')}</td></tr>`).join('')}</table></div>` : '<p class="muted">Belum ada anggota yang mengirim Langkah 1–2.</p>';
      $('#nx', c).innerHTML = nextBtn(m, 'investigasi', 'Lanjut ke Penyelidikan');
    } });
});

/* ───────── Fase 3: Penyelidikan (LKPD kelompok) ───────── */
KB.route('/student/m/:m/investigasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Penyelidikan', '<div class="spinner"></div>');
  const mt = await gate(m, 3, 'Fase 3 · Penyelidikan'); if (!mt) return;
  if (!mt.group) return shell('Penyelidikan', `${phaseHeader(m, 3)}<div class="card"><div class="empty">Kamu belum memiliki kelompok. Hubungi guru.</div></div>`);
  let step = 0;
  const c = shell(`P${m} · LKPD-${C.code}`, `${phaseHeader(m, 3)}
    <div class="callout mint" style="margin-bottom:1rem"><b>LKPD-${C.code} · ${esc(C.problemTitle)}</b> — ${esc(mt.group.name)}. Petunjuk: (1) kerjakan langkah secara berurutan sesuai waktu; (2) jawab setiap pertanyaan dengan alasan, bukan hanya angka; (3) jika kelompokmu macet lebih dari 2 menit, buka kartu petunjuk.</div>
    <div class="layout-2"><div class="card" id="main"></div>
    <div class="sticky"><div class="card" id="timerCard"></div><div class="mt" id="toolBox"></div><div class="card mt" id="hints"></div>
    <details class="card mt"><summary style="cursor:pointer;font-weight:700">Lihat masalah</summary><p class="mt">${esc(C.problem)}</p></details></div></div>`);
  const items = C.investigasi.flatMap(s => s.items);
  let hintsUsed = [];
  const timers = {}; // detik tersisa per langkah (lokal per perangkat)
  let tick;
  const ws = await worksheet($('#main', c), { m, kind: 'group_lkpd', items, group: true, photo: true, submitLabel: 'Kumpulkan LKPD kelompok',
    confirm: 'Kumpulkan LKPD kelompok? Hasilnya langsung tampil di galeri presentasi dan tidak dapat diubah lagi.',
    render: (ed, d) => `<div class="steps-tabs" role="tablist">${C.investigasi.map((s, i) => `<button role="tab" data-step="${i}" class="${i === step ? 'on' : ''}">Langkah ${s.step}</button>`).join('')}</div>
      ${C.investigasi.map((s, i) => `<section data-panel="${i}" ${i === step ? '' : 'hidden'}><h3>${esc(s.title)} <small class="muted">· ${esc(s.phase)}</small></h3>
        ${s.intro ? `<div class="callout">${esc(s.intro)}</div>` : ''}${s.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('')}
        <div class="row" style="justify-content:space-between">${i ? `<button class="btn ghost sm" data-go="${i - 1}">← Langkah ${C.investigasi[i - 1].step}</button>` : '<span></span>'}${i < C.investigasi.length - 1 ? `<button class="btn ghost sm" data-go="${i + 1}">Langkah ${C.investigasi[i + 1].step} →</button>` : ''}</div></section>`).join('')}`,
    after: (el, r) => {
      const show = i => { step = i; $$('[data-step]', el).forEach(b => b.classList.toggle('on', +b.dataset.step === i)); $$('[data-panel]', el).forEach(p => (p.hidden = +p.dataset.panel !== i)); drawSide(); };
      $$('[data-step]', el).forEach(b => b.onclick = () => show(+b.dataset.step));
      $$('[data-go]', el).forEach(b => b.onclick = () => { show(+b.dataset.go); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      hintsUsed = (r.hints || []).map(h => h.code);
      drawSide();
      if (isDone(r.sub)) $('#main', c).insertAdjacentHTML('beforeend', nextBtn(m, 'presentasi', 'Lanjut ke Presentasi'));
    } });
  function drawSide() {
    const s = C.investigasi[step];
    if (timers[step] === undefined) timers[step] = { left: s.minutes * 60, run: false };
    const T = timers[step];
    const mm = t => `${t < 0 ? '−' : ''}${String(Math.floor(Math.abs(t) / 60)).padStart(2, '0')}:${String(Math.abs(t) % 60).padStart(2, '0')}`;
    $('#timerCard', c).innerHTML = `<div class="row spread"><b>${icon('clock')} Waktu Langkah ${s.step}</b><span class="timer ${T.left < 0 ? 'late' : ''}" id="tm">${mm(T.left)}</span></div>
      <div class="row mt"><button class="btn sm ${T.run ? 'ghost' : ''}" id="tmB">${T.run ? 'Jeda' : 'Mulai'}</button><button class="btn ghost sm" id="tmR">Ulang</button><small class="muted">Target ${s.minutes} menit · dipegang Pengatur Waktu</small></div>`;
    $('#tmB', c).onclick = () => { T.run = !T.run; drawSide(); };
    $('#tmR', c).onclick = () => { T.left = s.minutes * 60; T.run = false; drawSide(); };
    clearInterval(tick);
    tick = setInterval(() => { if (!T.run) return; T.left--; const e = $('#tm', c); if (e) { e.textContent = mm(T.left); e.classList.toggle('late', T.left < 0); } if (T.left === 0) KB.toast(`Waktu Langkah ${s.step} habis.`); }, 1000);
    const toolName = s.tool === 'calc' ? 'tree' : s.tool; // rumus belum diberikan sebelum Fase 5
    KB.mountTool($('#toolBox', c), toolName, +m);
    const hs = C.hints.filter(h => h.step.split('.')[0] === String(s.step));
    $('#hints', c).innerHTML = `<h4>${icon('bulb')} Kartu petunjuk</h4>${hs.length ? hs.map(h => hintsUsed.includes(h.code)
      ? `<div class="hint mt"><b>${h.code}</b> <small class="muted">(untuk ${h.step})</small><div>${h.text}</div></div>`
      : `<button class="hint closed mt" style="width:100%;text-align:left" data-hint="${h.code}"><b>${h.code}</b> · untuk ${h.step}<br><small class="muted">Buka hanya jika kelompok macet lebih dari 2 menit. Pembukaan tercatat untuk guru.</small></button>`).join('')
      : '<p class="muted" style="font-size:.88rem">Tidak ada kartu petunjuk untuk langkah ini.</p>'}`;
    $$('[data-hint]', c).forEach(b => b.onclick = async () => {
      if (!confirm(`Buka kartu ${b.dataset.hint}? Pembukaan kartu dicatat untuk guru.`)) return;
      try { await KB.post(`/api/hint/${m}/${b.dataset.hint}`); hintsUsed.push(b.dataset.hint); drawSide(); } catch (e) { KB.toast(e.message, true); }
    });
    KB.math($('#hints', c));
  }
  const oldClean = KB.cleanup; KB.cleanup = () => { clearInterval(tick); oldClean && oldClean(); };
});

/* ───────── Fase 4: Presentasi / galeri ───────── */
KB.route('/student/m/:m/presentasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Presentasi', '<div class="spinner"></div>');
  const mt = await gate(m, 4, 'Fase 4 · Presentasi'); if (!mt) return;
  const c = shell(`P${m} · Galeri & Presentasi`, `${phaseHeader(m, 4)}
    <div class="callout yellow" style="margin-bottom:1rem">${esc(C.presentasi)}</div><div id="gal"></div>`);
  let last = '';
  const draw = async () => {
    const g = await KB.get('/api/gallery/' + m);
    const sig = JSON.stringify([g.groups.map(x => [x.id, x.pstatus]), g.responses.length, g.presenting_group_id]);
    if (sig === last) return; last = sig;
    const mine = mt.group?.id;
    const items = C.investigasi.flatMap(s => s.items).filter(i => C.presentKeys.includes(i.id));
    $('#gal', c).innerHTML = g.groups.length ? g.groups.map(gr => {
      const live = gr.id === g.presenting_group_id;
      const resp = g.responses.filter(r => r.target_group_id === gr.id);
      return `<article class="gcard mt ${live ? 'live' : ''}"><div class="row spread"><h3 style="margin:0">${esc(gr.name)} ${gr.id === mine ? '<small class="muted">(kelompokmu)</small>' : ''}</h3>
        ${live ? '<span class="pill hot">● Sedang presentasi</span>' : gr.pstatus === 'done' ? '<span class="pill ok">Sudah presentasi</span>' : ''}</div>
        <small class="muted">${gr.members.map(x => `${esc(x.name)} (${esc(x.role || '-')})`).join(' · ')}</small>
        <details ${live ? 'open' : ''} class="mt"><summary style="cursor:pointer;font-weight:700">Lihat hasil kerja</summary>${items.map(it => KB.answerView(it, gr.data[it.id])).join('')}
        ${gr.has_photo ? `<img loading="lazy" src="/api/photo/${m}/${gr.id}" alt="Foto LKPD ${esc(gr.name)}" style="max-width:100%;border-radius:12px;margin-top:.6rem">` : ''}</details>
        <h4 class="mt">${icon('msg')} Tanggapan (${resp.length})</h4>${resp.map(r => `<div class="resp ${r.stance === 'tidak setuju' ? 'tidak' : ''}"><b>${esc(r.group_name || r.name)}</b>: Kami ${esc(r.stance)} dengan ${esc(r.text)}</div>`).join('') || '<small class="muted">Belum ada tanggapan.</small>'}
        ${gr.id !== mine ? `<form class="row mt" data-resp="${gr.id}" style="align-items:flex-end"><div style="flex:0 0 160px"><label class="f">Kami…</label><select name="stance"><option value="setuju">setuju</option><option value="tidak setuju">tidak setuju</option></select></div>
          <div style="flex:1;min-width:220px"><label class="f">dengan … karena …</label><input type="text" name="text" placeholder="…jawaban 5.3 karena…" required></div><button class="btn">Kirim</button></form>` : ''}
      </article>`;
    }).join('') : '<div class="card"><div class="empty">' + icon('present') + '<p>Belum ada kelompok yang mengumpulkan LKPD. Galeri terisi otomatis saat kelompok mengumpulkan.</p></div></div>';
    KB.math($('#gal', c));
    $$('[data-resp]', c).forEach(f => f.onsubmit = async e => {
      e.preventDefault();
      try { await KB.post(`/api/response/${m}/${f.dataset.resp}`, { stance: f.stance.value, text: f.text.value }); KB.toast('Tanggapan terkirim.'); last = ''; draw(); }
      catch (er) { KB.toast(er.message, true); }
    });
  };
  await draw();
  KB.poll(() => { if (!document.activeElement || !document.activeElement.closest('[data-resp]')) draw(); }, 5000);
  $('#gal', c).insertAdjacentHTML('afterend', nextBtn(m, 'evaluasi', 'Lanjut ke Analisis & Evaluasi'));
});

/* ───────── Fase 5: Evaluasi (konsep) ───────── */
KB.route('/student/m/:m/evaluasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Evaluasi', '<div class="spinner"></div>');
  const mt = await gate(m, 5, 'Fase 5 · Evaluasi'); if (!mt) return;
  const c = shell(`P${m} · Analisis & Evaluasi`, `${phaseHeader(m, 5)}
    <div class="callout" style="margin-bottom:1rem">Bandingkan strategi kelompok yang dipresentasikan dan perbaiki jawaban kelompokmu bila perlu. Catat definisi dan rumus di buku catatanmu.</div>
    <div class="layout-2"><div>${C.konsep.map(k => `<div class="card"><h3>${esc(k.h)}</h3><div>${k.b}</div></div>`).join('')}</div>
    <div class="sticky"><div id="calc"></div>
    <div class="card mt"><h3>LKPD-${C.individu.code} (individu)</h3><p class="muted">${C.individu.minutes} menit · kerjakan sendiri tanpa diskusi.</p>
    <p>${KB.statusPill(mt.subs.individual?.status)}</p><a class="btn" data-link href="/student/m/${m}/lkpd-individu">Kerjakan LKPD Individu →</a></div></div></div>`);
  KB.mountTool($('#calc', c), 'calc', +m);
});

KB.route('/student/m/:m/lkpd-individu', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('LKPD Individu', '<div class="spinner"></div>');
  if (!(await gate(m, 5, 'LKPD Individu'))) return;
  const I = C.individu;
  const c = shell(`P${m} · LKPD-${I.code}`, `${phaseHeader(m, 5, `<span class="pill warn">${I.minutes} menit</span>`)}
    <div class="card"><span class="eyebrow">LKPD-${I.code} (Individu)</span><h2>${esc(I.title)}</h2>
    <p class="muted"><b>Petunjuk:</b> kerjakan sendiri tanpa diskusi. Setiap nomor diawali kata kerja yang menunjukkan apa yang diminta: Sajikan, Tebak dulu, Jelaskan dua cara, Periksa, dan Simpulkan. Tuliskan alasanmu, bukan hanya angka.</p>
    <div class="callout mint"><i>${esc(I.context)}</i></div><div id="ws"></div></div><div id="nx"></div>`);
  await worksheet($('#ws', c), { m, kind: 'individual', items: I.items,
    render: (ed, d) => I.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''),
    after: (el, r) => { $('#nx', c).innerHTML = isDone(r.sub) ? nextBtn(m, 'penutup', 'Lanjut ke Penutup') : ''; } });
});

/* ───────── Penutup ───────── */
KB.route('/student/m/:m/penutup', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Penutup', '<div class="spinner"></div>');
  const mt = await gate(m, 6, 'Penutup'); if (!mt) return;
  const ch = await KB.get('/api/challenges');
  const c = shell(`P${m} · Penutup`, `${phaseHeader(m, 6)}
    <div class="card"><h3>Kesimpulan</h3><div id="ks"></div></div>
    <div class="card mt"><h3>Refleksi</h3><p class="muted">Isi refleksi dengan jujur. Refleksimu membantu guru memperbaiki pembelajaran.</p><div id="rf"></div></div>
    <div class="grid g2 mt"><div class="card"><h3>${icon('star')} Kuis Pertemuan ${m}</h3><p class="muted">Latihan mandiri di luar jam pelajaran. Tidak termasuk nilai dan tidak dipakai sebagai data penelitian.</p>
      <p>${KB.statusPill(mt.subs.quiz?.status)}</p><a class="btn" data-link href="/student/m/${m}/kuis">Buka kuis</a></div>
    <div class="card"><h3>${icon('puzzle')} Kartu tantangan</h3><p class="muted">Pengayaan untuk yang sudah selesai. Tidak dinilai dan tidak diujikan.</p>
      ${ch.filter(x => C.tantangan.includes(x.code)).map(x => `<details class="hint mt"><summary style="cursor:pointer"><b>${x.code}</b> · ${esc(x.title)}</summary><div class="mt">${x.text ? esc(x.text).replace(/\n/g, '<br>') : '<small class="muted">Soal tantangan akan diberikan guru.</small>'}</div></details>`).join('')}</div></div>
    <div class="callout yellow mt"><b>Selanjutnya:</b> ${esc(C.next)}</div>`);
  const K = [{ id: 'K', q: C.kesimpulanQ, type: 'text' }];
  const R = C.refleksi.map((q, i) => ({ id: 'R' + (i + 1), q, type: 'text' }));
  await worksheet($('#ks', c), { m, kind: 'conclusion', items: K, submitLabel: 'Kirim kesimpulan', render: (ed, d) => K.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('') });
  await worksheet($('#rf', c), { m, kind: 'reflection', items: R, submitLabel: 'Kirim refleksi', render: (ed, d) => R.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('') });
  KB.math(c);
});

/* ───────── Kuis (latihan mandiri) ───────── */
KB.route('/student/m/:m/kuis', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Kuis', '<div class="spinner"></div>');
  if (!(await gate(m, 6, 'Kuis'))) return;
  let res = await KB.get(`/api/sub/${m}/quiz`);
  let ans = res.sub ? { ...res.sub.data } : {}, i = 0;
  const c = shell(`P${m} · Kuis`, `${phaseHeader(m, 6)}<div class="card" id="qz"></div>`);
  const L = 'ABCD';
  const draw = () => {
    const done = res.sub && res.sub.status === 'submitted';
    const rv = res.review;
    if (done && rv) {
      const score = rv.filter((k, j) => +ans[j] === k.key).length;
      $('#qz', c).innerHTML = `<div class="row spread"><h2 style="margin:0">Hasil kuis</h2><span class="pill ok">${score} / ${rv.length} benar</span></div>
        ${C.kuis.map((q, j) => { const ok = +ans[j] === rv[j].key; return `<div class="q"><div class="qh"><span class="qid">${j + 1}</span><div class="qt">${q.q}</div><span class="pill ${ok ? 'ok' : 'hot'}">${ok ? '✓ Benar' : '✗ Belum tepat'}</span></div>
          <div>Jawabanmu: <b>${ans[j] != null ? L[ans[j]] + '. ' + q.opts[ans[j]] : '—'}</b>${ok ? '' : ` · Kunci: <b>${L[rv[j].key]}. ${q.opts[rv[j].key]}</b>`}</div><div class="key">${esc(rv[j].ex)}</div></div>`; }).join('')}`;
      KB.math(c); return;
    }
    const q = C.kuis[i];
    $('#qz', c).innerHTML = `<div class="row spread"><span class="eyebrow">Soal ${i + 1} dari ${C.kuis.length} · ${esc(q.materi)} · ${esc(q.level)}</span><div class="progress" style="width:160px"><i style="width:${(Object.keys(ans).length / C.kuis.length) * 100}%"></i></div></div>
      <h3 class="mt">${q.q}</h3><div class="grid mt">${q.opts.map((o, j) => `<button class="choice ${+ans[i] === j ? 'on' : ''}" style="text-align:left" data-o="${j}"><b>${L[j]}.</b> ${o}</button>`).join('')}</div>
      <div class="row spread mt"><button class="btn ghost" id="pv" ${i ? '' : 'disabled'}>← Sebelumnya</button>
      ${i < C.kuis.length - 1 ? '<button class="btn ghost" id="nxq">Berikutnya →</button>' : `<button class="btn" id="sb">${icon('check')} Kumpulkan kuis</button>`}</div>`;
    KB.math(c);
    $$('[data-o]', c).forEach(b => b.onclick = () => { ans[i] = +b.dataset.o; draw(); });
    $('#pv', c).onclick = () => { i--; draw(); };
    if ($('#nxq', c)) $('#nxq', c).onclick = () => { i++; draw(); };
    if ($('#sb', c)) $('#sb', c).onclick = async () => {
      if (Object.keys(ans).length < C.kuis.length && !confirm('Masih ada soal yang belum dijawab. Kumpulkan?')) return;
      try { const r = await KB.put(`/api/sub/${m}/quiz`, { data: ans, version: res.sub ? res.sub.version : 0, submit: true }); res = { sub: r.sub, review: r.review }; KB.toast('Kuis dikumpulkan.'); draw(); }
      catch (e) { KB.toast(e.message, true); }
    };
  };
  draw();
});

/* ───────── Hasil belajar ───────── */
KB.route('/student/hasil', async () => {
  shell('Hasil Belajar', '<div class="spinner"></div>');
  const ov = await overview();
  const label = { lkpd_k: 'LKPD kelompok', lkpd_i: 'LKPD individu', presentation: 'Presentasi kelompok', collab: 'Kolaborasi' };
  shell('Hasil Belajar', `<h1>Hasil Belajar</h1><p class="muted">Nilai formatif muncul setelah guru menilai. Nilai ini untuk umpan balik belajar.</p>
    ${[1, 2].map(m => {
      const mt = ov.meetings[m], sc = ov.scores.filter(s => s.meeting_no === m), pr = progressOf(mt);
      const ind = sc.find(s => s.kind === 'lkpd_i');
      return `<div class="card mt"><div class="row spread"><h2 style="margin:0">Pertemuan ${m} · ${CONTENT[m].title}</h2><span class="pill info">${pr.pct}% kegiatan selesai</span></div>
        <table class="t mt">${ACTS.map(a => `<tr><td>${esc(a.label)}</td><td>${KB.statusPill(mt.subs[a.kind]?.status)}</td><td>${a.kind === 'quiz' && mt.subs.quiz?.auto_score != null ? `<b>${(+mt.subs.quiz.auto_score).toFixed(0)}</b> <small class="muted">(latihan)</small>` : ''}</td></tr>`).join('')}</table>
        <h4 class="mt">Penilaian guru</h4>${sc.length ? `<table class="t">${sc.map(s => `<tr><td>${label[s.kind]}</td><td><b>${s.value != null ? (+s.value).toFixed(0) : '—'}</b></td><td><small>${esc(s.feedback || '')}</small></td></tr>`).join('')}</table>` : '<p class="muted">Belum ada penilaian.</p>'}
        ${ind ? `<h4 class="mt">Capaian indikator penalaran (LKPD individu)</h4>${[1, 2, 3, 4, 5].map(k => { const v = +(ind.data.items || {})[k] || 0; return `<div class="row" style="flex-wrap:nowrap;margin:.3rem 0"><span class="ind" style="min-width:52px">Ind. ${k}</span><div class="progress" style="flex:1"><i style="width:${v * 25}%"></i></div><b>${v}/4</b></div><small class="muted">${INDIKATOR[k]}</small>`; }).join('')}` : ''}
      </div>`;
    }).join('')}`);
});

/* ───────── Petunjuk & akun ───────── */
KB.route('/student/petunjuk', async () => shell('Petunjuk Penggunaan', `<h1>Petunjuk Penggunaan</h1>
  <div class="grid g2">${[
    ['Ikuti fase dari guru', 'Guru membuka setiap fase PBL sesuai jalannya kelas. Fase yang belum dibuka tampil terkunci dan terbuka otomatis.'],
    ['Simpan dan kumpulkan', 'Tekan <b>Simpan</b> untuk menyimpan sementara. Tekan <b>Kumpulkan</b> bila sudah yakin — jawaban akan terkunci.'],
    ['LKPD kelompok', 'Hanya <b>Pencatat</b> yang menulis jawaban kelompok. Anggota lain melihat jawaban yang sama secara otomatis dan berdiskusi.'],
    ['Kartu petunjuk', 'Buka kartu hanya jika kelompok macet lebih dari 2 menit. Setiap pembukaan tercatat untuk guru.'],
    ['Presentasi', 'LKPD yang dikumpulkan langsung tampil di galeri. Beri tanggapan: "Kami setuju/tidak setuju dengan … karena …".'],
    ['LKPD individu', 'Dikerjakan sendiri tanpa diskusi di Fase 5. Tuliskan alasanmu, bukan hanya angka.'],
    ['Tema gelap', 'Tombol bulan/matahari di kanan atas mengganti tampilan terang dan gelap.'],
    ['Perangkat', 'KOMBINARA dapat dibuka di laptop, tablet, maupun HP.']
  ].map(([h, b]) => `<div class="card"><h3>${h}</h3><p class="muted" style="margin:0">${b}</p></div>`).join('')}</div>`));

KB.route('/student/akun', async () => accountPage());
KB.accountPage = accountPage;
function accountPage() {
  const c = KB.shell('Akun', `<h1>Akun</h1><div class="card" style="max-width:480px"><p><b>${esc(KB.me.name)}</b><br><small class="muted">Nama pengguna: ${esc(KB.me.username)}</small></p>
    <form id="pw"><label class="f" for="o">Kata sandi lama</label><input id="o" type="password" required autocomplete="current-password">
    <label class="f mt" for="n">Kata sandi baru (min. 6 karakter)</label><input id="n" type="password" minlength="6" required autocomplete="new-password">
    <button class="btn mt">Ganti kata sandi</button></form></div>`, KB.me.role === 'teacher' ? KB.TNAV() : NAV());
  $('#pw', c).onsubmit = async e => { e.preventDefault(); try { await KB.put('/api/me/password', { old_password: $('#o', c).value, new_password: $('#n', c).value }); KB.toast('Kata sandi diganti.'); e.target.reset(); } catch (er) { KB.toast(er.message, true); } };
}
})();
