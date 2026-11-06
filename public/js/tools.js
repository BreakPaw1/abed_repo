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
  /* Simulator susunan: pilih orang untuk setiap kursi; daftar otomatis mendeteksi dobel */
  arrange: { title: 'Simulator Susunan', icon: 'seat', render(el, m) {
    const cfg = m === 2 ? { n: 3, seats: ['Ketua', 'Wakil', 'Sekretaris'], note: 'Susun utusan Ani, Budi, Cici sebagai Ketua, Wakil, Sekretaris (Langkah 4.2).' }
                        : { n: 3, seats: ['Ketua', 'Wakil', 'Sekretaris'], note: 'Coba kasus kecil: 3 calon, 3 jabatan (Langkah 3).' };
    let n = cfg.n, r = cfg.seats.length, cur = [], found = [];
    const draw = () => {
      const seats = Array.from({ length: r }, (_, i) => cfg.seats[i] || 'Posisi ' + (i + 1));
      el.innerHTML = `<p class="muted" style="font-size:.88rem">${cfg.note} Klik nama untuk mengisi kursi dari kiri.</p>
        <div class="row">${sel('arN', 2, 5, n, 'Calon')}${sel('arR', 1, Math.min(3, n), r, 'Jabatan')}</div>
        <div class="tokens">${NAMES.slice(0, n).map((x, i) => `<button class="tok c${i} ${cur.includes(x) ? 'used' : ''}" data-n="${x}">${x}</button>`).join('')}</div>
        <div class="drop">${seats.map((s, i) => `<div class="dropbox">${s}${cur[i] ? `<span class="tok c${NAMES.indexOf(cur[i])}">${cur[i]}</span>` : ''}</div>`).join('')}</div>
        <div class="row"><button class="btn ghost sm" id="arUndo">Batal satu</button><button class="btn ghost sm" id="arReset">Hapus daftar</button>
        <span class="pill info">Susunan ditemukan: ${found.length}</span></div>
        <div class="found mt">${found.map((f, i) => `<span>${i + 1}. ${f.join(' – ')}</span>`).join('')}</div>`;
      KB.$('#arN', el).onchange = e => { n = +e.target.value; r = Math.min(r, n, 3); cur = []; found = []; draw(); };
      KB.$('#arR', el).onchange = e => { r = +e.target.value; cur = []; found = []; draw(); };
      KB.$$('.tok[data-n]', el).forEach(b => b.onclick = () => {
        cur.push(b.dataset.n);
        if (cur.length === r) {
          const key = cur.join('|');
          if (found.some(f => f.join('|') === key)) KB.toast('Susunan ini sudah ada di daftar (dobel).', true);
          else { found.push([...cur]); if (found.length === Number(Pnr(n, r))) KB.toast(`Semua ${found.length} susunan sudah ditemukan!`); }
          cur = [];
        }
        draw();
      });
      KB.$('#arUndo', el).onclick = () => { cur.pop(); draw(); };
      KB.$('#arReset', el).onclick = () => { cur = []; found = []; draw(); };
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

  /* Kalkulator permutasi & kombinasi (dibuka setelah konsep dinamai guru, Fase 5) */
  calc: { title: 'Kalkulator P & C', icon: 'key', render(el) {
    let n = 5, r = 3;
    const draw = () => {
      const f = Array.from({ length: r }, (_, i) => n - i);
      el.innerHTML = `<div class="row">${sel('cN', 1, 15, n, '$n$')}${sel('cR', 0, n, r, '$r$')}</div>
        <div class="calc-out mt">$$P(${n},${r}) = \\frac{${n}!}{${n - r}!} = ${r ? f.join(' \\times ') : '1'} = ${fmt(Pnr(n, r))}$$</div>
        <div class="calc-out mt">$$C(${n},${r}) = \\frac{P(${n},${r})}{${r}!} = \\frac{${fmt(Pnr(n, r))}}{${fmt(fact(r))}} = ${fmt(Cnr(n, r))}$$</div>
        <p class="muted mt" style="font-size:.85rem">Periksa: $C(${n},${r}) = C(${n},${n - r}) = ${fmt(Cnr(n, n - r))}$.</p>`;
      KB.$('#cN', el).onchange = e => { n = +e.target.value; r = Math.min(r, n); draw(); };
      KB.$('#cR', el).onchange = e => { r = +e.target.value; draw(); };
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
