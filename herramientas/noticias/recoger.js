#!/usr/bin/env node
/* =========================================================================
   EL RECOLECTOR DE NOTICIAS
   =========================================================================
   QUÉ HACE
   Lee los RSS de los medios de medios.json, se queda con los titulares que
   pasan el filtro hispanista (activos/js/noticias-filtro.js), junta los que
   cuentan la misma historia y escribe la instantánea que enseña noticias.html.

   POR QUÉ CORRE AQUÍ Y NO EN EL NAVEGADOR DEL VISITANTE
   Un navegador no puede leer casi ningún RSS ajeno (CORS), y la salida
   habitual —pasar por un «puente» público— rompe una promesa de este sitio:
   no contarle a ningún tercero quién está mirando. Aquí los feeds los lee
   esta herramienta, en el computador de quien publica o en un robot de
   GitHub, y la página solo enseña el resultado. El navegador del visitante
   no toca ningún medio hasta que él pulsa un titular.

   LO QUE NO HACE, A PROPÓSITO (las dos reglas de Prisma)
   - No redacta. Cada noticia es el titular literal del medio, con su nombre,
     su país y desde dónde mira. El que no redacta no puede inventar.
   - No elige a dedo. El orden sale de contar medios, países y posiciones del
     espectro. Mismos titulares, misma página: se puede auditar.
   Tampoco guarda el resumen ni la imagen de la noticia: el resumen es texto
   del medio y la imagen obligaría al navegador a visitarlo sin permiso.

   USO
     node recoger.js                    recoge y escribe activos/js/noticias-datos.js
     node recoger.js --json f.json      además deja la instantánea en JSON
     node recoger.js --previa URL       parte de esa instantánea (la del robot)
     node recoger.js --traer URL        solo copia esa instantánea a la carpeta
     node recoger.js --probar f.json    prueba los feeds de una lista candidata
   Sin dependencias: Node 18 o superior.
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const AQUI = __dirname;
const PLATAFORMA = path.join(AQUI, '..', '..');
const RUTA_FILTRO = path.join(PLATAFORMA, 'activos', 'js', 'noticias-filtro.js');
const RUTA_DISPUTAS = path.join(PLATAFORMA, 'activos', 'js', 'disputas.js');
const RUTA_DATOS = path.join(PLATAFORMA, 'activos', 'js', 'noticias-datos.js');
const RUTA_MEDIOS = path.join(AQUI, 'medios.json');

/* Cuánto dura una noticia en la página. Los temas de aquí no dan cien
   titulares al día: con tres días la página saldría medio vacía, y una
   causa se sigue por semanas. */
const VENTANA_DIAS = 30;
const TOPE_TITULARES = 500;
/* Como mucho diez titulares por medio. Un medio dedicado a una sola causa
   pasa el filtro con todo lo que publica, y sin tope la página entera
   sería suya. */
const TOPE_POR_MEDIO = 10;
/* Y menos a los que no son prensa: una institución que habla de sí misma
   publica diez notas de trámite al día, y un medio de causa, diez de la suya. */
const TOPE_POR_TIPO = { institucional: 4, causa: 5 };
const A_LA_VEZ = 8;
const ESPERA_MS = 15000;

/* Se presenta como lo que es. Un lector de RSS que se hace pasar por un
   navegador consigue algún feed más, pero a costa de mentirle al medio. */
const QUIEN_SOY = 'Mozilla/5.0 (compatible; EstadosHispanosNoticias/1.0; lector de RSS; +https://joanhispanista-star.github.io/estados-hispanos/noticias.html)';

/* ---------------------------------------------------------------------
   BAJAR Y LEER UN FEED
   --------------------------------------------------------------------- */
