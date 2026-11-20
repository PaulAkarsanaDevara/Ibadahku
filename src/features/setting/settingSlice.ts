import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { config } from '@/config';
import type { Lokasi, Tema } from '@/types';

interface SettingState {
  tema: Tema;
  lokasiId: string;
  lokasiNama: string;
}

function muat(): SettingState {
  const lokasi = JSON.parse(localStorage.getItem('lokasi') ?? 'null') as Lokasi | null;
  return {
    tema: (localStorage.getItem('tema') as Tema | null) ?? 'system',
    lokasiId: lokasi?.id ?? config.defaultLokasiId,
    lokasiNama: lokasi?.lokasi ?? config.defaultLokasiNama,
  };
}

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
  },
});

export const { setTema, setLokasi } = settingSlice.actions;
export default settingSlice.reducer;
