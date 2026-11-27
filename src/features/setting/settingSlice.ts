import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { config } from '@/config';
import { QARI, QARI_AWAL } from '@/features/quran/qari';
import { sunnahAwal, type JenisSunnah, type SunnahAktif } from '@/services/sunnah';
import type { Lokasi, Tema, WaktuSholat } from '@/types';

type NotifAktif = Record<WaktuSholat, boolean>;

export const OPSI_SEBELUM = [0, 5, 10, 15, 30];

export type WaktuIqamah = Exclude<WaktuSholat, 'imsak'>;
export type MenitIqamah = Record<WaktuIqamah, number>;
export const OPSI_IQAMAH = [3, 5, 10, 15, 20, 25, 30];
const iqamahAwal: MenitIqamah = { subuh: 15, dzuhur: 10, ashar: 10, maghrib: 5, isya: 10 };
export const OPSI_AKHIR = [10, 15, 20, 30];
export const OPSI_SKALA_TEKS = [90, 100, 115, 130];

interface SettingState {
  tema: Tema;
  lokasiId: string;
  lokasiNama: string;
  lokasiArea: string;
  deteksiPindah: boolean;
  fontSizeArab: number;
  skalaTeks: number;
  showLatin: boolean;
  showTerjemah: boolean;
  showTajwid: boolean;
  notifAktif: NotifAktif;
  notifSebelum: number;
  adzanAktif: boolean;
  adzanWaktu: NotifAktif;
  siagaAktif: boolean;
  siagaLayar: boolean;
  sunnahAktif: SunnahAktif;
  iqamahAktif: boolean;
  iqamahNotif: boolean;
  iqamahMenit: MenitIqamah;
  akhirAktif: boolean;
  akhirMenit: number;
  qariId: string;
}

interface Tampilan {
  fontSizeArab: number;
  showLatin: boolean;
  showTerjemah: boolean;
  showTajwid: boolean;
}

const tampilanAwal: Tampilan = {
  fontSizeArab: 28,
  showLatin: true,
  showTerjemah: true,
  showTajwid: false,
};

const notifAwal: NotifAktif = {
  imsak: false,
  subuh: true,
  dzuhur: true,
  ashar: true,
  maghrib: true,
  isya: true,
};

const adzanAwal: NotifAktif = {
  imsak: false,
  subuh: true,
  dzuhur: true,
  ashar: true,
  maghrib: true,
  isya: true,
};

function baca<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

function muat(): SettingState {
  const lokasi = baca<Lokasi>('lokasi');
  const tampilan = baca<Tampilan>('tampilan') ?? tampilanAwal;
  const notif = baca<Partial<NotifAktif>>('notifAktif') ?? {};
  const adzanWaktu = baca<Partial<NotifAktif>>('adzanWaktu') ?? {};
  const sunnah = baca<Partial<SunnahAktif>>('sunnahAktif') ?? {};
  const iqamah = baca<Partial<MenitIqamah>>('iqamahMenit') ?? {};
  const qari = localStorage.getItem('qariId');
  const sebelum = localStorage.getItem('notifSebelum');
  const skala = Number(localStorage.getItem('skalaTeks'));
  const akhir = Number(localStorage.getItem('akhirMenit'));
  return {
    tema: (localStorage.getItem('tema') as Tema | null) ?? 'system',
    lokasiId: lokasi?.id ?? config.defaultLokasiId,
    lokasiNama: lokasi?.lokasi ?? config.defaultLokasiNama,
    lokasiArea: lokasi?.area ?? '',
    deteksiPindah: localStorage.getItem('deteksiPindah') === '1',
    ...tampilanAwal,
    ...tampilan,
    skalaTeks: OPSI_SKALA_TEKS.includes(skala) ? skala : 100,
    notifAktif: { ...notifAwal, ...notif },
    adzanAktif: localStorage.getItem('adzanAktif') === '1',
    adzanWaktu: { ...adzanAwal, ...adzanWaktu },
    siagaAktif: localStorage.getItem('siagaAktif') !== '0',
    siagaLayar: localStorage.getItem('siagaLayar') === '1',
    sunnahAktif: { ...sunnahAwal, ...sunnah },
    iqamahAktif: localStorage.getItem('iqamahAktif') !== '0',
    iqamahNotif: localStorage.getItem('iqamahNotif') === '1',
    iqamahMenit: { ...iqamahAwal, ...iqamah },
    akhirAktif: localStorage.getItem('akhirAktif') !== '0',
    akhirMenit: OPSI_AKHIR.includes(akhir) ? akhir : 15,
    notifSebelum: OPSI_SEBELUM.includes(Number(sebelum)) ? Number(sebelum) : 0,
    qariId: QARI.some((q) => q.id === qari) ? (qari as string) : QARI_AWAL,
  };
}

const simpanTampilan = (s: SettingState) =>
  localStorage.setItem(
    'tampilan',
    JSON.stringify({
      fontSizeArab: s.fontSizeArab,
      showLatin: s.showLatin,
      showTerjemah: s.showTerjemah,
      showTajwid: s.showTajwid,
    }),
  );

