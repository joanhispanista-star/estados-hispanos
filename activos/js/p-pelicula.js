/* =========================================================================
   LA PELÍCULA — el avance, la historia y sus personajes
   =========================================================================
   QUÉ SE PUBLICA Y QUÉ NO
   El guion completo no se publica. Aquí van la premisa, los personajes y la
   pregunta. Cómo termina, no.

   QUÉ SE DICE DE LO QUE FALTA
   No hay actores ni fecha. La página lo dice con esas palabras, porque un
   avance bien hecho da a entender una película terminada.
   ========================================================================= */

window.EH = window.EH || {};

(function () {
  'use strict';

  /* Los nombres, las edades y los oficios son los del guion. Si allá cambian,
     cambian aquí. */
  var PERSONAJES = [
    ['Mike Vega', '38 años', 'Intérprete de corte en San Antonio. A los ocho años le tocó traducirle a su abuela la carta de un hospital, y hubo una palabra que no se supo.'],
    ['Lucía Vega', '13 años', 'Su hija. Graba, edita y no le perdona una. Es quien cuenta la historia, veintisiete años después, en un mensaje de voz para su propio hijo.'],
    ['Consuelo', '88 años', 'La abuela. No sabe leer y no le da pena decirlo. Guarda los hilos en una lata de galletas y saca de ahí la bandera.'],
    ['El señor Ellis', '79 años', 'El vecino. Conductor de bus jubilado. Es quien le explica a Lucía por qué una cruz lisa sobre campo rojo le daba miedo a su abuelo.'],
    ['Rebeca Durán', '46 años', 'Ha ganado once elecciones en siete países, y en tres trabajó para el malo. Llega con un juramento a nombre de Mike que nadie quiere jurar.'],
    ['Aurelio Santamaría', '64 años', 'Dueño de graneros, de barcos y de un canal; exministro y bisnieto de presidente. Es el rival, y el más educado de todos.']
  ];

  var ALIADOS = [
    ['argentina', 'Nicolás Ferraro', 'exarquero, transmite en vivo'],
    ['bolivia', 'Teresa Mamani', 'locutora de radio, aimara'],
    ['chile', 'Ignacia Paredes', 'astrónoma'],
    ['colombia', 'Wilmar Palacios', 'maestro en el Chocó'],
    ['costa-rica', 'Esteban Mora', 'guardaparques'],
    ['cuba', 'Yanet Morales', 'enfermera'],
    ['ecuador', 'Luz Cachimuel', 'médica rural'],
    ['el-salvador', 'Beatriz Menjívar', 'panadera'],
    ['espana', 'Carmen Estévez', 'jueza jubilada'],
    ['guatemala', 'Mateo Tzoc', 'tejedor y programador'],
    ['guinea-ecuatorial', 'Celestino Ondó', 'sonidista'],
    ['honduras', 'Suyapa Mejía', 'limpia oficinas en Texas'],
    ['mexico', 'Ximena Robles', 'periodista de datos'],
    ['nicaragua', 'Azucena Lacayo', 'taxista y poeta'],
    ['panama', 'Rubén Ábrego', 'auxiliar de vuelo'],
    ['paraguay', 'Blanca Benítez', 'traductora de guaraní'],
    ['peru', 'Jorge Huamán', 'abogado de oficio'],
    ['republica-dominicana', 'Altagracia Peña', 'dueña de un colmado'],
    ['uruguay', 'Washington Olivera', 'jubilado'],
    ['venezuela', 'Dayana Rondón', 'repartidora en moto'],
    ['puerto-rico', 'Julián Ortiz', 'celador de líneas eléctricas'],
    ['sahara-occidental', 'Salma Brahim', 'maestra en los campamentos'],
    ['filipinas', 'Isabel Fernández', 'maestra en Zamboanga'],
    ['estados-unidos-hispano', 'Mike y Lucía Vega', 'el intérprete y su hija']
  ];

  /* Lo que contesta la papeleta. No se guarda: es de la película, y la página
     lo dice antes de que alguien la toque. */
  var DICE = {
    si: 'En la película no basta con uno: hay que ganarla veinticuatro veces, una por país. Tu respuesta no se guardó.',
    no: 'En la película también se puede votar que no, y a nadie se le obliga. Tu respuesta no se guardó.'
  };

  EH.pagina = function () {
    EH.cine.avance(document.getElementById('ehAvance'));

    document.getElementById('ehPersonajes').innerHTML = PERSONAJES.map(function (p) {
      return '<li><h3 class="eh-claves__clave">' + EH.escapar(p[0]) + '<small>' + EH.escapar(p[1]) + '</small></h3>' +
        '<p>' + EH.escapar(p[2]) + '</p></li>';
    }).join('');

    var caja = document.getElementById('ehAliados');
    caja.innerHTML = ALIADOS.map(function (a) {
      return '<li class="eh-aliado">' + EH.cine.paisaje(a[0]) +
        '<b>' + EH.escapar(a[1]) + '</b><span>' + EH.escapar(a[2]) + '</span>' +
        '<a href="naciones.html#' + a[0] + '">' + EH.escapar(EH.nombreNacion(a[0])) + '</a></li>';
    }).join('');
    EH.cine.animar(caja, '.eh-aliado');
    document.getElementById('ehNotaPaisajes').textContent = EH.cine.NOTA;

    var hoja = document.getElementById('ehPapeleta');
    hoja.addEventListener('click', function (e) {
      var b = e.target.closest('[data-voto]');
      if (!b) return;
      hoja.querySelectorAll('[data-voto]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.getElementById('ehDice').textContent = DICE[b.getAttribute('data-voto')];
    });
  };
})();
