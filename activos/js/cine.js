/* =========================================================================
   LO QUE SE MUEVE — la bandera de la portada, los paisajes y el avance
   =========================================================================
   DE DÓNDE SALEN ESTAS IMÁGENES
   Las hizo un programa de este proyecto, a partir de las
   banderas dibujadas en banderas.js y bandera.js. No son fotografías y la
   página lo dice donde las muestra: un paisaje tan parecido a uno de verdad,
   sin rótulo, sería una mentira. Están guardadas aquí: verlas no le avisa a
   ningún tercero.

   QUÉ SE CUIDA
   · Los datos de la gente. Veinticuatro videos bajando solos se comen el plan
     de un celular: cada uno se pide cuando alguien lo mira, y se suelta al
     dejar de mirarlo.
   · A quien le marea el movimiento. Si el aparato pide poco movimiento o
     ahorro de datos, todo queda en imagen quieta.
   ========================================================================= */

window.EH = window.EH || {};

EH.cine = (function () {
  'use strict';

  /* En qué lugar de verdad se inspira cada paisaje. Es la misma lista
     que usó el programa que los hizo. */
  var INSPIRA = {
    espana: 'los molinos de La Mancha',
    mexico: 'el Popocatépetl y los campos de agave',
    guatemala: 'el lago de Atitlán',
    honduras: 'el Pico Bonito y el Caribe',
    'el-salvador': 'el volcán Izalco',
    nicaragua: 'la isla de Ometepe',
    'costa-rica': 'el bosque nuboso de Monteverde',
    panama: 'las islas de Guna Yala',
    cuba: 'los mogotes de Viñales',
    'republica-dominicana': 'las playas de Samaná',
    venezuela: 'los tepuyes de Canaima',
    colombia: 'el valle de Cocora',
    ecuador: 'el Cotopaxi',
    peru: 'la Cordillera Blanca',
    bolivia: 'el salar de Uyuni',
    chile: 'las Torres del Paine',
    argentina: 'la Quebrada de Humahuaca',
    paraguay: 'el río Paraguay en el Chaco',
    uruguay: 'el Cabo Polonio',
    'guinea-ecuatorial': 'el pico Basilé, en Bioko',
    'puerto-rico': 'las garitas del Viejo San Juan',
    'sahara-occidental': 'las dunas del Sáhara',
    filipinas: 'las terrazas de arroz de Banaue',
    'estados-unidos-hispano': 'las mesas de Nuevo México'
  };

  var red = navigator.connection || {};
  var QUIETO = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!red.saveData;

  function base() { return EH.BASE || ''; }

  function creaVideo(src, clase) {
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    if (clase) v.className = clase;
    v.src = src;
    return v;
  }

  /* ---- UN PAISAJE: la imagen, y encima el video cuando toca ---- */
  function paisaje(id, o) {
    o = o || {};
    if (!INSPIRA[id]) return '';
    return '<div class="eh-estampa' + (o.clase ? ' ' + o.clase : '') + '" data-paisaje="' + id + '">' +
      '<img src="' + base() + 'activos/img/paises/' + id + '.webp" width="1280" height="800" decoding="async"' +
      (o.ya ? '' : ' loading="lazy"') + ' alt="La bandera de ' + EH.escapar(EH.nombreNacion(id)) +
      ' en un paisaje inspirado en ' + EH.escapar(INSPIRA[id]) + '"></div>';
  }

  function mover(caja) {
    if (!caja || QUIETO || caja._v) return;
    var v = caja._v = creaVideo(base() + 'activos/video/paises/' + caja.getAttribute('data-paisaje') + '.mp4');
    v.addEventListener('playing', function () { v.classList.add('vivo'); });
    /* Sin video se queda la imagen: no hay nada que explicarle al visitante. */
    v.addEventListener('error', function () { quitar(caja); });
    caja.appendChild(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* se movió a otra parte antes de empezar */ });
  }

  function quitar(caja) {
    var v = caja && caja._v;
    if (!v) return;
    caja._v = null;
    v.classList.remove('vivo');
    setTimeout(function () { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 480);
  }

  /* Pone en marcha los paisajes de `raiz`. Con ratón, al pasar por encima o
     al llegar con el teclado. Con el dedo no hay «pasar por encima»: se mueve
     el que está en el centro de la pantalla. */
  function animar(raiz, selector) {
    if (QUIETO) return;
    var piezas = [].slice.call(raiz.querySelectorAll(selector || '.eh-estampa'));
    var conRaton = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (conRaton) {
      piezas.forEach(function (p) {
        var caja = p.classList.contains('eh-estampa') ? p : p.querySelector('.eh-estampa');
        p.addEventListener('mouseenter', function () { mover(caja); });
        p.addEventListener('focus', function () { mover(caja); });
        p.addEventListener('mouseleave', function () { quitar(caja); });
        p.addEventListener('blur', function () { quitar(caja); });
      });
    } else if (window.IntersectionObserver) {
      var ojo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) mover(e.target); else quitar(e.target); });
      }, { rootMargin: '-42% 0px -42% 0px' });
      piezas.forEach(function (p) { ojo.observe(p.classList.contains('eh-estampa') ? p : p.querySelector('.eh-estampa')); });
    }
  }

  /* Corre mientras esté a la vista, y solo entonces. */
  function mientrasSeVe(caja) {
    if (QUIETO || !window.IntersectionObserver) return;
    new IntersectionObserver(function (es) {
      caja._seVe = es[0].isIntersecting;
      if (caja._seVe) mover(caja); else quitar(caja);
    }, { threshold: .35 }).observe(caja);
  }

  /* ---- LA BANDERA DE LA PORTADA ----
     La imagen quieta ya está puesta en el HTML y es lo primero que se ve. El
     video entra encima cuando tiene con qué: nadie mira un hueco. */
  function portada(caja) {
    if (QUIETO) return;
    var alto = matchMedia('(max-aspect-ratio:4/5)');
    var v = creaVideo(base() + 'activos/video/' + (alto.matches ? 'bandera-m' : 'bandera') + '.mp4', 'eh-portada__video');
    v.style.opacity = 0;
    v.addEventListener('playing', function () { v.style.opacity = 1; }, { once: true });
    caja.querySelector('picture').after(v);

    /* Todo lo que se mueve solo más de cinco segundos tiene que poder pararse. */
    var boton = document.createElement('button');
    boton.type = 'button'; boton.className = 'eh-portada__pausa'; boton.textContent = 'Detener el video';
    var parado = false;
    boton.addEventListener('click', function () {
      parado = !parado;
      if (parado) v.pause(); else v.play();
      boton.textContent = parado ? 'Seguir el video' : 'Detener el video';
    });
    v.addEventListener('playing', function () { if (!boton.parentNode) caja.appendChild(boton); }, { once: true });

    var p = v.play();
    if (p && p.catch) p.catch(function () { /* el aparato no deja: queda la imagen */ });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        if (parado) return;
        if (es[0].isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
      }).observe(caja);
    }
    alto.addEventListener && alto.addEventListener('change', function (e) {
      v.src = base() + 'activos/video/' + (e.matches ? 'bandera-m' : 'bandera') + '.mp4';
      if (!parado) v.play().catch(function () {});
    });
  }

  /* ---- EL AVANCE DE LA PELÍCULA ----
     Pesa 13 MB y suena: no se pide nada hasta que alguien lo pone. */
  function avance(caja) {
    caja.innerHTML =
      '<img src="' + base() + 'activos/img/avance.webp" width="1280" height="536" loading="lazy" decoding="async" ' +
        'alt="La Tierra de noche: de una ciudad de Texas salen líneas de luz hacia toda América">' +
      '<button type="button" class="eh-cine__play"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0l12 7-12 7z"/></svg>' +
        'Ver el avance, 80 segundos con sonido</button>';
    caja.querySelector('button').addEventListener('click', function () {
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.poster = base() + 'activos/img/avance.webp';
      v.src = base() + 'activos/video/avance.mp4';
      var t = document.createElement('track');
      t.kind = 'captions'; t.srclang = 'es'; t.label = 'Español'; t.src = base() + 'activos/video/avance.vtt'; t.default = true;
      v.appendChild(t);
      v.addEventListener('error', function () {
        caja.innerHTML = '<p style="position:absolute;inset:auto 1rem 1rem;color:#fff;margin:0">' +
          'El avance no cargó. Revisa la conexión y vuelve a abrir la página.</p>';
      });
      caja.innerHTML = '';
      caja.appendChild(v);
      v.focus();
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* quedan los mandos a la vista */ });
    });
  }

  return {
    INSPIRA: INSPIRA, quieto: QUIETO,
    NOTA: 'Paisajes hechos por computador, inspirados en cada país. No son fotografías.',
    paisaje: paisaje, mover: mover, quitar: quitar, animar: animar, mientrasSeVe: mientrasSeVe,
    portada: portada, avance: avance
  };
})();
