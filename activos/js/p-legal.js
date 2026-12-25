/* =========================================================================
   PÁGINAS LEGALES
   =========================================================================
   Cada archivo de legal/ es una carcasa de veinte líneas que declara qué
   documento pinta:  <body data-doc="aviso-de-privacidad" data-base="../">
   El contenido vive en activos/js/legal.js. Así los ocho documentos no se
   separan entre sí al primer cambio.
   ========================================================================= */
(function () {
  'use strict';

  function parrafos(texto) {
    return String(texto).split(/\n\s*\n/).map(function (p) {
      var t = p.trim();
      // Las listas del documento vienen como líneas sueltas dentro del mismo
      // bloque. Si el bloque tiene varias líneas, se pinta como lista: en un
      // texto legal, un muro de líneas pegadas no lo lee nadie.
      if (t.indexOf('\n') >= 0) {
        // Si las líneas ya vienen numeradas, los números los pone la lista: con
        // viñeta salía «• 1.».
        var l = t.split('\n'), n = l.every(function (x) { return /^\s*\d+\.\s/.test(x); });
        return (n ? '<ol>' : '<ul>') + l.map(function (x) {
          return '<li>' + EH.escapar(n ? x.replace(/^\s*\d+\.\s+/, '') : x.trim()) + '</li>';
        }).join('') + (n ? '</ol>' : '</ul>');
      }
      return '<p>' + EH.escapar(t) + '</p>';
    }).join('');
  }

  EH.pagina = function () {
    var clave = document.body.getAttribute('data-doc');
    var doc = EH.LEGAL[clave];
    var caja = document.getElementById('ehContenido');

    if (!doc) {
      caja.innerHTML = '<section class="eh-frontis"><div class="eh-limite eh-frontis__caja"><h1>Ese documento no existe</h1>' +
        '<p class="eh-plomo">Puede que el enlace esté mal escrito. Abajo, en el pie, están todos.</p></div></section>';
      return;
    }

    document.title = doc.titulo + ' | ' + EH.CONFIG.movimiento;

    var otros = Object.keys(EH.LEGAL).filter(function (k) { return k !== clave; });

    caja.innerHTML =
      '<section class="eh-frontis"><div class="eh-limite eh-frontis__caja">' +
        '<h1>' + EH.escapar(doc.titulo) + '</h1>' +
        '<p class="eh-plomo">' + EH.escapar(doc.entradilla) + '</p>' +
      '</div></section>' +
      '<section class="eh-seccion eh-seccion--apretada"><div class="eh-limite eh-lectura">' +
        '<nav class="eh-lectura__lado" aria-label="En este documento"><ol class="eh-indice eh-indice--llano">' +
          doc.secciones.map(function (s, i) { return '<li><a href="#s' + (i + 1) + '">' + EH.escapar(s.t) + '</a></li>'; }).join('') +
          '</ol><p class="eh-tenue" style="margin-top:1rem">Versión del ' + EH.escapar(EH.fechaLarga(EH.CONFIG.versionConsentimiento)) + '</p></nav>' +
        '<div class="eh-prosa eh-prosa--ley">' +
          doc.secciones.map(function (s, i) {
            return '<section id="s' + (i + 1) + '"><h2>' + EH.escapar(s.t) + '</h2>' + parrafos(s.c) + '</section>';
          }).join('') +
        '</div>' +
      '</div></section>' +
      '<section class="eh-seccion eh-seccion--franja"><div class="eh-limite">' +
        '<h2>Ver, descargar y borrar tus datos</h2>' +
        '<p class="eh-plomo" style="margin-bottom:1.4rem">Se hace en una página, con un botón y sin escribirle a nadie.</p>' +
        '<a class="eh-boton eh-boton--fuerte" href="tus-derechos.html">Ir a mis datos</a>' +
        '<h3 style="margin-top:2.8rem">Los demás documentos</h3>' +
        '<ul class="eh-lista">' + otros.map(function (k) {
          return '<li><a href="' + EH.escapar(k) + '.html">' + EH.escapar(EH.LEGAL[k].titulo) + '</a></li>';
        }).join('') + '</ul>' +
      '</div></section>';
  };
})();
