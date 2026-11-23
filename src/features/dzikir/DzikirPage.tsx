import SubNav from '@/components/SubNav';
import { tabDoa } from '@/components/navItems';
import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Play } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import ReaderSettings from '@/features/quran/ReaderSettings';
import type { ItemDzikir, PaketDzikir } from '@/types';
import { muatDzikir } from './dzikirData';
import { DZIKIR_SETELAH_SHOLAT } from './dzikirSholatData';
import { DZIKIR_SEBELUM_TIDUR } from './dzikirTidurData';
import DzikirTerpandu from './DzikirTerpandu';
import { useProgres } from './useProgres';

type Waktu = 'pagi' | 'petang' | 'sholat' | 'tidur';
type Versi = 'sugro' | 'kubro';

const KUNCI_VERSI = 'dzikirVersi';

const waktuAwal = (): Waktu => (new Date().getHours() < 15 ? 'pagi' : 'petang');
const versiAwal = (): Versi => (localStorage.getItem(KUNCI_VERSI) === 'kubro' ? 'kubro' : 'sugro');

function Pilihan<T extends string>({
  nilai,
  opsi,
  onChange,
  label,
}: {
  nilai: T;
  opsi: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex overflow-hidden rounded-md border border-stone-300 dark:border-neutral-700"
    >
      {opsi.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-pressed={nilai === o.value}
          className={`min-h-[44px] px-5 text-sm ${
            nilai === o.value ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Teks({
  arab,
  latin,
  arti,
  fontSize,
  showLatin,
  showTerjemah,
}: {
  arab: string;
  latin: string;
  arti: string;
  fontSize: number;
  showLatin: boolean;
  showTerjemah: boolean;
}) {
  return (
    <>
      <p dir="rtl" lang="ar" className="font-arab" style={{ fontSize, lineHeight: 2 }}>
        {arab}
      </p>
      {showLatin && (
        <p className="mt-2 text-sm italic text-brand-700 dark:text-brand-300">{latin}</p>
      )}
      {showTerjemah && <p className="mt-2 text-[15px] leading-relaxed">{arti}</p>}
    </>
  );
}

export default function DzikirPage() {
  const [waktu, setWaktu] = useState<Waktu>(waktuAwal);
  const [versi, setVersi] = useState<Versi>(versiAwal);
  const [muat, setMuat] = useState<{ id: string; paket: PaketDzikir } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const { fontSizeArab, showLatin, showTerjemah } = useAppSelector((s) => s.setting);

  const sholat = waktu === 'sholat';
  const statis = sholat || waktu === 'tidur';
  const [terpandu, setTerpandu] = useState(false);
  const paketId = statis ? waktu : `${versi}-${waktu}`;
  const { selesai, toggle, reset } = useProgres(paketId);

  useEffect(() => {
    if (statis) return;
    let batal = false;
    muatDzikir(paketId)
      .then((paket) => {
        if (batal) return;
        setError(null);
        setMuat({ id: paketId, paket });
      })
      .catch((e: Error) => !batal && setError(e.message));
    return () => {
      batal = true;
    };
  }, [paketId, percobaan, statis]);

  const paket: PaketDzikir | null = statis
    ? { id: waktu, item: sholat ? DZIKIR_SETELAH_SHOLAT : DZIKIR_SEBELUM_TIDUR }
    : muat?.id === paketId
      ? muat.paket
      : null;

  function ubahVersi(v: Versi) {
    localStorage.setItem(KUNCI_VERSI, v);
    setVersi(v);
  }

  return (
    <section>
      <SubNav tabs={tabDoa} />
      <h1 className="font-display text-2xl sm:text-3xl">
        {sholat
          ? 'Dzikir Setelah Sholat'
          : waktu === 'tidur'
            ? 'Dzikir Sebelum Tidur'
            : 'Dzikir Pagi dan Petang'}
      </h1>
      <p className="mt-1 text-sm text-stone-500">
        {sholat
          ? 'Bacaan yang dianjurkan setelah salam dari sholat fardhu. Tekan Atur ulang setiap selesai sholat.'
          : waktu === 'tidur'
            ? 'Bacaan yang dianjurkan sebelum tidur: Ayat Kursi, tiga surah pendek, tasbih, dan doa tidur.'
            : "Al-Ma'tsurat karya Imam Hasan Al-Banna. Sugro adalah versi ringkas, Kubro versi lengkap."}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Pilihan
          label="Waktu"
          nilai={waktu}
          onChange={setWaktu}
          opsi={[
            { value: 'pagi', label: 'Pagi' },
            { value: 'petang', label: 'Petang' },
            { value: 'sholat', label: 'Setelah sholat' },
            { value: 'tidur', label: 'Sebelum tidur' },
          ]}
        />
        {!statis && (
          <Pilihan
            label="Versi"
            nilai={versi}
            onChange={ubahVersi}
            opsi={[
              { value: 'sugro', label: 'Sugro' },
              { value: 'kubro', label: 'Kubro' },
            ]}
          />
        )}
      </div>

      <ReaderSettings tanpaQari />

      {error && !paket && (
        <EmptyState
          title="Dzikir belum bisa dimuat"
          description={error}
          onRetry={() => {
            setError(null);
            setPercobaan((n) => n + 1);
          }}
        />
      )}
      {!paket && !error && <Loader />}

      {paket && (
        <>
          <button
            onClick={() => setTerpandu(true)}
            className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 text-sm text-white active:opacity-90"
          >
            <Play size={16} strokeWidth={2} /> Mulai terpandu
          </button>

          <div className="mt-2">
            <div className="flex items-center justify-between text-sm text-stone-500">
              <span>
                {selesai.size} dari {paket.item.length} selesai
              </span>
              {selesai.size > 0 && (
                <button onClick={reset} className="min-h-[44px] text-brand-700 dark:text-brand-300">
                  Atur ulang
                </button>
              )}
            </div>
            <div
              role="progressbar"
              aria-valuenow={selesai.size}
              aria-valuemax={paket.item.length}
              className="h-1.5 overflow-hidden rounded-full bg-stone-300/70 dark:bg-neutral-900"
            >
              <div
                className="h-full bg-brand-600 transition-[width]"
                style={{ width: `${(selesai.size / paket.item.length) * 100}%` }}
              />
            </div>
          </div>

          <ol className="mt-4">
            {paket.item.map((item: ItemDzikir, i) => {
              const done = selesai.has(i);
              return (
                <li
                  key={i}
                  className={`border-b border-stone-300/70 py-5 dark:border-neutral-800 ${
                    done ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-medium">
                        {i + 1}. {item.judul}
                      </h2>
                      <p className="text-xs text-stone-500">
                        Dibaca {item.ulang}×{item.sumber && ` · ${item.sumber}`}
                      </p>
                      {item.catatan && (
                        <p className="mt-0.5 text-xs text-stone-500">{item.catatan}</p>
                      )}
                    </div>
                    <button
                      onClick={() => toggle(i)}
                      aria-pressed={done}
                      aria-label={
                        done ? `Batalkan selesai ${item.judul}` : `Tandai selesai ${item.judul}`
                      }
                      className={`-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center ${
                        done ? 'text-brand-700 dark:text-brand-300' : 'text-stone-400'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 size={24} strokeWidth={1.75} />
                      ) : (
                        <Circle size={24} strokeWidth={1.5} />
                      )}
                    </button>
                  </div>

                  <div className="mt-3">
                    {item.ayat ? (
                      <>
                        <p className="mb-3 text-sm text-stone-500">
                          {item.latin}
                          {item.arti && ` · ${item.arti}`}
                        </p>
                        {item.ayat.map((a) => (
                          <div key={a.judul} className="mb-4 last:mb-0">
                            <p className="text-xs text-stone-500">{a.judul}</p>
                            <Teks
                              arab={a.arab}
                              latin={a.latin}
                              arti={a.arti}
                              fontSize={fontSizeArab}
                              showLatin={showLatin}
                              showTerjemah={showTerjemah}
                            />
                          </div>
                        ))}
                      </>
                    ) : (
                      <Teks
                        arab={item.arab}
                        latin={item.latin}
                        arti={item.arti}
                        fontSize={fontSizeArab}
                        showLatin={showLatin}
                        showTerjemah={showTerjemah}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-6 text-xs leading-relaxed text-stone-500">
            {statis
              ? "Disusun dari hadis yang masyhur; teks Al-Qur'an dari equran.id. Tinjauan oleh ahli ilmu disarankan, dan rujuklah ulama yang Anda ikuti untuk rincian jumlah dan waktu membacanya."
              : 'Data: trianbasofi/almatsurat-json (lisensi MIT). Rincian ada di THIRD_PARTY.md pada repositori.'}
          </p>
          {terpandu && (
            <DzikirTerpandu
              judul={
                sholat
                  ? 'Dzikir setelah sholat'
                  : waktu === 'tidur'
                    ? 'Dzikir sebelum tidur'
                    : `Dzikir ${waktu}`
              }
              item={paket.item}
              onSelesaiItem={(idx) => {
                if (!selesai.has(idx)) toggle(idx);
              }}
              onTutup={() => setTerpandu(false)}
            />
          )}
        </>
      )}
    </section>
  );
}
