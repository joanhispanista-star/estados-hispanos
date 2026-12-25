/* =========================================================================
   PARTIDOS HERMANOS — la ruta electoral
   =========================================================================
   POR QUÉ LOS APOYOS RECOGIDOS SON AUTODECLARADOS Y LA PANTALLA LO DICE
   Un contador de firmas que suma solo porque alguien pulsa un botón es una
   cifra inventada, y sobre esa cifra se planifican campañas. Aquí el aporte
   de apoyos se registra como declaración del militante y queda marcado como
   pendiente de verificar contra los formularios entregados. La barra enseña
   las dos cosas: lo declarado y lo verificado. Si un día solo se enseñara lo
   declarado, el movimiento acabaría creyéndose su propio número.

   POR QUÉ SE EMPUJA EL CARGO LOCAL Y NO LA PRESIDENCIA
   Porque es donde las cuentas salen. Una curul de concejo se gana con entre
   cuatrocientos y mil doscientos votos en un municipio mediano; una alcaldía
   pide quince veces más firmas que ese mismo concejo. La asimetría es el
   argumento entero del movimiento y la pantalla la enseña.
   ========================================================================= */
(function () {
  'use strict';

  var modal, caja;

  /* Devuelve la bandera dibujada, no el emoji: en Windows el emoji se ve
     como las dos letras del pais y la tarjeta parece rota. */
  function bandera(id, ancho) {
    return EH.banderas.svg(id, ancho || 26);
  }

  /* Los textos de los límites vienen con **negrita**, *cursiva* y listas con
     guion. Antes salían con los asteriscos puestos. */
  function rico(t) {
    function linea(s) {
      return EH.escapar(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*]+)\*(?=\s|$)/g, '$1<em>$2</em>');
    }
    return String(t || '').split(/\n\s*\n/).map(function (b) {
      var l = b.split('\n'), items = l.filter(function (x) { return /^- /.test(x); });
      if (!items.length) return '<p>' + linea(b) + '</p>';
      var antes = l.filter(function (x) { return !/^- /.test(x); }).join(' ');
      return (antes ? '<p>' + linea(antes) + '</p>' : '') + '<ul>' +
        items.map(function (x) { return '<li>' + linea(x.slice(2)) + '</li>'; }).join('') + '</ul>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     CONTADORES
     ------------------------------------------------------------------ */
  function contadores(recogidas) {
    var lista = EH.PAISES_CON_CONTADOR;
    if (!lista.length) {
      return '<p class="eh-suave">Ningún país tiene hoy una cifra oficial vigente que se pueda contar.</p>';
    }
    return lista.map(function (p) {
      var hechas = recogidas[p.id] || 0;
      var pc = Math.min(100, (hechas / p.requisitoCantidad) * 100);
      return '<div class="eh-contador">' +
        '<h3>' + bandera(p.id, 34) + ' ' + EH.escapar(p.pais) + '</h3>' +
        '<span class="eh-cifra__n">' + EH.numero(Math.max(0, p.requisitoCantidad - hechas)) + '</span>' +
        '<span class="eh-cifra__u">apoyos por conseguir</span>' +
        '<div class="eh-barra" style="margin:.9rem 0 .4rem"><i style="width:' + pc.toFixed(1) + '%"></i></div>' +
        '<p class="eh-tenue" style="margin:0 0 .9rem">' + EH.numero(hechas) + ' declarados de ' +
          EH.numero(p.requisitoCantidad) + ' ' + EH.escapar(p.requisitoUnidad) + '</p>' +
        '<p>' + EH.escapar(p.reglaEnUnaFrase) + '</p>' +
        '<button class="eh-boton eh-boton--p" type="button" data-pais="' + EH.escapar(p.id) +
          '">Ver la ruta de ' + EH.escapar(p.pais) + '</button>' +
        '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     UN PAÍS, UN RENGLÓN
     ------------------------------------------------------------------ */
  var VENTANAS = {
    abierta: 'La ventana está abierta', cerrada: 'La ventana está cerrada',
    permanente: 'Se puede en cualquier momento', desconocida: 'La ventana está sin confirmar'
  };

  function renglon(p) {
    var t = EH.TIPOS_REQUISITO[p.tipoRequisito] || EH.TIPOS_REQUISITO.no_aplica;
    return '<button type="button" class="eh-via" data-pais="' + EH.escapar(p.id) + '">' +
      '<span class="eh-via__pais">' + bandera(p.id, 34) + '<b>' + EH.escapar(p.pais) + '</b></span>' +
      '<span class="eh-via__tipo"><b>' + EH.escapar(t.n) + '</b>' + EH.escapar(VENTANAS[p.ventanaAbierta] || '') + '</span>' +
      '<span class="eh-via__regla">' + EH.escapar(p.reglaEnUnaFrase) + '</span></button>';
  }

  /* ------------------------------------------------------------------
     CUÁNDO SE REVISÓ, Y QUÉ FECHA PASÓ DESDE ENTONCES
     Un plazo vencido que se lee como vigente le cuesta un año a alguien. Las
     fichas no se rehacen solas: lo que sí puede hacer la página es avisar.
     ------------------------------------------------------------------ */
  var REVISADO = '2026-08-30';
  var FECHAS = {
    nicaragua: ['2026-09-21', 'la reforma electoral prevista para el 21 de septiembre'],
    peru: ['2026-10-04', 'las elecciones regionales y municipales del 4 de octubre'],
    paraguay: ['2026-10-04', 'las elecciones municipales del 4 de octubre'],
    'el-salvador': ['2026-11-09', 'la inscripción de candidaturas para el 28 de febrero de 2027'],
    ecuador: ['2026-11-29', 'las elecciones seccionales del 29 de noviembre'],
    mexico: ['2026-11-30', 'el registro de aspirantes sin partido, que cerraba el 30 de noviembre']
  };

  function revisada(id) {
    var f = FECHAS[id], paso = f && new Date(f[0] + 'T23:59:59') < new Date();
    return '<p class="eh-tenue" style="margin-bottom:1rem">Ficha revisada el ' + EH.fechaLarga(REVISADO) + '.' +
      (paso ? ' <b>Desde entonces pasó la fecha de ' + EH.escapar(f[1]) + '</b>: lo que aquí se dice de ese proceso ya no sirve para actuar.' : '') + '</p>';
  }

  /* ------------------------------------------------------------------
     FICHA COMPLETA
     ------------------------------------------------------------------ */
  function ficha(p) {
    var L = p.local || {};
    function parte(n, txt) {
      return txt ? '<dt>' + n + '</dt><dd>' + EH.escapar(txt.charAt(0).toUpperCase() + txt.slice(1)) + '</dd>' : '';
    }

    var cargos = (L.cargos || []).map(function (c) {
      return '<li><h4 style="margin:0 0 .3rem">' + EH.escapar(c.cargo) + '</h4>' +
        '<p>' + EH.escapar(c.queHace) + '</p>' +
        '<dl class="eh-apartados">' +
          parte('Dificultad', c.dificultad) +
          parte('Apoyos o aval', c.firmasOAvales) +
          parte('Votos que suele costar', c.votosTipicos) +
          parte('Cuándo', c.cuandoSeElige) +
          parte('Quién puede', c.requisitosPersonales) +
        '</dl></li>';
    }).join('');

    var t = EH.TIPOS_REQUISITO[p.tipoRequisito] || EH.TIPOS_REQUISITO.no_aplica;

    return '<button class="eh-mapa__cerrar" type="button" id="ehCerrar" aria-label="Cerrar">×</button>' +
      '<h2 id="ehModalTitulo" class="eh-fila" style="gap:.8rem;margin:0 2.4rem .5rem 0">' + bandera(p.id, 46) + ' ' + EH.escapar(p.pais) + '</h2>' +
      '<p class="eh-suave" style="margin-bottom:.8rem"><b>' + EH.escapar(t.n) + '.</b> ' + EH.escapar(t.d) + '</p>' +
      revisada(p.id) +

      '<div class="eh-aviso eh-aviso--info"><div><strong>La regla, en una frase.</strong> ' + EH.escapar(p.reglaEnUnaFrase) + '</div></div>' +
      '<div class="eh-aviso eh-aviso--mal"><div><strong>La trampa de este país.</strong> ' + EH.escapar(p.trampa) + '</div></div>' +

      '<h3 style="margin-top:1.6rem">Cómo nace un partido aquí</h3>' +
      '<p class="eh-suave">' + EH.escapar(p.viaPartido) + '</p>' +
      (p.porQueNoHayContador
        ? '<p class="eh-suave"><b>Por qué aquí no ponemos un contador.</b> ' + EH.escapar(p.porQueNoHayContador) + '</p>' : '') +

      (L.porDondeEmpezar
        ? '<h3 style="margin-top:1.6rem">Por dónde se empieza de verdad</h3>' +
          '<p class="eh-suave">' + EH.escapar(L.porDondeEmpezar) + '</p>' +
          '<h4 style="margin:1rem 0 .4rem">Tu primer paso</h4><div class="eh-pasos">' + EH.pasos(L.primerPaso) + '</div>'
        : '') +

      (cargos
        ? '<details class="eh-abre"><summary>Los cargos locales a los que se puede llegar</summary>' +
          (L.vocabulario ? '<p>' + EH.escapar(L.vocabulario) + '</p>' : '') +
          '<ul class="eh-cargos">' + cargos + '</ul>' +
          (L.trampa ? '<p><b>Lo que arruina candidaturas nuevas aquí.</b> ' + EH.escapar(L.trampa) + '</p>' : '') +
          '</details>'
        : '') +

      '<dl class="eh-apartados" style="margin-top:1.6rem;padding-top:1.4rem;border-top:1px solid var(--linea2)">' +
        parte('Autoridad electoral', p.autoridad) +
        parte('Norma', p.normaClave) +
        parte('Plazos', p.plazos) +
        parte('Próxima elección', p.proximaEleccion) +
        parte('Fiabilidad de esta ficha: ' + EH.escapar(p.confianza), p.porQueEsaConfianza) +
        parte('Antes de recoger un solo apoyo, confírmalo', p.dondeConfirmar) +
      '</dl>';
  }

  var origen = null;

  function abrir(id) {
    var p = EH.rutaDe(id);
    if (!p) return;
    origen = document.activeElement;
    caja.innerHTML = ficha(p);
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

  /* ------------------------------------------------------------------ */
  EH.pagina = function () {
    modal = document.getElementById('ehModal');
    caja = document.getElementById('ehModalCaja');

    /* Apoyos declarados por los miembros, por país. En modo local se cuentan
       desde el libro mayor; en la nube saldrán de la vista verificada. */
    var recogidas = {};

    var cajaCont = document.getElementById('ehContadores');
    cajaCont.innerHTML = contadores(recogidas);
    cajaCont.querySelectorAll('[data-pais]').forEach(function (el) {
      el.addEventListener('click', function () { abrir(el.getAttribute('data-pais')); });
    });

    /* --- filtros por tipo de requisito --- */
    var tipos = {};
    EH.RUTA_ELECTORAL.forEach(function (p) { tipos[p.tipoRequisito] = (tipos[p.tipoRequisito] || 0) + 1; });
    var claves = ['todos'].concat(Object.keys(tipos).sort(function (a, b) { return tipos[b] - tipos[a]; }));
    var CORTOS = { afiliaciones_verificadas: 'Afiliaciones', firmas: 'Firmas', no_aplica: 'Otra vía',
      estructura_territorial: 'Estructura territorial', asambleas_presenciales: 'Asambleas', votos: 'Votos' };

    document.getElementById('ehFiltros').innerHTML = claves.map(function (k, i) {
      var n = k === 'todos' ? EH.RUTA_ELECTORAL.length : tipos[k];
      var nom = k === 'todos' ? 'Los 20' : CORTOS[k] || k;
      return '<button type="button" data-f="' + EH.escapar(k) + '"' + (i === 0 ? ' class="on"' : '') + '>' +
        EH.escapar(nom) + (k === 'todos' ? '' : ' <small>' + n + '</small>') + '</button>';
    }).join('');

    function pintar(f) {
      var lista = f === 'todos' ? EH.RUTA_ELECTORAL
        : EH.RUTA_ELECTORAL.filter(function (p) { return p.tipoRequisito === f; });
      // Los que tienen contador primero: son los únicos donde alguien puede
      // ponerse a trabajar hoy mismo.
      lista = lista.slice().sort(function (a, b) {
        if (a.contadorPosible !== b.contadorPosible) return a.contadorPosible ? -1 : 1;
        return a.pais.localeCompare(b.pais, 'es');
      });
      document.getElementById('ehPaises').innerHTML = lista.map(renglon).join('');
      enganchar();
    }

    function enganchar() {
      document.querySelectorAll('#ehPaises [data-pais]').forEach(function (el) {
        el.addEventListener('click', function () { abrir(el.getAttribute('data-pais')); });
      });
    }

    document.querySelectorAll('#ehFiltros button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#ehFiltros button').forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
        pintar(b.getAttribute('data-f'));
      });
    });
    pintar('todos');

    /* --- declarar apoyos recogidos --- */
    var yo = EH.datos.sesion();
    var cajaAp = document.getElementById('ehAporteFirmas');
    if (yo) {
      cajaAp.innerHTML = '<div style="max-width:72ch">' +
        '<h3>¿Recogiste apoyos?</h3>' +
        '<p class="eh-suave">Declara cuántos llevas. Queda anotado como ' +
        '<b>declarado</b> hasta que el equipo lo contraste con los formularios: un contador ' +
        'de firmas inflado hace perder meses de trabajo a gente real.</p>' +
        '<div class="eh-fila" style="margin-top:.9rem">' +
          '<input class="eh-entrada" id="ehCuantas" type="number" min="1" max="5000" ' +
            'placeholder="Cuántos apoyos" style="max-width:170px">' +
          '<button class="eh-boton eh-boton--fuerte" type="button" id="ehDeclarar">Declarar</button>' +
        '</div></div>';
      document.getElementById('ehDeclarar').addEventListener('click', function () {
        var n = Number(document.getElementById('ehCuantas').value);
        if (!n || n < 1) { EH.aviso('Escribe cuántos apoyos recogiste'); return; }
        EH.datos.registrarAporte('firmas', String(n), n + ' apoyos declarados, pendientes de verificar')
          .then(function () { EH.aviso('Anotado. Queda pendiente de verificación.'); })
          .catch(function (e) { EH.aviso(e.message); });
      });
    } else {
      cajaAp.innerHTML = '<p class="eh-tenue">Para declarar apoyos recogidos hay que ' +
        '<a href="inscripcion.html">estar inscrito</a>.</p>';
    }

    /* --- el pacto --- */
    var P = EH.PACTO;
    if (P) {
      document.getElementById('ehPactoTitulo').textContent = P.titulo;
      document.getElementById('ehPactoPreambulo').innerHTML = rico(P.preambulo);
      /* Trece cláusulas de media página cada una: cerradas se ve de qué trata el
         Pacto entero; abiertas, se lee la que importe. */
      var lista = function (titulo, cosas) {
        return '<details><summary><span></span>' + EH.escapar(titulo) + '</summary><div><ul class="eh-lista">' +
          (cosas || []).map(function (x) { return '<li>' + EH.escapar(x) + '</li>'; }).join('') + '</ul></div></details>';
      };
      document.getElementById('ehClausulas').innerHTML = (P.clausulas || []).map(function (c) {
        return '<details><summary><span>' + c.numero + '</span>' + EH.escapar(c.titulo) + '</summary>' +
          '<div>' + rico(c.texto) + '<p><b class="eh-realce">Por qué existe.</b> ' + EH.escapar(c.porQue) + '</p></div></details>';
      }).join('') +
        lista('Lo que pone la organización', P.loQueLaOrganizacionDa) +
        lista('Lo que pone cada partido', P.loQueElPartidoDa) +
        lista('Lo que rompe el pacto', P.causalesDeExpulsion);
    }

    /* --- los límites --- */
    var L = EH.LIMITES_APOYO;
    if (L) {
      /* La regla es la frase en negrita; lo demás explica de dónde sale. */
      var m = String(L.reglaGeneral).match(/^La regla, en una frase:\s*\*\*(.+?)\*\*\s*([\s\S]*)$/);
      document.getElementById('ehReglaGeneral').innerHTML =
        (m ? '<p class="eh-plomo"><b>' + EH.escapar(m[1].charAt(0).toUpperCase() + m[1].slice(1)) + '</b></p>' : '') +
        '<details class="eh-abre"><summary>De dónde sale esa regla</summary>' + rico(m ? m[2] : L.reglaGeneral) + '</details>' +
        '<details class="eh-abre"><summary>La guía completa, para leerla antes de ayudar a un partido hermano</summary>' +
          rico(L.textoUi) + '</details>' +
        (L.dineroExtranjero ? '<details class="eh-abre"><summary>El dinero de afuera, país por país</summary>' +
          rico(L.dineroExtranjero) + '</details>' : '');

      /* De cada cosa se lee el titular; el porqué se abre con un toque. Las dos
         listas enteras eran la mitad de la página. */
      var plegado = function (que, texto, nota) {
        return '<li><details><summary>' + EH.escapar(que) + '</summary><p>' + EH.escapar(texto) + '</p>' +
          '<p class="eh-tenue">' + nota + '</p></details></li>';
      };
      document.getElementById('ehProhibido').innerHTML = (L.prohibidoSiempre || []).map(function (x) {
        return plegado(x.que, x.porQue, 'Por ejemplo: ' + EH.escapar(x.ejemploPais));
      }).join('');
      document.getElementById('ehPermitido').innerHTML = (L.permitido || []).map(function (x) {
        return plegado(x.que, x.comoSeHace, 'Vale porque: ' + EH.escapar(x.valorReal));
      }).join('');

      if ((L.precedentes || []).length) {
        document.getElementById('ehPrecedentes').innerHTML =
          '<h3 style="margin-bottom:1rem">Internacionales de partidos que ya existen y funcionan</h3>' +
          '<dl class="eh-duplas">' + L.precedentes.map(function (x) {
            return '<div><dt>' + EH.escapar(x.nombre) + '</dt><dd>' + EH.escapar(x.queEs) + '</dd>' +
              '<dd class="eh-tenue" style="margin-top:.5rem">' + EH.escapar(x.leccion) + '</dd></div>';
          }).join('') + '</dl>';
      }
    }

    modal.addEventListener('click', function (e) { if (e.target === modal) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

    var h = location.hash.replace('#', '');
    if (h && EH.rutaDe(h)) abrir(h);
  };
})();
