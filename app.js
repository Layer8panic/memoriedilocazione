"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const p = sp;
const L2 = n => Math.round(Math.log2(n));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const UNIT = { byte: 0, KB: 10, MB: 20, GB: 30 };
const IDLE_MS = 30000, MAX_TRIES = 3;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (_) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
};
const ICON = {
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`,
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`,
};
// sposta l'aura sull'elemento dove l'utente deve guardare
function aura(el) { $$(".aura").forEach(x => x.classList.remove("aura")); el && el.classList.add("aura"); }

/* ================= modello degli esercizi ================= */
function fmtMem(e) {
  for (const [u, k] of [["GB", 30], ["MB", 20], ["KB", 10]]) if (e >= k) return { val: 2 ** (e - k), unit: u, k, r: e - k };
  return { val: 2 ** e, unit: "byte", k: 0, r: e };
}
function mk(type, locBits, addr, trace) {
  const locB = locBits / 8, eb = L2(locB), me = addr + eb, mem = fmtMem(me);
  const ex = { type, locBits, locB, eb, addr, me, mem, M: `${mem.val} ${mem.unit}`, trace };
  if (!trace) ex.trace = genTrace(ex);
  return ex;
}
function genTrace(e) {
  if (e.type === "A") return `In un calcolatore abbiamo locazioni di memoria di ${e.locBits} bit in una memoria centrale di ${e.M}. Quanto è grande il bus degli indirizzi?`;
  if (e.type === "B") return `In un calcolatore abbiamo locazioni di memoria di ${e.locBits} bit con relativi indirizzi di ${e.addr} bit. ` +
    pick(["Quanta memoria riusciamo complessivamente a indirizzare?", "Qual è la capacità complessiva della memoria indirizzabile?"]);
  return `Un calcolatore dispone di una memoria centrale di ${e.M} e di un bus degli indirizzi di ${e.addr} bit. ` +
    pick(["Qual è la dimensione di ogni singola locazione di memoria?", "Quanti bit contiene ogni singola locazione di memoria?"]);
}
const ORIG = [
  ["A", 16, 21, "In un calcolatore abbiamo locazioni di memoria di 16 bit in una memoria centrale di 4 MB. Quanto è grande il bus degli indirizzi?"],
  ["B", 32, 28, "In un calcolatore abbiamo locazioni di memoria di 32 bit con relativi indirizzi di 28 bit. Quanta memoria riusciamo complessivamente a indirizzare?"],
  ["C", 32, 24, "Un calcolatore dispone di una memoria centrale di 64 MB e di un bus degli indirizzi di 24 bit. Qual è la dimensione di ogni singola locazione di memoria?"],
  ["B", 64, 20, "In un calcolatore abbiamo locazioni di memoria di 64 bit con relativi indirizzi di 20 bit. Qual è la capacità complessiva della memoria indirizzabile?"],
  ["A", 32, 17, "In un calcolatore abbiamo locazioni di memoria di 32 bit in una memoria centrale di 512 KB. Quanto è grande il bus degli indirizzi?"],
  ["C", 64, 28, "Un calcolatore dispone di una memoria centrale di 2 GB e di un bus degli indirizzi di 28 bit. Quanti bit contiene ogni singola locazione di memoria?"],
  ["A", 128, 28, "In un calcolatore abbiamo locazioni di memoria di 128 bit in una memoria centrale di 4 GB. Quanto è grande il bus degli indirizzi?"],
  ["C", 16, 28, "Un calcolatore dispone di una memoria centrale di 512 MB e di un bus degli indirizzi di 28 bit. Qual è la dimensione di ogni singola locazione di memoria?"],
  ["B", 16, 19, "In un calcolatore abbiamo locazioni di memoria di 16 bit con relativi indirizzi di 19 bit. Quanta memoria riusciamo complessivamente a indirizzare?"],
  ["A", 64, 31, "In un calcolatore abbiamo locazioni di memoria di 64 bit in una memoria centrale di 16 GB. Quanto è grande il bus degli indirizzi?"],
  ["B", 128, 30, "In un calcolatore abbiamo locazioni di memoria di 128 bit con relativi indirizzi di 30 bit. Qual è la capacità complessiva della memoria indirizzabile?"],
  ["C", 32, 16, "Un calcolatore dispone di una memoria centrale di 256 KB e di un bus degli indirizzi di 16 bit. Quanti bit contiene ogni singola locazione di memoria?"],
  ["A", 16, 32, "In un calcolatore abbiamo locazioni di memoria di 16 bit in una memoria centrale di 8 GB. Quanto è grande il bus degli indirizzi?"],
  ["C", 128, 31, "Un calcolatore dispone di una memoria centrale di 32 GB e di un bus degli indirizzi di 31 bit. Qual è la dimensione di ogni singola locazione di memoria?"],
  ["B", 32, 18, "In un calcolatore abbiamo locazioni di memoria di 32 bit con relativi indirizzi di 18 bit. Quanta memoria riusciamo complessivamente a indirizzare?"],
].map((o, i) => Object.assign(mk(...o), { n: i + 1 }));
function generate(type, avoid) {
  const t = type === "mix" ? pick(["A", "B", "C"]) : type;
  let e;
  do { const loc = pick([8, 16, 32, 64, 128]), eb = L2(loc / 8); e = mk(t, loc, ri(Math.max(8, 10 - eb), Math.min(34, 39 - eb))); }
  while (avoid && (e.locBits === avoid.locBits || e.addr === avoid.addr));
  return e;
}
const DATA_KEYS = { A: ["loc", "mem"], B: ["loc", "addr"], C: ["mem", "addr"] };
const KEY_NAME = { loc: "dimensione di una locazione", mem: "capacità della memoria", addr: "bit del bus degli indirizzi" };
// la traccia divisa in parole; i dati (numero + unità) sono un unico pezzo
function tokens(e) {
  const out = []; const re = /(\d+ (?:bit|KB|MB|GB))/g; let last = 0, m;
  const keyOf = (txt, before) => /indirizzi di $/.test(before) ? "addr" : /[KMG]B$/.test(txt) ? "mem" : "loc";
  while ((m = re.exec(e.trace))) {
    e.trace.slice(last, m.index).split(/(\s+)/).filter(Boolean).forEach(w => out.push({ w }));
    out.push({ w: m[1], k: keyOf(m[1], e.trace.slice(0, m.index)) });
    last = m.index + m[1].length;
  }
  e.trace.slice(last).split(/(\s+)/).filter(Boolean).forEach(w => out.push({ w }));
  return out;
}
const result = e => ({ A: `Il bus degli indirizzi è di ${e.addr} bit.`, B: `La capacità è ${e.M}, cioè ${p(e.me)} byte.`, C: `Ogni locazione è di ${e.locB} byte, cioè ${e.locBits} bit.` }[e.type]);
const num = s => { const t = String(s).trim().replace(",", "."); return t === "" ? NaN : Number(t); };
const vuOk = (v, u, ex) => { const l = Math.log2(v); return v > 0 && Number.isInteger(l) && l + UNIT[u] === ex; };
function checkFinal(e, v, u) {
  if (isNaN(v) || v <= 0) return null;
  if (e.type === "A") return v === e.addr;
  if (e.type === "B") return vuOk(v, u, e.me);
  return (u === "byte" ? v * 8 : v) === e.locBits;
}

