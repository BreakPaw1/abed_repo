// Kunci & rubrik guru — HANYA dikirim ke akun guru. Sumber: Modul Ajar Pertemuan 1 & 2.
const PRES_RUBRIC = [
  { key: 'kejelasan', label: 'Kejelasan Penyajian', w: 0.25 },
  { key: 'konsep', label: 'Ketepatan Konsep', w: 0.30 },
  { key: 'argumentasi', label: 'Argumentasi', w: 0.25 },
  { key: 'respons', label: 'Respons Pertanyaan', w: 0.20 }
];
const COLLAB_RUBRIC = [
  { key: 'kontribusi', label: 'Kontribusi Aktif', w: 0.30 },
  { key: 'komunikasi', label: 'Komunikasi', w: 0.25 },
  { key: 'fleksibilitas', label: 'Fleksibilitas', w: 0.25 },
  { key: 'tanggungjawab', label: 'Tanggung Jawab', w: 0.20 }
];

module.exports = {
  PRES_RUBRIC, COLLAB_RUBRIC,
  1: {
    presDesc: { konsep: 'Makna setiap faktor dan pembagi dalam P(n,r) dijelaskan dengan benar' },
    diagnostik: [
      { key: '12', tujuan: 'Mengecek aturan perkalian' },
      { key: '120; 7 × 6 × 5 = 210', tujuan: 'Mengecek notasi faktorial' },
      { key: 'Berbeda, karena jabatan mereka bertukar', tujuan: 'Mengecek intuisi awal tentang peran urutan' }
    ],
    rubricK: [
      { ind: 1, ev: '1.1–1.3, 3, 4', l: ['Tidak ada', 'Representasi tidak sesuai masalah', 'Ada susunan yang dobel atau terlewat, atau kotak kurang tepat', 'Tabel lengkap atau kotak benar, label kurang', 'Tabel 6 susunan lengkap dan sistematis; kotak 5–4–3 benar dan berlabel jabatan'] },
      { ind: 2, ev: '2.1, 5.4', l: ['Tidak ada', 'Dugaan tidak relevan', 'Dugaan tanpa alasan', 'Dugaan beralasan, tetapi tidak diperiksa', 'Dugaan ditulis sebelum menghitung, beralasan, lalu diperiksa dengan hasil'] },
      { ind: 3, ev: '5.1, 5.2', l: ['Tidak ada', 'Hasil tanpa alasan', 'Satu cara dijelaskan dengan benar', 'Dua cara benar, alasan salah satu kurang lengkap', 'Menjelaskan alasan kotak berkurang dan kesamaan 5 × 4 × 3 dengan 5!/2!, termasuk arti 2!'] },
      { ind: 4, ev: '5.3', l: ['Menerima jawaban Dimas atau tidak menjawab', 'Menyatakan salah tanpa alasan', 'Menolak dengan alasan umum', 'Menolak dengan alasan benar, tanpa contoh penyangkal', 'Menolak jawaban Dimas dengan contoh penyangkal (9 ≠ 6) dan memberi jawaban benar 60'] },
      { ind: 5, ev: '6.1–6.3', l: ['Tidak ada', 'Kesimpulan keliru', 'Jawaban 60 tanpa aturan umum', 'Kesimpulan benar, aturan umum tanpa penjelasan', 'Tabel pola benar, aturan umum n × (n − 1) × ⋯ sebanyak r faktor, dan jawaban 60 untuk wali kelas'] }
    ],
    keyK: {
      '1.1': '5 calon, 3 jabatan berbeda, satu orang satu jabatan. (Pancingan: "Bolehkah Ani menjadi Ketua sekaligus Wakil?")',
      '1.2': 'Ditanya: banyak susunan pengurus.',
      '1.3': 'Berbeda, karena Ani dan Budi bertukar jabatan. Salah umum: "Sama, orangnya sama." (Pancingan: "Pada susunan B, siapa Ketuanya?")',
      '2.1': 'Dinilai dari alasannya. Dugaan kuat: terlalu sedikit, karena untuk setiap Ketua masih ada beberapa pilihan Wakil.',
      '3.1': '6 susunan (Ketua–Wakil–Sekretaris): ABC, ACB, BAC, BCA, CAB, CBA.',
      '3.2': 'Yakin lengkap karena setiap Ketua punya tepat 2 susunan. Salah umum: daftar acak sehingga ada yang dobel.',
      '4.1': '3 × 2 × 1 = 6, sama dengan banyak baris tabel. Salah umum: 3 × 3 × 3.',
      '4.2': 'Kotak 5, 4, 3; 5 × 4 × 3 = 60. Salah umum: 125 atau 120.',
      '5.1': 'Orang yang sudah menjabat tidak dipilih lagi; pada masalah asli masih tersisa 3 calon saat memilih Sekretaris, pada kasus kecil hanya 1.',
      '5.2': '5!/2! = 120/2 = 60, sama. 2! adalah banyak urutan 2 calon yang tidak mendapat jabatan, sehingga dibuang.',
      '5.3': 'Salah. Pada kasus kecil, cara Dimas memberi 3 × 3 = 9, padahal daftarnya hanya 6. Jawaban benar 60.',
      '5.4': 'Membandingkan dugaan dengan 60 dan memberi alasan.',
      '6.1': '(4,2): 4 × 3 = 12; (5,3): 5 × 4 × 3 = 60; (6,2): 6 × 5 = 30; (n,r): n × (n − 1) × ⋯ × (n − r + 1), yaitu r faktor.',
      '6.2': '"Ada 60 susunan pengurus."',
      '6.3': '"... dengan mengalikan banyak pilihan untuk setiap jabatan; pilihannya berkurang satu setiap kali satu jabatan terisi."'
    },
    rubricI: [
      { id: '1', ind: 1, key: 'Kotak 6, 5, 4; 6 × 5 × 4 = 120', l: ['Kosong', 'Kotak salah model (6, 6, 6 atau 6 × 3)', 'Hasil 120 tanpa kotak', 'Kotak benar, salah hitung', 'Kotak berlabel benar, hasil 120'] },
      { id: '2', ind: 2, key: 'Lebih sedikit, karena satu kelompok 3 pemenang yang tadinya dihitung berkali-kali menjadi satu kemungkinan (120 : 6 = 20; angka tidak wajib)', l: ['Kosong', 'Alasan tidak relevan', 'Jawaban tanpa alasan', 'Lebih sedikit dengan alasan umum ("urutan tidak penting")', 'Lebih sedikit dengan alasan "susunan yang orangnya sama menjadi satu"'] },
      { id: '3', ind: 3, key: '6!/3! = 720/6 = 120 = 6 × 5 × 4. 3! adalah banyak urutan 3 peserta yang tidak juara, sehingga dibuang', l: ['Kosong', 'Arti 3! keliru (misalnya "3 juara")', 'Hanya menghitung keduanya', 'Keduanya sama, arti 3! kurang jelas', 'Kedua hasil ditunjukkan sama dan arti 3! benar'] },
      { id: '4', ind: 4, key: 'Salah. 6 × 3 menghitung pasangan peserta–hadiah; satu susunan juara menentukan tiga juara sekaligus. Jawaban benar 120', l: ['Menerima pendapat Doni atau kosong', 'Alasan keliru', 'Menyatakan salah tanpa alasan', 'Menyatakan salah dan jawaban benar, letak kesalahan kurang jelas', 'Menyatakan salah, letak kesalahan, dan jawaban benar'] },
      { id: '5', ind: 5, key: 'n × (n − 1) × (n − 2) atau n!/(n − 3)!, karena Juara 1 punya n pilihan, Juara 2 punya n − 1, Juara 3 punya n − 2', l: ['Kosong', 'Bentuk umum salah', 'Hanya contoh angka (misalnya 7 × 6 × 5)', 'Bentuk umum benar tanpa alasan', 'Bentuk umum benar dengan alasan'] }
    ],
    kuis: [
      { key: 1, ex: '5 × 3 = 15' }, { key: 2, ex: '6 × 5 = 30' }, { key: 2, ex: '6 × 5 × 4 = 120' },
      { key: 2, ex: '5 × 4 × 3 = 60' },
      { key: 1, ex: 'Pembagi seharusnya (8 − 3)! = 5!, sehingga P(8,3) = 8 × 7 × 6 = 336; pilihan D salah karena 8!/3! = 8 × 7 × 6 × 5 × 4 = 6.720.' }
    ]
  },
  2: {
    presDesc: { konsep: 'Alasan pembagian dengan r! dan perbedaan permutasi–kombinasi dijelaskan dengan benar' },
    diagnostik: [
      { key: '5 × 4 = 20; 5 pilihan untuk posisi pertama, 4 untuk posisi kedua', tujuan: 'Mengecek retensi Pertemuan 1' },
      { key: '20', tujuan: 'Mengecek pembagian bentuk faktorial' },
      { key: 'Tidak sama: Ketua–Wakil memperhatikan urutan (20 cara), perwakilan tidak (10 cara)', tujuan: 'Mengecek intuisi awal permutasi dan kombinasi' }
    ],
    rubricK: [
      { ind: 1, ev: '1.1–1.2, 3, 4.2', l: ['Tidak ada', 'Representasi tidak sesuai', 'Daftar tidak lengkap atau pengelompokan salah', 'Daftar lengkap, pengelompokan kurang rapi', 'Daftar 12 susunan lengkap dan dikelompokkan menjadi 6 utusan; 6 susunan utusan Ani–Budi–Cici'] },
      { ind: 2, ev: '2.1, 5.4', l: ['Tidak ada', 'Dugaan tidak relevan', 'Dugaan tanpa alasan', 'Dugaan beralasan, tidak diperiksa', 'Dugaan (kurang dari 60) ditulis sebelum menghitung, beralasan, lalu diperiksa'] },
      { ind: 3, ev: '4.1, 5.1, 5.2', l: ['Tidak ada', 'Hasil tanpa alasan', 'Satu cara dijelaskan', 'Dua cara benar, alasan kurang lengkap', 'Menjelaskan alasan membagi 6 dan menunjukkan cara "memilih yang tinggal" memberi hasil sama beserta alasannya'] },
      { ind: 4, ev: '5.3', l: ['Menerima klaim Eka atau tidak menjawab', 'Menyatakan salah tanpa alasan', 'Menolak dengan alasan umum ("urutan tidak penting") tanpa perhitungan', 'Menolak dengan alasan benar, kurang lengkap', 'Menolak klaim Eka dengan menjelaskan apa yang dihitung 60 dan memberi jawaban 10'] },
      { ind: 5, ev: '6.1–6.3', l: ['Tidak ada', 'Kesimpulan keliru', 'Jawaban 10 tanpa aturan umum', 'Kesimpulan benar, satu bagian tanpa alasan', 'Tabel pola benar, aturan umum P(n,r)/r!, dan uji tukar diterapkan benar pada dua situasi'] }
    ],
    keyK: {
      '1.1': '5 calon, dikirim 3, tanpa jabatan. Ditanya: banyak kemungkinan utusan.',
      '1.2': 'Sama, karena orangnya sama dan tidak ada jabatan. Minggu lalu susunannya berbeda bila jabatan ditukar.',
      '2.1': 'Dinilai dari alasannya. Dugaan kuat: kurang dari 60, karena beberapa susunan pengurus menghasilkan utusan yang sama.',
      '3.1': '12 susunan: AB, AC, AD, BA, BC, BD, CA, CB, CD, DA, DB, DC.',
      '3.2': 'Ada 6 utusan: {A,B}, {A,C}, {A,D}, {B,C}, {B,D}, {C,D}. Salah umum: menghitung 12 utusan.',
      '4.1': '2 kali, karena 2 orang dapat disusun dalam 2 × 1 = 2 cara.',
      '4.2': '6 cara (ABC, ACB, BAC, BCA, CAB, CBA). Salah umum: menghitung 3 cara.',
      '4.3': '60 : 6 = 10 utusan.',
      '5.1': 'Setiap utusan muncul 6 kali di antara 60 susunan, karena 3 orang dapat disusun dalam 3 × 2 × 1 = 6 cara. Jika dibagi 3, setiap utusan masih terhitung 2 kali.',
      '5.2': 'Memilih 2 yang tinggal: 5 × 4 = 20 susunan, setiap pasangan muncul 2 kali, sehingga 10. Sama, karena setiap pilihan 3 orang yang berangkat menentukan tepat 2 orang yang tinggal.',
      '5.3': 'Eka keliru. 60 menghitung susunan berjabatan; tanpa jabatan, setiap utusan terhitung 6 kali. Banyak utusan 10.',
      '5.4': 'Membandingkan dugaan dengan 10 beserta alasannya.',
      '6.1': '(5,3): 60, 6, 10; (5,2): 20, 2, 10; (6,2): 30, 2, 15; (n,r): P(n,r), r!, P(n,r)/r!.',
      '6.2': 'a. Tidak berubah, cara hari ini: 30 : 2 = 15. b. Berubah, cara minggu lalu: 6 × 5 = 30.',
      '6.3': '"Ada 10 kemungkinan utusan, bukan 60, karena tanpa jabatan setiap utusan terhitung 6 kali dalam susunan berjabatan."'
    },
    rubricI: [
      { id: '1', ind: 1, key: 'AJ, AM, AL, AN, AP, JM, JL, JN, JP, ML, MN, MP, LN, LP, NP: 15 jus', l: ['Kosong', 'Menghitung AJ dan JA berbeda (hasil 30)', 'Hanya rumus dengan hasil 15 tanpa daftar', '13–14 benar atau ada 1 dobel', 'Daftar 15 lengkap tanpa dobel dan tersusun rapi'] },
      { id: '2', ind: 2, key: 'Sama banyak, karena memilih 4 buah yang dipakai sama dengan memilih 2 buah yang tidak dipakai', l: ['Kosong', 'Alasan tidak relevan', 'Jawaban tanpa alasan', 'Dugaan lain dengan alasan logis tentang cara memilih', 'Sama, dengan alasan "yang dipakai dan yang tidak dipakai"'] },
      { id: '3', ind: 3, key: '(6 × 5) : 2 = 15, sama dengan daftar. 6 × 5 menghitung urutan, sehingga AJ dan JA terhitung dua kali, padahal jusnya sama', l: ['Kosong', 'Alasan keliru ("karena 2 buah")', 'Hanya hasil 15', 'Alasan benar, tidak dibandingkan dengan daftar', 'Hasil sama ditunjukkan dan alasan membagi 2 benar'] },
      { id: '4', ind: 4, key: 'Salah. Pada minuman berlapis, urutan penting: 6 × 5 = 30 macam', l: ['Menerima pendapat Rudi atau kosong', 'Alasan keliru', 'Menyatakan salah tanpa alasan', 'Salah dengan alasan benar, tanpa 30', 'Menyatakan salah, alasan urutan, dan jawaban 30'] },
      { id: '5', ind: 5, key: '(6×5×4×3)/(4×3×2×1) = 15. "... sama dengan memilih 2 buah dari 6, karena setiap memilih 4 buah yang dipakai sekaligus menentukan 2 buah yang tidak dipakai."', l: ['Kosong', 'Kesimpulan salah', 'Hasil benar tanpa kesimpulan', 'Hasil dan angka 2 benar, alasan kurang', 'Hasil 15 dan kalimat lengkap dengan alasan'] }
    ],
    kuis: [
      { key: 1, ex: 'C(7,2) = 21' },
      { key: 1, ex: 'Hanya pemilihan buku yang tidak berubah bila urutannya ditukar.' },
      { key: 1, ex: 'C(8,5) = C(8,3) = 56' },
      { key: 0, ex: 'Jabat tangan A–B sama dengan B–A, sehingga C(10,2) = 45.' },
      { key: 1, ex: 'C(9,7) = C(9,2) = 36' }
    ]
  }
};
