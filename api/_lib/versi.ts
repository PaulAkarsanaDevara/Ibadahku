const POLA = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;

const bagian = (v: string) => v.split('.').map(Number);

export function lebihBaru(a: string, b: string): boolean {
  if (!POLA.test(a) || !POLA.test(b)) return false;
  const [x, y] = [bagian(a), bagian(b)];
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] > y[i];
  }
  return false;
}

export async function versiTerbaru(asal: string): Promise<string | null> {
  try {
    const res = await fetch(new URL('/version.json', asal), {
      headers: { 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const { version } = (await res.json()) as { version?: unknown };
    return typeof version === 'string' && POLA.test(version) ? version : null;
  } catch {
    return null;
  }
}