/* ================= i passi di calcolo ================= */
// "how" è scritto in modo generico: nell'aiuto viene mostrato su un esercizio con ALTRI numeri
function calcTasks(e) {
  const { type, locBits, locB, eb, addr, me, mem, M } = e;
  const T = {};
  T.toByte = { id: "toByte", kind: "num", t: "Dimensione in byte", post: "byte", ans: locB,
    q: "La capacità si misura in byte, la dimensione della locazione è in bit. Quanti <b>byte</b> è grande una locazione?",
    nudge: "Un byte è un gruppo di 8 bit.", how: `Locazione di ${locBits} bit: ${locBits} ÷ 8 = <b>${locB} byte</b>, perché ogni byte raccoglie 8 bit.`,
    anim: () => A.bits(locBits), exp: `${locBits} bit = ${locB} byte.`, board: ["d", `${locB} byte`, `${locBits} bit`] };
  T.byPow = { id: "byPow", kind: "num", t: "Dimensione come potenza di 2", pre: true, post: "byte", ans: eb,
    q: "Scrivi la dimensione della locazione in byte come potenza di 2.", nudge: "Parti da 1 e raddoppia: quanti raddoppi servono per arrivarci? Quello è l'esponente.",
    how: `${locB} byte: partendo da 1 e raddoppiando si arriva a ${locB} in ${eb} passi, quindi ${locB} = <b>${p(eb)}</b>.`, anim: () => A.doublesTo(locB),
    exp: `${locB} byte = ${p(eb)} byte.`, board: ["d", `${p(eb)} byte`, `${locB} byte · ${locBits} bit`] };
  T.memPow = { id: "memPow", kind: "num", t: "Capacità come potenza di 2", pre: true, post: "byte", ans: me,
    q: "Scrivi la capacità della memoria in byte come potenza di 2.", nudge: "Due pezzi: il numero davanti come potenza di 2, l'unità come potenza di 2 (KB 10, MB 20, GB 30). Nel prodotto gli esponenti si sommano.",
    how: mem.r === 0 ? `${M}: 1 ${mem.unit} = ${p(mem.k)} byte, quindi <b>${p(me)} byte</b>.` : `${M} = ${mem.val} × ${p(mem.k)}. Siccome ${mem.val} = ${p(mem.r)}: ${p(mem.r)} × ${p(mem.k)} = ${p(mem.r + "+" + mem.k)} = <b>${p(me)} byte</b>.`,
    anim: () => A.chain(mem.r === 0 ? [M, `<b>${p(me)} byte</b>`] : [M, `${mem.val} × ${p(mem.k)}`, `${p(mem.r)} × ${p(mem.k)}`, `<b>${p(me)} byte</b>`], "Numero e unità diventano potenze di 2, poi si sommano gli esponenti."),
    exp: `${M} = ${p(me)} byte.`, board: ["c", `${p(me)} byte`, M] };
  T.nLoc = { id: "nLoc", kind: "num", t: "Numero di locazioni", pre: true, post: "locazioni", ans: addr,
    q: "Quante locazioni si raggiungono con questo bus degli indirizzi?", nudge: "Ogni bit del bus raddoppia gli indirizzi possibili. Attenzione: non è il numero di bit.",
    how: `Con un bus di ${addr} bit si scrivono ${p(addr)} indirizzi diversi, quindi si raggiungono <b>${p(addr)} locazioni</b>.`, anim: () => A.doubling(addr),
    exp: `${p(addr)} locazioni.`, board: ["n", p(addr), `bus di ${addr} bit`] };
  const OP = {
    A: ["Hai capacità e dimensione della locazione. Come trovi il numero di locazioni?", ["capacità ÷ dimensione della locazione", "capacità × dimensione della locazione", "dimensione della locazione ÷ capacità"]],
    B: ["Hai numero di locazioni e dimensione della locazione. Come trovi la capacità?", ["numero di locazioni × dimensione della locazione", "bit del bus × dimensione della locazione", "numero di locazioni ÷ dimensione della locazione"]],
    C: ["Hai capacità e numero di locazioni. Come trovi la dimensione di una locazione?", ["capacità ÷ numero di locazioni", "capacità ÷ bit del bus", "capacità × numero di locazioni"]],
  }[type];
  const opts = shuffle(OP[1]);
  T.op = { id: "op", kind: "choice", t: "Quale operazione?", q: OP[0], opts, ans: opts.indexOf(OP[1][0]),
    nudge: "Parti dalla formula: capacità = numero di locazioni × dimensione della locazione. Tieni a sinistra quello che cerchi.",
    how: `La formula è capacità = numero di locazioni × dimensione. Se 10 scatole da 2 kg fanno 20 kg, allora 20 ÷ 10 dà il peso di una scatola e 20 ÷ 2 dà il numero di scatole.`, anim: () => A.formula3(),
    exp: `${OP[1][0][0].toUpperCase() + OP[1][0].slice(1)}.` };
  const c = {
    A: { q: "Calcola il numero di locazioni.", post: "locazioni", ans: addr, op: "÷", a: me, b: eb, board: ["n", p(addr), "numero di locazioni"] },
    B: { q: "Calcola la capacità in byte.", post: "byte", ans: me, op: "×", a: addr, b: eb, board: ["c", `${p(me)} byte`, "da tradurre"] },
    C: { q: "Calcola la dimensione di una locazione in byte.", post: "byte", ans: eb, op: "÷", a: me, b: addr, board: ["d", `${p(eb)} byte`, "da tradurre"] },
  }[type], sum = c.op === "×";
  T.calc = { id: "calc", kind: "num", t: "Il calcolo", pre: true, post: c.post, ans: c.ans, q: c.q,
    nudge: sum ? "Prodotto di potenze con la stessa base: gli esponenti si sommano." : "Quoziente di potenze con la stessa base: gli esponenti si sottraggono.",
    how: `${p(c.a)} ${c.op} ${p(c.b)}: ${sum ? "si sommano" : "si sottraggono"} gli esponenti, ${c.a} ${sum ? "+" : "-"} ${c.b} = ${c.ans}, quindi <b>${p(c.ans)}</b>.`,
    anim: () => A.chain([`${p(c.a)} ${c.op} ${p(c.b)}`, `${c.a} ${sum ? "+" : "-"} ${c.b}`, `<b>${p(c.ans)} ${c.post}</b>`], sum ? "Prodotto: esponenti sommati." : "Quoziente: esponenti sottratti."),
    exp: `${p(c.a)} ${c.op} ${p(c.b)} = ${p(c.ans)} ${c.post}.`, board: c.board };
  T.bus = { id: "bus", kind: "num", t: "Bit del bus", post: "bit", ans: addr, q: "Di quanti bit deve essere il bus degli indirizzi?",
    nudge: "Con un bus di n bit si raggiungono 2ⁿ locazioni.", how: `Per ${p(addr)} locazioni servono ${p(addr)} indirizzi diversi: con <b>${addr} bit</b> se ne scrivono esattamente ${p(addr)}.`,
    anim: () => A.wires(addr), exp: `Bus degli indirizzi di ${addr} bit.`, board: ["n", p(addr), `bus di ${addr} bit`] };
  T.unit = { id: "unit", kind: "vu", t: "In KB, MB o GB", units: ["KB", "MB", "GB"], ansExp: me, q: "Scrivi la capacità con l'unità più adatta.",
    nudge: "Stacca dall'esponente 30 (GB), 20 (MB) o 10 (KB), scegliendo l'unità più grande possibile. Il resto, come potenza di 2, è il numero davanti.",
    how: mem.r === 0 ? `${p(me)} byte = 1 × ${p(mem.k)} = <b>1 ${mem.unit}</b>.` : `${p(me)} = ${p(mem.r)} × ${p(mem.k)}. ${p(mem.k)} byte è 1 ${mem.unit} e ${p(mem.r)} = ${mem.val}: <b>${M}</b>.`,
    anim: () => A.chain(mem.r === 0 ? [`${p(me)} byte`, `<b>${M}</b>`] : [`${p(me)} byte`, `${p(mem.r)} × ${p(mem.k)}`, `<b>${M}</b>`], "Si stacca la parte dell'unità."),
    exp: `${p(me)} byte = ${M}.`, board: ["c", M, `${p(me)} byte`] };
  T.bytes = { id: "bytes", kind: "num", t: "Dalla potenza al numero", post: "byte", ans: locB, q: "Quanti byte sono, scritti come numero?",
    nudge: "Parti da 1 e raddoppia tante volte quanto vale l'esponente.", how: `${p(eb)}: ${eb} raddoppi partendo da 1 danno <b>${locB}</b>.`, anim: () => A.doublesTo(locB),
    exp: `${p(eb)} byte = ${locB} byte.`, board: ["d", `${locB} byte`, "da tradurre in bit"] };
  T.bits = { id: "bits", kind: "num", t: "Dimensione in bit", post: "bit", ans: locBits, q: "Quanti bit contiene una locazione?",
    nudge: "Ogni byte contiene 8 bit.", how: `${locB} byte × 8 = <b>${locBits} bit</b>.`, anim: () => A.bits(locBits, true),
    exp: `${locB} byte = ${locBits} bit.`, board: ["d", `${locBits} bit`, `${locB} byte`] };
  return { A: [T.toByte, T.byPow, T.memPow, T.op, T.calc, T.bus], B: [T.toByte, T.byPow, T.nLoc, T.op, T.calc, T.unit], C: [T.memPow, T.nLoc, T.op, T.calc, T.bytes, T.bits] }[type];
}
const WHY = {
  A: ["Perché i bit del bus sono proprio l'esponente del numero di locazioni?", ["Perché con n bit si scrivono 2ⁿ indirizzi diversi, uno per locazione", "Perché il bus ha un bit per ogni locazione", "Perché si divide la capacità per 8"]],
  B: ["Perché per trovare la capacità hai moltiplicato?", ["Perché la capacità è il numero di locazioni per la dimensione di ciascuna", "Perché i bit del bus si moltiplicano sempre per 8", "Perché in KB e MB si moltiplica sempre"]],
  C: ["Perché hai diviso la capacità per il numero di locazioni?", ["Perché la capacità è divisa in parti uguali, una per ogni locazione", "Perché la capacità si divide sempre per i bit del bus", "Per passare da byte a bit"]],
};
const METHOD = {
  A: ["Dati: dimensione della locazione e capacità.", "Dimensione: bit ÷ 8, poi potenza di 2.", "Capacità come potenza di 2.", "Locazioni = capacità ÷ dimensione: esponenti sottratti.", "Bit del bus = esponente delle locazioni."],
  B: ["Dati: dimensione della locazione e bit del bus.", "Dimensione: bit ÷ 8, poi potenza di 2.", "Locazioni = 2 elevato ai bit del bus.", "Capacità = locazioni × dimensione: esponenti sommati.", "Traduci in KB, MB o GB."],
  C: ["Dati: capacità e bit del bus.", "Capacità come potenza di 2.", "Locazioni = 2 elevato ai bit del bus.", "Dimensione = capacità ÷ locazioni: esponenti sottratti.", "Dalla potenza al numero, poi × 8 per i bit."],
};

