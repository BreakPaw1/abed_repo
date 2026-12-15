/* KOMBINARA — alat eksplorasi interaktif (semua perhitungan eksak dengan BigInt) */
const fact = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const Pnr = (n, r) => fact(n) / fact(n - r);
const Cnr = (n, r) => fact(n) / (fact(r) * fact(n - r));
const fmt = x => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const NAMES = ['Ani', 'Budi', 'Cici', 'Dodi', 'Eka', 'Fani'];
function perms(arr, r) { if (!r) return [[]]; const o = []; arr.forEach((x, i) => perms(arr.filter((_, j) => j !== i), r - 1).forEach(p => o.push([x, ...p]))); return o; }
function combs(arr, r) { if (!r) return [[]]; if (arr.length < r) return []; const [h, ...t] = arr; return [...combs(t, r - 1).map(c => [h, ...c]), ...combs(t, r)]; }
const sel = (id, lo, hi, v, label) => `<label class="f" style="display:inline-block;margin-right:.6rem">${label} <select id="${id}" style="width:auto;display:inline-block">${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;

KB.TOOLS = {
  /* Simulator susunan (revisi): objek dan posisi dapat ditambah, dihapus, dan diganti namanya; mode urutan penting/tidak;
     hasil ditampilkan sebagai kartu vertikal; daftar lengkap ditampilkan bila ≤ 120 susunan, hasil hitung tetap eksak. */
  arrange: { title: 'Simulator Susunan', icon: 'seat', render(el, m) {
    const note = m === 2 ? 'Susun utusan Ani, Budi, Cici sebagai Ketua, Wakil, Sekretaris (Langkah 4.2), lalu ubah mode menjadi "urutan tidak penting".'
                         : 'Coba kasus kecil: 3 calon, 3 jabatan (Langkah 3). Objek dan posisi dapat ditambah atau diganti namanya.';
    let objs = ['Ani', 'Budi', 'Cici'], seats = ['Ketua', 'Wakil', 'Sekretaris'], ordered = true, cur = [], found = [], showAll = false;
    const MAXO = 10, LIST_MAX = 120;
    const keyOf = a => ordered ? a.join('|') : [...a].sort().join('|');
    const draw = () => {
      const n = objs.length, r = seats.length, valid = r <= n && r >= 1;
      const total = valid ? (ordered ? Pnr(n, r) : Cnr(n, r)) : 0n;
      const ci = x => 'c' + (objs.indexOf(x) % 6);
      el.innerHTML = `<p class="muted" style="font-size:.88rem">${note}</p>
        <div class="sim-cfg"><div><b class="sim-h">Objek (${n})</b><div class="sim-list">${objs.map((x, i) => `<span class="sim-item"><input aria-label="Nama objek ${i + 1}" data-o="${i}" value="${KB.esc(x)}" maxlength="12"><button class="x" data-ro="${i}" aria-label="Hapus ${KB.esc(x)}" ${n <= 1 ? 'disabled' : ''}>×</button></span>`).join('')}
          <button class="btn ghost sm" id="addO" ${n >= MAXO ? 'disabled' : ''}>+ Objek</button></div></div>
        <div><b class="sim-h">Posisi yang diisi (${r})</b><div class="sim-list">${seats.map((x, i) => `<span class="sim-item"><input aria-label="Nama posisi ${i + 1}" data-s="${i}" value="${KB.esc(x)}" maxlength="14"><button class="x" data-rs="${i}" aria-label="Hapus posisi" ${r <= 1 ? 'disabled' : ''}>×</button></span>`).join('')}
          <button class="btn ghost sm" id="addS" ${r >= n ? 'disabled' : ''}>+ Posisi</button></div></div></div>
        <div class="row mt"><span class="muted" style="font-size:.85rem">Apakah urutan/posisi penting?</span>
          <button class="choice ${ordered ? 'on' : ''}" data-ord="1" aria-pressed="${ordered}">Ya (jabatan berbeda)</button><button class="choice ${!ordered ? 'on' : ''}" data-ord="0" aria-pressed="${!ordered}">Tidak (anggota setara)</button></div>
        ${!valid ? '<div class="callout coral mt">Banyak posisi tidak boleh melebihi banyak objek.</div>' : `
        <div class="tokens mt">${objs.map(x => `<button class="tok ${ci(x)} ${cur.includes(x) ? 'used' : ''}" data-n="${KB.esc(x)}" ${cur.includes(x) ? 'disabled' : ''}>${KB.esc(x)}</button>`).join('')}</div>
        <div class="drop">${seats.map((s, i) => `<div class="dropbox">${KB.esc(s)}${cur[i] ? `<span class="tok ${ci(cur[i])}">${KB.esc(cur[i])}</span>` : ''}</div>`).join('')}</div>
        <div class="row"><button class="btn ghost sm" id="arUndo">Batal satu</button><button class="btn ghost sm" id="arReset">Hapus daftar</button>
          <span class="pill info">Ditemukan: ${found.length} dari ${fmt(total)} ${ordered ? 'susunan' : 'kelompok'}</span>
          ${total <= BigInt(LIST_MAX) ? `<button class="btn ghost sm" id="arAll">${showAll ? 'Sembunyikan' : 'Tampilkan'} semua</button>` : ''}</div>
        <p class="muted" style="font-size:.85rem">${ordered ? `Banyak susunan = ${seats.map((_, i) => n - i).join(' × ')} = ${fmt(total)} = P(${n}, ${r}).` : `Setiap kelompok ${r} anggota muncul ${fmt(fact(r))} kali jika jabatannya diperhatikan: ${fmt(Pnr(n, r))} : ${fmt(fact(r))} = ${fmt(total)} = C(${n}, ${r}).`}
          ${total > BigInt(LIST_MAX) ? ` Daftar lengkap tidak ditampilkan karena lebih dari ${LIST_MAX}; hasil hitungnya tetap ${fmt(total)}.` : ''}</p>
        <div class="res-cards">${(showAll ? (ordered ? perms(objs, r) : combs(objs, r)) : found).map((f, i) => `<div class="res-card"><small>#${i + 1}</small>${ordered ? f.map((x, k) => `<div><span class="muted">${KB.esc(seats[k])}:</span> <b>${KB.esc(x)}</b></div>`).join('') : `<div><b>${f.map(KB.esc).join(' + ')}</b></div>`}</div>`).join('')}</div>`}`;
      const reset = () => { cur = []; found = []; showAll = false; };
      KB.$$('[data-o]', el).forEach(inp => inp.onchange = () => { const v = inp.value.trim().slice(0, 12); if (!v || objs.includes(v)) { KB.toast('Nama objek harus diisi dan tidak boleh kembar.', true); draw(); return; } objs[+inp.dataset.o] = v; reset(); draw(); });
      KB.$$('[data-s]', el).forEach(inp => inp.onchange = () => { seats[+inp.dataset.s] = inp.value.trim().slice(0, 14) || 'Posisi ' + (+inp.dataset.s + 1); draw(); });
      KB.$$('[data-ro]', el).forEach(b => b.onclick = () => { objs.splice(+b.dataset.ro, 1); if (seats.length > objs.length) seats.length = objs.length; reset(); draw(); });
      KB.$$('[data-rs]', el).forEach(b => b.onclick = () => { seats.splice(+b.dataset.rs, 1); reset(); draw(); });
      KB.$('#addO', el).onclick = () => { let k = objs.length, v; do { v = (NAMES.concat(['Gani', 'Hana', 'Indra', 'Joko']))[k] || 'Objek ' + (k + 1); k++; } while (objs.includes(v)); objs.push(v); reset(); draw(); };
      KB.$('#addS', el).onclick = () => { seats.push('Posisi ' + (seats.length + 1)); reset(); draw(); };
      KB.$$('[data-ord]', el).forEach(b => b.onclick = () => { ordered = b.dataset.ord === '1'; reset(); draw(); });
      if (!valid) return;
      KB.$$('.tok[data-n]', el).forEach(b => b.onclick = () => {
        cur.push(b.dataset.n);
        if (cur.length === r) {
          const key = keyOf(cur);
          if (found.some(f => keyOf(f) === key)) KB.toast(ordered ? 'Susunan ini sudah ada di daftar (dobel).' : 'Kelompok ini sudah ada: anggotanya sama walaupun urutannya berbeda.', true);
          else { found.push([...cur]); if (BigInt(found.length) === total) KB.toast(`Semua ${found.length} ${ordered ? 'susunan' : 'kelompok'} sudah ditemukan!`); }
          cur = [];
        }
        draw();
      });
      KB.$('#arUndo', el).onclick = () => { cur.pop(); draw(); };
      KB.$('#arReset', el).onclick = () => { reset(); draw(); };
      if (KB.$('#arAll', el)) KB.$('#arAll', el).onclick = () => { showAll = !showAll; draw(); };
    };
    draw();
  }},

  /* Diagram pohon kemungkinan */
  tree: { title: 'Diagram Pohon', icon: 'tree', render(el) {
    let n = 3, r = 3;
    const draw = () => {
      const leaves = perms(NAMES.slice(0, n), r);
      const W = 130 * (r + 1), rowH = 22, H = Math.max(80, leaves.length * rowH + 20);
      let svg = `<svg width="${W}" height="${H}" role="img" aria-label="Diagram pohon ${leaves.length} cabang">`;
      // posisi node level demi level
      const nodes = [];
      const walk = (prefix, depth, y0, y1) => {
        const y = (y0 + y1) / 2, x = 20 + depth * 130;
        const node = { x, y, label: prefix[prefix.length - 1] || 'Mulai' };
        nodes.push(node);
        if (depth === r) return node;
        const rest = NAMES.slice(0, n).filter(p => !prefix.includes(p));
        const h = (y1 - y0) / rest.length;
        rest.forEach((p, i) => { const c = walk([...prefix, p], depth + 1, y0 + i * h, y0 + (i + 1) * h); svg += `<line x1="${x + 34}" y1="${y}" x2="${c.x - 4}" y2="${c.y}"/>`; });
        return node;
      };
      walk([], 0, 10, H - 10);
      nodes.forEach(nd => { svg += `<text x="${nd.x}" y="${nd.y + 4}">${nd.label}</text>`; });
      svg += '</svg>';
      const levels = Array.from({ length: r }, (_, i) => n - i);
      el.innerHTML = `<div class="row">${sel('trN', 2, 5, n, 'Calon')}${sel('trR', 1, Math.min(3, n), r, 'Jabatan')}</div>
        <div class="tree">${leaves.length <= 60 ? svg : '<p class="muted">Pohon terlalu besar untuk digambar; lihat banyak cabang di bawah.</p>'}</div>
        <div class="callout mint mt">Tingkat 1 bercabang <b>${levels[0]}</b>${levels.slice(1).map(l => `, setiap cabang lalu bercabang <b>${l}</b>`).join('')}. Banyak ujung cabang = <b>${levels.join(' × ')} = ${leaves.length}</b>.</div>`;
      KB.$('#trN', el).onchange = e => { n = +e.target.value; r = Math.min(r, n, 3); draw(); };
      KB.$('#trR', el).onchange = e => { r = +e.target.value; draw(); };
    };
    draw();
  }},

  /* Penjelajah faktorial: menulis n! dan mencoret faktor yang sama */
  factorial: { title: 'Penjelajah Faktorial', icon: 'puzzle', render(el) {
    let a = 5, b = 2;
    const draw = () => {
      const top = Array.from({ length: a }, (_, i) => a - i), bot = Array.from({ length: b }, (_, i) => b - i);
      const crossed = new Set(bot);
      const ok = b <= a;
      el.innerHTML = `<div class="row">${sel('fA', 1, 10, a, 'Pembilang')}${sel('fB', 0, 10, b, 'Penyebut')}</div>
        <div class="calc-out mt">$\\frac{${a}!}{${b}!} = $ ${ok ? `$\\frac{${top.map(x => crossed.has(x) ? `\\cancel{${x}}` : x).join(' \\times ')}}{${b === 0 ? '1' : bot.map(x => `\\cancel{${x}}`).join(' \\times ')}}$ $= ${top.filter(x => !crossed.has(x)).join(' \\times ') || '1'} = ${fmt(fact(a) / fact(b))}$` : 'pilih penyebut ≤ pembilang'}</div>
        <p class="muted mt" style="font-size:.85rem">Faktor yang sama di atas dan di bawah dicoret. Ingat: $0! = 1$.</p>`;
      KB.$('#fA', el).onchange = e => { a = +e.target.value; draw(); };
      KB.$('#fB', el).onchange = e => { b = +e.target.value; draw(); };
      if (window.katex) KB.math(el);
    };
    draw();
  }},

  /* Kalkulator kombinatorika (revisi: tidak lagi terbatas pada P dan C dengan n ≤ 15).
     Mode: permutasi, kombinasi, faktorial, permutasi dengan unsur sama, permutasi siklis, susunan dengan pengulangan.
     Setiap mode menampilkan langkah, pemeriksaan klaim, dan daftar susunan untuk kasus kecil. */
  calc: { title: 'Kalkulator Kombinatorika', icon: 'key', render(el) {
    const MODES = [
      { k: 'P', t: 'Permutasi P(n, r)', hint: 'Urutan/jabatan penting, objek berbeda, tanpa pengulangan.' },
      { k: 'C', t: 'Kombinasi C(n, r)', hint: 'Urutan tidak penting (anggota setara).' },
      { k: 'F', t: 'Faktorial n!', hint: 'Banyak susunan semua n objek berbeda.' },
      { k: 'S', t: 'Unsur sama', hint: 'Menyusun n objek yang beberapa di antaranya sama, mis. huruf MEDAN atau SIANTAR.' },
      { k: 'O', t: 'Siklis (melingkar)', hint: 'n objek mengelilingi meja bundar: (n − 1)!.' },
      { k: 'R', t: 'Dengan pengulangan nʳ', hint: 'Setiap posisi boleh memakai objek yang sama lagi, mis. PIN boleh berulang.' }
    ];
    let mode = 'P', n = 5, r = 3, word = 'MEDAN', claim = '', showList = false;
    const MAXN = 100;
    const num = (id, v, lo, hi, label) => `<label class="f" style="display:inline-block;margin-right:.6rem">${label} <input id="${id}" type="number" min="${lo}" max="${hi}" value="${v}" style="width:5.5rem;display:inline-block"></label>`;
    const result = () => {
      if (mode === 'P') return { v: Pnr(n, r), tex: `P(${n},${r}) = \\frac{${n}!}{(${n}-${r})!} = ${r ? Array.from({ length: Math.min(r, 8) }, (_, i) => n - i).join(' \\times ') + (r > 8 ? ' \\times \\cdots \\times ' + (n - r + 1) : '') : '1'}`, why: `Kotak ke-1 berisi ${n} pilihan, setiap kotak berikutnya berkurang 1 karena orang/objek yang sudah dipakai tidak dipakai lagi; ada ${r} kotak.` };
      if (mode === 'C') return { v: Cnr(n, r), tex: `C(${n},${r}) = \\frac{P(${n},${r})}{${r}!} = \\frac{${fmt(Pnr(n, r))}}{${fmt(fact(r))}}`, why: `Setiap kelompok ${r} anggota muncul ${fmt(fact(r))} kali (${r}!) di antara susunan berjabatan, jadi dibagi ${r}!. Periksa: $C(${n},${r}) = C(${n},${n - r}) = ${fmt(Cnr(n, n - r))}$.` };
      if (mode === 'F') return { v: fact(n), tex: `${n}! = ${n <= 10 ? (n ? Array.from({ length: n }, (_, i) => n - i).join(' \\times ') : '1') : n + ' \\times ' + (n - 1) + ' \\times \\cdots \\times 1'}`, why: 'Kesepakatan: 0! = 1, sehingga P(n, n) = n!/0! = n!.' };
      if (mode === 'O') return { v: n ? fact(n - 1) : 0n, tex: `(${n}-1)! = ${n - 1}!`, why: 'Pada lingkaran tidak ada posisi awal; satu objek dijadikan patokan, sisanya disusun (n − 1)!.' };
      if (mode === 'R') return { v: BigInt(n) ** BigInt(r), tex: `${n}^{${r}} = ${Array.from({ length: Math.min(r, 8) }, () => n).join(' \\times ')}${r > 8 ? ' \\times \\cdots' : ''}`, why: `Setiap dari ${r} posisi tetap mempunyai ${n} pilihan karena objek boleh dipakai lagi.` };
      const w = word.toUpperCase().replace(/[^A-Z0-9]/g, ''), cnt = {};
      [...w].forEach(c => cnt[c] = (cnt[c] || 0) + 1);
      const rep = Object.entries(cnt).filter(([, k]) => k > 1);
      let v = fact(w.length); rep.forEach(([, k]) => { v /= fact(k); });
      return { v, tex: `\\frac{${w.length}!}{${rep.map(([c, k]) => `${k}!_{(${c})}`).join(' \\, ') || '1'}}`, why: rep.length ? `Huruf yang sama (${rep.map(([c, k]) => `${c} sebanyak ${k}`).join(', ')}) jika ditukar tidak menghasilkan susunan baru, jadi dibagi faktorial banyaknya.` : 'Semua huruf berbeda, hasilnya sama dengan n!.' };
    };
    const listing = () => {
      const items = mode === 'S' ? [...word.toUpperCase().replace(/[^A-Z0-9]/g, '')] : NAMES.concat(['Gani', 'Hana']).slice(0, n);
      if (mode === 'S') { const seen = new Set(); perms(items.map((x, i) => x + i), items.length).forEach(p => seen.add(p.map(x => x[0]).join(''))); return [...seen]; }
      if (mode === 'P') return perms(items, r).map(p => p.join('–'));
      if (mode === 'C') return combs(items, r).map(p => '{' + p.join(', ') + '}');
      if (mode === 'F') return perms(items, n).map(p => p.join('–'));
      return [];
    };
    const draw = () => {
      const M = MODES.find(x => x.k === mode);
      let err = '';
      if (['P', 'C'].includes(mode) && r > n) err = 'r tidak boleh lebih besar dari n.';
      const res = err ? null : result();
      const small = !err && ((['P', 'C', 'F'].includes(mode) && n <= 8 && res.v <= 120n) || (mode === 'S' && word.replace(/[^A-Za-z0-9]/g, '').length <= 7 && res.v <= 360n));
      const cl = err || claim.trim() === '' ? '' : (() => { const c = claim.replace(/\./g, '').trim(); if (!/^\d+$/.test(c)) return '<div class="callout coral mt">Tulis klaim sebagai bilangan bulat.</div>';
        return BigInt(c) === res.v ? '<div class="callout mint mt">✓ Klaim <b>benar</b>.</div>' : `<div class="callout coral mt">✗ Klaim <b>keliru</b>: hasil yang benar ${fmt(res.v)}. ${mode === 'C' && BigInt(c) === Pnr(n, r) ? 'Klaim itu sama dengan P(n, r): urutan ikut dihitung padahal anggota setara. Bagilah dengan r!.' : mode === 'P' && BigInt(c) === Cnr(n, r) ? 'Klaim itu sama dengan C(n, r): jabatan diabaikan. Kalikan dengan r!.' : mode === 'P' && BigInt(c) === BigInt(n * r) ? 'Klaim itu n × r: banyak calon dikalikan banyak jabatan, padahal pilihan berkurang di setiap kotak.' : mode === 'P' && BigInt(c) === BigInt(n) ** BigInt(r) ? 'Klaim itu nʳ: seolah satu orang boleh merangkap jabatan.' : 'Coba kasus kecil untuk menemukan letak kekeliruannya.'}</div>`; })();
      el.innerHTML = `<div class="calc-modes" role="tablist">${MODES.map(x => `<button type="button" role="tab" class="choice ${x.k === mode ? 'on' : ''}" data-m="${x.k}">${x.t}</button>`).join('')}</div>
        <p class="muted" style="font-size:.85rem;margin:.4rem 0">${M.hint}</p>
        <div class="row">${mode === 'S' ? `<label class="f" style="display:inline-block">Kata/objek <input id="cW" type="text" value="${KB.esc(word)}" maxlength="14" style="width:10rem;display:inline-block"></label>`
          : num('cN', n, 0, MAXN, '$n$') + (['P', 'C', 'R'].includes(mode) ? num('cR', r, 0, mode === 'R' ? 12 : MAXN, '$r$') : '')}</div>
        ${err ? `<div class="callout coral mt">${err}</div>` : `<div class="calc-out mt">$$${res.tex} = ${fmt(res.v)}$$</div><p class="muted" style="font-size:.86rem">${res.why}</p>
        <div class="row" style="align-items:flex-end"><div><label class="f" for="cK">Periksa klaim (mis. jawaban teman)</label><input id="cK" type="text" inputmode="numeric" value="${KB.esc(claim)}" placeholder="mis. 15" style="width:9rem"></div>
        ${small ? `<button class="btn ghost sm" id="cL">${showList ? 'Sembunyikan' : 'Tampilkan'} semua susunan</button>` : ''}</div>${cl}
        ${small && showList ? `<div class="found mt">${listing().map((f, i) => `<span>${i + 1}. ${KB.esc(f)}</span>`).join('')}</div>` : ''}`}`;
      KB.$$('[data-m]', el).forEach(b => b.onclick = () => { mode = b.dataset.m; claim = ''; showList = false; draw(); });
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v || 0)));
      if (KB.$('#cN', el)) KB.$('#cN', el).onchange = e => { n = clamp(e.target.value, 0, MAXN); draw(); };
      if (KB.$('#cR', el)) KB.$('#cR', el).onchange = e => { r = clamp(e.target.value, 0, mode === 'R' ? 12 : MAXN); draw(); };
      if (KB.$('#cW', el)) KB.$('#cW', el).onchange = e => { word = e.target.value || 'MEDAN'; draw(); };
      if (KB.$('#cK', el)) KB.$('#cK', el).onchange = e => { claim = e.target.value; draw(); };
      if (KB.$('#cL', el)) KB.$('#cL', el).onclick = () => { showList = !showList; draw(); };
      KB.math(el);
    };
    draw();
  }},

  /* Tabel pengelompokan: susunan berjabatan yang anggotanya sama diberi warna sama */
  group: { title: 'Tabel Pengelompokan', icon: 'users', render(el) {
    let n = 4, r = 2, show = false;
    const draw = () => {
      const ps = perms(NAMES.slice(0, n), r), cs = combs(NAMES.slice(0, n), r);
      const colors = ['#2C9B8F', '#3b6fb6', '#d0743c', '#8a5cc2', '#c24d6b', '#4f8a3a', '#7a6a1f', '#2f7f9a', '#a2532f', '#5b5bb5'];
      const ci = p => cs.findIndex(c => c.every(x => p.includes(x)));
      el.innerHTML = `<div class="row">${sel('gN', 3, 5, n, 'Calon')}${sel('gR', 2, 3, r, 'Dipilih')}
        <button class="btn ghost sm" id="gT">${show ? 'Sembunyikan' : 'Tandai'} utusan yang sama</button></div>
        <p class="muted" style="font-size:.85rem">Setiap kotak adalah satu susunan berjabatan (${r === 2 ? 'Ketua–Wakil' : 'Ketua–Wakil–Sekretaris'}). Ada ${ps.length} susunan.</p>
        <div class="groupgrid">${ps.map(p => `<span style="background:${show ? colors[ci(p) % colors.length] : '#6b7f88'}">${p.map(x => x[0]).join('')}</span>`).join('')}</div>
        ${show ? `<div class="callout mint mt">Ada <b>${cs.length}</b> warna (utusan berbeda). Setiap warna muncul <b>${Number(fact(r))}</b> kali.</div>` : ''}`;
      KB.$('#gN', el).onchange = e => { n = +e.target.value; draw(); };
      KB.$('#gR', el).onchange = e => { r = +e.target.value; draw(); };
      KB.$('#gT', el).onclick = () => { show = !show; draw(); };
    };
    draw();
  }},

  /* Memilih yang berangkat = memilih yang tinggal */
  complement: { title: 'Berangkat & Tinggal', icon: 'flag', render(el) {
    const go = new Set(['Ani', 'Budi', 'Cici']);
    const draw = () => {
      const stay = NAMES.slice(0, 5).filter(x => !go.has(x));
      el.innerHTML = `<p class="muted" style="font-size:.88rem">Klik nama untuk memindahkannya. Setiap pilihan yang berangkat langsung menentukan siapa yang tinggal.</p>
        <div class="g2 grid"><div><b>Berangkat (${go.size})</b><div class="tokens mt">${[...go].map(x => `<button class="tok c${NAMES.indexOf(x)}" data-n="${x}">${x}</button>`).join('') || '<small class="muted">kosong</small>'}</div></div>
        <div><b>Tinggal (${stay.length})</b><div class="tokens mt">${stay.map(x => `<button class="tok c${NAMES.indexOf(x)}" data-n="${x}">${x}</button>`).join('') || '<small class="muted">kosong</small>'}</div></div></div>`;
      KB.$$('.tok', el).forEach(b => b.onclick = () => { go.has(b.dataset.n) ? go.delete(b.dataset.n) : go.add(b.dataset.n); draw(); });
    };
    draw();
  }},

  /* Uji tukar */
  swap: { title: 'Uji Tukar', icon: 'puzzle', render(el) {
    const S = [
      { t: 'Piket hari Senin', roles: ['Petugas', 'Petugas'], changes: false },
      { t: 'Juara 1 dan Juara 2', roles: ['Juara 1', 'Juara 2'], changes: true }
    ];
    let k = 0, swapped = false;
    const draw = () => {
      const s = S[k], pair = swapped ? ['Budi', 'Ani'] : ['Ani', 'Budi'];
      el.innerHTML = `<div class="row">${S.map((x, i) => `<button class="choice ${i === k ? 'on' : ''}" data-k="${i}">${x.t}</button>`).join('')}</div>
        <div class="drop">${s.roles.map((r, i) => `<div class="dropbox">${r}<span class="tok c${NAMES.indexOf(pair[i])}">${pair[i]}</span></div>`).join('')}</div>
        <button class="btn sm" id="swB">⇄ Tukar dua orang</button>
        ${swapped ? `<div class="callout ${s.changes ? 'coral' : 'mint'} mt">Setelah ditukar: hasilnya <b>${s.changes ? 'BERUBAH' : 'TIDAK berubah'}</b>. Jadi apakah ini cara minggu lalu atau cara hari ini? Putuskan bersama kelompokmu.</div>` : ''}`;
      KB.$$('[data-k]', el).forEach(b => b.onclick = () => { k = +b.dataset.k; swapped = false; draw(); });
      KB.$('#swB', el).onclick = () => { swapped = !swapped; draw(); };
    };
    draw();
  }}
};

KB.mountTool = (el, name, m) => {
  const T = KB.TOOLS[name]; if (!T) return;
  el.innerHTML = `<div class="tool"><h4>${KB.icon(T.icon)} ${T.title}</h4><div class="tool-body"></div></div>`;
  T.render(KB.$('.tool-body', el), m);
  KB.math(el);
};
