import { diApk } from '@/native/platform';
import { hitungBearing } from '@/utils/bearing';
import type { Koordinat } from './geo';
import { HttpError, getJson } from './http';

// Jalur langsung dari browser. overpass.openstreetmap.fr hanya melayani permintaan dari browser,
// jadi dicoba lebih dulu di sini; overpass-api.de terakhir karena sering penuh atau menolak permintaan.
const SERVER_OVERPASS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];
const TTL_CACHE_MS = 10 * 60 * 1000;
const BATAS_HASIL = 1500;
const PELUASAN_M = 900;

export const OPSI_RADIUS = [1000, 3000, 5000];

export interface Masjid {
  id: string;
  nama: string;
  jenis: string;
  jarak: number;
  arah: string;
  alamat: string | null;
  lat: number;
  lng: number;
}

interface ElemenOverpass {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const ARAH = [
  'utara',
  'timur laut',
  'timur',
  'tenggara',
  'selatan',
  'barat daya',
  'barat',
  'barat laut',
];
const rad = (d: number) => (d * Math.PI) / 180;

function jarakMeter(a: Koordinat, b: Koordinat) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function jenisDari(nama: string, tags: Record<string, string>) {
  if (/mu?shol+a|musala|surau|langgar/i.test(nama)) return 'Musholla';
  if (tags.building === 'mosque' || /masjid|jami/i.test(nama)) return 'Masjid';
  return 'Masjid atau musholla';
}

function alamatDari(tags: Record<string, string>) {
  const jalan = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
  const bagian = [
    jalan,
    tags['addr:suburb'] ?? tags['addr:village'],
    tags['addr:city'] ?? tags['addr:subdistrict'],
  ].filter(Boolean);
  return bagian.length > 0 ? bagian.join(', ') : null;
}

const cache = new Map<string, { waktu: number; elemen: ElemenOverpass[] }>();

// Titik pusat dibulatkan ke kotak ± 1 km sebelum dikirim, jarak dihitung lokal dari posisi asli.
const snap = (x: number) => Math.round(x * 100) / 100;

// Server menjawab tetapi menolak atau error (429, 502, 504, 406, dan sebagainya).
const ditolak = (e: unknown) => e instanceof HttpError && e.status !== undefined;

async function langsungKeOverpass(lat: number, lng: number, radius: number) {
  const kueri = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius + PELUASAN_M},${lat},${lng});out center tags ${BATAS_HASIL};`;
  let terakhir: unknown;
  for (const server of SERVER_OVERPASS) {
    try {
      const res = await getJson<{ elements?: ElemenOverpass[] }>(server, {
        method: 'POST',
        body: new URLSearchParams({ data: kueri }),
      });
      return res.elements ?? [];
    } catch (e) {
      terakhir = e;
    }
  }
  throw terakhir;
}

async function ambilElemen(lat: number, lng: number, radius: number) {
  // APK tidak punya proxy /api, jadi langsung ke Overpass
  if (diApk) return langsungKeOverpass(lat, lng, radius);
  try {
    const res = await getJson<{ elements?: ElemenOverpass[] }>('/api/masjid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng, radius }),
    });
    return res.elements ?? [];
  } catch (e) {
    // Proxy tidak ada (dev lokal, Docker) atau gagal: coba Overpass langsung dari perangkat.
    const proxyGagal =
      e instanceof SyntaxError ||
      (e instanceof HttpError && e.status !== undefined && e.status !== 400);
    if (proxyGagal) return langsungKeOverpass(lat, lng, radius);
    throw e;
  }
}

export async function cariMasjid(posisi: Koordinat, radius: number): Promise<Masjid[]> {
  const lat = snap(posisi.lat);
  const lng = snap(posisi.lng);
  const kunci = `${lat},${lng},${radius}`;

  let tersimpan = cache.get(kunci);
  if (!tersimpan || Date.now() - tersimpan.waktu >= TTL_CACHE_MS) {
    try {
      tersimpan = { waktu: Date.now(), elemen: await ambilElemen(lat, lng, radius) };
    } catch (e) {
      if (ditolak(e)) {
        throw new Error('Layanan peta sedang sibuk. Coba lagi beberapa saat lagi.', { cause: e });
      }
      throw e;
    }
    cache.set(kunci, tersimpan);
  }

  return tersimpan.elemen
    .flatMap((el): Masjid[] => {
      const tags = el.tags ?? {};
      const pos = el.center
        ? { lat: el.center.lat, lng: el.center.lon }
        : el.lat !== undefined && el.lon !== undefined
          ? { lat: el.lat, lng: el.lon }
          : null;
      if (!pos) return [];
      const jarak = jarakMeter(posisi, pos);
      if (jarak > radius) return [];
      const nama = tags.name ?? tags['name:id'] ?? tags['name:en'] ?? 'Tanpa nama';
      const sudut = hitungBearing(posisi.lat, posisi.lng, pos);
      return [
        {
          id: `${el.type}/${el.id}`,
          nama,
          jenis: jenisDari(nama, tags),
          jarak,
          arah: ARAH[Math.round(sudut / 45) % 8],
          alamat: alamatDari(tags),
          lat: pos.lat,
          lng: pos.lng,
        },
      ];
    })
    .sort((a, b) => a.jarak - b.jarak);
}

export const formatJarak = (m: number) =>
  m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
