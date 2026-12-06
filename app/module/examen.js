// Evaluarea Națională și Bacalaureat: probe cu doi evaluatori și profesori asistenți.
// Asistentul alege elevul din lista din sală, încarcă PDF-ul din scanner (prima pagină, cu numele, se elimină aici,
// înainte de trimitere) și platforma dă codul anonim. Evaluatorii văd doar coduri.
import { db, h, umple, azi, fmtData } from "../core.js?v=20261204h";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261204h";
import { baremSablon, editorBarem } from "./evaluare.js?v=20261204h";
import { FISIERE_URL } from "../fisiere-config.js?v=20261204h";

const DISC = { en: ["Matematică", "Limba și literatura română"], bac: ["Matematică", "Limba și literatura română", "Geografie"] };
const TITLURI = { en: "Evaluarea Națională", bac: "Bacalaureat" };
const MAX_MB = 25;
const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
const dataOra = (t) => {
  if (!t) return "";
  const p = {};
  new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute;
};

// ---------- PDF: biblioteca se încarcă doar când e nevoie ----------
let promisiunePdf = null;
function incarcaPdfLib() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  if (!promisiunePdf) {
    promisiunePdf = new Promise((ok, nu) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      s.onload = () => (window.PDFLib ? ok(window.PDFLib) : nu(new Error("PDF")));
      s.onerror = () => { promisiunePdf = null; nu(new Error("PDF")); };
      document.head.append(s);
    });
  }
  return promisiunePdf;
}
// ---------- Excel (șablon și import): biblioteca se încarcă doar când e nevoie ----------
let promisiuneXlsx = null;
function incarcaXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!promisiuneXlsx) {
    promisiuneXlsx = new Promise((ok, nu) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.onload = () => (window.XLSX ? ok(window.XLSX) : nu(new Error("XLSX")));
      s.onerror = () => { promisiuneXlsx = null; nu(new Error("XLSX")); };
      document.head.append(s);
    });
  }
  return promisiuneXlsx;
}
async function jeton() {
  const { data } = await db.auth.getSession();
  return data && data.session ? data.session.access_token : "";
}
const adresaFisier = (cheie) => FISIERE_URL.replace(/\/+$/, "") + "/f/" + cheie;
async function raspunsEroare(r) {
  try { const j = await r.json(); if (j && j.eroare) return j.eroare; } catch (_) { /* fără detalii */ }
  return "Serverul de fișiere a răspuns cu eroarea " + r.status + ".";
}

// ---------- Borderou: formatare, calcul pentru tipar, tipărire ----------
const nz = (x) => (x === null || x === undefined ? "" : Number(x).toFixed(2).replace(".", ","));
const nrf = (x) => String(Number(x)).replace(".", ",");
const esc = (t) => String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function itemiBarem(barem) {
  const r = [];
  ((barem && barem.subiecte) || []).forEach((sj, si) => (sj.itemi || []).forEach((it, ii) => r.push({ cheie: si + "-" + ii, subiect: sj.nume, nume: it.nume || String(ii + 1), tip: it.tip, puncte: Number(it.puncte) || 0, raspuns: String(it.raspuns || "").toLowerCase() })));
  return r;
}
function tipareste(corp) {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.append(f);
  const d = f.contentWindow.document;
  d.open();
  d.write("<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:12px}h2{margin:0 0 4px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #000;padding:4px 6px;text-align:left}.sem{margin-top:28px}</style></head><body>" + corp + "</body></html>");
  d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* tipărirea blocată */ } setTimeout(() => f.remove(), 60000); }, 300);
}
function tiparesteBorderou(p, cod, itemi, intrari, nota) {
  const oficiu = Number(p.barem && p.barem.oficiu) || 0;
  let total = oficiu;
  const randuri = itemi.map((it) => {
    const v = intrari[it.cheie];
    const pct = v === undefined ? 0 : it.tip === "grila" ? (String(v).toLowerCase() === it.raspuns ? it.puncte : 0) : Number(v);
    total += pct;
    return "<tr><td>" + esc(it.subiect) + "</td><td>" + esc(it.nume) + "</td><td>" + esc(it.tip === "grila" ? String(v === undefined ? "" : v).toUpperCase() : "") + "</td><td>" + nrf(pct) + " / " + nrf(it.puncte) + "</td></tr>";
  }).join("");
  tipareste("<h2>Borderou de corectare · lucrarea " + esc(cod) + "</h2><p>" + esc(p.titlu + " · " + fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina) + "</p>" +
    "<table><tr><th>Subiect</th><th>Item</th><th>Răspuns (grilă)</th><th>Puncte</th></tr>" + randuri + "<tr><td colspan=\"3\">Din oficiu</td><td>" + nrf(oficiu) + "</td></tr></table><p><b>Total: " + nrf(total) + " puncte · Nota: " + nz(nota) + "</b></p><p class=\"sem\">Evaluator: ______________________ Semnătura: ____________</p>");
}

