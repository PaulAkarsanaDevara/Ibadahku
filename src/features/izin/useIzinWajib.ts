import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { aktifkanPengingatSholat, setLokasi } from '@/features/setting/settingSlice';
import { cariLokasiDariKoordinat, getPosisi, IZIN_LOKASI_DITOLAK } from '@/services/geo';
import { mintaIzin, notifDidukung } from '@/services/notification';

export type StatusIzin = 'cek' | 'belum' | 'ditolak' | 'ok';

const KUNCI_LOKASI = 'lokasiDiizinkan';

const statusNotif = (): StatusIzin => {
  if (!notifDidukung() || Notification.permission === 'granted') return 'ok';
  return Notification.permission === 'denied' ? 'ditolak' : 'belum';
};

export async function statusLokasi(): Promise<StatusIzin> {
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

  // Diperiksa ulang saat pengguna kembali, misalnya setelah mengubah izin di pengaturan browser
  useEffect(() => {
    const segar = () => {
      setNotif(statusNotif());
      statusLokasi().then((s) =>
        setStatusLokasi((lama) => (lama === 'ditolak' && s === 'belum' ? lama : s)),
      );
    };
    segar();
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
