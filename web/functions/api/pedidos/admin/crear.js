// POST /api/pedidos/admin/crear — pedido que apunta el personal cuando un cliente llama por teléfono (panel → Pedidos → «Pedido por teléfono»).
// Los precios salen de _catalogo.js (el total se recalcula aquí). Entra ya ACEPTADO, sale por la impresora del local
// (ticket = NULL) y avisa al grupo de Telegram marcado «POR TELÉFONO». Sin las reglas de la web: ni horario, ni pedido mínimo,
// ni dirección obligatoria del callejero (la decide quien coge el teléfono). Sin email: el cliente no lo ha dejado.
import { json, db, handle, body, HttpError, nuevoToken, normalizarTelefono, tablas, POR_ID, ZONAS, zonaSalou, lugarDe, previos, hoyMadrid, horaMadrid, avisarTelegram, euros, ENVIO, ENVIO_GRATIS, DESCUENTO_RECOGER, MAX_UDS } from '../_pedidos.js';

export const onRequestPost = handle(async (ctx) => {
  const { request, env } = ctx;
  const d = await body(request);
  const DB = db(env); await tablas(DB);
  const limpio = (v, n) => String(v || '').trim().replace(/\s+/g, ' ').slice(0, n);

  const tipo = d.tipo === 'domicilio' ? 'domicilio' : 'recoger';
  const nombre = limpio(d.nombre, 60);
  if (nombre.length < 2) throw new HttpError(400, 'Escribe el nombre del cliente.');
  const tel = normalizarTelefono(d.telefono);
  if (!tel) throw new HttpError(400, 'Escribe un teléfono válido (9 cifras).');

  const items = [];
  for (const l of (Array.isArray(d.items) ? d.items : []).slice(0, 80)) {
    const p = POR_ID[String(l && l.id)];
    const uds = Math.min(MAX_UDS, Math.max(0, parseInt(l && l.uds, 10) || 0));
    if (!p || !uds) continue;
    const ya = items.find((x) => x.id === p.id);
    if (ya) ya.uds = Math.min(MAX_UDS, ya.uds + uds);
    else items.push({ id: p.id, num: p.num || '', nombre: p.nombre, precio: p.precio, uds, ...(p.alcohol ? { alcohol: 1 } : {}) });
  }
  if (!items.length) throw new HttpError(400, 'El pedido está vacío: añade algún plato.');
  const subtotal = items.reduce((s, x) => s + x.precio * x.uds, 0);

  let direccion = null, cp = null, notas = null, lat = null, lng = null, zona = null;
  if (tipo === 'domicilio') {
    direccion = limpio(d.direccion, 160);
    if (direccion.length < 4) throw new HttpError(400, 'Escribe la dirección de entrega.');
    notas = limpio(d.notas_dir, 160) || null;
    cp = /^\d{5}$/.test(String(d.cp || '')) ? String(d.cp) : '43840';
    const la = Number(d.lat), ln = Number(d.lng);
    if (d.lat != null && d.lat !== '' && Number.isFinite(la) && Number.isFinite(ln)) { lat = la; lng = ln; }
    zona = ZONAS.find((z) => z.id === d.zona) || zonaSalou();
  }
  // Las mismas cuentas que en la web, con dos casillas para el local: quitar el envío o el 10 % por recoger
  const envio = tipo === 'domicilio' && !d.sin_envio && subtotal < ENVIO_GRATIS ? ENVIO : 0;
  const descuento = tipo === 'recoger' && d.descuento !== false && DESCUENTO_RECOGER > 0 ? Math.round(subtotal * DESCUENTO_RECOGER / 100) : 0;
  const total = subtotal - descuento + envio;

  // Hora: la que pide el cliente o, si es «lo antes posible», ahora + los minutos que se le dicen por teléfono
  const minutos = Math.max(5, Math.min(180, parseInt(d.minutos, 10) || 30));
  let hora = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(d.hora || '')) ? String(d.hora) : null;
  if (!hora) {
    const [h, m] = horaMadrid().split(':').map(Number), t = Math.min(23 * 60 + 55, Math.ceil((h * 60 + m + minutos) / 5) * 5);
    hora = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }

  const pago = d.pago === 'tarjeta' ? 'tarjeta' : 'efectivo';
  let cambio = null;
  if (pago === 'efectivo' && d.cambio != null && String(d.cambio).trim() !== '') {
    cambio = Math.round(Number(String(d.cambio).replace(',', '.')) * 100);
    if (!Number.isFinite(cambio) || cambio < total || cambio > 50000) throw new HttpError(400, `«Paga con» tiene que ser al menos ${euros(total)}, o déjalo vacío.`);
  }

  const p = await DB.prepare(`INSERT INTO pedidos (origen, estado, minutos, aceptado, descuento, lugar, lat, lng, prueba, token, tipo, nombre, telefono, email, previos, direccion, cp, notas_dir, hora, pago, cambio, items, subtotal, envio, total, comentarios, ip, fecha)
    VALUES ('telefono', 'aceptado', ?, datetime('now'), ?, ?, ?, ?, 0, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?) RETURNING *`)
    .bind(minutos, descuento, zona ? lugarDe(zona) : null, lat, lng, nuevoToken(), tipo, nombre, tel, await previos(DB, tel), direccion, cp, notas, hora, pago, cambio,
      JSON.stringify(items), subtotal, envio, total, limpio(d.comentarios, 300) || null, hoyMadrid()).first();
  ctx.waitUntil(avisarTelegram(env, DB, p));
  return json({ ok: true, id: p.id, total: p.total }, 201);
});
