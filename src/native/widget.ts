import { registerPlugin } from '@capacitor/core';

interface WidgetPlugin {
  simpan(data: { data: string }): Promise<void>;
}

export const WidgetJadwal = registerPlugin<WidgetPlugin>('WidgetJadwal');
