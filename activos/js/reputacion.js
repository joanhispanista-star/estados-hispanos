/* =========================================================================
   APORTES A LA HISPANIDAD — honor, escalafón y cargos
   =========================================================================
   TRES REGLAS QUE NO SE TOCAN, y el porqué de cada una:

   1. EL HONOR NO SE CONVIERTE EN DINERO. Nunca, en ninguna dirección. En el
      momento en que traer gente produce un pago, esto deja de ser un
      movimiento político y pasa a ser captación masiva de dinero: delito en
      Colombia (art. 316 del Código Penal, Decreto 4334 de 2008). Esa línea se
      cruza sin darse cuenta y no hay vuelta atrás.

   2. EL DINERO NO DA HONOR. Ni proporcional ni fijo: CERO. La primera versión
      de este archivo daba 15 puntos fijos por aportar, razonando que al ser
      fijos nadie podía "comprar" el grado. La revisión jurídica lo tumbó y
      tenía razón: mientras aportar sume aunque sea un punto, el dinero compra
      estatus. Por eso el tipo "aportar_economico" ya no existe. Quien aporta
      aparece en el informe de transparencia, que es donde corresponde, no en
      el escalafón.

   3. PROFUNDIDAD UNO. Se gana honor por la gente que uno invita
      DIRECTAMENTE, y jamás por la gente que inviten ellos. La cadena de
      niveles —lo que en un multinivel se llama la red de abajo— es el rasgo
      que define jurídicamente una pirámide, y aquí no existe: ni en la base
      de datos, ni siquiera para enseñar una estadística bonita en el panel.

   4. EL HONOR POR INVITAR TIENE TECHO. Como mucho, una cuarta parte del honor
      total de una persona puede venir de invitaciones, y cada invitación vale
      menos que la anterior. Sin ese techo, la forma óptima de ascender es
      inventar correos; con él, la forma óptima es hacer cosas.

   5. SE PIERDE. Si el invitado se va o resulta ser una cuenta falsa, el honor
      correspondiente se revierte. Un sistema que solo suma se infla y se
      defrauda.

   ─────────────────────────────────────────────────────────────────────────
   POR QUÉ HAY DOS ESCALERAS Y NO UNA
   El GRADO se gana solo, con aportes medidos, y nadie lo puede regalar ni
   quitar por simpatía. El CARGO se nombra, porque responder por una ciudad
   entera no es cuestión de puntos sino de confianza.

   Mezclarlas sería el error clásico: prometer que a los 2.000 puntos uno
   "es" coordinador de ciudad y que luego eso dependa de que alguien lo
   nombre. Así se pierde a la gente buena, que es la que cuenta los puntos.
   Aquí se dice cuál es cuál, en la propia pantalla.
   ========================================================================= */

window.EH = window.EH || {};

/* Lo que alguien puede aportar. Es la pregunta más útil del formulario: un
   movimiento sirve de algo cuando sabe qué sabe hacer su gente. */
EH.AYUDAS = [
  { k: 'difundir', n: 'Difundir en redes' },
  { k: 'organizar', n: 'Organizar en mi ciudad' },
  { k: 'firmas', n: 'Recoger apoyos' },
  { k: 'juridico', n: 'Derecho' },
  { k: 'diseno', n: 'Diseño y video' },
  { k: 'texto', n: 'Escribir' },
  { k: 'tecnologia', n: 'Tecnología' },
  { k: 'traducir', n: 'Traducir' },
  { k: 'empresa', n: 'Empresa y negocios' },
  { k: 'academia', n: 'Academia' },
  { k: 'contactos', n: 'Contactos y prensa' },
  { k: 'lugar', n: 'Prestar un lugar' }
];

