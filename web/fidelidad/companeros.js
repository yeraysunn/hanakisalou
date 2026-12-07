// Compañeros CON IMAGEN (WebP) de la tarjeta de puntos.
// Para añadir uno: sube las imágenes a fidelidad/companeros/ y añade UNA línea aquí.
//   · Con 3 caras:  { id: 'panda', nombre: 'Panda', caras: 3 }  → panda-normal.webp, panda-contento.webp, panda-super.webp
//   · Con 1 imagen: { id: 'zorro', nombre: 'Zorro', caras: 1 }  → zorro.webp (la misma para las tres caras)
//   · Bloqueado hasta venir X veces: añade visitas: X (y ponlo igual en COMPANEROS_VISITAS de functions/api/fidelidad/_lib.js)
// El id: minúsculas, números y guiones. Imágenes cuadradas con fondo transparente (unos 320×320 px).
window.HK_COMPANEROS = [
  { id: 'nigiri', nombre: 'Nigiri', caras: 3 },
  { id: 'gato',   nombre: 'Gato de la suerte', caras: 3 },
  { id: 'koi',    nombre: 'Pez koi', caras: 3 },
  { id: 'panda',  nombre: 'Panda', caras: 3, visitas: 8 },
  { id: 'sakura', nombre: 'Flor de cerezo', caras: 3 },
  { id: 'pulpo',  nombre: 'Pulpito', caras: 3, visitas: 3 },
  { id: 'shiba',  nombre: 'Shiba', caras: 3, visitas: 5 },
];

// ---- Todo junto: compañeros con imagen + dibujados en código (iconos.js) ----
window.HK_COMP = (function () {
  var V = '20261207';
  // Exclusivos de esta tarjeta: no están en este archivo; los manda el servidor (tarjeta.exclusivos) solo a su dueño,
  // y su imagen sale de /fidelidad/exclusivo/ con el token de la tarjeta (ver functions/fidelidad/exclusivo/_middleware.js)
  function lista() {
    return (window.HK_COMPANEROS || []).concat((window.HK_EXCL || []).map(function (c) { return { id: c.id, nombre: c.nombre, caras: 1, grande: !!c.grande, exclusivo: true }; })).map(function (c) { return { id: c.id, nombre: c.nombre, img: c, visitas: c.visitas || 0 }; })
      .concat((window.HK_ICONOS || []).map(function (c) { return { id: c.id, nombre: c.nombre, svg: c, visitas: c.visitas || 0 }; }));
  }
  function buscar(id) {
    var l = lista();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return l[0];
  }
  // HTML del compañero con la cara pedida. La cara «super» lleva rayos y destellos alrededor.
  function html(id, caraNombre, clase) {
    var c = buscar(id), cara = caraNombre === 'super' || caraNombre === 'contento' ? caraNombre : 'normal', dentro;
    if (c.svg) dentro = c.svg.dibujo(cara);
    else if (c.img.exclusivo) dentro = '<img src="exclusivo/' + c.id + '.webp?t=' + encodeURIComponent(window.HK_FID_T || '') + '" alt="" draggable="false" decoding="async">';
    else dentro = '<img src="companeros/' + c.id + (c.img.caras === 1 ? '' : '-' + cara) + '.webp?v=' + V + '" alt="" draggable="false" decoding="async">';
    var extra = cara === 'super' ? '<i class="comp__rayos"></i><i class="comp__d d1">✦</i><i class="comp__d d2">✦</i><i class="comp__d d3">✦</i>' : '';
    return '<span class="comp comp--' + cara + (c.img && c.img.grande ? ' comp--grande' : '') + (clase ? ' ' + clase : '') + '" data-comp="' + c.id + '">' + extra + '<span class="comp__fig">' + dentro + '</span></span>';
  }
  return { lista: lista, buscar: buscar, html: html, porDefecto: function () { return lista()[0].id; } };
})();
