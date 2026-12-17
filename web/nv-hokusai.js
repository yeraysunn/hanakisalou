/* Nochevieja 2026: Hanaki está completo la noche del 31 → nota con mapa que manda a reservar en Hokusai (a 5 min a pie).
   No reserva nada: solo enlaza a la web de reservas de Hokusai con el día 31 ya elegido.
   Pinta la tarjeta en cada elemento con [data-hk31]. Lo usan la portada (#nochevieja) y /reservas/ (noche del 31).
   A partir del 1-1-2027 no pinta nada. */
(function () {
  if (Date.now() >= Date.parse('2027-01-01T00:00:00+01:00')) return;
  var RESERVAR = 'https://hokusaisalou.com/reservar?fecha=2026-12-31';
  var RUTA = 'https://www.google.com/maps/dir/?api=1&origin=Carrer+Major+6,+43840+Salou&destination=Carrer+del+Carrilet+9,+43840+Salou&travelmode=walking';
  var T = {
    es: ['Nochevieja · completo', 'Hanaki está lleno.<br><span>Ven a Hokusai.</span>', 'La noche del 31 ya no nos quedan mesas. Puedes reservar en <b>Hokusai</b>, de nuestra misma cadena, a solo <b>5 minutos a pie</b>, con el mismo menú de Nochevieja.', 'Reservar el 31 en Hokusai', 'Ver ruta', '5 min a pie', '<b>¿Vas a cenar pronto y no te quedas a las campanadas?</b> Llámanos y te buscamos mesa en Hanaki.', 'Llamar al 613 261 135'],
    ca: ['Cap d’any · complet', 'Hanaki és ple.<br><span>Vine a Hokusai.</span>', 'La nit del 31 ja no ens queden taules. Pots reservar a <b>Hokusai</b>, de la nostra mateixa cadena, a només <b>5 minuts a peu</b>, amb el mateix menú de Cap d’any.', 'Reservar el 31 a Hokusai', 'Veure ruta', '5 min a peu', '<b>Sopareu d’hora i no us quedeu a les campanades?</b> Truca’ns i et busquem taula a Hanaki.', 'Trucar al 613 261 135'],
    en: ['New Year’s Eve · fully booked', 'Hanaki is full.<br><span>Come to Hokusai.</span>', 'We have no tables left on the night of the 31st. You can book at <b>Hokusai</b>, part of our same group, just a <b>5-minute walk</b> away, with the same New Year’s Eve menu.', 'Book the 31st at Hokusai', 'See route', '5 min walk', '<b>Having an early dinner and leaving before midnight?</b> Call us and we’ll find you a table at Hanaki.', 'Call 613 261 135'],
    fr: ['Réveillon · complet', 'Hanaki est complet.<br><span>Venez chez Hokusai.</span>', 'Il ne nous reste plus de tables le soir du 31. Vous pouvez réserver chez <b>Hokusai</b>, de notre même chaîne, à seulement <b>5 minutes à pied</b>, avec le même menu du réveillon.', 'Réserver le 31 chez Hokusai', 'Voir l’itinéraire', '5 min à pied', '<b>Vous dînez tôt et ne restez pas pour minuit ?</b> Appelez-nous, on vous trouve une table chez Hanaki.', 'Appeler le 613 261 135']
  };

  function mapa(t) {
    return '<svg viewBox="0 0 600 280" role="img" aria-label="Mapa: de Hanaki (Carrer Major, 6) a Hokusai (Carrer del Carrilet, 9), ' + t[5] + '">' +
      '<defs><pattern id="hk31-g" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)"><path d="M0 0H40M0 0V40" stroke="#2a2a2a" stroke-width="10"/></pattern>' +
      '<linearGradient id="hk31-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16324a"/><stop offset="1" stop-color="#0e2133"/></linearGradient></defs>' +
      '<rect width="600" height="280" fill="#1c1c1c"/><rect width="600" height="280" fill="url(#hk31-g)"/>' +
      '<path d="M0 238 C120 222 210 246 320 236 S520 218 600 228 V280 H0Z" fill="url(#hk31-mar)"/>' +
      '<path d="M0 238 C120 222 210 246 320 236 S520 218 600 228" fill="none" stroke="#c9b48a" stroke-opacity=".35" stroke-width="5"/>' +
      '<text x="30" y="262" fill="#5f87a8" font-family="Barlow,sans-serif" font-size="13" letter-spacing="3">MEDITERRÀNIA</text>' +
      '<path d="M150 190 L230 170 L300 110 L430 82" fill="none" stroke="#FFE600" stroke-opacity=".18" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="hk31__ruta" d="M150 190 L230 170 L300 110 L430 82" fill="none" stroke="#FFE600" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      // Hanaki
      '<circle class="hk31__pulso" cx="150" cy="190" r="12" fill="#e5432d"/>' +
      '<path d="M150 192 c-12-14-18-22-18-30 a18 18 0 0 1 36 0 c0 8-6 16-18 30z" fill="#e5432d" stroke="#141414" stroke-width="2"/><circle cx="150" cy="162" r="6" fill="#141414"/>' +
      '<rect x="40" y="200" width="150" height="34" rx="6" fill="#141414" stroke="#e5432d"/>' +
      '<text x="52" y="215" fill="#F3EFE8" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="15" textLength="126" lengthAdjust="spacingAndGlyphs">HANAKI · COMPLETO</text>' +
      '<text x="52" y="228" fill="#a9a39a" font-family="Barlow,sans-serif" font-size="10.5">Carrer Major, 6</text>' +
      // Hokusai
      '<circle class="hk31__pulso" cx="430" cy="82" r="12" fill="#FFE600"/>' +
      '<path d="M430 84 c-12-14-18-22-18-30 a18 18 0 0 1 36 0 c0 8-6 16-18 30z" fill="#FFE600" stroke="#141414" stroke-width="2"/><circle cx="430" cy="54" r="6" fill="#141414"/>' +
      '<rect x="360" y="96" width="200" height="34" rx="6" fill="#FFE600" stroke="#141414" stroke-width="2"/>' +
      '<text x="372" y="111" fill="#141414" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="15" textLength="176" lengthAdjust="spacingAndGlyphs">HOKUSAI · RESERVA AQUÍ</text>' +
      '<text x="372" y="124" fill="#141414" font-family="Barlow,sans-serif" font-size="10.5">Carrer del Carrilet, 9</text>' +
      // Insignia 5 min
      '<g transform="translate(236 122)"><rect x="-70" y="-20" width="140" height="40" rx="20" fill="#F3EFE8" stroke="#141414" stroke-width="2"/>' +
      '<g transform="translate(-50 0)" fill="none" stroke="#141414" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="1" cy="-11" r="3" fill="#141414" stroke="none"/><path d="M0 -5 L-2 4 L-6 12 M-2 4 L4 12 M0 -3 L5 2 M0 -3 L-6 1"/></g>' +
      '<text x="10" y="6" text-anchor="middle" fill="#141414" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="18" textLength="92" lengthAdjust="spacingAndGlyphs">' + t[5].toUpperCase() + '</text></g>' +
      '</svg>';
  }

  function pintar() {
    var lang = window.HK_LANG || 'es', t = T[lang] || T.es;
    document.querySelectorAll('[data-hk31]').forEach(function (el) {
      if (el.dataset.hk31Hecho) return; el.dataset.hk31Hecho = '1';
      el.classList.add('hk31'); el.hidden = false;
      el.innerHTML = '<div class="hk31__top"><div class="hk31__k">' + t[0] + '</div><div class="hk31__t">' + t[1] + '</div><p class="hk31__p">' + t[2] + '</p></div>' +
        '<a class="hk31__map" href="' + RUTA + '" target="_blank" rel="noopener">' + mapa(t) + '<span class="hk31__ver">' + t[4] + ' ↗</span></a>' +
        '<div class="hk31__btns"><a class="hk31__btn" href="' + RESERVAR + '" target="_blank" rel="noopener">' + t[3] + ' <span aria-hidden="true">→</span></a>' +
        '</div><div class="hk31__pronto"><p>' + t[6] + '</p><a class="hk31__llamar" href="tel:+34613261135">' + t[7] + '</a></div>';
    });
  }
  window.HK31 = { pintar: pintar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintar); else pintar();
})();
