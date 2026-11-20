import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Tema } from '@/types';

interface SettingState {
  tema: Tema;
}

const stored = localStorage.getItem('tema') as Tema | null;

const initialState: SettingState = { tema: stored ?? 'system' };

const settingSlice = createSlice({
  name: 'setting',
  initialState,
  reducers: {
    setTema(state, action: PayloadAction<Tema>) {
      state.tema = action.payload;
      localStorage.setItem('tema', action.payload);
    },
  },
});

export const { setTema } = settingSlice.actions;
export default settingSlice.reducer;
