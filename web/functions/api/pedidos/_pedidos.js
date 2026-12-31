// Pedidos a domicilio y para recoger — utilidades compartidas (no crea ninguna ruta)
// Pago al recibir (efectivo o datáfono del repartidor). Sin verificación: el cliente deja móvil y email,
// el local ve en Telegram si es cliente nuevo o habitual (y llama si hace falta). El email avisa al cliente de cada paso.
import { HttpError, enviarEmail, escapar } from '../fidelidad/_lib.js';
import { hoyMadrid, horaMadrid } from '../reservas/_comun.js';
import { CATALOGO, POR_ID, CATEGORIAS } from './_catalogo.js';
import { guardarMensaje, pistaResponder, asegurarMensajes } from '../telegram/_respuestas.js';
import { tg, secretoWebhook } from '../reservas/_telegram.js';
export { json, db, handle, body, HttpError, normalizarTelefono, nuevoToken, escapar } from '../fidelidad/_lib.js';
export { hoyMadrid, horaMadrid, CATALOGO, POR_ID, CATEGORIAS };

// ---------- reglas del negocio ----------
export const MINIMO = 1500;          // pedido mínimo a domicilio en Salou (productos), céntimos. Para recoger no hay mínimo. (Yeray, 4-12-2026: vuelve a 15 €)
export const ENVIO = 250;            // gastos de envío
export const ENVIO_GRATIS = 2500;    // envío gratis a partir de este subtotal (las zonas de 40 € y 50 € siempre salen gratis)
export const MUNICIPIO = { nombre: 'Salou', codigo: '43905' }; // se reparte en todo el municipio de Salou (dirección comprobada en CartoCiudad)…
export const CAMBRILS = { nombre: 'Cambrils', codigo: '43038' };  // …y, de Cambrils, solo en Vilafortuny
export const DESCUENTO_RECOGER = 10; // % de descuento sobre los productos si el cliente recoge el pedido en el local (0 = sin descuento)
// Zonas de reparto con pedido mínimo propio (céntimos); el resto de Salou usa MINIMO. Las mismas que en Hokusai (Yeray, 2-12-2026).
// Polígonos [lat, lng]: Capellans/Cap Salou = al este de la calle Torremolinos (la línea que marcó Yeray; la calle en sí cuenta como Salou)
// y al sur de la av. del Pla de Maset · Xalets/Mirador = entre la av. de la Pedrera, la C-31B, el límite con La Pineda y la av. del Pla de Maset ·
// Vilafortuny = del límite con Salou a la Riera de Riudoms y de la playa a la N-340, con Mas d'en Bosch.
export const ZONAS = [
  { id: 'vf', nombre: 'Vilafortuny', ciudad: 'Cambrils', minimo: 4000, pol: [[41.0718, 1.119], [41.07361, 1.11784], [41.0751, 1.11655], [41.07554, 1.11558], [41.08073, 1.10685], [41.08339, 1.10319], [41.08673, 1.10059], [41.0872, 1.096], [41.0868, 1.0895], [41.084, 1.0795], [41.0712, 1.0798], [41.0662, 1.0808], [41.0628, 1.0822], [41.06, 1.083], [41.065, 1.1]] },
  { id: 'cap', nombre: 'Capellans y Cap Salou', ciudad: 'Salou', minimo: 5000, pol: [[41.053, 1.15166], [41.065, 1.15166], [41.0665, 1.15166], [41.06683, 1.15228], [41.06726, 1.15317], [41.06775, 1.15405], [41.06804, 1.1544], [41.06855, 1.15474], [41.06905, 1.15509], [41.06942, 1.15553], [41.06994, 1.15613], [41.07037, 1.15641], [41.0707, 1.1562], [41.0699, 1.1592], [41.0692, 1.16195], [41.0683, 1.1641], [41.0678, 1.166], [41.0673, 1.1699], [41.0675, 1.1742], [41.0668, 1.1768], [41.0665, 1.1835], [41.053, 1.1835]] },
  { id: 'xal', nombre: 'Xalets y Mirador de Salou', ciudad: 'Salou', minimo: 4000, pol: [[41.0707, 1.1562], [41.0722, 1.1564], [41.0738, 1.1561], [41.0754, 1.1553], [41.0772, 1.1554], [41.0786, 1.154], [41.0802, 1.158], [41.082, 1.1622], [41.0836, 1.1664], [41.0851, 1.1697], [41.0826, 1.1707], [41.0794, 1.1717], [41.076, 1.1733], [41.0741, 1.174], [41.0712, 1.1745], [41.068, 1.1748], [41.0675, 1.1742], [41.0673, 1.1699], [41.0678, 1.166], [41.0683, 1.1641], [41.0692, 1.16195], [41.0699, 1.1592]] },
];
const dentro = (pol, lat, lng) => {
  let c = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [y1, x1] = pol[i], [y2, x2] = pol[j];
    if ((y1 > lat) !== (y2 > lat) && lng < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) c = !c;
  }
  return c;
};
export const zonaSalou = () => ({ id: 'salou', nombre: 'Salou', ciudad: 'Salou', minimo: MINIMO });
// Zona de un portal: manda el mapa (el polígono donde cae) y el municipio decide si se reparte. En Salou, la suya o «Salou» a secas;
// en Cambrils, solo Vilafortuny (null = ahí no llegamos). El callejero da por de Salou alguna calle de Mas d'en Bosch
// (Castell d'Almansa): como cae dentro de Vilafortuny, cuenta como Vilafortuny.
export function zonaDe(muniCode, lat, lng) {
  if (muniCode !== MUNICIPIO.codigo && muniCode !== CAMBRILS.codigo) return null;
  const z = ZONAS.find((x) => dentro(x.pol, lat, lng));
  if (muniCode === CAMBRILS.codigo) return z && z.id === 'vf' ? z : null;
  return z || zonaSalou();
}
// «Salou» · «Vilafortuny (Cambrils)» · «Capellans y Cap Salou (Salou)»: para Telegram, el ticket, el email y el panel
export const lugarDe = (z) => (!z || z.id === 'salou' ? 'Salou' : `${z.nombre} (${z.ciudad})`);
// BOX para recoger (folleto de Salou, 3-12-2026): X platos cualquiera de la carta + Y bebidas (obligatorias: hay que elegirlas todas) a precio cerrado. Solo para recoger.
// Los platos son cualquier producto que no sea bebida; las bebidas, las de «Bebidas» (sin alcohol).
export const BOXES = [
  { id: 'box1', nombre: 'Box 1', platos: 3, bebidas: 0, precio: 1495 },
  { id: 'box2', nombre: 'Box 2', platos: 5, bebidas: 1, precio: 2195 },
  { id: 'box3', nombre: 'Box 3', platos: 7, bebidas: 2, precio: 2995 },
  { id: 'box4', nombre: 'Box 4', platos: 10, bebidas: 2, precio: 4195 },
  { id: 'box5', nombre: 'Box 5', platos: 15, bebidas: 3, precio: 6095 },
  { id: 'box6', nombre: 'Box 6', platos: 20, bebidas: 4, precio: 7995 },
  { id: 'box7', nombre: 'Box 7', platos: 25, bebidas: 5, precio: 9695 },
];
export const BOX_CON_DESCUENTO = false; // ¿el 10 % por recoger se aplica también a los box? (no: ya son precio de pack para recoger)
export const MAX_BOXES = 10;
export const esPlatoBox = (p) => p && !p.alcohol && p.cat !== 'Bebidas';
// Ramune y las bebidas chinas/asiáticas (Oicha, Wang Laoji, Wangzai, leche de coco) no entran en el box (Yeray, 5-12-2026).
// Tampoco la cerveza sin alcohol (Yeray, 5-12-2026). Las bebidas con alcohol nunca entran (esBebidaBox exige !alcohol).
export const BEBIDAS_FUERA_BOX = /^(b-(ramune|tes-y-refrescos-japoneses)-|a-cervezas-especiales-cerveza-sin-alcohol$)/;
export const esBebidaBox = (p) => p && !p.alcohol && p.cat === 'Bebidas' && !BEBIDAS_FUERA_BOX.test(p.id);
export const descuentoDe = (tipo, subtotal) => (tipo === 'recoger' && DESCUENTO_RECOGER > 0 ? Math.round(subtotal * DESCUENTO_RECOGER / 100) : 0);
export const DIAS_CERRADOS = [1];    // lunes
// Cambios puntuales (Yeray, 4-12-2026): el lunes 7-12 abrimos y el miércoles 9-12 cerramos; el lunes 4-1-2027 abrimos y el jueves 7-1-2027 cerramos (Yeray, 25-12-2026)
export const ABIERTO_EXTRA = ['2026-12-07', '2027-01-04'];
export const CERRADO_EXTRA = ['2026-12-09', '2027-01-07'];
// Días sin reparto a domicilio (solo se puede recoger). Caduca solo al cambiar de día. Yeray, 31-12-2026: esta noche no se reparte.
export const SIN_REPARTO = ['2026-12-31'];
// Ventanas de pedido: «lo antes posible» dentro de ellas; horas programadas cada 15 min
// Yeray, 3-12-2026: los pedidos (de los dos tipos) se hacen ANTES de las 16:00 y de las 23:00 (TURNOS);
// la hora de entrega/recogida puede llegar hasta el final de ENTREGA: a domicilio 16:00 y 23:00, para recoger 16:30 y 23:30.
export const TURNOS = [['12:30', '16:00'], ['19:30', '23:00']];
export const ENTREGA = { domicilio: [['12:30', '16:00'], ['19:30', '23:00']], recoger: [['12:30', '16:30'], ['19:30', '23:30']] };
export const TURNOS_POR_TIPO = ENTREGA;
const txtTurnos = (t) => t.map(([a, b]) => `${a}–${b}`).join(' y ');
export const MARGEN_MIN = 30;        // una hora programada tiene que estar al menos 30 min en el futuro
export const HORA_LIMITE_ALCOHOL = '22:00'; // no se entrega alcohol a partir de esta hora (prudencia: confirmar la ordenanza de Salou)
export const MAX_UDS = 30;           // unidades máximas de un mismo producto
export const MAX_PENDIENTES = 2;     // pedidos sin gestionar a la vez por teléfono
export const ESTADOS = ['pendiente', 'aceptado', 'en_camino', 'entregado', 'rechazado', 'cancelado'];
export const ESTADO_TXT = { pendiente: 'Esperando al restaurante', aceptado: 'Aceptado · en cocina', en_camino: 'En camino', entregado: 'Entregado', rechazado: 'Rechazado', cancelado: 'Cancelado' };

