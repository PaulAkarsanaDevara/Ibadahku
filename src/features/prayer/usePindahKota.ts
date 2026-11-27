import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { statusLokasi } from '@/features/izin/useIzinWajib';
import { setLokasi } from '@/features/setting/settingSlice';
import { cariLokasiDariKoordinat, getPosisi, type Koordinat } from '@/services/geo';
import type { Lokasi } from '@/types';
import { jarakMeter } from '@/utils/bearing';

const KUNCI = 'pindahKota';
const JARAK_MIN_M = 15_000;
const JEDA_CEK_MS = 10 * 60 * 1000;

interface Catatan {
  titik?: Koordinat;
  abaikanId?: string;
}

function baca(): Catatan {
  try {
    return (JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Catatan | null) ?? {};
  } catch {
    return {};
  }
}

const simpan = (c: Catatan) => localStorage.setItem(KUNCI, JSON.stringify(c));

// Hanya titik bulat yang disimpan, sama dengan yang dikirim untuk mencari nama kota
const bulatkan = ({ lat, lng }: Koordinat): Koordinat => ({
  lat: Math.round(lat * 100) / 100,
  lng: Math.round(lng * 100) / 100,
});

export function usePindahKota() {
  const dispatch = useAppDispatch();
  const aktif = useAppSelector((s) => s.setting.deteksiPindah);
  const lokasiId = useAppSelector((s) => s.setting.lokasiId);
  const [temuan, setTemuan] = useState<{ kota: Lokasi; titik: Koordinat } | null>(null);
  const idSekarang = useRef(lokasiId);

  useEffect(() => {
    idSekarang.current = lokasiId;
  }, [lokasiId]);

  useEffect(() => {
    if (!aktif) {
      localStorage.removeItem(KUNCI);
      return;
    }
    let batal = false;
    let sibuk = false;
    let terakhir = 0;

    async function cek() {
      if (sibuk || document.visibilityState !== 'visible' || !navigator.onLine) return;
      if (Date.now() - terakhir < JEDA_CEK_MS) return;
      sibuk = true;
      try {
        if ((await statusLokasi()) !== 'ok') return;
        const titik = bulatkan(await getPosisi());
        terakhir = Date.now();
        const catatan = baca();
        if (catatan.titik && jarakMeter(catatan.titik, titik) < JARAK_MIN_M) return;
        const kota = await cariLokasiDariKoordinat(titik);
        if (batal || !kota) return;
        if (kota.id === idSekarang.current) {
          simpan({ titik });
          setTemuan(null);
          // Masih satu kota, cukup perbarui nama wilayahnya
          dispatch(setLokasi(kota));
        } else if (kota.id === catatan.abaikanId) {
          simpan({ ...catatan, titik });
        } else {
          setTemuan({ kota, titik });
        }
      } catch {
        // Gagal membaca GPS atau jaringan: dicoba lagi saat aplikasi dibuka berikutnya
      } finally {
        sibuk = false;
      }
    }

    void cek();
    document.addEventListener('visibilitychange', cek);
    window.addEventListener('online', cek);
    return () => {
      batal = true;
      document.removeEventListener('visibilitychange', cek);
      window.removeEventListener('online', cek);
    };
  }, [aktif, dispatch]);

  const ganti = useCallback(() => {
    if (!temuan) return;
    simpan({ titik: temuan.titik });
    dispatch(setLokasi(temuan.kota));
    setTemuan(null);
  }, [temuan, dispatch]);

  const abaikan = useCallback(() => {
    if (!temuan) return;
    simpan({ titik: temuan.titik, abaikanId: temuan.kota.id });
    setTemuan(null);
  }, [temuan]);

  // Disembunyikan bila pengguna sudah memilih kota itu secara manual
  const kota = aktif && temuan && temuan.kota.id !== lokasiId ? temuan.kota : null;

  return { kota, ganti, abaikan };
}
