import {
  BookHeart,
  BookOpen,
  Bookmark,
  CircleDot,
  Compass,
  Home,
  Moon,
  ScrollText,
  Settings,
  Sunrise,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  end?: boolean;
  sembunyiDiTopBar?: boolean;
}

export const mainNav: NavItem[] = [
  { to: '/', label: 'Beranda', desc: 'Ringkasan hari ini', icon: Home, end: true },
  { to: '/sholat', label: 'Sholat', desc: 'Jadwal dan hitung mundur', icon: Moon },
  { to: '/quran', label: "Qur'an", desc: '114 surah, tafsir, audio', icon: BookOpen },
  { to: '/hadis', label: 'Hadis', desc: 'Sembilan kitab imam', icon: ScrollText },
  { to: '/kiblat', label: 'Kiblat', desc: "Arah menuju Ka'bah", icon: Compass },
];

export const extraNav: NavItem[] = [
  { to: '/doa', label: 'Doa', desc: 'Doa dan dzikir sehari-hari', icon: BookHeart },
  {
    to: '/dzikir',
    label: 'Dzikir',
    desc: 'Dzikir pagi dan petang',
    icon: Sunrise,
    sembunyiDiTopBar: true,
  },
  { to: '/tasbih', label: 'Tasbih', desc: 'Penghitung dzikir', icon: CircleDot },
  { to: '/bookmark', label: 'Bookmark', desc: 'Ayat, hadis, dan doa tersimpan', icon: Bookmark },
  { to: '/setting', label: 'Setelan', desc: 'Tema, lokasi, notifikasi', icon: Settings },
];
