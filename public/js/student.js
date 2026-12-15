/* KOMBINARA — antarmuka siswa
   Kendali pembelajaran dipegang guru: siswa hanya melihat aktivitas yang sudah dibuka (Active) atau sudah ditutup (Completed).
   Aktivitas yang masih Locked tidak ditampilkan. Tidak ada timer dan tidak ada tombol lanjut mandiri. */
(() => {
const { esc, $, $$, icon } = KB;
const NAV = () => [
  { href: '/student', label: 'Beranda', icon: 'home', exact: true },
  { h: 'Pertemuan' },
  { href: '/student/m/1', label: 'P1 · Permutasi', icon: 'book' },
  { href: '/student/m/2', label: 'P2 · Kombinasi', icon: 'book' },
  { h: 'Lainnya' },
  { href: '/student/hasil', label: 'Hasil Belajar', icon: 'chart' },
  { href: '/student/studi-kasus', label: 'Studi Kasus Kontekstual', icon: 'globe' },
  { href: '/student/kalkulator', label: 'Kalkulator Kombinatorika', icon: 'key' },
  { href: '/student/petunjuk', label: 'Petunjuk Penggunaan', icon: 'bulb' },
  { href: '/student/akun', label: 'Akun', icon: 'key' }
];
const shell = (t, h) => KB.shell(t, h, NAV());

/* Aktivitas yang dibuka guru. Revisi: setiap aktivitas kini memperlihatkan fase PBL-nya (window.PBL di pbl.js). Urutan = urutan kendali guru. */
const ACTIVITIES = [
  { slug: 'pendahuluan', title: 'Sapa & Pemantik', desc: 'Sapaan, pertanyaan pemantik, dan tujuan belajar', icon: 'sparkle', color: 'teal' },
  { slug: 'orientasi', title: 'Memahami Masalah', desc: 'Baca masalah, tuliskan pemahaman dan dugaanmu', icon: 'bulb', color: 'yellow' },
  { slug: 'organisasi', title: 'Kelompok & Dugaan', desc: 'Kenali kelompok dan perananmu, lalu sepakati dugaan', icon: 'users', color: 'blue' },
  { slug: 'investigasi', title: 'Lembar Kerja Kelompok', desc: 'Selidiki bersama kelompokmu dengan LKPD', icon: 'puzzle', color: 'violet' },
  { slug: 'presentasi', title: 'Galeri & Tanggapan', desc: 'Lihat hasil kelompok lain dan beri tanggapan', icon: 'present', color: 'coral' },
  { slug: 'evaluasi', title: 'Konsep & LKPD Individu', desc: 'Perkuat konsep, lalu kerjakan LKPD individu', icon: 'check', color: 'green' },
  { slug: 'penutup', title: 'Kesimpulan & Refleksi', desc: 'Simpulkan, refleksi, dan latihan kuis', icon: 'flag', color: 'pink' }
];
ACTIVITIES.forEach(a => { a.pbl = PBL_BY[a.slug]; });
const ACT = Object.fromEntries(ACTIVITIES.map(a => [a.slug, a]));
// kegiatan yang dikerjakan siswa (untuk progres); act = aktivitas pemiliknya
const ACTS = [
  { kind: 'pemantik', label: 'Pertanyaan pemantik', act: 'pendahuluan' },
  { kind: 'orientation', label: 'Langkah 1–2 (individu)', act: 'orientasi' },
  { kind: 'group_orient', label: 'Dugaan kelompok', act: 'organisasi', group: true },
  { kind: 'group_lkpd', label: 'LKPD kelompok', act: 'investigasi', group: true },
  { kind: 'individual', label: 'LKPD individu', act: 'evaluasi' },
  { kind: 'conclusion', label: 'Kesimpulan', act: 'penutup' },
  { kind: 'reflection', label: 'Refleksi', act: 'penutup' },
  { kind: 'quiz', label: 'Kuis latihan', act: 'penutup' }
];
const ROLE_ICON = { 'Pencatat': 'pen', 'Pemeriksa': 'check', 'Penyaji': 'present', 'Pengatur Waktu': 'clock' };
const ROLE_CLS = { 'Pencatat': 'r-teal', 'Pemeriksa': 'r-blue', 'Penyaji': 'r-coral', 'Pengatur Waktu': 'r-yellow' };
const STATUS = { active: ['ok', '● Sedang berlangsung'], completed: ['info', '✓ Selesai'] };

const pagePath = (m, slug) => `/student/m/${m}/${slug}`;
const isDone = s => s && (s.status === 'submitted' || s.status === 'reviewed');
const visibleActs = mt => ACTS.filter(a => mt.acts[a.act] !== 'locked');
const progressOf = mt => { const l = ACTS; const d = l.filter(a => isDone(mt.subs[a.kind])).length; return { d, n: l.length, pct: Math.round(d / l.length * 100) }; };
const openedActs = mt => ACTIVITIES.filter(a => mt.acts[a.slug] !== 'locked');
let OV = null;
const overview = async () => (OV = await KB.get('/api/student/overview'));

/* ───────── pemantauan status kelas (sinkron dengan dasbor guru) ───────── */
const DIRTY = new Set();
const anyDirty = () => [...DIRTY].some(f => f());
function staleBanner(m, cur) {
  if ($('#stale')) return;
  const box = document.createElement('div');
  box.id = 'stale'; box.className = 'callout yellow';
  box.style.marginBottom = '1rem';
  box.innerHTML = `<b>Guru mengubah kegiatan kelas.</b> Jawaban yang belum tersimpan mungkin tidak dapat disimpan lagi. <button class="btn sm" id="staleGo">${cur ? 'Pindah ke kegiatan baru' : 'Muat ulang halaman'}</button>`;
  $('#content').prepend(box);
  $('#staleGo').onclick = () => cur ? KB.go(pagePath(m, cur), true) : KB.render();
}
// Memeriksa status ke server tiap 3 detik. Saat guru membuka aktivitas baru, halaman siswa pindah otomatis.
function watch(m, slug, mt) {
  let last = { cur: mt.current, st: mt.acts[slug] };
  KB.poll(async () => {
    const s = await KB.get('/api/state/' + m);
    if (s.current === last.cur && s.acts[slug] === last.st) return;
    last = { cur: s.current, st: s.acts[slug] };
    if (anyDirty()) return staleBanner(m, s.current && s.current !== slug ? s.current : null);
    if (s.current && s.current !== slug) { KB.toast('Guru membuka kegiatan baru.'); return KB.go(pagePath(m, s.current), true); }
    KB.render();
  }, 3000);
}
const waitingCard = (m, big) => `<div class="card wait-card"><div class="wait-ic">${icon('hourglass')}</div>
  <h2>${big ? 'Menunggu guru membuka kegiatan' : 'Menunggu arahan guru'}</h2>
  <p class="muted">Halaman ini akan berpindah otomatis begitu guru membuka kegiatan berikutnya. Tidak perlu memuat ulang.</p>
  <div class="dots"><i></i><i></i><i></i></div></div>`;
// Halaman milik aktivitas `slug`. Terkunci → menunggu; selain itu → mengembalikan data pertemuan.
async function gate(m, slug, title) {
  const ov = await overview();
  const mt = ov.meetings[m];
  if (mt.acts[slug] === 'locked') {
    if (mt.current) { KB.go(pagePath(m, mt.current), true); return null; }
    shell(title, waitingCard(m)); watch(m, slug, mt); return null;
  }
  watch(m, slug, mt);
  return mt;
}
const closedBanner = (mt, slug, extra = '') => mt.acts[slug] === 'completed'
  ? `<div class="callout coral" style="margin-bottom:1rem"><b>Kegiatan ini sudah ditutup guru.</b> Kamu masih dapat melihat jawabanmu, tetapi tidak dapat mengubahnya.${extra}</div>` : '';
/* Stepper fase PBL (revisi butir 5 validator media): semua tahap selalu tampil dengan urutan dan nama yang sama
   seperti di halaman guru; status Terkunci / Sedang berlangsung / Selesai; tahap yang terkunci tidak dapat diklik. */
const pblStepper = (m, slug, mt) => {
  const done = ACTIVITIES.filter(a => mt.acts[a.slug] === 'completed').length;
  const pct = Math.round(done / ACTIVITIES.length * 100);
  return `<nav class="pbl-stepper" aria-label="Tahapan Problem Based Learning Pertemuan ${m}">
    <div class="ps-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${done} dari ${ACTIVITIES.length} tahap selesai"><i style="width:${pct}%"></i></div>
    <ol>${ACTIVITIES.map((a, i) => { const st = mt.acts[a.slug] || 'locked', here = a.slug === slug;
      const inner = `<span class="ps-n">${st === 'completed' ? '✓' : st === 'locked' ? icon('lock') : KB.pblMark(a.pbl)}</span><span class="ps-t"><b>${a.pbl.no >= 1 && a.pbl.no <= 5 ? 'Fase ' + a.pbl.no + ' · ' : ''}${esc(a.pbl.short || a.pbl.phase)}</b><small>${esc(a.title)}</small></span>`;
      return `<li class="ps-${st} ${here ? 'here' : ''}">${st === 'locked' ? `<span class="ps-step" aria-disabled="true" title="${PBL_STATUS.locked}">${inner}</span>`
        : `<a class="ps-step" data-link href="${pagePath(m, a.slug)}" ${here ? 'aria-current="step"' : ''} title="${esc(a.pbl.phase)} · ${PBL_STATUS[st]}">${inner}</a>`}</li>`; }).join('')}</ol>${(() => { const i = ACTIVITIES.findIndex(a => a.slug === slug), pv = ACTIVITIES[i - 1], nx = ACTIVITIES[i + 1];
      const ok = a => a && (mt.acts[a.slug] || 'locked') !== 'locked';
      return `<div class="step-nav">${ok(pv) ? `<a class="btn ghost sm" data-link href="${pagePath(m, pv.slug)}">← ${esc(pv.title)}</a>` : `<span class="btn ghost sm" aria-disabled="true" style="opacity:.45">← ${pv ? 'Tahap sebelumnya terkunci' : 'Awal pertemuan'}</span>`}
        ${ok(nx) ? `<a class="btn sm" data-link href="${pagePath(m, nx.slug)}">${esc(nx.title)} →</a>` : `<span class="btn ghost sm" aria-disabled="true" style="opacity:.6" title="Tahap berikutnya dibuka oleh guru">${nx ? 'Tunggu guru membuka: ' + esc(nx.title) : 'Tahap terakhir'} ${nx ? '🔒' : ''}</span>`}</div>`; })()}<div class="ps-cur">${(() => { const p = ACT[slug].pbl; return (p.no >= 1 && p.no <= 5 ? 'Fase ' + p.no + ' · ' : '') + esc(p.short || p.phase) + ' — ' + esc(ACT[slug].title); })()}</div></nav>`;
};
const actHeader = (m, slug, mt) => {
  const a = ACT[slug], st = STATUS[mt.acts[slug]] || ['', ''];
  return `${pblStepper(m, slug, mt)}<div class="act-head c-${a.color}"><div class="ah-ic">${icon(a.icon)}</div>
    <div style="flex:1;min-width:0"><span class="eyebrow">Pertemuan ${m} · ${CONTENT[m].title} · ${esc(a.pbl.phase)}</span><h1>${esc(a.title)}</h1><p class="muted" style="margin:0">${esc(a.desc)}</p>
    <p class="pbl-goal"><b>Tujuan tahap ini:</b> ${esc(a.pbl.goal)} <b>Yang kamu lakukan:</b> ${esc(a.pbl.student)}</p></div>
    <span class="pill ${st[0]}">${st[1]}</span></div>`;
};
const waitNote = () => '<div class="callout mint wait-note">' + icon('hourglass') + '<div>Jawabanmu sudah dikumpulkan. Tunggu arahan guru untuk kegiatan berikutnya.</div></div>';

/* ───────── ilustrasi pertemuan (tanpa soal/masalah) ───────── */
function meetingArt(m) {
  const C = ['#2C9B8F', '#3b6fb6', '#F18B78', '#8a5cc2', '#F4C95D'];
  const tok = (x, y, r, c, t, d) => `<g class="nd" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><text x="${x}" y="${y + r * .32}" text-anchor="middle" fill="#fff" font-weight="800" font-size="${r * .9}">${t}</text></g>`;
  let s = `<svg viewBox="0 0 420 340" class="meet-art" role="img" aria-label="Ilustrasi pertemuan ${m}"><defs><linearGradient id="ma${m}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity=".06"/></linearGradient></defs>
    <rect x="12" y="12" width="396" height="316" rx="44" fill="url(#ma${m})" stroke="#fff" stroke-opacity=".25"/>`;
  if (m == 1) {
    s += `<path d="M95 190 C130 120 160 120 195 190" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-dasharray="6 7"/>
      <path d="M215 190 C250 250 285 250 320 190" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-dasharray="6 7"/>
      ${tok(95, 190, 36, C[0], 'A', 0)}${tok(205, 190, 36, C[1], 'B', -1.5)}${tok(320, 190, 36, C[2], 'C', -3)}
      <rect x="70" y="262" width="52" height="8" rx="4" fill="#fff" fill-opacity=".35"/><rect x="180" y="262" width="52" height="8" rx="4" fill="#fff" fill-opacity=".35"/><rect x="294" y="262" width="52" height="8" rx="4" fill="#fff" fill-opacity=".35"/>
      ${tok(110, 70, 22, C[3], '1', -2)}${tok(210, 52, 22, C[4], '2', -4)}${tok(310, 70, 22, C[0], '3', -1)}`;
  } else {
    s += `<ellipse cx="210" cy="175" rx="150" ry="92" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="8 8"/>
      ${tok(150, 160, 34, C[0], 'A', 0)}${tok(225, 210, 34, C[1], 'B', -1.5)}${tok(275, 140, 34, C[2], 'C', -3)}
      ${tok(60, 70, 22, C[3], 'D', -2)}${tok(360, 70, 22, C[4], 'E', -4)}${tok(360, 285, 18, C[3], '', -1)}${tok(60, 285, 18, C[4], '', -5)}`;
  }
  return s + '</svg>';
}

/* ───────── Beranda ───────── */
KB.route('/student', async () => {
  shell('Beranda', '<div class="spinner"></div>');
  const ov = await overview();
  const first = ov.user.name.split(' ')[0];
  const state = mt => mt.current ? '<span class="pill ok">● Kelas sedang berlangsung</span>' : openedActs(mt).length ? '<span class="pill warn">Menunggu kegiatan berikutnya</span>' : '<span class="pill">Belum dibuka guru</span>';
  const cards = [1, 2].map(m => {
    const mt = ov.meetings[m], pr = progressOf(mt), C = CONTENT[m];
    return `<a class="card hover-lift meet-card m${m}" href="/student/m/${m}" data-link>
      <div class="mc-art">${icon(m == 1 ? 'tree' : 'users')}</div>
      <div class="row spread"><span class="eyebrow">Pertemuan ${m}</span>${state(mt)}</div>
      <h2>${C.title}</h2>
      <div class="progress" aria-label="Progres ${pr.pct}%"><i style="width:${pr.pct}%"></i></div>
      <div class="row spread mt"><small>${pr.d} dari ${pr.n} kegiatan selesai</small><b class="mc-pct">${pr.pct}%</b></div></a>`;
  }).join('');
  const live = [1, 2].find(m => ov.meetings[m].current);
  const cur = live || [1, 2].find(m => progressOf(ov.meetings[m]).pct < 100) || 1;
  const g = ov.meetings[cur].group;
  shell('Beranda', `
    <section class="welcome"><div><span class="eyebrow">Kelas ${esc(ov.user.class_name)}</span><h1>Selamat datang kembali, ${esc(first)}!</h1>
    <p class="muted" style="margin:0">Setiap masalah punya banyak kemungkinan. Hari ini kita bernalar untuk menghitungnya dengan yakin.</p></div>
    ${live ? `<a class="btn big" data-link href="/student/m/${live}/kelas">${icon('rocket')} Masuk Kelas Pertemuan ${live}</a>` : ''}</section>
    <div class="grid g2 mt">${cards}</div>
    <div class="grid g2 mt">
      <div class="card tint-blue"><h3>${icon('users', '')} Kelompok Pertemuan ${cur}</h3>${g ? `<p><b>${esc(g.name)}</b> · peranmu: <span class="pill warn">${esc(g.role || 'belum ditetapkan')}</span></p>
        <table class="t">${g.members.map(x => `<tr><td>${esc(x.name)}${x.id === ov.user.id ? ' <small>(kamu)</small>' : ''}</td><td><small>${esc(x.role || '-')}</small></td></tr>`).join('')}</table>`
        : '<div class="empty">Guru belum memasukkanmu ke kelompok. Kelompok ditetapkan oleh guru.</div>'}</div>
      <div class="card tint-yellow"><h3>${icon('bell')} Pengumuman</h3>${ov.announcements.length ? ov.announcements.map(a => `<div class="resp"><div>${esc(a.text)}</div><small>${KB.fmtTime(a.created_at)}</small></div>`).join('') : '<div class="empty">Belum ada pengumuman dari guru.</div>'}</div>
    </div>`);
});

/* ───────── Halaman awal pertemuan: hanya identitas, visual, dan tombol Mulai Kelas ───────── */
KB.route('/student/m/:m', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/student', true);
  shell(`Pertemuan ${m}`, `<section class="meet-hero m${m}">
    <div class="mh-text"><span class="eyebrow">Pertemuan ${m}</span><h1>${CONTENT[m].title}</h1>
      <p>Kombinatorika · Kelas ${esc(KB.me.class_name || 'XII')}</p>
      <a class="btn big light" data-link href="/student/m/${m}/kelas">${icon('rocket')} Mulai Kelas</a></div>
    <div class="mh-art">${meetingArt(m)}</div></section>
    <div class="card mt"><h3>${icon('flag')} Alur belajar hari ini: Problem Based Learning</h3>
    <p class="muted">Guru membuka tahap satu per satu. Kamu selalu dapat melihat posisimu pada penanda tahap di bagian atas setiap halaman.</p>
    <ol class="pbl-flow">${PBL.map(p => `<li><span class="pf-n">${KB.pblMark(p)}</span><div><b>${esc(p.phase)}</b> — ${esc(p.name)}<br><small class="muted">${esc(p.student)} (±${p.minutes} menit)</small></div></li>`).join('')}</ol></div>`);
});

/* ───────── Masuk kelas: mengikuti aktivitas yang sedang dibuka guru ───────── */
KB.route('/student/m/:m/kelas', async ({ m }) => {
  if (!CONTENT[m]) return KB.go('/student', true);
  shell(`Pertemuan ${m}`, '<div class="spinner"></div>');
  const ov = await overview(), mt = ov.meetings[m];
  if (mt.current) return KB.go(pagePath(m, mt.current), true);
  const done = openedActs(mt);
  shell(`Pertemuan ${m} · ${CONTENT[m].title}`, `${waitingCard(m, true)}
    ${done.length ? `<div class="card mt"><h3>Kegiatan yang sudah selesai</h3><p class="muted">Kamu dapat melihat kembali jawabanmu.</p>
      <div class="grid g2">${done.map(a => `<a class="act-card c-${a.color}" data-link href="${pagePath(m, a.slug)}"><span class="ac-ic">${icon(a.icon)}</span><div><b>${esc(a.title)}</b><small>${esc(a.desc)}</small></div><span class="pill info">✓ Selesai</span></a>`).join('')}</div></div>` : ''}`);
  KB.poll(async () => {
    const s = await KB.get('/api/state/' + m);
    if (s.current) KB.go(pagePath(m, s.current), true);
    else if (ACTIVITIES.filter(a => s.acts[a.slug] !== 'locked').length !== done.length) KB.render();
  }, 3000);
});

/* ───────── Lembar kerja generik (simpan / kumpulkan / kunci / sinkron) ───────── */
async function worksheet(el, o) {
  // o: {m, kind, items, render(editable, data) -> html, group, photo, submitLabel, confirm, onDone}
  let res = await KB.get(`/api/sub/${o.m}/${o.kind}`);
  let dirty = false, rev = 0, saving = false;
  DIRTY.add(() => dirty);
  const draw = () => {
    const sub = res.sub, data = sub ? sub.data : {};
    const locked = sub && (sub.status === 'submitted' || sub.status === 'reviewed');
    const writer = !o.group || res.role === 'Pencatat';
    const editable = !locked && writer && res.open !== false;
    el.innerHTML = `
      ${o.group ? `<div class="callout ${writer ? 'yellow' : ''}" style="margin-bottom:1rem">${writer ? '<b>Kamu Pencatat.</b> Hanya kamu yang menulis jawaban kelompok. Diskusikan dulu, lalu tulis kesepakatan kelompok.' : `<b>Peranmu: ${esc(res.role || '-')}.</b> Jawaban ditulis oleh Pencatat dan tampil di sini otomatis setiap beberapa detik.`}</div>` : ''}
      <div class="ws-body">${o.render(editable, data, res)}</div>
      ${o.photo ? photoBlock(sub, editable, o.m) : ''}
      <div class="statusbar mt"><span class="ws-pill">${KB.statusPill(sub?.status)}</span><small class="muted ws-time">${sub ? 'Terakhir disimpan ' + KB.fmtTime(sub.updated_at) : 'Belum disimpan'}</small>
        <span style="flex:1"></span>
        ${editable ? `<button class="btn ghost" id="wsSave">Simpan</button><button class="btn" id="wsSubmit">${icon('check')} ${o.submitLabel || 'Kumpulkan'}</button>` : ''}
      </div>
      ${res.score && res.score.value != null ? `<div class="callout mint mt"><b>Nilai dari guru: ${(+res.score.value).toFixed(0)}</b>${res.score.feedback ? `<br>${esc(res.score.feedback)}` : ''}</div>` : res.score && res.score.feedback ? `<div class="callout mint mt"><b>Umpan balik guru:</b> ${esc(res.score.feedback)}</div>` : ''}`;
    KB.math(el);
    KB.bindChoices(el);
    $$('input,textarea', $('.ws-body', el)).forEach(i => i.addEventListener('input', () => { dirty = true; rev++; }));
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
    inp.onchange = async () => { try { pendingPhoto = await KB.readImage(inp.files[0]); $('#photoMsg', el).textContent = 'Foto siap — tekan Simpan.'; dirty = true; rev++; } catch (e) { KB.toast(e.message, true); } };
    const d = $('#photoDel', el); if (d) d.onclick = () => { pendingPhoto = ''; $('#photoMsg', el).textContent = 'Foto akan dihapus saat disimpan.'; dirty = true; rev++; };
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
  // Simpan otomatis (diam-diam) agar jawaban yang sedang diketik tidak hilang bila guru menutup kegiatan.
  async function autosave() {
    const sub = res.sub;
    if (!dirty || saving || res.open === false || (o.group && res.role !== 'Pencatat') || (sub && (sub.status === 'submitted' || sub.status === 'reviewed'))) return;
    saving = true;
    const at = rev;
    try {
      const body = { data: KB.collect(el, o.items), version: sub ? sub.version : 0, submit: false };
      if (pendingPhoto !== undefined) body.photo = pendingPhoto;
      const r = await KB.put(`/api/sub/${o.m}/${o.kind}`, body);
      res.sub = r.sub; if (body.photo !== undefined && pendingPhoto === body.photo) pendingPhoto = undefined;
      if (rev === at) dirty = false;
      const p = $('.ws-pill', el), t = $('.ws-time', el);
      if (p) p.innerHTML = KB.statusPill(r.sub.status);
      if (t) t.textContent = 'Tersimpan otomatis ' + KB.fmtTime(r.sub.updated_at);
    } catch { /* dicoba lagi pada siklus berikutnya */ }
    finally { saving = false; }
  }
  draw();
  KB.poll(autosave, 8000);
  // sinkron berkala: anggota non-Pencatat melihat jawaban terbaru; semua melihat perubahan status buka/tutup
  KB.poll(async () => {
    if (dirty) return;
    const n = await KB.get(`/api/sub/${o.m}/${o.kind}`);
    if ((n.sub?.version || 0) !== (res.sub?.version || 0) || n.sub?.status !== res.sub?.status || n.open !== res.open) { res = n; draw(); }
  }, 3000);
  const warn = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', warn);
  KB.onCleanup(() => window.removeEventListener('beforeunload', warn));
  return { get res() { return res; } };
}

/* ───────── Sapa & Pemantik (pendahuluan) ───────── */
KB.route('/student/m/:m/pendahuluan', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Sapa & Pemantik', '<div class="spinner"></div>');
  const mt = await gate(m, 'pendahuluan', 'Sapa & Pemantik'); if (!mt) return;
  const P = C.pendahuluan, first = KB.me.name.split(' ')[0];
  const c = shell(`P${m} · Sapa & Pemantik`, `${actHeader(m, 'pendahuluan', mt)}${closedBanner(mt, 'pendahuluan')}
    <section class="greet"><div class="greet-ic">${icon('sparkle')}</div><div><h2>Halo, ${esc(first)}!</h2><p>${esc(P.salam)}</p></div></section>
    <div class="grid g2 mt">
      <div class="card tint-blue"><h3>${icon('book')} Apersepsi</h3><p>${esc(P.apersepsi)}</p></div>
      <div class="card tint-green"><h3>${icon('globe')} Dalam kehidupan sehari-hari</h3><p>${esc(P.kehidupan)}</p></div>
    </div>
    <div class="card mt tint-yellow"><h3>${icon('msg')} Pertanyaan pemantik</h3><p class="muted">Tuliskan pendapatmu. Tidak ada jawaban salah di sini.</p><div id="pem"></div><div id="nx"></div></div>
    <div class="grid g2 mt">
      <div class="card tint-pink"><h3>${icon('star')} Semangat belajar</h3><p>${esc(P.motivasi)}</p></div>
      <div class="card"><h3>${icon('target')} Tujuan Pembelajaran</h3>
        <p class="muted">Melalui penyelidikan masalah bersama kelompok dengan bantuan KOMBINARA, kamu dapat:</p>
        ${C.tujuan.map(([k, t]) => `<div class="row" style="align-items:flex-start;margin:.4rem 0;flex-wrap:nowrap"><span class="pill info">${k}</span><div>${t}</div></div>`).join('')}
        <div class="callout yellow mt"><b>Manfaat:</b> ${esc(C.manfaat)}</div></div>
    </div>
    <div class="card mt tint-violet"><h3>${icon('flag')} Pengantar materi</h3><p style="margin:0">${esc(P.pengantar)}</p></div>`);
  const PM = C.pemantik.map((q, i) => ({ id: 'Q' + (i + 1), q, type: 'text' }));
  await worksheet($('#pem', c), { m, kind: 'pemantik', items: PM, render: (ed, d) => PM.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''),
    after: (el, r) => { $('#nx', c).innerHTML = isDone(r.sub) ? waitNote() : ''; } });
  KB.math(c);
});

