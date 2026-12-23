"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const NIVELES = window.RES_NIVELES || [], RESTAS = window.RES_RESTAS || {};
  const CLAVES = NIVELES.map((n) => n.id);
  const nivelPor = (id) => NIVELES.find((n) => n.id === id);
  const TEMAS = { ...Object.fromEntries(NIVELES.map((n) => [n.id, n.nombre])), todo: "Mezclado" };
  const COLUMNAS = ["las unidades", "las decenas", "las centenas", "las unidades de millar", "las decenas de millar", "las centenas de millar"];
  const CAB = ["U", "D", "C", "UM", "DM", "CM"];
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("mat_res_hist", {}), tema = "todo", rondas = 30, juego = null;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};

  function nivel(clave) {
    const r = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (r.length < 6) return { estado: "nuevo", texto: `${r.length}/6`, peso: 1.4 };
    const p = Math.round(r.reduce((s, v) => s + v, 0) * 100 / r.length);
    if (p < 60) return { estado: "flojo", texto: `${p}%`, peso: 3 };
    if (p < 80) return { estado: "mejorando", texto: `${p}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${p}%`, peso: 0.6 };
  }
  function elegirNivel() {
    const ids = tema === "todo" ? CLAVES : [tema], peso = (id) => (tema === "todo" ? nivel(id).peso : 1);
    let n = Math.random() * ids.reduce((s, id) => s + peso(id), 0), elegido = ids[ids.length - 1];
    for (const id of ids) { n -= peso(id); if (n <= 0) { elegido = id; break; } }
    return elegido;
  }
  function elegirResta(id) {
    let libres = RESTAS[id].filter(([a, b]) => !juego.usadas.has(`${a}-${b}`));
    if (!libres.length) { RESTAS[id].forEach(([a, b]) => juego.usadas.delete(`${a}-${b}`)); libres = RESTAS[id]; }
    const resta = azar(libres); juego.usadas.add(`${resta[0]}-${resta[1]}`); return resta;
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
    const fichas = [...NIVELES.map((n) => [n.id, n.icono, n.nombre, n.detalle]), ["todo", "🎲", "Mezclado", "¡Todos los niveles!"]];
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
    const record = leer(`mat_res_record_${tema}_${rondas}`, 0);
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
      fila.append(el("span", "pf-nombre", `${nivelPor(c).icono} ${TEMAS[c]}`), el("span", "pf-pct", a.texto), el("span", "pf-estado", { nuevo: "Pocos datos", flojo: "¡A practicar!", mejorando: "Mejorando", dominado: "¡Dominado!" }[a.estado]));
      fila.addEventListener("click", () => { elegirTema(c); $("temas").scrollIntoView({ behavior: "smooth" }); });
      filas.append(fila);
    });
    const borrar = el("button", "btn-link", "🗑️ Borrar estadísticas");
    borrar.type = "button";
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("mat_res_hist", hist); pintarProgreso(); } });
    panel.append(filas, borrar);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), stats: {}, comprobado: false, tComprobado: 0 };
    pantalla("juego"); siguiente();
  }

  // Columnas numeradas de derecha a izquierda: 0 = unidades.
  const cifras = (n) => String(n).split("").reverse().map(Number);
  // Qué columnas hay que «pedir» (con el método de quitar una a la de la izquierda); también las de los ceros que se cruzan.
  function columnasDePedir(a, b) {
    const v = cifras(a), s = cifras(b), marcas = [];
    const pedir = (c) => { if (v[c + 1] === 0) pedir(c + 1); v[c + 1]--; v[c] += 10; marcas.push(c); };
    v.forEach((_, c) => { if (v[c] < (s[c] || 0)) pedir(c); });
    return marcas.sort((x, y) => x - y);
  }

  function siguiente() {
    juego.ronda++;
    const id = elegirNivel(), [a, b] = elegirResta(id);
    const arriba = cifras(a), abajo = cifras(b);
    Object.assign(juego, { nivelId: id, a, b, n: arriba.length, orig: [...arriba], val: [...arriba], abajo: arriba.map((_, c) => abajo[c] ?? null), act: 0, fallos: 0, comprobado: false, resultado: arriba.map(() => ""), cambiado: arriba.map(() => false), vistoPrevio: null, correctas: columnasDePedir(a, b) });
    $("instruccion").replaceChildren("Resuelve la resta. Si arriba hay menos que abajo, ", el("span", "modo-etq", "pide una"), " tocando el número de arriba.");
    $("feedback").hidden = true; $("btnSiguiente").hidden = true;
    pintar("in"); hud();
  }
  const necesita = (c) => juego.val[c] < (juego.abajo[c] || 0);
  const mensaje = (texto, clase = "aviso") => { const f = $("feedback"); f.className = `feedback ${clase}`; f.replaceChildren(el("div", "fb-head", texto)); f.hidden = false; };
  function fallar(texto) { juego.fallos++; mensaje(texto); }

  function pintar(enfocar) {
    const { n } = juego, caja = $("resta");
    caja.replaceChildren();
    caja.style.gridTemplateColumns = `auto repeat(${n}, auto)`;
    const orden = Array.from({ length: n }, (_, i) => n - 1 - i); // de izquierda a derecha
    caja.append(el("span"));
    orden.forEach((c) => caja.append(el("span", `r-cab${c === juego.act && !juego.comprobado ? " act" : ""}`, CAB[c] || "")));
    caja.append(el("span", "r-signo"));
    const visto = (c) => juego.val[c];
    // Solo se anima lo que acaba de cambiar con este toque (no todo lo que ya estaba cambiado).
    const previo = juego.vistoPrevio || {}, ahora = {};
    orden.forEach((c) => {
      ahora[c] = visto(c);
      const cambio = visto(c) !== juego.orig[c], anima = cambio && previo[c] !== undefined && previo[c] !== visto(c);

      const esBoton = !juego.comprobado && c >= juego.act;
      const celda = el(esBoton ? "button" : "span", `r-celda${cambio ? " cambio" : ""}${anima ? " anima" : ""}${anima && visto(c) > previo[c] ? " recibe" : ""}`);
      celda.dataset.c = c;
      if (cambio) celda.append(el("s", null, String(juego.orig[c])));
      const nuevo = String(visto(c));
      if (!cambio) celda.append(nuevo);
      else if (visto(c) >= 10) celda.append(el("span", "nuevo", nuevo[0]), nuevo.slice(1)); // el 1 que llega: 4 → 14
      else celda.append(el("span", "nuevo", nuevo)); // la cifra a la que le han quitado una: 3 → 2
      if (esBoton) {
        celda.type = "button"; celda.id = `top${c}`;
        celda.setAttribute("aria-label", `Columna de ${COLUMNAS[c] || "más"}, arriba ${visto(c)}. Tocar para pedir una`);
        celda.addEventListener("click", () => pedir(c));
      }
      caja.append(celda);
    });
    juego.vistoPrevio = ahora;
    // El 1 que llega sale volando desde la cifra de la izquierda (la que cede una) hasta su columna.
    caja.querySelectorAll(".r-celda.recibe").forEach((celda) => {
      const origen = caja.querySelector(`.r-celda[data-c="${Number(celda.dataset.c) + 1}"]`), uno = celda.querySelector(".nuevo");
      if (!origen || !uno) return;
      const a = origen.getBoundingClientRect(), b = uno.getBoundingClientRect();
      uno.style.setProperty("--dx", `${a.left + a.width / 2 - (b.left + b.width / 2)}px`);
    });
    caja.append(el("span", "r-signo", "−"));
    orden.forEach((c) => caja.append(el("span", "r-celda", juego.abajo[c] === null ? "" : String(juego.abajo[c]))));
    caja.append(el("span", "r-linea"));
    {
      caja.append(el("span"));
      orden.forEach((c) => {
        const entrada = el("input", "r-in"); entrada.type = "text"; entrada.inputMode = "numeric"; entrada.maxLength = 1; entrada.autocomplete = "off";
        entrada.setAttribute("aria-label", `Resultado de ${COLUMNAS[c] || "la columna"}`);
        if (c < juego.act || (juego.comprobado && juego.resultado[c] !== "")) { entrada.value = juego.resultado[c]; entrada.disabled = true; if (juego.resultado[c] !== "") entrada.classList.add("listo"); }
        else if (c === juego.act && !juego.comprobado) { entrada.id = "in"; entrada.addEventListener("input", () => escribir(entrada)); }
        else entrada.disabled = true;
        caja.append(entrada);
      });
      $("guia").textContent = juego.comprobado ? "" : `Ahora, la columna de ${COLUMNAS[juego.act] || "la izquierda"}.`;
    }
    if (enfocar && $(enfocar)) $(enfocar).focus({ preventScroll: true });
  }

  // ----- Modo «guiada» -----
  function cadena() { // columnas con un 0 por las que hay que pasar para poder pedir en la activa
    const c = juego.act, lista = [];
    if (!necesita(c)) return lista;
    for (let j = c + 1; j < juego.n && juego.val[j] === 0; j++) lista.push(j);
    return lista;
  }
  function pedir(c) {
    if (juego.comprobado || c < juego.act) return;
    // Tocar la cifra de la que se pide (la de la izquierda de la columna que lo necesita) vale igual que tocar la de la columna que lo necesita.
    if (c === juego.act + 1 && necesita(juego.act) && juego.val[c] > 0) c = juego.act;
    const a = juego.act, enCadena = cadena().includes(c), justo = (c === a && necesita(a)) || enCadena;
    if (!justo) { fallar("❌ Aquí no hacía falta pedir una."); return; }
    if (juego.val[c + 1] === 0) { mensaje("☝️ A un 0 no se le puede quitar una. Pide primero en la columna de al lado.", "aviso"); return; }
    juego.val[c] += 10; juego.val[c + 1]--;
    $("feedback").hidden = true; pintar("in");
  }
  function escribir(entrada) {
    const t = entrada.value.replace(/\D/g, "");
    if (t === "") { entrada.value = ""; return; }
    const a = juego.act;
    if (necesita(a)) { entrada.value = ""; fallar("❌ Arriba hay menos que abajo: toca el número de arriba para pedir una."); return; }
    if (Number(t) !== juego.val[a] - (juego.abajo[a] || 0)) { entrada.value = ""; fallar("❌ Esa cifra no es. Vuelve a restar."); return; }
    juego.resultado[a] = t; $("feedback").hidden = true;
    const resto = Array.from({ length: juego.n - a - 1 }, (_, i) => a + 1 + i);
    if (resto.every((c) => juego.val[c] === 0 && !juego.abajo[c])) { juego.act = juego.n; acierto(); return; }
    juego.act++; pintar("in");
  }
  function acierto() {
    juego.comprobado = true; juego.tComprobado = Date.now();
    const perfecta = juego.fallos === 0, puntos = Math.max(3, 15 - 3 * juego.fallos);
    juego.puntos += puntos; juego.racha = perfecta ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha);
    if (perfecta) juego.perfectas++;
    const est = juego.stats[juego.nivelId] || (juego.stats[juego.nivelId] = { ok: 0, total: 0 });
    est.total++; if (perfecta) est.ok++;
    const lista = Array.isArray(hist[juego.nivelId]) ? hist[juego.nivelId] : [];
    hist[juego.nivelId] = [...lista, perfecta ? 1 : 0].slice(-40); guardar("mat_res_hist", hist);
    pintar();
    const donde = juego.correctas.map((c) => COLUMNAS[c] || "la izquierda").join(", ");
    const f = $("feedback");
    f.className = `feedback ${perfecta ? "perfecto" : "mal"}`;
    f.replaceChildren(el("div", "fb-head", perfecta ? `🎉 ¡Sin fallos! +${puntos}` : `✅ ¡Hecho! +${puntos}`), el("p", null, `${juego.a} − ${juego.b} = ${juego.a - juego.b}. Se pide una en: ${donde}.`));
    f.hidden = false;
    $("btnSiguiente").textContent = juego.ronda >= rondas ? "Ver resultado 🏆" : "Siguiente →";
    $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true });
    hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `mat_res_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas sin fallos · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((c) => juego.stats[c]).forEach((c) => resumen.append(el("p", null, `${nivelPor(c).icono} ${TEMAS[c]}: ${juego.stats[c].ok}/${juego.stats[c].total} sin fallos`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }

  document.querySelectorAll(".ronda-btn[data-rondas]").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn[data-rondas]").forEach((otro) => { const s = otro === boton; otro.classList.toggle("sel", s); otro.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar);
  $("btnSiguiente").addEventListener("click", () => { if (!juego || Date.now() - juego.tComprobado < 500) return; if (juego.ronda >= rondas) terminar(); else siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  pintarTemas(); elegirTema("todo"); pintarProgreso();
})();
