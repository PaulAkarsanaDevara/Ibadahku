# Changelog

Semua perubahan penting pada Ibadahku dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [Belum dirilis]

### Diperbaiki
- Di aplikasi Android, adzan kini diputar langsung oleh aplikasi saat waktu sholat, jadi suaranya tidak lagi bergantung pada pengaturan notifikasi HP. Ditambah tombol tes adzan dan pengingat bila izin alarm atau penghemat baterai menghalangi.

## [0.32.0] - 2026-11-27

### Ditambahkan
- Setelah aplikasi diperbarui, muncul jendela berisi apa saja yang baru dan diperbaiki di versi tersebut.

## [0.31.1] - 2026-11-27

### Diperbaiki
- Nama kecamatan atau kelurahan kini muncul juga di daerah yang sebelumnya hanya menampilkan nama kota, misalnya Bekasi dan Bandar Lampung, dan pencarian lokasi GPS di Surakarta diperbaiki.

## [0.31.0] - 2026-11-27

### Ditambahkan
- Nama lokasi lebih detail: kecamatan atau kelurahan tampil bersama nama kota bila lokasi diambil lewat GPS. Jadwal sholat tetap mengikuti kota. Pengguna lama perlu menekan Gunakan lokasi saya sekali.

## [0.30.1] - 2026-11-27

### Diperbaiki
- Memperbarui dari versi lama tidak lagi perlu menekan Muat ulang berkali-kali: halaman kini dimuat ulang pada tekanan pertama.

## [0.30.0] - 2026-11-27

### Ditambahkan
- Kartu status di Setelan > Suara adzan yang menunjukkan adzan otomatis siap atau belum.
- Ajakan memasang aplikasi di kartu yang sama saat suara adzan aktif.
- Suara adzan khusus Subuh.

### Diubah
- Bila adzan diblokir browser, sentuhan di mana saja di layar kini langsung memutarnya. Tawaran memutar hilang setelah 5 menit.

## [0.29.0] - 2026-11-26

### Ditambahkan
- 22 doa dan adab baru di menu Doa: masuk, keluar, dan pergi ke masjid, sayyidul istighfar, niat puasa Ramadhan dan puasa sunnah, niat dan doa menerima zakat, doa sholat jenazah, adab saat bermimpi, saat mendengar suara hewan, bercermin, dan pembuka doa khatam Al-Qur'an. Sumbernya tercantum di tiap doa.

## [0.28.4] - 2026-11-26

### Diubah
- Pengingat sunnah, kabar versi baru, pengingat isi pelacak, dan peringatan akhir waktu sholat kini aktif secara bawaan. Pilihan yang sudah Anda ubah sendiri tidak berubah.

## [0.28.3] - 2026-11-26

### Diperbaiki
- Tombol Muat ulang pada pemberitahuan versi baru kini selalu memuat ulang aplikasi.

## [0.28.2] - 2026-11-26

### Diperbaiki
- Aplikasi tidak lagi tersangkut di layar putih setelah memuat ulang versi baru karena berkas yang rusak di cache.

## [0.28.1] - 2026-11-26

### Diubah
- Mode siaga adzan kini aktif secara bawaan saat suara adzan dinyalakan, dan tetap bisa dimatikan.

## [0.28.0] - 2026-11-26

### Ditambahkan
- Mode siaga adzan (Setelan > Suara adzan): adzan tetap bisa berbunyi saat membuka aplikasi lain atau layar terkunci selama aplikasi belum ditutup, dengan pilihan layar tetap menyala.
- Panduan mengganti nada notifikasi menjadi adzan di Android, beserta unduhan berkas adzannya.
- Notifikasi push waktu sholat kini ikut memicu adzan bila aplikasi masih berjalan.

### Diperbaiki
- Mengetuk notifikasi tidak lagi memuat ulang aplikasi yang sedang terbuka.
- Adzan Subuh tidak lagi gagal diputar saat perangkat offline.

## [0.27.0] - 2026-11-26