/* ───────── Memahami Masalah (orientasi) ───────── */
function problemCard(C, m, big) {
  return `<section class="problem"><span class="eyebrow" style="color:var(--yellow)">Masalah Pertemuan ${m}</span>
    <h2>${esc(C.problemTitle)}</h2><p>${esc(C.problem.split(/(?=Dimas langsung|Eka berkata)/)[0])}</p>
    ${/Dimas langsung|Eka berkata/.test(C.problem) ? `<p class="quote">${esc(C.problem.match(/(Dimas langsung.*|Eka berkata.*)/)[0])}</p>` : ''}
    ${big ? `<div class="chips mt">${C.people.map(p => `<span class="chip">${p}</span>`).join('')}</div>
    <div class="seats">${(m == 1 ? C.seats : ['Utusan 1', 'Utusan 2', 'Utusan 3']).map(s => `<div class="seat">${icon('seat')}<div>${s}</div></div>`).join('')}</div>` : ''}</section>`;
}
const orientItems = C => C.orientasi.flatMap(s => s.items);
KB.route('/student/m/:m/orientasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Memahami Masalah', '<div class="spinner"></div>');
  const mt = await gate(m, 'orientasi', 'Memahami Masalah'); if (!mt) return;
  const c = shell(`P${m} · Memahami Masalah`, `${actHeader(m, 'orientasi', mt)}${closedBanner(mt, 'orientasi')}${problemCard(C, m, true)}
    <div class="card mt"><div class="row spread"><h3 style="margin:0">Langkah 1 & 2 — dikerjakan sendiri</h3><span class="pill">Individu</span></div>
    <p class="muted">Tulis pemahamanmu dan dugaanmu <b>sebelum menghitung apa pun</b>. Guru tidak menilai benar-salahnya dugaan — dugaan akan diuji kelompokmu nanti.</p><div id="ws"></div></div>
    <div id="nx"></div>`);
  const items = orientItems(C);
  await worksheet($('#ws', c), { m, kind: 'orientation', items, submitLabel: 'Kirim jawabanku',
    confirm: 'Kirim jawaban Langkah 1–2? Jawabanmu akan terlihat oleh anggota kelompokmu saat diskusi.',
    render: (ed, d) => C.orientasi.map(s => `<h4 class="mt">${esc(s.title)}</h4>${s.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('')}`).join(''),
    after: (el, r) => { $('#nx', c).innerHTML = isDone(r.sub) ? waitNote() : ''; } });
});

