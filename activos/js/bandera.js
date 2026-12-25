/* =========================================================================
   LA BANDERA DEL MOVIMIENTO
   =========================================================================
   Campo rojo, aspa de Borgoña azul con borde blanco y, dentro del aspa, una
   estrella por cada nación.

   Se parece a la confederada: las dos llevan un aspa con estrellas. La portada
   lo contesta de frente, al lado de la bandera.

   QUÉ ES CADA COSA
   · El aspa es la cruz de Borgoña: dos troncos cruzados con los nudos de las
     ramas cortadas. Las medidas (grueso del tronco, tres nudos por lado,
     inclinados hacia afuera a 45 grados) son las de la bandera histórica que
     ondeó en los puertos de América, no una versión libre. El aspa
     confederada es recta y lisa.
   · Las estrellas van dentro de la cruz, una por nación: veinticuatro, seis
     en cada brazo. El número sale de EH.NACIONES: si mañana son veinticinco,
     hay que repensar el dibujo, no maquillarlo.
   · En el cruce NO hay estrella. Es a propósito: ningún país es el centro.
   · El azul y el rojo son los mismos de la bandera de Estados Unidos (los
     valores que publica su Departamento de Estado).

   Las otras dos quedaron dibujadas en VARIANTES: cambiar de una a otra es
   cambiar ELEGIDA.

   POR QUÉ ES CÓDIGO Y NO UNA IMAGEN
   Este mismo dibujo viste la barra, la portada, el mapa y la tela que ondea
   en la película. Si hubiera un PNG por sitio, la primera corrección dejaría
   tres banderas distintas.
   ========================================================================= */

window.EH = window.EH || {};