/* ================= runner ================= */
const BOARD = [["n", "Numero di locazioni"], ["d", "Dimensione locazione"], ["c", "Capacità"]];
const UNK = { A: "n", B: "c", C: "d" };
let idleT = 0, R = null;
const exState = store.get("mdl-ex2", {});
let stats = Object.assign({ steps: 0, sureOk: 0, sureNo: 0, unsureOk: 0, unsureNo: 0 }, store.get("mdl-cal", {}));
function openRun(e, title, opt = {}) {
  clearTimeout(idleT);
  const v = $("#v-run");
  v.innerHTML = `<div class="split">
    <div class="stagebox ex-stage">
      <div class="run-top"><a class="btn ghost sm" href="#esercizi" aria-label="Torna agli esercizi">← Esercizi</a><h1>${title}</h1><span class="tag ${e.type}" id="tt" hidden>Tipo ${e.type}</span></div>
      <div class="trace-card" id="trace-card"><span class="lbl">Traccia</span><p class="trace" id="trace">${e.trace}</p></div>
      <div class="board" aria-label="Lavagna">${BOARD.map(([k, l]) => `<div class="bx" data-b="${k}"><small>${l}</small><b>?</b><em></em></div>`).join("")}</div>
      <ol class="phases" aria-label="Avanzamento"><li data-ph="0">Lettura</li><li data-ph="1">Calcolo</li><li data-ph="2">Verifica</li></ol>
    </div>
    <div class="panel"><div class="panel-body" id="pb" tabindex="-1"></div><div class="panel-foot" id="pf"></div></div></div>`;
  R = { e, title, opt, ts: calcTasks(e), i: 0, tries: 0, clean: true, found: [] };
  showView("run");
  phase(0); readingTap();
}
const PB = () => $("#pb"), PF = () => $("#pf");
function phase(n) { $$(".phases li").forEach((li, i) => { li.classList.toggle("ph-on", i === n); li.classList.toggle("ph-ok", i < n); }); }
function setBoard([k, main, sub]) {
  const bx = $(`.bx[data-b="${k}"]`); $("b", bx).innerHTML = main; $("em", bx).innerHTML = sub;
  bx.classList.add("set"); bx.classList.remove("bump"); void bx.offsetWidth; bx.classList.add("bump");
}
function startIdle(onIdle) {
  clearTimeout(idleT);
  const reset = () => { clearTimeout(idleT); idleT = setTimeout(onIdle, IDLE_MS); };
  PB().oninput = reset; reset();
}
function example(html) {
  clearTimeout(idleT);
  $("#ex-body").innerHTML = html;
  const d = $("#example"); if (!d.open) d.showModal();
}
function exampleFor(id) {
  const e2 = generate(R.e.type, R.e), t2 = calcTasks(e2).find(t => t.id === id);
  example(`<p class="small">Stesso passo, ma su un altro esercizio. I numeri sono diversi dai tuoi: guarda il ragionamento e poi rifallo tu.</p>
    <div class="trace-mini">${e2.trace}</div><p>${t2.how}</p>${t2.anim ? `<div class="stagebox in-dlg">${t2.anim()}</div>` : ""}`);
}