/* ───────── Kelompok & Dugaan (organisasi) ───────── */
const roleCards = mine => `<div class="roles">${ROLES.map(r => `<div class="role-card ${ROLE_CLS[r]} ${mine === r ? 'mine' : ''}">
  ${mine === r ? '<span class="role-badge">Peranmu</span>' : ''}<div class="role-ic">${icon(ROLE_ICON[r])}</div><b>${r}</b><p>${esc(ROLE_DESC[r])}</p></div>`).join('')}</div>`;
KB.route('/student/m/:m/organisasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Kelompok & Dugaan', '<div class="spinner"></div>');
  const mt = await gate(m, 'organisasi', 'Kelompok & Dugaan'); if (!mt) return;
  const g = mt.group;
  if (!g) { shell('Kelompok & Dugaan', `${actHeader(m, 'organisasi', mt)}<div class="card"><div class="empty">${icon('users')}<p>Guru belum memasukkanmu ke kelompok. Tunggu sebentar — halaman ini memeriksa otomatis.</p></div></div>`); KB.poll(async () => { const o = await KB.get('/api/student/overview'); if (o.meetings[m].group) KB.render(); }); return; }
  const c = shell(`P${m} · Kelompok & Dugaan`, `${actHeader(m, 'organisasi', mt)}${closedBanner(mt, 'organisasi')}
    <div class="grid g2"><div class="card tint-blue"><span class="eyebrow">Kelompokmu</span><h2>${esc(g.name)}</h2>
      <table class="t">${g.members.map(x => `<tr><td><b>${esc(x.name)}</b>${x.id === KB.me.id ? ' <small>(kamu)</small>' : ''}</td><td><span class="pill ${x.role === 'Pencatat' ? 'warn' : ''}">${esc(x.role || 'belum ada peran')}</span></td></tr>`).join('')}</table></div>
    <div class="card"><h3>Peran dalam Kelompok</h3>${roleCards(g.role)}</div></div>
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
      $('#nx', c).innerHTML = isDone(r.sub) ? waitNote() : '';
    } });
});

/* ───────── Lembar Kerja Kelompok (penyelidikan) ───────── */
KB.route('/student/m/:m/investigasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Lembar Kerja Kelompok', '<div class="spinner"></div>');
  const mt = await gate(m, 'investigasi', 'Lembar Kerja Kelompok'); if (!mt) return;
  if (!mt.group) return shell('Lembar Kerja Kelompok', `${actHeader(m, 'investigasi', mt)}<div class="card"><div class="empty">Kamu belum memiliki kelompok. Hubungi guru.</div></div>`);
  let step = 0;
  const c = shell(`P${m} · LKPD-${C.code}`, `${actHeader(m, 'investigasi', mt)}${closedBanner(mt, 'investigasi')}
    <div class="callout mint" style="margin-bottom:1rem"><b>LKPD-${C.code} · ${esc(C.problemTitle)}</b> — ${esc(mt.group.name)}. Petunjuk: (1) kerjakan langkah secara berurutan; (2) jawab setiap pertanyaan dengan alasan, bukan hanya angka; (3) jika kelompokmu macet lebih dari 2 menit, buka kartu petunjuk.</div>
    <div class="layout-2"><div class="card" id="main"></div>
    <div class="sticky"><div id="toolBox"></div><div class="card mt" id="hints"></div>
    <details class="card mt"><summary style="cursor:pointer;font-weight:700">Lihat masalah</summary><p class="mt">${esc(C.problem)}</p></details></div></div>`);
  const items = C.investigasi.flatMap(s => s.items);
  let hintsUsed = [];
  const hintsOpen = mt.acts.investigasi === 'active';
  await worksheet($('#main', c), { m, kind: 'group_lkpd', items, group: true, photo: true, submitLabel: 'Kumpulkan LKPD kelompok',
    confirm: 'Kumpulkan LKPD kelompok? Hasilnya langsung tampil di galeri presentasi dan tidak dapat diubah lagi.',
    render: (ed, d) => `<div class="steps-tabs" role="tablist">${C.investigasi.map((s, i) => `<button role="tab" data-step="${i}" class="${i === step ? 'on' : ''}">Langkah ${s.step}</button>`).join('')}</div>
      ${C.investigasi.map((s, i) => `<section data-panel="${i}" ${i === step ? '' : 'hidden'}><h3>${esc(s.title)}</h3>
        ${s.intro ? `<div class="callout">${esc(s.intro)}</div>` : ''}${s.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join('')}
        <div class="row" style="justify-content:space-between">${i ? `<button class="btn ghost sm" data-go="${i - 1}">← Langkah ${C.investigasi[i - 1].step}</button>` : '<span></span>'}${i < C.investigasi.length - 1 ? `<button class="btn ghost sm" data-go="${i + 1}">Langkah ${C.investigasi[i + 1].step} →</button>` : ''}</div></section>`).join('')}`,
    after: (el, r) => {
      const show = i => { step = i; $$('[data-step]', el).forEach(b => b.classList.toggle('on', +b.dataset.step === i)); $$('[data-panel]', el).forEach(p => (p.hidden = +p.dataset.panel !== i)); drawSide(); };
      $$('[data-step]', el).forEach(b => b.onclick = () => show(+b.dataset.step));
      $$('[data-go]', el).forEach(b => b.onclick = () => { show(+b.dataset.go); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      hintsUsed = (r.hints || []).map(h => h.code);
      drawSide();
      if (isDone(r.sub)) $('#main', c).insertAdjacentHTML('beforeend', waitNote());
    } });
  function drawSide() {
    const s = C.investigasi[step];
    const toolName = s.tool === 'calc' ? 'tree' : s.tool; // rumus belum diberikan sebelum konsep dibahas
    KB.mountTool($('#toolBox', c), toolName, +m);
    const hs = C.hints.filter(h => h.step.split('.')[0] === String(s.step));
    $('#hints', c).innerHTML = `<h4>${icon('bulb')} Kartu petunjuk</h4>${hs.length ? hs.map(h => hintsUsed.includes(h.code)
      ? `<div class="hint mt"><b>${h.code}</b> <small class="muted">(untuk ${h.step})</small><div>${h.text}</div></div>`
      : hintsOpen ? `<button class="hint closed mt" style="width:100%;text-align:left" data-hint="${h.code}"><b>${h.code}</b> · untuk ${h.step}<br><small class="muted">Buka hanya jika kelompok macet lebih dari 2 menit. Pembukaan tercatat untuk guru.</small></button>`
      : `<div class="hint mt"><b>${h.code}</b> <small class="muted">(untuk ${h.step})</small><div class="muted">Belum dibuka.</div></div>`).join('')
      : '<p class="muted" style="font-size:.88rem">Tidak ada kartu petunjuk untuk langkah ini.</p>'}`;
    $$('[data-hint]', c).forEach(b => b.onclick = async () => {
      if (!confirm(`Buka kartu ${b.dataset.hint}? Pembukaan kartu dicatat untuk guru.`)) return;
      try { await KB.post(`/api/hint/${m}/${b.dataset.hint}`); hintsUsed.push(b.dataset.hint); drawSide(); } catch (e) { KB.toast(e.message, true); }
    });
    KB.math($('#hints', c));
  }
});

/* ───────── Galeri & Tanggapan (presentasi) ───────── */
KB.route('/student/m/:m/presentasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Galeri & Tanggapan', '<div class="spinner"></div>');
  const mt = await gate(m, 'presentasi', 'Galeri & Tanggapan'); if (!mt) return;
  const canRespond = mt.acts.presentasi === 'active';
  const c = shell(`P${m} · Galeri & Tanggapan`, `${actHeader(m, 'presentasi', mt)}${closedBanner(mt, 'presentasi')}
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
        ${canRespond && gr.id !== mine ? `<form class="row mt" data-resp="${gr.id}" style="align-items:flex-end"><div style="flex:0 0 160px"><label class="f">Kami…</label><select name="stance"><option value="setuju">setuju</option><option value="tidak setuju">tidak setuju</option></select></div>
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
  KB.poll(() => { if (!document.activeElement || !document.activeElement.closest('[data-resp]')) draw(); }, 4000);
});

/* ───────── Konsep & LKPD Individu (evaluasi) ───────── */
KB.route('/student/m/:m/evaluasi', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Konsep & LKPD Individu', '<div class="spinner"></div>');
  const mt = await gate(m, 'evaluasi', 'Konsep & LKPD Individu'); if (!mt) return;
  const c = shell(`P${m} · Konsep & LKPD Individu`, `${actHeader(m, 'evaluasi', mt)}${closedBanner(mt, 'evaluasi')}
    <div class="callout" style="margin-bottom:1rem">Bandingkan strategi kelompok yang dipresentasikan dan perbaiki jawaban kelompokmu bila perlu. Catat definisi dan rumus di buku catatanmu.</div>
    <div class="layout-2"><div>${C.konsep.map(k => `<div class="card"><h3>${esc(k.h)}</h3><div>${k.b}</div></div>`).join('')}</div>
    <div class="sticky"><div id="calc"></div>
    <div class="card mt tint-green"><h3>LKPD-${C.individu.code} (individu)</h3><p class="muted">Kerjakan sendiri tanpa diskusi.</p>
    <p>${KB.statusPill(mt.subs.individual?.status)}</p><a class="btn" data-link href="/student/m/${m}/lkpd-individu">Kerjakan LKPD Individu →</a></div></div></div>`);
  KB.mountTool($('#calc', c), 'calc', +m);
});

KB.route('/student/m/:m/lkpd-individu', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('LKPD Individu', '<div class="spinner"></div>');
  const mt = await gate(m, 'evaluasi', 'LKPD Individu'); if (!mt) return;
  const I = C.individu;
  const c = shell(`P${m} · LKPD-${I.code}`, `${actHeader(m, 'evaluasi', mt)}${closedBanner(mt, 'evaluasi')}
    <a class="btn ghost sm" data-link href="/student/m/${m}/evaluasi" style="margin-bottom:1rem">← Konsep</a>
    <div class="card"><span class="eyebrow">LKPD-${I.code} (Individu)</span><h2>${esc(I.title)}</h2>
    <p class="muted"><b>Petunjuk:</b> kerjakan sendiri tanpa diskusi. Setiap nomor diawali kata kerja yang menunjukkan apa yang diminta: Sajikan, Tebak dulu, Jelaskan dua cara, Periksa, dan Simpulkan. Tuliskan alasanmu, bukan hanya angka.</p>
    <div class="callout mint"><i>${esc(I.context)}</i></div><div id="ws"></div></div><div id="nx"></div>`);
  await worksheet($('#ws', c), { m, kind: 'individual', items: I.items,
    render: (ed, d) => I.items.map(it => ed ? KB.itemInput(it, d[it.id]) : KB.answerView(it, d[it.id])).join(''),
    after: (el, r) => { $('#nx', c).innerHTML = isDone(r.sub) ? waitNote() : ''; } });
});

/* ───────── Kesimpulan & Refleksi (penutup) ───────── */
KB.route('/student/m/:m/penutup', async ({ m }) => {
  const C = CONTENT[m]; if (!C) return KB.go('/student');
  shell('Kesimpulan & Refleksi', '<div class="spinner"></div>');
  const mt = await gate(m, 'penutup', 'Kesimpulan & Refleksi'); if (!mt) return;
  const ch = await KB.get('/api/challenges');
  const c = shell(`P${m} · Kesimpulan & Refleksi`, `${actHeader(m, 'penutup', mt)}${closedBanner(mt, 'penutup', ' Kuis latihan tetap dapat dikerjakan.')}
    <div class="card"><h3>Kesimpulan</h3><div id="ks"></div></div>
    <div class="card mt"><h3>Refleksi</h3><p class="muted">Isi refleksi dengan jujur. Refleksimu membantu guru memperbaiki pembelajaran.</p><div id="rf"></div></div>
    <div class="grid g2 mt"><div class="card tint-yellow"><h3>${icon('star')} Kuis Pertemuan ${m}</h3><p class="muted">Latihan mandiri di luar jam pelajaran. Tidak termasuk nilai dan tidak dipakai sebagai data penelitian.</p>
      <p>${KB.statusPill(mt.subs.quiz?.status)}</p><a class="btn" data-link href="/student/m/${m}/kuis">Buka kuis</a></div>
    <div class="card tint-violet"><h3>${icon('puzzle')} Kartu tantangan</h3><p class="muted">Pengayaan untuk yang sudah selesai. Tidak dinilai dan tidak diujikan.</p>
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
  const mt = await gate(m, 'penutup', 'Kuis'); if (!mt) return;
  let res = await KB.get(`/api/sub/${m}/quiz`);
  let ans = res.sub ? { ...res.sub.data } : {}, i = 0;
  const c = shell(`P${m} · Kuis`, `${actHeader(m, 'penutup', mt)}<a class="btn ghost sm" data-link href="/student/m/${m}/penutup" style="margin-bottom:1rem">← Kesimpulan & Refleksi</a><div class="card" id="qz"></div>`);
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
      const ind = sc.find(s => s.kind === 'lkpd_i'), vis = visibleActs(mt);
      return `<div class="card mt"><div class="row spread"><h2 style="margin:0">Pertemuan ${m} · ${CONTENT[m].title}</h2><span class="pill info">${pr.pct}% kegiatan selesai</span></div>
        ${vis.length ? `<table class="t mt">${vis.map(a => `<tr><td>${esc(a.label)}</td><td>${KB.statusPill(mt.subs[a.kind]?.status)}</td><td>${a.kind === 'quiz' && mt.subs.quiz?.auto_score != null ? `<b>${(+mt.subs.quiz.auto_score).toFixed(0)}</b> <small class="muted">(latihan)</small>` : ''}</td></tr>`).join('')}</table>` : '<p class="muted mt">Belum ada kegiatan yang dibuka guru.</p>'}
        <h4 class="mt">Penilaian guru</h4>${sc.length ? `<table class="t">${sc.map(s => `<tr><td>${label[s.kind]}</td><td><b>${s.value != null ? (+s.value).toFixed(0) : '—'}</b></td><td><small>${esc(s.feedback || '')}</small></td></tr>`).join('')}</table>` : '<p class="muted">Belum ada penilaian.</p>'}
        ${ind ? `<h4 class="mt">Capaian indikator penalaran (LKPD individu)</h4>${[1, 2, 3, 4, 5].map(k => { const v = +(ind.data.items || {})[k] || 0; return `<div class="row" style="flex-wrap:nowrap;margin:.3rem 0"><span class="ind" style="min-width:52px">Ind. ${k}</span><div class="progress" style="flex:1"><i style="width:${v * 25}%"></i></div><b>${v}/4</b></div><small class="muted">${INDIKATOR[k]}</small>`; }).join('')}` : ''}
      </div>`;
    }).join('')}`);
});

/* ───────── Studi kasus kontekstual (revisi butir 5: studi kasus tidak lagi umum) ───────── */
KB.route('/student/studi-kasus', async () => {
  let f = 'all';
  const c = shell('Studi Kasus Kontekstual', `<h1>Studi Kasus Kontekstual</h1>
    <p class="muted" style="max-width:75ch">Masalah dari kegiatan sekolah dan kota Medan. Untuk setiap kasus: lakukan <b>uji tukar</b> dulu (apakah hasilnya berubah jika dua orang/objek bertukar?), tentukan permutasi atau kombinasi, tulis jawabanmu, lalu buka langkah penyelesaian. Latihan ini tidak dinilai.</p>
    <div class="row" id="flt">${[['all', 'Semua'], ['1', 'Pertemuan 1 · Permutasi'], ['2', 'Pertemuan 2 · Kombinasi']].map(([k, t]) => `<button class="choice ${k === f ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
    <div id="cases" class="grid g2 mt"></div>`);
  const draw = () => {
    $('#cases', c).innerHTML = CASES.filter(x => f === 'all' || String(x.meet) === f).map(x => `<article class="card case" data-id="${x.id}">
      <div class="row spread"><span class="eyebrow">${esc(x.place)}</span><span class="pill ${x.meet === 1 ? 'info' : 'ok'}">P${x.meet}</span></div>
      <h3>${esc(x.title)}</h3><p>${esc(x.text)}</p><p><b>${esc(x.ask)}</b></p>
      <div class="callout yellow"><b>Uji tukar:</b> ${esc(x.swap)}</div>
      <div class="choice-row mt" data-q="${x.id}">${x.type === 'PC' ? '' : `<span class="muted" style="font-size:.85rem">Urutan penting?</span> <button class="choice" data-a="P">Ya → permutasi</button><button class="choice" data-a="C">Tidak → kombinasi</button>`}</div>
      <div class="fb"></div>
      <label class="f mt">Jawabanmu</label><textarea placeholder="Tulis cara dan alasanmu…"></textarea>
      <details class="mt"><summary style="cursor:pointer;font-weight:700">Buka langkah penyelesaian</summary><ol class="mt">${x.steps.map(t => `<li>${t}</li>`).join('')}</ol></details></article>`).join('');
    $$('[data-q] .choice', c).forEach(b => b.onclick = () => {
      const card = b.closest('.case'), x = CASES.find(k => k.id === card.dataset.id), ok = b.dataset.a === x.type;
      $$('.choice', b.parentNode).forEach(y => y.classList.toggle('on', y === b));
      $('.fb', card).innerHTML = `<div class="callout ${ok ? 'mint' : 'coral'} mt">${ok ? 'Tepat.' : 'Coba lakukan uji tukar sekali lagi.'}</div>`;
    });
    KB.math(c);
  };
  $$('[data-f]', c).forEach(b => b.onclick = () => { f = b.dataset.f; $$('[data-f]', c).forEach(y => y.classList.toggle('on', y === b)); draw(); });
  draw();
});

