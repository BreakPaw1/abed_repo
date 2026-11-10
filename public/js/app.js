/* KOMBINARA — inti aplikasi: API, router, tata letak, utilitas */
const KB = window.KB = { me: null, polls: [], routes: [] };

KB.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
KB.$ = (s, r = document) => r.querySelector(s);
KB.$$ = (s, r = document) => [...r.querySelectorAll(s)];

KB.api = async (method, url, body) => {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  let data = {};
  try { data = await res.json(); } catch {}
  if (res.status === 401 && !url.endsWith('/login') && !url.endsWith('/me')) { KB.me = null; KB.go('/login'); }
  if (!res.ok) { const e = new Error(data.error || 'Terjadi kesalahan.'); e.status = res.status; e.data = data; throw e; }
  return data;
};
KB.get = u => KB.api('GET', u);
KB.put = (u, b) => KB.api('PUT', u, b || {});
KB.post = (u, b) => KB.api('POST', u, b || {});
KB.del = u => KB.api('DELETE', u);

let toastT;
KB.toast = (msg, err) => {
  const t = KB.$('#toast'); t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
  clearTimeout(toastT); toastT = setTimeout(() => (t.className = ''), 3200);
};
KB.math = el => { if (window.renderMathInElement && el) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); };
KB.fmtTime = s => s ? new Date(s.replace(' ', 'T')).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '';
KB.onCleanup = fn => { const prev = KB.cleanup; KB.cleanup = () => { try { fn(); } finally { prev && prev(); } }; };
KB.poll = (fn, ms = 5000) => { const id = setInterval(() => { if (!document.hidden) fn(); }, ms); KB.polls.push(id); };

/* ── ikon (garis, 24px) ── */
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  present: 'M3 4h18v12H3zM8 20l4-4 4 4',
  check: 'M20 6L9 17l-5-5', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', bell: 'M18 16V11a6 6 0 1 0-12 0v5l-2 2h16zM10 21h4',
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z', menu: 'M4 6h16M4 12h16M4 18h16', out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  seat: 'M6 4h12v8H6zM5 12h14v3H5zM7 15v5M17 15v5', key: 'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',
  play: 'M7 4l13 8-13 8z', expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', down: 'M12 4v12M6 10l6 6 6-6M4 20h16',
  puzzle: 'M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z',
  tree: 'M12 3v6M12 9l-6 6M12 9l6 6M6 15v4M18 15v4M12 9v10', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  camera: 'M4 7h4l2-3h4l2 3h4v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', msg: 'M4 5h16v11H8l-4 4z', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  rocket: 'M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9zM9 15l-3 3 1 3 3-2M15 15l3 3-1 3-3-2M12 11h.01',
  hourglass: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  ff: 'M5 5l8 7-8 7zM13 5l8 7-8 7z', pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  unlock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-1.5', rotate: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'
};
KB.icon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;
KB.logo = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#21404f"/><path d="M10 11L22 11L16 22Z" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/><circle cx="10" cy="11" r="3.4" fill="#2C9B8F"/><circle cx="22" cy="11" r="3.4" fill="#F4C95D"/><circle cx="16" cy="22" r="3.4" fill="#F18B78"/></svg>`;

KB.theme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
KB.toggleTheme = () => {
  const t = KB.theme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('kb-theme', t); } catch {}
  KB.$$('.theme-ic').forEach(e => (e.innerHTML = KB.icon(t === 'dark' ? 'sun' : 'moon')));
};

/* ── router ── */
KB.route = (pattern, handler, role = (pattern.match(/^\/(student|teacher)/) || [])[1]) => KB.routes.push({ re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '/?$'), handler, role });
KB.go = (path, replace) => { history[replace ? 'replaceState' : 'pushState']({}, '', path); KB.render(); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey && a.target !== '_blank') { e.preventDefault(); KB.go(a.getAttribute('href')); }
});
window.addEventListener('popstate', () => KB.render());