// Fase 1: lettura della traccia
function readingTap() {
  const e = R.e, need = DATA_KEYS[e.type];
  $("#trace").innerHTML = tokens(e).map((t, i) => /^\s+$/.test(t.w) ? t.w : `<span class="tok" role="button" tabindex="0" data-i="${i}"${t.k ? ` data-k="${t.k}"` : ""}>${t.w}</span>`).join("");
  aura($("#trace-card"));
  PB().innerHTML = `<p class="eyebrow">Lettura · 1 di 3</p><h2>Trova i dati</h2><p class="lead">Tocca nella traccia i <b>due dati numerici</b> che ti servono.</p>
    <p class="found-n" aria-live="polite">Trovati: <b id="fcount">0</b> su 2</p><div class="fb" aria-live="polite"></div>`;
  PF().innerHTML = `<button class="btn ghost" id="ex-hint">Mi serve un esempio</button>`;
  let wrong = 0;
  const hint = () => example(`<p>I dati sono i <b>numeri seguiti da un'unità di misura</b>: bit, KB, MB o GB. In “locazioni di memoria di 8 bit” il dato è <b>8 bit</b>.</p>`);
  $("#ex-hint").onclick = hint;
  startIdle(hint);
  const tap = el => {
    if (el.classList.contains("found")) return;
    if (el.dataset.k && need.includes(el.dataset.k)) {
      el.classList.add("found"); R.found.push(el.dataset.k);
      $("#fcount").textContent = R.found.length; startIdle(hint);
      if (R.found.length === 2) { $$("#trace .tok").forEach(t => { t.removeAttribute("role"); t.removeAttribute("tabindex"); t.classList.add("off"); }); setTimeout(() => readingClassify(0), 500); }
    } else {
      wrong++; el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope");
      $(".fb", PB()).innerHTML = `<p class="no">Questo non è un dato numerico.</p>`;
      if (wrong >= MAX_TRIES) { R.clean = false; hint(); wrong = 0; }
    }
  };
  $("#trace").onclick = ev => { const t = ev.target.closest(".tok:not(.off)"); if (t) tap(t); };
  $("#trace").onkeydown = ev => { const t = ev.target.closest(".tok:not(.off)"); if (t && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); tap(t); } };
}
function choiceStep({ eyebrow, h, q, opts, ans, nudge, onHint, onOk }) {
  PB().innerHTML = `<p class="eyebrow">${eyebrow}</p><h2>${h}</h2><p class="lead">${q}</p>
    <div class="opts" role="group" aria-label="Risposte">${opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;
  PF().innerHTML = `<button class="btn ghost" id="ex-hint">Mi serve un esempio</button>`;
  $("#ex-hint").onclick = () => { R.clean = false; onHint(); };
  aura($(".opts", PB()));
  let wrong = 0;
  startIdle(() => { R.clean = false; onHint(); });
  $$(".opt", PB()).forEach(b => b.onclick = () => {
    if (+b.dataset.i === ans) { clearTimeout(idleT); b.classList.add("right"); $$(".opt", PB()).forEach(x => x.disabled = true); setTimeout(onOk, 550); }
    else {
      wrong++; R.clean = false; b.classList.add("wrong"); b.disabled = true;
      $(".fb", PB()).innerHTML = `<p class="no">No.</p><p class="hint">${nudge}</p>`;
      if (wrong >= 2 && opts.length <= 3) onHint();
    }
  });
  $(".opt", PB()).focus({ preventScroll: true });
}
function readingClassify(j) {
  const e = R.e, k = R.found[j], el = $(`#trace .tok[data-k="${k}"]`);
  aura(el);
  const all = ["loc", "mem", "addr"], opts = shuffle(all);
  choiceStep({ eyebrow: `Lettura · 2 di 3`, h: `Cos'è “${el.textContent}”?`, q: "Scegli che cosa indica questo dato.", opts: opts.map(x => KEY_NAME[x][0].toUpperCase() + KEY_NAME[x].slice(1)), ans: opts.indexOf(k),
    nudge: "Guarda le parole subito prima del numero nella traccia.",
    onHint: () => example(`<dl class="gl"><div><dt>Dimensione di una locazione</dt><dd>quanti bit contiene ogni locazione: “locazioni di memoria di 8 bit”</dd></div>
      <div><dt>Capacità della memoria</dt><dd>quanto contiene tutta la memoria, in KB, MB o GB: “memoria centrale di 2 MB”</dd></div>
      <div><dt>Bit del bus degli indirizzi</dt><dd>quanti bit ha un indirizzo: “indirizzi di 12 bit”, “bus degli indirizzi di 12 bit”</dd></div></dl>`),
    onOk: () => {
      const val = el.textContent;
      setBoard(k === "loc" ? ["d", val, "dato"] : k === "mem" ? ["c", val, "dato"] : ["n", "2<sup>?</sup>", `bus di ${val}`]);
      j === 0 ? readingClassify(1) : readingAsk();
    } });
}
function readingAsk() {
  const e = R.e, k = { A: 0, B: 1, C: 2 }[e.type];
  aura($("#trace-card"));
  choiceStep({ eyebrow: "Lettura · 3 di 3", h: "Cosa devi trovare?", q: "In base alla domanda della traccia:", opts: ["I bit del bus degli indirizzi", "La capacità della memoria", "La dimensione di una locazione"], ans: k,
    nudge: "Rileggi la domanda e cerca il termine tecnico che contiene.",
    onHint: () => example(`<p>“Quanto è grande il bus degli indirizzi?” chiede i bit del bus (tipo A). “Quanta memoria riusciamo a indirizzare?” o “capacità complessiva” chiedono la capacità (tipo B). “Dimensione di ogni locazione” o “quanti bit contiene ogni locazione” chiedono la dimensione (tipo C).</p>${A.types()}`),
    onOk: () => { $(`.bx[data-b="${UNK[e.type]}"]`).classList.add("unk"); $("#tt").hidden = false; phase(1); calcStep(); } });
}

// Fase 2: calcolo
function calcStep() {
  const t = R.ts[R.i], n = R.ts.length;
  R.tries = 0;
  const eyebrow = `Calcolo · ${R.i + 1} di ${n}`;
  aura(null);
  if (t.kind === "choice") {
    return choiceStep({ eyebrow, h: t.t, q: t.q, opts: t.opts, ans: t.ans, nudge: t.nudge, onHint: () => exampleFor(t.id), onOk: () => stepOk(t, null) });
  }
  const unitSel = t.kind === "vu" ? `<select id="u" aria-label="Unità">${t.units.map(u => `<option>${u}</option>`).join("")}</select>` : `<span class="post">${t.post}</span>`;
  PB().innerHTML = `<p class="eyebrow">${eyebrow}</p><h2>${t.t}</h2><p class="lead">${t.q}</p>
    <div class="ask">${t.pre ? `<span class="pre" aria-hidden="true">2</span>` : ""}<input id="v" class="${t.pre ? "exp-in" : ""}" inputmode="numeric" autocomplete="off" aria-label="${t.pre ? "Esponente" : "Risposta"}">${unitSel}</div>
    <div class="fb" aria-live="polite"></div>`;
  PF().innerHTML = `<span class="foot-l">Prima di controllare: quanto sei sicuro?</span><div class="row"><button class="btn" data-c="0">Non sono sicuro</button><button class="btn primary" data-c="1">Sono sicuro</button></div>`;
  const inp = $("#v");
  aura(inp.closest(".ask"));
  inp.focus({ preventScroll: true });
  startIdle(() => { R.clean = false; exampleFor(t.id); });
  const go = sure => {
    const x = num(inp.value);
    if (isNaN(x)) { $(".fb", PB()).innerHTML = `<p class="no">Scrivi un numero.</p>`; inp.focus(); return; }
    const ok = t.kind === "vu" ? vuOk(x, $("#u").value, t.ansExp) : x === t.ans;
    stats.steps++; stats[(sure ? "sure" : "unsure") + (ok ? "Ok" : "No")]++; store.set("mdl-cal", stats);
    if (ok) return stepOk(t, sure);
    R.tries++; R.clean = false;
    const cal = sure ? "Eri sicuro, ma non è giusto: fermati e ricontrolla il ragionamento, non solo il conto." : "Non è giusto, e lo sentivi. Bene che te ne sia accorto.";
    $(".fb", PB()).innerHTML = `<p class="no">${cal}</p>${R.tries >= 2 ? `<p class="hint">${t.nudge}</p>` : ""}`;
    $(".panel").classList.remove("shake"); void $(".panel").offsetWidth; $(".panel").classList.add("shake");
    inp.select();
    if (R.tries >= MAX_TRIES) { exampleFor(t.id); R.tries = 0; }
  };
  $$("[data-c]", PF()).forEach(b => b.onclick = () => go(b.dataset.c === "1"));
  inp.onkeydown = ev => { if (ev.key === "Enter") { aura(PF()); $("[data-c='1']", PF()).focus(); } };
}
function stepOk(t, sure) {
  clearTimeout(idleT);
  if (t.board) setBoard(t.board);
  const cal = sure === false ? `<p class="cal">Era giusto anche se non eri sicuro. Rileggi il perché: la prossima volta lo saprai.</p>` : "";
  PB().innerHTML = `<p class="eyebrow">Calcolo · ${R.i + 1} di ${R.ts.length}</p><h2 class="okh">${ICON.check}Giusto</h2><p class="lead">${t.exp}</p>${cal}
    ${t.anim ? `<div class="stagebox in-panel">${t.anim()}</div>` : ""}`;
  PF().innerHTML = `<span></span><button class="btn primary" id="nx">Avanti</button>`;
  aura($("#nx")); $("#nx").focus();
  $("#nx").onclick = () => { R.i++; R.i < R.ts.length ? calcStep() : verify(); };
}