export async function randeazaExamen(zona, tip) {
  const titlu = TITLURI[tip];
  const msg = mesaj("", "");
  const corp = h("div", { class: "ev-corp" });
  umple(zona, capPagina(titlu, "Probele, încărcarea lucrărilor și corectarea"), msg, corp);
  const mesajOk = (t) => { arataMesaj(msg, t, "ok"); setTimeout(() => { if (msg.textContent === t) arataMesaj(msg, ""); }, 2500); };
  const eroare = (e, implicit) => arataMesaj(msg, (e && e.message) || implicit);
  const inapoi = (text, f) => h("button", { class: "btn neutru mic ev-inapoi", type: "button", onclick: f }, svgIcon("inapoi", 16), text);
  let urlVizor = null;
  const eliberez = () => { if (urlVizor) { URL.revokeObjectURL(urlVizor); urlVizor = null; } };

  // ---------- 1. Lista probelor ----------
  async function lista() {
    eliberez(); arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_probe_lista", { p_tip: tip });
    if (error) { umple(corp); eroare(error, "Probele nu au putut fi încărcate. Încearcă din nou."); return; }
    const conducere = (data || []).some((p) => p.conducere) || await esteConducere();
    const acte = conducere ? h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: probaNoua }, svgIcon("plus", 18), "Probă nouă")) : null;
    umple(corp, acte, !data || !data.length
      ? h("div", { class: "card" }, h("p", { text: conducere ? "Nu există încă nicio probă. Creează prima probă și alege evaluatorii și asistenții." : "Nu ești desemnat evaluator sau asistent la nicio probă." }))
      : h("div", { class: "ev-lista" }, data.map((p) => h("div", { class: "card ev-lucr" },
        h("div", { class: "ev-lucr-t" }, h("b", { text: p.titlu }),
          h("span", { class: "mic", text: fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina }),
          h("span", { class: "mic", text: "Evaluatori: " + [p.evaluator, p.evaluator2].filter(Boolean).join(" și ") }),
          h("span", { class: "ex-chips" },
            p.rol_asistent ? h("span", { class: "chip", text: "Asistent" }) : null,
            p.rol_evaluator ? h("span", { class: "chip", text: "Evaluator" }) : null,
            p.conducere ? h("span", { class: "chip", text: "Conducere" }) : null,
            h("span", { class: "chip", text: p.nr_incarcate + " din " + p.nr_elevi + " încărcate" + (p.nr_absenti ? " · " + p.nr_absenti + " absenți/eliminați" : "") }))),
        h("div", { class: "ev-lucr-b" }, h("button", { class: "btn mic", type: "button", onclick: () => proba(p.id) }, "Deschide"),
          p.conducere ? h("button", { class: "btn neutru mic", type: "button", onclick: () => stergeProba(p) }, "Șterge") : null)))));
  }
  let _cond = null;
  async function esteConducere() {
    if (_cond !== null) return _cond;
    const { error } = await db.rpc("examen_angajati_lista");
    _cond = !error; return _cond;
  }

  // ---------- 2. Probă nouă (director / administrator) ----------
  async function probaNoua() {
    arataMesaj(msg, "");
    const an = await db.rpc("examen_angajati_lista");
    if (an.error) { eroare(an.error, "Datele nu au putut fi încărcate."); return; }
    const angajati = (an.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const sDisc = h("select", null, DISC[tip].map((d) => h("option", { value: d, text: d })));
    const tit = h("input", { type: "text", maxLength: 120, value: "Simulare " + titlu + " – " + DISC[tip][0] });
    let titluModificat = false;
    tit.addEventListener("input", () => { titluModificat = true; });
    sDisc.addEventListener("change", () => { if (!titluModificat) tit.value = "Simulare " + titlu + " – " + sDisc.value; });
    const data = h("input", { type: "date", value: azi() });
    const optiuni = (gol) => [h("option", { value: "", text: gol })].concat(angajati.map((a) => h("option", { value: a.id, text: a.nume })));
    const ev1 = h("select", null, optiuni("Alege primul evaluator")), ev2 = h("select", null, optiuni("Alege al doilea evaluator"));
    const asist = alegeAsistenti(angajati, []);
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Creează proba" });
    ok.addEventListener("click", async () => {
      if (tit.value.trim().length < 2) { arataMesaj(er, "Scrie titlul probei."); return; }
      if (!data.value) { arataMesaj(er, "Alege data probei."); return; }
      if (!ev1.value || !ev2.value) { arataMesaj(er, "Alege cei doi evaluatori."); return; }
      if (ev1.value === ev2.value) { arataMesaj(er, "Cei doi evaluatori trebuie să fie persoane diferite."); return; }
      ok.disabled = true;
      const { data: id, error: e } = await db.rpc("examen_proba_creeaza", { p_tip: tip, p_disciplina: sDisc.value, p_titlu: tit.value.trim(), p_data: data.value,
        p_evaluator: ev1.value, p_evaluator2: ev2.value, p_asistenti: asist.alesi(), p_barem: baremSablon(tip, sDisc.value) });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Proba nu a putut fi creată."); return; }
      proba(id, "elevi");
    });
    umple(corp, inapoi(titlu, lista), h("div", { class: "ev-cap" }, h("h2", { text: "Probă nouă" }), h("p", { class: "mic", text: "Proba este pentru toți elevii clasei " + (tip === "en" ? "a VIII-a" : "a XII-a") + ", din toate clasele. Baremul pornește din modelul oficial; îl verifică evaluatorii cu baremul primit." })),
      h("div", { class: "card ex-form" }, er, camp("Disciplina", sDisc), camp("Titlul probei", tit), camp("Data probei", data),
        camp("Primul evaluator", ev1), camp("Al doilea evaluator", ev2), camp("Profesori asistenți (supraveghează, scanează și încarcă lucrările)", asist.el, "Poți alege mai mulți. Îi poți adăuga sau schimba oricând, la Organizare."),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: lista, text: "Renunță" }))));
  }
  function alegeAsistenti(angajati, initiali) {
    const alesi = new Set(initiali);
    const cauta = h("input", { type: "search", placeholder: "Caută un profesor", "aria-label": "Caută un profesor" });
    const cutie = h("div", { class: "ex-asist" });
    const info = h("p", { class: "mic", text: "" });
    const desen = () => {
      const q = cauta.value.trim().toLowerCase();
      umple(cutie, angajati.filter((a) => !q || a.nume.toLowerCase().includes(q) || alesi.has(a.id)).map((a) => {
        const c = h("input", { type: "checkbox", checked: alesi.has(a.id) });
        c.addEventListener("change", () => { if (c.checked) alesi.add(a.id); else alesi.delete(a.id); info.textContent = alesi.size ? alesi.size + " ales" + (alesi.size === 1 ? "" : "i") : ""; });
        return h("label", { class: "ex-asist-r" }, c, h("span", { text: a.nume }));
      }));
    };
    cauta.addEventListener("input", desen); desen();
    info.textContent = alesi.size ? alesi.size + " ales" + (alesi.size === 1 ? "" : "i") : "";
    return { el: h("div", null, cauta, cutie, info), alesi: () => [...alesi] };
  }

  // ---------- 3. O probă ----------
  async function proba(id, tabInitial) {
    eliberez(); arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: rr, error: er } = await db.rpc("examen_proba_citeste", { p_id: id });
    const p = rr && rr[0];
    if (er || !p) { umple(corp, inapoi(titlu, lista)); arataMesaj(msg, "Proba nu a putut fi încărcată."); return; }
    const taburi = [];
    if (p.rol_asistent || p.conducere) taburi.push(["sala", "Sala"]);
    if (p.rol_evaluator) taburi.push(["lucrari", "Lucrări de evaluat"]);
    if (p.rol_evaluator || p.conducere) taburi.push(["barem", "Barem"], ["rezultate", "Rezultate"]);
    if (p.conducere) taburi.push(["elevi", "Elevii"], ["organizare", "Organizare"]);
    const continut = h("div", { class: "ev-tab" });
    const bara = h("div", { class: "segment ev-tabs", role: "tablist" });
    const alege = (t) => {
      eliberez();
      umple(bara, taburi.map(([k, text]) => h("button", { type: "button", role: "tab", "aria-selected": k === t ? "true" : "false", text, onclick: () => alege(k) })));
      arataMesaj(msg, "");
      if (t === "sala") tabSala(p, continut); else if (t === "lucrari") tabLucrari(p, continut); else if (t === "barem") tabBarem(p, continut); else if (t === "rezultate") tabRezultate(p, continut); else if (t === "elevi") tabElevi(p, continut); else tabOrganizare(p, continut);
    };
    umple(corp, inapoi(titlu, lista),
      h("div", { class: "ev-cap" }, h("h2", { text: p.titlu }), h("p", { class: "mic", text: fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina + " · evaluatori: " + [p.evaluator, p.evaluator2].filter(Boolean).join(" și ") })),
      taburi.length > 1 ? bara : null, continut);
    alege(taburi.some(([k]) => k === tabInitial) ? tabInitial : taburi[0][0]);
  }

  // ----- Sala: lista elevilor, marcare absent/eliminat, încărcare -----
  async function tabSala(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_sala_lista", { p_proba: p.id });
    if (error) { umple(zonaTab); eroare(error, "Lista din sală nu a putut fi încărcată."); return; }
    const elevi = data || [];
    const nr = (s) => elevi.filter((e) => e.stare === s).length;
    const marcheaza = async (e, stare) => {
      const { error: e2 } = await db.rpc("examen_elev_marcheaza", { p_proba: p.id, p_elev: e.elev_id, p_stare: stare });
      if (e2) { eroare(e2, "Nu s-a putut salva."); return; }
      tabSala(p, zonaTab);
    };
    const eticheta = (e) => e.stare === "incarcat" ? (e.scanare_marcata_la ? "Scanare de refăcut" : "Încărcată · " + e.pagini_scanate + " pagini scanate")
      : e.stare === "absent" ? "Absent" : e.stare === "eliminat" ? "Eliminat" : "Neîncărcată";
    umple(zonaTab,
      h("div", { class: "card ex-sumar" }, h("b", { text: nr("incarcat") + " din " + elevi.length + " lucrări încărcate" }),
        h("span", { class: "mic", text: nr("absent") + " absenți · " + nr("eliminat") + " eliminați · " + nr("neincarcat") + " rămase" })),
      !p.rol_asistent ? h("p", { class: "mic", text: "Vezi starea sălii. Încărcarea o fac doar profesorii asistenți." }) : null,
      !elevi.length ? h("p", { class: "mic", text: "Lista elevilor este goală." }) : h("div", { class: "card ev-elevi" }, elevi.map((e, i) => {
        const poateIncarca = p.rol_asistent && (e.stare === "neincarcat" || (e.stare === "incarcat" && e.scanare_marcata_la));
        return h("div", { class: "ex-elev" },
          h("div", { class: "ex-elev-sus" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }),
            h("span", { class: "ev-elev-n" }, h("b", { text: e.nume }), h("span", { class: "ex-st ex-st-" + e.stare + (e.scanare_marcata_la ? " ex-st-refacut" : ""), text: eticheta(e) }))),
          e.scanare_marcata_la ? h("p", { class: "ex-atentie", text: "Evaluatorul a marcat scanarea ca necorespunzătoare" + (e.scanare_motiv ? ": " + e.scanare_motiv : "") + ". Scanează din nou lucrarea și încarc-o." }) : null,
          p.rol_asistent ? h("div", { class: "ex-act" },
            poateIncarca ? h("button", { class: "btn mic", type: "button", onclick: () => incarcare(p, e, () => tabSala(p, zonaTab)) }, e.stare === "incarcat" ? "Încarcă din nou" : "Încarcă lucrarea") : null,
            e.stare === "neincarcat" ? h("button", { class: "btn neutru mic", type: "button", onclick: () => marcheaza(e, "absent") }, "Absent") : null,
            e.stare === "neincarcat" ? h("button", { class: "btn neutru mic", type: "button", onclick: () => marcheaza(e, "eliminat") }, "Eliminat") : null,
            e.stare === "absent" || e.stare === "eliminat" ? h("button", { class: "btn neutru mic", type: "button", onclick: () => marcheaza(e, "neincarcat") }, "Anulează marcajul") : null) : null);
      })));
  }

  // ----- Încărcarea unei lucrări (pașii din ghidul ministerului) -----
  function incarcare(p, e, dupa) {
    if (!FISIERE_URL) { arataMesaj(msg, "Încărcarea nu este activată încă: lipsește adresa serverului de fișiere."); return; }
    const fisier = h("input", { type: "file", accept: "application/pdf,.pdf" });
    const pagini = h("input", { type: "number", min: 2, max: 40, inputmode: "numeric", placeholder: "De exemplu 8" });
    const info = h("p", { class: "mic", text: "" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Încarcă lucrarea" });
    const scrie = (t, tip) => arataMesaj(er, t, tip);
    ok.addEventListener("click", async () => {
      scrie("");
      const f = fisier.files && fisier.files[0];
      const fizice = parseInt(pagini.value, 10);
      if (!f) { scrie("Alege fișierul PDF scanat."); return; }
      if (!(fizice >= 2 && fizice <= 40)) { scrie("Scrie numărul de pagini al lucrării (de pe lucrarea fizică, cu prima pagină)."); return; }
      if (f.size > MAX_MB * 1024 * 1024) { scrie("Fișierul depășește " + MAX_MB + " MB. Scanează cu o rezoluție mai mică."); return; }
      ok.disabled = true; fisier.disabled = true; pagini.disabled = true;
      const reia = () => { ok.disabled = false; fisier.disabled = false; pagini.disabled = false; };
      let PDF;
      try { PDF = await incarcaPdfLib(); } catch (_) { scrie("Componenta pentru PDF nu s-a putut încărca. Verifică conexiunea la internet."); reia(); return; }
      let ies;
      try {
        scrie("Se verifică fișierul…", "ok");
        const sursa = await PDF.PDFDocument.load(await f.arrayBuffer());
        const n = sursa.getPageCount();
        if (n !== fizice) { scrie("Fișierul are " + n + " pagini scanate, dar ai scris " + fizice + " pagini pe lucrare. Verifică lucrarea și scanarea înainte să continui."); reia(); return; }
        const nou = await PDF.PDFDocument.create();
        const copiate = await nou.copyPages(sursa, Array.from({ length: n - 1 }, (_, i) => i + 1)); // fără prima pagină, cea cu numele
        copiate.forEach((pg) => nou.addPage(pg));
        ies = await nou.save();
        if (ies.length > MAX_MB * 1024 * 1024) { scrie("Fișierul depășește " + MAX_MB + " MB."); reia(); return; }
        scrie("Se încarcă lucrarea…", "ok");
        const { data: cheie, error: e1 } = await db.rpc("examen_incarcare_pregateste", { p_proba: p.id, p_elev: e.elev_id });
        if (e1) { scrie(e1.message || "Încărcarea nu a putut fi pregătită."); reia(); return; }
        const r = await fetch(adresaFisier(cheie), { method: "PUT", headers: { "Authorization": "Bearer " + (await jeton()), "Content-Type": "application/pdf" }, body: new Blob([ies], { type: "application/pdf" }) });
        if (!r.ok) { scrie(await raspunsEroare(r)); reia(); return; }
        const { error: e2 } = await db.rpc("examen_incarcare_finalizeaza", { p_proba: p.id, p_elev: e.elev_id, p_pagini_fizice: fizice, p_pagini_scanate: n, p_marime: ies.length });
        if (e2) { scrie(e2.message || "Lucrarea nu a putut fi înregistrată."); reia(); return; }
      } catch (x) { scrie("Fișierul nu este un PDF valid sau nu poate fi citit. Scanează din nou lucrarea."); reia(); return; }
      inchideFereastra(); dupa(); mesajOk("Lucrarea lui " + e.nume + " a fost încărcată.");
    });
    fereastra("Încarcă lucrarea · " + e.nume, h("div", null, er,
      h("p", { class: "mic", text: "Scanează lucrarea ca pe o broșură, cu prima pagină (cea cu numele) cu colțul desfăcut. Platforma elimină singură prima pagină înainte de trimitere, iar evaluatorii vor vedea doar lucrarea anonimă." }),
      camp("Fișierul PDF din scanner", fisier), camp("Numărul de pagini al lucrării (cu prima pagină)", pagini, "Trebuie să coincidă cu numărul de pagini scanate și cu cel din procesul-verbal de predare."), info,
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // ----- Baremul probei: modelul oficial + răspunsurile corecte la grile -----
  function tabBarem(p, zonaTab) {
    const b = JSON.parse(JSON.stringify(p.barem || baremSablon(tip, p.disciplina)));
    const { zona, total } = editorBarem(b, "1");
    const salv = h("button", { class: "btn", type: "button", text: "Salvează baremul" });
    salv.addEventListener("click", async () => {
      if (!b.subiecte.length) { arataMesaj(msg, "Adaugă cel puțin un subiect."); return; }
      if (b.subiecte.some((x) => !x.itemi.length || !String(x.nume).trim())) { arataMesaj(msg, "Fiecare subiect are nevoie de un nume și de cel puțin un item."); return; }
      b.subiecte.forEach((x) => { x.nume = String(x.nume).trim(); x.itemi.forEach((it) => { it.nume = String(it.nume || "").trim(); }); });
      salv.disabled = true;
      const { error: e } = await db.rpc("examen_barem_salveaza", { p_id: p.id, p_barem: b });
      salv.disabled = false;
      if (e) { eroare(e, "Baremul nu a putut fi salvat. Încearcă din nou."); return; }
      p.barem = JSON.parse(JSON.stringify(b));
      const lipsa = b.subiecte.reduce((n, x) => n + x.itemi.filter((it) => it.tip === "grila" && !String(it.raspuns || "").trim()).length, 0);
      if (lipsa) arataMesaj(msg, "Baremul a fost salvat, dar la " + lipsa + (lipsa === 1 ? " grilă" : " grile") + " lipsește răspunsul corect. Fără el nu se poate salva nota.");
      else mesajOk("Baremul a fost salvat.");
    });
    umple(zonaTab, h("p", { class: "cr-nota", text: "Structura urmează modelul oficial. Verific-o cu baremul primit pentru această probă și completează răspunsul corect (a, b, c, d) la fiecare item de tip grilă; fără el nota nu se poate calcula. Dacă modifici baremul după ce s-au salvat note, redeschide și salvează din nou notele afectate." }),
      zona, total, h("div", { class: "rand-btn" }, salv));
  }

  // ----- Lucrări de evaluat (evaluator): doar coduri, cu borderoul de punctaj -----
  async function tabLucrari(p, zonaTab) {
    const itemi = itemiBarem(p.barem);
    const limita = p.tip === "en" && /^matem/i.test(p.disciplina) ? "0,50" : "1,00";
    let lista3 = [], curent = null;
    const coloana = h("div", { class: "card ex-coduri" });
    const vizor = h("div", { class: "ex-vizor" });
    const panou = h("div", { class: "bd-panou" });
    const loc = h("div", { class: "ex-lucru" }, vizor, panou);
    const golLucru = () => { eliberez(); curent = null; umple(vizor, h("p", { class: "mic", text: "Alege o lucrare din listă." })); umple(panou); desenLista(); };
    const stareText = (x) => x.nota_finala !== null && x.nota_finala !== undefined ? "Notă finală " + nz(x.nota_finala)
      : x.stare_mea === "finala" ? "Evaluată · " + nz(x.nota_mea) : x.stare_mea === "de_reanalizat" ? "De reanalizat" : "De evaluat";
    const desenLista = () => {
      const de = lista3.filter((x) => x.stare_mea !== "finala"), ev = lista3.filter((x) => x.stare_mea === "finala");
      const buton = (x) => h("button", { class: "ex-cod" + (curent === x.cod ? " activ" : ""), type: "button", onclick: () => deschide(x) },
        h("b", { text: x.cod }), h("span", { class: "mic ex-cod-s", text: stareText(x) + (x.scanare_marcata_la ? " · scanare de refăcut" : "") }));
      umple(coloana, h("p", { class: "bd-sec", text: "De evaluat (" + de.length + ")" }), de.length ? de.map(buton) : h("p", { class: "mic", text: "Nimic de evaluat." }),
        h("p", { class: "bd-sec", text: "Evaluate (" + ev.length + ")" }), ev.length ? ev.map(buton) : h("p", { class: "mic", text: "Încă nicio lucrare." }));
    };
    const reincarcaLista = async () => {
      const { data, error } = await db.rpc("examen_lucrari_evaluator", { p_proba: p.id });
      if (error) { eroare(error, "Lucrările nu au putut fi încărcate."); return false; }
      lista3 = data || []; desenLista(); return true;
    };
    const deschide = (x) => { curent = x.cod; desenLista(); arataPdf(x); borderou(x); };

    const arataPdf = async (x) => {
      eliberez();
      umple(vizor, h("p", { class: "mic", text: "Se încarcă lucrarea " + x.cod + "…" }));
      try {
        const r = await fetch(adresaFisier(x.cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
        if (curent !== x.cod) return;
        if (!r.ok) { umple(vizor, h("p", { class: "ex-atentie", text: await raspunsEroare(r) })); return; }
        urlVizor = URL.createObjectURL(await r.blob());
        umple(vizor, h("div", { class: "ex-vizor-cap" }, h("b", { text: "Lucrarea " + x.cod }), h("a", { class: "btn neutru mic", href: urlVizor, target: "_blank", rel: "noopener", text: "Deschide separat" }),
          h("button", { class: "btn neutru mic", type: "button", onclick: () => marcheaza(x) }, "Scanare necorespunzătoare")),
          h("iframe", { class: "ex-pdf", src: urlVizor, title: "Lucrarea " + x.cod }));
      } catch (_) { umple(vizor, h("p", { class: "ex-atentie", text: "Lucrarea nu a putut fi încărcată. Verifică conexiunea." })); }
    };
    const marcheaza = (x) => {
      const motiv = h("input", { type: "text", maxLength: 200, placeholder: "De exemplu: pagina 3 lipsește sau e ilizibilă" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Marchează" });
      ok.addEventListener("click", async () => {
        ok.disabled = true;
        const { error: e } = await db.rpc("examen_scanare_marcheaza", { p_proba: p.id, p_cod: x.cod, p_motiv: motiv.value });
        if (e) { ok.disabled = false; arataMesaj(er, e.message || "Nu s-a putut marca."); return; }
        inchideFereastra(); await reincarcaLista(); mesajOk("Scanarea a fost marcată. Asistentul o va încărca din nou.");
      });
      fereastra("Marcare scanare necorespunzătoare · " + x.cod, h("div", null, er, h("p", { class: "mic", text: "Asistentul primește mesajul și reîncarcă lucrarea; codul rămâne același." }), camp("Motiv (opțional)", motiv),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };

    // ---- borderoul ----
    async function borderou(x) {
      umple(panou, h("p", { class: "mic", text: "Se încarcă borderoul…" }));
      const { data: b, error: e } = await db.rpc("examen_borderou_citeste", { p_proba: p.id, p_cod: x.cod });
      if (curent !== x.cod) return;
      if (e || !b) { umple(panou, h("p", { class: "ex-atentie", text: (e && e.message) || "Borderoul nu a putut fi încărcat." })); return; }
      if (!itemi.length) { umple(panou, h("p", { class: "ex-atentie", text: "Baremul probei nu are itemi. Conducerea sau evaluatorii îl completează în fila „Barem”." })); return; }
      const intrari = Object.assign({}, b.intrari);
      let nota = b.nota === undefined ? null : b.nota;
      const blocat = b.stare === "finala" || b.blocat;
      const notaEl = h("div", { class: "bd-nota", "aria-live": "polite" });
      const salvat = h("span", { class: "bd-salvat", "aria-live": "polite" });
      const actNota = () => {
        umple(notaEl, h("span", { class: "mic", text: b.stare === "finala" ? "Nota ta" : "Nota" }), h("b", { text: nota === null ? "Nu există" : nz(nota) }));
        salveaza.disabled = blocat || nota === null;
      };
      const campuri = [];
      const randuri = [];
      let subiect = null;
      itemi.forEach((it) => {
        if (it.subiect !== subiect) { subiect = it.subiect; randuri.push(h("p", { class: "bd-sj", text: subiect })); }
        const inp = h("input", { type: "text", class: "bd-in", inputMode: it.tip === "grila" ? "text" : "decimal", maxLength: it.tip === "grila" ? 1 : 6, autocomplete: "off", spellcheck: "false",
          value: intrari[it.cheie] === undefined ? "" : String(intrari[it.cheie]).replace(".", it.tip === "grila" ? "." : ","), placeholder: it.tip === "grila" ? "a–d" : "0–" + nrf(it.puncte), disabled: blocat, "aria-label": it.subiect + ", itemul " + it.nume });
        const msgI = h("span", { class: "bd-msg" });
        const nr = campuri.length;
        campuri.push(inp);
        const treciMai = () => { const n = campuri[nr + 1]; if (n && !n.disabled) { n.focus(); n.select(); } };
        inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); treciMai(); } });
        if (it.tip === "grila") inp.addEventListener("input", () => { if (/^[a-fnA-FN]$/.test(inp.value)) treciMai(); });
        inp.addEventListener("change", async () => {
          const v = inp.value.trim();
          inp.classList.remove("bd-gresit"); msgI.textContent = ""; salvat.textContent = "";
          const { data: r, error: er } = await db.rpc("examen_borderou_salveaza", { p_proba: p.id, p_cod: x.cod, p_item: it.cheie, p_val: v });
          if (er) { inp.classList.add("bd-gresit"); msgI.textContent = er.message || "Valoarea nu a putut fi salvată."; nota = null; actNota(); return; }
          if (v) intrari[it.cheie] = it.tip === "grila" ? v.toLowerCase() : v.replace(",", "."); else delete intrari[it.cheie];
          nota = r ? r.nota : null; actNota(); salvat.textContent = "Punctaj salvat";
        });
        randuri.push(h("div", { class: "bd-rand" }, h("label", { class: "bd-et" }, h("span", { text: it.nume }), h("span", { class: "mic", text: it.tip === "grila" ? "grilă" : "max " + nrf(it.puncte) }), inp), msgI));
      });
      const salveaza = h("button", { class: "btn", type: "button", text: "Salvează nota", disabled: true });
      salveaza.addEventListener("click", async () => {
        salveaza.disabled = true;
        const { data: dif } = await db.rpc("examen_borderou_diferente", { p_proba: p.id, p_cod: x.cod });
        if (dif && dif.length) {
          const da = await confirma("Răspunsuri diferite la grile", "La itemii " + dif.join(", ") + " ai notat altfel decât primul evaluator. Verifică încă o dată lucrarea înainte să salvezi nota.", "Salvează nota");
          if (!da) { salveaza.disabled = false; return; }
        }
        const { data: r, error: er } = await db.rpc("examen_borderou_finalizeaza", { p_proba: p.id, p_cod: x.cod });
        if (er) { salveaza.disabled = false; eroare(er, "Nota nu a putut fi salvată."); return; }
        if (r && r.rezultat === "depasit") arataMesaj(msg, "Diferența dintre cele două note depășește " + limita + " puncte. Ambii evaluatori își reanalizează punctajele și salvează din nou nota.");
        else if (r && r.rezultat === "finala") mesajOk("Notă finală: " + nz(r.nota_finala));
        else mesajOk("Nota a fost salvată. Se așteaptă și al doilea evaluator.");
        await reincarcaLista(); borderou(x);
      });
      const inchide = h("button", { class: "btn neutru", type: "button", onclick: golLucru, text: blocat ? "Închide" : "Renunță" });
      const redeschide = b.stare === "finala" && !b.blocat ? h("button", { class: "btn neutru", type: "button", text: "Redeschide", onclick: async () => {
        if (!(await confirma("Redeschizi lucrarea?", "Nota salvată se anulează până o salvezi din nou. Dacă și celălalt evaluator a salvat, nota finală dispare până la noua salvare.", "Redeschide"))) return;
        const { error: er } = await db.rpc("examen_borderou_redeschide", { p_proba: p.id, p_cod: x.cod });
        if (er) { eroare(er, "Lucrarea nu a putut fi redeschisă."); return; }
        await reincarcaLista(); borderou(x);
      } }) : null;
      const tipar = b.stare === "finala" ? h("button", { class: "btn neutru", type: "button", text: "Tipărește borderoul", onclick: () => tiparesteBorderou(p, x.cod, itemi, intrari, nota) }) : null;
      const stareEl = b.stare === "finala"
        ? h("p", { class: "bd-stare ok", text: b.final !== null && b.final !== undefined ? "Notă finală: " + nz(b.final) : "Nota ta este salvată. Se așteaptă și al doilea evaluator." })
        : b.stare === "de_reanalizat" ? h("p", { class: "bd-stare alt", text: "Diferența dintre cele două note depășește " + limita + " puncte. Reanalizează punctajele, corectează-le dacă este cazul și salvează din nou nota." })
        : h("p", { class: "bd-stare", text: "În curs de evaluare" });
      umple(panou, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Borderou · lucrarea " + x.cod }), notaEl), stareEl, h("div", { class: "bd-itemi" }, randuri), salvat,
        h("div", { class: "rand-btn" }, salveaza, redeschide, tipar, inchide)));
      actNota();
    }

    umple(zonaTab, h("p", { class: "mic", text: "Vezi doar coduri. Introdu punctajul fiecărui item: la grile, litera aleasă de elev (n = niciun răspuns sau mai multe); la rezolvări, punctele acordate. Punctajul se salvează singur, iar nota apare când toate câmpurile sunt completate." }), h("div", { class: "ex-doua" }, coloana, loc));
    umple(vizor, h("p", { class: "mic", text: "Se încarcă…" }));
    if (!(await reincarcaLista())) { umple(zonaTab); return; }
    if (!lista3.length) { umple(zonaTab, h("div", { class: "card" }, h("p", { text: "Nu a fost încărcată încă nicio lucrare." }))); return; }
    golLucru();
  }

  // ----- Rezultate: decodificarea o aprobă conducerea, când toate lucrările au nota finală -----
  async function tabRezultate(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: s, error } = await db.rpc("examen_decodificare_stare", { p_proba: p.id });
    if (error || !s) { umple(zonaTab); eroare(error, "Starea corectării nu a putut fi încărcată."); return; }
    if (!s.aprobata) {
      const poate = s.total > 0 && s.finale === s.total;
      const aproba = p.conducere ? h("button", { class: "btn", type: "button", text: "Aprobă decodificarea", disabled: !poate, onclick: async () => {
        if (!(await confirma("Aprobi decodificarea?", "Codurile se leagă de numele elevilor, iar punctajele nu se mai pot modifica. Acțiunea nu se poate anula.", "Aprobă"))) return;
        const { error: e } = await db.rpc("examen_decodificare_aproba", { p_proba: p.id });
        if (e) { eroare(e, "Decodificarea nu a putut fi aprobată."); return; }
        tabRezultate(p, zonaTab);
      } }) : null;
      umple(zonaTab, h("div", { class: "card bd-card" }, h("p", { class: "bd-stare", text: s.finale + " din " + s.total + (s.total === 1 ? " lucrare are" : " lucrări au") + " nota finală." }),
        h("p", { class: "mic", text: p.conducere ? "Poți aproba decodificarea doar când toate lucrările încărcate au nota finală." : "Numele elevilor se văd după ce conducerea aprobă decodificarea, când toate lucrările au nota finală." }), aproba));
      return;
    }
    const { data: l, error: e2 } = await db.rpc("examen_rezultate_lista", { p_proba: p.id });
    if (e2) { umple(zonaTab); eroare(e2, "Rezultatele nu au putut fi încărcate."); return; }
    const r = l || [];
    const text = (x) => x.stare === "incarcat" ? (x.nota_finala === null ? "Fără notă finală" : nz(x.nota_finala)) : x.stare === "absent" ? "Absent" : x.stare === "eliminat" ? "Eliminat" : "Lucrare neîncărcată";
    umple(zonaTab, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Rezultate · " + r.length + " elevi" }),
      h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => tipareste("<h2>" + esc(p.titlu) + "</h2><p>" + esc(fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina) + "</p><table><tr><th>Nr.</th><th>Elev</th><th>Clasa</th><th>Cod</th><th>Nota finală</th></tr>" +
        r.map((x, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(x.nume) + "</td><td>" + esc(x.clasa) + "</td><td>" + esc(x.cod || "") + "</td><td>" + esc(text(x)) + "</td></tr>").join("") + "</table>") })),
      h("div", { class: "bd-tab" }, r.map((x, i) => h("div", { class: "bd-tr" }, h("span", { class: "mic", text: String(i + 1) }), h("span", { text: x.nume }), h("span", { class: "mic", text: x.clasa }), h("span", { class: "mic", text: x.cod ? "cod " + x.cod : "" }), h("b", { text: text(x) }))))));
  }

  // ----- Elevii clasei (conducere) -----
  async function tabElevi(p, zonaTab) {
    const lista2 = h("div", { class: "ev-lista" });
    const sClasa = h("select", { "aria-label": "Clasa elevilor adăugați" });
    let clase = [];
    db.rpc("examen_clase_lista", { p_tip: tip }).then(({ data: cl }) => {
      clase = (cl || []).map((x) => x.clasa);
      umple(sClasa, clase.length ? clase.map((c) => h("option", { value: c, text: c })) : [h("option", { value: "", text: "Nu există clase în orar" })]);
    });
    const nou = h("input", { type: "text", maxLength: 120, placeholder: "Nume și prenume", "aria-label": "Nume și prenume" });
    const adaugaUnul = async () => {
      const v = nou.value.trim(); if (v.length < 2) return;
      const { error: e } = await db.rpc("examen_elevi_adauga", { p_clasa: sClasa.value, p_nume: [v] });
      if (e) { eroare(e, "Elevul nu a putut fi adăugat."); return; }
      nou.value = ""; arataMesaj(msg, ""); incarca(); nou.focus();
    };
    nou.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); adaugaUnul(); } });
    umple(zonaTab, h("p", { class: "mic", text: "Toți elevii clasei " + p.clasa + ", din toate clasele, într-o singură listă alfabetică: din ea apare lista din sală a asistentului. Când adaugi elevi, alege mai întâi clasa lor." }),
      h("div", { class: "card ev-adauga" }, camp("Clasa elevilor pe care îi adaugi", sClasa), h("div", { class: "ev-adauga-r" }, nou, h("button", { class: "btn", type: "button", onclick: adaugaUnul }, svgIcon("plus", 18), "Adaugă")),
        h("div", { class: "rand-btn" },
          h("button", { class: "btn sec mic", type: "button", onclick: () => sablonExcel(clase) }, "Descarcă șablonul Excel"),
          h("button", { class: "btn sec mic", type: "button", onclick: () => importaExcel(clase, incarca) }, "Importă din Excel"),
          h("button", { class: "btn neutru mic", type: "button", onclick: () => lipeste(p, sClasa.value, incarca) }, "Lipește lista"))), lista2);
    async function incarca() {
      const { data: el, error: e } = await db.rpc("examen_elevi_nivel", { p_tip: tip });
      if (e) { eroare(e, "Lista elevilor nu a putut fi încărcată."); return; }
      const l = (el || []).slice().sort((a, b) => ro(a.nume, b.nume));
      umple(lista2, l.length ? h("div", { class: "card ev-elevi" }, h("p", { class: "mic", text: l.length + (l.length === 1 ? " elev" : " elevi") }),
        l.map((x, i) => h("div", { class: "ev-elev" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n" }, x.nume, " ", h("span", { class: "mic", text: "· " + x.clasa })),
          h("button", { class: "btn text mic", type: "button", onclick: () => redenumeste(x, incarca) }, "Modifică"),
          h("button", { class: "btn text mic", type: "button", onclick: async () => {
            if (!(await confirma("Ștergi elevul?", "„" + x.nume + "” dispare din lista elevilor.", "Șterge", true))) return;
            const { error: e2 } = await db.rpc("examen_elev_sterge", { p_id: x.id });
            if (e2) { eroare(e2, "Elevul nu a putut fi șters."); return; }
            incarca();
          } }, "Șterge")))) : h("p", { class: "mic", text: "Lista e goală. Adaugă elevii unul câte unul sau lipește coloana din Excel." }));
    }
    umple(lista2, h("p", { class: "mic", text: "Se încarcă…" }));
    incarca();
  }
  function redenumeste(x, dupa) {
    const inp = h("input", { type: "text", maxLength: 120, value: x.nume });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error: e } = await db.rpc("examen_elev_redenumeste", { p_id: x.id, p_nume: inp.value });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Numele nu a putut fi salvat."); return; }
      inchideFereastra(); dupa();
    });
    fereastra("Modifică numele", h("div", null, er, camp("Nume și prenume", inp), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }
  // ---- Șablon Excel și import (clasa + nume + prenume, mai multe clase într-un singur fișier) ----
  const fara = (t) => String(t === null || t === undefined ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  async function sablonExcel(clase) {
    let X;
    try { X = await incarcaXlsx(); } catch (_) { eroare(null, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
    const wb = X.utils.book_new();
    const ws = X.utils.aoa_to_sheet([["Clasa", "Nume", "Prenume"]]);
    ws["!cols"] = [{ wch: 10 }, { wch: 28 }, { wch: 28 }];
    X.utils.book_append_sheet(wb, ws, "Elevi");
    const ins = [["Cum completezi"], ["1. În foaia „Elevi”, scrie câte un elev pe rând: clasa, numele și prenumele."], ["2. Clasa trebuie să fie una dintre clasele de mai jos, scrisă la fel."],
      ["3. Nu șterge și nu schimba rândul cu titlurile (Clasa, Nume, Prenume)."], ["4. Salvează fișierul, apoi alege-l în platformă la „Importă din Excel”."], [""], ["Clase valide la " + titlu]]
      .concat(clase.length ? clase.map((c) => [c]) : [["(în orar nu există încă clase pentru acest nivel)"]]);
    const w2 = X.utils.aoa_to_sheet(ins);
    w2["!cols"] = [{ wch: 90 }];
    X.utils.book_append_sheet(wb, w2, "Instrucțiuni");
    X.writeFile(wb, "sablon-elevi-" + (tip === "en" ? "evaluarea-nationala" : "bacalaureat") + ".xlsx");
  }
  function importaExcel(clase, dupa) {
    const fisier = h("input", { type: "file", accept: ".xlsx,.xls,.csv", "aria-label": "Fișierul Excel completat" });
    const rezumat = h("div", { class: "ex-rez" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Importă elevii", disabled: true });
    let grupuri = null, total = 0;
    fisier.addEventListener("change", async () => {
      grupuri = null; total = 0; ok.disabled = true; umple(rezumat); arataMesaj(er, "");
      const f = fisier.files && fisier.files[0];
      if (!f) return;
      if (!clase.length) { arataMesaj(er, "În orar nu există încă clase pentru acest nivel."); return; }
      if (f.size > 2 * 1024 * 1024) { arataMesaj(er, "Fișierul este prea mare. Folosește șablonul din platformă."); return; }
      let X;
      try { X = await incarcaXlsx(); } catch (_) { arataMesaj(er, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
      let rows, r0 = 0;
      try {
        const wb = X.read(await f.arrayBuffer(), { type: "array" });
        const foaie = wb.Sheets[wb.SheetNames.find((n) => fara(n) === "elevi") || wb.SheetNames[0]];
        r0 = foaie["!ref"] ? X.utils.decode_range(foaie["!ref"]).s.r : 0;
        rows = X.utils.sheet_to_json(foaie, { header: 1, defval: "", blankrows: true });
      } catch (_) { arataMesaj(er, "Fișierul nu a putut fi citit. Folosește șablonul descărcat din platformă."); return; }
      const hi = rows.findIndex((r) => r.some((c) => fara(c) === "clasa") && r.some((c) => fara(c) === "nume"));
      if (hi < 0) { arataMesaj(er, "Nu găsesc rândul cu titlurile Clasa, Nume, Prenume. Folosește șablonul descărcat din platformă."); return; }
      const cap = rows[hi].map(fara), ic = cap.indexOf("clasa"), inu = cap.indexOf("nume"), ip = cap.indexOf("prenume");
      const valide = new Map(clase.map((c) => [fara(c).replace(/\s+/g, ""), c]));
      const g = new Map(), erori = [];
      rows.slice(hi + 1).forEach((r, i) => {
        const nr = r0 + hi + i + 2;
        const cl = String(r[ic] === undefined ? "" : r[ic]).trim(), nm = String(r[inu] === undefined ? "" : r[inu]).trim(), pr = ip >= 0 ? String(r[ip] === undefined ? "" : r[ip]).trim() : "";
        if (!cl && !nm && !pr) return;
        const c = valide.get(fara(cl).replace(/\s+/g, ""));
        const nume = (nm + " " + pr).replace(/\s+/g, " ").trim();
        if (!c) { erori.push("Rândul " + nr + ": clasa „" + (cl || "goală") + "” nu este între clasele nivelului."); return; }
        if (nume.length < 2) { erori.push("Rândul " + nr + ": lipsește numele."); return; }
        if (!g.has(c)) g.set(c, []);
        g.get(c).push(nume); total++;
      });
      if (erori.length) {
        umple(rezumat, h("div", { class: "ex-atentie" }, h("b", { text: "Corectează fișierul și alege-l din nou:" }), erori.slice(0, 8).map((t) => h("div", { text: t })), erori.length > 8 ? h("div", { text: "… și încă " + (erori.length - 8) + "." }) : null),
          h("p", { class: "mic", text: "Clase valide: " + clase.join(", ") + "." }));
        return;
      }
      if (!total) { arataMesaj(er, "Nu am găsit elevi în fișier."); return; }
      grupuri = g;
      umple(rezumat, h("p", { class: "ex-ok", text: total + (total === 1 ? " elev găsit" : " elevi găsiți") + ": " + [...g].map(([c, l]) => c + " (" + l.length + ")").join(", ") + "." }));
      ok.disabled = false;
    });
    ok.addEventListener("click", async () => {
      if (!grupuri) return;
      ok.disabled = true; let n = 0;
      for (const [c, l] of grupuri) {
        const { data, error: e } = await db.rpc("examen_elevi_adauga", { p_clasa: c, p_nume: l });
        if (e) { arataMesaj(er, (e.message || "Elevii nu au putut fi adăugați.") + (n ? " Au fost adăugați " + n + " elevi din clasele anterioare." : "")); ok.disabled = false; dupa(); return; }
        n += data || 0;
      }
      inchideFereastra(); dupa();
      mesajOk(n + (n === 1 ? " elev adăugat." : " elevi adăugați.") + (n < total ? " Ceilalți erau deja în listă." : ""));
    });
    fereastra("Importă elevii din Excel", h("div", null, er, h("p", { class: "mic", text: "Descarcă șablonul, completează-l (clasa, numele, prenumele) și alege fișierul aici. Poți pune în același fișier toate clasele nivelului." }),
      camp("Fișierul Excel completat", fisier), rezumat, h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }
  function parseazaNume(text) {
    return text.split(/\r?\n/).map((r) => r.split("\t").map((c) => c.trim()).filter((c) => c && !/^\d+[.)]?$/.test(c)).join(" ").replace(/^\d+[.)]\s+/, "").replace(/\s+/g, " ").trim()).filter((r) => r.length >= 2);
  }
  function lipeste(p, clasa, dupa) {
    const ta = h("textarea", { rows: 10, placeholder: "Lipește aici coloana cu numele elevilor, câte un nume pe rând", "aria-label": "Lista elevilor" });
    const info = h("p", { class: "mic", text: "" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Adaugă elevii", disabled: true });
    ta.addEventListener("input", () => { const n = parseazaNume(ta.value).length; info.textContent = n ? n + (n === 1 ? " nume găsit" : " nume găsite") : ""; ok.disabled = !n; });
    ok.addEventListener("click", async () => {
      const nume = parseazaNume(ta.value); ok.disabled = true;
      const { data: n, error: e } = await db.rpc("examen_elevi_adauga", { p_clasa: clasa, p_nume: nume });
      if (e) { ok.disabled = false; arataMesaj(er, e.message || "Elevii nu au putut fi adăugați."); return; }
      inchideFereastra(); dupa();
      mesajOk(n + (n === 1 ? " elev adăugat." : " elevi adăugați.") + (n < nume.length ? " Ceilalți erau deja în listă." : ""));
    });
    fereastra("Lipește lista elevilor", h("div", null, er, camp("Numele elevilor", ta, "Dacă în Excel numele și prenumele sunt în coloane separate, lipește-le împreună: se unesc singure. Numerele de ordine se ignoră."), info,
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  async function stergeProba(p) {
    const incarcate = p.nr_incarcate ? " Are " + p.nr_incarcate + (p.nr_incarcate === 1 ? " lucrare încărcată" : " lucrări încărcate") + ", care nu se mai pot vedea." : "";
    if (!(await confirma("Ștergi proba?", "„" + p.titlu + "” dispare din liste." + incarcate, "Șterge", true))) return;
    const { error: e } = await db.rpc("examen_proba_sterge", { p_id: p.id });
    if (e) { eroare(e, "Proba nu a putut fi ștearsă."); return; }
    lista();
  }

  // ----- Organizare (conducere): evaluatori, asistenți, ștergere -----
  async function tabOrganizare(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: an, error } = await db.rpc("examen_angajati_lista");
    if (error) { umple(zonaTab); eroare(error, "Lista angajaților nu a putut fi încărcată."); return; }
    const angajati = (an || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const tit = h("input", { type: "text", maxLength: 120, value: p.titlu });
    const data = h("input", { type: "date", value: p.data_proba });
    const optiuni = (sel) => angajati.map((a) => h("option", { value: a.id, text: a.nume, selected: a.id === sel }));
    const ev1 = h("select", null, optiuni(p.evaluator_id)), ev2 = h("select", null, optiuni(p.evaluator2_id));
    const asist = alegeAsistenti(angajati, p.asistenti || []);
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      if (ev1.value === ev2.value) { arataMesaj(er, "Cei doi evaluatori trebuie să fie persoane diferite."); return; }
      ok.disabled = true;
      const { error: e } = await db.rpc("examen_proba_modifica", { p_id: p.id, p_titlu: tit.value, p_data: data.value, p_evaluator: ev1.value, p_evaluator2: ev2.value, p_asistenti: asist.alesi() });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Nu s-a putut salva."); return; }
      proba(p.id, "organizare"); setTimeout(() => mesajOk("Salvat."), 50);
    });
    const sterge = h("button", { class: "btn neutru", type: "button", text: "Șterge proba", onclick: () => stergeProba(p) });
    umple(zonaTab, h("div", { class: "card ex-form" }, er, camp("Titlul probei", tit), camp("Data probei", data), camp("Primul evaluator", ev1), camp("Al doilea evaluator", ev2),
      camp("Profesori asistenți", asist.el, "Poți alege mai mulți și îi poți schimba oricând, chiar în ziua probei. Lucrările deja încărcate rămân."), h("div", { class: "rand-btn" }, ok, sterge)));
  }

  lista();
  return eliberez;
}