KB.render = async () => {
  KB.polls.forEach(clearInterval); KB.polls = [];
  KB.cleanup && KB.cleanup(); KB.cleanup = null;
  const path = location.pathname;
  const r = KB.routes.find(r => r.re.test(path));
  if (!r) return KB.go('/', true);
  if (r.role) {
    if (!KB.me) { try { KB.me = await KB.get('/api/me'); } catch { return KB.go('/login', true); } }
    if (KB.me.role !== r.role) return KB.go(KB.me.role === 'teacher' ? '/teacher' : '/student', true);
  }
  const params = path.match(r.re).groups || {};
  try { await r.handler(params); }
  catch (e) { console.error(e); const c = KB.$('#content') || KB.$('#app'); c.innerHTML = `<div class="card"><h3>Halaman gagal dimuat</h3><p class="muted">${KB.esc(e.message)}</p><button class="btn" onclick="KB.render()">Coba lagi</button></div>`; }
  window.scrollTo(0, 0);
};

/* ── shell ── */
KB.shell = (title, html, nav) => {
  const app = KB.$('#app');
  if (!KB.$('.shell', app) || app.dataset.role !== KB.me.role) {
    app.dataset.role = KB.me.role;
    app.innerHTML = `<div class="shell"><aside class="side" id="side"></aside><div class="backdrop" id="backdrop"></div>
      <div class="main"><header class="top"><button class="icon-btn" id="menuBtn" aria-label="Buka menu">${KB.icon('menu')}</button>
      <div class="crumb" id="crumb"></div>
      <button class="icon-btn theme-ic" id="themeBtn" aria-label="Ganti tema terang/gelap">${KB.icon(KB.theme() === 'dark' ? 'sun' : 'moon')}</button>
      <a href="${KB.me.role === 'teacher' ? '/teacher/akun' : '/student/akun'}" data-link class="avatar" title="Akun ${KB.esc(KB.me.name)}">${KB.esc(KB.me.name[0] || '?').toUpperCase()}</a>
      </header><main class="content" id="content"></main></div></div>`;
    KB.$('#themeBtn').onclick = KB.toggleTheme;
    const close = () => { KB.$('#side').classList.remove('open'); KB.$('#backdrop').classList.remove('open'); };
    KB.$('#menuBtn').onclick = () => { KB.$('#side').classList.add('open'); KB.$('#backdrop').classList.add('open'); };
    KB.$('#backdrop').onclick = close;
    KB.$('#side').addEventListener('click', e => { if (e.target.closest('a')) close(); });
  }
  const p = location.pathname;
  KB.$('#side').innerHTML = `<a class="brand" href="/" data-link>${KB.logo()}<span><b>KOMBINARA</b><small>Think Beyond Possibilities.</small></span></a>
    <nav class="nav">${nav.map(n => n.h ? `<div class="nav-h">${n.h}</div>` :
      `<a href="${n.href}" data-link class="${(n.exact ? p === n.href : p === n.href || p.startsWith(n.href + '/')) ? 'on' : ''}">${KB.icon(n.icon)}${n.label}</a>`).join('')}</nav>
    <div class="foot"><div style="color:#fff;font-weight:700">${KB.esc(KB.me.name)}</div><div>${KB.me.role === 'teacher' ? 'Guru' : 'Siswa · ' + KB.esc(KB.me.class_name || '')}</div>
    <button class="btn ghost sm mt" style="color:#cfe0e3;border-color:#2c4a57;width:100%" id="logoutBtn">${KB.icon('out')} Keluar</button></div>`;
  KB.$('#logoutBtn').onclick = async () => { await KB.post('/api/logout'); KB.me = null; KB.go('/login'); };
  KB.$('#crumb').textContent = title;
  document.title = title + ' · KOMBINARA';
  const c = KB.$('#content');
  c.innerHTML = `<div class="page-enter">${html}</div>`;
  KB.math(c);
  return c;
};
KB.loading = () => { const c = KB.$('#content'); if (c) c.innerHTML = '<div class="spinner"></div>'; };

