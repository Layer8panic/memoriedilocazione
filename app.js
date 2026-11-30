"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const p = sp;
const L2 = n => Math.round(Math.log2(n));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pass = n => `<a href="#p-${n}">passaggio ${n}</a>`;
const UNIT = { byte: 0, KB: 10, MB: 20, GB: 30 };
const HELP_MS = 30000, MAX_TRIES = 3;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (_) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
};

/* ================= modello ================= */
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

// la traccia con i dati marcati (si evidenziano quando lo studente li trova)
const markTrace = t => t
  .replace(/(locazioni di memoria di )(\d+ bit)/, '$1<span class="dat" data-k="loc">$2</span>')
  .replace(/(memoria centrale di )(\d+ [KMG]B)/, '$1<span class="dat" data-k="mem">$2</span>')
  .replace(/(indirizzi di )(\d+ bit)/, '$1<span class="dat" data-k="addr">$2</span>')
  .replace(/([^.]*\?)$/, '<span class="dat q" data-k="q">$1</span>');

/* ================= i passi (nessun dato scritto nelle domande) ================= */
const WHAT = { A: "quanti bit ha il bus degli indirizzi", B: "la capacità della memoria", C: "la dimensione di una locazione" };
function tasks(e) {
  const { type, locBits, locB, eb, addr, me, mem, M } = e;
  const T = {};
  T.type = { kind: "choice", t: "Cosa mi chiede?", find: "q",
    q: "Leggi la domanda finale della traccia, quella col punto interrogativo. Cosa devi trovare?",
    opts: ["Quanti bit ha il bus degli indirizzi", "La capacità della memoria (quanta memoria in tutto)", "La dimensione di una locazione"], ans: { A: 0, B: 1, C: 2 }[type],
    nudge: "Lascia stare i numeri e leggi solo l'ultima frase.",
    how: `L'ultima frase chiede ${WHAT[type]}. È un esercizio di <b>tipo ${type}</b> (${pass(7)}).`,
    exp: `Tipo ${type}: cerchi ${WHAT[type]}. Nella lavagna, la casella arancione è quella da trovare.` };
  T.findLoc = { kind: "num", t: "Trovo la dimensione della locazione", find: "loc", post: "bit", ans: locBits,
    q: "Cerca nella traccia: quanto è grande ogni locazione di memoria?",
    nudge: "Cerca le parole “locazioni di memoria di” e guarda il numero subito dopo.",
    how: `Nella traccia c'è scritto “locazioni di memoria di <b>${locBits} bit</b>”.`,
    exp: `Dimensione della locazione: ${locBits} bit.`, board: ["d", `${locBits} bit`, "da trasformare in byte"] };
  T.toByte = { kind: "num", t: "Porto la locazione in byte", post: "byte", ans: locB,
    q: "La capacità si misura in byte, la locazione è in bit. Quanti byte è grande la locazione?",
    nudge: `Quanti bit ci sono in un byte? Mettili in gruppi (${pass(1)}).`,
    how: `1 byte = 8 bit, quindi ${locBits} ÷ 8 = <b>${locB} byte</b>.`, anim: () => A.bits(locBits),
    exp: `${locBits} bit = ${locB} byte.`, board: ["d", `${locB} byte`, `${locBits} bit`] };
  T.byPow = { kind: "num", t: "Scrivo la locazione come potenza di 2", pre: true, post: "byte", ans: eb,
    q: "Scrivi la dimensione in byte come potenza di 2.",
    nudge: `Parti da 1 e raddoppia finché arrivi al numero: quanti raddoppi hai fatto? (${pass(4)})`,
    how: `${locB} = ${p(eb)}${eb === 0 ? ` (qualsiasi numero elevato a 0 fa 1)` : ""}.`, anim: () => A.doublesTo(locB),
    exp: `${locB} byte = ${p(eb)} byte.`, board: ["d", `${p(eb)} byte`, `${locB} byte = ${locBits} bit`] };
  T.findMem = { kind: "vu", t: "Trovo la capacità", find: "mem", units: ["KB", "MB", "GB"], ansExp: me, ansText: M,
    q: "Cerca nella traccia la capacità della memoria centrale (numero e unità).",
    nudge: "Cerca “memoria centrale di”: c'è un numero seguito da KB, MB o GB.",
    how: `Nella traccia c'è scritto “memoria centrale di <b>${M}</b>”.`, exp: `Capacità: ${M}.`, board: ["c", M, "da scrivere come potenza di 2"] };
  T.memPow = { kind: "num", t: "Scrivo la capacità come potenza di 2", pre: true, post: "byte", ans: me,
    q: "Scrivi la capacità in byte come potenza di 2.",
    nudge: `Spezzala in due: il numero davanti come potenza di 2, l'unità come potenza di 2 (KB = 10, MB = 20, GB = 30). Poi sommi gli esponenti (${pass(6)}).`,
    how: mem.r === 0 ? `${M} = ${p(mem.k)} = <b>${p(me)} byte</b>.` : `${M} = ${mem.val} × ${p(mem.k)} = ${p(mem.r)} × ${p(mem.k)} = ${p(mem.r + "+" + mem.k)} = <b>${p(me)} byte</b>.`,
    anim: () => A.chain(mem.r === 0 ? [M, `<b>${p(me)} byte</b>`] : [M, `${mem.val} × ${p(mem.k)}`, `${p(mem.r)} × ${p(mem.k)}`, `esponenti ${mem.r} + ${mem.k}`, `<b>${p(me)} byte</b>`],
      "Il numero diventa potenza di 2, l'unità pure, poi si sommano gli esponenti."),
    exp: `${M} = ${p(me)} byte.`, board: ["c", `${p(me)} byte`, M] };
  T.findAddr = { kind: "num", t: "Trovo i bit del bus", find: "addr", post: "bit", ans: addr,
    q: "Cerca nella traccia: di quanti bit è il bus degli indirizzi?",
    nudge: "Cerca la parola “indirizzi”: il numero di bit è subito dopo.",
    how: `Nella traccia c'è scritto “indirizzi di <b>${addr} bit</b>”.`, exp: `Bus degli indirizzi: ${addr} bit.`, board: ["n", `2<sup>?</sup>`, `bus da ${addr} bit`] };
  T.nLoc = { kind: "num", t: "Conto le locazioni indirizzabili", pre: true, post: "locazioni", ans: addr,
    q: "Quante locazioni si possono indirizzare con questo bus?",
    nudge: `Ogni bit in più nel bus raddoppia gli indirizzi possibili. Con 1 bit ${p(1)}, con 2 bit ${p(2)}... (${pass(3)})`,
    how: `Con un bus di ${addr} bit si scrivono ${p(addr)} indirizzi diversi: <b>${p(addr)} locazioni</b>.`, anim: () => A.doubling(addr),
    exp: `Numero di locazioni: ${p(addr)}.`, board: ["n", p(addr), `bus da ${addr} bit`] };
  const OP = {
    A: ["Hai la capacità e la dimensione di una locazione. Come trovi il numero di locazioni?",
      ["capacità ÷ dimensione della locazione", "capacità × dimensione della locazione", "dimensione della locazione ÷ capacità"]],
    B: ["Hai il numero di locazioni e la dimensione di una locazione. Come trovi la capacità?",
      ["numero di locazioni × dimensione della locazione", "bit del bus × dimensione della locazione", "numero di locazioni ÷ dimensione della locazione"]],
    C: ["Hai la capacità e il numero di locazioni. Come trovi la dimensione di una locazione?",
      ["capacità ÷ numero di locazioni", "capacità ÷ bit del bus", "capacità × numero di locazioni"]],
  }[type];
  const opts = shuffle(OP[1]);
  T.op = { kind: "choice", t: "Scelgo l'operazione", q: OP[0], opts, ans: opts.indexOf(OP[1][0]),
    nudge: `Ricorda la formula: capacità = numero di locazioni × dimensione della locazione (${pass(5)}). E occhio: le locazioni sono 2 elevato ai bit del bus, non i bit del bus.`,
    how: `Dalla formula capacità = numero di locazioni × dimensione, si ricava: <b>${OP[1][0]}</b>.`, anim: () => A.formula3(),
    exp: `Operazione: ${OP[1][0]}.` };
  const calc = {
    A: { q: "Fai il calcolo: quante locazioni ci sono?", post: "locazioni", ans: addr, op: "÷", a: me, b: eb, board: ["n", p(addr), "numero di locazioni"] },
    B: { q: "Fai il calcolo: qual è la capacità in byte?", post: "byte", ans: me, op: "×", a: addr, b: eb, board: ["c", `${p(me)} byte`, "da tradurre in KB, MB o GB"] },
    C: { q: "Fai il calcolo: quanto è grande una locazione?", post: "byte", ans: eb, op: "÷", a: me, b: addr, board: ["d", `${p(eb)} byte`, "da tradurre in bit"] },
  }[type];
  const sum = calc.op === "×";
  T.calc = { kind: "num", t: "Faccio il calcolo con le potenze", pre: true, post: calc.post, ans: calc.ans, q: calc.q,
    nudge: sum ? `Moltiplicare potenze di 2 vuol dire <b>sommare</b> gli esponenti (${pass(6)}).` : `Dividere potenze di 2 vuol dire <b>sottrarre</b> gli esponenti (${pass(6)}).`,
    how: `${p(calc.a)} ${calc.op} ${p(calc.b)} = ${p(calc.a + (sum ? "+" : "-") + calc.b)} = <b>${p(calc.ans)}</b>.`,
    anim: () => A.chain([`${p(calc.a)} ${calc.op} ${p(calc.b)}`, `esponenti ${calc.a} ${sum ? "+" : "-"} ${calc.b}`, `<b>${p(calc.ans)} ${calc.post}</b>`], sum ? "Nel prodotto di potenze gli esponenti si sommano." : "Nel quoziente di potenze gli esponenti si sottraggono."),
    exp: `${p(calc.a)} ${calc.op} ${p(calc.b)} = ${p(calc.ans)} ${calc.post}.`, board: calc.board };
  T.bus = { kind: "num", t: "Trovo i bit del bus", post: "bit", ans: addr,
    q: "Quanti bit deve avere il bus degli indirizzi per indirizzarle tutte?",
    nudge: `Con un bus di n bit si indirizzano ${p("n")} locazioni. Guarda l'esponente (${pass(3)}).`,
    how: `Le locazioni sono ${p(addr)}: servono <b>${addr} bit</b> di indirizzo.`, anim: () => A.wires(addr),
    exp: `Bus degli indirizzi: ${addr} bit.`, board: ["n", p(addr), `bus da ${addr} bit`] };
  T.unit = { kind: "vu", t: "Esprimo la capacità in KB, MB o GB", units: ["KB", "MB", "GB"], ansExp: me, ansText: M,
    q: "Scrivi la capacità con l'unità più comoda.",
    nudge: `Togli 30 (GB), 20 (MB) o 10 (KB) dall'esponente, scegliendo l'unità più grande possibile. Quello che resta, come potenza di 2, è il numero davanti (${pass(4)}).`,
    how: mem.r === 0 ? `${p(me)} byte = <b>1 ${mem.unit}</b>.` : `${p(me)} = ${p(mem.r)} × ${p(mem.k)} = ${mem.val} × 1 ${mem.unit} = <b>${M}</b>.`,
    anim: () => A.chain(mem.r === 0 ? [`${p(me)} byte`, `<b>1 ${mem.unit}</b>`] : [`${p(me)} byte`, `${p(mem.r)} × ${p(mem.k)}`, `${mem.val} × 1 ${mem.unit}`, `<b>${M}</b>`], "Si stacca dall'esponente la parte dell'unità."),
    exp: `Capacità: ${M}.`, board: ["c", M, `${p(me)} byte`] };
  T.bytes = { kind: "num", t: "Leggo la potenza", post: "byte", ans: locB, q: "Quanti byte sono, scritti come numero normale?",
    nudge: `Parti da 1 e raddoppia tante volte quanto dice l'esponente (${pass(4)}).`, how: `${p(eb)} = <b>${locB}</b>.`, anim: () => A.doublesTo(locB),
    exp: `${p(eb)} byte = ${locB} byte.`, board: ["d", `${locB} byte`, "da tradurre in bit"] };
  T.bits = { kind: "num", t: "Porto la locazione in bit", post: "bit", ans: locBits, q: "E in bit, quanto è grande una locazione?",
    nudge: `Ogni byte contiene 8 bit (${pass(1)}).`, how: `${locB} × 8 = <b>${locBits} bit</b>.`, anim: () => A.bits(locBits, true),
    exp: `Dimensione della locazione: ${locBits} bit.`, board: ["d", `${locBits} bit`, `${locB} byte`] };
  return { A: [T.type, T.findLoc, T.toByte, T.byPow, T.findMem, T.memPow, T.op, T.calc, T.bus],
    B: [T.type, T.findLoc, T.toByte, T.byPow, T.findAddr, T.nLoc, T.op, T.calc, T.unit],
    C: [T.type, T.findMem, T.memPow, T.findAddr, T.nLoc, T.op, T.calc, T.bytes, T.bits] }[type];
}
const METHOD = {
  A: ["Leggo la domanda: cerco i bit del bus.", "Dimensione della locazione: da bit a byte (÷ 8), poi potenza di 2.", "Capacità come potenza di 2: numero × unità, sommo gli esponenti.",
    "Numero di locazioni = capacità ÷ dimensione: sottraggo gli esponenti.", "L'esponente del numero di locazioni è il numero di bit del bus."],
  B: ["Leggo la domanda: cerco la capacità.", "Dimensione della locazione: da bit a byte (÷ 8), poi potenza di 2.", "Numero di locazioni = 2 elevato ai bit del bus.",
    "Capacità = numero di locazioni × dimensione: sommo gli esponenti.", "Traduco: tolgo 30 (GB), 20 (MB) o 10 (KB) dall'esponente."],
  C: ["Leggo la domanda: cerco la dimensione di una locazione.", "Capacità come potenza di 2: numero × unità, sommo gli esponenti.", "Numero di locazioni = 2 elevato ai bit del bus.",
    "Dimensione = capacità ÷ numero di locazioni: sottraggo gli esponenti.", "Leggo la potenza in byte e moltiplico per 8 per avere i bit."],
};
const result = e => ({ A: `Il bus degli indirizzi è di ${e.addr} bit.`, B: `La capacità è di ${e.M} (${p(e.me)} byte).`, C: `Ogni locazione è di ${e.locB} byte, cioè ${e.locBits} bit.` }[e.type]);
const check = e => e.type === "B" ? `${p(e.me)} byte ÷ ${p(e.eb)} byte = ${p(e.addr)} locazioni, proprio quelle di un bus da ${e.addr} bit.` : `${p(e.addr)} locazioni × ${p(e.eb)} byte = ${p(e.me)} byte = ${e.M}, come nella traccia.`;
const num = s => { const t = String(s).trim().replace(",", "."); return t === "" ? NaN : Number(t); };
const vuOk = (v, u, ex) => { const l = Math.log2(v); return v > 0 && Number.isInteger(l) && l + UNIT[u] === ex; };
function checkFinal(e, v, u) {
  if (isNaN(v) || v <= 0) return null;
  if (e.type === "A") return v === e.addr;
  if (e.type === "B") return vuOk(v, u, e.me);
  return (u === "byte" ? v * 8 : v) === e.locBits;
}

