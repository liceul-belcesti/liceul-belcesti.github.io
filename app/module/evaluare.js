// Evaluare: clasele și disciplinele profesorului, lucrările (cu barem după modelele oficiale),
// lista elevilor clasei și codurile de secretizare (4 cifre) cu tabelul cod–nume sigilat.
// Corectarea pe cod (borderoul), decodificarea cu acordul directorului și încărcarea lucrărilor urmează în pașii următori.
import { db, h, umple, azi, fmtData, stare } from "../core.js?v=20261209zb";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209zb";

const ETICHETA_SABLON = { en: "Evaluare Națională", bac: "Bacalaureat", nou: "Șablon nou" };
const SABLOANE = [
  ["en", "Șablon Evaluare Națională", "Subiectele și punctele din oficiu, după modelul oficial"],
  ["bac", "Șablon Bacalaureat", "Subiectele și punctele din oficiu, după modelul oficial"],
  ["nou", "Șablon nou", "Îți stabilești singur subiectele, itemii și punctajele"]
];
const DISC_BAC = ["Matematică", "Limba și literatura română", "Geografie"];
const DISC_EN = ["Matematică", "Limba și literatura română"];
const bacPermis = (cl, d) => /^12/.test(cl) && DISC_BAC.includes(d);
const enPermis = (cl, d) => /^(Mun|Tan)?8([^0-9]|$)/.test(cl) && DISC_EN.includes(d);
const sablonPermis = (k, cl, d) => (k === "bac" ? bacPermis(cl, d) : k === "en" ? enPermis(cl, d) : true);

const nrz = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
const dataOra = (t) => {
  if (!t) return "";
  const p = {};
  new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute;
};
const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Baremuri după modelele oficiale (propunere de verificat cu baremul primit la fiecare probă) ----------
const I = (nume, puncte, tip) => ({ nume, puncte, tip: tip || "rezolvare", raspuns: "" });
const serie = (pref, n, puncte, tip, de) => Array.from({ length: n }, (_, i) => I(pref + (i + (de || 1)), puncte, tip));
const S = (nume, itemi) => ({ nume, itemi });
const partiGeo = (lit, n, p, tip) => serie(lit, n, p, tip);
export function baremSablon(sablon, disciplina) {
  if (sablon === "nou") return { oficiu: 10, subiecte: [] };
  if (sablon === "en" && disciplina === "Matematică") {
    // Simularea regională 2026–2027 (baremul Inspectoratelor Bacău, Botoșani, Caraș-Severin, Iași, Neamț, Suceava, Vaslui). Subiectele I și II: doar rezultatul, 5 p sau 0 p.
    // Subiectul al III-lea: pașii baremului, câte 1 p, ca în borderoul oficial (a: 2 pași, b: 3 pași, pentru fiecare dintre cei 6 itemi).
    const grile = (rasp) => rasp.split("").map((r, i) => ({ ...I(String(i + 1), 5, "grila"), raspuns: r }));
    const pasi = [1, 2, 3, 4, 5, 6].flatMap((n) => [["a", 2], ["b", 3]].flatMap(([l, k]) => Array.from({ length: k }, (_, j) => I(n + "." + l + "." + (j + 1), 1))));
    return { oficiu: 10, subiecte: [S("Subiectul I", grile("cbdbbb")), S("Subiectul al II-lea", grile("dcabbb")), S("Subiectul al III-lea", pasi)] };
  }
  if (sablon === "en") {
    // Limba și literatura română, Evaluarea Națională: coloanele borderoului oficial (răspunsurile la grile se completează la fiecare probă).
    return { oficiu: 10, subiecte: [
      S("Subiectul I, partea A", [I("1", 2), I("2", 2, "grila"), I("3", 2, "grila"), I("4", 2, "grila"), I("5", 6), I("6.1", 4), I("6.2", 2), I("7.1", 2), I("7.2", 2), I("7.3", 1), I("7.4", 1),
        I("8.1", 1), I("8.2", 1), I("8.3", 2), I("8.4", 1), I("8.5", 1), I("9.1", 1), I("9.2", 1), I("9.3", 2), I("9.4", 1), I("9.5", 1)]),
      S("Subiectul I, partea B", [I("1", 2, "grila"), I("2", 2, "grila"), I("3", 2, "grila"), I("4", 2, "grila"), I("5", 6), I("6.1", 2), I("6.2", 1), I("6.3", 1), I("6.4", 2), I("7.1", 4), I("7.2", 2), I("8", 6)]),
      S("Subiectul al II-lea", [I("Circumstanțe", 3), I("Conținut", 3), I("Convenții jurnal", 2), I("Tipare textuale", 4), I("Paragrafe", 1), I("Coerența", 1), I("Proprietatea termenilor", 1), I("Corectitudine gramaticală", 1), I("Claritatea", 1), I("Ortografia", 1), I("Punctuația", 1), I("Lizibilitatea", 1)])
    ] };
  }
  if (sablon === "bac" && disciplina === "Geografie") {
    return { oficiu: 10, subiecte: [
      S("Subiectul I", [...partiGeo("A", 2, 2), ...partiGeo("B", 3, 2), ...partiGeo("C", 5, 2, "grila"), ...partiGeo("D", 3, 2), ...partiGeo("E", 2, 2)]),
      S("Subiectul al II-lea", [...partiGeo("A", 2, 2), ...partiGeo("B", 3, 2), ...partiGeo("C", 5, 2, "grila"), ...partiGeo("D", 3, 2), ...partiGeo("E", 2, 2)]),
      S("Subiectul al III-lea", [...partiGeo("A", 2, 2), ...partiGeo("B", 3, 2), ...partiGeo("C", 5, 2), I("D1", 2), I("D2", 4), ...partiGeo("E", 2, 2)])
    ] };
  }
  if (sablon === "bac" && disciplina === "Limba și literatura română") {
    // Coloanele borderoului oficial (Proba E.a), filiera teoretică – profilul real, tehnologică, vocațională).
    return { oficiu: 10, subiecte: [
      S("Subiectul I, partea A", serie("", 5, 6)),
      S("Subiectul I, partea B", [I("Opinia", 1), I("Argumente", 4), I("Dezvoltare", 4), I("Valorificare text", 3), I("Experiență personală", 1), I("Concluzia", 1), I("Conectori", 2), I("Norme limbă", 1), I("Ortografie, punctuație", 1), I("Pagină, lizibilitate", 1), I("Număr de cuvinte", 1)]),
      S("Subiectul al II-lea", [I("Ideea poetică", 2), I("Comentarea", 4), I("Limba literară", 1), I("Logica ideilor", 1), I("Ortografia", 1), I("Punctuația", 1)]),
      S("Subiectul al III-lea", [I("Perioada, curentul", 2), I("Două trăsături", 2), I("Evidențierea trăsăturilor", 2), I("Tema", 2), I("Două scene", 4), I("Două componente", 6), I("Părțile eseului", 1), I("Logica ideilor", 1), I("Analiză, argumentare", 3), I("Limba literară", 2), I("Ortografia", 2), I("Punctuația", 2), I("Lizibilitate", 1)])
    ] };
  }
  const trei = ["1.a", "1.b", "1.c", "2.a", "2.b", "2.c"].map((n) => I(n, 5));
  return { oficiu: 10, subiecte: [S("Subiectul I", serie("", 6, 5)), S("Subiectul al II-lea", trei.map((x) => ({ ...x }))), S("Subiectul al III-lea", trei.map((x) => ({ ...x })))] };
}

