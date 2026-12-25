/* =========================================================================
   LAS NOTICIAS: lo común a la página, a la portada y al globo
   =========================================================================
   DE DÓNDE SALEN
   De dos sitios, y siempre gana el más reciente:
   1. La instantánea que viaja con el sitio (activos/js/noticias-datos.js).
      Es lo que hace que esto funcione al abrir con doble clic y sin internet.
   2. La que un robot deja cada pocas horas en la rama «noticias» del
      repositorio. Se pide a GitHub, que ya aloja este sitio: ningún tercero
      nuevo se entera de que alguien está leyendo.
   El navegador NO visita ningún medio hasta que el lector pulsa un titular.
   Por eso no hay fotos ni resúmenes: una foto de un medio es una petición a
   ese medio, y este sitio prometió no contarle a nadie quién lo mira.

   Abierto con doble clic (file://), solo se usa la copia que viaja: una
   página que dice funcionar sin internet no debería llamar a casa.
   ========================================================================= */

window.EH = window.EH || {};

EH.noticias = (function () {
  'use strict';

  /* DESDE DÓNDE MIRA CADA MEDIO. Las cinco primeras salen de quien las mide
     (AllSides, Media Bias/Fact Check, Ad Fontes), tal como las recoge Prisma.
     Las otras cuatro no son una posición política sino un hecho: de quién es
     el medio, o que nadie lo ha medido. «Sin clasificar» no se rellena a ojo:
     una etiqueta inventada es peor que ninguna. */
  /* Los colores se ven sobre blanco (la página) y sobre azul noche (el globo).
     «Sin clasificar» es un aro vacío: no tener color ya dice que no se sabe. */
  var SESGO = {
    'izq':            { t: 'Izquierda',        c: '#2f6fd0' },
    'ci':             { t: 'Centro izquierda', c: '#7fb0ee' },
    'centro':         { t: 'Centro',           c: '#a9a39a' },
    'cd':             { t: 'Centro derecha',   c: '#f0a08a' },
    'der':            { t: 'Derecha',          c: '#d24a33' },
    'estatal':        { t: 'Del Estado',       c: '#c08a1e' },
    'institucional':  { t: 'De una institución', c: '#3f9d66' },
    'causa':          { t: 'De una causa',     c: '#7d5bd0' },
    'sin-clasificar': { t: 'Sin clasificar',   c: 'transparent' }
  };

  var promesa = null;

  function traerGuion(src) {
    return new Promise(function (resolver) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolver(true); };
      s.onerror = function () { resolver(false); };
      document.head.appendChild(s);
    });
  }

  /* La del robot. Si no llega en seis segundos, o no hay red, se sigue con la
     que viaja con el sitio y no pasa nada: por eso no lanza error nunca. */
  function traerDelRobot() {
    var C = (EH.CONFIG && EH.CONFIG.noticias) || {};
    if (!C.robot || location.protocol === 'file:' || !window.fetch) return Promise.resolve(null);
    var ctl = window.AbortController ? new AbortController() : null;
    var reloj = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    return fetch(C.robot, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (d) { clearTimeout(reloj); return d && d.historias ? d : null; });
  }

  function cargar() {
    if (promesa) return promesa;
    var local = EH.NOTICIAS
      ? Promise.resolve(true)
      : traerGuion((EH.BASE || '') + 'activos/js/noticias-datos.js');
    promesa = local.then(function () {
      var viaja = EH.NOTICIAS || null;
      return traerDelRobot().then(function (robot) {
        if (robot && (!viaja || robot.generado > viaja.generado)) { robot.origen = 'robot'; return robot; }
        if (viaja) viaja.origen = 'copia';
        return viaja;
      });
    });
    return promesa;
  }

  function hace(t) {
    var s = (Date.now() - t) / 1000;
    if (s < 3600) return 'hace ' + Math.max(1, Math.round(s / 60)) + ' min';
    if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h';
    var d = Math.round(s / 86400);
    if (d < 8) return 'hace ' + d + (d === 1 ? ' día' : ' días');
    return new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  }

  function nacionDe(idPais) {
    var n = null;
    (EH.NACIONES || []).forEach(function (x) { if (x.id === idPais) n = x; });
    return n;
  }

  function paisDe(m) {
    if (!m) return '';
    if (m.p === 'internacional') return 'Internacional';
    if (m.p === 'estados-unidos-hispano') return 'EE. UU.';
    var n = nacionDe(m.p);
    return n ? n.nombre : '';
  }

  function chip(m) {
    var s = SESGO[(m && m.s) || 'sin-clasificar'] || SESGO['sin-clasificar'];
    return '<span class="eh-noticia__sesgo" style="--c:' + s.c + '">' + EH.escapar(s.t) + '</span>';
  }

  /* La línea de «quién lo dice»: bandera, medio, país, desde dónde mira y de
     quién es. El dueño va a la vista y no en un globo de ayuda: en un
     teléfono no hay globos de ayuda. */
  function firma(datos, a, conDueno) {
    var m = datos.medios[a.m] || { n: a.m, p: '', s: 'sin-clasificar' };
    var b = (m.p && m.p !== 'internacional' && EH.banderas) ? EH.banderas.svg(m.p, 18) : '';
    return '<span class="eh-noticia__firma">' + b +
      '<strong>' + EH.escapar(m.n) + '</strong>' +
      (paisDe(m) ? '<span>' + EH.escapar(paisDe(m)) + '</span>' : '') +
      chip(m) +
      (conDueno && m.d ? '<span class="eh-noticia__dueno">de ' + EH.escapar(m.d) + '</span>' : '') +
      '</span>';
  }

  /* El enlace sale del sitio y lo dice. «noreferrer»: el medio no tiene por
     qué saber que el lector viene de una página de afiliación política. */
  function enlace(a, clase) {
    return '<a class="' + (clase || 'eh-noticia__titular') + '" href="' + EH.escapar(a.u) +
      '" target="_blank" rel="noopener noreferrer nofollow">' + EH.escapar(a.ti) + '</a>';
  }

  function deDisputa(datos, id, tope) {
    if (!datos || !datos.historias) return [];
    return datos.historias.filter(function (h) { return h.d === id; }).slice(0, tope || 4);
  }

  return { SESGO: SESGO, cargar: cargar, hace: hace, chip: chip, firma: firma, enlace: enlace,
           deDisputa: deDisputa, paisDe: paisDe, nacionDe: nacionDe };
})();
