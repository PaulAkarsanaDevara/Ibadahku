import { configureStore } from '@reduxjs/toolkit';
import { prayerApi } from '@/features/prayer/prayerApi';
import { rootReducer } from './rootReducer';

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) => getDefault().concat(prayerApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
