import { combineReducers } from '@reduxjs/toolkit';
import setting from '@/features/setting/settingSlice';
import { prayerApi } from '@/features/prayer/prayerApi';

export const rootReducer = combineReducers({
  setting,
  [prayerApi.reducerPath]: prayerApi.reducer,
});