// ---------- Tipărire (iframe ascuns, fără ferestre noi) ----------
function tipareste(html, css) {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.append(f);
  const d = f.contentWindow.document;
  d.open(); d.write("<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;margin:0}" + css + "</style></head><body>" + html + "</body></html>"); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* tipărirea blocată */ } setTimeout(() => f.remove(), 60000); }, 300);
}
const SCOALA = "Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești";

export function editorBarem(b, pas) {
    const zona = h("div", { class: "ev-subiecte" });
    const total = h("p", { class: "ev-total" });
    const sumaSj = (sj) => sj.itemi.reduce((u, x) => u + (Number(x.puncte) || 0), 0);
    const suma = () => b.subiecte.reduce((t, sj) => t + sumaSj(sj), 0) + (Number(b.oficiu) || 0);
    const actTotal = () => { const t = suma(); total.textContent = "Total: " + nrz(t) + " puncte" + (t === 100 ? " · nota = total ÷ 10" : " (de obicei 100)"); total.classList.toggle("alt", t !== 100); };
    const numar = (v, f, cls) => { const i = h("input", { type: "number", min: 0, max: 100, step: pas, value: v, class: cls || "", inputMode: "decimal" }); i.addEventListener("input", () => { f(i.value === "" ? 0 : Number(i.value)); actTotal(); }); return i; };
    const deseneaza = () => {
      umple(zona, b.subiecte.map((sj, si) => {
        const sub = h("span", { class: "ev-sj-sum" });
        const act = () => { sub.textContent = nrz(sumaSj(sj)) + " p"; };
        const nm = h("input", { type: "text", maxLength: 60, value: sj.nume, "aria-label": "Numele subiectului" }); nm.addEventListener("input", () => { sj.nume = nm.value; });
        const card = h("div", { class: "card ev-sj" },
          h("div", { class: "ev-sj-t" }, nm, sub, h("button", { class: "btn text mic", type: "button", onclick: async () => {
            if (!(await confirma("Ștergi subiectul?", "„" + sj.nume + "” se șterge cu toți itemii.", "Șterge", true))) return;
            b.subiecte.splice(si, 1); deseneaza(); actTotal();
          }, title: "Șterge subiectul" }, "Șterge")),
          h("div", { class: "ev-it ev-it-cap" }, h("span", { text: "Item" }), h("span", { text: "Puncte" }), h("span", { text: "Tip" }), h("span", { text: "Răspuns corect" }), h("span")),
          sj.itemi.map((x, ii) => {
            const nmI = h("input", { type: "text", maxLength: 60, value: x.nume || String(ii + 1), "aria-label": "Numele itemului" }); nmI.addEventListener("input", () => { x.nume = nmI.value; });
            const tip = h("select", { "aria-label": "Tipul itemului" }, [["rezolvare", "Rezolvare"], ["grila", "Grilă"]].map(([k, t]) => h("option", { value: k, text: t })));
            tip.value = x.tip;
            const rasp = h("input", { type: "text", maxLength: 3, value: x.raspuns || "", placeholder: "a, b, c, d…", "aria-label": "Răspunsul corect" });
            rasp.addEventListener("input", () => { x.raspuns = rasp.value.trim(); });
            rasp.disabled = x.tip !== "grila";
            tip.addEventListener("change", () => { x.tip = tip.value; rasp.disabled = x.tip !== "grila"; if (rasp.disabled) { rasp.value = ""; x.raspuns = ""; } });
            return h("div", { class: "ev-it" }, nmI, numar(x.puncte, (v) => { x.puncte = v; act(); }, "ev-pct"), tip, rasp,
              h("button", { class: "btn text mic", type: "button", "aria-label": "Șterge itemul " + (x.nume || ii + 1), onclick: () => { sj.itemi.splice(ii, 1); deseneaza(); actTotal(); } }, svgIcon("inchide", 16)));
          }),
          h("button", { class: "btn sec mic", type: "button", onclick: () => { const u = sj.itemi[sj.itemi.length - 1]; sj.itemi.push({ nume: String(sj.itemi.length + 1), puncte: u ? u.puncte : 5, tip: u ? u.tip : "rezolvare", raspuns: "" }); deseneaza(); actTotal(); } }, svgIcon("plus", 16), "Item"));
        act();
        return card;
      }),
      h("button", { class: "btn sec mic", type: "button", onclick: () => { if (b.subiecte.length >= 10) return; b.subiecte.push({ nume: "Subiectul " + (b.subiecte.length + 1), itemi: [{ nume: "1", puncte: 5, tip: "rezolvare", raspuns: "" }] }); deseneaza(); actTotal(); } }, svgIcon("plus", 16), "Subiect nou"),
      h("div", { class: "ev-of" }, h("span", { text: "Puncte din oficiu" }), numar(b.oficiu, (v) => { b.oficiu = v; })));
    };
    deseneaza(); actTotal();
    return { zona, total };
}

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "ev-corp" });
  umple(zona, capPagina("Evaluare clase", "Lucrările, baremul și secretizarea pe clase"), msg, corp);
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));

  const { data, error } = await db.rpc("orar_propriu_disc");
  if (error) { umple(corp); arataMesaj(msg, "Clasele nu au putut fi încărcate. Încearcă din nou."); return; }
  if (!data || !data.length) { umple(corp, h("div", { class: "card" }, h("p", { text: "Nu există încă un orar pentru contul tău. Dacă ești profesor, cere administratorului să îți lege contul de numele tău din lista de angajați." }))); return; }
  const an = data[0].an_id, rez = data.filter((r) => r.an_id === an);
  const clase = new Map();
  rez.forEach((r) => {
    const c = clase.get(r.clasa) || { discipline: new Map() };
    const nume = r.complet || r.scurt || "Disciplină nespecificată";
    c.discipline.set(nume, (c.discipline.get(nume) || 0) + 1);
    clase.set(r.clasa, c);
  });
  const mesajOk = (t) => { arataMesaj(msg, t, "ok"); setTimeout(() => { if (msg.textContent === t) arataMesaj(msg, ""); }, 2500); };
  const eroare = (e, implicit) => arataMesaj(msg, (e && e.message) || implicit);
  const inapoi = (text, f) => h("button", { class: "btn neutru mic ev-inapoi", type: "button", onclick: f }, svgIcon("inapoi", 16), text);

  // ---------- 1. Clasele mele ----------
  function listaClase() {
    arataMesaj(msg, "");
    const toateDisc = new Set(); clase.forEach((c) => c.discipline.forEach((_, d) => toateDisc.add(d)));
    umple(corp,
      h("p", { class: "mic", text: (rez[0].denumire || "An școlar") + " · " + clase.size + (clase.size === 1 ? " clasă" : " clase") + " · " + toateDisc.size + (toateDisc.size === 1 ? " disciplină" : " discipline") }),
      h("div", { class: "ev-grila" }, [...clase.keys()].sort(ro).map((nume) => {
        const c = clase.get(nume);
        return h("button", { class: "card ev-clasa-card", type: "button", onclick: () => clasa(nume) },
          h("b", { class: "ev-clasa", text: nume }),
          h("span", { class: "ev-disc" }, [...c.discipline.entries()].sort((x, y) => ro(x[0], y[0])).map(([d, n]) => h("span", { class: "chip", text: d + " · " + n + (n === 1 ? " oră" : " ore") + " pe săptămână" }))));
      })));
  }

  // ---------- 2. O clasă: lucrările ----------
  async function clasa(nume) {
    arataMesaj(msg, "");
    const disc = [...clase.get(nume).discipline.keys()].sort(ro);
    const lista = h("div", { class: "ev-lista" });
    umple(corp, inapoi("Clasele mele", listaClase),
      h("div", { class: "ev-cap" }, h("h2", { text: "Clasa " + nume }), h("p", { class: "mic", text: disc.join(" · ") })),
      h("div", { class: "rand-btn" },
        h("button", { class: "btn", type: "button", onclick: () => lucrareNoua(nume, disc) }, svgIcon("plus", 18), "Lucrare nouă"),
        h("button", { class: "btn sec", type: "button", onclick: () => elevi(nume) }, svgIcon("utilizatori", 18), "Elevii clasei")),
      lista);
    umple(lista, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: ls, error: e } = await db.rpc("evaluare_lucrari_lista", { p_clasa: nume });
    if (e) { umple(lista); eroare(e, "Lucrările nu au putut fi încărcate. Încearcă din nou."); return; }
    if (!ls || !ls.length) { umple(lista, h("p", { class: "mic", text: "Nu ai creat încă nicio lucrare pentru această clasă." })); return; }
    umple(lista, ls.map((l) => h("div", { class: "card ev-lucr" },
      h("div", { class: "ev-lucr-t" }, h("b", { text: l.titlu }), h("span", { class: "mic", text: fmtData(l.data_lucrarii) + " · " + (ETICHETA_SABLON[l.sablon] || l.sablon) + (l.disciplina ? " · " + l.disciplina : "") })),
      h("div", { class: "ev-lucr-b" },
        h("button", { class: "btn mic", type: "button", onclick: () => lucrare(l.id, nume) }, "Deschide"),
        h("button", { class: "btn neutru mic", type: "button", onclick: async () => {
          if (!(await confirma("Ștergi lucrarea?", "„" + l.titlu + "” va fi ștearsă împreună cu baremul și codurile ei.", "Șterge", true))) return;
          const { error: e2 } = await db.rpc("evaluare_lucrare_sterge", { p_id: l.id });
          if (e2) { eroare(e2, "Lucrarea nu a putut fi ștearsă."); return; }
          clasa(nume);
        } }, "Șterge")))));
  }

  function lucrareNoua(nume, disc) {
    const titlu = h("input", { type: "text", maxLength: 120, placeholder: "De exemplu: Simulare, Test inițial" });
    const data = h("input", { type: "date", value: azi() });
    const selDisc = disc.length > 1 ? h("select", null, disc.map((d) => h("option", { text: d, value: d }))) : null;
    const preferat = (d) => (bacPermis(nume, d) ? "bac" : enPermis(nume, d) ? "en" : "nou"); // șablonul oficial, dacă există pentru clasa și disciplina aleasă
    let sablon = preferat(disc[0]);
    const optiuni = h("div", { class: "ev-sabl" });
    const er = mesaj("", "");
    const deseneaza = () => {
      const d = selDisc ? selDisc.value : disc[0];
      if (!sablonPermis(sablon, nume, d)) sablon = preferat(d);
      umple(optiuni, SABLOANE.filter(([k]) => sablonPermis(k, nume, d)).map(([k, t, desc]) =>
        h("button", { class: "ev-sab", type: "button", "aria-pressed": k === sablon ? "true" : "false", onclick: () => { sablon = k; deseneaza(); } }, h("b", { text: t }), h("span", { text: desc }))));
    };
    if (selDisc) selDisc.addEventListener("change", deseneaza);
    deseneaza();
    const ok = h("button", { class: "btn", type: "button", text: "Creează lucrarea" });
    ok.addEventListener("click", async () => {
      if (titlu.value.trim().length < 2) { arataMesaj(er, "Scrie titlul lucrării."); return; }
      if (!data.value) { arataMesaj(er, "Alege data lucrării."); return; }
      ok.disabled = true;
      const { data: id, error: e } = await db.rpc("evaluare_lucrare_creeaza", { p_clasa: nume, p_disciplina: selDisc ? selDisc.value : disc[0] || null, p_titlu: titlu.value.trim(), p_data: data.value, p_sablon: sablon });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Lucrarea nu a putut fi creată. Încearcă din nou."); return; }
      inchideFereastra(); lucrare(id, nume);
    });
    fereastra("Lucrare nouă · clasa " + nume, h("div", null, er, camp("Titlu", titlu), camp("Data lucrării", data), selDisc ? camp("Disciplina", selDisc) : null, camp("Șablon de barem", optiuni),
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // ---------- 3. Lista elevilor clasei ----------
  async function elevi(nume) {
    arataMesaj(msg, "");
    const lista = h("div", { class: "ev-lista" });
    const nou = h("input", { type: "text", maxLength: 120, placeholder: "Nume și prenume", "aria-label": "Nume și prenume" });
    const adaugaUnul = async () => {
      const v = nou.value.trim(); if (v.length < 2) return;
      const { error: e } = await db.rpc("evaluare_elevi_adauga", { p_clasa: nume, p_nume: [v] });
      if (e) { eroare(e, "Elevul nu a putut fi adăugat."); return; }
      nou.value = ""; arataMesaj(msg, ""); incarca(); nou.focus();
    };
    nou.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); adaugaUnul(); } });
    umple(corp, inapoi("Clasa " + nume, () => clasa(nume)),
      h("div", { class: "ev-cap" }, h("h2", { text: "Elevii clasei " + nume }), h("p", { class: "mic", text: "Lista e comună tuturor profesorilor care predau la această clasă." })),
      h("div", { class: "card ev-adauga" },
        h("div", { class: "ev-adauga-r" }, nou, h("button", { class: "btn", type: "button", onclick: adaugaUnul }, svgIcon("plus", 18), "Adaugă")),
        h("button", { class: "btn sec mic", type: "button", onclick: () => lipeste(nume, incarca) }, "Lipește lista din Excel")),
      lista);
    async function incarca() {
      const { data: el, error: e } = await db.rpc("evaluare_elevi_lista", { p_clasa: nume });
      if (e) { eroare(e, "Lista elevilor nu a putut fi încărcată."); return; }
      const l = (el || []).slice().sort((a, b) => ro(a.nume, b.nume));
      umple(lista, l.length ? h("div", { class: "card ev-elevi" },
        h("p", { class: "mic", text: l.length + (l.length === 1 ? " elev" : " elevi") }),
        l.map((x, i) => h("div", { class: "ev-elev" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n", text: x.nume }),
          h("button", { class: "btn text mic", type: "button", onclick: () => redenumeste(x, incarca) }, "Modifică"),
          h("button", { class: "btn text mic", type: "button", onclick: async () => {
            if (!(await confirma("Ștergi elevul?", "„" + x.nume + "” dispare din lista clasei (codurile deja generate rămân).", "Șterge", true))) return;
            const { error: e2 } = await db.rpc("evaluare_elev_sterge", { p_id: x.id });
            if (e2) { eroare(e2, "Elevul nu a putut fi șters."); return; }
            incarca();
          } }, "Șterge")))) : h("p", { class: "mic", text: "Nu există încă elevi în listă. Adaugă-i unul câte unul sau lipește coloana cu nume din Excel." }));
    }
    umple(lista, h("p", { class: "mic", text: "Se încarcă…" }));
    incarca();
  }

  function redenumeste(x, dupa) {
    const inp = h("input", { type: "text", maxLength: 120, value: x.nume });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error: e } = await db.rpc("evaluare_elev_redenumeste", { p_id: x.id, p_nume: inp.value });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Numele nu a putut fi salvat."); return; }
      inchideFereastra(); dupa();
    });
    fereastra("Modifică numele", h("div", null, er, camp("Nume și prenume", inp), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // Un nume pe rând; din Excel vin și rânduri cu celule separate prin tab (nume, prenume) sau cu număr de ordine în față
  function parseazaNume(text) {
    return text.split(/\r?\n/).map((r) => r.split("\t").map((c) => c.trim()).filter((c) => c && !/^\d+[.)]?$/.test(c)).join(" ").replace(/^\d+[.)]\s+/, "").replace(/\s+/g, " ").trim()).filter((r) => r.length >= 2);
  }
  function lipeste(nume, dupa) {
    const ta = h("textarea", { rows: 10, placeholder: "Lipește aici coloana cu numele elevilor, câte un nume pe rând", "aria-label": "Lista elevilor" });
    const info = h("p", { class: "mic", text: "" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Adaugă elevii", disabled: true });
    ta.addEventListener("input", () => { const n = parseazaNume(ta.value).length; info.textContent = n ? n + (n === 1 ? " nume găsit" : " nume găsite") : ""; ok.disabled = !n; });
    ok.addEventListener("click", async () => {
      const nume2 = parseazaNume(ta.value); ok.disabled = true;
      const { data: n, error: e } = await db.rpc("evaluare_elevi_adauga", { p_clasa: nume, p_nume: nume2 });
      if (e) { ok.disabled = false; arataMesaj(er, e.message || "Elevii nu au putut fi adăugați."); return; }
      inchideFereastra(); dupa();
      mesajOk(n + (n === 1 ? " elev adăugat." : " elevi adăugați.") + (n < nume2.length ? " Ceilalți erau deja în listă." : ""));
    });
    fereastra("Lipește lista elevilor", h("div", null, er, camp("Numele elevilor", ta, "Dacă în Excel numele și prenumele sunt în coloane separate, lipește-le împreună: se unesc singure. Numerele de ordine se ignoră."), info,
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // ---------- 4. O lucrare: barem și coduri ----------
  async function lucrare(id, nume, tab) {
    arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: rr, error: er } = await db.rpc("evaluare_lucrare_citeste", { p_id: id });
    const l = rr && rr[0];
    if (er || !l) { umple(corp, inapoi("Clasa " + nume, () => clasa(nume))); arataMesaj(msg, "Lucrarea nu a putut fi încărcată."); return; }
    const continut = h("div", { class: "ev-tab" });
    const tabs = h("div", { class: "segment ev-tabs", role: "tablist" });
    const alege = (t) => {
      umple(tabs, [["barem", "Barem"], ["coduri", "Coduri"]].map(([k, text]) => h("button", { type: "button", role: "tab", "aria-selected": k === t ? "true" : "false", text, onclick: () => alege(k) })));
      arataMesaj(msg, "");
      if (t === "barem") tabBarem(l, continut); else tabCoduri(l, continut, nume);
    };
    umple(corp, inapoi("Clasa " + nume, () => clasa(nume)),
      h("div", { class: "ev-cap" }, h("h2", { text: l.titlu }), h("p", { class: "mic", text: "Clasa " + nume + " · " + fmtData(l.data_lucrarii) + " · " + (ETICHETA_SABLON[l.sablon] || l.sablon) + (l.disciplina ? " · " + l.disciplina : "") })),
      tabs, continut);
    alege(tab || "barem");
  }

  // ----- Baremul: pornește din șablon (propunere), apoi poate fi modificat -----
  function tabBarem(l, zonaTab) {
    const nou = !l.barem;
    const b = l.barem ? JSON.parse(JSON.stringify(l.barem)) : baremSablon(l.sablon, l.disciplina);
    const pas = l.sablon === "nou" ? "0.5" : "1";
    const { zona, total } = editorBarem(b, pas);
    const salv = h("button", { class: "btn", type: "button", text: "Salvează baremul" });
    salv.addEventListener("click", async () => {
      if (!b.subiecte.length) { arataMesaj(msg, "Adaugă cel puțin un subiect."); return; }
      if (b.subiecte.some((x) => !x.itemi.length || !x.nume.trim())) { arataMesaj(msg, "Fiecare subiect are nevoie de un nume și de cel puțin un item."); return; }
      b.subiecte.forEach((x) => { x.nume = x.nume.trim(); x.itemi.forEach((it) => { it.nume = String(it.nume || "").trim(); }); });
      salv.disabled = true;
      const { error: e } = await db.rpc("evaluare_barem_salveaza", { p_id: l.id, p_barem: b });
      salv.disabled = false;
      if (e) { eroare(e, "Baremul nu a putut fi salvat. Încearcă din nou."); return; }
      l.barem = JSON.parse(JSON.stringify(b)); mesajOk("Baremul a fost salvat.");
    });
    umple(zonaTab,
      nou && l.sablon !== "nou" ? h("p", { class: "cr-nota", text: "Structura de mai jos urmează modelul oficial. Verific-o cu baremul primit pentru această probă și completează răspunsul corect la itemii de tip grilă, apoi apasă Salvează baremul." }) : null,
      zona, total, h("div", { class: "rand-btn" }, salv));
  }

  // ----- Codurile de secretizare -----
  async function tabCoduri(l, zonaTab, numeClasa) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const reincarca = () => lucrare(l.id, numeClasa, "coduri");
    const titlu = l.titlu + " · clasa " + numeClasa + (l.disciplina ? " · " + l.disciplina : "") + " · " + fmtData(l.data_lucrarii);

    // 4c. Tabel sigilat: se văd doar codurile
    if (l.coduri_sigilate_la && !l.decodificare_aprobata_la) {
      const { data: cl, error: e } = await db.rpc("evaluare_coduri_lista", { p_lucrare: l.id });
      if (e) { umple(zonaTab); eroare(e, "Codurile nu au putut fi încărcate."); return; }
      const coduri = (cl || []).map((x) => x.cod);
      umple(zonaTab,
        h("div", { class: "card ev-stare sigilat" }, svgIcon("scut", 22), h("div", null, h("b", { text: "Tabelul cod–nume este sigilat" }), h("p", { class: "mic", text: "Sigilat la " + dataOra(l.coduri_sigilate_la) + ". Numele elevilor nu se mai văd în platformă până la decodificare." }))),
        h("div", { class: "card" }, h("h3", { text: coduri.length + (coduri.length === 1 ? " cod" : " coduri") }),
          h("div", { class: "ev-coduri" }, coduri.map((c) => h("span", { class: "chip ev-cod", text: c }))),
          etichete(coduri, titlu)),
        h("p", { class: "mic", text: "Corectarea pe cod și decodificarea (cu acordul directorului) se adaugă în pasul următor." }));
      return;
    }
    // 4b. Coduri generate, încă nesigilate: tabelul complet
    if (l.nr_coduri > 0) {
      const { data: tb, error: e } = await db.rpc("evaluare_coduri_tabel", { p_lucrare: l.id });
      if (e) { umple(zonaTab); eroare(e, "Tabelul nu a putut fi încărcat."); return; }
      const rand = tb || [];
      umple(zonaTab,
        l.nr_elevi > l.nr_coduri ? h("p", { class: "cr-nota", text: (l.nr_elevi - l.nr_coduri) + " din " + l.nr_elevi + " elevi nu au cod (absenți sau adăugați după generare). Dacă un elev nu e absent, generează din nou codurile." }) : null,
        h("div", { class: "card" },
          h("h3", { text: "Tabelul cod–nume (confidențial)" }),
          h("p", { class: "mic", text: "Tipărește tabelul și etichetele, apoi sigilează. După sigilare, numele dispar din platformă până la decodificare." }),
          h("div", { class: "ev-tabel" }, rand.map((x, i) => h("div", { class: "ev-tr" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n", text: x.nume }), h("b", { class: "ev-cod-m", text: x.cod }))))),
        h("div", { class: "rand-btn" },
          h("button", { class: "btn sec", type: "button", onclick: () => tipareste(
            "<h1>" + esc(SCOALA) + "</h1><h2>Tabel de corespondență cod–nume</h2><p class=\"c\">Document confidențial. Se păstrează separat de lucrări.</p><p><b>" + esc(titlu) + "</b></p><table><thead><tr><th>Nr. crt.</th><th>Nume și prenume</th><th>Cod</th></tr></thead><tbody>" +
            rand.map((x, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(x.nume) + "</td><td class=\"cd\">" + esc(x.cod) + "</td></tr>").join("") + "</tbody></table><p class=\"s\">Întocmit de: " + esc(stare.nume || "") + " · " + esc(dataOra(new Date().toISOString())) + "</p>",
            "h1{font-size:13pt;margin:0 0 2mm}h2{font-size:16pt;margin:0 0 3mm}p{margin:2mm 0;font-size:11pt}.c{color:#333}table{border-collapse:collapse;width:100%;margin-top:4mm}th,td{border:1px solid #000;padding:2.5mm 3mm;font-size:12pt;text-align:left}.cd{font-weight:bold;font-size:14pt;letter-spacing:1px}.s{margin-top:8mm;font-size:10pt}") }, "Tipărește tabelul cod–nume"),
          etichete(rand.map((x) => x.cod).sort(), titlu)),
        h("div", { class: "rand-btn" },
          h("button", { class: "btn neutru", type: "button", onclick: async () => {
            if (!(await confirma("Generezi din nou codurile?", "Codurile de acum se șterg și primesc altele. Dacă ai tipărit deja etichetele, tipărește-le din nou.", "Generează din nou", true))) return;
            codurileNoi(l, zonaTab, numeClasa);
          } }, "Generează din nou"),
          h("button", { class: "btn pericol", type: "button", onclick: async () => {
            if (!(await confirma("Sigilezi tabelul cod–nume?", "După sigilare, numele elevilor nu se mai văd în platformă, iar codurile nu se mai pot genera din nou. Nu se poate anula decât prin decodificare, cu acordul directorului. Ai tipărit tabelul?", "Sigilează", true))) return;
            const { error: e2 } = await db.rpc("evaluare_coduri_sigileaza", { p_lucrare: l.id });
            if (e2) { eroare(e2, "Tabelul nu a putut fi sigilat."); return; }
            mesajOk("Tabelul a fost sigilat."); reincarca();
          } }, "Sigilează tabelul")));
      return;
    }
    // 4a. Fără coduri: alegi absenții și generezi
    codurileNoi(l, zonaTab, numeClasa);
  }

  async function codurileNoi(l, zonaTab, numeClasa) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: el, error: e } = await db.rpc("evaluare_elevi_lista", { p_clasa: numeClasa });
    if (e) { umple(zonaTab); eroare(e, "Lista elevilor nu a putut fi încărcată."); return; }
    const l2 = (el || []).slice().sort((a, b) => ro(a.nume, b.nume));
    if (!l2.length) {
      umple(zonaTab, h("div", { class: "card" }, h("h3", { text: "Codurile de secretizare" }), h("p", { text: "Pentru a genera coduri, clasa are nevoie de lista elevilor." }),
        h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: () => elevi(numeClasa) }, "Adaugă elevii clasei"))));
      return;
    }
    const absenti = new Set();
    const gen = h("button", { class: "btn", type: "button" });
    const act = () => { gen.textContent = "Generează codurile pentru " + (l2.length - absenti.size) + (l2.length - absenti.size === 1 ? " elev" : " elevi"); gen.disabled = l2.length - absenti.size < 1; };
    act();
    gen.addEventListener("click", async () => {
      gen.disabled = true;
      const { error: e2 } = await db.rpc("evaluare_coduri_genereaza", { p_lucrare: l.id, p_absenti: [...absenti] });
      if (e2) { eroare(e2, "Codurile nu au putut fi generate."); act(); return; }
      mesajOk("Codurile au fost generate."); lucrare(l.id, numeClasa, "coduri");
    });
    umple(zonaTab, h("div", { class: "card" },
      h("h3", { text: "Codurile de secretizare" }),
      h("p", { class: "mic", text: "Fiecare elev prezent primește un cod aleator de 4 cifre, fără legătură cu ordinea alfabetică. Bifează elevii absenți: ei nu primesc cod." }),
      h("div", { class: "ev-tabel" }, l2.map((x, i) => h("label", { class: "ev-tr ev-abs" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n", text: x.nume }),
        h("span", { class: "ev-bifa" }, h("input", { type: "checkbox", "aria-label": "Absent: " + x.nume, onchange: (ev) => { if (ev.target.checked) absenti.add(x.id); else absenti.delete(x.id); act(); } }), "Absent")))),
      h("div", { class: "rand-btn" }, gen)));
  }

  function etichete(coduri, titlu) {
    const nr = h("select", { "aria-label": "Câte etichete pe cod" }, [1, 2, 3].map((n) => h("option", { value: String(n), text: n + (n === 1 ? " etichetă pe cod" : " etichete pe cod") })));
    const bt = h("button", { class: "btn sec", type: "button", onclick: () => {
      const n = Number(nr.value);
      const toate = coduri.flatMap((c) => Array.from({ length: n }, () => c));
      tipareste("<div class=\"g\">" + toate.map((c) => "<div class=\"e\"><b>" + esc(c) + "</b><span>" + esc(titlu) + "</span></div>").join("") + "</div>",
        ".g{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}.e{border:1px dashed #000;padding:3mm 4mm;text-align:center;break-inside:avoid;page-break-inside:avoid}.e b{display:block;font-size:26pt;letter-spacing:3px}.e span{display:block;font-size:8pt;margin-top:1mm}");
    } }, "Tipărește etichetele");
    return h("span", { class: "ev-etich" }, bt, nr);
  }

  listaClase();
}
