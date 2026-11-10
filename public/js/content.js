/* KOMBINARA — konten pembelajaran (sisi siswa).
   Seluruh teks diambil dari Modul Ajar Pertemuan 1 & 2 (Lampiran 13 proposal).
   Kunci jawaban guru TIDAK ada di file ini (lihat server/keys.js). */
window.INDIKATOR = {
  1: 'Menyajikan pernyataan matematika melalui tulisan, gambar, sketsa, atau diagram',
  2: 'Mengajukan dugaan',
  3: 'Memberikan alasan atau justifikasi terhadap beberapa solusi',
  4: 'Memeriksa kesahihan suatu argumen',
  5: 'Menarik kesimpulan atau melakukan generalisasi'
};

window.CONTENT = {
  1: {
    title: 'Permutasi',
    code: 'K1',
    problemTitle: 'Siapa Jadi Pengurus Kelas?',
    problem: 'Kelas XII-7 akan memilih Ketua, Wakil Ketua, dan Sekretaris. Ada 5 calon: Ani, Budi, Cici, Dodi, dan Eka. Satu orang hanya boleh memegang satu jabatan. Wali kelas bertanya, "Ada berapa susunan pengurus yang mungkin?" Dimas langsung menjawab, "5 × 3 = 15, karena ada 5 calon dan 3 jabatan."',
    seats: ['Ketua', 'Wakil Ketua', 'Sekretaris'],
    people: ['Ani', 'Budi', 'Cici', 'Dodi', 'Eka'],
    tujuan: [
      ['TP 1.1', 'Menyajikan banyak susunan objek berbeda menggunakan daftar sistematis, diagram pohon, atau kotak pengisian tempat.'],
      ['TP 1.2', 'Menurunkan $P(n,r) = \\frac{n!}{(n-r)!}$ dari pola pengisian tempat serta menjelaskan makna setiap faktor dan pembagi $(n-r)!$.'],
      ['TP 1.3', 'Mengajukan dugaan tentang pengaruh urutan dan banyak objek terhadap banyak susunan, lalu mengujinya.'],
      ['TP 1.4', 'Memeriksa kesahihan klaim tentang banyak susunan dan memperbaiki kekeliruannya.']
    ],
    manfaat: 'Dasar untuk menghitung peluang dan mengambil keputusan yang adil. Rumus akan ditemukan sendiri oleh kelompok.',
    pendahuluan: {
      salam: 'Selamat datang di kelas Matematika! Semoga kamu siap belajar dengan semangat. Hari ini kita belajar bersama dengan bernalar, berdiskusi, dan saling membantu dalam kelompok.',
      apersepsi: 'Dalam kehidupan sehari-hari kita sering menghitung banyak kemungkinan, misalnya banyak pasangan baju dan celana atau banyak rute dari rumah ke sekolah. Cara menghitung seperti itu memakai aturan perkalian, dan itulah bekal yang akan kita pakai hari ini.',
      kehidupan: 'Banyak keputusan sehari-hari melibatkan urutan: memilih pengurus kelas dengan jabatan yang berbeda, menentukan juara lomba, atau menyusun kode PIN. Pada kejadian seperti ini, siapa yang berada di posisi mana ikut menentukan hasilnya.',
      motivasi: 'Kamu tidak perlu menghafal rumus lebih dulu. Mulailah dari menduga, mencoba kasus kecil, dan mencari pola. Rumusnya akan kamu temukan sendiri bersama kelompokmu. Setiap dugaan, benar maupun keliru, adalah bagian dari belajar.',
      pengantar: 'Hari ini kita mempelajari permutasi, yaitu cara menghitung banyak susunan objek ketika urutan diperhatikan. Aturan perkalian dan faktorial akan menjadi alat bantu kita.'
    },
    pemantik: [
      'Jika Ani menjadi Ketua dan Budi menjadi Wakil, apakah susunan itu sama dengan Budi Ketua dan Ani Wakil?',
      'Dari 5 calon dan 3 jabatan, menurutmu banyak susunan pengurus lebih dekat ke 15, 60, atau 125? Mengapa?',
      'Mengapa banyak pilihan untuk Wakil Ketua lebih sedikit daripada banyak pilihan untuk Ketua?'
    ],
    /* Langkah 1–2 : dikerjakan individu (Fase 1), lalu kelompok menyepakati (Fase 2) */
    orientasi: [
      { step: 1, title: 'Langkah 1 — Memahami masalah', items: [
        { id: '1.1', type: 'text', q: 'Apa saja yang kamu ketahui dari cerita?', ind: 1 },
        { id: '1.2', type: 'text', q: 'Apa yang ditanyakan wali kelas?', ind: 1 },
        { id: '1.3', type: 'text', ind: 1, q: 'Perhatikan dua susunan berikut. Apakah susunan A dan B sama atau berbeda? Mengapa?',
          show: { cols: ['', 'Ketua', 'Wakil', 'Sekretaris'], rows: [['Susunan A', 'Ani', 'Budi', 'Cici'], ['Susunan B', 'Budi', 'Ani', 'Cici']] } }
      ]},
      { step: 2, title: 'Langkah 2 — Menduga', items: [
        { id: '2.1', type: 'choice', ind: 2, q: 'Menurutmu, jawaban Dimas (15) benar, terlalu sedikit, atau terlalu banyak? Tulis alasanmu sebelum menghitung apa pun.',
          options: ['Benar', 'Terlalu sedikit', 'Terlalu banyak'] }
      ]}
    ],
    investigasi: [
      { step: 3, title: 'Langkah 3 — Coba yang kecil dulu',
        intro: 'Misalkan calonnya hanya 3 orang (Ani, Budi, Cici), tetapi jabatannya tetap 3 (Ketua, Wakil, Sekretaris).',
        items: [
          { id: '3.1', type: 'table', ind: 1, q: 'Tulis semua susunan yang mungkin. Tips: tentukan Ketua terlebih dahulu, lalu Wakil.',
            cols: ['No', 'Ketua', 'Wakil', 'Sekretaris'], rows: 8, note: 'Catatan: baris yang disediakan boleh tidak terisi semua.' },
          { id: '3.2', type: 'text', ind: 1, q: 'Ada berapa susunan? Bagaimana kalian yakin tidak ada yang terlewat atau dobel?' }
        ], tool: 'arrange' },
      { step: 4, title: 'Langkah 4 — Cari polanya',
        items: [
          { id: '4.1', type: 'text', ind: 1, q: 'Lihat tabelmu. Ketua dapat dipilih dari __ orang. Setelah Ketua terpilih, Wakil dapat dipilih dari __ orang. Lalu Sekretaris dari __ orang. Tulis sebagai perkalian: __ × __ × __ = ___. Apakah hasilnya sama dengan banyak baris di tabelmu?' },
          { id: '4.2', type: 'slots', ind: 1, q: 'Sekarang kembali ke masalah asli (5 calon, 3 jabatan). Isi banyak pilihan pada setiap kotak.',
            slots: ['Ketua', 'Wakil', 'Sekretaris'], after: 'Banyak susunan = __ × __ × __ = __' }
        ], tool: 'tree' },
      { step: 5, title: 'Langkah 5 — Jelaskan alasanmu',
        items: [
          { id: '5.1', type: 'text', ind: 3, q: 'Mengapa angka di kotak makin kecil? Mengapa kotak Sekretaris pada masalah asli berisi 3, bukan 1 seperti pada Langkah 3?' },
          { id: '5.2', type: 'text', ind: 3, q: 'Bu Guru menghitung dengan cara lain: $\\frac{5!}{2!}$. Hitunglah. Apakah hasilnya sama dengan jawabanmu di 4.2? Angka 2 pada $2!$ menunjukkan siapa?' },
          { id: '5.3', type: 'text', ind: 4, q: 'Dimas menjawab 15. Jelaskan kepada Dimas letak kesalahannya. Petunjuk: coba cara Dimas pada kasus kecil di Langkah 3.' },
          { id: '5.4', type: 'text', ind: 2, q: 'Lihat dugaanmu di Langkah 2. Apakah dugaanmu tepat? Apa yang membuatmu yakin?' }
        ], tool: 'factorial' },
      { step: 6, title: 'Langkah 6 — Simpulkan',
        items: [
          { id: '6.1', type: 'table', ind: 5, q: 'Lengkapi tabel berikut.', cols: ['Banyak calon', 'Banyak jabatan', 'Perkalian', 'Banyak susunan'],
            fixed: [['3', '3', '3 × 2 × 1', '6'], ['4', '2', '', ''], ['5', '3', '', ''], ['6', '2', '', ''], ['n', 'r', '', '']], fixedCols: 2 },
          { id: '6.2', type: 'text', ind: 5, q: 'Tulis jawaban untuk wali kelas dalam satu atau dua kalimat.' },
          { id: '6.3', type: 'text', ind: 5, q: 'Lengkapi kalimat ini: "Jika jabatan atau urutan diperhatikan, banyak susunan dihitung dengan cara ..."' }
        ], tool: 'calc' }
    ],
    hints: [
      { code: 'P1', step: '3', text: 'Tetapkan Ani sebagai Ketua. Siapa saja yang dapat menjadi Wakil? Lalu siapa Sekretarisnya? Ulangi untuk Budi dan Cici sebagai Ketua.' },
      { code: 'P2', step: '4.2', text: 'Jika Ani sudah menjadi Ketua, siapa saja yang masih dapat menjadi Wakil? Hitung orangnya.' },
      { code: 'P3', step: '5.2', text: 'Tulis $5! = 5 \\times 4 \\times 3 \\times 2 \\times 1$ dan $2! = 2 \\times 1$. Coret faktor yang sama. Berapa calon yang tidak mendapat jabatan?' }
    ],
    presentasi: 'Penyaji menyampaikan: (1) tabel kasus kecil dan pola yang ditemukan; (2) jawaban untuk wali kelas dan letak kesalahan Dimas; (3) aturan umum dari Langkah 6. Kelompok lain wajib memberi satu tanggapan: "Kami setuju/tidak setuju dengan ... karena ..."',
    presentKeys: ['3.1', '3.2', '4.2', '5.3', '6.1', '6.2', '6.3'],
    konsep: [
      { h: 'Aturan perkalian dan faktorial (alat)', b: 'Jika pilihan pertama dapat dilakukan dengan $a$ cara dan untuk setiap cara itu pilihan kedua dapat dilakukan dengan $b$ cara, kedua pilihan dapat dilakukan bersama-sama dengan $a \\times b$ cara. Hasil kali bilangan asli berurutan ditulis dengan notasi faktorial: $$n! = n \\times (n-1) \\times (n-2) \\times \\cdots \\times 2 \\times 1, \\qquad 0! = 1$$' },
      { h: 'Permutasi r dari n objek berbeda', b: 'Permutasi adalah susunan objek yang diambil dari suatu himpunan dengan memperhatikan urutan. Dua susunan dianggap berbeda jika objeknya sama tetapi urutannya berbeda. Posisi pertama dapat diisi $n$ cara, posisi kedua $(n-1)$ cara, dan seterusnya sampai $r$ posisi terisi: $$P(n,r) = n \\times (n-1) \\times \\cdots \\times (n-r+1) = \\frac{n!}{(n-r)!}, \\qquad 0 \\le r \\le n$$ Pembagi $(n-r)!$ membuang urutan objek yang tidak mendapat posisi. Untuk $r = n$, rumus memberi $\\frac{n!}{0!}$; kesepakatan $0! = 1$ membuat hasilnya sama dengan $n!$ (contoh: 3 calon dan 3 jabatan, $\\frac{3!}{0!} = 6$).' },
      { h: 'Contoh kontekstual', b: 'Dari 5 calon pengurus kelas dipilih Ketua, Wakil Ketua, dan Sekretaris. Jabatannya berbeda, sehingga urutan diperhatikan: $$P(5,3) = \\frac{5!}{(5-3)!} = \\frac{5!}{2!} = \\frac{120}{2} = 60 \\text{ susunan}$$' }
    ],
    kesimpulanQ: 'Kapan urutan berpengaruh, dan bagaimana cara menghitung banyak susunannya?',
    individu: {
      code: 'I1', title: 'Juara Lomba Lari',
      context: 'Lomba lari antarkelas diikuti 6 siswa. Ada hadiah untuk Juara 1, Juara 2, dan Juara 3.',
      items: [
        { id: '1', verb: 'Sajikan', ind: 1, q: 'Gambar tiga kotak untuk Juara 1, 2, dan 3. Isi banyak pilihan pada setiap kotak. Ada berapa susunan juara yang mungkin?', slots: ['Juara 1', 'Juara 2', 'Juara 3'] },
        { id: '2', verb: 'Tebak dulu', ind: 2, q: 'Misalkan aturannya diganti: tiga pelari tercepat mendapat hadiah yang sama, tanpa Juara 1, 2, dan 3. Tanpa menghitung, apakah banyak kemungkinan pemenangnya lebih banyak, lebih sedikit, atau sama dengan jawaban nomor 1? Mengapa?' },
        { id: '3', verb: 'Jelaskan dua cara', ind: 3, q: 'Ani menghitung $6 \\times 5 \\times 4$. Budi menghitung $\\frac{6!}{3!}$. Tunjukkan bahwa keduanya benar. Apa arti $3!$ pada cara Budi?' },
        { id: '4', verb: 'Periksa', ind: 4, q: 'Doni menulis, "Ada 6 × 3 = 18 susunan juara." Apakah Doni benar? Jelaskan.' },
        { id: '5', verb: 'Simpulkan', ind: 5, q: 'Jika pesertanya $n$ orang dan juaranya tetap 3, banyak susunan juara = ....... Jelaskan asal bentuk tersebut.' }
      ]
    },
    refleksi: [
      'Dugaanmu di awal (benar, terlalu sedikit, atau terlalu banyak) tepat atau tidak? Apa yang membuatmu berubah pikiran?',
      'Jelaskan dengan kata-katamu sendiri mengapa $P(n,r)$ dibagi $(n-r)!$.',
      'Bagian mana yang paling sulit, dan kartu petunjuk mana yang membantumu?',
      'Fitur KOMBINARA mana yang paling membantu, dan mengapa?'
    ],
    kuis: [
      { q: 'Ada 5 jalan dari rumah ke sekolah dan 3 jalan dari sekolah ke perpustakaan. Banyak rute rumah–sekolah–perpustakaan adalah ...', opts: ['8', '15', '25', '125'], materi: 'Aturan perkalian', level: 'Mudah' },
      { q: 'Nilai $\\frac{6!}{4!}$ adalah ...', opts: ['2', '24', '30', '720'], materi: 'Faktorial', level: 'Mudah' },
      { q: 'Dari 6 calon akan dipilih Ketua, Sekretaris, dan Bendahara. Banyak susunan pengurus adalah ...', opts: ['18', '20', '120', '216'], materi: 'Permutasi', level: 'Sedang' },
      { q: 'Banyak bilangan 3 angka dengan angka-angka berbeda yang disusun dari angka 1, 2, 3, 4, dan 5 adalah ...', opts: ['10', '15', '60', '125'], materi: 'Permutasi', level: 'Sedang' },
      { q: 'Rina menulis $P(8,3) = \\frac{8!}{3!}$. Pernyataan yang benar adalah ...', opts: ['Benar, karena ada 3 posisi', 'Salah, seharusnya $\\frac{8!}{5!}$ karena 5 orang tidak mendapat posisi', 'Salah, seharusnya 8 × 3', 'Benar, karena $\\frac{8!}{3!} = 8 \\times 7 \\times 6$'], materi: 'Penalaran', level: 'Sulit' }
    ],
    tantangan: ['T1', 'T2'],
    next: 'Bagaimana jika yang dipilih hanya utusan tanpa jabatan?'
  },

  2: {
    title: 'Kombinasi',
    code: 'K2',
    problemTitle: 'Siapa yang Diutus ke Rapat OSIS?',
    problem: 'Minggu lalu kita menemukan 60 susunan Ketua, Wakil Ketua, dan Sekretaris dari 5 calon. Sekarang kelas hanya perlu mengirim 3 orang ke rapat OSIS. Calonnya tetap Ani, Budi, Cici, Dodi, dan Eka. Ketiga utusan tidak memiliki jabatan. Eka berkata, "Berarti ada 60 kemungkinan juga, karena calon dan jumlahnya sama."',
    seats: ['Utusan', 'Utusan', 'Utusan'],
    people: ['Ani', 'Budi', 'Cici', 'Dodi', 'Eka'],
    tujuan: [
      ['TP 2.1', 'Menurunkan $C(n,r) = \\frac{P(n,r)}{r!}$ dengan mengelompokkan susunan yang anggotanya sama.'],
      ['TP 2.2', 'Menentukan apakah suatu situasi memerlukan permutasi atau kombinasi dengan alasan peran urutan, serta membenarkan lebih dari satu strategi penyelesaian.'],
      ['TP 2.3', 'Memeriksa kesahihan argumen yang keliru memilih permutasi atau kombinasi atau keliru membagi.'],
      ['TP 2.4', 'Menduga lalu menggeneralisasi bahwa $C(n,r) = C(n,n-r)$.']
    ],
    manfaat: 'Memilih cara hitung yang tepat sebelum menghitung peluang.',
    pendahuluan: {
      salam: 'Selamat datang kembali di kelas Matematika! Semoga kamu siap melanjutkan belajar bersama kelompokmu dengan semangat yang sama seperti pertemuan lalu.',
      apersepsi: 'Pertemuan lalu kita belajar permutasi, yaitu menghitung banyak susunan ketika urutan atau jabatan diperhatikan, dengan bantuan aturan perkalian dan faktorial.',
      kehidupan: 'Tidak semua pemilihan memperhatikan urutan. Mengirim perwakilan ke sebuah rapat, memilih menu makan siang, atau menentukan anggota tim piket hanya menanyakan siapa yang terpilih, bukan siapa yang berada di posisi mana.',
      motivasi: 'Kemampuan memilih cara hitung yang tepat akan membantumu menghitung peluang dan mengambil keputusan dengan yakin. Seperti pertemuan lalu, rumusnya akan kamu temukan sendiri bersama kelompokmu.',
      pengantar: 'Hari ini kita mempelajari kombinasi, yaitu cara menghitung banyak pilihan ketika urutan tidak diperhatikan, serta hubungannya dengan permutasi.'
    },
    pemantik: [
      'Apakah utusan {Ani, Budi, Cici} berbeda dengan utusan {Cici, Ani, Budi}?',
      'Jika ada 60 susunan Ketua–Wakil–Sekretaris dari 5 calon, apakah juga ada 60 kemungkinan utusan tiga orang tanpa jabatan? Lebih banyak atau lebih sedikit?',
      'Apakah memilih 3 orang yang berangkat sama banyak caranya dengan memilih 2 orang yang tinggal?'
    ],
    orientasi: [
      { step: 1, title: 'Langkah 1 — Memahami masalah', items: [
        { id: '1.1', type: 'text', ind: 1, q: 'Apa yang diketahui, dan apa yang ditanyakan?' },
        { id: '1.2', type: 'text', ind: 1, q: 'Apakah utusan "Ani, Budi, Cici" sama dengan utusan "Cici, Ani, Budi"? Apa bedanya dengan pemilihan pengurus minggu lalu?' }
      ]},
      { step: 2, title: 'Langkah 2 — Menduga', items: [
        { id: '2.1', type: 'choice', ind: 2, q: 'Menurutmu, banyak kemungkinan utusan tepat 60, lebih dari 60, atau kurang dari 60? Tulis alasanmu sebelum menghitung.',
          options: ['Tepat 60', 'Lebih dari 60', 'Kurang dari 60'] }
      ]}
    ],
    investigasi: [
      { step: 3, title: 'Langkah 3 — Coba yang kecil dulu',
        intro: 'Misalkan calonnya hanya 4 orang (Ani, Budi, Cici, Dodi) dan yang dikirim 2 orang.',
        items: [
          { id: '3.1', type: 'table', ind: 1, q: 'Jika ada jabatan Ketua dan Wakil, banyak susunannya 4 × 3 = 12 (cara minggu lalu). Tulis ke-12 susunan itu. Pada kolom terakhir, tulis siapa saja anggota utusannya tanpa memperhatikan jabatan.',
            cols: ['No', 'Ketua', 'Wakil', 'Utusan (tanpa jabatan)'], rows: 12 },
          { id: '3.2', type: 'text', ind: 1, q: 'Beri tanda yang sama pada baris yang utusannya sama. Ada berapa utusan yang berbeda?' }
        ], tool: 'group' },
      { step: 4, title: 'Langkah 4 — Cari polanya',
        items: [
          { id: '4.1', type: 'text', ind: 3, q: 'Pada daftar 3.1, setiap utusan muncul berapa kali? Mengapa?' },
          { id: '4.2', type: 'text', ind: 1, q: 'Kembali ke masalah asli. Ambil utusan Ani, Budi, dan Cici. Tulis semua cara menyusun mereka sebagai Ketua, Wakil, dan Sekretaris. Ada berapa cara?' },
          { id: '4.3', type: 'text', ind: 3, q: 'Jadi, banyak utusan = 60 : __ = __' }
        ], tool: 'arrange' },
      { step: 5, title: 'Langkah 5 — Jelaskan alasanmu',
        items: [
          { id: '5.1', type: 'text', ind: 3, q: 'Mengapa 60 dibagi 6, bukan dibagi 3?' },
          { id: '5.2', type: 'text', ind: 3, q: 'Cara lain: memilih 3 orang yang berangkat sama saja dengan memilih 2 orang yang tinggal. Hitung banyak cara memilih 2 orang yang tinggal dari 5 calon dengan cara seperti Langkah 3–4. Apakah hasilnya sama? Mengapa?' },
          { id: '5.3', type: 'text', ind: 4, q: 'Apakah Eka benar? Jelaskan kepadanya.' },
          { id: '5.4', type: 'text', ind: 2, q: 'Lihat dugaanmu di Langkah 2. Apakah dugaanmu tepat?' }
        ], tool: 'complement' },
      { step: 6, title: 'Langkah 6 — Simpulkan',
        items: [
          { id: '6.1', type: 'table', ind: 5, q: 'Lengkapi tabel berikut.', cols: ['Banyak calon', 'Yang dipilih', 'Susunan jika ada jabatan', 'Satu utusan muncul ... kali', 'Banyak utusan'],
            fixed: [['4', '2', '12', '2', '6'], ['5', '3', '', '', ''], ['5', '2', '', '', ''], ['6', '2', '', '', ''], ['n', 'r', '', '', '']], fixedCols: 2 },
          { id: '6.2', type: 'table', ind: 5, q: 'Untuk memutuskan cara hitung, ajukan pertanyaan: "Jika dua orang ditukar, apakah hasilnya berubah?" Gunakan pertanyaan itu pada dua situasi berikut, lalu hitung.',
            cols: ['Situasi (dari 6 siswa)', 'Jika ditukar, berubah?', 'Cara minggu lalu atau cara hari ini?', 'Banyak cara'],
            fixed: [['a. Memilih 2 siswa untuk piket hari Senin', '', '', ''], ['b. Memilih juara 1 dan juara 2 lomba kebersihan kelas', '', '', '']], fixedCols: 1 },
          { id: '6.3', type: 'text', ind: 5, q: 'Tulis jawaban untuk kelas dalam satu atau dua kalimat.' }
        ], tool: 'swap' }
    ],
    hints: [
      { code: 'P4', step: '3.2', text: 'Bandingkan baris "Ani Ketua, Budi Wakil" dengan baris "Budi Ketua, Ani Wakil". Utusannya sama atau berbeda?' },
      { code: 'P5', step: '4.2', text: 'Ketua dapat dipilih dari 3 orang, Wakil dari 2 orang, dan Sekretaris dari 1 orang.' },
      { code: 'P6', step: '5.2', text: 'Jika yang tinggal diberi dua "jabatan", ada 5 × 4 susunan. Setiap pasangan yang tinggal muncul berapa kali?' }
    ],
    presentasi: 'Penyaji menyampaikan: (1) mengapa 60 dibagi 6; (2) jawaban untuk Eka; (3) cara memutuskan antara cara minggu lalu dan cara hari ini. Kelompok lain wajib memberi satu tanggapan: "Kami setuju/tidak setuju dengan ... karena ..."',
    presentKeys: ['3.1', '3.2', '4.3', '5.1', '5.2', '5.3', '6.1', '6.2', '6.3'],
    konsep: [
      { h: 'Kombinasi r dari n objek', b: 'Kombinasi adalah pemilihan objek dari suatu himpunan tanpa memperhatikan urutan. Dua pilihan dianggap sama jika anggotanya sama, walaupun disebutkan dengan urutan berbeda. Setiap kelompok berisi $r$ objek dapat disusun dalam $r!$ urutan, sehingga: $$C(n,r) = \\frac{P(n,r)}{r!} = \\frac{n!}{r!\\,(n-r)!}, \\qquad 0 \\le r \\le n$$' },
      { h: 'Hubungan permutasi dan kombinasi serta sifat simetri', b: '$$P(n,r) = r! \\times C(n,r), \\qquad C(n,r) = C(n,n-r)$$ Memilih $r$ objek yang diambil sama dengan memilih $n-r$ objek yang ditinggal. Contoh: $C(5,3) = C(5,2) = 10$.' },
      { h: 'Membedakan permutasi dan kombinasi (uji tukar)', b: 'Tukar dua objek yang terpilih. Jika hasilnya berubah (ada jabatan, posisi, atau urutan waktu), gunakan <b>permutasi</b>; contoh: memilih ketua/wakil/sekretaris, menyusun kode PIN, jadwal pertandingan berurutan. Jika hasilnya tidak berubah, gunakan <b>kombinasi</b>; contoh: memilih tim tanpa peran berbeda, membuat menu, menentukan delegasi.' },
      { h: 'Contoh kontekstual', b: 'Dari 5 anggota OSIS dipilih 3 orang sebagai delegasi konferensi tanpa jabatan: $$C(5,3) = \\frac{5!}{3! \\times 2!} = \\frac{120}{6 \\times 2} = 10 \\text{ pilihan}$$' }
    ],
    kesimpulanQ: 'Kapan memakai permutasi, kapan kombinasi, dan bagaimana hubungan keduanya?',
    individu: {
      code: 'I2', title: 'Jus Campur Kantin',
      context: 'Kantin memiliki 6 jenis buah: apel (A), jeruk (J), mangga (M), melon (L), nanas (N), dan pepaya (P). Satu jus campur dibuat dari 2 buah yang berbeda.',
      items: [
        { id: '1', verb: 'Sajikan', ind: 1, q: 'Tulis semua jus campur 2 buah yang mungkin dengan memakai huruf singkatan. Ada berapa?' },
        { id: '2', verb: 'Tebak dulu', ind: 2, q: 'Tanpa menghitung, apakah banyak jus campur 4 buah lebih banyak, lebih sedikit, atau sama dengan banyak jus campur 2 buah? Mengapa?' },
        { id: '3', verb: 'Jelaskan dua cara', ind: 3, q: 'Sari menghitung (6 × 5) : 2. Tunjukkan bahwa hasil Sari sama dengan hasil daftarmu. Mengapa Sari membagi dengan 2?' },
        { id: '4', verb: 'Periksa', ind: 4, q: 'Rudi berkata, "Minuman 2 lapis, dengan lapisan bawah dan atas dari buah yang berbeda, juga ada 15 macam." Apakah Rudi benar? Jelaskan.' },
        { id: '5', verb: 'Simpulkan', ind: 5, q: 'Hitung banyak jus campur 4 buah, lalu lengkapi kalimat: "Memilih 4 buah dari 6 sama banyaknya dengan memilih ... buah dari 6, karena ..."' }
      ]
    },
    refleksi: [
      'Bagaimana caramu memutuskan memakai permutasi atau kombinasi? Tuliskan langkahmu.',
      'Jelaskan dengan kata-katamu mengapa banyak susunan dibagi $r!$ untuk mendapatkan banyak kelompok.',
      'Bagian mana yang paling menantang hari ini, dan mengapa?',
      'Fitur KOMBINARA mana yang paling membantumu selama dua pertemuan ini?'
    ],
    kuis: [
      { q: 'Banyak cara memilih 2 siswa dari 7 siswa untuk piket adalah ...', opts: ['14', '21', '42', '49'], materi: 'Kombinasi', level: 'Mudah' },
      { q: 'Situasi yang diselesaikan dengan kombinasi adalah ...', opts: ['Menyusun nomor antrean', 'Memilih 3 buku dari 10 buku untuk dipinjam', 'Memilih Ketua dan Wakil', 'Membuat PIN 4 angka berbeda'], materi: 'Membedakan permutasi dan kombinasi', level: 'Mudah' },
      { q: 'Nilai $C(8,5)$ adalah ...', opts: ['40', '56', '336', '6.720'], materi: 'Kombinasi', level: 'Sedang' },
      { q: 'Sepuluh orang saling berjabat tangan tepat satu kali. Banyak jabat tangan adalah ...', opts: ['45', '50', '90', '100'], materi: 'Kombinasi', level: 'Sedang' },
      { q: 'Dika berkata, "Memilih 7 dari 9 siswa pasti lebih banyak caranya daripada memilih 2 dari 9 siswa." Pernyataan yang benar adalah ...', opts: ['Benar, karena 7 > 2', 'Salah; keduanya 36 karena memilih 7 yang ikut sama dengan memilih 2 yang tidak ikut', 'Salah, memilih 2 lebih banyak caranya', 'Tidak dapat ditentukan'], materi: 'Penalaran', level: 'Sulit' }
    ],
    tantangan: ['T3'],
    next: 'Post-test dilaksanakan pada pertemuan berikutnya.'
  }
};
window.ROLES = ['Pencatat', 'Pemeriksa', 'Penyaji', 'Pengatur Waktu'];
window.ROLE_DESC = {
  'Pencatat': 'Menulis jawaban dan mencatat hasil diskusi kelompok.',
  'Pemeriksa': 'Mengecek apakah terdapat jawaban yang dobel atau terlewat.',
  'Penyaji': 'Mempresentasikan hasil diskusi kelompok.',
  'Pengatur Waktu': 'Menjaga target waktu setiap langkah dalam diskusi kelompok.'
};
