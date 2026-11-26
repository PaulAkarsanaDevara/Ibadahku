import * as webpush from 'web-push';
import { ambilJadwal, type JadwalBulan } from '../_lib/jadwal.js';
import {
  AKHIR_WAKTU,
  json,
  judulNotif,
  KUNCI_LANGGANAN,
  LABEL,
  redis,
  waktuLokal,
  type Langganan,
} from '../_lib/umum.js';
import { lebihBaru, versiTerbaru } from '../_lib/versi.js';
import {
  hariJumat,
  mulaiSepertigaMalam,
  MENIT_PENGINGAT_JUMAT,
  MENIT_PENGINGAT_MALAM,
  MENIT_PENGINGAT_PELACAK,
  MENIT_SETELAH_SHOLAT,
  puasaBesok,
} from '../_lib/sunnah.js';

const TOLERANSI_MENIT = 10;
const TOLERANSI_IQAMAH_MENIT = 5;
const TTL_PUSH_DETIK = 15 * 60;
const TTL_DEDUP_DETIK = 26 * 3600;
const TTL_DEDUP_INFO_DETIK = 60 * 24 * 3600;
const PAKET = 50;

interface Kiriman {
  id: string;
  rec: Langganan;
  dedup: string;
  judul: string;
  body: string;
  tag: string;
  url: string;
  ttl?: number;
  info?: boolean;
}

const dalamJendela = (menit: number, target: number, toleransi = TOLERANSI_MENIT) => {
  const selisih = menit - target;
  return selisih >= 0 && selisih <= toleransi;
};

// Pengingat "N menit lagi" tidak boleh terkirim setelah batasnya lewat
const sisaMenit = (menit: number, batas: number, jarak: number) => {
  const sisa = batas - menit;
  return dalamJendela(menit, batas - jarak, Math.min(TOLERANSI_MENIT, jarak - 1)) ? sisa : null;
};

