/* =========================================================================
   APORTAR
   =========================================================================
   ESTA PANTALLA ES LA PRUEBA DE FUEGO DE LA HONESTIDAD DEL SITIO
   Mientras no haya entidad, cuenta y pasarela, aquí NO puede haber un botón
   de aportar. Ni siquiera apagado: un botón en gris promete exactamente lo
   mismo que uno encendido, y quien llega buscando cómo ayudar se va con la
   idea de que el dinero ya se está moviendo por algún lado.

   Lo que va en su lugar es la verdad —no hemos recibido un peso— y los tres
   pasos que faltan, con nombre. Que sea comprobable es lo que hace creíble
   todo lo demás que dice este sitio.

   Cuando EH.CONFIG.pagos tenga proveedor y enlace, esta misma pantalla cambia
   sola: aparecen los tramos y el botón real. No hay que tocar el HTML.
   ========================================================================= */
(function () {
  'use strict';

  /* Tramos de aporte. Cada uno dice QUÉ PAGA, no qué obtiene el aportante:
     prometer una contraprestación convertiría la donación en otra cosa. */
  var TRAMOS = [
    { m: 20000,  n: 'Un mensaje',   q: 'Cubre el envío de convocatorias a un nodo entero durante un mes.' },
    { m: 50000,  n: 'Una jornada',  q: 'Paga los formularios y el transporte de una jornada de recogida de apoyos.' },
    { m: 150000, n: 'Un acto',      q: 'Cubre el alquiler de una sala y el sonido de un foro de cuarenta personas.' },
    { m: 500000, n: 'Un mes',       q: 'Sostiene la infraestructura del movimiento durante un mes.' }
  ];

  function sinPasarela() {
    document.getElementById('ehCabeza').innerHTML =
      '<h1>Todavía no recibimos aportes</h1>' +
      '<p class="eh-plomo" style="margin-bottom:1.6rem">No hay cuenta bancaria ni proveedor de pagos, y no ha entrado ' +
      'un solo peso. Lo que hace falta hoy es gente.</p>' +
      '<a class="eh-boton eh-boton--fuerte eh-boton--g" href="misiones.html">Ayudar sin dinero</a>';

    return '<h2>Qué falta, en este orden</h2><ol class="eh-claves" style="margin-top:1.4rem">' +
      [['Constituir la asociación',
        'Sin ánimo de lucro y con su NIT. Mientras no exista, cualquier peso que entre es ingreso personal del ' +
        'fundador: paga impuestos a su nombre, responde con su patrimonio y no puede contratar un proveedor de pagos.'],
       ['Abrir la cuenta a su nombre',
        'Nunca una cuenta personal. El dinero va de quien aporta al banco de la asociación, y este sitio no aparece en esa ruta.'],
       ['Publicar el primer informe',
        'Con el proveedor de pagos vigilado y el reglamento de aportes ya firmados. Los tres, antes de recibir el primer aporte.']
      ].map(function (p) {
        return '<li><div class="eh-claves__clave">' + EH.escapar(p[0]) + '</div><div><p>' + EH.escapar(p[1]) + '</p></div></li>';
      }).join('') + '</ol>' +
      '<p style="color:var(--suave);margin-top:1.4rem">Cuando los tres estén hechos, esta página cambiará y dirá la fecha.</p>';
  }

  function conPasarela() {
    var C = EH.CONFIG;
    document.getElementById('ehCabeza').innerHTML =
      '<h1>Aportar a la causa</h1>' +
      '<p class="eh-plomo">Es voluntario, una vez o cada mes. No da ningún derecho económico, ni honor, ni nivel. Lo cobra ' +
        EH.escapar(C.pagos.proveedor) + ', un proveedor de pagos autorizado' +
        (C.pagos.razon ? ', y llega a la cuenta de ' + EH.escapar(C.pagos.razon) : '') + '.</p>';

    return '<ol class="eh-claves">' + TRAMOS.map(function (t) {
        return '<li><div class="eh-claves__clave">' + EH.numero(t.m) + ' pesos<small>' + EH.escapar(t.n) + '</small></div>' +
          '<div><p>' + EH.escapar(t.q) + '</p>' +
          '<a class="eh-boton eh-boton--fuerte" href="' + EH.escapar(C.pagos.enlace) + '" target="_blank" rel="noopener noreferrer" ' +
            'data-monto="' + t.m + '">Aportar ' + EH.numero(t.m) + '</a></div></li>';
      }).join('') + '</ol>' +
      '<p style="color:var(--suave);margin-top:1.4rem;max-width:72ch">Al pulsar se abre la página de ' + EH.escapar(C.pagos.proveedor) +
      ', que es quien cobra. Este sitio no ve los datos de tu tarjeta: solo anota que un aporte fue anunciado, ' +
      'para cuadrarlo con el extracto del banco.</p>';
  }

  EH.pagina = function () {
    var C = EH.CONFIG;
    var hay = !!(C.pagos && C.pagos.proveedor && C.pagos.enlace);

    document.getElementById('ehEstado').innerHTML = hay ? conPasarela() : sinPasarela();

    document.getElementById('ehDenuncia').innerHTML = C.correo
      ? 'Escríbenos a <b>' + EH.escapar(C.correo) + '</b> y lo denunciamos juntos.'
      : 'El correo para denunciarlo aparecerá aquí en cuanto esté abierto.';

    /* Se registra la INTENCIÓN de aportar, nunca el pago. El pago lo confirma
       el proveedor contra su propio sistema; darlo por bueno desde aquí sería
       inventar ingresos en el libro. */
    document.querySelectorAll('[data-monto]').forEach(function (a) {
      a.addEventListener('click', function () {
        EH.datos.registrarDonacion(Number(a.getAttribute('data-monto')), 'COP', null)
          .catch(function () { /* que falle el registro no debe frenar el pago */ });
      });
    });

    /* --- transparencia ---
       El compromiso de publicar ingresos y gastos aparece aunque no haya nada
       que publicar todavía. Es la mejor defensa reputacional de un movimiento
       político nuevo, y anunciarlo antes de recibir el primer peso vale más
       que anunciarlo después. */
    EH.datos.donaciones().then(function (lista) {
      var total = lista.reduce(function (s, d) { return s + (Number(d.monto) || 0); }, 0);
      document.getElementById('ehTransparencia').innerHTML =
        '<h2 style="margin-top:3rem">El informe de transparencia</h2>' +
        '<p style="color:var(--suave);max-width:72ch">El movimiento se compromete a publicar sus ingresos y sus gastos al ' +
          'menos cada tres meses, cuadrados con el extracto del banco. ' +
          (hay
            ? 'Hasta hoy se han anunciado ' + EH.numero(lista.length) + ' aportes por ' + EH.numero(total) + ' pesos. ' +
              '«Anunciado» quiere decir que alguien pulsó el botón: la cifra confirmada la da el proveedor de pagos.'
            : '<strong>Hoy la cifra es cero.</strong>') + '</p>';
    });
  };
})();
