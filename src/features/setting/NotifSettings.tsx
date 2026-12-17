import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { diApk } from '@/native/platform';
import { DESKTOP } from '@/services/desktop';
import { mintaIzin, notifDidukung, useIzinNotif } from '@/services/notification';
import { hentikanAdzan, putarAdzan, useAdzan, type HasilPutar } from '@/services/adzan';
import { usePushAktif } from '@/services/push';
import { DAFTAR_SUNNAH, type JenisSunnah } from '@/services/sunnah';
import { WAKTU_TAMPIL } from '@/utils/time';
import type { WaktuSholat } from '@/types';
import Pilihan from '@/components/Pilihan';
import Switch from '@/components/Switch';
import PengingatPelacak from '@/features/pelacak/PengingatPelacak';
import AdzanStatusCard from '@/features/prayer/AdzanStatusCard';
import AdzanLatarSettings from './AdzanLatarSettings';
import AdzanApkSettings from './AdzanApkSettings';
import {
  OPSI_AKHIR,
  OPSI_IQAMAH,
  OPSI_SEBELUM,
  aktifkanPengingatSholat,
  setIqamahAktif,
  setIqamahMenit,
  setIqamahNotif,
  setAkhirAktif,
  setAkhirMenit,
  type WaktuIqamah,
  setAdzanAktif,
  setAdzanWaktu,
  setNotifAktif,
  setNotifSebelum,
  setSunnahAktif,
} from './settingSlice';