const menitDari = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export async function GET(request: Request) {
  const rahasia = process.env.CRON_SECRET;
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!rahasia || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
    return json({ error: 'Konfigurasi server belum lengkap' }, 500);
  }
  if (request.headers.get('authorization') !== `Bearer ${rahasia}`) {
    return json({ error: 'Tidak diizinkan' }, 401);
  }

  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const db = redis();
  const semua = (await db.hgetall<Record<string, Langganan>>(KUNCI_LANGGANAN)) ?? {};
  const sekarang = new Date();
  const cacheJadwal = new Map<string, Promise<JadwalBulan | null>>();
  const antrean: Kiriman[] = [];

  for (const [id, rec] of Object.entries(semua)) {
    const { tanggal, bulan, menit } = waktuLokal(sekarang, rec.tz);
    const kunci = `${rec.lokasiId}:${bulan}`;
    if (!cacheJadwal.has(kunci)) cacheJadwal.set(kunci, ambilJadwal(rec.lokasiId, bulan));
    const hari = (await cacheJadwal.get(kunci))?.[tanggal];

    if (hari) {
      for (const waktu of rec.waktu) {
        const jam = hari[waktu];
        if (!jam) continue;
        const awal = rec.menitSebelum ?? 0;
        for (const sebelum of awal > 0 ? [awal, 0] : [0]) {
          const sisa = sebelum > 0 ? sisaMenit(menit, menitDari(jam), sebelum) : 0;
          if (sisa === null || (sebelum === 0 && !dalamJendela(menit, menitDari(jam)))) continue;
          antrean.push({
            id,
            rec,
            dedup: `${tanggal}:${waktu}${sebelum > 0 ? `:${sebelum}` : ''}`,
            judul: judulNotif(LABEL[waktu], sisa),
            ttl: sisa > 0 ? sisa * 60 : undefined,
            body: `Pukul ${jam} · ${rec.lokasiNama}`,
            tag: `${waktu}-${tanggal}-${sebelum}`,
            url: sebelum === 0 && waktu !== 'imsak' ? `/sholat?adzan=${waktu}` : '/sholat',
          });
        }
      }
    }

    if (hari) {
      const jumat = new Date(`${tanggal}T12:00:00Z`).getUTCDay() === 5;
      for (const waktu of rec.waktu) {
        const jam = hari[waktu];
        const menitIqamah = rec.iqamah?.[waktu];
        if (!jam || !menitIqamah || waktu === 'imsak' || (jumat && waktu === 'dzuhur')) continue;
        if (!dalamJendela(menit, menitDari(jam) + menitIqamah, TOLERANSI_IQAMAH_MENIT)) continue;
        antrean.push({
          id,
          rec,
          ttl: TOLERANSI_IQAMAH_MENIT * 60,
          dedup: `${tanggal}:${waktu}:iqamah`,
          judul: `Iqamah ${LABEL[waktu]}`,
          body: 'Luruskan dan rapatkan shaf. Pastikan HP sudah disenyapkan.',
          tag: `iqamah-${waktu}-${tanggal}`,
          url: '/sholat',
        });
      }
    }

    if (hari && rec.menitAkhir) {
      for (const waktu of rec.waktu) {
        const batas = AKHIR_WAKTU[waktu];
        const jamAkhir = batas && hari[batas.akhir];
        if (!jamAkhir) continue;
        const sisa = sisaMenit(menit, menitDari(jamAkhir), rec.menitAkhir);
        if (sisa === null) continue;
        antrean.push({
          id,
          rec,
          ttl: sisa * 60,
          dedup: `${tanggal}:${waktu}:akhir`,
          judul: `Waktu ${LABEL[waktu]} hampir habis`,
          body: `${sisa} menit lagi ${batas.penanda} (${jamAkhir}). Bila belum sholat, segera tunaikan.`,
          tag: `akhir-${waktu}-${tanggal}`,
          url: '/sholat',
        });
      }
    }

    const sunnah = new Set(rec.sunnah ?? []);

    if (
      (sunnah.has('senKam') || sunnah.has('bidh')) &&
      dalamJendela(menit, MENIT_PENGINGAT_MALAM)
    ) {
      const puasa = puasaBesok(tanggal);
      const bagian = [
        sunnah.has('senKam') && puasa.senKam ? puasa.senKam : null,
        sunnah.has('bidh') && puasa.bidh ? 'Ayyamul Bidh' : null,
      ].filter(Boolean);
      if (bagian.length > 0) {
        antrean.push({
          id,
          rec,
          dedup: `${tanggal}:sunnah-puasa`,
          judul: `Besok puasa sunnah ${bagian.join(' dan ')}`,
          body: 'Niatkan puasa dan siapkan sahur.',
          tag: `puasa-${tanggal}`,
          url: '/kalender',
        });
      }
    }

    if (sunnah.has('isiPelacak') && dalamJendela(menit, MENIT_PENGINGAT_PELACAK)) {
      antrean.push({
        id,
        rec,
        dedup: `${tanggal}:pelacak`,
        judul: 'Catatan sholat hari ini',
        body: 'Tandai sholat hari ini di Pelacak. Abaikan bila sudah lengkap.',
        tag: `pelacak-${tanggal}`,
        url: '/pelacak',
      });
    }

    if (sunnah.has('puasaTahunan') && dalamJendela(menit, MENIT_PENGINGAT_MALAM)) {
      const tahunan = puasaBesok(tanggal).tahunan;
      if (tahunan) {
        antrean.push({
          id,
          rec,
          dedup: `${tanggal}:sunnah-tahunan`,
          judul: tahunan.judul,
          body: tahunan.body,
          tag: `puasaTahunan-${tanggal}`,
          url: '/kalender',
        });
      }
    }

    if (sunnah.has('jumat') && hariJumat(tanggal) && dalamJendela(menit, MENIT_PENGINGAT_JUMAT)) {
      antrean.push({
        id,
        rec,
        dedup: `${tanggal}:sunnah-jumat`,
        judul: 'Hari Jumat',
        body: 'Sunnah hari ini: baca Surah Al-Kahfi dan perbanyak sholawat.',
        tag: `jumat-${tanggal}`,
        url: '/quran/18',
      });
    }

    if (hari) {
      if (sunnah.has('dhuha') && hari.dhuha && dalamJendela(menit, menitDari(hari.dhuha))) {
        antrean.push({
          id,
          rec,
          dedup: `${tanggal}:sunnah-dhuha`,
          judul: 'Waktu Dhuha',
          body: 'Waktunya sholat Dhuha, dua rakaat atau lebih.',
          tag: `dhuha-${tanggal}`,
          url: '/sholat',
        });
      }
      if (
        sunnah.has('tahajud') &&
        hari.maghrib &&
        hari.subuh &&
        dalamJendela(menit, mulaiSepertigaMalam(hari.maghrib, hari.subuh))
      ) {
        antrean.push({
          id,
          rec,
          dedup: `${tanggal}:sunnah-tahajud`,
          judul: 'Sepertiga malam terakhir',
          body: 'Waktu yang dianjurkan untuk tahajud, doa, dan istighfar.',
          tag: `tahajud-${tanggal}`,
          url: '/sholat',
        });
      }

      const dzikir = [
        { jenis: 'dzikirPagi', jam: hari.subuh, nama: 'pagi' },
        { jenis: 'dzikirPetang', jam: hari.ashar, nama: 'petang' },
      ] as const;
      for (const d of dzikir) {
        if (!sunnah.has(d.jenis) || !d.jam) continue;
        if (!dalamJendela(menit, menitDari(d.jam) + MENIT_SETELAH_SHOLAT)) continue;
        antrean.push({
          id,
          rec,
          dedup: `${tanggal}:sunnah-${d.jenis}`,
          judul: `Dzikir ${d.nama}`,
          body: `Waktunya membaca Al-Ma'tsurat ${d.nama}`,
          tag: `${d.jenis}-${tanggal}`,
          url: '/dzikir',
        });
      }
    }
  }

  const penerimaVersi = Object.entries(semua).filter(
    ([, rec]) => rec.versiApp && rec.sunnah?.includes('versiBaru'),
  );
  if (penerimaVersi.length > 0) {
    const versiServer = await versiTerbaru(request.url);
    if (versiServer) {
      for (const [id, rec] of penerimaVersi) {
        if (!lebihBaru(versiServer, rec.versiApp!)) continue;
        antrean.push({
          id,
          rec,
          dedup: `versi:${versiServer}`,
          judul: 'Versi baru tersedia',
          body: `Ibadahku ${versiServer} sudah dirilis. Buka aplikasi lalu ketuk Muat ulang.`,
          tag: 'versi-baru',
          url: '/',
          info: true,
        });
      }
    }
  }

  let terkirim = 0;
  let dihapus = 0;
  let gagal = 0;

  for (let i = 0; i < antrean.length; i += PAKET) {
    await Promise.all(
      antrean.slice(i, i + PAKET).map(async (k) => {
        const { id, rec, judul, body, tag, url, info, ttl = TTL_PUSH_DETIK } = k;
        const kunciDedup = `push:terkirim:${id}:${k.dedup}`;
        const baru = await db.set(kunciDedup, 1, {
          nx: true,
          ex: info ? TTL_DEDUP_INFO_DETIK : TTL_DEDUP_DETIK,
        });
        if (!baru) return;
        try {
          await webpush.sendNotification(
            { endpoint: rec.endpoint, keys: rec.keys },
            JSON.stringify({ title: judul, body, tag, url }),
            info ? { TTL: 24 * 3600, urgency: 'normal' } : { TTL: ttl, urgency: 'high' },
          );
          terkirim++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await db.hdel(KUNCI_LANGGANAN, id);
            dihapus++;
          } else {
            // Lepas penanda agar dicoba lagi pada pemicu berikutnya
            await db.del(kunciDedup);
            gagal++;
            console.error('Push gagal', status ?? (e as Error).message);
          }
        }
      }),
    );
  }

  return json({ langganan: Object.keys(semua).length, terkirim, gagal, dihapus });
}
