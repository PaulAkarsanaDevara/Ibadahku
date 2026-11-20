# Ibadahku

Aplikasi web (PWA) jadwal sholat, Al-Qur'an, dan hadis. Offline-first — data Qur'an dan hadis disimpan di IndexedDB, jadwal sholat di-cache per bulan.

## Fitur

### Jadwal Sholat
- Deteksi lokasi via GPS, fallback pilih kab/kota manual
- 5 waktu sholat + imsak, countdown ke waktu berikutnya
- Tabel jadwal bulanan
- Notifikasi pengingat tiap waktu sholat (service worker)
- Arah kiblat (compass + perhitungan bearing ke Ka'bah)

### Al-Qur'an
- 114 surah dengan nama Arab, latin, arti, jumlah ayat, tempat turun
- Reader: teks Arab, transliterasi latin, terjemahan Indonesia, tafsir
- Audio murottal per ayat dengan autoplay ayat berikutnya
- Last read otomatis tersimpan, bookmark ayat
- Pencarian ayat berdasarkan terjemahan
- Pengaturan tampilan: ukuran font Arab, tampil/sembunyi latin & terjemahan

### Hadis
- Kitab hadis 9 imam (Bukhari, Muslim, Abu Dawud, Tirmidzi, Nasa'i, Ibnu Majah, Ahmad, Darimi, Malik)
- List hadis per kitab dengan lazy load
- Detail hadis: teks Arab + terjemahan + nomor
- Pencarian keyword dalam kitab, bookmark hadis

### Umum
- Dashboard: waktu sholat berikutnya, lanjut baca, hadis harian
- Halaman bookmark gabungan (ayat + hadis)
- Dark mode
- Installable PWA, jalan penuh tanpa internet setelah seeding awal

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite |
| State management | Redux Toolkit + RTK Query |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| Local storage | IndexedDB (via `idb`) |
| List performance | `@tanstack/react-virtual` |
| PWA | `vite-plugin-pwa` (Workbox) |
| Date/time | `date-fns`, `date-fns-tz` |

## Sumber Data

| Modul | Sumber | Mode |
|---|---|---|
| Jadwal sholat | [api.myquran.com](https://api.myquran.com) v3 — data Kemenag Bimas Islam | Fetch + cache per bulan |
| Jadwal sholat (alternatif global) | [api.aladhan.com](https://api.aladhan.com) | Fetch by koordinat |
| Al-Qur'an (teks, latin, terjemah, tafsir) | [equran.id/apidev](https://equran.id/apidev) | Seed sekali ke IndexedDB |
| Audio murottal | URL audio dari equran.id | Streaming |
| Hadis | [gadingnst/hadith-api](https://github.com/gadingnst/hadith-api) (MIT, 9 kitab, teks asal tafsirq.com) | Diunduh per kitab ke IndexedDB saat user meminta |

Data Qur'an dan hadis **tidak** di-fetch tiap buka aplikasi. JSON statis di `public/data/` dibaca lalu dimasukkan ke IndexedDB, dan setelah itu pembacaan murni dari lokal. Qur'an di-seed saat onboarding. Hadis totalnya ± 70 MB, jadi tiap kitab diunduh sendiri saat user mengetuk "Unduh kitab" di halaman kitab tersebut. Jalankan `npm run seed:hadis` untuk menyiapkan file hadisnya.

## Struktur Project

```
ibadahku/
├─ public/
│  ├─ data/
│  │  ├─ surah.json           # metadata 114 surah
│  │  ├─ ayat/                # per surah: 1.json … 114.json
│  │  ├─ tafsir/              # per surah: 1.json … 114.json
│  │  ├─ kitab-hadis.json     # metadata kitab
│  │  └─ hadis/               # per kitab: bukhari.json, muslim.json, …
│  ├─ audio/adzan.mp3
│  ├─ icons/
│  └─ manifest.webmanifest
├─ src/
│  ├─ app/
│  │  ├─ store.ts
│  │  ├─ rootReducer.ts
│  │  └─ hooks.ts             # useAppDispatch, useAppSelector
│  ├─ features/
│  │  ├─ prayer/
│  │  │  ├─ prayerSlice.ts
│  │  │  ├─ prayerApi.ts
│  │  │  ├─ PrayerPage.tsx
│  │  │  ├─ CountdownCard.tsx
│  │  │  └─ MonthlyTable.tsx
│  │  ├─ quran/
│  │  │  ├─ quranSlice.ts
│  │  │  ├─ SurahListPage.tsx
│  │  │  ├─ ReaderPage.tsx
│  │  │  ├─ AyahItem.tsx
│  │  │  ├─ AudioPlayer.tsx
│  │  │  └─ TafsirSheet.tsx
│  │  ├─ hadith/
│  │  │  ├─ hadithSlice.ts
│  │  │  ├─ KitabListPage.tsx
│  │  │  ├─ HadithListPage.tsx
│  │  │  └─ HadithDetailPage.tsx
│  │  ├─ qibla/
│  │  │  ├─ QiblaPage.tsx
│  │  │  └─ useCompass.ts
│  │  ├─ bookmark/
│  │  │  ├─ bookmarkSlice.ts
│  │  │  └─ BookmarkPage.tsx
│  │  └─ setting/
│  │     ├─ settingSlice.ts
│  │     ├─ SettingPage.tsx
│  │     └─ LocationPicker.tsx
│  ├─ db/
│  │  ├─ idb.ts               # wrapper openDB + schema
│  │  ├─ seed.ts              # seeding JSON → IndexedDB
│  │  └─ queries.ts           # helper get/put per store
│  ├─ services/
│  │  ├─ geo.ts               # geolocation + reverse geocode
│  │  ├─ notification.ts      # schedule notif waktu sholat
│  │  └─ http.ts              # fetch wrapper + error handling
│  ├─ components/
│  │  ├─ Layout.tsx
│  │  ├─ BottomNav.tsx
│  │  ├─ Loader.tsx
│  │  ├─ EmptyState.tsx
│  │  └─ ErrorBoundary.tsx
│  ├─ pages/
│  │  ├─ HomePage.tsx
│  │  └─ OnboardingPage.tsx
│  ├─ utils/
│  │  ├─ time.ts              # parse & format waktu sholat
│  │  ├─ hijri.ts             # konversi tanggal hijriah
│  │  └─ bearing.ts           # perhitungan arah kiblat
│  ├─ types/
│  │  └─ index.ts
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css
├─ .env.example
├─ tailwind.config.js
├─ tsconfig.json
├─ vite.config.ts
└─ package.json
```

## Skema IndexedDB

Database: `ibadahku-db`, version `1`

| Object Store | Key | Index | Isi |
|---|---|---|---|
| `surah` | `id` | — | `{ id, nama, namaLatin, arti, jumlahAyat, tempatTurun, deskripsi }` |
| `ayat` | `id` | `surahId` | `{ id, surahId, nomorAyat, teksArab, teksLatin, terjemahan, audioUrl }` |
| `tafsir` | `[surahId, ayat]` | `surahId` | `{ surahId, ayat, teks }` |
| `kitabHadis` | `id` | — | `{ id, nama, jumlah }` |
| `hadis` | `id` | `kitabId`, `nomor` | `{ id, kitabId, nomor, arab, indo }` |
| `bookmark` | `id` (auto) | `tipe`, `createdAt` | `{ id, tipe: 'ayat' \| 'hadis', refId, label, catatan, createdAt }` |
| `lastRead` | `id` (fixed: `'current'`) | — | `{ id, surahId, nomorAyat, updatedAt }` |
| `jadwalCache` | `[lokasiId, bulan]` | — | `{ lokasiId, bulan, data, fetchedAt }` |
| `setting` | `key` | — | key-value preferensi aplikasi |

Isi `setting`:

```ts
{
  lokasiId: string;              // id kab/kota myquran
  lokasiNama: string;
  koordinat: { lat: number; lng: number } | null;
  metodeHitung: 'kemenag' | 'mwl' | 'isna';
  fontSizeArab: number;          // 20–48
  showLatin: boolean;
  showTerjemah: boolean;
  tema: 'light' | 'dark' | 'system';
  qariId: string;
  notifAktif: {
    imsak: boolean;
    subuh: boolean;
    dzuhur: boolean;
    ashar: boolean;
    maghrib: boolean;
    isya: boolean;
  };
  seedVersion: number;           // untuk invalidasi seeding saat dataset diupdate
}
```

## Routing

| Path | Halaman |
|---|---|
| `/` | Home / dashboard |
| `/onboarding` | Seeding data + izin lokasi (first run) |
| `/sholat` | Jadwal hari ini + bulanan |
| `/quran` | List surah |
| `/quran/:surahId` | Reader (query `?ayat=` untuk lompat ke ayat) |
| `/hadis` | List kitab |
| `/hadis/:kitabId` | List hadis per kitab |
| `/hadis/:kitabId/:nomor` | Detail hadis |
| `/kiblat` | Arah kiblat |
| `/bookmark` | Bookmark gabungan |
| `/setting` | Pengaturan |

## Setup

Prasyarat: Node.js 20+, npm 10+

```bash
# clone & install
git clone <repo-url> ibadahku
cd ibadahku
npm install

# siapkan env
cp .env.example .env

# generate dataset Qur'an & hadis ke public/data/
npm run seed:fetch

# jalankan dev server
npm run dev
```

Buka `http://localhost:5173`.

### Environment Variables

`.env.example`

```env
VITE_PRAYER_API_BASE=https://api.myquran.com/v3
VITE_PRAYER_API_FALLBACK=https://api.aladhan.com/v1
VITE_QURAN_API_BASE=https://equran.id/api/v2
VITE_DEFAULT_LOKASI_ID=58a2fc6ed39fd083f55d4182bf88826d
VITE_DEFAULT_LOKASI_NAMA=KOTA JAKARTA
VITE_TIMEZONE=Asia/Jakarta
VITE_APP_NAME=Ibadahku
```

`VITE_DEFAULT_LOKASI_ID` dipakai kalau user menolak izin lokasi dan belum memilih kota.

## Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server Vite |
| `npm run build` | Build production ke `dist/` |
| `npm run preview` | Preview hasil build (test PWA & service worker) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run seed:fetch` | Ambil data Qur'an & hadis, tulis ke `public/data/` |
| `npm run seed:hadis` | Ambil data hadis saja |
| `npm run format` | Prettier |

> `seed:fetch` hanya dijalankan saat development untuk menyiapkan dataset statis. Jangan dijalankan di runtime browser.

## Catatan Implementasi

**Seeding data.** Dijalankan di `OnboardingPage` dengan progress bar. Baca JSON dari `public/data/` secara bertahap (per surah / per kitab), bukan sekaligus, supaya tidak memblokir main thread. Simpan `seedVersion` di store `setting`; kalau versi di kode lebih besar dari yang tersimpan, seed ulang.

**Reader Qur'an.** Surah terpanjang (Al-Baqarah) punya 286 ayat — gunakan virtualized list. Posisi scroll disimpan dengan debounce ~800 ms ke store `lastRead`.

**Notifikasi.** Web Notification tidak punya scheduler native yang reliable. Pendekatan: hitung timestamp tiap waktu sholat dari jadwal hari ini, simpan di service worker, pakai kombinasi `setTimeout` saat tab aktif + re-check saat service worker bangun. Re-schedule tiap tengah malam atau setiap kali aplikasi dibuka. Untuk pengingat yang benar-benar reliable, perlu dibungkus jadi aplikasi native (Capacitor) di fase lanjut.

**Cache jadwal sholat.** Key `[lokasiId, bulan]`. Saat buka aplikasi, cek apakah cache bulan berjalan masih ada. Kalau offline dan cache tidak ada, tampilkan empty state dengan tombol retry — jangan tampilkan jadwal dari bulan lama tanpa penanda.

**Arah kiblat.** Koordinat Ka'bah `21.4225, 39.8262`. Hitung bearing dari koordinat user, lalu offset dengan `DeviceOrientationEvent.alpha`. iOS butuh `DeviceOrientationEvent.requestPermission()` yang hanya bisa dipanggil dari user gesture.

**Font Arab.** Pakai web font yang mendukung harakat dan tanda waqaf dengan baik (LPMQ Isep Misbah, Scheherazade New, atau Amiri). Subset font agar bundle tidak membengkak.

## Roadmap

- [ ] Setup project, routing, layout, bottom nav, dark mode
- [ ] Modul jadwal sholat + countdown + tabel bulanan
- [ ] Script `seed:fetch` + seeding ke IndexedDB
- [ ] List surah + reader + last read
- [ ] Audio murottal + autoplay
- [ ] Tafsir per ayat
- [x] Modul hadis (kitab, list, detail, search)
- [ ] Bookmark gabungan + halaman setting
- [ ] Arah kiblat
- [ ] PWA manifest + service worker + notifikasi waktu sholat
- [ ] Polish: skeleton loading, empty state, error handling offline, install prompt

### Fase lanjut (opsional)

- [ ] Backend untuk auth + sync bookmark & last read antar device
- [ ] Doa harian & dzikir pagi/sore
- [ ] Target & tracking tilawah harian
- [ ] Bungkus jadi APK via Capacitor untuk notifikasi adzan yang reliable
- [ ] Widget hadis harian untuk home screen

## Lisensi

MIT

Teks Al-Qur'an dan hadis beserta terjemahannya berasal dari sumber pihak ketiga. Mohon merujuk ke ketentuan masing-masing penyedia data sebelum digunakan secara komersial.
