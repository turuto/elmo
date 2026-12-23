"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const TIPOS = window.ORD_TIPOS || [];
  const CLAVES = TIPOS.map((t) => t.id);
  const tipoPor = (id) => TIPOS.find((t) => t.id === id);
  const TEMAS = { ...Object.fromEntries(TIPOS.map((t) => [t.id, t.nombre])), todo: "Mezclado" };
  const CUANTOS = 5;
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const entero = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mezclar = (lista) => { const r = [...lista]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("mat_ord_hist", {}), tema = "todo", rondas = 30, juego = null;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};

  function nivel(clave) {
    const r = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (r.length < 6) return { estado: "nuevo", texto: `${r.length}/6`, peso: 1.4 };
    const p = Math.round(r.reduce((s, v) => s + v, 0) * 100 / r.length);
    if (p < 60) return { estado: "flojo", texto: `${p}%`, peso: 3 };
    if (p < 80) return { estado: "mejorando", texto: `${p}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${p}%`, peso: 0.6 };
  }
  function elegirTipo() {
    const ids = tema === "todo" ? CLAVES : [tema], peso = (id) => (tema === "todo" ? nivel(id).peso : 1);
    let n = Math.random() * ids.reduce((s, id) => s + peso(id), 0), elegido = ids[ids.length - 1];
    for (const id of ids) { n -= peso(id); if (n <= 0) { elegido = id; break; } }
    return tipoPor(elegido);
  }

  // Serie de naturales: mismas cifras en distinto orden (y alguna cifra cambiada) para que haya que mirar el valor posicional.
  function serieNaturales(tipo) {
    for (let intento = 0; intento < 100; intento++) {
      const largo = azar(tipo.digitos), cifras = Array.from({ length: largo }, () => entero(0, 9));
      const textos = new Set();
      for (let i = 0; i < 60 && textos.size < CUANTOS; i++) {
        const c = mezclar(cifras);
        if (Math.random() < 0.4) c[entero(0, largo - 1)] = entero(0, 9);
        if (c[0] !== 0) textos.add(c.join(""));
      }
      if (textos.size === CUANTOS) return [...textos].map((t) => ({ valor: Number(t), texto: Number(t) >= 10000 ? t.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : t }));
    }
    return null;
  }
  // Serie de decimales con la misma parte entera y decimales parecidos (3,45 / 3,5 / 3,05 …).
  function serieDecimales(tipo) {
    for (let intento = 0; intento < 100; intento++) {
      const parteEntera = entero(0, Math.pow(10, azar(tipo.enteros)) - 1), cifras = [entero(1, 9), entero(0, 9), entero(1, 9)];
      const formas = [], c = cifras;
      formas.push(`${c[0]}${c[1]}${c[2]}`, `${c[0]}${c[1]}`, `${c[0]}`, `${c[1] || 0}${c[0]}`, `0${c[0]}${c[1]}`, `${c[2]}${c[0]}`, `${c[0]}${c[2]}`, `${c[2]}`, `0${c[2]}`, `${c[0]}0${c[2]}`);
      const vistos = new Map();
      mezclar(formas).forEach((f) => {
        const t = f.replace(/0+$/, "");
        if (!t) return;
        const valor = Number(`${parteEntera}.${t}`);
        if (!vistos.has(valor)) vistos.set(valor, `${parteEntera},${t}`);
      });
      if (vistos.size >= CUANTOS) return [...vistos].slice(0, CUANTOS).map(([valor, texto]) => ({ valor, texto }));
    }
    return null;
  }
  function crearSerie(tipo) {
    for (let intento = 0; intento < 50; intento++) {
      const serie = tipo.id === "nat" ? serieNaturales(tipo) : serieDecimales(tipo);
      if (!serie) continue;
      const clave = `${tipo.id}:${serie.map((x) => x.valor).sort((a, b) => a - b).join(",")}`;
      if (!juego.usadas.has(clave)) { juego.usadas.add(clave); return serie; }
    }
    return tipo.id === "nat" ? serieNaturales(tipo) : serieDecimales(tipo);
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
  function pintarTemas() {
    const fichas = [...TIPOS.map((t) => [t.id, t.icono, t.nombre, t.detalle]), ["todo", "🎲", "Mezclado", "¡Todo junto!"]];
    fichas.forEach(([id, icono, nombre, detalle]) => {
      const b = el("button", `tema t-${id}`);
      b.type = "button"; b.dataset.topic = id;
      b.append(el("span", "ti", icono), el("b", null, nombre), el("small", null, detalle));
      b.addEventListener("click", () => elegirTema(id));
      $("temas").append(b);
    });
  }
  function elegirTema(clave) {
    tema = clave;
    document.querySelectorAll(".tema").forEach((b) => { const s = b.dataset.topic === tema; b.classList.toggle("sel", s); b.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }
  function pintarRecord() {
    const record = leer(`mat_ord_record_${tema}_${rondas}`, 0);
    $("record").textContent = record ? `🎖️ Tu récord: ${record} puntos` : "";
  }
  function pintarProgreso() {
    const panel = $("progreso");
    panel.replaceChildren();
    panel.hidden = !CLAVES.some((c) => Array.isArray(hist[c]) && hist[c].length);
    if (panel.hidden) return;
    const flojos = CLAVES.filter((c) => nivel(c).estado === "flojo"), filas = el("div", "prog-filas");
    panel.append(el("p", `prog-reco ${flojos.length ? "hay" : "nada"}`, flojos.length ? `💡 Te recomendamos practicar: ${flojos.map((c) => TEMAS[c]).join(", ")}.` : "🌟 ¡Vas genial! Sigue practicando."));
    CLAVES.forEach((c) => {
      const a = nivel(c), fila = el("button", `prog-fila e-${a.estado}`);
      fila.type = "button";
      fila.append(el("span", "pf-nombre", `${tipoPor(c).icono} ${TEMAS[c]}`), el("span", "pf-pct", a.texto), el("span", "pf-estado", { nuevo: "Pocos datos", flojo: "¡A practicar!", mejorando: "Mejorando", dominado: "¡Dominado!" }[a.estado]));
      fila.addEventListener("click", () => { elegirTema(c); $("temas").scrollIntoView({ behavior: "smooth" }); });
      filas.append(fila);
    });
    const borrar = el("button", "btn-link", "🗑️ Borrar estadísticas");
    borrar.type = "button";
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("mat_ord_hist", hist); pintarProgreso(); } });
    panel.append(filas, borrar);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), stats: {}, ultimoSentido: null, comprobado: false, tComprobado: 0 };
    pantalla("juego"); siguiente();
  }

  function siguiente() {
    juego.ronda++;
    const tipo = elegirTipo(), serie = crearSerie(tipo);
    const creciente = juego.ultimoSentido === null ? Math.random() < 0.5 : !juego.ultimoSentido;
    juego.ultimoSentido = creciente;
    const fichas = mezclar(serie).map((x, i) => ({ id: i, ...x }));
    Object.assign(juego, { tipo, creciente, fichas, huecos: Array(CUANTOS).fill(null), sel: null, fallos: 0, comprobado: false, marcas: Array(CUANTOS).fill(null) });
    const ins = $("instruccion");
    ins.replaceChildren("Ordena los números ", el("span", "sentido", creciente ? "de menor a mayor" : "de mayor a menor"));
    $("feedback").hidden = true; $("btnSiguiente").hidden = true; $("btnComprobar").hidden = false;
    pintar(); hud();
  }
  const sitio = (id) => juego.huecos.indexOf(id);
  function colocar(idFicha, i) {
    if (juego.comprobado) return;
    const previa = sitio(idFicha), ocupante = juego.huecos[i];
    if (previa >= 0) juego.huecos[previa] = ocupante; // al arrastrar de casilla a casilla, se intercambian
    juego.huecos[i] = idFicha; juego.sel = null; juego.marcas.fill(null);
    pintar(`hueco${i}`);
  }
  function quitar(i) { if (juego.comprobado) return; juego.huecos[i] = null; juego.sel = null; juego.marcas.fill(null); pintar(`hueco${i}`); }
  function pintar(enfocar) {
    const bandeja = $("bandeja"), casillas = $("casillas");
    bandeja.replaceChildren(); casillas.replaceChildren();
    const ficha = (f, dentro) => {
      const b = el(dentro ? "span" : "button", dentro ? "" : "ficha", f.texto);
      if (!dentro) {
        b.type = "button"; b.id = `ficha${f.id}`; b.draggable = true; b.setAttribute("aria-pressed", String(juego.sel === f.id));
        if (juego.sel === f.id) b.classList.add("sel");
        b.addEventListener("click", () => { if (juego.comprobado) return; juego.sel = juego.sel === f.id ? null : f.id; pintar(`ficha${f.id}`); });
        b.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", String(f.id)); e.dataTransfer.effectAllowed = "move"; });
      }
      return b;
    };
    juego.fichas.filter((f) => sitio(f.id) < 0).forEach((f) => bandeja.append(ficha(f, false)));
    if (!bandeja.children.length) bandeja.append(el("span", "paso", "¡Ya los has colocado todos!"));
    const extremos = juego.creciente ? ["El más pequeño", "El más grande"] : ["El más grande", "El más pequeño"];
    juego.huecos.forEach((id, i) => {
      const caja = el("div", "casilla-orden"), cab = el("div", "cab", i === 0 ? extremos[0] : i === CUANTOS - 1 ? extremos[1] : "");
      const hueco = el("button", "hueco"); hueco.type = "button"; hueco.id = `hueco${i}`;
      if (id !== null) {
        const f = juego.fichas.find((x) => x.id === id);
        hueco.classList.add("lleno"); hueco.textContent = f.texto; hueco.draggable = true;
        hueco.setAttribute("aria-label", `Casilla ${i + 1}: ${f.texto}. Toca para devolverlo.`);
        hueco.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", String(id)); e.dataTransfer.effectAllowed = "move"; });
      } else {
        hueco.append(el("span", "num-orden", `${i + 1}.º`), el("small", null, "Aquí"));
        hueco.setAttribute("aria-label", `Casilla ${i + 1}, vacía`);
      }
      if (juego.marcas[i]) hueco.classList.add(juego.marcas[i]);
      hueco.addEventListener("click", () => { if (juego.sel !== null) colocar(juego.sel, i); else if (id !== null) quitar(i); });
      hueco.addEventListener("dragover", (e) => { e.preventDefault(); hueco.classList.add("sobre"); });
      hueco.addEventListener("dragleave", () => hueco.classList.remove("sobre"));
      hueco.addEventListener("drop", (e) => { e.preventDefault(); const v = Number(e.dataTransfer.getData("text/plain")); if (Number.isInteger(v)) colocar(v, i); });
      caja.append(cab, hueco); casillas.append(caja);
    });
    $("btnComprobar").disabled = juego.comprobado || juego.huecos.some((x) => x === null);
    if (enfocar && $(enfocar)) $(enfocar).focus({ preventScroll: true });
  }
  // Soltar una casilla en la bandeja la devuelve.
  $("bandeja").addEventListener("dragover", (e) => e.preventDefault());
  $("bandeja").addEventListener("drop", (e) => { e.preventDefault(); const v = Number(e.dataTransfer.getData("text/plain")), i = sitio(v); if (Number.isInteger(v) && i >= 0) quitar(i); });

  function comprobar() {
    if (juego.comprobado || juego.huecos.some((x) => x === null)) return;
    const orden = juego.huecos.map((id) => juego.fichas.find((f) => f.id === id));
    const esperado = [...juego.fichas].sort((a, b) => (juego.creciente ? a.valor - b.valor : b.valor - a.valor));
    juego.marcas = orden.map((f, i) => (f.valor === esperado[i].valor ? "ok" : "ko"));
    const f = $("feedback");
    if (juego.marcas.every((m) => m === "ok")) { acierto(); return; }
    juego.fallos++; pintar();
    f.className = "feedback aviso"; f.replaceChildren(el("div", "fb-head", "❌ Hay números que no están en su sitio."), el("p", null, "Las casillas en verde están bien; cambia las rojas. Mira las cifras de izquierda a derecha.")); f.hidden = false;
  }
  function acierto() {
    juego.comprobado = true; juego.tComprobado = Date.now();
    const perfecta = juego.fallos === 0, puntos = Math.max(3, 15 - 3 * juego.fallos);
    juego.puntos += puntos; juego.racha = perfecta ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha);
    if (perfecta) juego.perfectas++;
    const est = juego.stats[juego.tipo.id] || (juego.stats[juego.tipo.id] = { ok: 0, total: 0 });
    est.total++; if (perfecta) est.ok++;
    const lista = Array.isArray(hist[juego.tipo.id]) ? hist[juego.tipo.id] : [];
    hist[juego.tipo.id] = [...lista, perfecta ? 1 : 0].slice(-40); guardar("mat_ord_hist", hist);
    pintar();
    const f = $("feedback");
    f.className = `feedback ${perfecta ? "perfecto" : "mal"}`;
    f.replaceChildren(el("div", "fb-head", perfecta ? `🎉 ¡A la primera! +${puntos}` : `✅ ¡Ordenados! +${puntos}`), el("p", null, juego.tipo.id === "dec" ? "Con decimales se compara primero la parte entera, luego las décimas, luego las centésimas…" : "Se compara cifra a cifra desde la izquierda: gana el que tenga la primera cifra distinta mayor."));
    f.hidden = false; $("btnComprobar").hidden = true; document.querySelectorAll(".ficha,.hueco").forEach((x) => { x.draggable = false; });
    $("btnSiguiente").textContent = juego.ronda >= rondas ? "Ver resultado 🏆" : "Siguiente →";
    $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true });
    hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `mat_ord_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas a la primera · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((c) => juego.stats[c]).forEach((c) => resumen.append(el("p", null, `${tipoPor(c).icono} ${TEMAS[c]}: ${juego.stats[c].ok}/${juego.stats[c].total} a la primera`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }

  document.querySelectorAll(".ronda-btn[data-rondas]").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn[data-rondas]").forEach((otro) => { const s = otro === boton; otro.classList.toggle("sel", s); otro.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar);
  $("btnComprobar").addEventListener("click", comprobar);
  $("btnSiguiente").addEventListener("click", () => { if (!juego || Date.now() - juego.tComprobado < 500) return; if (juego.ronda >= rondas) terminar(); else siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  pintarTemas(); elegirTema("todo"); pintarProgreso();
})();
