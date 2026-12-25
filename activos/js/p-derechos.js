/* =========================================================================
   TUS DERECHOS — ver, exportar y borrar
   =========================================================================
   ESTA PÁGINA TIENE QUE FUNCIONAR DE VERDAD DESDE EL PRIMER DÍA.
   Una página de derechos que no responde no es un incumplimiento menor: es
   la prueba de la infracción, servida en bandeja a quien reclame.

   Por eso aquí no hay formularios de contacto ni promesas de responder en
   quince días. Hay tres botones que hacen las tres cosas al instante:
   enseñar todo lo que hay sobre ti, descargarlo, y borrarlo.

   POR QUÉ EL BORRADO PIDE ESCRIBIR UNA PALABRA
   Porque es irreversible y no hay papelera. Un clic distraído no puede
   costarle a alguien su historial entero.
   ========================================================================= */
(function () {
  'use strict';

  var NOMBRES = {
    afiliacion_politica: 'Afiliación política (dato sensible)',
    transferencia_internacional: 'Transferencia internacional de datos',
    mayoria_edad: 'Declaración de mayoría de edad',
    comunicaciones: 'Comunicaciones (opcional)'
  };

  /* Los nombres de los campos tal como los guarda el sistema no le dicen nada
     a quien viene a ver qué se sabe de su persona. */
  var CAMPOS = {
    nombre: 'Nombre', correo: 'Correo', telefono: 'Teléfono', nacion: 'Nación', ciudad: 'Ciudad', oficio: 'Oficio',
    biografia: 'Por qué entraste', aporta: 'En qué puedes ayudar', publico: 'Tu ficha se ve en la comunidad',
    honor: 'Honor', honor_invitando: 'Honor por invitar', honor_haciendo: 'Honor por hacer', honor_recortado: 'Honor en espera',
    rango: 'Nivel', rol: 'Función', cargo: 'Cargo', reclutado_por: 'Quién te invitó', creado_en: 'Cuándo entraste', estado: 'Estado'
  };

  function valor(k, v) {
    if (v === true) return 'Sí';
    if (v === false) return 'No';
    if (k === 'aporta') return v.map(function (x) {
      return (EH.AYUDAS.filter(function (a) { return a.k === x; })[0] || { n: x }).n;
    }).join(', ');
    if (Array.isArray(v)) return v.join(', ');
    if (k === 'creado_en') return EH.fechaLarga(v);
    if (k === 'rango') return (EH.reputacion.GRADOS[v - 1] || { nombre: v }).nombre;
    if (k === 'nacion') return EH.nombreNacion(v);
    return String(v);
  }

  function fila(nombre, dato) {
    return '<tr><td>' + EH.escapar(nombre) + '</td><td>' + EH.escapar(dato) + '</td></tr>';
  }

  function contacto() {
    return EH.CONFIG.correo
      ? 'También puedes escribir a <b>' + EH.escapar(EH.CONFIG.correo) + '</b>. La ley da diez días hábiles para ' +
        'responder consultas y quince para reclamos.'
      : 'El correo para pedirlo por escrito aparecerá aquí en cuanto esté abierto.';
  }

  EH.pagina = function () {
    var caja = document.getElementById('ehContenido');
    var yo = EH.datos.sesion();

    var cabecera =
      '<section class="eh-frontis"><div class="eh-limite eh-frontis__caja"><h1>Tus datos son tuyos</h1>' +
      '<p class="eh-plomo">Aquí ves todo lo que este movimiento tiene sobre ti, lo descargas y lo borras. ' +
      'Sin escribirle a nadie y sin dar explicaciones.</p></div></section>';

    if (!yo) {
      caja.innerHTML = cabecera +
        '<section class="eh-seccion eh-seccion--apretada"><div class="eh-limite"><div class="eh-puerta">' +
          '<h2>Entra con tu correo</h2><p>Así sabemos cuáles son los tuyos. ' + contacto() + '</p>' +
          '<a class="eh-boton eh-boton--fuerte" href="../inscripcion.html#ehFormaEntrar">Entrar</a>' +
        '</div></div></section>';
      return;
    }

    caja.innerHTML = cabecera + '<section class="eh-seccion eh-seccion--apretada"><div class="eh-limite" id="ehDatos">' +
      '<p class="eh-cargando">Reuniendo todo…</p></div></section>';

    EH.datos.misDatos().then(function (d) {
      var cons = (d.consentimientos || []).map(function (c) {
        return fila(NOMBRES[c.tipo] || c.tipo,
          (c.otorgado ? 'Sí' : 'No') + ', el ' + EH.fechaLarga(c.creado_en) + '. Texto del ' + EH.fechaLarga(c.version_texto) + '.');
      }).join('');

      var m = d.miembro || {};
      var perfil = Object.keys(m).filter(function (k) {
        return m[k] !== null && m[k] !== '' && k !== 'id' && !(Array.isArray(m[k]) && !m[k].length);
      }).map(function (k) { return fila(CAMPOS[k] || k, valor(k, m[k])); }).join('');

      document.getElementById('ehDatos').innerHTML =
        '<div class="eh-dos">' +
          '<div><h2>Tu ficha</h2><table class="eh-puntos eh-puntos--izq"><tbody>' + perfil + '</tbody></table></div>' +
          '<div><h2>Lo que autorizaste</h2><table class="eh-puntos eh-puntos--izq"><tbody>' + cons + '</tbody></table>' +
            '<h2 style="margin-top:2.2rem">Lo que hiciste</h2><table class="eh-puntos"><tbody>' +
              fila('Aportes al movimiento', (d.aportes || []).length) +
              fila('Publicaciones en el muro', (d.publicaciones || []).length) +
              fila('Mensajes en el chat', (d.mensajes || []).length) +
              fila('Aportes de dinero anunciados', (d.donaciones || []).length) +
            '</tbody></table>' +
            '<button class="eh-boton eh-boton--fuerte" type="button" id="ehBajar" style="margin-top:1.4rem">Descargar todo</button>' +
          '</div>' +
        '</div>' +

        '<div class="eh-puerta" style="margin-top:3.4rem;border-color:var(--mal)">' +
          '<h2>Retirarme y borrar todo</h2>' +
          '<p>Se borran tu ficha, tu contacto, tus publicaciones, tus mensajes y tus aportes. No hay papelera y no se ' +
          'puede deshacer. De tu paso solo queda un número, sin tu nombre.</p>' +
          '<label for="ehConfirma" style="display:block;font-weight:700;margin-bottom:.4rem">Escribe BORRAR para confirmar</label>' +
          '<div class="eh-fila">' +
            '<input class="eh-entrada" id="ehConfirma" autocomplete="off" style="max-width:170px">' +
            '<button class="eh-boton eh-boton--rojo" type="button" id="ehBorrar">Borrar todo</button>' +
          '</div>' +
        '</div>';

      document.getElementById('ehBajar').addEventListener('click', function () {
        var b = new Blob([JSON.stringify(d, null, 1)], { type: 'application/json;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'mis-datos-estados-hispanos.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        EH.aviso('Descargado');
      });

      document.getElementById('ehBorrar').addEventListener('click', function () {
        if (document.getElementById('ehConfirma').value.trim().toUpperCase() !== 'BORRAR') {
          EH.aviso('Escribe BORRAR para confirmar');
          return;
        }
        EH.datos.borrarMisDatos()
          .then(function () {
            alert('Listo. Tus datos se borraron. Gracias por haber estado.');
            location.href = '../index.html';
          })
          .catch(function (e) { EH.aviso(e.message); });
      });
    }).catch(function (e) {
      document.getElementById('ehDatos').innerHTML =
        '<div class="eh-aviso eh-aviso--mal"><div><strong>No se pudieron reunir tus datos.</strong> ' + EH.escapar(e.message) +
        ' ' + contacto() + '</div></div>';
    });
  };
})();
