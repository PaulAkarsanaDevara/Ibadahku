import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  net,
  Notification,
  powerMonitor,
  protocol,
  session,
  shell,
  Tray,
} from 'electron';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SKEMA = 'app';
const ASAL = `${SKEMA}://ibadahku`;
const AKAR = path.join(import.meta.dirname, '..', 'dist-desktop');
const ARGUMEN_SEMBUNYI = '--tersembunyi';
const IZIN = ['notifications', 'geolocation', 'clipboard-sanitized-write', 'fullscreen'];

let jendela = null;
let tray = null;
let keluar = false;

protocol.registerSchemesAsPrivileged([
  {
    scheme: SKEMA,
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);

const ikon = (ukuran) =>
  nativeImage
    .createFromPath(path.join(AKAR, 'icons', 'icon-192.png'))
    .resize({ width: ukuran, height: ukuran });

function layani(req) {
  const rute = decodeURIComponent(new URL(req.url).pathname);
  let berkas = path.join(AKAR, rute);
  if (!berkas.startsWith(AKAR)) return new Response(null, { status: 403 });
  if (!existsSync(berkas) || statSync(berkas).isDirectory()) {
    // Rute halaman diarahkan ke index.html; /api/ tidak ada di desktop
    if (path.extname(rute) || rute.startsWith('/api/')) return new Response(null, { status: 404 });
    berkas = path.join(AKAR, 'index.html');
  }
  return net.fetch(pathToFileURL(berkas).toString());
}

function tampilkan() {
  if (!jendela) return;
  if (jendela.isMinimized()) jendela.restore();
  jendela.show();
  jendela.focus();
}

function buatJendela() {
  jendela = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 380,
    minHeight: 600,
    show: false,
    backgroundColor: '#f6f3ec',
    icon: ikon(256),
    webPreferences: {
      preload: path.join(import.meta.dirname, 'preload.cjs'),
      // Timer jadwal adzan tidak boleh diperlambat saat jendela tersembunyi
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });

  jendela.once('ready-to-show', () => {
    if (!process.argv.includes(ARGUMEN_SEMBUNYI)) jendela.show();
  });

  jendela.on('close', (e) => {
    if (keluar) return;
    e.preventDefault();
    jendela.hide();
    beriTahuTray();
  });

  jendela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  jendela.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith(ASAL)) return;
    e.preventDefault();
    if (url.startsWith('https://')) shell.openExternal(url);
  });

  jendela.loadURL(`${ASAL}/`);
}

// Hanya sekali, supaya pengguna tahu tombol tutup tidak mematikan aplikasi
function beriTahuTray() {
  const tanda = path.join(app.getPath('userData'), 'info-tray');
  if (existsSync(tanda)) return;
  writeFileSync(tanda, '');
  new Notification({
    title: 'Ibadahku masih berjalan',
    body: 'Adzan dan pengingat tetap aktif. Untuk keluar, klik kanan ikon di dekat jam.',
  }).show();
}

const opsiMulai = { args: [ARGUMEN_SEMBUNYI] };
const aturMulaiOtomatis = (aktif) => app.setLoginItemSettings({ openAtLogin: aktif, ...opsiMulai });

function siapkanMulaiOtomatis() {
  if (!app.isPackaged) return;
  const tanda = path.join(app.getPath('userData'), 'mulai-otomatis');
  if (existsSync(tanda)) return;
  writeFileSync(tanda, '');
  aturMulaiOtomatis(true);
}

function buatTray() {
  tray = new Tray(ikon(32));
  tray.setToolTip('Ibadahku');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Buka Ibadahku', click: tampilkan },
      {
        label: 'Jalankan saat Windows menyala',
        type: 'checkbox',
        enabled: app.isPackaged,
        checked: app.getLoginItemSettings(opsiMulai).openAtLogin,
        click: (item) => aturMulaiOtomatis(item.checked),
      },
      { type: 'separator' },
      { label: 'Keluar', click: () => app.quit() },
    ]),
  );
  tray.on('click', tampilkan);
}

// Halaman menghitung ulang jadwal saat menerima visibilitychange
const hitungUlang = () =>
  jendela?.webContents.executeJavaScript("document.dispatchEvent(new Event('visibilitychange'))");

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.setAppUserModelId('com.ibadahku.app');
  app.on('second-instance', tampilkan);
  app.on('before-quit', () => {
    keluar = true;
  });
  ipcMain.on('tampilkan', tampilkan);

  app.whenReady().then(() => {
    protocol.handle(SKEMA, layani);
    session.defaultSession.setPermissionRequestHandler((wc, izin, jawab) =>
      jawab(wc.getURL().startsWith(ASAL) && IZIN.includes(izin)),
    );
    Menu.setApplicationMenu(null);
    siapkanMulaiOtomatis();
    buatJendela();
    buatTray();
    powerMonitor.on('resume', hitungUlang);
    powerMonitor.on('unlock-screen', hitungUlang);
  });
}
