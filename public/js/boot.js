/* KOMBINARA — halaman publik (beranda, login) dan start aplikasi */
(() => {
const { esc, $, icon } = KB;

const heroArt = () => {
  // diagram pohon kemungkinan: 3 pilihan → 2 → 1 (P(3,3) = 6)
  const C = ['#2C9B8F', '#3b6fb6', '#F18B78'], L = ['A', 'B', 'C'];
  let s = '<svg class="hero-art" viewBox="0 0 400 400" role="img" aria-label="Ilustrasi diagram pohon enam susunan"><defs><linearGradient id="hg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#DDF3EC"/><stop offset="1" stop-color="#DCEBFA"/></linearGradient></defs><rect x="10" y="10" width="380" height="380" rx="48" fill="url(#hg)" opacity=".9"/>';
  const root = [200, 60], lv1 = [[90, 160], [200, 160], [310, 160]];
  lv1.forEach(([x, y], i) => {
    s += `<line x1="${root[0]}" y1="${root[1]}" x2="${x}" y2="${y}" stroke="#152C38" stroke-opacity=".25" stroke-width="2"/>`;
    const rest = [0, 1, 2].filter(k => k !== i);
    rest.forEach((k, j) => {
      const x2 = x - 28 + j * 56, y2 = 260;
      s += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#152C38" stroke-opacity=".2" stroke-width="2"/>`;
      const last = rest.find(z => z !== k);
      s += `<line x1="${x2}" y1="${y2}" x2="${x2}" y2="330" stroke="#152C38" stroke-opacity=".15" stroke-width="2"/>`;
      s += `<g class="nd"><circle cx="${x2}" cy="${y2}" r="17" fill="${C[k]}"/><text x="${x2}" y="${y2 + 5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="14">${L[k]}</text></g>`;
      s += `<g class="nd"><circle cx="${x2}" cy="330" r="15" fill="${C[last]}" opacity=".85"/><text x="${x2}" y="335" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">${L[last]}</text></g>`;
    });
    s += `<g class="nd"><circle cx="${x}" cy="${y}" r="22" fill="${C[i]}"/><text x="${x}" y="${y + 6}" text-anchor="middle" fill="#fff" font-weight="800" font-size="17">${L[i]}</text></g>`;
  });
  s += `<circle cx="200" cy="60" r="26" fill="#152C38"/><text x="200" y="66" text-anchor="middle" fill="#F4C95D" font-weight="800" font-size="16">?</text>
    <rect x="250" y="35" width="122" height="40" rx="14" fill="#fff"/><text x="311" y="61" text-anchor="middle" fill="#152C38" font-weight="800" font-size="16">3 × 2 × 1 = 6</text></svg>`;
  return s;
};

KB.route('/', async () => {
  let me = null; try { me = KB.me || await KB.get('/api/me'); KB.me = me; } catch {}
  const go = me ? (me.role === 'teacher' ? '/teacher' : '/student') : '/login';
  document.title = 'KOMBINARA — Think Beyond Possibilities';
  $('#app').dataset.role = '';
  $('#app').innerHTML = `<div class="page-enter">
    <nav class="land-nav"><a class="brand" href="/" data-link style="color:var(--head)">${KB.logo(38)}<span><b style="color:var(--head)">KOMBINARA</b></span></a>
      <div class="row"><button class="icon-btn theme-ic" id="th" aria-label="Ganti tema">${icon(KB.theme() === 'dark' ? 'sun' : 'moon')}</button><a class="btn" data-link href="${go}">${me ? 'Buka Dasbor' : 'Masuk'}</a></div></nav>
    <section class="hero"><div><span class="eyebrow">Media Pembelajaran Interaktif Kombinatorika</span>
      <h1>Think Beyond <em>Possibilities.</em></h1>
      <p class="lead">KOMBINARA adalah media pembelajaran digital Kombinatorika berbasis <b>Problem Based Learning</b> untuk kelas XII. Kamu menyelidiki masalah nyata bersama kelompok, menemukan sendiri cara menghitung permutasi dan kombinasi, lalu mempertanggungjawabkan penalaranmu.</p>
      <div class="row mt"><a class="btn" data-link href="${go}">${icon('play')} Mulai Belajar</a><a class="btn ghost" href="#fitur">Jelajahi Pembelajaran</a></div></div>
      ${heroArt()}</section>
    <section class="feat" id="fitur"><h2>Belajar dengan bernalar, bukan menghafal rumus</h2><p class="muted" style="max-width:70ch">Setiap pertemuan dipandu guru langkah demi langkah: kamu menyelidiki masalah bersama kelompok, menyajikan hasilnya, lalu merefleksikan pemahamanmu.</p>
      <div class="grid g3 mt">${[
        ['bulb', '#DDF3EC', '#227a70', 'Masalah kontekstual', 'Mulai dari "Siapa Jadi Pengurus Kelas?" dan "Siapa yang Diutus ke Rapat OSIS?" — dugaan dulu, hitung kemudian.'],
        ['puzzle', '#DCEBFA', '#1e4f7a', 'Eksplorasi interaktif', 'Simulator susunan, diagram pohon, tabel pengelompokan, dan uji tukar untuk melihat pola sebelum rumus.'],
        ['users', '#fbecc6', '#7a5a07', 'LKPD kolaboratif', 'Satu lembar kerja kelompok dengan peran Pencatat, Pemeriksa, Penyaji, dan Pengatur Waktu.'],
        ['present', '#fde0d9', '#9a3412', 'Galeri & presentasi', 'Hasil LKPD langsung tampil di galeri dan layar kelas. Kelompok lain wajib menanggapi.'],
        ['pen', '#DDF3EC', '#227a70', 'Penalaran individu', 'LKPD individu melatih lima indikator: menyajikan, menduga, menjustifikasi, memeriksa, menyimpulkan.'],
        ['chart', '#DCEBFA', '#1e4f7a', 'Umpan balik guru', 'Guru memantau kelas, menilai dengan rubrik, dan memberi umpan balik tertulis.'],
        ['flag', '#fbecc6', '#7a5a07', 'Lima fase PBL terlihat jelas', 'Penanda tahap di setiap halaman: orientasi, organisasi, penyelidikan, penyajian, dan evaluasi.'],
        ['globe', '#fde0d9', '#9a3412', 'Studi kasus dari Medan', 'Paskibra, OSN Kota Medan, kantin sekolah, class meeting — latihan dengan konteks yang dikenal siswa.'],
        ['key', '#DDF3EC', '#227a70', 'Kalkulator kombinatorika', 'Permutasi, kombinasi, unsur sama, siklis, dan pengulangan, lengkap dengan langkah dan pemeriksa klaim.']
      ].map(([i, bg, fg, h, b]) => `<div class="card hover-lift"><div class="ic" style="background:${bg};color:${fg}">${icon(i)}</div><h3>${h}</h3><p class="muted" style="margin:0">${b}</p></div>`).join('')}</div></section>
    <footer class="footer"><b>KOMBINARA</b> · Think Beyond Possibilities · Media pembelajaran Kombinatorika berbasis PBL · SMA Negeri 8 Medan · Kelas XII · 2026/2027</footer></div>`;
  $('#th').onclick = KB.toggleTheme;
});

KB.route('/login', async () => {
  try { KB.me = await KB.get('/api/me'); return KB.go(KB.me.role === 'teacher' ? '/teacher' : '/student', true); } catch {}
  document.title = 'Masuk · KOMBINARA';
  $('#app').dataset.role = '';
  $('#app').innerHTML = `<div class="login-wrap page-enter"><div class="login-art"><a class="brand" href="/" data-link>${KB.logo(40)}<span><b>KOMBINARA</b><small>Think Beyond Possibilities.</small></span></a>
      <div><h2>Setiap susunan punya alasan.</h2><p style="max-width:40ch;opacity:.85">Masuk dengan akun yang diberikan guru. Progres, kelompok, dan jawabanmu tersimpan di akunmu sendiri.</p></div>
      <small style="opacity:.7">Kombinatorika · Fase F · Kelas XII</small></div>
    <div class="login-form"><form class="card" id="lf" novalidate><h1 style="font-size:1.6rem">Masuk</h1><p class="muted">Siswa dan guru masuk dari halaman yang sama.</p>
      <label class="f" for="u">Nama pengguna</label><input id="u" type="text" autocomplete="username" autocapitalize="none" required>
      <label class="f mt" for="p">Kata sandi</label><input id="p" type="password" autocomplete="current-password" required>
      <div id="err" class="callout coral mt" hidden role="alert"></div>
      <button class="btn mt" style="width:100%" id="lb">Masuk</button>
      <p class="muted mt" style="font-size:.85rem;text-align:center">Lupa kata sandi? Minta guru mengatur ulang.</p>
      <p style="text-align:center;margin:0"><a href="/" data-link>← Kembali ke beranda</a></p></form></div></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const u = $('#u').value.trim(), p = $('#p').value, err = $('#err'), b = $('#lb');
    if (!u || !p) { err.hidden = false; err.textContent = 'Isi nama pengguna dan kata sandi.'; return; }
    b.disabled = true; b.textContent = 'Memeriksa…'; err.hidden = true;
    try { await KB.post('/api/login', { username: u, password: p }); KB.me = await KB.get('/api/me'); KB.go(KB.me.role === 'teacher' ? '/teacher' : '/student'); }
    catch (er) { err.hidden = false; err.textContent = er.message; b.disabled = false; b.textContent = 'Masuk'; }
  };
});

const start = () => KB.render();
if (window.renderMathInElement) start(); else window.addEventListener('load', start);
})();
