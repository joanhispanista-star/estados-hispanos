/* =========================================================================
   EL FILTRO HISPANISTA DE LAS NOTICIAS
   =========================================================================
   QUÉ ES
   Las reglas que deciden qué titulares entran en la página de Noticias. Las
   lee el recolector (herramientas/noticias/recoger.js) y las lee la propia
   página, que las enseña al visitante: un filtro que no se puede ver es un
   editor escondido.

   QUÉ FILTRA, Y QUÉ NO
   Filtra por TEMA: lo que le interesa a un hispanista —la lengua, la
   integración, las causas y los límites, los hispanos de Estados Unidos, la
   historia común—. NO filtra por bando: si el Reino Unido reafirma su
   posición sobre las Malvinas, sale, porque es una noticia de la causa y
   quien la defiende tiene que conocerla. Un movimiento que solo lee lo que
   le da la razón pierde las discusiones.
   Tampoco juzga el tono. Unas palabras clave no saben si un titular es
   favorable o no, y fingir que lo saben sería mentir con aspecto de método.

   CÓMO SE LEE UNA REGLA
     claves  una de estas tiene que estar EN EL TITULAR. No vale que esté
             solo en el resumen: en la página no se publica el resumen, y un
             titular que no nombra el tema parecería puesto a dedo.
     con     además, una de estas tiene que estar en el titular o el resumen.
             Sirve para deshacer ambigüedades: «Gibraltar» a secas también es
             un equipo de fútbol.
     sin     si aparece una de estas, la regla no cuenta. «Malvinas
             Argentinas» es un partido del Gran Buenos Aires y un estadio.
     disputa el id de la ficha del mapa: la noticia enlaza con ella.
   Un término TODO EN MAYÚSCULAS (RAE, CELAC) se busca tal cual, con sus
   mayúsculas: «rae» en minúsculas es un verbo. El asterisco vale por
   cualquier terminación: hispanohablant* casa con hispanohablante(s).
   Tildes y mayúsculas no importan en lo demás.

   CAMBIARLO
   Añadir o quitar un término aquí cambia lo que sale en la siguiente pasada
   del recolector. No hay más sitios que tocar.
   ========================================================================= */

window.EH = window.EH || {};

