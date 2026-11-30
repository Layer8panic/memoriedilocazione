"use strict";
// Animazioni: solo HTML + CSS. Lo stato finale è quello di default, così con "riduci movimento" si vede tutto fermo.
const sp = n => `2<sup>${n}</sup>`;
const d = s => `style="--d:${s.toFixed(2)}s"`;
const fig = (stage, cap) => `<figure class="anim"><div class="stage">${stage}</div><figcaption><span>${cap}</span><button class="replay" type="button" aria-label="Rivedi l'animazione"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Rivedi</button></figcaption></figure>`;
const rb = () => (Math.random() < .5 ? 0 : 1);

const A = {
  // bit che si raggruppano in byte (oppure byte che si riempiono di bit)
  bits(nBits, toBits = false) {
    const nB = nBits / 8, step = Math.min(.06, 2.2 / nBits), small = nBits > 32 ? " sm" : "";
    let h = "", k = 0;
    const tBits = nBits * step;
    for (let g = 0; g < nB; g++) {
      const gd = toBits ? .2 + g * .12 : tBits + .3 + g * .1;
      h += `<span class="byte" ${d(gd)}>`;
      for (let j = 0; j < 8; j++, k++) {
        const bd = toBits ? .2 + nB * .12 + .2 + k * step : k * step;
        h += `<i class="b${small}" ${d(bd)}>${rb()}</i>`;
      }
      h += `<em ${d(gd + .1)}>${g + 1}</em></span>`;
    }
    const end = toBits ? .5 + nB * .12 + tBits : tBits + .5 + nB * .1;
    const cap = toBits ? `${nB} byte × 8 = <b>${nBits} bit</b>` : `${nBits} bit a gruppi da 8 = <b>${nB} byte</b>`;
    return fig(`<div class="bytes">${h}</div><p class="pop res" ${d(end)}>${cap}</p>`,
      toBits ? "Ogni byte si riempie con i suoi 8 bit." : "Ogni quadratino è un bit. Ogni riquadro raccoglie 8 bit: è un byte.");
  },
  // sequenza di passaggi che compaiono uno dopo l'altro
  chain(items, cap) {
    return fig(`<div class="chain">${items.map((t, i) => `${i ? `<span class="arr" ${d(i * .9 - .3)}>→</span>` : ""}<span class="ck${i === items.length - 1 ? " last" : ""}" ${d(i * .9)}>${t}</span>`).join("")}</div>`, cap);
  },
  // cassetti che raddoppiano a ogni filo aggiunto
  doubling(n) {
    const R = Math.min(n, 5), N = 2 ** R;
    let bl = "";
    for (let j = 0; j < N; j++) { const r = j < 2 ? 1 : Math.floor(Math.log2(j)) + 1; bl += `<i class="cell" ${d(r * .8)}></i>`; }
    let cp = "";
    for (let r = 1; r <= R; r++) cp += `<span class="pop" ${d(r * .8)}>${r} bit → ${2 ** r}</span>`;
    if (n > R) cp += `<span class="pop hl" ${d((R + 1) * .8)}>... ${n} bit → ${sp(n)}</span>`;
    return fig(`<div class="cells">${bl}</div><div class="caps">${cp}</div>`, "Ogni bit in più nel bus raddoppia le locazioni che si possono indirizzare.");
  },
  // i fili del bus che si stendono
  wires(n) {
    let w = "";
    for (let i = 0; i < n; i++) w += `<i class="w" ${d(i * Math.min(.08, 2.4 / n))}></i>`;
    return fig(`<div class="wirebox"><span class="cpu">CPU</span><div class="ws">${w}</div><span class="mem">Memoria</span></div><p class="pop res" ${d(n * Math.min(.08, 2.4 / n) + .4)}><b>${n} fili = bus da ${n} bit</b> → ${sp(n)} indirizzi</p>`,
      "Ogni linea è un filo del bus. Su ognuno passa un bit dell'indirizzo.");
  },
  // equazione cassetti × grandezza = memoria
  eq(e, solved) {
    const u = { A: 0, B: 2, C: 1 }[e.type];
    const v = [
      u === 0 && !solved ? ["2<sup>?</sup>", "bus da ? bit"] : [sp(e.addr), `bus da ${e.addr} bit`],
      u === 1 && !solved ? ["?", "da trovare"] : [`${e.locB} byte`, `${e.locBits} bit`],
      u === 2 && !solved ? ["?", "da trovare"] : [`${e.mem.val} ${e.mem.unit}`, `= ${sp(e.me)} byte`]];
    const lab = ["Numero di locazioni", "Dimensione di una locazione", "Capacità della memoria"];
    const box = i => `<div class="eqb pop ${i === u ? (solved ? "sol" : "unk") : ""}" ${d(i === u && solved ? 1.4 : i * .35)}><small>${lab[i]}</small><b>${v[i][0]}</b><small>${v[i][1]}</small></div>`;
    return fig(`<div class="eq">${box(0)}<i class="pop" ${d(.2)}>×</i>${box(1)}<i class="pop" ${d(.55)}>=</i>${box(2)}</div>`,
      solved ? "Il quadro completo: in verde quello che hai trovato." : "In arancione quello che manca.");
  },

  /* ---- animazioni del percorso ---- */
  drawers() {
    const bits = ["01001101", "11100010", "00010111", "10101010", "01110001"];
    const rows = bits.map((b, i) => `<div class="dr${i === 2 ? " open" : ""}" ${d(i * .35)}><span class="addr">${i}</span><div class="box">${[...b].map(c => `<span class="bit">${c}</span>`).join("")}</div></div>`).join("");
    return fig(`<div class="drs">${rows}<p class="pop dots" ${d(1.9)}>... e così via, migliaia di cassetti</p></div>
      <div class="legend"><span class="pop" ${d(2.3)}><b class="o">0 1 2...</b> indirizzo</span><span class="pop" ${d(2.7)}><b>riga</b> locazione</span><span class="pop" ${d(3.1)}><b>quadratino</b> 1 bit</span></div>`,
      "I cassetti arrivano uno alla volta. Il n. 2 si apre: dentro ci sono i suoi bit.");
  },
  bus() {
    const T = .9, n = 3, N = 8;
    const wires = Array.from({ length: n }, (_, k) => {
      const lab = Array.from({ length: N }, (_, s) => `<b class="cyc" style="--d:${(s * T).toFixed(2)}s;--T:${N * T}s">${(s >> (n - 1 - k)) & 1}</b>`).join("");
      return `<div class="wire"><span class="pulse" style="--d:${(k * .3).toFixed(2)}s"></span><span class="bitlab">${lab}</span></div>`;
    }).join("");
    const drs = Array.from({ length: N }, (_, i) => `<div class="md cyc-hl" style="--d:${(i * T).toFixed(2)}s;--T:${N * T}s"><b>${i}</b>${i.toString(2).padStart(n, "0")}</div>`).join("");
    return fig(`<div class="busanim"><span class="cpu">CPU</span><div class="wires3">${wires}</div><div class="mds">${drs}</div></div>`,
      "Il processore manda gli indirizzi 000, 001, 010... uno dopo l'altro: si accende la locazione con quell'indirizzo.");
  },
  bars() {
    let h = "";
    for (let i = 0; i <= 10; i++) h += `<div class="bar" ${d(i * .3)}><span class="v">${2 ** i}</span><i style="height:${Math.max(2, 2 ** i / 1024 * 150)}px"></i><span class="x">${sp(i)}</span></div>`;
    return fig(`<div class="bars">${h}</div><div class="chain"><span class="ck pop" ${d(3.6)}>1 KB = ${sp(10)} byte</span><span class="arr" ${d(4)}>→</span><span class="ck" ${d(4.2)}>1 MB = ${sp(20)} byte</span><span class="arr" ${d(4.6)}>→</span><span class="ck last" ${d(4.8)}>1 GB = ${sp(30)} byte</span></div>`,
      "A ogni passo il numero raddoppia. Dopo 10 raddoppi si arriva a 1024: un KB.");
  },
  fill() {
    let dr = "";
    for (let i = 0; i < 8; i++) dr += `<div class="mini" ${d(i * .2)}><i class="sq" ${d(i * .2 + .1)}></i><i class="sq" ${d(i * .2 + .2)}></i></div>`;
    let tot = "";
    for (let i = 0; i < 16; i++) tot += `<i class="sq g" ${d(2.2 + i * .1)}></i>`;
    return fig(`<div class="minis">${dr}</div><p class="pop" ${d(1.9)}>8 locazioni × 2 byte ciascuna...</p><div class="tot">${tot}</div><p class="pop res" ${d(4)}>= <b>16 byte</b>: è la capacità</p>`,
      "Ogni quadratino è un byte. Messi tutti in fila danno la capacità della memoria.");
  },
  powers() {
    const c = (cls, t) => `<i class="tw ${cls}" ${d(t)}>2</i>`;
    const r1 = `${c("b1", .1)}${c("b1", .25)}${c("b1", .4)}<span class="op pop" ${d(.6)}>×</span>${c("b2", .8)}${c("b2", .95)}`;
    const r2 = `${c("b1", 1.7)}${c("b1", 1.8)}${c("b1", 1.9)}${c("b2", 2)}${c("b2", 2.1)}`;
    const r3 = `${c("b1", 3.4)}${c("b1", 3.5)}${c("b1", 3.6)}${c("b1 x", 3.7)}${c("b1 x", 3.8)}<span class="op pop" ${d(3.9)}>÷</span>${c("b2 x", 4)}${c("b2 x", 4.1)}`;
    return fig(`<div class="pw-row">${r1}<span class="eqt pop" ${d(1.2)}>${sp(3)} × ${sp(2)}</span></div>
      <div class="pw-row">${r2}<span class="eqt pop res" ${d(2.4)}>= ${sp(5)} (3 + 2)</span></div>
      <div class="pw-row">${r3}<span class="eqt pop res" ${d(5.2)}>${sp(5)} ÷ ${sp(2)} = ${sp(3)} (5 - 2)</span></div>`,
      "Moltiplicando, i 2 si mettono in fila. Dividendo, si cancellano a coppie.");
  },
  types() {
    const T = "6s", lab = ["Numero di locazioni", "Dimensione di una locazione", "Capacità della memoria"];
    const order = [0, 1, 2]; // box: 0 = tipo A, 1 = tipo C, 2 = tipo B
    const box = i => `<div class="eqb"><small>${lab[i]}</small><b class="cyc-q" style="--d:${i * 2}s;--T:${T}">?</b><small>&nbsp;</small></div>`;
    const caps = ["Tipo A: manca il numero di locazioni, cioè il bus", "Tipo C: manca la dimensione di una locazione", "Tipo B: manca la capacità"];
    return fig(`<div class="eq">${box(0)}<i>×</i>${box(1)}<i>=</i>${box(2)}</div><div class="cycwrap">${order.map(i => `<p class="cyc res" style="--d:${i * 2}s;--T:${T}">${caps[i]}</p>`).join("")}</div>`,
      "Il punto interrogativo si sposta: ogni tipo di esercizio nasconde una casella diversa.");
  },
};

