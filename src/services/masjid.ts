import { hitungBearing } from '@/utils/bearing';
import type { Koordinat } from './geo';
import { HttpError, getJson } from './http';

const ENDPOINT = 'https://overpass-api.de/api/interpreter';
const TTL_CACHE_MS = 10 * 60 * 1000;
const BATAS_HASIL = 80;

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

const cache = new Map<string, { waktu: number; data: Masjid[] }>();

export async function cariMasjid(posisi: Koordinat, radius: number): Promise<Masjid[]> {
  // Koordinat yang dikirim ke layanan luar dibulatkan (± 110 m) demi privasi.
  const lat = Number(posisi.lat.toFixed(3));
  const lng = Number(posisi.lng.toFixed(3));
  const kunci = `${lat},${lng},${radius}`;

  const tersimpan = cache.get(kunci);
  if (tersimpan && Date.now() - tersimpan.waktu < TTL_CACHE_MS) return tersimpan.data;

  const kueri = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});out center tags ${BATAS_HASIL};`;

  const sibuk = (e: unknown) =>
    e instanceof HttpError && (e.status === 429 || e.status === 503 || e.status === 504);

  const minta = () =>
    getJson<{ elements?: ElemenOverpass[] }>(ENDPOINT, {
      method: 'POST',
      body: new URLSearchParams({ data: kueri }),
    });

  let res: { elements?: ElemenOverpass[] };
  try {
    try {
      res = await minta();
    } catch (e) {
      if (!sibuk(e)) throw e;
      await new Promise((selesai) => setTimeout(selesai, 2500));
      res = await minta();
    }
  } catch (e) {
    if (sibuk(e)) {
      throw new Error('Layanan peta sedang sibuk. Coba lagi beberapa saat lagi.', { cause: e });
    }
    throw e;
  }

  const data = (res.elements ?? [])
    .flatMap((el): Masjid[] => {
      const tags = el.tags ?? {};
      const pos = el.center
        ? { lat: el.center.lat, lng: el.center.lon }
        : el.lat !== undefined && el.lon !== undefined
          ? { lat: el.lat, lng: el.lon }
          : null;
      if (!pos) return [];
      const nama = tags.name ?? tags['name:id'] ?? tags['name:en'] ?? 'Tanpa nama';
      const sudut = hitungBearing(posisi.lat, posisi.lng, pos);
      return [
        {
          id: `${el.type}/${el.id}`,
          nama,
          jenis: jenisDari(nama, tags),
          jarak: jarakMeter(posisi, pos),
          arah: ARAH[Math.round(sudut / 45) % 8],
          alamat: alamatDari(tags),
          lat: pos.lat,
          lng: pos.lng,
        },
      ];
    })
    .sort((a, b) => a.jarak - b.jarak);

  cache.set(kunci, { waktu: Date.now(), data });
  return data;
}

export const formatJarak = (m: number) =>
  m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
