"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const CATS = { bv: ["b / v", "🅱️"], h: ["Con h y sin h", "🔇"], ll: ["ll / y", "🔤"], conf: ["Se confunden", "🧩"] };
  const CLAVES = Object.keys(CATS);
  const GRUPOS = (window.HOM_GRUPOS || []).map((grupo, id) => ({
    id, tema: grupo.tema,
    formas: grupo.formas.map(([palabra, definicion, frases]) => ({ palabra, definicion, frases })),
  }));
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const barajar = (lista) => lista.map((valor) => [Math.random(), valor]).sort((a, b) => a[0] - b[0]).map(([, valor]) => valor);
  const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
  const sinTildes = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const normal = (texto) => texto.trim().toLowerCase().replace(/\s+/g, " ");
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("hom_hist", {}), tema = "todo", rondas = 10, juego = null;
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
  function elegirEjemplo(cat) {
    const grupos = GRUPOS.filter((grupo) => grupo.tema === cat);
    const candidatos = grupos.flatMap((grupo) => grupo.formas.flatMap((forma, f) => forma.frases.map((frase, s) => ({ grupo, forma, frase, clave: `${grupo.id}|${f}|${s}` }))));
    const nuevos = candidatos.filter((candidato) => !juego.usadas.has(candidato.clave));
    const elegido = azar(nuevos.length ? nuevos : candidatos);
    if (elegido) juego.usadas.add(elegido.clave);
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
    const record = leer(`hom_record_${tema}_${rondas}`, 0);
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
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("hom_hist", hist); pintarProgreso(); } });
    cuerpo.append(filas, el("p", "prog-nota", "Según tus últimas 40 respuestas de cada tipo. En «Todo mezclado» practicarás más lo que te cuesta."), borrar);
    detalles.append(el("summary", "prog-tit", "📊 Tu progreso"), cuerpo);
    panel.append(detalles);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), ultimoModo: null, stats: {}, comprobado: false };
    pantalla("juego"); siguiente();
  }

  // El hueco va en mayúscula si abre la frase, o si sigue a «¡» o «¿».
  const abreFrase = (antes) => /^[¿¡«"\s]*$/.test(antes) || /[¡¿]$/.test(antes);
  const formaVisible = (palabra, mayus) => (mayus ? mayuscula(palabra) : palabra);
  function pintarHueco(ej, texto, clase) {
    const caja = $("frase"), [antes, despues] = ej.frase.split("___");
    caja.replaceChildren(document.createTextNode(antes));
    ej.hueco = el("span", `hueco${clase ? ` ${clase}` : ""}`, texto);
    caja.append(ej.hueco, document.createTextNode(despues));
  }
  function pintarOpciones(lista) {
    const contenedor = el("div", "opciones");
    lista.forEach(([valor, texto]) => {
      const boton = el("button", "opcion", texto); boton.type = "button"; boton.setAttribute("aria-pressed", "false"); boton.dataset.valor = valor;
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        contenedor.querySelectorAll("button").forEach((otro) => { otro.classList.remove("sel"); otro.setAttribute("aria-pressed", "false"); });
        boton.classList.add("sel"); boton.setAttribute("aria-pressed", "true"); juego.ej.respuesta = valor; $("btnComprobar").disabled = false;
      });
      contenedor.append(boton);
    });
    $("zonaExtra").append(contenedor);
  }
  // Frase con una palabra mal elegida: cada palabra es un botón y solo una puede marcarse.
  function pintarFraseError(ej) {
    const caja = $("frase"), [antes, despues] = ej.frase.split("___");
    caja.replaceChildren();
    ej.palabras = [];
    const trocear = (texto, objetivo) => {
      for (const parte of texto.matchAll(/([\p{L}\p{M}]+)|([^\p{L}\p{M}]+)/gu)) {
        if (!parte[1]) { caja.append(document.createTextNode(parte[2])); continue; }
        const palabra = el("button", "w clic", parte[1]);
        palabra.type = "button"; palabra.setAttribute("aria-pressed", "false");
        const indice = ej.palabras.push({ elemento: palabra, objetivo }) - 1;
        palabra.addEventListener("click", () => {
          if (juego.comprobado || ej.encontrada) return;
          if (objetivo) {
            ej.encontrada = true; ej.marcada = indice;
            palabra.classList.remove("foco"); palabra.classList.add("sel"); palabra.setAttribute("aria-pressed", "true");
            ej.palabras.forEach((otra) => { otra.elemento.disabled = true; });
            ej.control.disabled = false; ej.control.options[0].textContent = "Elige una palabra";
            avisoError(ej, "✅ ¡Muy bien! Esa es. Ahora elige cómo se escribe.", true);
            ej.control.focus();
          } else {
            ej.fallos++; palabra.disabled = true; palabra.classList.add("ko");
            juego.puntos = Math.max(0, juego.puntos - 3); hud();
            avisoError(ej, "❌ Esa palabra está bien (−3 puntos). Prueba con otra.", false);
            if (ej.fallos >= 3) ej.palabras.find((otra) => otra.objetivo).elemento.classList.add("foco");
          }
        });
        caja.append(palabra);
      }
    };
    trocear(antes, false); trocear(ej.erronea, true); trocear(despues, false);
  }
  function actualizarBotonError(ej) { $("btnComprobar").disabled = !ej.encontrada || !ej.control.value; }
  function avisoError(ej, texto, bien) { ej.aviso.textContent = texto; ej.aviso.className = `aviso-error ${bien ? "bien" : "mal"}`; }

  function siguiente() {
    if (juego.ronda >= rondas) return terminar();
    juego.ronda++; juego.comprobado = false;
    const cat = elegirCategoria(), elegido = elegirEjemplo(cat);
    if (!elegido) { $("instruccion").textContent = "No hay ejercicios disponibles para esta misión."; $("btnComprobar").disabled = true; return; }
    const posibles = ["hueco", "significado", "escribe"];
    if (elegido.grupo.formas.every((forma) => !forma.palabra.includes(" "))) posibles.push("error");
    const modos = posibles.filter((modo) => modo !== juego.ultimoModo), modo = azar(modos.length ? modos : posibles);
    juego.ultimoModo = modo;
    const [antes] = elegido.frase.split("___");
    const ej = { ...elegido, cat, modo, mayus: abreFrase(antes), respuesta: null, marcada: null };
    ej.correcta = elegido.forma.palabra;
    ej.puntosInicio = juego.puntos;
    juego.ej = ej;
    $("zonaExtra").replaceChildren(); $("frase").hidden = false; $("feedback").hidden = true; $("btnComprobar").hidden = false; $("btnComprobar").disabled = true; $("btnSiguiente").hidden = true;
    $("modo").className = `modo m-${modo}`;
    $("modo").textContent = { hueco: "✏️ Completa el hueco", significado: "🔎 ¿Cuál significa…?", error: "🔧 Caza el error", escribe: "⌨️ Escríbela con ayuda" }[modo];
    const formas = ej.grupo.formas;
    if (modo === "hueco") {
      $("instruccion").textContent = "Elige la palabra que completa la frase.";
      pintarHueco(ej, "");
      pintarOpciones(barajar(formas).map((forma) => [forma.palabra, formaVisible(forma.palabra, ej.mayus)]));
    } else if (modo === "significado") {
      $("instruccion").textContent = "¿Qué palabra tiene este significado?";
      $("frase").replaceChildren(el("span", "def", ej.forma.definicion));
      pintarOpciones(barajar(formas).map((forma) => [forma.palabra, forma.palabra]));
    } else if (modo === "escribe") {
      $("instruccion").textContent = "Lee qué significa cada palabra, elige la que encaja en la frase y escríbela. Si quieres, púlsala para copiarla.";
      pintarHueco(ej, "");
      const ayuda = el("div", "ayuda");
      barajar(formas).forEach((forma) => {
        const opcion = el("button", "ayuda-op"); opcion.type = "button";
        opcion.append(el("b", null, forma.palabra), el("small", null, forma.definicion));
        opcion.addEventListener("click", () => {
          if (juego.comprobado) return;
          ej.entrada.value = forma.palabra; $("btnComprobar").disabled = false; ej.entrada.focus();
        });
        ayuda.append(opcion);
      });
      $("zonaExtra").append(ayuda);
      const entrada = el("input", "entrada-texto");
      entrada.type = "text"; entrada.autocomplete = "off"; entrada.spellcheck = false; entrada.setAttribute("autocapitalize", "off"); entrada.setAttribute("aria-label", "Palabra que completa la frase");
      entrada.addEventListener("input", () => { $("btnComprobar").disabled = !entrada.value.trim(); });
      entrada.addEventListener("keydown", (evento) => { if (evento.key === "Enter" && !$("btnComprobar").disabled) comprobar(); });
      ej.entrada = entrada; $("zonaExtra").append(entrada); entrada.focus();
    } else {
      const otras = formas.filter((forma) => forma !== ej.forma);
      ej.mala = azar(otras);
      ej.erronea = formaVisible(ej.mala.palabra, ej.mayus);
      $("instruccion").textContent = "Hay una palabra mal elegida en la frase. Búscala y púlsala: si aciertas, podrás elegir cómo se escribe bien. Cada fallo resta 3 puntos.";
      const fila = el("div", "fila-correccion"), etiqueta = el("label", null, "Se escribe:"), control = el("select");
      control.id = "correccion"; etiqueta.htmlFor = control.id;
      const vacia = el("option", null, "Primero pulsa la palabra mal elegida"); vacia.value = ""; control.append(vacia);
      formas.forEach((forma) => { const opcion = el("option", null, formaVisible(forma.palabra, ej.mayus)); opcion.value = forma.palabra; control.append(opcion); });
      control.addEventListener("change", () => actualizarBotonError(ej));
      control.disabled = true;
      ej.control = control; ej.fallos = 0; ej.encontrada = false; fila.append(etiqueta, control);
      ej.aviso = el("p", "aviso-error"); ej.aviso.setAttribute("role", "status");
      pintarFraseError(ej);
      $("zonaExtra").append(fila, ej.aviso);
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
    let aciertos = 0, errores = 0, penalizacion = null;
    const extra = [];
    if (ej.modo === "error") {
      const formaOk = ej.control.value === ej.correcta;
      aciertos = 1 + (formaOk ? 1 : 0); errores = ej.fallos + (formaOk ? 0 : 1);
      for (let i = 0; i < ej.fallos; i++) anotar(ej.cat, false);
      anotar(ej.cat, true); anotar(ej.cat, formaOk);
      penalizacion = formaOk ? 0 : 3;
      ej.palabras.forEach((palabra) => {
        palabra.elemento.disabled = true;
        if (palabra.objetivo) { palabra.elemento.textContent = formaVisible(ej.correcta, ej.mayus); palabra.elemento.classList.remove("sel", "foco"); palabra.elemento.classList.add("ok"); }
      });
      ej.control.disabled = true; ej.control.classList.add(formaOk ? "respuesta-ok" : "respuesta-ko");
      extra.push(`Estaba mal «${ej.erronea}»: la palabra correcta es «${ej.correcta}».`);
    } else {
      let dado, acierto;
      if (ej.modo === "escribe") {
        dado = normal(ej.entrada.value); acierto = dado === ej.correcta;
        ej.entrada.disabled = true; ej.entrada.classList.add(acierto ? "respuesta-ok" : "respuesta-ko");
        $("zonaExtra").querySelectorAll(".ayuda-op").forEach((boton) => { boton.disabled = true; });
        if (!acierto && sinTildes(dado) === sinTildes(ej.correcta)) extra.push("Ojo con la tilde: cambia la palabra.");
      } else {
        dado = ej.respuesta; acierto = dado === ej.correcta;
        $("zonaExtra").querySelectorAll("button").forEach((boton) => {
          boton.disabled = true;
          if (boton.dataset.valor === ej.correcta) boton.classList.add("ok");
          else if (boton.dataset.valor === dado) boton.classList.add("ko");
        });
      }
      if (acierto) aciertos++; else errores++;
      anotar(ej.cat, acierto);
      if (ej.modo === "significado") extra.push(`Ejemplo: ${ej.frase.replace("___", ej.correcta)}`);
    }
    if (ej.modo === "hueco" || ej.modo === "escribe") {
      const acierto = errores === 0;
      ej.hueco.textContent = formaVisible(ej.correcta, ej.mayus); ej.hueco.classList.add(acierto ? "ok" : "ko");
    }
    guardar("hom_hist", hist);
    const perfecto = errores === 0 && aciertos > 0, anterior = ej.puntosInicio;
    // En «Caza el error» los fallos al buscar la palabra ya se restaron al pulsarla.
    juego.puntos = Math.max(0, juego.puntos + aciertos * 10 - (penalizacion ?? errores * 3) + (perfecto ? 5 : 0));
    juego.racha = perfecto ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha); if (perfecto) juego.perfectas++;
    const feedback = $("feedback"); feedback.className = `feedback ${perfecto ? "perfecto" : aciertos ? "casi" : "mal"}`;
    feedback.replaceChildren(el("div", "fb-head", perfecto ? "🎉 ¡Perfecto!" : "💡 Revisa la corrección"), el("div", "fb-stats", `✅ ${aciertos} aciertos · ❌ ${errores} errores · ${juego.puntos - anterior >= 0 ? "+" : ""}${juego.puntos - anterior} puntos`));
    ej.grupo.formas.forEach((forma) => {
      const linea = el("p", null), palabra = el("b", null, `«${forma.palabra}»`);
      linea.append(palabra, document.createTextNode(`: ${forma.definicion}`));
      if (forma.palabra === ej.correcta) linea.append(document.createTextNode(" ✔"));
      feedback.append(linea);
    });
    extra.forEach((texto) => feedback.append(el("p", null, `💡 ${texto}`)));
    feedback.hidden = false; $("btnComprobar").hidden = true;
    $("btnSiguiente").textContent = juego.ronda === rondas ? "Ver resultados 🏁" : "Siguiente →"; $("btnSiguiente").hidden = false; $("btnSiguiente").focus(); hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `hom_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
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