/* ───────── Kalkulator kombinatorika: terbuka setelah konsep dinamai guru (Fase 5) agar rumus tetap ditemukan sendiri ───────── */
KB.route('/student/kalkulator', async () => {
  shell('Kalkulator Kombinatorika', '<div class="spinner"></div>');
  const ov = await overview();
  const open = [1, 2].some(m => ov.meetings[m].acts.evaluasi !== 'locked');
  const c = shell('Kalkulator Kombinatorika', `<h1>Kalkulator Kombinatorika</h1>
    ${open ? `<p class="muted" style="max-width:75ch">Gunakan untuk memeriksa hitunganmu, bukan menggantikan penalaran. Setiap hasil disertai langkah dan alasan; fitur <b>Periksa klaim</b> menunjukkan letak kekeliruan yang sering terjadi.</p><div id="tool" style="max-width:860px"></div>`
      : `<div class="card"><div class="empty">${icon('lock')}<p>Kalkulator terbuka setelah guru membuka <b>Fase 5 · Konsep & LKPD Individu</b>. Sebelum itu, temukan polanya sendiri bersama kelompokmu dengan simulator dan diagram pohon.</p></div></div>`}`);
  if (open) KB.mountTool($('#tool', c), 'calc');
});

/* ───────── Petunjuk & akun ───────── */
KB.route('/student/petunjuk', async () => shell('Petunjuk Penggunaan', `<h1>Petunjuk Penggunaan</h1>
  <div class="grid g2">${[
    ['Tahapan PBL', 'Pembelajaran mengikuti lima fase PBL: orientasi pada masalah, mengorganisasi belajar, penyelidikan kelompok, menyajikan hasil karya, serta menganalisis dan mengevaluasi. Penanda tahap di atas setiap halaman menunjukkan fase yang sedang berlangsung.'],
    ['Studi kasus & kalkulator', 'Menu <b>Studi Kasus Kontekstual</b> berisi masalah dari lingkungan sekolah dan kota Medan untuk latihan mandiri. <b>Kalkulator Kombinatorika</b> terbuka setelah guru membahas konsep (Fase 5).'],
    ['Ikuti arahan guru', 'Guru membuka kegiatan satu per satu. Saat guru membuka kegiatan baru, halamanmu berpindah otomatis. Kegiatan yang sudah ditutup guru tetap dapat kamu lihat.'],
    ['Simpan dan kumpulkan', 'Tekan <b>Simpan</b> untuk menyimpan sementara (jawaban juga tersimpan otomatis). Tekan <b>Kumpulkan</b> bila sudah yakin — jawaban akan terkunci.'],
    ['LKPD kelompok', 'Hanya <b>Pencatat</b> yang menulis jawaban kelompok. Anggota lain melihat jawaban yang sama secara otomatis dan berdiskusi.'],
    ['Kartu petunjuk', 'Buka kartu hanya jika kelompok macet lebih dari 2 menit. Setiap pembukaan tercatat untuk guru.'],
    ['Presentasi', 'LKPD yang dikumpulkan langsung tampil di galeri. Beri tanggapan: "Kami setuju/tidak setuju dengan … karena …".'],
    ['LKPD individu', 'Dikerjakan sendiri tanpa diskusi. Tuliskan alasanmu, bukan hanya angka.'],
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
