export class HttpError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

export async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new HttpError('Tidak ada koneksi internet');
  }
  if (!res.ok) throw new HttpError(`Permintaan gagal (${res.status})`, res.status);
  return (await res.json()) as T;
}
