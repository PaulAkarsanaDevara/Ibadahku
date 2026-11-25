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

export async function cariLokasiDariKoordinat({ lat, lng }: Koordinat): Promise<Lokasi | null> {
  const res = await getJson<NominatimResponse>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=id&lat=${lat.toFixed(2)}&lon=${lng.toFixed(2)}`,
  );
  const a = res.address ?? {};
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
      return cocok ?? hasil[0];
    }
  }
  return null;
}
