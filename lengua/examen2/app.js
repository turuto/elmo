"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  // Número de preguntas de cada parte del simulacro.
  const PREGUNTAS = { bv: 12, conf: 10, det: 5 };
  const CATS = {
    art: "Artículos", dem: "Demostrativos", pos: "Posesivos", num: "Numerales",
    ind: "Indefinidos", int: "Interrogativos y exclamativos", rel: "Relativos",
  };
  const EJEMPLOS = { art: "el, la, un, unas", dem: "este, esa, aquellos", pos: "mi, tus, nuestra", num: "dos, primer, décima", ind: "algunos, muchos, varias", int: "qué, cuánto, cuántas", rel: "cuyo, cuya, cuyos" };
  const COLORES_CAJA = ["#0ea5e9", "#10b981", "#f97316", "#8b5cf6", "#eab308", "#ec4899", "#14b8a6"];
  const CLAVES = Object.keys(CATS);
  const CODIGOS = { AD: "art", AI: "art", DE: "dem", PO: "pos", NC: "num", NO: "num", IN: "ind", IE: "int", RE: "rel" };
  const CLAVE_NOTAS = "exa2_notas";

  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const barajar = (lista) => lista.map((valor) => [Math.random(), valor]).sort((a, b) => a[0] - b[0]).map(([, valor]) => valor);
  const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
  const coma = (numero) => numero.toFixed(1).replace(".", ",");
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }

  const HOMOFONAS = (window.EXA_HOMOFONAS || []).map(([tema, frase, opciones, correcta, significado]) => ({ tema, frase, opciones, correcta, significado }));
  const FRASES_DET = (window.EXA_DET_FRASES || []).map((frase) => {
    const tokens = [];
    const patron = /\[([^\]]+)\]\{([A-Z]+)(?:\|([^}]+))?\}|([\p{L}\p{M}]+)|([^\p{L}\p{M}\[]+)|(\[)/gu;
    for (const marca of frase.matchAll(patron)) {
      tokens.push({ texto: marca[1] || marca[4] || marca[5] || marca[6], palabra: !!(marca[1] || marca[4]), cat: marca[2] ? CODIGOS[marca[2]] : null, nota: marca[3] });
    }
    return { tokens };
  });

  let examen = null;

  /* ---------- Selección de preguntas ---------- */
  function elegirHomofonas(tema, cantidad) {
    const elegidas = [], porGrupo = {};
    for (const item of barajar(HOMOFONAS.filter((otro) => otro.tema === tema))) {
      const grupo = item.opciones.join("|");
      if ((porGrupo[grupo] || 0) >= 2) continue;
      porGrupo[grupo] = (porGrupo[grupo] || 0) + 1;
      elegidas.push(item);
      if (elegidas.length === cantidad) break;
    }
    return elegidas;
  }
  // Elige frases de determinantes procurando que el simulacro incluya todas las categorías.
  // Cada paso toma la frase que aporta más categorías nuevas, dando más peso a las más escasas.
  function elegirFrasesDet(cantidad) {
    const categorias = (frase) => new Set(frase.tokens.filter((token) => token.cat).map((token) => token.cat));
    const buenas = FRASES_DET.map((frase) => ({ frase, cats: categorias(frase) })).filter(({ frase, cats }) => {
      const total = frase.tokens.filter((token) => token.cat).length;
      return total >= 3 && total <= 5 && cats.size >= 2;
    });
    const frecuencia = {};
    buenas.forEach(({ cats }) => cats.forEach((cat) => { frecuencia[cat] = (frecuencia[cat] || 0) + 1; }));
    const cubiertas = new Set(), elegidas = [];
    let disponibles = barajar(buenas);
    while (elegidas.length < cantidad && disponibles.length) {
      const puntuar = ({ cats }) => [...cats].reduce((suma, cat) => suma + (cubiertas.has(cat) ? 0 : 1 / frecuencia[cat]), 0);
      const mejor = disponibles.reduce((actual, candidata) => (puntuar(candidata) > puntuar(actual) ? candidata : actual));
      elegidas.push(mejor);
      mejor.cats.forEach((cat) => cubiertas.add(cat));
      disponibles = disponibles.filter((otra) => otra !== mejor);
    }
    return barajar(elegidas).map(({ frase }) => frase);
  }

  /* ---------- Parte 1 y 2: hueco con guiones y cajetines para elegir ---------- */
  function crearHomofona(item, numero) {
    const [antes, despues] = item.frase.split("___"), mayus = /^[¿¡«"\s]*$/.test(antes) || /[¡¿]$/.test(antes);
    const forma = (palabra) => (mayus ? mayuscula(palabra) : palabra);
    const caja = el("div", "pregunta"), texto = el("p", "frase-examen"), hueco = el("span", "hueco-examen", "________");
    const cajetines = el("div", "cajetines"), botones = {};
    let elegida = null;
    hueco.setAttribute("aria-live", "polite");
    texto.append(document.createTextNode(antes), hueco, document.createTextNode(despues));
    item.opciones.forEach((opcion) => {
      const boton = el("button", "cajetin", forma(opcion));
      boton.type = "button"; boton.setAttribute("aria-pressed", "false"); botones[opcion] = boton;
      boton.addEventListener("click", () => {
        if (examen.comprobada) return;
        elegida = opcion;
        item.opciones.forEach((otra) => { botones[otra].classList.toggle("sel", otra === opcion); botones[otra].setAttribute("aria-pressed", String(otra === opcion)); });
        hueco.textContent = forma(opcion); hueco.classList.add("lleno");
        alCambiar();
      });
      cajetines.append(boton);
    });
    caja.append(texto, cajetines);
    return {
      elemento: caja,
      contestada: () => elegida !== null,
      corregir() {
        const acierto = elegida === item.correcta, significado = item.significado.charAt(0).toLowerCase() + item.significado.slice(1);
        item.opciones.forEach((opcion) => { botones[opcion].disabled = true; });
        botones[item.correcta].classList.add("ok");
        if (elegida && !acierto) botones[elegida].classList.add("ko");
        hueco.classList.add(acierto ? "ok" : "ko");
        if (!acierto) hueco.textContent = elegida ? forma(elegida) : "________";
        caja.classList.add(acierto ? "bien" : "mal");
        caja.append(el("p", "correccion-linea", acierto ? `✅ Correcto: «${item.correcta}» ${significado}` : `${elegida ? "❌" : "⚠️ Sin contestar."} Era «${item.correcta}»: ${significado}`));
        return { puntos: acierto ? 1 : 0, total: 1 };
      },
    };
  }

  /* ---------- Parte 3: marcar determinantes y arrastrarlos a su caja ---------- */
  function contexto(frase, indice) {
    let j = indice + 1;
    while (frase.tokens[j] && !frase.tokens[j].palabra && /^\s+$/.test(frase.tokens[j].texto)) j++;
    return frase.tokens[j] && frase.tokens[j].palabra ? `${frase.tokens[indice].texto} ${frase.tokens[j].texto}` : frase.tokens[indice].texto;
  }
  function crearDeterminantes(frase, numero) {
    const q = { marcadas: new Map(), cogido: null };
    const caja = el("div", "pregunta pregunta-det"), instruccion = el("p", "instruccion-examen");
    instruccion.append(document.createTextNode("1. Pulsa los "), el("span", "objetivo obj-palabra", "determinantes"), document.createTextNode(" de la frase. 2. Arrastra cada uno a su caja (o púlsalo y después pulsa la caja)."));
    const fraseEl = el("div", "frase"), banco = el("div", "banco sin-fichas"), cajas = el("div", "pozos n7");
    banco.dataset.zona = "__banco";
    const cuerpos = {};
    CLAVES.forEach((clave, posicion) => {
      const pozo = el("div", "pozo"), cabecera = el("button", "pozo-h", CATS[clave]), cuerpo = el("div", "pozo-b");
      pozo.dataset.zona = clave; pozo.style.setProperty("--c", COLORES_CAJA[posicion]);
      cabecera.type = "button"; cabecera.setAttribute("aria-label", `Colocar aquí la palabra elegida: ${CATS[clave]}`);
      pozo.append(cabecera, el("div", "pozo-ej", `Ej.: ${EJEMPLOS[clave]}`), cuerpo);
      cuerpos[clave] = cuerpo; cajas.append(pozo);
    });
    const palabras = {};
    frase.tokens.forEach((token, indice) => {
      if (!token.palabra) { fraseEl.append(document.createTextNode(token.texto)); return; }
      const boton = el("button", "w clic", token.texto);
      boton.type = "button"; boton.setAttribute("aria-pressed", "false"); palabras[indice] = boton;
      boton.addEventListener("click", () => {
        if (examen.comprobada) return;
        if (q.marcadas.has(indice)) {
          const ficha = q.marcadas.get(indice);
          ficha.chip.remove(); q.marcadas.delete(indice);
          if (q.cogido === ficha) q.cogido = null;
          boton.setAttribute("aria-pressed", "false"); boton.classList.remove("sel");
        } else {
          const chip = el("button", "chip", contexto(frase, indice)), ficha = { indice, chip, sitio: null };
          chip.type = "button"; chip.draggable = true; chip.setAttribute("aria-pressed", "false");
          chip.addEventListener("dragstart", (evento) => {
            if (examen.comprobada) { evento.preventDefault(); return; }
            evento.dataTransfer.setData("text/plain", `${numero}:${indice}`); evento.dataTransfer.effectAllowed = "move"; chip.classList.add("arrastrando");
          });
          chip.addEventListener("dragend", () => chip.classList.remove("arrastrando"));
          chip.addEventListener("click", (evento) => {
            evento.stopPropagation();
            if (examen.comprobada) return;
            const yaCogida = q.cogido === ficha;
            if (q.cogido) { q.cogido.chip.classList.remove("cogido"); q.cogido.chip.setAttribute("aria-pressed", "false"); }
            q.cogido = yaCogida ? null : ficha;
            if (!yaCogida) { chip.classList.add("cogido"); chip.setAttribute("aria-pressed", "true"); }
          });
          q.marcadas.set(indice, ficha); banco.append(chip);
          boton.setAttribute("aria-pressed", "true"); boton.classList.add("sel");
        }
        estadoBanco(); alCambiar();
      });
      fraseEl.append(boton);
    });
    function estadoBanco() {
      const fichas = [...q.marcadas.values()], sueltas = fichas.some((ficha) => !ficha.sitio);
      banco.classList.toggle("sin-fichas", fichas.length === 0);
      banco.classList.toggle("completa", fichas.length > 0 && !sueltas);
    }
    function colocar(ficha, zona) {
      ficha.sitio = zona === "__banco" ? null : zona;
      (zona === "__banco" ? banco : cuerpos[zona]).append(ficha.chip);
      ficha.chip.classList.remove("cogido"); ficha.chip.setAttribute("aria-pressed", "false"); q.cogido = null;
      estadoBanco(); alCambiar();
    }
    [banco, ...cajas.children].forEach((zona) => {
      zona.addEventListener("dragover", (evento) => { if (examen.comprobada) return; evento.preventDefault(); zona.classList.add("sobre"); });
      zona.addEventListener("dragleave", (evento) => { if (!zona.contains(evento.relatedTarget)) zona.classList.remove("sobre"); });
      zona.addEventListener("drop", (evento) => {
        evento.preventDefault(); zona.classList.remove("sobre");
        const [propia, indice] = evento.dataTransfer.getData("text/plain").split(":");
        const ficha = Number(propia) === numero ? q.marcadas.get(Number(indice)) : null;
        if (ficha) colocar(ficha, zona.dataset.zona);
      });
      zona.addEventListener("click", () => { if (q.cogido && !examen.comprobada) colocar(q.cogido, zona.dataset.zona); });
    });
    caja.append(instruccion, fraseEl, banco, cajas);
    return {
      elemento: caja,
      contestada: () => q.marcadas.size > 0 && [...q.marcadas.values()].every((ficha) => ficha.sitio),
      corregir() {
        if (q.cogido) q.cogido.chip.classList.remove("cogido");
        let marcadasBien = 0, clasificadasBien = 0, malas = 0, total = 0;
        const lineas = [], notas = [];
        frase.tokens.forEach((token, indice) => {
          if (!token.palabra) return;
          const boton = palabras[indice], ficha = q.marcadas.get(indice), esDet = !!token.cat;
          boton.disabled = true; boton.classList.remove("sel", "clic");
          if (esDet) total += 2;
          if (ficha) {
            ficha.chip.draggable = false; ficha.chip.disabled = true;
            if (esDet) {
              marcadasBien++; boton.classList.add("ok");
              const bien = ficha.sitio === token.cat;
              if (bien) { clasificadasBien++; ficha.chip.classList.add("ok"); }
              else {
                ficha.chip.classList.add("ko");
                ficha.chip.append(el("span", "correccion", `→ ${CATS[token.cat].toLowerCase()}`));
                lineas.push(`❌ «${token.texto}» es ${CATS[token.cat].toLowerCase().replace(/s$/, "").replace("interrogativo y exclamativo", "interrogativo o exclamativo")}${ficha.sitio ? "" : " (sin colocar)"}.`);
              }
              if (token.nota) notas.push(token.nota);
            } else {
              malas++; boton.classList.add("ko"); ficha.chip.classList.add("ko");
              ficha.chip.append(el("span", "correccion", "no es determinante"));
              lineas.push(`❌ «${token.texto}» no es un determinante.`);
            }
          } else if (esDet) {
            boton.classList.add("miss");
            lineas.push(`⚠️ No marcaste «${token.texto}»: es un determinante (${CATS[token.cat].toLowerCase()}).`);
            if (token.nota) notas.push(token.nota);
          }
        });
        const puntos = Math.max(0, marcadasBien + clasificadasBien - malas);
        const perfecto = puntos === total && malas === 0;
        caja.classList.add(perfecto ? "bien" : "mal");
        const resumen = el("div", "correccion-bloque");
        resumen.append(el("p", "correccion-linea", perfecto ? "✅ ¡Perfecto!" : `Has conseguido ${puntos} de ${total} puntos.`));
        [...lineas, ...notas.map((nota) => `💡 ${nota}`)].forEach((linea) => resumen.append(el("p", "correccion-linea", linea)));
        caja.append(resumen);
        return { puntos, total };
      },
    };
  }

  /* ---------- Flujo del examen: una pregunta cada vez ---------- */
  const PARTES = {
    bv: ["Parte 1 · b / v", "Elige la palabra que completa la oración."],
    conf: ["Parte 2 · Palabras que se confunden", "Elige la opción correcta."],
    det: ["Parte 3 · Determinantes", ""],
  };
  function alCambiar() {
    if (!examen || examen.comprobada || examen.indice < 0) return;
    $("btnComprobar").disabled = !examen.preguntas[examen.indice].pregunta.contestada();
  }
  // Nota provisional sobre 10, calculada con las preguntas ya corregidas.
  function notaActual() { return examen.maximo ? (10 * examen.puntos) / examen.maximo : null; }
  function hud() {
    const total = examen.preguntas.length, nota = notaActual();
    $("hudPregunta").textContent = `${examen.indice + 1}/${total}`;
    $("hudNota").textContent = nota == null ? "–" : coma(nota);
    $("progressBar").style.width = `${(examen.indice + (examen.comprobada ? 1 : 0)) * 100 / total}%`;
  }
  function empezar() {
    const lista = [];
    elegirHomofonas("bv", PREGUNTAS.bv).forEach((item) => lista.push({ parte: "bv", crear: (n) => crearHomofona(item, n) }));
    elegirHomofonas("conf", PREGUNTAS.conf).forEach((item) => lista.push({ parte: "conf", crear: (n) => crearHomofona(item, n) }));
    elegirFrasesDet(PREGUNTAS.det).forEach((frase) => lista.push({ parte: "det", crear: (n) => crearDeterminantes(frase, n) }));
    examen = { preguntas: lista, indice: -1, puntos: 0, maximo: 0, porParte: {}, comprobada: false };
    pantalla("examen"); siguiente();
  }
  function siguiente() {
    if (examen.indice + 1 >= examen.preguntas.length) return terminar();
    examen.indice++; examen.comprobada = false;
    const dato = examen.preguntas[examen.indice];
    dato.pregunta = dato.crear(examen.indice);
    $("modo").className = `modo m-${dato.parte}`; $("modo").textContent = PARTES[dato.parte][0];
    $("instruccion").textContent = PARTES[dato.parte][1]; $("instruccion").hidden = !PARTES[dato.parte][1];
    $("zonaPregunta").replaceChildren(dato.pregunta.elemento);
    $("btnComprobar").hidden = false; $("btnComprobar").disabled = true; $("btnSiguiente").hidden = true;
    hud();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function comprobar() {
    if (!examen || examen.comprobada) return;
    examen.comprobada = true;
    const dato = examen.preguntas[examen.indice], { puntos, total } = dato.pregunta.corregir();
    examen.puntos += puntos; examen.maximo += total;
    const parte = examen.porParte[dato.parte] || (examen.porParte[dato.parte] = { puntos: 0, total: 0 });
    parte.puntos += puntos; parte.total += total;
    $("btnComprobar").hidden = true;
    $("btnSiguiente").textContent = examen.indice + 1 >= examen.preguntas.length ? "Ver resultado 🏁" : "Siguiente →";
    $("btnSiguiente").hidden = false; $("btnSiguiente").focus();
    hud();
  }
  function terminar() {
    const nota = notaActual() || 0;
    const notas = leer(CLAVE_NOTAS, []);
    notas.push({ fecha: new Date().toISOString().slice(0, 10), nota: Math.round(nota * 10) / 10 });
    guardar(CLAVE_NOTAS, notas.slice(-20));
    const fin = $("fin"), desglose = el("ul", "desglose");
    Object.entries(examen.porParte).forEach(([clave, datos]) => desglose.append(el("li", null, `${PARTES[clave][0]}: ${datos.puntos} de ${datos.total} puntos`)));
    const botones = el("div", "fin-botones"), otro = el("button", "btn primary big", "🔄 Nuevo simulacro"), enlace = el("a", "btn secondary big", "⬅ Volver a las misiones");
    otro.type = "button"; otro.addEventListener("click", empezar); enlace.href = "../index.html";
    botones.append(otro, enlace);
    fin.replaceChildren(el("div", "trofeo", "📋"), el("h2", null, "¡Simulacro terminado!"), el("div", "nota", `${coma(nota)} / 10`), desglose, botones);
    pantalla("fin");
  }
  function pantalla(nombre) {
    $("pantallaInicio").hidden = nombre !== "inicio";
    $("pantallaExamen").hidden = nombre !== "examen";
    $("pantallaFin").hidden = nombre !== "fin";
    $("hud").hidden = nombre !== "examen";
    $("progress").hidden = nombre !== "examen";
    $("btnSalir").hidden = nombre === "inicio";
    $("btnSalir").textContent = nombre === "examen" ? "🚪 Abandonar examen" : "🏠 Inicio";
    $("btnApps").hidden = nombre === "examen";
    window.scrollTo({ top: 0 });
  }
  function inicio() { examen = null; pantalla("inicio"); pintarRecord(); }
  function pintarRecord() {
    const notas = leer(CLAVE_NOTAS, []);
    $("record").textContent = notas.length ? `📈 Última nota: ${coma(notas[notas.length - 1].nota)} · Mejor nota: ${coma(Math.max(...notas.map((dato) => dato.nota)))}` : "";
  }
  $("btnEmpezar").addEventListener("click", empezar);
  $("btnComprobar").addEventListener("click", comprobar);
  $("btnSiguiente").addEventListener("click", siguiente);
  $("btnSalir").addEventListener("click", () => {
    if (examen && $("pantallaExamen").hidden === false && !confirm("¿Quieres abandonar el examen? Perderás las respuestas.")) return;
    inicio();
  });
  pintarRecord();
})();
