import { registerPlugin } from '@capacitor/core';

export interface ItemAdzanNative {
  id: number;
  at: number;
  subuh: boolean;
  judul: string;
  body: string;
}

export interface StatusAdzanNative {
  alarmTepat: boolean;
  dibatasiBaterai: boolean;
}

interface AdzanNativePlugin {
  jadwalkan(data: { items: ItemAdzanNative[] }): Promise<void>;
  tes(data: { subuh: boolean }): Promise<void>;
  hentikan(): Promise<void>;
  status(): Promise<StatusAdzanNative>;
  bukaPengaturanAlarm(): Promise<void>;
  bukaPengaturanBaterai(): Promise<void>;
}

export const AdzanNative = registerPlugin<AdzanNativePlugin>('AdzanNative');
