"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const ZONAS = window.EUR_ZONAS || [], PAISES = window.EUR_PAISES || [], CONTEXTO = window.EUR_CONTEXTO || [];
  // Freno para el niño, no seguridad real: al ser una web sin servidor, la contraseña está en el propio código.
  const CLAVE_ADULTOS = "padre";
  const CATS = { oeste: ["Oeste", "🌊"], norte: ["Norte", "❄️"], centro: ["Centro", "🏔️"], este: ["Este y Balcanes", "🏰"] };
  const CLAVES = ZONAS.map((z) => z.id);
  const TEMAS = { ...Object.fromEntries(CLAVES.map((c) => [c, CATS[c][0]])), todo: "Mezclado" };
  const MODOS = ["escribe", "senala", "coloca"];
  // Esquina del minimapa de cada zona: la que menos países de la zona tapa.
  const ESQUINA = { oeste: "tl", norte: "bl", centro: "br", este: "tl" };
  // Tamaños en píxeles de pantalla (se convierten a unidades del mapa según la escala), para que se lean igual en todas las zonas.
  const PX = { texto: 20, insignia: 15, burbuja: 13 };
  const zonaPor = (id) => ZONAS.find((z) => z.id === id);
  const paisPor = (id) => PAISES.find((p) => p.id === id);
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const mezclar = (lista) => { const r = [...lista]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const sinTildes = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const normal = (texto) => texto.trim().toLowerCase().replace(/\s+/g, " ");
  const claveNombre = (texto) => sinTildes(texto).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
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
  let hist = leer("soc_eur_hist", {}), tema = "todo", rondas = 30, juego = null, pistas = leer("soc_eur_pistas", true) !== false;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};
  const nivelPistas = () => (pistas ? "con" : "sin");

  function nivel(clave) {
    const respuestas = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (respuestas.length < 6) return { estado: "nuevo", texto: `${respuestas.length}/6`, peso: 1.4 };
    const porcentaje = Math.round(respuestas.reduce((suma, valor) => suma + valor, 0) * 100 / respuestas.length);
    if (porcentaje < 60) return { estado: "flojo", texto: `${porcentaje}%`, peso: 3 };
    if (porcentaje < 80) return { estado: "mejorando", texto: `${porcentaje}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${porcentaje}%`, peso: 0.6 };
  }

  // Sin repetir hasta agotar la zona; en «Mezclado» se practica más la zona que más cuesta.
  const delaZona = (zona) => PAISES.filter((p) => p.zona === zona);
  const pendientes = (zona) => delaZona(zona).filter((p) => !juego.usadas.has(p.id));
  function elegirZona() {
    const zonas = tema === "todo" ? CLAVES : [tema];
    let disponibles = zonas.filter((z) => pendientes(z).length);
    if (!disponibles.length) { zonas.forEach((z) => delaZona(z).forEach((p) => juego.usadas.delete(p.id))); disponibles = zonas; }
    const peso = (z) => (tema === "todo" ? nivel(z).peso : 1);
    let numero = Math.random() * disponibles.reduce((suma, z) => suma + peso(z), 0), elegida = disponibles[disponibles.length - 1];
    for (const candidata of disponibles) { numero -= peso(candidata); if (numero <= 0) { elegida = candidata; break; } }
    return elegida;
  }
  function elegirUno() {
    const pais = azar(pendientes(elegirZona()));
    juego.usadas.add(pais.id);
    return pais;
  }
  function elegirVarios(cuantos) {
    const zona = elegirZona();
    let pend = pendientes(zona);
    if (pend.length < 3) { delaZona(zona).forEach((p) => juego.usadas.delete(p.id)); pend = pendientes(zona); }
    // Se buscan países bien separados entre sí para que sus nombres no se pisen en el mapa.
    const separacion = zonaPor(zona).vista[2] * 0.17;
    let elegidos = [];
    for (let intento = 0; intento < 40 && elegidos.length < cuantos; intento++) {
      const candidatos = [];
      for (const p of mezclar(pend)) if (candidatos.every((q) => Math.hypot(p.lx - q.lx, p.ly - q.ly) >= separacion)) candidatos.push(p);
      if (candidatos.length > elegidos.length) elegidos = candidatos.slice(0, cuantos);
    }
    if (elegidos.length < 3) elegidos = mezclar(pend).slice(0, Math.min(cuantos, pend.length));
    elegidos.forEach((p) => juego.usadas.add(p.id));
    return elegidos;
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
    const record = leer(`soc_eur_record_${tema}_${nivelPistas()}_${rondas}`, 0);
    $("record").textContent = record ? `🎖️ Tu récord: ${record} puntos` : "";
  }
  function pintarAviso() { $("avisoPistas").textContent = pistas ? "🎨 Pistas de color: sí" : "🎨 Pistas de color: no"; }
  function pintarProgreso() {
    const panel = $("progreso");
    panel.replaceChildren();
    panel.hidden = !CLAVES.some((clave) => Array.isArray(hist[clave]) && hist[clave].length);
    if (panel.hidden) return;
    const detalles = el("details"), cuerpo = el("div", "prog-cuerpo"), filas = el("div", "prog-filas");
    const flojos = CLAVES.filter((clave) => nivel(clave).estado === "flojo");
    cuerpo.append(el("p", `prog-reco ${flojos.length ? "hay" : "nada"}`, flojos.length ? `💡 Te recomendamos practicar: ${flojos.map((clave) => CATS[clave][0]).join(", ")}.` : "🌟 ¡Vas genial! Sigue practicando."));
    CLAVES.forEach((clave) => {
      const actual = nivel(clave), fila = el("button", `prog-fila e-${actual.estado}`);
      fila.type = "button";
      fila.append(el("span", "pf-nombre", `${CATS[clave][1]} ${CATS[clave][0]}`), el("span", "pf-pct", actual.texto), el("span", "pf-estado", { nuevo: "Pocos datos", flojo: "¡A practicar!", mejorando: "Mejorando", dominado: "¡Dominado!" }[actual.estado]));
      fila.addEventListener("click", () => { elegirTema(clave); $("temas").scrollIntoView({ behavior: "smooth" }); });
      filas.append(fila);
    });
    const borrar = el("button", "btn-link", "🗑️ Borrar estadísticas");
    borrar.type = "button";
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("soc_eur_hist", hist); pintarProgreso(); } });
    cuerpo.append(filas, el("p", "prog-nota", "Según tus últimas 40 respuestas de cada zona. En «Mezclado» practicarás más lo que te cuesta."), borrar);
    detalles.append(el("summary", "prog-tit", "📊 Tu progreso"), cuerpo);
    panel.append(detalles);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarAviso(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), ultimoModo: null, stats: {}, comprobado: false };
    pantalla("juego"); siguiente();
  }

  // ---------- Mapa ----------
  // Cada zona se ve ampliada con su propia vista. Los países de otras zonas salen en gris, sin poder tocarlos.
  // Las zonas no llevan el nombre en ningún atributo para no delatar la respuesta.
  function montarMapa(zonaId, interactivo, alPulsar, activos) {
    const caja = $("zonaMapa"), zonas = {}, Z = zonaPor(zonaId), [vx, vy, vw, vh] = Z.vista;
    caja.replaceChildren();
    const envoltorio = el("div", "mapa-wrap");
    const mapa = svg("svg", { viewBox: `${vx} ${vy} ${vw} ${vh}`, class: "mapa", role: "img", "aria-label": "Mapa de Europa" });
    mapa.append(svg("rect", { class: "mar", x: vx, y: vy, width: vw, height: vh }));
    CONTEXTO.forEach((d) => mapa.append(svg("path", { class: "vecino", d, "aria-hidden": "true" })));
    const fuera = svg("g", { class: "fuera", "aria-hidden": "true" });
    PAISES.filter((p) => p.zona !== zonaId && !p.micro).forEach((p) => fuera.append(svg("path", { d: p.d })));
    mapa.append(fuera);
    // Los microestados van al final para que ningún vecino tape su burbuja.
    delaZona(zonaId).sort((a, b) => (a.micro ? 1 : 0) - (b.micro ? 1 : 0)).forEach((p) => {
      // En «Coloca los nombres» los círculos que no se preguntan se ocultan para no confundir.
      const zona = svg("g", { class: `zona c${p.color}${p.micro ? " micro" : ""}${p.micro && activos && !activos.has(p.id) ? " oculta" : ""}`, "data-id": p.id });
      if (interactivo && (!activos || activos.has(p.id))) {
        zona.setAttribute("role", "button"); zona.setAttribute("tabindex", "0"); zona.setAttribute("aria-label", "Zona del mapa"); zona.setAttribute("aria-pressed", "false");
        zona.addEventListener("click", () => alPulsar(p.id));
        zona.addEventListener("keydown", (evento) => { if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); alPulsar(p.id); } });
      }
      zona.append(p.micro ? svg("circle", { cx: p.lx, cy: p.ly, r: 12 }) : svg("path", { d: p.d }));
      zonas[p.id] = zona; mapa.append(zona);
    });
    envoltorio.append(mapa, minimapa(zonaId)); caja.append(envoltorio);
    if (delaZona(zonaId).some((p) => p.micro && (!activos || activos.has(p.id)))) caja.append(el("p", "nota-mapa", "⚪ Los círculos son países muy pequeños."));
    mapa.zonaId = zonaId; ajustarMapa(mapa);
    return { mapa, zonas };
  }
  // Convierte los tamaños en píxeles a unidades del mapa según lo grande que se vea (se repite si cambia el tamaño de la ventana).
  function ajustarMapa(mapa) {
    if (!mapa || !mapa.isConnected) return;
    const [, , vw, vh] = zonaPor(mapa.zonaId).vista, caja = mapa.getBoundingClientRect();
    const escala = Math.min(caja.width / vw, caja.height / vh) || 1, u = (px) => +(px / escala).toFixed(2);
    mapa.style.setProperty("--k", String(u(1))); mapa.style.setProperty("--fs", String(u(PX.texto))); mapa.style.setProperty("--fb", String(u(PX.insignia)));
    mapa.fsU = u(PX.texto); mapa.fbU = u(PX.insignia); mapa.rMicro = u(PX.burbuja);
    mapa.querySelectorAll(".zona.micro circle").forEach((c) => c.setAttribute("r", String(mapa.rMicro)));
    colocarInsignias(mapa);
  }
  // La insignia numérica de un microestado va en la esquina superior derecha de su burbuja, para no taparla.
  function colocarInsignias(mapa) {
    mapa.querySelectorAll(".insignia").forEach((grupo) => {
      const p = grupo.pais, rb = Math.round(mapa.fbU * 0.85), d = (mapa.rMicro + rb + 2) / Math.SQRT2, dx = p.micro ? d : 0, dy = p.micro ? -d : 0; // junto a la burbuja, sin pisarla
      const circulo = grupo.firstChild, texto = grupo.lastChild;
      circulo.setAttribute("cx", String(p.lx + dx)); circulo.setAttribute("cy", String(p.ly + dy)); circulo.setAttribute("r", String(Math.round(mapa.fbU * 0.85)));
      texto.setAttribute("x", String(p.lx + dx)); texto.setAttribute("y", String(p.ly + dy + mapa.fbU * 0.35));
    });
  }
  // Minimapa de toda Europa con un rectángulo rojo que marca la zona que se está viendo (para no perder el contexto).
  function minimapa(zonaId) {
    const Z = zonaPor(zonaId), V = window.EUR_VISTA, [vx, vy, vw, vh] = Z.vista;
    const caja = el("div", `minimapa ${ESQUINA[zonaId] || "tl"}`);
    caja.setAttribute("aria-hidden", "true");
    const mini = svg("svg", { viewBox: `0 0 ${V.ancho} ${V.alto}` });
    mini.append(svg("rect", { class: "mm-mar", width: V.ancho, height: V.alto }));
    CONTEXTO.forEach((d) => mini.append(svg("path", { class: "mm-fuera", d })));
    PAISES.filter((p) => !p.micro).forEach((p) => mini.append(svg("path", { class: p.zona === zonaId ? `mm-pais c${p.color}` : "mm-fuera", d: p.d })));
    mini.append(svg("rect", { class: "mm-vista", x: vx, y: vy, width: vw, height: vh }));
    caja.append(mini);
    return caja;
  }
  // Marca un país: con pistas conserva su color y lleva un contorno oscuro; sin pistas se pinta oscuro (así no se ve su color).
  function marcar(ej, id, latido) {
    ej.zonas[id].classList.add(pistas ? "contorno" : "objetivo");
    if (latido) ej.zonas[id].classList.add("latido");
    ej.mapa.append(ej.zonas[id]);
  }
  function etiquetar(ej, pais, texto, clase, bajo) {
    const Z = zonaPor(ej.zona), [vx, , vw] = Z.vista, fs = ej.mapa.fsU, rb = ej.mapa.fbU * 0.85, mitad = texto.length * fs * 0.3;
    const x = Math.min(Math.max(pais.lx, vx + mitad + 4), vx + vw - mitad - 4);
    const y = pais.micro ? pais.ly + ej.mapa.rMicro + fs : pais.ly + fs * 0.35 + (bajo ? rb + fs * 0.7 : 0);
    const etiqueta = svg("text", { class: `etq${clase ? " " + clase : ""}`, x, y });
    etiqueta.textContent = texto; ej.mapa.append(etiqueta);
    return etiqueta;
  }
  function seleccionar(id) {
    const ej = juego.ej;
    if (juego.comprobado) return;
    ej.respuesta = id;
    Object.entries(ej.zonas).forEach(([clave, zona]) => { zona.classList.toggle("sel", clave === id); zona.setAttribute("aria-pressed", String(clave === id)); });
    $("btnComprobar").disabled = false;
  }
  function instruccion(antes, despues) {
    $("instruccion").replaceChildren(document.createTextNode(antes), el("span", "objetivo obj-pais", "país"), document.createTextNode(despues));
  }
  function acepta(pais, texto) {
    const dado = claveNombre(texto);
    return [pais.nombre, ...pais.alt].some((nombre) => claveNombre(nombre) === dado);
  }

  function siguiente() {
    if (juego.ronda >= rondas) return terminar();
    juego.ronda++; juego.comprobado = false;
    const modo = azar(MODOS.filter((m) => m !== juego.ultimoModo));
    juego.ultimoModo = modo;
    const ej = { modo, respuesta: null, puntosInicio: juego.puntos };
    juego.ej = ej;
    $("zonaExtra").replaceChildren(); $("feedback").hidden = true; $("btnComprobar").hidden = false; $("btnComprobar").disabled = true; $("btnSiguiente").hidden = true;
    $("modo").className = `modo m-${modo}`;
    $("modo").textContent = { escribe: "⌨️ Escribe el nombre", senala: "👆 Búscalo en el mapa", coloca: "🧩 Coloca los nombres" }[modo];
    if (modo === "escribe") {
      const pais = elegirUno(); ej.pais = pais; ej.zona = pais.zona;
      instruccion("Mira el mapa: hay un ", " marcado. Escribe cómo se llama. Si quieres, pulsa un nombre de la lista para copiarlo.");
      $("frase").hidden = true;
      const { mapa, zonas } = montarMapa(pais.zona, false);
      ej.mapa = mapa; ej.zonas = zonas; marcar(ej, pais.id, true);
      const ayuda = el("div", "ayuda");
      [...delaZona(pais.zona)].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).forEach((opcion) => {
        const boton = el("button", `ayuda-op${pistas ? ` cp${opcion.color}` : ""}`, opcion.nombre); boton.type = "button";
        boton.addEventListener("click", () => { if (juego.comprobado) return; ej.entrada.value = opcion.nombre; $("btnComprobar").disabled = false; ej.entrada.focus(); });
        ayuda.append(boton);
      });
      const entrada = el("input", "entrada-texto");
      entrada.type = "text"; entrada.autocomplete = "off"; entrada.spellcheck = false; entrada.setAttribute("autocapitalize", "off"); entrada.setAttribute("aria-label", "Nombre del país marcado");
      entrada.addEventListener("input", () => { $("btnComprobar").disabled = !entrada.value.trim(); });
      entrada.addEventListener("keydown", (evento) => { if (evento.key !== "Enter") return; evento.preventDefault(); if (!$("btnComprobar").disabled) comprobar(); });
      ej.entrada = entrada;
      const detalles = el("details", "pistas");
      detalles.append(el("summary", null, "💡 Ver los nombres posibles"), ayuda);
      $("zonaExtra").append(entrada, detalles);
    } else if (modo === "senala") {
      const pais = elegirUno(); ej.pais = pais; ej.zona = pais.zona;
      instruccion("Pulsa en el mapa dónde está este ", ". Si te equivocas, perderás puntos.");
      $("frase").hidden = false; $("frase").textContent = pais.nombre; $("frase").className = `frase${pistas ? ` cp${pais.color}` : ""}`;
      const { mapa, zonas } = montarMapa(pais.zona, true, seleccionar);
      ej.mapa = mapa; ej.zonas = zonas;
    } else {
      iniciarColoca(ej);
    }
    hud();
  }

  // ---------- Modo «Coloca los nombres» ----------
  // Se arrastra cada nombre hasta su país numerado; también vale pulsar el nombre y luego el país (teclado y pantallas táctiles).
  function iniciarColoca(ej) {
    const paises = elegirVarios(4); ej.paises = paises; ej.zona = paises[0].zona; ej.etiquetas = {}; ej.sel = null;
    instruccion("Arrastra cada nombre hasta su ", " numerado. Si prefieres, pulsa un nombre y luego pulsa el país.");
    $("frase").hidden = true;
    const activos = new Set(paises.map((p) => p.id));
    const { mapa, zonas } = montarMapa(ej.zona, true, (id) => pulsarPais(id), activos);
    ej.mapa = mapa; ej.zonas = zonas;
    paises.forEach((pais, i) => {
      marcar(ej, pais.id);
      const zona = zonas[pais.id];
      zona.addEventListener("dragover", (evento) => { evento.preventDefault(); zona.classList.add("sobre"); });
      zona.addEventListener("dragleave", () => zona.classList.remove("sobre"));
      zona.addEventListener("drop", (evento) => { evento.preventDefault(); zona.classList.remove("sobre"); const n = Number(evento.dataTransfer.getData("text/plain")); if (Number.isInteger(n) && ej.fichas[n]) poner(ej.fichas[n], pais.id); });
      const insignia = svg("g", { class: "insignia" });
      insignia.pais = pais;
      insignia.append(svg("circle", {}), svg("text", {})); insignia.lastChild.textContent = String(i + 1);
      ej.mapa.append(insignia);
    });
    colocarInsignias(ej.mapa);
    const bandeja = el("div", "bandeja");
    bandeja.append(el("p", "bandeja-tit", "Nombres:"));
    const ayuda = el("div", "ayuda");
    ej.fichas = mezclar(paises).map((pais, n) => {
      const boton = el("button", `ayuda-op${pistas ? ` cp${pais.color}` : ""}`, pais.nombre); boton.type = "button"; boton.draggable = true;
      const ficha = { pais, boton, zonaId: null };
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        if (ficha.zonaId) { liberar(ficha); return; }
        ej.sel = ej.sel === n ? null : n;
        ej.fichas.forEach((f, k) => f.boton.classList.toggle("sel", k === ej.sel));
      });
      boton.addEventListener("dragstart", (evento) => { if (juego.comprobado) { evento.preventDefault(); return; } evento.dataTransfer.setData("text/plain", String(n)); evento.dataTransfer.effectAllowed = "move"; });
      ayuda.append(boton);
      return ficha;
    });
    bandeja.append(ayuda);
    $("zonaExtra").append(bandeja);
  }
  function liberar(ficha) {
    const ej = juego.ej;
    if (ficha.zonaId && ej.etiquetas[ficha.zonaId]) { ej.etiquetas[ficha.zonaId].remove(); delete ej.etiquetas[ficha.zonaId]; }
    ficha.zonaId = null; ficha.boton.classList.remove("usado");
    $("btnComprobar").disabled = ej.fichas.some((f) => !f.zonaId);
  }
  function poner(ficha, idZona) {
    const ej = juego.ej;
    if (juego.comprobado) return;
    const previa = ej.fichas.find((f) => f.zonaId === idZona);
    if (previa) liberar(previa);
    if (ficha.zonaId) liberar(ficha);
    ficha.zonaId = idZona; ficha.boton.classList.add("usado"); ficha.boton.classList.remove("sel"); ej.sel = null;
    ej.etiquetas[idZona] = etiquetar(ej, paisPor(idZona), ficha.pais.nombre, "pend", true);
    $("btnComprobar").disabled = ej.fichas.some((f) => !f.zonaId);
  }
  function pulsarPais(id) {
    const ej = juego.ej;
    if (juego.comprobado) return;
    if (ej.sel !== null) { poner(ej.fichas[ej.sel], id); return; }
    const colocada = ej.fichas.find((f) => f.zonaId === id);
    if (colocada) liberar(colocada);
  }

  function anotar(zona, acierto) {
    if (!Array.isArray(hist[zona])) hist[zona] = [];
    hist[zona].push(acierto ? 1 : 0); hist[zona] = hist[zona].slice(-40);
    if (!juego.stats[zona]) juego.stats[zona] = { ok: 0, total: 0 };
    juego.stats[zona].total++; if (acierto) juego.stats[zona].ok++;
  }
  const dondeEsta = (pais) => `«${pais.nombre}» está en la zona ${TEMAS[pais.zona]}.`;
  function comprobar() {
    if (!juego || juego.comprobado) return;
    juego.comprobado = true; juego.tComprobado = Date.now();
    const ej = juego.ej, extra = [], resultados = [];
    if (ej.modo === "escribe") {
      const pais = ej.pais, dado = ej.entrada.value, acierto = acepta(pais, dado);
      ej.entrada.disabled = true; ej.entrada.classList.add(acierto ? "respuesta-ok" : "respuesta-ko");
      $("zonaExtra").querySelectorAll(".ayuda-op").forEach((boton) => { boton.disabled = true; });
      if (acierto && ![pais.nombre, ...pais.alt].some((nombre) => normal(nombre) === normal(dado))) extra.push(`Ojo con la escritura: se escribe «${pais.nombre}».`);
      if (!acierto) extra.push(`Era «${pais.nombre}».`);
      ej.zonas[pais.id].classList.remove("objetivo", "contorno"); ej.zonas[pais.id].classList.add("ok");
      etiquetar(ej, pais, pais.nombre, "");
      resultados.push({ pais, acierto }); extra.push(dondeEsta(pais));
    } else if (ej.modo === "senala") {
      const pais = ej.pais, acierto = ej.respuesta === pais.id;
      Object.values(ej.zonas).forEach((zona) => { zona.removeAttribute("tabindex"); zona.removeAttribute("role"); zona.removeAttribute("aria-pressed"); zona.removeAttribute("aria-label"); zona.classList.remove("sel"); });
      ej.zonas[pais.id].classList.add("ok"); etiquetar(ej, pais, pais.nombre, "");
      if (!acierto) {
        const elegida = paisPor(ej.respuesta);
        ej.zonas[ej.respuesta].classList.add("ko");
        etiquetar(ej, elegida, elegida.nombre, "mal");
        extra.push(`Has pulsado «${elegida.nombre}». «${pais.nombre}» es el país verde.`);
      }
      resultados.push({ pais, acierto }); extra.push(dondeEsta(pais));
    } else {
      Object.values(ej.zonas).forEach((zona) => { zona.removeAttribute("tabindex"); zona.removeAttribute("role"); zona.removeAttribute("aria-pressed"); zona.removeAttribute("aria-label"); zona.classList.remove("sobre"); });
      ej.fichas.forEach((f) => { f.boton.disabled = true; f.boton.draggable = false; f.boton.classList.remove("sel"); });
      Object.values(ej.etiquetas).forEach((etiqueta) => etiqueta.remove());
      ej.paises.forEach((pais) => {
        const ficha = ej.fichas.find((f) => f.zonaId === pais.id), acierto = ficha.pais.id === pais.id;
        ej.zonas[pais.id].classList.remove("objetivo", "contorno"); ej.zonas[pais.id].classList.add(acierto ? "ok" : "ko");
        etiquetar(ej, pais, pais.nombre, acierto ? "" : "mal", true);
        resultados.push({ pais, acierto });
        if (!acierto) extra.push(`Habías puesto «${ficha.pais.nombre}» donde va «${pais.nombre}».`);
      });
    }
    resultados.forEach((r) => anotar(r.pais.zona, r.acierto));
    guardar("soc_eur_hist", hist);
    const aciertos = resultados.filter((r) => r.acierto).length, fallos = resultados.length - aciertos, perfecto = fallos === 0;
    const anterior = ej.puntosInicio;
    juego.puntos = Math.max(0, juego.puntos + aciertos * 15 - fallos * 3);
    juego.racha = perfecto ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha); if (perfecto) juego.perfectas++;
    const feedback = $("feedback"); feedback.className = `feedback ${perfecto ? "perfecto" : "mal"}`;
    const titulo = ej.modo === "coloca" ? (perfecto ? "✅ ¡Todos correctos!" : `❌ ${aciertos} de ${resultados.length} correctos`) : (perfecto ? "✅ ¡Correcto!" : "❌ Incorrecto");
    feedback.replaceChildren(el("div", "fb-head", titulo), el("div", "fb-stats", `${juego.puntos - anterior >= 0 ? "+" : ""}${juego.puntos - anterior} puntos`));
    extra.forEach((texto) => feedback.append(el("p", null, `💡 ${texto}`)));
    feedback.hidden = false; $("btnComprobar").hidden = true;
    const detalles = document.querySelector(".pistas"); if (detalles) detalles.open = false;
    $("btnSiguiente").textContent = juego.ronda === rondas ? "Ver resultados 🏁" : "Siguiente →"; $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true }); feedback.scrollIntoView({ block: "nearest", behavior: "smooth" }); hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `soc_eur_record_${tema}_${nivelPistas()}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas perfectas · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((zona) => juego.stats[zona]).forEach((zona) => resumen.append(el("p", null, `${CATS[zona][1]} ${CATS[zona][0]}: ${juego.stats[zona].ok}/${juego.stats[zona].total} aciertos`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }
  function pintarChuleta() {
    const cuerpo = $("chuletaCuerpo");
    CLAVES.forEach((zona) => {
      const ficha = el("div", "ch");
      ficha.append(el("b", null, CATS[zona][0]), el("span", null, delaZona(zona).map((p) => p.nombre).sort((a, b) => a.localeCompare(b, "es")).join(", ")));
      cuerpo.append(ficha);
    });
  }

  // ---------- Ajustes para adultos ----------
  const adultos = $("adultos");
  function marcarPistas() {
    document.querySelectorAll("[data-pistas]").forEach((boton) => {
      const seleccionado = (boton.dataset.pistas === "1") === pistas;
      boton.classList.toggle("sel", seleccionado); boton.setAttribute("aria-pressed", String(seleccionado));
    });
  }
  function abrirAdultos() {
    $("formAdultos").reset(); $("formAdultos").hidden = false; $("panelPistas").hidden = true; $("msgClave").hidden = true;
    adultos.showModal(); $("clave").focus();
  }
  $("btnAdultos").addEventListener("click", abrirAdultos);
  $("btnCerrarAdultos").addEventListener("click", () => adultos.close());
  adultos.addEventListener("click", (evento) => { if (evento.target === adultos) adultos.close(); });
  adultos.addEventListener("close", () => { $("formAdultos").reset(); $("formAdultos").hidden = false; $("panelPistas").hidden = true; $("msgClave").hidden = true; });
  $("formAdultos").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (normal(sinTildes($("clave").value)) === CLAVE_ADULTOS) { $("formAdultos").hidden = true; $("panelPistas").hidden = false; marcarPistas(); return; }
    $("msgClave").hidden = false; $("clave").select();
  });
  document.querySelectorAll("[data-pistas]").forEach((boton) => boton.addEventListener("click", () => {
    pistas = boton.dataset.pistas === "1"; guardar("soc_eur_pistas", pistas); marcarPistas(); pintarAviso(); pintarRecord();
  }));

  document.querySelectorAll(".tema").forEach((boton) => boton.addEventListener("click", () => elegirTema(boton.dataset.topic)));
  document.querySelectorAll(".ronda-btn[data-rondas]").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn[data-rondas]").forEach((otro) => { const seleccionado = otro === boton; otro.classList.toggle("sel", seleccionado); otro.setAttribute("aria-pressed", String(seleccionado)); }); pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar); $("btnComprobar").addEventListener("click", comprobar); // Si el mismo Enter que comprueba la respuesta llegara a «Siguiente», saltaría de pregunta sin dejar ver el resultado.
  $("btnSiguiente").addEventListener("click", () => { if (juego && Date.now() - juego.tComprobado < 500) return; siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  const dialogo = $("chuleta");
  $("btnChuleta").addEventListener("click", () => dialogo.showModal()); $("btnCerrarChuleta").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (evento) => { if (evento.target === dialogo) dialogo.close(); });
  const reajustar = () => { if (juego && juego.ej) ajustarMapa(juego.ej.mapa); };
  window.addEventListener("resize", reajustar);
  document.querySelector(".juego").addEventListener("animationend", reajustar); // al terminar la animación de entrada, la tarjeta ya tiene su tamaño definitivo
  pintarChuleta(); pintarRecord(); pintarAviso(); pintarProgreso();
})();
