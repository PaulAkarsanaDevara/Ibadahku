import { combineReducers } from '@reduxjs/toolkit';
import setting from '@/features/setting/settingSlice';

export const rootReducer = combineReducers({ setting });