### Ditambahkan
- Panduan haji dan umrah di tab Panduan: tata cara umrah, urutan haji tamattu' dari 8 sampai 13 Dzulhijjah, serta miqat, larangan ihram, dan dam, lengkap dengan bacaan.

## [0.26.2] - 2026-11-26

### Diubah
- Tab Ramadhan kini hanya tampil pada musim puasa, mulai sehari sebelum sampai sehari sesudah perkiraan Ramadhan.

## [0.26.1] - 2026-11-26

### Diperbaiki
- Notifikasi Web Push tidak lagi mudah hilang: pengiriman yang tertunda atau gagal masih disusulkan beberapa menit kemudian, dan perangkat yang sedang tidak terjangkau punya waktu lebih lama untuk menerimanya.

## [0.26.0] - 2026-11-25

### Ditambahkan
- Gulir otomatis di halaman baca Qur'an: tombol Gulir dengan jeda dan enam tingkat kecepatan, berhenti sebentar saat layar disentuh, dan menjaga layar tetap menyala.
- Pengingat isi pelacak (opt-in di tab Pelacak atau Setelan > Pelacak sholat): notifikasi pukul 21.00 untuk mencatat sholat hari ini.
- Pelacak sholat (tab Pelacak di menu Sholat): tandai tiap sholat fardhu sebagai jamaah, sendiri, atau terlewat, lihat ringkasan tujuh hari dan rekap bulanan, serta hitung hutang qadha per waktu sholat. Data hanya tersimpan di perangkat.
- Peringatan waktu sholat hampir habis untuk Subuh, Dzuhur, Ashar, dan Maghrib (opt-in di Setelan > Akhir waktu sholat): kartu hitung mundur di aplikasi dan notifikasi 10 sampai 30 menit sebelum waktunya habis.
- Deteksi pindah kota (opt-in di Setelan > Lokasi): saat aplikasi dibuka di kota lain, muncul tawaran untuk mengganti jadwal sholat ke kota tersebut.

### Dihapus
- Menu Masjid terdekat disembunyikan sementara.

## [0.25.0] - 2026-11-25

### Diubah
- Izin lokasi dan notifikasi kini wajib: layar permintaan izin tampil dan tidak bisa ditutup sampai keduanya diberikan. Notifikasi dilewati di perangkat yang tidak mendukungnya.
- Titik lokasi dibulatkan sekitar 1 km sebelum dikirim untuk mencari nama kota.
- Pengingat Subuh, Dzuhur, Ashar, Maghrib, dan Isya kini aktif secara bawaan (Imsak tetap mati), dan berlaku setelah izin notifikasi diberikan. Pilihan yang sudah pernah Anda atur tidak berubah.

## [0.24.0] - 2026-11-25

### Ditambahkan
- Ajakan mengaktifkan notifikasi saat aplikasi dibuka bila pengingat belum aktif. Setelah memilih Nanti saja, ajakan baru muncul lagi 7 hari kemudian.

## [0.23.0] - 2026-11-23

### Ditambahkan
- Playlist murottal: putar beberapa surah berurutan (pilihan cepat atau rentang sendiri) dengan opsi ulang surah, ulang playlist, dan acak, lengkap dengan tombol surah sebelumnya dan berikutnya di pemutar.
- Notifikasi iqamah saat iqamah tiba, juga ketika aplikasi tertutup (opt-in di Setelan > Iqamah).

## [0.22.0] - 2026-11-23

### Ditambahkan
- Hitung mundur iqamah: setelah waktu sholat masuk, kartu di bagian atas menampilkan sisa waktu menuju iqamah, getar saat iqamah tiba, dan jarak adzan ke iqamah bisa diatur per waktu sholat di Setelan. Tidak tampil untuk Dzuhur hari Jumat.

## [0.21.0] - 2026-11-23

### Ditambahkan
- Dzikir terpandu: tombol Mulai terpandu menampilkan satu bacaan per layar dengan penghitung ketukan, getar, lanjut otomatis, dan layar tetap menyala. Tersedia untuk dzikir pagi, petang, dan setelah sholat.
- Dzikir sebelum tidur: Ayat Kursi, tiga surah pendek, tasbih, dan doa tidur.

