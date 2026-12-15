import { useEffect, useMemo } from 'react';
import { addDays } from 'date-fns';
import { useAppSelector } from '@/app/hooks';
import { diApk } from '@/native/platform';
import { WidgetJadwal } from '@/native/widget';
import { ambilHari, kunciBulan, kunciHari } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

const JUMLAH_HARI = 14;

/** Mengirim jadwal ke widget layar utama, yang dihitung sendiri oleh Android */
export default function SinkronWidget() {
  const { lokasiId, lokasiNama } = useAppSelector((s) => s.setting);
  const now = useNow(60_000);
  const hariKe = now.toDateString();
  const bulanIni = kunciBulan(now);
  const bulanAkhir = kunciBulan(addDays(now, JUMLAH_HARI - 1));

  const { data } = useGetJadwalBulanQuery({ lokasiId, bulan: bulanIni }, { skip: !diApk });
  const { data: dataAkhir } = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanAkhir },
    { skip: !diApk || bulanAkhir === bulanIni },
  );

  const muatan = useMemo(() => {
    const hari = Array.from({ length: JUMLAH_HARI }, (_, i) => addDays(now, i)).flatMap((dasar) => {
      const j = ambilHari(kunciBulan(dasar) === bulanIni ? data : dataAkhir, dasar);
      return j ? [{ t: kunciHari(dasar), w: [j.subuh, j.dzuhur, j.ashar, j.maghrib, j.isya] }] : [];
    });
    return hari.length > 0 ? JSON.stringify({ lokasi: lokasiNama, hari }) : null;
    // hariKe memuat ulang tanggal yang dikirim setiap pergantian hari
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dataAkhir, bulanIni, lokasiNama, hariKe]);

  useEffect(() => {
    if (!diApk || !muatan) return;
    WidgetJadwal.simpan({ data: muatan }).catch((e: unknown) =>
      console.warn('Gagal memperbarui widget', e),
    );
  }, [muatan]);

  return null;
}
