// GET /api/pedidos/info — carta, reglas y horario de hoy
import { sesionValida } from '../fidelidad/_lib.js';
import { json, db, handle, ajustes, horario, horarioPrueba, MODO_PRUEBA, HORA_LIMITE_ALCOHOL, cartaPublica, CATEGORIAS, MINIMO, ENVIO, ENVIO_GRATIS, DESCUENTO_RECOGER, ZONAS, BOXES, BOX_CON_DESCUENTO } from './_pedidos.js';

export const onRequestGet = handle(async ({ request, env }) => {
  const aj = await ajustes(db(env));
  const prueba = MODO_PRUEBA && await sesionValida(request, env).catch(() => false);
  const h = prueba ? horarioPrueba() : horario(aj), hr = prueba ? horarioPrueba() : horario(aj, 'recoger');
  return json({ ...h, recoger: hr, alcoholHasta: HORA_LIMITE_ALCOHOL, minimo: MINIMO, envio: ENVIO, envioGratis: ENVIO_GRATIS, descRecoger: DESCUENTO_RECOGER, zonas: ZONAS, boxes: BOXES, boxDescuento: BOX_CON_DESCUENTO, categorias: CATEGORIAS, carta: cartaPublica(aj) });
});
