/* =========================================================================
   EL GRAN PLAN
   =========================================================================
   POR QUÉ EL ARGUMENTO CONTRARIO SE PINTA CON EL MISMO PESO VISUAL QUE EL PROPIO
   Es la decisión de diseño más importante de esta página. Si el contraargumento
   va en letra pequeña al final, el lector entiende que se le está vendiendo
   algo. Si va en una caja igual de grande, entiende que puede fiarse del resto.
   En una causa territorial, además, es lo primero que va a citar quien no esté
   de acuerdo: mejor que se lea aquí, completo.

   POR QUÉ EL PLAZO SE DICE AUNQUE SEAN DÉCADAS
   Porque prometer que las Malvinas se resuelven en cinco años garantiza que
   dentro de cinco años el movimiento pierda a toda su gente de golpe.
   ========================================================================= */
(function () {
  'use strict';

  /* «sep 2026 - dic 2026» se lee «Septiembre a diciembre de 2026». */
  var MESES = { ene: 'enero', feb: 'febrero', mar: 'marzo', abr: 'abril', may: 'mayo', jun: 'junio',
    jul: 'julio', ago: 'agosto', sep: 'septiembre', oct: 'octubre', nov: 'noviembre', dic: 'diciembre' };
  function ventana(v) {
    var m = String(v).match(/^(\w{3}) (\d{4}) - (\w{3}) (\d{4})$/);
    if (!m || !MESES[m[1]] || !MESES[m[3]]) return v;
    var t = MESES[m[1]] + (m[2] === m[4] ? '' : ' de ' + m[2]) + ' a ' + MESES[m[3]] + ' de ' + m[4];
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function fase(f) {
    return '<li><div class="eh-claves__clave">' + EH.escapar(ventana(f.ventana)) +
      '<small>Fase ' + EH.escapar(f.numero) + '</small></div><div>' +
      '<h3>' + EH.escapar(f.nombre) + '</h3>' +
      '<p>' + EH.escapar(f.objetivo) + '</p>' +
      '<p><b class="eh-realce">La meta que se cuenta.</b> ' + EH.escapar(f.metaMedible) + '</p>' +
      '<details class="eh-abre"><summary>Qué se hace en esta fase y qué puede hacerla fracasar</summary>' +
        '<ul>' + (f.acciones || []).map(function (a) { return '<li>' + EH.escapar(a) + '</li>'; }).join('') + '</ul>' +
        '<p><b>Lo que puede hacerla fracasar.</b> ' + EH.escapar(f.riesgo) + '</p>' +
      '</details></div></li>';
  }

  /* A la vista, lo que hay que saber de cada causa: quién reclama, en qué va y
     cuánto falta de verdad. Lo que se alega de un lado y de otro se abre con un
     toque, y se abre junto: dos columnas iguales, misma letra y mismo tamaño,
     que es la decisión que explica la cabecera de este archivo. */
  function causa(c) {
    return '<li id="' + EH.escapar(c.id) + '">' +
      '<div><h3 class="eh-claves__clave">' + EH.escapar(c.nombre) + '</h3></div><div>' +
      '<dl class="eh-apartados">' +
        '<dt>Quién reclama</dt><dd>' + EH.escapar(c.quienReclama) + '</dd>' +
        '<dt>Dónde está hoy</dt><dd>' + EH.escapar(c.situacionReal) + '</dd>' +
        '<dt>El plazo real</dt><dd>' + EH.escapar(c.horizonte) + '</dd>' +
      '</dl>' +
      '<details class="eh-abre eh-abre--ancho"><summary>Los argumentos de las dos partes, y qué hacemos</summary>' +
      '<div class="eh-partes">' +
        '<div><h4>En qué se apoya</h4><p>' + EH.escapar(c.fundamentoJuridico) + '</p></div>' +
        '<div><h4>Lo que dice la otra parte</h4><p>' + EH.escapar(c.contraargumento) + '</p></div>' +
      '</div>' +
      '<dl class="eh-apartados">' +
        '<dt>Qué puede hacer un movimiento civil</dt><dd>' + EH.escapar(c.viaLegitima) + '</dd>' +
        (c.advertencia ? '<dt>Lo que no decimos, y por qué</dt><dd>' + EH.escapar(c.advertencia) + '</dd>' : '') +
      '</dl></details></div></li>';
  }

  EH.pagina = function () {
    var P = EH.PLAN;

    document.getElementById('ehFases').innerHTML = P.fases.map(fase).join('');
    document.getElementById('ehCausas').innerHTML = P.causas.map(causa).join('');

    /* La nota sobre la Antártida va aparte y destacada: es donde la ambición
       del movimiento choca de frente con un tratado en vigor, y decirlo aquí
       vale más que esconderlo. */
    if (P.notaAntartida) {
      document.getElementById('ehAntartida').innerHTML =
        '<h3>Sobre el sector antártico, sin adornos</h3>' +
        '<div class="eh-prosa">' + String(P.notaAntartida).split('\n\n').map(function (x) {
          return '<p>' + EH.escapar(x) + '</p>';
        }).join('') + '</div>';
    }

    // Se llega con #malvinas desde el mapa: la causa se pinta después de que el
    // navegador buscó el ancla, así que hay que bajar a mano.
    var h = location.hash.replace('#', '');
    if (h) {
      var el = document.getElementById(h);
      if (el) {
        var abre = el.querySelector('details');
        if (abre) abre.open = true;
        el.scrollIntoView({ block: 'start', behavior: 'instant' });
        el.classList.add('eh-claves__aqui');
      }
    }
  };
})();
