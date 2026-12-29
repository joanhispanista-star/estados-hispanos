/* =========================================================================
   BATALLAS — se escoge una y se ve su película
   =========================================================================
   CÓMO SE VE LA PELÍCULA
   Son varias partes, una por capítulo, y un solo reproductor que las pone una
   detrás de otra. Va en partes por dos razones: el servidor no recibe archivos
   de más de 100 MB, y así se le puede agregar un capítulo sin volver a subir
   los demás. Como el reproductor es siempre el mismo, si alguien lo tiene en
   pantalla completa se queda en pantalla completa.

   O SALE DE YOUTUBE
   Si la batalla trae `youtube` en batallas.js, la película la pone el canal del
   movimiento y aquí no se guarda ningún video: este servidor aguanta unas
   doscientas vistas completas al mes, y YouTube las que sean. Un reproductor de
   YouTube que carga solo le cuenta a Google quién visita este sitio, así que el
   marco no existe hasta que alguien toca, y sale de youtube-nocookie. Con él se
   habla por mensajes, sin cargar su librería: dice por qué segundo va, y con
   eso se enciende el capítulo.

   QUÉ SE CUIDA
   · Los datos de la gente: no se pide ni un byte del video hasta que alguien
     lo pone, y antes de ponerlo la página dice cuánto pesa. El celular recibe
     una copia más liviana: en esa pantalla no se nota, y gasta menos de la mitad.
   · Quien no quiere ver sangre lo sabe antes, no después.
   · Los subtítulos salen prendidos: en una batalla hay frases que no se oyen.

   LAS RAYAS
   En la película, Lezo lleva la cuenta de las bombas con rayas. Aquí cada raya
   es un día del sitio, y más abajo cada raya son cien personas.
   ========================================================================= */

window.EH = window.EH || {};

