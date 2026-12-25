/* =========================================================================
   COMUNIDAD
   =========================================================================
   POR QUÉ LA FICHA PROPIA VA ARRIBA DEL TODO
   Porque es lo que la persona viene a ver. Un movimiento pierde a su gente
   cuando entrar no devuelve nada: el honor, el grado y lo que falta para el
   siguiente son la única prueba visible de que lo que hizo contó.

   POR QUÉ SE ENSEÑA CUÁNTO HONOR SE RECORTÓ POR EL TECHO
   El honor de invitar tiene techo del 25 %. Si alguien trae a veinte personas
   y ve que sus puntos no suben como esperaba, sin explicación concluye que el
   sistema está roto o que le hacen trampa. Decírselo —"se te recortaron 180
   por el techo, haz algo más y se te desbloquean"— convierte una frustración
   en una instrucción.
   ========================================================================= */
(function () {
  'use strict';

  var miembros = [];

  /* ------------------------------------------------------------------
     MI FICHA
     ------------------------------------------------------------------ */
  function pintarYo() {
    var caja = document.getElementById('yo');
    var yo = EH.datos.sesion();

    if (!yo) {
      caja.innerHTML = '<h1>La comunidad</h1>' +
        '<p class="eh-plomo" style="margin-bottom:1.6rem">El muro y los miembros se ven sin inscribirse. Para publicar, ' +
        'escribir en el chat y tener tu propia ficha hay que entrar: es gratis y toma dos minutos.</p>' +
        '<a class="eh-boton eh-boton--fuerte eh-boton--g" href="inscripcion.html">Inscribirme</a>';
      return;
    }

    var g = EH.reputacion.grado(yo.honor);
    var enlace = EH.enlaceReclutamiento(yo.id);

    caja.innerHTML =
      '<div class="eh-ficha">' +
        '<div>' +
          '<h1>' + EH.escapar(yo.nombre) + '</h1>' +
          '<p class="eh-ficha__donde">' + EH.banderas.svg(yo.nacion, 28) +
            EH.escapar((yo.ciudad ? yo.ciudad + ', ' : '') + EH.nombreNacion(yo.nacion)) + '</p>' +
          '<p class="eh-ficha__nivel">' + EH.reputacion.insignia(yo.honor) + '</p>' +
          '<p style="color:var(--suave);max-width:52ch">' + EH.escapar(g.que) + '</p>' +
          '<div class="eh-fila" style="margin-top:1.4rem">' +
            '<a class="eh-boton eh-boton--fuerte" href="misiones.html">Mis misiones</a>' +
            '<a class="eh-boton" href="chat.html">Chat interno</a>' +
            '<a class="eh-boton" href="legal/tus-derechos.html">Mis datos</a>' +
            '<button class="eh-boton" type="button" id="ehSalir">Salir</button>' +
          '</div>' +
        '</div>' +

        '<div>' +
          '<p class="eh-ficha__honor"><b>' + EH.numero(yo.honor) + '</b> de honor</p>' +
          (g.siguiente
            ? '<div class="eh-barra"><i style="width:' + Math.max(2, g.progreso) + '%"></i></div>' +
              '<p>Te faltan ' + EH.numero(g.faltan) + ' para <strong>' + EH.escapar(g.siguiente) + '</strong>' +
              (g.siguienteVia === 'nombramiento' ? ', que además lo nombra la dirección' : '') + '.</p>' +
              (g.siguienteExige && g.siguienteExige.length
                ? '<ul class="eh-lista">' + g.siguienteExige.map(function (e) { return '<li>' + EH.escapar(e) + '</li>'; }).join('') + '</ul>'
                : '')
            : '<p>Estás en el nivel más alto.</p>') +
          (yo.honor_recortado
            ? '<p><strong>' + EH.numero(yo.honor_recortado) + ' puntos en espera.</strong> El honor por invitar no puede ' +
              'pasar de la cuarta parte de tu total. Se desbloquean solos en cuanto sumes haciendo otras cosas.</p>'
            : '') +
          '<label class="eh-ficha__enlace" for="ehEnlace">Tu enlace para invitar</label>' +
          '<div class="eh-fila" style="flex-wrap:nowrap">' +
            '<input class="eh-entrada" id="ehEnlace" readonly value="' + EH.escapar(enlace) + '">' +
            '<button class="eh-boton" type="button" id="ehCopiar">Copiar</button>' +
          '</div>' +
          '<div id="ehMisAportes"></div>' +
        '</div>' +
      '</div>';

    document.getElementById('ehCopiar').addEventListener('click', function () {
      EH.redes.copiar(enlace);
    });
    document.getElementById('ehSalir').addEventListener('click', function () {
      EH.datos.salir().then(function () { location.reload(); });
    });

    /* El historial de aportes es un requisito, no un adorno: cada punto tiene
       que ser explicable y apelable. Sin esto, el honor es una caja negra. */
    EH.datos.aportes(yo.id).then(function (lista) {
      if (!lista.length) return;
      document.getElementById('ehMisAportes').innerHTML =
        '<details class="eh-abre"><summary>De dónde salió cada punto</summary>' +
        '<table class="eh-puntos"><tbody>' + lista.map(function (a) {
          return '<tr><td>' + EH.escapar(EH.reputacion.nombreTipo(a.tipo)) +
            (a.nota ? '<small>' + EH.escapar(a.nota) + '</small>' : '') + '</td>' +
            '<td>' + EH.escapar(EH.fecha(a.creado_en)) + '</td>' +
            '<td>+' + EH.numero(a.honor) + '</td></tr>';
        }).join('') + '</tbody></table></details>';
    });
  }

  /* ------------------------------------------------------------------
     EL MURO
     ------------------------------------------------------------------ */
  function pintarPublicar() {
    var caja = document.getElementById('ehPublicar');
    if (!EH.datos.sesion()) { caja.innerHTML = ''; return; }
    caja.innerHTML =
      '<div class="eh-publicar">' +
        '<textarea class="eh-entrada" id="ehTexto" maxlength="900" aria-label="Tu publicación" ' +
          'placeholder="Qué está pasando en tu ciudad, qué necesitas, qué conseguiste."></textarea>' +
        '<div class="eh-fila eh-fila--entre" style="margin-top:.7rem">' +
          '<span class="eh-tenue" id="ehCuenta">0 de 900</span>' +
          '<button class="eh-boton eh-boton--fuerte" type="button" id="ehEnviarMuro">Publicar</button>' +
        '</div>' +
      '</div>';

    var t = document.getElementById('ehTexto');
    t.addEventListener('input', function () {
      document.getElementById('ehCuenta').textContent = t.value.length + ' de 900';
    });
    document.getElementById('ehEnviarMuro').addEventListener('click', function () {
      var texto = t.value.trim();
      if (texto.length < 3) { EH.aviso('Escribe algo primero'); return; }
      EH.datos.publicar(texto)
        .then(function () { t.value = ''; document.getElementById('ehCuenta').textContent = '0 de 900'; cargarMuro(); EH.aviso('Publicado'); })
        .catch(function (e) { EH.aviso(e.message); });
    });
  }

  function cargarMuro() {
    var caja = document.getElementById('ehMuro');
    EH.datos.publicaciones().then(function (lista) {
      if (!lista.length) {
        caja.className = '';
        caja.innerHTML = '<p class="eh-vacio">El muro está vacío. La primera publicación la escribe alguien: que sea la tuya.</p>';
        return;
      }
      caja.className = '';
      caja.innerHTML = lista.map(function (p) {
        var n = EH.nacion(p.autor_nacion);
        return '<article class="eh-mensaje">' +
          '<span class="eh-avatar">' + EH.escapar(EH.iniciales(p.autor)) + '</span>' +
          '<div class="eh-mensaje__cuerpo">' +
            '<div class="eh-mensaje__cabeza">' +
              '<span class="eh-mensaje__quien">' + EH.escapar(p.autor) + '</span>' +
              (n ? '<span class="eh-mensaje__meta eh-fila" style="gap:.3rem;flex-wrap:nowrap">' +
                EH.banderas.svg(n.id, 14) + EH.escapar(n.nombre) + '</span>' : '') +
              '<span class="eh-mensaje__meta">' + EH.escapar(EH.fecha(p.creado_en)) + '</span>' +
            '</div>' +
            '<p class="eh-mensaje__texto">' + EH.escapar(p.texto) + '</p>' +
          '</div>' +
        '</article>';
      }).join('');
    }).catch(function (e) {
      caja.className = '';
      caja.innerHTML = '<div class="eh-aviso eh-aviso--mal"><div>' +
        '<strong>No se pudo cargar el muro.</strong> ' + EH.escapar(e.message) + '</div></div>';
    });
  }

  /* ------------------------------------------------------------------
     QUIÉN APORTA MÁS, Y LOS MIEMBROS
     ------------------------------------------------------------------ */
  function pintarRanking() {
    var caja = document.getElementById('ehRanking');
    if (!miembros.length) {
      caja.innerHTML = '<p class="eh-vacio">Todavía no hay nadie que mostrar aquí.</p>';
      return;
    }
    caja.innerHTML = '<div class="eh-tabla-caja"><table class="eh-tabla">' +
      '<thead><tr><th>Puesto</th><th>Miembro</th><th>Nación</th><th>Nivel</th><th>Honor</th></tr></thead><tbody>' +
      miembros.slice(0, 100).map(function (m, i) {
        var n = EH.nacion(m.nacion);
        return '<tr><td class="eh-realce">' + (i + 1) + '</td>' +
          '<td><div class="eh-fila" style="gap:.5rem;flex-wrap:nowrap">' +
            '<span class="eh-avatar eh-avatar--p">' + EH.escapar(EH.iniciales(m.nombre)) + '</span>' +
            '<b>' + EH.escapar(m.nombre) + '</b></div></td>' +
          '<td>' + (n ? '<span class="eh-fila" style="gap:.4rem;flex-wrap:nowrap">' +
            EH.banderas.svg(n.id, 18) + EH.escapar(n.nombre) + '</span>'
            : EH.escapar(m.nacion || '—')) + '</td>' +
          '<td>' + EH.reputacion.insignia(m.honor) + '</td>' +
          '<td class="eh-realce"><b>' + EH.numero(m.honor) + '</b></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pintarMiembros() {
    var texto = document.getElementById('ehBuscar').value.trim().toLowerCase();
    var nacion = document.getElementById('ehFiltroNacion').value;
    var lista = miembros.filter(function (m) {
      if (nacion && m.nacion !== nacion) return false;
      if (!texto) return true;
      return (m.nombre + ' ' + (m.ciudad || '') + ' ' + (m.oficio || '')).toLowerCase().indexOf(texto) >= 0;
    });

    var caja = document.getElementById('ehMiembros');
    if (!lista.length) {
      caja.innerHTML = '<p class="eh-vacio">' + (miembros.length
        ? 'Nadie coincide con esa búsqueda.'
        : 'Todavía no hay ninguna ficha pública. Solo aparece quien lo pide al inscribirse.') + '</p>';
      return;
    }
    caja.innerHTML = '<ul class="eh-miembros">' + lista.map(function (m) {
      var n = EH.nacion(m.nacion);
      return '<li><span class="eh-avatar">' + EH.escapar(EH.iniciales(m.nombre)) + '</span><div>' +
        '<b>' + EH.escapar(m.nombre) + '</b>' +
        '<span>' + (n ? EH.banderas.svg(n.id, 18) : '') + EH.escapar(m.ciudad || EH.nombreNacion(m.nacion)) + '</span>' +
        (m.oficio ? '<p>' + EH.escapar(m.oficio) + '</p>' : '') +
        (m.biografia ? '<p>' + EH.escapar(m.biografia) + '</p>' : '') +
        '<small>' + EH.escapar(EH.reputacion.grado(m.honor).nombre) + '</small></div></li>';
    }).join('') + '</ul>';
  }

  /* ------------------------------------------------------------------ */
  EH.pagina = function () {
    document.getElementById('ehAvisoModo').innerHTML = EH.avisoModo();
    pintarYo();
    pintarPublicar();
    cargarMuro();
    document.getElementById('ehNiveles').innerHTML = EH.reputacion.escalera() + EH.reputacion.reglas();

    document.getElementById('ehFiltroNacion').innerHTML =
      '<option value="">Todas las naciones</option>' +
      EH.NACIONES_ORDENADAS.map(function (n) {
        return '<option value="' + EH.escapar(n.id) + '">' + EH.escapar(n.nombre) + '</option>';
      }).join('');

    EH.datos.miembros({ soloPublicos: true }).then(function (lista) {
      miembros = lista;
      pintarRanking();
      pintarMiembros();
    });

    document.getElementById('ehBuscar').addEventListener('input', pintarMiembros);
    document.getElementById('ehFiltroNacion').addEventListener('change', pintarMiembros);

    EH.pestanas('ehPestanas');
  };
})();
