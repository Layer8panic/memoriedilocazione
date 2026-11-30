"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const p = sp;
const L2 = n => Math.round(Math.log2(n));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const pass = n => `<a href="#p-${n}">passaggio ${n}</a>`;
const UNIT = { byte: 0, KB: 10, MB: 20, GB: 30 };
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

/* ================= i passi che fa lo studente ================= */
// kind: choice (scelta) | num (numero) | final (numero + unità)
function tasks(e) {
  const { locBits, locB, eb, addr, me, mem, M } = e;
  const T = {};
  const know = { A: `Conosci la grandezza di un cassetto (${locBits} bit) e la memoria totale (${M}). Manca il bus.`,
    B: `Conosci la grandezza di un cassetto (${locBits} bit) e il bus (${addr} bit). Manca la memoria totale.`,
    C: `Conosci la memoria totale (${M}) e il bus (${addr} bit). Manca la grandezza di un cassetto.` }[e.type];
  T.type = { kind: "choice", t: "Capisco cosa cerco",
    q: "Leggi l'ultima domanda della traccia, quella col punto interrogativo. Cosa ti chiede di trovare?",
    opts: ["Il bus degli indirizzi", "La memoria totale", "La grandezza di una locazione"], ans: { A: 0, B: 1, C: 2 }[e.type],
    hint: `Ignora i numeri e guarda solo la domanda finale. I tre tipi sono nel ${pass(7)}.`,
    exp: `È un esercizio di <b>tipo ${e.type}</b>. ${know}`, anim: () => A.eq(e, false) };
  T.units = { kind: "choice", t: "Metto le unità d'accordo",
    q: `La locazione è data in <b>bit</b> (${locBits} bit), la memoria si misura in <b>byte</b>. Cosa fai con i ${locBits} bit?`,
    opts: ["Divido per 8", "Moltiplico per 8", "Li lascio in bit"], ans: 0,
    hint: "Un byte è un gruppo di 8 bit. Se metti i bit in gruppi da 8, ottieni un numero più grande o più piccolo?",
    exp: `1 byte = 8 bit, quindi da bit a byte si divide per 8 (${pass(1)}). Mescolare bit e byte nello stesso conto darebbe un risultato sbagliato.` };
  T.locB = { kind: "num", t: "Converto la locazione in byte", q: `${locBits} bit ÷ 8 = ?`, post: "byte", ans: locB,
    hint: `Quanti gruppi da 8 ci stanno in ${locBits}? Prova: 8 × 2 = 16, 8 × 4 = 32...`,
    exp: `Ogni cassetto è grande <b>${locB} byte</b>, cioè ${p(eb)} byte.`, anim: () => A.bits(locBits) };
  const ma = mem.r, mk_ = mem.k;
  T.mem = { kind: "num", t: "Scrivo la memoria come potenza di 2", q: `Scrivi ${M} come potenza di 2 (in byte).`, pre: true, post: "byte", ans: me,
    hint: `Spezzalo in due: ${mem.val} = ${p("?")} (tabella del ${pass(4)}) e 1 ${mem.unit} = ${p(mk_)} byte. Poi moltiplichi, cioè sommi gli esponenti (${pass(6)}).`,
    exp: ma === 0 ? `${M} = 1 × ${p(mk_)} = <b>${p(me)} byte</b>.` : `${M} = ${mem.val} × ${p(mk_)} = ${p(ma)} × ${p(mk_)} = ${p(ma + "+" + mk_)} = <b>${p(me)} byte</b>.`,
    anim: () => A.chain(ma === 0 ? [M, `1 × ${p(mk_)} byte`, `<b>${p(me)} byte</b>`]
      : [M, `${mem.val} × ${p(mk_)}`, `${p(ma)} × ${p(mk_)}`, `esponenti: ${ma} + ${mk_}`, `<b>${p(me)} byte</b>`], "Il numero diventa potenza di 2, l'unità pure, poi si sommano gli esponenti.") };
  T.cells = { kind: "num", t: "Conto i cassetti dal bus", q: `Il bus ha ${addr} fili. Quanti cassetti riesce a numerare?`, pre: true, post: "cassetti", ans: addr,
    hint: `Ogni filo in più raddoppia i cassetti: 1 filo ${p(1)}, 2 fili ${p(2)}, 3 fili ${p(3)}... e con ${addr} fili? (${pass(3)})`,
    exp: `Con ${addr} fili si scrivono ${p(addr)} indirizzi diversi: ci sono <b>${p(addr)} cassetti</b>.`, anim: () => A.doubling(addr) };
  const op = {
    A: { q: "Sai quanto è grande tutta la memoria e quanto è grande un cassetto. Come trovi quanti cassetti ci sono?",
      opts: ["memoria ÷ grandezza di un cassetto", "memoria × grandezza di un cassetto", "grandezza di un cassetto ÷ memoria"],
      exp: `Quante scatole da 2 kg servono per fare 10 kg? Si divide: 10 ÷ 2. Qui è uguale: memoria ÷ grandezza di un cassetto (${pass(5)}).` },
    B: { q: "Sai quanti cassetti ci sono e quanto è grande ognuno. Come trovi la memoria totale?",
      opts: ["cassetti × grandezza di un cassetto", "cassetti ÷ grandezza di un cassetto", "cassetti + grandezza di un cassetto"],
      exp: `10 scatole da 2 kg fanno 10 × 2 = 20 kg. Qui è uguale: cassetti × grandezza di un cassetto (${pass(5)}).` },
    C: { q: "Sai quanto è grande tutta la memoria e quanti cassetti ci sono. Come trovi la grandezza di un cassetto?",
      opts: ["memoria ÷ cassetti", "memoria × cassetti", "cassetti ÷ memoria"],
      exp: `20 kg divisi in 10 scatole uguali: ogni scatola pesa 20 ÷ 10 = 2 kg. Qui è uguale: memoria ÷ cassetti (${pass(5)}).` },
  }[e.type];
  T.op = { kind: "choice", t: "Scelgo l'operazione", q: op.q, opts: op.opts, ans: 0, exp: op.exp, anim: () => A.fill(),
    hint: `Pensa alla formula: memoria totale = cassetti × grandezza di un cassetto (${pass(5)}). Cosa ti manca?` };
  const div = (a, b, r, what) => ({ kind: "num", t: "Faccio il conto con le potenze", q: `${p(a)} ÷ ${p(b)} = ?`, pre: true, post: what, ans: r,
    hint: `Dividere potenze di 2 vuol dire <b>sottrarre</b> gli esponenti: ${a} - ${b} (${pass(6)}).`,
    exp: `${p(a)} ÷ ${p(b)} = ${p(a + "-" + b)} = <b>${p(r)} ${what}</b>.`,
    anim: () => A.chain([`${p(a)} ÷ ${p(b)}`, `esponenti: ${a} - ${b}`, `<b>${p(r)} ${what}</b>`], "Nella divisione gli esponenti si sottraggono.") });
  T.opNum = e.type === "A" ? div(me, eb, addr, "cassetti") : e.type === "C" ? div(me, addr, eb, "byte")
    : { kind: "num", t: "Faccio il conto con le potenze", q: `${p(addr)} × ${p(eb)} = ?`, pre: true, post: "byte", ans: me,
      hint: `Moltiplicare potenze di 2 vuol dire <b>sommare</b> gli esponenti: ${addr} + ${eb} (${pass(6)}).`,
      exp: `${p(addr)} × ${p(eb)} = ${p(addr + "+" + eb)} = <b>${p(me)} byte</b>.`,
      anim: () => A.chain([`${p(addr)} × ${p(eb)}`, `esponenti: ${addr} + ${eb}`, `<b>${p(me)} byte</b>`], "Nella moltiplicazione gli esponenti si sommano.") };
  T.wires = { kind: "num", t: "Trovo i fili del bus", q: `Devi numerare ${p(addr)} cassetti. Quanti fili deve avere il bus?`, post: "bit", ans: addr,
    hint: `Con n fili si numerano ${p("n")} cassetti. Guarda l'esponente (${pass(3)}).`,
    exp: `Il bus degli indirizzi è di <b>${addr} bit</b>: ${addr} fili, ognuno porta un bit dell'indirizzo.`, anim: () => A.wires(addr) };
  T.unit = { kind: "final", t: "Traduco in KB, MB o GB", q: `Scrivi ${p(me)} byte in un'unità comoda.`,
    hint: `Stacca 10 (KB), 20 (MB) o 30 (GB) dall'esponente ${me}, scegliendo l'unità più grande che ci sta. Quello che resta, come potenza di 2, è il numero davanti (${pass(4)}).`,
    exp: mem.r === 0 ? `${p(me)} byte = <b>1 ${mem.unit}</b>.` : `${p(me)} = ${p(mem.r)} × ${p(mem.k)} = ${mem.val} × 1 ${mem.unit} = <b>${M}</b>.`,
    anim: () => A.chain(mem.r === 0 ? [`${p(me)} byte`, `<b>1 ${mem.unit}</b>`] : [`${p(me)} byte`, `${p(mem.r)} × ${p(mem.k)}`, `${mem.val} × 1 ${mem.unit}`, `<b>${M}</b>`], "Si stacca dall'esponente la parte che corrisponde all'unità."),
    ansText: M };
  T.bytes = { kind: "num", t: "Leggo la potenza", q: `Quanto fa ${p(eb)}?`, post: "byte", ans: locB,
    hint: `${p(0)} = 1, ${p(1)} = 2, ${p(2)} = 4, ${p(3)} = 8... (tabella del ${pass(4)}).`,
    exp: `${p(eb)} = ${locB}: ogni cassetto è di <b>${locB} byte</b>.` };
  T.bits = { kind: "num", t: "Porto il risultato in bit", q: `Quanti bit sono ${locB} byte?`, post: "bit", ans: locBits,
    hint: "Ogni byte contiene 8 bit: moltiplica per 8.", exp: `${locB} × 8 = <b>${locBits} bit</b>.`, anim: () => A.bits(locBits, true) };
  return { A: [T.type, T.units, T.locB, T.mem, T.op, T.opNum, T.wires],
    B: [T.type, T.cells, T.units, T.locB, T.op, T.opNum, T.unit],
    C: [T.type, T.mem, T.cells, T.op, T.opNum, T.bytes, T.bits] }[e.type];
}
const METHOD = {
  A: ["Leggo la domanda: cerco il bus.", "Locazione da bit a byte: divido per 8.", "Memoria come potenza di 2: numero × unità, sommo gli esponenti.",
    "Cassetti = memoria ÷ grandezza: sottraggo gli esponenti.", "L'esponente dei cassetti è il numero di bit del bus."],
  B: ["Leggo la domanda: cerco la memoria totale.", "Cassetti = 2 elevato ai bit del bus.", "Locazione da bit a byte: divido per 8 e la scrivo come potenza di 2.",
    "Memoria = cassetti × grandezza: sommo gli esponenti.", "Traduco: stacco 10 (KB), 20 (MB) o 30 (GB) dall'esponente."],
  C: ["Leggo la domanda: cerco la grandezza di una locazione.", "Memoria come potenza di 2: numero × unità, sommo gli esponenti.", "Cassetti = 2 elevato ai bit del bus.",
    "Grandezza = memoria ÷ cassetti: sottraggo gli esponenti e leggo i byte.", "Se servono i bit: moltiplico per 8."],
};
function result(e) {
  return { A: `Il bus degli indirizzi è di ${e.addr} bit.`, B: `La memoria indirizzabile è di ${e.M} (${p(e.me)} byte).`,
    C: `Ogni locazione è di ${e.locB} byte, cioè ${e.locBits} bit.` }[e.type];
}
function check(e) {
  if (e.type === "B") return `${e.M} = ${p(e.me)} byte. Divido per la grandezza di un cassetto: ${p(e.me)} ÷ ${p(e.eb)} = ${p(e.addr)} cassetti, proprio quelli che si numerano con ${e.addr} bit.`;
  return `${p(e.addr)} cassetti × ${p(e.eb)} byte = ${p(e.me)} byte = ${e.M}. Torna con la traccia.`;
}
const ansText = t => t.kind === "choice" ? t.opts[t.ans] : t.ansText || `${t.pre ? p(t.ans) : t.ans} ${t.post}`;
const num = s => { const t = String(s).trim().replace(",", "."); return t === "" ? NaN : Number(t); };
function checkFinal(e, v, u) {
  if (isNaN(v) || v <= 0) return null;
  if (e.type === "A") return v === e.addr;
  if (e.type === "B") { const l = Math.log2(v); return Number.isInteger(l) && l + UNIT[u] === e.me; }
  return (u === "byte" ? v * 8 : v) === e.locBits;
}

