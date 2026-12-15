import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const res = 'android/app/src/main/res';
const HIJAU = '#2f5743';
const KREM = '#f6f3ec';

const ikon = await readFile('public/icons/icon.svg', 'utf8');
const lambang = ikon.replace(/^.*?<rect[^>]*\/>/s, '').replace('</svg>', '');
const svg = (isi, viewBox = '0 0 512 512') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${isi}</svg>`);

const tulis = (sumber, lebar, tinggi, file) =>
  sharp(sumber, { density: 300 }).resize(lebar, tinggi).png().toFile(`${res}/${file}`);

// Lapisan depan ikon adaptif hanya aman di bagian tengah, jadi lambang diperkecil
const depan = svg(`<g transform="translate(76.8 76.8) scale(0.7)">${lambang}</g>`);
const bulat = svg(`<circle cx="256" cy="256" r="256" fill="${HIJAU}"/>${lambang}`);

const KERAPATAN = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [nama, k] of Object.entries(KERAPATAN)) {
  const dir = `mipmap-${nama}`;
  await tulis(Buffer.from(ikon), 48 * k, 48 * k, `${dir}/ic_launcher.png`);
  await tulis(bulat, 48 * k, 48 * k, `${dir}/ic_launcher_round.png`);
  await tulis(depan, 108 * k, 108 * k, `${dir}/ic_launcher_foreground.png`);

  // Ikon bilah status Android harus satu warna putih di latar transparan
  await mkdir(`${res}/drawable-${nama}`, { recursive: true });
  const putih = lambang.replace(/#f6f3ec/g, '#fff');
  await tulis(
    svg(putih, '100 100 330 330'),
    24 * k,
    24 * k,
    `drawable-${nama}/ic_stat_ibadahku.png`,
  );
}

await writeFile(
  `${res}/values/ic_launcher_background.xml`,
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${HIJAU}</color>
</resources>
`,
);

for (const dir of await readdir(res)) {
  if (!dir.startsWith('drawable')) continue;
  const file = `${res}/${dir}/splash.png`;
  if (!existsSync(file)) continue;
  const meta = await sharp(await readFile(file)).metadata();
  const sisi = Math.round(Math.min(meta.width, meta.height) * 0.35);
  const logo = await sharp(Buffer.from(ikon), { density: 300 }).resize(sisi, sisi).png().toBuffer();
  const hasil = await sharp({
    create: { width: meta.width, height: meta.height, channels: 3, background: KREM },
  })
    .composite([{ input: logo }])
    .png()
    .toBuffer();
  await writeFile(file, hasil);
}

await mkdir(`${res}/raw`, { recursive: true });
await copyFile('public/audio/adzan.mp3', `${res}/raw/adzan.mp3`);
// Nama berkas di res/raw tidak boleh memakai tanda hubung
await copyFile('public/audio/adzan-subuh.mp3', `${res}/raw/adzan_subuh.mp3`);

console.log('Aset Android diperbarui');
