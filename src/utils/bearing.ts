export const KABAH = { lat: 21.4225, lng: 39.8262 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function hitungBearing(lat: number, lng: number, tujuan = KABAH): number {
  const dLng = rad(tujuan.lng - lng);
  const y = Math.sin(dLng) * Math.cos(rad(tujuan.lat));
  const x =
    Math.cos(rad(lat)) * Math.sin(rad(tujuan.lat)) -
    Math.sin(rad(lat)) * Math.cos(rad(tujuan.lat)) * Math.cos(dLng);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

export function jarakMeter(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export function selisihSudut(a: number, b: number): number {
  return ((a - b + 540) % 360) - 180;
}
