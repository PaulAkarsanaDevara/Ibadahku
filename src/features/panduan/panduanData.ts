import { PANDUAN_HAJI } from './hajiData';

/** Murottal yang sudah ada di aplikasi, diputar lewat pemutar Qur'an. */
export interface AudioSurah {
  surahId: number;
  namaSurah: string;
  jumlahAyat: number;
}

export const AL_FATIHAH: AudioSurah = { surahId: 1, namaSurah: 'Al-Fatihah', jumlahAyat: 7 };

export interface Langkah {
  teks: string;
  arab?: string;
  latin?: string;
  arti?: string;
  audio?: AudioSurah;
  /** Tautan ke halaman lain di aplikasi */
  tautan?: string;
}

export interface BagianPanduan {
  judul?: string;
  langkah: Langkah[];
}

export interface Panduan {
  id: string;
  judul: string;
  ringkas: string;
  pengantar?: string;
  bagian: BagianPanduan[];
  catatan?: string[];
}

export const CATATAN_MAZHAB =
  'Panduan ini mengikuti pendapat yang umum di Indonesia (mazhab Syafi’i). Mazhab lain bisa berbeda dalam rincian. Untuk kasus khusus, tanyakan kepada ustadz atau ulama setempat.';

const SALAM: Langkah = {
  teks: 'Menoleh ke kanan, lalu ke kiri, sambil mengucap salam.',
  arab: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
  latin: 'Assalamu’alaikum wa rahmatullah',
  arti: 'Semoga keselamatan dan rahmat Allah tercurah kepada kalian.',
};

const SHALAWAT: Langkah = {
  teks: 'Membaca shalawat Ibrahimiyah.',
  arab: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
  latin:
    'Allahumma shalli ’ala Muhammad wa ’ala ali Muhammad, kama shallaita ’ala Ibrahim wa ’ala ali Ibrahim, wa barik ’ala Muhammad wa ’ala ali Muhammad, kama barakta ’ala Ibrahim wa ’ala ali Ibrahim, fil ’alamina innaka hamidum majid.',
  arti: 'Ya Allah, limpahkanlah rahmat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim, di seluruh alam. Sungguh Engkau Maha Terpuji lagi Maha Mulia.',
};

const TASYAHUD: Langkah = {
  teks: 'Duduk tasyahud, membaca tasyahud (at-tahiyyat).',
  arab: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  latin:
    'At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. Assalamu ’alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. Assalamu ’alaina wa ’ala ’ibadillahish shalihin. Asyhadu alla ilaha illallah, wa asyhadu anna Muhammadan rasulullah.',
  arti: 'Segala penghormatan, keberkahan, shalawat, dan kebaikan hanya milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu, wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi bahwa tiada tuhan selain Allah, dan aku bersaksi bahwa Muhammad adalah utusan Allah.',
};

