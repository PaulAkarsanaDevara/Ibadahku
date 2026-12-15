import { Geolocation } from '@capacitor/geolocation';
import { diApk } from '@/native/platform';
import type { Lokasi } from '@/types';
import { getJson } from './http';
import { cariKota } from './lokasi';

export interface Koordinat {
  lat: number;
  lng: number;
}

export const IZIN_LOKASI_DITOLAK = 'Izin lokasi ditolak';

const OPSI_POSISI = { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 };

async function posisiApk(): Promise<Koordinat> {
  try {
    let izin = await Geolocation.checkPermissions();
    if (izin.coarseLocation !== 'granted') izin = await Geolocation.requestPermissions();
    if (izin.coarseLocation !== 'granted') throw new Error(IZIN_LOKASI_DITOLAK);
    const { coords } = await Geolocation.getCurrentPosition(OPSI_POSISI);
    return { lat: coords.latitude, lng: coords.longitude };
  } catch (e) {
    if (e instanceof Error && e.message === IZIN_LOKASI_DITOLAK) throw e;
    throw new Error('Lokasi tidak dapat ditentukan', { cause: e });
  }
}

export function getPosisi(): Promise<Koordinat> {
  if (diApk) return posisiApk();
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Perangkat tidak mendukung GPS'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) =>
        reject(
          new Error(
            e.code === e.PERMISSION_DENIED ? IZIN_LOKASI_DITOLAK : 'Lokasi tidak dapat ditentukan',
          ),
        ),
      OPSI_POSISI,
    );
  });
}

interface NominatimResponse {
  address?: Record<string, string>;
}

const bersihkan = (s: string) =>
  s
    .replace(/^(kota administrasi|kota|kabupaten|kab\.?)\s+/i, '')
    .replace(/^daerah khusus ibukota\s+/i, '')
    .trim();

// Nama isian kecamatan di OpenStreetMap tidak seragam antar daerah, jadi dicoba berurutan
const ISIAN_WILAYAH = ['municipality', 'city_district', 'district', 'town', 'village', 'suburb'];
// Batas layanan Nominatim satu permintaan per detik
const JEDA_NOMINATIM_MS = 1100;

function namaWilayah(a: Record<string, string>, kota: string) {
  const namaKota = kota.replace(/^(kota|kab\.?)\s+/i, '').toLowerCase();
  return ISIAN_WILAYAH.map((k) => a[k]?.replace(/^(kecamatan|kec\.?)\s+/i, '').trim()).find(
    (v) =>
      v &&
      bersihkan(v).toLowerCase() !== namaKota &&
      !/^jakarta (pusat|utara|barat|selatan|timur)$/i.test(v),
  );
}

async function alamatDari({ lat, lng }: Koordinat, zoom: number) {
  const res = await getJson<NominatimResponse>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=${zoom}&accept-language=id&lat=${lat.toFixed(2)}&lon=${lng.toFixed(2)}`,
  );
  return res.address ?? {};
}

// Di sebagian daerah tingkat kecamatan tidak memuat nama wilayah atau kotanya,
// jadi dilengkapi dari tingkat yang lebih rinci
async function cariAlamat(titik: Koordinat) {
  const a = await alamatDari(titik, 12);
  if ((a.city || a.county || a.regency) && namaWilayah(a, a.city ?? '')) return a;
  await new Promise((r) => setTimeout(r, JEDA_NOMINATIM_MS));
  const rinci = await alamatDari(titik, 14).catch(() => ({}));
  return { ...rinci, ...a };
}

export async function cariLokasiDariKoordinat(titik: Koordinat): Promise<Lokasi | null> {
  const a: Record<string, string> = await cariAlamat(titik);
  const kandidat = [
    a.city,
    a.regency,
    a.county,
    a.town,
    a.municipality,
    a.city_district,
    a.state_district,
    a.district,
    a.state,
  ]
    .filter((v): v is string => Boolean(v))
    .map(bersihkan);

  for (const nama of kandidat) {
    for (const kata of [nama, nama.split(/\s+/)[0]]) {
      const hasil = await cariKota(kata);
      if (hasil.length === 0) continue;
      const kota = Boolean(a.city) && !a.regency;
      const cocok = hasil.find((h) =>
        kota ? h.lokasi.startsWith('KOTA') : h.lokasi.startsWith('KAB'),
      );
      const lokasi = cocok ?? hasil[0];
      return { ...lokasi, area: namaWilayah(a, lokasi.lokasi) };
    }
  }
  return null;
}