const settingSlice = createSlice({
  name: 'setting',
  initialState: muat(),
  reducers: {
    setTema(state, action: PayloadAction<Tema>) {
      state.tema = action.payload;
      localStorage.setItem('tema', action.payload);
    },
    setSkalaTeks(state, action: PayloadAction<number>) {
      state.skalaTeks = action.payload;
      localStorage.setItem('skalaTeks', String(action.payload));
    },
    setLokasi(state, action: PayloadAction<Lokasi>) {
      state.lokasiId = action.payload.id;
      state.lokasiNama = action.payload.lokasi;
      state.lokasiArea = action.payload.area ?? '';
      localStorage.setItem('lokasi', JSON.stringify(action.payload));
    },
    setDeteksiPindah(state, action: PayloadAction<boolean>) {
      state.deteksiPindah = action.payload;
      localStorage.setItem('deteksiPindah', action.payload ? '1' : '0');
    },
    setFontSizeArab(state, action: PayloadAction<number>) {
      state.fontSizeArab = Math.min(48, Math.max(20, action.payload));
      simpanTampilan(state);
    },
    setShowLatin(state, action: PayloadAction<boolean>) {
      state.showLatin = action.payload;
      simpanTampilan(state);
    },
    setShowTerjemah(state, action: PayloadAction<boolean>) {
      state.showTerjemah = action.payload;
      simpanTampilan(state);
    },
    setShowTajwid(state, action: PayloadAction<boolean>) {
      state.showTajwid = action.payload;
      simpanTampilan(state);
    },
    setQari(state, action: PayloadAction<string>) {
      state.qariId = action.payload;
      localStorage.setItem('qariId', action.payload);
    },
    setNotifSebelum(state, action: PayloadAction<number>) {
      state.notifSebelum = action.payload;
      localStorage.setItem('notifSebelum', String(action.payload));
    },
    setAdzanAktif(state, action: PayloadAction<boolean>) {
      state.adzanAktif = action.payload;
      localStorage.setItem('adzanAktif', action.payload ? '1' : '0');
    },
    setAdzanWaktu(state, action: PayloadAction<{ key: WaktuSholat; aktif: boolean }>) {
      state.adzanWaktu[action.payload.key] = action.payload.aktif;
      localStorage.setItem('adzanWaktu', JSON.stringify(state.adzanWaktu));
    },
    setSiagaAktif(state, action: PayloadAction<boolean>) {
      state.siagaAktif = action.payload;
      localStorage.setItem('siagaAktif', action.payload ? '1' : '0');
    },
    setSiagaLayar(state, action: PayloadAction<boolean>) {
      state.siagaLayar = action.payload;
      localStorage.setItem('siagaLayar', action.payload ? '1' : '0');
    },
    setIqamahAktif(state, action: PayloadAction<boolean>) {
      state.iqamahAktif = action.payload;
      localStorage.setItem('iqamahAktif', action.payload ? '1' : '0');
    },
    setIqamahNotif(state, action: PayloadAction<boolean>) {
      state.iqamahNotif = action.payload;
      localStorage.setItem('iqamahNotif', action.payload ? '1' : '0');
    },
    setIqamahMenit(state, action: PayloadAction<{ key: WaktuIqamah; menit: number }>) {
      state.iqamahMenit[action.payload.key] = action.payload.menit;
      localStorage.setItem('iqamahMenit', JSON.stringify(state.iqamahMenit));
    },
    setAkhirAktif(state, action: PayloadAction<boolean>) {
      state.akhirAktif = action.payload;
      localStorage.setItem('akhirAktif', action.payload ? '1' : '0');
    },
    setAkhirMenit(state, action: PayloadAction<number>) {
      state.akhirMenit = action.payload;
      localStorage.setItem('akhirMenit', String(action.payload));
    },
    setSunnahAktif(state, action: PayloadAction<{ key: JenisSunnah; aktif: boolean }>) {
      state.sunnahAktif[action.payload.key] = action.payload.aktif;
      localStorage.setItem('sunnahAktif', JSON.stringify(state.sunnahAktif));
    },
    setNotifAktif(state, action: PayloadAction<{ key: WaktuSholat; aktif: boolean }>) {
      state.notifAktif[action.payload.key] = action.payload.aktif;
      localStorage.setItem('notifAktif', JSON.stringify(state.notifAktif));
    },
    aktifkanPengingatSholat(state) {
      const adaPilihan = Object.values(state.notifAktif).some(Boolean);
      // Selalu objek baru agar jadwal dan push disinkronkan ulang setelah izin diberikan
      state.notifAktif = adaPilihan ? { ...state.notifAktif } : { ...notifAwal };
      localStorage.setItem('notifAktif', JSON.stringify(state.notifAktif));
    },
  },
});

export const {
  setTema,
  setSkalaTeks,
  setLokasi,
  setDeteksiPindah,
  setFontSizeArab,
  setShowLatin,
  setShowTerjemah,
  setShowTajwid,
  setAdzanAktif,
  setAdzanWaktu,
  setSiagaAktif,
  setSiagaLayar,
  setSunnahAktif,
  setIqamahAktif,
  setIqamahNotif,
  setIqamahMenit,
  setAkhirAktif,
  setAkhirMenit,
  setNotifAktif,
  setNotifSebelum,
  setQari,
  aktifkanPengingatSholat,
} = settingSlice.actions;
export default settingSlice.reducer;
