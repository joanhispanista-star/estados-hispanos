/* =========================================================================
   LAS RUTAS — los viajes que juntaron a estos pueblos
   =========================================================================
   El globo las recorre como una escena de cine: el barco sale, la cámara lo
   sigue y cada puerto dice su fecha (ver «LOS VIAJES» en globo.js).

   QUÉ ES VERDAD Y QUÉ ES TRAZO
   Los lugares con nombre y su fecha salen de las fuentes de cada ruta. La
   línea entre dos lugares es aproximada: sigue los vientos y las corrientes
   que se conocen, pero nadie guardó el rastro exacto. La página lo dice.

   POR QUÉ ESTÁ LA TRATA
   Porque también juntó a estos pueblos, a la fuerza. Una lista de rutas con
   Colón y sin los barcos de esclavizados sería la mitad de la historia
   contada como si fuera entera.

   CÓMO SE ESCRIBE UN CAMINO
   [lon, lat]                    → un punto por el que pasa la línea
   [lon, lat, 'lugar']           → una parada
   [lon, lat, 'lugar', 'fecha']  → una parada con su fecha
   Con dos caminos, los dos avanzan a la vez y la cámara sigue al primero.
   `cerca` es cuánto se acerca el globo. Fechas comprobadas el 24-dic-2026.
   ========================================================================= */

window.EH = window.EH || {};

