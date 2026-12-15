import { useCallback, useEffect, useRef, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';
import { useAppDispatch } from '@/app/hooks';
import { aktifkanPengingatSholat, setLokasi } from '@/features/setting/settingSlice';
import { cariLokasiDariKoordinat, getPosisi, IZIN_LOKASI_DITOLAK } from '@/services/geo';
import { diApk } from '@/native/platform';
import { izinNotif, mintaIzin, notifDidukung, segarkanIzin } from '@/services/notification';

export type StatusIzin = 'cek' | 'belum' | 'ditolak' | 'ok';

const KUNCI_LOKASI = 'lokasiDiizinkan';

const statusNotif = (): StatusIzin => {
  if (!notifDidukung() || izinNotif() === 'granted') return 'ok';
  return izinNotif() === 'denied' ? 'ditolak' : 'belum';
};

export async function statusLokasi(): Promise<StatusIzin> {
  if (diApk) {
    // Gagal diperiksa berarti layanan lokasi HP dimatikan; pengguna tidak ditahan
    const izin = await Geolocation.checkPermissions().catch(() => null);
    if (!izin || izin.coarseLocation === 'granted') return 'ok';
    return izin.coarseLocation === 'denied' ? 'ditolak' : 'belum';
  }
  if (!('geolocation' in navigator)) return 'ok';
  const izin = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null);
  if (izin?.state === 'granted') return 'ok';
  if (izin?.state === 'denied') {
    localStorage.removeItem(KUNCI_LOKASI);
    return 'ditolak';
  }
  // Safari dan Firefox bisa tetap melapor 'prompt' meski sudah pernah diizinkan
  return localStorage.getItem(KUNCI_LOKASI) === '1' ? 'ok' : 'belum';
}

export function useIzinWajib() {
  const dispatch = useAppDispatch();
  const [notif, setNotif] = useState(statusNotif);
  const [lokasi, setStatusLokasi] = useState<StatusIzin>('cek');
  const [mencari, setMencari] = useState(false);
  const notifSebelumnya = useRef(notif);
  const notifDiketahui = useRef(!diApk);

  // Diperiksa ulang saat pengguna kembali, misalnya setelah mengubah izin di pengaturan browser
  useEffect(() => {
    const segar = async () => {
      await segarkanIzin().catch(() => undefined);
      // Hasil pemeriksaan pertama di APK bukan izin yang baru diberikan
      if (!notifDiketahui.current) {
        notifDiketahui.current = true;
        notifSebelumnya.current = statusNotif();
      }
      setNotif(statusNotif());
      const s = await statusLokasi();
      setStatusLokasi((lama) => (lama === 'ditolak' && s === 'belum' ? lama : s));
    };
    void segar();
    window.addEventListener('focus', segar);
    document.addEventListener('visibilitychange', segar);
    return () => {
      window.removeEventListener('focus', segar);
      document.removeEventListener('visibilitychange', segar);
    };
  }, []);

  useEffect(() => {
    if (notif === 'ok' && notifSebelumnya.current !== 'ok') dispatch(aktifkanPengingatSholat());
    notifSebelumnya.current = notif;
  }, [notif, dispatch]);

  const izinkanNotif = useCallback(async () => {
    await mintaIzin();
    setNotif(statusNotif());
  }, []);

  const izinkanLokasi = useCallback(async () => {
    setMencari(true);
    try {
      const posisi = await getPosisi();
      localStorage.setItem(KUNCI_LOKASI, '1');
      setStatusLokasi('ok');
      const kota = await cariLokasiDariKoordinat(posisi).catch(() => null);
      if (kota) dispatch(setLokasi(kota));
    } catch (e) {
      // Sinyal lemah atau GPS mati bukan penolakan, jadi pengguna tidak ditahan
      const ditolak = e instanceof Error && e.message === IZIN_LOKASI_DITOLAK;
      if (!ditolak) localStorage.setItem(KUNCI_LOKASI, '1');
      setStatusLokasi(ditolak ? 'ditolak' : 'ok');
    } finally {
      setMencari(false);
    }
  }, [dispatch]);

  return { notif, lokasi, mencari, izinkanNotif, izinkanLokasi };
}