export const euros = (c) => (c / 100).toFixed(2).replace('.', ',') + ' €';
const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const aHora = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

// ---------- base de datos ----------
let listo = false;
export async function tablas(DB) {
  if (listo) return;
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL UNIQUE,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      tipo TEXT NOT NULL,                 -- domicilio | recoger
      nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      email TEXT,
      previos INTEGER,                    -- pedidos entregados antes con ese teléfono (0 = cliente nuevo)
      direccion TEXT, cp TEXT, notas_dir TEXT,
      hora TEXT,                          -- NULL = lo antes posible, o 'HH:MM'
      pago TEXT NOT NULL,                 -- efectivo | tarjeta
      cambio INTEGER,                     -- paga con billete de (céntimos)
      items TEXT NOT NULL,                -- JSON [{id, nombre, num, precio, uds}]
      subtotal INTEGER NOT NULL, envio INTEGER NOT NULL, total INTEGER NOT NULL,
      comentarios TEXT,
      minutos INTEGER,                    -- tiempo estimado que da el restaurante al aceptar
      motivo TEXT,                        -- motivo de rechazo
      impreso INTEGER NOT NULL DEFAULT 0, -- veces que se ha impreso desde el navegador del panel
      ticket TEXT,                        -- cuándo lo sacó el programa de la impresora del local (NULL = en cola)
      tg TEXT,                            -- JSON [[chat_id, message_id]] para editar los avisos
      ip TEXT,
      fecha TEXT NOT NULL,                -- día (Madrid) YYYY-MM-DD
      creado TEXT NOT NULL DEFAULT (datetime('now')),
      aceptado TEXT, actualizado TEXT)`),
    DB.prepare('CREATE INDEX IF NOT EXISTS idx_ped_fecha ON pedidos(fecha, id)'),
    DB.prepare('CREATE INDEX IF NOT EXISTS idx_ped_tel ON pedidos(telefono, estado)'),
    DB.prepare(`CREATE TABLE IF NOT EXISTS pedidos_ajustes (clave TEXT PRIMARY KEY, valor TEXT)`),
  ]);
  // columnas añadidas después de crear la tabla
  const cols = new Set((await DB.prepare('PRAGMA table_info(pedidos)').all()).results.map((c) => c.name));
  for (const [c, t] of [['email', 'TEXT'], ['previos', 'INTEGER'], ['prueba', 'INTEGER NOT NULL DEFAULT 0'], ['lat', 'REAL'], ['lng', 'REAL'], ['ticket', 'TEXT'], ['descuento', 'INTEGER NOT NULL DEFAULT 0'], ['lugar', 'TEXT'], ['origen', 'TEXT']]) {
    if (cols.has(c)) continue;
    try {
      await DB.prepare(`ALTER TABLE pedidos ADD COLUMN ${c} ${t}`).run();
      // los pedidos de antes de instalar la impresora no tienen que salir ahora por ella
      if (c === 'ticket') await DB.prepare(`UPDATE pedidos SET ticket = 'antes' WHERE ticket IS NULL AND creado < datetime('now', '-10 minutes')`).run();
    } catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; }
  }
  listo = true;
}

// Ajustes del panel: activo (pedidos online abiertos), pausa (hasta 'YYYY-MM-DD HH:MM'), agotados {id: fecha}
export async function ajustes(DB) {
  await tablas(DB);
  const { results } = await DB.prepare('SELECT clave, valor FROM pedidos_ajustes').all();
  const a = Object.fromEntries(results.map((r) => [r.clave, r.valor]));
  const hoy = hoyMadrid();
  let agotados = {}; try { agotados = JSON.parse(a.agotados || '{}'); } catch {}
  for (const k of Object.keys(agotados)) if (agotados[k] !== hoy) delete agotados[k]; // «agotado» solo vale ese día
  return {
    activo: a.activo === '1',
    pausa: a.pausa || '',
    agotados,
    ocultos: (() => { try { return JSON.parse(a.ocultos || '[]'); } catch { return []; } })(),
  };
}
export async function guardarAjuste(DB, clave, valor) {
  await tablas(DB);
  await DB.prepare('INSERT INTO pedidos_ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor').bind(clave, String(valor)).run();
}

// ---------- horario ----------
// Estado de la tienda ahora: { abierta, ahora (asap posible), horas: ['HH:MM' programables hoy], motivo }
const APERTURA_EXTRA = { '2026-12-02': ['22:45', '23:40'] };
export function horario(aj, tipo = 'domicilio') {
  const turnos = ENTREGA[tipo] || ENTREGA.domicilio;
  const hoy = hoyMadrid(), ahora = horaMadrid(), mAhora = aMin(ahora);
  const dia = new Date(hoy + 'T12:00:00Z').getUTCDay();
  if (!aj.activo) return { abierta: false, motivo: 'Los pedidos online están cerrados ahora mismo.', horas: [], asap: false };
  if (CERRADO_EXTRA.includes(hoy)) return { abierta: false, motivo: 'Hoy estamos cerrados. ¡Te esperamos mañana!', horas: [], asap: false };
  if (DIAS_CERRADOS.includes(dia) && !ABIERTO_EXTRA.includes(hoy)) return { abierta: false, motivo: 'Hoy lunes estamos cerrados. ¡Te esperamos mañana!', horas: [], asap: false };
  if (aj.pausa && aj.pausa > `${hoy} ${ahora}`) return { abierta: false, motivo: `Tenemos mucho trabajo: volvemos a aceptar pedidos a las ${aj.pausa.slice(11)}.`, horas: [], asap: false };
  if (tipo !== 'recoger' && SIN_REPARTO.includes(hoy)) return { abierta: false, sinReparto: true, motivo: 'Hoy no repartimos a domicilio, pero puedes hacer tu pedido para recoger en el local.', horas: [], asap: false };
  // Apertura puntual fuera de horario, solo ese día (pruebas de Yeray): { 'AAAA-MM-DD': ['HH:MM', 'HH:MM'] }. Caduca sola.
  const extra = APERTURA_EXTRA[hoy];
  const asap = TURNOS.some(([a, b]) => mAhora >= aMin(a) && mAhora < aMin(b)) || !!(extra && mAhora >= aMin(extra[0]) && mAhora <= aMin(extra[1]));
  const horas = [];
  // una hora de un turno solo se puede pedir mientras ese turno admite pedidos (antes de las 16:00 / 23:00)
  turnos.forEach(([a, b], i) => { if (mAhora >= aMin(TURNOS[i][1])) return; for (let m = aMin(a) + 15; m <= aMin(b); m += 15) if (m >= mAhora + MARGEN_MIN) horas.push(aHora(m)); });
  if (!asap && !horas.length) return { abierta: false, motivo: `Por hoy ya no aceptamos más pedidos. Se pide de martes a domingo de ${txtTurnos(TURNOS)}${tipo === 'recoger' ? ` (recogida hasta las ${turnos.map((t) => t[1]).join(' y ')})` : ''}.`, horas: [], asap: false };
  return { abierta: true, asap, horas, motivo: asap ? '' : 'Ahora estamos cerrados: puedes dejar tu pedido programado para más tarde.' };
}

// ---------- direcciones (CartoCiudad, callejero oficial del IGN; gratis) ----------
const quitarTildes = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// «VIA ROMA 10, Salou» → «VIA ROMA 10» · «CALLE RESCAT 3, la Pineda (Salou)» → «CALLE RESCAT 3» · «CALLE TORREMOLINOS (DE) (Salou)» → «CALLE TORREMOLINOS».
// La población (Cap Salou, la Pineda…) se quita: si se deja, al volver a comprobar la dirección el callejero ya no la encuentra.
const limpiaCalle = (a) => String(a || '').replace(/\s*\(Salou\)\s*$/i, '').replace(/,[^,]*$/, '').replace(/\s*\((DE|DEL|DE LA|DE LOS|DE LAS|DELS|DE L')\)/i, '').trim();
async function carto(ruta, params) {
  const u = new URL('https://www.cartociudad.es/geocoder/api/geocoder/' + ruta);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u, { signal: AbortSignal.timeout(8000), cf: { cacheTtl: 86400, cacheEverything: true } }).catch(() => null);
  return r && r.ok ? r.json().catch(() => null) : null;
}
const NUM_PORTAL = /(^|[\s,])(\d{1,4})(\s?[a-zA-Z])?(?=$|[\s,])/;
// Portales de Cambrils: «AVINGUDA DIPUTACIO 150, Vilafortuny (Cambrils)» → «AVINGUDA DIPUTACIO 150». Después se les pone «, Vilafortuny»
// detrás, para que no se confundan con una calle de Salou que se llame igual.
const limpiaCambrils = (a) => String(a || '').replace(/"/g, "'").replace(/\s*\(Cambrils\)\s*$/i, '').replace(/,[^,]*$/, '').replace(/\s*\([^)]*\)/g, '').trim();
const VILAFORTUNY = /^(vilafortuny|mas d.en bosc)$/i; // poblaciones de Cambrils donde sí se reparte (así las llama el callejero)
const SUFIJO_VF = /,\s*Vilafortuny\s*$/i;
const conZona = (r, z) => ({ ...r, zona: z.id, lugar: lugarDe(z), minimo: z.minimo });
export async function buscarDirecciones(q) {
  q = String(q).slice(0, 120);
  const soloVf = SUFIJO_VF.test(q), base = q.replace(SUFIJO_VF, '').trim();
  const [lista, listaC] = await Promise.all([soloVf ? [] : carto('candidates', { q: base + ' salou', limit: '20' }), carto('candidates', { q: base + ' cambrils', limit: '20' })]);
  if (!lista || (soloVf && !listaC)) throw new HttpError(502, 'Ahora no podemos comprobar direcciones. Llámanos al 613 261 135 para hacer el pedido.');
  const out = [], vistos = new Set();
  for (const x of Array.isArray(lista) ? lista : []) {
    if (x.muniCode !== MUNICIPIO.codigo || !['portal', 'callejero'].includes(x.type)) continue;
    const texto = limpiaCalle(x.address);
    if (!texto || vistos.has(texto)) continue; vistos.add(texto);
    out.push(x.type === 'portal'
      ? conZona({ tipo: 'portal', texto, num: x.portalNumber, cp: x.postalCode, lat: x.lat, lng: x.lng }, zonaDe(MUNICIPIO.codigo, x.lat, x.lng))
      : { tipo: 'calle', texto, lugar: 'Salou' });
  }
  const res = out.slice(0, 8);
  // El callejero oficial no tiene todos los portales de Salou (hay calles enteras sin números, como
  // Torremolinos, en Capellans). Si el número que escribe el cliente no sale, se acepta igualmente
  // siempre que la calle sea de Salou: el mapa marca la calle (aprox) y el cliente lo confirma.
  const m = q.match(NUM_PORTAL), num = m ? parseInt(m[2], 10) : 0;
  if (!soloVf && num && !res.some((x) => x.tipo === 'portal' && Number(x.num) === num)) {
    const extra = await sinPortal(q, num, res).catch(() => null);
    if (extra && !res.some((x) => x.texto === extra.texto)) { res.length = Math.min(res.length, 7); res.push(conZona(extra, zonaDe(MUNICIPIO.codigo, extra.lat, extra.lng))); }
  }
  // De Cambrils solo Vilafortuny: los portales que caen dentro de la zona y las calles que pasan por ella
  const vf = [];
  for (const x of Array.isArray(listaC) ? listaC : []) {
    if (x.muniCode !== CAMBRILS.codigo) continue;
    if (x.type === 'portal') {
      const z = zonaDe(CAMBRILS.codigo, x.lat, x.lng), texto = limpiaCambrils(x.address) + ', Vilafortuny';
      if (!z || vistos.has(texto)) continue; vistos.add(texto);
      vf.push(conZona({ tipo: 'portal', texto, num: x.portalNumber, cp: x.postalCode, lat: x.lat, lng: x.lng }, z));
    } else if (x.type === 'callejero' && !soloVf && String(x.poblacion || '').split(',').some((p) => VILAFORTUNY.test(p.trim()))) {
      const texto = limpiaCambrils(x.address);
      if (!texto || vistos.has(texto)) continue; vistos.add(texto);
      vf.push({ tipo: 'calle', texto, lugar: lugarDe(ZONAS[0]) });
    }
  }
  // Si de una calle hay el portal exacto en Vilafortuny, sobra el aproximado que salió por el lado de Salou
  return res.filter((x) => !(x.aprox && vf.some((v) => v.texto === x.texto + ', Vilafortuny'))).concat(vf.slice(0, 6));
}
async function sinPortal(q, num, res) {
  // Hay otros portales de esa calle: misma calle, con el punto del portal de número más cercano
  const portales = res.filter((x) => x.tipo === 'portal');
  if (portales.length) {
    const calle = portales[0].texto.replace(/\s+\d+\s*[A-Z]?$/i, '');
    const cerca = portales.filter((x) => x.texto.startsWith(calle + ' ')).sort((a, b) => Math.abs(a.num - num) - Math.abs(b.num - num))[0];
    return cerca ? { tipo: 'portal', texto: `${calle} ${num}`, num, cp: cerca.cp, lat: cerca.lat, lng: cerca.lng, aprox: true } : null;
  }
  // No hay ninguno: se busca la calle sola y, si es de Salou, se toma su punto central
  const nombre = q.replace(new RegExp(NUM_PORTAL.source, 'g'), ' ').replace(/\s+/g, ' ').trim();
  if (nombre.length < 3) return null;
  const l = await carto('candidates', { q: nombre + ' salou', limit: '10' });
  const c = (Array.isArray(l) ? l : []).find((x) => x.muniCode === MUNICIPIO.codigo && x.type === 'callejero');
  if (!c) return null;
  const f = await carto('find', { q: c.address, type: c.type, id: c.id });
  if (!f || !f.lat || !f.lng || f.muniCode !== MUNICIPIO.codigo) return null;
  return { tipo: 'portal', texto: `${limpiaCalle(c.address)} ${num}`, num, cp: c.postalCode || f.postalCode || '43840', lat: f.lat, lng: f.lng, aprox: true };
}
// Comprueba que la dirección elegida es de Salou o de Vilafortuny: un portal del callejero o, si el callejero no tiene ese número,
// la calle (ver buscarDirecciones). Devuelve { direccion, cp, lat, lng, zona }.
export async function comprobarDireccion(texto) {
  const t = String(texto || '').trim();
  if (!/\d/.test(t)) throw new HttpError(400, 'Escribe la calle y el número, y elige tu dirección de la lista.');
  const r = (await buscarDirecciones(t)).find((x) => x.tipo === 'portal' && quitarTildes(x.texto) === quitarTildes(t));
  if (!r) throw new HttpError(400, 'No encontramos esa dirección. Elígela de la lista (solo repartimos en Salou y Vilafortuny) o llámanos al 613 261 135.');
  return { direccion: r.texto, cp: r.cp, lat: r.lat, lng: r.lng, zona: ZONAS.find((z) => z.id === r.zona) || zonaSalou() };
}

// Modo prueba: con la sesión del panel abierta se puede pedir a cualquier hora (el pedido va marcado 🧪 PRUEBA).
// APAGADO desde el 07-12-2026 (Yeray: «ya déjalo como normal»): pon true para volver a probar.
export const MODO_PRUEBA = false;
export function horarioPrueba() {
  const m = aMin(horaMadrid()), horas = [];
  for (let x = Math.ceil((m + MARGEN_MIN) / 15) * 15; x < 24 * 60 && horas.length < 8; x += 15) horas.push(aHora(x));
  return { abierta: true, asap: true, horas, motivo: '🧪 Modo prueba (sesión del panel abierta): puedes pedir aunque esté cerrado. El pedido llegará marcado como PRUEBA.' };
}

// ¿Se puede vender alcohol para esa hora de entrega? (hora = 'HH:MM' o null = lo antes posible)
export function alcoholPermitido(hora) {
  const h = hora || horaMadrid();
  return h < HORA_LIMITE_ALCOHOL && h >= '08:00';
}

// Carta pública con agotados y ocultos del día
export function cartaPublica(aj) {
  return CATALOGO.filter((x) => !aj.ocultos.includes(x.id)).map((x) => ({ ...x, agotado: !!aj.agotados[x.id], ...(x.cat === 'Bebidas' && !esBebidaBox(x) ? { sinBox: true } : {}) }));
}

export const telBonito = (t) => String(t || '').replace(/^\+34(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');

// ---------- cálculo del pedido (siempre en el servidor) ----------
// zona = la de la dirección de entrega (comprobarDireccion); para recoger no hace falta
export function calcular(lineas, tipo, aj, zona, boxes) {
  if (!Array.isArray(lineas)) lineas = [];
  if (!Array.isArray(boxes)) boxes = [];
  if (!lineas.length && !boxes.length) throw new HttpError(400, 'Tu pedido está vacío.');
  if (boxes.length && tipo !== 'recoger') throw new HttpError(400, 'Los BOX son solo para recoger en el local. Quítalos o cambia a «Recoger en el local».');
  if (boxes.length > MAX_BOXES) throw new HttpError(400, `Como máximo ${MAX_BOXES} box por pedido. Para más, llámanos al 613 261 135.`);
  const items = [];
  // Cada box es una línea con su contenido en «detalle»
  const disponible = (p) => {
    if (aj.ocultos.includes(p.id)) throw new HttpError(409, `«${p.nombre}» ya no está disponible. Cámbialo en tu box.`);
    if (aj.agotados[p.id]) throw new HttpError(409, `«${p.nombre}» está agotado hoy. Cámbialo en tu box.`);
  };
  const juntar = (ids, ok) => {
    const m = new Map();
    for (const id of ids) { const p = POR_ID[String(id)]; if (!ok(p)) throw new HttpError(400, 'Hay un producto que no vale para el box. Revisa tu box.'); disponible(p); m.set(p.id, (m.get(p.id) || 0) + 1); }
    return [...m].map(([id, n]) => { const p = POR_ID[id]; return `${n} × ${p.num ? p.num + '. ' : ''}${p.nombre}`; });
  };
  for (const b of boxes) {
    const B = BOXES.find((x) => x.id === String(b && b.box));
    if (!B) throw new HttpError(400, 'Ese box no existe. Recarga la página.');
    const platos = Array.isArray(b.platos) ? b.platos.slice(0, 40) : [], bebidas = Array.isArray(b.bebidas) ? b.bebidas.slice(0, 10) : [];
    if (platos.length !== B.platos) throw new HttpError(400, `${B.nombre}: elige ${B.platos} platos (llevas ${platos.length}).`);
    if (bebidas.length !== B.bebidas) throw new HttpError(400, `${B.nombre}: elige ${B.bebidas} bebida${B.bebidas === 1 ? '' : 's'} (llevas ${bebidas.length}).`);
    const detalle = juntar(platos, esPlatoBox);
    if (bebidas.length) detalle.push(...juntar(bebidas, esBebidaBox));
    items.push({ id: B.id, num: '', nombre: `${B.nombre.toUpperCase()} · ${B.platos} platos${B.bebidas ? ` + ${bebidas.length} bebida${bebidas.length === 1 ? '' : 's'}` : ''}`, precio: B.precio, uds: 1, box: 1, detalle });
  }
  for (const l of lineas.slice(0, 80)) {
    const p = POR_ID[String(l && l.id)];
    const uds = Math.min(MAX_UDS, Math.max(0, parseInt(l && l.uds, 10) || 0));
    if (!p || !uds) continue;
    if (aj.ocultos.includes(p.id)) throw new HttpError(409, `«${p.nombre}» ya no está disponible. Quítalo del pedido.`);
    if (aj.agotados[p.id]) throw new HttpError(409, `«${p.nombre}» está agotado hoy. Quítalo del pedido.`);
    const ya = items.find((x) => x.id === p.id && !x.box);
    if (ya && !ya.box) ya.uds = Math.min(MAX_UDS, ya.uds + uds);
    else items.push({ id: p.id, num: p.num || '', nombre: p.nombre, precio: p.precio, uds, ...(p.alcohol ? { alcohol: 1 } : {}) });
  }
  if (!items.length) throw new HttpError(400, 'Tu pedido está vacío.');
  const subtotal = items.reduce((s, x) => s + x.precio * x.uds, 0);
  const minimo = zona ? zona.minimo : MINIMO;
  if (tipo === 'domicilio' && subtotal < minimo) throw new HttpError(400, `El pedido mínimo a domicilio${zona && zona.id !== 'salou' ? ' en ' + zona.nombre : ''} es de ${euros(minimo)} (llevas ${euros(subtotal)}). Para recoger en el local no hay mínimo.`);
  const envio = tipo === 'domicilio' && subtotal < ENVIO_GRATIS ? ENVIO : 0;
  const descuento = descuentoDe(tipo, BOX_CON_DESCUENTO ? subtotal : items.filter((x) => !x.box).reduce((s, x) => s + x.precio * x.uds, 0));
  return { items, subtotal, descuento, envio, total: subtotal - descuento + envio, alcohol: items.some((x) => x.alcohol) };
}

// ---------- textos ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const horaTexto = (p) => (p.hora ? `a las ${p.hora}` : 'lo antes posible');
export const pagoTexto = (p) => (p.pago === 'tarjeta' ? 'Tarjeta (datáfono)' : 'Efectivo' + (p.cambio ? ` · paga con ${euros(p.cambio)} → cambio ${euros(p.cambio - p.total)}` : ' · importe justo'));
export const itemsDe = (p) => { try { return JSON.parse(p.items); } catch { return []; } };

const TITULO = { domicilio: '🛵 <b>PEDIDO A DOMICILIO</b>', recoger: '🥡 <b>PEDIDO PARA RECOGER</b>' };
const PIE = { aceptado: '✅ <b>ACEPTADO</b>', en_camino: '🛵 <b>EN CAMINO</b>', entregado: '✔️ <b>ENTREGADO</b>', rechazado: '❌ <b>RECHAZADO</b>', cancelado: '🚫 <b>CANCELADO</b>' };

export function textoTelegram(p) {
  let t = `${p.prueba ? '🧪 <b>PRUEBA · NO PREPARAR</b>\n' : ''}${p.origen === 'telefono' ? '📞 <b>POR TELÉFONO</b> · lo apuntó el local\n' : ''}${TITULO[p.tipo]} · Nº ${p.id}\n\n`;
  t += `🕐 <b>${esc(p.hora ? 'Para las ' + p.hora : 'Lo antes posible')}</b>\n`;
  t += `👤 ${esc(p.nombre)} · 📞 ${esc(telBonito(p.telefono))}\n`;
  if (p.email) t += `📧 ${esc(p.email)}\n`;
  if (p.previos != null) t += p.previos ? `⭐ Cliente habitual · ${p.previos} pedido${p.previos === 1 ? '' : 's'} entregado${p.previos === 1 ? '' : 's'}\n` : '🆕 <b>Cliente nuevo</b>\n';
  if (p.tipo === 'domicilio') t += `📍 <b>${esc(p.direccion)}</b>, ${esc(p.cp)} ${esc(p.lugar || 'Salou')}${p.notas_dir ? ` · ${esc(p.notas_dir)}` : ''}${p.lat ? ` · <a href="https://maps.google.com/?q=${p.lat},${p.lng}">mapa</a>` : ''}\n`;
  t += '\n' + itemsDe(p).map((x) => `${x.box ? '📦 <b>' : ''}${x.uds} × ${x.num ? esc(x.num) + '. ' : ''}${esc(x.nombre)}${x.box ? '</b>' : ''}  <i>${euros(x.precio * x.uds)}</i>${(x.detalle || []).map((d) => `\n      ▫️ ${esc(d)}`).join('')}`).join('\n') + '\n';
  if (itemsDe(p).some((x) => x.alcohol)) t += `\n🔞 <b>LLEVA ALCOHOL · pedir DNI al entregar (solo mayores de 18)</b>\n`;
  if (p.comentarios) t += `\n💬 <b>${esc(p.comentarios)}</b>\n` + pistaResponder(p);
  t += `\nSubtotal ${euros(p.subtotal)}${p.tipo === 'domicilio' ? ` · Envío ${p.envio ? euros(p.envio) : 'gratis'}` : ''}${p.descuento ? ` · Descuento por recoger −${euros(p.descuento)}` : ''}\n`;
  t += `💶 <b>TOTAL ${euros(p.total)}</b> · ${esc(pagoTexto(p))}\n`;
  const pie = PIE[p.estado];
  if (pie) t += `\n${pie}${p.minutos && ['aceptado', 'en_camino'].includes(p.estado) ? ` · ${p.minutos} min` : ''}${p.motivo ? ` · ${esc(p.motivo)}` : ''}${p._quien ? ` · ${esc(p._quien)}` : ''}`;
  return t;
}

// Botones según el estado del pedido
export function botonesTelegram(p) {
  if (p.estado === 'pendiente') return { inline_keyboard: [
    [20, 30, 45, 60].map((m) => ({ text: `✅ ${m} min`, callback_data: `pa:${p.id}:${m}` })),
    [{ text: '❌ Rechazar', callback_data: `pr:${p.id}` }],
  ] };
  if (p.estado === 'aceptado') return { inline_keyboard: [[
    p.tipo === 'domicilio' ? { text: '🛵 Sale el repartidor', callback_data: `pc:${p.id}` } : { text: '📦 Listo para recoger', callback_data: `pc:${p.id}` },
    { text: '✔️ Entregado', callback_data: `pe:${p.id}` },
  ]] };
  if (p.estado === 'en_camino') return { inline_keyboard: [[{ text: '✔️ Entregado', callback_data: `pe:${p.id}` }]] };
  return { inline_keyboard: [] };
}

// Cambia el estado (Telegram o panel). Devuelve { pedido, ya } — ya = no había nada que cambiar.
const PASOS = { aceptado: ['pendiente'], en_camino: ['aceptado'], entregado: ['aceptado', 'en_camino'], rechazado: ['pendiente'], cancelado: ['pendiente', 'aceptado', 'en_camino'] };
export async function cambiarEstado(DB, id, estado, { minutos = null, motivo = null } = {}) {
  await tablas(DB);
  if (!PASOS[estado]) throw new HttpError(400, 'Estado no válido.');
  const p = await DB.prepare('SELECT * FROM pedidos WHERE id = ?').bind(Number(id)).first();
  if (!p) throw new HttpError(404, 'No encuentro ese pedido.');
  if (!PASOS[estado].includes(p.estado)) return { pedido: p, ya: true };
  const min = estado === 'aceptado' ? Math.max(5, Math.min(180, parseInt(minutos, 10) || 45)) : p.minutos;
  const r = await DB.prepare(`UPDATE pedidos SET estado = ?, minutos = ?, motivo = COALESCE(?, motivo), actualizado = datetime('now'),
      aceptado = CASE WHEN ? = 'aceptado' THEN datetime('now') ELSE aceptado END WHERE id = ? AND estado = ? RETURNING *`)
    .bind(estado, min, motivo, estado, p.id, p.estado).first();
  return r ? { pedido: r, ya: false } : { pedido: await DB.prepare('SELECT * FROM pedidos WHERE id = ?').bind(p.id).first(), ya: true };
}

// Envía el aviso al grupo de Telegram y guarda los ids de mensaje para editarlos después
export async function avisarTelegram(env, DB, p) {
  const token = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  const chats = String(env.TELEGRAM_PEDIDOS_CHAT_ID || env.TELEGRAM_CHAT_ID || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!token || !chats.length) return;
  const ids = [];
  for (const chat_id of chats) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id, text: textoTelegram(p), parse_mode: 'HTML', reply_markup: botonesTelegram(p) }),
      });
      const j = await r.json().catch(() => ({}));
      if (j.ok) ids.push([chat_id, j.result.message_id]); else console.error('telegram pedido', r.status);
    } catch { console.error('telegram pedido: fallo de red'); }
  }
  if (ids.length) await DB.prepare('UPDATE pedidos SET tg = ? WHERE id = ?').bind(JSON.stringify(ids), p.id).run();
  for (const [chat_id, message_id] of ids) await guardarMensaje(DB, chat_id, message_id, 'pedido', p.id); // para poder responderle desde Telegram
  await asegurarMensajes(env, tg, await secretoWebhook(env));
}

// Actualiza los avisos de Telegram de un pedido (tras cambiarlo desde el panel)
export async function refrescarTelegram(env, p) {
  const token = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  let ids = []; try { ids = JSON.parse(p.tg || '[]'); } catch {}
  if (!token || !ids.length) return;
  for (const [chat_id, message_id] of ids) {
    await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id, message_id, text: textoTelegram(p).trim(), parse_mode: 'HTML', reply_markup: botonesTelegram(p) }),
    }).catch(() => {});
  }
}

// Datos que ve el cliente en su página de seguimiento
export function vistaCliente(p) {
  return {
    id: p.id, estado: p.estado, estadoTxt: ESTADO_TXT[p.estado], tipo: p.tipo, nombre: p.nombre, hora: p.hora,
    direccion: p.direccion, cp: p.cp, lugar: p.lugar || '', pago: p.pago, cambio: p.cambio, items: itemsDe(p), subtotal: p.subtotal, descuento: p.descuento || 0, envio: p.envio, total: p.total,
    minutos: p.minutos, aceptado: p.aceptado ? p.aceptado.replace(' ', 'T') + 'Z' : null, creado: p.creado.replace(' ', 'T') + 'Z', motivo: p.motivo,
  };
}

// Pedidos entregados antes con este teléfono (para marcar cliente nuevo / habitual)
export async function previos(DB, tel, sinId = 0) {
  const r = await DB.prepare(`SELECT COUNT(*) n FROM pedidos WHERE telefono = ? AND estado = 'entregado' AND id != ?`).bind(tel, sinId).first();
  return r.n;
}

// ---------- emails al cliente ----------
const ASUNTO = {
  pendiente: 'Hemos recibido tu pedido', aceptado: 'Tu pedido está aceptado', en_camino: 'Tu pedido está en camino',
  rechazado: 'No podemos atender tu pedido', cancelado: 'Tu pedido se ha cancelado',
};
function horaLlegada(p) {
  if (!p.aceptado || !p.minutos) return p.hora || '';
  const t = new Date(Date.parse(p.aceptado.replace(' ', 'T') + 'Z') + p.minutos * 60000);
  const h = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).format(t);
  return p.hora && p.hora > h ? p.hora : h;
}
export function emailPedido(p, base) {
  const dom = p.tipo === 'domicilio', titulo = p.estado === 'en_camino' && !dom ? 'Tu pedido está listo para recoger' : ASUNTO[p.estado];
  const llega = horaLlegada(p);
  const intro = {
    pendiente: 'gracias por tu pedido. El restaurante lo está revisando y te avisaremos por email en cuanto lo acepte.',
    aceptado: dom ? `ya lo estamos preparando. Llegará aproximadamente a las <b style="color:#F2EEE8">${llega}</b>.` : `ya lo estamos preparando. Estará listo aproximadamente a las <b style="color:#F2EEE8">${llega}</b> en Carrer Major, 6.`,
    en_camino: dom ? 'el repartidor ya ha salido hacia tu casa.' : 'ya puedes pasar a recogerlo por Carrer Major, 6 · Salou.',
    rechazado: 'lo sentimos mucho: ahora mismo no podemos atender tu pedido. No se te ha cobrado nada.' + (p.motivo && p.motivo !== 'desde Telegram' ? ` Motivo: ${escapar(p.motivo)}.` : '') + ' Si quieres, llámanos al 613 261 135.',
    cancelado: 'tu pedido se ha cancelado. Si crees que es un error, llámanos al 613 261 135.',
  }[p.estado];
  const enlace = `${base}/pedir/pedido?t=${p.token}`;
  const filas = itemsDe(p).map((x) => `<tr><td style="padding:8px 16px;border-top:1px solid #2a2a2a">${x.uds} × ${escapar(x.nombre)}${(x.detalle || []).map((d) => `<br><span style="color:#BDB7AE;font-size:13px">· ${escapar(d)}</span>`).join('')}</td><td style="padding:8px 16px;border-top:1px solid #2a2a2a;text-align:right;white-space:nowrap">${euros(x.precio * x.uds)}</td></tr>`).join('')
    + (p.descuento ? `<tr><td style="padding:8px 16px;border-top:1px solid #2a2a2a">Descuento por recoger</td><td style="padding:8px 16px;border-top:1px solid #2a2a2a;text-align:right;white-space:nowrap">−${euros(p.descuento)}</td></tr>` : '')
    + (dom ? `<tr><td style="padding:8px 16px;border-top:1px solid #2a2a2a">Envío</td><td style="padding:8px 16px;border-top:1px solid #2a2a2a;text-align:right">${p.envio ? euros(p.envio) : 'Gratis'}</td></tr>` : '')
    + `<tr><td style="padding:12px 16px;border-top:1px solid #6b5a3a;font-weight:bold">Total · ${p.pago === 'tarjeta' ? 'tarjeta' : 'efectivo'} al ${dom ? 'recibir' : 'recoger'}</td><td style="padding:12px 16px;border-top:1px solid #6b5a3a;text-align:right;font-weight:bold">${euros(p.total)}</td></tr>`;
  const html = `<!doctype html><html><body style="margin:0;background:#0A0A0A;font-family:Helvetica,Arial,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:36px 24px;color:#BDB7AE">
    <div style="font-family:Georgia,serif;font-size:22px;letter-spacing:.3em;color:#F2EEE8">HANAKI</div>
    <div style="font-size:11px;letter-spacing:.26em;color:#C9A45C;margin-top:4px">PEDIDO Nº ${p.id} · ${dom ? 'A DOMICILIO' : 'PARA RECOGER'}</div>
    <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;color:#F2EEE8;margin:28px 0 10px">${titulo}</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 20px">Hola ${escapar(p.nombre)}, ${intro}</p>
    <table style="width:100%;border-collapse:collapse;font-size:14.5px;color:#F2EEE8;background:#141414;border:1px solid #6b5a3a">${filas}</table>
    ${dom ? `<p style="font-size:14px;line-height:1.6;margin:16px 0 0">Entrega en: ${escapar(p.direccion)}, ${escapar(p.cp)} ${escapar(p.lugar || 'Salou')}${p.notas_dir ? ' · ' + escapar(p.notas_dir) : ''}</p>` : ''}
    ${['pendiente', 'aceptado', 'en_camino'].includes(p.estado) ? `<a href="${enlace}" style="display:block;margin:22px 0 0;padding:15px 18px;background:#E0452E;border-radius:999px;color:#0A0A0A;text-align:center;text-decoration:none;font-size:12px;font-weight:bold;letter-spacing:.2em">VER MI PEDIDO</a>` : ''}
    <p style="font-size:13px;line-height:1.6;margin:22px 0 0">Hanaki Salou · Carrer Major, 6 · 43840 Salou<br>Teléfono: 613 261 135</p>
  </div></body></html>`;
  const texto = `${titulo}. Pedido nº ${p.id}, total ${euros(p.total)}.${llega && ['aceptado'].includes(p.estado) ? ' Hora aproximada: ' + llega + '.' : ''} Sigue tu pedido: ${enlace} · Hanaki Salou, 613 261 135`;
  return { asunto: `${titulo} · Pedido nº ${p.id}`, html, texto };
}
// Envía el email del estado actual (si el cliente dejó email). Nunca lanza: el pedido no debe fallar por un email.
export async function avisarCliente(env, p, base) {
  if (!p.email || !ASUNTO[p.estado]) return;
  if (!base || /pages\.dev/.test(base)) base = 'https://hanakisalou.com'; // el webhook de Telegram puede llegar por *.pages.dev
  try {
    const m = emailPedido(p, base);
    await enviarEmail(env, { para: p.email, asunto: m.asunto, html: m.html, texto: m.texto, de: 'Hanaki Salou <pedidos@hanakisalou.com>', idem: `hanaki-pedido-${p.id}-${p.estado}` });
  } catch (e) { console.error('email pedido', p.id, e && e.message); }
}
