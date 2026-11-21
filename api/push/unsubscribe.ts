import { bacaBody, idLangganan, json, KUNCI_LANGGANAN, redis } from '../_lib/umum.js';

export async function POST(request: Request) {
  let endpoint: unknown;
  try {
    endpoint = ((await bacaBody(request)) as { endpoint?: unknown }).endpoint;
  } catch {
    return json({ error: 'Permintaan tidak valid' }, 400);
  }
  if (typeof endpoint !== 'string' || endpoint.length > 1024) {
    return json({ error: 'Endpoint tidak valid' }, 400);
  }
  await redis().hdel(KUNCI_LANGGANAN, idLangganan(endpoint));
  return json({ ok: true });
}
