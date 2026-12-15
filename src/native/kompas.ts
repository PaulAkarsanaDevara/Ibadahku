import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export interface DataKompas {
  /** Derajat dari utara sejati, searah jarum jam */
  heading: number;
  /** 0 tidak andal, 1 rendah, 2 sedang, 3 tinggi */
  akurasi: number;
}

interface KompasPlugin {
  mulai(opsi: { lat?: number; lng?: number }): Promise<{ tersedia: boolean }>;
  henti(): Promise<void>;
  addListener(peristiwa: 'heading', fn: (data: DataKompas) => void): Promise<PluginListenerHandle>;
}

export const Kompas = registerPlugin<KompasPlugin>('Kompas');