export const PANDUAN: Panduan[] = [
  {
    id: 'wudhu',
    judul: 'Tata cara wudhu',
    ringkas: 'Urutan wudhu dari niat sampai doa sesudahnya.',
    pengantar:
      'Wudhu menghilangkan hadas kecil dan menjadi syarat sah sholat, thawaf, dan menyentuh mushaf. Gunakan air suci yang mensucikan.',
    bagian: [
      {
        langkah: [
          {
            teks: 'Berniat dalam hati ketika mulai membasuh wajah. Melafalkan niat boleh sebagai pembantu, tetapi yang wajib adalah niat di hati.',
            arab: 'نَوَيْتُ الْوُضُوءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلَّهِ تَعَالَى',
            latin: 'Nawaitul wudhu’a liraf’il hadatsil ashghari fardhan lillahi ta’ala.',
            arti: 'Aku berniat wudhu untuk menghilangkan hadas kecil, fardhu karena Allah Ta’ala.',
          },
          {
            teks: 'Membaca basmalah, lalu membasuh kedua telapak tangan sampai pergelangan (sunnah).',
            arab: 'بِسْمِ اللَّهِ',
            latin: 'Bismillah',
          },
          { teks: 'Berkumur dan menghirup air ke hidung, lalu mengeluarkannya (sunnah).' },
          {
            teks: 'Membasuh seluruh wajah, dari tempat tumbuh rambut kepala sampai bawah dagu, dan dari telinga ke telinga. (Rukun)',
          },
          { teks: 'Membasuh kedua tangan sampai siku, kanan dulu lalu kiri. (Rukun)' },
          {
            teks: 'Mengusap sebagian kepala. (Rukun) Disunnahkan mengusap seluruh kepala, lalu mengusap kedua telinga.',
          },
          {
            teks: 'Membasuh kedua kaki sampai mata kaki, kanan dulu lalu kiri, termasuk sela-sela jari. (Rukun)',
          },
          {
            teks: 'Semua rukun dilakukan berurutan (tertib). Basuhan sunnah diulang tiga kali.',
          },
          {
            teks: 'Berdoa sesudah wudhu.',
            arab: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
            latin:
              'Asyhadu alla ilaha illallahu wahdahu la syarika lah, wa asyhadu anna Muhammadan ’abduhu wa rasuluh.',
            arti: 'Aku bersaksi bahwa tiada tuhan selain Allah semata, tiada sekutu bagi-Nya, dan aku bersaksi bahwa Muhammad adalah hamba dan utusan-Nya.',
          },
        ],
      },
    ],
    catatan: [
      'Hal yang membatalkan wudhu: keluar sesuatu dari qubul atau dubur, tidur nyenyak yang tidak tetap duduknya, hilang akal (pingsan, mabuk), dan bersentuhan kulit dengan lawan jenis yang bukan mahram (menurut mazhab Syafi’i; mazhab lain berbeda).',
      'Jangan boros air walaupun berwudhu di dekat sungai.',
    ],
  },
  {
    id: 'tayamum',
    judul: 'Tata cara tayamum',
    ringkas: 'Pengganti wudhu atau mandi saat tidak ada air atau tidak bisa memakainya.',
    pengantar:
      'Tayamum dilakukan bila tidak ada air setelah dicari, atau bila memakai air membahayakan (misalnya sakit). Gunakan debu atau tanah yang suci.',
    bagian: [
      {
        langkah: [
          {
            teks: 'Berniat dalam hati saat memukulkan tangan ke debu.',
            arab: 'نَوَيْتُ التَّيَمُّمَ لِاسْتِبَاحَةِ فَرْضِ الصَّلَاةِ لِلَّهِ تَعَالَى',
            latin: 'Nawaitut tayammuma listibahati fardhish shalati lillahi ta’ala.',
            arti: 'Aku berniat tayamum agar boleh melaksanakan sholat fardhu karena Allah Ta’ala.',
          },
          {
            teks: 'Memukulkan kedua telapak tangan ke debu yang suci pada tanah, dinding, atau batu.',
          },
          { teks: 'Mengusap wajah dengan kedua telapak tangan.' },
          {
            teks: 'Memukulkan lagi kedua telapak tangan ke debu, lalu mengusap kedua tangan sampai siku.',
          },
        ],
      },
    ],
    catatan: [
      'Satu kali tayamum untuk satu sholat fardhu (menurut mazhab Syafi’i). Sholat sunnah boleh dilakukan sebanyak yang diinginkan.',
      'Tayamum batal oleh hal yang membatalkan wudhu, dan juga bila air ditemukan sebelum sholat dimulai.',
    ],
  },
  {
    id: 'mandi-wajib',
    judul: 'Tata cara mandi wajib',
    ringkas: 'Mandi untuk menghilangkan hadas besar.',
    pengantar:
      'Mandi wajib (junub) dilakukan setelah keluar mani, setelah berhubungan suami istri, setelah haid dan nifas selesai, serta setelah melahirkan.',
    bagian: [
      {
        langkah: [
          {
            teks: 'Berniat dalam hati ketika air pertama mengenai tubuh.',
            arab: 'نَوَيْتُ الْغُسْلَ لِرَفْعِ الْحَدَثِ الْأَكْبَرِ فَرْضًا لِلَّهِ تَعَالَى',
            latin: 'Nawaitul ghusla liraf’il hadatsil akbari fardhan lillahi ta’ala.',
            arti: 'Aku berniat mandi untuk menghilangkan hadas besar, fardhu karena Allah Ta’ala.',
          },
          {
            teks: 'Meratakan air ke seluruh tubuh, termasuk kulit kepala, rambut, dan lipatan tubuh. (Rukun)',
          },
        ],
      },
      {
        judul: 'Yang disunnahkan',
        langkah: [
          { teks: 'Membaca basmalah dan mencuci kedua tangan.' },
          { teks: 'Membersihkan kotoran dan kemaluan lebih dulu.' },
          { teks: 'Berwudhu seperti wudhu untuk sholat.' },
          {
            teks: 'Mengguyur kepala tiga kali, lalu menyiram tubuh sisi kanan, kemudian sisi kiri.',
          },
          { teks: 'Menggosok badan dan mendahulukan bagian kanan.' },
        ],
      },
    ],
    catatan: [
      'Selama masih berhadas besar, tidak boleh sholat, thawaf, memegang mushaf, atau berdiam di masjid.',
    ],
  },
  {
    id: 'sholat',
    judul: 'Tata cara sholat fardhu',
    ringkas: 'Gerakan dan bacaan sholat dari takbir sampai salam.',
    pengantar:
      'Dasarnya hadis Nabi: "Sholatlah sebagaimana kalian melihat aku sholat" (HR. Bukhari). Pastikan sudah suci, menutup aurat, menghadap kiblat, dan masuk waktu sholat. Niat cukup di hati sambil takbiratul ihram.',
    bagian: [
      {
        judul: 'Rakaat pertama',
        langkah: [
          {
            teks: 'Berdiri tegak bila mampu. Takbiratul ihram sambil berniat; angkat kedua tangan sejajar bahu atau telinga, lalu letakkan di dada atau di atas pusar.',
            arab: 'اللَّهُ أَكْبَرُ',
            latin: 'Allahu akbar',
            arti: 'Allah Maha Besar.',
          },
          {
            teks: 'Membaca doa iftitah (sunnah).',
            arab: 'وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ',
            latin:
              'Wajjahtu wajhiya lilladzi fatharas samawati wal ardha hanifan musliman wa ma ana minal musyrikin. Inna shalati wa nusuki wa mahyaya wa mamati lillahi rabbil ’alamin. La syarika lah, wa bidzalika umirtu wa ana minal muslimin.',
            arti: 'Aku hadapkan wajahku kepada Allah yang menciptakan langit dan bumi dengan lurus dan berserah diri, dan aku bukan termasuk orang musyrik. Sesungguhnya sholatku, ibadahku, hidupku, dan matiku hanyalah untuk Allah, Tuhan semesta alam. Tiada sekutu bagi-Nya. Demikianlah aku diperintahkan, dan aku termasuk orang yang berserah diri.',
          },
          {
            teks: 'Membaca ta’awudz (sunnah).',
            arab: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
            latin: 'A’udzu billahi minasy syaithanir rajim',
            arti: 'Aku berlindung kepada Allah dari godaan setan yang terkutuk.',
          },
          {
            teks: 'Membaca Surah Al-Fatihah. Wajib di setiap rakaat, termasuk basmalah sebagai ayat pertamanya (menurut mazhab Syafi’i). Teks lengkapnya ada di halaman Qur’an surah 1.',
            audio: AL_FATIHAH,
            tautan: '/quran/1',
          },
          {
            teks: 'Mengucap “amin”, lalu membaca satu surah atau beberapa ayat Al-Qur’an (sunnah di dua rakaat pertama).',
          },
          {
            teks: 'Ruku’: takbir sambil membungkuk, punggung rata, tangan di lutut, tuma’ninah (tenang sejenak).',
            arab: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
            latin: 'Subhana rabbiyal ’azhimi wa bihamdih (3 kali)',
            arti: 'Maha Suci Tuhanku Yang Maha Agung, dan dengan memuji-Nya.',
          },
          {
            teks: 'I’tidal: bangkit berdiri tegak sambil mengangkat tangan, tuma’ninah.',
            arab: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
            latin: 'Sami’allahu liman hamidah',
            arti: 'Allah mendengar orang yang memuji-Nya.',
          },
          {
            teks: 'Setelah tegak, membaca:',
            arab: 'رَبَّنَا لَكَ الْحَمْدُ مِلْءُ السَّمَاوَاتِ وَمِلْءُ الْأَرْضِ وَمِلْءُ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ',
            latin:
              'Rabbana lakal hamdu mil’us samawati wa mil’ul ardhi wa mil’u ma syi’ta min syai’in ba’du.',
            arti: 'Wahai Tuhan kami, bagi-Mu segala puji sepenuh langit, sepenuh bumi, dan sepenuh apa yang Engkau kehendaki sesudahnya.',
          },
          {
            teks: 'Sujud pertama: takbir sambil turun. Tujuh anggota menempel ke lantai: dahi (beserta hidung), dua telapak tangan, dua lutut, dan ujung jari dua kaki. Tuma’ninah.',
            arab: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
            latin: 'Subhana rabbiyal a’la wa bihamdih (3 kali)',
            arti: 'Maha Suci Tuhanku Yang Maha Tinggi, dan dengan memuji-Nya.',
          },
          {
            teks: 'Duduk di antara dua sujud sambil takbir, tuma’ninah.',
            arab: 'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي',
            latin:
              'Rabbighfirli warhamni wajburni warfa’ni warzuqni wahdini wa ’afini wa’fu ’anni.',
            arti: 'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, tinggikanlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku.',
          },
          { teks: 'Sujud kedua dengan bacaan dan cara yang sama seperti sujud pertama.' },
        ],
      },
      {
        judul: 'Rakaat kedua',
        langkah: [
          {
            teks: 'Bangkit sambil takbir untuk rakaat kedua. Ulangi dari Al-Fatihah (tanpa iftitah) sampai dua sujud.',
          },
          {
            teks: 'Pada sholat dua rakaat (Subuh), setelah sujud kedua duduk tasyahud akhir dengan bacaan berikut.',
          },
          TASYAHUD,
          SHALAWAT,
          {
            teks: 'Berdoa memohon perlindungan dan kebaikan (sunnah), lalu salam.',
            arab: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ وَمِنْ عَذَابِ الْقَبْرِ وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
            latin:
              'Allahumma inni a’udzu bika min ’adzabi jahannam, wa min ’adzabil qabri, wa min fitnatil mahya wal mamat, wa min syarri fitnatil masihid dajjal.',
            arti: 'Ya Allah, aku berlindung kepada-Mu dari azab Jahannam, azab kubur, fitnah hidup dan mati, dan keburukan fitnah Dajjal.',
          },
          SALAM,
        ],
      },
      {
        judul: 'Sholat tiga dan empat rakaat',
        langkah: [
          {
            teks: 'Maghrib (3 rakaat): di rakaat kedua duduk tasyahud awal (tasyahud saja, shalawat atas Nabi disunnahkan), lalu berdiri untuk rakaat ketiga dan lanjutkan sampai tasyahud akhir dan salam.',
          },
          {
            teks: 'Dzuhur, Ashar, dan Isya (4 rakaat): pola yang sama. Tasyahud awal di rakaat kedua, lalu rakaat ketiga dan keempat (hanya Al-Fatihah), tasyahud akhir, dan salam.',
          },
          {
            teks: 'Pada rakaat pertama dan kedua Subuh, Maghrib, dan Isya, imam disunnahkan mengeraskan bacaan (jahr). Dzuhur dan Ashar dibaca pelan (sirr).',
          },
        ],
      },
    ],
    catatan: [
      'Rukun sholat: niat, takbiratul ihram, berdiri bagi yang mampu, membaca Al-Fatihah, ruku’, i’tidal, sujud, duduk di antara dua sujud, tasyahud akhir, shalawat atas Nabi, salam, dan tertib. Tuma’ninah menyertai gerakan ruku’, i’tidal, sujud, dan duduk di antara dua sujud.',
      'Bila tidak mampu berdiri, boleh sholat sambil duduk. Bila tidak mampu duduk, boleh berbaring. Bila sakit atau bepergian, ada keringanan (jamak dan qashar) yang perlu ditanyakan rinciannya.',
    ],
  },
  {
    id: 'sholat-jenazah',
    judul: 'Tata cara sholat jenazah',
    ringkas: 'Empat takbir tanpa ruku’ dan sujud.',
    pengantar:
      'Sholat jenazah adalah fardhu kifayah: bila sebagian muslim di sekitar sudah mengerjakannya, kewajiban gugur bagi yang lain. Dikerjakan berdiri, tanpa ruku’, sujud, dan tasyahud.',
    bagian: [
      {
        langkah: [
          {
            teks: 'Berniat dalam hati, lalu takbir pertama. Niat untuk jenazah laki-laki dapat dilafalkan seperti berikut. Untuk jenazah perempuan, ganti هَذَا الْمَيِّتِ dengan هَذِهِ الْمَيِّتَةِ.',
            arab: 'أُصَلِّي عَلَى هَذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ كِفَايَةٍ لِلَّهِ تَعَالَى',
            latin: 'Ushalli ’ala hadzal mayyiti arba’a takbiratin fardhal kifayati lillahi ta’ala.',
            arti: 'Aku sholat atas jenazah ini empat takbir, fardhu kifayah karena Allah Ta’ala.',
          },
          {
            teks: 'Setelah takbir pertama, membaca Surah Al-Fatihah.',
            audio: AL_FATIHAH,
            tautan: '/quran/1',
          },
          { teks: 'Takbir kedua, lalu membaca shalawat atas Nabi.' },
          SHALAWAT,
          {
            teks: 'Takbir ketiga, lalu mendoakan jenazah. Bacaan berikut untuk jenazah laki-laki; untuk perempuan, ganti ـهُ dengan ـهَا (lahā, warhamhā, dan seterusnya).',
            arab: 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ',
            latin: 'Allahummaghfir lahu warhamhu wa ’afihi wa’fu ’anhu.',
            arti: 'Ya Allah, ampunilah dia, rahmatilah dia, selamatkanlah dia, dan maafkanlah dia.',
          },
          {
            teks: 'Takbir keempat, lalu berdoa.',
            arab: 'اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تَفْتِنَّا بَعْدَهُ وَاغْفِرْ لَنَا وَلَهُ',
            latin: 'Allahumma la tahrimna ajrahu wa la taftinna ba’dahu waghfir lana wa lahu.',
            arti: 'Ya Allah, janganlah Engkau halangi kami dari pahalanya, janganlah Engkau timpakan fitnah kepada kami sesudahnya, dan ampunilah kami serta dia.',
          },
          SALAM,
        ],
      },
    ],
    catatan: [
      'Jenazah diletakkan di depan, menghadap kiblat. Imam berdiri sejajar kepala jenazah laki-laki atau pinggang jenazah perempuan (menurut mazhab Syafi’i).',
    ],
  },
  {
    id: 'sholat-sunnah',
    judul: 'Sholat sunnah dan jumlah rakaatnya',
    ringkas: 'Rawatib, Dhuha, tahajud, witir, tarawih, dan sholat sunnah lain.',
    pengantar:
      'Tata caranya sama dengan sholat fardhu, hanya niat dan jumlah rakaatnya yang berbeda. Sholat sunnah dikerjakan dua rakaat-dua rakaat dengan salam, kecuali witir yang boleh disambung.',
    bagian: [
      {
        judul: 'Sholat rawatib (mengiringi sholat fardhu)',
        langkah: [
          { teks: 'Subuh: 2 rakaat sebelum fardhu (paling ditekankan).' },
          {
            teks: 'Dzuhur: 2 rakaat sebelum dan 2 rakaat sesudah. Boleh ditambah 2 rakaat lagi sebelum dan sesudah.',
          },
          { teks: 'Ashar: 2 rakaat sebelum (tidak ditekankan).' },
          { teks: 'Maghrib: 2 rakaat sesudah. Boleh ditambah 2 rakaat sebelum.' },
          { teks: 'Isya: 2 rakaat sesudah. Boleh ditambah 2 rakaat sebelum.' },
        ],
      },
      {
        judul: 'Sholat sunnah lain',
        langkah: [
          {
            teks: 'Dhuha: minimal 2 rakaat, umumnya 2 sampai 8 rakaat, waktunya sesudah matahari naik setinggi tombak sampai menjelang Dzuhur.',
          },
          {
            teks: 'Tahajud: setelah tidur malam, paling utama pada sepertiga malam terakhir. Dua rakaat-dua rakaat, tanpa batas jumlah.',
          },
          {
            teks: 'Witir: ganjil, minimal 1 rakaat sampai 11 rakaat. Dikerjakan sesudah Isya sampai sebelum Subuh. Jadikan penutup sholat malam.',
          },
          {
            teks: 'Tarawih: sholat malam di bulan Ramadhan, sesudah Isya. Dikerjakan 8 atau 20 rakaat dua-dua, ditutup witir.',
          },
          { teks: 'Tahiyyatul masjid: 2 rakaat saat masuk masjid sebelum duduk.' },
          { teks: 'Sholat setelah wudhu: 2 rakaat sesudah berwudhu.' },
          { teks: 'Istikharah: 2 rakaat, lalu berdoa memohon petunjuk dalam memilih urusan.' },
        ],
      },
    ],
    catatan: [
      'Jumlah rakaat sebagian sholat sunnah berbeda-beda antarulama dan antarmazhab (misalnya tarawih 8 atau 20). Keduanya punya dasar dan sama-sama diamalkan.',
    ],
  },
];

export const KELOMPOK_PANDUAN = [
  { judul: 'Bersuci dan sholat', daftar: PANDUAN },
  { judul: 'Haji dan umrah', daftar: PANDUAN_HAJI },
];

export function cariPanduan(id: string | undefined) {
  return KELOMPOK_PANDUAN.flatMap((k) => k.daftar).find((p) => p.id === id);
}
