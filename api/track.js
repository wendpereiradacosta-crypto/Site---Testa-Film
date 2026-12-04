import { redis, readBody, parse, notify } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const b = readBody(req);
    const key = 'prop:' + b.id;
    const r = parse(await redis.get(key));
    if (!r || !r.pub) return res.status(404).json({ error: 'nf' });

    const cliente = (r.state && r.state.cliente) || 'Cliente';
    const now = Date.now();
    r.events = r.events || [];

    if (b.type === 'open') {
      const gap = now - (r.lastView || 0);
      r.views = (r.views || 0) + 1;
      r.lastView = now;
      if (gap > 30 * 60 * 1000) await notify(`${cliente} abriu a proposta agora.`);
    }
    if (b.type === 'add' || b.type === 'remove') {
      r.events.push({ t: now, type: b.type, nome: String(b.nome || '').slice(0, 80) });
      if (b.type === 'add') await notify(`${cliente} adicionou "${b.nome}" na proposta.`);
    }
    if (b.type === 'approve') {
      const a = {
        t: now, nome: String(b.nome || '').slice(0, 80), total: String(b.total || ''),
        extras: Array.isArray(b.extras) ? b.extras.slice(0, 10) : [],
      };
      r.approvals = (r.approvals || []).concat(a);
      await notify(`${cliente} aprovou a proposta (${a.nome}). Total: ${a.total}`);
    }
    r.events = r.events.slice(-50);
    await redis.set(key, JSON.stringify(r));
    return res.status(200).json({ ok: 1 });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
}