/* ================= runner: lo studente svolge l'esercizio ================= */
const BOARD = [["n", "Numero di locazioni"], ["d", "Dimensione di una locazione"], ["c", "Capacità della memoria"]];
const UNK = { A: "n", B: "c", C: "d" };
let runTimer = 0;
function inputHTML(t) {
  if (t.kind === "choice") return `<div class="opts" role="group" aria-label="Scegli una risposta">${t.opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>`;
  if (t.kind === "vu") return `<div class="ask"><input id="v" inputmode="numeric" autocomplete="off" aria-label="Numero"><select id="u" aria-label="Unità">${t.units.map(u => `<option>${u}</option>`).join("")}</select><button class="btn primary" id="ck">Controlla</button></div>`;
  return `<div class="ask">${t.pre ? `<span class="pre" aria-hidden="true">2^</span>` : ""}<input id="v" inputmode="numeric" autocomplete="off" aria-label="${t.pre ? "Esponente" : "Risposta"}"><span>${t.post}</span><button class="btn primary" id="ck">Controlla</button></div>`;
}
function openRun(e, title, onDone, endExtra = "") {
  clearTimeout(runTimer);
  const v = $("#v-run"), ts = tasks(e), n = ts.length;
  v._ts = ts;
  v.innerHTML = `<div class="runner">
    <aside class="side"><div class="sticky">
      <div class="trace-card"><button class="trace-t" aria-expanded="true"><span>La traccia</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
      <p class="trace">${markTrace(e.trace)}</p></div>
      <div class="board" aria-label="Lavagna">${BOARD.map(([k, l]) => `<div class="bx" data-b="${k}"><small>${l}</small><b>?</b><em></em></div>`).join("")}</div>
      <div class="steps-bar" aria-hidden="true">${ts.map(() => "<i></i>").join("")}</div>
    </div></aside>
    <div class="main-col"><div class="run-head"><a class="btn ghost sm" href="#esercizi">← Esercizi</a><h2>${title}</h2><span class="tag ${e.type}" hidden id="tt">Tipo ${e.type}</span></div>
    <ol class="tasks"></ol><div class="endzone"></div></div></div>`;
  const ol = $(".tasks", v);
  let i = 0, tries = 0, clean = true, helped = false;
  const setBoard = ([k, main, sub]) => {
    const bx = $(`.bx[data-b="${k}"]`, v);
    $("b", bx).innerHTML = main; $("em", bx).innerHTML = sub;
    bx.classList.remove("flash-in"); void bx.offsetWidth; bx.classList.add("flash-in", "set");
  };
  const showHow = li => {
    if (helped) return;
    helped = true; clean = false; clearTimeout(runTimer);
    const t = ts[i];
    if (t.find) $(`.dat[data-k="${t.find}"]`, v)?.classList.add("found", "hint-dat");
    $(".howbox", li).innerHTML = `<div class="how"><b>Ecco come si fa questo passo</b><p>${t.how}</p>${t.anim ? t.anim() : ""}<p class="small">${t.kind === "choice" ? "Ora scegli la risposta giusta." : "Ora scrivi tu il risultato per andare avanti."}</p></div>`;
    $(".timer", li)?.remove();
  };
  const done = () => {
    clearTimeout(runTimer);
    const t = ts[i], li = $(".task.active", ol);
    if (t.find) $(`.dat[data-k="${t.find}"]`, v)?.classList.add("found");
    if (t.board) setBoard(t.board);
    if (i === 0) { $(`.bx[data-b="${UNK[e.type]}"]`, v).classList.add("unk"); $("#tt").hidden = false; }
    $$(".steps-bar i", v)[i].classList.add("ok");
    li.classList.replace("active", "done");
    li.innerHTML = `<span class="tn">${i + 1}/${n}</span><h4>${t.t}</h4><p class="ans"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg><span>${t.exp}</span></p>${t.anim ? t.anim() : ""}`;
    i++; tries = 0; helped = false;
    if (i < n) { ol.insertAdjacentHTML("beforeend", `<li class="task active" tabindex="-1"></li>`); bind(); }
    else finish();
  };
  const finish = () => {
    const u = $(`.bx[data-b="${UNK[e.type]}"]`, v); u.classList.replace("unk", "sol");
    const ez = $(".endzone", v);
    ez.innerHTML = `<div class="ok result"><svg class="tick-draw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>${result(e)}</div>
      <p><b>Controllo</b> (si fa sempre, al contrario): ${check(e)}</p>
      <div class="method"><h3>Il ragionamento da rifare a mente</h3>${A.method(METHOD[e.type])}
      <p class="small">${clean ? "Tutto da solo, senza aiuti." : "Ti è servito un aiuto: rifallo più tardi, solo con questi 5 punti in testa."}</p></div>${endExtra}`;
    ez.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    onDone && onDone(clean, ez);
  };
  const bind = () => {
    const t = ts[i], li = $(".task.active", ol);
    li.innerHTML = `<span class="tn">${i + 1}/${n}</span><h4>${t.t}</h4><p class="q">${t.q}</p>${inputHTML(t)}
      <div class="fb" aria-live="polite"></div><div class="howbox"></div><div class="timer" aria-hidden="true"><i></i></div>`;
    const fb = $(".fb", li);
    runTimer = setTimeout(() => { if (li.isConnected && li.classList.contains("active")) showHow(li); }, HELP_MS);
    const wrong = () => {
      tries++;
      if (tries >= MAX_TRIES) { fb.innerHTML = `<p class="no">Non è così.</p>`; showHow(li); return; }
      fb.innerHTML = `<p class="no">Non è così. ${tries === 1 ? "Riprova." : ""}</p>${tries >= 2 || t.kind === "choice" ? `<p class="hint">${t.nudge}</p>` : ""}`;
      li.classList.remove("shake"); void li.offsetWidth; li.classList.add("shake");
    };
    if (t.kind === "choice") {
      $$(".opt", li).forEach(b => b.onclick = () => {
        if (+b.dataset.i === t.ans) { b.classList.add("right"); $$(".opt", li).forEach(x => x.disabled = true); setTimeout(done, 500); }
        else { b.classList.add("wrong"); b.disabled = true; wrong(); if (t.opts.length - $$(".opt.wrong", li).length === 1) showHow(li); }
      });
    } else {
      const go = () => {
        const x = num($("#v", li).value);
        if (isNaN(x)) { fb.innerHTML = `<p class="no">Scrivi un numero.</p>`; $("#v", li).focus(); return; }
        const ok = t.kind === "vu" ? vuOk(x, $("#u", li).value, t.ansExp) : x === t.ans;
        if (ok) done(); else { wrong(); $("#v", li).select(); }
      };
      $("#ck", li).onclick = go; $("#v", li).onkeydown = ev => { if (ev.key === "Enter") go(); };
    }
    if (i > 0) li.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
    setTimeout(() => ($("#v", li) || $(".opt", li))?.focus({ preventScroll: true }), 50);
  };
  $(".trace-t", v).onclick = ev => { const b = ev.currentTarget, open = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !open); $(".trace", v).hidden = open; };
  ol.insertAdjacentHTML("beforeend", `<li class="task active" tabindex="-1"></li>`); bind();
  showView("run"); window.scrollTo(0, 0);
}

