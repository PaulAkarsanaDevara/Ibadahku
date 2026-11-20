import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const dir = 'public/icons';
const [any, maskable] = await Promise.all([
  readFile(`${dir}/icon.svg`),
  readFile(`${dir}/icon-maskable.svg`),
]);

const tugas = [
  [any, 192, 'icon-192.png'],
  [any, 512, 'icon-512.png'],
  [maskable, 512, 'icon-maskable-512.png'],
  [maskable, 180, 'apple-touch-icon.png'],
];

for (const [svg, ukuran, nama] of tugas) {
  await sharp(svg).resize(ukuran, ukuran).png().toFile(`${dir}/${nama}`);
  console.log(nama);
}

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#2f5743"/>
  <g transform="translate(90 175) scale(0.55)">
    <rect width="512" height="512" rx="96" fill="#f6f3ec" fill-opacity="0.12"/>
    <path d="M290 128a128 128 0 1 0 0 256 100 100 0 1 1 0-256z" fill="#f6f3ec"/>
  </g>
  <text x="420" y="290" font-family="Georgia, serif" font-size="110" fill="#f6f3ec">Ibadahku</text>
  <text x="420" y="365" font-family="Arial, sans-serif" font-size="38" fill="#f6f3ec" fill-opacity="0.85">Jadwal sholat, Al-Qur'an, hadis, dan doa</text>
  <text x="420" y="420" font-family="Arial, sans-serif" font-size="30" fill="#f6f3ec" fill-opacity="0.7">Gratis dan bisa dipakai tanpa internet</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og-image.png');
console.log('og-image.png');
