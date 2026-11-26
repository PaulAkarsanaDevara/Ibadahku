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
import { TAMPILKAN_MASJID } from '@/config';
import { musimRamadhan } from '@/utils/hijri';

export interface NavItem {
  to: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  end?: boolean;
  cocok?: string[];
}

export interface TabItem {
  to: string;
  label: string;
  tampil?: () => boolean;
}

export const mainNav: NavItem[] = [
  { to: '/', label: 'Beranda', desc: 'Ringkasan hari ini', icon: Home, end: true },
  {
    to: '/sholat',
    label: 'Sholat',
    desc: 'Jadwal, pelacak, kiblat, kalender, dan panduan',
    icon: Moon,
    cocok: ['/sholat', '/pelacak', '/kiblat', '/kalender', '/masjid', '/panduan', '/ramadhan'],
  },
  { to: '/quran', label: "Qur'an", desc: '114 surah, tafsir, audio', icon: BookOpen },
  { to: '/hadis', label: 'Hadis', desc: 'Sembilan kitab imam', icon: ScrollText },
  {
    to: '/doa',
    label: 'Doa',
    desc: 'Doa harian, dzikir, tasbih, dan Asmaul Husna',
    icon: BookHeart,
    cocok: ['/doa', '/dzikir', '/tasbih', '/asmaul-husna'],
  },
];

export const extraNav: NavItem[] = [
  { to: '/bookmark', label: 'Bookmark', desc: 'Ayat, hadis, dan doa tersimpan', icon: Bookmark },
  { to: '/setting', label: 'Setelan', desc: 'Tema, lokasi, notifikasi', icon: Settings },
];

export const pintasan: NavItem[] = [
  { to: '/kiblat', label: 'Kiblat', desc: "Arah menuju Ka'bah", icon: Compass },
  { to: '/dzikir', label: 'Dzikir', desc: 'Dzikir pagi dan petang', icon: Sunrise },
  { to: '/tasbih', label: 'Tasbih', desc: 'Penghitung dzikir', icon: CircleDot },
  extraNav[0],
  extraNav[1],
];

export const tabSholat: TabItem[] = [
  { to: '/sholat', label: 'Jadwal' },
  { to: '/pelacak', label: 'Pelacak' },
  { to: '/kiblat', label: 'Kiblat' },
  { to: '/kalender', label: 'Kalender' },
  ...(TAMPILKAN_MASJID ? [{ to: '/masjid', label: 'Masjid' }] : []),
  { to: '/panduan', label: 'Panduan' },
  { to: '/ramadhan', label: 'Ramadhan', tampil: musimRamadhan },
];

export const tabDoa: TabItem[] = [
  { to: '/doa', label: 'Doa' },
  { to: '/dzikir', label: 'Dzikir' },
  { to: '/tasbih', label: 'Tasbih' },
  { to: '/asmaul-husna', label: 'Asmaul Husna' },
];

export function menuAktif(item: NavItem, pathname: string) {
  if (item.end) return pathname === item.to;
  return (item.cocok ?? [item.to]).some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
