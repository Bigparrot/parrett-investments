// A small shared store: Vercel's runtime cache, which every function reads and which outlives a redeploy.
// Outside Vercel, or if it fails, it falls back to this server's memory.
import { getCache } from '@vercel/functions';
const memory = new Map();
export async function read(name) {
  try { return (await getCache().get(name)) ?? memory.get(name) ?? null; } catch { return memory.get(name) ?? null; }
}
export async function save(name, data, ttl = 86400) {
  if (memory.size > 400) memory.clear();
  memory.set(name, data);
  try { await getCache().set(name, data, { ttl }); } catch (e) { console.error('store', e.message); }
}