/* ================= motore: lo studente svolge i passi ================= */
const head = (e, title) => `<div class="banner"><h2>${title}</h2><span class="tag ${e.type}">Tipo ${e.type}</span></div>
  <div class="trace"><span class="lbl">La traccia</span>${e.trace}</div>`;
function doneTask(t, k, n, revealed) {
  return `<li class="task done${revealed ? " rev" : ""}"><span class="tn">${k + 1}/${n}</span><h4>${t.t}</h4><p class="q">${t.q}</p>
    <p class="ans">${revealed ? "Ecco la risposta:" : "Giusto:"} <b>${ansText(t)}</b></p><p class="exp">${t.exp}</p>${t.anim ? t.anim() : ""}</li>`;
}
function activeTask(t, k, n) {
  let inp;
  if (t.kind === "choice") inp = `<div class="opts">${t.opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>`;
  else if (t.kind === "final") inp = `<div class="ask"><input id="v" inputmode="numeric" autocomplete="off" aria-label="Valore"><select id="u" aria-label="Unità"><option>byte</option><option>KB</option><option>MB</option><option>GB</option></select><button class="btn primary" id="ck">Controlla</button></div>`;
  else inp = `<div class="ask">${t.pre ? `<span class="pre">2^</span>` : ""}<input id="v" inputmode="numeric" autocomplete="off" aria-label="Risposta"><span>${t.post}</span><button class="btn primary" id="ck">Controlla</button></div>`;
  return `<li class="task active"><span class="tn">${k + 1}/${n}</span><h4>${t.t}</h4><p class="q">${t.q}</p>${inp}
    <div class="fb" aria-live="polite"></div><button class="link help" type="button">Non so come fare, aiutami</button></li>`;
}
function runGuided(box, e, title, onDone, extraEnd = "") {
  const ts = tasks(e), n = ts.length;
  let i = 0, err = 0, helped = 0, clean = true;
  box.innerHTML = `<div class="card run">${head(e, title)}<ol class="tasks"></ol><div class="endzone"></div></div>`;
  const ol = $(".tasks", box);
  const next = revealed => {
    $(".task.active", ol).outerHTML = doneTask(ts[i], i, n, revealed);
    i++; err = 0; helped = 0;
    if (i < n) { ol.insertAdjacentHTML("beforeend", activeTask(ts[i], i, n)); bind(); }
    else finish();
  };
  const finish = () => {
    $(".endzone", box).innerHTML = `<div class="ok result">${result(e)}</div><p><b>Controllo:</b> ${check(e)}</p>${A.eq(e, true)}
      <div class="method"><h4>Il ragionamento da rifare a mente</h4><ol>${METHOD[e.type].map(s => `<li>${s}</li>`).join("")}</ol>
      <p class="small">${clean ? "Tutto da solo, senza aiuti." : "Ti è servito un aiuto: rifallo più tardi senza guardare, solo con questi 5 punti in testa."}</p></div>${extraEnd}`;
    $(".endzone", box).scrollIntoView({ block: "start", behavior: "smooth" });
    onDone && onDone(clean);
  };
  const bind = () => {
    const li = $(".task.active", ol), t = ts[i], fb = $(".fb", li);
    const wrong = () => {
      err++; clean = false;
      fb.innerHTML = `<p class="no">Non è così.</p><p class="hint">Suggerimento: ${t.hint}</p>` +
        (err >= 2 ? `<button class="btn ghost" data-show>Mostrami questo passo</button>` : "");
    };
    $(".help", li).onclick = () => {
      clean = false; helped++;
      if (helped === 1) fb.innerHTML = `<p class="hint">Suggerimento: ${t.hint}</p><p class="small">Prova adesso. Se ancora non ti viene, tocca di nuovo “aiutami” e ti mostro il passo.</p>`;
      else next(true);
    };
    li.addEventListener("click", ev => { if (ev.target.closest("[data-show]")) next(true); });
    if (t.kind === "choice") {
      $$(".opt", li).forEach(b => b.onclick = () => {
        if (+b.dataset.i === t.ans) { b.classList.add("right"); $$(".opt", li).forEach(x => x.disabled = true); setTimeout(() => next(false), 450); }
        else { b.classList.add("wrong"); b.disabled = true; wrong(); }
      });
    } else {
      const go = () => {
        const v = num($("#v", li).value);
        if (isNaN(v)) { fb.innerHTML = `<p class="no">Scrivi un numero.</p>`; return; }
        const ok = t.kind === "final" ? checkFinal(e, v, $("#u", li).value) : v === t.ans;
        ok ? next(false) : wrong();
      };
      $("#ck", li).onclick = go; $("#v", li).onkeydown = ev => { if (ev.key === "Enter") go(); };
      $("#v", li).focus({ preventScroll: true });
    }
    if (i > 0) li.scrollIntoView({ block: "nearest" });
  };
  ol.insertAdjacentHTML("beforeend", activeTask(ts[0], 0, n)); bind();
}

