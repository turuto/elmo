"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const NIVELES = window.APR_NIVELES || [];
  const CLAVES = NIVELES.map((n) => n.id);
  const nivelPor = (id) => NIVELES.find((n) => n.id === id);
  const TEMAS = { ...Object.fromEntries(NIVELES.map((n) => [n.id, n.nombre])), todo: "Mezclado" };
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const mezclar = (lista) => { const r = [...lista]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const fmt = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : String(n));
  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }
  function leer(clave, defecto) { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch (error) { return defecto; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { return; } }
  let hist = leer("mat_apr_hist", {}), tema = "todo", rondas = 30, juego = null;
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
    return nivelPor(elegido);
  }
  // Número a aproximar: nunca es múltiplo del paso; una de cada seis veces cae justo en la mitad.
  function elegirNumero(niv) {
    let n, intentos = 0;
    do {
      const maxBase = Math.floor(niv.max / niv.paso), minBase = Math.floor(niv.min / niv.paso);
      const base = (minBase + Math.floor(Math.random() * (maxBase - minBase + 1))) * niv.paso;
      const resto = Math.random() < 1 / 6 ? niv.paso / 2 : 1 + Math.floor(Math.random() * (niv.paso - 1));
      n = base + resto; intentos++;
    } while ((juego.usadas.has(`${niv.id}:${n}`) || n < niv.min || n > niv.max) && intentos < 200);
    juego.usadas.add(`${niv.id}:${n}`);
    return n;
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
    const record = leer(`mat_apr_record_${tema}_${rondas}`, 0);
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
    borrar.addEventListener("click", () => { if (confirm("¿Seguro que quieres borrar todas las estadísticas guardadas?")) { hist = {}; guardar("mat_apr_hist", hist); pintarProgreso(); } });
    panel.append(filas, borrar);
  }
  function inicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function empezar() {
    juego = { ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0, usadas: new Set(), stats: {}, ultimaVar: null, comprobado: false, tComprobado: 0 };
    pantalla("juego"); siguiente();
  }

  function siguiente() {
    juego.ronda++;
    const niv = elegirNivel(), n = elegirNumero(niv), base = n - (n % niv.paso);
    const variante = juego.ultimaVar === "A" ? "B" : juego.ultimaVar === "B" ? "A" : azar(["A", "B"]);
    juego.ultimaVar = variante;
    Object.assign(juego, { niv, n, base, alto: base + niv.paso, resultado: n % niv.paso >= niv.paso / 2 ? base + niv.paso : base, variante, fallos: 0, comprobado: false });
    const ins = $("instruccion");
    ins.replaceChildren("Aproxima ", el("span", "objetivo", fmt(n)), " a la ", el("span", "nivel", niv.singular));
    $("feedback").hidden = true; $("btnSiguiente").hidden = true;
    if (variante === "A") pintarA(); else pintarB();
    hud();
  }
  function fallar(mensaje) {
    juego.fallos++;
    const f = $("feedback");
    f.className = "feedback aviso"; f.replaceChildren(el("div", "fb-head", mensaje)); f.hidden = false;
  }
  // ----- Variante A: dos pasos (entre qué números está, cuál queda más cerca) -----
  function pintarA() {
    const { niv, base } = juego, zona = $("zonaJuego");
    zona.replaceChildren(); $("btnComprobar").hidden = true;
    const desplazamientos = mezclar([-2, -1, 1, 2].filter((d) => base + d * niv.paso >= 0)).slice(0, 3);
    const pares = [0, ...desplazamientos].sort((x, y) => x - y).map((d) => [base + d * niv.paso, base + (d + 1) * niv.paso]);
    zona.append(el("p", "paso", `1. ¿Entre qué dos ${niv.plural} está el ${fmt(juego.n)}?`));
    const grupo = el("div", "opciones pares");
    pares.forEach(([a, b]) => {
      const boton = el("button", "rango", `${fmt(a)} y ${fmt(b)}`); boton.type = "button";
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        if (a !== juego.base) { boton.classList.add("ko"); boton.disabled = true; fallar("❌ Ese no. Busca las dos que rodean al número."); return; }
        $("feedback").hidden = true;
        [...grupo.children].forEach((x) => { x.disabled = true; }); boton.classList.add("ok");
        pintarPasoDos(zona);
      });
      grupo.append(boton);
    });
    zona.append(grupo); grupo.firstElementChild.focus({ preventScroll: true });
  }
  function pintarPasoDos(zona) {
    const { niv } = juego;
    zona.append(el("p", "paso", `2. ¿Cuál de las dos está más cerca del ${fmt(juego.n)}?`));
    const grupo = el("div", "opciones dos");
    [juego.base, juego.alto].forEach((v) => {
      const boton = el("button", "rango", fmt(v)); boton.type = "button";
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        if (v !== juego.resultado) { boton.classList.add("ko"); boton.disabled = true; fallar("❌ Ese no. Mira cuál está más cerca."); return; }
        boton.classList.add("ok"); [...grupo.children].forEach((x) => { x.disabled = true; }); acierto();
      });
      grupo.append(boton);
    });
    zona.append(grupo); grupo.firstElementChild.focus({ preventScroll: true });
    zona.append(ayudaRegla(niv));
  }
  // ----- Variante B: recta con tres casillas y marcar el redondeo -----
  function ayudaRegla(niv) {
    const d = el("details", "ayuda-regla"), p = el("p", null, `Para la ${niv.singular}: las cifras de la derecha pasan a ser ceros y ese es el número redondo menor; el otro es el siguiente, ${fmt(niv.paso)} más. El punto medio es la mitad del camino entre los dos. Si el número está en la mitad o más allá, se redondea al mayor.`);
    d.append(el("summary", null, "💡 ¿Necesitas una pista?"), p);
    return d;
  }
  function pintarB() {
    const { niv } = juego, zona = $("zonaJuego");
    zona.replaceChildren();
    zona.append(el("p", "paso", `Escribe en la recta los dos números redondos que rodean al ${fmt(juego.n)} y el punto medio.`));
    const recta = el("div", "recta"), valores = [juego.base, juego.base + niv.paso / 2, juego.alto], etiquetas = ["Menor", "Punto medio", "Mayor"];
    juego.casillas = valores.map((v, i) => {
      const caja = el("div", "casilla"), entrada = el("input");
      // Ayuda en gris claro solo en la primera casilla: las cifras del número que no cambian al redondear (903 a la decena → «90…»).
      if (i === 0) entrada.placeholder = `${String(juego.n).slice(0, String(juego.n).length - String(niv.paso).length + 1)}…`;
      entrada.type = "text"; entrada.inputMode = "numeric"; entrada.autocomplete = "off"; entrada.setAttribute("aria-label", etiquetas[i]);
      // Eje: la mitad menor de la recta es morada y la mitad mayor, naranja. El punto medio es naranja: se aproxima al mayor.
      entrada.classList.add(i === 0 ? "c-menor" : "c-mayor");
      const eje = el("div", `eje ${["e-menor", "e-medio", "e-mayor"][i]}`);
      eje.append(el("span", i === 1 ? "tick" : `punto ${i === 0 ? "p-menor" : "p-mayor"}`));
      caja.append(el("small", null, etiquetas[i]), entrada, eje);
      recta.append(caja); return { v, entrada };
    });
    zona.append(recta);
    zona.append(ayudaRegla(niv));
    $("btnComprobar").hidden = false; $("btnComprobar").disabled = false;
    juego.casillas[0].entrada.focus({ preventScroll: true });
  }
  function comprobarB() {
    if (juego.comprobado || juego.variante !== "B" || !juego.casillas) return;
    let todo = true, vacio = false;
    juego.casillas.forEach(({ v, entrada }) => {
      if (entrada.disabled) return;
      const t = entrada.value.replace(/[\s.]/g, "");
      if (!t) { vacio = true; todo = false; return; }
      const bien = Number(t) === v;
      entrada.classList.toggle("ok", bien); entrada.classList.toggle("ko", !bien);
      if (bien) entrada.disabled = true; else todo = false;
    });
    if (vacio) { const f = $("feedback"); f.className = "feedback aviso"; f.replaceChildren(el("div", "fb-head", "✏️ Rellena las tres casillas.")); f.hidden = false; return; }
    if (!todo) { fallar("❌ Alguna casilla no está bien. Revisa las que están en rojo."); return; }
    $("feedback").hidden = true; $("btnComprobar").hidden = true;
    const zona = $("zonaJuego");
    zona.querySelector(".recta").classList.add("fase2"); // los colores morado y naranja solo aparecen en esta segunda fase
    zona.append(el("p", "paso", `¿A cuál de los dos números se aproxima el ${fmt(juego.n)}? Toca el botón que hay debajo de ese número.`));
    const leyenda = el("p", "leyenda");
    leyenda.append(el("span", "ley-menor", "🟣 Parte morada: se aproxima al número menor."), el("span", "ley-mayor", "🟠 Parte naranja, con el punto medio: se aproxima al número mayor."));
    zona.append(leyenda);
    // Debajo de cada extremo aparece un botón: el niño marca si el número «va» al menor o al mayor.
    const botones = [];
    [[0, juego.base], [2, juego.alto]].forEach(([i, v]) => {
      const boton = el("button", `marca-btn ${i === 0 ? "menor" : "mayor"}`, "👆 Aquí"); boton.type = "button";
      boton.setAttribute("aria-label", `Aproximar a ${fmt(v)}`);
      boton.addEventListener("click", () => {
        if (juego.comprobado) return;
        if (v !== juego.resultado) { boton.classList.add("ko"); boton.disabled = true; fallar("❌ Ese no. Mira cuál está más cerca."); return; }
        boton.classList.add("ok"); botones.forEach((x) => { x.disabled = true; }); acierto();
      });
      juego.casillas[i].entrada.parentElement.append(boton); botones.push(boton);
    });
    botones[0].focus({ preventScroll: true });
  }
  function acierto() {
    juego.comprobado = true; juego.tComprobado = Date.now();
    const perfecta = juego.fallos === 0, puntos = Math.max(3, 15 - 3 * juego.fallos);
    juego.puntos += puntos; juego.racha = perfecta ? juego.racha + 1 : 0; juego.mejorRacha = Math.max(juego.mejorRacha, juego.racha);
    if (perfecta) juego.perfectas++;
    const est = juego.stats[juego.niv.id] || (juego.stats[juego.niv.id] = { ok: 0, total: 0 });
    est.total++; if (perfecta) est.ok++;
    const lista = Array.isArray(hist[juego.niv.id]) ? hist[juego.niv.id] : [];
    hist[juego.niv.id] = [...lista, perfecta ? 1 : 0].slice(-40); guardar("mat_apr_hist", hist);
    const medio = juego.n % juego.niv.paso === juego.niv.paso / 2, f = $("feedback");
    f.className = `feedback ${perfecta ? "perfecto" : "mal"}`;
    f.replaceChildren(el("div", "fb-head", perfecta ? `🎉 ¡A la primera! +${puntos}` : `✅ ¡Correcto! +${puntos}`),
      el("p", null, `${fmt(juego.n)} está entre ${fmt(juego.base)} y ${fmt(juego.alto)}; se aproxima a ${fmt(juego.resultado)}.${medio ? " Está justo en la mitad, y en ese caso se redondea al mayor." : ""}`));
    f.hidden = false; $("btnComprobar").hidden = true;
    $("btnSiguiente").textContent = juego.ronda >= rondas ? "Ver resultado 🏆" : "Siguiente →";
    $("btnSiguiente").hidden = false; $("btnSiguiente").focus({ preventScroll: true });
    hud();
  }
  function terminar() {
    pantalla("fin");
    const clave = `mat_apr_record_${tema}_${rondas}`, record = leer(clave, 0), nuevo = juego.puntos > record;
    if (nuevo) guardar(clave, juego.puntos);
    const fin = $("fin");
    fin.replaceChildren(el("div", "trofeo", "🏆"), el("h2", null, "¡Misión completada!"), el("div", "gran-puntos", String(juego.puntos)), el("p", null, `puntos · ${TEMAS[tema]} · ${rondas} rondas`), el("p", "record", nuevo ? "🎖️ ¡Nuevo récord!" : `Tu récord: ${record} puntos`), el("p", null, `${juego.perfectas}/${rondas} rondas a la primera · 🔥 Mejor racha: ${juego.mejorRacha}`));
    const resumen = el("div", "barras"), botones = el("div", "fin-botones");
    CLAVES.filter((c) => juego.stats[c]).forEach((c) => resumen.append(el("p", null, `${nivelPor(c).icono} ${TEMAS[c]}: ${juego.stats[c].ok}/${juego.stats[c].total} a la primera`)));
    const repetir = el("button", "btn primary big", "🔄 Jugar otra vez"), cambiar = el("button", "btn secondary big", "🎯 Cambiar de misión");
    repetir.type = cambiar.type = "button"; repetir.addEventListener("click", empezar); cambiar.addEventListener("click", inicio); botones.append(repetir, cambiar); fin.append(resumen, botones);
  }

  document.querySelectorAll(".ronda-btn[data-rondas]").forEach((boton) => boton.addEventListener("click", () => {
    rondas = Number(boton.dataset.rondas);
    document.querySelectorAll(".ronda-btn[data-rondas]").forEach((otro) => { const s = otro === boton; otro.classList.toggle("sel", s); otro.setAttribute("aria-pressed", String(s)); });
    pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", empezar);
  $("btnComprobar").addEventListener("click", comprobarB);
  $("zonaJuego").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); comprobarB(); } });
  $("btnSiguiente").addEventListener("click", () => { if (!juego || Date.now() - juego.tComprobado < 500) return; if (juego.ronda >= rondas) terminar(); else siguiente(); });
  $("btnSalir").addEventListener("click", () => { if ($("pantallaFin").hidden && !confirm("¿Quieres abandonar el ejercicio? Perderás los puntos de esta partida.")) return; inicio(); });
  pintarTemas(); elegirTema("todo"); pintarProgreso();
})();