(function () {
  'use strict';

  var e = function (s) { return EH.escapar(s); };
  var FOTOS = 'activos/img/batallas/';
  var PLAY = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0l12 7-12 7z"/></svg>';

  var anios, cuadro, relato;   // las tres partes de la página
  var batalla = null;          // la que está escogida
  var parte = 0;               // por cuál capítulo va
  var video = null;            // el reproductor, cuando ya existe
  var conLetras = true;        // si los subtítulos están prendidos
  var marco = null;            // el reproductor de YouTube, cuando ya existe
  var YT = 'https://www.youtube-nocookie.com';
  /* La copia grande va en AV1, que con el mismo peso guarda más detalle en lo oscuro, y media película es de noche. La liviana va en H.264, que la
     lee cualquier aparato: es la del celular, la de quien está ahorrando datos y la de quien tenga un navegador que no lea AV1. */
  var celular = Math.min(screen.width, screen.height) < 600 || !!(navigator.connection && navigator.connection.saveData);
  var chica = celular || !document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.10, mp4a.40.2"');

  /* Los minutos cumplidos, sin redondear: YouTube escribe 31:38 al lado, y «32 minutos» parecería otro video. */
  function minutos(s) { return Math.floor(s / 60); }
  function reloj(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function total(b) { return b.pelicula.partes.reduce(function (a, p) { return a + p.dura; }, 0); }
  /* En qué segundo de la película entera empieza cada parte. Hacia arriba: si cae medio segundo antes, se ve el final de la anterior. */
  function empieza(b, i) { return Math.ceil(b.pelicula.partes.slice(0, i).reduce(function (a, p) { return a + p.dura; }, 0) - .05); }
  function pesa(b) { return chica && b.pelicula.mbLiviana || b.pelicula.mb; }
  function archivo(b, p) { return b.pelicula.carpeta + (chica && b.pelicula.mbLiviana ? p.liviana : p.archivo) + '.mp4'; }
  function rayas(n, clase) {
    var r = '';
    for (var i = 0; i < n; i++) r += '<i' + (clase ? clase(i) : '') + '></i>';
    return r;
  }

  /* ---- LA FILA DE AÑOS ---- */
  function pintarAnios() {
    anios.innerHTML = EH.BATALLAS.map(function (b) {
      return '<button type="button" role="tab" id="anio-' + b.id + '" data-b="' + b.id + '" aria-controls="ehBatalla">' +
        '<b>' + e(b.anio) + '</b><span>' + e(b.corto) + '</span></button>';
    }).join('');
    anios.addEventListener('click', function (ev) {
      var t = ev.target.closest('button[data-b]');
      if (t) { escoger(t.getAttribute('data-b'), 0); direccion(); }
    });
    /* Con el teclado se camina con las flechas, como en cualquier fila de pestañas. */
    anios.addEventListener('keydown', function (ev) {
      var d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      var i = EH.BATALLAS.indexOf(batalla), n = EH.BATALLAS.length;
      escoger(EH.BATALLAS[(i + d + n) % n].id, 0); direccion();
      document.getElementById('anio-' + batalla.id).focus();
    });
  }

  function direccion() {
    var h = '#' + batalla.id + (batalla.pelicula && parte ? '/' + (parte + 1) : '');
    if (h !== location.hash) history.replaceState(null, '', h);
  }

  function escoger(id, desde) {
    var b = EH.BATALLAS.filter(function (x) { return x.id === id; })[0] || EH.BATALLAS[0];
    if (video) { video.pause(); video = null; }
    marco = null;
    batalla = b; parte = b.pelicula ? Math.max(0, Math.min(desde, b.pelicula.partes.length - 1)) : 0;
    [].forEach.call(anios.children, function (t) {
      var es = t.getAttribute('data-b') === b.id;
      t.setAttribute('aria-selected', String(es));
      t.tabIndex = es ? 0 : -1;
      if (es && anios.scrollWidth > anios.clientWidth) anios.scrollLeft = t.offsetLeft - 24;
    });
    cuadro.setAttribute('aria-labelledby', 'anio-' + b.id);
    cuadro.innerHTML = b.pelicula ? conPelicula(b) : sinPelicula(b);
    relato.innerHTML = b.pelicula ? largo(b) : corto(b);
    if (b.pelicula) marcar();
  }

  /* ---- EL CUADRO: con película, o diciendo que todavía no la hay ---- */
  function rotulo(b) {
    return '<p class="eh-batalla__lugar">' + e(b.lugar) + '<br>' + e(b.cuando) + '</p>' +
      '<h2>' + e(b.titulo) + '</h2><p class="eh-batalla__frase">' + e(b.frase) + '</p>';
  }

  function conPelicula(b) {
    var P = b.pelicula.partes;
    return '<div class="eh-cine eh-batalla__cuadro" id="ehPantalla">' +
        '<img src="' + FOTOS + b.id + '.webp" width="1280" height="536" decoding="async" alt="' + e(b.pelicula.portada) + '">' +
        '<div class="eh-batalla__rotulo">' + rotulo(b) +
          '<button type="button" class="eh-cine__play" data-ver>' + PLAY + '<span></span></button></div>' +
      '</div>' +
      '<div class="eh-limite eh-batalla__mandos">' +
        '<div class="eh-dias" aria-hidden="true">' + diasDe(P) + '</div>' +
        '<p class="eh-dias__pie"><span>15 de marzo</span><span>Una raya por cada día del sitio</span><span>20 de mayo</span></p>' +
        '<ol class="eh-capitulos" style="--partes:' + P.length + '">' + P.map(function (p, i) {
          return '<li><button type="button" data-parte="' + i + '"><b>' + p.n + '</b><span>' + e(p.titulo) + '</span>' +
            '<small>' + e(p.cuando) + '</small><time>' + reloj(p.dura) + '</time></button></li>';
        }).join('') + '</ol>' +
        '<div class="eh-batalla__antes"><p>Tiene batallas con sangre, heridos y muertos, y destellos de luz. Las imágenes y las voces están hechas por ' +
          'computador: no actúa nadie de carne y hueso. Los ruidos y los instrumentos son grabaciones de verdad. ' + (b.pelicula.youtube
            ? 'El video lo pone YouTube, que se entera de que lo viste; si no lo pones, esta página no le avisa nada.</p>' +
              '<a class="eh-boton eh-boton--p" href="https://www.youtube.com/watch?v=' + e(b.pelicula.youtube) + '" target="_blank" rel="noopener noreferrer">Verla en YouTube</a></div>'
            : 'Completa pesa ' + pesa(b) + ' MB, así que es mejor con wifi.</p>' +
              '<button type="button" class="eh-boton eh-boton--p" data-letras hidden></button></div>') +
      '</div>';
  }

  function diasDe(P) {
    var de = [];
    P.forEach(function (p, i) { for (var k = 0; k < p.dias; k++) de.push([i, k]); });
    return rayas(de.length, function (d) {
      return ' data-parte="' + de[d][0] + '"' + (de[d][1] ? '' : ' data-n="' + P[de[d][0]].n + '"');
    });
  }

  function sinPelicula(b) {
    return '<div class="eh-cine eh-batalla__cuadro eh-batalla__cuadro--solo">' +
        '<span class="eh-batalla__anio" aria-hidden="true">' + e(b.anio) + '</span>' +
        '<div class="eh-batalla__rotulo">' + rotulo(b) +
          '<p class="eh-batalla__falta">La película de esta batalla todavía no está hecha.</p></div>' +
      '</div>';
  }

  /* Enciende el capítulo por el que se va, en la lista y en los días. */
  function marcar() {
    [].forEach.call(cuadro.querySelectorAll('[data-parte]'), function (x) {
      x.classList.toggle('on', +x.getAttribute('data-parte') === parte);
      if (x.tagName === 'BUTTON') { if (+x.getAttribute('data-parte') === parte) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }
    });
    var t = cuadro.querySelector('[data-ver] span');
    if (t) t.textContent = parte ? 'Ver desde «' + batalla.pelicula.partes[parte].titulo + '»'
      : 'Ver la película, ' + minutos(total(batalla)) + ' minutos';
  }

  /* ---- EL REPRODUCTOR ---- */
  function poner(i) {
    if (batalla.pelicula.youtube) { ponerDeYoutube(i); return; }
    var b = batalla, P = b.pelicula.partes, p = P[i], pantalla = document.getElementById('ehPantalla');
    parte = i;
    if (!video) {
      var v = video = document.createElement('video');
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.addEventListener('ended', function () {
        if (v !== video) return;
        if (parte < batalla.pelicula.partes.length - 1) poner(parte + 1);
        else { salirDeCompleta(); escoger(batalla.id, 0); direccion(); }
      });
      v.addEventListener('error', function () {
        if (v !== video || !v.getAttribute('src')) return;
        if (chica || !batalla.pelicula.mbLiviana) { fallo(pantalla); return; }
        /* La grande no quiso: se sigue con la liviana, desde donde iba. */
        var iba = v.currentTime; chica = true; poner(parte);
        if (iba) v.addEventListener('loadedmetadata', function () { v.currentTime = iba; }, { once: true });
      });
      pantalla.innerHTML = '';
      pantalla.appendChild(v);
    }
    while (video.firstChild) video.removeChild(video.firstChild);
    video.src = archivo(b, p);
    var t = document.createElement('track');
    t.kind = 'captions'; t.srclang = 'es'; t.label = 'Español'; t.src = b.pelicula.carpeta + p.archivo + '.vtt';
    if (conLetras) t.default = true;
    video.appendChild(t);
    t.track.mode = conLetras ? 'showing' : 'hidden';
    video.setAttribute('aria-label', 'Parte ' + p.n + ', ' + p.titulo);
    letras(); marcar(); direccion();
    var q = video.play();
    if (q && q.catch) q.catch(function () { /* quedan los mandos a la vista */ });
  }

  /* ---- LO MISMO, DESDE YOUTUBE ---- */
  function ponerDeYoutube(i) {
    var b = batalla, pantalla = document.getElementById('ehPantalla');
    parte = i; marcar(); direccion();
    if (marco) { pide('seekTo', [empieza(b, i), true]); pide('playVideo'); return; }
    /* Sin decirle desde qué sitio se abre, YouTube contesta «Error 153» y no pone nada. Con la página abierta de un doble clic no hay sitio que decirle. */
    if (!/^https?:/.test(location.origin)) {
      pantalla.innerHTML = '<div class="eh-batalla__fallo"><p>Esta página está abierta como un archivo, y así YouTube no deja ver la película aquí.</p>' +
        '<a class="eh-boton eh-boton--fuerte" href="https://www.youtube.com/watch?v=' + encodeURIComponent(b.pelicula.youtube) + '&t=' + empieza(b, i) + 's" target="_blank" rel="noopener noreferrer">Verla en YouTube</a></div>';
      return;
    }
    marco = document.createElement('iframe');
    marco.title = b.titulo + ', la película';
    marco.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    marco.allowFullscreen = true;
    marco.referrerPolicy = 'strict-origin-when-cross-origin';
    marco.src = YT + '/embed/' + encodeURIComponent(b.pelicula.youtube) + '?autoplay=1&playsinline=1&rel=0&hl=es&cc_load_policy=1&cc_lang_pref=es&enablejsapi=1' +
      '&start=' + empieza(b, i) + '&origin=' + encodeURIComponent(location.origin);
    /* No contesta hasta que uno le habla, y al cargar todavía no oye: se le repite hasta que diga algo. */
    var m = marco, veces = 0, saluda = setInterval(function () { if (m !== marco || m.oye || veces++ > 60) { clearInterval(saluda); return; } manda({ event: 'listening' }); }, 250);
    pantalla.innerHTML = '';
    pantalla.appendChild(marco);
  }
  function manda(x) { if (marco && marco.contentWindow) { x.id = 1; x.channel = 'widget'; marco.contentWindow.postMessage(JSON.stringify(x), YT); } }
  function pide(orden, con) { manda({ event: 'command', func: orden, args: con || [] }); }
  function loQueDice(ev) {
    if (!marco || ev.origin !== YT || ev.source !== marco.contentWindow) return;
    var d; try { d = JSON.parse(ev.data); } catch (x) { return; }
    marco.oye = true;
    var t = d.info && d.info.currentTime;
    if (typeof t !== 'number') return;
    var P = batalla.pelicula.partes, i = 0;
    while (i < P.length - 1 && t >= empieza(batalla, i + 1) - .3) i++;
    /* Recién puesto dice cero aunque se le haya pedido empezar más adelante: hasta que ande no se le cree. */
    if (i !== parte && t > .5) { parte = i; marcar(); direccion(); }
  }

  function salirDeCompleta() {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }

  function fallo(pantalla) {
    var i = parte;
    video = null; letras();
    pantalla.innerHTML = '<div class="eh-batalla__fallo"><p>Esta parte no cargó. Revisa la conexión y vuelve a ponerla.</p>' +
      '<button type="button" class="eh-boton eh-boton--fuerte">Ponerla otra vez</button></div>';
    pantalla.querySelector('button').addEventListener('click', function () { poner(i); });
  }

  function letras() {
    var t = cuadro.querySelector('[data-letras]');
    if (!t) return;
    t.hidden = !video;
    t.textContent = conLetras ? 'Quitar los subtítulos' : 'Poner los subtítulos';
  }

  function alTocar(ev) {
    var t = ev.target.closest('[data-ver],[data-parte],[data-letras]');
    if (!t) return;
    if (t.hasAttribute('data-ver')) { poner(parte); (video || marco) && (video || marco).focus(); return; }
    if (t.hasAttribute('data-letras')) {
      conLetras = !conLetras;
      if (video && video.textTracks[0]) video.textTracks[0].mode = conLetras ? 'showing' : 'hidden';
      letras(); return;
    }
    poner(+t.getAttribute('data-parte'));
    document.getElementById('ehPantalla').scrollIntoView({ block: 'center' });
  }

  /* ---- LO QUE SE LEE ---- */
  function fuentes(b) {
    return '<section class="eh-seccion eh-seccion--apretada"><div class="eh-limite"><h3>De dónde sale</h3><ul class="eh-batalla__fuentes">' +
      b.fuentes.map(function (f) { return '<li><a href="' + e(f[1]) + '" target="_blank" rel="noopener noreferrer">' + e(f[0]) + '</a></li>'; }).join('') +
      '</ul></div></section>';
  }
  function parrafos(l) { return l.map(function (t) { return '<p>' + e(t) + '</p>'; }).join(''); }
  function lista(l) { return '<ul class="eh-batalla__puntos">' + l.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>'; }

  function corto(b) {
    return '<section class="eh-seccion"><div class="eh-limite"><div class="eh-prosa eh-prosa--dos">' + parrafos(b.relato) + '</div></div></section>' + fuentes(b);
  }

  function largo(b) {
    var f = b.fuerzas;
    return '<section class="eh-seccion"><div class="eh-limite"><h2>Cómo aguantaron</h2><ol class="eh-pasos-batalla">' +
        b.pasos.map(function (p) {
          return '<li><img src="' + FOTOS + b.id + '-' + p.foto + '.webp" width="960" height="402" loading="lazy" decoding="async" alt="' + e(p.alt) + '">' +
            '<div><p class="eh-batalla__fecha">' + e(p.fecha) + '</p><h3>' + e(p.titulo) + '</h3><p>' + e(p.texto) + '</p></div></li>';
        }).join('') + '</ol></div></section>' +

      '<section class="eh-seccion eh-seccion--franja"><div class="eh-limite"><h2>Quiénes la defendieron</h2>' +
        (b.fotoQuienes ? '<img class="eh-batalla__union" src="' + FOTOS + b.id + '-' + b.fotoQuienes.foto + '.webp" width="1280" height="536" loading="lazy" decoding="async" alt="' + e(b.fotoQuienes.alt) + '">' : '') +
        '<div class="eh-cientos">' + f.map(function (x) {
          return '<div class="eh-cientos__fila' + (x.nuestra ? ' eh-cientos__fila--nuestra' : '') + '"><h3>' + e(x.quien) + '</h3>' +
            '<div class="eh-cientos__rayas" aria-hidden="true">' + rayas(x.cientos) + '</div></div>';
        }).join('') + '<p class="eh-tenue">Cada raya son cien personas.</p></div>' +
        '<div class="eh-prosa eh-prosa--dos">' + parrafos(b.quienes) + '</div></div></section>' +

      '<section class="eh-seccion"><div class="eh-limite eh-dos eh-dos--batalla">' +
        '<div><h2>Esto pasó</h2>' + lista(b.paso) + '</div><div><h2>Esto es cine</h2>' + lista(b.cine) + '</div>' +
      '</div></section>' +

      '<section class="eh-seccion eh-seccion--franja"><div class="eh-limite eh-batalla__cuenta"><h2>La cuenta</h2>' +
        '<div>' + parrafos(b.cuenta) + '<p class="eh-batalla__sigue"><a href="sala.html#blas-de-lezo">Quién fue Blas de Lezo</a></p></div></div></section>' + fuentes(b);
  }

  function desdeDireccion() {
    var m = /^#([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash || '');
    escoger(m ? m[1] : EH.BATALLAS[0].id, m && m[2] ? +m[2] - 1 : 0);
  }

  EH.pagina = function () {
    anios = document.getElementById('ehAnios');
    cuadro = document.getElementById('ehBatalla');
    relato = document.getElementById('ehRelato');
    pintarAnios();
    desdeDireccion();
    cuadro.addEventListener('click', alTocar);
    window.addEventListener('hashchange', desdeDireccion);
    window.addEventListener('message', loQueDice);
  };
})();
