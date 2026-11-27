import { addDays } from 'date-fns';
import { useAppSelector } from '@/app/hooks';
import { labelLokasi } from '@/services/lokasi';
import { ambilHari, cariWaktuBerikutnya, kunciBulan } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

export function useJadwal() {
  const { lokasiId, lokasiNama, lokasiArea } = useAppSelector((s) => s.setting);
  const lokasiLabel = labelLokasi(lokasiNama, lokasiArea);
  const now = useNow();

  const besokDate = addDays(now, 1);
  const bulanIni = kunciBulan(now);
  const bulanBesok = kunciBulan(besokDate);

  const { data, error, isLoading, refetch } = useGetJadwalBulanQuery({ lokasiId, bulan: bulanIni });
  const { data: dataBesok } = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanBesok },
    { skip: bulanBesok === bulanIni },
  );

  const hariIni = ambilHari(data, now);
  const besok = ambilHari(bulanBesok === bulanIni ? data : dataBesok, besokDate);
  const berikutnya = cariWaktuBerikutnya(hariIni, besok, now);

  return {
    now,
    lokasiId,
    lokasiLabel,
    data,
    hariIni,
    besok,
    berikutnya,
    error,
    isLoading,
    refetch,
  };
}