Object.assign(A, {
  // lampadine accese/spente = bit
  lamps() {
    const v = [0, 1, 0, 0, 1, 1, 0, 1];
    const l = v.map((b, i) => `<span class="lamp${b ? " on" : ""}" ${d(.3 + i * .25)}><i></i><b>${b}</b></span>`).join("");
    return fig(`<div class="lamps">${l}</div><div class="brace pop" ${d(2.6)}><span>8 bit = 1 byte</span></div>`,
      "Ogni lampadina è un bit: spenta 0, accesa 1. Otto lampadine insieme fanno un byte.");
  },
  // il processore chiede un indirizzo e il cassetto si apre
  address() {
    const rows = [0, 1, 2, 3, 4, 5].map(i => `<div class="dr${i === 3 ? " open" : ""}" ${d(i * .2)}><span class="addr">${i}</span><div class="box">${"01101001".split("").map(c => `<span class="bit">${c}</span>`).join("")}</div>${i === 3 ? `<span class="ask-chip" ${d(1.4)}>← il processore chiede l'indirizzo 3</span>` : ""}</div>`).join("");
    return fig(`<div class="drs">${rows}</div>`, "Il processore chiama una locazione col suo indirizzo, e quella si apre.");
  },
  // tre versioni della formula
  formula3() {
    const rows = [
      ["capacità", "locazioni × dimensione"], ["dimensione", "capacità ÷ locazioni"], ["locazioni", "capacità ÷ dimensione"]]
      .map(([x, y], k) => `<div class="frow" ${d(.3 + k * 1.1)}><span class="u">${x}</span><i>=</i><span>${y}</span></div>`).join("");
    return fig(`<div class="frows">${rows}</div>`, "Una sola formula, girata in tre modi: in arancione quello che cerchi.");
  },
  // checklist che si spunta
  method(items) {
    return fig(`<ol class="mlist">${items.map((t, i) => `<li ${d(.4 + i * .8)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>${t}</li>`).join("")}</ol>`, "Il metodo, un punto alla volta.");
  },
  // raddoppi fino a un numero (es. 1 → 2 → 4 → 8)
  doublesTo(n) {
    const it = []; for (let i = 0, v = 1; v <= n; i++, v *= 2) it.push(`${sp(i)} = ${v}`);
    return A.chain(it, "Si parte da 1 e si raddoppia: il numero di raddoppi è l'esponente.");
  },
});

Object.assign(A, {
  // B maiuscola e b minuscola
  bB() {
    return fig(`<div class="bb"><div class="bbrow" ${d(.2)}><span class="chipx">4 M<b class="hl-b">B</b></span><span class="arr">→</span><span class="ck last">B maiuscola = <b>byte</b></span></div>
      <div class="bbrow" ${d(1.4)}><span class="chipx">4 M<b class="hl-b sm">b</b></span><span class="arr">→</span><span class="ck">b minuscola = <b>bit</b></span></div>
      <p class="pop res" ${d(2.6)}>Le memorie si misurano in <b>byte</b>.</p></div>`, "Una lettera cambia tutto: 8 volte di differenza.");
  },
  // una locazione ingrandita
  zoom(nb = 16) {
    const bits = Array.from({ length: nb }, (_, i) => `<i class="b" ${d(.6 + i * .08)}>${rb()}</i>`).join("");
    return fig(`<div class="zoom"><div class="dr" ${d(0)}><span class="addr">5</span><div class="box zbox">${bits}</div></div>
      <p class="pop res" ${d(.8 + nb * .08)}>dimensione della locazione: <b>${nb} bit</b></p></div>`, "Ogni locazione contiene sempre lo stesso numero di bit.");
  },
  // la trappola: bit del bus non sono le locazioni
  trap() {
    return fig(`<div class="chain"><span class="ck" ${d(.2)}>bus di 4 bit</span><span class="arr" ${d(.9)}>→</span><span class="ck wrongck" ${d(1.1)}>4 locazioni</span></div>
      <div class="chain" style="margin-top:12px"><span class="ck" ${d(2.4)}>bus di 4 bit</span><span class="arr" ${d(2.9)}>→</span><span class="ck" ${d(3.1)}>${sp(4)}</span><span class="arr" ${d(3.6)}>→</span><span class="ck last" ${d(3.8)}><b>16 locazioni</b></span></div>`,
      "Il numero di locazioni è 2 elevato ai bit del bus.");
  },
  // dal nome informale al termine corretto
  words(pairs) {
    return fig(`<div class="wpairs">${pairs.map(([a, b], i) => `<div class="wp" ${d(.3 + i * 1)}><span class="inf-w">${a}</span><span class="arr">→</span><b class="term">${b}</b></div>`).join("")}</div>`, "Da qui in avanti si usano i nomi corretti.");
  },
});
