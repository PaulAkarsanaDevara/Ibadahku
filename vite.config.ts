import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const HALAMAN = [
  '/',
  '/sholat',
  '/kiblat',
  '/kalender',
  '/quran',
  '/hadis',
  '/doa',
  '/dzikir',
  '/tasbih',
  '/asmaul-husna',
  '/panduan',
  '/iqra',
];

function bacaJson<T>(file: string): T | null {
  const p = path.resolve(__dirname, 'public/data', file);
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : null;
}

function seoPlugin(situs: string): Plugin {
  const url = (rute: string) => `${situs}${rute}`;
  return {
    name: 'ibadahku-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', situs),
    generateBundle() {
      const rute = [...HALAMAN];
      for (let i = 1; i <= 114; i++) rute.push(`/quran/${i}`);
      bacaJson<{ id: number }[]>('doa.json')?.forEach((d) => rute.push(`/doa/${d.id}`));

      const hari = new Date().toISOString().slice(0, 10);
      const entri = rute
        .map((r) => `  <url><loc>${url(r)}</loc><lastmod>${hari}</lastmod></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entri}
</urlset>
`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *
Allow: /
Disallow: /data/
Disallow: /api/
Disallow: /bookmark
Disallow: /setting
Disallow: /onboarding
Disallow: /lanjut
Disallow: /masjid

Sitemap: ${url('/sitemap.xml')}
`,
      });
    },
  };
}

function versiPlugin(versi: string): Plugin {
  return {
    name: 'ibadahku-versi',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: versi }),
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const situs = (
    env.VITE_SITE_URL || (vercel ? `https://${vercel}` : 'https://ibadahku.vercel.app')
  ).replace(/\/$/, '');
  const versiApp = (
    JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')) as { version: string }
  ).version;
  return {
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    build: {
      outDir: mode === 'desktop' ? 'dist-desktop' : 'dist',
      rollupOptions: {
        output: {
          // Pola nama diganti dari bawaan agar cache perangkat yang sudah rusak tidak terpakai lagi
          entryFileNames: 'assets/[name].[hash].js',
          chunkFileNames: 'assets/[name].[hash].js',
          assetFileNames: 'assets/[name].[hash][extname]',
        },
      },
    },
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(situs),
      __APP_VERSION__: JSON.stringify(versiApp),
    },
    plugins: [
      seoPlugin(situs),
      versiPlugin(versiApp),
      react(),
      VitePWA({
        // APK dan desktop membaca berkas dari paketnya sendiri, tidak perlu service worker
        disable: mode === 'apk' || mode === 'desktop',
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'prompt',
        injectRegister: false,
        manifest: false,
        includeAssets: ['icons/*.png', 'icons/*.svg', 'manifest.webmanifest'],
        injectManifest: {
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          globPatterns: [
            '**/*.{js,css,html,svg,png,woff2,webmanifest,mp3}',
            'data/doa.json',
            'data/dzikir/*.json',
          ],
        },
      }),
    ],
  };
});
