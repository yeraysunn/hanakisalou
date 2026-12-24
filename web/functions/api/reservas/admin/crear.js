// Reserva por teléfono: la apunta el personal desde la caja cuando un cliente llama. Entra ya CONFIRMADA.
// GET  /api/reservas/admin/crear → {ok:true} (la caja mira si esta ruta existe)
// POST /api/reservas/admin/crear {fecha, hora, adultos, ninos, bebes, nombre, telefono, email?, comentarios?}
// No aplica las reglas pensadas para la web (horas cerradas a mano, noche completa, máximo de personas o de reservas): eso lo decide quien coge el teléfono.
// Sí respeta los días cerrados.
import { json, db, handle, body, HttpError, normalizarTelefono, enviarEmail, tabla, hoyMadrid, emailReserva, nuevoToken, diaCerrado, TODAS_HORAS, HORAS_EXTRA } from '../_comun.js';
import { notificarTelegram } from '../_telegram.js';

export const onRequestGet = handle(async () => json({ ok: true }));

export const onRequestPost = handle(async ({ request, env, waitUntil }) => {
  const DB = db(env), d = await body(request);
  await tabla(DB);
  const n = (v, max) => Math.max(0, Math.min(max, parseInt(v, 10) || 0));
  const fecha = String(d.fecha || ''), hora = String(d.hora || ''), adultos = n(d.adultos, 60), ninos = n(d.ninos, 60), bebes = n(d.bebes, 20);
  const nombre = String(d.nombre || '').trim().replace(/\s+/g, ' ').slice(0, 60), telefono = normalizarTelefono(d.telefono);
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120) || null, comentarios = String(d.comentarios || '').trim().slice(0, 400) || null;

  const hoy = hoyMadrid();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha)) || fecha < hoy || Date.parse(fecha) > Date.parse(hoy) + 365 * 864e5) throw new HttpError(400, 'Ese día no vale.');
  if (diaCerrado(fecha)) throw new HttpError(400, 'Ese día estamos cerrados.');
  if (!TODAS_HORAS.includes(hora) && !(HORAS_EXTRA[fecha] || []).includes(hora)) throw new HttpError(400, 'Elige una hora.');
  if (adultos + ninos < 1) throw new HttpError(400, 'Pon cuántas personas son.');
  if (nombre.length < 2) throw new HttpError(400, 'Escribe el nombre.');
  if (!telefono) throw new HttpError(400, 'El teléfono no es válido.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'El email no es válido.');

  const r = await DB.prepare(`INSERT INTO reservas (fecha, hora, nombre, telefono, email, adultos, ninos, bebes, trona, carrito, cumple, comentarios, token, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, 'confirmada') RETURNING *`)
    .bind(fecha, hora, nombre, telefono, email, adultos, ninos, bebes, comentarios, nuevoToken()).first();

  waitUntil((async () => {
    await notificarTelegram(env, r, 'telefono'); // sin botones: ya está confirmada
    if (!email) return;
    const m = emailReserva(r, 'confirmada', new URL(request.url).origin);
    await enviarEmail(env, { para: email, asunto: m.asunto, html: m.html, texto: m.texto, de: 'Hanaki Salou <reservas@hanakisalou.com>', idem: `hanaki-reserva-${r.id}-confirmada-0` });
  })().catch((e) => console.error('reserva por teléfono: aviso', e.message)));
  return json({ ok: true, reserva: { id: r.id, estado: r.estado } }, 201);
});
