/* =========================================================================
   SALA DE HONOR Y GLORIA
   =========================================================================
   TRES DECISIONES QUE NO SON ESTÉTICAS

   1. EL DESCARGO VA EN CADA FICHA DE PERSONA VIVA, no en un pie de página.
      Ninguna de estas personas ha dado su consentimiento, ninguna pertenece
      al movimiento y ninguna lo respalda. Si eso solo se dice una vez arriba,
      la captura de pantalla que circula por WhatsApp no lo lleva.

   2. LA MEDALLA SIEMPRE DICE QUIÉN LA DA. Mezclar una distinción inventada
      por este movimiento con un Grammy o un Cervantes, sin distinguirlas,
      sería hacerla pasar por lo que no es.

   3. LOS VÍDEOS NO SE CARGAN SOLOS. Un iframe de YouTube que arranca al abrir
      la página le cuenta a Google quién visita un sitio de afiliación
      política. Aquí hace falta un clic, y se carga desde youtube-nocookie.
      Y no hay ni un identificador de vídeo inventado: donde no hay uno
      confirmado, hay un botón de búsqueda, que es la verdad.
   ========================================================================= */
(function () {
  'use strict';

  var modal, caja;

  var CATEGORIAS = {
    armas: 'Valor', letras: 'Letras', ciencia: 'Ciencia', derecho: 'Derecho',
    arte: 'Arte', exploracion: 'Exploración', pensamiento: 'Pensamiento', libertad: 'Libertad',
    musica: 'Música', divulgacion: 'Divulgación', academia: 'Academia', cine: 'Cine',
    deporte: 'Deporte', empresa: 'Empresa', periodismo: 'Periodismo'
  };

  function indiceMedalla(id) {
    for (var i = 0; i < EH.MEDALLAS.length; i++) if (EH.MEDALLAS[i].id === id) return i;
    return 0;
  }

  function lugar(f) {
    return '<span class="eh-honrado__lugar">' + EH.banderas.svg(f.nacion, 18) + ' ' +
      EH.escapar(EH.nombreNacion(f.nacion) || '') + '</span>';
  }

  /* ------------------------------------------------------------------
     LA GALERÍA
     ------------------------------------------------------------------ */
  function tarjeta(f) {
    var m = EH.medalla(f.medalla);
    return '<button type="button" class="eh-honrado" data-honrado="' + EH.escapar(f.id) + '">' +
      (m ? EH.medallas.dibujar(m, 62, indiceMedalla(f.medalla)) : '<span></span>') +
      '<span><span class="eh-honrado__nombre">' + EH.escapar(f.nombre) + '</span>' +
      (f.anios ? '<span class="eh-honrado__anos">' + EH.escapar(String(f.anios).replace('-', ' a ')) + '</span>' : '') +
      '<span class="eh-honrado__oficio">' + EH.escapar(f.oficio) + '</span>' + lugar(f) + '</span></button>';
  }

  /* ------------------------------------------------------------------
     FICHA COMPLETA
     ------------------------------------------------------------------ */
  function ficha(f, vivo) {
    var m = EH.medalla(f.medalla);
    var cabecera =
      '<button class="eh-mapa__cerrar" type="button" id="ehCerrar" aria-label="Cerrar">×</button>' +
      '<div class="eh-fila" style="gap:1.2rem;align-items:flex-start;flex-wrap:nowrap;padding-right:2rem">' +
        (m ? EH.medallas.dibujar(m, 76, indiceMedalla(f.medalla)) : '') +
        '<div style="min-width:0;flex:1">' +
          '<h2 id="ehModalTitulo" style="margin:0 0 .3rem">' + EH.escapar(f.nombre) + '</h2>' +
          '<p class="eh-suave" style="margin:0 0 .4rem">' +
            EH.escapar(vivo ? f.oficio : (f.nombreCompleto + ', ' + String(f.anios).replace('-', ' a '))) + '</p>' +
          lugar(f) +
        '</div>' +
      '</div>';

    if (!vivo) {
      return cabecera +
        (f.batalla ? '<p style="margin:1.4rem 0 0"><a class="eh-boton eh-boton--fuerte" href="batallas.html#' + f.batalla + '">Ver la película de su batalla</a></p>' : '') +
        '<h3 style="margin-top:1.6rem">La escena</h3>' +
        '<p class="eh-suave">' + EH.escapar(f.gesta) + '</p>' +

        (f.fraseVerificable
          ? '<p class="eh-consigna">«' + EH.escapar(f.fraseVerificable) + '»</p>' : '') +

        '<h3>Quién fue</h3>' +
        '<p class="eh-suave">' + EH.escapar(f.biografia) + '</p>' +

        '<h3>Qué le dio a la Hispanidad</h3>' +
        '<p class="eh-suave">' + EH.escapar(f.porQueImporta) + '</p>' +

        (f.controversia
          ? '<div class="eh-aviso"><div>' +
            '<strong>Lo que también hay que decir.</strong> ' + EH.escapar(f.controversia) +
            '</div></div>'
          : '') +

        ((f.tambienReclamadoPor || []).length
          ? '<div class="eh-aviso eh-aviso--bien"><div>' +
            '<strong>Lo reclaman varias naciones.</strong> ' +
            EH.escapar(f.tambienReclamadoPor.map(EH.nombreNacion).join(', ')) +
            '. Eso, que en otros sitios es una pelea, aquí es exactamente el argumento.' +
            '</div></div>'
          : '') +

        (m ? '<div class="eh-tarjeta__pie">' + EH.medallas.conNombre(m, indiceMedalla(f.medalla)) +
          '<p style="margin:.7rem 0 0">' + EH.escapar(m.porQue) + '</p></div>' : '');
    }

    /* --- persona viva --- */
    var busqueda = f.busquedaSugerida
      ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(f.busquedaSugerida)
      : null;

    return cabecera +

      /* El descargo va aquí arriba, antes que el elogio. Es lo primero que
         tiene que leer quien llegue, incluida la propia persona honrada. */
      '<div class="eh-aviso eh-aviso--info" style="margin-top:1.2rem">' +
        '<div>' +
        '<strong>' + EH.escapar(f.nombre) + ' no pertenece a este movimiento ni lo respalda.</strong> ' +
        'No ha dado su consentimiento para aparecer aquí y probablemente no sabe que esta página ' +
        'existe. Lo que se honra es su obra pública. Si quiere que retiremos esta ficha, la ' +
        'retiramos en 48 horas, sin discutir y sin pedir explicaciones.' +
        '</div></div>' +

      '<h3 style="margin-top:1.4rem">Su obra</h3>' +
      '<p class="eh-suave">' + EH.escapar(f.obra) + '</p>' +

      '<h3>Por qué está en esta sala</h3>' +
      '<p class="eh-suave">' + EH.escapar(f.porQueEstaAqui) + '</p>' +

      (f.citaVerificable
        ? '<p class="eh-consigna">«' + EH.escapar(f.citaVerificable) + '»</p>' +
          '<p class="eh-tenue" style="margin-top:-.8rem">' + EH.escapar(f.dondeLoDijo) +
          (f.citaPendienteDeVerificar
            ? ' <b>Pendiente de contrastar en fuente primaria.</b>'
            : '') + '</p>'
        : '<p class="eh-tenue">No publicamos ninguna cita suya porque no hemos podido ' +
          'contrastar el texto exacto en una fuente primaria. Preferimos describir su obra, ' +
          'que sí es comprobable, antes que ponerle en la boca una frase aproximada.</p>') +

      (f.matiz
        ? '<div class="eh-aviso"><div>' +
          '<strong>El matiz.</strong> ' + EH.escapar(f.matiz) + '</div></div>'
        : '') +

      (busqueda
        ? '<h3 style="margin-top:1.4rem">Ver y escuchar</h3>' +
          (f.canal ? '<p class="eh-tenue">Canal: ' + EH.escapar(f.canal) +
            (f.plataforma ? ', en ' + EH.escapar(f.plataforma) : '') + '</p>' : '') +
          '<div id="ehVideo" data-busqueda="' + EH.escapar(f.busquedaSugerida) + '"></div>' +
          '<a class="eh-boton eh-boton--p" href="' + busqueda + '" target="_blank" ' +
            'rel="noopener noreferrer">Buscarlo en YouTube</a>' +
          '<p class="eh-tenue" style="margin-top:.6rem">No incrustamos vídeos automáticamente: ' +
            'un reproductor que carga solo le cuenta a Google quién visita un sitio político. ' +
            'Y no inventamos enlaces: esta búsqueda es la que lleva a su material.</p>'
        : '') +

      (m ? '<div class="eh-tarjeta__pie">' + EH.medallas.conNombre(m, indiceMedalla(f.medalla)) +
        '<p style="margin:.7rem 0 0">' + EH.escapar(m.porQue) + '</p></div>' : '');
  }

  var origen = null;

  function abrir(id) {
    var r = EH.honrado(id);
    if (!r) return;
    origen = document.activeElement;
    caja.innerHTML = ficha(r.f, r.vivo);
    caja.setAttribute('aria-labelledby', 'ehModalTitulo');
    modal.classList.add('on');
    document.body.style.overflow = 'hidden';
    caja.scrollTop = 0;
    caja.setAttribute('tabindex', '-1');
    caja.focus();
    document.getElementById('ehCerrar').addEventListener('click', cerrar);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  function cerrar() {
    if (!modal.classList.contains('on')) return;
    modal.classList.remove('on');
    document.body.style.overflow = '';
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    if (origen && origen.focus) origen.focus();
  }

  function enganchar() {
    document.querySelectorAll('[data-honrado]').forEach(function (el) {
      el.addEventListener('click', function () { abrir(el.getAttribute('data-honrado')); });
    });
  }

  /* ------------------------------------------------------------------ */
  EH.pagina = function () {
    modal = document.getElementById('ehModal');
    caja = document.getElementById('ehModalCaja');

    /* La introducción empieza con dos frases de bienvenida y sigue con el
       argumento. Las dos primeras van arriba; el argumento, después de haber
       visto la galería, que es cuando interesa. */
    var intro = String(EH.SALA.introduccion || '').split(/\n\s*\n/).map(function (p) { return p.trim(); });
    document.getElementById('ehEntradilla').textContent = intro[0] || '';
    document.getElementById('ehIntro').innerHTML = intro.slice(1).map(function (p) {
      return '<p>' + EH.escapar(p) + '</p>';
    }).join('');

    /* El descargo habla de personas vivas que «figuran en esta sala». Mientras no
       haya ninguna, decirlo sería falso: solo sale cuando la haya. */
    var descargo = document.getElementById('ehDescargo');
    if (EH.VIVOS_PUBLICOS.length) {
      descargo.innerHTML = '<strong>Antes de mirar esta galería.</strong> ' + EH.escapar(EH.SALA.textoDescargo || '');
    } else {
      descargo.parentNode.style.display = 'none';
    }

    /* --- medallas --- */
    document.getElementById('ehMedallas').innerHTML = EH.MEDALLAS.map(function (m, i) {
      return '<div>' + EH.medallas.dibujar(m, 92, i) + '<div>' +
        '<h3>' + EH.escapar(m.nombre) + '</h3>' +
        '<p>' + EH.escapar(m.porQue) + '</p>' +
        '<details class="eh-abre"><summary>Cómo se concede</summary><p>' + EH.escapar(m.criterio) + '</p></details>' +
        '</div></div>';
    }).join('');

    /* --- históricos, con filtro por categoría --- */
    var cats = {};
    EH.HISTORICOS.forEach(function (f) { cats[f.categoria] = (cats[f.categoria] || 0) + 1; });
    var claves = ['todas'].concat(Object.keys(cats));

    document.getElementById('ehFiltrosH').innerHTML = claves.map(function (k, i) {
      return '<button class="eh-boton eh-boton--p' + (i === 0 ? ' eh-boton--fuerte' : ' eh-boton--fantasma') +
        '" type="button" data-cat="' + EH.escapar(k) + '">' +
        EH.escapar(k === 'todas' ? 'Las ' + EH.HISTORICOS.length : (CATEGORIAS[k] || k)) + '</button>';
    }).join('');

    function pintarH(cat) {
      var lista = cat === 'todas' ? EH.HISTORICOS
        : EH.HISTORICOS.filter(function (f) { return f.categoria === cat; });
      document.getElementById('ehHistoricos').innerHTML = lista.map(tarjeta).join('');
      enganchar();
    }

    document.querySelectorAll('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-cat]').forEach(function (o) {
          o.classList.remove('eh-boton--fuerte'); o.classList.add('eh-boton--fantasma');
        });
        b.classList.add('eh-boton--fuerte'); b.classList.remove('eh-boton--fantasma');
        pintarH(b.getAttribute('data-cat'));
      });
    });
    pintarH('todas');

    /* --- vivos ---
       Hoy no se publica ninguna: nadie ha dado su consentimiento por escrito
       para aparecer en la galería de un movimiento político.

       Se podría haber dejado el apartado vacío y en silencio. Se hace lo
       contrario: se explica por qué está vacío y qué hace falta para llenarlo.
       Un movimiento que cuenta lo que NO publicó y por qué es exactamente el
       que resulta creíble cuando publica algo. */
    if (EH.VIVOS_PUBLICOS.length) {
      document.getElementById('ehVivos').innerHTML = '<div class="eh-honrados">' + EH.VIVOS_PUBLICOS.map(tarjeta).join('') + '</div>';
    } else {
      document.getElementById('ehVivos').innerHTML =
        '<div>' +
        '<h2>Todavía no hay nadie vivo en esta sala, y es a propósito</h2>' +
        '<div class="eh-prosa">' +
          '<p>Escribimos catorce fichas de artistas, divulgadores y académicos que hoy hablan de ' +
          'la lengua y de la unión hispana. No se publica ninguna.</p>' +
          '<p>La razón es sencilla: <b>ninguna de esas personas nos ha dado permiso</b>. Colgar ' +
          'el retrato de alguien vivo junto a una medalla inventada por nosotros afirma, sin ' +
          'decirlo, que esa persona está con nosotros. Y varias de ellas, con toda la razón, no ' +
          'querrían estarlo. Además, al contrastar los datos aparecieron premios mal atribuidos ' +
          'y récords que no pudimos confirmar en la fuente oficial.</p>' +
          '<p>Honrar a alguien contra su voluntad, o con datos que no se sostienen, no es ' +
          'honrarlo. Así que la sala se queda con quienes ya no están, que sí se pueden contar ' +
          'enteros, y esta pared espera.</p>' +
        '</div>' +
        '<h3 style="margin-top:1.8rem">Qué hace falta para que alguien vivo entre aquí</h3>' +
        '<ul class="eh-compromisos" style="margin-top:.8rem">' +
          (EH.SALA_CONDICIONES || []).map(function (c) {
            return '<li>' + EH.escapar(c) + '</li>';
          }).join('') +
        '</ul>' +
        '<p class="eh-suave" style="margin-top:1.4rem;max-width:72ch">Si eres una de esas personas, o quieres proponer a alguien ' +
        'que sí quiera estar, ' +
        (EH.CONFIG.correo ? 'escribe a <b>' + EH.escapar(EH.CONFIG.correo) + '</b>.'
          : 'el correo de contacto se publicará en cuanto exista.') + '</p>' +
        '</div>';
    }

    /* --- reglas de la sala --- */
    document.getElementById('ehReglas').innerHTML =
      '<div>' +
        '<h2>Cómo funciona esta sala</h2>' +
        '<ul class="eh-compromisos">' +
          (EH.SALA.reglasDeHonor || []).map(function (r) {
            return '<li>' + EH.escapar(r) + '</li>';
          }).join('') +
        '</ul>' +
      '</div>' +
      '<div style="margin-top:2.4rem;max-width:72ch">' +
        '<h3>Pedir que retiremos una ficha</h3>' +
        '<p class="eh-suave">' +
          'Si apareces en esta sala y no quieres, escríbenos y la retiramos en <b>48 horas</b>, ' +
          'sin discutir y sin pedirte explicaciones. Lo mismo vale para tu representante. ' +
          'Honrar a alguien contra su voluntad no es honrarlo.' +
        '</p>' +
        '<p class="eh-suave">' +
          (EH.CONFIG.correo
            ? 'Escribe a <b>' + EH.escapar(EH.CONFIG.correo) + '</b>.'
            : 'El correo de contacto todavía no está publicado. Hasta que lo esté, esta sala ' +
              'no debería difundirse fuera del movimiento: un compromiso de retirada sin una ' +
              'dirección donde reclamarlo no vale nada.') +
        '</p>' +
      '</div>';

    modal.addEventListener('click', function (e) { if (e.target === modal) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

    EH.pestanas('ehPestanas');

    var h = location.hash.replace('#', '');
    if (h && EH.honrado(h)) abrir(h);
  };
})();
