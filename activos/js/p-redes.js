/* =========================================================================
   REDES Y MATERIALES
   =========================================================================
   POR QUÉ NO SE INCRUSTAN LOS FEEDS AUTOMÁTICAMENTE
   Sería lo fácil: pegar el script de TikTok, el de Instagram y el de X y
   dejar que la página se llene sola. Y sería un error en este sitio concreto.

   Esos scripts cargan desde servidores de Meta, ByteDance y X en cuanto
   alguien abre la página, y les cuentan quién visita un sitio de afiliación
   política, aunque el visitante no pulse nada, no tenga cuenta y no sepa que
   existen. Por eso el contenido se carga SOLO cuando alguien lo pide, con un
   clic, y se dice por qué.

   POR QUÉ NO HAY CONTADORES DE SEGUIDORES
   Porque no se pueden saber sin la API de cada red, y ninguna de las cuentas
   existe todavía.

   POR QUÉ CADA FRASE DICE DÓNDE SE COMPRUEBA
   Hasta el 24-dic-2026 esta página decía «cada una está verificada y lleva su
   fuente», y no la enseñaba. Una de ellas (que la española fue la única
   potencia con sus propios acusadores) no se sostenía, y se quitó.
   ========================================================================= */
(function () {
  'use strict';

  /* Cómo se llama cada red y qué pide de verdad. */
  var PERFILES = {
    tiktok:    { n: 'TikTok',    que: 'Video vertical de 30 a 60 segundos. Los tres primeros deciden todo.' },
    instagram: { n: 'Instagram', que: 'Carrusel y reel. Las láminas se guardan y se reenvían; el texto largo, no.' },
    facebook:  { n: 'Facebook',  que: 'Texto largo, sin enlace en el cuerpo. Es donde están los mayores de 35.' },
    youtube:   { n: 'YouTube',   que: 'Video largo y shorts. Lo que se sube sigue dando visitas meses después.' },
    x:         { n: 'X',         que: 'Hilos. Es donde discute la prensa.' },
    whatsapp:  { n: 'WhatsApp',  que: 'Canal y estados. En el mundo hispano es por donde de verdad corre todo.' },
    telegram:  { n: 'Telegram',  que: 'Canal sin límite de tamaño, para la gente que ya está convencida.' },
    linkedin:  { n: 'LinkedIn',  que: 'El Círculo de Emprendedores y la prensa económica.' },
    twitch:    { n: 'Twitch',    que: 'Directos largos, para conversar con calma.' },
    kick:      { n: 'Kick',      que: 'Directos, con menos competencia en español que Twitch.' }
  };

  /* Frases para compartir. `de` es lo que se dice de la fuente; `h`, la página
     del sitio donde se comprueba. Una frase sin fuente no entra. */
  var FRASES = [
    { t: 'Quinientos millones de personas hablamos español y nos entendemos sin traductor. ' +
         'Y negociamos en veinte mesas distintas, cada uno por su cuenta.',
      de: 'Suma de las veinticuatro fichas', h: 'naciones.html' },
    { t: 'De todo lo que exporta América Latina y el Caribe, el 14 % se queda en la región. ' +
         'En la Unión Europea, el 61 %.',
      de: 'CEPAL, 2025, y Eurostat, 2024' },
    { t: 'San Agustín, en Florida, se fundó en 1565: cuarenta y dos años antes que Jamestown. ' +
         'Lo hispano no llegó a Estados Unidos. Ya estaba.',
      de: 'La Hispanidad de Estados Unidos', h: 'eeuu.html' },
    { t: 'En 1741, un hombre al que le faltaban una pierna y un ojo defendió Cartagena de Indias ' +
         'de la mayor fuerza anfibia que Inglaterra había reunido hasta entonces.',
      de: 'Blas de Lezo, en la Sala', h: 'sala.html#blas-de-lezo' },
    { t: 'En 1539, en Salamanca, un fraile dijo que los pueblos de América eran dueños de sus ' +
         'tierras antes de que llegara nadie. De ahí sale el derecho internacional.',
      de: 'Francisco de Vitoria, en la Sala', h: 'sala.html#francisco-de-vitoria' }
  ];

  /* Lo que se puede bajar. Los archivos viajan con el sitio. */
  var MATERIALES = [
    { n: 'Foto de perfil', redonda: true, que: 'La bandera en cuadrado, con las veinticuatro estrellas dentro del círculo.', a: 'activos/img/para-redes/perfil.png', v: 'activos/img/para-redes/perfil.png' },
    { n: 'La bandera', que: 'Entera, para publicar o para imprimir.', a: 'activos/img/para-redes/bandera.png', v: 'activos/img/para-redes/bandera.png' },
    { n: 'La bandera ondeando', que: 'Video vertical de 10 segundos, para estados e historias.', a: 'activos/video/bandera-m.mp4', v: 'activos/img/bandera-m.webp' },
    { n: 'El avance de la película', que: '80 segundos, con sonido. Cabe en un mensaje de WhatsApp.', a: 'activos/video/avance.mp4', v: 'activos/img/avance.webp' }
  ];

  EH.pagina = function () {
    var r = EH.CONFIG.redes || {};
    var claves = Object.keys(PERFILES);
    var abiertas = claves.filter(function (k) { return !!r[k]; });

    /* --- las frases --- */
    var base = location.href.split('#')[0].replace(/redes\.html.*$/, '');
    var frases = document.getElementById('ehFrases');
    frases.innerHTML = FRASES.map(function (x, i) {
      return '<li><div><p>' + EH.escapar(x.t) + '</p>' +
        '<small>' + (x.h ? 'Compruébalo: <a href="' + x.h + '">' + EH.escapar(x.de) + '</a>' : 'Fuente: ' + EH.escapar(x.de)) + '</small></div>' +
        '<div data-frase="' + i + '"></div></li>';
    }).join('');
    FRASES.forEach(function (x, i) {
      var caja = frases.querySelector('[data-frase="' + i + '"]');
      var url = base + (x.h || 'index.html');
      caja.innerHTML = EH.redes.botones(x.t, url, 'frase:' + i);
      EH.redes.activarBotones(caja, x.t, url, 'frase:' + i);
    });

    /* --- los materiales --- */
    document.getElementById('ehMateriales').innerHTML = MATERIALES.map(function (m) {
      return '<a href="' + m.a + '" download><span class="eh-materiales__foto' + (m.redonda ? ' eh-materiales__foto--redonda' : '') + '"><img src="' + m.v + '" alt="" loading="lazy"></span>' +
        '<b>' + EH.escapar(m.n) + '</b><span>' + EH.escapar(m.que) + '</span><u>Descargar</u></a>';
    }).join('');

    /* --- los guiones, que ya existen en el manual --- */
    EH.redes.guiones(document.getElementById('ehGuiones'));

    /* --- los canales, sin maquillaje --- */
    document.getElementById('ehEstadoCanales').textContent = abiertas.length
      ? (abiertas.length === 1 ? 'Hay un canal abierto.' : 'Hay ' + abiertas.length + ' canales abiertos.') +
        ' No ponemos número de seguidores: sin preguntarle a cada red no se puede saber.'
      : 'Todavía no hay ninguno abierto. Este es el plan, red por red.';
    document.getElementById('ehCanales').innerHTML = claves.map(function (k) {
      var p = PERFILES[k], url = r[k];
      return '<div><dt>' + (EH.redes.ICONOS[k] || '') +
        (url ? '<a href="' + EH.escapar(url) + '" target="_blank" rel="noopener noreferrer">' + EH.escapar(p.n) + '</a>' : EH.escapar(p.n)) +
        '</dt><dd>' + EH.escapar(p.que) + '</dd></div>';
    }).join('');

    /* --- las publicaciones, a un clic ---
       EH.CONFIG.publicaciones es una lista de {red, url, titulo}. Mientras
       esté vacía no se pinta nada: un muro vacío no le sirve a nadie. */
    var destacadas = EH.CONFIG.publicaciones || [];
    var muro = document.getElementById('ehMuroRedes');
    if (!destacadas.length) return;
    muro.innerHTML = '<h3 style="margin-top:2.6rem">Lo último que publicamos</h3><dl class="eh-duplas">' +
      destacadas.map(function (p, i) {
        var red = (PERFILES[p.red] || {}).n || p.red;
        return '<div><dt>' + (EH.redes.ICONOS[p.red] || '') + EH.escapar(p.titulo || red) + '</dt>' +
          '<dd data-incrustar="' + i + '"><button class="eh-boton eh-boton--p" type="button">Cargar la publicación</button>' +
          '<p class="eh-tenue" style="margin:.5rem 0 0">Se carga desde ' + EH.escapar(red) + ' solo si pulsas.</p></dd></div>';
      }).join('') + '</dl>';
    muro.querySelectorAll('[data-incrustar]').forEach(function (caja) {
      caja.querySelector('button').addEventListener('click', function () {
        var p = destacadas[Number(caja.getAttribute('data-incrustar'))];
        caja.innerHTML = '<iframe src="' + EH.escapar(p.url) + '" loading="lazy" title="' + EH.escapar(p.titulo || 'Publicación') + '" ' +
          'style="width:100%;aspect-ratio:9/14;border:1px solid var(--linea2);border-radius:var(--radio-s)" ' +
          'allow="encrypted-media" referrerpolicy="no-referrer"></iframe>';
      });
    });
  };
})();
