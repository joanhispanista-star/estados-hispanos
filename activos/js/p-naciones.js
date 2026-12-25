/* =========================================================================
   LAS NACIONES
   =========================================================================
   POR QUÉ LA FICHA COMPLETA VA EN UN CUADRO Y NO EN OTRA PÁGINA
   Veinticuatro páginas separadas serían veinticuatro archivos que mantener
   sincronizados con los datos. El cuadro se abre sobre la galería y escribe
   la nación en la dirección (#colombia), así que el enlace se puede compartir
   y al abrirlo se ve la ficha directamente. Se comparte igual que una página
   propia sin ser veinticuatro páginas.

   POR QUÉ SE FILTRA POR REGIÓN
   Antes se filtraba por situación jurídica, y cuatro de las seis pestañas
   tenían un solo país. Nadie busca así: se busca «los de Centroamérica».
   ========================================================================= */
(function () {
  'use strict';

  var REGIONES = [
    { n: 'Las 24' },
    { n: 'América del Sur', ids: ['venezuela', 'colombia', 'ecuador', 'peru', 'bolivia', 'chile', 'argentina', 'paraguay', 'uruguay'] },
    { n: 'Centroamérica', ids: ['guatemala', 'honduras', 'el-salvador', 'nicaragua', 'costa-rica', 'panama'] },
    { n: 'El Caribe', ids: ['cuba', 'republica-dominicana', 'puerto-rico'] },
    { n: 'Norteamérica', ids: ['mexico', 'estados-unidos-hispano'] },
    { n: 'Europa, África y Asia', ids: ['espana', 'guinea-ecuatorial', 'sahara-occidental', 'filipinas'] }
  ];

  var ETIQUETAS = {
    soberano: 'Estado soberano',
    territorio: 'Territorio de Estados Unidos',
    disputado: 'Territorio en disputa',
    herencia: 'Herencia hispana',
    diaspora: 'Diáspora'
  };

  function mayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function tarjeta(n) {
    return '<button type="button" class="eh-nacion" data-id="' + EH.escapar(n.id) + '">' +
      EH.cine.paisaje(n.id) +
      '<span class="eh-nacion__nombre">' + EH.escapar(n.nombre) + '<small>' + EH.poblacion(n.poblacion) + '</small></span>' +
      '<span class="eh-nacion__linea">' +
        (n.estatus === 'soberano' ? '' : EH.escapar(ETIQUETAS[n.estatus]) + '. ') +
        EH.escapar(mayuscula(EH.cine.INSPIRA[n.id])) + '</span>' +
      '</button>';
  }

  function ficha(n) {
    var orgullo = (n.orgullo || []).map(function (o) {
      return '<li>' + EH.escapar(o) + '</li>';
    }).join('');

    var figuras = (n.figuras || []).map(function (f) {
      return '<dt>' + EH.escapar(f.nombre) + '</dt><dd>' + EH.escapar(f.porQue) + '</dd>';
    }).join('');

    /* La nota honesta va SIEMPRE que exista, y va destacada, no escondida al
       final en letra pequeña. Es la pieza que separa a este sitio de la
       propaganda: un movimiento que solo publica lo que le favorece no dura
       el primer debate. */
    var honesta = n.notaHonesta
      ? '<div class="eh-aviso"><div><strong>Lo que también hay que decir.</strong> ' + EH.escapar(n.notaHonesta) + '</div></div>'
      : '';

    var confianza = n.confianzaDatos && n.confianzaDatos !== 'alta'
      ? '<p class="eh-tenue">Fiabilidad de las cifras de esta ficha: <b>' +
        EH.escapar(n.confianzaDatos) + '</b>. Confírmalas en la fuente antes de citarlas.</p>'
      : '';

    /* La capital solo entra en la rejilla si es un nombre corto. En la ficha
       de los hispanos de Estados Unidos, «capital» es una frase entera sobre
       sus núcleos, y en una casilla de cifra desbordaba. */
    var corta = String(n.capital).length <= 24;

    return '<button class="eh-mapa__cerrar sobre" type="button" id="ehCerrar" aria-label="Cerrar">×</button>' +
      EH.cine.paisaje(n.id, { ya: true }) +
      '<h2 id="ehModalTitulo" style="margin:0">' + EH.escapar(n.nombre) + '</h2>' +
      '<p class="eh-suave" style="margin:.2rem 0 0">' + EH.escapar(n.nombreOficial) +
        (n.estatus === 'soberano' ? '' : '. ' + EH.escapar(ETIQUETAS[n.estatus])) + '</p>' +

      '<div class="eh-nacion__datos">' +
        '<div class="eh-nacion__dato"><b>' + EH.poblacion(n.poblacion) + '</b><span>habitantes</span></div>' +
        '<div class="eh-nacion__dato"><b>' + EH.poblacion(n.hispanohablantes) + '</b><span>hablan español</span></div>' +
        /* Del Sáhara Occidental no hay cifra: un «0» diría que no produce nada. */
        (n.pibNominalMillonesUsd
          ? '<div class="eh-nacion__dato"><b>' + EH.magnitud(n.pibNominalMillonesUsd) + '</b><span>de dólares de PIB</span></div>' : '') +
        (corta ? '<div class="eh-nacion__dato"><b>' + EH.escapar(n.capital) + '</b><span>capital</span></div>' : '') +
      '</div>' +

      '<p>' + EH.escapar(n.resumen) + '</p>' +
      (n.lema ? '<p class="eh-consigna" style="font-size:1.4rem;margin:1.2rem 0">«' + EH.escapar(n.lema) + '»</p>' : '') +

      '<h3>Para sacar pecho</h3>' +
      '<ul class="eh-nacion__orgullo">' + orgullo + '</ul>' +

      (figuras ? '<h3>Nombres que abrieron puerta</h3><dl class="eh-nacion__figuras">' + figuras + '</dl>' : '') +

      '<h3>Lo que le dio a la Hispanidad</h3>' +
      '<p>' + EH.escapar(n.aporteALaHispanidad) + '</p>' +

      honesta + confianza +

      '<dl class="eh-nacion__minucia">' +
        (corta ? '' : '<dt>Capital</dt><dd>' + EH.escapar(n.capital) + '</dd>') +
        '<dt>Gentilicio</dt><dd>' + EH.escapar(n.gentilicio) + '</dd>' +
        '<dt>Moneda</dt><dd>' + EH.escapar(n.moneda) + '</dd>' +
        '<dt>Independencia</dt><dd>' + EH.escapar(n.independencia) + '</dd>' +
        '<dt>Lenguas</dt><dd>' + EH.escapar((n.idiomasCooficiales || []).join('; ') || 'español') + '</dd>' +
      '</dl>' +

      '<div class="eh-fila">' +
        /* Los hispanos de Estados Unidos tienen página propia: es la única
           ficha que no cabe aquí, y la que más falta hace leer entera. */
        (n.id === 'estados-unidos-hispano'
          ? '<a class="eh-boton eh-boton--fuerte" href="eeuu.html">La página completa</a>' : '') +
        '<button type="button" class="eh-boton" id="ehVerMapa">Verla en el mapa</button>' +
      '</div>' +
      '<div id="ehCompartir" style="margin-top:1rem"></div>' +
      '<p class="eh-nacion__inspira">El paisaje lo hizo un programa, inspirado en ' + EH.escapar(EH.cine.INSPIRA[n.id]) +
        '. No es una fotografía, y el escudo de la bandera es un dibujo nuestro, no el oficial.</p>' +
      '<div class="eh-fila eh-fila--entre eh-nacion__vecinas">' + vecinas(n) + '</div>';
  }

  /* La anterior y la siguiente en orden alfabético, para recorrerlas todas sin
     cerrar y volver a abrir. */
  function vecinas(n) {
    var l = EH.NACIONES_ORDENADAS, i = l.indexOf(n);
    function boton(m, t) {
      return '<button type="button" class="eh-boton eh-boton--p" data-ir="' + EH.escapar(m.id) + '">' + t + ': ' + EH.escapar(m.nombre) + '</button>';
    }
    return boton(l[(i + l.length - 1) % l.length], 'Anterior') + boton(l[(i + 1) % l.length], 'Siguiente');
  }

  var modal, caja, globo, vuelve = null;

  function abrir(id) {
    var n = EH.nacion(id);
    if (!n) return;
    if (!modal.classList.contains('on')) vuelve = document.activeElement;
    caja.innerHTML = ficha(n);
    modal.classList.add('on');
    /* Con el cuadro abierto la rueda no debe mover la galería de detrás. */
    document.documentElement.style.overflow = 'hidden';
    caja.scrollTop = 0;
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    EH.cine.mover(caja.querySelector('.eh-estampa'));

    var comp = document.getElementById('ehCompartir');
    var texto = n.nombre + ', en Los Estados Hispanos: ' + ((n.orgullo && n.orgullo[0]) || n.resumen);
    var url = location.href.split('#')[0] + '#' + id;
    comp.innerHTML = EH.redes.botones(texto, url, 'nacion:' + id);
    EH.redes.activarBotones(comp, texto, url, 'nacion:' + id);
    // El foco entra al cuadro: si no, quien navega con teclado sigue en la
    // galería de detrás y no se entera de que se abrió nada.
    caja.focus({ preventScroll: true });
  }

  function cerrar() {
    if (!modal.classList.contains('on')) return;
    EH.cine.quitar(caja.querySelector('.eh-estampa'));
    modal.classList.remove('on');
    document.documentElement.style.overflow = '';
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    if (vuelve && vuelve.focus) vuelve.focus({ preventScroll: true });
    vuelve = null;
  }

  EH.pagina = function () {
    modal = document.getElementById('ehModal');
    caja = document.getElementById('ehModalCaja');
    caja.setAttribute('tabindex', '-1');

    var filtros = document.getElementById('ehFiltros');
    var rejilla = document.getElementById('ehRejilla');
    document.getElementById('ehNota').textContent = EH.cine.NOTA +
      ' Los escudos de las banderas son dibujos nuestros, no los oficiales.';

    filtros.innerHTML = REGIONES.map(function (r, i) {
      return '<button type="button" data-r="' + i + '"' + (i ? '' : ' class="on"') + ' aria-pressed="' + !i + '">' +
        EH.escapar(r.n) + (r.ids ? ' <span class="eh-tenue">' + r.ids.length + '</span>' : '') + '</button>';
    }).join('');

    function pintar(i) {
      var ids = REGIONES[i].ids;
      rejilla.innerHTML = EH.NACIONES_ORDENADAS.filter(function (n) {
        return !ids || ids.indexOf(n.id) >= 0;
      }).map(tarjeta).join('');
      EH.cine.animar(rejilla, '.eh-nacion');
    }

    filtros.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filtros.querySelectorAll('button').forEach(function (o) {
        o.classList.toggle('on', o === b);
        o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
      });
      pintar(+b.getAttribute('data-r'));
    });
    rejilla.addEventListener('click', function (e) {
      var b = e.target.closest('.eh-nacion');
      if (b) abrir(b.getAttribute('data-id'));
    });
    pintar(0);

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('#ehCerrar')) { cerrar(); return; }
      var ir = e.target.closest('[data-ir]');
      if (ir) { abrir(ir.getAttribute('data-ir')); return; }
      if (e.target.closest('#ehVerMapa')) {
        var id = location.hash.slice(1);
        vuelve = null;
        cerrar();
        document.getElementById('ehMapa').scrollIntoView({ block: 'start', behavior: EH.cine.quieto ? 'auto' : 'smooth' });
        if (globo && globo.irA) globo.irA(id, true);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('on')) return;
      if (e.key === 'Escape') { cerrar(); return; }
      if (e.key !== 'Tab') return;
      /* El tabulador da la vuelta dentro del cuadro. */
      var f = caja.querySelectorAll('button,a[href]'), a = document.activeElement;
      if (e.shiftKey && (a === f[0] || a === caja)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });

    /* El mapa de esta página funciona igual que el de la portada: tocar un país
       saca su cuadrito y el mapa sigue ahí. */
    var mapa = document.getElementById('ehMapa');
    globo = EH.globo.pintar(mapa, EH.NACIONES, {
      enlaces: false,                       /* aquí la dirección es de las fichas */
      alPulsar: function (n, punto) { EH.globo.ficha(mapa, n, punto); }
    });

    // Si alguien llega con #colombia, se le abre la ficha directamente.
    var h = location.hash.replace('#', '');
    if (h && EH.nacion(h)) abrir(h);
    window.addEventListener('hashchange', function () {
      var k = location.hash.slice(1);
      if (k && EH.nacion(k)) abrir(k);
    });
  };
})();
