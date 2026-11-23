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

const bentuk = (await readFile(`${dir}/icon.svg`, 'utf8')).replace(/^.*?<rect[^>]*\/>/s, '').replace('</svg>', '').replace(/#f6f3ec/g, '#fff');
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 100 330 330">${bentuk}</svg>`;
await sharp(Buffer.from(badge)).resize(96, 96).png().toFile(`${dir}/badge-96.png`);
console.log('badge-96.png');

const lambang = (await readFile(`${dir}/icon.svg`, 'utf8')).replace(/^.*?<rect[^>]*\/>/s, '').replace('</svg>', '');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#2f5743"/>
  <g transform="translate(90 125) scale(0.75)">${lambang}</g>
  <text x="520" y="300" font-family="Georgia, serif" font-size="110" fill="#f6f3ec">Ibadahku</text>
  <text x="520" y="375" font-family="Arial, sans-serif" font-size="32" fill="#f6f3ec" fill-opacity="0.85">Jadwal sholat, Al-Qur'an, hadis, dan doa</text>
  <text x="520" y="425" font-family="Arial, sans-serif" font-size="30" fill="#f6f3ec" fill-opacity="0.7">Gratis dan bisa dipakai tanpa internet</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og-image.png');
console.log('og-image.png');