async function bajar(url) {
  const ctl = new AbortController();
  const reloj = setTimeout(function () { ctl.abort(); }, ESPERA_MS);
  try {
    const r = await fetch(url, {
      signal: ctl.signal, redirect: 'follow',
      headers: {
        'User-Agent': QUIEN_SOY,
        'Accept': 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5',
        'Accept-Language': 'es'
      }
    });
    if (!r.ok) return { ok: false, estado: String(r.status) };
    const buf = Buffer.from(await r.arrayBuffer());
    /* La codificación la dice el propio XML en su primera línea, y manda
       sobre la cabecera HTTP: hay medios que sirven ISO-8859-1 anunciando
       UTF-8, y sin esto «Peñón» llega como «PeÃ±Ã³n» y no casa con nada. */
    let juego = (/charset=([\w-]+)/i.exec(r.headers.get('content-type') || '') || [])[1];
    const prologo = /encoding=["']([\w-]+)["']/i.exec(buf.slice(0, 200).toString('latin1'));
    if (prologo) juego = prologo[1];
    let texto;
    try { texto = new TextDecoder((juego || 'utf-8').toLowerCase()).decode(buf); }
    catch (e) { texto = buf.toString('utf8'); }
    return { ok: true, estado: '200', texto: texto };
  } catch (e) {
    return { ok: false, estado: e.name === 'AbortError' ? 'tiempo' : ((e.cause && e.cause.code) || 'red') };
  } finally {
    clearTimeout(reloj);
  }
}

const ENTIDADES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü',
  Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', Uuml: 'Ü',
  iexcl: '¡', iquest: '¿', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’',
  ndash: '–', mdash: '—', hellip: '…', deg: '°', euro: '€', ordm: 'º', ordf: 'ª', middot: '·'
};
function entidades(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, function (todo, e) {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n > 0 && n < 0x10ffff ? String.fromCodePoint(n) : '';
    }
    return Object.prototype.hasOwnProperty.call(ENTIDADES, e) ? ENTIDADES[e] : todo;
  });
}
/* Dos pasadas de entidades: muchos feeds las escapan dos veces
   («&amp;quot;»), y con una sola el titular sale con «&quot;» a la vista. */
