/* =========================================================================
   LAS BATALLAS — lo que se cuenta de cada una y de dónde sale
   =========================================================================
   QUÉ ENTRA Y QUÉ NO
   Entran batallas que los nuestros le ganaron a alguien de afuera. No entran
   las guerras entre nosotros: ahí este sitio no tiene un bando.

   CÓMO SE CUENTA
   · La tropa se dice con sus nombres: milicianos, indios flecheros, mulatos y
     negros libres, esclavos. En casi todas estuvieron y en casi ninguna
     estatua salen.
   · Ninguna se cuenta como si la hubiera ganado un solo hombre.
   · Cada relato trae sus fuentes. Lo que no se pudo comprobar no está.
   · Si una batalla todavía no tiene película, la página lo dice.

   CÓMO SE AGREGA UNA PELÍCULA
   Sus partes se escriben en `pelicula.partes`, en orden. `dura` son los
   segundos de cada una, y `dias` los días que cuenta: con ellos se dibuja la
   regla de debajo de la pantalla.
   · Si está en YouTube, `youtube` es el número del video (lo que va después de
     youtu.be/). Aquí no va ningún archivo de video.
   · Si no, los archivos van en activos/video/batallas/<id>/. Para que una que
     está en YouTube vuelva a salir de aquí basta con quitarle `youtube` y
     poner otra vez sus archivos.
   ========================================================================= */

window.EH = window.EH || {};

