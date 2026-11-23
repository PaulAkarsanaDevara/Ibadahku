export interface SleepTimer {
  aktif: boolean;
  sisaDetik: number;
  atur: (menit: number) => void;
  batal: () => void;
}

export const OPSI_TIMER_MENIT = [15, 30, 45, 60];

export const formatSisa = (detik: number) => {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};
