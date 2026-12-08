# Hanaki Salou · web nueva (mismo diseño que Barcelona)

Ver en este Mac: doble clic en `ver-web-nueva.command` (carpeta de arriba) → http://localhost:8792/ · panel /admin/ (contraseña local: hanaki). Datos de prueba, no envía nada.

## Qué hay
- Inicio, carta (platos, fotos, alérgenos y bebidas de Salou), ubicación, legal (Hanakisalou S.L.), 404.
- Reservas online visibles: /reservas/ (horario continuo 12:30–22:45 (última llegada), cada 15 min). Aviso por Telegram y email.
- Tarjeta de puntos montada pero OCULTA: `FIDELIDAD_PRIVADA = true` en `functions/_privado.js`.
  Para abrirla: ponerlo a false, quitar los `<template id="fid-privado">` de index.html y carta.html y añadir /fidelidad/ a sitemap.xml.
- Panel /admin/: reservas, fidelización, carta editable, estadísticas y promos.

## Publicar (Cloudflare Pages, una vez)
La web anterior está en Hostinger; esta necesita Cloudflare (funciones + base de datos).
1. Cloudflare → Workers & Pages → Create → Pages → conectar el repo `hanakisalou` → *Root directory*: `web` → sin comando de build.
2. D1 → Create → `hanaki-salou` → Console → pegar `fidelidad/schema.sql` → Execute.
3. Proyecto → Settings → Bindings → D1 → variable `DB` → `hanaki-salou`.
4. Settings → Variables and Secrets (tipo Secret):
   - `ADMIN_PASSWORD` (contraseña del panel)
   - `RESEND_API_KEY` (emails) · opcional `EMAIL_FROM` = `Hanaki Salou <reservas@hanakisalou.com>`, `EMAIL_RESPUESTAS` = hanakisalou@gmail.com
   - `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` (bot propio de Hanaki Salou)
     Las reservas pendientes llegan al grupo con botones ✅ Aceptar / ❌ Rechazar (confirman o rechazan y mandan el email al cliente).
     Para conectar los botones, una vez (o si cambia la clave del bot): abrir `/api/telegram/setup?key=<secreto>`, donde el secreto es
     `TELEGRAM_WEBHOOK_SECRET` si existe o, si no, los 48 primeros caracteres hex de SHA-256(`hanaki-webhook:` + clave del bot).
     Opcional `TELEGRAM_STAFF_IDS`: IDs de Telegram del personal que pueden pulsar los botones fuera del grupo.
   - opcional `GOOGLE_RESENA_URL` (enlace «Pedir reseñas» de Google Business)
5. Deployments → Retry deployment.
6. Dominio: Custom domains → hanakisalou.com (mover los DNS a Cloudflare o apuntar el CNAME). Hasta entonces se prueba en la URL *.pages.dev.

## Resend
Plan gratis: 3.000 emails/mes, máx. 100 al día, 1 dominio. Cuenta con cualquier email (vale hanakisalou@gmail.com);
para enviar como @hanakisalou.com hay que verificar el dominio añadiendo sus registros DNS.

## Pedidos online: zonas de reparto y descuento por recoger (2-12-2026, las mismas reglas que Hokusai)

- Reglas en `functions/api/pedidos/_pedidos.js`: `MINIMO` (resto de Salou, 15 €), `ZONAS` (Vilafortuny 40 €, Xalets y Mirador de Salou 40 €, Capellans y Cap Salou 50 €, cada una con su polígono [lat, lng]) y `DESCUENTO_RECOGER` (10 % si se recoge en el local).
- La línea entre Salou y Capellans es la calle Torremolinos (la marcó Yeray). De Cambrils solo se reparte en Vilafortuny; sus direcciones se guardan con «, Vilafortuny» detrás.
- El buscador (`/api/pedidos/direccion`) devuelve cada portal con su zona y su mínimo; `/api/pedidos/info` manda `zonas` y `descRecoger` a la página. Columnas nuevas en `pedidos`: `descuento` y `lugar` (se crean solas).
- Los textos de `/pedir/`, `/pedir/condiciones`, la portada y `/legal` repiten estas cifras: si cambian, hay que cambiarlas también allí.
- Mapa de las zonas: https://claude.ai/artifact/TJ2C7sm1dHcGV12Lqyhkqm

## Impresora de tickets de los pedidos (programa de Windows)

Los pedidos de `/pedir` pueden salir solos por la impresora de tickets del local, sin Chrome:

- `impresora/hanaki-impresora.ps1` + `Hanaki-impresora.bat` (y el zip con los dos): programa para el ordenador de la caja. Pregunta a `/api/impresora/cola` cada 5 s y manda el ticket en ESC/POS a la impresora de Windows que se elija. Si la dirección principal no contesta, prueba `www.` y `*.pages.dev`. El `.ps1` va sin acentos a propósito. Si se cambia, regenerar el zip: `cd impresora && zip -j hanaki-impresora.zip hanaki-impresora.ps1 Hanaki-impresora.bat`.
- `functions/api/impresora/cola.js` (cola, protegida con el secreto `IMPRESORA_KEY` de Cloudflare Pages; sin él responde 503) y `functions/api/pedidos/_ticket.js` (el ticket).
- Columna `pedidos.ticket`: `NULL` = en cola, fecha = ya impreso. Se crea sola; los pedidos anteriores quedan como `antes`.
- Instrucciones para el local y estado de la conexión: `/admin/impresora.html`. En `/admin/pedidos.html`, botón «A LA IMPRESORA» para repetir un ticket.
- Prueba en local: `HK_IMPRESORA_KEY=una-clave-de-prueba node servidor-local.mjs web 8792`.