EH.BATALLAS = [
  {
    id: 'cartagena-1741', anio: '1741', corto: 'Cartagena',
    titulo: 'Sesenta y siete días',
    lugar: 'Cartagena de Indias, Colombia',
    cuando: 'Del 15 de marzo al 20 de mayo de 1741',
    frase: 'Treinta y seis navíos de guerra contra seis.',
    pelicula: {
      youtube: 'l1gGjU26sSc',
      carpeta: 'activos/video/batallas/cartagena-1741/', mb: 488, mbLiviana: 144,
      portada: 'Un hombre de tricornio, de espaldas, mira desde la muralla cómo arde un cerro en la madrugada',
      partes: [
        { n: 'I', titulo: 'Las velas', cuando: '15 de marzo', dias: 5, archivo: 'parte-1', liviana: 'liviana-1', dura: 409.3 },
        { n: 'II', titulo: 'La puerta', cuando: '20 de marzo', dias: 17, archivo: 'parte-2', liviana: 'liviana-2', dura: 385.5 },
        { n: 'III', titulo: 'Las medallas', cuando: '6 de abril', dias: 11, archivo: 'parte-3', liviana: 'liviana-3', dura: 186.2 },
        { n: 'IV', titulo: 'El cerro', cuando: '17 de abril', dias: 3, archivo: 'parte-4', liviana: 'liviana-4', dura: 206.1 },
        { n: 'V', titulo: 'La noche de las escaleras', cuando: '20 de abril', dias: 1, archivo: 'parte-5', liviana: 'liviana-5', dura: 348.5 },
        { n: 'VI', titulo: 'La fiebre', cuando: 'hasta el 20 de mayo', dias: 30, archivo: 'parte-6', liviana: 'liviana-6', dura: 193.6 },
        { n: 'VII', titulo: 'Sin tumba', cuando: 'después', dias: 0, archivo: 'parte-7', liviana: 'liviana-7', dura: 168.4 }
      ]
    },
    /* Cómo aguantaron: cuatro decisiones, en el orden en que se tomaron. */
    pasos: [
      { fecha: '20 de marzo', titulo: 'Vender cara la puerta', foto: 'puerta', alt: 'Una fila de navíos ingleses entra disparando, con el sol detrás del humo',
        texto: 'A la bahía se entraba por un solo canal, Bocachica. Blas de Lezo atravesó ahí cuatro de sus seis navíos, entre dos castillos y con una cadena. A los ingleses pasar les costó diecisiete días.' },
      { fecha: '10 de abril', titulo: 'Hundir los propios barcos', foto: 'hundidos', alt: 'Un navío hundido hasta la cubierta, con los palos inclinados sobre el agua',
        texto: 'Perdida la puerta, echaron a pique los dos navíos que quedaban y siete mercantes para tapar el puerto. No alcanzó: los ingleses movieron uno y entraron. Lezo, hombre de mar, se quedó sin un solo barco.' },
      { fecha: '20 de abril', titulo: 'Pelear afuera del muro', foto: 'trinchera', alt: 'Desde la trinchera, junto a un cañón pequeño, se ve salir de la niebla una columna de soldados',
        texto: 'El castillo de San Lázaro era pequeño. Lo volvieron fuerte las trincheras que cavaron delante, en la falda del cerro, y ahí esperaron doscientos cincuenta hombres. Las escaleras llegaron cortas, los cañones de la ciudad barrieron la quebrada y, después de tres horas y media, los de adentro salieron a correrlos.' },
      { fecha: 'Abril y mayo', titulo: 'Dejar que pasaran los días', foto: 'fiebre', alt: 'Soldados ingleses enfermos, sentados en el barro del campamento bajo la lluvia',
        texto: 'Llegaban las lluvias, faltaba el agua y los barcos eran un hospital. Los desertores contaron que del 15 de marzo al 30 de abril ya faltaban cinco mil hombres, entre los combates y la enfermedad. La fiebre mató a más que los cañones.' }
    ],
    /* 27.400 a 30.000 según quién cuente: se dibuja la cifra menor. */
    fuerzas: [
      { quien: 'Venían entre 27.400 y 30.000', cientos: 274 },
      { quien: 'Los esperaban menos de 4.000', cientos: 40, nuestra: true }
    ],
    fotoQuienes: { foto: 'union', alt: 'Un patio lleno de sol y de polvo: negros con pañuelo rojo y un tambor, indígenas, gente del barrio y soldados, y entre ellos un oficial con una pierna de palo' },
    quienes: [
      'Los papeles de la época los cuentan así: mil cien soldados, trescientos milicianos, dos compañías de negros y mulatos libres y seiscientos indios flecheros. Con la gente de los navíos no llegaban a cuatro mil.',
      'En esa cuenta no salen los esclavos. Cartagena era uno de los mercados de gente más grandes de América, y muchos de los que ayudaron a defenderla seguían teniendo dueño cuando se fue la última vela. La esclavitud se acabó en Colombia el 1 de enero de 1852.'
    ],
    paso: [
      'Las fechas, las cuentas y los barcos.',
      'La espía de Jamaica, el «negro baqueano» que Lezo pidió en su diario y los veinte cañones escondidos en el monte.',
      'Las medallas que se acuñaron en Inglaterra por una victoria que no hubo.',
      'Las escaleras cortas, los que las soltaron para coger un fusil y los sesenta y cuatro heridos ingleses que entraron en hombros al hospital de la ciudad.',
      'La carne de tortuga que el general pidió para sus enfermos y el almirante le negó.',
      'Las fechas del mapa del comienzo, de 711 a 1741. La línea entre los dos colores es aproximada: la frontera de verdad iba y venía.'
    ],
    cine: [
      'Tomasa, su papá, Domingo y el flechero son inventados. De gente como ellos los papeles casi nunca guardaron el nombre.',
      'Las conversaciones.',
      'Que los flecheros atacaran la columna por el lado: los papeles dicen que estaban, no dónde.',
      'Que Lezo estuviera esa noche en San Lázaro es tradición. Los diarios no lo ponen ahí.',
      'La cara de Lezo: no quedó un retrato suyo hecho en vida. Lo del ojo, la pierna y el brazo sí es historia.'
    ],
    cuenta: [
      'De los que venían en la flota murieron entre 9.500 y 11.500, casi todos de fiebre. De los 3.600 que trajeron de las trece colonias volvieron unos 300.',
      'De los defensores murieron entre 600 y 800, según la fuente.',
      'Blas de Lezo murió el 7 de septiembre, en Cartagena. El 21 de octubre llegó la orden que lo destituía. Nadie sabe dónde está enterrado.'
    ],
    fuentes: [
      ['Diario de Blas de Lezo, manuscrito 1211 del Museo Naval', 'https://www.todoababor.es/historia/diario-blas-de-lezo-de-acaecido-cartagena-de-indias/'],
      ['Diario del sitio, Archivo General de Simancas', 'https://www.todoababor.es/historia/diario-cartagena-de-indias-13-de-marzo-hasta-21-de-mayo-1741-batalla-de-cartagena-de-indias/'],
      ['Cesáreo Fernández Duro, «Armada Española», tomo VI, con el diario inglés y la carta de Lezo', 'https://armada.defensa.gob.es/html/historiaarmada/tomo6/tomo_06_16.pdf'],
      ['Charles Knowles, que estuvo del lado inglés: «An Account of the Expedition to Carthagena», 1743', 'https://www.gutenberg.org/ebooks/27173'],
      ['«A Journal of the Expedition to Carthagena», 1744', 'https://www.gutenberg.org/ebooks/37276'],
      ['Las cifras de muertos, con sus autores', 'https://en.wikipedia.org/wiki/Battle_of_Cartagena_de_Indias'],
      ['La medalla de Vernon con «Don Blass» de rodillas, en el museo de Greenwich', 'https://www.rmg.co.uk/collections/objects/rmgc-object-38479'],
      ['El diario del primer viaje de Colón, en el resumen de Las Casas', 'https://es.wikisource.org/wiki/Diario_de_a_bordo_del_primer_viaje_de_Crist%C3%B3bal_Col%C3%B3n:_texto_completo'],
      ['Al-Ándalus, de la llegada en 711 a Granada en 1492', 'https://es.wikipedia.org/wiki/Reconquista'],
      ['El fin de la esclavitud en Colombia', 'https://es.wikipedia.org/wiki/Esclavitud_en_Colombia']
    ]
  },
  {
    id: 'pensacola-1781', anio: '1781', corto: 'Pensacola',
    titulo: 'Entrar primero',
    lugar: 'Pensacola, Florida, Estados Unidos',
    cuando: 'Del 9 de marzo al 10 de mayo de 1781',
    frase: 'El jefe de la escuadra no quiso meter más barcos. Entró el gobernador.',
    relato: [
      'La bahía estaba guardada por cañones ingleses y el primer navío había encallado. El jefe de la escuadra se negó a mandar otro. El 18 de marzo Bernardo de Gálvez, gobernador de la Luisiana, se subió al Gálveztown, un barco de su provincia, y pasó. Los demás lo siguieron.',
      'Con él peleaban soldados de Mallorca, irlandeses del regimiento de Hibernia y milicias de mulatos y negros libres de Cuba. El 8 de mayo una granada voló el polvorín de un reducto y por ahí entraron. Dos días después se rindió la plaza, en plena guerra de independencia de los Estados Unidos.'
    ],
    fuentes: [
      ['Revista General de Marina, octubre de 2025', 'https://armada.defensa.gob.es/archivo/rgm/2025/10/Parte1.pdf'],
      ['El sitio de Pensacola, con las unidades de cada bando', 'https://en.wikipedia.org/wiki/Siege_of_Pensacola']
    ]
  },
  {
    id: 'tenerife-1797', anio: '1797', corto: 'Tenerife',
    titulo: 'Pan y vino',
    lugar: 'Santa Cruz de Tenerife, España',
    cuando: 'Del 22 al 25 de julio de 1797',
    frase: 'Mil setecientos hombres, casi todos campesinos, contra la escuadra de Nelson.',
    relato: [
      'A Santa Cruz la defendían las Milicias Canarias: gente del campo que soltaba el trabajo cuando sonaba la alarma. Nelson traía entre dos mil y cuatro mil hombres, según quién cuente. En el desembarco de la madrugada del 25, un disparo le destrozó el brazo derecho.',
      'Los suyos quedaron cercados en el convento de Santo Domingo y capitularon. La gente de la isla les dio pan y vino antes de que se embarcaran, y curó a sus heridos en el hospital. Al otro día Nelson mandó una carta para dar las gracias.'
    ],
    fuentes: [
      ['«La gesta del 25 de julio de 1797», Ejército de Tierra', 'https://ejercito.defensa.gob.es/de/unidades/Santa_Cruz_De_Tenerife/cg_mcana/Localizacion/LA_GESTA_DEL_25_DE_JULIO_DE_1797.pdf'],
      ['La batalla, con las cifras de cada bando', 'https://en.wikipedia.org/wiki/Battle_of_Santa_Cruz_de_Tenerife_(1797)']
    ]
  },
  {
    id: 'buenos-aires-1807', anio: '1807', corto: 'Buenos Aires',
    titulo: 'Las azoteas',
    lugar: 'Buenos Aires, Argentina',
    cuando: 'Del 5 al 7 de julio de 1807',
    frase: 'Trece columnas entraron a la ciudad. Ninguna llegó a la plaza.',
    relato: [
      'El general Whitelocke traía unos diez mil hombres y los mandó en trece columnas hacia la Plaza Mayor. La ciudad había armado casi siete mil, entre soldados y milicias; una de ellas era de indios, pardos y morenos.',
      'Las calles eran rectas y cada casa fue una trinchera. Viejos, mujeres, niños y esclavos tiraban de todo desde las azoteas y las ventanas. Al anochecer las tropas inglesas no habían podido entrar al centro. El 7 de julio aceptaron irse de Buenos Aires, y también de Montevideo.'
    ],
    fuentes: [
      ['«5 de julio: la Defensa de Buenos Aires», Ejército Argentino', 'https://www.argentina.gob.ar/node/264908'],
      ['Las invasiones inglesas, con la lista de los cuerpos', 'https://es.wikipedia.org/wiki/Invasiones_Inglesas']
    ]
  },
  {
    id: 'rivas-1856', anio: '1856', corto: 'Rivas',
    titulo: 'Tres hombres con una tea',
    lugar: 'Rivas, Nicaragua',
    cuando: '11 de abril de 1856',
    frase: 'Tres se ofrecieron a quemar el caserón.',
    relato: [
      'William Walker llegó a Nicaragua con sus filibusteros, contratado por un bando de la guerra civil, y se quedó mandando en el país. Costa Rica salió a enfrentarlo. En Rivas los hombres de Walker se encerraron en el Mesón de Guerra, un caserón del que no había cómo sacarlos. La única manera era quemarlo.',
      'Primero fue el teniente Luis Pacheco, que cayó herido. Después Joaquín Rosales, un nicaragüense que peleaba en las filas de Costa Rica, y cayó también. Lo logró el soldado Juan Santamaría, y le costó la vida. Walker se retiró a Granada. Al ejército que volvió lo siguió el cólera: se calcula que en Costa Rica murieron diez mil personas.'
    ],
    fuentes: [
      ['Museo Histórico Cultural Juan Santamaría, Alajuela', 'https://museojuansantamaria.go.cr/wp-content/uploads/materiales/brochure_batalla_de_rivas.pdf'],
      ['La batalla de Rivas, hora por hora', 'https://es.wikipedia.org/wiki/Segunda_batalla_de_Rivas']
    ]
  },
  {
    id: 'puebla-1862', anio: '1862', corto: 'Puebla',
    titulo: 'Los de la sierra',
    lugar: 'Puebla, México',
    cuando: '5 de mayo de 1862',
    frase: 'La primera carga francesa la pararon campesinos con machete.',
    relato: [
      'El ejército francés, que tenía fama de ser el mejor del mundo, subió a los fuertes de Puebla. Adentro mandaba Ignacio Zaragoza, con menos gente. Al frente encontraron al Sexto Batallón de la Guardia Nacional: ciento quince hombres de Tetela de Ocampo, veintiséis de Zacapoaxtla y veintiséis de Xochiapulco, campesinos de la Sierra Norte, casi todos con machete.',
      'Los franceses atacaron los fuertes varias veces y se devolvieron a Orizaba. Al año siguiente regresaron con refuerzos y tomaron la ciudad. Ese 5 de mayo se sigue celebrando, en México y en Estados Unidos.'
    ],
    fuentes: [
      ['«El Tlacuache» 1088, Instituto Nacional de Antropología e Historia', 'https://inah.gob.mx/images/suplementos/tlacuache/1088/web/20230727_Tlacuache_1088.pdf'],
      ['La batalla de Puebla, con las cifras de cada bando', 'https://es.wikipedia.org/wiki/Batalla_de_Puebla']
    ]
  }
];