KB.statusPill = s => ({
  undefined: '<span class="pill">Belum mulai</span>', null: '<span class="pill">Belum mulai</span>',
  in_progress: '<span class="pill warn">Sedang dikerjakan</span>', saved: '<span class="pill info">Tersimpan</span>',
  submitted: '<span class="pill ok">✓ Dikumpulkan</span>', reviewed: '<span class="pill ok">★ Dinilai</span>'
}[s] || '<span class="pill">Belum mulai</span>');

/* ── render & input item LKPD (dipakai siswa & guru) ── */
KB.itemHead = it => `<div class="qh"><span class="qid">${KB.esc(it.id)}</span><div style="flex:1"><div class="qt">${it.verb ? `<b>[${KB.esc(it.verb)}]</b> ` : ''}${it.q}</div></div>${it.ind ? `<span class="ind" title="${KB.esc(INDIKATOR[it.ind])}">Ind. ${it.ind}</span>` : ''}</div>`;
KB.showTable = s => `<div class="scroll-x"><table class="t" style="max-width:520px;margin:.2rem 0 .6rem"><tr>${s.cols.map(c => `<th>${c}</th>`).join('')}</tr>${s.rows.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' style="font-weight:700"'}>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

KB.itemInput = (it, v, ro) => {
  const name = `data-item="${KB.esc(it.id)}"`;
  const R = ro ? 'readonly' : '';
  let body = it.show ? KB.showTable(it.show) : '';
  if (it.type === 'choice') {
    v = v || {};
    body += `<div class="choice-row" ${name} data-type="choice">${it.options.map(o => `<button type="button" class="choice ${v.choice === o ? 'on' : ''}" data-opt="${KB.esc(o)}" ${ro ? 'disabled' : ''}>${KB.esc(o)}</button>`).join('')}</div>
      <label class="f" for="r-${it.id}">Alasan</label><textarea id="r-${it.id}" data-reason="${KB.esc(it.id)}" ${R} placeholder="Tulis alasanmu…">${KB.esc(v.reason || '')}</textarea>`;
  } else if (it.type === 'table') {
    const rows = it.fixed ? it.fixed.length : it.rows;
    const vv = Array.isArray(v) ? v : [];
    body += `<div class="scroll-x"><table class="t ltable" ${name} data-type="table"><tr>${it.cols.map(c => `<th>${c}</th>`).join('')}</tr>`;
    for (let r = 0; r < rows; r++) {
      body += '<tr>';
      it.cols.forEach((c, ci) => {
        if (!it.fixed && ci === 0) { body += `<td class="fx">${r + 1}</td>`; return; }
        const fx = it.fixed && (ci < (it.fixedCols || 0) || (it.fixed[r][ci] !== '' && it.fixed[r][ci] !== undefined));
        if (fx) body += `<td class="fx">${KB.esc(it.fixed[r][ci])}</td>`;
        else body += `<td><input type="text" aria-label="${KB.esc(c)} baris ${r + 1}" data-r="${r}" data-c="${ci}" value="${KB.esc((vv[r] || [])[ci] || '')}" ${R}></td>`;
      });
      body += '</tr>';
    }
    body += `</table></div>${it.note ? `<small>${it.note}</small>` : ''}`;
  } else if (it.type === 'slots' || it.slots) {
    const vv = (v && typeof v === 'object' && !Array.isArray(v)) ? v : { s: [], text: typeof v === 'string' ? v : '' };
    body += `<div class="slots" ${name} data-type="slots">${it.slots.map((s, i) => `${i ? '<span class="slot-x">×</span>' : ''}<div class="slot"><small>${KB.esc(s)}</small><input type="text" inputmode="numeric" aria-label="Banyak pilihan ${KB.esc(s)}" data-s="${i}" value="${KB.esc((vv.s || [])[i] || '')}" ${R}><small>pilihan</small></div>`).join('')}</div>
      <label class="f mt" for="t-${it.id}">${it.after ? KB.esc(it.after) : 'Jawaban dan alasan'}</label><textarea id="t-${it.id}" data-slottext="${KB.esc(it.id)}" ${R}>${KB.esc(vv.text || '')}</textarea>`;
  } else {
    body += `<textarea aria-label="Jawaban ${KB.esc(it.id)}" ${name} data-type="text" ${R} placeholder="${ro ? '' : 'Tulis jawaban beserta alasannya…'}">${KB.esc(v || '')}</textarea>`;
  }
  return `<div class="q">${KB.itemHead(it)}${body}</div>`;
};
KB.bindChoices = root => KB.$$('[data-type=choice]', root).forEach(w => w.addEventListener('click', e => {
  const b = e.target.closest('.choice'); if (!b || b.disabled) return;
  KB.$$('.choice', w).forEach(x => x.classList.toggle('on', x === b)); w.dispatchEvent(new Event('input', { bubbles: true }));
}));
KB.collect = (root, items) => {
  const out = {};
  for (const it of items) {
    const el = KB.$(`[data-item="${CSS.escape(it.id)}"]`, root);
    if (!el) continue;
    const t = el.dataset.type;
    if (t === 'choice') out[it.id] = { choice: KB.$('.choice.on', el)?.dataset.opt || '', reason: KB.$(`[data-reason="${CSS.escape(it.id)}"]`, root).value };
    else if (t === 'table') { const rows = []; KB.$$('input', el).forEach(i => { (rows[+i.dataset.r] ||= [])[+i.dataset.c] = i.value; }); out[it.id] = [...rows].map(r => r || []); }
    else if (t === 'slots') out[it.id] = { s: KB.$$('input', el).map(i => i.value), text: KB.$(`[data-slottext="${CSS.escape(it.id)}"]`, root).value };
    else out[it.id] = el.value;
  }
  return out;
};
KB.filled = v => v == null ? false : typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? v.some(KB.filled) :
  typeof v === 'object' ? Object.values(v).some(KB.filled) : !!v;

/* tampilan jawaban (baca saja) */
KB.answerView = (it, v) => {
  let body = it.show ? KB.showTable(it.show) : '';
  if (!KB.filled(v)) body += '<div class="answer empty-a">Belum dijawab</div>';
  else if (it.type === 'choice') body += `<div class="answer"><b>${KB.esc(v.choice || '—')}</b>${v.reason ? '\n' + KB.esc(v.reason) : ''}</div>`;
  else if (it.type === 'table') {
    const rows = it.fixed ? it.fixed.length : it.rows;
    body += `<div class="scroll-x"><table class="t"><tr>${it.cols.map(c => `<th>${c}</th>`).join('')}</tr>`;
    for (let r = 0; r < rows; r++) {
      const cells = it.cols.map((c, ci) => !it.fixed && ci === 0 ? r + 1 : (it.fixed && it.fixed[r][ci]) || ((v[r] || [])[ci] || ''));
      if (!it.fixed && cells.slice(1).every(x => !x)) continue;
      body += `<tr>${cells.map(x => `<td>${KB.esc(x)}</td>`).join('')}</tr>`;
    }
    body += '</table></div>';
  } else if (it.slots) body += `<div class="slots">${it.slots.map((s, i) => `${i ? '<span class="slot-x">×</span>' : ''}<div class="slot"><small>${KB.esc(s)}</small><b style="font-size:1.3rem">${KB.esc((v.s || [])[i] || '–')}</b></div>`).join('')}</div>${v.text ? `<div class="answer mt">${KB.esc(v.text)}</div>` : ''}`;
  else body += `<div class="answer">${KB.esc(v)}</div>`;
  return `<div class="q">${KB.itemHead(it)}${body}</div>`;
};

KB.readImage = file => new Promise((ok, no) => {
  if (!file || !/^image\//.test(file.type)) return no(new Error('Pilih file gambar (JPG/PNG).'));
  const img = new Image(), fr = new FileReader();
  fr.onload = () => { img.src = fr.result; };
  img.onload = () => { // perkecil agar ringan
    const max = 1600, s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82));
  };
  img.onerror = () => no(new Error('Gambar tidak dapat dibaca.'));
  fr.readAsDataURL(file);
});
