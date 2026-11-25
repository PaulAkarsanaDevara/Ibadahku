import {
  bacaBody,
  idLangganan,
  json,
  KUNCI_LANGGANAN,
  redis,
  WAKTU,
  zonaValid,
  type Langganan,
  type Waktu,
} from '../_lib/umum.js';
import { JENIS_SUNNAH, type JenisSunnah } from '../_lib/sunnah.js';

const teks = (v: unknown, maks: number): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= maks;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await bacaBody(request)) as Record<string, unknown>;
  } catch {
    return json({ error: 'Permintaan tidak valid' }, 400);
  }

  const {
    subscription,
    lokasiId,
    lokasiNama,
    tz,
    waktu,
    menitSebelum,
    sunnah,
    versiApp,
    iqamah,
    menitAkhir,
  } = body as {
    subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
    lokasiId?: unknown;
    lokasiNama?: unknown;
    tz?: unknown;
    waktu?: unknown;
    menitSebelum?: unknown;
    sunnah?: unknown;
    versiApp?: unknown;
    iqamah?: unknown;
    menitAkhir?: unknown;
  };

  const endpoint = subscription?.endpoint;
  const p256dh = subscription?.keys?.p256dh;
  const auth = subscription?.keys?.auth;

  if (
    !teks(endpoint, 1024) ||
    !endpoint.startsWith('https://') ||
    !teks(p256dh, 256) ||
    !teks(auth, 128) ||
    !teks(lokasiId, 64) ||
    !/^[a-z0-9]+$/i.test(lokasiId) ||
    !teks(lokasiNama, 120) ||
    !teks(tz, 64) ||
    !zonaValid(tz) ||
    !Array.isArray(waktu)
  ) {
    return json({ error: 'Data langganan tidak valid' }, 400);
  }

  const daftarWaktu = [...new Set(waktu)].filter((w): w is Waktu =>
    (WAKTU as readonly unknown[]).includes(w),
  );
  const daftarSunnah = Array.isArray(sunnah)
    ? [...new Set(sunnah)].filter((s): s is JenisSunnah =>
        (JENIS_SUNNAH as readonly unknown[]).includes(s),
      )
    : [];
  if (daftarWaktu.length === 0 && daftarSunnah.length === 0) {
    return json({ error: 'Pilih minimal satu pengingat' }, 400);
  }

  const sebelum =
    typeof menitSebelum === 'number' &&
    Number.isInteger(menitSebelum) &&
    menitSebelum >= 0 &&
    menitSebelum <= 60
      ? menitSebelum
      : 0;

  const daftarIqamah: Partial<Record<Waktu, number>> = {};
  if (iqamah && typeof iqamah === 'object') {
    for (const w of daftarWaktu) {
      const m = (iqamah as Record<string, unknown>)[w];
      if (w !== 'imsak' && typeof m === 'number' && Number.isInteger(m) && m >= 1 && m <= 60) {
        daftarIqamah[w] = m;
      }
    }
  }

  const akhir =
    typeof menitAkhir === 'number' &&
    Number.isInteger(menitAkhir) &&
    menitAkhir >= 1 &&
    menitAkhir <= 60
      ? menitAkhir
      : 0;

  const rec: Langganan = {
    endpoint,
    keys: { p256dh, auth },
    lokasiId,
    lokasiNama,
    tz,
    waktu: daftarWaktu,
    menitSebelum: sebelum,
    iqamah: daftarIqamah,
    menitAkhir: akhir,
    sunnah: daftarSunnah,
    versiApp:
      typeof versiApp === 'string' && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(versiApp)
        ? versiApp
        : undefined,
    updatedAt: Date.now(),
  };
  await redis().hset(KUNCI_LANGGANAN, { [idLangganan(endpoint)]: rec });
  return json({ ok: true });
}
