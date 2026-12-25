/* =========================================================================
   NOTICIAS
   =========================================================================
   Lo que aquí se trajo de Prisma, y por qué:

   1. EL TITULAR ES LITERAL. No se resume ni se reescribe. Cada noticia es lo
      que el medio escribió, con su nombre, su país y desde dónde mira. Lo
      único propio de esta página son las etiquetas y los rótulos.
   2. NADIE ELIGE A DEDO. El orden «lo que más medios cuentan» sale de contar
      medios × países × posiciones del espectro, con más peso a lo reciente.
      Mismos titulares, misma página.
   3. EL SESGO Y EL DUEÑO, A LA VISTA. No para descalificar a nadie: para que
      el lector sepa quién le habla.

   Y lo que es de aquí: el filtro. Esta página no enseña «las noticias»,
   enseña las que tocan los temas del movimiento, y lo dice. Las reglas están
   debajo, enteras, para que cualquiera vea qué se queda fuera.
   ========================================================================= */
(function () {
  'use strict';

  var DATOS = null;
  var tema = 'todas', orden = 'ultimo', pais = '', disputa = '';
  var MUESTRA = 40, visibles = MUESTRA;

  function temasDelFiltro() {
    return (EH.NOTICIAS_FILTRO && EH.NOTICIAS_FILTRO.temas) || [];
  }
  function nombreTema(id) {
    var n = id;
    temasDelFiltro().forEach(function (t) { if (t.id === id) n = t.nombre; });
    return n;
  }

  /* Lo que llega en la dirección: noticias.html#disputa=gibraltar o
     #tema=lengua. Es por donde entra quien viene del mapa. */
  function leerDireccion() {
    var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    var m = /^disputa=([a-z0-9-]+)$/.exec(h);
    if (m) { disputa = m[1]; tema = 'causas'; return; }
    m = /^tema=([a-z]+)$/.exec(h);
    if (m && temasDelFiltro().some(function (t) { return t.id === m[1]; })) tema = m[1];
  }

  function filtradas() {
    var lista = DATOS.historias.filter(function (h) {
      if (tema !== 'todas' && h.te.indexOf(tema) < 0) return false;
      if (disputa && h.d !== disputa) return false;
      if (pais && !h.items.some(function (a) { return (DATOS.medios[a.m] || {}).p === pais; })) return false;
      return true;
    });
    if (orden === 'contado') {
      return lista.slice().sort(function (a, b) { return b.p - a.p || b.t - a.t; });
    }
    /* «Lo último primero», pero nunca más de dos seguidas del mismo medio.
       Hay feeds que sellan todas sus notas con la hora en que se generan, y
       sin esto la cabeza de la página sería de un solo medio. La regla es
       fija y no mira el contenido: la que se salta espera su turno, no
       desaparece. */
    var salida = [], espera = lista.slice();
    while (espera.length) {
      var k = 0;
      if (salida.length >= 2) {
        var m1 = salida[salida.length - 1].items[0].m, m2 = salida[salida.length - 2].items[0].m;
        if (m1 === m2) {
          for (var i = 0; i < espera.length; i++) { if (espera[i].items[0].m !== m1) { k = i; break; } }
        }
      }
      salida.push(espera.splice(k, 1)[0]);
    }
    return salida;
  }

  /* ---------- el estado: cuántos, de cuándo y de dónde sale ---------- */
  function pintarEstado() {
    var c = DATOS.conteo, caja = document.getElementById('ehNoticiasEstado');
    var paises = {};
    DATOS.historias.forEach(function (h) {
      h.items.forEach(function (a) { var m = DATOS.medios[a.m]; if (m && m.p && m.p !== 'internacional') paises[m.p] = 1; });
    });
    var generado = Date.parse(DATOS.generado);
    var dias = (Date.now() - generado) / 86400000;
    var html = '<p class="eh-noticias__resumen">Hoy, <strong>' + c.titulares + ' titulares</strong> de ' +
      Object.keys(mediosConTitular()).length + ' medios de ' + Object.keys(paises).length +
      ' países. ' + (DATOS.origen === 'robot' ? 'Actualizado ' : 'Recogidos ') +
      EH.escapar(EH.noticias.hace(generado)) + '. Se guardan ' + DATOS.ventanaDias + ' días.</p>';
    if (dias > 2) html = html.replace('Hoy, <strong>', '<strong>');
    /* Si la instantánea es vieja, se dice. Una página de noticias que enseña
       titulares de hace una semana sin avisar está mintiendo por omisión. */
    if (dias > 2) {
      html += '<div class="eh-aviso"><div><strong>Estas noticias tienen ' +
        Math.round(dias) + ' días.</strong> ' +
        (location.protocol === 'file:'
          ? 'Has abierto la copia del computador, que no se actualiza sola.'
          : 'Todavía no han llegado otras más nuevas.') + '</div></div>';
    }
    caja.innerHTML = html;
  }
  function mediosConTitular() {
    var u = {};
    DATOS.historias.forEach(function (h) { h.items.forEach(function (a) { u[a.m] = 1; }); });
    return u;
  }

  /* ---------- pestañas de tema y mandos ---------- */
  function pintarTemas() {
    var cuenta = { todas: DATOS.historias.length };
    DATOS.historias.forEach(function (h) { h.te.forEach(function (t) { cuenta[t] = (cuenta[t] || 0) + 1; }); });
    var botones = [{ id: 'todas', nombre: 'Todas' }].concat(temasDelFiltro());
    document.getElementById('ehNoticiasTemas').innerHTML = botones.map(function (t) {
      return '<button type="button" data-tema="' + t.id + '"' + (t.id === tema ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' +
        EH.escapar(t.nombre) + ' <span class="eh-tenue">' + (cuenta[t.id] || 0) + '</span></button>';
    }).join('');
  }

  function pintarMandos() {
    var paises = {};
    DATOS.historias.forEach(function (h) {
      h.items.forEach(function (a) { var m = DATOS.medios[a.m]; if (m && m.p) paises[m.p] = (paises[m.p] || 0) + 1; });
    });
    var opciones = Object.keys(paises).map(function (id) {
      var n = EH.noticias.nacionDe(id);
      return { id: id, nombre: id === 'internacional' ? 'Internacionales' : id === 'estados-unidos-hispano' ? 'Hispanos de EE. UU.' : (n ? n.nombre : id) };
    }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });

    var caja = document.getElementById('ehNoticiasMandos');
    caja.innerHTML =
      '<label>Orden <select id="ehNotOrden" aria-label="Orden de las noticias">' +
        '<option value="ultimo">lo último primero</option>' +
        '<option value="contado">lo que más medios cuentan</option></select></label>' +
      '<label>Medios de <select id="ehNotPais" aria-label="País de los medios">' +
        '<option value="">todos los países</option>' +
        opciones.map(function (o) { return '<option value="' + o.id + '">' + EH.escapar(o.nombre) + '</option>'; }).join('') +
      '</select></label>' +
      '<span id="ehNotDisputa"></span>';
    document.getElementById('ehNotOrden').value = orden;
    document.getElementById('ehNotOrden').addEventListener('change', function (e) { orden = e.target.value; visibles = MUESTRA; pintarLista(); });
    document.getElementById('ehNotPais').addEventListener('change', function (e) { pais = e.target.value; visibles = MUESTRA; pintarLista(); });
  }

  /* ---------- una historia ---------- */
  function tarjeta(h) {
    var a = h.items[0];
    var temas = h.te.map(nombreTema).join(', ');
    var html = '<article class="eh-noticia">' +
      '<div class="eh-noticia__cab"><span>' + EH.escapar(temas) + '</span>' +
        '<time datetime="' + new Date(h.t).toISOString() + '">' + EH.escapar(EH.noticias.hace(h.t)) + '</time></div>' +
      '<h3>' + EH.noticias.enlace(a) + '</h3>' +
      EH.noticias.firma(DATOS, a, true);

    /* Los demás medios que cuentan lo mismo, cada uno con SU titular: que
       dos medios titulen distinto el mismo hecho es parte de la noticia. */
    if (h.items.length > 1) {
      html += '<div class="eh-noticia__mas"><p>También lo cuentan ' + (h.items.length - 1) +
        (h.items.length === 2 ? ' medio más:' : ' medios más:') + '</p><ul>' +
        h.items.slice(1).map(function (b) {
          return '<li>' + EH.noticias.enlace(b, 'eh-noticia__otro') + EH.noticias.firma(DATOS, b, false) + '</li>';
        }).join('') + '</ul></div>';
    }
    if (h.d) {
      html += '<a class="eh-noticia__mapa" href="' + (EH.BASE || '') + 'index.html#disputa=' + EH.escapar(h.d) + '">' +
        'Ver esta disputa en el mapa</a>';
    }
    return html + '</article>';
  }

  function pintarLista() {
    var caja = document.getElementById('ehNoticiasLista');
    caja.className = '';
    var lista = filtradas();

    var marca = document.getElementById('ehNotDisputa');
    if (marca) {
      marca.innerHTML = disputa
        ? '<span class="eh-noticias__solo">Solo una disputa del mapa <button type="button" class="eh-boton eh-boton--p" id="ehNotQuitar">Ver todas</button></span>'
        : '';
      var q = document.getElementById('ehNotQuitar');
      if (q) q.addEventListener('click', function () {
        disputa = ''; history.replaceState(null, '', location.pathname + location.search);
        visibles = MUESTRA; pintarLista();
      });
    }

    if (!lista.length) {
      /* Vacío de verdad, y se dice por qué: el filtro es estrecho a propósito. */
      caja.innerHTML = '<div class="eh-aviso eh-aviso--info"><div>' +
        '<strong>Ningún titular con este filtro.</strong> Estos temas no dan noticia todos los días en ' +
        'todos los países. Prueba con «Todas» o con otro país.</div></div>';
      return;
    }
    caja.innerHTML = '<div class="eh-noticias__lista">' + lista.slice(0, visibles).map(tarjeta).join('') + '</div>' +
      (lista.length > visibles
        ? '<div style="margin-top:1.4rem"><button type="button" class="eh-boton" id="ehNotMas">Ver ' +
          Math.min(MUESTRA, lista.length - visibles) + ' más de ' + (lista.length - visibles) + '</button></div>'
        : '');
    var mas = document.getElementById('ehNotMas');
    if (mas) mas.addEventListener('click', function () { visibles += MUESTRA; pintarLista(); });
  }

  /* ---------- el filtro, a la vista ---------- */
  function pintarFiltro() {
    var F = EH.NOTICIAS_FILTRO || { temas: [] }, c = DATOS.conteo;
    var S = EH.noticias.SESGO;

    var reglas = '<div class="eh-guiones">' + F.temas.map(function (t) {
      var claves = {};
      t.reglas.forEach(function (r) { r.claves.forEach(function (k) { claves[k] = 1; }); });
      return '<details><summary><b>' + EH.escapar(t.nombre) + '</b><span>' + EH.escapar(t.explica) + '</span></summary>' +
        '<div><p class="eh-noticias__intro">Entra un titular que nombre alguna de estas ' + Object.keys(claves).length + ' cosas. ' +
        'Algunas piden además un contexto que deshaga la ambigüedad: «Gibraltar» a secas también es un equipo de fútbol.</p>' +
        '<p class="eh-noticias__claves">' + Object.keys(claves).map(function (k) { return '<span>' + EH.escapar(k) + '</span>'; }).join('') + '</p></div></details>';
    }).join('') + '</div>';

    var porPais = {};
    DATOS.consultados.forEach(function (x) {
      var m = DATOS.medios[x.id] || { n: x.id, p: '' };
      (porPais[m.p] = porPais[m.p] || []).push({ x: x, m: m });
    });
    var ordenPaises = (EH.NACIONES || []).map(function (n) { return n.id; }).concat(['internacional']);
    var medios = ordenPaises.filter(function (p) { return porPais[p]; }).map(function (p) {
      var n = EH.noticias.nacionDe(p);
      var titulo = p === 'internacional' ? 'Internacionales en español' : (n ? n.nombre : p);
      return '<div class="eh-noticias__pais"><h4>' + (n && EH.banderas ? EH.banderas.svg(p, 20) : '') + EH.escapar(titulo) + '</h4><ul>' +
        porPais[p].map(function (o) {
          return '<li' + (o.x.ok ? '' : ' class="caido" title="No respondió en la última pasada"') + '>' +
            EH.escapar(o.m.n) + ' ' + EH.noticias.chip(o.m) + '</li>';
        }).join('') + '</ul></div>';
    }).join('');
    var sinMedio = (EH.NACIONES || []).filter(function (n) { return !porPais[n.id]; }).map(function (n) { return n.nombre; });

    document.getElementById('ehNoticiasFiltro').innerHTML =
      '<p class="eh-plomo">En la última pasada se leyeron ' + EH.numero(c.leidos) + ' titulares de ' + c.respondieron +
      ' medios. Pasaron el filtro ' + c.pasaronHoy + '.</p>' +
      '<dl class="eh-duplas" style="margin-top:1.8rem">' + [
        ['Por tema, no por bando', 'Si Londres reafirma su posición sobre las Malvinas, sale: quien defiende la causa tiene que conocerla.'],
        ['Nadie redacta ni resume', 'El que no redacta no puede inventar. Unas palabras clave tampoco saben si un titular es favorable, y no fingimos que lo saben.'],
        ['Sin fotos', 'Una foto de un medio es una visita a ese medio que tú no has pedido.'],
        ['Diez por medio, como mucho', 'Para que uno dedicado a una sola causa no se quede con la página.']
      ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<h3 class="eh-noticias__sub">Los temas y sus palabras</h3>' + reglas +
      '<h3 class="eh-noticias__sub">Desde dónde mira cada medio</h3>' +
      '<p style="color:var(--suave);max-width:72ch">Las cinco posiciones de izquierda a derecha son las que publican ' +
      'AllSides, Media Bias/Fact Check y Ad Fontes. Donde nadie lo ha medido dice «sin clasificar»: una etiqueta ' +
      'puesta a ojo sería peor que ninguna.</p>' +
      '<p class="eh-noticias__leyenda">' + Object.keys(S).map(function (k) {
        return '<span class="eh-noticia__sesgo" style="--c:' + S[k].c + '">' + EH.escapar(S[k].t) + '</span>';
      }).join('') + '</p>' +
      '<div class="eh-guiones"><details><summary><b>Los ' + c.medios + ' medios</b><span>' +
        c.respondieron + ' respondieron en la última pasada. Los tachados, no.</span></summary>' +
      '<div class="eh-noticias__medios">' + medios + '</div>' +
      (sinMedio.length ? '<div><p class="eh-noticias__intro">Sin ningún medio en la lista: ' + EH.escapar(sinMedio.join(', ')) +
        '. En Filipinas no queda prensa diaria en español; lo suyo llega por los demás.</p></div>' : '') +
      '</details></div>' +
      '<p style="margin-top:1.8rem;color:var(--suave);max-width:72ch">¿Quieres las noticias del mundo entero? ' +
      'El método es el de <a href="https://joanhispanista-star.github.io/prisma-noticias/" target="_blank" rel="noopener">Prisma</a>, ' +
      'que hace lo mismo con medios de todos los continentes.</p>';
  }

  EH.pagina = function () {
    leerDireccion();
    EH.noticias.cargar().then(function (d) {
      var lista = document.getElementById('ehNoticiasLista');
      if (!d || !d.historias) {
        lista.className = '';
        lista.innerHTML = '<div class="eh-aviso eh-aviso--mal"><div><strong>No se pudieron cargar las noticias.</strong> ' +
          'Vuelve a abrir la página en un momento.</div></div>';
        return;
      }
      DATOS = d;
      pintarEstado();
      pintarTemas();
      pintarMandos();
      pintarLista();
      pintarFiltro();

      document.getElementById('ehNoticiasTemas').addEventListener('click', function (ev) {
        var b = ev.target.closest('button[data-tema]');
        if (!b) return;
        tema = b.getAttribute('data-tema');
        visibles = MUESTRA;
        pintarTemas();
        pintarLista();
      });
    });
  };
})();