export default function NotifSettings() {
  const dispatch = useAppDispatch();
  const notifAktif = useAppSelector((s) => s.setting.notifAktif);
  const notifSebelum = useAppSelector((s) => s.setting.notifSebelum);
  const adzanAktif = useAppSelector((s) => s.setting.adzanAktif);
  const adzanWaktu = useAppSelector((s) => s.setting.adzanWaktu);
  const sunnahAktif = useAppSelector((s) => s.setting.sunnahAktif);
  const iqamahAktif = useAppSelector((s) => s.setting.iqamahAktif);
  const iqamahMenit = useAppSelector((s) => s.setting.iqamahMenit);
  const iqamahNotif = useAppSelector((s) => s.setting.iqamahNotif);
  const akhirAktif = useAppSelector((s) => s.setting.akhirAktif);
  const akhirMenit = useAppSelector((s) => s.setting.akhirMenit);
  const { memutar } = useAdzan();
  const [hasilUji, setHasilUji] = useState<HasilPutar | null>(null);
  const pushAktif = usePushAktif();
  // Dibaca tiap render karena izin juga bisa diberikan lewat modal ajakan
  const statusIzin = useIzinNotif();
  const izin = notifDidukung() ? statusIzin : 'tidak-didukung';
  const [, setHasilIzin] = useState<NotificationPermission>();

  async function ubah(key: WaktuSholat, aktif: boolean) {
    if (aktif && izin !== 'granted') {
      const hasil = await mintaIzin();
      setHasilIzin(hasil);
      if (hasil !== 'granted') return;
      dispatch(aktifkanPengingatSholat());
    }
    dispatch(setNotifAktif({ key, aktif }));
  }

  async function ubahSunnah(key: JenisSunnah, aktif: boolean) {
    if (aktif && izin !== 'granted') {
      const hasil = await mintaIzin();
      setHasilIzin(hasil);
      if (hasil !== 'granted') return;
    }
    dispatch(setSunnahAktif({ key, aktif }));
  }

  async function ujiAdzan() {
    if (memutar) return hentikanAdzan();
    setHasilUji(await putarAdzan('dzuhur'));
  }

  return (
    <div>
      <h2 className="mb-1 mt-8 text-sm text-stone-500">Pengingat waktu sholat</h2>

      {izin === 'tidak-didukung' && (
        <p className="text-sm text-stone-500">
          Browser ini tidak mendukung notifikasi. Di iPhone, pasang aplikasi ke Layar Utama terlebih
          dahulu.
        </p>
      )}
      {izin === 'denied' && (
        <p className="text-sm text-red-700 dark:text-red-400">
          {diApk
            ? 'Izin notifikasi diblokir. Aktifkan lewat setelan aplikasi di HP, lalu kembali ke sini.'
            : 'Izin notifikasi diblokir. Aktifkan lewat pengaturan situs di browser, lalu muat ulang.'}
        </p>
      )}

      {izin !== 'tidak-didukung' && (
        <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {WAKTU_TAMPIL.map((w) => (
            <li key={w.key} className="flex min-h-[52px] items-center justify-between">
              <span>{w.label}</span>
              <Switch
                aktif={izin === 'granted' && notifAktif[w.key]}
                label={`Pengingat ${w.label}`}
                onChange={(v) => ubah(w.key, v)}
              />
            </li>
          ))}
        </ul>
      )}

      {izin !== 'tidak-didukung' && (
        <div className="mt-4">
          <p className="mb-1.5 text-sm text-stone-500">Waktu pengingat</p>
          <Pilihan
            label="Waktu pengingat"
            value={String(notifSebelum)}
            onChange={(v) => dispatch(setNotifSebelum(Number(v)))}
            opsi={OPSI_SEBELUM.map((m) => ({
              value: String(m),
              label: m === 0 ? 'Tepat waktu' : `${m} menit sebelum waktu sholat`,
            }))}
          />
          {notifSebelum > 0 && (
            <p className="mt-1 text-xs text-stone-500">
              Notifikasi juga muncul tepat saat waktu sholat tiba.
            </p>
          )}
        </div>
      )}

      {izin !== 'tidak-didukung' && (
        <>
          <h2 className="mb-1 mt-8 text-sm text-stone-500">Pengingat sunnah</h2>
          <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
            {DAFTAR_SUNNAH.map((s) => (
              <li key={s.key} className="flex min-h-[56px] items-center justify-between gap-3 py-1">
                <span className="min-w-0">
                  <span className="block text-[15px]">{s.label}</span>
                  <span className="block text-xs text-stone-500">{s.ket}</span>
                </span>
                <Switch
                  aktif={izin === 'granted' && sunnahAktif[s.key]}
                  label={`Pengingat ${s.label}`}
                  onChange={(v) => ubahSunnah(s.key, v)}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      {!DESKTOP && !diApk && izin !== 'tidak-didukung' && (
        <>
          <h2 className="mb-1 mt-8 text-sm text-stone-500">Info aplikasi</h2>
          <div className="flex min-h-[56px] items-center justify-between gap-3 border-y border-stone-300/70 py-1 dark:border-neutral-800">
            <span className="min-w-0">
              <span className="block text-[15px]">Kabar versi baru</span>
              <span className="block text-xs text-stone-500">
                Notifikasi saat ada versi baru Ibadahku. Hanya lewat notifikasi push.
              </span>
            </span>
            <Switch
              aktif={izin === 'granted' && sunnahAktif.versiBaru}
              label="Kabar versi baru"
              onChange={(v) => ubahSunnah('versiBaru', v)}
            />
          </div>
        </>
      )}

      {izin !== 'tidak-didukung' && (
        <>
          <h2 className="mb-1 mt-8 text-sm text-stone-500">Pelacak sholat</h2>
          <PengingatPelacak />
        </>
      )}

      <h2 className="mb-1 mt-8 text-sm text-stone-500">Akhir waktu sholat</h2>
      <div className="flex min-h-[52px] items-center justify-between border-y border-stone-300/70 py-1 dark:border-neutral-800">
        <span className="pr-3">
          <span className="block text-[15px]">Peringatan waktu hampir habis</span>
          <span className="block text-xs text-stone-500">
            Untuk Subuh, Dzuhur, Ashar, dan Maghrib
          </span>
        </span>
        <Switch
          aktif={akhirAktif}
          label="Peringatan waktu hampir habis"
          onChange={(v) => dispatch(setAkhirAktif(v))}
        />
      </div>
      {akhirAktif && (
        <>
          <div className="mt-3">
            <Pilihan
              label="Jarak peringatan"
              value={String(akhirMenit)}
              onChange={(v) => dispatch(setAkhirMenit(Number(v)))}
              opsi={OPSI_AKHIR.map((m) => ({
                value: String(m),
                label: `${m} menit sebelum waktu habis`,
              }))}
            />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            Notifikasi hanya untuk waktu sholat yang pengingatnya Anda aktifkan di atas. Aplikasi
            tidak tahu apakah Anda sudah sholat, jadi peringatan tetap muncul.
          </p>
        </>
      )}

      <h2 className="mb-1 mt-8 text-sm text-stone-500">Iqamah</h2>
      <div className="flex min-h-[52px] items-center justify-between border-y border-stone-300/70 dark:border-neutral-800">
        <span className="pr-3">
          <span className="block text-[15px]">Hitung mundur iqamah</span>
          <span className="block text-xs text-stone-500">
            Tampil setelah waktu sholat masuk, selama aplikasi terbuka
          </span>
        </span>
        <Switch
          aktif={iqamahAktif}
          label="Hitung mundur iqamah"
          onChange={(v) => dispatch(setIqamahAktif(v))}
        />
      </div>
      {iqamahAktif && (
        <>
          <ul className="divide-y divide-stone-300/70 border-b border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
            {WAKTU_TAMPIL.filter((w) => w.key !== 'imsak').map((w) => {
              const key = w.key as WaktuIqamah;
              return (
                <li key={key} className="flex min-h-[48px] items-center justify-between pl-4">
                  <label htmlFor={`iqamah-${key}`} className="text-[15px]">
                    {w.label}
                  </label>
                  <select
                    id={`iqamah-${key}`}
                    value={iqamahMenit[key]}
                    onChange={(e) =>
                      dispatch(setIqamahMenit({ key, menit: Number(e.target.value) }))
                    }
                    className="min-h-[44px] rounded-md border border-stone-300 bg-transparent px-3 text-sm dark:border-neutral-700 dark:bg-night"
                  >
                    {OPSI_IQAMAH.map((m) => (
                      <option key={m} value={m}>
                        {m} menit
                      </option>
                    ))}
                  </select>
                </li>
              );
            })}
          </ul>
          <div className="flex min-h-[52px] items-center justify-between border-b border-stone-300/70 dark:border-neutral-800">
            <span className="pr-3">
              <span className="block text-[15px]">Notifikasi saat iqamah tiba</span>
              <span className="block text-xs text-stone-500">
                {!DESKTOP && 'Juga muncul saat aplikasi tertutup. '}Hanya untuk waktu sholat yang
                pengingatnya Anda aktifkan di atas.
              </span>
            </span>
            <Switch
              aktif={iqamahNotif}
              label="Notifikasi iqamah"
              onChange={(v) => dispatch(setIqamahNotif(v))}
            />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            Jarak adzan ke iqamah berbeda di tiap masjid. Sesuaikan dengan masjid yang Anda datangi.
            Pada hari Jumat, iqamah Dzuhur tidak ditampilkan.
          </p>
        </>
      )}

      <h2 className="mb-1 mt-8 text-sm text-stone-500">Suara adzan</h2>
      <div className="flex min-h-[52px] items-center justify-between border-y border-stone-300/70 dark:border-neutral-800">
        <span className="pr-3">
          <span className="block text-[15px]">Putar adzan saat waktu sholat</span>
          <span className="block text-xs text-stone-500">
            Pilih waktu sholat yang diputar adzannya
          </span>
        </span>
        <Switch
          aktif={adzanAktif}
          label="Suara adzan"
          onChange={(v) => dispatch(setAdzanAktif(v))}
        />
      </div>
      {adzanAktif && (
        <ul className="divide-y divide-stone-300/70 border-b border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {WAKTU_TAMPIL.filter((w) => w.key !== 'imsak').map((w) => (
            <li key={w.key} className="flex min-h-[48px] items-center justify-between pl-4">
              <span className="text-[15px]">{w.label}</span>
              <Switch
                aktif={adzanWaktu[w.key]}
                label={`Adzan ${w.label}`}
                onChange={(v) => dispatch(setAdzanWaktu({ key: w.key, aktif: v }))}
              />
            </li>
          ))}
        </ul>
      )}
      <AdzanStatusCard />
      {diApk ? (
        <AdzanApkSettings />
      ) : (
        <button
          onClick={ujiAdzan}
          className="mt-2 min-h-[44px] text-sm text-brand-700 dark:text-brand-300"
        >
          {memutar ? 'Hentikan' : 'Tes suara adzan'}
        </button>
      )}
      {!diApk && hasilUji === 'tidak-ada' && (
        <p className="text-sm text-red-700 dark:text-red-400">
          File adzan belum tersedia di aplikasi ini.
        </p>
      )}
      {!diApk && hasilUji === 'gagal' && (
        <p className="text-sm text-red-700 dark:text-red-400">Adzan tidak bisa diputar.</p>
      )}
      {diApk ? (
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          Untuk waktu yang pengingatnya aktif, adzan diputar langsung oleh aplikasi meski ditutup,
          memakai volume alarm HP. Ketuk "Hentikan adzan" di notifikasinya untuk menghentikan.
        </p>
      ) : DESKTOP ? (
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          Adzan dan pengingat tetap berjalan saat jendela ditutup, karena Ibadahku berpindah ke ikon
          di dekat jam. Keduanya berhenti bila aplikasi dikeluarkan atau komputer tidur.
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            Adzan berbunyi otomatis hanya selama Ibadahku tidak ditutup. Untuk latar belakang,
            nyalakan mode siaga di bawah. Saat aplikasi ditutup, yang muncul adalah notifikasi
            dengan nada dari pengaturan HP. Ketuk &ldquo;Tes suara adzan&rdquo; sekali agar browser
            mengizinkan suara otomatis.
          </p>
          <AdzanLatarSettings />
        </>
      )}

      {!DESKTOP && (
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          {diApk
            ? 'Pengingat dijadwalkan di HP untuk 14 hari ke depan dan diperbarui tiap aplikasi dibuka. Bila HP membatasi aplikasi di latar belakang, matikan penghemat baterai untuk Ibadahku.'
            : pushAktif
              ? 'Pengingat dikirim lewat Web Push, jadi tetap muncul tepat waktu meski aplikasi ditutup.'
              : 'Notifikasi tepat waktu saat aplikasi terbuka atau berjalan di latar belakang. Jika browser ditutup penuh, pengingat bisa terlambat atau tidak muncul.'}
        </p>
      )}
    </div>
  );
}
