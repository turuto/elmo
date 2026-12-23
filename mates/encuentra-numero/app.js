"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const NIVELES = window.NUM_NIVELES || [];
  const CLAVES = NIVELES.map((n) => n.id);
  const nivelPor = (id) => NIVELES.find((n) => n.id === id);
  const TEMAS = { ...Object.fromEntries(NIVELES.map((n) => [n.id, n.nombre])), todo: "Mezclado" };
  const MAX_HOJA = 34; // con 34 números o menos se ven todos los números
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const fmt = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : String(n));
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("mat_num_hist", {}), tema = "todo", rondas = 30, juego = null;
  if (!hist || typeof hist !== "object" || Array.isArray(hist)) hist = {};

  // Reparte un rango en grupos: 10 si tiene 1000 números o más, 3 si no; null si ya se ven los números.
  function partir(ini, fin) {
    const total = fin - ini + 1;
    if (total <= MAX_HOJA) return null;
    const n = total >= 1000 ? 10 : 3, base = Math.floor(total / n), extra = total % n, partes = [];
    let a = ini;
    for (let i = 0; i < n; i++) { const t = base + (i < extra ? 1 : 0); partes.push([a, a + t - 1]); a += t; }
    return partes;
  }
  // Clics mínimos: un clic por cada reparto y uno más en el número.
  function optimo(nivel, objetivo) {
    let rango = [0, nivel.max], pasos = 1, partes;
    while ((partes = partir(rango[0], rango[1]))) { rango = partes.find(([a, b]) => objetivo >= a && objetivo <= b); pasos++; }
    return pasos;
  }

  function nivel(clave) {
    const r = Array.isArray(hist[clave]) ? hist[clave] : [];
    if (r.length < 6) return { estado: "nuevo", texto: `${r.length}/6`, peso: 1.4 };
    const p = Math.round(r.reduce((s, v) => s + v, 0) * 100 / r.length);
    if (p < 60) return { estado: "flojo", texto: `${p}%`, peso: 3 };
    if (p < 80) return { estado: "mejorando", texto: `${p}%`, peso: 1.6 };
    return { estado: "dominado", texto: `${p}%`, peso: 0.6 };
  }
  function elegirNivel() {
    const ids = tema === "todo" ? CLAVES : [tema];
    let n = Math.random() * ids.reduce((s, id) => s + (tema === "todo" ? nivel(id).peso : 1), 0), elegido = ids[ids.length - 1];
    for (const id of ids) { n -= tema === "todo" ? nivel(id).peso : 1; if (n <= 0) { elegido = id; break; } }
    return nivelPor(elegido);
  }
  // Sin repetir números hasta agotar el pool.
  function elegirObjetivo() {
    const niv = elegirNivel();
    let n, intentos = 0;
    do { n = Math.floor(Math.random() * (niv.max + 1)); intentos++; } while (juego.usadas.has(`${niv.id}:${n}`) && intentos < 200);
    juego.usadas.add(`${niv.id}:${n}`);
    return { niv, n };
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
    const caja = $("temas");
    const fichas = [...NIVELES.map((n) => [n.id, n.icono, n.nombre, n.detalle]), ["todo", "🎲", "Mezclado", "¡Todos los niveles!"]];
    fichas.forEach(([id, icono, nombre, detalle]) => {
      const b = el("button", `tema t-${id}`);
      b.type = "button"; b.dataset.topic = id;
      b.append(el("span", "ti", icono), el("b", null, nombre), el("small", null, detalle));
      b.addEventListener("click", () => elegirTema(id));
      caja.append(b);
    });
  }
  function elegirTema(clave) {
    tema = clave;
    document.querySelectorAll(".tema").forEach((b) => { const s = b.dataset.topic === tema; b.classList.toggle("sel", s); b.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }
  function pintarRecord() {
    const record = leer(`mat_num_record_${tema}_${rondas}`, 0);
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
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("mat_num_hist", hist); pintarProgreso(); } });
    panel.append(filas, el("p", "prog-nota", ""), borrar);
    panel.lastElementChild.previousElementSibling.remove();
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), stats: {}, comprobado: false, tComprobado: 0 };
    pantalla("juego"); siguiente();
  }

  function siguiente() {
    juego.ronda++;
    const { niv, n } = elegirObjetivo();
    Object.assign(juego, { niv, objetivo: n, minimo: optimo(niv, n), clics: 0, camino: [[0, niv.max]], comprobado: false, erroneos: new Set() });
    $("objetivo").textContent = fmt(n);
    $("minimo").textContent = juego.minimo;
    $("feedback").hidden = true;
    $("btnSiguiente").hidden = true;
    hud(); pintar(false);
  }
  function contar() { juego.clics++; }
  function pintar(enfocar) {
    const [ini, fin] = juego.camino[juego.camino.length - 1], partes = partir(ini, fin), zona = $("zonaOpciones");
    zona.replaceChildren();
    const grupo = el("div", partes ? "opciones rangos" : "opciones numeros");
    if (partes) {
      partes.forEach(([a, b]) => {
        const boton = el("button", "rango", `${fmt(a)} – ${fmt(b)}`);
        boton.type = "button";
        boton.addEventListener("click", () => { if (juego.comprobado) return; contar(); juego.camino.push([a, b]); $("feedback").hidden = true; pintar(true); });
        grupo.append(boton);
      });
    } else {
      for (let n = ini; n <= fin; n++) {
        const boton = el("button", "num", fmt(n));
        boton.type = "button";
        if (juego.erroneos.has(n)) { boton.classList.add("ko"); boton.disabled = true; }
        boton.addEventListener("click", () => elegirNumero(n, boton));
        grupo.append(boton);
      }
    }
    zona.append(grupo);
    const ruta = $("camino");
    ruta.replaceChildren(el("b", null, "Buscas entre: "));
    juego.camino.forEach(([a, b], i) => { if (i) ruta.append(el("i", null, "›")); ruta.append(el("span", null, `${fmt(a)} – ${fmt(b)}`)); });
    $("btnAtras").disabled = juego.camino.length === 1 || juego.comprobado;
    $("clics").textContent = juego.clics;
    $("clics").parentElement.classList.toggle("pasado", juego.clics > juego.minimo);
    if (enfocar) { const primero = zona.querySelector("button:not(:disabled)"); if (primero) primero.focus({ preventScroll: true }); }
  }
  function atras() {
    if (juego.comprobado || juego.camino.length < 2) return;
    contar(); juego.camino.pop(); $("feedback").hidden = true; pintar(true);
  }
  function elegirNumero(n, boton) {
    if (juego.comprobado) return;
    contar();
    if (n !== juego.objetivo) {
      juego.erroneos.add(n);
      const f = $("feedback");
      f.className = "feedback aviso"; f.replaceChildren(el("div", "fb-head", `❌ El ${fmt(n)} no es. ¡Sigue buscando!`)); f.hidden = false;
      pintar(true); return;
    }
    juego.comprobado = true; juego.tComprobado = Date.now();
    const extra = juego.clics - juego.minimo, perfecta = extra <= 0, puntos = Math.max(3, 15 - 3 * Math.max(extra, 0));
    juego.puntos += puntos;
    juego.racha = perfecta ? juego.racha + 1 : 0;
    juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha);
    if (perfecta) juego.perfectas++;
    const est = juego.stats[juego.niv.id] || (juego.stats[juego.niv.id] = { ok: 0, total: 0 });
    est.total++; if (perfecta) est.ok++;
    const lista = Array.isArray(hist[juego.niv.id]) ? hist[juego.niv.id] : [];
    hist[juego.niv.id] = [...lista, perfecta ? 1 : 0].slice(-40); guardar("mat_num_hist", hist);
    pintar(false);
    const marcado = [...document.querySelectorAll(".num")].find((b) => b.textContent === fmt(n));
    if (marcado) marcado.classList.add("ok");
    document.querySelectorAll("#zonaOpciones button").forEach((b) => { b.disabled = true; });
    $("btnAtras").disabled = true;
    const f = $("feedback");
    f.className = `feedback ${perfecta ? "perfecto" : "mal"}`;
    f.replaceChildren(
      el("div", "fb-head", perfecta ? "🎉 ¡Con los clics justos!" : `✅ ¡Lo encontraste! +${puntos}`),
      el("p", null, perfecta ? `Llegaste al ${fmt(n)} en ${juego.clics} clics: +${puntos} puntos.` : `Llegaste en ${juego.clics} clics y se podía en ${juego.minimo}. Fíjate bien en los grupos para acertar a la primera.`)
    );
    f.hidden = false;
    $("btnSiguiente").textContent = juego.ronda >= rondas ? "Ver resultado 🏆" : "Siguiente →";
    $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true });
    hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `mat_num_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas con los clics justos · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((c) => juego.stats[c]).forEach((c) => resumen.append(el("p", null, `${nivelPor(c).icono} ${TEMAS[c]}: ${juego.stats[c].ok}/${juego.stats[c].total} con los clics justos`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }

  document.querySelectorAll(".ronda-btn[data-rondas]").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn[data-rondas]").forEach((otro) => { const s = otro === boton; otro.classList.toggle("sel", s); otro.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar);
  $("btnAtras").addEventListener("click", atras);
  // Si el mismo Enter que acierta el número llegara a «Siguiente», saltaría de ronda sin ver el resultado.
  $("btnSiguiente").addEventListener("click", () => { if (!juego || Date.now() - juego.tComprobado < 500) return; if (juego.ronda >= rondas) terminar(); else siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  pintarTemas(); elegirTema("todo"); pintarProgreso();
})();