// Fase 3: verifica e metacognizione
function verify() {
  const e = R.e;
  phase(2); $(`.bx[data-b="${UNK[e.type]}"]`).classList.replace("unk", "sol");
  const [q, opts0] = WHY[e.type], opts = shuffle(opts0);
  choiceStep({ eyebrow: "Verifica · 1 di 2", h: "Sai spiegare perché?", q, opts, ans: opts.indexOf(opts0[0]),
    nudge: "Ripensa alla formula e al ruolo del bus.", onHint: () => example(`<p>Ripassa il modulo del corso su questo argomento.</p>${A.formula3()}`),
    onOk: () => selfCheck() });
  PB().insertAdjacentHTML("afterbegin", `<div class="result">${ICON.check}<span>${result(e)}</span></div>`);
}
function selfCheck() {
  const e = R.e;
  PB().innerHTML = `<p class="eyebrow">Verifica · 2 di 2</p><h2>Ne faresti uno così da solo?</h2><p class="lead">Stesso tipo, numeri nuovi, nessuna guida. Sii onesto: serve a te.</p>
    <div class="stagebox in-panel">${A.method(METHOD[e.type])}</div>`;
  PF().innerHTML = `<button class="btn" id="sc-no">Non ancora</button><button class="btn primary" id="sc-yes">Sì, mettimi alla prova</button>`;
  aura($("#sc-yes"));
  $("#sc-no").onclick = () => { saveEx("guided"); openRun(generate(e.type, e), "Altro esercizio guidato", R.opt); };
  $("#sc-yes").onclick = () => transfer(true);
}
function transfer() {
  const e0 = R.e, e = generate(e0.type, e0);
  $("#trace").textContent = e.trace; $("#tt").hidden = true;
  $$(".bx").forEach(b => { b.className = "bx"; $("b", b).textContent = "?"; $("em", b).textContent = ""; });
  aura($("#trace-card"));
  const ask = e.type === "A" ? `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Bit del bus"><span class="post">bit</span>`
    : e.type === "B" ? `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Capacità"><select id="u" aria-label="Unità"><option>byte</option><option>KB</option><option>MB</option><option>GB</option></select>`
    : `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Dimensione"><select id="u" aria-label="Unità"><option>bit</option><option>byte</option></select>`;
  PB().innerHTML = `<p class="eyebrow">Prova senza guida</p><h2>Ora da solo</h2><p class="lead">Leggi la nuova traccia, fai i passaggi sul foglio e scrivi solo il risultato.</p><div class="ask">${ask}</div><div class="fb" aria-live="polite"></div>`;
  PF().innerHTML = `<span></span><button class="btn primary" id="ck">Controlla</button>`;
  $("#v").focus();
  const go = () => {
    const ok = checkFinal(e, num($("#v").value), $("#u")?.value);
    if (ok === null) { $(".fb", PB()).innerHTML = `<p class="no">Scrivi un numero.</p>`; return; }
    if (ok) {
      saveEx(R.clean ? "master" : "guided");
      PB().innerHTML = `<div class="result big">${ICON.star}<span>Hai capito davvero.</span></div><p class="lead">Hai risolto da solo un esercizio nuovo: non era memoria, era ragionamento.</p>`;
    } else {
      saveEx("guided");
      PB().innerHTML = `<h2>Non ancora</h2><p class="lead">Pensavi di saperlo fare, ma il risultato non torna. È un'informazione utile: ti dice cosa ripassare.</p>
        <p>Rifallo passo passo: capirai dove si inceppa il ragionamento.</p>`;
    }
    const next = R.opt.n && R.opt.n < 15 ? `<a class="btn primary" href="#es-${R.opt.n + 1}">Esercizio ${R.opt.n + 1}</a>` : `<a class="btn primary" href="#esercizi">Torna agli esercizi</a>`;
    PF().innerHTML = ok ? `<a class="btn" href="#esercizi">Esercizi</a>${next}` : `<a class="btn" href="#esercizi">Esercizi</a><button class="btn primary" id="redo">Rifallo passo passo</button>`;
    $("#redo")?.addEventListener("click", () => openRun(e, "Rifallo passo passo", {}));
    aura($(".btn.primary", PF()));
  };
  $("#ck").onclick = go; $("#v").onkeydown = ev => { if (ev.key === "Enter") go(); };
}
function saveEx(level) {
  const n = R.opt.n; if (!n) return;
  const rank = { guided: 1, master: 2 };
  if (!exState[n] || rank[level] > rank[exState[n]]) exState[n] = level;
  store.set("mdl-ex2", exState);
}

/* ================= home esercizi ================= */
let gType = "mix";
function renderHome() {
  const v = $("#v-esercizi"), done = ORIG.filter(e => exState[e.n]).length, master = ORIG.filter(e => exState[e.n] === "master").length;
  const next = ORIG.find(e => !exState[e.n]) || ORIG.find(e => exState[e.n] !== "master") || ORIG[0];
  const cal = stats.steps ? Math.round((stats.sureOk + stats.unsureNo) / stats.steps * 100) : null;
  v.innerHTML = `<div class="home">
    <div class="home-main">
      <p class="eyebrow">Esercizi della scheda</p><h1>${done ? `${done} su 15 svolti` : "Pronto a iniziare?"}</h1>
      <p class="lead">Ogni esercizio: leggi la traccia, calcoli un passo alla volta, poi verifichi di aver capito con una prova senza guida.</p>
      <div class="row"><a class="btn primary big aura" href="#es-${next.n}">${done ? "Continua" : "Inizia"} con l'esercizio ${next.n}</a></div>
      <div class="legend-s"><span><i class="lg done"></i>svolto</span><span><i class="lg master"></i>capito davvero (${master})</span>${cal !== null ? `<span title="Quante volte la tua sicurezza corrispondeva al risultato">Autovalutazione: ${cal}% corretta</span>` : ""}</div>
    </div>
    <div class="grid15" role="list">${ORIG.map(e => `<a role="listitem" class="tile ${exState[e.n] || ""}" href="#es-${e.n}" aria-label="Esercizio ${e.n}, tipo ${e.type}${exState[e.n] === "master" ? ", capito" : exState[e.n] ? ", svolto" : ""}"><b>${e.n}</b><span class="tag ${e.type}">${e.type}</span>${exState[e.n] === "master" ? ICON.star : exState[e.n] ? ICON.check : ""}</a>`).join("")}</div>
    <div class="home-new"><span>Esercizio nuovo:</span><div class="filters" role="group" aria-label="Tipo">${["mix", "A", "B", "C"].map(t => `<button class="chip${gType === t ? " on" : ""}" data-g="${t}" aria-pressed="${gType === t}">${t === "mix" ? "Misti" : "Tipo " + t}</button>`).join("")}</div><a class="btn" href="#nuovo">Genera</a></div>
  </div>`;
}

