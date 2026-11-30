"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const p = n => `2<sup>${n}</sup>`;
const L2 = n => Math.round(Math.log2(n));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sec = (l, t) => `<a href="#t-${l}">parte ${l.toUpperCase()}</a>`;
const UNIT = { byte: 0, KB: 10, MB: 20, GB: 30 };

/* ---------- modello ---------- */
function fmtMem(e) {
  for (const [u, k] of [["GB", 30], ["MB", 20], ["KB", 10]])
    if (e >= k) return { val: 2 ** (e - k), unit: u, k, r: e - k };
  return { val: 2 ** e, unit: "byte", k: 0, r: e };
}
function mk(type, locBits, addr, trace) {
  const locB = locBits / 8, eb = L2(locB), me = addr + eb, mem = fmtMem(me);
  const ex = { type, locBits, locB, eb, addr, me, mem, trace };
  if (!trace) ex.trace = genTrace(ex);
  return ex;
}
function genTrace(e) {
  const M = `${e.mem.val} ${e.mem.unit}`;
  if (e.type === "A") return `In un calcolatore abbiamo locazioni di memoria di ${e.locBits} bit in una memoria centrale di ${M}. Quanto è grande il bus degli indirizzi?`;
  if (e.type === "B") return `In un calcolatore abbiamo locazioni di memoria di ${e.locBits} bit con relativi indirizzi di ${e.addr} bit. ` +
    pick(["Quanta memoria riusciamo complessivamente a indirizzare?", "Qual è la capacità complessiva della memoria indirizzabile?"]);
  return `Un calcolatore dispone di una memoria centrale di ${M} e di un bus degli indirizzi di ${e.addr} bit. ` +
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

const EXTRA = {
  1: "È il primo esercizio: vai piano e, se un passo non ti torna, segui i rimandi alla teoria.",
  5: `Qui la memoria è in <strong>KB</strong>, non in MB. Cambia solo il numero da usare: 1 KB = ${p(10)} byte (parte D).`,
  6: "La traccia chiede esplicitamente i <strong>bit</strong>. Trovati i byte, l'ultimo passo (× 8) non va saltato.",
  7: "Locazioni molto grandi (128 bit). Il metodo non cambia: prima si porta tutto in byte.",
  9: "Il risultato è una potenza di 2 tonda: guarda bene a quale unità corrisponde.",
  11: "Il risultato supera il GB. Nessun problema: si scompone l'esponente come negli altri casi.",
  12: "Anche qui si chiedono i <strong>bit</strong>, non i byte. E la memoria è in <strong>KB</strong>.",
  13: "Memoria grande (8 GB) e locazioni piccole (16 bit): ci saranno tantissimi cassetti, quindi aspettati un bus lungo.",
  14: "Il bus è da 31 bit, un numero dispari: si fa esattamente allo stesso modo.",
};

/* ---------- soluzione spiegata ---------- */
function stepByte(e) {
  return { t: "Trasformo la grandezza della locazione da bit a byte",
    b: `${e.locBits} bit ÷ 8 = <strong>${e.locB} byte</strong>. Come potenza di 2: ${e.locB} = <strong>${p(e.eb)}</strong>, quindi ogni cassetto è grande ${p(e.eb)} byte.`,
    w: `Perché? La memoria si misura in byte, la locazione invece è data in bit. Per fare i conti servono le stesse unità. Si divide per 8 perché 1 byte = 8 bit (${sec("a")}).` };
}
function stepMem(e) {
  const v = e.mem.val, u = e.mem.unit, k = e.mem.k, a = e.mem.r;
  return { t: "Scrivo la memoria totale come potenza di 2",
    b: a === 0 ? `${v} ${u} = 1 × ${p(k)} byte = <strong>${p(e.me)} byte</strong>.`
      : `${v} ${u} = ${v} × ${p(k)} byte. Siccome ${v} = ${p(a)}, diventa ${p(a)} × ${p(k)} = ${p(a + "+" + k)} = <strong>${p(e.me)} byte</strong>.`,
    w: `Perché? Con le potenze di 2 le divisioni diventano sottrazioni. 1 ${u} = ${p(k)} byte (${sec("d")}); per moltiplicare potenze di 2 si sommano gli esponenti (${sec("f")}).` };
}
const stepCells = e => ({ t: "Conto quanti cassetti ci sono",
  b: `Il bus ha ${e.addr} fili, quindi si scrivono <strong>${p(e.addr)}</strong> indirizzi diversi: ci sono <strong>${p(e.addr)} cassetti</strong>.`,
  w: `Perché? Ogni filo vale 0 o 1, e ogni filo in più raddoppia i numeri possibili (${sec("c")}).` });

function solve(e) {
  const M = `${e.mem.val} ${e.mem.unit}`;
  if (e.type === "A") return {
    know: [`grandezza di una locazione: <strong>${e.locBits} bit</strong>`, `memoria totale: <strong>${M}</strong>`],
    want: "Quanti bit ha il <strong>bus degli indirizzi</strong>, cioè quanti fili servono per dare un numero a ogni cassetto.",
    think: "Ragioniamo: so quanto è grande tutta la memoria e quanto è grande un cassetto. Se divido, scopro quanti cassetti ci sono. Poi mi chiedo: quanti fili servono per numerarli tutti?",
    steps: [stepByte(e), stepMem(e),
      { t: "Conto quanti cassetti ci sono",
        b: `Memoria totale ÷ grandezza di un cassetto = ${p(e.me)} ÷ ${p(e.eb)} = ${p(e.me + "-" + e.eb)} = <strong>${p(e.addr)} cassetti</strong>.`,
        w: `Perché? È come chiedersi quante scatole da 2 kg servono per 10 kg: si divide. Con le potenze di 2, dividere vuol dire sottrarre gli esponenti (${sec("f")}).` },
      { t: "Trovo quanti fili servono per numerarli",
        b: `Con n fili si scrivono ${p("n")} numeri diversi. A noi servono ${p(e.addr)} numeri, uno per cassetto. Quindi n = <strong>${e.addr}</strong>.`,
        w: `Perché? Ogni filo in più raddoppia i numeri possibili (${sec("c")}). Quando i cassetti sono scritti come 2 alla qualcosa, l'esponente è proprio il numero di fili.` }],
    check: `${p(e.addr)} cassetti × ${p(e.eb)} byte = ${p(e.me)} byte = ${M}. Torna con la traccia.`,
    result: `Il bus degli indirizzi è di ${e.addr} bit.` };
  if (e.type === "B") {
    const m = e.mem;
    return {
      know: [`grandezza di una locazione: <strong>${e.locBits} bit</strong>`, `indirizzi (bus): <strong>${e.addr} bit</strong>`],
      want: "La <strong>memoria totale</strong> che si riesce a raggiungere, cioè quanti byte ci sono in tutti i cassetti messi insieme.",
      think: "Ragioniamo: dal bus capisco quanti cassetti posso numerare. So anche quanto è grande ogni cassetto. Cassetti per grandezza di un cassetto: ecco la memoria totale.",
      steps: [{ ...stepCells(e), t: "Conto quanti cassetti posso numerare" }, stepByte(e),
        { t: "Moltiplico: numero di cassetti × grandezza di un cassetto",
          b: `${p(e.addr)} × ${p(e.eb)} = ${p(e.addr + "+" + e.eb)} = <strong>${p(e.me)} byte</strong>.`,
          w: `Perché? Se hai 10 scatole da 2 kg, in tutto hai 20 kg. Moltiplicare potenze di 2 vuol dire sommare gli esponenti (${sec("f")}).` },
        { t: "Traduco il risultato in un'unità comoda",
          b: m.r === 0 ? `${p(e.me)} byte = 1 × ${p(m.k)} byte = <strong>1 ${m.unit}</strong>.`
            : `${p(e.me)} = ${p(m.r)} × ${p(m.k)}. ${p(m.k)} byte è 1 ${m.unit}, e ${p(m.r)} = ${m.val}. Quindi: <strong>${m.val} ${m.unit}</strong>.`,
          w: `Perché? Nessuno dice “2 alla ${e.me} byte”: si usano KB, MB, GB. Si cerca l'unità più grande che ci sta dentro: KB = ${p(10)}, MB = ${p(20)}, GB = ${p(30)} (${sec("d")}).` }],
      check: `${M} = ${p(e.me)} byte. Divido per la grandezza del cassetto: ${p(e.me)} ÷ ${p(e.eb)} = ${p(e.addr)} cassetti, proprio quelli che si numerano con ${e.addr} bit. Torna.`,
      result: `La memoria indirizzabile è di ${M} (${p(e.me)} byte).` };
  }
  const inBits = /bit contiene/.test(e.trace);
  return {
    know: [`memoria totale: <strong>${M}</strong>`, `bus degli indirizzi: <strong>${e.addr} bit</strong>`],
    want: `Quanto è grande <strong>un singolo cassetto</strong> (una locazione)${inBits ? ", espresso in <strong>bit</strong>" : ""}.`,
    think: "Ragioniamo: dal bus capisco quanti cassetti ci sono. So quanto è grande tutta la memoria. Se divido la memoria tra tutti i cassetti, trovo quanto è grande ognuno.",
    steps: [stepMem(e), stepCells(e),
      { t: "Divido la memoria tra tutti i cassetti",
        b: `${p(e.me)} ÷ ${p(e.addr)} = ${p(e.me + "-" + e.addr)} = ${p(e.eb)} = <strong>${e.locB} byte</strong> per cassetto.`,
        w: `Perché? Se 20 kg sono divisi in 10 scatole uguali, ogni scatola pesa 2 kg. Dividere potenze di 2 vuol dire sottrarre gli esponenti (${sec("f")}).` },
      { t: "Porto il risultato in bit",
        b: `${e.locB} byte × 8 = <strong>${e.locBits} bit</strong>.`,
        w: `Perché? Le locazioni di solito si indicano in bit, e 1 byte = 8 bit (${sec("a")}). Da byte a bit si moltiplica per 8.` }],
    check: `${p(e.addr)} cassetti × ${p(e.eb)} byte = ${p(e.me)} byte = ${M}. Torna con la traccia.`,
    result: `Ogni locazione è di ${e.locB} byte, cioè ${e.locBits} bit.` };
}

const TYPE_NAME = { A: "Cerchiamo il bus degli indirizzi", B: "Cerchiamo la memoria totale", C: "Cerchiamo la grandezza di una locazione" };
function eqBar(e, solved) {
  const u = { A: 0, B: 2, C: 1 }[e.type];
  const cls = i => i === u ? (solved ? "sol" : "unk") : "";
  const b1 = u === 0 && !solved ? ["2<sup>?</sup>", "bus da ? bit"] : [p(e.addr), `bus da ${e.addr} bit`];
  const b2 = u === 1 && !solved ? ["?", "da trovare"] : [`${e.locB} byte`, u === 1 ? `= ${e.locBits} bit` : `(${e.locBits} bit)`];
  const b3 = u === 2 && !solved ? ["?", "da trovare"] : [`${e.mem.val} ${e.mem.unit}`, `= ${p(e.me)} byte`];
  const box = (i, lab, [big, sub]) => `<div class="eqb ${cls(i)}"><small>${lab}</small><b>${big}</b><small>${sub}</small></div>`;
  return `<p class="small">${solved ? "Il quadro completo (in verde il risultato):" : "La situazione all'inizio (in arancione quello che manca):"}</p>
  <div class="eq">${box(0, "Numero di cassetti", b1)}<i>×</i>${box(1, "Grandezza di un cassetto", b2)}<i>=</i>${box(2, "Memoria totale", b3)}</div>`;
}
function head(e, s, title) {
  return `<div class="banner"><h2>${title}</h2><span class="tag ${e.type}">Tipo ${e.type} · ${TYPE_NAME[e.type].replace("Cerchiamo ", "")}</span></div>
  <div class="trace"><span class="lbl">La traccia</span>${e.trace}</div>
  <div class="kw"><div><h4>Cosa ci dà la traccia</h4><ul>${s.know.map(k => `<li>${k}</li>`).join("")}</ul></div><div><h4>Cosa dobbiamo trovare</h4><p>${s.want}</p></div></div>
  ${eqBar(e, false)}<p class="think">${s.think}</p>`;
}
const stepHTML = (st, locked) => `<li class="step${locked ? " locked" : ""}"><h4>${st.t}</h4>${locked ? "" : `<p>${st.b}</p><p class="why">${st.w}</p>`}</li>`;
const endHTML = (e, s) => `<p><strong>Controllo:</strong> ${s.check}</p><div class="ok result">${s.result}</div>${eqBar(e, true)}`;

/* ---------- teoria: figure e demo ---------- */
function initTheory() {
  const bits = ["01001101", "11100010", "00010111", "10101010", "01110001"];
  $("#fig-drawers").innerHTML = bits.map((b, i) =>
    `<div class="dr"><span class="addr">indirizzo ${i}</span><div class="box">${[...b].map(c => `<span class="bit">${c}</span>`).join("")}</div></div>`).join("") +
    `<div class="dr-note"><span>Riga = un cassetto = una <strong>locazione</strong> (qui da 8 bit)</span><span>Quadratino = 1 <strong>bit</strong></span><span>Numero arancione = <strong>indirizzo</strong></span></div>`;
  $("#pow-table").innerHTML = Array.from({ length: 11 }, (_, i) => `<div class="pw"><b>${p(i)}</b><span>${2 ** i}</span></div>`).join("");

  let n = 3, v = [1, 0, 1];
  const render = () => {
    v = v.slice(0, n); while (v.length < n) v.push(0);
    $("#wires").innerHTML = v.map((b, i) => `<div class="wire"><button class="sw ${b ? "one" : ""}" data-i="${i}" aria-label="Filo ${i + 1}, vale ${b}">${b}</button>filo ${i + 1}</div>`).join("");
    const a = parseInt(v.join(""), 2);
    $("#mini-drawers").innerHTML = Array.from({ length: 2 ** n }, (_, i) =>
      `<div class="md ${i === a ? "on" : ""}"><b>${i}</b>${i.toString(2).padStart(n, "0")}</div>`).join("");
    $("#demo-out").innerHTML = `Sui fili passa ${v.join(" ")}, cioè l'indirizzo ${a}. Con ${n} fil${n > 1 ? "i" : "o"} ci sono ${2 ** n} cassetti = ${p(n)}.`;
  };
  $("#bus-demo").addEventListener("click", ev => {
    const w = ev.target.closest(".sw"), s = ev.target.closest(".seg button");
    if (w) { v[+w.dataset.i] ^= 1; render(); }
    if (s) { n = +s.dataset.n; $$(".seg button").forEach(b => b.classList.toggle("on", b === s)); render(); }
  });
  render();
}

/* ---------- esercizi risolti ---------- */
let filt = "all";
function renderList() {
  $("#ex-list").innerHTML = ORIG.filter(e => filt === "all" || e.type === filt).map(e =>
    `<button class="ex-item" data-n="${e.n}"><span class="h"><strong>Esercizio ${e.n}</strong><span class="tag ${e.type}">Tipo ${e.type}</span></span><p>${e.trace}</p></button>`).join("");
}
function showEx(n) {
  const e = ORIG[n - 1], s = solve(e), box = $("#ex-detail");
  let shown = 0;
  const draw = () => {
    box.innerHTML = `<div class="card">
      <div class="row" style="margin-bottom:12px"><a class="btn ghost" href="#esercizi">← Tutti gli esercizi</a></div>
      ${head(e, s, `Esercizio ${e.n}`)}
      ${EXTRA[e.n] ? `<div class="warn"><strong>Occhio.</strong> ${EXTRA[e.n]}</div>` : ""}
      <ol class="steps">${s.steps.map((st, i) => stepHTML(st, i >= shown)).join("")}</ol>
      ${shown < 4 ? `<div class="row"><button class="btn primary" id="nx">Mostra il passo ${shown + 1}</button><button class="btn" id="all">Mostra tutto</button></div>`
        : endHTML(e, s)}
      <div class="row" style="margin-top:16px">
        <button class="btn" id="try">Rifallo tu, guidato</button>
        ${n > 1 ? `<a class="btn ghost" href="#es-${n - 1}">← Es. ${n - 1}</a>` : ""}
        ${n < 15 ? `<a class="btn ghost" href="#es-${n + 1}">Es. ${n + 1} →</a>` : ""}
      </div></div>`;
    $("#nx", box)?.addEventListener("click", () => { shown++; draw(); $$(".step", box)[shown - 1].scrollIntoView({ block: "nearest" }); });
    $("#all", box)?.addEventListener("click", () => { shown = 4; draw(); });
    $("#try", box).addEventListener("click", () => { P.ch = null; P.mode = "guided"; syncChips(); location.hash = "allenati"; startEx(mk(e.type, e.locBits, e.addr, e.trace), `Esercizio ${e.n}`); });
  };
  draw();
}

/* ---------- allenamento ---------- */
const P = { type: "mix", mode: "guided", ex: null, last: "", ch: null };
let stats = { done: 0, ok: 0, streak: 0, best: 0 };
try { Object.assign(stats, JSON.parse(localStorage.getItem("mdl-stats") || "{}")); } catch (_) {}
const save = () => { try { localStorage.setItem("mdl-stats", JSON.stringify(stats)); } catch (_) {} };
function record(good) {
  stats.done++; if (good) { stats.ok++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
  save(); renderStats();
}
function renderStats() {
  $("#stats").innerHTML = [["Risolti", stats.done], ["Giusti", stats.ok], ["Serie", stats.streak], ["Record", stats.best]]
    .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("") + `<button class="reset" id="rs">Azzera statistiche</button>`;
  $("#rs").onclick = () => { stats = { done: 0, ok: 0, streak: 0, best: 0 }; save(); renderStats(); };
}

function generate(type) {
  const t = type === "mix" ? pick(["A", "B", "C"]) : type;
  let e;
  do {
    const loc = pick([8, 16, 32, 64, 128]), eb = L2(loc / 8);
    const addr = ri(Math.max(8, 10 - eb), Math.min(34, 39 - eb));
    e = mk(t, loc, addr);
  } while (e.trace === P.last);
  P.last = e.trace;
  return e;
}

const unitSel = (opts, id = "u") => `<select id="${id}" aria-label="Unità">${opts.map(o => `<option>${o}</option>`).join("")}</select>`;
function finalAsk(e) {
  if (e.type === "A") return `<label for="v">Bus degli indirizzi:</label><input id="v" inputmode="numeric" autocomplete="off"><span>bit</span>`;
  if (e.type === "B") return `<label for="v">Memoria totale:</label><input id="v" inputmode="numeric" autocomplete="off">${unitSel(["byte", "KB", "MB", "GB"])}`;
  return `<label for="v">Ogni locazione:</label><input id="v" inputmode="numeric" autocomplete="off">${unitSel(["bit", "byte"])}`;
}
const num = s => { const x = Number(String(s).trim().replace(",", ".")); return isFinite(x) && String(s).trim() !== "" ? x : NaN; };
function checkFinal(e, v, u) {
  if (isNaN(v) || v <= 0) return null;
  if (e.type === "A") return v === e.addr;
  if (e.type === "B") { const l = Math.log2(v); return Number.isInteger(l) && l + UNIT[u] === e.me; }
  return (u === "byte" ? v * 8 : v) === e.locBits;
}
// domande dei passi guidati
function guidedQs(e) {
  const q = (lab, pre, post, ans) => ({ lab, pre, post, ans });
  if (e.type === "A") return [q("Quanti byte è grande un cassetto?", "", "byte", e.locB), q("Scrivi la memoria totale come potenza di 2:", "2^", "byte", e.me),
    q("Quanti cassetti ci sono?", "2^", "cassetti", e.addr), q("Quanti bit ha il bus degli indirizzi?", "", "bit", e.addr)];
  if (e.type === "B") return [q("Quanti cassetti puoi numerare?", "2^", "cassetti", e.addr), q("Quanti byte è grande un cassetto?", "", "byte", e.locB),
    q("Memoria totale come potenza di 2:", "2^", "byte", e.me), { final: true }];
  return [q("Scrivi la memoria totale come potenza di 2:", "2^", "byte", e.me), q("Quanti cassetti ci sono?", "2^", "cassetti", e.addr),
    q("Quanti byte è grande un cassetto?", "", "byte", e.locB), q("E in bit?", "", "bit", e.locBits)];
}

function startEx(e, title) {
  P.ex = e; P.title = title || (P.ch ? `Sfida · ${P.ch.i + 1} di 10` : "Nuovo esercizio");
  const s = solve(e), box = $("#practice");
  const top = `<div class="card" id="pc">${P.ch ? `<div class="progress"><i style="width:${P.ch.i * 10}%"></i></div>` : ""}${head(e, s, P.title)}`;
  if (P.mode === "guided") {
    const qs = guidedQs(e); let i = 0, err = 0, clean = true;
    const draw = () => {
      const done = i >= 4;
      box.innerHTML = top + `<ol class="steps">${s.steps.map((st, k) => k < i ? stepHTML(st, false)
        : k === i ? `<li class="step"><h4>${st.t}</h4>${askHTML(qs[k], e)}<div id="fb"></div></li>` : stepHTML(st, true)).join("")}</ol>
        ${done ? endHTML(e, s) + `<div class="row"><button class="btn primary" id="nx">Nuovo esercizio</button></div>` : ""}</div>`;
      if (done) { $("#nx").onclick = () => startEx(generate(P.type)); $("#nx").focus(); return; }
      const go = () => {
        const q = qs[i], v = num($("#v").value), good = q.final ? checkFinal(e, v, $("#u").value) : v === q.ans;
        if (good === null || isNaN(v)) { $("#fb").innerHTML = `<p class="fb no">Scrivi un numero.</p>`; return; }
        if (good) { i++; err = 0; if (i >= 4) record(clean); draw(); return; }
        err++; clean = false;
        $("#fb").innerHTML = `<p class="fb no">Non ancora. Riprova.</p><p class="why">Aiuto: ${s.steps[i].w}</p>` +
          (err >= 2 ? `<button class="btn ghost" id="sh">Mostrami il passo</button>` : "");
        $("#sh")?.addEventListener("click", () => { i++; err = 0; if (i >= 4) record(false); draw(); });
      };
      $("#ck").onclick = go; $("#v").onkeydown = ev => { if (ev.key === "Enter") go(); }; $("#v").focus({ preventScroll: true });
    };
    draw();
  } else {
    box.innerHTML = top + `<div class="ask">${finalAsk(e)}<button class="btn primary" id="ck">Controlla</button></div><div id="fb"></div></div>`;
    const go = () => {
      const v = num($("#v").value), good = checkFinal(e, v, $("#u")?.value);
      if (good === null) { $("#fb").innerHTML = `<p class="fb no">Scrivi un numero.</p>`; return; }
      $("#ck").disabled = true; $("#v").disabled = true;
      record(good);
      if (P.ch) P.ch.res.push({ e, good });
      const last = P.ch && P.ch.i >= 9;
      $("#fb").innerHTML = `<div class="${good ? "ok" : "bad"}"><strong>${good ? "Giusto!" : "Sbagliato."}</strong> ${s.result}</div>
        <details ${good ? "" : "open"}><summary class="lbl" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Vedi la soluzione passo passo</summary>
        <ol class="steps">${s.steps.map(st => stepHTML(st, false)).join("")}</ol>${endHTML(e, s)}</details>
        <div class="row"><button class="btn primary" id="nx">${P.ch ? (last ? "Vedi il punteggio" : "Avanti") : "Nuovo esercizio"}</button></div>`;
      $("#nx").onclick = () => { if (P.ch) { P.ch.i++; if (P.ch.i >= 10) return endChallenge(); } startEx(generate(P.type)); };
      $("#nx").focus();
    };
    $("#ck").onclick = go; $("#v").onkeydown = ev => { if (ev.key === "Enter") go(); }; $("#v").focus({ preventScroll: true });
  }
  $("#pc").scrollIntoView({ block: "start" });
}
function askHTML(q, e) {
  if (q.final) return `<p>${"Scrivi il risultato nell'unità più comoda:"}</p><div class="ask">${finalAsk(e).replace(/<label[^>]*>.*?<\/label>/, "")}<button class="btn primary" id="ck">Controlla</button></div>`;
  return `<p>${q.lab}</p><div class="ask">${q.pre ? `<span class="pre">2^</span>` : ""}<input id="v" inputmode="numeric" autocomplete="off" aria-label="${q.lab}"><span>${q.post}</span><button class="btn primary" id="ck">Controlla</button></div>`;
}
function endChallenge() {
  const r = P.ch.res, ok = r.filter(x => x.good).length;
  const msg = ok === 10 ? "Perfetto. Sei pronto." : ok >= 7 ? "Bene. Ripassa quelli sbagliati qui sotto." : ok >= 4 ? "Ci sei quasi. Torna alla modalità guidata per i tipi che sbagli." : "Riparti dalla teoria e dalla modalità guidata, poi riprova.";
  $("#practice").innerHTML = `<div class="card" id="pc"><h2 style="margin:0;color:var(--navy)">Sfida finita</h2><div class="score">${ok}/10</div><p class="center">${msg}</p>
    <div class="tbl"><table><thead><tr><th>#</th><th>Tipo</th><th>Esito</th><th>Risposta giusta</th></tr></thead><tbody>
    ${r.map((x, i) => `<tr><td>${i + 1}</td><td>${x.e.type}</td><td>${x.good ? "giusto" : "<strong style='color:var(--red)'>sbagliato</strong>"}</td><td>${solve(x.e).result}</td></tr>`).join("")}
    </tbody></table></div><button class="btn primary wide" id="again">Nuova sfida</button></div>`;
  P.ch = null;
  $("#again").onclick = () => { P.ch = { i: 0, res: [] }; startEx(generate(P.type)); };
  $("#pc").scrollIntoView({ block: "start" });
}
const HELP = { guided: "Ti faccio una domanda per ogni passo. Se sbagli ti do un aiuto.", free: "Scrivi solo il risultato finale, poi vedi la soluzione.", challenge: "10 esercizi di fila, solo risultato finale. Alla fine vedi il punteggio." };
function syncChips() {
  $$("#p-type .chip").forEach(c => c.classList.toggle("on", c.dataset.v === P.type));
  $$("#p-mode .chip").forEach(c => c.classList.toggle("on", c.dataset.v === P.mode));
  $("#mode-help").textContent = HELP[P.mode];
  $("#p-start").textContent = P.mode === "challenge" ? "Inizia la sfida" : "Nuovo esercizio";
}

/* ---------- navigazione ---------- */
function route() {
  const h = location.hash.slice(1) || "teoria";
  let view = h.startsWith("t-") ? "teoria" : h.startsWith("es-") ? "esercizi" : h;
  if (!["teoria", "esercizi", "allenati"].includes(view)) view = "teoria";
  $$(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  $$(".tabs a").forEach(a => { a.classList.toggle("on", a.dataset.tab === view); a.toggleAttribute("aria-current", a.dataset.tab === view); });
  if (view === "esercizi") {
    const n = h.startsWith("es-") ? +h.slice(3) : 0;
    const ok = n >= 1 && n <= 15;
    $("#ex-detail").hidden = !ok; $("#ex-list").hidden = ok; $(".filters", $("#v-esercizi")).hidden = ok;
    if (ok) showEx(n);
  }
  if (h.startsWith("t-")) $("#" + h)?.scrollIntoView(); else window.scrollTo(0, 0);
}

document.addEventListener("click", ev => {
  const it = ev.target.closest(".ex-item"); if (it) location.hash = "es-" + it.dataset.n;
  const f = ev.target.closest("#v-esercizi .filters .chip");
  if (f) { filt = f.dataset.f; $$("#v-esercizi .filters .chip").forEach(c => c.classList.toggle("on", c === f)); renderList(); }
  const t = ev.target.closest("#p-type .chip"); if (t) { P.type = t.dataset.v; syncChips(); }
  const m = ev.target.closest("#p-mode .chip"); if (m) { P.mode = m.dataset.v; syncChips(); }
});
$("#p-start").onclick = () => { P.ch = P.mode === "challenge" ? { i: 0, res: [] } : null; startEx(generate(P.type)); };
// in modalità sfida le singole risposte usano il flusso "libero"
const _start = startEx;
startEx = function (e, title) { const mode = P.mode; if (P.ch) P.mode = "free"; _start(e, title); P.mode = mode; };

initTheory(); renderList(); renderStats(); syncChips();
window.addEventListener("hashchange", route); route();
