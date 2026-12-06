"use strict";
(function () {
  /* ================= Configuración ================= */
  const PTS_OK = 10, PTS_MAL = -3, PTS_PERFECTO = 5;
  const PREFIJO = "gal_ver_"; // claves de localStorage de esta app (prefijo de la asignatura + ejercicio)

  const PERSONAS = ["eu", "ti", "el / ela", "nós", "vós", "eles / elas"];
  const TEMPOS = {
    PRE: { nombre: "presente", grupo: "presente", desc: "agora, hoxe", pista: "Presente: a acción ocorre agora (son, estou, vou)." },
    PAS: { nombre: "pretérito perfecto", grupo: "pasado", desc: "acabou, unha vez", pista: "Pretérito perfecto: a acción xa acabou, ocorreu nun momento concreto (fun, estiven, foi)." },
    IMP: { nombre: "pretérito imperfecto", grupo: "pasado", desc: "durou, adoitaba", pista: "Pretérito imperfecto: a acción durou ou repetíase no pasado, e acaba en -aba, -ía ou -era (era, estaba, ía)." },
    FUT: { nombre: "futuro", grupo: "futuro", desc: "máis adiante", pista: "Futuro: a acción ocorrerá máis adiante (serei, estarei, irei)." },
  };
  const GRUPOS = {
    pasado: { nombre: "Pasado", icono: "⏪", desc: "xa ocorreu", pista: "Pasado: a acción xa ocorreu (onte, o verán pasado, cando era pequeno…)." },
    presente: { nombre: "Presente", icono: "▶️", desc: "ocorre agora", pista: "Presente: a acción ocorre agora ou ocorre sempre (agora, neste momento, hoxe en día…)." },
    futuro: { nombre: "Futuro", icono: "⏩", desc: "aínda non ocorreu", pista: "Futuro: a acción ocorrerá máis adiante (mañá, o ano que vén, pasado mañá…)." },
  };
  // Formas en orden de persoa: eu, ti, el/ela, nós, vós, eles/elas
  const FORMAS = {
    SER: {
      PRE: ["son", "es", "é", "somos", "sodes", "son"],
      PAS: ["fun", "fuches", "foi", "fomos", "fostes", "foron"],
      IMP: ["era", "eras", "era", "eramos", "erades", "eran"],
      FUT: ["serei", "serás", "será", "seremos", "seredes", "serán"],
    },
    ESTAR: {
      PRE: ["estou", "estás", "está", "estamos", "estades", "están"],
      PAS: ["estiven", "estiveches", "estivo", "estivemos", "estivestes", "estiveron"],
      IMP: ["estaba", "estabas", "estaba", "estabamos", "estabades", "estaban"],
      FUT: ["estarei", "estarás", "estará", "estaremos", "estaredes", "estarán"],
    },
    IR: {
      PRE: ["vou", "vas", "vai", "imos", "ides", "van"],
      PAS: ["fun", "fuches", "foi", "fomos", "fostes", "foron"],
      IMP: ["ía", "ías", "ía", "iamos", "iades", "ían"],
      FUT: ["irei", "irás", "irá", "iremos", "iredes", "irán"],
    },
  };
  const VERBOS = {
    SER: { nombre: "ser", clave: "SER", icono: "🪪",
      pista: "Ser: quen ou como é algo (profesión, orixe, material, cualidade) e onde ten lugar un evento." },
    ESTAR: { nombre: "estar", clave: "EST", icono: "📍",
      pista: "Estar: como ou onde está algo agora (un estado ou un lugar que pode cambiar)." },
    IR: { nombre: "ir", clave: "IR", icono: "🚶",
      pista: "Ir: moverse cara a un lugar (vou ao cine, foi á praia)." },
  };
  const VERBO_DE_CLAVE = { SER: "SER", EST: "ESTAR", IR: "IR" };

  const CLAVES = [
    { clave: "SER", nombre: "Ser", icono: "🪪", tema: "ser" },
    { clave: "EST", nombre: "Estar", icono: "📍", tema: "estar" },
    { clave: "IR", nombre: "Ir", icono: "🚶", tema: "ir" },
    { clave: "SE", nombre: "Ser ou estar", icono: "⚖️", tema: "se" },
    { clave: "TMP", nombre: "Os tempos verbais", icono: "⏳", tema: "tempos" },
  ];
  const TEMAS = { todo: "Todo mesturado", ser: "Ser", estar: "Estar", ir: "Ir", se: "Ser ou estar", tempos: "Os tempos verbais" };
  const CLAVES_TEMA = {
    todo: ["SER", "EST", "IR", "SE", "TMP"],
    ser: ["SER"], estar: ["EST"], ir: ["IR"], se: ["SE"], tempos: ["TMP"],
  };
  const MODOS = {
    completa: "✏️ Completa a frase",
    tabla: "🧮 Táboa de persoas",
    seresta: "⚖️ Ser ou estar?",
    serir: "🔀 De ser ou de ir?",
    tempo: "⏳ Que tempo é?",
    tempo4: "🕰️ Que tempo verbal é?",
    caixas: "🗂️ Caixas dos tempos",
  };
  function modosDe(clave) {
    if (clave === "TMP") return ["tempo", "tempo4", "caixas"];
    if (clave === "SE") return ["seresta", "completa"];
    if (clave === "EST") return ["completa", "tabla"];
    return ["completa", "tabla", "serir"]; // SER e IR
  }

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

  /* ================= Datos ================= */
  const completar = (it) => (it.forma = FORMAS[it.v][it.tm][it.p], it);
  const FRASES = (window.VER_FRASES || []).map(([t, v, tm, p, n], i) => completar({ id: "f" + i, t, v, tm, p, n: n || null }));
  const SERESTAR = (window.VER_SERESTAR || []).map(([t, v, tm, p, n], i) => completar({ id: "s" + i, t, v, tm, p, n: n || null }));
  const TODAS = FRASES.concat(SERESTAR);
  // Frase con el hueco vacío o rellena y marcada
  function htmlFrase(it, relleno, cls) {
    const [antes, despues] = it.t.split("___");
    const medio = relleno == null
      ? `<span class="hueco-resp" id="hueco">&nbsp;</span>`
      : `<span class="hueco-resp ${cls || ""}">${esc(relleno)}</span>`;
    return esc(antes) + medio + esc(despues);
  }
  const descForma = (it) => `«${it.forma}» é a forma de «${PERSONAS[it.p]}» no ${TEMPOS[it.tm].nombre} de ${VERBOS[it.v].nombre}.`;
  const fraseCompleta = (it) => it.t.replace("___", it.forma);

  // Opciones erróneas: mesmo verbo noutro tempo ou noutra persoa; en «ser ou estar», o outro verbo
  function opcionesDe(it, conOtroVerbo) {
    const correcta = it.forma, vistos = new Set([correcta]), malas = [];
    const meter = (f) => { if (f && !vistos.has(f)) { vistos.add(f); malas.push(f); } };
    const pasados = ["PAS", "IMP"];
    // el otro tiempo pasado no se usa como distractor: dos pasados podrían encajar
    const otrosTempos = barajar(Object.keys(TEMPOS).filter((t) => t !== it.tm && !(pasados.includes(it.tm) && pasados.includes(t))));
    if (conOtroVerbo) {
      const otro = it.v === "SER" ? "ESTAR" : "SER";
      meter(FORMAS[otro][it.tm][it.p]);
      otrosTempos.forEach((t) => meter(FORMAS[otro][t][it.p]));
    }
    const resto = [];
    otrosTempos.forEach((t) => resto.push(FORMAS[it.v][t][it.p]));
    barajar([0, 1, 2, 3, 4, 5].filter((q) => q !== it.p)).forEach((q) => resto.push(FORMAS[it.v][it.tm][q]));
    const primeras = malas.slice(0, conOtroVerbo ? 1 : 0);
    const todas = primeras.concat(barajar(resto.concat(malas.slice(primeras.length))));
    const elegidas = [];
    todas.forEach((f) => { if (elegidas.length < 3 && f !== correcta && !elegidas.includes(f)) elegidas.push(f); });
    return barajar([correcta, ...elegidas]);
  }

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
    completa(clave) {
      const it = clave === "SE"
        ? elegirSinRepetir(SERESTAR, "")
        : elegirSinRepetir(FRASES.filter((f) => f.v === VERBO_DE_CLAVE[clave]), "");
      if (!it) return null;
      const ops = opcionesDe(it, clave === "SE");
      return { modo: "completa", item: it, clave, ops, correcta: "k" + ops.indexOf(it.forma) };
    },
    seresta() {
      const it = elegirSinRepetir(SERESTAR, "");
      if (!it) return null;
      return { modo: "seresta", item: it, clave: "SE", correcta: it.v };
    },
    tabla(clave) {
      const v = VERBO_DE_CLAVE[clave];
      const libres = Object.keys(TEMPOS).filter((t) => !S.usadas.has("t" + v + t));
      const tm = azar(libres.length ? libres : Object.keys(TEMPOS));
      if (!libres.length) Object.keys(TEMPOS).forEach((t) => S.usadas.delete("t" + v + t));
      S.usadas.add("t" + v + tm);
      const formas = FORMAS[v][tm];
      const fichas = barajar(formas.map((txt, i) => ({ id: i, txt })));
      return { modo: "tabla", clave, v, tm, formas, fichas, slots: formas.map(() => null), cogida: null };
    },
    serir(clave) {
      const v = VERBO_DE_CLAVE[clave];
      const it = elegirSinRepetir(TODAS.filter((x) => x.tm === "PAS" && x.v === v), "");
      if (!it) return null;
      return { modo: "serir", item: it, clave, correcta: it.v };
    },
    tempo() {
      const it = elegirSinRepetir(TODAS, "");
      return { modo: "tempo", item: it, clave: "TMP", correcta: TEMPOS[it.tm].grupo };
    },
    tempo4() {
      // unha forma solta, sen frase: hai que recoñecer o tempo só pola forma
      const pool = [];
      Object.keys(FORMAS).forEach((v) => Object.keys(TEMPOS).forEach((tm) => PERSONAS.forEach((_, p) => pool.push({ id: "f" + v + tm + p, v, tm, p, forma: FORMAS[v][tm][p] }))));
      const it = elegirSinRepetir(pool, "");
      return { modo: "tempo4", item: it, clave: "TMP", correcta: it.tm };
    },
    caixas() {
      const v = azar(Object.keys(FORMAS)), p = Math.floor(Math.random() * PERSONAS.length);
      const tms = Object.keys(TEMPOS);
      const formas = tms.map((t) => FORMAS[v][t][p]);
      const fichas = barajar(formas.map((txt, i) => ({ id: i, txt })));
      return { modo: "caixas", clave: "TMP", v, p, tms, formas, fichas, slots: formas.map(() => null), cogida: null,
        etiquetas: tms.map((t) => [TEMPOS[t].nombre, TEMPOS[t].desc]) };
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

  const objVerbo = (v) => `<span class="objetivo obj-${v}">${VERBOS[v].nombre}</span>`;
  function fraseHtml(html) {
    const fr = $("frase");
    fr.classList.add("frase-oracion");
    fr.innerHTML = html;
  }

  /* ================= Pintar cada modo ================= */
  const PINTAR = {
    completa(ex) {
      const it = ex.item;
      $("instruccion").innerHTML = ex.clave === "SE"
        ? `Completa a frase coa forma correcta de ${objVerbo("SER")} ou ${objVerbo("ESTAR")}.`
        : `Completa a frase coa forma correcta do verbo ${objVerbo(it.v)}.`;
      fraseHtml(htmlFrase(it, null));
      pintarOpciones(ex, ex.ops.map((f, i) => ({ clave: "k" + i, texto: f })));
    },

    seresta(ex) {
      const it = ex.item;
      $("instruccion").innerHTML = `Completa a frase: vai co verbo ${objVerbo("SER")} ou co verbo ${objVerbo("ESTAR")}?`;
      fraseHtml(htmlFrase(it, null));
      pintarOpciones(ex, ["SER", "ESTAR"].map((v) => ({ clave: v, texto: FORMAS[v][it.tm][it.p], icono: VERBOS[v].icono, desc: "verbo " + VERBOS[v].nombre })));
    },

    serir(ex) {
      const it = ex.item;
      $("instruccion").innerHTML = `A forma <span class="objetivo obj-tipo">${it.forma}</span> serve para dous verbos. De cal vén aquí?`;
      fraseHtml(htmlFrase(it, it.forma, "marca"));
      pintarOpciones(ex, [
        { clave: "SER", texto: "Ser", icono: VERBOS.SER.icono, desc: "como é algo" },
        { clave: "IR", texto: "Ir", icono: VERBOS.IR.icono, desc: "moverse a un lugar" },
      ]);
    },

    tempo(ex) {
      const it = ex.item;
      $("instruccion").innerHTML = `Mira o verbo marcado. Cando ocorre a acción? Escolle o <span class="objetivo obj-tipo">tempo</span>.`;
      fraseHtml(htmlFrase(it, it.forma, "marca"));
      pintarOpciones(ex, ["pasado", "presente", "futuro"].map((g) => ({ clave: g, texto: GRUPOS[g].nombre, icono: GRUPOS[g].icono, desc: GRUPOS[g].desc })));
    },

    tempo4(ex) {
      const it = ex.item;
      $("instruccion").innerHTML = `En que <span class="objetivo obj-tipo">tempo</span> está esta forma verbal?`;
      const fr = $("frase");
      fr.classList.add("frase-oracion");
      fr.innerHTML = `<span class="hueco-resp marca">${esc(it.forma)}</span>`;
      pintarOpciones(ex, Object.keys(TEMPOS).map((t) => ({ clave: t, texto: TEMPOS[t].nombre, desc: TEMPOS[t].desc })));
    },

    caixas(ex) {
      $("instruccion").innerHTML = `Estas son as formas de ${objVerbo(ex.v)} para <span class="objetivo obj-tipo">${PERSONAS[ex.p]}</span>. Arrastra cada forma ao seu tempo. ` +
        `<small style="color:var(--ink-soft)">(Ou toca a forma e logo o tempo. Toca unha forma colocada para quitala)</small>`;
      montarTabla(ex);
    },

    tabla(ex) {
      $("instruccion").innerHTML = `Conxuga o verbo ${objVerbo(ex.v)} no <span class="objetivo obj-tipo">${TEMPOS[ex.tm].nombre}</span>. Arrastra cada forma á súa persoa. ` +
        `<small style="color:var(--ink-soft)">(Ou toca a forma e logo a persoa. Toca unha forma colocada para quitala)</small>`;
      montarTabla(ex);
    },
  };

  function montarTabla(ex) {
      $("frase").hidden = true;
      ex.bancoEl = el("div", "banco");
      ex.bancoEl.dataset.zona = "banco";
      ex.tablaEl = el("div", "tabla-personas" + (ex.etiquetas ? " tabla-tempos" : ""));
      ex.slotEls = (ex.etiquetas || PERSONAS.map((n) => [n])).map(([nombre, desc], i) => {
        const fila = el("div", "fila-persona");
        const nom = el("span", "fp-nombre", nombre);
        if (desc) nom.append(el("small", "fp-desc", desc));
        fila.append(nom);
        const slot = el("div", "slot-forma");
        slot.tabIndex = 0; slot.setAttribute("role", "button");
        slot.dataset.zona = String(i);
        fila.append(slot);
        ex.tablaEl.append(fila);
        return slot;
      });
      ex.fichas.forEach((f) => {
        f.el = ficha(f.txt, "forma");
        f.el.addEventListener("dragstart", (e) => {
          if (S.comprobado) { e.preventDefault(); return; }
          e.dataTransfer.setData("text/plain", "v:" + f.id); f.el.classList.add("arrastrando");
        });
        f.el.addEventListener("dragend", () => f.el.classList.remove("arrastrando"));
        alActivar(f.el, () => {
          if (S.comprobado) return;
          if (ex.slots.includes(f)) { colocarTabla(ex, f, -1); return; }
          if (ex.cogida === f) { ex.cogida = null; f.el.classList.remove("cogido"); return; }
          if (ex.cogida) ex.cogida.el.classList.remove("cogido");
          ex.cogida = f; f.el.classList.add("cogido");
        });
      });
      const zonas = [ex.bancoEl, ...ex.slotEls];
      zonas.forEach((zona) => {
        const destino = () => (zona === ex.bancoEl ? -1 : +zona.dataset.zona);
        zona.addEventListener("dragover", (e) => { if (S.comprobado) return; e.preventDefault(); zona.classList.add("sobre"); });
        zona.addEventListener("dragleave", () => zona.classList.remove("sobre"));
        zona.addEventListener("drop", (e) => {
          e.preventDefault(); zona.classList.remove("sobre");
          const f = ex.fichas.find((x) => "v:" + x.id === e.dataTransfer.getData("text/plain"));
          if (f) colocarTabla(ex, f, destino());
        });
        if (zona !== ex.bancoEl) {
          const poner = () => { if (!S.comprobado && ex.cogida) colocarTabla(ex, ex.cogida, destino()); };
          zona.addEventListener("click", poner);
          zona.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === zona) { e.preventDefault(); poner(); } });
        }
      });
      $("zonaExtra").append(ex.bancoEl, ex.tablaEl);
      pintarTabla(ex);
  }

  /* ================= Táboa de persoas (modo «tabla») ================= */
  function colocarTabla(ex, f, i) {
    const k = ex.slots.indexOf(f);
    if (k >= 0) ex.slots[k] = null;
    if (i >= 0) ex.slots[i] = f; // se había outra forma, volve ao banco
    if (ex.cogida) { ex.cogida.el.classList.remove("cogido"); ex.cogida = null; }
    pintarTabla(ex);
  }
  function pintarTabla(ex) {
    ex.bancoEl.innerHTML = "";
    ex.slotEls.forEach((s, i) => { s.innerHTML = ""; if (ex.slots[i]) s.append(ex.slots[i].el); s.classList.toggle("llena", !!ex.slots[i]); });
    ex.fichas.forEach((f) => { if (!ex.slots.includes(f)) ex.bancoEl.append(f.el); });
    const faltan = ex.slots.some((s) => !s);
    ex.bancoEl.classList.toggle("vacio", !faltan);
    $("btnComprobar").disabled = faltan;
  }

  /* ================= Comprobar ================= */
  const nota = (v) => VERBOS[v].pista;
  const COMPROBAR = {
    completa(ex) {
      const it = ex.item;
      const bien = corregirOpciones(ex);
      const h = $("hueco");
      h.textContent = it.forma; h.classList.add(bien ? "ok" : "ko");
      anotar(ex.clave, bien);
      const notas = [descForma(it)];
      if (it.n) notas.push(it.n);
      if (!bien) notas.push(ex.clave === "SE" ? nota("SER") + " " + nota("ESTAR") : nota(it.v));
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    seresta(ex) {
      const it = ex.item;
      const bien = corregirOpciones(ex);
      const h = $("hueco");
      h.textContent = it.forma; h.classList.add(bien ? "ok" : "ko");
      anotar("SE", bien);
      const notas = [descForma(it)];
      if (it.n) notas.push(it.n);
      if (!bien) notas.push(nota("SER") + " " + nota("ESTAR"));
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    serir(ex) {
      const it = ex.item;
      const bien = corregirOpciones(ex);
      anotar(ex.clave, bien);
      const notas = [`Aquí «${it.forma}» é do verbo ${VERBOS[it.v].nombre}.`,
        "No pretérito perfecto, ser e ir teñen as mesmas formas (fun, fuches, foi, fomos, fostes, foron). Para saber cal é, mira a frase: se vai a un lugar, é ir; se di como é algo, é ser."];
      if (it.n) notas.push(it.n);
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    tempo(ex) {
      const it = ex.item;
      const bien = corregirOpciones(ex);
      anotar("TMP", bien);
      const notas = [`«${it.forma}» está no ${TEMPOS[it.tm].nombre} (${GRUPOS[ex.correcta].nombre.toLowerCase()}).`];
      if (!bien) notas.push(GRUPOS[ex.correcta].pista);
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    tempo4(ex) {
      const it = ex.item;
      const bien = corregirOpciones(ex);
      anotar("TMP", bien);
      const notas = [`«${it.forma}» é a forma de «${PERSONAS[it.p]}» no ${TEMPOS[it.tm].nombre} de ${VERBOS[it.v].nombre}.`, TEMPOS[it.tm].pista];
      if (!bien) notas.push(TEMPOS[ex.respuesta].pista);
      return { ok: bien ? 1 : 0, mal: bien ? 0 : 1, notas };
    },
    caixas(ex) {
      let ok = 0, mal = 0;
      if (ex.cogida) ex.cogida.el.classList.remove("cogido");
      ex.slots.forEach((f, i) => {
        const bien = f.txt === ex.formas[i];
        anotar("TMP", bien);
        ex.slotEls[i].classList.add(bien ? "ok" : "ko");
        f.el.classList.add(bien ? "ok" : "ko");
        if (bien) ok++; else mal++;
      });
      ex.fichas.forEach((f) => { f.el.draggable = false; f.el.tabIndex = -1; });
      ex.slotEls.forEach((x) => (x.tabIndex = -1));
      const notas = [`${PERSONAS[ex.p][0].toUpperCase() + PERSONAS[ex.p].slice(1)}, ${VERBOS[ex.v].nombre}: ` + ex.tms.map((t, i) => `${TEMPOS[t].nombre} ${ex.formas[i]}`).join(" · ") + "."];
      if (mal) ex.tms.forEach((t) => notas.push(TEMPOS[t].pista));
      return { ok, mal, notas };
    },
    tabla(ex) {
      let ok = 0, mal = 0;
      if (ex.cogida) ex.cogida.el.classList.remove("cogido");
      ex.slots.forEach((f, i) => {
        const bien = f.txt === ex.formas[i];
        anotar(ex.clave, bien);
        ex.slotEls[i].classList.add(bien ? "ok" : "ko");
        f.el.classList.add(bien ? "ok" : "ko");
        if (bien) ok++; else mal++;
      });
      ex.fichas.forEach((f) => { f.el.draggable = false; f.el.tabIndex = -1; });
      ex.slotEls.forEach((s) => (s.tabIndex = -1));
      const completa = ex.formas.map((f, i) => `${PERSONAS[i]} ${f}`).join(" · ");
      const notas = [`${VERBOS[ex.v].nombre[0].toUpperCase() + VERBOS[ex.v].nombre.slice(1)}, ${TEMPOS[ex.tm].nombre}: ${completa}.`];
      if (mal) notas.push(nota(ex.v));
      if (ex.v !== "ESTAR" && ex.tm === "PAS") notas.push("No pretérito perfecto, ser e ir teñen as mesmas formas.");
      return { ok, mal, notas };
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
      : "🌟 Dominas os verbos ser, estar e ir! Proba outra misión.";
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

  // Táboas do resumo, feitas a partir das mesmas formas que se usan no xogo
  Object.keys(VERBOS).forEach((v) => {
    const cab = ["", ...PERSONAS].map((x) => `<th>${x}</th>`).join("");
    const filas = Object.keys(TEMPOS).map((t) => `<tr><td>${TEMPOS[t].nombre}</td>${FORMAS[v][t].map((f) => `<td>${f}</td>`).join("")}</tr>`).join("");
    $("tabla" + v).innerHTML = `<table class="tabla-verbo"><tr>${cab}</tr>${filas}</table>`;
  });

  pintarRecord();
  pintarProgreso();
  window.addEventListener("resize", () => { cv.width = innerWidth; cv.height = innerHeight; });
})();