/* ================= percorso ================= */
const FL = (q, opts, ans, exp) => ({ k: "flash", q, opts, ans, exp });
const PASS = [
  { t: "Bit e byte", anim: () => A.bits(16), html: `
    <p>Il <b>bit</b> è la cosa più piccola che un computer sa memorizzare. Vale solo <b>0</b> oppure <b>1</b>, come una lampadina spenta o accesa.</p>
    <p>Da solo un bit dice poco, così i bit si mettono in gruppi da 8. Un gruppo di 8 bit si chiama <b>byte</b>.</p>
    <div class="key">1 byte = 8 bit. Da bit a byte si <b>divide per 8</b>. Da byte a bit si <b>moltiplica per 8</b>.</div>
    <div class="tbl"><table><thead><tr><th>bit</th><th>÷ 8</th><th>byte</th></tr></thead><tbody>
    <tr><td>8</td><td>8 ÷ 8</td><td>1</td></tr><tr><td>16</td><td>16 ÷ 8</td><td>2</td></tr><tr><td>32</td><td>32 ÷ 8</td><td>4</td></tr><tr><td>64</td><td>64 ÷ 8</td><td>8</td></tr><tr><td>128</td><td>128 ÷ 8</td><td>16</td></tr></tbody></table></div>
    <div class="warn"><b>Occhio alla B.</b> B maiuscola = byte, b minuscola = bit. Negli esercizi le memorie (KB, MB, GB) sono in <b>byte</b>, le locazioni sono date in <b>bit</b>. Per questo quasi sempre c'è da trasformare i bit in byte.</div>` },
  FL("32 bit sono quanti byte?", ["4 byte", "32 byte", "256 byte"], 0, "32 ÷ 8 = 4. Da bit a byte si divide per 8."),
  FL("In “4 MB” la B maiuscola vuol dire...", ["byte", "bit"], 0, "B maiuscola = byte. La b minuscola sarebbe bit."),
  { t: "La memoria è una cassettiera", anim: () => A.drawers(), html: `
    <p>Immagina la memoria centrale come una cassettiera enorme, con tantissimi cassetti tutti uguali.</p>
    <ul><li>Ogni cassetto è una <b>locazione di memoria</b>. Dentro ci sono dei bit, e tutti i cassetti sono grandi uguale. “Locazioni di 16 bit” vuol dire che <b>ogni</b> cassetto contiene 16 bit.</li>
    <li>Ogni cassetto ha un numero: 0, 1, 2, 3... È il suo <b>indirizzo</b>. Il processore lo usa per dire “voglio proprio quel cassetto”, come il numero civico di una casa.</li>
    <li>Tutti i cassetti messi insieme sono la <b>memoria totale</b> (detta anche capacità complessiva o memoria indirizzabile).</li></ul>` },
  FL("Il numero scritto su ogni cassetto si chiama...", ["indirizzo", "locazione", "bus"], 0, "Il cassetto è la locazione, il suo numero è l'indirizzo."),
  FL("“Locazioni di 16 bit” vuol dire che...", ["ogni cassetto contiene 16 bit", "ci sono 16 cassetti", "la memoria totale è di 16 bit"], 0, "La grandezza della locazione è quella di un singolo cassetto. Tutti i cassetti sono uguali."),
  { t: "Il bus degli indirizzi", anim: () => A.bus(), html: `
    <p>Il processore dice alla memoria quale cassetto vuole mandando il suo indirizzo su un fascio di fili: il <b>bus degli indirizzi</b>. Su ogni filo passa un bit, 0 oppure 1.</p>
    <p>La “grandezza del bus” è <b>quanti fili ha</b>, cioè di quanti bit è fatto un indirizzo.</p>
    <div class="demo" id="bus-demo"><div class="demo-head"><b>Ora prova tu</b>
      <div class="seg" role="group" aria-label="Numero di fili"><span>Fili:</span><button data-n="1">1</button><button data-n="2">2</button><button data-n="3" class="on">3</button><button data-n="4">4</button></div></div>
      <p class="small">Tocca gli interruttori: cambi i bit sui fili e vedi quale cassetto si accende. Aggiungi un filo e guarda quanti cassetti diventano.</p>
      <div class="demo-body"><div class="wires" id="wires"></div><div class="mini-drawers" id="mini-drawers"></div></div><p class="demo-out" id="demo-out"></p></div>
    <div class="ok">Con un bus di <b>n</b> bit si numerano <b>${p("n")} cassetti</b>. Al contrario: se i cassetti sono ${p(21)}, il bus è di <b>21</b> bit. L'esponente è il numero di fili.</div>
    <div class="warn"><b>Stessa cosa, parole diverse.</b> “Bus degli indirizzi di 28 bit” e “indirizzi di 28 bit” vogliono dire la stessa cosa: 28 fili.</div>` },
  FL("Con 4 fili, quanti cassetti puoi numerare?", ["16", "8", "4"], 0, `Ogni filo raddoppia: 2, 4, 8, 16. Cioè ${p(4)} = 16.`),
  FL(`Se i cassetti sono ${p(12)}, il bus degli indirizzi è di...`, ["12 bit", "4096 bit", "24 bit"], 0, "L'esponente è il numero di fili, quindi 12 bit."),
  { t: "KB, MB, GB e le potenze di 2", anim: () => A.bars(), html: `
    <p>${p(5)} vuol dire 2 moltiplicato per se stesso 5 volte: 2 × 2 × 2 × 2 × 2 = 32. Il numero piccolo in alto è l'<b>esponente</b>.</p>
    <div class="pow">${Array.from({ length: 11 }, (_, i) => `<div class="pw"><b>${p(i)}</b><span>${2 ** i}</span></div>`).join("")}</div>
    <p>Le unità della memoria vanno a potenze di 2:</p>
    <div class="tbl"><table><thead><tr><th>Unità</th><th>Byte</th><th>In numeri</th></tr></thead><tbody>
    <tr><td><b>1 KB</b></td><td>${p(10)}</td><td>1.024</td></tr><tr><td><b>1 MB</b></td><td>${p(20)}</td><td>1.048.576</td></tr><tr><td><b>1 GB</b></td><td>${p(30)}</td><td>1.073.741.824</td></tr></tbody></table></div>
    <div class="key">Trucco: KB = 10, MB = 20, GB = 30. Si sale di 10 ogni volta.</div>
    <p>Esempio: <b>4 MB</b> = 4 × ${p(20)} byte. In tabella 4 = ${p(2)}, quindi 4 MB = ${p(2)} × ${p(20)} = ${p(22)} byte. L'ultimo passaggio lo vedi al ${pass(6)}.</p>` },
  FL("1 MB è uguale a...", [`${p(20)} byte`, `${p(10)} byte`, "1000 bit"], 0, "KB = 10, MB = 20, GB = 30."),
  FL(`Quanto fa ${p(9)}?`, ["512", "18", "256"], 0, `Raddoppia partendo da 1: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512. ${p(8)} = 256, quindi ${p(9)} = 512.`),
  { t: "L'unica formula che serve", anim: () => A.fill(), html: `
    <div class="key center"><b>MEMORIA TOTALE = NUMERO DI CASSETTI × GRANDEZZA DI UN CASSETTO</b></div>
    <p>E il numero di cassetti è ${p("n")}, con n = bit del bus (${pass(3)}).</p>
    <p>Se conosci due delle tre cose, trovi sempre la terza:</p>
    <ul><li>manca la memoria totale: <b>moltiplichi</b> cassetti × grandezza;</li>
    <li>manca la grandezza di un cassetto: <b>dividi</b> memoria ÷ cassetti;</li>
    <li>mancano i cassetti (cioè il bus): <b>dividi</b> memoria ÷ grandezza e leggi l'esponente.</li></ul>` },
  FL("16 cassetti da 4 byte. Quanta memoria in tutto?", ["64 byte", "20 byte", "4 byte"], 0, "Cassetti × grandezza: 16 × 4 = 64 byte."),
  FL("Memoria di 32 byte, 8 cassetti. Quanto è grande un cassetto?", ["4 byte", "256 byte", "24 byte"], 0, "Memoria ÷ cassetti: 32 ÷ 8 = 4 byte."),
  { t: "Due regole sulle potenze", anim: () => A.powers(), html: `
    <div class="tbl"><table><thead><tr><th>Operazione</th><th>Regola</th><th>Verifica</th></tr></thead><tbody>
    <tr><td><b>Moltiplicare</b></td><td>si <b>sommano</b> gli esponenti<br>${p("a")} × ${p("b")} = ${p("a+b")}</td><td>${p(3)} × ${p(2)} = ${p(5)}<br>8 × 4 = 32</td></tr>
    <tr><td><b>Dividere</b></td><td>si <b>sottraggono</b> gli esponenti<br>${p("a")} ÷ ${p("b")} = ${p("a-b")}</td><td>${p(5)} ÷ ${p(2)} = ${p(3)}<br>32 ÷ 4 = 8</td></tr></tbody></table></div>
    <p>Per <b>tradurre in KB, MB, GB</b> si usa la stessa regola: ${p(23)} byte = ${p(3)} × ${p(20)} byte = 8 × 1 MB = <b>8 MB</b>. Si stacca 10, 20 o 30 dall'esponente e quello che resta dà il numero davanti.</p>` },
  FL(`${p(7)} × ${p(3)} = ?`, [p(10), p(21), p(4)], 0, "Moltiplicando si sommano gli esponenti: 7 + 3 = 10."),
  FL(`${p(20)} ÷ ${p(4)} = ?`, [p(16), p(5), p(24)], 0, "Dividendo si sottraggono gli esponenti: 20 - 4 = 16."),
  { t: "I tre tipi di esercizio", anim: () => A.types(), html: `
    <p>Ogni esercizio ti dà <b>due</b> delle tre cose della formula e chiede la terza. Basta leggere la domanda finale:</p>
    <div class="types"><div class="type"><span class="tag A">Tipo A</span><p>“Quanto è grande il <b>bus degli indirizzi</b>?”</p></div>
    <div class="type"><span class="tag B">Tipo B</span><p>“Quanta <b>memoria</b> riusciamo a indirizzare?” / “capacità complessiva”</p></div>
    <div class="type"><span class="tag C">Tipo C</span><p>“<b>Dimensione di ogni locazione</b>?” / “quanti bit contiene ogni locazione?”</p></div></div>
    <div class="ok"><b>Il metodo, sempre uguale</b><ol><li>Leggo la domanda e capisco il tipo.</li><li>Porto tutto in byte e scrivo tutto come potenza di 2.</li>
    <li>Uso la formula: moltiplico o divido (sommo o sottraggo gli esponenti).</li><li>Traduco il risultato nell'unità che chiede la traccia.</li><li>Controllo facendo il conto al contrario.</li></ol></div>` },
  FL("“Quanta memoria riusciamo complessivamente a indirizzare?” È di tipo...", ["A · bus", "B · memoria", "C · locazione"], 1, "Chiede la memoria totale: tipo B."),
  FL("“Quanti bit contiene ogni singola locazione?” È di tipo...", ["A · bus", "B · memoria", "C · locazione"], 2, "Chiede la grandezza di un cassetto: tipo C."),
];
const passIdx = PASS.reduce((a, s, i) => (s.k !== "flash" && a.push(i), a), []);
let cur = Math.min(store.get("mdl-pos", 0), PASS.length);
let reached = Math.max(store.get("mdl-reach", 0), cur);
function renderJump() {
  $("#jump").innerHTML = passIdx.map((ix, n) => {
    const on = cur >= ix && (n === passIdx.length - 1 ? cur < PASS.length : cur < passIdx[n + 1]);
    return `<button class="jp${on ? " on" : ""}" data-ix="${ix}" ${ix > reached ? "disabled" : ""} aria-label="Passaggio ${n + 1}">${n + 1}</button>`;
  }).join("") + `<button class="jp${cur >= PASS.length ? " on" : ""}" data-ix="${PASS.length}" ${reached < PASS.length ? "disabled" : ""} aria-label="Fine"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button>`;
  $("#pbar").style.width = `${Math.min(100, cur / PASS.length * 100)}%`;
}
function go(i, scroll = true) {
  cur = i; reached = Math.max(reached, i); store.set("mdl-pos", cur); store.set("mdl-reach", reached);
  renderScreen(); renderJump(); if (scroll) $("#jump").scrollIntoView({ block: "start" });
}
function renderScreen() {
  const sc = $("#screen");
  if (cur >= PASS.length) {
    sc.innerHTML = `<div class="card screen"><h2 class="st">Percorso completato</h2>${A.eq(ORIG[0], true)}
      <p>Hai tutto quello che serve. Adesso tocca a te: risolvi gli esercizi della scheda un passo alla volta.</p>
      <div class="row"><a class="btn primary" href="#esercizi">Vai agli esercizi</a><button class="btn" id="restart">Ricomincia il percorso</button></div></div>`;
    $("#restart").onclick = () => go(0);
    return;
  }
  const s = PASS[cur], prev = cur > 0 ? `<button class="btn ghost" id="bk">Indietro</button>` : "";
  if (s.k === "flash") {
    sc.innerHTML = `<div class="card screen flash"><div class="flash-h"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>Domanda flash</div>
      <p class="fq">${s.q}</p><div class="opts">${s.opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
      <div class="fb" aria-live="polite"></div><div class="row nav">${prev}<button class="btn primary" id="nx" disabled>Avanti</button></div></div>`;
    let wrong = 0;
    $$(".opt", sc).forEach(b => b.onclick = () => {
      if (+b.dataset.i === s.ans) {
        b.classList.add("right"); $$(".opt", sc).forEach(x => x.disabled = true);
        $(".fb", sc).innerHTML = `<p class="good">${wrong ? "Ecco, ora sì." : "Esatto!"}</p><p>${s.exp}</p>`;
        $("#nx").disabled = false; $("#nx").focus();
      } else {
        wrong++; b.classList.add("wrong"); b.disabled = true;
        $(".fb", sc).innerHTML = `<p class="no">No. Ripensaci e scegli un'altra risposta.</p>`;
      }
    });
  } else {
    const n = passIdx.indexOf(cur) + 1;
    sc.innerHTML = `<div class="card screen"><span class="kicker">Passaggio ${n} di ${passIdx.length}</span><h2 class="st">${s.t}</h2>${s.anim()}${s.html}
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
    $("#wires").innerHTML = v.map((b, i) => `<div class="wire2"><button class="sw ${b ? "one" : ""}" data-i="${i}" aria-label="Filo ${i + 1}, vale ${b}">${b}</button>filo ${i + 1}</div>`).join("");
    const a = parseInt(v.join(""), 2);
    $("#mini-drawers").innerHTML = Array.from({ length: 2 ** n }, (_, i) => `<div class="md ${i === a ? "on" : ""}"><b>${i}</b>${i.toString(2).padStart(n, "0")}</div>`).join("");
    $("#demo-out").innerHTML = `Sui fili passa ${v.join(" ")}: è l'indirizzo ${a}. Con ${n} fil${n > 1 ? "i" : "o"} ci sono ${2 ** n} cassetti = ${p(n)}.`;
  };
  $("#bus-demo").addEventListener("click", ev => {
    const w = ev.target.closest(".sw"), s = ev.target.closest(".seg button");
    if (w) { v[+w.dataset.i] ^= 1; render(); }
    if (s) { n = +s.dataset.n; $$("#bus-demo .seg button").forEach(b => b.classList.toggle("on", b === s)); render(); }
  });
  render();
}

