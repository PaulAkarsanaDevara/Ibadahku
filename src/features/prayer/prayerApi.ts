import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { config } from '@/config';
import { getJadwalCache, putJadwalCache } from '@/db/queries';
import { getJson } from '@/services/http';
import type { JadwalBulan } from '@/types';

interface JadwalResponse {
  status: boolean;
  message: string;
  data: { jadwal: JadwalBulan };
}

export interface JadwalArg {
  lokasiId: string;
  bulan: string;
}

export const prayerApi = createApi({
  reducerPath: 'prayerApi',
  baseQuery: fakeBaseQuery<string>(),
  endpoints: (build) => ({
    getJadwalBulan: build.query<JadwalBulan, JadwalArg>({
      async queryFn({ lokasiId, bulan }) {
        try {
          const cache = await getJadwalCache(lokasiId, bulan);
          if (cache) return { data: cache.data };

          const res = await getJson<JadwalResponse>(
            `${config.prayerApi}/sholat/jadwal/${lokasiId}/${bulan}`,
          );
          if (!res.status) return { error: res.message };

          await putJadwalCache({ lokasiId, bulan, data: res.data.jadwal, fetchedAt: Date.now() });
          return { data: res.data.jadwal };
        } catch (e) {
          return { error: e instanceof Error ? e.message : 'Gagal memuat jadwal' };
        }
      },
    }),
  }),
});

export const { useGetJadwalBulanQuery } = prayerApi;
