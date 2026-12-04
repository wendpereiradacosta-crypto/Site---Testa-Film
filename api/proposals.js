import { redis, isAdmin, readBody, rid, parse } from './_lib.js';

const get = async (id) => parse(await redis.get('prop:' + id));
const put = async (r) => {
  await redis.set('prop:' + r.id, JSON.stringify(r));
  await redis.sadd('props', r.id);
};
const fresh = (id) => ({
  id, pub: false, tpl: false, views: 0, lastView: 0, approvals: [], events: [],
  created: Date.now(), updated: Date.now(), state: {},
});

export default async function handler(req, res) {
  const q = req.query || {};
  try {
    // Público: só devolve propostas publicadas
    if (req.method === 'GET' && q.pub) {
      const r = await get(q.id);
      if (!r || !r.pub) return res.status(404).json({ error: 'nf' });
      return res.status(200).json({ state: r.state });
    }

    if (!isAdmin(req)) return res.status(401).json({ error: 'auth' });

    if (req.method === 'GET' && q.list) {
      const ids = (await redis.smembers('props')) || [];
      const rows = [];
      for (const id of ids) {
        const r = await get(id);
        if (!r) continue;
        rows.push({
          id, cliente: r.state.cliente, evento: r.state.evento, pub: !!r.pub, tpl: !!r.tpl,
          views: r.views || 0, lastView: r.lastView || 0,
          approved: (r.approvals || []).slice(-1)[0] || null, updated: r.updated || 0,
        });
      }
      rows.sort((a, b) => b.updated - a.updated);
      return res.status(200).json({ rows });
    }

    if (req.method === 'GET') {
      const r = await get(q.id);
      if (!r) return res.status(404).json({ error: 'nf' });
      return res.status(200).json(r);
    }

    if (req.method === 'POST') {
      if (q.action === 'duplicate') {
        const r = await get(q.id);
        if (!r) return res.status(404).json({ error: 'nf' });
        const n = { ...fresh(rid()), state: { ...r.state, ups: (r.state.ups || []).map((u) => ({ ...u, added: false })) } };
        await put(n);
        return res.status(200).json({ id: n.id });
      }
      if (q.action === 'publish') {
        const r = await get(q.id);
        if (!r) return res.status(404).json({ error: 'nf' });
        r.pub = q.pub === '1';
        await put(r);
        return res.status(200).json({ ok: 1 });
      }
      if (q.action === 'template') {
        const r = await get(q.id);
        if (!r) return res.status(404).json({ error: 'nf' });
        r.tpl = q.tpl === '1';
        if (r.tpl) r.pub = false;
        await put(r);
        return res.status(200).json({ ok: 1 });
      }
      const b = readBody(req);
      const id = b.id || rid();
      const old = (await get(id)) || fresh(id);
      await put({ ...old, id, state: b.state || {}, updated: Date.now() });
      return res.status(200).json({ id });
    }

    if (req.method === 'DELETE') {
      await redis.del('prop:' + q.id);
      await redis.srem('props', q.id);
      return res.status(200).json({ ok: 1 });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
}
