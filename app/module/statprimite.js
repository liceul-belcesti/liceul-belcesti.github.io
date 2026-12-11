// Statistici primite: ce a trimis conducerea dirigintelui sau profesorului de specialitate (Evaluarea Națională / Bacalaureat).
// Pagină doar de citit: rezumat pe clasă, notele elevilor și fișele A4 (fiecare elev pe o pagină, tipărite pe rând sau toate).
import { db, h, umple, fmtData } from "../core.js?v=20261209zi";
import { capPagina, mesaj, arataMesaj } from "../ui.js?v=20261209zi";
import { CSS_FISA, fiseProba, grupeazaPeElev, previzualizeazaFise, tipareste, esc, nz } from "./stat-fise.js?v=20261209zi";

const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
const TIP = { en: "Evaluarea Națională", bac: "Bacalaureat" };
const pct = (a, n) => (n ? Math.round(a * 100 / n) + "%" : "");
const calc = (v) => {
  const n = v.length;
  if (!n) return { n: 0 };
  return { n, medie: v.reduce((a, b) => a + b, 0) / n, min: Math.min(...v), max: Math.max(...v), p5: v.filter((x) => x >= 5).length, i1: v.filter((x) => x < 5).length, i2: v.filter((x) => x >= 5 && x < 7).length, i3: v.filter((x) => x >= 7 && x < 9).length, i4: v.filter((x) => x >= 9).length };
};
const mare = (et, val, nr, mm, procent) => h("div", { class: "st-mare" }, h("span", { class: "st-et", text: et }), h("b", { class: mm ? "st-mm" : "" }, String(val), nr ? h("sup", { text: String(nr) }) : null), procent ? h("em", { class: "st-proc", text: procent }) : null);
function cardDisc(nume, v, aplicabili, gen) {
  const c = calc(v);
  if (!c.n) return h("div", { class: "card st-disc" }, h("h3", { text: nume }), h("p", { class: "mic", text: "Nicio notă încă." }));
  const abs = aplicabili - c.n, note = [];
  const nt = (t) => { note.push(t); return note.length; };
  const n1 = gen ? nt("Media se calculează doar pentru elevii care au notă la toate disciplinele.") : 0;
  const n3 = abs ? nt(gen ? abs + (abs === 1 ? " elev nu are notă la toate disciplinele." : " elevi nu au notă la toate disciplinele.") : abs + (abs === 1 ? " elev absent sau fără lucrare." : " elevi absenți sau fără lucrare.")) : 0;
  return h("div", { class: "card st-disc" + (gen ? " st-gen" : "") }, h("h3", { text: nume }),
    h("div", { class: "st-mari" }, mare("Media", nz(c.medie), n1), mare("Note ≥ 5", c.p5 + " din " + c.n, 0, false, pct(c.p5, c.n)), mare("Min – Max", nz(c.min) + " – " + nz(c.max), 0, true), mare(gen ? "Elevi" : "Prezenți", c.n, n3)),
    h("div", { class: "st-distr" }, [["sub 5", c.i1], ["5 – 6,99", c.i2], ["7 – 8,99", c.i3], ["9 – 10", c.i4]].map(([t, n]) =>
      h("div", { class: "st-bara" }, h("span", { class: "st-et", text: t }), h("span", { class: "st-pista" }, h("i", { style: "width:" + Math.round(n * 100 / c.n) + "%" })), h("b", { text: String(n) })))),
    note.length ? h("div", { class: "st-note" }, note.map((t, i) => h("p", null, h("sup", { text: String(i + 1) }), " " + t))) : null);
}

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "ev-corp" });
  umple(zona, capPagina("Statistici primite", "Rezultatele claselor tale, trimise de conducere"), msg, corp);
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));

  const { data, error } = await db.rpc("examen_statistici_primite");
  if (error) { umple(corp); arataMesaj(msg, "Statisticile nu au putut fi încărcate. Încearcă din nou."); return; }
  const rows = data || [];
  if (!rows.length) { umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ai primit încă statistici. Când conducerea le trimite, apar aici și în clopoțel." }))); return; }

  // grupe: tip + clasă; în fiecare, probele (disciplinele) la care ai drept
  const grupe = new Map();
  rows.forEach((r) => {
    const k = r.tip + "|" + r.clasa;
    if (!grupe.has(k)) grupe.set(k, { k, tip: r.tip, clasa: r.clasa, probe: [], trimis: r.trimis_la });
    const g = grupe.get(k);
    g.probe.push({ id: r.proba_id, disciplina: r.disciplina, data: r.data_proba });
    if (r.trimis_la > g.trimis) g.trimis = r.trimis_la;
  });
  const lista = [...grupe.values()].sort((a, b) => ro(a.clasa, b.clasa) || ro(a.tip, b.tip));
  lista.forEach((g) => {
    g.probe.sort((a, b) => ro(a.disciplina, b.disciplina));
    g.probe.forEach((q) => { q.eticheta = g.probe.filter((x) => x.disciplina === q.disciplina).length > 1 ? q.disciplina + " (" + fmtData(q.data) + ")" : q.disciplina; });
  });
  const st = { g: lista[0], vedere: "rezumat" };
  const cache = new Map(); // k -> { elevi, probe }  (note)
  const cacheFise = new Map(); // k -> lista de fișe grupate pe elev

  async function incarcaNote(g) {
    if (cache.has(g.k)) return cache.get(g.k);
    const rez = await Promise.all(g.probe.map((q) => db.rpc("examen_primite_note", { p_proba: q.id, p_clasa: g.clasa })));
    const er = rez.find((r) => r.error);
    if (er) throw er.error;
    const em = new Map();
    rez.forEach((r, i) => (r.data || []).forEach((x) => {
      let e = em.get(x.elev_id);
      if (!e) { e = { id: x.elev_id, nume: x.nume || "", note: new Map() }; em.set(x.elev_id, e); }
      e.note.set(g.probe[i].id, x.stare === "incarcat" && x.nota !== null ? Number(x.nota) : null);
    }));
    const elevi = [...em.values()].sort((a, b) => ro(a.nume, b.nume));
    elevi.forEach((e) => { const v = [...e.note.values()]; e.media = v.length && v.every((x) => x !== null) ? v.reduce((a, b) => a + b, 0) / v.length : null; });
    cache.set(g.k, elevi);
    return elevi;
  }
  async function incarcaFise(g) {
    if (cacheFise.has(g.k)) return cacheFise.get(g.k);
    const toate = [];
    for (const q of g.probe) {
      const [ri, rf] = await Promise.all([db.rpc("examen_primite_itemi", { p_proba: q.id, p_clasa: g.clasa }), db.rpc("examen_primite_fise", { p_proba: q.id, p_clasa: g.clasa })]);
      if (ri.error || rf.error) throw ri.error || rf.error;
      const itemi = ri.data || [], fs = rf.data || [];
      const mediiScoala = itemi.map((x) => (x.medie_scoala === null || x.medie_scoala === undefined ? 0 : Number(x.medie_scoala)));
      const notaScoala = fs.length ? fs[0].nota_scoala : null;
      fiseProba({ q: { eticheta: q.eticheta, data: q.data }, itemi, fs, clasa: g.clasa, mediiScoala, notaScoala }).forEach((e) => toate.push(e));
    }
    const l = grupeazaPeElev(toate);
    cacheFise.set(g.k, l);
    return l;
  }

  const barTab = h("div", { class: "ev-tabs st-tabs", role: "tablist" });
  const continut = h("div", null);
  const chips = () => (lista.length > 1 ? h("div", { class: "ex-stat-filtre" }, h("div", { class: "st-clase", role: "group", "aria-label": "Clasa" }, lista.map((g) =>
    h("button", { type: "button", "aria-pressed": st.g === g ? "true" : "false", text: g.clasa + " · " + (TIP[g.tip] || g.tip), onclick: () => { st.g = g; deseneaza(); } })))) : null);

  const tipar = (titlu, tabel) => tipareste("<h2>" + esc(titlu) + "</h2>" + tabel);
  const titluG = () => (TIP[st.g.tip] || "") + " · clasa " + st.g.clasa;

  async function deseneaza() {
    const g = st.g;
    umple(barTab, [["rezumat", "Rezumat"], ["note", "Note elevi"], ["fise", "Fișe A4"]].map(([v, t]) =>
      h("button", { type: "button", "aria-selected": st.vedere === v ? "true" : "false", text: t, onclick: () => { st.vedere = v; deseneaza(); } })));
    arataMesaj(msg, "");
    umple(continut, chips(), h("p", { class: "mic", text: "Se încarcă…" }));
    let elevi;
    try { elevi = await incarcaNote(g); } catch (e) { umple(continut, chips()); arataMesaj(msg, (e && e.message) || "Notele nu au putut fi încărcate."); return; }
    if (st.g !== g) return;
    const info = h("p", { class: "mic", text: titluG() + " · " + elevi.length + (elevi.length === 1 ? " elev" : " elevi") + " · trimis la " + fmtData(String(g.trimis).slice(0, 10)) });

    if (st.vedere === "rezumat") {
      const cards = g.probe.map((q) => { const ap = elevi.filter((e) => e.note.has(q.id)); return cardDisc(q.eticheta, ap.map((e) => e.note.get(q.id)).filter((x) => x !== null), ap.length, false); });
      if (g.probe.length > 1) cards.push(cardDisc("Media generală", elevi.filter((e) => e.media !== null).map((e) => e.media), elevi.length, true));
      const butoane = h("div", { class: "ex-stat-filtre" }, h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => {
        const cap = ["Disciplina", "Prezenți", "Absenți / fără lucrare", "Media", "Min.", "Max.", "Note ≥ 5", "sub 5", "5–6,99", "7–8,99", "9–10"];
        const lin = (nume, v, ap) => { const c = calc(v); return [nume, c.n, ap - c.n, c.n ? nz(c.medie) : "", c.n ? nz(c.min) : "", c.n ? nz(c.max) : "", c.n ? c.p5 + " (" + pct(c.p5, c.n) + ")" : "", c.n ? c.i1 : "", c.n ? c.i2 : "", c.n ? c.i3 : "", c.n ? c.i4 : ""]; };
        const l = g.probe.map((q) => { const ap = elevi.filter((e) => e.note.has(q.id)); return lin(q.eticheta, ap.map((e) => e.note.get(q.id)).filter((x) => x !== null), ap.length); })
          .concat(g.probe.length > 1 ? [lin("Media (elevi cu toate notele)", elevi.filter((e) => e.media !== null).map((e) => e.media), elevi.length)] : []);
        tipar(titluG(), "<table><tr>" + cap.map((c) => "<th>" + esc(c) + "</th>").join("") + "</tr>" + l.map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</table>");
      } }));
      umple(continut, chips(), info, butoane, h("div", { class: "st-grila" }, cards));
      return;
    }

    if (st.vedere === "note") {
      const cap = ["Elev"].concat(g.probe.map((q) => q.eticheta)).concat(g.probe.length > 1 ? ["Media"] : []);
      const val = (e, q) => (e.note.get(q.id) === null || e.note.get(q.id) === undefined ? "—" : nz(e.note.get(q.id)));
      const randuri = elevi.map((e) => [e.nume].concat(g.probe.map((q) => val(e, q))).concat(g.probe.length > 1 ? [e.media === null ? "—" : nz(e.media)] : []));
      const butoane = h("div", { class: "ex-stat-filtre" }, h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () =>
        tipar(titluG() + " · note", "<table><tr><th>Nr.</th>" + cap.map((c) => "<th>" + esc(c) + "</th>").join("") + "</tr>" + randuri.map((r, i) => "<tr><td>" + (i + 1) + "</td>" + r.map((c, j) => "<td" + (j ? " style=\"text-align:right\"" : "") + ">" + esc(c) + "</td>").join("") + "</tr>").join("") + "</table>") }));
      umple(continut, chips(), info, butoane,
        h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Note · " + elevi.length + (elevi.length === 1 ? " elev" : " elevi") })),
          h("div", { class: "ex-tabst st-lista" }, h("table", null, h("thead", null, h("tr", null, h("th", { class: "n", text: "Nr." }), cap.map((c, j) => h("th", { class: j ? "n" : "", text: c })))),
            h("tbody", null, randuri.map((r, i) => h("tr", null, h("td", { class: "n st-nr", text: String(i + 1) }), r.map((c, j) => j === 0 ? h("td", { class: "st-nume", text: c }) : h("td", { class: "n st-disc-c", "data-et": cap[j], text: c })))))))));
      return;
    }

    // fișe A4
    let fise;
    try { fise = await incarcaFise(g); } catch (e) { umple(continut, chips(), info); arataMesaj(msg, (e && e.message) || "Fișele nu au putut fi pregătite."); return; }
    if (st.g !== g) return;
    if (!fise.length) { umple(continut, chips(), info, h("div", { class: "card" }, h("p", { text: "Nu sunt fișe pentru această clasă (elevii trebuie să aibă notă finală)." }))); return; }
    const toate = [h("button", { class: "btn neutru mic", type: "button", text: "Vezi fișele", onclick: () => previzualizeazaFise(fise, "Fișe · clasa " + g.clasa) }), h("button", { class: "btn mic", type: "button", text: "Tipărește toate fișele clasei (" + fise.length + ")", onclick: () => tipareste(fise.map((e) => e.p.join("")).join(""), CSS_FISA) })];
    umple(continut, chips(), info,
      h("p", { class: "mic", text: "Fiecare fișă are o singură pagină A4 pe disciplină și se poate tipări separat, pentru a fi dată elevului." }),
      h("div", { class: "ex-stat-filtre" }, toate),
      h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Fișe pe elev · " + fise.length })),
        h("div", { class: "ex-tabst st-lista" }, h("table", null, h("thead", null, h("tr", null, h("th", { class: "n", text: "Nr." }), h("th", { text: "Elev" }), h("th", { text: "" }))),
          h("tbody", null, fise.map((e, i) => h("tr", null, h("td", { class: "n st-nr", text: String(i + 1) }), h("td", { class: "st-nume", text: e.nume }),
            h("td", { class: "rand-btn", style: "margin:0" }, h("button", { class: "btn neutru mic", type: "button", text: "Vezi fișa", "aria-label": "Vezi fișa elevului " + e.nume, onclick: () => previzualizeazaFise([e], "Fișa · " + e.nume) }), h("button", { class: "btn neutru mic", type: "button", text: "Tipărește fișa", "aria-label": "Tipărește fișa elevului " + e.nume, onclick: () => tipareste(e.p.join(""), CSS_FISA) })))))))));
  }

  umple(corp, barTab, continut);
  deseneaza();
}
