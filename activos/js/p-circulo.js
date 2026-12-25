/* =========================================================================
   CÍRCULO DE EMPRENDEDORES
   =========================================================================
   POR QUÉ LAS PROHIBICIONES VAN ARRIBA Y NO EN LA LETRA PEQUEÑA
   Un apartado que se llama "cómo hacerse rico" es indistinguible, a primera
   vista, de las mil estafas que usan ese mismo título. La única forma de que
   se note la diferencia en los primeros diez segundos es declarar de entrada
   lo que aquí NO se hace. Además, decir "no damos señales de inversión" y
   luego dar una es responsabilidad legal: la declaración obliga y por eso la
   revisión adversarial reescribió la lección del riesgo cambiario.

   POR QUÉ TODA RUTA ENSEÑA SUS TRAMPAS
   Porque el emprendedor con experiencia reconoce al instante si el que
   escribe ha perdido dinero alguna vez. Las trampas son lo que hace creíble
   el resto de la página.
   ========================================================================= */
(function () {
  'use strict';

  /* «Esta semana, tres cosas. (1) Escribe… (2) Produce…» es una lista escrita de
     corrido: aquí se vuelve lista. Si el texto no trae números, sale como venía. */
  function pasos(t) {
    var p = String(t).split(/\s*\((\d)\)\s*/);
    if (p.length < 5) return EH.escapar(t);
    var cola = '', lista = '';
    for (var i = 2; i < p.length; i += 2) {
      var s = p[i];
      if (i === p.length - 1) {
        var m = s.match(/^(.*?[.;])\s+(En paralelo.*|Y .*|Después.*)$/);
        if (m) { s = m[1]; cola = m[2]; }
      }
      lista += '<li>' + EH.escapar(s) + '</li>';
    }
    return EH.escapar(p[0]) + '<ol>' + lista + '</ol>' + (cola ? '<p style="margin:.5rem 0 0">' + EH.escapar(cola) + '</p>' : '');
  }

  function ruta(r) {
    var corte = r.nombre.indexOf(':'), corto = corte > 0 ? r.nombre.slice(0, corte) : r.nombre;
    var resto = corte > 0 ? r.nombre.slice(corte + 1).trim() : '';
    function parte(n, html) { return '<dt>' + n + '</dt><dd>' + html + '</dd>'; }
    return '<li><h3 class="eh-claves__clave">' + EH.escapar(corto) +
      (resto ? '<small>' + EH.escapar(resto.charAt(0).toUpperCase() + resto.slice(1)) + '</small>' : '') + '</h3><div>' +
      '<dl class="eh-apartados">' +
        parte('Para quién es', EH.escapar(r.paraQuien)) +
        parte('Con cuánto se empieza', EH.escapar(r.capitalInicial)) +
        parte('Qué se puede esperar', EH.escapar(r.horizonteIngresos)) +
      '</dl>' +
      '<details class="eh-abre"><summary>Cómo funciona y el primer paso</summary>' +
        '<dl class="eh-apartados" style="margin-top:.8rem">' +
          parte('Cómo funciona', EH.escapar(r.comoFunciona)) +
          parte('El primer paso', pasos(r.primerPaso)) +
        '</dl></details>' +
      '<details class="eh-abre"><summary>Cómo se pierde dinero en esta ruta</summary><ul>' +
        (r.trampas || []).map(function (t) { return '<li>' + EH.escapar(t) + '</li>'; }).join('') +
      '</ul></details></div></li>';
  }

  /* La primera frase es el compromiso; lo que sigue, el porqué. */
  function compromiso(p) {
    var m = String(p).match(/^(.+?\.)\s+(.*)$/);
    return '<li><b>' + EH.escapar(m ? m[1] : p) + '</b>' + (m ? EH.escapar(m[2]) : '') + '</li>';
  }

  EH.pagina = function () {
    var C = EH.CIRCULO;

    /* El manifiesto del Círculo viene de corrido. La primera frase es la
       entradilla; el resto se parte donde cambia de asunto. */
    var m = C.manifiestoEconomico.match(/^(.+?\.)\s+([\s\S]*)$/);
    document.getElementById('ehEntradilla').textContent = m[1];
    document.getElementById('ehManifiesto').innerHTML = m[2]
      .split(/\s+(?=Lo que falta no es talento|Ahora la advertencia|Si algo de lo que leas)/)
      .map(function (p) { return '<p>' + EH.escapar(p) + '</p>'; }).join('');

    /* --- lo que el Círculo no hace, publicado como compromiso --- */
    document.getElementById('ehProhibiciones').innerHTML = (C.prohibiciones || []).map(compromiso).join('');

    document.getElementById('ehRutas').innerHTML = (C.rutas || []).map(ruta).join('');

    document.getElementById('ehLecciones').innerHTML = (C.lecciones || []).map(function (l) {
      return '<div><dt>' + EH.escapar(l.titulo) + '</dt><dd>' + EH.escapar(l.cuerpo) + '</dd></div>';
    }).join('');

    document.getElementById('ehCasos').innerHTML = (C.casosReales || []).map(function (c) {
      return '<li><h3 class="eh-claves__clave">' + EH.escapar(c.empresa) + '<small>' + EH.escapar(c.pais) + '</small></h3>' +
        '<div><p>' + EH.escapar(c.leccion) + '</p><p class="eh-claves__fuente">' + EH.escapar(c.dato) + '</p></div></li>';
    }).join('');

    /* --- pestañas --- */
    EH.pestanas('ehPestanas');

    /* --- la puerta del Círculo ---
       Se dice el grado que hace falta y cuánto le falta a quien mira. Un
       "contenido exclusivo para miembros" sin decir cómo se llega es una
       pared; decir "te faltan 210 puntos" es una escalera. */
    var yo = EH.datos.sesion();
    var caja = document.getElementById('ehAccion');
    var UMBRAL = 3;

    if (!yo) {
      caja.innerHTML = '<a class="eh-boton eh-boton--fuerte eh-boton--g" href="inscripcion.html">' +
        'Inscribirme en el movimiento</a>';
      return;
    }

    var g = EH.reputacion.grado(yo.honor);
    if (g.nivel >= UMBRAL) {
      caja.innerHTML = '<a class="eh-boton eh-boton--fuerte eh-boton--g" href="chat.html?sala=circulo">' +
        'Entrar a la sala del Círculo</a>';
    } else {
      var faltan = EH.reputacion.GRADOS[UMBRAL - 1].desde - (yo.honor || 0);
      caja.innerHTML =
        '<p style="margin-bottom:1rem">Eres <b>' + EH.escapar(g.nombre) +
        '</b> con ' + EH.numero(yo.honor) + ' de honor. Te faltan <b class="eh-realce">' +
        EH.numero(faltan) + '</b> para llegar a Portavoz y entrar a la sala.</p>' +
        '<div class="eh-barra" style="max-width:340px;margin:0 0 1.2rem"><i style="width:' +
        Math.min(100, Math.round((yo.honor / EH.reputacion.GRADOS[UMBRAL - 1].desde) * 100)) + '%"></i></div>' +
        '<a class="eh-boton eh-boton--fuerte" href="misiones.html">Ver mis misiones</a>';
    }
  };
})();
