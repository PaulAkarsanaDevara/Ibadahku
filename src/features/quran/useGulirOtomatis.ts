import { useEffect } from 'react';

/** Piksel per detik, dari paling lambat. */
export const KECEPATAN_GULIR = [8, 14, 22, 32, 46, 64];

// Memberi waktu geseran jari atau roda tetikus selesai sebelum gulir dilanjutkan
const TAHAN_MS = 800;

export function useGulirOtomatis(jalan: boolean, tingkat: number, onMentok: () => void) {
  useEffect(() => {
    if (!jalan) return;
    let bingkai = 0;
    let terakhir = 0;
    let sisa = 0;
    let disentuh = false;
    let tahanSampai = 0;

    const langkah = (waktu: number) => {
      // Dibatasi agar tidak melompat setelah tab lama tersembunyi
      const selang = terakhir ? Math.min(waktu - terakhir, 100) : 0;
      terakhir = waktu;
      if (!disentuh && waktu >= tahanSampai) {
        sisa += (KECEPATAN_GULIR[tingkat] * selang) / 1000;
        const piksel = Math.floor(sisa);
        if (piksel >= 1) {
          sisa -= piksel;
          window.scrollBy(0, piksel);
        }
        const bawah = window.innerHeight + window.scrollY;
        if (bawah >= document.documentElement.scrollHeight - 2) return onMentok();
      }
      bingkai = requestAnimationFrame(langkah);
    };

    const sentuh = () => {
      disentuh = true;
    };
    const lepas = (e: TouchEvent) => {
      disentuh = e.touches.length > 0;
      tahanSampai = performance.now() + TAHAN_MS;
    };
    const roda = () => {
      tahanSampai = performance.now() + TAHAN_MS;
    };

    const opsi = { passive: true };
    window.addEventListener('touchstart', sentuh, opsi);
    window.addEventListener('touchend', lepas, opsi);
    window.addEventListener('touchcancel', lepas, opsi);
    window.addEventListener('wheel', roda, opsi);
    bingkai = requestAnimationFrame(langkah);
    return () => {
      cancelAnimationFrame(bingkai);
      window.removeEventListener('touchstart', sentuh);
      window.removeEventListener('touchend', lepas);
      window.removeEventListener('touchcancel', lepas);
      window.removeEventListener('wheel', roda);
    };
  }, [jalan, tingkat, onMentok]);
}
