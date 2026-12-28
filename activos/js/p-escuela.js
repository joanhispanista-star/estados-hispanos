/* =========================================================================
   LA ESCUELA
   =========================================================================
   POR QUÉ LA EXPLICACIÓN SALE SIEMPRE, ACIERTES O FALLES
   Porque es donde se aprende. Un cuestionario que solo dice «correcto» no
   enseña nada: enseña a adivinar. Aquí, respondas lo que respondas, aparece
   por qué es esa y de qué ficha de la plataforma sale el dato.

   POR QUÉ NO SE PUEDE REPETIR LA MISMA PREGUNTA PARA SUMAR HONOR
   Porque el honor mide aporte, no insistencia. Cada pregunta cuenta una sola
   vez en la vida y el progreso se guarda por miembro. Sin eso, el camino
   óptimo sería acertar la misma pregunta cien veces, que es exactamente lo
   contrario de aprender.

   POR QUÉ EL PROGRESO VIVE EN ESTE NAVEGADOR Y NO EN EL LIBRO MAYOR
   El honor sí entra en el libro mayor, que es inmutable y auditable. Pero
   «qué preguntas ha contestado cada uno» es un detalle de estudio, no un
   aporte: guardarlo en el libro lo llenaría de ruido. La pantalla lo dice.
   ========================================================================= */
