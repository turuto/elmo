"use strict";
(function () {
  /* ================= Configuración ================= */
  const PTS_OK = 10, PTS_MAL = -3, PTS_PERFECTO = 5;
  const PREFIJO = "gal_ora_"; // claves de localStorage de esta app (prefijo de la asignatura + ejercicio)

  // signos: signo de cierre válido para cada tipo (en gallego no hay ¿ ni ¡)
  const TIPOS = {
    ENU: { nombre: "Enunciativa", plural: "Enunciativas", icono: "📢", corto: "conta algo", ejemplo: "Hoxe fai sol.", signos: ["."],
      pista: "Enunciativa: conta ou informa de algo, afirmándoo ou negándoo. Remata en punto." },
    INT: { nombre: "Interrogativa", plural: "Interrogativas", icono: "❓", corto: "pregunta", ejemplo: "Que hora é?", signos: ["?"],
      pista: "Interrogativa: pregunta algo. Remata co signo de interrogación (?)." },
    EXC: { nombre: "Exclamativa", plural: "Exclamativas", icono: "😮", corto: "expresa emoción", ejemplo: "Que bonito!", signos: ["!"],
      pista: "Exclamativa: expresa unha emoción (sorpresa, ledicia, mágoa…). Remata co signo de exclamación (!)." },
    IMP: { nombre: "Imperativa", plural: "Imperativas", icono: "👉", corto: "ordena ou pide", ejemplo: "Pecha a porta.", signos: [".", "!"],
      pista: "Imperativa: dá unha orde, un consello ou unha prohibición, co verbo en imperativo (pecha, non corras)." },
    DUB: { nombre: "Dubitativa", plural: "Dubitativas", icono: "🤔", corto: "expresa dúbida", ejemplo: "Quizais chegue tarde.", signos: ["."],
      pista: "Dubitativa: expresa dúbida ou probabilidade. Adoita levar «quizais, tal vez, posiblemente, se cadra»." },
    DES: { nombre: "Desiderativa", plural: "Desiderativas", icono: "🌟", corto: "expresa un desexo", ejemplo: "Oxalá gañe o meu equipo.", signos: [".", "!"],
      pista: "Desiderativa: expresa un desexo. Adoita comezar por «oxalá» ou por «que» + verbo (que teñas sorte)." },
  };
  const POL = {
    A: { nombre: "Afirmativa", icono: "✅" },
    N: { nombre: "Negativa", icono: "🚫" },
  };
  const PISTA_POL = "Negativa: leva unha palabra negativa (non, nunca, ninguén, nada, ningún, tampouco). Afirmativa: non a leva.";

  const CLAVES = [
    { clave: "ENU", nombre: "Enunciativas", icono: "📢", tema: "basicas" },
    { clave: "INT", nombre: "Interrogativas", icono: "❓", tema: "basicas" },
    { clave: "EXC", nombre: "Exclamativas", icono: "😮", tema: "basicas" },
    { clave: "IMP", nombre: "Imperativas", icono: "👉", tema: "basicas" },
    { clave: "DUB", nombre: "Dubitativas", icono: "🤔", tema: "dd" },
    { clave: "DES", nombre: "Desiderativas", icono: "🌟", tema: "dd" },
    { clave: "POL", nombre: "Afirmativa / negativa", icono: "➕", tema: "pol" },
  ];
  const TEMAS = { todo: "Todo mesturado", basicas: "As catro básicas", dd: "Dúbida e desexo", pol: "Afirmativas e negativas" };
  // Tipos que aparecen como opciones o cajas en cada tema
  const TIPOS_TEMA = {
    todo: ["ENU", "INT", "EXC", "IMP", "DUB", "DES"],
    basicas: ["ENU", "INT", "EXC", "IMP"],
    dd: ["ENU", "DUB", "DES"],
    pol: [],
  };
  // Claves sobre las que se pregunta (y se puntúa) en cada tema
  const CLAVES_TEMA = {
    todo: ["ENU", "INT", "EXC", "IMP", "DUB", "DES", "POL"],
    basicas: ["ENU", "INT", "EXC", "IMP"],
    dd: ["DUB", "DES"],
    pol: ["POL"],
  };
  const MODOS = {
    clasifica: "🗂️ Clasifica a frase",
    cajas: "🧺 Separa en caixas",
    ordena: "🧩 Ordena as palabras",
    pol: "⚖️ Afirmativa ou negativa",
  };
  const modosDe = (clave) => (clave === "POL" ? ["pol"] : ["clasifica", "cajas", "ordena"]);

  /* ================= Utilidades ================= */
  const $ = (id) => document.getElementById(id);
  const azar = (a) => a[Math.floor(Math.random() * a.length)];
  const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function el(tag, cls, texto) { const e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e; }
  const plural = (n, s, p) => n + " " + (n === 1 ? s : p);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const minus = (s) => s.toLowerCase();
  const mayus1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const norm = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const sub = (t) => `<small style="color:var(--ink-soft)">${t}</small>`;

  /* ================= Datos ================= */
  const FRASES = (window.ORA_FRASES || []).map(([t, tipo, pol, n], id) => {
    if (!TIPOS[tipo]) console.warn("Tipo desconocido", tipo, "en", t);
    return { id, t, tipo, pol, n: n || null };
  });
  const ORDEN = (window.ORA_ORDEN || []).map(([tipo, pal, alt, n], id) => {
    if (!TIPOS[tipo]) console.warn("Tipo desconocido", tipo, "en", pal);
    return { id, tipo, palabras: pal.trim().split(/\s+/), validas: [pal, ...(alt ? alt.split("/") : [])].map(norm), n: n || null };
  });
  // Frase completa y puntuada a partir de las palabras (para enseñar la solución)
  const frasePuntuada = (tipo, palabras) => mayus1(palabras.join(" ")) + TIPOS[tipo].signos[0];

  /* ================= Confeti ================= */
  const cv = $("confeti"), cx = cv.getContext("2d");
  let piezas = [], animando = false;
  function confeti(n = 140) {
    cv.width = innerWidth; cv.height = innerHeight;
    const colores = ["#facc15", "#22d3ee", "#4ade80", "#f472b6", "#a78bfa", "#fb923c", "#60a5fa"];
    for (let i = 0; i < n; i++) {
      piezas.push({ x: innerWidth / 2 + (Math.random() - 0.5) * 300, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 5,
        r: Math.random() * 7 + 4, c: azar(colores), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, vida: 0 });
    }
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  }
  function paso() {
    cx.clearRect(0, 0, cv.width, cv.height);
    piezas.forEach((p) => {
      p.vy += 0.4; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida++;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore();
    });
    piezas = piezas.filter((p) => p.y < cv.height + 30 && p.vida < 260);
    if (piezas.length) requestAnimationFrame(paso);
    else { animando = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ================= Estadísticas guardadas ================= */
  const HIST_MAX = 40, HIST_MIN = 6, UMBRAL_FLOJO = 60, UMBRAL_BIEN = 80;
  let HIST = cargarHist();
  function cargarHist() {
    try { const h = JSON.parse(localStorage.getItem(PREFIJO + "hist")); return h && typeof h === "object" ? h : {}; }
    catch (e) { return {}; }
  }
  function guardarHist() { try { localStorage.setItem(PREFIJO + "hist", JSON.stringify(HIST)); } catch (e) { /* nada */ } }
  function anotar(clave, ok) {
    S.stats[clave] = S.stats[clave] || { ok: 0, mal: 0 };
    S.stats[clave][ok ? "ok" : "mal"]++;
    const h = (HIST[clave] = HIST[clave] || []);
    h.push(ok ? 1 : 0);
    if (h.length > HIST_MAX) h.splice(0, h.length - HIST_MAX);
  }
  function nivelDe(clave) {
    const h = HIST[clave] || [];
    if (h.length < HIST_MIN) return { n: h.length, pct: null, estado: "nuevo" };
    const pct = Math.round((h.reduce((a, b) => a + b, 0) / h.length) * 100);
    return { n: h.length, pct, estado: pct < UMBRAL_FLOJO ? "flojo" : pct < UMBRAL_BIEN ? "mejorando" : "dominado" };
  }
  const peso = (clave) => ({ flojo: 3, mejorando: 1.6, nuevo: 1.4, dominado: 0.6 }[nivelDe(clave).estado]);
  function azarPonderado(lista, fnPeso) {
    const pesos = lista.map(fnPeso), total = pesos.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r <= 0) return lista[i]; }
    return lista[lista.length - 1];
  }
  const ESTADOS = {
    flojo: { txt: "A practicar!", icono: "⚠️" }, mejorando: { txt: "Mellorando", icono: "📈" },
    dominado: { txt: "Dominado!", icono: "⭐" }, nuevo: { txt: "Poucos datos", icono: "🆕" },
  };
  function pintarProgreso() {
    document.querySelectorAll(".tema").forEach((b) => {
      b.classList.remove("practicar");
      b.querySelectorAll(".cinta").forEach((x) => x.remove());
      const t = b.dataset.topic;
      if (t === "todo") return;
      if (CLAVES_TEMA[t].some((k) => nivelDe(k).estado === "flojo")) { b.classList.add("practicar"); b.append(el("span", "cinta", "A practicar!")); }
    });
    const panel = $("progreso");
    const hayDatos = CLAVES.some((c) => (HIST[c.clave] || []).length > 0);
    panel.hidden = !hayDatos;
    if (!hayDatos) return;
    const flojos = CLAVES.filter((c) => nivelDe(c.clave).estado === "flojo");
    const filas = CLAVES.map((c) => {
      const nv = nivelDe(c.clave), e = ESTADOS[nv.estado];
      return `<button class="prog-fila e-${nv.estado}" data-tema="${c.tema}"><span class="pf-nombre">${c.icono} ${c.nombre}</span>` +
        `<span class="pf-barra"><span style="width:${nv.pct || 0}%"></span></span>` +
        `<span class="pf-pct">${nv.pct === null ? nv.n + "/" + HIST_MIN : nv.pct + "%"}</span><span class="pf-estado">${e.icono} ${e.txt}</span></button>`;
    }).join("");
    const unir = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0]);
    const reco = flojos.length ? `💡 Recomendámosche practicar: ${unir(flojos.map((c) => `<b>${minus(c.nombre)}</b>`))}.` : "🌟 Vas xenial! Non hai nada frouxo por agora. Segue así!";
    const abierto = panel.querySelector("details")?.open || false;
    const resumen = flojos.length
      ? `<span class="prog-chip hay">⚠️ ${flojos.length} ${flojos.length === 1 ? "punto" : "puntos"} para practicar</span>`
      : `<span class="prog-chip nada">🌟 Vas xenial!</span>`;
    panel.innerHTML =
      `<details${abierto ? " open" : ""}><summary><span class="prog-tit">📊 O teu progreso</span>${resumen}<span class="prog-flecha">▾</span></summary>` +
      `<div class="prog-cuerpo"><p class="prog-reco ${flojos.length ? "hay" : "nada"}">${reco}</p><div class="prog-filas">${filas}</div>` +
      `<p class="prog-nota">Segundo as túas últimas ${HIST_MAX} respostas de cada tipo. En «Todo mesturado» sairán máis preguntas do que levas máis frouxo. Preme nunha fila para escoller ese tema.</p>` +
      `<button class="btn-link" id="btnBorrarStats">🗑️ Borrar estatísticas</button></div></details>`;
    panel.querySelectorAll(".prog-fila").forEach((f) => f.addEventListener("click", () => elegirTema(f.dataset.tema, true)));
    $("btnBorrarStats").addEventListener("click", () => {
      if (!confirm("Seguro que queres borrar todas as estatísticas gardadas?")) return;
      HIST = {}; guardarHist(); pintarProgreso();
    });
  }

  /* ================= Estado ================= */
  let temaElegido = "todo", rondasElegidas = 30, S = null;
  function nuevaPartida() {
    S = { tema: temaElegido, rondas: rondasElegidas, ronda: 0, puntos: 0, racha: 0, mejorRacha: 0, perfectas: 0,
      usadas: new Set(), ultimoModo: null, ex: null, comprobado: false, stats: {} };
    pantalla("juego"); actualizarHud(); siguienteRonda();
  }
  function pantalla(nombre) {
    $("pantallaInicio").hidden = nombre !== "inicio";
    $("pantallaJuego").hidden = nombre !== "juego";
    $("pantallaFin").hidden = nombre !== "fin";
    $("hud").hidden = nombre !== "juego";
    $("progress").hidden = nombre !== "juego";
    $("btnSalir").hidden = nombre === "inicio";
    $("btnSalir").textContent = nombre === "juego" ? "🚪 Abandonar exercicio" : "🏠 Inicio";
    $("btnApps").hidden = nombre === "juego";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function actualizarHud() {
    $("hudRonda").textContent = Math.max(S.ronda, 1) + "/" + S.rondas;
    $("hudPuntos").textContent = S.puntos;
    $("hudRacha").textContent = S.racha;
    $("progressBar").style.width = ((S.ronda - (S.comprobado ? 0 : 1)) / S.rondas) * 100 + "%";
  }
  // Sin repetir hasta agotar el banco (las claves usadas se guardan con un prefijo)
  function elegirSinRepetir(lista, prefijo) {
    if (!lista.length) return null;
    const nuevos = lista.filter((x) => !S.usadas.has(prefijo + x.id));
    const base = nuevos.length ? nuevos : lista;
    if (!nuevos.length) lista.forEach((x) => S.usadas.delete(prefijo + x.id)); // banco agotado: se empieza otra vuelta
    const x = azar(base);
    S.usadas.add(prefijo + x.id);
    return x;
  }

  /* ================= Constructores de ejercicios ================= */
  const CONSTRUIR = {
    clasifica(clave) {
      const frase = elegirSinRepetir(FRASES.filter((f) => f.tipo === clave), "f");
      if (!frase) return null;
      return { modo: "clasifica", frase, clave, correcta: clave, tipos: TIPOS_TEMA[S.tema] };
    },
    cajas(clave) {
      let tipos = TIPOS_TEMA[S.tema];
      if (tipos.length > 4) tipos = barajar([clave, ...barajar(tipos.filter((t) => t !== clave)).slice(0, 3)]);
      tipos = tipos.slice().sort((a, b) => TIPOS_TEMA.todo.indexOf(a) - TIPOS_TEMA.todo.indexOf(b));
      // 6 frases en total repartidas entre las cajas, con alguna de la clave pedida
      const reparto = tipos.map(() => 1);
      for (let i = 0; reparto.reduce((a, b) => a + b, 0) < 6; i++) reparto[i % tipos.length]++;
      const chips = [];
      tipos.forEach((t, i) => {
        const elegidas = [];
        for (let k = 0; k < reparto[i]; k++) {
          const f = elegirSinRepetir(FRASES.filter((x) => x.tipo === t && !elegidas.includes(x)), "f");
          if (f && !elegidas.includes(f)) elegidas.push(f);
        }
        elegidas.forEach((f) => chips.push({ f }));
      });
      chips.forEach((c, i) => { c.id = i; c.sitio = null; });
      const pozos = tipos.map((t) => ({ clave: t, texto: TIPOS[t].nombre, ejemplo: TIPOS[t].ejemplo, cls: "p-" + t }));
      return { modo: "cajas", clave, chips: barajar(chips), pozos };
    },
    ordena(clave) {
      const item = elegirSinRepetir(ORDEN.filter((o) => o.tipo === clave), "o");
      if (!item) return null;
      let orden = barajar(item.palabras);
      for (let i = 0; i < 6 && orden.join(" ") === item.palabras.join(" "); i++) orden = barajar(item.palabras);
      const fichas = orden.map((txt, i) => ({ id: i, txt, signo: false }));
      ["?", "!", "."].forEach((txt, i) => fichas.push({ id: 100 + i, txt, signo: true }));
      return { modo: "ordena", item, tipo: clave, clave, validas: item.validas, fichas, linea: [] };
    },
    pol() {
      const lado = azar(["A", "N"]);
      const frase = elegirSinRepetir(FRASES.filter((f) => f.pol === lado), "f");
      if (!frase) return null;
      return { modo: "pol", frase, clave: "POL", correcta: lado };
    },
  };

  function siguienteRonda() {
    if (S.ronda >= S.rondas) return fin();
    S.ronda++;
    S.comprobado = false;
    let ex = null;
    for (let intento = 0; intento < 12 && !ex; intento++) {
      const clave = azarPonderado(CLAVES_TEMA[S.tema], peso); // lo flojo sale más
      const modos = modosDe(clave);
      const otros = modos.filter((m) => m !== S.ultimoModo);
      if (!otros.length && intento < 8) continue; // no repetir el mismo modo seguido
      ex = CONSTRUIR[azar(otros.length ? otros : modos)](clave);
    }
    S.ex = ex;
    S.ultimoModo = ex.modo;
    const card = $("cardJuego");
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    $("feedback").hidden = true; $("feedback").innerHTML = "";
    $("zonaExtra").innerHTML = "";
    const fr = $("frase");
    fr.hidden = false; fr.className = "frase"; fr.innerHTML = "";
    $("btnComprobar").hidden = false; $("btnComprobar").disabled = true;
    $("btnSiguiente").hidden = true;
    const modo = $("modo");
    modo.className = "modo m-" + ex.modo;
    modo.textContent = MODOS[ex.modo];
    PINTAR[ex.modo](ex);
    actualizarHud();
  }

  /* ================= Opciones (botones) ================= */
  function pintarOpciones(ex, ops) {
    const cont = el("div", "opciones n" + ops.length);
    ex.botones = {};
    ops.forEach((o) => {
      const b = el("button", "opcion o-" + o.clave);
      if (o.icono) b.append(el("span", "oi", o.icono));
      b.append(el("span", "ot", o.texto));
      if (o.desc) b.append(el("span", "od", o.desc));
      b.addEventListener("click", () => {
        if (S.comprobado) return;
        Object.values(ex.botones).forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        ex.respuesta = o.clave;
        $("btnComprobar").disabled = false;
      });
      ex.botones[o.clave] = b;
      cont.append(b);
    });
    $("zonaExtra").append(cont);
  }
  function corregirOpciones(ex) {
    const acierto = ex.respuesta === ex.correcta;
    Object.values(ex.botones).forEach((b) => (b.disabled = true));
    ex.botones[ex.respuesta].classList.remove("sel");
    ex.botones[ex.correcta].classList.add("ok");
    if (!acierto) ex.botones[ex.respuesta].classList.add("ko");
    return acierto;
  }
  function fraseGrande(texto) {
    const fr = $("frase");
    fr.classList.add("frase-oracion");
    fr.textContent = texto;
  }

  /* ================= Fichas con teclado y arrastre ================= */
  function ficha(texto, cls) {
    const c = el("span", "chip " + cls, texto);
    c.tabIndex = 0; c.setAttribute("role", "button");
    c.draggable = true;
    return c;
  }
  function alActivar(c, fn) {
    c.addEventListener("click", (e) => { e.stopPropagation(); fn(); });
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(); } });
  }

  /* ================= Pintar cada modo ================= */
  const PINTAR = {
    clasifica(ex) {
      $("instruccion").innerHTML = `Le a frase. Que <span class="objetivo obj-tipo">tipo de oración</span> é?`;
      fraseGrande(ex.frase.t);
      pintarOpciones(ex, ex.tipos.map((t) => ({ clave: t, texto: TIPOS[t].nombre, icono: TIPOS[t].icono, desc: TIPOS[t].corto })));
    },

    pol(ex) {
      $("instruccion").innerHTML = `A oración é <span class="objetivo obj-A">afirmativa</span> ou <span class="objetivo obj-N">negativa</span>?`;
      fraseGrande(ex.frase.t);
      pintarOpciones(ex, ["A", "N"].map((p) => ({ clave: p, texto: POL[p].nombre, icono: POL[p].icono })));
    },

    cajas(ex) {
      $("instruccion").innerHTML = `Arrastra cada frase á súa caixa. ${sub("(Tamén podes tocar a frase e logo a caixa)")}`;
      $("frase").hidden = true;
      const z = $("zonaExtra");
      const banco = el("div", "banco banco-frases");
      banco.dataset.zona = "__banco";
      ex.bancoEl = banco; ex.cogido = null;
      ex.chips.forEach((c) => {
        const ch = ficha(c.f.t, "chip-frase");
        c.el = ch;
        ch.addEventListener("dragstart", (e) => {
          if (S.comprobado) { e.preventDefault(); return; }
          e.dataTransfer.setData("text/plain", "chip:" + c.id); ch.classList.add("arrastrando");
        });
        ch.addEventListener("dragend", () => ch.classList.remove("arrastrando"));
        alActivar(ch, () => {
          if (S.comprobado) return;
          if (ex.cogido === c) { ch.classList.remove("cogido"); ex.cogido = null; return; }
          if (ex.cogido) ex.cogido.el.classList.remove("cogido");
          ex.cogido = c; ch.classList.add("cogido");
        });
        banco.append(ch);
      });
      const pozos = el("div", "pozos n" + ex.pozos.length);
      ex.pozos.forEach((p) => {
        const d = el("div", "pozo " + p.cls); d.dataset.zona = p.clave;
        d.tabIndex = 0; d.setAttribute("role", "button");
        const h = el("div", "pozo-h");
        h.append(el("span", "pi", TIPOS[p.clave].icono), document.createTextNode(p.texto), el("small", null, "Ex.: " + p.ejemplo));
        const b = el("div", "pozo-b"); d.append(h, b); p.cuerpo = b; pozos.append(d);
      });
      z.append(banco, pozos);
      [banco, ...pozos.children].forEach((zona) => {
        zona.addEventListener("dragover", (e) => { if (S.comprobado) return; e.preventDefault(); zona.classList.add("sobre"); });
        zona.addEventListener("dragleave", (e) => { if (!zona.contains(e.relatedTarget)) zona.classList.remove("sobre"); });
        zona.addEventListener("drop", (e) => {
          e.preventDefault(); zona.classList.remove("sobre");
          const c = ex.chips.find((x) => "chip:" + x.id === e.dataTransfer.getData("text/plain"));
          if (c) mover(ex, c, zona.dataset.zona);
        });
        const poner = () => { if (ex.cogido && !S.comprobado) mover(ex, ex.cogido, zona.dataset.zona); };
        zona.addEventListener("click", poner);
        zona.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === zona) { e.preventDefault(); poner(); } });
      });
    },

    ordena(ex) {
      $("instruccion").innerHTML = `Forma unha oración <span class="objetivo obj-${ex.tipo}">${minus(TIPOS[ex.tipo].nombre)}</span> con estas palabras e o signo que precise. ` +
        sub("(Toca unha palabra para poñela na liña e tócaa outra vez para quitala. Tamén podes arrastrar. Non importan as maiúsculas)");
      $("frase").hidden = true;
      ex.lineaEl = el("div", "linea-resp vacia");
      ex.bancoEl = el("div", "banco");
      ex.signosEl = el("div", "banco-signos");
      ex.lineaEl.dataset.zona = "linea"; ex.bancoEl.dataset.zona = "banco"; ex.signosEl.dataset.zona = "banco";
      ex.fichas.forEach((f) => {
        f.el = ficha(f.txt, f.signo ? "signo" : "palabra");
        f.el.addEventListener("dragstart", (e) => {
          if (S.comprobado) { e.preventDefault(); return; }
          e.dataTransfer.setData("text/plain", "o:" + f.id); f.el.classList.add("arrastrando");
        });
        f.el.addEventListener("dragend", () => f.el.classList.remove("arrastrando"));
        alActivar(f.el, () => {
          if (S.comprobado) return;
          moverOrden(ex, f, ex.linea.includes(f) ? "banco" : "linea");
          f.el.focus({ preventScroll: true });
        });
      });
      [ex.lineaEl, ex.bancoEl, ex.signosEl].forEach((zona) => {
        zona.addEventListener("dragover", (e) => { if (S.comprobado) return; e.preventDefault(); zona.classList.add("sobre"); });
        zona.addEventListener("dragleave", (e) => { if (!zona.contains(e.relatedTarget)) zona.classList.remove("sobre"); });
        zona.addEventListener("drop", (e) => {
          e.preventDefault(); zona.classList.remove("sobre");
          const f = ex.fichas.find((x) => "o:" + x.id === e.dataTransfer.getData("text/plain"));
          if (!f) return;
          const objetivo = e.target.closest && e.target.closest(".chip");
          const antes = objetivo ? ex.fichas.find((x) => x.el === objetivo) : null;
          moverOrden(ex, f, zona.dataset.zona, antes && ex.linea.includes(antes) && antes !== f ? antes : null);
        });
      });
      const rot = el("span", "rotulo", "Signo:");
      ex.signosEl.append(rot);
      $("zonaExtra").append(ex.lineaEl, ex.bancoEl, ex.signosEl);
      pintarOrden(ex);
    },
  };

  /* ================= Arrastrar y soltar (modo «cajas») ================= */
  function mover(ex, c, zona) {
    c.sitio = zona === "__banco" ? null : zona;
    (zona === "__banco" ? ex.bancoEl : ex.pozos.find((p) => p.clave === zona).cuerpo).append(c.el);
    c.el.classList.remove("cogido"); ex.cogido = null;
    const quedan = ex.chips.some((x) => !x.sitio);
    ex.bancoEl.classList.toggle("vacio", !quedan);
    $("btnComprobar").disabled = quedan;
  }

  /* ================= Ordenar palabras (modo «ordena») ================= */
  function moverOrden(ex, f, destino, antes) {
    const i = ex.linea.indexOf(f);
    if (i >= 0) ex.linea.splice(i, 1);
    if (destino === "linea") {
      const j = antes ? ex.linea.indexOf(antes) : -1;
      if (j >= 0) ex.linea.splice(j, 0, f); else ex.linea.push(f);
    }
    pintarOrden(ex);
  }
  function pintarOrden(ex) {
    const rot = ex.signosEl.querySelector(".rotulo");
    ex.lineaEl.innerHTML = ""; ex.bancoEl.innerHTML = ""; ex.signosEl.innerHTML = "";
    ex.signosEl.append(rot);
    ex.linea.forEach((f) => ex.lineaEl.append(f.el));
    ex.fichas.forEach((f) => { if (!ex.linea.includes(f)) (f.signo ? ex.signosEl : ex.bancoEl).append(f.el); });
    ex.lineaEl.classList.toggle("vacia", !ex.linea.length);
    const faltan = ex.fichas.some((f) => !f.signo && !ex.linea.includes(f));
    ex.bancoEl.classList.toggle("vacio", !faltan);
    $("btnComprobar").disabled = faltan;
  }

  /* ================= Comprobar ================= */
  const COMPROBAR = {
    clasifica(ex) {
      const bien = corregirOpciones(ex);
      anotar(ex.clave, bien);
      const notas = [`É ${minus(TIPOS[ex.clave].nombre)}: ${TIPOS[ex.clave].corto}.`];
      if (ex.frase.n) notas.push(ex.frase.n);
      if (!bien) notas.push(TIPOS[ex.clave].pista);
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    pol(ex) {
      const bien = corregirOpciones(ex);
      anotar("POL", bien);
      const notas = [`É ${minus(POL[ex.correcta].nombre)}.`];
      if (!bien) notas.push(PISTA_POL);
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    cajas(ex) {
      let ok = 0, mal = 0;
      const notas = [];
      if (ex.cogido) ex.cogido.el.classList.remove("cogido");
      ex.chips.forEach((c) => {
        const buena = c.f.tipo;
        c.el.draggable = false;
        c.el.tabIndex = -1;
        const bien = c.sitio === buena;
        anotar(buena, bien);
        if (bien) { ok++; c.el.classList.add("ok"); }
        else {
          mal++; c.el.classList.add("ko");
          c.el.append(el("span", "correccion", "→ " + minus(TIPOS[buena].nombre)));
          notas.push(TIPOS[buena].pista);
          if (c.f.n) notas.push(c.f.n);
        }
      });
      return { ok, mal, notas };
    },
    ordena(ex) {
      const seq = ex.linea;
      let b = seq.length, cierra = "";
      if (b > 0 && seq[b - 1].signo) { cierra = seq[b - 1].txt; b--; }
      const signoSuelto = seq.slice(0, b).some((f) => f.signo);
      const orden = ex.validas.includes(norm(seq.filter((f) => !f.signo).map((f) => f.txt).join(" ")));
      const signos = !signoSuelto && TIPOS[ex.tipo].signos.includes(cierra);
      seq.forEach((f) => f.el.classList.add((f.signo ? signos : orden) ? "ok" : "ko"));
      ex.fichas.forEach((f) => { f.el.draggable = false; f.el.tabIndex = -1; });
      anotar(ex.tipo, orden);
      anotar(ex.tipo, signos);
      const notas = [`Unha forma correcta: «${frasePuntuada(ex.tipo, ex.item.palabras)}»`];
      if (!orden) notas.push("As palabras non están nunha orde que soe natural.");
      if (!signos) notas.push(TIPOS[ex.tipo].pista);
      if (ex.item.n) notas.push(ex.item.n);
      return { ok: (orden ? 1 : 0) + (signos ? 1 : 0), mal: (orden ? 0 : 1) + (signos ? 0 : 1), notas };
    },
  };

  function comprobar() {
    if (!S || S.comprobado) return;
    const ex = S.ex;
    S.comprobado = true;
    const r = COMPROBAR[ex.modo](ex);
    guardarHist();
    const perfecto = r.mal === 0 && r.ok > 0;
    const pts = r.ok * PTS_OK + r.mal * PTS_MAL + (perfecto ? PTS_PERFECTO : 0);
    const antes = S.puntos;
    S.puntos = Math.max(0, S.puntos + pts);
    const real = S.puntos - antes;
    if (perfecto) { S.racha++; S.perfectas++; S.mejorRacha = Math.max(S.mejorRacha, S.racha); } else S.racha = 0;

    const fb = $("feedback");
    const nivel = perfecto ? "perfecto" : r.ok > r.mal ? "casi" : "mal";
    fb.className = "feedback " + nivel;
    const titulos = {
      perfecto: azar(["🎉 Perfecto!", "🚀 Incrible!", "🏆 Es un crack!", "⭐ Xenial!", "🔥 Imparable!"]),
      casi: azar(["👍 Moi ben, pero revisa!", "💪 Case o tes!", "😎 Bo intento!"]),
      mal: azar(["🤔 Ups! Repasa a corrección", "💡 Á seguinte seguro que o clavas!", "🧐 Mira ben as pistas"]),
    };
    const partes = [`✅ ${plural(r.ok, "acerto", "acertos")}`, `❌ ${plural(r.mal, "erro", "erros")}`];
    if (perfecto) partes.push("⭐ +5 de bonus");
    if (S.racha >= 2) partes.push(`🔥 Serie de ${S.racha}!`);
    const notas = [...new Set(r.notas || [])];
    const clasePts = real > 0 ? "pos" : real < 0 ? "neg" : "cero";
    fb.innerHTML =
      `<div class="fb-top"><div class="fb-head">${titulos[nivel]}</div><div class="fb-pts ${clasePts}">${real > 0 ? "+" : ""}${real}</div></div>` +
      `<div class="fb-stats">${partes.join(" · ")}</div>` +
      (notas.length ? `<ul class="notas">${notas.map((n) => `<li>💡 ${esc(n)}</li>`).join("")}</ul>` : "");
    fb.hidden = false;
    if (perfecto) confeti(S.racha >= 3 ? 220 : 120);
    animarPuntos(real);
    $("btnComprobar").hidden = true;
    const sig = $("btnSiguiente");
    sig.textContent = S.ronda >= S.rondas ? "Ver resultados 🏁" : "Seguinte →";
    sig.hidden = false;
    sig.focus({ preventScroll: true });
    actualizarHud();
    fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function animarPuntos(pts) {
    const pill = $("pillPuntos");
    pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump");
    if (pts === 0) return;
    const f = el("span", "flot " + (pts > 0 ? "pos" : "neg"), (pts > 0 ? "+" : "") + pts);
    pill.append(f); setTimeout(() => f.remove(), 1400);
  }

  /* ================= Fin de partida ================= */
  function leerRecord(t, n) { try { return +localStorage.getItem(PREFIJO + "record_" + t + "_" + n) || 0; } catch (e) { return 0; } }
  function guardarRecord(t, n, v) { try { localStorage.setItem(PREFIJO + "record_" + t + "_" + n, v); } catch (e) { /* nada */ } }
  function fin() {
    pantalla("fin");
    const rec = leerRecord(S.tema, S.rondas);
    const nuevo = S.puntos > rec;
    if (nuevo) guardarRecord(S.tema, S.rondas, S.puntos);
    let peor = null, peorPct = 101;
    const barras = CLAVES.filter((c) => S.stats[c.clave]).map((c) => {
      const s = S.stats[c.clave], tot = s.ok + s.mal, pct = Math.round((s.ok / tot) * 100);
      if (pct < peorPct) { peorPct = pct; peor = c; }
      const color = pct < UMBRAL_FLOJO ? "#ef4444" : pct < UMBRAL_BIEN ? "#f59e0b" : "#22c55e";
      return `<div class="barra"><div class="bl"><span>${c.icono} ${c.nombre}</span><span>${pct}% (${s.ok}/${tot})</span></div>` +
        `<div class="bt"><div class="bf" data-w="${pct}" style="background:${color}"></div></div></div>`;
    }).join("");
    const ratio = S.perfectas / S.rondas;
    const trofeo = ratio >= 0.8 ? "🏆" : ratio >= 0.5 ? "🥇" : ratio >= 0.3 ? "🥈" : "🚀";
    const consejo = peor && peorPct < UMBRAL_BIEN
      ? `💡 Consello: repasa <b>${minus(peor.nombre)}</b> no resumo 📖 e volve intentalo.`
      : "🌟 Dominas os tipos de oracións! Proba outra misión.";
    $("fin").innerHTML =
      `<div class="trofeo">${trofeo}</div><h2>Misión completada!</h2>` +
      `<div class="gran-puntos">${S.puntos}</div><div style="font-weight:800;color:var(--ink-soft)">puntos · ${TEMAS[S.tema]} · ${S.rondas} roldas</div>` +
      (nuevo ? `<div style="margin-top:12px"><span class="nuevo-record">🎖️ NOVO RÉCORD!</span></div>` : `<p style="font-weight:700;color:var(--ink-soft)">O teu récord: ${rec} puntos</p>`) +
      `<div class="fin-datos"><div><b>${S.perfectas}/${S.rondas}</b>roldas perfectas</div><div><b>🔥 ${S.mejorRacha}</b>mellor serie</div></div>` +
      `<div class="barras">${barras}</div><p class="consejo">${consejo}</p>` +
      `<div class="fin-botones"><button class="btn primary big" id="btnOtraVez">🔄 Xogar outra vez</button><button class="btn secondary big" id="btnCambiar">🎯 Cambiar de misión</button></div>`;
    $("btnOtraVez").addEventListener("click", nuevaPartida);
    $("btnCambiar").addEventListener("click", irInicio);
    requestAnimationFrame(() => setTimeout(() => document.querySelectorAll(".bf").forEach((b) => (b.style.width = b.dataset.w + "%")), 100));
    if (nuevo || ratio >= 0.5) confeti(260);
  }

  /* ================= Inicio ================= */
  function pintarRecord() {
    const r = leerRecord(temaElegido, rondasElegidas);
    $("record").textContent = r ? `🎖️ O teu récord en «${TEMAS[temaElegido]}» con ${rondasElegidas} roldas: ${r} puntos` : "";
  }
  function irInicio() { pantalla("inicio"); pintarRecord(); pintarProgreso(); }
  function elegirTema(tema, desplazar) {
    document.querySelectorAll(".tema").forEach((x) => x.classList.toggle("sel", x.dataset.topic === tema));
    temaElegido = tema;
    pintarRecord();
    if (desplazar) $("temas").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  document.querySelectorAll(".tema").forEach((b) => b.addEventListener("click", () => elegirTema(b.dataset.topic)));
  document.querySelectorAll(".ronda-btn").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".ronda-btn").forEach((x) => x.classList.remove("sel"));
    b.classList.add("sel");
    rondasElegidas = +b.dataset.rondas;
    pintarRecord();
  }));
  $("btnEmpezar").addEventListener("click", nuevaPartida);
  $("btnComprobar").addEventListener("click", comprobar);
  $("btnSiguiente").addEventListener("click", siguienteRonda);
  $("btnSalir").addEventListener("click", () => {
    if (!$("pantallaJuego").hidden && !confirm("Queres abandonar o exercicio? Perderás a partida.")) return;
    irInicio();
  });
  const dlg = $("chuleta");
  $("btnChuleta").addEventListener("click", () => dlg.showModal());
  $("btnCerrarChuleta").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  pintarRecord();
  pintarProgreso();
  window.addEventListener("resize", () => { cv.width = innerWidth; cv.height = innerHeight; });
})();