## [0.20.0] - 2026-11-23

### Ditambahkan
- Panduan ibadah punya mode membaca (Normal, Tanpa latin, Hafalan) untuk melatih bacaan, serta tombol putar audio Al-Fatihah pada panduan sholat fardhu dan sholat jenazah.

## [0.19.0] - 2026-11-23

### Ditambahkan
- Belajar membaca Al-Qur'an (Iqra digital): 8 pelajaran bertahap dari huruf hijaiyah, huruf sambung, fathah, kasrah, dhammah, tanwin, sukun, mad, sampai tasydid, dengan mode latihan dan penanda selesai. Dibuka dari halaman Qur'an.

## [0.18.1] - 2026-11-23

### Ditambahkan
- Perencana khatam di tab Ramadhan punya tombol untuk menyamakan juz yang sudah dibaca dengan bacaan terakhir di Qur'an.

## [0.18.0] - 2026-11-23

### Ditambahkan
- Navigasi per juz dan per halaman (1 sampai 604, mushaf Madinah) di daftar Qur'an, serta label Juz dan Halaman pada ayat pembuka tiap juz atau halaman saat membaca.

## [0.17.0] - 2026-11-23

### Diubah
- Pemutar murottal kini tetap tampil dan audio terus berjalan saat pindah ke menu lain, lengkap dengan tombol ayat sebelumnya/berikutnya, timer tidur, dan kontrol di layar kunci. Adzan menghentikan murottal agar tidak bertumpuk.

## [0.16.1] - 2026-11-23

### Diperbaiki
- Warna bilah status dan bilah navigasi Android kini mengikuti tema (terang, sepia, gelap, hitam), tidak lagi selalu hijau.

## [0.16.0] - 2026-11-23

### Ditambahkan
- Mode Tajwid di halaman baca Qur'an: hukum bacaan (ghunnah, idgham, ikhfa, iqlab, mad, qalqalah, dan lainnya) ditandai warna, lengkap dengan keterangan tiap warna. Memakai teks Utsmani Tanzil dan penandaan quran-tajweed (CC BY 4.0).

## [0.15.0] - 2026-11-23

### Ditambahkan
- Tema Sepia dan tema Hitam pekat (hemat baterai di layar OLED) di Setelan.
- Pilihan ukuran teks untuk seluruh aplikasi (90%, 100%, 115%, 130%).

## [0.14.0] - 2026-11-23

### Ditambahkan
- Bagian Penyimpanan di Setelan: pemakaian data aplikasi, tombol melindungi data dari penghapusan otomatis, dan tombol menghapus hadis unduhan.

## [0.13.0] - 2026-11-23

### Ditambahkan
- Tab Ramadhan di menu Sholat: hitung mundur dan hari ke-N Ramadhan, jadwal imsakiyah sebulan, catatan puasa dan tarawih per hari, serta perencana khatam Al-Qur'an.

## [0.12.0] - 2026-11-23

### Ditambahkan
- Tab Panduan di menu Sholat: tata cara wudhu, tayamum, mandi wajib, sholat fardhu, sholat jenazah, dan jumlah rakaat sholat sunnah, lengkap dengan bacaan Arab, latin, dan artinya.

## [0.11.0] - 2026-11-23

### Ditambahkan
- Mengetuk notifikasi waktu sholat kini membuka aplikasi dan langsung memutar adzan, sehingga adzan tetap terdengar walau aplikasi sempat tertutup (bila suara adzan aktif di Setelan).

## [0.10.3] - 2026-11-23

### Diubah
- Getar notifikasi dibuat lebih panjang (sekitar 8 detik) supaya tidak terlewat.

## [0.10.2] - 2026-11-23

### Diperbaiki
- Ikon kecil di sisi kiri notifikasi tidak lagi berupa kotak putih; kini berbentuk bulan sabit dan bintang.

## [0.10.1] - 2026-11-23

