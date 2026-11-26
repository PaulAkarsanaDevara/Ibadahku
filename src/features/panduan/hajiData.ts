import type { Langkah, Panduan } from './panduanData';

const TALBIYAH: Langkah = {
  teks: 'Memperbanyak talbiyah. Laki-laki mengeraskan suara, perempuan cukup lirih.',
  arab: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  latin:
    'Labbaikallahumma labbaik, labbaika la syarika laka labbaik. Innal hamda wan ni’mata laka wal mulk, la syarika lak.',
  arti: 'Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Tiada sekutu bagi-Mu, aku penuhi panggilan-Mu. Sungguh segala puji, nikmat, dan kerajaan hanyalah milik-Mu, tiada sekutu bagi-Mu.',
};

const PERSIAPAN_IHRAM: Langkah = {
  teks: 'Sebelum ihram: mandi, memotong kuku, merapikan rambut, dan memakai wewangian di badan (sunnah, dilakukan sebelum niat). Laki-laki memakai dua helai kain tanpa jahitan; perempuan memakai pakaian yang menutup aurat dengan wajah dan telapak tangan terbuka. Lalu sholat sunnah ihram dua rakaat bila bukan waktu terlarang.',
};

export const PANDUAN_HAJI: Panduan[] = [
  {
    id: 'umrah',
    judul: 'Tata cara umrah',
    ringkas: 'Ihram, thawaf, sa’i, dan tahallul, berurutan.',
    pengantar:
      'Rukun umrah menurut mazhab Syafi’i: ihram (niat), thawaf, sa’i, mencukur atau memotong rambut, dan tertib. Yang wajib: ihram dari miqat dan menjauhi larangan ihram.',
    bagian: [
      {
        judul: 'Ihram dari miqat',
        langkah: [
          PERSIAPAN_IHRAM,
          {
            teks: 'Berniat umrah di miqat atau sebelum melewatinya. Sejak niat ini larangan ihram berlaku.',
            arab: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
            latin: 'Labbaikallahumma ’umratan',
            arti: 'Aku penuhi panggilan-Mu ya Allah untuk berumrah.',
          },
          TALBIYAH,
        ],
      },
      {
        judul: 'Thawaf',
        langkah: [
          {
            teks: 'Dalam keadaan suci dan menutup aurat, mulai dari garis sejajar Hajar Aswad dengan Ka’bah di sebelah kiri. Menyentuh atau mencium Hajar Aswad bila memungkinkan; bila ramai cukup memberi isyarat. Jangan memaksakan diri atau menyakiti orang lain.',
            arab: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ',
            latin: 'Bismillahi wallahu akbar',
            arti: 'Dengan nama Allah, dan Allah Maha Besar.',
          },
          {
            teks: 'Mengelilingi Ka’bah tujuh putaran di luar Hijr Ismail. Tidak ada bacaan wajib; boleh berdzikir, berdoa, atau membaca Al-Qur’an. Laki-laki membuka bahu kanan (idhthiba’) dan berjalan cepat dengan langkah pendek pada tiga putaran pertama.',
          },
          {
            teks: 'Antara Rukun Yamani dan Hajar Aswad, membaca doa berikut.',
            arab: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
            latin:
              'Rabbana atina fid dunya hasanah, wa fil akhirati hasanah, wa qina ’adzaban nar.',
            arti: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka. (QS. Al-Baqarah: 201)',
          },
          {
            teks: 'Setelah tujuh putaran, sholat sunnah dua rakaat di belakang Maqam Ibrahim atau di tempat lain di Masjidil Haram. Disunnahkan membaca Al-Kafirun lalu Al-Ikhlas.',
          },
          {
            teks: 'Minum air zamzam sambil berdoa. Doa berikut dinukil dari Ibnu Abbas.',
            arab: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ',
            latin:
              'Allahumma inni as’aluka ’ilman nafi’an, wa rizqan wasi’an, wa syifa’an min kulli da’.',
            arti: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas, dan kesembuhan dari segala penyakit.',
          },
        ],
      },
      {
        judul: 'Sa’i antara Shafa dan Marwah',
        langkah: [
          {
            teks: 'Menuju bukit Shafa. Saat mendekatinya pertama kali, membaca ayat berikut.',
            arab: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
            latin: 'Innash shafa wal marwata min sya’a’irillah',
            arti: 'Sesungguhnya Shafa dan Marwah termasuk syiar Allah. (QS. Al-Baqarah: 158)',
          },
          {
            teks: 'Di Shafa menghadap Ka’bah, bertakbir, membaca dzikir berikut, lalu berdoa. Diulang tiga kali, dan dilakukan juga di Marwah.',
            arab: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
            latin:
              'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa ’ala kulli syai’in qadir. La ilaha illallahu wahdah, anjaza wa’dah, wa nashara ’abdah, wa hazamal ahzaba wahdah.',
            arti: 'Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji, dan Dia Maha Kuasa atas segala sesuatu. Tiada tuhan selain Allah semata. Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan golongan-golongan musuh sendirian.',
          },
          {
            teks: 'Berjalan tujuh kali: Shafa ke Marwah dihitung satu, Marwah ke Shafa dihitung dua, dan berakhir di Marwah. Laki-laki berlari kecil di antara dua lampu hijau.',
          },
        ],
      },
      {
        judul: 'Tahallul',
        langkah: [
          {
            teks: 'Mencukur atau memotong rambut, minimal tiga helai. Laki-laki lebih utama mencukur habis; perempuan memotong ujung rambut seruas jari. Umrah selesai dan larangan ihram berakhir.',
          },
        ],
      },
    ],
    catatan: [
      'Perempuan yang sedang haid boleh berihram dan bertalbiyah, tetapi menunda thawaf sampai suci. Sa’i dikerjakan setelah thawaf.',
      'Ikuti arahan pembimbing ibadah dan petugas di lapangan.',
    ],
  },
  {
    id: 'haji',
    judul: 'Tata cara haji',
    ringkas: 'Urutan haji tamattu’ dari 8 sampai 13 Dzulhijjah.',
    pengantar:
      'Panduan ini memakai haji tamattu’, yang umum dipakai jamaah Indonesia: umrah dulu pada bulan haji, tahallul, lalu berihram lagi untuk haji. Rukun haji menurut mazhab Syafi’i: ihram, wukuf di Arafah, thawaf ifadhah, sa’i, mencukur atau memotong rambut, dan tertib pada sebagian besarnya. Rukun tidak bisa diganti dengan dam.',
    bagian: [
      {
        judul: '8 Dzulhijjah (Tarwiyah)',
        langkah: [
          PERSIAPAN_IHRAM,
          {
            teks: 'Berniat haji dari tempat menginap di Makkah.',
            arab: 'لَبَّيْكَ اللَّهُمَّ حَجًّا',
            latin: 'Labbaikallahumma hajjan',
            arti: 'Aku penuhi panggilan-Mu ya Allah untuk berhaji.',
          },
          TALBIYAH,
          {
            teks: 'Menuju Mina dan bermalam di sana (sunnah). Sebagian rombongan diberangkatkan langsung ke Arafah sesuai pengaturan petugas.',
          },
        ],
      },
      {
        judul: '9 Dzulhijjah (Arafah)',
        langkah: [
          {
            teks: 'Wukuf di Arafah. Waktunya sejak matahari tergelincir sampai terbit fajar 10 Dzulhijjah; hadir sesaat dalam rentang itu sudah sah. Pastikan berada di dalam batas Arafah. Dzuhur dan Ashar dijamak.',
          },
          {
            teks: 'Memperbanyak doa, dzikir, dan istighfar sampai matahari terbenam.',
            arab: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
            latin:
              'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa ’ala kulli syai’in qadir.',
            arti: 'Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji, dan Dia Maha Kuasa atas segala sesuatu.',
          },
          {
            teks: 'Setelah matahari terbenam menuju Muzdalifah, menjamak Maghrib dan Isya, lalu bermalam sampai lewat tengah malam (wajib). Boleh mengambil kerikil untuk melontar di sini.',
          },
        ],
      },
      {
        judul: '10 Dzulhijjah (Idul Adha)',
        langkah: [
          {
            teks: 'Melontar Jumrah Aqabah dengan tujuh kerikil, satu per satu, sambil bertakbir.',
            arab: 'اللَّهُ أَكْبَرُ',
            latin: 'Allahu akbar',
            arti: 'Allah Maha Besar.',
          },
          { teks: 'Menyembelih hadyu (dam tamattu’), umumnya diurus lewat lembaga resmi.' },
          {
            teks: 'Mencukur atau memotong rambut.',
          },
          {
            teks: 'Thawaf ifadhah tujuh putaran, lalu sa’i haji. Boleh dikerjakan pada hari-hari sesudahnya.',
          },
          {
            teks: 'Setelah dua dari tiga amalan (melontar Aqabah, bercukur, thawaf ifadhah) terjadi tahallul awal: larangan ihram gugur kecuali hubungan suami istri, akad nikah, dan yang mengarah ke sana. Setelah ketiganya selesai terjadi tahallul tsani dan semua larangan gugur.',
          },
        ],
      },
      {
        judul: '11 sampai 13 Dzulhijjah (Tasyrik)',
        langkah: [
          { teks: 'Bermalam di Mina (wajib).' },
          {
            teks: 'Setiap hari setelah matahari tergelincir, melontar tiga jumrah berurutan: Ula, Wustha, lalu Aqabah, masing-masing tujuh kerikil. Disunnahkan berdoa setelah Ula dan Wustha.',
          },
          {
            teks: 'Nafar awal: meninggalkan Mina pada 12 Dzulhijjah sebelum matahari terbenam. Nafar tsani: tinggal sampai 13 Dzulhijjah dan melontar lagi.',
          },
        ],
      },
      {
        judul: 'Sebelum meninggalkan Makkah',
        langkah: [
          {
            teks: 'Thawaf wada’ (perpisahan) tanpa sa’i. Perempuan yang sedang haid atau nifas tidak wajib mengerjakannya.',
          },
        ],
      },
    ],
    catatan: [
      'Wajib haji: ihram dari miqat, bermalam di Muzdalifah dan Mina, melontar jumrah, menjauhi larangan ihram, dan thawaf wada’. Meninggalkannya tidak membatalkan haji, tetapi ada dam dan bisa berdosa bila tanpa uzur.',
      'Jadwal pergerakan, waktu melontar, dan keringanan bagi lansia atau yang sakit diatur petugas haji. Ikuti arahan mereka dan pembimbing ibadah.',
    ],
  },
  {
    id: 'ihram',
    judul: 'Miqat, larangan ihram, dan dam',
    ringkas: 'Batas mulai ihram, yang dilarang, dan dendanya.',
    pengantar:
      'Miqat adalah batas tempat mulai berihram bagi yang hendak haji atau umrah. Melewatinya tanpa ihram mewajibkan kembali atau membayar dam.',
    bagian: [
      {
        judul: 'Miqat',
        langkah: [
          { teks: 'Dzulhulaifah (Bir Ali): dari arah Madinah.' },
          { teks: 'Juhfah, kini di sekitar Rabigh: dari arah Syam dan Mesir.' },
          { teks: 'Qarnul Manazil (As-Sail): dari arah Najd.' },
          { teks: 'Yalamlam: dari arah Yaman.' },
          { teks: 'Dzatu ’Irq: dari arah Irak.' },
          {
            teks: 'Jamaah Indonesia yang terbang langsung ke Jeddah umumnya berniat di pesawat saat sejajar miqat. Sebagian ulama, termasuk fatwa MUI, membolehkan berniat di bandara Jeddah. Ikuti ketetapan pembimbing.',
          },
        ],
      },
      {
        judul: 'Larangan saat ihram',
        langkah: [
          { teks: 'Laki-laki: memakai pakaian berjahit yang membentuk tubuh dan menutup kepala.' },
          { teks: 'Perempuan: menutup wajah (cadar) dan memakai sarung tangan.' },
          { teks: 'Memakai wewangian dan minyak rambut.' },
          { teks: 'Mencabut atau memotong rambut dan kuku.' },
          { teks: 'Berburu atau membunuh hewan buruan darat.' },
          { teks: 'Melakukan akad nikah, baik menikah maupun menikahkan.' },
          { teks: 'Berhubungan suami istri dan bercumbu.' },
          {
            teks: 'Memotong pohon atau tanaman di tanah haram, yang juga berlaku bagi orang yang tidak berihram.',
          },
        ],
      },
      {
        judul: 'Dam dan fidyah',
        langkah: [
          {
            teks: 'Memotong rambut atau kuku (tiga atau lebih), memakai wewangian, atau memakai pakaian terlarang: pilih salah satu, menyembelih seekor kambing, berpuasa tiga hari, atau memberi makan enam orang miskin.',
          },
          {
            teks: 'Haji tamattu’ atau meninggalkan wajib haji: menyembelih seekor kambing. Bila tidak mampu, berpuasa sepuluh hari, tiga hari pada masa haji dan tujuh hari setelah pulang. Rincian untuk meninggalkan wajib haji perlu ditanyakan kepada pembimbing.',
          },
          {
            teks: 'Hubungan suami istri sebelum tahallul awal merusak haji: wajib menyembelih unta, tetap menyelesaikan haji, dan mengulanginya di tahun berikut.',
          },
          {
            teks: 'Membunuh hewan buruan: mengganti dengan hewan yang sebanding atau nilainya. Akad nikah saat ihram tidak sah, tanpa dam.',
          },
        ],
      },
    ],
    catatan: [
      'Pelanggaran karena lupa atau tidak tahu memiliki rincian hukum tersendiri. Tanyakan kepada pembimbing sebelum membayar dam.',
    ],
  },
];
