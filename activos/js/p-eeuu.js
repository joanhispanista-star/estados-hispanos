/* =========================================================================
   LA HISPANIDAD DE ESTADOS UNIDOS
   =========================================================================
   POR QUÉ LAS DOS BANDERAS JUNTAS ARRIBA
   Es el argumento entero de la página en una imagen, antes de leer una sola
   palabra: no hay que escoger. Ser hispano y ser estadounidense no se
   estorban.

   POR QUÉ CADA CIFRA LLEVA SU FUENTE A LA VISTA
   Porque las cifras de la comunidad hispana estadounidense circulan infladas
   por todas partes. Una cifra con informe y año es un
   argumento; sin ellos es una consigna.
   ========================================================================= */
(function () {
  'use strict';

  var CAMPOS = {
    ciencia: 'Ciencia', politica: 'Servicio público', cultura: 'Cultura',
    empresa: 'Empresa', deporte: 'Deporte', servicio: 'Servicio', letras: 'Letras'
  };

  function parrafos(t) {
    return String(t || '').split(/\n\s*\n/).map(function (p) {
      return '<p>' + EH.escapar(p.trim()) + '</p>';
    }).join('');
  }

  /* Cierra la frase que le den y, si el dato no es de fiabilidad alta, lo dice. */
  function conFiabilidad(t, c) {
    return EH.escapar(String(t).replace(/[.\s]*$/, '.')) + (!c || c === 'alta' ? '' : ' Fiabilidad ' + EH.escapar(c) + '.');
  }

  EH.pagina = function () {
    var E = EH.EEUU;
    function pon(id, html) { document.getElementById(id).innerHTML = html; }

    EH.cine.mientrasSeVe(document.querySelector('#ehLamina .eh-estampa'));

    /* --- las dos banderas, juntas y del mismo tamaño --- */
    pon('ehBanderas',
      '<figure>' + EH.banderas.svg('estados-unidos-hispano', 280, 'eh-bandera--g') +
        '<figcaption>La de Estados Unidos</figcaption></figure>' +
      '<figure>' + EH.bandera.svg({ ancho: 280, clase: 'eh-bandera eh-bandera--g' }) +
        '<figcaption>La del movimiento</figcaption></figure>');

    document.getElementById('ehTitulo').textContent = E.declaracion.titulo;
    document.getElementById('ehConsigna').textContent = E.declaracion.consigna;
    pon('ehCuerpo', parrafos(E.declaracion.cuerpo));

    var comp = document.getElementById('ehCompartirDecl');
    var url = location.href.split('#')[0], texto = '«' + E.declaracion.consigna + '» ' + E.declaracion.titulo;
    comp.innerHTML = EH.redes.botones(texto, url, 'eeuu');
    EH.redes.activarBotones(comp, texto, url, 'eeuu');

    pon('ehHitos', (E.llegamosPrimero || []).map(function (h) {
      return '<li><span class="eh-claves__clave">' + EH.escapar(String(h.anio).replace('-', ' a ')) + '</span><div>' +
        '<h3>' + EH.escapar(h.titulo) + '</h3><p>' + EH.escapar(h.relato) + '</p>' +
        '<p><b class="eh-realce">Por qué importa.</b> ' + conFiabilidad(h.porQueImporta, h.confianza) + '</p></div></li>';
    }).join(''));

    pon('ehCifras', (E.cifrasDePoder || []).map(function (c) {
      return '<li><span class="eh-claves__clave">' + EH.escapar(c.numero) + '<small>' + EH.escapar(c.unidad) + '</small></span><div>' +
        '<p>' + EH.escapar(c.explicacion) + '</p>' +
        '<p class="eh-claves__fuente">Fuente: ' + conFiabilidad(c.fuente, c.confianza) + '</p></div></li>';
    }).join(''));

    /* --- la huella en el mapa ---
       Los nombres de las ciudades van en grande y seguidos, sin casillas: leídos
       de corrido son el argumento. */
    var H = E.huellaEnElMapa || {};
    document.getElementById('ehHuellaIntro').textContent = H.introduccion || '';
    document.getElementById('ehCiudades').textContent = (H.ciudades || []).join(', ') + '.';
    pon('ehEstados', (H.estados || []).map(function (e) {
      return '<div><dt>' + EH.escapar(e.nombre) + '</dt><dd>' + EH.escapar(e.origen) + '</dd></div>';
    }).join(''));

    /* --- las figuras ---
       Las fichas de personas vivas llevan hechos públicos y nada más. No hay
       ni una frase que las ponga del lado del movimiento: ninguna ha dado su
       consentimiento, y varias ocupan cargos que lo hacen imposible. */
    pon('ehFiguras', (E.figuras || []).map(function (f) {
      return '<div><dt>' + EH.escapar(f.nombre) + '<small>' + EH.escapar(CAMPOS[f.campo] || f.campo) + ', ' +
        EH.escapar(f.origen) + '</small></dt><dd>' + EH.escapar(f.porQue) + '</dd></div>';
    }).join(''));

    var vivas = (E.figuras || []).filter(function (f) { return f.vivo; }).length;
    if (vivas) {
      pon('ehDescargoFiguras', '<div class="eh-aviso eh-aviso--info"><div>' +
        '<strong>Ninguna de estas personas pertenece a este movimiento ni lo respalda.</strong> ' +
        'De las ' + (E.figuras || []).length + ' que aparecen, ' + vivas + ' están vivas y no han ' +
        'dado su consentimiento para figurar aquí; algunas ocupan cargos que lo harían imposible. ' +
        'Se reconoce su obra pública, que es distinto. Si alguna quiere que retiremos su ficha, se ' +
        'retira en 48 horas, sin discutir.</div></div>');
    }

    /* La nota viene en un solo bloque que se cuenta a sí mismo («Primero:»,
       «Segundo:»…): se parte ahí para que se pueda leer. */
    pon('ehNotaHonesta', String(E.notaHonesta || '').split(/\s+(?=(?:Primero|Segundo|Tercero|Cuarto|Y quinto):)/).map(function (p) {
      return '<p>' + EH.escapar(p) + '</p>';
    }).join(''));
  };
})();