/* ================= esercizi (home) ================= */
let filt = "all", exState = store.get("mdl-ex", {}), gType = "mix", sType = "mix", lastTrace = "";
let stats = Object.assign({ done: 0, ok: 0, streak: 0, best: 0 }, store.get("mdl-stats", {}));
function renderHome() {
  const doneN = ORIG.filter(e => exState[e.n]).length, next = ORIG.find(e => !exState[e.n]);
  $("#continue").textContent = next ? (doneN ? `Continua con l'esercizio ${next.n}` : "Inizia dall'esercizio 1") : "Rifai l'esercizio 1";
  $("#continue").onclick = () => { location.hash = "es-" + (next ? next.n : 1); };
  $("#meter").style.width = `${doneN / 15 * 100}%`;
  $("#meter-txt").textContent = `${doneN} esercizi su 15 fatti${doneN ? `, ${ORIG.filter(e => exState[e.n] === "ok").length} senza aiuti` : ""}.`;
  $("#tip-percorso").hidden = store.get("mdl-reach", 0) >= PASS.length;
  $("#ex-list").innerHTML = ORIG.filter(e => filt === "all" || e.type === filt).map(e => {
    const s = exState[e.n];
    return `<a class="ex-item ${s || ""}" href="#es-${e.n}"><span class="h"><strong>Esercizio ${e.n}</strong><span class="tag ${e.type}">Tipo ${e.type}</span></span><p>${e.trace}</p>
      <span class="st-l">${s === "ok" ? "Fatto senza aiuti" : s === "help" ? "Fatto con un aiuto: riprovalo" : "Da fare"}</span></a>`;
  }).join("");
  renderStats();
}
function renderStats() {
  $("#stats").innerHTML = [["Fatti", stats.done], ["Senza aiuti", stats.ok], ["Serie", stats.streak], ["Record", stats.best]]
    .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}