EH.NOTICIAS_FILTRO = {
  version: '25 de diciembre de 2026',

  /* Lo que NUNCA entra, mire lo que mire el resto: el deporte. «Gibraltar»
     también juega al fútbol, y un 2-0 en Andorra no es una noticia de la
     causa. Se mira solo el titular. */
  fuera: ['gol', 'goles', 'goleada', 'champions', 'UEFA', 'FIFA', 'eliminatorias', 'playoff', 'play-off',
          'fase de ascenso', 'opciones de ascenso', 'penaltis', 'primera división', 'segunda división',
          'selección de gibraltar', 'lincoln red imps'],

  temas: [
    /* ------------------------------------------------------------------
       CAUSAS Y LÍMITES. Va la primera porque es la más concreta: cada
       regla apunta a una ficha del mapa.
       ------------------------------------------------------------------ */
    {
      id: 'causas', nombre: 'Causas y límites',
      explica: 'Las causas del Gran Plan y las disputas de tierra y mar del mapa.',
      reglas: [
        { disputa: 'argentina-reino-unido-malvinas',
          claves: ['islas malvinas', 'guerra de malvinas', 'causa malvinas', 'cuestión malvinas', 'falklands', 'falkland', 'sea lion'] },
        { disputa: 'argentina-reino-unido-malvinas',
          claves: ['tribunal del mar', 'tribunal internacional del derecho del mar', 'georgias del sur', 'sandwich del sur', 'atlántico sur'],
          con: ['malvinas', 'reino unido', 'británic*', 'londres', 'soberanía', 'sea lion'] },
        { disputa: 'argentina-reino-unido-malvinas',
          claves: ['malvinas'],
          con: ['soberanía', 'reino unido', 'británic*', 'londres', 'islas', 'isleñ*', 'kelper*', 'excombatiente*', 'veterano*', '1982', 'petróle*', 'pesca', 'tribunal', 'cancillería', 'canciller', 'ONU', 'descolonización', 'atlántico sur'],
          sin: ['partido de malvinas argentinas', 'municipio de malvinas argentinas', 'estadio malvinas argentinas', 'en malvinas argentinas', 'de malvinas argentinas', 'barrio malvinas', 'avenida malvinas', 'intendente'] },
        { disputa: 'gibraltar',
          claves: ['gibraltar'],
          con: ['peñón', 'soberanía', 'reino unido', 'británic*', 'verja', 'picardo', 'tratado', 'llanito*', 'colonia', 'brexit', 'schengen', 'albares', 'londres', 'aguas españolas', 'aguas territoriales'],
          sin: ['narcolancha*', 'hachís', 'alijo', 'patera*', 'selección de gibraltar', 'lincoln red imps'] },
        { disputa: 'guyana-venezuela-esequibo', claves: ['esequibo', 'guayana esequiba'] },
        { disputa: 'sahara-occidental-tierra',
          claves: ['sáhara occidental', 'frente polisario', 'polisario', 'saharaui*', 'MINURSO', 'RASD'] },
        { disputa: 'sahara-occidental-tierra', claves: ['sáhara'], con: ['marruecos', 'marroquí*', 'autonomía', 'autodeterminación', 'ONU', 'consejo de seguridad'] },
        { disputa: 'bolivia-chile-salida-al-mar',
          claves: ['salida al mar', 'demanda marítima', 'reivindicación marítima', 'mar para bolivia', 'silala'],
          con: ['bolivia', 'bolivian*', 'chile'] },
        { disputa: 'guatemala-belice', claves: ['belice'], con: ['guatemala', 'diferendo', 'sarstún', 'zapotillos', 'corte internacional', 'CIJ', 'territorial'] },
        { disputa: 'colombia-nicaragua-san-andres',
          claves: ['san andrés'],
          con: ['nicaragua', 'la haya', 'CIJ', 'meridiano 82', 'líneas de base', 'límite*', 'soberanía', 'aguas'] },
        { disputa: 'guinea-ecuatorial-gabon', claves: ['mbanié', 'mbañe'] },
        { disputa: 'guinea-ecuatorial-gabon', claves: ['guinea ecuatorial'], con: ['frontera', 'fronteras', 'soberanía', 'islotes', 'CIJ', 'corte internacional', 'la haya'] },
        { disputa: 'mar-de-china-meridional-laudo-2016',
          claves: ['mar de china meridional', 'mar de filipinas occidental', 'scarborough', 'ayungin', 'second thomas', 'spratly'],
          con: ['filipin*', 'manila'] },
        /* «reclama» a secas no vale de contexto: los policías de Ceuta también
           reclaman, y no la soberanía. */
        { disputa: 'ceuta-melilla', claves: ['ceuta', 'melilla', 'perejil'],
          con: ['soberanía', 'españolidad', 'anexión', 'aguas territoriales', 'reivindicación marroquí', 'reclamación marroquí', 'marruecos reclama', 'marruecos reivindica', 'ciudades ocupadas'] },
        { disputa: 'olivenza', claves: ['olivenza'], con: ['portugal', 'portugues*', 'soberanía'] },
        { disputa: 'chile-argentina-campo-de-hielo-sur', claves: ['campo de hielo sur', 'campos de hielo sur', 'hielos continentales'] },
        { disputa: 'guantanamo', claves: ['guantánamo'], con: ['base naval', 'devolución', 'soberanía', 'arriendo', 'cuba exige', 'territorio'] },
        { disputa: 'antartida-reclamos-superpuestos', claves: ['antártida', 'antártic*'], con: ['soberanía', 'reclam*', 'tratado antártico'] },
        /* Lo general: un pleito de límites de cualquiera de los nuestros. */
        { claves: ['diferendo', 'disputa territorial', 'límite marítimo', 'límites marítimos', 'frontera marítima', 'soberanía marítima', 'corte internacional de justicia', 'tribunal de la haya', 'derecho del mar', 'plataforma continental', 'zona económica exclusiva'],
          con: ['españa', 'méxico', 'guatemala', 'honduras', 'el salvador', 'nicaragua', 'costa rica', 'panamá', 'cuba', 'república dominicana', 'venezuela', 'colombia', 'ecuador', 'perú', 'bolivia', 'chile', 'argentina', 'paraguay', 'uruguay', 'guinea ecuatorial', 'puerto rico', 'filipinas'] },
        { claves: ['estatus de puerto rico', 'status de puerto rico', 'estadidad', 'independencia de puerto rico', 'descolonización de puerto rico', 'comité de descolonización'] },
        { claves: ['plebiscito'], con: ['puerto rico'] }
      ]
    },

    /* ------------------------------------------------------------------
       LENGUA Y CULTURA
       ------------------------------------------------------------------ */
    {
      id: 'lengua', nombre: 'Lengua y cultura',
      explica: 'El español en el mundo y las instituciones que lo cuidan.',
      reglas: [
        { claves: ['idioma español', 'lengua española', 'lengua castellana', 'idioma castellano', 'hispanohablant*', 'hispanoparlant*', 'hablantes de español', 'el español en', 'enseñanza del español', 'día del español', 'día del idioma', 'spanglish', 'judeoespañol', 'chabacano'] },
        { claves: ['real academia española', 'RAE', 'ASALE', 'academias de la lengua', 'academia de la lengua', 'instituto cervantes', 'premio cervantes', 'congreso de la lengua', 'congreso internacional de la lengua', 'diccionario de la lengua', 'fundéu', 'fundéurae'] },
        { claves: ['hispanidad', 'hispanismo', 'hispanista*', 'panhispán*', 'herencia hispana', 'mes de la herencia hispana', 'hispanic heritage', 'día de la raza', 'encuentro de dos mundos'] },
        { claves: ['12 de octubre'], sin: ['hospital'] },
        { claves: ['sefardí*', 'sefardita*', 'sefarad', 'ladino'], con: ['español*', 'lengua', 'judeoespañol', 'nacionalidad', 'herencia', 'comunidad', 'judí*'] },
        { claves: ['literatura hispanoamericana', 'literatura en español', 'letras hispánicas', 'cine en español', 'música en español', 'libro en español', 'premio princesa de asturias', 'premios princesa de asturias', 'premio rómulo gallegos', 'premio alfaguara', 'premio fil'] }
      ]
    },

    /* ------------------------------------------------------------------
       INTEGRACIÓN
       ------------------------------------------------------------------ */
    {
      id: 'integracion', nombre: 'Integración',
      explica: 'Lo que acerca a los países hispanos entre sí: cumbres, tratados, títulos, pasaportes.',
      reglas: [
        { claves: ['cumbre iberoamericana', 'SEGIB', 'secretaría general iberoamericana', 'comunidad iberoamericana', 'iberoaméric*', 'iberoameric*', 'hispanoaméric*', 'hispanoameric*', 'iberosfera'] },
        { claves: ['CELAC', 'mercosur', 'alianza del pacífico', 'comunidad andina', 'SICA', 'parlamento andino', 'parlatino', 'parlacen', 'integración latinoamericana', 'integración regional', 'integración centroamericana', 'unión latinoamericana', 'OEI'] },
        { claves: ['doble nacionalidad', 'nacionalidad española', 'ley de nietos', 'homologación de títulos', 'convalidación de títulos', 'reconocimiento de títulos'],
          con: ['españa', 'español*', 'iberoameric*', 'latinoameric*', 'hispan*', 'sefard*'] },
        /* La Corona en América: una visita de Estado es integración, guste o no. */
        { claves: ['felipe vi', 'rey felipe', 'rey de españa', 'reyes de españa'],
          con: ['méxico', 'guatemala', 'honduras', 'el salvador', 'nicaragua', 'costa rica', 'panamá', 'cuba', 'república dominicana', 'venezuela', 'colombia', 'ecuador', 'perú', 'bolivia', 'chile', 'argentina', 'paraguay', 'uruguay', 'puerto rico', 'guinea ecuatorial', 'filipinas', 'iberoameric*', 'latinoameric*', 'américa latina'] }
      ]
    },

    /* ------------------------------------------------------------------
       LOS HISPANOS DE ESTADOS UNIDOS
       La inmigración del día a día queda fuera a propósito: son cientos de
       titulares diarios y taparían todo lo demás. Aquí entra el peso de la
       comunidad —su número, su voto, su lengua—, que es lo que el sitio
       cuenta en eeuu.html.
       ------------------------------------------------------------------ */
    {
      id: 'eeuu', nombre: 'Hispanos de EE. UU.',
      explica: 'El peso de los 68 millones: su número, su voto y su lengua. No la crónica diaria de la inmigración.',
      reglas: [
        { claves: ['hispanos en estados unidos', 'hispanos en ee.uu', 'hispanos en eeuu', 'hispanos de estados unidos', 'latinos en estados unidos', 'latinos en ee.uu', 'latinos en eeuu', 'comunidad hispana', 'población hispana', 'voto latino', 'voto hispano', 'votantes latinos', 'votantes hispanos', 'electorado latino', 'electorado hispano', 'español en estados unidos', 'english only', 'hispanos representan', 'latinos representan', 'pib latino', 'economía latina', 'poder adquisitivo de los latinos', 'poder adquisitivo de los hispanos'] },
        { claves: ['idioma oficial'], con: ['estados unidos', 'ee.uu', 'eeuu', 'inglés'] }
      ]
    },

    /* ------------------------------------------------------------------
       HISTORIA Y PATRIMONIO
       ------------------------------------------------------------------ */
    {
      id: 'historia', nombre: 'Historia y patrimonio',
      explica: 'La historia común y lo que queda de ella: archivos, pecios, monumentos y las polémicas sobre cómo contarla.',
      reglas: [
        /* Blas de Lezo es también un barrio de Cartagena: un arroyo que se
           lleva un carro en «Blas de Lezo» no es historia. */
        { claves: ['blas de lezo'], con: ['almirante', 'batalla', '1741', 'marino', 'armada', 'estatua', 'monumento', 'homenaje', 'museo', 'historia', 'vernon', 'película', 'serie', 'novela', 'libro', 'exposición', 'fragata'] },
        { claves: ['elcano', 'galeón de manila', 'nao de china', 'carrera de indias', 'archivo de indias', 'archivo general de indias', 'leyenda negra', 'virreinato', 'virreinal', 'imperio español', 'monarquía hispánica', 'leyes de indias', 'escuela de salamanca', 'francisco de vitoria', 'bartolomé de las casas', 'expedición balmis', 'isabel zendal', 'junípero serra', 'camino real de tierra adentro', 'hernán cortés', 'cristóbal colón', 'estatua de colón', 'monumento a colón', 'galeón san josé', 'nuestra señora de las mercedes', 'batalla de lepanto', 'tercios', 'quinto centenario', 'v centenario'] },
        { claves: ['magallanes'], con: ['expedición', 'vuelta al mundo', 'circunnavegación', 'elcano', 'centenario', 'estrecho'] },
        { claves: ['conquista de méxico', 'conquista de américa', 'conquista española', 'época colonial', 'pasado colonial', 'colonización española'] },
        { claves: ['pedir perdón', 'pida perdón', 'disculpa*', 'perdón'], con: ['conquista', 'corona española', 'rey de españa', 'felipe vi', 'colonización'] },
        { claves: ['pecio', 'galeón'], con: ['español*', 'colombia', 'cartagena', 'tesoro', 'arqueolog*', 'siglo xvi', 'siglo xvii', 'siglo xviii'] }
      ]
    }
  ]
};
