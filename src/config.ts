const env = import.meta.env;

export const config = {
  prayerApi: env.VITE_PRAYER_API_BASE ?? 'https://api.myquran.com/v3',
  defaultLokasiId: env.VITE_DEFAULT_LOKASI_ID ?? '58a2fc6ed39fd083f55d4182bf88826d',
  defaultLokasiNama: env.VITE_DEFAULT_LOKASI_NAMA ?? 'KOTA JAKARTA',
};

export const SEED_VERSION = 1;

// Menu Masjid disembunyikan sementara; ubah ke true untuk menampilkannya lagi
export const TAMPILKAN_MASJID: boolean = false;

// Repo tempat APK dan installer desktop diterbitkan lewat GitHub Releases
export const REPO_RILIS = 'PaulAkarsanaDevara/Ibadahku';
