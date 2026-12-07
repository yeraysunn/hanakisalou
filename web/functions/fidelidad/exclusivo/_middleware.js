// /fidelidad/exclusivo/<id>.webp — imagen de un compañero exclusivo: solo para la tarjeta (?t=TOKEN) cuyo email está en EXCLUSIVOS
import { dbListo, exclusivosDe } from '../../api/fidelidad/_lib.js';

const NO = () => new Response('No encontrado', { status: 404, headers: { 'cache-control': 'no-store' } });

export const onRequest = async ({ request, env, next }) => {
  const url = new URL(request.url);
  const m = url.pathname.match(/^\/fidelidad\/exclusivo\/([a-z0-9-]{1,32})\.webp$/);
  const t = url.searchParams.get('t') || '';
  if (!m || !/^[a-f0-9]{32}$/.test(t)) return NO();
  try {
    const DB = await dbListo(env);
    const socio = await DB.prepare('SELECT email FROM socios WHERE token = ?').bind(t).first();
    if (!socio || !exclusivosDe(socio).includes(m[1])) return NO();
  } catch { return NO(); }
  const r = await next();
  const h = new Headers(r.headers);
  h.set('cache-control', 'private, max-age=86400');
  h.set('x-robots-tag', 'noindex');
  return new Response(r.body, { status: r.status, headers: h });
};
