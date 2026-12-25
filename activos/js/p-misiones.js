/* =========================================================================
   MISIONES: lo que se hace el minuto después de inscribirse
   =========================================================================
   POR QUÉ ESTA PANTALLA ES LA MÁS IMPORTANTE DEL SITIO
   Un movimiento pierde a su gente en el minuto siguiente a la inscripción. No
   por falta de convicción: por falta de instrucciones. Quien entra quiere
   hacer algo hoy y encuentra un manifiesto que ya leyó.

   POR QUÉ SE VE SIN INSCRIBIRSE
   Hasta el 24-dic-2026 había que inscribirse para leer las misiones. Nada de
   lo que dicen es secreto, y ver qué se hace es la mejor razón para entrar.
   Lo único que pide sesión es marcarlas.

   POR QUÉ CADA MISIÓN DICE CÓMO SE COMPRUEBA
   Porque ninguna la comprueba la plataforma, y decir lo contrario se descubre
   en dos semanas y se lleva por delante la confianza en todo lo demás. El
   texto de cada una vive en militancia.js.
   ========================================================================= */
(function () {
  'use strict';

  var ETAPAS = [
    { k: 'primer dia', n: 'El primer día', d: 'Menos de una hora entre las cinco.' },
    { k: 'primera semana', n: 'La primera semana', d: 'Siete días para dejar de ser un nombre en una lista.' },
    { k: 'primer mes', n: 'El primer mes', d: 'Aquí se decide si esto fue una idea o una costumbre.' }
  ];

  var mias = [];

  function hechas() {
    var m = {};
    mias.forEach(function (a) {
      if (a.tipo === 'mision' && a.referencia) m[a.referencia] = true;
    });
    return m;
  }

  function pintarMisiones() {
    var yo = EH.datos.sesion();
    var ya = hechas();
    var M = EH.MANUAL.misiones;
    var listas = M.filter(function (m) { return ya[String(m.orden)]; }).length;

    var html = yo
      ? '<dl class="eh-avances" style="margin:0 0 2.4rem"><div><dt>Tus misiones<span>' + listas + ' de ' + M.length + '</span></dt>' +
        '<dd><div class="eh-barra"><i style="width:' + Math.round((listas / M.length) * 100) + '%"></i></div>' +
        (listas === M.length ? 'Las catorce. Ahora el trabajo está fuera de esta pantalla.' : 'Cada una suma honor y te acerca al siguiente nivel.') +
        '</dd></div></dl>'
      : '';

    html += ETAPAS.map(function (e) {
      return '<section class="eh-etapa"><h2>' + e.n + '</h2><p>' + e.d + '</p><ol class="eh-claves">' +
        M.filter(function (m) { return m.etapa === e.k; }).map(function (m) {
          var esta = ya[String(m.orden)];
          return '<li id="mision-' + m.orden + '"><div class="eh-claves__clave">' + EH.escapar(m.titulo) +
              '<small>' + m.minutos + ' minutos</small></div>' +
            '<div><p>' + EH.escapar(m.queHacer) + '</p>' +
              '<details class="eh-abre"><summary>Para qué</summary><p>' + EH.escapar(m.porQueImporta) + '</p></details>' +
              '<p class="eh-claves__fuente">' + EH.escapar(m.comoSeComprueba) + '</p>' +
              (!yo ? '' : esta
                ? '<p class="eh-claves__hecha">Hecha</p>'
                : '<button class="eh-boton eh-boton--p" type="button" data-mision="' + m.orden + '">Marcar como hecha</button>') +
            '</div></li>';
        }).join('') + '</ol></section>';
    }).join('');

    document.getElementById('ehMisiones').innerHTML = html;

    document.querySelectorAll('[data-mision]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-mision');
        b.disabled = true;
        EH.datos.registrarAporte('mision', n, 'Misión ' + n + ' declarada como hecha')
          .then(function () {
            EH.aviso('Misión anotada');
            return EH.datos.aportes(EH.datos.sesion().id);
          })
          .then(function (l) { mias = l; pintarMisiones(); })
          .catch(function (e) { b.disabled = false; EH.aviso(e.message); });
      });
    });
  }

  function pintarInvitar() {
    var I = EH.MANUAL.comoInvitar || {};
    var yo = EH.datos.sesion();
    var mensaje = String(I.mensajePersonal || '');
    if (yo) mensaje = mensaje.replace('[ENLACE PERSONAL]', EH.enlaceReclutamiento(yo.id));

    document.getElementById('ehInvitar').innerHTML =
      '<p class="eh-plomo">' + EH.escapar(I.principio || '') + '</p>' +
      '<ol class="eh-claves" style="margin-top:2rem">' +
        '<li><div class="eh-claves__clave">El mensaje<small>Los corchetes se rellenan</small></div>' +
          '<div class="eh-guiones" style="border:0;margin:0"><pre>' + EH.escapar(mensaje) + '</pre>' +
          '<button class="eh-boton eh-boton--p" type="button" id="ehCopiarInv">' +
            (yo ? 'Copiar con mi enlace' : 'Copiar') + '</button></div></li>' +
        '<li><div class="eh-claves__clave">A quién primero</div><div><p>' + EH.escapar(I.quienesPrimero || '') + '</p></div></li>' +
        '<li><div class="eh-claves__clave">Lo que no hay que hacer</div><div><ul class="eh-lista">' +
          (I.queNoHacer || []).map(function (x) { return '<li>' + EH.escapar(x) + '</li>'; }).join('') +
        '</ul></div></li>' +
      '</ol>' +
      '<div class="eh-aviso eh-aviso--mal" style="margin-top:2rem"><div>' +
        '<strong>Nadie cobra por invitar.</strong> Ganas honor por la gente que invitas tú, nunca por la ' +
        'que invitaron ellos, y el honor no se cambia por dinero. Si alguien te ofrece una comisión por ' +
        'traer gente en nombre del movimiento, no somos nosotros.</div></div>';

    document.getElementById('ehCopiarInv').addEventListener('click', function () { EH.redes.copiar(mensaje); });
  }

  /* Quien acaba de inscribirse llega con ?bienvenida=1. Es el momento de
     mayor intención de toda la relación con esta persona y no se puede
     desperdiciar en una pantalla de «gracias por registrarte». */
  function pintarBienvenida(yo) {
    var trozos = String(EH.MANUAL.bienvenida || '').split(/\n\s*\n/).map(function (p) { return p.trim(); });
    document.getElementById('ehBienvenida').innerHTML =
      '<h1>Ya estás dentro, ' + EH.escapar(yo.nombre.split(' ')[0]) + '</h1>' +
      '<p class="eh-plomo">' + EH.escapar(trozos.shift()) + '</p>' +
      '<div class="eh-prosa eh-prosa--dos" style="margin-top:2rem">' + trozos.map(function (p) {
        /* Los renglones numerados son una lista; el resto, párrafos. */
        if (/^1\. /.test(p)) {
          return '<ol>' + p.split('\n').map(function (l) { return '<li>' + EH.escapar(l.replace(/^\d+\. /, '')) + '</li>'; }).join('') + '</ol>';
        }
        return '<p>' + EH.escapar(p) + '</p>';
      }).join('') + '</div>';
  }

  /* La ruta de SU país, sacada de la ficha electoral: la primera pregunta de
     cualquiera que entra es «y yo qué hago desde aquí». */
  function pintarPais(yo) {
    var ruta = EH.rutaDe ? EH.rutaDe(yo.nacion) : null;
    if (!ruta || !ruta.local) return;
    document.getElementById('ehSuPais').innerHTML =
      '<div class="eh-su-pais">' + EH.banderas.svg(yo.nacion, 64) + '<div>' +
        '<h2>Desde ' + EH.escapar(ruta.pais) + '</h2>' +
        '<h3>Tu primer paso</h3><div class="eh-pasos">' + EH.pasos(ruta.local.primerPaso || '') + '</div>' +
        '<details class="eh-abre"><summary>Por qué se empieza por ahí</summary><p>' + EH.escapar(ruta.local.porDondeEmpezar || '') + '</p></details>' +
        '<a class="eh-boton eh-boton--p" href="partidos.html#' + EH.escapar(yo.nacion) + '">La ruta completa de ' + EH.escapar(ruta.pais) + '</a>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------------ */
  EH.pagina = function () {
    var yo = EH.datos.sesion();

    EH.pestanas('ehPestanas');
    pintarInvitar();
    EH.redes.guiones(document.getElementById('ehGuiones'));
    document.getElementById('ehNiveles').innerHTML = EH.reputacion.escalera();

    if (!yo) {
      document.getElementById('ehCierre').hidden = false;
      pintarMisiones();
      return;
    }
    if (new URLSearchParams(location.search).get('bienvenida')) pintarBienvenida(yo);
    pintarPais(yo);
    EH.datos.aportes(yo.id).then(function (l) { mias = l; pintarMisiones(); });
  };
})();
