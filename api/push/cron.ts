import * as webpush from 'web-push';
import { ambilJadwal, type JadwalBulan } from '../_lib/jadwal.js';
import {
  json,
  judulNotif,
  KUNCI_LANGGANAN,
  LABEL,
  redis,
  waktuLokal,
  type Langganan,
  type Waktu,
} from '../_lib/umum.js';

const TOLERANSI_MENIT = 2;
const TTL_DEDUP_DETIK = 26 * 3600;
const PAKET = 50;

interface Kiriman {
  id: string;
  rec: Langganan;
  waktu: Waktu;
  jam: string;
  tanggal: string;
  sebelum: number;
}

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
    if (!hari) continue;

    for (const waktu of rec.waktu) {
      const jam = hari[waktu];
      if (!jam) continue;
      const awal = rec.menitSebelum ?? 0;
      for (const sebelum of awal > 0 ? [awal, 0] : [0]) {
        const selisih = menit - (menitDari(jam) - sebelum);
        if (selisih >= 0 && selisih <= TOLERANSI_MENIT)
          antrean.push({ id, rec, waktu, jam, tanggal, sebelum });
      }
    }
  }

  let terkirim = 0;
  let dihapus = 0;

  for (let i = 0; i < antrean.length; i += PAKET) {
    await Promise.all(
      antrean.slice(i, i + PAKET).map(async ({ id, rec, waktu, jam, tanggal, sebelum }) => {
        const sufiks = sebelum > 0 ? `:${sebelum}` : '';
        const baru = await db.set(`push:terkirim:${id}:${tanggal}:${waktu}${sufiks}`, 1, {
          nx: true,
          ex: TTL_DEDUP_DETIK,
        });
        if (!baru) return;
        try {
          await webpush.sendNotification(
            { endpoint: rec.endpoint, keys: rec.keys },
            JSON.stringify({
              title: judulNotif(LABEL[waktu], sebelum),
              body: `Pukul ${jam} · ${rec.lokasiNama}`,
              tag: `${waktu}-${tanggal}-${sebelum}`,
              url: '/sholat',
            }),
            { TTL: 300, urgency: 'high' },
          );
          terkirim++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await db.hdel(KUNCI_LANGGANAN, id);
            dihapus++;
          }
        }
      }),
    );
  }

  return json({ langganan: Object.keys(semua).length, terkirim, dihapus });
}
