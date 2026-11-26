import type { Doa } from '@/types';

// Di luar doa.json karena berkas itu ditulis ulang oleh seed:doa
export const doaTambahan: Doa[] = [
  {
    id: 1001,
    grup: 'Doa Terkait Masjid',
    nama: 'Doa Pergi ke Masjid',
    arab: 'اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا وَفِي لِسَانِي نُورًا وَاجْعَلْ فِي سَمْعِي نُورًا وَاجْعَلْ فِي بَصَرِي نُورًا وَاجْعَلْ مِنْ خَلْفِي نُورًا وَمِنْ أَمَامِي نُورًا وَاجْعَلْ مِنْ فَوْقِي نُورًا وَمِنْ تَحْتِي نُورًا اللَّهُمَّ أَعْطِنِي نُورًا',
    latin:
      "Allahummaj'al fii qalbii nuuran, wa fii lisaanii nuuran, waj'al fii sam'ii nuuran, waj'al fii basharii nuuran, waj'al min khalfii nuuran wa min amaamii nuuran, waj'al min fauqii nuuran wa min tahtii nuuran, allahumma a'thinii nuuran.",
    indo: 'Ya Allah, jadikanlah cahaya di hatiku dan di lisanku, cahaya di pendengaranku dan di penglihatanku, cahaya dari belakangku dan dari depanku, cahaya dari atasku dan dari bawahku. Ya Allah, berilah aku cahaya.',
    tentang:
      'HR. Muslim, nomor 1280 pada menu Hadis aplikasi. Dalam riwayat ini Nabi membacanya saat keluar menuju sholat.',
    tag: ['masjid', 'sholat', 'cahaya'],
  },
  {
    id: 1002,
    grup: 'Doa Terkait Masjid',
    nama: 'Doa Masuk Masjid',
    arab: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allahummaftah lii abwaaba rahmatika.',
    indo: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
    tentang: 'HR. Muslim, nomor 1165 pada menu Hadis aplikasi.',
    tag: ['masjid', 'masuk'],
  },
  {
    id: 1003,
    grup: 'Doa Terkait Masjid',
    nama: 'Doa Keluar Masjid',
    arab: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: "Allahumma innii as'aluka min fadhlika.",
    indo: 'Ya Allah, sesungguhnya aku memohon kepada-Mu sebagian dari karunia-Mu.',
    tentang: 'HR. Muslim, nomor 1165 pada menu Hadis aplikasi.',
    tag: ['masjid', 'keluar'],
  },
  {
    id: 1004,
    grup: 'Istighfar Dan Taubat',
    nama: 'Sayyidul Istighfar',
    arab: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin:
      "Allahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa ana 'abduka, wa ana 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu'u laka bini'matika 'alayya, wa abuu'u laka bidzanbii, faghfir lii, fa innahu laa yaghfirudz dzunuuba illaa anta.",
    indo: 'Ya Allah, Engkau Tuhanku, tidak ada tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku, karena tidak ada yang mengampuni dosa selain Engkau.',
    tentang:
      'HR. Al-Bukhari, nomor 5831 pada menu Hadis aplikasi. Siapa membacanya dengan yakin di siang hari lalu wafat sebelum sore, atau di malam hari lalu wafat sebelum pagi, ia termasuk penghuni surga.',
    tag: ['istighfar', 'taubat', 'pagi', 'petang'],
  },
  {
    id: 1005,
    grup: 'Doa Terkait Puasa',
    nama: 'Niat Puasa Ramadhan',
    arab: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هذِهِ السَّنَةِ لِلهِ تَعَالَى',
    latin:
      "Nawaitu shauma ghadin 'an adaa'i fardhi syahri ramadhaana haadzihis sanati lillaahi ta'aalaa.",
    indo: "Aku berniat puasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Dibaca pada malam hari sebelum fajar. Sumber teks: https://nu.or.id/ramadhan/ini-lafal-niat-puasa-ramadhan-kBG5x',
    tag: ['niat', 'puasa', 'ramadhan'],
  },
  {
    id: 1006,
    grup: 'Doa Terkait Puasa',
    nama: 'Niat Puasa Senin',
    arab: 'نَوَيْتُ صَوْمَ يَوْمِ الِاثْنَيْنِ لِلّٰهِ تَعَالَى',
    latin: "Nawaitu shauma yaumil itsnaini lillaahi ta'aalaa.",
    indo: "Aku berniat puasa hari Senin karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/nasional/niat-puasa-senin-kamis-beserta-keutamaannya-ItYtJ',
    tag: ['niat', 'puasa', 'senin'],
  },
  {
    id: 1007,
    grup: 'Doa Terkait Puasa',
    nama: 'Niat Puasa Kamis',
    arab: 'نَوَيْتُ صَوْمَ يَوْمِ الخَمِيْسِ لِلّٰهِ تَعَالَى',
    latin: "Nawaitu shauma yaumil khamiisi lillaahi ta'aalaa.",
    indo: "Aku berniat puasa hari Kamis karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/nasional/niat-puasa-senin-kamis-beserta-keutamaannya-ItYtJ',
    tag: ['niat', 'puasa', 'kamis'],
  },
  {
    id: 1008,
    grup: 'Doa Terkait Puasa',
    nama: 'Niat Puasa Ayyamul Bidh',
    arab: 'نَوَيْتُ صَوْمَ أَيَّامِ الْبِيْضِ لِلّٰهِ تَعَالَى',
    latin: "Nawaitu shauma ayyaamil biidhi lillaahi ta'aalaa.",
    indo: "Aku berniat puasa Ayyamul Bidh karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/puasa/tata-cara-puasa-ayyamul-bidl-hukum-keutamaaan-dan-niat-sarao',
    tag: ['niat', 'puasa', 'ayyamul bidh'],
  },
  {
    id: 1009,
    grup: 'Doa Terkait Puasa',
    nama: "Niat Puasa Tasu'a",
    arab: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ سُنَّةِ التَاسُوعَاء لِلهِ تَعَالَى',
    latin: "Nawaitu shauma ghadin 'an adaa'i sunnatit taasuu'aa'i lillaahi ta'aalaa.",
    indo: "Aku berniat puasa sunnah Tasu'a esok hari karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/syariah/lafal-niat-puasa-tasua-9-muharram-dan-asyura-10-muharam-p0Irz',
    tag: ['niat', 'puasa', 'muharram'],
  },
  {
    id: 1010,
    grup: 'Doa Terkait Puasa',
    nama: 'Niat Puasa Asyura',
    arab: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ سُنَّةِ عَاشُورَاء لِلهِ تَعَالَى',
    latin: "Nawaitu shauma ghadin 'an adaa'i sunnati 'aasyuuraa'a lillaahi ta'aalaa.",
    indo: "Aku berniat puasa sunnah Asyura esok hari karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/syariah/lafal-niat-puasa-tasua-9-muharram-dan-asyura-10-muharam-p0Irz',
    tag: ['niat', 'puasa', 'muharram'],
  },
  {
    id: 1011,
    grup: 'Doa Terkait Zakat',
    nama: 'Niat Zakat Fitrah untuk Diri Sendiri',
    arab: 'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِيْ فَرْضًا لِلهِ تَعَالَى',
    latin: "Nawaitu an ukhrija zakaatal fithri 'an nafsii fardhan lillaahi ta'aalaa.",
    indo: "Aku berniat mengeluarkan zakat fitrah untuk diriku sendiri, fardhu karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/doa/lafal-lafal-niat-zakat-fitrah-B0NGg',
    tag: ['niat', 'zakat', 'fitrah'],
  },
  {
    id: 1012,
    grup: 'Doa Terkait Zakat',
    nama: 'Niat Zakat Fitrah untuk Diri dan Keluarga',
    arab: 'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّيْ وَعَنْ جَمِيْعِ مَا يَلْزَمُنِيْ نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلهِ تَعَالَى',
    latin:
      "Nawaitu an ukhrija zakaatal fithri 'annii wa 'an jamii'i maa yalzamunii nafaqaatuhum syar'an fardhan lillaahi ta'aalaa.",
    indo: "Aku berniat mengeluarkan zakat fitrah untuk diriku dan seluruh orang yang nafkahnya menjadi tanggunganku menurut syariat, fardhu karena Allah Ta'ala.",
    tentang:
      'Lafal ini rumusan ulama, bukan lafal dari hadis. Niat tempatnya di hati; melafalkannya untuk membantu memantapkan niat. Sumber teks: https://nu.or.id/doa/lafal-lafal-niat-zakat-fitrah-B0NGg',
    tag: ['niat', 'zakat', 'fitrah', 'keluarga'],
  },
  {
    id: 1013,
    grup: 'Doa Terkait Zakat',
    nama: 'Doa Menerima Zakat (dari Hadis)',
    arab: 'اللَّهُمَّ صَلِّ عَلَى آلِ فُلَانٍ',
    latin: "Allahumma shalli 'alaa aali fulaan.",
    indo: 'Ya Allah, limpahkanlah rahmat kepada keluarga fulan.',
    tentang:
      'HR. Al-Bukhari, nomor 1402 pada menu Hadis aplikasi. Kata "fulan" diganti dengan nama pemberi zakat.',
    tag: ['zakat', 'sedekah', 'amil'],
  },
  {
    id: 1014,
    grup: 'Doa Terkait Zakat',
    nama: 'Doa Menerima Zakat Fitrah',
    arab: 'طَهَّرَ اللهُ قَلْبَكَ فِي قُلُوْبِ الأَبْرَارِ وَزَكَّى عَمَلَكَ فِي عَمَلِ الأَخْيَارِ وَصَلَّى عَلَى رُوْحِكَ فِي أَرْوَاحِ الشُّهَدَاءِ',
    latin:
      "Thahharallaahu qalbaka fii quluubil abraar, wa zakkaa 'amalaka fii 'amalil akhyaar, wa shallaa 'alaa ruuhika fii arwaahisy syuhadaa'.",
    indo: 'Semoga Allah menyucikan hatimu bersama hati orang-orang yang berbakti, membersihkan amalmu bersama amal orang-orang pilihan, dan merahmati ruhmu bersama ruh para syuhada.',
    tentang:
      'Lafal anjuran Syekh Nawawi Banten, bukan lafal dari hadis. Sumber teks: https://nu.or.id/doa/doa-menerima-zakat-fitrah-L105f',
    tag: ['zakat', 'fitrah', 'amil'],
  },
  {
    id: 1015,
    grup: 'Doa Jenazah',
    nama: 'Doa Sholat Jenazah (Takbir Ketiga)',
    arab: 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ وَأَكْرِمْ نُزُلَهُ وَوَسِّعْ مُدْخَلَهُ وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ وَنَقِّهِ مِنْ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنْ الدَّنَسِ وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ وَزَوْجًا خَيْرًا مِنْ زَوْجِهِ وَأَدْخِلْهُ الْجَنَّةَ وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ أَوْ مِنْ عَذَابِ النَّارِ',
    latin:
      "Allahummaghfir lahu warhamhu wa 'aafihi wa'fu 'anhu, wa akrim nuzulahu, wa wassi' mudkhalahu, waghsilhu bil maa'i wats tsalji wal barad, wa naqqihi minal khathaayaa kamaa naqqaitats tsaubal abyadha minad danas, wa abdilhu daaran khairan min daarihi, wa ahlan khairan min ahlihi, wa zaujan khairan min zaujihi, wa adkhilhul jannata wa a'idzhu min 'adzaabil qabri au min 'adzaabin naar.",
    indo: 'Ya Allah, ampunilah dia, rahmatilah dia, selamatkanlah dia dan maafkanlah dia. Muliakan tempat singgahnya dan lapangkan tempat masuknya. Basuhlah dia dengan air, salju, dan embun. Bersihkan dia dari kesalahan sebagaimana Engkau membersihkan kain putih dari kotoran. Gantikan baginya rumah yang lebih baik dari rumahnya, keluarga yang lebih baik dari keluarganya, dan pasangan yang lebih baik dari pasangannya. Masukkan dia ke surga dan lindungi dia dari azab kubur atau azab neraka.',
    tentang:
      'HR. Muslim, nomor 1600 pada menu Hadis aplikasi. Urutan sholat jenazah empat takbir: setelah takbir pertama membaca Al-Fatihah, takbir kedua sholawat, takbir ketiga doa untuk jenazah, takbir keempat doa penutup lalu salam. Untuk jenazah perempuan, kata ganti "hu" diganti "haa".',
    tag: ['jenazah', 'sholat', 'mayit'],
  },
  {
    id: 1016,
    grup: 'Doa Jenazah',
    nama: 'Doa Sholat Jenazah untuk yang Hidup dan yang Wafat',
    arab: 'اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَأُنْثَانَا وَشَاهِدِنَا وَغَائِبِنَا اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِيمَانِ وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِسْلَامِ اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تُضِلَّنَا بَعْدَهُ',
    latin:
      "Allahummaghfir lihayyinaa wa mayyitinaa, wa shaghiirinaa wa kabiirinaa, wa dzakarinaa wa untsaanaa, wa syaahidinaa wa ghaa'ibinaa. Allahumma man ahyaitahu minnaa fa ahyihi 'alal iimaan, wa man tawaffaitahu minnaa fa tawaffahu 'alal islaam. Allahumma laa tahrimnaa ajrahu wa laa tudhillanaa ba'dahu.",
    indo: 'Ya Allah, ampunilah yang masih hidup dan yang telah wafat di antara kami, yang kecil dan yang besar, laki-laki dan perempuan, yang hadir dan yang tidak hadir. Ya Allah, siapa yang Engkau hidupkan di antara kami, hidupkanlah di atas iman, dan siapa yang Engkau wafatkan, wafatkanlah di atas Islam. Ya Allah, jangan halangi kami dari pahalanya dan jangan sesatkan kami sepeninggalnya.',
    tentang:
      'HR. Abu Dawud, nomor 2786 pada menu Hadis aplikasi. Kalimat terakhirnya lazim dibaca setelah takbir keempat. Urutan sholat jenazah empat takbir: setelah takbir pertama membaca Al-Fatihah, takbir kedua sholawat, takbir ketiga doa untuk jenazah, takbir keempat doa penutup lalu salam. Untuk jenazah perempuan, kata ganti "hu" diganti "haa".',
    tag: ['jenazah', 'sholat', 'mayit'],
  },
  {
    id: 1017,
    grup: 'Doa Sebelum dan Sesudah Tidur',
    nama: 'Adab Saat Mimpi Buruk',
    arab: 'الرُّؤْيَا مِنْ اللَّهِ وَالْحُلْمُ مِنْ الشَّيْطَانِ فَإِذَا حَلَمَ أَحَدُكُمْ حُلْمًا يَكْرَهُهُ فَلْيَنْفُثْ عَنْ يَسَارِهِ ثَلَاثًا وَلْيَتَعَوَّذْ بِاللَّهِ مِنْ شَرِّهَا فَإِنَّهَا لَنْ تَضُرَّهُ',
    latin: '',
    indo: 'Mimpi yang baik datang dari Allah dan mimpi buruk dari setan. Bila bermimpi sesuatu yang tidak disukai, meniuplah ke kiri tiga kali dan berlindunglah kepada Allah dari keburukannya, maka mimpi itu tidak akan membahayakan.',
    tentang:
      "HR. Muslim, nomor 4195 pada menu Hadis aplikasi. Teks Arab di atas adalah sabda Nabi tentang adabnya, bukan lafal doa khusus. Berlindung dapat dengan membaca ta'awudz.",
    tag: ['mimpi', 'tidur', 'setan'],
  },
  {
    id: 1018,
    grup: 'Doa Sebelum dan Sesudah Tidur',
    nama: 'Adab Saat Mimpi Baik',
    arab: 'إِذَا رَأَى أَحَدُكُمْ رُؤْيَا يُحِبُّهَا فَإِنَّمَا هِيَ مِنْ اللَّهِ فَلْيَحْمَدْ اللَّهَ عَلَيْهَا وَلْيُحَدِّثْ بِهَا',
    latin: '',
    indo: 'Bila salah seorang dari kalian bermimpi yang ia sukai, itu datang dari Allah. Hendaklah ia memuji Allah atasnya dan menceritakannya.',
    tentang:
      'HR. Al-Bukhari, nomor 6470 pada menu Hadis aplikasi. Teks Arab di atas adalah sabda Nabi tentang adabnya. Memuji Allah dapat dengan mengucapkan alhamdulillah.',
    tag: ['mimpi', 'tidur', 'syukur'],
  },
  {
    id: 1019,
    grup: 'Adab Saat Mendengar Suara Hewan',
    nama: 'Saat Mendengar Kokok Ayam dan Ringkikan Keledai',
    arab: 'إِذَا سَمِعْتُمْ صِيَاحَ الدِّيَكَةِ فَاسْأَلُوا اللَّهَ مِنْ فَضْلِهِ فَإِنَّهَا رَأَتْ مَلَكًا وَإِذَا سَمِعْتُمْ نَهِيقَ الْحِمَارِ فَتَعَوَّذُوا بِاللَّهِ مِنْ الشَّيْطَانِ فَإِنَّهُ رَأَى شَيْطَانًا',
    latin: '',
    indo: 'Bila kalian mendengar kokok ayam, mohonlah karunia Allah, karena ia melihat malaikat. Bila kalian mendengar ringkikan keledai, berlindunglah kepada Allah dari setan, karena ia melihat setan.',
    tentang:
      'HR. Al-Bukhari, nomor 3058 pada menu Hadis aplikasi. Hadis ini memerintahkan memohon dan berlindung tanpa menetapkan lafal tertentu.',
    tag: ['ayam', 'keledai', 'hewan'],
  },
  {
    id: 1020,
    grup: 'Adab Saat Mendengar Suara Hewan',
    nama: 'Saat Mendengar Lolongan Anjing di Malam Hari',
    arab: 'إِذَا سَمِعْتُمْ نُبَاحَ الْكِلَابِ وَنَهِيقَ الْحُمُرِ بِاللَّيْلِ فَتَعَوَّذُوا بِاللَّهِ فَإِنَّهُنَّ يَرَيْنَ مَا لَا تَرَوْنَ',
    latin: '',
    indo: 'Bila kalian mendengar lolongan anjing dan ringkikan keledai pada malam hari, berlindunglah kepada Allah, karena mereka melihat apa yang tidak kalian lihat.',
    tentang:
      'HR. Abu Dawud, nomor 4439 pada menu Hadis aplikasi. Hadis ini tidak menetapkan lafal tertentu.',
    tag: ['anjing', 'malam', 'hewan'],
  },
  {
    id: 1021,
    grup: 'Doa Berpakaian',
    nama: 'Doa Bercermin',
    arab: 'اَللّٰهُمَّ كَمَا حَسَّنْتَ خَلْقِيْ فَحَسِّنْ خُلُقِيْ',
    latin: 'Allahumma kamaa hassanta khalqii fahassin khuluqii.',
    indo: 'Ya Allah, sebagaimana Engkau telah memperindah rupaku, maka perindahlah akhlakku.',
    tentang:
      'NU Online merujuk kitab Al-Adzkar karya Imam An-Nawawi. Kekuatan riwayat yang mengaitkan doa ini dengan bercermin belum kami pastikan. Sumber teks: https://quran.nu.or.id/doa/doa-keseharian/doa-bercermin',
    tag: ['cermin', 'akhlak'],
  },
  {
    id: 1022,
    grup: "Doa Terkait Al-Qur'an",
    nama: "Doa Khatam Al-Qur'an (Bagian Pembuka)",
    arab: 'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً',
    latin: "Allahummarhamnii bil qur'aan, waj'alhu lii imaaman wa nuuran wa hudan wa rahmah.",
    indo: "Ya Allah, rahmatilah aku dengan Al-Qur'an, dan jadikanlah ia bagiku pemimpin, cahaya, petunjuk, dan rahmat.",
    tentang:
      "Ini kalimat pembuka dari doa yang lebih panjang. Menurut sumbernya, tidak ada riwayat yang mengajarkan doa khusus khatam Al-Qur'an. Sumber teks dan lanjutannya: https://www.detik.com/hikmah/doa-dan-hadits/d-7975623/doa-khotmil-quran-setelah-mengkhatamkan-al-quran-versi-panjang-dan-pendek",
    tag: ['khatam', 'quran'],
  },
];
