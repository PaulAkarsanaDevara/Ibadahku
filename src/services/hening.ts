const LAJU = 8000;
const DETIK = 10;
const NADA_HZ = 20;
// Sekitar -60 dB: tidak terdengar, tetapi tidak dianggap sunyi total oleh sebagian browser
const AMPLITUDO = 32;

export function buatAudioHening() {
  const jumlah = LAJU * DETIK;
  const data = new DataView(new ArrayBuffer(44 + jumlah * 2));
  const tulis = (posisi: number, teks: string) => {
    for (let i = 0; i < teks.length; i++) data.setUint8(posisi + i, teks.charCodeAt(i));
  };

  tulis(0, 'RIFF');
  data.setUint32(4, 36 + jumlah * 2, true);
  tulis(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, LAJU, true);
  data.setUint32(28, LAJU * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tulis(36, 'data');
  data.setUint32(40, jumlah * 2, true);

  for (let i = 0; i < jumlah; i++) {
    const nilai = Math.sin((2 * Math.PI * NADA_HZ * i) / LAJU) * AMPLITUDO;
    data.setInt16(44 + i * 2, Math.round(nilai), true);
  }

  return URL.createObjectURL(new Blob([data], { type: 'audio/wav' }));
}
