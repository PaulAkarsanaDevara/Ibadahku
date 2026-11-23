const KUNCI = 'iqra-selesai';

export function bacaSelesai(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function simpanSelesai(daftar: string[]) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(daftar));
  } catch {
    /* penyimpanan penuh atau diblokir */
  }
}
