import { useEffect } from 'react';

export const NAMA_SITUS = 'Ibadahku';

export const DESKRIPSI_UMUM =
  "Jadwal sholat, Al-Qur'an digital dengan terjemah dan tafsir, hadis, doa harian, dzikir, tasbih, dan arah kiblat. Gratis dan bisa dipakai tanpa internet.";

export interface Seo {
  title: string;
  description?: string;
  noindex?: boolean;
}

const situs = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '');

function setMeta(selector: string, atribut: 'name' | 'property', kunci: string, isi: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(atribut, kunci);
    document.head.appendChild(el);
  }
  el.content = isi;
}

export function terapkanSeo({ title, description = DESKRIPSI_UMUM, noindex }: Seo) {
  const judul =
    title === NAMA_SITUS
      ? `${NAMA_SITUS}: Jadwal Sholat, Al-Qur'an, Hadis, dan Doa`
      : `${title} | ${NAMA_SITUS}`;
  const url = `${situs ?? window.location.origin}${window.location.pathname}`;

  document.title = judul;
  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
  setMeta('meta[property="og:title"]', 'property', 'og:title', judul);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', url);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', judul);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  let kanonik = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!kanonik) {
    kanonik = document.createElement('link');
    kanonik.rel = 'canonical';
    document.head.appendChild(kanonik);
  }
  kanonik.href = url;
}

export function useSeo(seo: Seo | null) {
  const { title, description, noindex } = seo ?? {};
  useEffect(() => {
    if (title) terapkanSeo({ title, description, noindex });
  }, [title, description, noindex]);
}

export const seoHalaman: Record<string, Seo> = {
  '/': { title: NAMA_SITUS },
  '/sholat': {
    title: 'Jadwal Sholat Hari Ini',
    description:
      'Jadwal sholat hari ini dan sebulan penuh untuk kota di Indonesia: Subuh, Dzuhur, Ashar, Maghrib, Isya, lengkap dengan hitung mundur dan notifikasi adzan.',
  },
  '/kiblat': {
    title: 'Arah Kiblat',
    description: "Cari arah kiblat dari lokasi Anda dengan kompas digital menuju Ka'bah.",
  },
  '/kalender': {
    title: 'Kalender Hijriah',
    description:
      'Kalender Hijriah bulanan dengan hari besar Islam dan jadwal puasa sunnah Senin-Kamis serta Ayyamul Bidh.',
  },
  '/masjid': {
    title: 'Masjid Terdekat',
    description:
      'Temukan masjid dan musholla di sekitar lokasi Anda berdasarkan data OpenStreetMap, lengkap dengan jarak, arah, dan rute.',
    noindex: true,
  },
  '/panduan': {
    title: 'Panduan Wudhu dan Sholat',
    description:
      'Tata cara wudhu, tayamum, mandi wajib, sholat fardhu, sholat jenazah, dan sholat sunnah lengkap dengan bacaan Arab, latin, dan artinya.',
  },
  '/ramadhan': {
    title: 'Jadwal Imsakiyah dan Pelacak Ramadhan',
    description:
      "Jadwal imsakiyah sebulan, catatan puasa dan tarawih, serta perencana khatam Al-Qur'an selama Ramadhan.",
  },
  '/iqra': {
    title: "Belajar Membaca Al-Qur'an dari Dasar",
    description:
      'Belajar huruf hijaiyah, harakat, tanwin, sukun, mad, dan tasydid secara bertahap dengan latihan, bisa dipakai tanpa internet.',
  },
  '/asmaul-husna': {
    title: 'Asmaul Husna 99 Nama Allah',
    description:
      'Daftar 99 Asmaul Husna dengan tulisan Arab, latin, dan arti dalam bahasa Indonesia. Bisa dicari dan dibaca tanpa internet.',
  },
  '/quran': {
    title: "Al-Qur'an Digital 30 Juz",
    description:
      "Baca Al-Qur'an 114 surah dengan teks Arab, latin, terjemah Indonesia, tafsir, dan audio murottal. Cari ayat dan simpan bookmark.",
  },
  '/hadis': {
    title: 'Kumpulan Hadis',
    description:
      "Baca hadis dari sembilan kitab imam: Bukhari, Muslim, Abu Daud, Tirmidzi, Nasa'i, Ibnu Majah, Ahmad, Darimi, dan Malik dengan terjemah Indonesia.",
  },
  '/doa': {
    title: 'Doa Harian',
    description:
      'Kumpulan doa harian dari Hisnul Muslim lengkap dengan teks Arab, latin, dan artinya.',
  },
  '/dzikir': {
    title: 'Dzikir Pagi dan Petang',
    description:
      "Dzikir pagi dan petang Al-Ma'tsurat Sugro dan Kubro dengan teks Arab, latin, dan terjemah.",
  },
  '/tasbih': {
    title: 'Tasbih Digital',
    description: 'Tasbih digital untuk menghitung dzikir, dengan target hitungan dan getar.',
  },
  '/pelacak': { title: 'Pelacak Sholat', noindex: true },
  '/bookmark': { title: 'Bookmark', noindex: true },
  '/setting': { title: 'Setelan', noindex: true },
  '/onboarding': { title: 'Mulai', noindex: true },
  '/lanjut': { title: 'Lanjut Membaca', noindex: true },
};