### Diperbaiki
- Pencarian masjid terdekat memakai server Overpass lain lebih dulu dan menaruh overpass-api.de di urutan terakhir, karena server itu sering penuh atau menolak permintaan (406). Bila server Ibadahku gagal, browser mencoba langsung ke Overpass, termasuk overpass.openstreetmap.fr.
- Di kota padat, hasil pencarian masjid kini diurutkan dan dipotong berdasarkan jarak, bukan terpotong acak pada 300 hasil pertama.

## [0.10.0] - 2026-11-23

### Ditambahkan
- Waktu sepertiga malam terakhir di halaman Jadwal Sholat.
- Tiga pengingat sunnah baru di Setelan: sholat Dhuha, tahajud (saat sepertiga malam terakhir dimulai), dan puasa sunnah tahunan (6 hari Syawal, Arafah, Tasu'a, dan Asyura, diingatkan malam sebelumnya).
- Hari Tasu'a (9 Muharram) pada kalender Hijriah.

## [0.9.0] - 2026-11-23

### Ditambahkan
- Dzikir setelah sholat: istighfar, tasbih, tahmid, takbir 33 kali, tahlil, Ayat Kursi, dan tiga surah pendek, dengan sumber hadis dan checklist. Ada di halaman Dzikir sebagai pilihan "Setelah sholat".
- Timer tidur 15, 30, 45, atau 60 menit pada pemutar murottal.
- Kabar versi baru lewat notifikasi push (opsional, di Setelan bagian Info aplikasi). Notifikasi dikirim sekali per versi, hanya ke pengguna yang aktif dan belum memakai versi terbaru.

## [0.8.1] - 2026-11-23

### Diubah
- Daftar Doa Harian kini menampilkan teks Arab di bawah judul tiap doa.

## [0.8.0] - 2026-11-23

### Ditambahkan
- Pengingat hari Jumat di Setelan: baca Surah Al-Kahfi dan perbanyak sholawat, pukul 07.00 pagi. Notifikasinya membuka Surah Al-Kahfi.
- Waktu terlarang untuk sholat sunnah (saat matahari terbit, tengah hari, dan menjelang terbenam) beserta waktu Dhuha di halaman Jadwal Sholat, dengan penanda saat sedang berlangsung.

## [0.7.0] - 2026-11-23

### Ditambahkan
- Asmaul Husna: 99 nama Allah dengan Arab, latin, dan arti, bisa dicari, sebagai tab baru di menu Doa. Ada kartu "Asmaul Husna hari ini" di beranda.

### Diubah
- Notifikasi pengingat (lokal maupun Web Push) kini meminta pola getar. Hasil akhirnya tetap mengikuti pengaturan notifikasi dan mode senyap di perangkat.

## [0.6.1] - 2026-11-23

### Diubah
- Pencarian masjid terdekat kini lewat server Ibadahku dengan beberapa server Overpass cadangan dan cache per area, supaya tidak mudah gagal saat server publik sibuk. Yang dikirim hanya titik kotak sekitar 1 km, bukan posisi tepat; jarak dihitung di perangkat. Teks persetujuan diperbarui.

## [0.6.0] - 2026-11-23

### Ditambahkan
- Masjid terdekat di tab Sholat: daftar masjid dan musholla dari data OpenStreetMap dengan jarak, arah, dan tautan rute. Koordinat (dibulatkan) baru dikirim ke Overpass API setelah user menyetujui, dan izin bisa dicabut.

## [0.5.0] - 2026-11-23

### Ditambahkan
- Kalender Hijriah bulanan di tab Sholat: tanggal Hijriah tiap hari, hari besar, puasa Senin-Kamis, Ayyamul Bidh, dan agenda bulan ini.
- Pengingat sunnah di Setelan: puasa Senin-Kamis dan Ayyamul Bidh (malam sebelumnya pukul 20.00), serta dzikir pagi dan petang. Berjalan lewat notifikasi lokal maupun Web Push.

### Diubah
- Puasa sunnah Senin-Kamis dan Ayyamul Bidh tidak lagi ditampilkan pada bulan Ramadhan, 1 Syawal, dan 10-13 Dzulhijjah.

## [0.4.0] - 2026-11-23

### Ditambahkan
- Penghitung mundur Ramadhan, Idul Fitri, dan Idul Adha di beranda.

## [0.3.0] - 2026-11-23

### Ditambahkan
- Pilihan waktu sholat yang diputar adzannya (Subuh, Dzuhur, Ashar, Maghrib, Isya) di Setelan.
- Berkas suara adzan bawaan (CC BY-SA 4.0, atribusi di THIRD_PARTY.md), sehingga fitur suara adzan langsung bisa dipakai.

### Diperbaiki
- Banner versi baru lebih cepat muncul: aplikasi mengecek pembaruan saat dibuka kembali dari latar belakang, saat koneksi kembali, dan tiap 30 menit.

## [0.2.0] - 2026-11-23

### Ditambahkan
- Onboarding sambutan: pilih kota dan aktifkan pengingat sholat.
- Notifikasi pengingat sholat dengan Web Push (Vercel Functions dan Upstash Redis), sehingga pengingat tetap sampai saat aplikasi tertutup.
- Pilihan pengingat beberapa menit sebelum sholat dan pilihan suara adzan.
- Tanggal Hijriah dan keterangan hari besar di beranda dan jadwal sholat.
- Halaman lanjut membaca dan shortcut ikon aplikasi.
- SEO: meta tag, Open Graph, JSON-LD, sitemap, robots, dan judul per halaman.
- GitHub workflow CI untuk lint, typecheck, dan build.
- Konfigurasi Docker dengan nginx dan docker compose.
- Navigasi bulan pada tabel jadwal sholat untuk melihat bulan sebelumnya dan berikutnya.
- Waktu terbit matahari pada daftar jadwal hari ini dan tabel bulanan.

### Diubah
- Tema gelap memakai abu netral yang lebih lembut, tidak lagi bernuansa hijau.
- Pilihan kategori doa dan qari memakai react-select.
- Top bar mobile menampilkan tombol ganti tema sebagai pengganti ikon bookmark dan setelan.

### Diperbaiki
- Notifikasi tepat waktu sholat kini tetap muncul saat pengingat "menit sebelum" diaktifkan, sebelumnya hanya notifikasi pengingatnya.
- Error 404 saat mencari kota dari lokasi saya.
- Pencocokan kota dari lokasi saya, termasuk kandidat nama wilayah, field `regency`, dan prefiks "Kab" tanpa titik.
- Ikon PWA dan gambar OG yang kosong, kini berupa lambang bulan sabit dan bintang.

## [0.1.0] - 2026-11-20

Rilis awal.

### Ditambahkan
- Kerangka proyek: Vite, React, routing, layout responsif, dan mode gelap.
- Jadwal sholat: hitung mundur, tabel bulanan, pilihan lokasi (GPS atau manual), dan cache offline.
- Al-Qur'an: seeding ke IndexedDB, daftar surah, reader dengan last read, audio murottal, tafsir per ayat, bookmark, dan pencarian ayat.
- Arah kiblat dengan kompas.
- Hadis: sembilan kitab yang diunduh per kitab, daftar, pencarian, detail, bookmark, dan hadis harian.
- Doa harian (Hisnul Muslim): daftar, pencarian, detail, dan bookmark.
- Dzikir pagi dan petang (Al-Ma'tsurat) dengan checklist harian.
- Tasbih digital dengan preset dzikir dan target.
- Dashboard beranda: sholat berikutnya dan lanjut membaca.
- Tombol bagikan teks dan catatan pada bookmark.
- Pilihan lokasi dan qari di halaman Setelan.
- PWA: ikon PNG, manifest lengkap, install prompt, dan notifikasi pengingat dengan service worker kustom.
- Konfigurasi deploy Vercel, README, dan lisensi MIT.

### Diubah
- Menu dirapikan: Kiblat digabung ke Sholat, Dzikir dan Tasbih digabung ke Doa dengan tab.
- Code splitting per halaman dengan Loadable Components.
