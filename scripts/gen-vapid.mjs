import * as webpush from 'web-push';

const { publicKey, privateKey } = webpush.generateVAPIDKeys();

console.log('Salin ke environment variables di Vercel (jangan commit kunci privat):\n');
console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VITE_VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
console.log('VAPID_SUBJECT=mailto:emailkamu@contoh.com');
console.log('CRON_SECRET=<string acak panjang, misalnya dari: openssl rand -hex 32>');
