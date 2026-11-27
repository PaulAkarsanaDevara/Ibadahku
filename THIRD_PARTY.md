# Data dan pemberitahuan pihak ketiga

Kode proyek ini berlisensi MIT (lihat `LICENSE`). Data di bawah ini berasal dari pihak ketiga dan tunduk pada ketentuan masing-masing.

## Dzikir pagi dan petang (Al-Ma'tsurat)

- Sumber: [trianbasofi/almatsurat-json](https://github.com/trianbasofi/almatsurat-json), folder `data/` (Sugro dan Kubro, pagi dan petang).
- Al-Ma'tsurat disusun oleh Imam Hasan Al-Banna. Repositori di atas memuat teks Arab, latin, dan terjemahan Indonesia dalam format JSON.
- Isi dipakai tanpa perubahan. Berkas JSON hanya diubah bentuknya (nama field) oleh `scripts/seed-fetch.mjs`.
- Repositori sumber tidak menjelaskan asal teks Arab dan terjemahannya. Verifikasi oleh orang yang paham diperlukan sebelum dipakai untuk hal penting.

Lisensi repositori sumber:

```
MIT License

Copyright (c) 2025 Trian Basofi Rohman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Sumber data lain

| Data | Sumber | Catatan |
|---|---|---|
| Qur'an, tafsir, audio, doa harian | [equran.id](https://equran.id/apidev) | Doa harian bersumber dari Hisnul Muslim; doa tambahan di `src/features/doa/doaTambahan.ts` diambil dari kitab hadis di atas, NU Online, dan detikHikmah (tautan ada di tiap doa) |
| Hadis | [gadingnst/hadith-api](https://github.com/gadingnst/hadith-api) (MIT) | Teks asal tafsirq.com |
| Jadwal sholat | [api.myquran.com](https://api.myquran.com) | Data Kemenag Bimas Islam |
| Dzikir setelah sholat | Disusun untuk proyek ini dari hadis yang masyhur | Teks Qur'an (Ayat Kursi, Al-Ikhlas, Al-Falaq, An-Nas) dari equran.id. Perlu ditinjau oleh orang yang menguasai sebelum dipakai luas |
| Asmaul Husna | Ditulis sendiri untuk proyek ini | Urutan 99 nama mengikuti daftar yang umum dipakai; arti memakai kata-kata sendiri. Perlu ditinjau oleh orang yang menguasai sebelum dipakai luas |
| Masjid terdekat | [OpenStreetMap](https://www.openstreetmap.org/copyright) lewat [Overpass API](https://overpass-api.de) | Data &copy; kontributor OpenStreetMap, lisensi [ODbL](https://opendatacommons.org/licenses/odbl/). Lewat server Ibadahku (`api/masjid.ts`) yang meneruskan ke beberapa server Overpass publik (overpass.private.coffee, overpass.kumi.systems, overpass-api.de) dan menyimpan cache per kotak area. Bila server Ibadahku gagal, browser mencoba langsung ke Overpass, termasuk overpass.openstreetmap.fr yang hanya melayani permintaan dari browser. Titik kotak ± 1 km dikirim hanya setelah user menyetujui |
| Tajwid berwarna | Penandaan dari [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed) (hukum bacaan riwayat Hafs), diunduh `npm run seed:tajwid` | Penandaan berlisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Teks Arab yang dipakai adalah teks Utsmani dari [Tanzil.net](https://tanzil.net) (salinan di repositori yang sama), tunduk pada [ketentuan Tanzil](https://tanzil.net/docs/tanzil_terms_of_use); teks tidak diubah, hanya basmalah di depan ayat 1 dibuang dan indeks penandaan digeser. Penandaan dihasilkan perangkat lunak, jadi belum menggantikan bimbingan guru tajwid |
| Suara adzan (`public/audio/adzan.mp3`) | [The Adhan - Muslim Call to Prayer - Aaqib Azeez](https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3), diunggah oleh Atcovi di Wikimedia Commons | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Berkas ini tidak diubah. Lisensinya berlaku untuk berkas audio saja, bukan kode aplikasi |
| Suara adzan Subuh (`public/audio/adzan-subuh.mp3`) | [Adhan Recordings from Doha, Qatar](https://archive.org/details/adhan.recordings.from.doha.qatar), berkas `Adhan_Doha_Qatar_01_Fajr_Adhan.mp3` di Internet Archive, rekaman 2013 sampai 2014 | Ditandai [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) oleh pengunggahnya; status hak ciptanya tidak diverifikasi secara terpisah. Berkas tidak diubah, hanya namanya |

Rujuk ketentuan masing-masing penyedia sebelum memakai data ini secara komersial.