function limpio(s) {
  s = String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  s = entidades(s).replace(/<[^>]+>/g, ' ');
  return entidades(s).replace(/\s+/g, ' ').trim();
}
function campo(bloque, nombre) {
  const m = new RegExp('<' + nombre + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + nombre + '>', 'i').exec(bloque);
  return m ? m[1] : '';
}
function leerFeed(xml) {
  const out = [];
  const re = /<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(xml))) {
    const b = m[2];
    const titulo = limpio(campo(b, 'title'));
    if (!titulo) continue;
    let enlace = limpio(campo(b, 'link'));
    if (!/^https?:\/\//i.test(enlace)) {
      /* Atom: el enlace va en un atributo, y puede haber varios. */
      const todos = b.match(/<link\b[^>]*>/gi) || [];
      const bueno = todos.find(function (l) { return /rel=["']alternate["']/i.test(l); }) ||
                    todos.find(function (l) { return !/rel=/i.test(l); }) || todos[0];
      const h = bueno && /href=["']([^"']+)["']/i.exec(bueno);
      enlace = h ? entidades(h[1]) : '';
    }
    if (!/^https?:\/\//i.test(enlace)) {
      const g = limpio(campo(b, 'guid') || campo(b, 'id'));
      if (/^https?:\/\//i.test(g)) enlace = g;
    }
    if (!/^https?:\/\//i.test(enlace)) continue;
    const f = limpio(campo(b, 'pubDate') || campo(b, 'published') || campo(b, 'updated') || campo(b, 'dc:date'));
    let t = f ? Date.parse(f) : 0;
    if (isNaN(t)) t = 0;
    out.push({ titulo: titulo, enlace: enlace.trim(), t: t, resumen: limpio(campo(b, 'description') || campo(b, 'summary')).slice(0, 500) });
  }
  return out;
}

async function enTandas(lista, cuantos, fn) {
  const out = new Array(lista.length);
  let i = 0;
  async function obrero() {
    while (i < lista.length) { const k = i++; out[k] = await fn(lista[k], k); }
  }
  await Promise.all(Array.from({ length: Math.min(cuantos, lista.length) }, obrero));
  return out;
}

/* "feeds" son direcciones ALTERNATIVAS del mismo feed: se prueba la primera
   y, si no responde o viene vacía, la siguiente. "secciones" son feeds
   DISTINTOS del mismo medio (Cultura, Internacional…): se leen todos y se
   suman, sin repetir enlaces. Van bajo un solo medio para que, al contar
   quién cubre una historia, El País no cuente como siete. */
async function leerMedio(medio) {
  let ultimo = 'sin feed', items = [], feed = '';
  for (const url of medio.feeds) {
    const r = await bajar(url);
    if (!r.ok) { ultimo = r.estado; continue; }
    const leidos = leerFeed(r.texto);
    if (leidos.length) { items = leidos; feed = url; break; }
    ultimo = 'vacío';
  }
  for (const url of (medio.secciones || [])) {
    const r = await bajar(url);
    if (r.ok) items = items.concat(leerFeed(r.texto));
  }
  const visto = {};
  items = items.filter(function (it) { if (visto[it.enlace]) return false; visto[it.enlace] = 1; return true; });
  return items.length ? { ok: true, estado: '200', feed: feed, items: items } : { ok: false, estado: ultimo, items: [] };
}

/* ---------------------------------------------------------------------
   EL FILTRO
   --------------------------------------------------------------------- */
function sinTildes(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function llano(s) { return sinTildes(s).toLowerCase().replace(/\s+/g, ' '); }

function compilar(termino) {
  /* SIGLA: todo mayúsculas → se busca con sus mayúsculas. */
  const sigla = termino === termino.toUpperCase() && /[A-Z]{2,}/.test(termino);
  const base = sigla ? sinTildes(termino) : llano(termino);
  const cuerpo = base.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[a-z0-9]*').replace(/ /g, '\\s+');
  return { sigla: sigla, re: new RegExp('(^|[^A-Za-z0-9])' + cuerpo + '($|[^A-Za-z0-9])') };
}
function cargarFiltro() {
  const caja = { window: {} };
  caja.EH = caja.window.EH = {};
  vm.runInNewContext(fs.readFileSync(RUTA_FILTRO, 'utf8'), caja);
  const F = caja.EH.NOTICIAS_FILTRO;
  /* Cada regla que apunta a una disputa tiene que apuntar a una que exista:
     un id mal escrito daría un botón «Ver en el mapa» que no lleva a nada. */
  let ids = null;
  try {
    const d = { window: {} };
    d.EH = d.window.EH = {};
    vm.runInNewContext(fs.readFileSync(RUTA_DISPUTAS, 'utf8'), d);
    ids = {};
    d.EH.DISPUTAS.lista.forEach(function (x) { ids[x.id] = 1; });
  } catch (e) { /* sin disputas.js no se puede comprobar; se sigue */ }
  F._fuera = (F.fuera || []).map(compilar);
  F.temas.forEach(function (tema) {
    tema.reglas.forEach(function (r) {
      if (r.disputa && ids && !ids[r.disputa]) throw new Error('El filtro apunta a una disputa que no existe: ' + r.disputa);
      r._claves = r.claves.map(compilar);
      r._con = r.con ? r.con.map(compilar) : null;
      r._sin = r.sin ? r.sin.map(compilar) : null;
    });
  });
  return F;
}
function casa(c, textoOriginal, textoLlano) {
  return c.re.test(c.sigla ? textoOriginal : textoLlano);
}
/* Devuelve los temas por los que entra un titular, o null.
   "guardado": el titular viene de una instantánea anterior y ya no trae su
   resumen. El contexto ("con") se comprobó el día que entró y no se puede
   volver a comprobar sin el resumen, así que no se exige; las claves, lo que
   queda fuera y los "sin" sí se vuelven a mirar. */
function filtrar(F, item, guardado) {
  const tO = sinTildes(item.titulo), tL = llano(item.titulo);
  const todoO = tO + ' . ' + sinTildes(item.resumen || ''), todoL = tL + ' . ' + llano(item.resumen || '');
  const temas = [];
  let disputa = '';
  if (F._fuera.some(function (c) { return casa(c, tO, tL); })) return null;
  if (/\(\d+\s*-\s*\d+\)/.test(item.titulo)) return null;          // un marcador: (2-0)
  F.temas.forEach(function (tema) {
    for (const r of tema.reglas) {
      if (!r._claves.some(function (c) { return casa(c, tO, tL); })) continue;
      if (!guardado && r._con && !r._con.some(function (c) { return casa(c, todoO, todoL); })) continue;
      if (r._sin && r._sin.some(function (c) { return casa(c, todoO, todoL); })) continue;
      if (temas.indexOf(tema.id) < 0) temas.push(tema.id);
      if (r.disputa && !disputa) disputa = r.disputa;
      break;
    }
  });
  return temas.length ? { temas: temas, disputa: disputa } : null;
}

/* ---------------------------------------------------------------------
   JUNTAR LA MISMA HISTORIA
   Dos titulares son la misma historia si comparten al menos tres palabras
   de peso Y se parecen en más de un 45 %. Con solo «tres palabras», como en
   la portada de Prisma, aquí se fundiría todo: los titulares de una causa
   comparten siempre «Malvinas», «Argentina» y «Reino Unido».
   --------------------------------------------------------------------- */
const HUECAS = new Set(('para como pero este esta esto esos esas entre sobre tras desde hasta porque cuando donde segun tambien contra ' +
  'video vivo ultima hora ultimas nuevo nueva noticia noticias tiene hace dice sera millones anos dias mundo pais paises ' +
  'gobierno presidente anuncia nuevos nuevas puede podria seran estan fueron sido habra todos todas mas menos').split(' '));
function fichas(titulo) {
  const s = new Set();
  (llano(titulo).match(/[a-z0-9]{4,}/g) || []).forEach(function (w) { if (!HUECAS.has(w)) s.add(w); });
  return s;
}
function juntar(items) {
  const grupos = [];
  items.slice().sort(function (a, b) { return b.t - a.t; }).forEach(function (it) {
    const f = fichas(it.ti);
    let mejor = null, mejorP = 0;
    for (const g of grupos) {
      if (Math.abs(g.t - it.t) > 4 * 86400000) continue;        // dos historias a una semana de distancia no son la misma
      let comunes = 0;
      f.forEach(function (w) { if (g.f.has(w)) comunes++; });
      const parecido = comunes / (f.size + g.f.size - comunes || 1);
      if (comunes >= 3 && parecido >= 0.38 && parecido > mejorP) { mejor = g; mejorP = parecido; }
    }
    if (mejor) { mejor.items.push(it); }
    else grupos.push({ f: f, t: it.t, items: [it] });
  });
  return fundirPorNombres(grupos);
}

/* Segunda pasada, la de Prisma: dos titulares del mismo hecho pueden no
   compartir casi ninguna palabra («ingresa este domingo en la RAE» y
   «ingresará mañana a la RAE»), pero sí los NOMBRES PROPIOS. Se funden dos
   grupos si comparten dos nombres propios que sean RAROS —que salgan en
   pocos titulares—. «Malvinas» o «Argentina» están en media página y no
   valen; «Sergio» y «Ramírez» solo en esa historia. */
function nombresDe(g) {
  const s = new Set();
  g.items.forEach(function (a) {
    (sinTildes(a.ti).match(/\b[A-Z][a-z]{3,}\b/g) || []).forEach(function (w) { s.add(w.toLowerCase()); });
  });
  return s;
}
function fundirPorNombres(grupos) {
  const N = grupos.map(nombresDe);
  const veces = {};
  N.forEach(function (s) { s.forEach(function (w) { veces[w] = (veces[w] || 0) + 1; }); });
  const padre = grupos.map(function (_, i) { return i; });
  const raiz = function (i) { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; };
  for (let i = 0; i < grupos.length; i++) {
    for (let j = i + 1; j < grupos.length; j++) {
      if (Math.abs(grupos[i].t - grupos[j].t) > 3 * 86400000) continue;
      let raros = 0;
      N[i].forEach(function (w) { if (N[j].has(w) && veces[w] <= 3) raros++; });
      if (raros >= 2) { const a = raiz(i), b = raiz(j); if (a !== b) padre[a] = b; }
    }
  }
  const fundidos = {};
  grupos.forEach(function (g, i) {
    const r = raiz(i);
    if (!fundidos[r]) fundidos[r] = { f: g.f, t: g.t, items: [] };
    fundidos[r].items = fundidos[r].items.concat(g.items);
    fundidos[r].t = Math.max(fundidos[r].t, g.t);
  });
  return Object.keys(fundidos).map(function (k) { return fundidos[k]; });
}

/* El orden «lo que más medios cuentan», con la fórmula de Prisma: medios
   independientes × países × posiciones del espectro, con más peso a lo
   reciente. La frescura va en días y no en horas porque la ventana aquí es
   de un mes. */
function ladoDe(sesgo) {
  return sesgo === 'estatal' ? 'estatal' : (sesgo === 'izq' || sesgo === 'ci') ? 'izq' :
         (sesgo === 'cd' || sesgo === 'der') ? 'der' : sesgo === 'centro' ? 'centro' : 'otro';
}
function puntuar(grupo, MEDIO, ahora) {
  const ids = Array.from(new Set(grupo.items.map(function (a) { return a.m; })));
  const paises = new Set(ids.map(function (id) { return MEDIO[id] ? MEDIO[id].pais : ''; }));
  const lados = new Set(ids.map(function (id) { return MEDIO[id] ? ladoDe(MEDIO[id].sesgo) : 'otro'; }));
  const reciente = Math.max.apply(null, grupo.items.map(function (a) { return a.t; }));
  const dias = (ahora - reciente) / 86400000;
  const frescura = dias <= 0.25 ? 1 : dias <= 1 ? 0.85 : dias <= 3 ? 0.65 : dias <= 7 ? 0.45 : dias <= 14 ? 0.3 : 0.18;
  return { reciente: reciente, puntos: Math.round(ids.length * (1 + paises.size * 0.35) * (1 + lados.size * 0.5) * frescura * 100) / 100 };
}

/* ---------------------------------------------------------------------
   LA INSTANTÁNEA
   --------------------------------------------------------------------- */
function huella(url) {
  /* Sin la cola de seguimiento (?utm_…), que cambia de un feed a otro y
     haría pasar por dos noticias la misma. */
  const u = url.replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase();
  let h = 0;
  for (let i = 0; i < u.length; i++) h = (h * 31 + u.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function leerInstantaneaJS(ruta) {
  try {
    const caja = { window: {} };
    caja.EH = caja.window.EH = {};
    vm.runInNewContext(fs.readFileSync(ruta, 'utf8'), caja);
    return caja.EH.NOTICIAS || null;
  } catch (e) { return null; }
}
/* Lo que ya había se lee de DOS sitios y se suma: la copia que viaja con el
   sitio y, si se da, la instantánea del robot. Así no se pierde nada ni la
   primera vez que corre el robot (todavía no hay rama) ni cuando se publica
   desde el computador con una copia más vieja que la del robot. */
async function leerPrevias(donde) {
  const out = [];
  const local = leerInstantaneaJS(RUTA_DATOS);
  if (local) out.push(local);
  if (donde && /^https?:/.test(donde)) {
    const r = await bajar(donde);
    if (!r.ok) console.log('  (sin instantánea previa en ' + donde + ': ' + r.estado + ')');
    else { try { out.push(JSON.parse(r.texto)); } catch (e) { /* una instantánea rota no detiene la pasada */ } }
  } else if (donde) {
    try { out.push(JSON.parse(fs.readFileSync(donde, 'utf8'))); } catch (e) { /* idem */ }
  }
  return out;
}
function escribirJS(datos) {
  const cab =
    '/* =========================================================================\n' +
    '   LAS NOTICIAS (instantánea)\n' +
    '   =========================================================================\n' +
    '   NO SE EDITA A MANO: lo escribe herramientas/noticias/recoger.js.\n' +
    '   Es la copia que viaja con el sitio, para que la página funcione al abrirla\n' +
    '   con doble clic y sin internet. Con internet, la página busca además la\n' +
    '   instantánea que el robot deja cada pocas horas en la rama «noticias».\n' +
    '   Solo titulares literales, con su medio y su enlace. Ni resúmenes ni fotos.\n' +
    '   ========================================================================= */\n\n' +
    'window.EH = window.EH || {};\n\n';
  fs.writeFileSync(RUTA_DATOS, cab + 'EH.NOTICIAS = ' + JSON.stringify(datos) + ';\n');
}

async function recoger(opciones) {
  const ahora = Date.now();
  const F = cargarFiltro();
  const medios = JSON.parse(fs.readFileSync(RUTA_MEDIOS, 'utf8'));
  const MEDIO = {};
  medios.forEach(function (m) { MEDIO[m.id] = m; });

  console.log('Leyendo ' + medios.length + ' medios...');
  const lecturas = await enTandas(medios, A_LA_VEZ, leerMedio);

  let leidos = 0;
  const nuevos = [];
  const consultados = medios.map(function (m, i) {
    const L = lecturas[i];
    let pasan = 0;
    L.items.forEach(function (it) {
      leidos++;
      const f = filtrar(F, it);
      if (!f) return;
      pasan++;
      /* Sin fecha, o con una fecha del futuro (hay feeds con el reloj mal),
         vale el momento en que se vio. */
      const t = it.t && it.t <= ahora + 3600000 ? it.t : ahora;
      nuevos.push({ id: huella(it.enlace), m: m.id, ti: it.titulo, u: it.enlace, t: t, te: f.temas, d: f.disputa });
    });
    return { id: m.id, ok: L.ok, e: L.ok ? '' : L.estado, n: L.items.length, p: pasan };
  });

  /* Se suma a lo que ya había: un feed solo guarda uno o dos días, y la
     página enseña un mes. */
  const previas = await leerPrevias(opciones.previa);
  const porId = {};
  previas.forEach(function (previa) {
    (previa.historias || []).forEach(function (h) {
      h.items.forEach(function (a) {
        /* Lo guardado vuelve a pasar por el filtro de HOY: si una regla se
           corrige, lo que entró por la regla vieja sale en la siguiente
           pasada en vez de quedarse un mes. */
        if (!MEDIO[a.m] || porId[a.id]) return;
        const f = filtrar(F, { titulo: a.ti, resumen: '' }, true);
        if (f) porId[a.id] = { id: a.id, m: a.m, ti: a.ti, u: a.u, t: a.t, te: f.temas, d: f.disputa || h.d || '' };
      });
    });
  });
  const antes = Object.keys(porId).length;
  nuevos.forEach(function (a) { if (!porId[a.id]) porId[a.id] = a; });
  const limite = ahora - VENTANA_DIAS * 86400000;
  let todos = Object.keys(porId).map(function (k) { return porId[k]; }).filter(function (a) { return a.t >= limite; });
  todos.sort(function (a, b) { return b.t - a.t; });
  const cuenta = {};
  todos = todos.filter(function (a) {
    cuenta[a.m] = (cuenta[a.m] || 0) + 1;
    return cuenta[a.m] <= (TOPE_POR_TIPO[MEDIO[a.m].sesgo] || TOPE_POR_MEDIO);
  });
  todos = todos.slice(0, TOPE_TITULARES);

  const historias = juntar(todos).map(function (g) {
    const p = puntuar(g, MEDIO, ahora);
    const temas = [];
    let disputa = '';
    g.items.forEach(function (a) {
      a.te.forEach(function (t) { if (temas.indexOf(t) < 0) temas.push(t); });
      if (a.d && !disputa) disputa = a.d;
    });
    /* Un medio, un titular por historia: si publicó tres notas del mismo
       hecho, cuenta como uno, que es lo que es. */
    const visto = {};
    const items = g.items.sort(function (a, b) { return b.t - a.t; }).filter(function (a) {
      if (visto[a.m]) return false;
      visto[a.m] = 1;
      return true;
    }).map(function (a) { return { id: a.id, m: a.m, ti: a.ti, u: a.u, t: a.t }; });
    const h = { t: p.reciente, p: p.puntos, te: temas, items: items };
    if (disputa) h.d = disputa;
    return h;
  }).sort(function (a, b) { return b.t - a.t; });

  /* Solo viajan las fichas de los medios que salen: nombre, país, desde
     dónde mira, de quién es y quién midió eso. */
  const usados = {};
  historias.forEach(function (h) { h.items.forEach(function (a) { usados[a.m] = 1; }); });
  const fichasMedios = {};
  medios.forEach(function (m) {
    fichasMedios[m.id] = { n: m.nombre, p: m.pais, s: m.sesgo };
    if (usados[m.id]) {
      if (m.dueno) fichasMedios[m.id].d = m.dueno;
      if (m.fuenteSesgo) fichasMedios[m.id].f = m.fuenteSesgo.slice(0, 120);
      if (m.sitio) fichasMedios[m.id].w = m.sitio;
    }
  });

  const datos = {
    generado: new Date(ahora).toISOString(),
    filtro: F.version,
    ventanaDias: VENTANA_DIAS,
    conteo: {
      medios: medios.length,
      respondieron: consultados.filter(function (c) { return c.ok; }).length,
      leidos: leidos,
      pasaronHoy: nuevos.length,
      titulares: historias.reduce(function (s, h) { return s + h.items.length; }, 0),
      historias: historias.length
    },
    medios: fichasMedios,
    consultados: consultados,
    historias: historias
  };

  escribirJS(datos);
  if (opciones.json) {
    fs.mkdirSync(path.dirname(path.resolve(opciones.json)), { recursive: true });
    fs.writeFileSync(opciones.json, JSON.stringify(datos));
  }
  const c = datos.conteo;
  console.log('Respondieron ' + c.respondieron + ' de ' + c.medios + ' medios; ' + c.leidos + ' titulares leídos; ' +
    c.pasaronHoy + ' pasan el filtro.');
  console.log('Había ' + antes + ' guardados; quedan ' + c.titulares + ' titulares en ' + c.historias + ' historias.');
  const caidos = consultados.filter(function (x) { return !x.ok; });
  if (caidos.length) console.log('No respondieron: ' + caidos.map(function (x) { return x.id + ' (' + x.e + ')'; }).join(', '));
  return datos;
}

/* Probar una lista de candidatos: dice qué feeds viven de verdad. Un feed
   plausible no es una fuente; hay que medirlo. */
async function probar(archivo) {
  const lista = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  const F = cargarFiltro();
  console.log('Probando ' + lista.length + ' medios...');
  const res = await enTandas(lista, A_LA_VEZ, leerMedio);
  const out = lista.map(function (m, i) {
    const L = res[i];
    const pasan = L.items.filter(function (it) { return filtrar(F, it); });
    return { id: m.id, pais: m.pais, ok: L.ok, estado: L.estado, feed: L.feed || '', n: L.items.length, pasan: pasan.length,
             conFecha: L.items.filter(function (x) { return x.t; }).length, ejemplo: pasan.slice(0, 2).map(function (x) { return x.titulo; }) };
  });
  fs.writeFileSync(archivo.replace(/\.json$/, '') + '-resultado.json', JSON.stringify(out, null, 1));
  out.forEach(function (o) {
    console.log((o.ok ? 'SI ' : 'NO ') + (o.id + '                         ').slice(0, 24) + (o.pais + '                 ').slice(0, 20) +
      (o.ok ? (o.n + ' titulares, ' + o.pasan + ' pasan') : o.estado));
  });
  console.log('Viven ' + out.filter(function (o) { return o.ok; }).length + ' de ' + out.length);
}

async function traer(url) {
  const r = await bajar(url);
  if (!r.ok) { console.log('No se pudo traer ' + url + ': ' + r.estado); process.exitCode = 1; return; }
  const remota = JSON.parse(r.texto);
  const local = leerInstantaneaJS(RUTA_DATOS);
  if (local && local.generado >= remota.generado) { console.log('La copia local ya es la más reciente (' + local.generado + ').'); return; }
  escribirJS(remota);
  console.log('Copiada la instantánea del ' + remota.generado + ' (' + remota.conteo.titulares + ' titulares).');
}

if (require.main === module) {
  const a = process.argv.slice(2);
  const valor = function (nombre) { const i = a.indexOf(nombre); return i >= 0 ? a[i + 1] : ''; };
  const tarea = a.indexOf('--probar') >= 0 ? probar(valor('--probar'))
              : a.indexOf('--traer') >= 0 ? traer(valor('--traer'))
              : recoger({ previa: valor('--previa'), json: valor('--json') });
  tarea.catch(function (e) { console.error(e); process.exit(1); });
}

module.exports = { leerFeed: leerFeed, compilar: compilar, cargarFiltro: cargarFiltro, filtrar: filtrar, juntar: juntar, limpio: limpio };
