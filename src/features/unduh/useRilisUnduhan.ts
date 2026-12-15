import { useEffect, useState } from 'react';
import { REPO_RILIS } from '@/config';
import { getJson } from '@/services/http';

interface AsetGithub {
  name: string;
  size: number;
  browser_download_url: string;
}

interface RilisGithub {
  tag_name: string;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
  assets: AsetGithub[];
}

export interface BerkasUnduh {
  versi: string;
  nama: string;
  ukuran: number;
  url: string;
  tanggal: string | null;
}

export interface DaftarUnduhan {
  android: BerkasUnduh | null;
  windows: BerkasUnduh | null;
}

export const URL_RILIS = `https://github.com/${REPO_RILIS}/releases`;

function cari(rilis: RilisGithub[], akhiran: string): BerkasUnduh | null {
  for (const r of rilis) {
    if (r.draft || r.prerelease) continue;
    const aset = r.assets.find((a) => a.name.toLowerCase().endsWith(akhiran));
    if (aset) {
      return {
        versi: r.tag_name.replace(/^v/, ''),
        nama: aset.name,
        ukuran: aset.size,
        url: aset.browser_download_url,
        tanggal: r.published_at,
      };
    }
  }
  return null;
}

/** True bila versi a lebih baru daripada b, dibandingkan per bagian angka */
export function lebihBaru(a: string, b: string) {
  const x = a.split(/[.-]/).map(Number);
  const y = b.split(/[.-]/).map(Number);
  for (let i = 0; i < 3; i++) {
    const selisih = (x[i] || 0) - (y[i] || 0);
    if (selisih !== 0) return selisih > 0;
  }
  return false;
}

export function useRilisUnduhan() {
  const [data, setData] = useState<DaftarUnduhan | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const batal = new AbortController();
    getJson<RilisGithub[]>(`https://api.github.com/repos/${REPO_RILIS}/releases?per_page=15`, {
      signal: batal.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((rilis) => setData({ android: cari(rilis, '.apk'), windows: cari(rilis, '.exe') }))
      .catch(() => {
        if (!batal.signal.aborted) setGagal(true);
      });
    return () => batal.abort();
  }, []);

  return { data, gagal, memuat: !data && !gagal };
}
