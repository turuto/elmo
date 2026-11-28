"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const CATS = {
    art: ["Artículos", "🏷️"], dem: ["Demostrativos", "📍"], pos: ["Posesivos", "🎒"],
    num: ["Numerales", "🔢"], ind: ["Indefinidos", "🧺"],
    int: ["Interrogativos y exclamativos", "❓"], rel: ["Relativos", "🔗"],
  };
  const CODIGOS = { AD: ["art", "determinado"], AI: ["art", "indeterminado"], DE: ["dem"], PO: ["pos"], NC: ["num", "cardinal"], NO: ["num", "ordinal"], IN: ["ind"], IE: ["int"], RE: ["rel"] };
  const CLAVES = Object.keys(CATS);
  const OPC_CATS = CLAVES.map((clave) => [clave, CATS[clave][0]]);
  const SUBTIPOS = { art: [["determinado", "Determinado"], ["indeterminado", "Indeterminado"]], num: [["cardinal", "Cardinal"], ["ordinal", "Ordinal"]] };
  const FAMILIAS = [
    ["el", "la", "los", "las"], ["un", "una", "unos", "unas"],
    ["este", "esta", "estos", "estas"], ["ese", "esa", "esos", "esas"], ["aquel", "aquella", "aquellos", "aquellas"],
    ["mi", "mis"], ["tu", "tus"], ["su", "sus"],
    ["nuestro", "nuestra", "nuestros", "nuestras"], ["vuestro", "vuestra", "vuestros", "vuestras"],
    ["algún", "alguna", "algunos", "algunas"], ["ningún", "ninguna"], ["mucho", "mucha", "muchos", "muchas"], ["poco", "poca", "pocos", "pocas"],
    ["varios", "varias"], ["otro", "otra", "otros", "otras"], ["todo", "toda", "todos", "todas"], ["cierto", "cierta", "ciertos", "ciertas"],
    ["bastante", "bastantes"], ["demasiado", "demasiada", "demasiados", "demasiadas"],
    ["cuánto", "cuánta", "cuántos", "cuántas"], ["cuyo", "cuya", "cuyos", "cuyas"],
  ];
  const FAMILIA_DE = new Map(FAMILIAS.flatMap((familia) => familia.map((palabra) => [palabra, familia])));
  // Sustantivos que valen para masculino y femenino: no permiten decidir la concordancia.
  const AMBIGUOS = new Set(["atletas", "ciclista", "concursantes", "excursionistas", "turistas", "paseantes", "artista", "estudiantes", "cantante", "habitantes", "clientes", "pacientes"]);
  const NUMERALES = (window.DET_NUMERALES || []).map(([frase, respuesta, tipo]) => ({ frase, respuesta, tipo }));
  const FRASES = (window.DET_FRASES || []).map((frase, id) => {
    const tokens = [];
    const patron = /\[([^\]]+)\]\{([A-Z]+)(?:\|([^}]+))?\}|([\p{L}\p{M}]+)|([^\p{L}\p{M}\[]+)|(\[)/gu;
    for (const marca of frase.matchAll(patron)) {
      const datos = marca[2] ? CODIGOS[marca[2]] : null;
      tokens.push({ texto: marca[1] || marca[4] || marca[5] || marca[6], palabra: !!(marca[1] || marca[4]), cat: datos && datos[0], sub: datos && datos[1], nota: marca[3] });
    }
    return { id, tokens };
  });
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("det_hist", {}), tema = "todo", rondas = 30, juego = null;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};
  function nivel(clave) {
    const respuestas = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (respuestas.length < 6) return { estado: "nuevo", texto: `${respuestas.length}/6`, peso: 1.4 };
    const porcentaje = Math.round(respuestas.reduce((suma, valor) => suma + valor, 0) * 100 / respuestas.length);
    if (porcentaje < 60) return { estado: "flojo", texto: `${porcentaje}%`, peso: 3 };
    if (porcentaje < 80) return { estado: "mejorando", texto: `${porcentaje}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${porcentaje}%`, peso: 0.6 };
  }
  function elegirCategoria() {
    if (tema !== "todo") return tema;
    let numero = Math.random() * CLAVES.reduce((suma, clave) => suma + nivel(clave).peso, 0);
    for (const clave of CLAVES) { numero -= nivel(clave).peso; if (numero <= 0) return clave; }
    return CLAVES[CLAVES.length - 1];
  }
  function elegirFrase(cat) {
    const disponibles = FRASES.filter((frase) => frase.tokens.some((token) => token.cat === cat));
    const nuevas = disponibles.filter((frase) => !juego.usadas.has(frase.id));
    const frase = azar(nuevas.length ? nuevas : disponibles);
    if (frase) juego.usadas.add(frase.id);
    return frase;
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
    const record = leer(`det_record_${tema}_${rondas}`, 0);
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
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("det_hist", hist); pintarProgreso(); } });
    cuerpo.append(filas, el("p", "prog-nota", "Según tus últimas 40 respuestas de cada tipo. En «Todo mezclado» practicarás más lo que te cuesta."), borrar);
    detalles.append(el("summary", "prog-tit", "📊 Tu progreso"), cuerpo);
    panel.append(detalles);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), numeros: new Set(), ultimoModo: null, stats: {}, comprobado: false };
    pantalla("juego"); siguiente();
  }
  const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
  const igualar = (texto, modelo) => (modelo.charAt(0) !== modelo.charAt(0).toLowerCase() ? mayuscula(texto) : texto);
  const sinTildes = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function indiceSiguiente(frase, indice) {
    let j = indice + 1;
    while (frase.tokens[j] && !frase.tokens[j].palabra && /^\s+$/.test(frase.tokens[j].texto)) j++;
    return frase.tokens[j] && frase.tokens[j].palabra ? j : -1;
  }
  function contexto(frase, indice) {
    const j = indiceSiguiente(frase, indice);
    return j < 0 ? frase.tokens[indice].texto : `${frase.tokens[indice].texto} ${frase.tokens[j].texto}`;
  }
  function candidatoHueco(frase, cat) {
    return frase.tokens.findIndex((token, indice) => {
      if (token.cat !== cat || token.nota || !FAMILIA_DE.has(token.texto.toLowerCase())) return false;
      const j = indiceSiguiente(frase, indice);
      return j >= 0 && !AMBIGUOS.has(frase.tokens[j].texto.toLowerCase());
    });
  }
  // Instrucción con la categoría (o la palabra) preguntada resaltada en un color propio.
  function instruccion(...partes) {
    $("instruccion").replaceChildren(...partes.map((parte) => (typeof parte === "string" ? document.createTextNode(parte) : el("span", `objetivo obj-${parte.clase}`, parte.texto))));
  }
  function pintarFrase(frase, interactiva, foco, clase, sustituciones) {
    const caja = $("frase"), focos = [].concat(foco ?? []);
    caja.replaceChildren();
    frase.tokens.forEach((token, indice) => {
      if (!token.palabra) { caja.append(document.createTextNode(token.texto)); return; }
      const palabra = el(interactiva ? "button" : "span", "w", sustituciones && sustituciones[indice] != null ? sustituciones[indice] : token.texto);
      if (focos.includes(indice)) palabra.classList.add(clase || "foco");
      if (interactiva) {
        palabra.type = "button"; palabra.classList.add("clic"); palabra.setAttribute("aria-pressed", "false");
        palabra.addEventListener("click", () => {
          if (juego.comprobado) return;
          const marcada = juego.ej.seleccion.has(indice);
          if (marcada) juego.ej.seleccion.delete(indice); else juego.ej.seleccion.add(indice);
          palabra.setAttribute("aria-pressed", String(!marcada));
          $("btnComprobar").disabled = juego.ej.seleccion.size === 0;
        });
      }
      token.elemento = palabra; caja.append(palabra);
    });
  }
  function pintarOpciones(lista) {
    const contenedor = el("div", "opciones");
    lista.forEach(([valor, texto]) => {
      const boton = el("button", "opcion", texto); boton.type = "button"; boton.setAttribute("aria-pressed", "false");
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        contenedor.querySelectorAll("button").forEach((otro) => { otro.classList.remove("sel"); otro.setAttribute("aria-pressed", "false"); });
        boton.classList.add("sel"); boton.setAttribute("aria-pressed", "true"); juego.ej.respuesta = valor; $("btnComprobar").disabled = false;
      });
      contenedor.append(boton);
    });
    $("zonaExtra").append(contenedor);
  }
  function pintarSelectores(items) {
    const grupo = el("div", "clasificacion");
    items.forEach((item, indice) => {
      const fila = el("div", "clasificacion-fila"), etiqueta = el("label"), seleccion = el("select");
      seleccion.id = `selector-${indice}`;
      etiqueta.htmlFor = seleccion.id;
      etiqueta.textContent = item.etiqueta;
      const vacia = el("option", null, "Elige una opción");
      vacia.value = ""; seleccion.append(vacia);
      item.opciones.forEach(([valor, texto]) => { const opcion = el("option", null, texto); opcion.value = valor; seleccion.append(opcion); });
      seleccion.addEventListener("change", () => { $("btnComprobar").disabled = items.some((otro) => !otro.control.value); });
      item.control = seleccion;
      fila.append(etiqueta, seleccion); grupo.append(fila);
    });
    $("zonaExtra").append(grupo);
  }
  const EJEMPLOS = {
    determinado: "el, la, los, las", indeterminado: "un, una, unos, unas", cardinal: "dos, tres, cinco… (cantidad)", ordinal: "primer, segunda, décima… (orden)",
    art: "el, la, un, unas", dem: "este, esa, aquellos", pos: "mi, tus, nuestra", num: "dos, primer, décima", ind: "algunos, muchos, varias", int: "qué, cuánto, cuántas", rel: "cuyo, cuya, cuyos",
  };
  const COLORES_CAJA = ["#0ea5e9", "#f97316", "#10b981", "#8b5cf6", "#eab308", "#ec4899", "#14b8a6"];
  // Arrastrar y soltar: cada palabra (ficha) va a la caja que le corresponde.
  // Sin ratón también se puede: se pulsa la ficha y después la caja (teclado o pantalla táctil).
  function pintarArrastre(ej) {
    const banco = el("div", "banco");
    banco.dataset.zona = "__banco"; ej.bancoEl = banco; ej.cogido = null;
    ej.items.forEach((item, indice) => {
      const ficha = el("button", "chip", item.etiqueta);
      ficha.type = "button"; ficha.draggable = true; ficha.setAttribute("aria-pressed", "false"); item.chip = ficha; item.sitio = null;
      ficha.addEventListener("dragstart", (evento) => {
        if (juego.comprobado) { evento.preventDefault(); return; }
        evento.dataTransfer.setData("text/plain", String(indice)); evento.dataTransfer.effectAllowed = "move"; ficha.classList.add("arrastrando");
      });
      ficha.addEventListener("dragend", () => ficha.classList.remove("arrastrando"));
      ficha.addEventListener("click", (evento) => {
        evento.stopPropagation();
        if (juego.comprobado) return;
        const yaCogida = ej.cogido === item;
        if (ej.cogido) { ej.cogido.chip.classList.remove("cogido"); ej.cogido.chip.setAttribute("aria-pressed", "false"); }
        ej.cogido = yaCogida ? null : item;
        if (!yaCogida) { ficha.classList.add("cogido"); ficha.setAttribute("aria-pressed", "true"); }
      });
      banco.append(ficha);
    });
    const cajas = el("div", `pozos n${ej.items[0].opciones.length}`);
    ej.cuerpos = {};
    ej.items[0].opciones.forEach(([valor, texto], posicion) => {
      const caja = el("div", "pozo"), cabecera = el("button", "pozo-h", texto), cuerpo = el("div", "pozo-b");
      caja.dataset.zona = valor; caja.style.setProperty("--c", COLORES_CAJA[posicion % COLORES_CAJA.length]);
      cabecera.type = "button"; cabecera.setAttribute("aria-label", `Colocar aquí la palabra elegida: ${texto}`);
      caja.append(cabecera);
      if (EJEMPLOS[valor]) caja.append(el("div", "pozo-ej", `Ej.: ${EJEMPLOS[valor]}`));
      caja.append(cuerpo); ej.cuerpos[valor] = cuerpo; cajas.append(caja);
    });
    $("zonaExtra").append(banco, cajas);
    [banco, ...cajas.children].forEach((zona) => {
      zona.addEventListener("dragover", (evento) => { if (juego.comprobado) return; evento.preventDefault(); zona.classList.add("sobre"); });
      zona.addEventListener("dragleave", (evento) => { if (!zona.contains(evento.relatedTarget)) zona.classList.remove("sobre"); });
      zona.addEventListener("drop", (evento) => {
        evento.preventDefault(); zona.classList.remove("sobre");
        const item = ej.items[Number(evento.dataTransfer.getData("text/plain"))];
        if (item) colocar(ej, item, zona.dataset.zona);
      });
      zona.addEventListener("click", () => { if (ej.cogido && !juego.comprobado) colocar(ej, ej.cogido, zona.dataset.zona); });
    });
  }
  function colocar(ej, item, zona) {
    item.sitio = zona === "__banco" ? null : zona;
    (zona === "__banco" ? ej.bancoEl : ej.cuerpos[zona]).append(item.chip);
    item.chip.classList.remove("cogido"); item.chip.setAttribute("aria-pressed", "false"); ej.cogido = null;
    const quedan = ej.items.some((otro) => !otro.sitio);
    ej.bancoEl.classList.toggle("vacio", !quedan);
    $("btnComprobar").disabled = quedan;
  }
  function objetivos(frase, filtro, maximo) {
    return frase.tokens.map((token, indice) => ({ token, indice })).filter(({ token }) => filtro(token)).slice(0, maximo);
  }
  function siguiente() {
    if (juego.ronda >= rondas) return terminar();
    juego.ronda++; juego.comprobado = false;
    const cat = elegirCategoria(), frase = elegirFrase(cat);
    if (!frase) { $("instruccion").textContent = "No hay frases disponibles para esta misión."; $("btnComprobar").disabled = true; return; }
    const hueco = candidatoHueco(frase, cat), posibles = ["selecciona"];
    if (SUBTIPOS[cat]) posibles.push("subtipo");
    if (cat === "num" && NUMERALES.length) posibles.push("escribe");
    if (hueco >= 0) posibles.push("hueco");
    if (tema === "todo") posibles.push("tipo", "clasifica", "analiza");
    const modos = posibles.filter((modo) => modo !== juego.ultimoModo), modo = azar(modos.length ? modos : posibles);
    juego.ultimoModo = modo;
    const indice = frase.tokens.findIndex((token) => token.cat === cat), token = frase.tokens[indice];
    juego.ej = { cat, frase, modo, indice, token, seleccion: new Set(), respuesta: null };
    $("zonaExtra").replaceChildren(); $("frase").hidden = false; $("feedback").hidden = true; $("btnComprobar").hidden = false; $("btnComprobar").disabled = true; $("btnSiguiente").hidden = true;
    const ej = juego.ej;
    if (modo === "hueco") {
      ej.indice = hueco; ej.token = frase.tokens[hueco];
      const familia = FAMILIA_DE.get(ej.token.texto.toLowerCase());
      ej.correcta = ej.token.texto.toLowerCase();
      ej.variante = familia.length >= 3 && Math.random() < 0.5 ? "error" : "hueco";
      ej.erronea = ej.variante === "error" ? azar(familia.filter((forma) => forma !== ej.correcta)) : null;
    }
    $("modo").className = `modo m-${modo}`;
    $("modo").textContent = { selecciona: "🔍 Busca y selecciona", tipo: "🤔 ¿Qué tipo es?", subtipo: "🗂️ Clasifica", clasifica: "🗂️ Gran clasificación", analiza: "🧩 Analiza la frase", hueco: ej.variante === "error" ? "🔧 Corrige la concordancia" : "✏️ Completa el hueco", escribe: "⌨️ Escribe el numeral con ayuda" }[modo];
    if (modo === "selecciona") {
      instruccion("Selecciona todos los ", { texto: CATS[cat][0].toLowerCase(), clase: cat }, ` de la frase.${cat === "art" ? " En «al» y «del», marca la palabra completa." : ""}`);
      pintarFrase(frase, true, null);
    } else if (modo === "clasifica") {
      const otras = CLAVES.filter((clave) => clave !== cat).sort(() => Math.random() - 0.5).slice(0, 2);
      ej.items = [cat, ...otras].map((clave, posicion) => {
        const elegida = posicion === 0 ? frase : elegirFrase(clave), palabra = elegida.tokens.find((t) => t.cat === clave);
        return { cat: clave, correcta: clave, token: palabra, opciones: OPC_CATS, etiqueta: `${elegida.tokens.map((t) => t.texto).join("")} ¿Qué tipo es «${palabra.texto}»?`, solucion: `«${palabra.texto}»: ${CATS[clave][0].toLowerCase()}` };
      });
      $("frase").hidden = true;
      $("instruccion").textContent = "Elige el tipo de cada determinante.";
      pintarSelectores(ej.items);
    } else if (modo === "analiza") {
      const lista = objetivos(frase, (t) => t.cat, 5);
      ej.items = lista.map(({ token: palabra, indice: i }) => ({ cat: palabra.cat, correcta: palabra.cat, token: palabra, opciones: OPC_CATS, etiqueta: contexto(frase, i), solucion: `«${palabra.texto}»: ${CATS[palabra.cat][0].toLowerCase()}${palabra.sub ? ` (${palabra.sub})` : ""}` }));
      $("instruccion").textContent = "Esta frase tiene varios determinantes. Arrastra cada uno a su caja. (También puedes pulsar la palabra y después la caja.)";
      pintarFrase(frase, false, lista.map(({ indice: i }) => i), "marca");
      pintarArrastre(ej);
    } else if (modo === "subtipo") {
      const lista = objetivos(frase, (t) => t.cat === cat && t.sub, 4);
      ej.items = lista.map(({ token: palabra, indice: i }) => ({ cat, correcta: palabra.sub, token: palabra, opciones: SUBTIPOS[cat], etiqueta: contexto(frase, i), solucion: `«${palabra.texto}»: ${palabra.sub}` }));
      instruccion("Arrastra cada ", { texto: cat === "art" ? "artículo" : "numeral", clase: cat }, " marcado a su caja. (También puedes pulsar la palabra y después la caja.)");
      pintarFrase(frase, false, lista.map(({ indice: i }) => i), "marca");
      pintarArrastre(ej);
    } else if (modo === "hueco") {
      const sustituciones = { [ej.indice]: ej.variante === "error" ? igualar(ej.erronea, ej.token.texto) : "______" };
      $("instruccion").textContent = ej.variante === "error" ? "Hay un error de concordancia en la palabra resaltada. ¿Cómo se escribe bien?" : "Elige la forma que completa la frase y concuerda con el sustantivo.";
      pintarFrase(frase, false, ej.indice, "foco", sustituciones);
      pintarOpciones(FAMILIA_DE.get(ej.correcta).filter((forma) => forma !== ej.erronea).map((forma) => [forma, igualar(forma, ej.token.texto)]));
    } else if (modo === "escribe") {
      const libres = NUMERALES.filter((item, i) => !juego.numeros.has(i)), item = azar(libres.length ? libres : NUMERALES);
      juego.numeros.add(NUMERALES.indexOf(item)); ej.item = item;
      instruccion("Escribe con letras el ", { texto: "numeral", clase: "num" }, " que falta. La cifra está entre paréntesis. Si quieres, pulsa una palabra de ayuda para copiarla.");
      $("frase").replaceChildren(); $("frase").textContent = item.frase.replace("___", "______");
      const distractores = NUMERALES.filter((otro) => otro.tipo === item.tipo && otro.respuesta !== item.respuesta).map((otro) => otro.respuesta).sort(() => Math.random() - 0.5).slice(0, 2);
      const ayuda = el("div", "ayuda fichas");
      [item.respuesta, ...distractores].sort(() => Math.random() - 0.5).forEach((palabra) => {
        const ficha = el("button", "ayuda-op"); ficha.type = "button"; ficha.append(el("b", null, palabra));
        ficha.addEventListener("click", () => { if (juego.comprobado) return; ej.entrada.value = palabra; $("btnComprobar").disabled = false; ej.entrada.focus(); });
        ayuda.append(ficha);
      });
      $("zonaExtra").append(ayuda);
      const entrada = el("input", "entrada-texto");
      entrada.type = "text"; entrada.autocomplete = "off"; entrada.spellcheck = false; entrada.setAttribute("autocapitalize", "off"); entrada.setAttribute("aria-label", "Numeral escrito con letras");
      entrada.addEventListener("input", () => { $("btnComprobar").disabled = !entrada.value.trim(); });
      entrada.addEventListener("keydown", (evento) => { if (evento.key === "Enter" && !$("btnComprobar").disabled) comprobar(); });
      ej.entrada = entrada; $("zonaExtra").append(entrada); entrada.focus();
    } else {
      instruccion("¿Qué tipo de determinante es ", { texto: `«${token.texto}»`, clase: "palabra" }, " en esta frase?");
      pintarFrase(frase, false, indice);
      pintarOpciones(OPC_CATS);
    }
    hud();
  }
  function anotar(cat, acierto) {
    if (!Array.isArray(hist[cat])) hist[cat] = [];
    hist[cat].push(acierto ? 1 : 0); hist[cat] = hist[cat].slice(-40);
    if (!juego.stats[cat]) juego.stats[cat] = { ok: 0, total: 0 };
    juego.stats[cat].total++; if (acierto) juego.stats[cat].ok++;
  }
  function comprobar() {
    if (!juego || juego.comprobado) return;
    juego.comprobado = true;
    const ej = juego.ej;
    let aciertos = 0, errores = 0, omitidos = 0, solucion = "", notas = [];
    if (ej.modo === "selecciona") {
      ej.frase.tokens.forEach((token, indice) => {
        if (!token.palabra) return;
        const marcada = ej.seleccion.has(indice), correcta = token.cat === ej.cat;
        token.elemento.disabled = true;
        if (marcada && correcta) { aciertos++; token.elemento.classList.add("ok"); anotar(ej.cat, true); }
        else if (marcada) { errores++; token.elemento.classList.add("ko"); anotar(ej.cat, false); }
        else if (correcta) { omitidos++; token.elemento.classList.add("miss"); anotar(ej.cat, false); }
      });
      const marcadas = ej.frase.tokens.filter((token) => token.cat === ej.cat);
      solucion = marcadas.map((token) => `«${token.texto}»${token.sub ? ` (${token.sub})` : ""}`).join(", ");
      notas = marcadas.map((token) => token.nota);
    } else if (ej.items) {
      if (ej.cogido) ej.cogido.chip.classList.remove("cogido");
      ej.items.forEach((item) => {
        const arrastre = !!item.chip, acierto = (arrastre ? item.sitio : item.control.value) === item.correcta;
        if (acierto) aciertos++; else errores++;
        anotar(item.cat, acierto);
        if (arrastre) {
          item.chip.draggable = false; item.chip.disabled = true; item.chip.classList.add(acierto ? "ok" : "ko");
          if (!acierto) item.chip.append(el("span", "correccion", `→ ${item.opciones.find(([valor]) => valor === item.correcta)[1].toLowerCase()}`));
        } else {
          item.control.disabled = true;
          item.control.classList.add(acierto ? "respuesta-ok" : "respuesta-ko");
        }
      });
      solucion = ej.items.map((item) => item.solucion).join("; ");
      notas = ej.items.map((item) => item.token.nota);
    } else if (ej.modo === "escribe") {
      const dado = ej.entrada.value.trim().toLowerCase(), correcta = ej.item.respuesta, acierto = sinTildes(dado) === sinTildes(correcta);
      if (acierto) aciertos++; else errores++;
      anotar("num", acierto);
      ej.entrada.disabled = true; ej.entrada.classList.add(acierto ? "respuesta-ok" : "respuesta-ko");
      $("zonaExtra").querySelectorAll(".ayuda-op").forEach((boton) => { boton.disabled = true; });
      $("frase").textContent = ej.item.frase.replace("___", correcta);
      solucion = `«${correcta}» (numeral ${ej.item.tipo})`;
      if (acierto && dado !== correcta) notas = [`Se escribe «${correcta}», con su tilde.`];
    } else {
      const correcta = ej.modo === "tipo" ? ej.cat : ej.correcta, acierto = ej.respuesta === correcta;
      if (acierto) aciertos++; else errores++;
      anotar(ej.cat, acierto); ej.token.elemento.classList.remove("foco"); ej.token.elemento.classList.add(acierto ? "ok" : "ko");
      $("zonaExtra").querySelectorAll("button").forEach((boton) => { boton.disabled = true; });
      if (ej.modo === "hueco") {
        ej.token.elemento.textContent = ej.token.texto;
        solucion = `«${ej.token.texto}» (concuerda con «${ej.frase.tokens[indiceSiguiente(ej.frase, ej.indice)].texto}»)`;
      } else {
        solucion = `«${ej.token.texto}»: ${CATS[ej.cat][0].toLowerCase()}${ej.token.sub ? ` (${ej.token.sub})` : ""}`;
        notas = [ej.token.nota];
      }
    }
    guardar("det_hist", hist);
    const perfecto = errores === 0 && omitidos === 0 && aciertos > 0, anterior = juego.puntos;
    juego.puntos = Math.max(0, juego.puntos + aciertos * 10 - errores * 3 + (perfecto ? 5 : 0));
    juego.racha = perfecto ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha); if (perfecto) juego.perfectas++;
    const feedback = $("feedback"); feedback.className = `feedback ${perfecto ? "perfecto" : aciertos ? "casi" : "mal"}`;
    feedback.replaceChildren(el("div", "fb-head", perfecto ? "🎉 ¡Perfecto!" : "💡 Revisa la corrección"), el("div", "fb-stats", `✅ ${aciertos} aciertos · ❌ ${errores} errores${omitidos ? ` · ⚠️ ${omitidos} sin marcar` : ""} · ${juego.puntos - anterior >= 0 ? "+" : ""}${juego.puntos - anterior} puntos`));
    feedback.append(el("p", null, `Respuesta: ${solucion}.`));
    notas.filter(Boolean).forEach((nota) => feedback.append(el("p", null, `💡 ${nota}`)));
    feedback.hidden = false; $("btnComprobar").hidden = true;
    $("btnSiguiente").textContent = juego.ronda === rondas ? "Ver resultados 🏁" : "Siguiente frase →"; $("btnSiguiente").hidden = false; $("btnSiguiente").focus(); hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `det_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${tema === "todo" ? "Todo mezclado" : CATS[tema][0]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas perfectas · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((cat) => juego.stats[cat]).forEach((cat) => resumen.append(el("p", null, `${CATS[cat][1]} ${CATS[cat][0]}: ${juego.stats[cat].ok}/${juego.stats[cat].total} aciertos`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }
  document.querySelectorAll(".tema").forEach((boton) => boton.addEventListener("click", () => elegirTema(boton.dataset.topic)));
  document.querySelectorAll(".ronda-btn").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn").forEach((otro) => { const seleccionado = otro === boton; otro.classList.toggle("sel", seleccionado); otro.setAttribute("aria-pressed", String(seleccionado)); }); pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar); $("btnComprobar").addEventListener("click", comprobar); $("btnSiguiente").addEventListener("click", siguiente);
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  const dialogo = $("chuleta");
  $("btnChuleta").addEventListener("click", () => dialogo.showModal()); $("btnCerrarChuleta").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (evento) => { if (evento.target === dialogo) dialogo.close(); });
  pintarRecord(); pintarProgreso();
})();