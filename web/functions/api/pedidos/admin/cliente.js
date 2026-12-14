// GET /api/pedidos/admin/cliente?tel=… — último pedido de ese teléfono, para rellenar nombre y dirección en «Pedido por teléfono»
import { json, db, handle, tablas, normalizarTelefono, previos } from '../_pedidos.js';

export const onRequestGet = handle(async ({ request, env }) => {
  const tel = normalizarTelefono(new URL(request.url).searchParams.get('tel'));
  if (!tel) return json({ cliente: null });
  const DB = db(env); await tablas(DB);
  const p = await DB.prepare(`SELECT nombre, direccion, cp, notas_dir, lat, lng, lugar FROM pedidos WHERE telefono = ? AND prueba = 0
    ORDER BY (direccion IS NOT NULL) DESC, id DESC LIMIT 1`).bind(tel).first();
  return json({ cliente: p ? { ...p, previos: await previos(DB, tel) } : null });
});