/* ================= sfida ================= */
let CH = null, sType = "mix";
function renderSfida() {
  const v = $("#v-sfida");
  v.innerHTML = `<div class="sfida"><div class="sf-head"><p class="eyebrow">Sfida</p><h1>Come in verifica</h1><p class="lead">Nessuna guida: fai i conti sul foglio e scrivi solo il risultato. Se sbagli non vedi la soluzione: rifai l'esercizio passo passo.</p></div>
    <div class="filters" role="group" aria-label="Tipo">${["mix", "A", "B", "C"].map(t => `<button class="chip${sType === t ? " on" : ""}" data-s="${t}" aria-pressed="${sType === t}">${t === "mix" ? "Misti" : "Tipo " + t}</button>`).join("")}</div>
    <div class="modes"><button class="mode aura" id="m-ch"><b>Sfida da 10</b><span>Dieci esercizi di fila, poi il punteggio.</span></button><button class="mode" id="m-free"><b>Uno alla volta</b><span>Allenamento libero, senza punteggio.</span></button></div>
    <div id="practice"></div></div>`;
  $("#m-ch").onclick = () => { CH = { i: 0, res: [] }; challenge(); };
  $("#m-free").onclick = () => { CH = null; challenge(); };
}
function challenge() {
  const e = generate(sType), v = $("#v-sfida");
  const ask = e.type === "A" ? `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Bit del bus"><span class="post">bit</span>`
    : e.type === "B" ? `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Capacità"><select id="u" aria-label="Unità"><option>byte</option><option>KB</option><option>MB</option><option>GB</option></select>`
    : `<input id="v" inputmode="numeric" autocomplete="off" aria-label="Dimensione"><select id="u" aria-label="Unità"><option>bit</option><option>byte</option></select>`;
  v.innerHTML = `<div class="sfida"><div class="sf-card aura">${CH ? `<div class="progress" aria-label="Esercizio ${CH.i + 1} di 10"><i style="width:${CH.i * 10}%"></i></div><p class="eyebrow">Sfida · ${CH.i + 1} di 10</p>` : `<p class="eyebrow">Uno alla volta</p>`}
    <p class="trace big">${e.trace}</p><div class="ask">${ask}</div><div class="fb" aria-live="polite"></div>
    <div class="row sf-foot"><a class="btn ghost" href="#sfida" data-leave>Esci</a><button class="btn" data-c="0">Controlla · non sono sicuro</button><button class="btn primary" data-c="1">Controlla · sono sicuro</button></div></div></div>`;
  $("#v").focus();
  const go = sure => {
    const ok = checkFinal(e, num($("#v").value), $("#u")?.value);
    if (ok === null) { $(".fb", v).innerHTML = `<p class="no">Scrivi un numero.</p>`; return; }
    stats.steps++; stats[(sure ? "sure" : "unsure") + (ok ? "Ok" : "No")]++; store.set("mdl-cal", stats);
    if (CH) CH.res.push({ e, ok, sure });
    const last = CH && CH.i >= 9;
    const cal = ok && !sure ? " Era giusto anche se non eri sicuro." : !ok && sure ? " Eri sicuro: vale la pena capire dove si inceppa." : "";
    $(".fb", v).innerHTML = `<div class="${ok ? "ok" : "bad"}"><b>${ok ? "Giusto." : "Non è giusto."}</b>${cal}</div>`;
    $(".sf-foot", v).innerHTML = `${ok ? "" : `<button class="btn" id="redo">Rifallo passo passo</button>`}<button class="btn primary" id="nx">${CH ? (last ? "Vedi il punteggio" : "Avanti") : "Un altro"}</button>`;
    $("#redo")?.addEventListener("click", () => { openRun(e, "Rifallo passo passo", {}); history.replaceState(null, "", "#nuovo"); });
    $("#nx").onclick = () => { if (CH) { CH.i++; if (CH.i >= 10) return endChallenge(); } challenge(); };
    aura($("#nx")); $("#nx").focus();
  };
  $$("[data-c]", v).forEach(b => b.onclick = () => go(b.dataset.c === "1"));
  $("#v").onkeydown = ev => { if (ev.key === "Enter") { aura($(".sf-foot", v)); $("[data-c='1']", v).focus(); } };
}
function endChallenge() {
  const r = CH.res, ok = r.filter(x => x.ok).length, calOk = r.filter(x => x.ok === x.sure).length;
  const v = $("#v-sfida");
  v.innerHTML = `<div class="sfida"><div class="sf-card"><p class="eyebrow">Sfida finita</p><div class="score">${ok}<small>/10</small></div>
    <p class="lead center">La tua sicurezza era giusta ${calOk} volte su 10. ${calOk >= 8 ? "Sai bene cosa sai e cosa no." : "Spesso eri sicuro quando sbagliavi o insicuro quando avevi ragione: è il prossimo punto su cui lavorare."}</p>
    <ul class="res-list">${r.map((x, i) => `<li class="${x.ok ? "r-ok" : "r-no"}"><span>${i + 1}. Tipo ${x.e.type} · ${x.ok ? "giusto" : "sbagliato"}${x.sure ? " · eri sicuro" : ""}</span>${x.ok ? "" : `<button class="btn sm" data-redo="${i}">Rifallo</button>`}</li>`).join("")}</ul>
    <div class="row"><button class="btn primary aura" id="again">Nuova sfida</button></div></div></div>`;
  const res = r; CH = null;
  $$("[data-redo]", v).forEach(b => b.onclick = () => { openRun(res[+b.dataset.redo].e, "Rifallo passo passo", {}); history.replaceState(null, "", "#nuovo"); });
  $("#again").onclick = () => { CH = { i: 0, res: [] }; challenge(); };
}