function record(good) {
  stats.done++; if (good) { stats.ok++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
  store.set("mdl-stats", stats);
}
function generate(type) {
  const t = type === "mix" ? pick(["A", "B", "C"]) : type;
  let e;
  do { const loc = pick([8, 16, 32, 64, 128]), eb = L2(loc / 8); e = mk(t, loc, ri(Math.max(8, 10 - eb), Math.min(34, 39 - eb))); } while (e.trace === lastTrace);
  lastTrace = e.trace; return e;
}
function runScheda(n) {
  const e = ORIG[n - 1];
  openRun(e, `Esercizio ${n}`, (clean, ez) => {
    exState[n] = clean ? "ok" : (exState[n] === "ok" ? "ok" : "help"); store.set("mdl-ex", exState);
  }, `<div class="row end-nav"><a class="btn" href="#es-${n}" data-redo>Rifallo da capo</a>${n < 15 ? `<a class="btn primary" href="#es-${n + 1}">Esercizio ${n + 1} →</a>` : `<a class="btn primary" href="#sfida">Mettiti alla prova nella sfida</a>`}</div>`);
}
function runNew() {
  const e = generate(gType);
  openRun(e, "Esercizio nuovo", clean => { record(clean); $("#again-new").onclick = runNew; },
    `<div class="row end-nav"><button class="btn primary" id="again-new">Un altro esercizio nuovo</button><a class="btn" href="#esercizi">Torna agli esercizi</a></div>`);
  history.replaceState(null, "", "#nuovo");
}

/* ================= sfida ================= */
let CH = null, free = false;
function finalAsk(e) {
  if (e.type === "A") return `<label for="v">Bus degli indirizzi:</label><input id="v" inputmode="numeric" autocomplete="off"><span>bit</span>`;
  if (e.type === "B") return `<label for="v">Capacità:</label><input id="v" inputmode="numeric" autocomplete="off"><select id="u" aria-label="Unità"><option>byte</option><option>KB</option><option>MB</option><option>GB</option></select>`;
  return `<label for="v">Dimensione della locazione:</label><input id="v" inputmode="numeric" autocomplete="off"><select id="u" aria-label="Unità"><option>bit</option><option>byte</option></select>`;
}
function newChallenge() {
  const e = generate(sType), box = $("#practice");
  box.innerHTML = `<div class="card run">${CH ? `<div class="progress"><i style="width:${CH.i * 10}%"></i></div><p class="kicker">Sfida · ${CH.i + 1} di 10</p>` : `<p class="kicker">Allenamento libero</p>`}
    <div class="trace big-trace">${e.trace}</div><p class="small">Fai i conti sul foglio e scrivi solo il risultato.</p>
    <div class="ask">${finalAsk(e)}<button class="btn primary" id="ck">Controlla</button></div><div class="fb" aria-live="polite"></div></div>`;
  const go = () => {
    const v = num($("#v").value), good = checkFinal(e, v, $("#u")?.value);
    if (good === null) { $(".fb", box).innerHTML = `<p class="no">Scrivi un numero.</p>`; return; }
    $("#ck").disabled = $("#v").disabled = true; record(good);
    if (CH) CH.res.push({ e, good });
    const last = CH && CH.i >= 9;
    $(".fb", box).innerHTML = `<div class="${good ? "ok" : "bad"}"><b>${good ? "Giusto!" : "Non è giusto."}</b> ${good ? result(e) : "Non ti dico il risultato: rifallo passo passo e lo trovi tu."}</div>
      <div class="row">${good ? "" : `<button class="btn" id="redo">Rifallo passo passo</button>`}<button class="btn primary" id="nx">${CH ? (last ? "Vedi il punteggio" : "Avanti") : "Un altro"}</button></div>`;
    $("#redo")?.addEventListener("click", () => openRun(e, "Rifallo passo passo", null, `<div class="row end-nav"><a class="btn primary" href="#sfida">Torna alla sfida</a></div>`));
    $("#nx").onclick = () => { if (CH) { CH.i++; if (CH.i >= 10) return endChallenge(); } newChallenge(); };
    $("#nx").focus();
  };
  $("#ck").onclick = go; $("#v").onkeydown = ev => { if (ev.key === "Enter") go(); };
  $("#v").focus({ preventScroll: true });
  box.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
}
function endChallenge() {
  const r = CH.res, ok = r.filter(x => x.good).length;
  const msg = ok === 10 ? "Perfetto. Sei pronto per la verifica." : ok >= 7 ? "Bene. Rifai passo passo quelli sbagliati." : ok >= 4 ? "Ci sei quasi. Rifai quelli sbagliati e torna agli esercizi guidati." : "Riparti dal percorso e dagli esercizi guidati, poi riprova.";
  $("#practice").innerHTML = `<div class="card run"><h2 class="st">Sfida finita</h2><div class="score">${ok}/10</div><p class="center">${msg}</p>
    <ul class="res-list">${r.map((x, i) => `<li class="${x.good ? "r-ok" : "r-no"}"><span>${i + 1}. Tipo ${x.e.type}: ${x.good ? "giusto" : "sbagliato"}</span>${x.good ? "" : `<button class="btn sm" data-redo="${i}">Rifallo passo passo</button>`}</li>`).join("")}</ul>
    <button class="btn primary wide" id="again">Nuova sfida</button></div>`;
  const res = r; CH = null;
  $$("[data-redo]", $("#practice")).forEach(b => b.onclick = () => openRun(res[+b.dataset.redo].e, "Rifallo passo passo", null, `<div class="row end-nav"><a class="btn primary" href="#sfida">Torna alla sfida</a></div>`));
  $("#again").onclick = () => { CH = { i: 0, res: [] }; newChallenge(); };
}

/* ================= percorso: dal linguaggio semplice ai termini giusti ================= */
const TERMS = [
  [1, "bit", "la “lampadina”", "la cifra più piccola: vale 0 o 1"],
  [1, "byte", "gruppo da 8", "8 bit insieme"],
  [2, "locazione di memoria", "il “cassetto”", "una cella della memoria con un numero fisso di bit"],
  [2, "indirizzo", "il “numero sul cassetto”", "il numero che identifica una locazione"],
  [2, "dimensione della locazione", "quanto è grande un cassetto", "quanti bit (o byte) contiene una locazione"],
  [2, "capacità della memoria", "tutti i cassetti insieme", "quanti byte contiene tutta la memoria (detta anche memoria indirizzabile)"],
  [3, "bus degli indirizzi", "i “fili”", "le linee su cui il processore manda l'indirizzo"],
  [3, "bit del bus", "quanti fili", "la lunghezza dell'indirizzo: con n bit si indirizzano 2ⁿ locazioni"],
  [4, "potenza", "2 moltiplicato per sé stesso", "per esempio 2⁵ = 2 × 2 × 2 × 2 × 2"],
  [4, "base ed esponente", "il 2 e il numero piccolo", "in 2⁵ la base è 2, l'esponente è 5"],
  [4, "KB, MB, GB", "", "2¹⁰, 2²⁰, 2³⁰ byte"],
  [5, "formula della capacità", "", "capacità = numero di locazioni × dimensione della locazione"],
  [6, "prodotto di potenze", "", "stessa base: si sommano gli esponenti"],
  [6, "quoziente di potenze", "", "stessa base: si sottraggono gli esponenti"],
];
const newWords = n => `<div class="words"><h3>Parole nuove</h3><dl>${TERMS.filter(t => t[0] === n).map(([, w, inf, def]) => `<div><dt>${w}</dt><dd>${inf ? `<span class="inf">prima dicevamo: ${inf}</span>` : ""}${def}</dd></div>`).join("")}</dl></div>`;
const FL = (q, opts, ans, exp) => ({ k: "flash", q, opts, ans, exp });
const PASS = [
  { t: "Bit e byte", anims: () => A.lamps() + A.bits(16), html: () => `
    <p>Partiamo da una lampadina. Può essere spenta o accesa: niente vie di mezzo. Il computer ragiona così: spenta vale <b>0</b>, accesa vale <b>1</b>. Una “lampadina” così si chiama <b>bit</b>.</p>
    <p>Un bit da solo dice poco, quindi i bit si mettono in gruppi da 8. Un gruppo di 8 bit si chiama <b>byte</b>.</p>
    <div class="key">1 byte = 8 bit. Da bit a byte si <b>divide per 8</b>. Da byte a bit si <b>moltiplica per 8</b>.</div>
    <div class="tbl"><table><thead><tr><th scope="col">bit</th><th scope="col">byte</th></tr></thead><tbody><tr><td>8</td><td>1</td></tr><tr><td>16</td><td>2</td></tr><tr><td>32</td><td>4</td></tr><tr><td>64</td><td>8</td></tr><tr><td>128</td><td>16</td></tr></tbody></table></div>
    <div class="warn"><b>Occhio alla B.</b> B maiuscola = byte, b minuscola = bit. Le memorie (KB, MB, GB) sono in byte.</div>${newWords(1)}` },
  FL("Una “lampadina” che vale 0 o 1, col suo nome giusto, è...", ["un bit", "un byte", "un indirizzo"], 0, "Il bit è la cifra binaria: 0 oppure 1."),
  FL("32 bit sono quanti byte?", ["4 byte", "32 byte", "256 byte"], 0, "32 ÷ 8 = 4. Da bit a byte si divide per 8."),
  { t: "La memoria e le locazioni", anims: () => A.drawers() + A.address(), html: () => `
    <p>Immagina la memoria come una cassettiera enorme, con tantissimi cassetti tutti uguali. Ogni cassetto contiene un certo numero di bit.</p>
    <p>Adesso diamo i nomi giusti:</p>
    <ul><li>il “cassetto” si chiama <b>locazione di memoria</b>;</li>
    <li>il “numero sul cassetto” si chiama <b>indirizzo</b>: il processore lo usa per chiamare proprio quella locazione;</li>
    <li>quanto è grande un cassetto è la <b>dimensione della locazione</b>. “Locazioni di 16 bit” vuol dire che <b>ogni</b> locazione contiene 16 bit;</li>
    <li>tutti i cassetti insieme sono la <b>capacità della memoria</b>, detta anche memoria indirizzabile.</li></ul>
    <p class="small">Da qui in avanti useremo questi nomi.</p>${newWords(2)}` },
  FL("Il “cassetto” della memoria, col nome giusto, è...", ["la locazione di memoria", "il bus", "il byte"], 0, "Locazione di memoria: una cella con un numero fisso di bit."),
  FL("Il numero che identifica una locazione si chiama...", ["indirizzo", "dimensione", "capacità"], 0, "L'indirizzo è il “numero sul cassetto”."),
  FL("“Locazioni di memoria di 16 bit” indica...", ["la dimensione di ogni locazione", "il numero di locazioni", "la capacità della memoria"], 0, "È quanto è grande ogni singola locazione."),
  { t: "Il bus degli indirizzi", anims: () => A.bus() + A.doubling(4), html: () => `
    <p>Il processore manda l'indirizzo alla memoria su un fascio di fili. Su ogni filo passa un bit. Questo fascio si chiama <b>bus degli indirizzi</b>.</p>
    <p>Quanti fili ha? Tanti quanti i bit dell'indirizzo. Per questo si dice “bus degli indirizzi di 28 bit” oppure “indirizzi di 28 bit”: è la stessa cosa.</p>
    <div class="demo" id="bus-demo"><div class="demo-head"><b>Ora prova tu</b>
      <div class="seg" role="group" aria-label="Bit del bus"><span>Bit:</span><button data-n="1">1</button><button data-n="2">2</button><button data-n="3" class="on">3</button><button data-n="4">4</button></div></div>
      <p class="small">Tocca gli interruttori per cambiare l'indirizzo. Aggiungi un bit e guarda quante locazioni diventano.</p>
      <div class="demo-body"><div class="wires" id="wires"></div><div class="mini-drawers" id="mini-drawers"></div></div><p class="demo-out" id="demo-out" aria-live="polite"></p></div>
    <div class="ok">Con un bus degli indirizzi di <b>n</b> bit si indirizzano <b>${p("n")} locazioni</b>. Al contrario: con ${p(21)} locazioni serve un bus di <b>21</b> bit.</div>
    <div class="warn"><b>Trappola classica.</b> Il numero di locazioni non è il numero di bit del bus: è 2 elevato a quel numero.</div>${newWords(3)}` },
  FL("Le linee su cui il processore manda l'indirizzo si chiamano...", ["bus degli indirizzi", "locazioni", "byte"], 0, "Il bus degli indirizzi: un bit per ogni linea."),
  FL("Con un bus degli indirizzi di 4 bit, quante locazioni si indirizzano?", ["16", "4", "8"], 0, `${p(4)} = 16. Non 4: quella è la trappola.`),
  FL(`Se le locazioni sono ${p(12)}, il bus degli indirizzi è di...`, ["12 bit", "4096 bit", "24 bit"], 0, "L'esponente è il numero di bit del bus."),
  { t: "Potenze di 2 e unità", anims: () => A.bars() + A.chain(["4 MB", `4 × ${p(20)}`, `${p(2)} × ${p(20)}`, `<b>${p(22)} byte</b>`], "Così si scrive una capacità come potenza di 2."), html: () => `
    <p>${p(5)} vuol dire 2 moltiplicato per sé stesso 5 volte: 2 × 2 × 2 × 2 × 2 = 32. Si chiama <b>potenza</b>. Il 2 è la <b>base</b>, il 5 è l'<b>esponente</b>.</p>
    <div class="pow">${Array.from({ length: 11 }, (_, i) => `<div class="pw"><b>${p(i)}</b><span>${2 ** i}</span></div>`).join("")}</div>
    <div class="tbl"><table><thead><tr><th scope="col">Unità</th><th scope="col">Byte</th><th scope="col">In numeri</th></tr></thead><tbody>
    <tr><td><b>1 KB</b></td><td>${p(10)}</td><td>1.024</td></tr><tr><td><b>1 MB</b></td><td>${p(20)}</td><td>1.048.576</td></tr><tr><td><b>1 GB</b></td><td>${p(30)}</td><td>1.073.741.824</td></tr></tbody></table></div>
    <div class="key">Trucco: KB = 10, MB = 20, GB = 30.</div>
    <p>Esempio: 4 MB = 4 × ${p(20)} byte. Siccome 4 = ${p(2)}, diventa ${p(2)} × ${p(20)} = ${p(22)} byte (la regola è al ${pass(6)}).</p>${newWords(4)}` },
  FL(`In ${p(5)}, il 5 si chiama...`, ["esponente", "base", "potenza"], 0, "Il 2 è la base, il 5 l'esponente, tutto insieme è una potenza."),
  FL("1 MB è uguale a...", [`${p(20)} byte`, `${p(10)} byte`, "1000 bit"], 0, "KB = 10, MB = 20, GB = 30."),
  FL(`Quanto fa ${p(9)}?`, ["512", "18", "256"], 0, `${p(8)} = 256, raddoppio: ${p(9)} = 512.`),
  { t: "La formula della capacità", anims: () => A.fill() + A.formula3(), html: () => `
    <div class="key center"><b>capacità = numero di locazioni × dimensione della locazione</b></div>
    <p>E il numero di locazioni è ${p("n")}, con n = bit del bus degli indirizzi.</p>
    <p>Se conosci due delle tre cose, trovi la terza:</p>
    <ul><li>manca la capacità: <b>moltiplichi</b>;</li><li>manca la dimensione della locazione: capacità <b>÷</b> numero di locazioni;</li>
    <li>manca il numero di locazioni (quindi il bus): capacità <b>÷</b> dimensione della locazione.</li></ul>
    <div class="warn">Prima di fare i conti metti tutto in <b>byte</b>: la dimensione della locazione di solito è data in bit.</div>${newWords(5)}` },
  FL("Qual è la formula giusta?", ["capacità = numero di locazioni × dimensione della locazione", "capacità = bit del bus × dimensione della locazione", "capacità = numero di locazioni + dimensione della locazione"], 0, "Attenzione: numero di locazioni, cioè 2 elevato ai bit del bus."),
  FL("16 locazioni da 4 byte: qual è la capacità?", ["64 byte", "20 byte", "4 byte"], 0, "16 × 4 = 64 byte."),
  { t: "Prodotto e quoziente di potenze", anims: () => A.powers() + A.chain([`${p(23)} byte`, `${p(3)} × ${p(20)}`, "8 × 1 MB", "<b>8 MB</b>"], "Per tradurre in MB si stacca 20 dall'esponente."), html: () => `
    <div class="tbl"><table><thead><tr><th scope="col">Operazione</th><th scope="col">Regola</th><th scope="col">Verifica</th></tr></thead><tbody>
    <tr><td><b>Prodotto</b> di potenze</td><td>si <b>sommano</b> gli esponenti: ${p("a")} × ${p("b")} = ${p("a+b")}</td><td>${p(3)} × ${p(2)} = ${p(5)}: 8 × 4 = 32</td></tr>
    <tr><td><b>Quoziente</b> di potenze</td><td>si <b>sottraggono</b> gli esponenti: ${p("a")} ÷ ${p("b")} = ${p("a-b")}</td><td>${p(5)} ÷ ${p(2)} = ${p(3)}: 32 ÷ 4 = 8</td></tr></tbody></table></div>
    <p>Valgono solo con la stessa base, e qui la base è sempre 2.</p>
    <p>Per <b>tradurre in KB, MB, GB</b>: ${p(23)} byte = ${p(3)} × ${p(20)} = 8 MB. Si stacca 10, 20 o 30 dall'esponente.</p>${newWords(6)}` },
  FL(`${p(7)} × ${p(3)} = ?`, [p(10), p(21), p(4)], 0, "Prodotto di potenze: si sommano gli esponenti."),
  FL(`${p(20)} ÷ ${p(4)} = ?`, [p(16), p(5), p(24)], 0, "Quoziente di potenze: si sottraggono gli esponenti."),
  FL(`${p(23)} byte sono...`, ["8 MB", "23 MB", "3 GB"], 0, `${p(23)} = ${p(3)} × ${p(20)} = 8 MB.`),
  { t: "I tre tipi di esercizio", anims: () => A.types() + A.method(["Leggo la domanda e capisco il tipo.", "Cerco i dati nella traccia.", "Porto tutto in byte e in potenze di 2.", "Uso la formula: sommo o sottraggo gli esponenti.", "Traduco il risultato e controllo al contrario."]), html: () => `
    <p>Ogni esercizio dà <b>due</b> delle tre cose della formula e chiede la terza. Basta leggere la domanda finale:</p>
    <div class="types"><div class="type"><span class="tag A">Tipo A</span><p>“Quanto è grande il <b>bus degli indirizzi</b>?”</p></div>
    <div class="type"><span class="tag B">Tipo B</span><p>“Quanta memoria riusciamo a indirizzare?” / “<b>capacità</b> complessiva”</p></div>
    <div class="type"><span class="tag C">Tipo C</span><p>“<b>Dimensione</b> di ogni singola locazione?” / “quanti bit contiene ogni locazione?”</p></div></div>` },
  FL("“Quanta memoria riusciamo complessivamente a indirizzare?” chiede...", ["la capacità", "la dimensione della locazione", "i bit del bus"], 0, "È un tipo B."),
  FL("“Quanti bit contiene ogni singola locazione?” chiede...", ["la dimensione della locazione", "la capacità", "i bit del bus"], 0, "È un tipo C."),
];
const passIdx = PASS.reduce((a, s, i) => (s.k !== "flash" && a.push(i), a), []);
let cur = Math.min(store.get("mdl-pos", 0), PASS.length), reached = Math.max(store.get("mdl-reach", 0), cur);
const passOf = i => passIdx.filter(x => x <= i).length;
function renderJump() {
  $("#jump").innerHTML = passIdx.map((ix, n) => {
    const on = passOf(cur) === n + 1 && cur < PASS.length;
    return `<button class="jp${on ? " on" : ""}" data-ix="${ix}" ${ix > reached ? "disabled" : ""} aria-label="Passaggio ${n + 1}" ${on ? 'aria-current="step"' : ""}>${n + 1}</button>`;
  }).join("") + `<button class="jp${cur >= PASS.length ? " on" : ""}" data-ix="${PASS.length}" ${reached < PASS.length ? "disabled" : ""} aria-label="Fine del percorso"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></button>`;
  $("#pbar").style.width = `${Math.min(100, cur / PASS.length * 100)}%`;
  const known = TERMS.filter(t => t[0] <= passOf(Math.min(reached, PASS.length - 1)));
  $("#gl-n").textContent = `(${known.length} su ${TERMS.length})`;
  $("#gloss").innerHTML = known.length ? `<dl class="gl">${known.map(([, w, , def]) => `<div><dt>${w}</dt><dd>${def}</dd></div>`).join("")}</dl>` : `<p class="small">Si riempie man mano che vai avanti.</p>`;
}
function go(i) {
  cur = i; reached = Math.max(reached, i); store.set("mdl-pos", cur); store.set("mdl-reach", reached);
  renderScreen(); renderJump(); $("#jump").scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
}
function renderScreen() {
  const sc = $("#screen");
  if (cur >= PASS.length) {
    sc.innerHTML = `<div class="card screen"><h2 class="st">Percorso completato</h2>${A.types()}
      <p>Ora conosci i termini giusti. Eccoli tutti:</p><dl class="gl">${TERMS.map(([, w, , def]) => `<div><dt>${w}</dt><dd>${def}</dd></div>`).join("")}</dl>
      <div class="row"><a class="btn primary big" href="#esercizi">Vai agli esercizi</a><a class="btn" href="./dispensa.pdf" download>Scarica la dispensa PDF</a><button class="btn ghost" id="restart">Ricomincia</button></div></div>`;
    $("#restart").onclick = () => go(0);
    return;
  }
  const s = PASS[cur], prev = cur > 0 ? `<button class="btn ghost" id="bk">Indietro</button>` : "";
  if (s.k === "flash") {
    sc.innerHTML = `<div class="card screen flash"><div class="flash-h"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>Domanda flash</div>
      <p class="fq" id="fq">${s.q}</p><div class="opts" role="group" aria-labelledby="fq">${shuffle(s.opts.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
      <div class="fb" aria-live="polite"></div><div class="row nav">${prev}<button class="btn primary" id="nx" disabled>Avanti</button></div></div>`;
    let wrong = 0;
    $$(".opt", sc).forEach(b => b.onclick = () => {
      if (+b.dataset.i === s.ans) {
        b.classList.add("right"); $$(".opt", sc).forEach(x => x.disabled = true);
        $(".fb", sc).innerHTML = `<p class="good">${wrong ? "Ecco, ora sì." : "Esatto!"}</p><p>${s.exp}</p>`;
        $("#nx").disabled = false; $("#nx").focus();
      } else { wrong++; b.classList.add("wrong"); b.disabled = true; $(".fb", sc).innerHTML = `<p class="no">No. Ripensaci e scegli un'altra risposta.</p>`; }
    });
    $(".opt", sc).focus({ preventScroll: true });
  } else {
    const n = passOf(cur);
    sc.innerHTML = `<div class="card screen"><span class="kicker">Passaggio ${n} di ${passIdx.length}</span><h2 class="st">${s.t}</h2><div class="anims">${s.anims()}</div>${s.html()}
      <div class="row nav">${prev}<button class="btn primary" id="nx">Avanti</button></div></div>`;
    if ($("#bus-demo", sc)) initBusDemo();
  }
  $("#bk", sc)?.addEventListener("click", () => go(cur - 1));
  $("#nx", sc).addEventListener("click", () => go(cur + 1));
}
function initBusDemo() {
  let n = 3, v = [1, 0, 1];
  const render = () => {
    v = v.slice(0, n); while (v.length < n) v.push(0);
    $("#wires").innerHTML = v.map((b, i) => `<div class="wire2"><button class="sw ${b ? "one" : ""}" data-i="${i}" aria-label="Bit ${i + 1}, vale ${b}">${b}</button>bit ${i + 1}</div>`).join("");
    const a = parseInt(v.join(""), 2);
    $("#mini-drawers").innerHTML = Array.from({ length: 2 ** n }, (_, i) => `<div class="md ${i === a ? "on" : ""}"><b>${i}</b>${i.toString(2).padStart(n, "0")}</div>`).join("");
    $("#demo-out").innerHTML = `Indirizzo ${v.join("")} = locazione ${a}. Con ${n} bit di bus: ${2 ** n} locazioni = ${p(n)}.`;
  };
  $("#bus-demo").addEventListener("click", ev => {
    const w = ev.target.closest(".sw"), s = ev.target.closest(".seg button");
    if (w) { v[+w.dataset.i] ^= 1; render(); }
    if (s) { n = +s.dataset.n; $$("#bus-demo .seg button").forEach(b => b.classList.toggle("on", b === s)); render(); }
  });
  render();
}

/* ================= navigazione ================= */
function showView(view) {
  $$(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  const tab = view === "run" ? (CH !== null || location.hash === "#sfida" ? "esercizi" : "esercizi") : view;
  $$(".tabs a").forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.body.dataset.view = view;
}
function route() {
  clearTimeout(runTimer);
  const h = location.hash.slice(1) || "esercizi";
  if (h.startsWith("es-")) { const n = +h.slice(3); if (n >= 1 && n <= 15) return runScheda(n); }
  if (h === "nuovo") return runNew();
  if (h.startsWith("p-")) {
    const ix = passIdx[+h.slice(2) - 1];
    history.replaceState(null, "", "#percorso"); showView("percorso");
    if (ix !== undefined) { reached = Math.max(reached, ix); go(ix); }
    return;
  }
  const view = ["esercizi", "sfida", "percorso"].includes(h) ? h : "esercizi";
  if (view === "esercizi") renderHome();
  showView(view); window.scrollTo(0, 0);
}
const pressChips = (wrap, el) => $$(".chip", wrap).forEach(c => { c.classList.toggle("on", c === el); c.setAttribute("aria-pressed", c === el); });
document.addEventListener("click", ev => {
  const rp = ev.target.closest(".replay");
  if (rp) { const s = rp.closest(".anim").querySelector(".stage"); s.replaceWith(s.cloneNode(true)); return; }
  if (ev.target.closest("[data-redo]") && ev.target.closest(".end-nav")) { ev.preventDefault(); route(); return; }
  let c;
  if ((c = ev.target.closest("#ex-filters .chip"))) { filt = c.dataset.f; pressChips($("#ex-filters"), c); renderHome(); }
  if ((c = ev.target.closest("#g-type .chip"))) { gType = c.dataset.v; pressChips($("#g-type"), c); }
  if ((c = ev.target.closest("#s-type .chip"))) { sType = c.dataset.v; pressChips($("#s-type"), c); }
  const j = ev.target.closest(".jp"); if (j && !j.disabled) go(+j.dataset.ix);
});
$("#g-start").onclick = () => { location.hash === "#nuovo" ? runNew() : (location.hash = "nuovo"); };
$("#m-free").onclick = () => { CH = null; newChallenge(); };
$("#m-ch").onclick = () => { CH = { i: 0, res: [] }; newChallenge(); };
$("#hero-anim").innerHTML = A.bus();

renderScreen(); renderJump();
window.addEventListener("hashchange", route); route();