EH.bandera = (function () {
  'use strict';

  var W = 1500, H = 1000;
  var AZUL = '#0A3161', ROJO = '#B31942', BLANCO = '#FFFFFF';

  var VARIANTES = {
    azul:   { campo: AZUL,   cruz: ROJO, borde: BLANCO, estrella: BLANCO },
    roja:   { campo: ROJO,   cruz: AZUL, borde: BLANCO, estrella: BLANCO },
    blanca: { campo: BLANCO, cruz: ROJO, borde: BLANCO, estrella: BLANCO }
  };
  var ELEGIDA = 'roja';

  var POR_BRAZO = 6;
  var PASO = 129;            /* de una estrella a la siguiente */
  var RADIO = 47;            /* de la estrella, a la punta */
  var DIAGONAL = Math.atan2(H, W);

  /* Los cuatro brazos, en el sentido del reloj desde arriba a la derecha. El
     segundo número dice hacia qué lado del brazo quedan el costado izquierdo o
     derecho de la bandera: así los nudos salen en espejo, y no girados. */
  var BRAZOS = [[-DIAGONAL, 1], [DIAGONAL, -1], [Math.PI - DIAGONAL, 1], [Math.PI + DIAGONAL, -1]];

  function f(n) { return (Math.round(n * 10) / 10).toString(); }

  /* Un punto del brazo (s: desde el centro; q: hacia un lado) al lienzo. */
  function alLienzo(ang, s, q) {
    var c = Math.cos(ang), e = Math.sin(ang);
    return [W / 2 + s * c - q * e, H / 2 + s * e + q * c];
  }

  /* El tronco y sus nudos, medidos sobre la cruz de Borgoña de siempre. Cada
     nudo es un romboide: nace en el borde del tronco, se inclina 45 grados
     hacia la punta y termina en filo. Por los costados de la bandera van un
     poco más lejos del centro que por arriba y por abajo. */
  var TRONCO = 67, NUDO = { base: 101, alto: 36, inclina: 37.5 };
  var NUDOS_FUERA = [160, 341, 522], NUDOS_COSTADO = [206, 390, 574];

  function lado(ang, signo, nudos) {
    var pts = [];
    function P(a, b) { pts.push(alLienzo(ang, a, signo * b)); }
    P(0, TRONCO);
    nudos.forEach(function (n) {
      P(n, TRONCO);
      P(n + NUDO.inclina, TRONCO + NUDO.alto);
      P(n + NUDO.base + NUDO.inclina, TRONCO + NUDO.alto);
      P(n + NUDO.base, TRONCO);
    });
    P(1010, TRONCO);
    return pts;
  }

  function brazo(b) {
    /* Los cuatro brazos se recorren en el mismo sentido: si dos van al revés,
       en el cruce se restan y queda un agujero. */
    var ang = b[0], c = alLienzo(ang, -40, 0);
    var ida = lado(ang, 1, b[1] > 0 ? NUDOS_COSTADO : NUDOS_FUERA);
    var vuelta = lado(ang, -1, b[1] > 0 ? NUDOS_FUERA : NUDOS_COSTADO).reverse();
    return 'M' + [c].concat(ida, vuelta).map(function (p) { return p.map(f).join(' '); }).join('L') + 'Z';
  }

  var ASPA = BRAZOS.map(brazo).join('');

  function estrella(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 ? r * 0.382 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      p.push(f(cx + Math.cos(a) * rad) + ' ' + f(cy + Math.sin(a) * rad));
    }
    return 'M' + p.join('L') + 'Z';
  }

  /* Dónde queda cada estrella (en fracciones de la bandera, de 0 a 1): sirve
     para poner encima el nombre del país o para prenderlas una por una.
     El orden recorre los brazos en el sentido del reloj, del centro afuera. */
  function puntos() {
    var sal = [];
    BRAZOS.forEach(function (b) {
      for (var k = 1; k <= POR_BRAZO; k++) {
        var x = alLienzo(b[0], k * PASO, 0);
        sal.push({ x: x[0] / W, y: x[1] / H });
      }
    });
    return sal;
  }

  /* Cuántas estrellas se ven. `prendidas` puede faltar (todas), ser un número
     (las primeras n) o una lista de verdadero/falso. Las apagadas quedan como
     un hueco cosido, no desaparecen: se sabe cuántas faltan.
     `sueltas`: cada estrella sale en su propio trazo, con su número en data-k,
     para que la portada las pueda señalar una por una. */
  function dibujo(o) {
    o = o || {};
    var v = VARIANTES[o.variante || ELEGIDA], pr = o.prendidas;
    var enc = '', apa = '';
    var una = '';
    puntos().forEach(function (p, i) {
      var viva = pr === undefined || (typeof pr === 'number' ? i < pr : pr[i]);
      var d = estrella(p.x * W, p.y * H, RADIO);
      if (o.sueltas) una += '<path data-k="' + i + '" d="' + d + '" fill="' + v.estrella + '"/>';
      else if (viva) enc += d; else apa += d;
    });
    return '<rect width="' + W + '" height="' + H + '" fill="' + v.campo + '"/>' +
      '<path d="' + ASPA + '" fill="' + v.borde + '" stroke="' + v.borde + '" stroke-width="34" stroke-linejoin="miter" stroke-miterlimit="6"/>' +
      '<path d="' + ASPA + '" fill="' + v.cruz + '"/>' +
      (apa ? '<path d="' + apa + '" fill="none" stroke="' + v.estrella + '" stroke-opacity=".34" stroke-width="3" stroke-dasharray="9 7"/>' : '') +
      (enc ? '<path d="' + enc + '" fill="' + v.estrella + '"/>' : '') + una;
  }

  function svg(o) {
    o = o || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"' +
      (o.ancho ? ' width="' + o.ancho + '" height="' + Math.round(o.ancho * H / W) + '"' : '') +
      (o.clase ? ' class="' + o.clase + '"' : '') +
      (o.muda ? ' aria-hidden="true"' : ' role="img" aria-label="' + (o.titulo || 'Bandera de Los Estados Hispanos: aspa de Borgoña con veinticuatro estrellas') + '"') +
      '>' + dibujo(o) + '</svg>';
  }

  /* Para la barra, a 30 puntos de ancho: con veinticuatro estrellas ahí no se
     ve ninguna. Queda el aspa, más gruesa, y se reconoce igual. */
  function mini(o) {
    o = o || {};
    var v = VARIANTES[o.variante || ELEGIDA];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" class="' + (o.clase || 'eh-bandera-mini') + '" aria-hidden="true">' +
      '<rect width="' + W + '" height="' + H + '" rx="60" fill="' + v.campo + '"/>' +
      '<clipPath id="ehBm"><rect width="' + W + '" height="' + H + '" rx="60"/></clipPath><g clip-path="url(#ehBm)">' +
      '<path d="' + ASPA + '" fill="' + v.borde + '" stroke="' + v.borde + '" stroke-width="130"/>' +
      '<path d="' + ASPA + '" fill="' + v.cruz + '" stroke="' + v.cruz + '" stroke-width="36"/></g></svg>';
  }

  return {
    W: W, H: H, AZUL: AZUL, ROJO: ROJO, BLANCO: BLANCO,
    VARIANTES: VARIANTES, ELEGIDA: ELEGIDA, ESTRELLAS: POR_BRAZO * 4,
    aspa: function () { return ASPA; },
    estrella: estrella, puntos: puntos, dibujo: dibujo, svg: svg, mini: mini
  };
})();
