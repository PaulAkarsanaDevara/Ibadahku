import type { ItemDzikir } from '@/types';

// Disusun untuk proyek ini dari hadis-hadis yang masyhur. Teks Qur'an (Ayat Kursi, Al-Ikhlas,
// Al-Falaq, An-Nas) diambil dari data equran.id yang sudah dipakai aplikasi.
export const DZIKIR_SETELAH_SHOLAT: ItemDzikir[] = [
  {
    judul: 'Istighfar',
    ulang: 3,
    sumber: 'HR. Muslim',
    arab: 'أَسْتَغْفِرُ اللّٰهَ',
    latin: 'Astaghfirullaah.',
    arti: 'Aku memohon ampun kepada Allah.',
  },
  {
    judul: 'Memohon keselamatan',
    ulang: 1,
    sumber: 'HR. Muslim',
    arab: 'اللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    latin: 'Allaahumma antas salaam, wa minkas salaam, tabaarakta yaa dzal jalaali wal ikraam.',
    arti: 'Ya Allah, Engkau Maha Selamat dan dari-Mu keselamatan. Maha Suci Engkau, wahai Pemilik keagungan dan kemuliaan.',
  },
  {
    judul: 'Tauhid dan pengakuan atas kekuasaan Allah',
    ulang: 1,
    sumber: 'HR. Bukhari dan Muslim',
    arab: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ. اللّٰهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai'in qadiir. Allaahumma laa maani'a limaa a'thaita, wa laa mu'thiya limaa mana'ta, wa laa yanfa'u dzal jaddi minkal jaddu.",
    arti: 'Tidak ada sembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu. Ya Allah, tidak ada yang dapat menahan apa yang Engkau berikan, tidak ada yang dapat memberi apa yang Engkau tahan, dan tidak bermanfaat kekayaan atau kedudukan bagi pemiliknya di sisi-Mu, kecuali amal salehnya.',
  },
  {
    judul: 'Tasbih',
    ulang: 33,
    sumber: 'HR. Muslim',
    arab: 'سُبْحَانَ اللّٰهِ',
    latin: 'Subhaanallaah.',
    arti: 'Maha Suci Allah.',
  },
  {
    judul: 'Tahmid',
    ulang: 33,
    sumber: 'HR. Muslim',
    arab: 'الْحَمْدُ لِلّٰهِ',
    latin: 'Alhamdulillaah.',
    arti: 'Segala puji bagi Allah.',
  },
  {
    judul: 'Takbir',
    ulang: 33,
    sumber: 'HR. Muslim',
    arab: 'اللّٰهُ أَكْبَرُ',
    latin: 'Allaahu akbar.',
    arti: 'Allah Maha Besar.',
  },
  {
    judul: 'Tahlil penggenap seratus',
    ulang: 1,
    sumber: 'HR. Muslim',
    catatan:
      'Dibaca sekali setelah tasbih, tahmid, dan takbir masing-masing 33 kali, sehingga genap seratus.',
    arab: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai'in qadiir.",
    arti: 'Tidak ada sembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.',
  },
  {
    judul: 'Ayat Kursi',
    ulang: 1,
    sumber: 'QS. Al-Baqarah: 255. HR. An-Nasa’i dalam ‘Amalul Yaum wal Lailah',
    arab: 'اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ  لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ',
    latin:
      "Allāhu lā ilāha illā huw(a), al-ḥayyul-qayyūm(u), lā ta'khużuhū sinatuw wa lā naum(un), lahū mā fis-samāwāti wa mā fil-arḍ(i), man żal-lażī yasyfa‘u ‘indahū illā bi'iżnih(ī), ya‘lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai'im min ‘ilmihī illā bimā syā'(a), wasi‘a kursiyyuhus-samāwāti wal-arḍ(a), wa lā ya'ūduhū ḥifẓuhumā, wa huwal-‘aliyyul-‘aẓīm(u).",
    arti: 'Allah, tidak ada tuhan selain Dia, Yang Maha Hidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak (pula) oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka. Mereka tidak mengetahui sesuatu apa pun dari ilmu-Nya, kecuali apa yang Dia kehendaki. Kursi-Nya (ilmu dan kekuasaan-Nya) meliputi langit dan bumi. Dia tidak merasa berat memelihara keduanya. Dialah yang Maha Tinggi lagi Maha Agung.',
  },
  {
    judul: 'Al-Ikhlas, Al-Falaq, dan An-Nas',
    ulang: 1,
    sumber: 'HR. Abu Dawud, At-Tirmidzi, dan An-Nasa’i',
    catatan:
      'Dibaca sekali setelah tiap sholat fardhu. Setelah Subuh dan Maghrib dianjurkan tiga kali.',
    ayat: [
      {
        judul: 'Surah Al-Ikhlas',
        arab: 'قُلْ هُوَ اللّٰهُ اَحَدٌۚ اَللّٰهُ الصَّمَدُۚ لَمْ يَلِدْ وَلَمْ يُوْلَدْۙ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ ࣖ',
        latin:
          'Qul huwallāhu aḥad(un). Allāhuṣ-ṣamad(u). Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad(un).',
        arti: 'Katakanlah (Nabi Muhammad), “Dialah Allah Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan serta tidak ada sesuatu pun yang setara dengan-Nya.”',
      },
      {
        judul: 'Surah Al-Falaq',
        arab: 'قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِۙ مِنْ شَرِّ مَا خَلَقَۙ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ وَمِنْ شَرِّ النَّفّٰثٰتِ فِى الْعُقَدِۙ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ ࣖ',
        latin:
          'Qul a‘ūżu birabbil-falaq(i). Min syarri mā khalaq(a). Wa min syarri gāsiqin iżā waqab(a). Wa min syarrin-naffāṡāti fil-‘uqad(i). Wa min syarri ḥāsidin iżā ḥasad(a).',
        arti: 'Katakanlah (Nabi Muhammad), “Aku berlindung kepada Tuhan yang (menjaga) fajar (subuh) dari kejahatan (makhluk yang) Dia ciptakan, dari kejahatan malam apabila telah gelap gulita, dari kejahatan perempuan-perempuan (penyihir) yang meniup pada buhul-buhul (talinya), dan dari kejahatan orang yang dengki apabila dia dengki.”',
      },
      {
        judul: 'Surah An-Nas',
        arab: 'قُلْ اَعُوْذُ بِرَبِّ النَّاسِۙ مَلِكِ النَّاسِۙ اِلٰهِ النَّاسِۙ مِنْ شَرِّ الْوَسْوَاسِ ەۙ الْخَنَّاسِۖ الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِۙ مِنَ الْجِنَّةِ وَالنَّاسِ ࣖ ',
        latin:
          'Qul a‘ūżu birabbin-nās(i). Malikin-nās(i). Ilāhin-nās(i). Min syarril-waswāsil-khannās(i). Allażī yuwaswisu fī ṣudūrin-nās(i). Minal jinnati wan-nās(i).',
        arti: 'Katakanlah (Nabi Muhammad), “Aku berlindung kepada Tuhan manusia, raja manusia, sembahan manusia dari kejahatan (setan) pembisik yang bersembunyi yang membisikkan (kejahatan) ke dalam dada manusia, dari (golongan) jin dan manusia.”',
      },
    ],
    arab: '',
    latin: 'Tiga surah pendek',
    arti: 'Al-Ikhlas, Al-Falaq, dan An-Nas',
  },
  {
    judul: 'Memohon pertolongan untuk berdzikir dan beribadah',
    ulang: 1,
    sumber: 'HR. Abu Dawud dan An-Nasa’i',
    arab: 'اللّٰهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    latin: "Allaahumma a'innii 'alaa dzikrika wa syukrika wa husni 'ibaadatika.",
    arti: 'Ya Allah, bantulah aku untuk berdzikir kepada-Mu, bersyukur kepada-Mu, dan beribadah kepada-Mu dengan baik.',
  },
];
