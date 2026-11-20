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
