# Ibadahku

Aplikasi web (PWA) untuk jadwal sholat, Al-Qur'an, dan hadis. Data Qur'an dan hadis disimpan di perangkat (IndexedDB), jadi setelah diunduh bisa dibaca tanpa internet.

## Fitur

- **Jadwal sholat**: lokasi lewat GPS atau pencarian kab/kota, hitung mundur ke waktu berikutnya, tabel bulanan, dan pengingat notifikasi.
- **Al-Qur'an**: 114 surah dengan teks Arab, latin, terjemahan Indonesia, dan tafsir. Ada audio murottal per ayat (6 qari) dengan putar otomatis dan timer tidur, last read, bookmark, dan pencarian ayat.
- **Hadis**: sembilan kitab imam (Bukhari, Muslim, Abu Daud, Tirmidzi, Nasa'i, Ibnu Majah, Ahmad, Darimi, Malik). Tiap kitab diunduh sekali, lalu bisa dicari, dibaca, dan di-bookmark. Ada hadis harian di beranda.
- **Doa harian**: doa dan dzikir dari Hisnul Muslim beserta doa tambahan bersumber, dikelompokkan per kategori, bisa dicari dan di-bookmark.
- **Dzikir**: pagi dan petang (Al-Ma'tsurat Sugro dan Kubro) serta dzikir setelah sholat, dengan Arab, latin, terjemahan, jumlah bacaan, dan checklist progres.
- **Asmaul Husna**: 99 nama Allah dengan Arab, latin, dan arti, bisa dicari, plus kartu nama harian di beranda. Datanya tertanam di aplikasi sehingga bisa dibuka offline.
- **Tasbih digital**: penghitung dzikir dengan preset (Subhanallah, Alhamdulillah, Allahu Akbar, dan lainnya), target 33/99/100/1000/tanpa batas, getar, dan layar tetap menyala.
- **Arah kiblat**: kompas berbasis sensor perangkat.
- **Kalender Hijriah**: kalender bulanan dengan hari besar, puasa sunnah, dan agenda bulan ini.
- **Masjid terdekat** (menunya sementara disembunyikan): daftar masjid dan musholla di sekitar lokasi dari data OpenStreetMap. Titik kotak sekitar 1 km dikirim ke server Ibadahku lalu diteruskan ke Overpass API hanya setelah user menyetujui di halamannya. Hasil di-cache di Upstash per area.
- **Umum**: dashboard, bookmark gabungan ayat dan hadis, mode terang/gelap/sistem, dan bisa dipasang sebagai aplikasi.

## Teknologi

React 18, TypeScript, Vite, Redux Toolkit (RTK Query), Tailwind CSS 3, React Router 6, `idb`, `@tanstack/react-virtual`, `@loadable/component` (code splitting per halaman), `vite-plugin-pwa` (Workbox), dan `date-fns`.

## Menjalankan di lokal

Prasyarat: Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env
npm run seed:fetch    # unduh data Qur'an dan hadis ke public/data/
npm run dev
```

Buka `http://localhost:5173`. Kalau port itu terpakai, Vite memakai port berikutnya.

Folder `public/data/` tidak ikut Git (± 85 MB), jadi `seed:fetch` wajib dijalankan setelah clone. Untuk salah satunya saja:

```bash
node scripts/seed-fetch.mjs --only=quran
npm run seed:hadis
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server Vite |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build. Service worker dan PWA hanya aktif di mode ini |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pengecekan tipe aplikasi dan service worker |
| `npm run seed:fetch` | Unduh data Qur'an dan hadis |
| `npm run seed:hadis` | Unduh data hadis saja |
| `npm run seed:doa` | Unduh data doa saja |
| `npm run seed:dzikir` | Unduh data dzikir pagi dan petang saja |
| `npm run format` | Prettier |

## Variabel lingkungan

| Variabel | Fungsi |
|---|---|
| `VITE_PRAYER_API_BASE` | Basis API jadwal sholat (myquran v3) |
| `VITE_QURAN_API_BASE` | Basis API Qur'an, dipakai script `seed:fetch` |
| `VITE_DEFAULT_LOKASI_ID` | ID kota awal (hash myquran v3, bukan angka) sebelum user memilih lokasi |
| `VITE_DEFAULT_LOKASI_NAMA` | Nama kota awal |

## Cara kerja data

- **Qur'an**: dibaca dari `public/data/` lalu dimasukkan ke IndexedDB saat pertama dibuka (halaman `/onboarding`).
- **Hadis**: totalnya ± 70 MB, jadi tiap kitab diunduh sendiri saat user mengetuk "Unduh kitab".
- **Doa**: satu file kecil (± 280 KB) yang ikut di-precache service worker, jadi bisa dibuka offline.
- **Jadwal sholat**: diambil dari API per bulan, lalu di-cache di IndexedDB per lokasi dan bulan.
- **Audio murottal**: di-stream, jadi butuh internet.

## Aplikasi desktop (Electron)

```bash
npm run seed:fetch     # sekali, bila public/data belum ada
npm run desktop        # build lalu jalankan
npm run dist:desktop   # installer Windows di release/
```

Menutup jendela hanya menyembunyikannya ke ikon dekat jam, sehingga adzan dan pengingat tetap berjalan. Keduanya berhenti bila aplikasi dikeluarkan atau komputer tidur. Versi terpasang ikut berjalan saat Windows menyala (bisa dimatikan lewat menu ikon tersebut). Installer belum ditandatangani, jadi Windows SmartScreen akan menampilkan peringatan.

## Deploy

Repo ini sudah menyertakan `vercel.json`. Impor repo ke Vercel tanpa mengubah pengaturan build. Build menjalankan `seed:fetch` terlebih dahulu, jadi butuh akses internet dan waktunya lebih lama. Output ± 85 MB karena data ikut ke `dist/`.

## Docker

Image berisi hasil build statis yang disajikan nginx. Build mengunduh data Qur'an, hadis, doa, dan dzikir (`seed:fetch`), jadi butuh internet dan hasil akhirnya ± 85 MB.

```bash
docker compose up --build
```

Buka `http://localhost:8080`. Tanpa compose:

```bash
docker build -t ibadahku --build-arg VITE_SITE_URL=https://domain-kamu .
docker run -p 8080:80 ibadahku
```

Variabel `VITE_*` (misalnya `VITE_SITE_URL` dan `VITE_VAPID_PUBLIC_KEY`) diberikan lewat `--build-arg` karena dibaca saat build. Folder `api/` (Web Push) adalah Vercel Functions dan tidak ikut dalam image, jadi pengingat Web Push tetap butuh deploy di Vercel. Service worker dan instalasi PWA hanya jalan lewat HTTPS atau `localhost`.

## Notifikasi Web Push

Pengingat sholat yang tetap muncul saat aplikasi ditutup memakai Web Push. Server kecil di `api/push/` (Vercel Functions) menyimpan langganan di Upstash Redis lalu mengirim notifikasi tepat waktu. Tanpa konfigurasi ini, aplikasi otomatis memakai pengingat lokal yang hanya andal saat aplikasi terbuka.

1. Buat kunci VAPID: `npm run vapid`.
2. Buat database Redis di [Upstash](https://upstash.com) (atau lewat Vercel Marketplace), lalu salin REST URL dan token.
3. Isi environment variables di Vercel, lalu deploy ulang. Daftarnya ada di `.env.example`: `VITE_VAPID_PUBLIC_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
4. Buat pemicu tiap menit di [cron-job.org](https://cron-job.org): `GET https://DOMAIN-KAMU/api/push/cron` dengan header `Authorization: Bearer <CRON_SECRET>`. Paket Vercel Hobby hanya mengizinkan cron harian, jadi pemicu menitan dari luar.

Aplikasi mengirim langganan beserta lokasi, zona waktu perangkat, dan waktu sholat yang diaktifkan. Server menghitung waktunya dari jadwal lokasi itu dan mengirim dalam toleransi 10 menit (iqamah 5 menit), tanpa duplikat. Pengiriman yang gagal dicoba lagi pada pemicu berikutnya. Di iPhone, Web Push hanya jalan setelah aplikasi dipasang ke Layar Utama (iOS 16.4 atau lebih baru).

## Suara adzan

Fitur suara adzan memutar `public/audio/adzan.mp3` saat waktu sholat tiba dan aplikasi sedang terbuka. Berkas bawaan adalah rekaman berlisensi CC BY-SA 4.0 (lihat `THIRD_PARTY.md`); boleh diganti dengan berkas lain yang lisensinya jelas. Adzan Subuh memakai `public/audio/adzan-subuh.mp3` (jika tidak ada, dipakai `adzan.mp3`). Berkas `.mp3` ikut di-precache sehingga bisa diputar offline.

## APK Android

Dibungkus dengan Capacitor. Prasyarat: Node.js 22 atau lebih baru, Android Studio beserta Android SDK 36, dan JDK 21 (sudah disertakan Android Studio). Siapkan dulu data dengan `npm run seed:fetch`, karena seluruh isi `public/data/` ikut dikemas ke APK.

```bash
npm run build:apk     # build web mode apk lalu salin ke proyek android/
npm run apk:buka      # buka di Android Studio, lalu Build > Build APK(s)
```

Tanpa Android SDK di komputer sendiri, APK dibangun oleh GitHub Actions (`.github/workflows/apk.yml`) setiap push ke branch `android-apk`: buka tab Actions, pilih run "APK" terbaru, lalu unduh `ibadahku-apk` di bagian Artifacts. APK ini bertanda tangan debug yang berganti tiap build, jadi versi lama harus dihapus dulu sebelum memasang yang baru.

Lewat terminal: `cd android` lalu `./gradlew assembleDebug` (Windows: `.\gradlew assembleDebug`). Hasilnya di `android/app/build/outputs/apk/debug/`. Versi APK mengikuti `version` di `package.json`. Setelah mengganti ikon atau suara adzan, jalankan `node scripts/gen-android-assets.mjs`.

Perbedaan dengan versi web:

- Pengingat memakai notifikasi lokal Android yang dijadwalkan 14 hari ke depan, tanpa Web Push dan tanpa server. Adzan ikut berbunyi dari notifikasi.
- Tidak ada service worker. Pembaruan dilakukan dengan memasang APK baru.
- Pencarian masjid langsung ke server Overpass.
- Izin `USE_EXACT_ALARM` dibatasi Google Play untuk aplikasi tertentu; tinjau kebijakannya sebelum mengunggah ke Play Store.

## Batasan

- **Notifikasi sholat** tanpa Web Push (belum dikonfigurasi atau tidak didukung perangkat) hanya tepat waktu saat aplikasi terbuka atau berjalan di latar belakang. Dengan Web Push, notifikasi tetap muncul saat aplikasi ditutup, tetapi pengiriman bergantung pada layanan push browser dan pemicu cron.
- **Kompas kiblat** butuh sensor orientasi. Di iPhone, izin sensor diminta lewat tombol "Aktifkan kompas".
- **Pilih lokasi lewat GPS** mengirim koordinat ke Nominatim (OpenStreetMap) untuk mengetahui nama kota.

## Dokumentasi

Spesifikasi lengkap (skema IndexedDB, routing, catatan implementasi, roadmap) ada di [`docs/ibadahku.md`](docs/ibadahku.md).

## Sumber data dan lisensi

| Data | Sumber |
|---|---|
| Jadwal sholat | [api.myquran.com](https://api.myquran.com), data Kemenag Bimas Islam |
| Qur'an, tafsir, audio | [equran.id](https://equran.id/apidev) |
| Doa dan dzikir | [equran.id](https://equran.id/apidev/doa), bersumber dari Hisnul Muslim |
| Dzikir pagi dan petang | [trianbasofi/almatsurat-json](https://github.com/trianbasofi/almatsurat-json) (MIT), lihat [`THIRD_PARTY.md`](THIRD_PARTY.md) |
| Hadis | [gadingnst/hadith-api](https://github.com/gadingnst/hadith-api) (MIT), teks asal tafsirq.com |

Kode proyek ini berlisensi MIT. Teks Al-Qur'an, hadis, dan terjemahannya berasal dari pihak ketiga. Rujuk ketentuan masing-masing penyedia sebelum dipakai secara komersial.
