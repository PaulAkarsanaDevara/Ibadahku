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

const teks = (v: unknown, maks: number): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= maks;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await bacaBody(request)) as Record<string, unknown>;
  } catch {
    return json({ error: 'Permintaan tidak valid' }, 400);
  }

  const { subscription, lokasiId, lokasiNama, tz, waktu } = body as {
    subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
    lokasiId?: unknown;
    lokasiNama?: unknown;
    tz?: unknown;
    waktu?: unknown;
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
  if (daftarWaktu.length === 0) return json({ error: 'Pilih minimal satu waktu sholat' }, 400);

  const rec: Langganan = {
    endpoint,
    keys: { p256dh, auth },
    lokasiId,
    lokasiNama,
    tz,
    waktu: daftarWaktu,
    updatedAt: Date.now(),
  };
  await redis().hset(KUNCI_LANGGANAN, { [idLangganan(endpoint)]: rec });
  return json({ ok: true });
}
