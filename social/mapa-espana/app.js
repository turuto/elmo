"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const VISTA = window.MAPA_VISTA, COMS = window.MAPA_COMUNIDADES || [], PROVS = window.MAPA_PROVINCIAS || [];
  const CATS = { prov: ["Provincias", "📍"], ccaa: ["Comunidades", "🏛️"] };
  const CLAVES = Object.keys(CATS);
  const TEMAS = { prov: "Provincias", ccaa: "Comunidades", todo: "Mezclado" };
  const CIUDADES = new Set(COMS.filter((c) => c.ciudad).map((c) => c.id));
  const provinciasDe = (idCom) => PROVS.filter((p) => p.ccaa === idCom);
  const ITEMS = {
    prov: PROVS.filter((p) => !CIUDADES.has(p.ccaa)).map((p) => ({ tipo: "prov", id: p.id, nombre: p.nombre, alt: p.alt, ccaa: p.ccaa })),
    ccaa: COMS.map((c) => ({ tipo: "ccaa", id: c.id, nombre: c.nombre, alt: c.alt, ciudad: c.ciudad })),
  };
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const sinTildes = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const normal = (texto) => texto.trim().toLowerCase().replace(/\s+/g, " ");
  const claveNombre = (texto) => sinTildes(texto).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const de = (nombre) => (/^(Comunidad|Región)/.test(nombre) ? `de la ${nombre}` : nombre === "País Vasco" ? "del País Vasco" : nombre === "Islas Baleares" ? "de las Islas Baleares" : `de ${nombre}`);
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function svg(tag, atributos) {
    const nodo = document.createElementNS(NS, tag);
    Object.entries(atributos || {}).forEach(([clave, valor]) => nodo.setAttribute(clave, valor));
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("soc_map_hist", {}), tema = "todo", rondas = 30, juego = null;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};

  function nivel(clave) {
    const respuestas = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (respuestas.length < 6) return { estado: "nuevo", texto: `${respuestas.length}/6`, peso: 1.4 };
    const porcentaje = Math.round(respuestas.reduce((suma, valor) => suma + valor, 0) * 100 / respuestas.length);
    if (porcentaje < 60) return { estado: "flojo", texto: `${porcentaje}%`, peso: 3 };
    if (porcentaje < 80) return { estado: "mejorando", texto: `${porcentaje}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${porcentaje}%`, peso: 0.6 };
  }
  const clavePregunta = (item) => `${item.tipo}:${item.id}`;
  // Sin repetir hasta agotar la lista; en «Mezclado» se practica más el tipo que más cuesta.
  function elegirItem() {
    const tipos = tema === "todo" ? CLAVES : [tema];
    const pendientes = (tipo) => ITEMS[tipo].filter((item) => !juego.usadas.has(clavePregunta(item)));
    let disponibles = tipos.filter((tipo) => pendientes(tipo).length);
    if (!disponibles.length) {
      tipos.forEach((tipo) => ITEMS[tipo].forEach((item) => juego.usadas.delete(clavePregunta(item))));
      disponibles = tipos;
    }
    let numero = Math.random() * disponibles.reduce((suma, tipo) => suma + (tema === "todo" ? nivel(tipo).peso : 1), 0), tipo = disponibles[disponibles.length - 1];
    for (const candidato of disponibles) { numero -= tema === "todo" ? nivel(candidato).peso : 1; if (numero <= 0) { tipo = candidato; break; } }
    const elegido = azar(pendientes(tipo));
    juego.usadas.add(clavePregunta(elegido));
    return elegido;
  }
  function pantalla(nombre) {
    $("pantallaInicio").hidden = nombre !== "inicio";
    $("pantallaJuego").hidden = nombre !== "juego";
    $("pantallaFin").hidden = nombre !== "fin";
    $("hud").hidden = nombre !== "juego";
    $("progress").hidden = nombre !== "juego";
    $("btnSalir").hidden = nombre === "inicio";
    $("btnSalir").textContent = nombre === "juego" ? "🚪 Abandonar ejercicio" : "🏠 Inicio";
    $("btnApps").hidden = nombre === "juego";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function hud() {
    $("hudRonda").textContent = `${juego.ronda}/${rondas}`;
    $("hudPuntos").textContent = juego.puntos;
    $("hudRacha").textContent = juego.racha;
    $("progressBar").style.width = `${(juego.ronda - (juego.comprobado ? 0 : 1)) * 100 / rondas}%`;
  }
  function elegirTema(clave) {
    tema = clave;
    document.querySelectorAll(".tema").forEach((boton) => {
      const seleccionado = boton.dataset.topic === tema;
      boton.classList.toggle("sel", seleccionado);
      boton.setAttribute("aria-pressed", String(seleccionado));
    });
    pintarRecord();
  }
  function pintarRecord() {
    const record = leer(`soc_map_record_${tema}_${rondas}`, 0);
    $("record").textContent = record ? `🎖️ Tu récord: ${record} puntos` : "";
  }
  function pintarProgreso() {
    const panel = $("progreso");
    panel.replaceChildren();
    panel.hidden = !CLAVES.some((clave) => Array.isArray(hist[clave]) && hist[clave].length);
    if (panel.hidden) return;
    const detalles = el("details"), cuerpo = el("div", "prog-cuerpo"), filas = el("div", "prog-filas");
    const flojos = CLAVES.filter((clave) => nivel(clave).estado === "flojo");
    cuerpo.append(el("p", `prog-reco ${flojos.length ? "hay" : "nada"}`, flojos.length ? `💡 Te recomendamos practicar: ${flojos.map((clave) => CATS[clave][0].toLowerCase()).join(", ")}.` : "🌟 ¡Vas genial! Sigue practicando."));
    CLAVES.forEach((clave) => {
      const actual = nivel(clave), fila = el("button", `prog-fila e-${actual.estado}`);
      fila.type = "button";
      fila.append(el("span", "pf-nombre", `${CATS[clave][1]} ${CATS[clave][0]}`), el("span", "pf-pct", actual.texto), el("span", "pf-estado", { nuevo: "Pocos datos", flojo: "¡A practicar!", mejorando: "Mejorando", dominado: "¡Dominado!" }[actual.estado]));
      fila.addEventListener("click", () => { elegirTema(clave); $("temas").scrollIntoView({ behavior: "smooth" }); });
      filas.append(fila);
    });
    const borrar = el("button", "btn-link", "🗑️ Borrar estadísticas");
    borrar.type = "button";
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("soc_map_hist", hist); pintarProgreso(); } });
    cuerpo.append(filas, el("p", "prog-nota", "Según tus últimas 40 respuestas de cada tipo. En «Mezclado» practicarás más lo que te cuesta."), borrar);
    detalles.append(el("summary", "prog-tit", "📊 Tu progreso"), cuerpo);
    panel.append(detalles);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), ultimoModo: null, stats: {}, comprobado: false };
    pantalla("juego"); siguiente();
  }

  // ---------- Mapa ----------
  // En el nivel «prov» cada zona es una provincia; en «ccaa», una comunidad (todas sus provincias juntas).
  // Las zonas no llevan el nombre en ningún atributo para no delatar la respuesta.
  function montarMapa(nivelMapa, interactivo, alSeleccionar) {
    const caja = $("zonaMapa"), zonas = {};
    caja.replaceChildren();
    const envoltorio = el("div", "mapa-wrap");
    const mapa = svg("svg", { viewBox: `0 0 ${VISTA.ancho} ${VISTA.alto}`, class: `mapa n-${nivelMapa}`, role: "img", "aria-label": "Mapa de España" });
    const [x, y, ancho, alto] = VISTA.canarias;
    mapa.append(svg("rect", { class: "mar", width: VISTA.ancho, height: VISTA.alto }), svg("rect", { class: "marco-can", x, y, width: ancho, height: alto, rx: 6 }), svg("path", { class: "vecino", d: window.MAPA_PORTUGAL, "aria-hidden": "true" }));
    const crearZona = (id, clase) => {
      const zona = svg("g", { class: `zona ${clase}`, "data-id": id });
      if (interactivo) {
        zona.setAttribute("role", "button"); zona.setAttribute("tabindex", "0"); zona.setAttribute("aria-label", "Zona del mapa"); zona.setAttribute("aria-pressed", "false");
        zona.addEventListener("click", () => alSeleccionar(id));
        zona.addEventListener("keydown", (evento) => { if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); alSeleccionar(id); } });
      }
      zonas[id] = zona; mapa.append(zona); return zona;
    };
    if (nivelMapa === "prov") {
      PROVS.forEach((p) => {
        if (CIUDADES.has(p.ccaa)) { const inerte = svg("g", { class: "inerte", "aria-hidden": "true" }); inerte.append(svg("path", { d: p.d })); mapa.append(inerte); return; }
        crearZona(p.id, "libre").append(svg("path", { d: p.d }));
      });
    } else {
      COMS.forEach((c) => {
        const zona = crearZona(c.id, `c${c.color}`);
        provinciasDe(c.id).forEach((p) => {
          zona.append(svg("path", { d: p.d }));
          if (c.ciudad) zona.append(svg("circle", { cx: p.lx, cy: p.ly, r: 9 }));
        });
      });
    }
    envoltorio.append(mapa); caja.append(envoltorio);
    return { mapa, zonas };
  }
  function etiquetar(ej, id, texto, mal) {
    const origen = ej.nivelMapa === "prov" ? PROVS.find((p) => p.id === id) : COMS.find((c) => c.id === id);
    const mitad = texto.length * 4.4, x = Math.min(Math.max(origen.lx, mitad + 4), VISTA.ancho - mitad - 4);
    const y = ej.nivelMapa === "ccaa" && CIUDADES.has(id) ? origen.ly + 24 : origen.ly + 5;
    const etiqueta = svg("text", { class: `etq${mal ? " mal" : ""}`, x, y });
    etiqueta.textContent = texto; ej.mapa.append(etiqueta);
  }
  function seleccionar(id) {
    const ej = juego.ej;
    if (juego.comprobado) return;
    ej.respuesta = id;
    Object.entries(ej.zonas).forEach(([clave, zona]) => { zona.classList.toggle("sel", clave === id); zona.setAttribute("aria-pressed", String(clave === id)); });
    $("btnComprobar").disabled = false;
  }
  function objetivo(item) {
    if (item.tipo === "prov") return ["provincia", "obj-prov"];
    return item.ciudad ? ["ciudad autónoma", "obj-ciudad"] : ["comunidad autónoma", "obj-ccaa"];
  }
  function instruccion(antes, item, despues) {
    const [texto, clase] = objetivo(item), caja = $("instruccion");
    caja.replaceChildren(document.createTextNode(antes), el("span", `objetivo ${clase}`, texto), document.createTextNode(despues));
  }
  function acepta(item, texto) {
    const dado = claveNombre(texto);
    return [item.nombre, ...item.alt].some((nombre) => claveNombre(nombre) === dado);
  }

  function siguiente() {
    if (juego.ronda >= rondas) return terminar();
    juego.ronda++; juego.comprobado = false;
    const item = elegirItem();
    const modo = juego.ultimoModo ? (juego.ultimoModo === "escribe" ? "senala" : "escribe") : azar(["escribe", "senala"]);
    juego.ultimoModo = modo;
    const ej = { item, modo, nivelMapa: item.tipo, respuesta: null, puntosInicio: juego.puntos };
    juego.ej = ej;
    $("zonaExtra").replaceChildren(); $("feedback").hidden = true; $("btnComprobar").hidden = false; $("btnComprobar").disabled = true; $("btnSiguiente").hidden = true;
    $("modo").className = `modo m-${modo}`;
    $("modo").textContent = { escribe: "⌨️ Escribe el nombre", senala: "👆 Búscalo en el mapa" }[modo];
    if (modo === "escribe") {
      instruccion("La zona oscura del mapa es una ", item, ". Escribe cómo se llama. Si quieres, pulsa un nombre de la lista para copiarlo.");
      $("frase").hidden = true;
      const { mapa, zonas } = montarMapa(item.tipo, false);
      ej.mapa = mapa; ej.zonas = zonas; zonas[item.id].classList.add("objetivo");
      const ayuda = el("div", "ayuda");
      [...ITEMS[item.tipo]].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).forEach((opcion) => {
        const boton = el("button", "ayuda-op", opcion.nombre); boton.type = "button";
        boton.addEventListener("click", () => { if (juego.comprobado) return; ej.entrada.value = opcion.nombre; $("btnComprobar").disabled = false; ej.entrada.focus(); });
        ayuda.append(boton);
      });
      const entrada = el("input", "entrada-texto");
      entrada.type = "text"; entrada.autocomplete = "off"; entrada.spellcheck = false; entrada.setAttribute("autocapitalize", "off"); entrada.setAttribute("aria-label", "Nombre de la zona marcada");
      entrada.addEventListener("input", () => { $("btnComprobar").disabled = !entrada.value.trim(); });
      entrada.addEventListener("keydown", (evento) => { if (evento.key !== "Enter") return; evento.preventDefault(); if (!$("btnComprobar").disabled) comprobar(); });
      ej.entrada = entrada;
      const pistas = el("details", "pistas");
      pistas.append(el("summary", null, "💡 Ver los nombres posibles"), ayuda);
      $("zonaExtra").append(entrada, pistas);
    } else {
      instruccion("Pulsa en el mapa dónde está esta ", item, ". Si te equivocas, perderás puntos.");
      $("frase").hidden = false; $("frase").textContent = item.nombre;
      const { mapa, zonas } = montarMapa(item.tipo, true, seleccionar);
      ej.mapa = mapa; ej.zonas = zonas;
    }
    hud();
  }
  function anotar(tipo, acierto) {
    if (!Array.isArray(hist[tipo])) hist[tipo] = [];
    hist[tipo].push(acierto ? 1 : 0); hist[tipo] = hist[tipo].slice(-40);
    if (!juego.stats[tipo]) juego.stats[tipo] = { ok: 0, total: 0 };
    juego.stats[tipo].total++; if (acierto) juego.stats[tipo].ok++;
  }
  function datosItem(tipo, id) { return tipo === "prov" ? PROVS.find((p) => p.id === id) : COMS.find((c) => c.id === id); }
  function infoItem(item) {
    if (item.tipo === "prov") {
      const comunidad = COMS.find((c) => c.id === item.ccaa);
      return provinciasDe(comunidad.id).length === 1 ? `${item.nombre} es una provincia y, a la vez, una comunidad autónoma uniprovincial.` : `${item.nombre} es una provincia ${de(comunidad.nombre)}.`;
    }
    if (item.ciudad) return `${item.nombre} es una ciudad autónoma: no pertenece a ninguna provincia.`;
    const provincias = provinciasDe(item.id).map((p) => p.nombre);
    return provincias.length === 1 ? `${item.nombre} es una comunidad uniprovincial: solo tiene la provincia de ${provincias[0]}.` : `${item.nombre} tiene ${provincias.length} provincias: ${provincias.join(", ")}.`;
  }
  function comprobar() {
    if (!juego || juego.comprobado) return;
    juego.comprobado = true; juego.tComprobado = Date.now();
    const ej = juego.ej, item = ej.item, extra = [];
    let acierto, nota = null;
    if (ej.modo === "escribe") {
      const dado = ej.entrada.value;
      acierto = acepta(item, dado);
      ej.entrada.disabled = true; ej.entrada.classList.add(acierto ? "respuesta-ok" : "respuesta-ko");
      $("zonaExtra").querySelectorAll(".ayuda-op").forEach((boton) => { boton.disabled = true; });
      if (acierto && ![item.nombre, ...item.alt].some((nombre) => normal(nombre) === normal(dado))) nota = `Ojo con la escritura: se escribe «${item.nombre}».`;
      if (!acierto) nota = `Era «${item.nombre}».`;
      ej.zonas[item.id].classList.remove("objetivo"); ej.zonas[item.id].classList.add("ok");
      etiquetar(ej, item.id, item.nombre, false);
    } else {
      acierto = ej.respuesta === item.id;
      Object.values(ej.zonas).forEach((zona) => { zona.removeAttribute("tabindex"); zona.removeAttribute("role"); zona.removeAttribute("aria-pressed"); zona.removeAttribute("aria-label"); zona.classList.remove("sel"); });
      ej.zonas[item.id].classList.add("ok"); etiquetar(ej, item.id, item.nombre, false);
      if (!acierto) {
        ej.zonas[ej.respuesta].classList.add("ko");
        const elegida = datosItem(ej.nivelMapa, ej.respuesta);
        etiquetar(ej, ej.respuesta, elegida.nombre, true);
        nota = `Has pulsado «${elegida.nombre}». «${item.nombre}» es la zona verde.`;
      }
    }
    if (nota) extra.push(nota);
    extra.push(infoItem(item));
    anotar(item.tipo, acierto);
    guardar("soc_map_hist", hist);
    const anterior = ej.puntosInicio;
    juego.puntos = Math.max(0, juego.puntos + (acierto ? 15 : -3));
    juego.racha = acierto ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha); if (acierto) juego.perfectas++;
    const feedback = $("feedback"); feedback.className = `feedback ${acierto ? "perfecto" : "mal"}`;
    feedback.replaceChildren(el("div", "fb-head", acierto ? "✅ ¡Correcto!" : "❌ Incorrecto"), el("div", "fb-stats", `${juego.puntos - anterior >= 0 ? "+" : ""}${juego.puntos - anterior} puntos`));
    extra.forEach((texto) => feedback.append(el("p", null, `💡 ${texto}`)));
    feedback.hidden = false; $("btnComprobar").hidden = true;
    const pistas = document.querySelector(".pistas"); if (pistas) pistas.open = false;
    $("btnSiguiente").textContent = juego.ronda === rondas ? "Ver resultados 🏁" : "Siguiente →"; $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true }); feedback.scrollIntoView({ block: "nearest", behavior: "smooth" }); hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `soc_map_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas perfectas · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((tipo) => juego.stats[tipo]).forEach((tipo) => resumen.append(el("p", null, `${CATS[tipo][1]} ${CATS[tipo][0]}: ${juego.stats[tipo].ok}/${juego.stats[tipo].total} aciertos`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }
  function pintarChuleta() {
    const cuerpo = $("chuletaCuerpo");
    COMS.forEach((c) => {
      const ficha = el("div", "ch");
      ficha.append(el("b", null, c.nombre), el("span", null, c.ciudad ? "Ciudad autónoma" : provinciasDe(c.id).map((p) => p.nombre).join(", ")));
      cuerpo.append(ficha);
    });
  }
  document.querySelectorAll(".tema").forEach((boton) => boton.addEventListener("click", () => elegirTema(boton.dataset.topic)));
  document.querySelectorAll(".ronda-btn").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn").forEach((otro) => { const seleccionado = otro === boton; otro.classList.toggle("sel", seleccionado); otro.setAttribute("aria-pressed", String(seleccionado)); }); pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar); $("btnComprobar").addEventListener("click", comprobar); // Si el mismo Enter que comprueba la respuesta llegara a «Siguiente», saltaría de pregunta sin dejar ver el resultado.
  $("btnSiguiente").addEventListener("click", () => { if (juego && Date.now() - juego.tComprobado < 500) return; siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  const dialogo = $("chuleta");
  $("btnChuleta").addEventListener("click", () => dialogo.showModal()); $("btnCerrarChuleta").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (evento) => { if (evento.target === dialogo) dialogo.close(); });
  pintarChuleta(); pintarRecord(); pintarProgreso();
})();
