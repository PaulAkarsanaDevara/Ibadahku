import { bacaBody, json, redis } from './_lib/umum.js';

// overpass.openstreetmap.fr sengaja tidak dipakai di sini: server itu menolak permintaan dari server (403).
// Urutan: overpass-api.de terakhir karena sering penuh atau menolak permintaan.
const SERVER_OVERPASS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];
const OPSI_RADIUS = [1000, 3000, 5000];
const PELUASAN_M = 900;
const BATAS_AMBIL = 1500;
const BATAS_HASIL = 400;
const TIMEOUT_MS = [8000, 6000, 6000];
const SEGAR_MS = 24 * 3600 * 1000;
const TTL_REDIS_DETIK = 30 * 24 * 3600;
const KUNCI_TAG = [
  'name',
  'name:id',
  'name:en',
  'building',
  'addr:street',
  'addr:housenumber',
  'addr:suburb',
  'addr:village',
  'addr:city',
  'addr:subdistrict',
];

interface ElemenMentah {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface Tersimpan {
  waktu: number;
  elements: ElemenMentah[];
}

const snap = (x: number) => Math.round(x * 100) / 100;

const rad = (d: number) => (d * Math.PI) / 180;

function jarakDariPusat(el: ElemenMentah, lat: number, lng: number) {
  const la = el.center?.lat ?? el.lat;
  const lo = el.center?.lon ?? el.lon;
  if (la === undefined || lo === undefined) return Infinity;
  const h =
    Math.sin(rad(la - lat) / 2) ** 2 +
    Math.cos(rad(lat)) * Math.cos(rad(la)) * Math.sin(rad(lo - lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function ringkas(el: ElemenMentah): ElemenMentah {
  const tags: Record<string, string> = {};
  for (const k of KUNCI_TAG) if (el.tags?.[k]) tags[k] = el.tags[k];
  return { type: el.type, id: el.id, lat: el.lat, lon: el.lon, center: el.center, tags };
}

async function dariOverpass(lat: number, lng: number, radius: number) {
  const kueri = `[out:json][timeout:15];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius + PELUASAN_M},${lat},${lng});out center tags ${BATAS_AMBIL};`;

  for (const [urutan, server] of SERVER_OVERPASS.entries()) {
    try {
      const res = await fetch(server, {
        method: 'POST',
        body: new URLSearchParams({ data: kueri }),
        headers: { 'User-Agent': 'Ibadahku/1.0 (PWA ibadah; proxy pencarian masjid)' },
        signal: AbortSignal.timeout(TIMEOUT_MS[urutan]),
      });
      if (!res.ok) continue;
      const body = (await res.json()) as { elements?: ElemenMentah[] };
      if (Array.isArray(body.elements)) {
        // Overpass memotong hasil tanpa urutan jarak, jadi urutkan dan ambil yang terdekat dari pusat kotak.
        return body.elements
          .sort((a, b) => jarakDariPusat(a, lat, lng) - jarakDariPusat(b, lat, lng))
          .slice(0, BATAS_HASIL)
          .map(ringkas);
      }
    } catch {
      /* coba server berikutnya */
    }
  }
  return null;
}

function dbOpsional() {
  try {
    return redis();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: { lat?: unknown; lng?: unknown; radius?: unknown };
  try {
    body = (await bacaBody(request)) as typeof body;
  } catch {
    return json({ error: 'Permintaan tidak valid' }, 400);
  }

  const { lat, lng, radius } = body;
  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    typeof radius !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180 ||
    !OPSI_RADIUS.includes(radius)
  ) {
    return json({ error: 'Koordinat atau radius tidak valid' }, 400);
  }

  const pusatLat = snap(lat);
  const pusatLng = snap(lng);
  const kunci = `masjid:${pusatLat}:${pusatLng}:${radius}`;
  const db = dbOpsional();

  const cache = await (async () => {
    try {
      return db ? await db.get<Tersimpan>(kunci) : null;
    } catch {
      return null;
    }
  })();
  if (cache && Date.now() - cache.waktu < SEGAR_MS) {
    return json({ elements: cache.elements, sumber: 'cache' });
  }

  const baru = await dariOverpass(pusatLat, pusatLng, radius);
  if (baru) {
    try {
      await db?.set(kunci, { waktu: Date.now(), elements: baru } satisfies Tersimpan, {
        ex: TTL_REDIS_DETIK,
      });
    } catch {
      /* cache bersifat opsional */
    }
    return json({ elements: baru, sumber: 'langsung' });
  }

  if (cache) return json({ elements: cache.elements, sumber: 'cache-lama' });
  return json({ error: 'Layanan peta sedang sibuk' }, 502);
}