EH.RUTAS = {
  nota: 'Los lugares y las fechas salen de las fuentes. La línea entre un puerto y otro es aproximada: nadie guardó el rastro exacto.',
  lista: [
    {
      id: 'primer-viaje', titulo: 'El primer cruce', anos: '1492 a 1493', cerca: 1.75,
      entrada: 'De Palos a Guanahaní, y la vuelta por las Azores.',
      caminos: [[
        [-6.89, 37.23, 'Palos de la Frontera', '3 de agosto de 1492'], [-13.5, 31.6],
        [-17.11, 28.09, 'La Gomera', 'zarpan el 6 de septiembre'], [-30, 27.4], [-48, 27.1], [-63, 26],
        [-74.5, 24.05, 'Guanahaní', '12 de octubre de 1492'],
        [-76.1, 21.1, 'Cuba', '28 de octubre'], [-74.1, 20.5],
        [-73.38, 19.82, 'La Española', '6 de diciembre'], [-71.2, 20.1],
        [-69.2, 19.35, 'Samaná', 'regresan el 16 de enero de 1493'], [-60, 30], [-45, 36.4],
        [-25.1, 36.97, 'Azores', 'febrero de 1493'],
        [-9.3, 38.65, 'Lisboa', 'marzo de 1493'], [-9.4, 37],
        [-6.89, 37.23, 'Palos de la Frontera', '15 de marzo de 1493']
      ]],
      texto: 'Treinta y seis días de La Gomera a una isla que su gente llamaba Guanahaní. Para Europa empezaba otro mundo. Para quienes ya vivían allí, también: los lucayos que recibieron a Colón fueron esclavizados y desaparecieron en una generación.',
      fuente: 'Diario del primer viaje, en la copia de Bartolomé de las Casas.'
    },
    {
      id: 'vuelta-al-mundo', titulo: 'La primera vuelta al mundo', anos: '1519 a 1522', cerca: 1.15,
      entrada: 'Cinco naves salieron de Sanlúcar. Volvió una.',
      caminos: [[
        [-6.36, 36.78, 'Sanlúcar de Barrameda', '20 de septiembre de 1519'], [-17, 27.4], [-20, 14], [-24, 3], [-34, -9],
        [-43.2, -23, 'Río de Janeiro', '13 de diciembre'], [-49, -31],
        [-56.5, -35.3, 'Río de la Plata', '12 de enero de 1520'], [-62, -43],
        [-67.6, -49.4, 'San Julián', 'invernan desde el 31 de marzo'],
        [-68.2, -52.5, 'La boca del estrecho', '21 de octubre'], [-71.5, -53.8],
        [-74.9, -52.7, 'El Pacífico', '28 de noviembre de 1520'], [-77, -40], [-96, -25], [-140, -13], [-168, 3], [172, 11],
        [144.7, 13.4, 'Guam', '6 de marzo de 1521'], [130, 11],
        [123.95, 10.3, 'Mactán', 'muere Magallanes, 27 de abril'], [121, 7], [115.2, 5.4], [122, 6],
        [127.4, 0.65, 'Tidore, en las Molucas', '8 de noviembre'], [126.5, -4],
        [124.5, -9.2, 'Timor', '25 de enero de 1522'], [110, -20], [85, -35], [55, -40], [35, -38.6],
        [18.4, -35.3, 'Cabo de Buena Esperanza', '22 de mayo'], [8, -18], [-9, -2], [-18.2, 9],
        [-23.5, 14.9, 'Cabo Verde', '9 de julio'], [-27.6, 24], [-24, 35.4], [-13, 37],
        [-6.36, 36.78, 'Sanlúcar de Barrameda', '6 de septiembre de 1522']
      ]],
      texto: 'Volvió una sola nave, la Victoria, con dieciocho de los hombres que habían partido. Magallanes murió en Mactán, donde Filipinas honra a Lapulapu, el jefe que lo venció. La trajo a casa Juan Sebastián Elcano, de Guetaria.',
      fuente: 'Antonio Pigafetta, que iba a bordo; Instituto Geográfico Nacional de España, «La primera vuelta al mundo».'
    },
    {
      id: 'galeon-de-manila', titulo: 'El Galeón de Manila', anos: '1565 a 1815', cerca: 1.15,
      entrada: 'Dos siglos y medio uniendo Asia con México.',
      caminos: [[
        [-99.9, 16.8, 'Acapulco', 'zarpa en marzo o abril'], [-115, 13.2], [-140, 12.5], [-165, 12.8], [175, 13],
        [144.7, 13.3, 'Guam', 'la escala'], [131, 13], [124.3, 12.6],
        [120.95, 14.5, 'Manila', 'seda, porcelana y especias'], [121.6, 12.8], [125.2, 13.2], [135, 25], [146, 34], [165, 38.4], [-175, 39], [-145, 38.6], [-128, 38.4],
        [-122.2, 36.4, 'La costa de California', 'el tornaviaje'], [-114.6, 27.5], [-109.8, 22.6], [-105.8, 19.6],
        [-99.9, 16.8, 'Acapulco', 'y otra vez, durante 250 años']
      ]],
      texto: 'Ir de México a Filipinas era fácil; volver, no. En 1565 fray Andrés de Urdaneta encontró la corriente que trae los barcos de regreso, y Manila y Acapulco fueron vecinas hasta 1815. De ahí vienen el mantón de Manila y el «tiyangge» filipino, que es el tianguis mexicano. En esas bodegas viajó también gente esclavizada de Asia, a la que en México llamaron «chinos».',
      fuente: 'William L. Schurz, «The Manila Galleon»; Tatiana Seijas, «Asian Slaves in Colonial Mexico».'
    },
    {
      id: 'trata', titulo: 'El barco que nadie eligió', anos: 'siglos XVI a XIX', cerca: 1.5,
      entrada: 'De África a Cartagena, Veracruz y La Habana, por la fuerza.',
      caminos: [
        [[13.2, -8.8, 'Luanda'], [0, -7], [-18, -2], [-35, 3], [-50, 9], [-61, 12.6], [-70, 13.2], [-75.55, 10.4, 'Cartagena de Indias']],
        [[-16.2, 12.2, 'Cacheu'], [-30, 13], [-50, 14.6], [-62, 15.2], [-73, 17], [-80, 19.4], [-86, 21.9], [-92, 20.8], [-96.1, 19.2, 'Veracruz']],
        [[4.6, 6, 'Golfo de Benín'], [-6, 2], [-22, 3], [-42, 9], [-58, 15.6], [-66, 19.8], [-75.5, 22.4], [-82.35, 23.15, 'La Habana']]
      ],
      texto: 'Más de dos millones de personas esclavizadas desembarcaron en la América española, y dos de cada tres antes de 1810. Cartagena de Indias y Veracruz fueron las dos puertas principales; en el siglo XIX, La Habana. Cuba abolió la esclavitud en 1886. Sin ellas y sin sus hijos no se explican ni la música, ni la cocina, ni los ejércitos que hicieron las independencias.',
      fuente: 'Alex Borucki, David Eltis y David Wheat, «Atlantic History and the Slave Trade to Spanish America», American Historical Review, 2015.'
    },
    {
      id: 'vacuna', titulo: 'La vacuna que viajó en niños', anos: '1803 a 1806', cerca: 1.25,
      entrada: 'Veintidós huérfanos la llevaron en el brazo al otro lado del mar.',
      caminos: [
        [
          [-8.4, 43.4, 'La Coruña', '30 de noviembre de 1803'], [-13, 36],
          [-16.2, 28.45, 'Santa Cruz de Tenerife', 'hasta el 6 de enero de 1804'], [-30, 24], [-50, 19.6],
          [-66.1, 18.5, 'San Juan de Puerto Rico', '9 de febrero'],
          [-68, 10.6, 'Puerto Cabello', '20 de marzo'], [-72, 15], [-80, 18.6], [-85.4, 21.4],
          [-82.35, 23.15, 'La Habana', '26 de mayo'], [-88, 22.6],
          [-96.1, 19.2, 'Veracruz'], [-99.13, 19.43, 'Ciudad de México'],
          [-99.9, 16.85, 'Acapulco', '8 de febrero de 1805'], [-140, 12.8], [175, 13], [145, 13.6], [124.3, 12.6],
          [120.95, 14.55, 'Manila', '15 de abril de 1805'],
          [113.55, 22.1, 'Macao', 'septiembre de 1805'], [111, 12], [106.4, -3], [104.6, -7], [80, -20], [45, -36], [18, -36.4],
          [-5.7, -15.95, 'Santa Elena', '1806'], [-20, 5], [-27, 25], [-18, 37],
          [-9.3, 38.65, 'Lisboa', '14 de agosto de 1806']
        ],
        [
          [-68, 10.6], [-66.93, 10.65, 'La Guaira', 'aquí se dividen'], [-71.5, 12.8],
          [-75.55, 10.4, 'Cartagena de Indias'], [-74.08, 4.6, 'Bogotá'], [-78.5, -0.2, 'Quito'],
          [-77.03, -12.05, 'Lima'], [-71.5, -16.4], [-66.16, -17.4, 'Cochabamba', 'muere Salvany, 1810']
        ]
      ],
      texto: 'Sin neveras, la única forma de llevar viva la vacuna de la viruela era pasarla de brazo en brazo. La cruzaron veintidós niños huérfanos, de dos en dos, al cuidado de Isabel Zendal. El doctor Balmis la llevó hasta Filipinas y China; Salvany murió llevándola por los Andes. En Cuba, los relevos fueron tres niñas esclavizadas.',
      fuente: 'Asociación Española de Pediatría, «En el nombre de los niños»; Mark y Rigau-Pérez, Bulletin of the History of Medicine, 2009.'
    },
    {
      id: 'guayaquil', titulo: 'Dos caminos a Guayaquil', anos: '1817 a 1822', cerca: 2.5,
      entrada: 'San Martín sube, Bolívar baja, y se encuentran.',
      caminos: [
        [
          [-68.85, -32.89, 'Mendoza', 'enero de 1817'], [-70.1, -32.3],
          [-70.7, -33, 'Chacabuco', '12 de febrero de 1817'], [-70.65, -33.45],
          [-71.6, -33.05, 'Valparaíso', '20 de agosto de 1820'], [-74, -28], [-77, -18.5],
          [-76.25, -13.83, 'Paracas', '8 de septiembre de 1820'],
          [-77.03, -12.05, 'Lima', 'independencia, 28 de julio de 1821'], [-80.6, -8.5], [-81.8, -4.8], [-80.6, -3],
          [-79.9, -2.2, 'Guayaquil', '26 de julio de 1822']
        ],
        [
          [-63.55, 8.13, 'Angostura', 'febrero de 1819'],
          [-69.14, 7.56, 'Mantecal', '26 de mayo de 1819'], [-71.73, 6.46, 'Tame', '12 de junio'], [-72.4, 6],
          [-73.43, 5.45, 'Boyacá', '7 de agosto de 1819'], [-74.08, 4.6, 'Bogotá', '10 de agosto'], [-72.5, 7.9],
          [-68.16, 10, 'Carabobo', '24 de junio de 1821'], [-72.5, 7.9], [-74.08, 4.6], [-76.6, 2.44],
          [-78.5, -0.2, 'Quito', 'junio de 1822'],
          [-79.9, -2.2, 'Guayaquil', '11 de julio de 1822']
        ]
      ],
      texto: 'San Martín cruzó los Andes desde Mendoza y subió por el Pacífico. Bolívar salió de Angostura y bajó por la cordillera. Se vieron a solas en Guayaquil el 26 y el 27 de julio de 1822. No quedó acta de lo que hablaron. Dos meses después, San Martín dejó el mando.',
      fuente: 'Cartas de Bolívar a Santander, julio de 1822; Instituto Nacional Sanmartiniano.'
    }
  ]
};
