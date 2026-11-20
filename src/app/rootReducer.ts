import { combineReducers } from '@reduxjs/toolkit';
import setting from '@/features/setting/settingSlice';
import bookmark from '@/features/bookmark/bookmarkSlice';
import { prayerApi } from '@/features/prayer/prayerApi';

export const rootReducer = combineReducers({
  setting,
  bookmark,
  [prayerApi.reducerPath]: prayerApi.reducer,
});
