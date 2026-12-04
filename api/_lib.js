import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

export const isAdmin = (req) =>
  !!process.env.ADMIN_PASSWORD && req.headers['x-admin'] === process.env.ADMIN_PASSWORD;

export const readBody = (req) => {
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  return req.body || {};
};

export const rid = () =>
  Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);

export const parse = (v) => (v && typeof v === 'string' ? JSON.parse(v) : v);

// Aviso no celular via ntfy.sh (opcional: só funciona se NTFY_TOPIC estiver definido)
export async function notify(text) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch('https://ntfy.sh/' + encodeURIComponent(topic), { method: 'POST', body: text });
  } catch (e) {}
}