EH.reputacion = (function () {
  'use strict';

  /* Cada tipo de aporte, lo que vale y cuántas veces al día cuenta.

     POR QUÉ EL TIPO SE LLAMA "adherir" Y NO "reconocer"
     "Reconocimiento" es la palabra del derecho internacional para gobiernos y
     Estados, y esto no es ninguna de las dos cosas. "Adhesión" es lo que hace
     un socio con una asociación. */
  var TIPOS = {
    inscripcion       : { honor: 10, nombre: 'Se unió al movimiento',        tope: 1 },
    adherir           : { honor: 15, nombre: 'Se adhirió al movimiento',     tope: 1 },
    perfil            : { honor: 10, nombre: 'Completó su ficha',            tope: 1 },
    reclutar          : { honor: 25, nombre: 'Trajo a un hispano',           tope: 8 },
    publicar          : { honor: 5,  nombre: 'Publicó en el muro',           tope: 6 },
    difundir          : { honor: 8,  nombre: 'Difundió el movimiento',       tope: 5 },
    mision            : { honor: 12, nombre: 'Cumplió una misión',           tope: 6 },
    firmas            : { honor: 35, nombre: 'Recogió apoyos para el partido', tope: 4 },
    organizar         : { honor: 60, nombre: 'Organizó un acto',             tope: 2 },
    nodo              : { honor: 80, nombre: 'Levantó un núcleo local',      tope: 1 },
    mentoria          : { honor: 40, nombre: 'Dio mentoría en el Círculo',   tope: 3 },
    traducir          : { honor: 30, nombre: 'Tradujo o documentó',          tope: 4 },
    testimonio        : { honor: 20, nombre: 'Aportó un testimonio',         tope: 2 }
  };

  /* ═══════════════════════════════════════════════════════════════════
     LOS NIVELES DE PARTICIPACIÓN
     ═══════════════════════════════════════════════════════════════════
     Son los nombres que usan los partidos y las asociaciones. Ninguna pantalla
     lleva un nombre de nivel escrito a mano: todos salen de aquí.

     LAS TRES VÍAS, y por qué son tres y no dos:
       automatico   — sube solo al llegar al honor; nadie lo puede frenar.
       verificado   — sube al llegar al honor, PERO alguien del equipo tiene
                      que confirmar el núcleo o el acto. Se marca aparte
                      porque llamarlo automático dejaría a un militante
                      bloqueado sin saber por qué ni a quién reclamar.
       nombramiento — lo decide la dirección. Cumplir los requisitos NO
                      asciende, y la pantalla lo dice con esas palabras.
     ═══════════════════════════════════════════════════════════════════ */
  var GRADOS = [
    {
      n: 1, nombre: 'Inscrito', desde: 0, via: 'automatico',
      que: 'Está dentro. Tiene voz en el muro, en el chat y en su sala nacional.',
      exige: []
    },
    {
      n: 2, nombre: 'Militante', desde: 100, via: 'automatico',
      que: 'Ya no es público: es fuerza. Puede recoger apoyos a nombre del movimiento.',
      exige: ['Completar las misiones del primer día', 'Traer al menos a un hispano']
    },
    {
      n: 3, nombre: 'Portavoz', desde: 350, via: 'automatico',
      que: 'Puede hablar del movimiento en público y abrir la sala de su ciudad. Entra al Círculo de Emprendedores.',
      exige: ['Traer al menos a tres hispanos', 'Publicar en dos redes distintas']
    },
    {
      n: 4, nombre: 'Coordinador de Núcleo', desde: 900, via: 'verificado',
      que: 'Sostiene un núcleo local con gente de verdad. Convoca, organiza y responde por su grupo.',
      exige: ['Traer al menos a cinco hispanos', 'Levantar un núcleo con cinco personas', 'Organizar un acto']
    },
    {
      n: 5, nombre: 'Coordinador de Ciudad', desde: 2000, via: 'verificado',
      que: 'Coordina varios núcleos de una misma ciudad y responde por la recogida de apoyos allí.',
      exige: ['Tres núcleos activos en su ciudad', 'Quince hispanos traídos', 'Cien apoyos recogidos']
    },
    {
      n: 6, nombre: 'Delegado de Nación', desde: 5000, via: 'nombramiento',
      que: 'Responde por un país entero ante el movimiento y ante el partido hermano de su nación.',
      exige: ['Ser Coordinador de Ciudad', 'Ser nombrado por la dirección', 'Uno por nación']
    },
    {
      n: 7, nombre: 'Junta Fundacional', desde: 12000, via: 'nombramiento',
      que: 'Habla en nombre del movimiento entero y define la estrategia junto a la presidencia.',
      exige: ['Ser nombrado por la dirección', 'Refrendo de los Delegados de Nación']
    }
  ];

  /* Los CARGOS son otra cosa: no se ganan con puntos, se asignan. Se listan
     aparte para que nadie los confunda con los niveles de participación.
     Todos son cargos estatutarios de una asociación privada, como los de
     cualquier fundación o federación: ninguno invoca, imita ni sustituye un
     cargo público. */
  var CARGOS = [
    { k: 'presidencia',  n: 'Presidencia del movimiento', d: 'Dirige el movimiento hasta el Primer Congreso.' },
    { k: 'nacion',       n: 'Delegación de Nación',      d: 'Responde por un país. Uno por nación.' },
    { k: 'ciudad',       n: 'Coordinación de Ciudad',    d: 'Coordina los núcleos de una ciudad.' },
    { k: 'juridico',     n: 'Secretaría Jurídica',       d: 'Custodia la figura legal y los datos. Tiene veto sobre lo que se publica.' },
    { k: 'comunicacion', n: 'Secretaría de Comunicación', d: 'Calendario, prensa y tono común.' },
    { k: 'finanzas',     n: 'Secretaría de Finanzas',    d: 'Libro de ingresos y gastos desde el primer peso, con soportes.' },
    { k: 'formacion',    n: 'Escuela de Cuadros',        d: 'Convierte simpatizantes en militantes capaces de dar un debate.' },
    { k: 'exterior',     n: 'Relaciones Hispanas',       d: 'Contacto con los partidos hermanos de las otras naciones.' }
  ];

  return {

    TIPOS: TIPOS,
    GRADOS: GRADOS,
    CARGOS: CARGOS,

    /* Devuelve el honor de un tipo, o null si no existe. Que devuelva null en
       vez de 0 es deliberado: un tipo mal escrito tiene que fallar a gritos,
       no sumar cero en silencio durante meses. */
    valor: function (tipo) { return TIPOS[tipo] ? TIPOS[tipo].honor : null; },
    nombreTipo: function (tipo) { return TIPOS[tipo] ? TIPOS[tipo].nombre : tipo; },
    topeDiario: function (tipo) { return TIPOS[tipo] ? TIPOS[tipo].tope : 0; },

    /* El grado que corresponde a una cantidad de honor, con lo que falta para
       el siguiente. La barra de progreso lee de aquí. */
    grado: function (honor) {
      honor = Number(honor) || 0;
      var actual = GRADOS[0];
      for (var i = 0; i < GRADOS.length; i++) if (honor >= GRADOS[i].desde) actual = GRADOS[i];
      var siguiente = GRADOS.filter(function (g) { return g.desde > honor; })[0] || null;
      var base = actual.desde;
      var techo = siguiente ? siguiente.desde : actual.desde;
      return {
        nivel: actual.n,
        nombre: actual.nombre,
        que: actual.que,
        via: actual.via,
        exige: actual.exige,
        siguiente: siguiente ? siguiente.nombre : null,
        siguienteVia: siguiente ? siguiente.via : null,
        siguienteExige: siguiente ? siguiente.exige : [],
        faltan: siguiente ? siguiente.desde - honor : 0,
        progreso: siguiente ? Math.round(((honor - base) / (techo - base)) * 100) : 100
      };
    },

    /* Alias antiguo: hubo una versión con "rango" y el nombre puede haber
       quedado en alguna pantalla. Se mantiene para no romper nada. */
    rango: function (honor) { return EH.reputacion.grado(honor); },

    /* La parte del honor que puede venir de invitar. Es el techo de la regla 4
       y está aquí como constante para que se pueda auditar de un vistazo. */
    TECHO_INVITACIONES: 0.25,

    /* Recalcula honor y grado de TODOS los miembros a partir del libro mayor.
       Es la única forma de sumar honor en modo local: si el total guardado y
       el libro se separan alguna vez, gana el libro.

       AQUÍ SE APLICAN LAS DOS DEFENSAS CONTRA LA PIRÁMIDE:
       · Rendimientos decrecientes: la invitación número n vale 0,85 elevado a
         n de lo que valía la primera, con suelo de 5 puntos. Traer a diez
         personas rinde bastante menos que diez veces traer a una.
       · Techo del 25 %: si el honor de invitar supera un tercio del honor
         ganado haciendo otras cosas, se recorta. Un tercio del resto es
         justamente el 25 % del total. Así nadie puede llegar a coordinador
         solo trayendo gente: hay que haber hecho algo además.

       Ojo: esto se recalcula entero cada vez en vez de ir sumando. Con
       cientos de miles de aportes habría que pasarlo a la base de datos, pero
       con un movimiento que arranca es correcto y, sobre todo, es auditable:
       cualquiera puede recomputar el ranking desde el libro mayor. */
    recalcular: function (d) {
      var otros = {}, invit = {};

      d.aportes.forEach(function (a) {
        var h = Number(a.honor) || 0;
        if (a.tipo === 'reclutar') {
          invit[a.miembro_id] = invit[a.miembro_id] || [];
          invit[a.miembro_id].push(h);
        } else {
          otros[a.miembro_id] = (otros[a.miembro_id] || 0) + h;
        }
      });

      d.miembros.forEach(function (m) {
        var base = otros[m.id] || 0;
        var lista = invit[m.id] || [];

        var porInvitar = 0;
        lista.forEach(function (h, i) {
          porInvitar += Math.max(5, Math.round(h * Math.pow(0.85, i)));
        });

        var techo = Math.floor(base / 3);
        m.honor_invitando = Math.min(porInvitar, techo);
        m.honor_haciendo = base;
        m.honor = base + m.honor_invitando;
        m.rango = EH.reputacion.grado(m.honor).nivel;
        // Se guarda cuánto honor se recortó: la pantalla se lo dice al
        // miembro en vez de dejarle creer que el sistema le falla la cuenta.
        m.honor_recortado = Math.max(0, porInvitar - m.honor_invitando);
      });
      return d;
    },

    hoyLleva: function (aportes, tipo) {
      var hoy = new Date().toISOString().slice(0, 10);
      return aportes.filter(function (a) {
        return a.tipo === tipo && String(a.creado_en).slice(0, 10) === hoy;
      }).length;
    },

    /* LOS NIVELES Y SUS REGLAS, DIBUJADOS. Los enseñan Comunidad y Misiones
       con esta misma función. Antes cada página tenía su copia, con requisitos
       distintos, y un miembro podía leer dos reglas. */
    escalera: function () {
      /* Las tres vías se dicen con su nombre. Llamar «automático» a un nivel
         que en realidad espera a que alguien lo verifique deja a la persona
         bloqueada sin saber por qué ni a quién reclamar. */
      var VIAS = {
        automatico: 'Se gana solo',
        verificado: 'Se gana, y el equipo lo verifica',
        nombramiento: 'Lo nombra la dirección'
      };
      return '<p class="eh-plomo" style="margin-bottom:1.6rem">Los tres primeros no los puede frenar nadie. ' +
        'El cuarto y el quinto también se ganan, pero alguien del equipo confirma el núcleo o el acto. ' +
        'A los dos últimos se llega por nombramiento: cumplir los requisitos no asciende.</p>' +
        '<ol class="eh-claves">' + GRADOS.map(function (g) {
          return '<li><div class="eh-claves__clave">' + EH.escapar(g.nombre) + '<small>' +
              (g.desde ? 'Desde ' + EH.numero(g.desde) + ' de honor' : 'Al inscribirse') + '<br>' + VIAS[g.via] +
            '</small></div><div><p>' + EH.escapar(g.que) + '</p>' +
            (g.exige.length
              ? '<ul class="eh-lista">' + g.exige.map(function (e) { return '<li>' + EH.escapar(e) + '</li>'; }).join('') + '</ul>'
              : '') + '</div></li>';
        }).join('') + '</ol>';
    },

    reglas: function () {
      return '<h2 style="margin-top:3.4rem">Las reglas del honor</h2><dl class="eh-duplas" style="margin-top:1.4rem">' + [
        ['Entrar es gratis', 'Y siempre lo será. No hay ningún nivel de pago.'],
        ['El dinero no da honor', 'Ni proporcional ni fijo: cero. Quien aporta figura en el informe de transparencia, y en ningún otro sitio.'],
        ['El honor no es dinero', 'No se compra, no se vende, no se transfiere y no se cambia por nada.'],
        ['Cuenta a quien invitas tú', 'Jamás a quien invitaron ellos. Aquí no hay red debajo de nadie.'],
        ['Invitar tiene techo', 'Como mucho la cuarta parte de tu total, y cada invitación vale menos que la anterior.'],
        ['Se pierde', 'Si la persona que invitaste se va o resulta ser una cuenta falsa, esos puntos se revierten.'],
        ['Cada punto se explica', 'Tienes el historial completo en tu ficha, con su fecha.']
      ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
    },

    insignia: function (honor) {
      var g = EH.reputacion.grado(honor);
      return '<span class="eh-rango eh-rango--' + Math.min(g.nivel, 6) + '">' + g.nombre + '</span>';
    }
  };
})();