/* ================= esercizi della scheda ================= */
let filt = "all", doneSet = new Set(store.get("mdl-done", [])), shownEx = 0;
function renderList() {
  $("#ex-list").innerHTML = ORIG.filter(e => filt === "all" || e.type === filt).map(e =>
    `<button class="ex-item${doneSet.has(e.n) ? " done" : ""}" data-n="${e.n}"><span class="h"><strong>Esercizio ${e.n}</strong><span class="tag ${e.type}">Tipo ${e.type}</span></span><p>${e.trace}</p>${doneSet.has(e.n) ? `<span class="tick">Risolto</span>` : ""}</button>`).join("");
}
function showEx(n) {
  if (shownEx === n) return;
  shownEx = n;
  const e = ORIG[n - 1], box = $("#ex-detail");
  box.innerHTML = `<div class="row" style="margin:16px 0"><a class="btn ghost" href="#esercizi">← Tutti gli esercizi</a></div><div id="ex-run"></div>`;
  const nav = `<div class="row" style="margin-top:14px"><button class="btn" id="again">Rifallo da capo</button>${n < 15 ? `<a class="btn primary" href="#es-${n + 1}">Esercizio ${n + 1} →</a>` : `<a class="btn primary" href="#allenati">Vai ad allenarti</a>`}</div>`;
  runGuided($("#ex-run"), e, `Esercizio ${e.n}`, () => {
    doneSet.add(n); store.set("mdl-done", [...doneSet]); renderList();
    $("#again").onclick = () => { shownEx = 0; showEx(n); };
  }, nav);
}