(function () {
  'use strict';

  var CLAVE = 'eh_escuela_v1';
  var POR_RONDA = 10;     // preguntas por ronda
  var PARA_APROBAR = 8;   // aciertos que dan honor

  var ronda = [], indice = 0, aciertos = 0, respondida = false;

  /* ------------------------------------------------------------------
     PROGRESO
     ------------------------------------------------------------------ */
  function miClave() {
    var yo = EH.datos.sesion();
    return CLAVE + ':' + (yo ? yo.id : 'invitado');
  }

  function leerProgreso() {
    try {
      return JSON.parse(localStorage.getItem(miClave()) || 'null') ||
        { leidas: [], acertadas: [], falladas: [], rondas: 0 };
    } catch (e) {
      return { leidas: [], acertadas: [], falladas: [], rondas: 0 };
    }
  }

  function guardarProgreso(p) {
    try { localStorage.setItem(miClave(), JSON.stringify(p)); } catch (e) { }
  }

  function pintarProgreso() {
    var p = leerProgreso();
    var E = EH.ESCUELA;
    function cuenta(nombre, van, total, nota) {
      return '<div><dt>' + nombre + '<span>' + van + ' de ' + total + '</span></dt>' +
        '<dd><div class="eh-barra"><i style="width:' + Math.round((van / total) * 100) + '%"></i></div>' + nota + '</dd></div>';
    }
    document.getElementById('ehProgreso').innerHTML =
      cuenta('Lecciones leídas', p.leidas.length, E.lecciones.length, '') +
      cuenta('Preguntas acertadas', p.acertadas.length, E.preguntas.length,
        p.falladas.length ? p.falladas.length + (p.falladas.length === 1 ? ' fallada: saldrá' : ' falladas: saldrán') + ' primero la próxima vez.' : '');
  }

  /* ------------------------------------------------------------------
     LECCIONES
     ------------------------------------------------------------------ */
  function pintarLecciones() {
    var p = leerProgreso();
    var E = EH.ESCUELA;

    document.getElementById('ehLecciones').innerHTML = E.lecciones.map(function (L) {
      var leida = p.leidas.indexOf(L.orden) >= 0;
      return '<details' + (leida ? ' class="hecha"' : '') + ' id="leccion-' + L.orden + '">' +
        '<summary><i>' + L.orden + '</i><b>' + EH.escapar(L.titulo) + '</b>' +
          '<small>' + (leida ? 'Leída' : L.minutos + ' minutos') + '</small>' +
          '<span>' + EH.escapar(L.gancho) + '</span></summary>' +
        '<div><div class="eh-prosa">' +
            String(L.cuerpo).split(/\n\s*\n/).map(function (x) {
              return '<p>' + EH.escapar(x.trim()) + '</p>';
            }).join('') +
          '</div>' +
          '<p class="eh-lecciones__llevas">' + EH.escapar(L.loQueTeLlevas) + '</p>' +
          (L.batalla ? '<p><a href="batallas.html#' + L.batalla + '">Ver la película de la batalla</a></p>' : '') +
          (leida ? '' : '<button class="eh-boton eh-boton--fuerte" type="button" data-leida="' + L.orden + '">Ya la leí</button>') +
          '<p class="eh-lecciones__fuente">De dónde sale: ' + EH.escapar(L.fuenteEnLaPlataforma) + '.</p>' +
        '</div></details>';
    }).join('');

    document.querySelectorAll('[data-leida]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var n = Number(b.getAttribute('data-leida'));
        var p = leerProgreso();
        if (p.leidas.indexOf(n) < 0) p.leidas.push(n);
        guardarProgreso(p);
        if (EH.datos.sesion()) {
          EH.datos.registrarAporte('mision', 'leccion:' + n, 'Leyó la lección ' + n)
            .catch(function () { /* tope diario: no se molesta a quien estudia */ });
        }
        pintarLecciones();
        pintarProgreso();
        EH.aviso('Lección leída');
        /* Al redibujar se pierde el foco: se deja en la siguiente, que es a
           donde va quien acaba de terminar una. */
        var sigue = document.querySelector('#leccion-' + (n + 1) + ' summary') || document.querySelector('#leccion-' + n + ' summary');
        if (sigue) sigue.focus();
      });
    });
  }

  /* ------------------------------------------------------------------
     EXAMEN
     ------------------------------------------------------------------ */
  function barajar(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function nuevaRonda() {
    var p = leerProgreso();
    var E = EH.ESCUELA;
    /* Primero las falladas y las que nunca se han visto: repetir las que ya
       se dominan no enseña, solo entretiene. */
    var pendientes = E.preguntas.filter(function (q) { return p.acertadas.indexOf(q.id) < 0; });
    if (!pendientes.length) pendientes = E.preguntas;
    ronda = barajar(pendientes).slice(0, POR_RONDA);
    indice = 0; aciertos = 0; respondida = false;
    pintarPregunta();
  }

  function pintarPregunta() {
    var caja = document.getElementById('ehExamen');

    if (indice >= ronda.length) {
      var aprobado = aciertos >= PARA_APROBAR;
      var p = leerProgreso();
      p.rondas = (p.rondas || 0) + 1;
      guardarProgreso(p);

      caja.innerHTML =
        '<p class="eh-examen__nota">' + aciertos + ' de ' + ronda.length + '</p>' +
        '<p class="eh-plomo" style="margin-bottom:1.6rem">' +
          (aprobado
            ? 'Eso es saber de qué se habla. Con esto se puede dar un debate sin consignas.'
            : 'Vuelve a las lecciones y repite. Las que fallaste salen primero la próxima vez.') +
        '</p>' +
        '<div class="eh-fila">' +
          '<button class="eh-boton eh-boton--fuerte" type="button" id="ehOtra">Otra ronda</button>' +
          '<button class="eh-boton" type="button" id="ehALecciones">Ir a las lecciones</button>' +
        '</div>';

      document.getElementById('ehOtra').addEventListener('click', nuevaRonda);
      document.getElementById('ehALecciones').addEventListener('click', function () {
        document.querySelector('[data-h="lecciones"]').click();
      });

      if (aprobado && EH.datos.sesion()) {
        EH.datos.registrarAporte('mision', 'examen', aciertos + ' de ' + ronda.length + ' en el examen')
          .catch(function () { });
      }
      pintarProgreso();
      return;
    }

    var q = ronda[indice];
    var DIF = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' };

    caja.innerHTML =
      '<p class="eh-examen__va"><span>Pregunta ' + (indice + 1) + ' de ' + ronda.length + '</span>' +
        '<span>' + EH.escapar(DIF[q.dificultad] || q.dificultad) + '</span></p>' +
      '<div class="eh-barra"><i style="width:' + Math.round((indice / ronda.length) * 100) + '%"></i></div>' +
      '<h3>' + EH.escapar(q.pregunta) + '</h3>' +
      '<ul class="eh-opciones">' + q.opciones.map(function (o, i) {
        return '<li><button class="eh-opcion" type="button" data-op="' + i + '"><b>' + 'ABCD'.charAt(i) + '</b><span>' +
          EH.escapar(o) + '</span></button></li>';
      }).join('') + '</ul>' +
      '<div id="ehExplicacion" aria-live="polite"></div>';

    respondida = false;
    document.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () { responder(Number(b.getAttribute('data-op'))); });
    });
  }

  function responder(elegida) {
    if (respondida) return;
    respondida = true;

    var q = ronda[indice];
    var bien = elegida === q.correcta;
    if (bien) aciertos++;

    var p = leerProgreso();
    if (bien) {
      if (p.acertadas.indexOf(q.id) < 0) p.acertadas.push(q.id);
      p.falladas = p.falladas.filter(function (x) { return x !== q.id; });
    } else if (p.falladas.indexOf(q.id) < 0) {
      p.falladas.push(q.id);
    }
    guardarProgreso(p);

    document.querySelectorAll('[data-op]').forEach(function (b) {
      var i = Number(b.getAttribute('data-op'));
      b.disabled = true;
      b.classList.add(i === q.correcta ? 'es-bien' : i === elegida ? 'es-mal' : 'es-otra');
    });

    /* La explicación sale siempre, se acierte o se falle. Es donde se aprende;
       un cuestionario que solo dice «correcto» enseña a adivinar. */
    document.getElementById('ehExplicacion').innerHTML =
      '<div class="eh-aviso ' + (bien ? 'eh-aviso--bien' : 'eh-aviso--mal') + '" style="margin-top:1.2rem"><div>' +
        '<strong>' + (bien ? 'Correcto.' : 'No era esa.') + '</strong> ' + EH.escapar(q.explicacion) +
        '<br><small>De dónde sale: ' + EH.escapar(q.fuente) + '.</small></div></div>' +
      '<button class="eh-boton eh-boton--fuerte" type="button" id="ehSiguiente">' +
        (indice + 1 >= ronda.length ? 'Ver el resultado' : 'Siguiente') + '</button>';
    document.getElementById('ehSiguiente').focus({ preventScroll: true });

    document.getElementById('ehSiguiente').addEventListener('click', function () {
      indice++;
      pintarPregunta();
    });
  }

  /* ------------------------------------------------------------------
     RETOS
     ------------------------------------------------------------------ */
  function pintarRetos() {
    document.getElementById('ehRetos').innerHTML =
      '<p class="eh-plomo" style="margin-bottom:1.6rem">No son preguntas: son cosas que hacer. Aquí nadie ' +
      'te vigila, y cada una dice cómo te corriges.</p>' +
      '<ol class="eh-claves">' + (EH.ESCUELA.retos || []).map(function (r) {
        return '<li><div class="eh-claves__clave">' + EH.escapar(r.titulo) + '</div>' +
          '<div><p>' + EH.escapar(r.queHacer) + '</p>' +
            '<details class="eh-abre"><summary>Qué enseña</summary><p>' + EH.escapar(r.queEnsena) + '</p></details>' +
            '<p class="eh-claves__fuente">' + EH.escapar(r.comoSeComprueba) + '</p></div></li>';
      }).join('') + '</ol>';
  }

  /* ------------------------------------------------------------------ */
  EH.pagina = function () {
    document.getElementById('ehIntro').textContent = EH.ESCUELA.introduccion || '';

    pintarProgreso();
    pintarLecciones();
    pintarRetos();
    nuevaRonda();

    EH.pestanas('ehPestanas');
  };
})();
