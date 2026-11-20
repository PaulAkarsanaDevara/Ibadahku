import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { config } from '@/config';
import { QARI, QARI_AWAL } from '@/features/quran/qari';
import type { Lokasi, Tema, WaktuSholat } from '@/types';

type NotifAktif = Record<WaktuSholat, boolean>;

interface SettingState {
  tema: Tema;
  lokasiId: string;
  lokasiNama: string;
  fontSizeArab: number;
  showLatin: boolean;
  showTerjemah: boolean;
  notifAktif: NotifAktif;
  qariId: string;
}

interface Tampilan {
  fontSizeArab: number;
  showLatin: boolean;
  showTerjemah: boolean;
}

const tampilanAwal: Tampilan = { fontSizeArab: 28, showLatin: true, showTerjemah: true };

const notifAwal: NotifAktif = {
  imsak: false,
  subuh: false,
  dzuhur: false,
  ashar: false,
  maghrib: false,
  isya: false,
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
  const qari = localStorage.getItem('qariId');
  return {
    tema: (localStorage.getItem('tema') as Tema | null) ?? 'system',
    lokasiId: lokasi?.id ?? config.defaultLokasiId,
    lokasiNama: lokasi?.lokasi ?? config.defaultLokasiNama,
    ...tampilanAwal,
    ...tampilan,
    notifAktif: { ...notifAwal, ...notif },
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
    setLokasi(state, action: PayloadAction<Lokasi>) {
      state.lokasiId = action.payload.id;
      state.lokasiNama = action.payload.lokasi;
      localStorage.setItem('lokasi', JSON.stringify(action.payload));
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
    setQari(state, action: PayloadAction<string>) {
      state.qariId = action.payload;
      localStorage.setItem('qariId', action.payload);
    },
    setNotifAktif(state, action: PayloadAction<{ key: WaktuSholat; aktif: boolean }>) {
      state.notifAktif[action.payload.key] = action.payload.aktif;
      localStorage.setItem('notifAktif', JSON.stringify(state.notifAktif));
    },
  },
});

export const {
  setTema,
  setLokasi,
  setFontSizeArab,
  setShowLatin,
  setShowTerjemah,
  setNotifAktif,
  setQari,
} = settingSlice.actions;
export default settingSlice.reducer;
