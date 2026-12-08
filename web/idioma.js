/* HANAKI SALOU · idiomas de la portada (ES · CA · EN · FR)
   El español va escrito en el HTML. Este archivo se carga ANTES de app.js y, si el visitante
   eligió otro idioma (localStorage «hanaki-lang»), cambia los textos marcados con data-t / data-ta.
   Al pulsar un idioma se guarda y se recarga la página (así las animaciones parten el texto ya traducido). */
(function () {
  var LANGS = ['es', 'ca', 'en', 'fr'];
  var lang = 'es';
  try { lang = localStorage.getItem('hanaki-lang') || 'es'; } catch (e) {}
  if (LANGS.indexOf(lang) < 0) lang = 'es';
  window.HK_LANG = lang;

  var A = '<svg><use href="#arrow"/></svg>';
  var D = {
    ca: {
      title: 'Hanaki Salou · Bufet lliure japonès al centre de Salou',
      nav: '<a href="#hero">Inici</a><a href="#precios">Preus</a><a href="#galeria">Galeria</a><a href="#reservar">Reserves</a><a href="/ubicacion">Ubicació</a><a href="#contacto">Contacte</a>',
      carta: 'Carta', reservar: 'Reservar',
      menu: '<a href="#hero"><em>01</em>Inici</a><a href="#precios"><em>02</em>Preus</a><a href="/carta"><em>03</em>La carta</a><a href="#galeria"><em>04</em>Galeria</a><a href="#reservar"><em>05</em>Reserves</a><a href="/ubicacion"><em>06</em>Ubicació</a><a href="#contacto"><em>07</em>Contacte</a>',
      'menu.p': 'Carrer Major, 6 · Salou<br>De dimarts a diumenge · 12:30–16:30 · 19:30–23:30',
      'hero.eye': '<i></i>Bufet lliure japonès · Salou',
      'hero.t': '<span class="ln"><span>SUSHI</span></span><span class="ln ln--b"><span>SENSE</span></span><span class="ln"><span>LÍMITS<b>.</b></span></span>',
      'hero.ta': 'Sushi sense límits.',
      'hero.p': 'Més de 160 plats a la carta, fets al moment. Demana tot el que vulguis, tants cops com vulguis.',
      'res.mesa': 'Reservar taula', 'ver.carta': 'Veure la carta',
      centro: 'Centre · 43840 Salou',
      'f.platos': '<b>+160 plats</b><small>Fets al moment</small>',
      desliza: 'Llisca',
      tape: '<span>Una ronda més</span><i></i><span>Demana</span><i></i><span>Menja</span><i></i><span>Repeteix</span><i></i>',
      'idea.eye': '<i></i>01 — La idea',
      'idea.t': 'Més de 160 plats fets al moment. Demanes des de la tauleta, t’ho porta el robot i, quan s’acaba, demanes <mark>una ronda més.</mark>',
      perks: '<li data-in><em>01</em><h3>Sense límits</h3><p>Demana tants cops com vulguis.</p></li><li data-in><em>02</em><h3>Demanes des de la tauleta</h3><p>Quan vulguis, el que vulguis.</p></li><li data-in><em>03</em><h3>Cuina al moment</h3><p>Cada plat, acabat de fer.</p></li><li data-in><em>04</em><h3>Opcions veggie</h3><p>Per a tothom a la taula.</p></li>',
      'precios.eye': '<i></i>02 — Preus',
      'precios.t': 'Un preu.<br>Menja <span class="red">sense límits.</span>',
      'sw.mid': 'Migdia<small>De dimarts a divendres</small>',
      'sw.night': 'Nit i caps de setmana<small>i festius</small>',
      'pc.a': '<h3>Adults</h3><span class="tag">El més triat</span>',
      'pc.af': '<span>Preu per persona</span><span>IVA inclòs</span>',
      'pc.n': '<h3>Nens</h3><span class="sub">De 3 a 8 anys</span>',
      'pc.nf': '<span>IVA inclòs</span>',
      'pc.b': '<h3>Nadons</h3><span class="sub">Menors de 3 anys</span>',
      gratis: 'Gratis', 'pc.bf': '<span>Tots els torns</span>',
      'price.note': 'Begudes i postres no inclosos. Nit, caps de setmana i festius: amb plats especials.',
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou</p><h3 class="h3">A domicili i per emportar</h3><p>Prefereixes menjar a casa? Truca’ns, fes la teva comanda i te la portem o la recolls al local.</p>',
      'daily.steps': '<li><em>1</em>Truques al 613 261 135</li><li><em>2</em>Tries els plats de la carta</li><li><em>3</em>Te’l portem o el recolls</li>',
      llamar: 'Trucar',
      'daily.legal': 'Repartiment només a Salou. El temps d’entrega és aproximat.',
      'rules.t': '<i></i>Normes de la casa',
      rules: '<li data-in><em>01</em>Preu per persona. Begudes i postres a part.</li><li data-in><em>02</em>Migdia: de dimarts a divendres, excepte festius. Dilluns tancat.</li><li data-in><em>03</em>Demana amb cap: el menjar que sobra es cobra a part.</li><li data-in><em>04</em>Tota la taula comparteix la mateixa modalitat de bufet.</li>',
      'como.eye': '<i></i>03 — Com funciona',
      'como.t': 'Demana, gaudeix,<br><span class="red">repeteix.</span>',
      'como.list': '<li class="on" data-how="0" style="--d:4s"><button type="button"><em>01</em><span><b>Demanes des de la tauleta</b><small>T’asseiem i demanes tot el que vulguis, quan vulguis.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="1" style="--d:5s"><button type="button"><em>02</em><span><b>El robot t’ho porta</b><small>Surt de cuina acabat de fer i arriba a la teva taula sobre rodes.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="2" style="--d:5s"><button type="button"><em>03</em><span><b>Agafes el teu plat</b><small>L’agafes de la safata del gat i demanes una ronda més.</small></span></button><i class="how__bar"><i></i></i></li>',
      'carta.eye': '<i></i>04 — La carta',
      'carta.t': '160 plats.<br><span class="out">Una taula.</span>',
      cats: '<li><a href="/carta">Entrants<sup>15</sup></a></li><li><a href="/carta">Arròs i pasta<sup>16</sup></a></li><li><a href="/carta">Fregits<sup>15</sup></a></li><li><a href="/carta">Planxa<sup>8</sup></a></li><li><a href="/carta">Saltats<sup>8</sup></a></li><li><a href="/carta">Sushi<sup>52</sup></a></li><li><a href="/carta">Especials<sup>43</sup></a></li><li><a href="/carta#bebidas">Begudes</a></li>',
      'dish.cta': 'Veure la carta<br>completa', 'dish.n': '160 plats',
      'rail.foot': 'Tot inclòs al bufet · Al·lèrgens a la carta',
      'local.eye': '<i></i>05 — El local',
      'local.t': 'Així es viu<br><span class="out">Hanaki.</span>',
      'local.p': 'Sostre de falgueres, bombetes càlides i grans finestrals en ple centre de Salou. Carrer Major, 6.',
      'rev.eye': '<i></i>06 — Què en diuen',
      'rev.cta': 'Deixa la teva ressenya',
      'bday.eye': 'Promo aniversari',
      'bday.t': 'El teu aniversari,<br><span class="red">gratis.</span>',
      'bday.big': '<b>Bufet gratis</b> per a qui fa anys si ve amb <b>2 amics o més</b>.',
      'bday.p': 'Els teus amics paguen el seu bufet i tu ho celebres convidat. Reserva i digues-nos que és el teu aniversari.',
      'bday.cta': 'Reservar el meu aniversari',
      'bday.tct': 'S’apliquen termes i condicions',
      'bday.tc': '<li>Només el mateix dia de l’aniversari, fins a les 24:00.</li><li>Imprescindible DNI físic (no val al mòbil).</li><li>Begudes a part.</li><li>No acumulable amb altres promocions.</li>',
      'book.eye': '<i></i>07 — Reserves',
      'book.t': '<span class="ln"><span>RESERVA</span></span><span class="ln"><span>TAULA<b>.</b></span></span>',
      'book.ta': 'Reserva taula',
      'book.p': 'Reserva en línia en un minut i et confirmem la taula, o truca’ns si ho prefereixes. Grup gran o aniversari? Avisa’ns quan truquis.',
      'res.online': 'Reservar en línia', 'o.llamanos': 'o truca’ns',
      'gal.eye': '<i></i>08 — Galeria',
      'gal.t': 'Acabat de sortir<br>de <span class="red">cuina.</span>',
      'gal.follow': 'Segueix-nos @hanakisalou',
      'faq.eye': '09 — Preguntes freqüents',
      'faq.t': 'Dubtes?<br><span class="red">T’ajudem.</span>',
      'faq.call': 'Truca’ns: 613 261 135',
      'faq.list': [
        ['Quant costa el bufet?', 'Al migdia, de dimarts a divendres (no festius): 16,95 € adults i 11,95 € nens de 3 a 8 anys. Nits, caps de setmana i festius: 22,95 € adults i 13,95 € nens. Menors de 3 anys, gratis. Begudes i postres a part.'],
        ['Quins dies i a quina hora obriu?', 'De dimarts a diumenge, de 12:30 a 16:30 i de 19:30 a 23:30. Els dilluns tanquem.'],
        ['Cal reservar?', 'T’ho recomanem, sobretot a la nit i els caps de setmana. Pots reservar en línia en un minut o trucar-nos al 613 261 135.'],
        ['Com funciona el bufet?', 'Demanes des de la tauleta de la teva taula tants cops com vulguis. Cada plat es cuina al moment i te’l porta el nostre robot. El menjar que sobra es cobra a part, així que demana amb cap.'],
        ['Teniu opcions vegetarianes i al·lèrgens?', 'Sí, hi ha plats veggie per a tothom a la taula. A la carta tens els al·lèrgens de cada plat; si tens alguna al·lèrgia, avisa’ns en arribar.'],
        ['Puc celebrar un aniversari o venir en grup?', 'És clar! Qui fa anys menja gratis si ve amb 2 amics o més (s’apliquen termes i condicions). Per a grups grans, truca’ns i et preparem la taula.'],
        ['Feu comandes a domicili o per emportar?', 'Sí. Truca’ns al 613 261 135, tria els plats de la carta i te’ls portem a Salou o els recolls al local.'],
        ['Com es pot pagar?', 'En efectiu o amb targeta (Visa i Mastercard).']
      ],
      'ftr.claim': 'Petits plaers,<br>grans moments.',
      'ftr.hor': 'Horari', 'ftr.ubi': 'Ubicació', 'ftr.con': 'Contacte',
      week: ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge', 'Tancat'],
      'como.llegar': 'Com arribar-hi',
      'ftr.copy': '© 2026 Hanaki Salou · Restaurant japonès',
      'ftr.legal': '<a href="/legal#aviso-legal">Avís legal</a><a href="/legal#privacidad">Privacitat</a><a href="/legal#terminos">Termes</a><a href="/legal#cookies">Galetes</a>',
      dock: '<a href="tel:+34613261135"><span>Trucar</span></a><a class="dock__m" href="/reservas/"><span>Reservar en línia</span>' + A + '</a>',
      cursor: { Arrastra: 'Arrossega', Abrir: 'Obrir', Mirar: 'Mirar' },
      captions: { 'El techo de helechos': 'El sostre de falgueres', 'La sala': 'La sala', 'Recién hecho': 'Acabat de fer', 'Nuestro robot': 'El nostre robot', 'La barra': 'La barra', 'Los ventanales': 'Els finestrals', 'Las láminas': 'Les làmines' },
      dishes: { 'Ramen de ternera': 'Ramen de vedella', 'Nigiri de salmón flambeado': 'Nigiri de salmó flamejat', 'Gyoza de pollo': 'Gyoza de pollastre', 'Tempura de langostino': 'Tempura de llagostí', 'Uramaki de aguacate': 'Uramaki d’alvocat', 'Brocheta de salmón': 'Broqueta de salmó', 'Yakisoba de verduras': 'Yakisoba de verdures', 'Takoyaki': 'Takoyaki',
        'Arroz y pasta': 'Arròs i pasta', 'Sushi': 'Sushi', 'Entrantes': 'Entrants', 'Fritos': 'Fregits', 'Plancha': 'Planxa', 'uds.': 'u.' },
      status: { seguido: 'sense descans', open: 'Obert · tanca a les ', mon: 'Dilluns tancat · obrim dimarts a les 12:30', at: 'Obrim a les ', tue: 'Obrim dimarts a les 12:30', tmw: 'Obrim demà a les 12:30', sub: 'De dimarts a diumenge · 12:30–16:30 · 19:30–23:30' }
    },

    en: {
      title: 'Hanaki Salou · All-you-can-eat Japanese buffet in central Salou',
      nav: '<a href="#hero">Home</a><a href="#precios">Prices</a><a href="#galeria">Gallery</a><a href="#reservar">Book</a><a href="/ubicacion">Location</a><a href="#contacto">Contact</a>',
      carta: 'Menu', reservar: 'Book',
      menu: '<a href="#hero"><em>01</em>Home</a><a href="#precios"><em>02</em>Prices</a><a href="/carta"><em>03</em>The menu</a><a href="#galeria"><em>04</em>Gallery</a><a href="#reservar"><em>05</em>Book a table</a><a href="/ubicacion"><em>06</em>Location</a><a href="#contacto"><em>07</em>Contact</a>',
      'menu.p': 'Carrer Major, 6 · Salou<br>Tuesday to Sunday · 12:30–16:30 · 19:30–23:30',
      'hero.eye': '<i></i>All-you-can-eat Japanese · Salou',
      'hero.t': '<span class="ln"><span>SUSHI</span></span><span class="ln ln--b"><span>WITHOUT</span></span><span class="ln"><span>LIMITS<b>.</b></span></span>',
      'hero.ta': 'Sushi without limits.',
      'hero.p': 'Over 160 dishes à la carte, made to order. Order as much as you like, as many times as you like.',
      'res.mesa': 'Book a table', 'ver.carta': 'See the menu',
      centro: 'Town centre · 43840 Salou',
      'f.platos': '<b>160+ dishes</b><small>Made to order</small>',
      desliza: 'Scroll',
      tape: '<span>One more round</span><i></i><span>Order</span><i></i><span>Eat</span><i></i><span>Repeat</span><i></i>',
      'idea.eye': '<i></i>01 — The idea',
      'idea.t': 'Over 160 dishes made to order. You order on the tablet, the robot brings it over and, when it’s gone, you order <mark>one more round.</mark>',
      perks: '<li data-in><em>01</em><h3>No limits</h3><p>Order as many times as you like.</p></li><li data-in><em>02</em><h3>Order on the tablet</h3><p>Whenever you want, whatever you want.</p></li><li data-in><em>03</em><h3>Cooked to order</h3><p>Every dish, freshly made.</p></li><li data-in><em>04</em><h3>Veggie options</h3><p>For everyone at the table.</p></li>',
      'precios.eye': '<i></i>02 — Prices',
      'precios.t': 'One price.<br>Eat <span class="red">without limits.</span>',
      'sw.mid': 'Lunch<small>Tuesday to Friday</small>',
      'sw.night': 'Dinner &amp; weekends<small>and bank holidays</small>',
      'pc.a': '<h3>Adults</h3><span class="tag">Most popular</span>',
      'pc.af': '<span>Price per person</span><span>VAT included</span>',
      'pc.n': '<h3>Kids</h3><span class="sub">Ages 3 to 8</span>',
      'pc.nf': '<span>VAT included</span>',
      'pc.b': '<h3>Babies</h3><span class="sub">Under 3</span>',
      gratis: 'Free', 'pc.bf': '<span>All sittings</span>',
      'price.note': 'Drinks and desserts not included. Dinner, weekends and bank holidays include special dishes.',
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou</p><h3 class="h3">Delivery &amp; takeaway</h3><p>Fancy eating at home? Give us a call, place your order and we’ll deliver it or you can pick it up at the restaurant.</p>',
      'daily.steps': '<li><em>1</em>Call 613 261 135</li><li><em>2</em>Choose your dishes from the menu</li><li><em>3</em>We deliver or you pick it up</li>',
      llamar: 'Call',
      'daily.legal': 'Delivery within Salou only. Delivery times are approximate.',
      'rules.t': '<i></i>House rules',
      rules: '<li data-in><em>01</em>Price per person. Drinks and desserts extra.</li><li data-in><em>02</em>Lunch: Tuesday to Friday, except bank holidays. Closed on Mondays.</li><li data-in><em>03</em>Order sensibly: leftover food is charged extra.</li><li data-in><em>04</em>The whole table must choose the same buffet option.</li>',
      'como.eye': '<i></i>03 — How it works',
      'como.t': 'Order, enjoy,<br><span class="red">repeat.</span>',
      'como.list': '<li class="on" data-how="0" style="--d:4s"><button type="button"><em>01</em><span><b>Order on the tablet</b><small>We seat you and you order whatever you like, whenever you like.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="1" style="--d:5s"><button type="button"><em>02</em><span><b>The robot brings it</b><small>Fresh from the kitchen, it rolls right up to your table.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="2" style="--d:5s"><button type="button"><em>03</em><span><b>Take your plate</b><small>Pick it up from the cat robot’s tray and order one more round.</small></span></button><i class="how__bar"><i></i></i></li>',
      'carta.eye': '<i></i>04 — The menu',
      'carta.t': '160 dishes.<br><span class="out">One table.</span>',
      cats: '<li><a href="/carta">Starters<sup>15</sup></a></li><li><a href="/carta">Rice &amp; noodles<sup>16</sup></a></li><li><a href="/carta">Fried<sup>15</sup></a></li><li><a href="/carta">Grill<sup>8</sup></a></li><li><a href="/carta">Stir-fries<sup>8</sup></a></li><li><a href="/carta">Sushi<sup>52</sup></a></li><li><a href="/carta">Specials<sup>43</sup></a></li><li><a href="/carta#bebidas">Drinks</a></li>',
      'dish.cta': 'See the full<br>menu', 'dish.n': '160 dishes',
      'rail.foot': 'All included in the buffet · Allergens on the menu',
      'local.eye': '<i></i>05 — The restaurant',
      'local.t': 'Step inside<br><span class="out">Hanaki.</span>',
      'local.p': 'A ceiling of ferns, warm light bulbs and big windows right in the centre of Salou. Carrer Major, 6.',
      'rev.eye': '<i></i>06 — What people say',
      'rev.cta': 'Leave a review',
      'bday.eye': 'Birthday offer',
      'bday.t': 'Your birthday,<br><span class="red">on us.</span>',
      'bday.big': '<b>Free buffet</b> for the birthday person when they come with <b>2 or more friends</b>.',
      'bday.p': 'Your friends pay for their buffet and you celebrate as our guest. Book a table and tell us it’s your birthday.',
      'bday.cta': 'Book my birthday',
      'bday.tct': 'Terms and conditions apply',
      'bday.tc': '<li>Only on the actual birthday, until midnight.</li><li>Physical ID card or passport required (digital ID on your phone not accepted).</li><li>Drinks not included.</li><li>Cannot be combined with other offers.</li>',
      'book.eye': '<i></i>07 — Book',
      'book.t': '<span class="ln"><span>BOOK</span></span><span class="ln"><span>A TABLE<b>.</b></span></span>',
      'book.ta': 'Book a table',
      'book.p': 'Book online in a minute and we’ll confirm your table, or give us a call if you prefer. Big group or birthday? Let us know when you call.',
      'res.online': 'Book online', 'o.llamanos': 'or call us',
      'gal.eye': '<i></i>08 — Gallery',
      'gal.t': 'Fresh out<br>of the <span class="red">kitchen.</span>',
      'gal.follow': 'Follow us @hanakisalou',
      'faq.eye': '09 — FAQ',
      'faq.t': 'Questions?<br><span class="red">We’re here.</span>',
      'faq.call': 'Call us: 613 261 135',
      'faq.list': [
        ['How much is the buffet?', 'Lunch, Tuesday to Friday (not bank holidays): €16.95 adults and €11.95 kids aged 3 to 8. Dinner, weekends and bank holidays: €22.95 adults and €13.95 kids. Under 3s eat free. Drinks and desserts extra.'],
        ['When are you open?', 'Tuesday to Sunday, 12:30–16:30 and 19:30–23:30. Closed on Mondays.'],
        ['Do I need to book?', 'We recommend it, especially for dinner and at weekends. Book online in a minute or call us on 613 261 135.'],
        ['How does the buffet work?', 'Order from the tablet at your table as many times as you like. Every dish is cooked to order and brought over by our robot. Leftover food is charged extra, so order sensibly.'],
        ['Do you have vegetarian options and allergen info?', 'Yes, there are veggie dishes for everyone at the table. The menu lists the allergens for every dish; if you have an allergy, please tell us when you arrive.'],
        ['Can I celebrate a birthday or come as a group?', 'Of course! The birthday person eats free when they come with 2 or more friends (terms and conditions apply). For large groups, call us and we’ll get your table ready.'],
        ['Do you do delivery or takeaway?', 'Yes. Call us on 613 261 135, choose your dishes from the menu and we’ll deliver within Salou, or you can pick it up at the restaurant.'],
        ['How can I pay?', 'Cash or card (Visa and Mastercard).']
      ],
      'ftr.claim': 'Small pleasures,<br>big moments.',
      'ftr.hor': 'Opening hours', 'ftr.ubi': 'Location', 'ftr.con': 'Contact',
      week: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Closed'],
      'como.llegar': 'Get directions',
      'ftr.copy': '© 2026 Hanaki Salou · Japanese restaurant',
      'ftr.legal': '<a href="/legal#aviso-legal">Legal notice</a><a href="/legal#privacidad">Privacy</a><a href="/legal#terminos">Terms</a><a href="/legal#cookies">Cookies</a>',
      dock: '<a href="tel:+34613261135"><span>Call</span></a><a class="dock__m" href="/reservas/"><span>Book online</span>' + A + '</a>',
      cursor: { Arrastra: 'Drag', Abrir: 'Open', Mirar: 'Look' },
      captions: { 'El techo de helechos': 'The fern ceiling', 'La sala': 'The dining room', 'Recién hecho': 'Freshly made', 'Nuestro robot': 'Our robot', 'La barra': 'The bar', 'Los ventanales': 'The big windows', 'Las láminas': 'The prints' },
      dishes: { 'Ramen de ternera': 'Beef ramen', 'Nigiri de salmón flambeado': 'Seared salmon nigiri', 'Gyoza de pollo': 'Chicken gyoza', 'Tempura de langostino': 'Prawn tempura', 'Uramaki de aguacate': 'Avocado uramaki', 'Brocheta de salmón': 'Salmon skewer', 'Yakisoba de verduras': 'Vegetable yakisoba', 'Takoyaki': 'Takoyaki',
        'Arroz y pasta': 'Rice & noodles', 'Sushi': 'Sushi', 'Entrantes': 'Starters', 'Fritos': 'Fried', 'Plancha': 'Grill', 'uds.': 'pcs' },
      status: { open: 'Open now · closes at ', mon: 'Closed on Mondays · open Tuesday from 12:30', at: 'We open at ', tue: 'Open Tuesday from 12:30', tmw: 'Open tomorrow from 12:30', sub: 'Tuesday to Sunday · 12:30–16:30 · 19:30–23:30' }
    },

    fr: {
      title: 'Hanaki Salou · Buffet japonais à volonté au centre de Salou',
      nav: '<a href="#hero">Accueil</a><a href="#precios">Prix</a><a href="#galeria">Galerie</a><a href="#reservar">Réserver</a><a href="/ubicacion">Accès</a><a href="#contacto">Contact</a>',
      carta: 'Carte', reservar: 'Réserver',
      menu: '<a href="#hero"><em>01</em>Accueil</a><a href="#precios"><em>02</em>Prix</a><a href="/carta"><em>03</em>La carte</a><a href="#galeria"><em>04</em>Galerie</a><a href="#reservar"><em>05</em>Réserver</a><a href="/ubicacion"><em>06</em>Accès</a><a href="#contacto"><em>07</em>Contact</a>',
      'menu.p': 'Carrer Major, 6 · Salou<br>Du mardi au dimanche · 12h30–16h30 · 19h30–23h30',
      'hero.eye': '<i></i>Buffet japonais à volonté · Salou',
      'hero.t': '<span class="ln"><span>SUSHIS</span></span><span class="ln ln--b"><span>À</span></span><span class="ln"><span>VOLONTÉ<b>.</b></span></span>',
      'hero.ta': 'Sushis à volonté.',
      'hero.p': 'Plus de 160 plats à la carte, préparés à la minute. Commandez tout ce que vous voulez, autant de fois que vous voulez.',
      'res.mesa': 'Réserver une table', 'ver.carta': 'Voir la carte',
      centro: 'Centre-ville · 43840 Salou',
      'f.platos': '<b>+160 plats</b><small>Préparés à la minute</small>',
      desliza: 'Défiler',
      tape: '<span>Encore une tournée</span><i></i><span>Commandez</span><i></i><span>Mangez</span><i></i><span>Recommencez</span><i></i>',
      'idea.eye': '<i></i>01 — Le concept',
      'idea.t': 'Plus de 160 plats préparés à la minute. Vous commandez sur la tablette, le robot vous l’apporte et, quand c’est fini, vous commandez <mark>encore une tournée.</mark>',
      perks: '<li data-in><em>01</em><h3>À volonté</h3><p>Commandez autant de fois que vous voulez.</p></li><li data-in><em>02</em><h3>Commande sur tablette</h3><p>Quand vous voulez, ce que vous voulez.</p></li><li data-in><em>03</em><h3>Cuisiné à la minute</h3><p>Chaque plat, tout juste préparé.</p></li><li data-in><em>04</em><h3>Options végé</h3><p>Pour tout le monde à table.</p></li>',
      'precios.eye': '<i></i>02 — Prix',
      'precios.t': 'Un prix.<br>Mangez <span class="red">à volonté.</span>',
      'sw.mid': 'Midi<small>Du mardi au vendredi</small>',
      'sw.night': 'Soir et week-end<small>et jours fériés</small>',
      'pc.a': '<h3>Adultes</h3><span class="tag">Le plus choisi</span>',
      'pc.af': '<span>Prix par personne</span><span>TVA incluse</span>',
      'pc.n': '<h3>Enfants</h3><span class="sub">De 3 à 8 ans</span>',
      'pc.nf': '<span>TVA incluse</span>',
      'pc.b': '<h3>Bébés</h3><span class="sub">Moins de 3 ans</span>',
      gratis: 'Gratuit', 'pc.bf': '<span>Tous les services</span>',
      'price.note': 'Boissons et desserts non compris. Soir, week-end et jours fériés : avec plats spéciaux.',
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou</p><h3 class="h3">Livraison et à emporter</h3><p>Envie de manger chez vous ? Appelez-nous, passez commande et nous vous livrons, ou vous la récupérez au restaurant.</p>',
      'daily.steps': '<li><em>1</em>Appelez le 613 261 135</li><li><em>2</em>Choisissez vos plats sur la carte</li><li><em>3</em>Livré chez vous ou à récupérer</li>',
      llamar: 'Appeler',
      'daily.legal': 'Livraison uniquement à Salou. Le délai de livraison est approximatif.',
      'rules.t': '<i></i>Règles de la maison',
      rules: '<li data-in><em>01</em>Prix par personne. Boissons et desserts en supplément.</li><li data-in><em>02</em>Midi : du mardi au vendredi, sauf jours fériés. Fermé le lundi.</li><li data-in><em>03</em>Commandez raisonnablement : les restes sont facturés en supplément.</li><li data-in><em>04</em>Toute la table choisit la même formule de buffet.</li>',
      'como.eye': '<i></i>03 — Comment ça marche',
      'como.t': 'Commandez, savourez,<br><span class="red">recommencez.</span>',
      'como.list': '<li class="on" data-how="0" style="--d:4s"><button type="button"><em>01</em><span><b>Commande sur la tablette</b><small>On vous installe et vous commandez tout ce que vous voulez, quand vous voulez.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="1" style="--d:5s"><button type="button"><em>02</em><span><b>Le robot vous l’apporte</b><small>Tout juste sorti de cuisine, il arrive à votre table sur roulettes.</small></span></button><i class="how__bar"><i></i></i></li><li data-how="2" style="--d:5s"><button type="button"><em>03</em><span><b>Prenez votre assiette</b><small>Récupérez-la sur le plateau du robot chat et commandez encore une tournée.</small></span></button><i class="how__bar"><i></i></i></li>',
      'carta.eye': '<i></i>04 — La carte',
      'carta.t': '160 plats.<br><span class="out">Une table.</span>',
      cats: '<li><a href="/carta">Entrées<sup>15</sup></a></li><li><a href="/carta">Riz et nouilles<sup>16</sup></a></li><li><a href="/carta">Fritures<sup>15</sup></a></li><li><a href="/carta">Plancha<sup>8</sup></a></li><li><a href="/carta">Sautés<sup>8</sup></a></li><li><a href="/carta">Sushis<sup>52</sup></a></li><li><a href="/carta">Spécialités<sup>43</sup></a></li><li><a href="/carta#bebidas">Boissons</a></li>',
      'dish.cta': 'Voir toute<br>la carte', 'dish.n': '160 plats',
      'rail.foot': 'Tout compris dans le buffet · Allergènes sur la carte',
      'local.eye': '<i></i>05 — Le restaurant',
      'local.t': 'Vivez<br><span class="out">Hanaki.</span>',
      'local.p': 'Un plafond de fougères, des ampoules chaleureuses et de grandes baies vitrées en plein centre de Salou. Carrer Major, 6.',
      'rev.eye': '<i></i>06 — Ils en parlent',
      'rev.cta': 'Laissez un avis',
      'bday.eye': 'Offre anniversaire',
      'bday.t': 'Votre anniversaire,<br><span class="red">offert.</span>',
      'bday.big': '<b>Buffet offert</b> à la personne qui fête son anniversaire si elle vient avec <b>2 amis ou plus</b>.',
      'bday.p': 'Vos amis paient leur buffet et vous êtes notre invité. Réservez et dites-nous que c’est votre anniversaire.',
      'bday.cta': 'Réserver mon anniversaire',
      'bday.tct': 'Conditions applicables',
      'bday.tc': '<li>Uniquement le jour même de l’anniversaire, jusqu’à minuit.</li><li>Pièce d’identité physique obligatoire (pas sur le téléphone).</li><li>Boissons en supplément.</li><li>Non cumulable avec d’autres offres.</li>',
      'book.eye': '<i></i>07 — Réservations',
      'book.t': '<span class="ln"><span>RÉSERVEZ</span></span><span class="ln"><span>VOTRE TABLE<b>.</b></span></span>',
      'book.ta': 'Réservez votre table',
      'book.p': 'Réservez en ligne en une minute et nous confirmons votre table, ou appelez-nous si vous préférez. Grand groupe ou anniversaire ? Dites-le-nous à l’appel.',
      'res.online': 'Réserver en ligne', 'o.llamanos': 'ou appelez-nous',
      'gal.eye': '<i></i>08 — Galerie',
      'gal.t': 'Tout juste sorti<br>de <span class="red">cuisine.</span>',
      'gal.follow': 'Suivez-nous @hanakisalou',
      'faq.eye': '09 — Questions fréquentes',
      'faq.t': 'Des questions ?<br><span class="red">On vous aide.</span>',
      'faq.call': 'Appelez-nous : 613 261 135',
      'faq.list': [
        ['Combien coûte le buffet ?', 'Le midi, du mardi au vendredi (hors jours fériés) : 16,95 € adultes et 11,95 € enfants de 3 à 8 ans. Soir, week-end et jours fériés : 22,95 € adultes et 13,95 € enfants. Gratuit pour les moins de 3 ans. Boissons et desserts en supplément.'],
        ['Quels sont vos horaires ?', 'Du mardi au dimanche, de 12h30 à 16h30 et de 19h30 à 23h30. Fermé le lundi.'],
        ['Faut-il réserver ?', 'Nous vous le conseillons, surtout le soir et le week-end. Réservez en ligne en une minute ou appelez-nous au 613 261 135.'],
        ['Comment fonctionne le buffet ?', 'Vous commandez sur la tablette de votre table autant de fois que vous voulez. Chaque plat est cuisiné à la minute et apporté par notre robot. Les restes sont facturés en supplément : commandez raisonnablement.'],
        ['Avez-vous des options végétariennes et les allergènes ?', 'Oui, il y a des plats végé pour tout le monde. La carte indique les allergènes de chaque plat ; en cas d’allergie, prévenez-nous à votre arrivée.'],
        ['Puis-je fêter un anniversaire ou venir en groupe ?', 'Bien sûr ! La personne qui fête son anniversaire mange gratuitement si elle vient avec 2 amis ou plus (conditions applicables). Pour les grands groupes, appelez-nous et nous préparons votre table.'],
        ['Faites-vous la livraison ou la vente à emporter ?', 'Oui. Appelez-nous au 613 261 135, choisissez vos plats sur la carte et nous livrons à Salou, ou vous récupérez votre commande au restaurant.'],
        ['Comment peut-on payer ?', 'En espèces ou par carte (Visa et Mastercard).']
      ],
      'ftr.claim': 'Petits plaisirs,<br>grands moments.',
      'ftr.hor': 'Horaires', 'ftr.ubi': 'Adresse', 'ftr.con': 'Contact',
      week: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche', 'Fermé'],
      'como.llegar': 'Itinéraire',
      'ftr.copy': '© 2026 Hanaki Salou · Restaurant japonais',
      'ftr.legal': '<a href="/legal#aviso-legal">Mentions légales</a><a href="/legal#privacidad">Confidentialité</a><a href="/legal#terminos">Conditions</a><a href="/legal#cookies">Cookies</a>',
      dock: '<a href="tel:+34613261135"><span>Appeler</span></a><a class="dock__m" href="/reservas/"><span>Réserver en ligne</span>' + A + '</a>',
      cursor: { Arrastra: 'Glisser', Abrir: 'Ouvrir', Mirar: 'Voir' },
      captions: { 'El techo de helechos': 'Le plafond de fougères', 'La sala': 'La salle', 'Recién hecho': 'Tout juste préparé', 'Nuestro robot': 'Notre robot', 'La barra': 'Le bar', 'Los ventanales': 'Les baies vitrées', 'Las láminas': 'Les estampes' },
      dishes: { 'Ramen de ternera': 'Ramen au bœuf', 'Nigiri de salmón flambeado': 'Nigiri de saumon flambé', 'Gyoza de pollo': 'Gyoza au poulet', 'Tempura de langostino': 'Tempura de crevette', 'Uramaki de aguacate': 'Uramaki à l’avocat', 'Brocheta de salmón': 'Brochette de saumon', 'Yakisoba de verduras': 'Yakisoba aux légumes', 'Takoyaki': 'Takoyaki',
        'Arroz y pasta': 'Riz et nouilles', 'Sushi': 'Sushis', 'Entrantes': 'Entrées', 'Fritos': 'Fritures', 'Plancha': 'Plancha', 'uds.': 'pcs' },
      status: { seguido: 'non-stop', open: 'Ouvert · ferme à ', mon: 'Fermé le lundi · ouverture mardi à 12h30', at: 'Ouverture à ', tue: 'Ouverture mardi à 12h30', tmw: 'Ouverture demain à 12h30', sub: 'Du mardi au dimanche · 12h30–16h30 · 19h30–23h30' }
    }
  };

  /* Textos nuevos y actualizados de la portada (7-12-2026): pedidos online, Navidad/Nochevieja, promociones, tarjeta de puntos */
  var AR = '<svg><use href="#arrow"/></svg>';
  function grid(c, g) {
    return '<article class="pan__c"><p class="pan__k">' + c[0] + '</p><p class="pan__t">' + c[1] + '<small>' + c[2] + '</small></p><ul>' + c[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></article>' +
      '<article class="pan__c"><p class="pan__k">' + g[0] + '</p><p class="pan__t">' + g[1] + '<small>' + g[2] + '</small></p><ul>' + g[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></article>';
  }
  function navs(w) { // w: [inicio, precios, promociones, galeria, reservas, ubicacion, contacto, carta, pedir]
    return {
      nav: '<a href="#hero">' + w[0] + '</a><a href="#precios">' + w[1] + '</a><a href="/promociones">' + w[2] + '</a><a href="#galeria">' + w[3] + '</a><a href="#reservar">' + w[4] + '</a><a href="/ubicacion">' + w[5] + '</a><a href="#contacto">' + w[6] + '</a>',
      menu: [['#hero', w[0]], ['#precios', w[1]], ['/promociones', w[2]], ['/carta', w[7]], ['/pedir/', w[8]], ['#galeria', w[3]], ['#reservar', w[4]], ['/ubicacion', w[5]], ['#contacto', w[6]]]
        .map(function (x, i) { return '<a href="' + x[0] + '"><em>0' + (i + 1) + '</em>' + x[1] + '</a>'; }).join('')
    };
  }
  function tape(a) { return '<span class="nv">' + a[0] + '</span><i class="nv"></i><span class="nv">' + a[1] + '</span><i class="nv"></i><span>' + a[2] + '</span><i></i><span>' + a[3] + '</span><i></i><span>' + a[4] + '</span><i></i><span>' + a[5] + '</span><i></i>'; }
  function legal(a) { return '<a href="/legal#aviso-legal">' + a[0] + '</a><a href="/legal#privacidad">' + a[1] + '</a><a href="/legal#terminos">' + a[2] + '</a><a href="/pedir/condiciones">' + a[3] + '</a><a href="/legal#cookies">Cookies</a>'; }
  function nvCartel(a) { return '<span class="nv-cartel__k">' + a[0] + '</span><span class="nv-cartel__t">' + a[1] + '</span><span class="nv-cartel__p">' + a[2] + ' <b>32,95&nbsp;€</b></span><span class="nv-cartel__i">' + a[3] + '</span><span class="nv-cartel__cta">' + a[4] + ' ' + AR + '</span>'; }
  function inc(a) { return '<li><em>' + a[0] + '</em></li><li>' + a[1] + '</li><li>' + a[2] + '</li><li>' + a[3] + '</li>'; }
  function steps(a) { return a.map(function (x, i) { return '<li><em>' + (i + 1) + '</em>' + x + '</li>'; }).join(''); }

  var NUEVO = {
    ca: Object.assign(navs(['Inici', 'Preus', 'Promocions', 'Galeria', 'Reserves', 'Ubicació', 'Contacte', 'La carta', 'Demanar en línia']), {
      tape: tape(['Bones festes', 'Cap d’any a Hanaki', 'Una ronda més', 'Demana', 'Menja', 'Repeteix']),
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou i Vilafortuny</p><h3 class="h3">A domicili i per recollir</h3><p>Prefereixes menjar a casa? Demana en línia: te’l portem a casa a Salou i Vilafortuny, o el recolls al local amb un 10 % de descompte. Pagues en rebre’l.</p>',
      'daily.steps': steps(['Tries els plats a la web', 'Ens dius on i a quina hora', 'Te’l portem o el recolls']),
      'daily.legal': 'Repartiment a Salou i Vilafortuny. Comanda mínima a domicili: 15 € a Salou, 40 € a Vilafortuny, Xalets i Mirador de Salou, i 50 € a Capellans i Cap Salou; enviament 2,50 €, gratis a partir de 25 €. Per recollir no hi ha mínim, tens BOX de plats a preu tancat i, si demanes en línia, un 10 % de descompte. També per telèfon: 613 261 135.',
      'ftr.legal': legal(['Avís legal', 'Privadesa', 'Termes', 'Comandes en línia']),
      pedir: 'Demanar', 'hero.pedir': 'Demanar a domicili o recollir', 'pedir.online': 'Demanar en línia',
      'aviso.k': 'Horari · setmana del 7 des', 'aviso.t': 'Dimarts 8 <em>sense descans</em> 12:30–23:30 · Dimecres 9 <em>tancat</em>',
      'nv.cartel': nvCartel(['Cap d’any · 31 des', 'Acomiada l’any <em>a Hanaki</em>', 'Menú especial', 'Cotilló · raïm · copa de cava', 'Veure el menú']),
      'prm.k': 'Promocions', 'prm.t': 'Aniversari i grups: <em>bufet gratis</em>', ver: 'Veure',
      'fid.k': 'Targeta de punts', 'fid.t': 'Cada 10 € sumes <b>1.000 punts</b>', 'fid.s': 'Bescanvia’ls per àpats gratis <b>i més regals</b>.', 'fid.crear': 'Crear la meva targeta', 'fid.ver': 'Veure la meva targeta',
      'nv.eye': '<i></i>Recorda · 31 de desembre', 'nv.t': 'Acomiada l’any<br><span>a Hanaki.</span>', 'nv.p': 'Menú de Cap d’any amb sushi sense límits, i les campanades a taula.',
      'nv.pp': 'Per persona', 'nv.ni': 'Menors de 3 a 8 anys', 'nv.inc': inc(['Inclou', 'Cotilló', 'Raïm', 'Copes de cava']), 'nv.res': 'Reservar per al 31',
      'promo.eye': '<i></i>Promocions', 'promo.t': 'Aniversari i grup,<br><span class="red">bufet gratis</span>',
      'promo.grid': grid(['El teu aniversari', 'Gratis', 'el bufet de qui fa anys', ['Ve amb 2 amics o més (mínim 3 persones).', 'Només el mateix dia de l’aniversari.', 'Imprescindible DNI físic, no val al mòbil.', 'Begudes a part.']],
        ['El teu grup', '1 gratis', 'per cada 10 persones', ['Mateix menú: 10 adults = 1 bufet d’adult. 10 nens = 1 bufet infantil.', 'I una ampolla de vi de regal per cada 10 persones: amb 20, dues ampolles.', 'Es poden combinar amb l’aniversari, però una persona no compta dues vegades.', 'Exemple: 13 persones amb un aniversari = 2 bufets gratis.']]),
      'promo.foot': 'Avisa’ns en reservar i t’ho deixem apuntat.', 'promo.cond': 'Veure condicions',
      status: { seguido: 'sense descans', open: 'Obert · tanca a les ', at: 'Obrim a les ', hoy: 'Avui tancat', lun: 'Dilluns tancat', obrim: 'obrim', a: ' a les ', manana: 'demà', dias: ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'], el: 'el ', pronto: 'aviat', sub: 'De dimarts a diumenge · 12:30–16:30 · 19:30–23:30', abiertoEl: 'obert el ', cerradoEl: 'Tancat el ' }
    }),
    en: Object.assign(navs(['Home', 'Prices', 'Offers', 'Gallery', 'Bookings', 'Location', 'Contact', 'The menu', 'Order online']), {
      tape: tape(['Happy holidays', 'New Year’s Eve at Hanaki', 'One more round', 'Order', 'Eat', 'Repeat']),
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou &amp; Vilafortuny</p><h3 class="h3">Delivery &amp; pick-up</h3><p>Rather eat at home? Order online: we deliver to your door in Salou and Vilafortuny, or pick it up at the restaurant with 10 % off. You pay on delivery.</p>',
      'daily.steps': steps(['Choose your dishes on the website', 'Tell us where and when', 'We deliver or you pick it up']),
      'daily.legal': 'Delivery in Salou and Vilafortuny. Minimum delivery order: €15 in Salou, €40 in Vilafortuny, Xalets and Mirador de Salou, and €50 in Capellans and Cap Salou; delivery €2.50, free from €25. No minimum for pick-up, with BOX meals at a fixed price and 10 % off when you order online. Also by phone: 613 261 135.',
      'ftr.legal': legal(['Legal notice', 'Privacy', 'Terms', 'Online orders']),
      pedir: 'Order', 'hero.pedir': 'Order delivery or pick-up', 'pedir.online': 'Order online',
      'aviso.k': 'Opening hours · week of 7 Dec', 'aviso.t': 'Tuesday 8 <em>non-stop</em> 12:30–23:30 · Wednesday 9 <em>closed</em>',
      'nv.cartel': nvCartel(['New Year’s Eve · 31 Dec', 'See the year out <em>at Hanaki</em>', 'Special menu', 'Party pack · grapes · glass of cava', 'See the menu']),
      'prm.k': 'Offers', 'prm.t': 'Birthdays &amp; groups: <em>free buffet</em>', ver: 'See',
      'fid.k': 'Points card', 'fid.t': 'Every €10 earns you <b>1,000 points</b>', 'fid.s': 'Swap them for free meals <b>and more gifts</b>.', 'fid.crear': 'Get my card', 'fid.ver': 'See my card',
      'nv.eye': '<i></i>Save the date · 31 December', 'nv.t': 'See the year out<br><span>at Hanaki.</span>', 'nv.p': 'New Year’s Eve menu with unlimited sushi, and the midnight chimes at your table.',
      'nv.pp': 'Per person', 'nv.ni': 'Children aged 3 to 8', 'nv.inc': inc(['Includes', 'Party pack', 'Grapes', 'Glasses of cava']), 'nv.res': 'Book for the 31st',
      'promo.eye': '<i></i>Offers', 'promo.t': 'Birthday or group,<br><span class="red">free buffet</span>',
      'promo.grid': grid(['Your birthday', 'Free', 'buffet for the birthday person', ['Comes with 2 or more friends (minimum 3 people).', 'Only on the actual birthday.', 'Physical ID required, not on your phone.', 'Drinks not included.']],
        ['Your group', '1 free', 'for every 10 people', ['Same menu: 10 adults = 1 adult buffet. 10 children = 1 children’s buffet.', 'Plus a free bottle of wine for every 10 people: with 20, two bottles.', 'Can be combined with a birthday, but nobody counts twice.', 'Example: 13 people with one birthday = 2 free buffets.']]),
      'promo.foot': 'Let us know when you book and we’ll note it down.', 'promo.cond': 'See conditions',
      status: { seguido: 'non-stop', open: 'Open · closes at ', at: 'Opening at ', hoy: 'Closed today', lun: 'Closed on Mondays', obrim: 'opening', a: ' at ', manana: 'tomorrow', dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], el: 'on ', pronto: 'soon', sub: 'Tuesday to Sunday · 12:30–16:30 · 19:30–23:30', abiertoEl: 'open on the ', cerradoEl: 'Closed on the ' }
    }),
    fr: Object.assign(navs(['Accueil', 'Prix', 'Promotions', 'Galerie', 'Réservations', 'Adresse', 'Contact', 'La carte', 'Commander en ligne']), {
      tape: tape(['Joyeuses fêtes', 'Réveillon chez Hanaki', 'Encore une tournée', 'Commandez', 'Mangez', 'Recommencez']),
      'daily.l': '<p class="eyebrow eyebrow--red"><i></i>Salou et Vilafortuny</p><h3 class="h3">Livraison et à emporter</h3><p>Envie de manger chez vous ? Commandez en ligne : on vous livre à Salou et Vilafortuny, ou vous récupérez au restaurant avec 10 % de réduction. Paiement à la réception.</p>',
      'daily.steps': steps(['Vous choisissez vos plats sur le site', 'Vous nous dites où et à quelle heure', 'On vous livre ou vous récupérez']),
      'daily.legal': 'Livraison à Salou et Vilafortuny. Commande minimum en livraison : 15 € à Salou, 40 € à Vilafortuny, Xalets et Mirador de Salou, et 50 € à Capellans et Cap Salou ; livraison 2,50 €, gratuite dès 25 €. Pas de minimum à emporter, avec des BOX de plats à prix fixe et 10 % de réduction en commandant en ligne. Aussi par téléphone : 613 261 135.',
      'ftr.legal': legal(['Mentions légales', 'Confidentialité', 'Conditions', 'Commandes en ligne']),
      pedir: 'Commander', 'hero.pedir': 'Livraison ou à emporter', 'pedir.online': 'Commander en ligne',
      'aviso.k': 'Horaires · semaine du 7 déc', 'aviso.t': 'Mardi 8 <em>non-stop</em> 12:30–23:30 · Mercredi 9 <em>fermé</em>',
      'nv.cartel': nvCartel(['Réveillon · 31 déc', 'Finissez l’année <em>chez Hanaki</em>', 'Menu spécial', 'Cotillons · raisins · coupe de cava', 'Voir le menu']),
      'prm.k': 'Promotions', 'prm.t': 'Anniversaire et groupes : <em>buffet offert</em>', ver: 'Voir',
      'fid.k': 'Carte de fidélité', 'fid.t': 'Tous les 10 €, <b>1 000 points</b>', 'fid.s': 'Échangez-les contre des repas offerts <b>et d’autres cadeaux</b>.', 'fid.crear': 'Créer ma carte', 'fid.ver': 'Voir ma carte',
      'nv.eye': '<i></i>À noter · 31 décembre', 'nv.t': 'Finissez l’année<br><span>chez Hanaki.</span>', 'nv.p': 'Menu du réveillon avec sushis à volonté, et les douze coups de minuit à table.',
      'nv.pp': 'Par personne', 'nv.ni': 'Enfants de 3 à 8 ans', 'nv.inc': inc(['Comprend', 'Cotillons', 'Raisins', 'Coupes de cava']), 'nv.res': 'Réserver pour le 31',
      'promo.eye': '<i></i>Promotions', 'promo.t': 'Anniversaire ou groupe,<br><span class="red">buffet offert</span>',
      'promo.grid': grid(['Votre anniversaire', 'Offert', 'le buffet de la personne fêtée', ['Venez avec 2 amis ou plus (3 personnes minimum).', 'Uniquement le jour même de l’anniversaire.', 'Pièce d’identité physique obligatoire, pas sur le téléphone.', 'Boissons en supplément.']],
        ['Votre groupe', '1 offert', 'tous les 10 personnes', ['Même menu : 10 adultes = 1 buffet adulte. 10 enfants = 1 buffet enfant.', 'Et une bouteille de vin offerte tous les 10 personnes : à 20, deux bouteilles.', 'Cumulable avec l’anniversaire, mais une personne ne compte pas deux fois.', 'Exemple : 13 personnes avec un anniversaire = 2 buffets offerts.']]),
      'promo.foot': 'Prévenez-nous en réservant et on le note.', 'promo.cond': 'Voir les conditions',
      status: { seguido: 'non-stop', open: 'Ouvert · ferme à ', at: 'Ouverture à ', hoy: 'Fermé aujourd’hui', lun: 'Fermé le lundi', obrim: 'ouverture', a: ' à ', manana: 'demain', dias: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], el: '', pronto: 'bientôt', sub: 'Du mardi au dimanche · 12h30–16h30 · 19h30–23h30', abiertoEl: 'ouvert le ', cerradoEl: 'Fermé le ' }
    })
  };
  Object.keys(NUEVO).forEach(function (l) { Object.assign(D[l], NUEVO[l]); });

  /* Banderas de los botones de idioma (inglés: mitad Reino Unido, mitad EE. UU., partida en diagonal) */
  var FLAGS = {
    es: '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>',
    ca: '<rect width="30" height="20" fill="#FCDD09"/><path d="M0 2.22h30M0 6.67h30M0 11.11h30M0 15.56h30" stroke="#DA121A" stroke-width="2.22"/>',
    en: '<clipPath id="hkf-uk"><path d="M0 0H30L0 20Z"/></clipPath><clipPath id="hkf-us"><path d="M30 0V20H0Z"/></clipPath>' +
      '<g clip-path="url(#hkf-us)"><rect width="30" height="20" fill="#fff"/><path d="M0 .77h30M0 3.85h30M0 6.92h30M0 10h30M0 13.08h30M0 16.15h30M0 19.23h30" stroke="#B22234" stroke-width="1.54"/><rect width="13" height="10.77" fill="#3C3B6E"/></g>' +
      '<g clip-path="url(#hkf-uk)"><rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.4"/></g>' +
      '<path d="M30 0L0 20" stroke="#fff" stroke-width=".8"/>',
    fr: '<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#002654"/><rect x="20" width="10" height="20" fill="#CE1126"/>'
  };
  var NOMBRES = { es: 'Español', ca: 'Català', en: 'English', fr: 'Français' };
  var sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + LANGS.map(function (l) { return '<symbol id="hkf-' + l + '" viewBox="0 0 30 20">' + FLAGS[l] + '</symbol>'; }).join('') + '</svg>';
  document.body.insertAdjacentHTML('afterbegin', sprite);
  document.documentElement.classList.add('hk-idiomas');
  Array.prototype.forEach.call(document.querySelectorAll('.langs'), function (g) {
    Array.prototype.forEach.call(g.children, function (b, i) {
      var l = LANGS[i]; if (!l) return;
      b.innerHTML = '<svg class="flag" aria-hidden="true"><use href="#hkf-' + l + '"/></svg>';
      b.setAttribute('aria-label', NOMBRES[l]); b.title = NOMBRES[l];
    });
  });

  var t = D[lang];
  window.HK_T = t || null;

  if (t) {
    document.documentElement.lang = lang;
    if (t.title) document.title = t.title;
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    $$('[data-t]').forEach(function (el) {
      var v = t[el.getAttribute('data-t')];
      if (v == null) return;
      if (el.getAttribute('data-t') === 'week') {
        Array.prototype.forEach.call(el.children, function (li, i) {
          li.children[0].textContent = v[i];
          if (i === 0) li.children[1].textContent = v[7];
        });
      } else if (Array.isArray(v)) { // preguntas frecuentes
        var ds = el.querySelectorAll('details');
        v.forEach(function (qa, i) { if (!ds[i]) return; ds[i].querySelector('summary').textContent = qa[0]; ds[i].querySelector('p').textContent = qa[1]; });
      } else el.innerHTML = v;
    });
    $$('[data-ta]').forEach(function (el) { var v = t[el.getAttribute('data-ta')]; if (v) el.setAttribute('aria-label', v); });
    $$('[data-cursor]').forEach(function (el) { var v = t.cursor[el.getAttribute('data-cursor')]; if (v) el.setAttribute('data-cursor', v); });
    $$('.b figcaption').forEach(function (f) { var n = f.lastChild; if (n && n.nodeType === 3 && t.captions[n.textContent.trim()]) n.textContent = t.captions[n.textContent.trim()]; });
    $$('.dish__b h3, .dish__b p, .dish__img img').forEach(function (el) {
      if (el.tagName === 'IMG') { if (t.dishes[el.alt]) el.alt = t.dishes[el.alt]; return; }
      var s = el.textContent;
      Object.keys(t.dishes).sort(function (a, b) { return b.length - a.length; }).some(function (k) { return s.indexOf(k) > -1 && (s = s.replace(k, t.dishes[k]), el.tagName === 'H3'); });
      if (el.tagName === 'P') s = s.replace('uds.', t.dishes['uds.']);
      el.textContent = s;
    });
  }

  /* Botones de idioma: marcar el actual y cambiar al pulsar */
  $$all('.langs').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (b, i) {
      b.classList.toggle('on', LANGS[i] === lang);
      b.setAttribute('lang', LANGS[i]);
      b.setAttribute('aria-pressed', LANGS[i] === lang);
    });
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var l = LANGS[Array.prototype.indexOf.call(g.children, b)];
      if (!l || l === lang) return;
      try { localStorage.setItem('hanaki-lang', l); } catch (err) {}
      location.reload();
    });
  });
  function $$all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
})();
