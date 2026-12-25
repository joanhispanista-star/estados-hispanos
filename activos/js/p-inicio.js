/* =========================================================================
   PORTADA
   ========================================================================= */
(function () {
  'use strict';

  /* La meta de adhesiones sube por tramos. Una barra que va a un millón desde
     el primer día está siempre vacía y desanima; una que va al siguiente
     tramo se llena y empuja. */
  function metaSiguiente(n) {
    var tramos = [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000];
    for (var i = 0; i < tramos.length; i++) if (n < tramos[i]) return tramos[i];
    return Math.ceil(n / 1000000) * 1000000 + 1000000;
  }

  /* ---------------------------------------------------------------------
     LA BANDERA QUE SE TOCA
     --------------------------------------------------------------------- */

  /* La primera frase de la ficha, entera. Se corta en el punto y no en los dos
     puntos: «Donde empezó todo en América:» a secas no dice nada. */
  function primeraFrase(t) {
    var m = String(t || '').match(/^[\s\S]*?\.(?=\s|$)/);
    return m ? m[0] : t;
  }

  var SITUACION = {
    territorio: 'Territorio de Estados Unidos',
    disputado: 'Territorio en disputa',
    herencia: 'Herencia hispana',
    diaspora: 'Hispanos de Estados Unidos'
  };

  var DE_REGION = {
    ES: 'espana', MX: 'mexico', GT: 'guatemala', HN: 'honduras', SV: 'el-salvador', NI: 'nicaragua',
    CR: 'costa-rica', PA: 'panama', CU: 'cuba', DO: 'republica-dominicana', VE: 'venezuela',
    CO: 'colombia', EC: 'ecuador', PE: 'peru', BO: 'bolivia', CL: 'chile', AR: 'argentina',
    PY: 'paraguay', UY: 'uruguay', GQ: 'guinea-ecuatorial', PR: 'puerto-rico', EH: 'sahara-occidental',
    PH: 'filipinas', US: 'estados-unidos-hispano'
  };

  /* A cada quien se le muestra primero su país, según el idioma de su aparato
     (no se le pregunta dónde está ni se le consulta a nadie). Si no se sabe,
     va rotando con el día: nadie es siempre el primero. */
  function conCualEmpieza(orden) {
    var lenguas = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < lenguas.length; i++) {
      var r = (lenguas[i].split('-')[1] || '').toUpperCase();
      if (DE_REGION[r]) return orden.map(function (n) { return n.id; }).indexOf(DE_REGION[r]);
    }
    return Math.floor(Date.now() / 86400000) % orden.length;
  }

  function banderaQueSeToca(caja) {
    /* En orden alfabético, recorriendo los brazos: así ninguna está antes que
       otra por importante. */
    var orden = EH.NACIONES.slice().sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
    var puntos = EH.bandera.puntos();
    var elegida = -1;

    caja.innerHTML =
      '<div>' +
        '<div class="eh-estrellas__bandera">' + EH.bandera.svg({ sueltas: true, muda: true }) +
          '<div class="eh-estrellas__botones" role="group" aria-label="Las veinticuatro estrellas de la bandera">' +
          orden.map(function (n, i) {
            return '<button type="button" data-k="' + i + '" tabindex="-1" aria-pressed="false" style="left:' +
              (puntos[i].x * 100).toFixed(2) + '%;top:' + (puntos[i].y * 100).toFixed(2) + '%">' + EH.escapar(n.nombre) + '</button>';
          }).join('') + '</div>' +
          '<span class="eh-estrellas__rotulo" aria-hidden="true"></span>' +
        '</div>' +
      '</div>' +
      '<div class="eh-estrellas__escena"><div id="ehEscena"></div><div class="eh-estrellas__datos" aria-live="polite"></div></div>';

    var tela = caja.querySelector('.eh-estrellas__bandera');
    var trazos = [].slice.call(tela.querySelectorAll('path[data-k]'));
    var botones = [].slice.call(tela.querySelectorAll('button'));
    var rotulo = tela.querySelector('.eh-estrellas__rotulo');
    var escena = caja.querySelector('#ehEscena');
    var datos = caja.querySelector('.eh-estrellas__datos');

    function nombrar(i) {
      var p = puntos[i];
      rotulo.textContent = orden[i].nombre;
      rotulo.style.left = (p.x * 100) + '%';
      rotulo.style.top = (p.y * 100) + '%';
      /* Pegado al borde, el nombre se saldría de la bandera. */
      rotulo.style.setProperty('--corre', p.x < .25 ? '-14%' : p.x > .75 ? '-86%' : '-50%');
      rotulo.classList.toggle('abajo', p.y < .2);
    }

    function elegir(i) {
      if (i === elegida) return;
      if (elegida >= 0) {
        trazos[elegida].classList.remove('on');
        botones[elegida].setAttribute('aria-pressed', 'false');
        botones[elegida].tabIndex = -1;
      }
      var primera = elegida < 0;
      elegida = i;
      trazos[i].classList.add('on');
      botones[i].setAttribute('aria-pressed', 'true');
      botones[i].tabIndex = 0;
      nombrar(i);

      var n = orden[i];
      escena.innerHTML = EH.cine.paisaje(n.id, { ya: !primera });
      EH.cine.mientrasSeVe(escena.firstChild);
      datos.innerHTML =
        '<h3 class="eh-estrellas__nombre">' + EH.escapar(n.nombre) + '</h3>' +
        (SITUACION[n.estatus] ? '<p style="margin:0 0 .3rem;font-weight:600;color:var(--realce)">' + SITUACION[n.estatus] + '</p>' : '') +
        '<p class="eh-estrellas__frase">' + EH.escapar(primeraFrase(n.resumen)) + '</p>' +
        '<a class="eh-boton" href="naciones.html#' + n.id + '">Ver su ficha</a>' +
        '<p class="eh-estrellas__pie">Paisaje hecho por computador, inspirado en ' + EH.escapar(EH.cine.INSPIRA[n.id]) + '.</p>';
    }

    /* La estrella se busca por cercanía: en un teléfono miden doce puntos y
       nadie le atina a una con el dedo. */
    function cercana(e) {
      var r = tela.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var mejor = 0, dm = 9;
      puntos.forEach(function (p, i) {
        var dx = (p.x - x) * 1.5, dy = p.y - y, d = dx * dx + dy * dy;
        if (d < dm) { dm = d; mejor = i; }
      });
      return mejor;
    }
    var senalada = -1;
    function senalar(i) {
      if (senalada >= 0) trazos[senalada].classList.remove('cerca');
      senalada = i;
      if (i >= 0) { trazos[i].classList.add('cerca'); nombrar(i); } else if (elegida >= 0) nombrar(elegida);
    }
    tela.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var i = cercana(e); if (i !== senalada) senalar(i); } });
    tela.addEventListener('pointerleave', function () { senalar(-1); });
    tela.addEventListener('click', function (e) { elegir(e.target.tagName === 'BUTTON' ? +e.target.getAttribute('data-k') : cercana(e)); });

    /* Con el teclado, la bandera es una sola parada: dentro se anda con las
       flechas. Veinticuatro tabulaciones para llegar al siguiente enlace sería
       castigar a quien no usa ratón. */
    tela.addEventListener('keydown', function (e) {
      var paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!paso) return;
      e.preventDefault();
      elegir((elegida + paso + orden.length) % orden.length);
      botones[elegida].focus({ preventScroll: true });
    });

    elegir(Math.max(0, conCualEmpieza(orden)));
  }

  /* ---------------------------------------------------------------------
     LAS ADHESIONES
     --------------------------------------------------------------------- */
  function adhesiones() {
    return EH.datos.adhesiones().then(function (n) {
      var meta = metaSiguiente(n);
      document.getElementById('ehReconocimientos').textContent = EH.numero(n);
      document.getElementById('ehBarraRec').style.width = Math.min(100, (n / meta) * 100) + '%';
      document.getElementById('ehMetaRec').textContent =
        'Faltan ' + EH.numero(meta - n) + ' para llegar a ' + EH.numero(meta);

      var yo = EH.datos.sesion();
      var caja = document.getElementById('ehBotonRec');

      if (!yo) {
        caja.innerHTML = '<a class="eh-boton eh-boton--fuerte eh-boton--bloque" href="inscripcion.html">' +
          'Inscribirme y adherirme</a>';
        return;
      }

      return EH.datos.aportes(yo.id).then(function (mios) {
        var ya = mios.some(function (a) { return a.tipo === 'adherir'; });
        if (ya) {
          caja.innerHTML = '<p class="eh-etiqueta eh-etiqueta--verde">Ya te adheriste al movimiento</p>';
          return;
        }
        caja.innerHTML = '<button class="eh-boton eh-boton--fuerte eh-boton--bloque" type="button" id="ehRec">' +
          'Adherirme al movimiento</button>';
        document.getElementById('ehRec').addEventListener('click', function () {
          EH.datos.registrarAporte('adherir', null, 'Se adhirió al movimiento')
            .then(function () {
              EH.aviso('Adhesión registrada. Gracias.');
              adhesiones();
            })
            .catch(function (e) { EH.aviso(e.message); });
        });
      });
    });
  }

  EH.pagina = function () {
    var C = EH.CONFIG;

    EH.cine.portada(document.getElementById('ehPortada'));
    banderaQueSeToca(document.getElementById('ehEstrellas'));
    EH.cine.avance(document.getElementById('ehAvance'));
    EH.cine.mientrasSeVe(document.querySelector('#aliados .eh-estampa'));
    document.getElementById('ehAvisoModo').innerHTML = EH.avisoModo();

    /* --- cifras --- */
    var T = EH.TOTALES;
    var cifras = [
      { n: EH.poblacion(T.hispanohablantesMundo), u: 'de hispanohablantes', x: 'Segunda lengua materna del mundo.' },
      { n: EH.NACIONES.length, u: 'naciones y territorios', x: 'Veinte soberanos, más Puerto Rico, el Sáhara, Filipinas y los hispanos de Estados Unidos.' },
      { n: EH.magnitud(T.pibCombinadoMillonesUsd).replace(' billones', ' B'), u: 'de dólares de producción al año', x: 'Billones de los nuestros, de doce ceros. Sumados, el tamaño de una potencia.' },
      { n: '14 %', u: 'de lo que exporta la región se queda en ella', x: 'América Latina y el Caribe, 2025 (CEPAL). En la Unión Europea, el 61 % (Eurostat, 2024). Ahí está el margen.' }
    ];
    document.getElementById('ehCifras').innerHTML = cifras.map(function (c) {
      return '<div class="eh-cuentas__fila"><dt>' + EH.escapar(c.n) + '</dt>' +
        '<dd><b>' + EH.escapar(c.u) + '</b>' + EH.escapar(c.x) + '</dd></div>';
    }).join('');
    document.getElementById('ehMetodo').textContent = T.notaMetodologica;

    /* --- mapa --- */
    var caja = document.getElementById('ehMapa');
    EH.globo.pintar(caja, EH.NACIONES, {
      alPulsar: function (n, punto) { EH.globo.ficha(caja, n, punto); }
    });

    /* --- noticias ---
       Tres titulares, uno por tema mientras haya: si salieran los tres
       más recientes sin más, el día que se mueve una causa la portada
       hablaría solo de ella. Sin noticias, la sección entera desaparece: un
       recuadro vacío en la portada promete algo que no hay. */
    EH.noticias.cargar().then(function (d) {
      var hueco = document.getElementById('ehPortadaNoticias');
      if (!d || !d.historias || !d.historias.length) {
        document.getElementById('noticias').style.display = 'none';
        return;
      }
      var elegidas = [], temas = {};
      d.historias.forEach(function (h) {
        if (elegidas.length < 3 && !temas[h.te[0]]) { temas[h.te[0]] = 1; elegidas.push(h); }
      });
      d.historias.forEach(function (h) {
        if (elegidas.length < 3 && elegidas.indexOf(h) < 0) elegidas.push(h);
      });
      elegidas.sort(function (a, b) { return b.t - a.t; });
      hueco.className = '';
      hueco.innerHTML = '<div class="eh-noticias__lista">' + elegidas.map(function (h) {
        var a = h.items[0];
        return '<article class="eh-noticia"><div class="eh-noticia__cab">' +
          '<time datetime="' + new Date(h.t).toISOString() + '">' + EH.escapar(EH.noticias.hace(h.t)) + '</time></div>' +
          '<h3>' + EH.noticias.enlace(a) + '</h3>' + EH.noticias.firma(d, a, false) +
          (h.items.length > 1 ? '<p class="eh-tenue" style="margin:0">y ' + (h.items.length - 1) +
            (h.items.length === 2 ? ' medio más' : ' medios más') + '</p>' : '') + '</article>';
      }).join('') + '</div>' +
        '<div class="eh-fila" style="margin-top:.6rem"><a class="eh-boton" href="noticias.html">Todas las noticias</a>' +
        '<span class="eh-tenue">' + d.conteo.titulares + ' titulares literales, con quién lo dice y desde dónde mira.</span></div>';
    });

    /* --- fundador --- */
    var f = C.fundador;
    document.getElementById('ehFundadorNombre').textContent = f.nombre;
    var semblanza = document.getElementById('ehSemblanza');
    semblanza.innerHTML = f.semblanza
      ? '<p>' + EH.escapar(f.semblanza) + '</p>'
      : '<p>' + EH.escapar(f.ciudad) + '. Fundó Los Estados Hispanos en ' + EH.escapar(f.desde) +
        ' con una idea sencilla y difícil: que quinientos millones de personas que ya se ' +
        'entienden dejen de negociar por separado.</p>' +
        (f.frase ? '<p class="eh-consigna">' + EH.escapar(f.frase) + '</p>' : '');

    adhesiones();
  };
})();