/* ================= allenamento ================= */
const P = { type: "mix", mode: "guided", last: "", ch: null };
let stats = Object.assign({ done: 0, ok: 0, streak: 0, best: 0 }, store.get("mdl-stats", {}));
function record(good) {
  stats.done++; if (good) { stats.ok++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
  store.set("mdl-stats", stats); renderStats();
}
function renderStats() {
  $("#stats").innerHTML = [["Risolti", stats.done], ["Senza aiuti", stats.ok], ["Serie", stats.streak], ["Record", stats.best]]
    .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("") + `<button class="reset" id="rs">Azzera statistiche</button>`;
  $("#rs").onclick = () => { stats = { done: 0, ok: 0, streak: 0, best: 0 }; store.set("mdl-stats", stats); renderStats(); };
}
function generate(type) {
  const t = type === "mix" ? pick(["A", "B", "C"]) : type;
  let e;
  do {
    const loc = pick([8, 16, 32, 64, 128]), eb = L2(loc / 8);
    e = mk(t, loc, ri(Math.max(8, 10 - eb), Math.min(34, 39 - eb)));
  } while (e.trace === P.last);
  P.last = e.trace;
  return e;
}
function finalAsk(e) {
  if (e.type === "A") return `<label for="v">Bus degli indirizzi:</label><input id="v" inputmode="numeric" autocomplete="off"><span>bit</span>`;
  if (e.type === "B") return `<label for="v">Memoria totale:</label><input id="v" inputmode="numeric" autocomplete="off"><select id="u" aria-label="Unità"><option>byte</option><option>KB</option><option>MB</option><option>GB</option></select>`;
  return `<label for="v">Ogni locazione:</label><input id="v" inputmode="numeric" autocomplete="off"><select id="u" aria-label="Unità"><option>bit</option><option>byte</option></select>`;
}
function newPractice() {
  const e = generate(P.type), box = $("#practice");
  const title = P.ch ? `Sfida · ${P.ch.i + 1} di 10` : "Nuovo esercizio";
  if (P.mode === "guided" && !P.ch) {
    runGuided(box, e, title, clean => { record(clean); $("#nx2").onclick = newPractice; }, `<div class="row"><button class="btn primary" id="nx2">Nuovo esercizio</button></div>`);
  } else {
    box.innerHTML = `<div class="card run">${P.ch ? `<div class="progress"><i style="width:${P.ch.i * 10}%"></i></div>` : ""}${head(e, title)}
      <p class="small">Fai i conti su un foglio, come in verifica, e scrivi solo il risultato.</p>
      <div class="ask">${finalAsk(e)}<button class="btn primary" id="ck">Controlla</button></div><div class="fb" aria-live="polite"></div></div>`;
    const goF = () => {
      const v = num($("#v").value), good = checkFinal(e, v, $("#u")?.value);
      if (good === null) { $(".fb", box).innerHTML = `<p class="no">Scrivi un numero.</p>`; return; }
      $("#ck").disabled = $("#v").disabled = true;
      record(good); if (P.ch) P.ch.res.push({ e, good });
      const last = P.ch && P.ch.i >= 9, ts = tasks(e);
      $(".fb", box).innerHTML = `<div class="${good ? "ok" : "bad"}"><b>${good ? "Giusto!" : "Sbagliato."}</b> ${result(e)}</div>
        <details${good ? "" : " open"}><summary>Rivedi il ragionamento passo passo</summary><ol class="tasks">${ts.map((t, k) => doneTask(t, k, ts.length, false)).join("")}</ol>${A.eq(e, true)}</details>
        <div class="row"><button class="btn primary" id="nx">${P.ch ? (last ? "Vedi il punteggio" : "Avanti") : "Nuovo esercizio"}</button></div>`;
      $("#nx").onclick = () => { if (P.ch) { P.ch.i++; if (P.ch.i >= 10) return endChallenge(); } newPractice(); };
      $("#nx").focus();
    };
    $("#ck").onclick = goF; $("#v").onkeydown = ev => { if (ev.key === "Enter") goF(); };
    $("#v").focus({ preventScroll: true });
  }
  box.firstElementChild.scrollIntoView({ block: "start" });
}
function endChallenge() {
  const r = P.ch.res, ok = r.filter(x => x.good).length;
  const msg = ok === 10 ? "Perfetto. Sei pronto per la verifica." : ok >= 7 ? "Bene. Ripassa quelli sbagliati qui sotto." : ok >= 4 ? "Ci sei quasi. Torna alla modalità guidata sui tipi che sbagli." : "Riparti dal percorso e dalla modalità guidata, poi riprova.";
  $("#practice").innerHTML = `<div class="card run"><h2 class="st">Sfida finita</h2><div class="score">${ok}/10</div><p class="center">${msg}</p>
    <div class="tbl"><table><thead><tr><th>#</th><th>Tipo</th><th>Esito</th><th>Risposta giusta</th></tr></thead><tbody>
    ${r.map((x, i) => `<tr><td>${i + 1}</td><td>${x.e.type}</td><td>${x.good ? "giusto" : "<b class='red'>sbagliato</b>"}</td><td>${result(x.e)}</td></tr>`).join("")}
    </tbody></table></div><button class="btn primary wide" id="again">Nuova sfida</button></div>`;
  P.ch = null;
  $("#again").onclick = () => { P.ch = { i: 0, res: [] }; newPractice(); };
}
const HELP = { guided: "Fai tu ogni passo. Se ti blocchi: prima un suggerimento, poi, se serve, ti mostro il passo.", free: "Scrivi solo il risultato finale, come in verifica. Poi puoi rivedere il ragionamento.", challenge: "10 esercizi di fila, solo il risultato finale. Alla fine vedi il punteggio." };
function syncChips() {
  $$("#p-type .chip").forEach(c => c.classList.toggle("on", c.dataset.v === P.type));
  $$("#p-mode .chip").forEach(c => c.classList.toggle("on", c.dataset.v === P.mode));
  $("#mode-help").textContent = HELP[P.mode];
  $("#p-start").textContent = P.mode === "challenge" ? "Inizia la sfida" : "Nuovo esercizio";
}

/* ================= navigazione ================= */
function route() {
  const h = location.hash.slice(1) || "percorso";
  let view = h.startsWith("p-") ? "percorso" : h.startsWith("es-") ? "esercizi" : h;
  if (!["percorso", "esercizi", "allenati"].includes(view)) view = "percorso";
  $$(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  $$(".tabs a").forEach(a => { a.classList.toggle("on", a.dataset.tab === view); a.toggleAttribute("aria-current", a.dataset.tab === view); });
  if (h.startsWith("p-")) {
    const ix = passIdx[+h.slice(2) - 1];
    history.replaceState(null, "", "#percorso");
    if (ix !== undefined) { reached = Math.max(reached, ix); go(ix); return; }
  }
  if (view === "esercizi") {
    const n = h.startsWith("es-") ? +h.slice(3) : 0, ok = n >= 1 && n <= 15;
    $("#ex-detail").hidden = !ok; $("#ex-home").hidden = ok;
    if (ok) showEx(n);
  }
  window.scrollTo(0, 0);
}
document.addEventListener("click", ev => {
  const rp = ev.target.closest(".replay");
  if (rp) { const s = rp.closest(".anim").querySelector(".stage"); s.replaceWith(s.cloneNode(true)); return; }
  const it = ev.target.closest(".ex-item"); if (it) { shownEx = 0; location.hash = "es-" + it.dataset.n; }
  const f = ev.target.closest("#ex-filters .chip");
  if (f) { filt = f.dataset.f; $$("#ex-filters .chip").forEach(c => c.classList.toggle("on", c === f)); renderList(); }
  const j = ev.target.closest(".jp"); if (j && !j.disabled) go(+j.dataset.ix);
  const t = ev.target.closest("#p-type .chip"); if (t) { P.type = t.dataset.v; syncChips(); }
  const m = ev.target.closest("#p-mode .chip"); if (m) { P.mode = m.dataset.v; syncChips(); }
});
$("#p-start").onclick = () => { P.ch = P.mode === "challenge" ? { i: 0, res: [] } : null; newPractice(); };

renderScreen(); renderJump(); renderList(); renderStats(); syncChips();
window.addEventListener("hashchange", route); route();
