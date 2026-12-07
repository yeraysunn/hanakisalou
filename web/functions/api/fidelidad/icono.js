// POST /api/fidelidad/icono  { t: TOKEN, icono: 'nigiri' } — el cliente elige el compañero de su tarjeta (columna socios.icono)
import { json, dbListo, handle, HttpError, body, iconoValido, COMPANEROS_VISITAS, visitasDe, EXCLUSIVOS, exclusivosDe } from './_lib.js';

export const onRequestPost = handle(async ({ request, env }) => {
  const b = await body(request);
  const t = String(b.t || '');
  if (!/^[a-f0-9]{32}$/.test(t)) throw new HttpError(404, 'Tarjeta no encontrada.');
  const icono = iconoValido(b.icono);
  const DB = await dbListo(env);
  const necesita = COMPANEROS_VISITAS[icono] || 0;
  if (necesita || EXCLUSIVOS[icono]) {
    const socio = await DB.prepare('SELECT id, icono, email FROM socios WHERE token = ?').bind(t).first();
    if (!socio) throw new HttpError(404, 'Tarjeta no encontrada.');
    if (EXCLUSIVOS[icono] && !exclusivosDe(socio).includes(icono)) throw new HttpError(400, 'Compañero no válido.');
    // Quien ya lo tenía elegido lo conserva
    if (socio.icono !== icono && (await visitasDe(DB, socio.id)) < necesita) throw new HttpError(403, `Este compañero se desbloquea al venir ${necesita} veces.`);
  }
  const r = await DB.prepare('UPDATE socios SET icono = ? WHERE token = ?').bind(icono, t).run();
  if (!r.meta || !r.meta.changes) throw new HttpError(404, 'Tarjeta no encontrada.');
  return json({ ok: true, icono });
});
