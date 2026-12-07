// /fidelidad/exclusivo/<id>.webp — imagen de un compañero exclusivo: solo para la tarjeta (?t=TOKEN) cuyo email lo tiene.
// La imagen está en la base de datos (exclusivos_fid.img, base64), no en archivos públicos.
import { dbListo, exclusivosDe } from '../../api/fidelidad/_lib.js';

const NO = () => new Response('No encontrado', { status: 404, headers: { 'cache-control': 'no-store' } });

export const onRequest = async ({ request, env }) => {
  const url = new URL(request.url);
  const m = url.pathname.match(/^\/fidelidad\/exclusivo\/([a-z0-9-]{1,32})\.webp$/);
  const t = url.searchParams.get('t') || '';
  if (!m || !/^[a-f0-9]{32}$/.test(t)) return NO();
  try {
    const DB = await dbListo(env);
    const socio = await DB.prepare('SELECT email FROM socios WHERE token = ?').bind(t).first();
    if (!socio || !exclusivosDe(socio).includes(m[1])) return NO();
    const x = await DB.prepare('SELECT img, mime FROM exclusivos_fid WHERE id = ?').bind(m[1]).first();
    if (!x || !x.img) return NO();
    const bytes = Uint8Array.from(atob(x.img), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': x.mime || 'image/webp', 'cache-control': 'private, max-age=86400', 'x-robots-tag': 'noindex' } });
  } catch { return NO(); }
};