/* ================= corso ================= */
const MODS = ["Bit e byte", "Le locazioni", "Il bus degli indirizzi", "Potenze e unità", "La formula", "Prodotto e quoziente", "I tre tipi di esercizio"];
const TERMS = [
  [1, "bit", "la cifra più piccola: vale 0 oppure 1"], [1, "byte", "gruppo di 8 bit"],
  [2, "locazione di memoria", "una cella della memoria; tutte contengono lo stesso numero di bit"], [2, "dimensione della locazione", "quanti bit (o byte) contiene una locazione"],
  [2, "indirizzo", "il numero che identifica una locazione"], [2, "capacità della memoria", "quanti byte contiene tutta la memoria (memoria indirizzabile)"],
  [3, "bus degli indirizzi", "le linee su cui il processore manda l'indirizzo, un bit per linea"], [3, "bit del bus", "lunghezza dell'indirizzo: con n bit si raggiungono 2ⁿ locazioni"],
  [4, "potenza", "2⁵ = 2 × 2 × 2 × 2 × 2"], [4, "base ed esponente", "in 2⁵ la base è 2, l'esponente è 5"], [4, "KB, MB, GB", "2¹⁰, 2²⁰, 2³⁰ byte"],
  [5, "formula della capacità", "capacità = numero di locazioni × dimensione della locazione"],
  [6, "prodotto di potenze", "stessa base: si sommano gli esponenti"], [6, "quoziente di potenze", "stessa base: si sottraggono gli esponenti"],
];
const S = (m, h, anim, t) => ({ k: "slide", m, h, anim, t });
const F = (m, q, opts, ans, exp) => ({ k: "flash", m, q, opts, ans, exp });
const W = (m, pairs) => ({ k: "words", m, pairs });
const COURSE = [
  S(1, "Il bit", () => A.lamps(), `Un computer memorizza tutto con interruttori microscopici che possono essere solo <b>spenti</b> o <b>accesi</b>. Spento vale 0, acceso vale 1. Ognuno di questi interruttori è un <b>bit</b>.`),
  S(1, "Il byte", () => A.bits(16), `I bit si usano a gruppi da 8. Un gruppo di 8 bit si chiama <b>byte</b>.<div class="key">da bit a byte <b>÷ 8</b> &nbsp;·&nbsp; da byte a bit <b>× 8</b></div>`),
  S(1, "B o b?", () => A.bB(), `Nelle sigle la <b>B</b> maiuscola è il byte, la <b>b</b> minuscola è il bit. Le memorie (KB, MB, GB) si misurano in byte.`),
  W(1, [["interruttore acceso/spento", "bit"], ["gruppo di 8 bit", "byte"]]),
  F(1, "Un “interruttore” che vale 0 o 1 si chiama...", ["bit", "byte", "indirizzo"], 0, "Il bit è la cifra binaria."),
  F(1, "64 bit sono...", ["8 byte", "64 byte", "512 byte"], 0, "64 ÷ 8 = 8 byte."),
  S(2, "Una memoria a cassetti", () => A.drawers(), `La memoria centrale è divisa in tante celle tutte uguali, come i cassetti di una cassettiera. Il nome corretto di un “cassetto” è <b>locazione di memoria</b>.`),
  S(2, "La dimensione della locazione", () => A.zoom(16), `Ogni locazione contiene lo stesso numero di bit: è la <b>dimensione della locazione</b>. “Locazioni di 16 bit” vuol dire che ogni locazione ne contiene 16.`),
  S(2, "L'indirizzo", () => A.address(), `Ogni locazione ha un numero che la identifica: il suo <b>indirizzo</b>. Il processore usa l'indirizzo per scegliere quale locazione leggere o scrivere.`),
  S(2, "La capacità", () => A.fill(), `Tutte le locazioni insieme formano la <b>capacità della memoria</b>, detta anche memoria indirizzabile. Si misura in byte.`),
  W(2, [["cassetto", "locazione di memoria"], ["quanto è grande un cassetto", "dimensione della locazione"], ["numero del cassetto", "indirizzo"], ["tutti i cassetti insieme", "capacità della memoria"]]),
  F(2, "Il nome corretto del “cassetto” è...", ["locazione di memoria", "bus", "byte"], 0, "Locazione di memoria."),
  F(2, "Il numero che identifica una locazione è...", ["l'indirizzo", "la dimensione", "la capacità"], 0, "L'indirizzo."),
  F(2, "“Locazioni di memoria di 32 bit” indica...", ["la dimensione di ogni locazione", "il numero di locazioni", "la capacità"], 0, "È quanto contiene ogni singola locazione."),
  S(3, "Il bus degli indirizzi", () => A.bus(), `L'indirizzo viaggia dal processore alla memoria su un insieme di linee elettriche: il <b>bus degli indirizzi</b>. Ogni linea porta un bit: un bus “di 3 bit” ha 3 linee.`),
  { k: "demo", m: 3, h: "Provalo tu" },
  S(3, "Ogni bit raddoppia", () => A.doubling(5), `Ogni bit in più nel bus raddoppia gli indirizzi possibili. Con un bus di <b>n</b> bit si scrivono <b>2ⁿ</b> indirizzi, quindi si raggiungono <b>2ⁿ locazioni</b>.`),
  S(3, "La trappola", () => A.trap(), `Un bus di 4 bit non raggiunge 4 locazioni, ma 2⁴ = 16. Il numero di bit del bus è l'<b>esponente</b> del numero di locazioni.`),
  W(3, [["le linee", "bus degli indirizzi"], ["quante linee", "bit del bus"]]),
  F(3, "Le linee su cui viaggia l'indirizzo formano...", ["il bus degli indirizzi", "la locazione", "il byte"], 0, "Il bus degli indirizzi."),
  F(3, "Bus degli indirizzi di 4 bit: quante locazioni?", ["16", "4", "8"], 0, "2⁴ = 16."),
  F(3, `Locazioni: ${p(12)}. Il bus degli indirizzi è di...`, ["12 bit", "4096 bit", "24 bit"], 0, "L'esponente è il numero di bit del bus."),
  S(4, "Le potenze di 2", () => A.bars(), `2⁵ vuol dire 2 × 2 × 2 × 2 × 2 = 32. Il 2 è la <b>base</b>, il 5 è l'<b>esponente</b>. A ogni +1 dell'esponente il valore raddoppia.`),
  S(4, "KB, MB, GB", () => A.chain([`1 KB = ${p(10)} byte`, `1 MB = ${p(20)} byte`, `<b>1 GB = ${p(30)} byte</b>`], "Ogni unità è 2¹⁰ volte la precedente."), `Le unità della memoria sono potenze di 2. Per ricordarle: <b>10, 20, 30</b>.`),
  S(4, "La capacità come potenza", () => A.chain(["4 MB", `4 × ${p(20)}`, `${p(2)} × ${p(20)}`, `<b>${p(22)} byte</b>`], "Numero e unità diventano potenze di 2."), `Si scrive come potenza di 2 sia il numero sia l'unità, poi si sommano gli esponenti: 4 MB = 2² × 2²⁰ = 2²² byte.`),
  W(4, [["2 moltiplicato per sé stesso", "potenza"], ["il 2", "base"], ["il numero in alto", "esponente"]]),
  F(4, `In ${p(5)} il 5 è...`, ["l'esponente", "la base", "la capacità"], 0, "Base 2, esponente 5."),
  F(4, "1 MB è...", [`${p(20)} byte`, `${p(10)} byte`, "1000 bit"], 0, "10, 20, 30."),
  F(4, `Quanto fa ${p(9)}?`, ["512", "18", "256"], 0, `${p(8)} = 256, quindi ${p(9)} = 512.`),
  S(5, "La formula", () => A.fill(), `<div class="key"><b>capacità = numero di locazioni × dimensione della locazione</b></div>Esempio: 8 locazioni da 2 byte danno 16 byte.`),
  S(5, "Girata in tre modi", () => A.formula3(), `Se conosci due valori trovi il terzo: manca la capacità, moltiplichi. Manca la dimensione: capacità ÷ locazioni. Mancano le locazioni: capacità ÷ dimensione.`),
  S(5, "Prima tutto in byte", () => A.chain(["16 bit", "÷ 8", "2 byte", `<b>${p(1)} byte</b>`], "Bit in byte, poi potenza di 2."), `La dimensione della locazione di solito è data in bit, la capacità in byte. Prima di usare la formula si porta tutto in <b>byte</b>.`),
  F(5, "La formula corretta è...", ["capacità = numero di locazioni × dimensione della locazione", "capacità = bit del bus × dimensione della locazione", "capacità = numero di locazioni + dimensione"], 0, "Locazioni, cioè 2 elevato ai bit del bus."),
  F(5, "16 locazioni da 4 byte: capacità?", ["64 byte", "20 byte", "4 byte"], 0, "16 × 4 = 64 byte."),
  S(6, "Prodotto e quoziente", () => A.powers(), `Con la stessa base: nel <b>prodotto</b> di potenze si sommano gli esponenti (2³ × 2² = 2⁵), nel <b>quoziente</b> si sottraggono (2⁵ ÷ 2² = 2³).`),
  S(6, "Tornare a KB, MB, GB", () => A.chain([`${p(23)} byte`, `${p(3)} × ${p(20)}`, "8 × 1 MB", "<b>8 MB</b>"], "Si stacca la parte dell'unità."), `Per tradurre 2²³ byte si stacca 20 dall'esponente: 2²³ = 2³ × 2²⁰ = 8 MB. Si sceglie l'unità più grande possibile.`),
  W(6, [["esponenti sommati", "prodotto di potenze"], ["esponenti sottratti", "quoziente di potenze"]]),
  F(6, `${p(7)} × ${p(3)} = ?`, [p(10), p(21), p(4)], 0, "Prodotto: 7 + 3."),
  F(6, `${p(20)} ÷ ${p(4)} = ?`, [p(16), p(5), p(24)], 0, "Quoziente: 20 - 4."),
  F(6, `${p(23)} byte sono...`, ["8 MB", "23 MB", "3 GB"], 0, "2³ × 2²⁰ = 8 MB."),
  S(7, "Tre tipi di esercizio", () => A.types(), `Ogni esercizio dà due valori della formula e chiede il terzo. <b>Tipo A</b>: i bit del bus. <b>Tipo B</b>: la capacità. <b>Tipo C</b>: la dimensione della locazione.`),
  S(7, "Il metodo", () => A.method(["Leggo la traccia e trovo i dati.", "Capisco cosa devo trovare.", "Porto tutto in byte e in potenze di 2.", "Uso la formula: sommo o sottraggo gli esponenti.", "Traduco il risultato e verifico."]), `Negli esercizi farai questi passi uno alla volta.`),
  F(7, "“Qual è la capacità complessiva della memoria indirizzabile?” chiede...", ["la capacità", "la dimensione della locazione", "i bit del bus"], 0, "Tipo B."),
  F(7, "“Quanti bit contiene ogni singola locazione?” chiede...", ["la dimensione della locazione", "la capacità", "i bit del bus"], 0, "Tipo C."),
  { k: "end", m: 7 },
];
let cur = Math.min(store.get("mdl-c", 0), COURSE.length - 1), reached = Math.max(store.get("mdl-creach", 0), cur);
function renderCourse() {
  const s = COURSE[cur], v = $("#v-corso");
  const segs = MODS.map((t, i) => {
    const idx = COURSE.filter(x => x.m === i + 1), first = COURSE.indexOf(idx[0]), last = COURSE.indexOf(idx[idx.length - 1]);
    const frac = cur > last ? 1 : cur < first ? 0 : (cur - first + 1) / (last - first + 1);
    return `<button class="seg-m${s.m === i + 1 ? " on" : ""}" data-go="${first}" ${first > reached ? "disabled" : ""} aria-label="Modulo ${i + 1}: ${t}"><i style="--f:${frac}"></i></button>`;
  }).join("");
  let stage = "", body = "", foot = "";
  const back = cur > 0 ? `<button class="btn ghost" id="bk">Indietro</button>` : "<span></span>";
  if (s.k === "slide") {
    stage = s.anim(); body = `<p class="eyebrow">Modulo ${s.m} · ${MODS[s.m - 1]}</p><h2>${s.h}</h2><div class="lead">${s.t}</div>`;
    foot = `${back}<button class="btn primary" id="nx">Avanti</button>`;
  } else if (s.k === "words") {
    stage = A.words(s.pairs);
    body = `<p class="eyebrow">Modulo ${s.m} · Parole nuove</p><h2>I nomi corretti</h2><dl class="gl">${TERMS.filter(t => t[0] === s.m).map(([, w, d]) => `<div><dt>${w}</dt><dd>${d}</dd></div>`).join("")}</dl>`;
    foot = `${back}<button class="btn primary" id="nx">Avanti</button>`;
  } else if (s.k === "flash") {
    stage = `<div class="flash-st">${ICON.bolt}<span>Domanda flash</span></div>`;
    body = `<p class="eyebrow">Modulo ${s.m} · Domanda flash</p><h2 id="fq">${s.q}</h2><div class="opts" role="group" aria-labelledby="fq">${shuffle(s.opts.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;
    foot = `${back}<button class="btn primary" id="nx" disabled>Avanti</button>`;
  } else if (s.k === "demo") {
    stage = `<div class="mini-drawers" id="mini-drawers"></div>`;
    body = `<p class="eyebrow">Modulo 3 · Prova</p><h2>Provalo tu</h2><p class="lead">Tocca i bit per cambiare l'indirizzo. Poi aggiungi un bit al bus e guarda le locazioni.</p>
      <div class="seg" role="group" aria-label="Bit del bus"><span>Bit del bus:</span>${[1, 2, 3, 4].map(n => `<button data-n="${n}" class="${n === 3 ? "on" : ""}">${n}</button>`).join("")}</div>
      <div class="wires" id="wires"></div><p class="demo-out" id="demo-out" aria-live="polite"></p>`;
    foot = `${back}<button class="btn primary" id="nx">Avanti</button>`;
  } else {
    stage = A.types();
    body = `<p class="eyebrow">Fine del corso</p><h2>Ora conosci i termini giusti</h2><p class="lead">Li trovi sempre nel Glossario, in alto. Adesso si passa agli esercizi.</p>
      <p><a href="./dispensa.pdf" download class="dl">Scarica la dispensa PDF</a></p>`;
    foot = `${back}<a class="btn primary" id="nx" href="#esercizi">Vai agli esercizi</a>`;
  }
  v.innerHTML = `<div class="course-top"><div class="mods" role="group" aria-label="Moduli">${segs}</div><span class="mod-t">Modulo ${s.m} di 7</span></div>
    <div class="split"><div class="stagebox">${stage}</div><div class="panel"><div class="panel-body" id="cb" tabindex="-1">${body}</div><div class="panel-foot">${foot}</div></div></div>`;
  $("#bk", v)?.addEventListener("click", () => goC(cur - 1));
  const nx = $("#nx", v);
  if (s.k !== "end") nx.onclick = () => goC(cur + 1); else nx.onclick = () => store.set("mdl-cdone", true);
  if (s.k === "flash") {
    aura($(".opts", v));
    let wrong = 0;
    $$(".opt", v).forEach(b => b.onclick = () => {
      if (+b.dataset.i === s.ans) {
        b.classList.add("right"); $$(".opt", v).forEach(x => x.disabled = true);
        $(".fb", v).innerHTML = `<p class="good">${wrong ? "Ecco." : "Esatto."} ${s.exp}</p>`; nx.disabled = false; aura(nx); nx.focus();
      } else { wrong++; b.classList.add("wrong"); b.disabled = true; $(".fb", v).innerHTML = `<p class="no">No, riprova.</p>`; }
    });
    $(".opt", v).focus({ preventScroll: true });
  } else { aura(nx); nx.focus({ preventScroll: true }); }
  if (s.k === "demo") initBusDemo();
}
function goC(i) {
  cur = Math.max(0, Math.min(i, COURSE.length - 1)); reached = Math.max(reached, cur);
  store.set("mdl-c", cur); store.set("mdl-creach", reached);
  if (COURSE[cur].k === "end") store.set("mdl-cdone", true);
  renderCourse(); renderGloss();
}
function initBusDemo() {
  let n = 3, v = [1, 0, 1];
  const render = () => {
    v = v.slice(0, n); while (v.length < n) v.push(0);
    $("#wires").innerHTML = v.map((b, i) => `<button class="sw ${b ? "one" : ""}" data-i="${i}" aria-label="Bit ${i + 1}, vale ${b}">${b}</button>`).join("");
    const a = parseInt(v.join(""), 2);
    $("#mini-drawers").innerHTML = Array.from({ length: 2 ** n }, (_, i) => `<div class="md ${i === a ? "on" : ""}"><b>${i}</b>${i.toString(2).padStart(n, "0")}</div>`).join("");
    $("#demo-out").innerHTML = `Indirizzo ${v.join("")} → locazione ${a}. Con ${n} bit: ${2 ** n} locazioni (${p(n)}).`;
  };
  $("#v-corso").onclick = ev => {
    const w = ev.target.closest(".sw"), s = ev.target.closest(".seg button");
    if (w) { v[+w.dataset.i] ^= 1; render(); }
    if (s) { n = +s.dataset.n; $$(".seg button").forEach(b => b.classList.toggle("on", b === s)); render(); }
  };
  render();
}
function renderGloss() {
  const m = store.get("mdl-cdone", false) ? 7 : COURSE[Math.min(reached, COURSE.length - 1)].m - (COURSE[reached].k === "words" || COURSE[reached].k === "flash" ? 0 : 1);
  const known = TERMS.filter(t => t[0] <= Math.max(m, 0));
  $("#gloss-body").innerHTML = known.length ? `<dl class="gl">${known.map(([, w, d]) => `<div><dt>${w}</dt><dd>${d}</dd></div>`).join("")}</dl>` : `<p>Il glossario si riempie mentre segui il corso.</p>`;
}

/* ================= navigazione ================= */
function showView(view) {
  $$(".view").forEach(v => { v.hidden = v.id !== "v-" + view; if (v.hidden) v.innerHTML = ""; });
  const tab = view === "run" ? "esercizi" : view;
  $$(".tabs a").forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.body.dataset.view = view;
}
function route() {
  clearTimeout(idleT); $$("dialog[open]").forEach(d => d.close());
  const h = location.hash.slice(1) || (store.get("mdl-cdone", false) ? "esercizi" : "corso");
  if (h.startsWith("es-")) { const n = +h.slice(3); if (n >= 1 && n <= 15) return openRun(ORIG[n - 1], `Esercizio ${n}`, { n }); }
  if (h === "nuovo") return openRun(generate(gType), "Esercizio nuovo", {});
  if (h === "sfida") { renderSfida(); return showView("sfida"); }
  if (h === "corso") { renderCourse(); return showView("corso"); }
  renderHome(); showView("esercizi");
}
document.addEventListener("click", ev => {
  const rp = ev.target.closest(".replay"); if (rp) { const s = rp.closest(".anim").querySelector(".stage"); s.replaceWith(s.cloneNode(true)); return; }
  const cl = ev.target.closest("[data-close]"); if (cl) { cl.closest("dialog").close(); return; }
  let c;
  if ((c = ev.target.closest("[data-go]")) && !c.disabled) goC(+c.dataset.go);
  if ((c = ev.target.closest("[data-g]"))) { gType = c.dataset.g; renderHome(); }
  if ((c = ev.target.closest("[data-s]"))) { sType = c.dataset.s; renderSfida(); }
  if (ev.target.closest("[data-leave]")) { ev.preventDefault(); renderSfida(); }
  if (ev.target.closest('a[href="#nuovo"]') && location.hash === "#nuovo") { ev.preventDefault(); route(); }
});
$$("dialog").forEach(d => {
  d.addEventListener("click", ev => { if (ev.target === d) d.close(); });
  d.addEventListener("close", () => { if (d.id === "example" && R && document.body.dataset.view === "run") ($("#v", PB()) || $(".opt:not(:disabled)", PB()) || $(".tok:not(.off)"))?.focus(); });
});
$("#open-gloss").onclick = () => { renderGloss(); $("#gloss").showModal(); };
document.addEventListener("keydown", ev => {
  if (document.body.dataset.view !== "corso" || $("dialog[open]") || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
  if (ev.key === "ArrowRight" && !$("#nx")?.disabled && COURSE[cur].k !== "end") goC(cur + 1);
  if (ev.key === "ArrowLeft" && cur > 0) goC(cur - 1);
});
window.addEventListener("hashchange", route); route(); renderGloss();
