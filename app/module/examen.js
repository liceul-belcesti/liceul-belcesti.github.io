// Evaluarea Națională și Bacalaureat: probe cu doi evaluatori și profesori asistenți.
// Asistentul alege elevul din lista din sală, încarcă PDF-ul din scanner (prima pagină, cu numele, se elimină aici,
// înainte de trimitere) și platforma dă codul anonim. Evaluatorii văd doar coduri.
import { db, h, umple, azi, fmtData, poate, stare, actualizeazaNotificari } from "../core.js?v=20261226l";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261226l";
import { baremSablon, editorBarem } from "./evaluare.js?v=20261226l";
import { FISIERE_URL } from "../fisiere-config.js?v=20261226l";
import { tipareste as tipareste2, tiparesteAdeverinta } from "./adeverinta.js?v=20261226l";
import { instructiuni, instructiuniHtml } from "./examen-instructiuni.js?v=20261226l";
import { construiesteRaport, tiparesteRaport } from "./raport-note.js?v=20261226l";
import { CSS_FISA, fiseProba, grupeazaPeElev, previzualizeazaFise } from "./stat-fise.js?v=20261226l";
import { CSS_RAPORT, rapoarteProba } from "./stat-raport.js?v=20261226l";
import { deschideBorderouFinal } from "./borderou-final.js?v=20261226l";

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
// ---------- PDF pe telefon: browserul de telefon arată în cadru doar prima pagină, deci paginile se desenează aici ----------
let promisiunePdfJs = null;
function incarcaPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!promisiunePdfJs) {
    promisiunePdfJs = new Promise((ok, nu) => {
      const baza = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
      const s = document.createElement("script");
      s.src = baza + "pdf.min.js";
      s.onload = async () => {
        try {
          const t = await (await fetch(baza + "pdf.worker.min.js")).text();
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([t], { type: "text/javascript" }));
          ok(window.pdfjsLib);
        } catch (e) { promisiunePdfJs = null; nu(e); }
      };
      s.onerror = () => { promisiunePdfJs = null; nu(new Error("PDF")); };
      document.head.append(s);
    });
  }
  return promisiunePdfJs;
}
const telefonTactil = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
// Arată un PDF: pe calculator în cadru, pe telefon toate paginile una sub alta, cu butoane de mărire.
function vizorPdf(blob, url, titlu, hash) {
  const cadru = () => h("iframe", { class: "ex-pdf", src: url + (hash || ""), title: titlu });
  if (!telefonTactil()) return cadru();
  const zona = h("div", { class: "ex-pdf-pagini", role: "document", "aria-label": titlu }, h("p", { class: "mic", text: "Se încarcă paginile…" }));
  let zoom = 1;
  const seteaza = (z) => { zoom = Math.max(1, Math.min(4, z)); zona.querySelectorAll("canvas").forEach((c) => { c.style.width = (zoom * 100) + "%"; }); };
  const mai = h("button", { class: "btn neutru mic", type: "button", "aria-label": "Mărește", text: "+", onclick: () => seteaza(zoom + 0.5) });
  const mic = h("button", { class: "btn neutru mic", type: "button", "aria-label": "Micșorează", text: "−", onclick: () => seteaza(zoom - 0.5) });
  const el = h("div", { class: "ex-pdf-wrap" }, h("div", { class: "ex-pdf-zoom" }, mic, mai, h("a", { class: "btn neutru mic", href: url, target: "_blank", rel: "noopener", text: "Deschide separat" })), zona);
  (async () => {
    try {
      const lib = await incarcaPdfJs();
      const doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
      zona.textContent = "";
      const dpr = Math.min(window.devicePixelRatio || 2, 3);
      const lat = Math.max(320, zona.clientWidth || window.innerWidth || 360);
      for (let i = 1; i <= doc.numPages; i++) {
        const pg = await doc.getPage(i);
        const v1 = pg.getViewport({ scale: 1 });
        const scara = Math.min((lat * dpr * 2) / v1.width, 3.5);
        const v = pg.getViewport({ scale: scara });
        const c = document.createElement("canvas");
        c.width = Math.floor(v.width); c.height = Math.floor(v.height); c.style.width = (zoom * 100) + "%"; c.className = "ex-pdf-pag";
        zona.append(c);
        await pg.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
      }
    } catch (_) { el.replaceWith(cadru()); }
  })();
  return el;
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
// Notificările de corectare plecă și pe e-mail; dacă trimiterea eșuează, se reia la următoarea acțiune.
const multiEv = (p) => (p.evaluatori_nume || []).length > 2; // proba are un grup de evaluatori (3 sau mai mulți): fiecare lucrare are propria pereche
const numeEvaluatori = (p) => (multiEv(p) ? p.evaluatori_nume.join(", ") : [p.evaluator, p.evaluator2].filter(Boolean).join(" și "));
const filtreCorectare = {}; // filtrul ales în fila Corectare, pe probă
const functiiAlese = {}; // funcția aleasă de utilizator pe probă (administrator / evaluator / asistent)
const SECTIUNI = [["organizare", "Organizare", "setari"], ["desfasurare", "Desfășurare", "calendar"], ["evaluare", "Evaluare", "bifa"], ["rezultate", "Rezultate", "stea"]]; // secțiunile probei, în ordine cronologică

const emailExamen = () => { try { db.functions.invoke("trimite-notificari-examen", { body: {} }).catch(() => {}); } catch (_) { /* reluat mai târziu */ } };
const esc = (t) => String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function itemiBarem(barem) {
  const r = [];
  ((barem && barem.subiecte) || []).forEach((sj, si) => (sj.itemi || []).forEach((it, ii) => r.push({ cheie: si + "-" + ii, subiect: sj.nume, nume: it.nume || String(ii + 1), tip: it.tip, puncte: Number(it.puncte) || 0, raspuns: String(it.raspuns || "").toLowerCase() })));
  return r;
}
function tipareste(corp, css) {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.append(f);
  const d = f.contentWindow.document;
  d.open();
  d.write("<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:12px}h2{margin:0 0 4px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #000;padding:4px 6px;text-align:left}.sem{margin-top:28px}" + (css || "") + "</style></head><body>" + corp + "</body></html>");
  d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* tipărirea blocată */ } setTimeout(() => f.remove(), 60000); }, 300);
}
const CSS_BORDEROU = "body{font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.35}.cap{display:flex;align-items:center;gap:12px;margin-bottom:10px}h1{font-size:17px;text-align:center;margin:8px 0 4px;letter-spacing:.05em}.meta{margin:0 0 10px;text-align:center}table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #000;padding:4px 6px;text-align:left}th{background:#eee}td.n,th.n{text-align:center}.sj td{background:#f5f5f5;font-weight:bold}.tot td{font-weight:bold}.lt td{background:#fafafa;border-top:2px solid #000}.sem{display:flex;justify-content:space-between;margin-top:40px}";
const antetBorderou = () => "<div class=\"cap\"><img src=\"" + esc(location.origin + "/logo-scoala.jpg") + "\" alt=\"\" style=\"height:56px\"><div><b>LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI</b></div></div>";
// Itemii cu nume ca „A1”, „C3” se adună pe literă (A, B, C…) în fiecare subiect, ca în baremul oficial.
const literaItem = (it) => { const m = /^([A-Za-z])\d*$/.exec(String(it.nume || "")); return m ? m[1].toUpperCase() : null; };
// Borderoul pe lucrare: punctajul fiecărui item, totaluri pe subiecte, nota; evaluatorul semnează.
function tiparesteBorderou(p, cod, itemi, intrari, nota, ev) {
  const oficiu = Number(p.barem && p.barem.oficiu) || 0;
  let total = oficiu, subiect = null, subTot = 0, subMax = 0, corp = "";
  const inchideSubiect = () => { if (subiect !== null) corp += "<tr class=\"tot\"><td colspan=\"3\">Total " + esc(subiect) + "</td><td class=\"n\">" + nrf(subTot) + " / " + nrf(subMax) + "</td></tr>"; };
  itemi.forEach((it, ix) => {
    if (it.subiect !== subiect) { inchideSubiect(); subiect = it.subiect; subTot = 0; subMax = 0; corp += "<tr class=\"sj\"><td colspan=\"4\">" + esc(subiect) + "</td></tr>"; }
    { const lt = literaItem(it), pr = itemi[ix - 1]; if (lt && !(pr && pr.subiect === it.subiect && literaItem(pr) === lt)) corp += "<tr class=\"lt\"><td colspan=\"4\"><b>" + esc(lt) + "</b></td></tr>"; }
    const v = intrari[it.cheie];
    const pct = v === undefined ? 0 : it.tip === "grila" ? (String(v).toLowerCase() === it.raspuns ? it.puncte : 0) : Number(v);
    total += pct; subTot += pct; subMax += it.puncte;
    corp += "<tr><td>Itemul " + esc(it.nume) + "</td><td class=\"n\">" + (it.tip === "grila" ? "grilă" : "rezolvare") + "</td><td class=\"n\">" + esc(it.tip === "grila" ? String(v === undefined ? "" : v).toUpperCase() : "") + "</td><td class=\"n\">" + nrf(pct) + " / " + nrf(it.puncte) + "</td></tr>";
  });
  inchideSubiect();
  corp += "<tr><td colspan=\"3\">Din oficiu</td><td class=\"n\">" + nrf(oficiu) + "</td></tr><tr class=\"tot\"><td colspan=\"3\">TOTAL PUNCTE</td><td class=\"n\">" + nrf(total) + "</td></tr><tr class=\"tot\"><td colspan=\"3\">NOTA</td><td class=\"n\">" + nz(nota) + "</td></tr>";
  tipareste2("Borderou " + cod, antetBorderou() + "<h1>BORDEROU DE CORECTARE</h1><p class=\"meta\">" + esc(p.titlu) + " · " + esc(fmtData(p.data_proba)) + " · clasa " + esc(p.clasa) + " · " + esc(p.disciplina) + "<br><b>Lucrarea " + esc(cod) + "</b></p>" +
    "<table><tr><th>Item</th><th class=\"n\">Tip</th><th class=\"n\">Răspuns</th><th class=\"n\">Puncte</th></tr>" + corp + "</table>" +
    "<div class=\"sem\"><div>Evaluator" + (ev && ev.nr ? " " + ev.nr : "") + ": <b>" + esc(ev && ev.nume || "") + "</b></div><div>Semnătura: ____________________</div></div>", CSS_BORDEROU);
}
// ---- Borderoul de notare ca la minister: un rând pe lucrare, câte o coloană pe item, totaluri pe părți și pe subiecte, din oficiu, total și nota ----
function structuraBorderou(d) {
  const cols = [], subs = d.subiecte || [];
  const topDe = (n) => { const m = String(n).match(/^(.*?),\s*partea\s+(.+)$/i); return m ? [m[1].trim(), m[2].trim()] : [String(n).trim(), ""]; };
  const sumaMax = (ids) => ids.reduce((u, i) => u + cols[i].max, 0);
  let i = 0;
  while (i < subs.length) {
    const top = topDe(subs[i].nume)[0], grup = [];
    while (i < subs.length && topDe(subs[i].nume)[0] === top) { grup.push(subs[i]); i++; }
    const parti = [];
    grup.forEach((sj) => {
      const parte = topDe(sj.nume)[1], ids = [];
      (sj.itemi || []).forEach((it) => { cols.push({ k: "item", cheie: it.cheie, nume: it.nume, max: Number(it.puncte) || 0, top, parte }); ids.push(cols.length - 1); });
      cols.push({ k: "tp", ids, max: sumaMax(ids), top, parte, nume: parte ? "Total " + parte : "Total " + top });
      parti.push(cols.length - 1);
    });
    if (grup.length > 1) cols.push({ k: "tt", ids: parti, max: sumaMax(parti), top, parte: "", nume: "Total " + top });
  }
  const oficiu = Number(d.oficiu) || 0;
  const maxTotal = cols.filter((c) => c.k === "item").reduce((u, c) => u + c.max, 0) + oficiu;
  const valori = (r) => {
    const v = cols.map(() => 0), pct = r.puncte || {};
    cols.forEach((c, j) => { if (c.k === "item") v[j] = Number(pct[c.cheie]) || 0; });
    cols.forEach((c, j) => { if (c.k === "tp" || c.k === "tt") v[j] = c.ids.reduce((u, x) => u + v[x], 0); });
    const total = cols.reduce((u, c, j) => u + (c.k === "item" ? v[j] : 0), 0) + oficiu;
    return { v, total };
  };
  // antetul pe niveluri: grupuri (subiecte), părți (A/B), numele itemilor
  const grupuri = [];
  cols.forEach((c, j) => { const u = grupuri[grupuri.length - 1]; if (u && u.top === c.top) { u.n++; u.ultim = j; if (c.parte) u.areParti = true; } else grupuri.push({ top: c.top, n: 1, prim: j, ultim: j, areParti: !!c.parte }); });
  return { cols, grupuri, oficiu, maxTotal, valori };
}
const numeBorderou = (d) => (d.evaluator && d.evaluator.nume ? d.evaluator.nume : "");
const titluBorderou = (d) => "Simulare " + (d.proba.tip === "bac" ? "Bacalaureat" : "Evaluarea Națională") + " · " + d.proba.disciplina + " · " + fmtData(d.proba.data) + (d.proba.clasa ? " · clasa " + d.proba.clasa : "");
function tiparesteBorderouMinister(d) {
  const st = structuraBorderou(d), cols = st.cols;
  const eticheta = (c) => "<th class=\"it\"><span class=\"v\">" + esc(c.k === "item" ? c.nume : c.nume) + "</span></th>";
  const r1 = "<tr><th rowspan=\"3\" class=\"nr\">Nr. lucrare<br>(cod)</th>" + st.grupuri.map((g) => "<th colspan=\"" + g.n + "\"" + (g.areParti ? "" : " rowspan=\"2\"") + " class=\"gr\">" + esc(g.top) + "</th>").join("") +
    "<th rowspan=\"3\" class=\"co\"><span class=\"v\">Din oficiu</span></th><th rowspan=\"3\" class=\"co\"><span class=\"v\">Total</span></th><th rowspan=\"3\" class=\"co\"><span class=\"v\">Nota</span></th></tr>";
  let r2 = "<tr>", r3 = "<tr>";
  st.grupuri.forEach((g) => {
    if (!g.areParti) return;
    for (let j = g.prim; j <= g.ultim;) {
      const c = cols[j];
      if (c.k === "tt") { r2 += "<th rowspan=\"2\" class=\"it\"><span class=\"v\">" + esc(c.nume) + "</span></th>"; j++; continue; }
      let f = j; while (f + 1 <= g.ultim && cols[f + 1].k !== "tt" && cols[f + 1].parte === c.parte) f++;
      r2 += "<th colspan=\"" + (f - j + 1) + "\" class=\"pa\">" + esc(c.parte) + "</th>"; j = f + 1;
    }
  });
  cols.forEach((c, j) => { const g = st.grupuri.find((x) => j >= x.prim && j <= x.ultim); if (c.k === "tt" && g.areParti) return; r3 += eticheta(c); });
  r2 += "</tr>"; r3 += "</tr>";
  const r4 = "<tr class=\"mx\"><td class=\"nr\">Punctaj maxim</td>" + cols.map((c) => "<td>" + nrf(c.max) + "</td>").join("") + "<td>" + nrf(st.oficiu) + "</td><td>" + nrf(st.maxTotal) + "</td><td>10</td></tr>";
  const randuri = (d.randuri || []).map((r) => {
    const { v, total } = st.valori(r);
    return "<tr><td class=\"nr\">" + esc(r.nr_lucrare ? r.nr_lucrare + " (" + r.cod + ")" : r.cod) + "</td>" + cols.map((c, j) => "<td" + (c.k !== "item" ? " class=\"tt\"" : "") + ">" + nrf(v[j]) + "</td>").join("") +
      "<td>" + nrf(st.oficiu) + "</td><td class=\"tt\">" + nrf(total) + "</td><td class=\"tt\">" + nz(r.nota) + "</td></tr>";
  }).join("");
  const corp = antetBorderou() + "<h1>BORDEROU DE NOTARE</h1><p class=\"meta\">" + esc(titluBorderou(d)) + "<br>Profesor evaluator " + esc(d.evaluator && d.evaluator.nr ? d.evaluator.nr : "") + ": <b>" + esc(numeBorderou(d)) + "</b></p>" +
    "<table class=\"bm\"><thead>" + r1 + r2 + r3 + r4 + "</thead><tbody>" + randuri + "</tbody></table>" +
    "<p class=\"meta\">Total lucrări evaluate: <b>" + (d.randuri || []).length + "</b></p><div class=\"sem\"><div>Data: ____ / ____ / ________</div><div>Profesor evaluator: <b>" + esc(numeBorderou(d)) + "</b><br><br>Semnătura: ____________________</div></div>";
  tipareste2("Borderou de notare", corp, CSS_BORDEROU + "@page{size:A4 landscape;margin:8mm}h1{font-size:15px;margin:4px 0 2px}.cap{margin-bottom:4px}.meta{margin:0 0 6px}table.bm{table-layout:fixed;margin-top:4px;font-size:8px}table.bm th,table.bm td{padding:1px 0;text-align:center;overflow:hidden}table.bm th{background:#eee;font-size:7.5px}table.bm th.nr,table.bm td.nr{width:23mm;text-align:left;padding-left:2px}table.bm th.gr{font-size:9px}table.bm .v{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;max-height:34mm;font-size:7.5px}table.bm th.it,table.bm th.co{height:34mm}table.bm td.tt{font-weight:bold;background:#f5f5f5}table.bm tr.mx td{font-weight:bold;background:#eee}.sem{margin-top:14px}");
}
async function exportaBorderouMinister(d) {
  const X = await incarcaXlsx(), st = structuraBorderou(d), cols = st.cols, nc = cols.length + 4;
  const gol = () => Array(nc).fill(null), H = [gol(), gol(), gol(), gol()], merges = [];
  const m = (r1, c1, r2, c2) => merges.push({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
  H[0][0] = "Nr. lucrare (cod)"; m(0, 0, 2, 0); H[3][0] = "Punctaj maxim";
  st.grupuri.forEach((g) => {
    H[0][1 + g.prim] = g.top; m(0, 1 + g.prim, g.areParti ? 0 : 1, 1 + g.ultim);
    if (!g.areParti) return;
    for (let j = g.prim; j <= g.ultim;) {
      const c = cols[j];
      if (c.k === "tt") { H[1][1 + j] = c.nume; m(1, 1 + j, 2, 1 + j); j++; continue; }
      let f = j; while (f + 1 <= g.ultim && cols[f + 1].k !== "tt" && cols[f + 1].parte === c.parte) f++;
      H[1][1 + j] = c.parte; if (f > j) m(1, 1 + j, 1, 1 + f); j = f + 1;
    }
  });
  cols.forEach((c, j) => { const g = st.grupuri.find((x) => j >= x.prim && j <= x.ultim); if (!(c.k === "tt" && g.areParti)) H[2][1 + j] = c.nume; H[3][1 + j] = c.max; });
  [["Din oficiu", st.oficiu], ["Total", st.maxTotal], ["Nota", 10]].forEach(([t, mx], q) => { H[0][1 + cols.length + q] = t; m(0, 1 + cols.length + q, 2, 1 + cols.length + q); H[3][1 + cols.length + q] = mx; });
  const date = (d.randuri || []).map((r) => { const { v, total } = st.valori(r); return [r.nr_lucrare ? r.nr_lucrare + " (" + r.cod + ")" : r.cod].concat(v, [st.oficiu, total, r.nota === null || r.nota === undefined ? null : Number(r.nota)]); });
  const titlu = [["BORDEROU DE NOTARE"], [titluBorderou(d)], ["Profesor evaluator " + (d.evaluator && d.evaluator.nr ? d.evaluator.nr : "") + ": " + numeBorderou(d)], []];
  const foaie = X.utils.aoa_to_sheet(titlu.concat(H, date, [[], ["Total lucrări evaluate: " + date.length], ["Semnătura: ____________________"]]));
  foaie["!merges"] = merges.map((q) => ({ s: { r: q.s.r + 4, c: q.s.c }, e: { r: q.e.r + 4, c: q.e.c } }));
  foaie["!cols"] = [{ wch: 16 }].concat(Array(nc - 1).fill({ wch: 6 }));
  const carte = X.utils.book_new(); X.utils.book_append_sheet(carte, foaie, "Borderou");
  X.writeFile(carte, "borderou-" + (d.proba.tip === "bac" ? "bacalaureat" : "evaluarea-nationala") + "-evaluator-" + (d.evaluator && d.evaluator.nr || "") + ".xlsx");
}

export async function randeazaExamen(zona, tip) {
  const titlu = TITLURI[tip];
  const msg = mesaj("", "");
  const corp = h("div", { class: "ev-corp" });
  umple(zona, capPagina(titlu, "Probele, încărcarea lucrărilor și corectarea"), msg, corp);
  const mesajOk = (t) => { arataMesaj(msg, t, "ok"); setTimeout(() => { if (msg.textContent === t) arataMesaj(msg, ""); }, 2500); };
  const eroare = (e, implicit) => arataMesaj(msg, (e && e.message) || implicit);
  // Deschide un document PDF al probei (baremul etc.) într-o fereastră nouă.
  const deschideDocument = async (d) => {
    const w = window.open("", "_blank");
    if (w) { try { w.document.title = d.nume; w.document.body.textContent = "Se deschide documentul…"; } catch (_) { /* fereastră nouă fără acces */ } }
    arataMesaj(msg, "Se deschide documentul…", "ok");
    try {
      const r = await fetch(adresaFisier(d.cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
      if (!r.ok) { if (w) w.close(); eroare(null, await raspunsEroare(r)); return; }
      const url = URL.createObjectURL(await r.blob()); arataMesaj(msg, "");
      if (w) w.location.href = url;
      else fereastra(d.nume, h("div", null, h("iframe", { class: "ex-pdf", src: url, title: d.nume }), h("div", { class: "rand-btn" }, h("a", { class: "btn neutru mic", href: url, target: "_blank", rel: "noopener", text: "Deschide separat" }))));
    } catch (_) { if (w) w.close(); eroare(null, "Documentul nu a putut fi încărcat. Verifică conexiunea."); }
  };
  // Borderoul de notare ca la minister (tipărit sau Excel): evaluatorul pe al lui; conducerea pe al fiecărui evaluator.
  const borderouMinister = async (p, nr, mod) => {
    const { data: d, error: e } = await db.rpc("examen_borderou_centralizator", { p_proba: p.id, p_evaluator: nr || null });
    if (e || !d) { eroare(e, "Borderoul nu a putut fi încărcat."); return; }
    if (!(d.randuri || []).length) { eroare(null, "Nu există încă nicio lucrare trimisă de acest evaluator."); return; }
    if (mod === "excel") { try { await exportaBorderouMinister(d); } catch (_) { eroare(null, "Exportul în Excel nu a putut porni. Verifică conexiunea la internet."); } } else tiparesteBorderouMinister(d);
  };
  const inapoi = (text, f) => h("button", { class: "btn neutru mic ev-inapoi", type: "button", "aria-label": text, onclick: f }, svgIcon("inapoi", 16), text);
  let urlVizor = null;
  const libereazaUrl = () => { if (urlVizor) { URL.revokeObjectURL(urlVizor); urlVizor = null; } };
  const eliberez = () => { libereazaUrl(); document.body.classList.remove("ex-plin-corp"); };

  const tiparesteAdeverintaMea = async (p) => {
    const { data: d, error: e } = await db.rpc("adeverinta_mea_date", { p_proba: p.id });
    if (e) { eroare(e, "Adeverința nu a putut fi pregătită."); return; }
    if (!d) { arataMesaj(msg, "Adeverința ta nu a fost încă generată. O generează directorul sau administratorul."); return; }
    tiparesteAdeverinta(d);
    db.rpc("adeverinta_marcheaza_vazuta", { p_id: d.id }).then(() => actualizeazaNotificari());
  };

  // ---------- 1. Lista probelor ----------
  // ----- Statistici (conducere): note pe discipline, medie, sortări, statistici de bază -----
  async function statistici() {
    eliberez(); arataMesaj(msg, "");
    const inapoi = h("button", { class: "btn neutru st-pil st-inapoi", type: "button", text: "← Înapoi la probe", onclick: () => lista() });
    umple(corp, h("p", { class: "mic", text: "Se încarcă statisticile…" }));
    const { data, error } = await db.rpc("examen_statistici", { p_tip: tip });
    if (error) { umple(corp, inapoi); eroare(error, "Statisticile nu au putut fi încărcate."); return; }
    const rows = data || [];
    if (!rows.length) { umple(corp, inapoi, h("div", { class: "card" }, h("p", { text: "Statisticile apar după ce cel puțin o probă are rezultatele aprobate (fila Rezultate → „Aprobă rezultatele” sau „Aprobă decodificarea”)." }))); return; }
    const probe = [], pm = new Map();
    rows.forEach((r) => { if (!pm.has(r.proba_id)) { const o = { id: r.proba_id, disciplina: r.disciplina, data: r.data_proba }; pm.set(o.id, o); probe.push(o); } });
    probe.forEach((q) => { q.eticheta = probe.filter((x) => x.disciplina === q.disciplina).length > 1 ? q.disciplina + " (" + fmtData(q.data) + ")" : q.disciplina; });
    const em = new Map();
    rows.forEach((r) => {
      let e = em.get(r.elev_id);
      if (!e) { e = { id: r.elev_id, nume: r.nume || "", clasa: r.clasa || "", note: new Map() }; em.set(r.elev_id, e); }
      e.note.set(r.proba_id, r.stare === "incarcat" && r.nota !== null ? Number(r.nota) : null);
    });
    const elevi = [...em.values()];
    // Media: doar dacă elevul are notă la toate probele care i se aplică
    elevi.forEach((e) => { const v = [...e.note.values()]; e.media = v.length && v.every((x) => x !== null) ? v.reduce((a, b) => a + b, 0) / v.length : null; });
    const clase = [...new Set(elevi.map((e) => e.clasa))].sort(ro);
    const st = { clasa: "", disc: "", col: "nume", dir: 1, vedere: "rezumat" };
    const probeV = () => (st.disc ? probe.filter((q) => q.id === st.disc) : probe);
    const valoare = (e, col) => col === "nume" ? e.nume : col === "clasa" ? e.clasa : col === "media" ? e.media : (e.note.has(col) ? e.note.get(col) : null);
    const sortate = () => {
      const l = elevi.filter((e) => !st.clasa || e.clasa === st.clasa);
      l.sort((a, b) => {
        const x = valoare(a, st.col), y = valoare(b, st.col);
        if (typeof x === "string" || typeof y === "string") return (ro(String(x || ""), String(y || "")) * st.dir) || ro(a.nume, b.nume);
        if (x === null || y === null) return x === y ? ro(a.nume, b.nume) : (x === null ? 1 : -1);
        return (x - y) * st.dir || ro(a.nume, b.nume);
      });
      return l;
    };
    const calc = (v) => {
      const n = v.length;
      if (!n) return { n: 0 };
      return { n, medie: v.reduce((a, b) => a + b, 0) / n, min: Math.min(...v), max: Math.max(...v), p5: v.filter((x) => x >= 5).length, i1: v.filter((x) => x < 5).length, i2: v.filter((x) => x >= 5 && x < 7).length, i3: v.filter((x) => x >= 7 && x < 9).length, i4: v.filter((x) => x >= 9).length };
    };
    const pct = (a, n) => n ? Math.round(a * 100 / n) + "%" : "";
    const linieStat = (nume, v, aplicabili) => { const c = calc(v); return [nume, c.n, aplicabili - c.n, c.n ? nz(c.medie) : "", c.n ? nz(c.min) : "", c.n ? nz(c.max) : "", c.n ? c.p5 + " (" + pct(c.p5, c.n) + ")" : "", c.n ? c.i1 : "", c.n ? c.i2 : "", c.n ? c.i3 : "", c.n ? c.i4 : ""]; };
    const GOL_STAT = ["Disciplina", "Prezenți", "Absenți / fără lucrare", "Media", "Min.", "Max.", "Note ≥ 5", "sub 5", "5–6,99", "7–8,99", "9–10"];
    const statistica = (l) => probeV().map((q) => { const ap = l.filter((e) => e.note.has(q.id)); return linieStat(q.eticheta, ap.map((e) => e.note.get(q.id)).filter((x) => x !== null), ap.length); })
      .concat(probeV().length > 1 ? [linieStat("Media (elevi cu toate notele)", l.filter((e) => e.media !== null).map((e) => e.media), l.length)] : []);
    const coloane = () => [["nume", "Elev"], ["clasa", "Clasa"]].concat(probeV().map((q) => [q.id, q.eticheta])).concat(st.disc ? [] : [["media", probe.length > 1 ? "Media" : "Nota"]]);
    const celula = (e, q) => !e.note.has(q.id) ? "" : (e.note.get(q.id) === null ? "—" : nz(e.note.get(q.id)));
    const zona = h("div", null), barTab = h("div", { class: "ev-tabs st-tabs", role: "tablist" });
    let itemiCurente = null; // { eticheta, randuri } pentru ultima probă aleasă la „Pe itemi”
    const randItem = (r) => { const pr = Number(r.puncte), m = r.medie === null ? null : Number(r.medie); return [r.subiect + " · " + r.nume, r.tip === "grila" ? "grilă" : "rezolvare", pr, m === null ? "" : Math.round(m * 100) / 100, m !== null && pr > 0 ? Math.round(m * 100 / pr) + "%" : "", r.zero, r.plin, r.tip === "grila" && r.distr ? ["a", "b", "c", "d", "n"].map((k) => (k === r.raspuns ? "[" + k + "] " : k + " ") + (r.distr[k] || 0)).join(" · ") : ""]; };
    const GOL_ITEMI = ["Item", "Tip", "Max.", "Media", "% din max.", "Zero (elevi)", "Punctaj maxim (elevi)", "Răspunsuri la grilă ([ ] = corect)"];
    const excel = async () => {
      let X;
      try { X = await incarcaXlsx(); } catch (_) { eroare(null, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
      const l = sortate(), wb = X.utils.book_new();
      const pv = probeV(), ws = X.utils.aoa_to_sheet([["Nr.", "Elev", "Clasa"].concat(pv.map((q) => q.eticheta), st.disc ? [] : ["Media"])].concat(l.map((e, i) => [i + 1, e.nume, e.clasa].concat(pv.map((q) => !e.note.has(q.id) ? "" : (e.note.get(q.id) === null ? "" : e.note.get(q.id))), st.disc ? [] : [e.media === null ? "" : Math.round(e.media * 100) / 100]))));
      ws["!cols"] = [{ wch: 5 }, { wch: 32 }, { wch: 8 }].concat(pv.map(() => ({ wch: 16 })), st.disc ? [] : [{ wch: 10 }]);
      X.utils.book_append_sheet(wb, ws, "Note");
      X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([GOL_STAT].concat(statistica(l))), "Statistici");
      if (itemiCurente) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Probă: " + itemiCurente.eticheta], GOL_ITEMI].concat(itemiCurente.randuri.map(randItem))), "Pe itemi");
      X.writeFile(wb, "statistici-" + (tip === "en" ? "evaluarea-nationala" : "bacalaureat") + (st.clasa ? "-" + st.clasa : "") + (st.disc ? "-" + pm.get(st.disc).disciplina.toLowerCase().replace(/[^a-z0-9ăâîșț]+/g, "-") : "") + ".xlsx");
    };
    // ----- Rezumat la tipar: aceleași cartonașe ca pe ecran, în alb-negru, cu antet, data și semnătura directorului -----
    const CSS_REZ = ".cap{display:flex;align-items:center;gap:12px;margin-bottom:4px}h1{font-size:17px;margin:12px 0 3px;letter-spacing:.05em}.meta{margin:0 0 3px;font-size:12px;line-height:1.45}" +
      ".gr{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.c{border:1.6px solid #000;border-radius:9px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid}.c.gen{grid-column:1/-1}" +
      ".c h3{margin:0 0 9px;padding-bottom:5px;border-bottom:1px solid #000;font-size:14px}.m4{display:grid;grid-template-columns:1fr 1fr;gap:7px}.c.gen .m4{grid-template-columns:repeat(4,1fr)}" +
      ".m{border:1px solid #000;border-radius:6px;padding:6px 9px}.m span{display:block;font-size:9px;letter-spacing:.07em;text-transform:uppercase}.m b{display:block;font-size:18px;margin-top:2px}.m em{display:block;font-style:normal;font-size:11px;font-weight:700}.m sup{font-size:9px}" +
      ".br{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:11px}.br .t{width:58px}.br .p{flex:1;border:1px solid #000;height:11px;box-sizing:border-box}.br .p i{display:block;height:0;border-top:9px solid #000}.br b{width:24px;text-align:right;font-size:14px}" +
      ".nt{margin-top:9px;padding-top:5px;border-top:1px solid #000;font-size:9.5px;line-height:1.4}.nt p{margin:1px 0}" +
      ".semn{display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;page-break-inside:avoid}.semn div{line-height:1.8}";
    const cardTipar = (nume, v, aplicabili, gen) => {
      const c = calc(v);
      if (!c.n) return "<div class=\"c\"><h3>" + esc(nume) + "</h3><p>Nicio notă încă.</p></div>";
      const abs = aplicabili - c.n, note = [];
      const nt = (t) => { note.push(t); return note.length; };
      const n1 = gen ? nt("Media se calculează doar pentru elevii care au notă la toate disciplinele.") : 0;
      const n3 = abs ? nt(gen ? abs + (abs === 1 ? " elev nu are notă la toate disciplinele." : " elevi nu au notă la toate disciplinele.") : abs + (abs === 1 ? " elev absent sau fără lucrare." : " elevi absenți sau fără lucrare.")) : 0;
      const m = (et, val, nr, extra) => "<div class=\"m\"><span>" + et + "</span><b>" + esc(String(val)) + (nr ? "<sup>" + nr + "</sup>" : "") + "</b>" + (extra ? "<em>" + extra + "</em>" : "") + "</div>";
      return "<div class=\"c" + (gen ? " gen" : "") + "\"><h3>" + esc(nume) + "</h3><div class=\"m4\">" + m("Media", nz(c.medie), n1) + m("Note ≥ 5", c.p5 + " din " + c.n, 0, pct(c.p5, c.n)) + m("Min – Max", nz(c.min) + " – " + nz(c.max), 0) + m(gen ? "Elevi" : "Prezenți", c.n, n3) + "</div>" +
        [["sub 5", c.i1], ["5 – 6,99", c.i2], ["7 – 8,99", c.i3], ["9 – 10", c.i4]].map(([t, n]) => "<div class=\"br\"><span class=\"t\">" + t + "</span><span class=\"p\"><i style=\"width:" + Math.round(n * 100 / c.n) + "%\"></i></span><b>" + n + "</b></div>").join("") +
        (note.length ? "<div class=\"nt\">" + note.map((t, i) => "<p><sup>" + (i + 1) + "</sup> " + esc(t) + "</p>").join("") + "</div>" : "") + "</div>";
    };
    const rezumatHtml = () => {
      const l = sortate(), pv = probeV();
      const cards = pv.map((q) => { const ap = l.filter((e) => e.note.has(q.id)); return cardTipar(q.eticheta, ap.map((e) => e.note.get(q.id)).filter((x) => x !== null), ap.length, false); });
      if (pv.length > 1) cards.push(cardTipar("Media generală", l.filter((e) => e.media !== null).map((e) => e.media), l.length, true));
      const cap = "<div class=\"cap\"><img src=\"" + esc(location.origin + "/logo-scoala.jpg") + "\" alt=\"\" style=\"height:52px\"><div><b>LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI</b></div></div>";
      return cap + "<h1>STATISTICI · REZUMAT</h1><p class=\"meta\"><b>" + esc(titlu) + "</b> · " + (st.clasa ? "clasa " + esc(st.clasa) : "toate clasele") + " · " + l.length + (l.length === 1 ? " elev" : " elevi") + "</p>" +
        "<p class=\"meta\">Probe: " + pv.map((q) => esc(q.disciplina) + " (" + esc(fmtData(q.data)) + ")").join(", ") + "</p><div class=\"gr\">" + cards.join("") + "</div>" +
        "<div class=\"semn\"><div>Data: ____ / ____ / ________</div><div>Director, prof. Cătălin Ionuț BAZILUC<br>Semnătura: ____________________</div></div>";
    };
    // Pagina de tipărit stă sub cartonașe și se poate modifica pe loc; modificările se păstrează cât timp selecția (clasa și disciplina) rămâne aceeași.
    let rezRoot = null;
    const rezEdit = { cheie: "", html: "" };
    const paginaRezumat = () => {
      const cheie = st.clasa + "|" + st.disc;
      const gazda = h("div", { class: "st-pag", style: "display:block;width:100%;min-width:0;max-width:100%;overflow:hidden" });
      const umbra = gazda.attachShadow({ mode: "open" });
      const stil = document.createElement("style");
      stil.textContent = ":host{display:block}.pagina{margin:0 auto;background:#fff;color:#000;width:794px;box-sizing:border-box;padding:48px;font-family:Arial,Helvetica,sans-serif;font-size:12px;box-shadow:0 1px 8px rgba(0,0,0,.35);outline:none;transform-origin:top left}.pagina:hover,.pagina:focus{box-shadow:0 0 0 2px #1f4fb8,0 1px 8px rgba(0,0,0,.35)}" + CSS_REZ;
      const pagina = document.createElement("div");
      pagina.className = "pagina"; pagina.contentEditable = "true"; pagina.spellcheck = false;
      pagina.setAttribute("aria-label", "Pagina de tipărit, se poate modifica");
      pagina.innerHTML = rezEdit.cheie === cheie && rezEdit.html ? rezEdit.html : rezumatHtml();
      pagina.addEventListener("input", () => { rezEdit.cheie = cheie; rezEdit.html = pagina.innerHTML; });
      umbra.append(stil, pagina);
      rezRoot = pagina;
      const ajusteaza = () => { const w = gazda.clientWidth; if (w > 0) { const z = Math.min(1, w / 794); pagina.style.zoom = String(z); } };
      if (window.ResizeObserver) new ResizeObserver(ajusteaza).observe(gazda); else { requestAnimationFrame(ajusteaza); window.addEventListener("resize", ajusteaza); }
      return h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Pagina de tipărit" }),
        h("button", { class: "btn neutru mic", type: "button", text: "Tipărește pagina", onclick: tipar }),
        h("button", { class: "btn neutru mic", type: "button", text: "Refă pagina din date", onclick: () => { rezEdit.html = ""; rezEdit.cheie = ""; deseneaza(); } })),
        h("p", { class: "mic", text: "Poți modifica orice text din pagină (apasă pe el și scrie). Tipărirea iese exact cum o vezi aici. Modificările se păstrează cât timp nu schimbi clasa sau disciplina." }), gazda);
    };
    const tipar = () => {
      // Se tipărește doar ce e selectat: fila deschisă și clasa aleasă sus.
      const l = sortate(), pv = probeV(), clasaTxt = (st.clasa ? " · clasa " + esc(st.clasa) : " · toate clasele") + (st.disc ? " · " + esc(pm.get(st.disc).eticheta) : "");
      const tabel = (cap, randuri) => "<table><tr>" + cap.map((c) => "<th>" + esc(c) + "</th>").join("") + "</tr>" + randuri.map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</table>";
      let corpT;
      if (st.vedere === "rezumat") { tipareste(rezRoot ? rezRoot.innerHTML : rezumatHtml(), CSS_REZ); return; }
      else if (st.vedere === "elevi") corpT = "<h2>" + esc(titlu) + " · note" + clasaTxt + "</h2>" + tabel(["Nr.", "Elev", "Clasa"].concat(pv.map((q) => q.eticheta), st.disc ? [] : ["Media"]), l.map((e, i) => [String(i + 1), e.nume, e.clasa].concat(pv.map((q) => celula(e, q)), st.disc ? [] : [e.media === null ? "" : nz(e.media)])));
      else if (itemiCurente && itemiCurente.randuri.length) corpT = "<h2>" + esc(titlu) + " · pe itemi · " + esc(itemiCurente.eticheta) + "</h2>" + tabel(GOL_ITEMI, itemiCurente.randuri.map(randItem));
      else { eroare(null, "Nu sunt date pe itemi de tipărit pentru proba aleasă."); return; }
      tipareste(corpT);
    };
    // ----- Fișe pe elev (A4) și Raport pe elev: două file separate, fiecare cu lista elevilor, Vezi / Tipărește pe elev și Tipărește toate -----
    let tokPe = 0;
    const paginaPeElev = async (tipP) => {
      const fiseT = tipP === "fise", tok = ++tokPe;
      const CSS = fiseT ? CSS_FISA : CSS_RAPORT, numeUnu = fiseT ? "fișa" : "raportul", titlu = fiseT ? "Fișe pe elev" : "Raport pe elev";
      umple(zona, filtre(), h("p", { class: "mic", text: "Se încarcă…" }));
      const toate = [];
      for (const q of probeV()) {
        const [ri, rf] = await Promise.all([db.rpc("examen_statistici_itemi", { p_proba: q.id }), fiseT ? db.rpc("examen_fisa_elevi", { p_proba: q.id }) : db.rpc("examen_rapoarte_citeste", { p_proba: q.id, p_clasa: st.clasa || null })]);
        if (tok !== tokPe) return;
        if (ri.error || rf.error) { umple(zona, filtre()); eroare(ri.error || rf.error, fiseT ? "Fișele nu au putut fi pregătite." : "Rapoartele nu au putut fi pregătite."); return; }
        (fiseT ? fiseProba({ q, itemi: ri.data || [], fs: rf.data || [], clasa: st.clasa }) : rapoarteProba({ q, itemi: ri.data || [], rs: rf.data || [], clasa: st.clasa })).forEach((e) => toate.push(e));
      }
      if (tok !== tokPe) return;
      const lista = grupeazaPeElev(toate);
      const titluF = titlu + " · " + (st.clasa ? "clasa " + st.clasa : "toate clasele") + (st.disc ? " · " + (probe.find((q) => q.id === st.disc) || {}).eticheta : "");
      const intro = fiseT ? "Fiecare fișă are o singură pagină A4 pe disciplină și se poate tipări separat, pentru a fi dată elevului." : "Fiecare raport are punctajul pe item, comentariul și rezolvarea corectă, scrise pentru elev. Se tipărește separat, ca să poată fi dat elevului.";
      if (!lista.length) { umple(zona, filtre(), h("div", { class: "card" }, h("p", { text: fiseT ? "Nu sunt fișe pentru selecția făcută (elevii trebuie să aibă notă finală)." : "Nu sunt rapoarte scrise pentru selecția făcută. Rapoartele apar după decodificare, doar pentru lucrările la care s-au scris comentarii." }))); return; }
      umple(zona, filtre(), h("p", { class: "mic", text: intro }),
        h("div", { class: "ex-stat-filtre" },
          h("button", { class: "btn neutru mic", type: "button", text: fiseT ? "Vezi fișele" : "Vezi rapoartele", onclick: () => previzualizeazaFise(lista, titluF, fiseT ? undefined : CSS_RAPORT, fiseT ? undefined : "Așa arată rapoartele la tipărire (A4, alb-negru). Alege un elev ca să-l vezi, apoi tipărește.", fiseT ? undefined : "Tipărește raportul elevului ales") }),
          h("button", { class: "btn mic", type: "button", text: "Tipărește toate (" + lista.length + ")", onclick: () => tipareste(lista.map((e) => e.p.join("")).join(""), CSS) })),
        h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: titlu + " · " + lista.length })),
          h("div", { class: "ex-tabst st-lista" }, h("table", null, h("thead", null, h("tr", null, h("th", { class: "n", text: "Nr." }), h("th", { text: "Elev" }), h("th", { text: "Clasa" }), h("th", { text: "" }))),
            h("tbody", null, lista.map((e, i) => h("tr", null, h("td", { class: "n st-nr", text: String(i + 1) }), h("td", { class: "st-nume", text: e.nume }), h("td", { class: "st-clasa", text: e.clasa }),
              h("td", { class: "rand-btn", style: "margin:0" },
                h("button", { class: "btn neutru mic", type: "button", text: "Vezi " + numeUnu, "aria-label": "Vezi " + numeUnu + " elevului " + e.nume, onclick: () => previzualizeazaFise([e], titlu + " · " + e.nume, fiseT ? undefined : CSS_RAPORT, fiseT ? undefined : "Așa arată raportul la tipărire (A4, alb-negru).", fiseT ? undefined : "Tipărește raportul") }),
                h("button", { class: "btn neutru mic", type: "button", text: "Tipărește " + numeUnu, "aria-label": "Tipărește " + numeUnu + " elevului " + e.nume, onclick: () => tipareste(e.p.join(""), CSS) })))))))));
    };
    // ----- Trimite statistici: PAGINĂ (nu fereastră). Pe persoană, pe clasă, pe disciplină, pe statistică -----
    const STAT_ET = [["rezumat", "Rezumat"], ["note", "Note elevi"], ["itemi", "Pe itemi"], ["fise", "Fișe A4"], ["rapoarte", "Raport pe elev"]];
    const STAT_IMPLICIT = ["rezumat", "note", "itemi", "fise"];
    const trimite = async () => {
      eliberez(); arataMesaj(msg, "");
      const inapoiS = h("button", { class: "btn neutru st-pil st-inapoi", type: "button", text: "← Înapoi la statistici", onclick: () => statistici() });
      umple(corp, h("p", { class: "mic", text: "Se pregătește pagina…" }));
      const [rd1, rd2] = await Promise.all([db.rpc("examen_statistici_destinatari", { p_tip: tip, p_clasa: null }), db.rpc("examen_statistici_conturi")]);
      if (rd1.error) { umple(corp, inapoiS); eroare(rd1.error, "Lista destinatarilor nu a putut fi pregătită."); return; }
      const r = rd1.data || [];
      if (!r.length) { umple(corp, inapoiS, h("div", { class: "card" }, h("p", { text: "Nu am găsit pe cine să anunț: clasele nu au diriginte sau profesori de specialitate trecuți în orar." }))); return; }
      const conturi = (rd2.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
      // clasă -> probă -> disciplină (aceleași pentru oricine primește)
      const perechi = new Map();
      r.forEach((x) => { if (!perechi.has(x.clasa)) perechi.set(x.clasa, new Map()); perechi.get(x.clasa).set(x.proba_id, x.disciplina); });
      const clase = [...perechi.keys()].sort(ro);
      // persoanele din orar / diriginți (cu cont) și cele fără cont
      const initiale = new Map(), faraCont = new Map();
      r.forEach((x) => {
        if (!x.user_id) { const k = x.persoana_id || x.angajat_nume; if (!faraCont.has(k)) faraCont.set(k, { nume: x.angajat_nume, cod: x.persoana_cod, clase: new Set() }); faraCont.get(k).clase.add(x.clasa); return; } // grupat după persoană, nu după nume
        if (!initiale.has(x.user_id)) initiale.set(x.user_id, { user_id: x.user_id, nume: x.angajat_nume, preset: new Set(), dir: new Set(), prof: new Set() });
        const o = initiale.get(x.user_id);
        o.preset.add(x.proba_id + "|" + x.clasa);
        (x.rol === "diriginte" ? o.dir : o.prof).add(x.clasa);
      });
      const PERS = [];
      const bt = h("button", { class: "btn", type: "button", text: "Trimite" });
      const nrPers = () => new Set(PERS.flatMap((P) => P.rand.filter((rd) => rd.set.size).map(() => P.user_id))).size;
      const sync = () => {
        PERS.forEach((P) => {
          P.rand.forEach((rd) => {
            STAT_ET.forEach(([k]) => { rd.cb[k].checked = rd.set.has(k); });
            rd.tot.checked = rd.set.size === STAT_ET.length; rd.tot.indeterminate = rd.set.size > 0 && rd.set.size < STAT_ET.length;
          });
          STAT_ET.forEach(([k]) => { const n = P.rand.filter((rd) => rd.set.has(k)).length; P.toggles[k].checked = n === P.rand.length; P.toggles[k].indeterminate = n > 0 && n < P.rand.length; });
          const plin = P.rand.filter((rd) => rd.set.size === STAT_ET.length).length, cu = P.rand.filter((rd) => rd.set.size).length;
          P.all.checked = plin === P.rand.length; P.all.indeterminate = plin > 0 && plin < P.rand.length;
          P.cc.forEach(({ c, rds }) => { const k = rds.filter((rd) => rd.set.size === STAT_ET.length).length; c.checked = k === rds.length; c.indeterminate = k > 0 && k < rds.length; });
          P.cnt.textContent = cu ? "· primește la " + cu + (cu === 1 ? " disciplină" : " discipline") : "· nu primește nimic";
        });
        const n = nrPers();
        bt.disabled = !n; bt.textContent = n ? "Trimite (" + n + (n === 1 ? " persoană)" : " persoane)") : "Nimic de trimis";
      };
      const blocRand = (rd, nume, c) => {
        rd.tot = h("input", { type: "checkbox", "aria-label": "Tot, " + nume + ", " + rd.disciplina + ", clasa " + c, onchange: (ev) => { if (ev.target.checked) STAT_ET.forEach(([k]) => rd.set.add(k)); else rd.set.clear(); sync(); } });
        return h("div", { class: "st-disc-rand" },
          h("label", { class: "st-bifa st-bifa-tot" }, rd.tot, h("b", { text: rd.disciplina })),
          h("div", { class: "st-bife" }, STAT_ET.map(([k, t]) => {
            rd.cb[k] = h("input", { type: "checkbox", "aria-label": t + ", " + nume + ", " + rd.disciplina + ", clasa " + c, onchange: (ev) => { if (ev.target.checked) rd.set.add(k); else rd.set.delete(k); sync(); } });
            return h("label", { class: "st-bifa" }, rd.cb[k], h("span", { text: t }));
          })));
      };
      const zonaPersoane = h("div", null);
      const sel = h("select", { "aria-label": "Adaugă o persoană" });
      const refaOptiuni = () => { const ex = new Set(PERS.map((P) => P.user_id)); umple(sel, h("option", { value: "", text: "+ Adaugă o persoană (orice cont din platformă)…" }), conturi.filter((x) => !ex.has(x.user_id)).map((x) => h("option", { value: x.user_id, text: x.nume }))); };
      const faPersoana = (user_id, nume, rolTxt, preset, adaugat) => {
        const P = { user_id, nume, preset, adaugat, rand: [], cc: [], toggles: {} };
        clase.forEach((c) => perechi.get(c).forEach((disc, pid) => P.rand.push({ proba_id: pid, clasa: c, user_id, disciplina: disc, set: new Set(adaugat ? STAT_ET.map(([k]) => k) : preset.has(pid + "|" + c) ? STAT_IMPLICIT : []), cb: {}, tot: null })));
        P.rand.sort((a, b) => ro(a.clasa, b.clasa) || ro(a.disciplina, b.disciplina));
        P.all = h("input", { type: "checkbox", "aria-label": "Tot, toate clasele, " + nume, onchange: (ev) => { P.rand.forEach((rd) => { if (ev.target.checked) STAT_ET.forEach(([k]) => rd.set.add(k)); else rd.set.clear(); }); sync(); } });
        P.cnt = h("span", { class: "mic" });
        const toateTipurile = h("div", { class: "st-bife st-toate" }, STAT_ET.map(([k, t]) => {
          P.toggles[k] = h("input", { type: "checkbox", "aria-label": t + ", la toate clasele și disciplinele, " + nume, onchange: (ev) => { P.rand.forEach((rd) => { if (ev.target.checked) rd.set.add(k); else rd.set.delete(k); }); sync(); } });
          return h("label", { class: "st-bifa" }, P.toggles[k], h("span", { text: t }));
        }));
        const blocClasa = (c) => {
          const rds = P.rand.filter((rd) => rd.clasa === c);
          const cc = h("input", { type: "checkbox", "aria-label": "Tot, " + nume + ", clasa " + c, onchange: (ev) => { rds.forEach((rd) => { if (ev.target.checked) STAT_ET.forEach(([k]) => rd.set.add(k)); else rd.set.clear(); }); sync(); } });
          P.cc.push({ c: cc, rds });
          return h("div", { class: "st-clasa-bloc" }, h("div", { class: "st-alege-cap" }, h("b", { text: "Clasa " + c }), h("label", { class: "st-bifa" }, cc, h("span", { text: "Toată clasa" }))), rds.map((rd) => blocRand(rd, nume, c)));
        };
        const aleCui = adaugat ? clase.slice() : clase.filter((c) => P.rand.some((rd) => rd.clasa === c && preset.has(rd.proba_id + "|" + c)));
        const altele = clase.filter((c) => !aleCui.includes(c));
        const card = h("details", { class: "card st-persoana" + (adaugat ? " st-adaugat" : "") });
        card.open = true;
        const scoate = adaugat ? h("button", { class: "btn neutru mic", type: "button", text: "Scoate", "aria-label": "Scoate pe " + nume, onclick: () => { PERS.splice(PERS.indexOf(P), 1); card.remove(); refaOptiuni(); sync(); } }) : null;
        umple(card, h("summary", { class: "st-sumar" }, h("b", { text: nume }), h("span", { class: "mic", text: rolTxt ? " · " + rolTxt : "" }), " ", P.cnt),
          h("div", { class: "st-pers-cap" }, h("label", { class: "st-bifa st-bifa-tot" }, P.all, h("b", { text: "Tot, la toate clasele" })), scoate),
          h("p", { class: "mic st-leg", text: "Sau o singură statistică, la toate clasele și disciplinele:" }), toateTipurile,
          aleCui.map(blocClasa),
          altele.length ? h("details", { class: "st-alte" }, h("summary", { text: aleCui.length ? "Alte clase (" + altele.join(", ") + ")" : "Clasele (" + altele.join(", ") + ")" }), altele.map(blocClasa)) : null);
        if (!aleCui.length && altele.length) card.querySelector(".st-alte").open = true;
        P.el = card;
        PERS.push(P);
        return card;
      };
      const liste = (s) => [...s].sort(ro).join(", ");
      const initialeSortate = [...initiale.values()].sort((a, b) => ((b.dir.size > 0) - (a.dir.size > 0)) || ro(a.nume, b.nume));
      initialeSortate.forEach((o) => {
        const rolTxt = [o.dir.size ? "diriginte " + liste(o.dir) : "", o.prof.size ? "profesor " + liste(o.prof) : ""].filter(Boolean).join(" · ");
        zonaPersoane.appendChild(faPersoana(o.user_id, o.nume, rolTxt, o.preset, false));
      });
      const zonaAdaugati = h("div", null);
      sel.onchange = () => {
        const cont = conturi.find((x) => x.user_id === sel.value);
        if (!cont) return;
        zonaAdaugati.insertBefore(faPersoana(cont.user_id, cont.nume, "adăugat de tine", new Set(), true), zonaAdaugati.firstChild);
        refaOptiuni(); sync();
      };
      refaOptiuni();
      const toateBife = (da) => { PERS.forEach((P) => P.rand.forEach((rd) => { if (da) STAT_ET.forEach(([k]) => rd.set.add(k)); else rd.set.clear(); })); sync(); };
      const trimiteAcum = async () => {
        bt.disabled = true; bt.textContent = "Se trimite…";
        const alegeri = PERS.flatMap((P) => P.rand.filter((rd) => rd.set.size).map((rd) => ({ proba_id: rd.proba_id, clasa: rd.clasa, user_id: rd.user_id, statistici: [...rd.set] })));
        const { data: rez, error: et } = await db.rpc("examen_statistici_trimite", { p_tip: tip, p_clasa: null, p_alegeri: alegeri });
        sync();
        if (et) { eroare(et, "Statisticile nu au putut fi trimise."); return; }
        arataMesaj(msg, "Trimis: " + rez.notificari + (rez.notificari === 1 ? " notificare" : " notificări") + " la " + rez.clase + (rez.clase === 1 ? " clasă." : " clase.") + (rez.fara_cont ? " " + rez.fara_cont + (rez.fara_cont === 1 ? " persoană fără cont nu a primit nimic." : " persoane fără cont nu au primit nimic.") : ""), "ok");
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      bt.onclick = trimiteAcum;
      umple(corp,
        h("div", { class: "rand-btn" }, inapoiS),
        h("h2", { text: "Trimite statistici" }),
        h("p", { text: "Alegi cine primește și ce primește: pe persoană, pe clasă, pe disciplină și pe statistică. Fiecare persoană vede, în „Statistici primite”, doar ce ai bifat. Poți adăuga oricine are cont în platformă." }),
        h("ul", { class: "mic st-legenda" },
          h("li", null, h("b", { text: "Rezumat" }), " – media, notele ≥ 5 și distribuția pe intervale, pe disciplină."),
          h("li", null, h("b", { text: "Note elevi" }), " – lista elevilor cu numele și notele. Fără ea, persoana vede doar cifre, fără numele elevilor."),
          h("li", null, h("b", { text: "Pe itemi" }), " – media, zerourile și răspunsurile la grile, pe fiecare item din barem."),
          h("li", null, h("b", { text: "Fișe A4" }), " – fișa fiecărui elev (nota, punctajul pe itemi, comparația cu clasa și școala), de tipărit.")),
        h("div", { class: "card st-adauga-pers" }, h("b", { text: "Adaugă o persoană" }), sel),
        h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Bifează tot, la toți", onclick: () => toateBife(true) }), h("button", { class: "btn neutru mic", type: "button", text: "Debifează tot", onclick: () => toateBife(false) })),
        zonaAdaugati, zonaPersoane,
        faraCont.size ? h("div", { class: "card" }, h("b", { text: "Fără cont în platformă (nu pot primi nimic)" }), h("p", { class: "mic", text: (() => { const v = [...faraCont.values()]; const nr = new Map(); v.forEach((e) => nr.set(e.nume, (nr.get(e.nume) || 0) + 1)); return v.sort((a, b) => ro(a.nume, b.nume)).map((e) => e.nume + (nr.get(e.nume) > 1 && e.cod ? " · " + e.cod : "") + " (" + liste(e.clase) + ")").join("; "); })() + ". Contul se creează din Utilizatori și se leagă de angajat." })) : null,
        h("p", { class: "mic", text: "Dacă trimiți din nou, fiecare destinatar primește o notificare nouă, fără duplicate, iar drepturile bifate se înlocuiesc cu ce vezi aici. Rândurile nebifate nu modifică ce a primit deja cineva." }),
        h("div", { class: "st-bara-jos" }, bt, h("button", { class: "btn neutru", type: "button", text: "Înapoi la statistici", onclick: () => statistici() })));
      sync();
    };
    const mare = (et, val, nr, mm, procent) => h("div", { class: "st-mare" }, h("span", { class: "st-et", text: et }), h("b", { class: mm ? "st-mm" : "" }, String(val), nr ? h("sup", { text: String(nr) }) : null), procent ? h("em", { class: "st-proc", text: procent }) : null);
    const cardDisc = (nume, v, aplicabili, gen) => {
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
    };
    const filtre = () => h("div", { class: "ex-stat-filtre" },
      h("div", { class: "st-clase", role: "group", "aria-label": "Clasa" }, [["", "Toate clasele"]].concat(clase.map((c) => [c, c])).map(([v, t]) =>
        h("button", { type: "button", "aria-pressed": st.clasa === v ? "true" : "false", text: t, onclick: () => { st.clasa = v; deseneaza(); } }))),
      probe.length > 1 ? h("div", { class: "st-clase", role: "group", "aria-label": "Disciplina" }, [["", "Toate disciplinele"]].concat(probe.map((q) => [q.id, q.eticheta])).map(([v, t]) =>
        h("button", { type: "button", "aria-pressed": st.disc === v ? "true" : "false", text: t, onclick: () => { st.disc = v; if (!coloane().some(([c]) => c === st.col)) { st.col = "nume"; st.dir = 1; } deseneaza(); } }))) : null,
      st.vedere === "elevi" ? [
        h("div", { class: "st-sortare" },
          h("label", { class: "st-et", text: "Sortează după" },
            h("select", { "aria-label": "Sortează după", onchange: (ev) => { st.col = ev.target.value; st.dir = (st.col === "nume" || st.col === "clasa") ? 1 : -1; deseneaza(); } },
              coloane().map(([v, t]) => h("option", { value: v, text: v === "nume" ? "Elev (alfabetic)" : t, selected: v === st.col })))),
          h("button", { class: "st-sens", type: "button", "aria-label": "Schimbă sensul sortării", onclick: () => { st.dir = -st.dir; deseneaza(); } },
            st.dir > 0 ? "▲ Crescător" : "▼ Descrescător"))] : null);
    // Butoanele fiecărei statistici, deasupra cartonașelor: Excel și tipărire la toate, fișele A4 doar la Elevi.
    const actiuni = (...extra) => h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Descarcă în Excel", onclick: excel }), h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: tipar }), extra);
    const deseneaza = () => {
      const l = sortate();
      umple(barTab, [["rezumat", "Rezumat"], ["elevi", "Elevi"], ["itemi", "Itemi"], ["fise", "Fișe pe elev"], ["rapoarte", "Raport pe elev"], ["borderou", "Borderou"]].map(([v, t]) =>
        h("button", { type: "button", "aria-selected": st.vedere === v ? "true" : "false", text: t, onclick: () => { st.vedere = v; if (v === "itemi" && st.disc && st2.proba !== st.disc) { st2.proba = st.disc; const sel = cardItemi.querySelector("select"); if (sel) sel.value = st.disc; incarcaItemi(); } deseneaza(); } })));
      cardItemi.hidden = st.vedere !== "itemi";
      if (st.vedere === "itemi") { umple(zona, actiuni()); return; }
      if (st.vedere === "fise" || st.vedere === "rapoarte") { paginaPeElev(st.vedere); return; }
      if (st.vedere === "borderou") {
        umple(zona, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Borderoul final" })),
          h("p", { class: "mic", text: "Elevii pe clase, nota fiecărui evaluator, nota finală și semnăturile evaluatorilor. Îl vezi ca pe hârtie, apoi îl tipărești sau îl descarci în Excel." }),
          h("div", { class: "rand-btn" }, probe.map((q) => h("button", { class: "btn neutru mic", type: "button", text: "Borderou final · " + q.eticheta, onclick: () => deschideBorderouFinal({ id: q.id }, eroare) })))));
        return;
      }
      if (st.vedere === "rezumat") {
        const cards = probeV().map((q) => { const ap = l.filter((e) => e.note.has(q.id)); return cardDisc(q.eticheta, ap.map((e) => e.note.get(q.id)).filter((x) => x !== null), ap.length, false); });
        if (probeV().length > 1) cards.push(cardDisc("Media generală", l.filter((e) => e.media !== null).map((e) => e.media), l.length, true));
        umple(zona, filtre(), h("p", { class: "mic", text: l.length + (l.length === 1 ? " elev" : " elevi") + (st.clasa ? " · clasa " + st.clasa : " · toate clasele") }), actiuni(), h("div", { class: "st-grila" }, cards), paginaRezumat());
        return;
      }
      const capTab = coloane().map(([v, t]) => h("th", { class: v === "nume" || v === "clasa" ? "" : "n", "aria-sort": st.col === v ? (st.dir > 0 ? "ascending" : "descending") : "none" },
        h("button", { class: "ex-stat-th", type: "button", onclick: () => { if (st.col === v) st.dir = -st.dir; else { st.col = v; st.dir = (v === "nume" || v === "clasa") ? 1 : -1; } deseneaza(); } }, t + (st.col === v ? (st.dir > 0 ? " ▲" : " ▼") : " ↕"))));
      umple(zona, filtre(), actiuni(),
        h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Note · " + l.length + (l.length === 1 ? " elev" : " elevi") })),
          h("div", { class: "ex-tabst st-lista" }, h("table", null, h("thead", null, h("tr", null, h("th", { class: "n", text: "Nr." }), capTab)),
            h("tbody", null, l.map((e, i) => h("tr", null, h("td", { class: "n st-nr", text: String(i + 1) }), h("td", { class: "st-nume", text: e.nume }), h("td", { class: "st-clasa", text: e.clasa }),
              probeV().map((q) => h("td", { class: "n st-disc-c", "data-et": q.eticheta, text: celula(e, q) })), st.disc ? null : h("td", { class: "n st-media" }, h("b", { text: e.media === null ? "" : nz(e.media) }))))))),
          h("p", { class: "mic", text: "„—” = absent sau fără lucrare. Media apare doar pentru elevii cu notă la toate disciplinele care li se aplică. Sunt incluse doar probele cu rezultatele aprobate." })));
    };
    // ----- Pe itemi: media pe fiecare item din barem, zerouri, răspunsuri la grile -----
    const zonaItemi = h("div", null);
    const st2 = { proba: probe[probe.length - 1].id, mod: "barem" };
    const incarcaItemi = async () => {
      umple(zonaItemi, h("p", { class: "mic", text: "Se încarcă…" }));
      const { data: it, error: er } = await db.rpc("examen_statistici_itemi", { p_proba: st2.proba });
      if (er) { umple(zonaItemi); eroare(er, "Statisticile pe itemi nu au putut fi încărcate."); return; }
      const r = it || [];
      itemiCurente = { eticheta: pm.get(st2.proba).eticheta, randuri: r };
      desenItemi();
    };
    const desenItemi = () => {
      const r = (itemiCurente && itemiCurente.randuri) || [];
      if (!r.length) { umple(zonaItemi, h("p", { class: "mic", text: "Proba nu are barem completat sau nu are lucrări cu notă finală." })); return; }
      const nrLuc = Math.max(...r.map((x) => x.nr || 0));
      const procent = (m, mx) => (m !== null && mx > 0 ? Math.round(Number(m) * 100 / mx) + "%" : "");
      const randTab = (x) => {
        const pr = Number(x.puncte), m = x.medie === null ? null : Number(x.medie), grila = x.tip === "grila" && x.distr;
        return h("tr", null, h("th", { text: (st2.mod === "barem" ? "" : x.subiect + " · ") + x.nume }), h("td", { class: "n", "data-et": "Max.", text: nz(pr) }), h("td", { class: "n", "data-et": "Media" }, h("b", { text: m === null ? "" : nz(m) })), h("td", { class: "n st-pr", "data-et": "% din max.", text: procent(m, pr) }),
          h("td", { class: "n", "data-et": "Zero", text: String(x.zero) + (x.nr ? " (" + Math.round(x.zero * 100 / x.nr) + "%)" : "") }), h("td", { class: "n", "data-et": "Elevi cu punctaj max.", text: String(x.plin) }),
          h("td", { class: "st-gr", text: grila ? ["a", "b", "c", "d", "n"].map((k) => (k === x.raspuns ? "[" + k + "] " : k + " ") + (x.distr[k] || 0)).join(" · ") : "" }));
      };
      const total = (eticheta, l, cls) => { const mx = l.reduce((a, x) => a + Number(x.puncte), 0), m = l.reduce((a, x) => a + (x.medie === null ? 0 : Number(x.medie)), 0); return h("tr", { class: cls }, h("th", { text: eticheta }), h("td", { class: "n", "data-et": "Max.", text: nz(mx) }), h("td", { class: "n", "data-et": "Media" }, h("b", { text: nz(m) })), h("td", { class: "n st-pr", "data-et": "% din max.", text: procent(m, mx) }), h("td", { colspan: 3, class: "st-gol", text: "" })); };
      let corpTab;
      if (st2.mod === "barem") {
        corpTab = []; const subiecte = [...new Set(r.map((x) => x.subiect_nr))];
        subiecte.forEach((sn) => {
          const ls = r.filter((x) => x.subiect_nr === sn);
          corpTab.push(h("tr", { class: "ex-it-sj" }, h("th", { colspan: 7, text: ls[0].subiect })));
          const litere = [...new Set(ls.map((x) => literaItem({ nume: x.nume })).filter(Boolean))];
          if (litere.length) litere.forEach((lt) => { ls.filter((x) => literaItem({ nume: x.nume }) === lt).forEach((x) => corpTab.push(randTab(x))); corpTab.push(total("Total " + lt, ls.filter((x) => literaItem({ nume: x.nume }) === lt), "ex-it-lt")); });
          else ls.forEach((x) => corpTab.push(randTab(x)));
          ls.filter((x) => !literaItem({ nume: x.nume }) && litere.length).forEach((x) => corpTab.push(randTab(x)));
          corpTab.push(total("Total " + ls[0].subiect, ls, "ex-it-tot"));
        });
      } else {
        const rap = (x) => (x.medie === null || Number(x.puncte) <= 0 ? 2 : Number(x.medie) / Number(x.puncte));
        corpTab = r.slice().sort((a, b) => (st2.mod === "grei" ? rap(a) - rap(b) : rap(b) - rap(a))).map(randTab);
      }
      umple(zonaItemi,
        h("p", { class: "mic", text: "Lucrări luate în calcul: " + nrLuc + ". Media punctajului e media celor doi evaluatori. La grile se arată câți elevi au ales fiecare literă; [ ] = răspunsul corect." }),
        h("div", { class: "ex-tabst st-lista" }, h("table", null, h("thead", null, h("tr", null, ["Item", "Max.", "Media", "% din max.", "Zero", "Punctaj max.", "Răspunsuri la grilă"].map((c, i) => h("th", { class: i && i < 6 ? "n" : "", text: c })))), h("tbody", null, corpTab))));
    };
    const cardItemi = h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Pe itemi" })),
      h("div", { class: "ex-tabst-filtre" },
        h("select", { "aria-label": "Proba", onchange: (ev) => { st2.proba = ev.target.value; incarcaItemi(); } }, probe.map((q) => h("option", { value: q.id, text: q.eticheta, selected: q.id === st2.proba }))),
        h("select", { "aria-label": "Ordinea itemilor", onchange: (ev) => { st2.mod = ev.target.value; desenItemi(); } },
          [["barem", "Ordinea din barem, cu totaluri"], ["grei", "Cei mai grei întâi"], ["usori", "Cei mai ușori întâi"]].map(([v, t]) => h("option", { value: v, text: t })))),
      zonaItemi);
    umple(corp, h("div", { class: "rand-btn" }, inapoi, h("span", { class: "st-sep", "aria-hidden": "true" }), barTab, h("span", { class: "st-sep", "aria-hidden": "true" }), h("button", { class: "btn st-pil st-trimite", type: "button", text: "Trimite statistici", onclick: trimite })), zona, cardItemi);
    deseneaza();
    incarcaItemi();
  }
  async function lista() {
    eliberez(); arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_probe_lista_v2", { p_tip: tip });
    if (error) { umple(corp); eroare(error, "Probele nu au putut fi încărcate. Încearcă din nou."); return; }
    const vedeGest = poate("administrator", "director", "director_adjunct");
    (data || []).forEach((p) => { p.conducere = p.conducere && vedeGest; });
    if (!vedeGest) for (let i = (data || []).length - 1; i >= 0; i--) if (!data[i].rol_evaluator && !data[i].rol_asistent && !data[i].rol_comisie) data.splice(i, 1);
    const conducere = (data || []).some((p) => p.conducere) || (vedeGest && await esteConducere());
    const acte = conducere ? h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: probaNoua }, svgIcon("plus", 18), "Probă nouă"),
      h("button", { class: "btn neutru", type: "button", onclick: statistici }, "Statistici"),
      h("button", { class: "btn neutru", type: "button", onclick: () => fereastra("Instrucțiuni · administrator și director", instructiuniCorp("conducere")) }, "Instrucțiuni")) : null;
    // Venit din clopoțel: se deschide direct proba și fila cu notificarea.
    if (stare.deschideProba) { const t = stare.deschideProba; stare.deschideProba = null; if ((data || []).some((p) => p.id === t.id)) { proba(t.id, t.tab); return; } }
    const { data: nots } = await db.rpc("examen_notificari_mele");
    const notif = (nots || []).filter((n) => n.tip_proba === tip).slice(0, 20);
    // Fiecare notificare duce direct unde se rezolvă: fila, nu doar proba
    const DESTINATIE = { cerere_redeschidere: ["corectare", "Deschide cererea"], fara_consens: ["corectare", "Deschide lucrările"], mesaj_conducere: ["lucrari", "Deschide lucrările"], media_acceptata: ["lucrari", "Deschide lucrarea"], lucrare_inchisa: ["lucrari", "Deschide lucrarea"], alocare_noua: ["lucrari", "Deschide lucrările"], alocare_mutata: ["lucrari", "Deschide lucrările"], cerere_barem: ["barem", "Deschide baremul"], nr_neidentificat: ["sala", "Deschide lucrările"],
      redeschis_admin: ["lucrari", "Deschide lucrarea"], redeschis_nota: ["lucrari", "Deschide lucrarea"], cerere_respinsa: ["lucrari", "Deschide lucrările"], barem_aprobat: ["barem", "Deschide baremul"], barem_respins: ["barem", "Deschide baremul"] };
    const deschide = (n) => proba(n.proba_id, (DESTINATIE[n.tip] || [])[0]);
    // Notificările rămân în listă: cele noi la „Nevăzute”, restul la „Văzute”. La afișare se marchează ca văzute (la următoarea deschidere trec la „Văzute”).
    const stergeNotif = async (l) => {
      const { error } = await db.rpc("notificari_sterge", { p_elemente: l.map((n) => ({ sursa: "examen", id: n.id })) });
      if (error) { arataMesaj(msg, "Notificările nu au putut fi șterse. Încearcă din nou.", "err"); return; }
      actualizeazaNotificari(); lista();
    };
    const randNotif = (n) => h("div", { class: "ex-notif" + (n.citit ? "" : " nou") },
      h("span", { text: n.mesaj }), h("span", { class: "mic", text: dataOra(n.creat_la) }),
      h("div", { class: "ex-notif-act" },
        h("button", { class: "btn neutru mic", type: "button", text: (DESTINATIE[n.tip] || [])[1] || "Deschide proba", onclick: () => deschide(n) }),
        n.citit ? h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: () => stergeNotif([n]) }) : null));
    const nevazute = notif.filter((n) => !n.citit), vazute = notif.filter((n) => n.citit);
    const cardNotif = notif.length ? h("div", { class: "card bd-card" },
      h("div", { class: "bd-cap" }, h("b", { text: "Notificări" })),
      h("p", { class: "mic ex-notif-sect", text: "Nevăzute (" + nevazute.length + ")" }),
      nevazute.length ? nevazute.map(randNotif) : h("p", { class: "mic", text: "Nu ai notificări nevăzute." }),
      h("p", { class: "mic ex-notif-sect", text: "Văzute (" + vazute.length + ")" }),
      vazute.length > 1 ? (() => { const b = h("button", { class: "btn neutru mic ex-sterge-toate", type: "button", text: "Șterge toate cele văzute" }); let gata = false;
        b.onclick = () => { if (!gata) { gata = true; b.textContent = "Sigur? Apasă încă o dată pentru a șterge"; b.classList.add("pericol"); return; } stergeNotif(vazute.slice()); }; return b; })() : null,
      vazute.length ? vazute.map(randNotif) : h("p", { class: "mic", text: "Nicio notificare văzută încă." })) : null;
    if (nevazute.length) db.rpc("examen_notificari_citeste", { p_ids: nevazute.map((n) => n.id) }).then(() => actualizeazaNotificari());
    umple(corp, cardNotif, acte, !data || !data.length
      ? h("div", { class: "card" }, h("p", { text: conducere ? "Nu există încă nicio probă. Creează prima probă și alege evaluatorii și asistenții." : "Nu ești desemnat evaluator sau asistent la nicio probă." }))
      : h("div", { class: "ev-lista" }, data.map((p) => h("div", { class: "card ev-lucr" },
        h("div", { class: "ev-lucr-t" }, h("b", { text: p.titlu }),
          h("span", { class: "mic", text: fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina }),
          h("span", { class: "mic", text: (multiEv(p) || p.evaluator2 ? "Evaluatori: " : "Evaluator: ") + numeEvaluatori(p) }),
          h("span", { class: "ex-chips" },
            p.rol_asistent ? h("span", { class: "chip", text: "Asistent" }) : null,
            p.rol_evaluator ? h("span", { class: "chip", text: "Evaluator" }) : null,
            p.rol_comisie ? h("span", { class: "chip", text: "Comisie" }) : null,
            p.conducere ? h("span", { class: "chip", text: "Conducere" }) : null,
            h("span", { class: "chip", text: p.secretizate === false ? "Nesecretizate" : "Secretizate" }),
            h("span", { class: "chip", text: p.nr_incarcate + (p.nr_incarcate === 1 ? " lucrare încărcată" : " lucrări încărcate") + " · " + p.nr_elevi + (p.rol_asistent && !p.conducere ? " elevi în sala ta" : " elevi în listă") }))),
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
    const unu = h("input", { type: "checkbox" });
    const campEv2 = camp("Al doilea evaluator", ev2);
    unu.addEventListener("change", () => { campEv2.style.display = unu.checked ? "none" : ""; });
    const bifaUnu = h("label", { class: "ex-bif" }, unu, h("span", { text: "Un singur evaluator la această probă (de exemplu la simulările interne)" }));
    const tipLucrari = h("select", null, h("option", { value: "da", text: "Lucrări secretizate (numărul de pe foaie, decodificare la final)" }), h("option", { value: "nu", text: "Lucrări nesecretizate (asistentul încarcă lucrarea fiecărui elev)" }));
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Creează proba" });
    ok.addEventListener("click", async () => {
      if (tit.value.trim().length < 2) { arataMesaj(er, "Scrie titlul probei."); return; }
      if (!data.value) { arataMesaj(er, "Alege data probei."); return; }
      if (unu.checked ? !ev1.value : (!ev1.value || !ev2.value)) { arataMesaj(er, unu.checked ? "Alege evaluatorul." : "Alege cei doi evaluatori."); return; }
      if (!unu.checked && ev1.value === ev2.value) { arataMesaj(er, "Cei doi evaluatori trebuie să fie persoane diferite."); return; }
      ok.disabled = true;
      const { data: id, error: e } = await db.rpc("examen_proba_creeaza", { p_tip: tip, p_disciplina: sDisc.value, p_titlu: tit.value.trim(), p_data: data.value,
        p_evaluator: ev1.value, p_evaluator2: unu.checked ? null : ev2.value, p_asistenti: asist.alesi(), p_barem: baremSablon(tip, sDisc.value), p_secretizate: tipLucrari.value === "da" });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Proba nu a putut fi creată."); return; }
      proba(id, "elevi");
    });
    umple(corp, inapoi(titlu, lista), h("div", { class: "ev-cap" }, h("h2", { text: "Probă nouă" }), h("p", { class: "mic", text: "Proba este pentru toți elevii clasei " + (tip === "en" ? "a VIII-a" : "a XII-a") + ", din toate clasele. Baremul pornește din modelul oficial; îl verifică evaluatorii cu baremul primit." })),
      h("div", { class: "card ex-form" }, er, camp("Disciplina", sDisc), camp("Titlul probei", tit), camp("Data probei", data),
        camp("Tipul lucrărilor", tipLucrari, "Se alege acum și nu se mai poate schimba după ce s-a încărcat prima lucrare. Secretizate: lucrarea se încarcă după numărul de pe foaie, iar numele se leagă la final. Nesecretizate: asistentul încarcă lucrarea în dreptul fiecărui elev, fără decodificare."),
        camp("Primul evaluator", ev1), bifaUnu, campEv2, camp("Profesori asistenți (supraveghează, scanează și încarcă lucrările)", asist.el, "Poți alege mai mulți. Îi împarți pe săli în fila Săli, iar lista se poate schimba oricând, în fila Comisia."),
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
    const { data: rr, error: er } = await db.rpc("examen_proba_citeste_v2", { p_id: id });
    const p = rr && rr[0];
    if (p) p.conducere = p.conducere && poate("administrator", "director", "director_adjunct");
    if (er || !p) { umple(corp, inapoi(titlu, lista)); arataMesaj(msg, "Proba nu a putut fi încărcată."); return; }
    // Funcția în care lucrează utilizatorul la această probă. Cine are mai multe (de exemplu administrator și evaluator) o alege din interior.
    const disponibile = [];
    if (p.conducere) disponibile.push(["conducere", poate("administrator") ? "Administrator" : "Conducere"]);
    if (p.rol_evaluator) disponibile.push(["evaluator", "Evaluator"]);
    if (p.rol_asistent) disponibile.push(["asistent", "Asistent"]);
    if (p.conducere) disponibile.push(["previzualizare", "Evaluator (previzualizare)"]);
    let functia = disponibile.some(([k]) => k === functiiAlese[p.id]) ? functiiAlese[p.id] : (disponibile[0] ? disponibile[0][0] : null);
    // Fiecare funcție vede probea împărțită în secțiuni, în ordine cronologică; fiecare secțiune are butoanele (filele) ei.
    const FILE_FUNCTIE = {
      conducere: { organizare: [["organizare", "Proba"], ["comisia", "Comisia"], ["elevi", "Elevii"], ["sali", "Săli"]], desfasurare: [["sala", "Lucrări"], ["prezenta", "Prezență și scanare"]], evaluare: [["corectare", "Corectare"], ["barem", "Barem"]], rezultate: [["rezultate", "Rezultate"], ["adeverinte", "Adeverințe"], ["inchidere", "Închidere și note"]] },
      evaluator: { organizare: [["comisia", "Comisia"]], evaluare: [["lucrari", "Lucrări de evaluat"], ["barem", "Barem"]], rezultate: [["rezultate", "Rezultate"]] },
      asistent: { organizare: [["comisia", "Comisia"]], desfasurare: [["sala", "Sala"]] },
      previzualizare: { evaluare: [["previzualizare", "Lucrările evaluatorului"]] },
    };
    // Documentele probei (barem, alte documente PDF) pentru evaluatori: le încarcă conducerea. Butonul „Barem” e permanent sus și deschide baremul în fereastră nouă.
    let documente = [];
    let sectCurenta = null;
    const admDoc = () => functia === "conducere" && p.conducere;
    const citesteDocumente = async () => { const { data } = await db.rpc("examen_documente_lista", { p_proba: p.id }); documente = Array.isArray(data) ? data : []; };
    await citesteDocumente();
    // Fiecare document este o secțiune cu nume propriu (Barem, Subiect, Rezolvare, orice alt nume) și are butonul lui pe același rând. Un document nou cu același nume îl înlocuiește pe cel vechi.
    const etichetaDoc = (d) => d.tip === "barem" ? "Barem" : d.tip === "altul" ? String(d.nume || "Document").replace(/\.pdf$/i, "") : d.tip;
    const descarcaDocument = async (d) => {
      arataMesaj(msg, "Se descarcă documentul…", "ok");
      try {
        const r = await fetch(adresaFisier(d.cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
        if (!r.ok) { eroare(null, await raspunsEroare(r)); return; }
        const url = URL.createObjectURL(await r.blob()); arataMesaj(msg, "");
        const a = h("a", { href: url, download: /\.pdf$/i.test(d.nume) ? d.nume : d.nume + ".pdf" }); document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      } catch (_) { eroare(null, "Documentul nu a putut fi descărcat. Verifică conexiunea."); }
    };
    const documenteFereastra = () => {
      const cont = h("div", null);
      // Secțiunile se aleg dintr-o listă; „Altă secțiune” permite un nume nou.
      const optiuniSectiuni = ["Barem", "Subiect", "Rezolvare", "Erată", "Anexă", "Instrucțiuni"].concat(documente.map((d) => etichetaDoc(d))).filter((x, i, v) => x && v.indexOf(x) === i);
      const randuri = [];
      const zonaRanduri = h("div", null);
      const scoateRand = (r) => { const i = randuri.indexOf(r); if (i < 0) return; randuri.splice(i, 1); r.el.remove(); actualizeazaRanduri(); };
      const actualizeazaRanduri = () => randuri.forEach((r, i) => { r.titlu.textContent = randuri.length > 1 ? "Secțiunea " + (i + 1) : ""; r.scoate.hidden = randuri.length < 2; });
      const adaugaRand = () => {
        const sel = h("select", { "aria-label": "Secțiunea" }, h("option", { value: "", text: "— alege secțiunea —" }), optiuniSectiuni.map((x) => h("option", { value: x, text: x })), h("option", { value: "__alta", text: "Altă secțiune (scrie numele)…" }));
        const alt = h("input", { type: "text", maxLength: 40, placeholder: "Numele noii secțiuni", "aria-label": "Numele noii secțiuni", style: "display:none;margin-top:6px" });
        sel.addEventListener("change", () => { alt.style.display = sel.value === "__alta" ? "" : "none"; if (sel.value === "__alta") alt.focus(); });
        const alegere = h("div", null, sel, alt);
        const r = { fis: h("input", { type: "file", accept: "application/pdf,.pdf", "aria-label": "Document PDF" }), tip: { get value() { return sel.value === "__alta" ? alt.value : sel.value; } }, titlu: h("b", { class: "mic" }), scoate: h("button", { class: "btn neutru", type: "button", text: "Scoate rândul" }) };
        r.scoate.addEventListener("click", () => scoateRand(r));
        r.el = h("div", { class: "ex-doc-rand" }, r.titlu, camp("Secțiunea", alegere, randuri.length ? "" : "Alege secțiunea din listă. Dacă alegi una care există deja, documentul ei se înlocuiește. La „Altă secțiune” scrii un nume nou. Se vede și la evaluatori."), camp("Fișier PDF", r.fis), r.scoate);
        randuri.push(r); zonaRanduri.appendChild(r.el); actualizeazaRanduri();
      };
      const altaSectiune = h("button", { class: "btn neutru", type: "button", text: "+ Altă secțiune" });
      altaSectiune.addEventListener("click", () => { if (randuri.length >= 10) { arataMesaj(erD, "Poți încărca cel mult 10 secțiuni odată."); return; } adaugaRand(); });
      adaugaRand();
      const erD = mesaj("", "");
      const incarcaD = h("button", { class: "btn", type: "button", text: "Încarcă documentele" });
      const desen = () => {
        umple(cont, documente.length ? h("div", { class: "ex-doc-lista" }, documente.map((d) => h("div", { class: "ex-doc-rand" },
          h("span", { class: "ex-doc-nume" }, h("b", { text: d.nume }), h("span", { class: "mic", text: "Secțiunea „" + etichetaDoc(d) + "”" + (d.la ? " · " + dataOra(d.la) : "") })),
          h("span", { class: "ex-butoane" },
            h("button", { class: "btn mic", type: "button", text: "Deschide", onclick: () => deschideDocument(d) }),
            h("button", { class: "btn neutru mic", type: "button", text: "Descarcă", onclick: () => descarcaDocument(d) }),
            admDoc() ? h("button", { class: "btn neutru mic", type: "button", text: "Scoate", onclick: async () => {
              if (!(await confirma("Scoți documentul?", "„" + d.nume + "” dispare din lista evaluatorilor. Poți încărca altul oricând.", "Scoate", true))) return;
              const { error: e2 } = await db.rpc("examen_document_scoate", { p_id: d.id });
              if (e2) { eroare(e2, "Documentul nu a putut fi scos."); return; }
              await citesteDocumente(); deseneazaDoc(); documenteFereastra();
            } }) : null)))) : h("p", { class: "mic", text: "Nu a fost încărcat încă niciun document." }));
      };
      incarcaD.addEventListener("click", async () => {
        const lista = randuri.map((r) => ({ r, tip: r.tip.value.trim(), f: r.fis.files && r.fis.files[0] }));
        const goale = lista.filter((x) => !x.tip && !x.f);
        const de = lista.filter((x) => x.tip || x.f);
        if (!de.length) { arataMesaj(erD, "Alege secțiunea și fișierul PDF."); return; }
        for (const x of de) {
          if (!x.tip) { arataMesaj(erD, "Alege secțiunea pentru fiecare document."); return; }
          if (!x.f) { arataMesaj(erD, "Alege fișierul PDF pentru secțiunea „" + x.tip + "”."); return; }
          if (x.f.type !== "application/pdf" && !/\.pdf$/i.test(x.f.name)) { arataMesaj(erD, "„" + x.tip + "”: documentul trebuie să fie un fișier PDF."); return; }
          if (x.f.size > MAX_MB * 1024 * 1024) { arataMesaj(erD, "„" + x.tip + "”: fișierul depășește " + MAX_MB + " MB."); return; }
        }
        void goale;
        incarcaD.disabled = true;
        let reusite = 0;
        for (const x of de) {
          arataMesaj(erD, "Se încarcă „" + x.tip + "”… (" + (reusite + 1) + " din " + de.length + ")", "ok");
          const { data: nou, error: e1 } = await db.rpc("examen_document_adauga", { p_proba: p.id, p_nume: x.f.name, p_tip: x.tip });
          if (e1 || !nou) { arataMesaj(erD, "„" + x.tip + "”: " + ((e1 && e1.message) || "nu s-a putut pregăti încărcarea.")); break; }
          let ok = true, eroare = "";
          try {
            const r = await fetch(adresaFisier(nou.cheie), { method: "PUT", headers: { "Authorization": "Bearer " + (await jeton()), "Content-Type": "application/pdf" }, body: x.f });
            if (!r.ok) { ok = false; eroare = await raspunsEroare(r); }
          } catch (_) { ok = false; eroare = "Fișierul nu a putut fi trimis. Verifică conexiunea."; }
          if (!ok) { await db.rpc("examen_document_scoate", { p_id: nou.id }); arataMesaj(erD, "„" + x.tip + "”: " + eroare); break; }
          const { error: e3 } = await db.rpc("examen_document_confirma", { p_id: nou.id });
          if (e3) { arataMesaj(erD, "„" + x.tip + "”: " + (e3.message || "documentul nu a putut fi salvat.")); break; }
          reusite++;
          x.r.tip.value = ""; x.r.fis.value = "";
        }
        incarcaD.disabled = false;
        if (reusite === de.length) {
          while (randuri.length > 1) scoateRand(randuri[randuri.length - 1]);
          arataMesaj(erD, reusite === 1 ? "Documentul a fost încărcat." : reusite + " documente au fost încărcate.", "ok");
        }
        if (reusite) { await citesteDocumente(); deseneazaDoc(); desen(); }
      });
      desen();
      fereastra("Documente pentru evaluatori", h("div", null,
        h("p", { class: "mic", text: admDoc() ? "Încarci baremul, subiectul sau orice alt document, fiecare ca secțiune cu numele ei (doar PDF, până la " + MAX_MB + " MB). Evaluatorii probei le pot deschide și descărca. Scoți o secțiune cu „Scoate”. Un document nou cu același nume îl înlocuiește pe cel vechi." : "Documentele puse de conducere pentru evaluatorii acestei probe." }),
        cont,
        admDoc() ? h("div", { class: "card ex-form" }, erD, h("b", { text: "Secțiune nouă sau înlocuire" }), zonaRanduri, h("div", { class: "rand-btn" }, altaSectiune, incarcaD)) : null));
    };
    // Butonul „Documente” stă în același rând cu filele (Lucrări, Prezență și scanare…), la fel ca ele
    const btnDoc = h("button", { type: "button", title: "Baremul și celelalte documente ale probei", onclick: () => documenteFereastra() });
    const arataDoc = () => (functia === "conducere" && (sectCurenta === "desfasurare" || sectCurenta === "evaluare")) || ((functia === "evaluator" || functia === "previzualizare") && sectCurenta === "evaluare");
    const deseneazaDoc = () => { btnDoc.textContent = "Documente" + (documente.length ? " (" + documente.length + ")" : ""); };
    const continut = h("div", { class: "ev-tab" });
    const bara = h("div", { class: "segment ev-tabs ev-sub", role: "tablist" });
    const barFunctie = h("div", { class: "ev-functie" });
    const zonaCap = h("div", { class: "ev-cap ev-antet" }, h("div", { class: "ev-antet-t" }, h("h2", { text: p.titlu }), h("p", { class: "mic", text: fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina + " · " + (p.secretizate === false ? "lucrări nesecretizate" : "lucrări secretizate") + (multiEv(p) || p.evaluator2 ? " · evaluatori: " : " · evaluator: ") + numeEvaluatori(p) })));
    let tabCurent = null;
    const sectBara = h("div", { class: "ev-sect", role: "tablist" });
    // Secțiunea în care se deschide proba: înainte de dată, Organizare; în ziua probei, Desfășurare; după, Evaluare; după decodificare, Rezultate.
    const sectiuneImplicita = (fisiere, decodificata) => {
      const d = p.data_proba, a = azi();
      let k = decodificata ? "rezultate" : !d || d > a ? "organizare" : d === a ? "desfasurare" : "evaluare";
      if (functia === "evaluator" && k === "desfasurare") k = "evaluare";
      return [k, "evaluare", "desfasurare", "organizare", "rezultate"].find((x) => fisiere[x]);
    };
    let decodificata = false;
    if (tabInitial === undefined && p.data_proba && p.data_proba < azi() && (p.conducere || p.rol_evaluator)) {
      try { const { data: ds } = await db.rpc("examen_decodificare_stare", { p_proba: p.id }); decodificata = !!(ds && ds.aprobata); } catch (_) { decodificata = false; }
    }
    const randeaza = (tabDorit, sectDorita) => {
      eliberez();
      // în funcția de evaluator sau asistent, un administrator lucrează ca ei: fără drepturile de administrare în ecranele respective
      const pe = functia === "evaluator" || functia === "asistent" ? Object.assign({}, p, { conducere: false, _admin: p.conducere }) : p;
      const fisiere = functia ? Object.assign({}, FILE_FUNCTIE[functia]) : (p.rol_comisie ? { organizare: [["comisia", "Comisia"]] } : {});
      if (functia === "conducere" && instructiuni("conducere", tip)) fisiere.organizare = fisiere.organizare.concat([["instructiuni", "Instrucțiuni"]]);
      const sectiuni = SECTIUNI.filter(([k]) => fisiere[k]);
      if (!sectiuni.length) { umple(corp, inapoi(titlu, lista)); arataMesaj(msg, "Cu rolul ales la „Vezi platforma ca” nu ai acces la această probă."); return; }
      let sect = sectiuni.map(([k]) => k).find((k) => fisiere[k].some(([c]) => c === tabDorit));
      if (!sect && sectDorita && fisiere[sectDorita]) sect = sectDorita;
      if (!sect) sect = sectiuneImplicita(fisiere, decodificata);
      const taburi = fisiere[sect];
      const t = taburi.some(([k]) => k === tabDorit) ? tabDorit : taburi[0][0];
      tabCurent = t; sectCurenta = sect;
      umple(barFunctie, disponibile.length > 1 ? [h("span", { class: "mic", text: "Lucrezi ca:" }), h("select", { "aria-label": "Lucrezi ca", onchange: (ev) => { functia = ev.target.value; functiiAlese[p.id] = functia; randeaza(tabCurent); } },
        disponibile.map(([k, text]) => h("option", { value: k, text, selected: k === functia })))] : null);
      umple(sectBara, sectiuni.map(([k, text, ic]) => h("button", { type: "button", role: "tab", class: "ev-sect-t", "aria-selected": k === sect ? "true" : "false", onclick: () => randeaza(null, k) },
        h("span", { class: "ev-sect-ic" }, svgIcon(ic, 18)), h("span", { class: "ev-sect-n", text }))));
      const cuDoc = arataDoc();
      umple(bara, taburi.length > 1 ? taburi.map(([k, text]) => h("button", { type: "button", role: "tab", "aria-selected": k === t ? "true" : "false", text, onclick: () => randeaza(k) })) : null, cuDoc ? btnDoc : null);
      bara.style.display = taburi.length > 1 || cuDoc ? "" : "none";
      deseneazaDoc();
      arataMesaj(msg, "");
      if (t === "previzualizare") tabPrevizualizare(pe, continut); else if (t === "sala") tabSala(pe, continut); else if (t === "lucrari") tabLucrari(pe, continut); else if (t === "corectare") tabCorectare(pe, continut); else if (t === "instructiuni") tabInstructiuni("conducere", continut); else if (t === "barem") tabBarem(pe, continut); else if (t === "rezultate") tabRezultate(pe, continut); else if (t === "elevi") tabElevi(pe, continut); else if (t === "sali") tabSali(pe, continut, "organizare"); else if (t === "prezenta") tabSali(pe, continut, "desfasurare"); else if (t === "comisia") tabComisia(pe, continut); else if (t === "adeverinte") tabAdeverinte(pe, continut); else if (t === "inchidere") tabInchidere(pe, continut); else tabOrganizare(pe, continut);
    };
    umple(corp, h("div", { class: "ev-sus" }, inapoi(titlu, lista), barFunctie), zonaCap, sectBara, bara, continut);
    randeaza(tabInitial);
  }

  // ----- Sala: elevii din sala asistentului și lucrările încărcate -----
  // La lucrări secretizate lucrările apar după numărul de pe foaie; la cele nesecretizate, asistentul încarcă lucrarea în dreptul fiecărui elev.
  async function tabSala(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const [rl, rm, rn] = await Promise.all([db.rpc("examen_sala_lista_v2", { p_proba: p.id }), p.rol_asistent ? db.rpc("examen_sala_mea", { p_proba: p.id }) : Promise.resolve({ data: null }),
      p.conducere && p.secretizate !== false ? db.rpc("examen_nr_neidentificat_lista", { p_proba: p.id }) : Promise.resolve({ data: [] })]);
    if (rl.error) { umple(zonaTab); eroare(rl.error, "Lista din sală nu a putut fi încărcată."); return; }
    const l = rl.data || [];
    const mea = rm && !rm.error ? rm.data : null;
    const faraSala = !!(mea && mea.are_sali && !mea.sala && !mea.responsabil);
    const poateInc = !!(mea && mea.poate_incarca);
    const resp = !!(mea && mea.responsabil);
    const saliMele = (mea && mea.sali) || [];
    const rs = p.conducere || resp ? await db.rpc("examen_stadiu_incarcari", { p_proba: p.id }) : null;
    const st = rs && !rs.error ? rs.data : null;
    const sec = p.secretizate !== false;
    const poateLaSala = (idSala) => poateInc && (resp || (mea.sala && idSala === mea.sala.id));
    const inc = l.filter((x) => x.stare === "incarcat");
    const eticheta = (x) => x.stare === "incarcat" ? (x.fara_scan ? "Nescanată · evaluată pe hârtie" : x.scanare_marcata_la ? "Scanare de refăcut" : "Încărcată · " + x.pagini_scanate + " pagini scanate" + (x.incarcat_la ? " · " + dataOra(x.incarcat_la) : "")) : "Încărcare neterminată";
    const reincarca = () => tabSala(p, zonaTab);
    const stergeLucrare = async (arg, eticheta) => {
      if (!(await confirma("Ștergi lucrarea?", "Lucrarea " + eticheta + " dispare, împreună cu punctajele începute de evaluatori, și o poți încărca din nou. Dacă un evaluator a salvat deja nota, ștergerea nu se face. Fișierul scanat rămâne în stocare, dar nu mai este legat de nicio lucrare.", "Șterge", true))) return;
      const { error: e } = await db.rpc("examen_lucrare_sterge", { p_proba: p.id, p_nr: arg.nr || null, p_elev: arg.elev || null });
      if (e) { eroare(e, "Lucrarea nu a putut fi ștearsă."); return; }
      mesajOk("Lucrarea a fost ștearsă."); reincarca();
    };
    const zonaSala = h("div", null);
    const textElev = (e) => {
      if (e.absent) return "Absent";
      if (e.stare === "incarcat") return e.refacut ? "Scanare de refăcut" : "Lucrare încărcată";
      return "Lucrare neîncărcată";
    };
    const desenSala = () => {
      if (!mea || !mea.sala) { umple(zonaSala, faraSala ? h("p", { class: "ex-atentie", text: "Nu ești repartizat într-o sală. Cere conducerii să te adauge la o sală, ca să poți încărca lucrări." }) : null); return; }
      const el = mea.elevi, abs = el.filter((e) => e.absent).length, prez = el.length - abs;
      const incSala = sec ? inc.length : el.filter((e) => !e.absent && e.stare === "incarcat" && !e.refacut).length;
      const restul = prez - incSala;
      const stare = !el.length ? "Conducerea nu a repartizat încă elevi în această sală."
        : restul > 0 ? "Mai ai de încărcat " + restul + (restul === 1 ? " lucrare" : " lucrări") + "."
        : restul === 0 ? "Toate lucrările elevilor prezenți sunt încărcate." : "Ai încărcat mai multe lucrări decât elevi prezenți: verifică elevii marcați absenți.";
      umple(zonaSala, h("div", { class: "card bd-card" },
        h("div", { class: "bd-cap" }, h("b", { text: mea.sala.nume }), h("span", { class: "mic", text: mea.sala.asistenti.length > 1 ? "Asistenți: " + mea.sala.asistenti.join(", ") : "" })),
        h("p", { class: "bd-stare", text: el.length + (el.length === 1 ? " elev" : " elevi") + " în sală · " + abs + (abs === 1 ? " absent" : " absenți") + " · " + prez + (prez === 1 ? " prezent" : " prezenți") + " · " + incSala + (incSala === 1 ? " lucrare încărcată" : " lucrări încărcate") }),
        h("p", { class: "mic", text: stare }),
        el.length ? h("div", { class: "bd-tab" }, el.map((e, i) => {
          const c = h("input", { type: "checkbox", checked: !!e.absent, "aria-label": "Absent: " + e.nume });
          c.addEventListener("change", async () => {
            const { error: ea } = await db.rpc("examen_absent_seteaza", { p_proba: p.id, p_elev: e.id, p_absent: c.checked });
            if (ea) { c.checked = !c.checked; eroare(ea, "Nu s-a putut salva."); return; }
            e.absent = c.checked; desenSala();
          });
          const lucrare = !sec && e.stare === "incarcat";
          const buton = sec ? null : h("span", { class: "ex-butoane" },
            lucrare && e.completa ? h("button", { class: "btn neutru mic", type: "button", onclick: () => arataComplet(e.completa, "Lucrarea lui " + e.nume) }, "Previzualizează") : null,
            !e.absent ? h("button", { class: "btn mic", type: "button", onclick: () => incarcare(p, { elev: e, inlocuire: lucrare && !e.refacut }, reincarca) }, lucrare ? "Încarcă din nou" : "Încarcă lucrarea") : null,
            lucrare ? h("button", { class: "btn neutru mic", type: "button", onclick: () => stergeLucrare({ elev: e.id }, "lui " + e.nume) }, "Șterge") : null);
          const absentEl = h("label", { class: "ex-bif" }, c, h("span", { text: "Absent" }));
          return h("div", { class: "ex-rep" + (sec ? "" : " ex-rep-l") }, h("span", { class: "mic", text: String(i + 1) }), h("span", { class: e.absent ? "ex-bar" : "", text: e.nume }), h("span", { class: "mic", text: e.clasa }),
            sec ? absentEl : h("div", { class: "ex-rep-act" }, h("span", { class: "ex-st ex-st-" + (e.stare || "neincarcat") + (e.refacut ? " ex-st-refacut" : ""), text: textElev(e) }), buton, absentEl));
        })) : null));
    };
    desenSala();
    // Teze marcate de evaluatori „fără număr”: conducerea stabilește numărul și lucrarea se deblochează la evaluatori.
    const neid = rn && !rn.error && Array.isArray(rn.data) ? rn.data : [];
    const cardNeid = !neid.length ? null : h("div", { class: "card ex-neid" }, h("b", { text: "Teze cu număr neidentificat (" + neid.length + ")" }),
      h("p", { class: "mic", text: "Evaluatorul nu a găsit numărul pe aceste lucrări. Previzualizează lucrarea, stabilește numărul și apasă „Stabilește numărul”: lucrarea se deblochează la ambii evaluatori." }),
      neid.map((x) => {
        const nrI = h("input", { type: "text", class: "ex-neid-nr", maxLength: 12, autocomplete: "off", value: x.nr_lucrare || "", "aria-label": "Numărul lucrării " + x.nr_lucrare });
        const ok = h("button", { class: "btn mic", type: "button", text: "Stabilește numărul" });
        ok.addEventListener("click", async () => {
          const v = nrI.value.trim(); if (!v) { eroare(null, "Scrie numărul lucrării."); return; }
          ok.disabled = true;
          const { error: e } = await db.rpc("examen_nr_neidentificat_rezolva", { p_proba: p.id, p_cod: x.cod, p_nr: v });
          ok.disabled = false;
          if (e) { eroare(e, "Numărul nu a putut fi stabilit."); return; }
          mesajOk("Numărul a fost stabilit, iar lucrarea s-a deblocat la evaluatori."); reincarca();
        });
        return h("div", { class: "ex-neid-rand" }, h("span", { class: "ex-neid-t" }, h("b", { text: "Lucrarea nr. " + x.nr_lucrare }), h("span", { class: "mic", text: "marcată de evaluatorul " + x.marcat_de + (x.sala ? " · " + x.sala : "") + " · " + dataOra(x.marcat_la) })),
          x.cheie_completa ? h("button", { class: "btn neutru mic", type: "button", onclick: () => arataComplet(x.cheie_completa, "Toate paginile · lucrarea nr. " + x.nr_lucrare) }, "Previzualizează") : null, nrI, ok);
      }));
    // Stadiul încărcărilor: câte lucrări sunt încărcate față de elevii prezenți, pe sală.
    const barai = (n, total) => h("div", { class: "ex-bara-prog", role: "img", "aria-label": n + " din " + total }, h("i", { style: "width:" + (total > 0 ? Math.min(100, Math.round((n * 100) / total)) : 0) + "%" }));
    const verdict = (n, prez) => !prez ? "" : n === prez ? "Complet" : n < prez ? "Mai lipsesc " + (prez - n) : "Peste numărul de prezenți";
    const cardStadiu = !st ? null : (() => {
      const prez = st.elevi - st.absenti;
      const randuri = (st.sali || []).map((x) => {
        const pz = x.elevi - x.absenti;
        return h("div", { class: "ex-stadiu-rand" }, h("span", { class: "ex-stadiu-t" }, h("b", { text: x.nume }), h("span", { class: "mic", text: (x.scanner ? "scanner: " + x.scanner + " · " : "fără scanner · ") + pz + " prezenți din " + x.elevi + (x.absenti ? " (" + x.absenti + (x.absenti === 1 ? " absent)" : " absenți)") : "") })),
          h("span", { class: "ex-stadiu-n" }, x.incarcate + " / " + pz), h("span", { class: "chip" + (pz && x.incarcate >= pz ? " ok" : ""), text: verdict(x.incarcate, pz) || "fără elevi" }));
      });
      return h("div", { class: "card bd-card ex-stadiu" }, h("b", { text: "Stadiul încărcărilor" }),
        prez > 0 ? h("p", { class: "bd-stare", text: st.incarcate + " din " + prez + (prez === 1 ? " lucrare încărcată" : " lucrări încărcate") + (st.absenti === 0 ? " (niciun absent marcat) · " : " (elevi prezenți) · ") + (st.incarcate === prez ? "toate sunt încărcate" : st.incarcate < prez ? "mai lipsesc " + (prez - st.incarcate) : "sunt mai multe decât elevii prezenți") })
          : h("p", { class: "bd-stare", text: st.incarcate + (st.incarcate === 1 ? " lucrare încărcată" : " lucrări încărcate") + ". Elevii nu au fost repartizați în săli, deci nu pot compara cu prezența." }),
        prez > 0 ? barai(st.incarcate, prez) : null,
        st.elevi > 0 && st.absenti === 0 ? h("p", { class: "mic", text: "Nu este marcat niciun absent. Dacă unii elevi au lipsit, marchează-i (conducerea, la Desfășurare, în fila Prezență și scanare; asistenții, în sala lor), ca stadiul să fie corect." }) : null,
        h("p", { class: "mic", text: [st.fara_sala ? st.fara_sala + " fără sală" : null, st.de_refacut ? st.de_refacut + " de refăcut" : null, st.neterminate ? st.neterminate + " cu încărcare neterminată" : null].filter(Boolean).join(" · ") }),
        randuri.length ? h("div", null, randuri) : null);
    })();
    const cardRol = (() => {
      if (!mea) return null;
      const t = [];
      if (sec) {
        if (resp) t.push("Ești responsabilul scanării lucrărilor: poți încărca lucrări pentru oricare sală și vezi toate lucrările.");
        else if (mea.scanner) t.push("Ești asistent scanner în " + (mea.sala ? mea.sala.nume : "sala ta") + ": încarci lucrările acestei săli.");
        else t.push("Lucrările sălii le încarcă asistentul scanner al sălii sau responsabilul scanării. Tu vezi starea sălii și marchezi absenții.");
      }
      const inchisa = (resp || mea.scanner) && mea.inchisa && !poateInc;
      return h("div", null, t.length ? h("p", { class: "mic", text: t.join(" ") }) : null,
        inchisa ? h("p", { class: "ex-atentie", text: "Administratorul a încheiat scanarea. Nu mai poți vedea sau încărca lucrări fără acordul lui." }) : null);
    })();
    // Lista lucrărilor, cu filtru pe sală și căutare după număr.
    const fSala = h("select", { "aria-label": "Filtrează după sală" }, [h("option", { value: "", text: "Toate sălile" })].concat([...new Map(l.filter((x) => x.sala_id).map((x) => [x.sala_id, x.sala])).entries()].sort((a, b) => ro(a[1], b[1])).map(([id, nume]) => h("option", { value: id, text: nume })), l.some((x) => !x.sala_id) ? [h("option", { value: "-", text: "Fără sală" })] : []));
    const fNr = h("input", { type: "search", inputMode: "numeric", placeholder: "Caută după număr", "aria-label": "Caută după numărul lucrării", autocomplete: "off" });
    const zonaLista = h("div", null);
    const arataLista = sec || p.conducere;
    const desenLista = () => {
      const q = fNr.value.trim().toLowerCase();
      const v = l.filter((x) => (!fSala.value || (fSala.value === "-" ? !x.sala_id : x.sala_id === fSala.value)) && (!q || String(x.nr_lucrare).toLowerCase().includes(q)));
      umple(zonaLista, !v.length ? h("p", { class: "mic", text: l.length ? "Nicio lucrare nu se potrivește filtrului." : "Nu a fost încărcată încă nicio lucrare." }) : h("div", { class: "card ev-elevi" }, v.map((x) => h("div", { class: "ex-elev" },
        h("div", { class: "ex-elev-sus" }, h("span", { class: "ev-elev-n" }, h("b", { text: !sec && x.elev ? "Lucrarea lui " + x.elev : "Lucrarea nr. " + x.nr_lucrare }),
          h("span", { class: "ex-st ex-st-" + x.stare + (x.scanare_marcata_la ? " ex-st-refacut" : ""), text: eticheta(x) + (x.sala ? " · " + x.sala : (x.stare === "incarcat" && (p.conducere || resp) ? " · fără sală" : "")) + ((p.conducere || resp) && x.incarcat_de ? " · încărcată de " + x.incarcat_de : "") + (p.conducere && sec && x.elev ? " · " + x.elev : "") }))),
        x.scanare_marcata_la ? h("p", { class: "ex-atentie", text: "Evaluatorul a marcat scanarea ca necorespunzătoare" + (x.scanare_motiv ? ": " + x.scanare_motiv : "") + ". Scanează din nou lucrarea și încarc-o." }) : null,
        h("div", { class: "ex-act" },
          x.cheie_completa ? h("button", { class: "btn neutru mic", type: "button", onclick: () => arataComplet(x.cheie_completa, "Toate paginile · lucrarea nr. " + x.nr_lucrare) }, "Previzualizează") : null,
          sec && poateLaSala(x.sala_id) ? h("button", { class: "btn mic", type: "button", onclick: () => incarcare(p, { nr: x.nr_lucrare, inlocuire: x.stare === "incarcat" && !x.fara_scan && !x.scanare_marcata_la }, reincarca) }, x.stare === "incarcat" && !x.fara_scan ? "Încarcă din nou" : x.fara_scan ? "Încarcă scanarea" : "Continuă încărcarea") : null,
          x.stare === "incarcat" && !x.fara_scan && (p.conducere || poateLaSala(x.sala_id)) ? h("button", { class: "btn neutru mic", type: "button", onclick: () => stergeLucrare({ nr: x.nr_lucrare }, "nr. " + x.nr_lucrare) }, "Șterge") : null)))));
    };
    fSala.addEventListener("change", desenLista); fNr.addEventListener("input", desenLista);
    desenLista();
    umple(zonaTab, cardStadiu, cardNeid, zonaSala, cardRol,
      h("div", { class: "card ex-sumar" }, h("b", { text: inc.length + (inc.length === 1 ? " lucrare încărcată" : " lucrări încărcate") }),
        h("span", { class: "mic", text: l.length > inc.length ? (l.length - inc.length) + " cu încărcare neterminată" : sec ? "Fiecare lucrare apare după numărul de pe foaie" : "Fiecare lucrare este legată de elevul ei" })),
      poateInc && sec ? h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: () => incarcare(p, { sali: resp ? saliMele : null }, reincarca) }, svgIcon("plus", 18), "Încarcă o lucrare")) : (p.rol_asistent || p.conducere ? null : h("p", { class: "mic", text: "Vezi starea sălilor. Încărcarea o fac doar asistenții scanner și responsabilul scanării." })),
      p.rol_asistent && poateInc ? h("p", { class: "mic", text: sec
        ? "Colțul cu numele este sigilat: scrii doar numărul de pe foaia lucrării. Platforma dă lucrării un cod separat, pe care îl văd doar evaluatorii, iar numele elevilor se leagă de lucrări abia la final, la decodificare."
        : "Lucrarea nu este secretizată: o încarci în dreptul elevului ei, iar evaluatorii o văd de la pagina a treia, fără pagina goală de la scanner și fără prima pagină." }) : null,
      !arataLista || !l.length ? (arataLista ? h("p", { class: "mic", text: "Nu a fost încărcată încă nicio lucrare." }) : null) : h("div", { class: "ex-filtre" }, fSala, fNr),
      !arataLista || !l.length ? null : zonaLista);
  }

  // Previzualizare: fișierul întreg (pagina goală de la scanner, prima pagină și răspunsurile) pentru conducere și pentru asistentul din sală.
  async function arataComplet(cheie, titluF) {
    arataMesaj(msg, "Se deschide lucrarea…", "ok");
    try {
      const r = await fetch(adresaFisier(cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
      if (!r.ok) { eroare(null, await raspunsEroare(r)); return; }
      const blobC = await r.blob();
      const url = URL.createObjectURL(blobC);
      arataMesaj(msg, "");
      fereastra(titluF, h("div", null, vizorPdf(blobC, url, titluF, ""),
        h("div", { class: "rand-btn" }, h("a", { class: "btn neutru mic", href: url, target: "_blank", rel: "noopener", text: "Deschide separat" }))));
    } catch (_) { eroare(null, "Lucrarea nu a putut fi încărcată. Verifică conexiunea."); }
  }

  // ----- Încărcarea unei lucrări. ctx: {} = lucrare nouă secretizată · {nr} = refacere/scanare ulterioară · {elev} = lucrare nesecretizată a unui elev -----
  let ultimaSala = "";
  function incarcare(p, ctx, dupa) {
    if (!FISIERE_URL) { arataMesaj(msg, "Încărcarea nu este activată încă: lipsește adresa serverului de fișiere."); return; }
    const sec = p.secretizate !== false;
    const elev = ctx.elev || null;
    const refacere = !!ctx.nr || !!elev;
    const nrIn = h("input", { type: "text", maxLength: 12, inputMode: "numeric", autocomplete: "off", placeholder: "De exemplu 27", value: ctx.nr || "", disabled: !!ctx.nr, "aria-label": "Numărul lucrării" });
    const salaSel = !refacere && ctx.sali ? h("select", { "aria-label": "Sala lucrării" }, [h("option", { value: "", text: "Fără sală" })].concat(ctx.sali.map((z) => h("option", { value: z.id, text: z.nume })))) : null;
    if (salaSel && ultimaSala && ctx.sali.some((z) => z.id === ultimaSala)) salaSel.value = ultimaSala;
    if (salaSel) salaSel.addEventListener("change", () => { ultimaSala = salaSel.value; });
    const fisier = h("input", { type: "file", accept: "application/pdf,.pdf" });
    const pagini = h("input", { type: "number", min: 2, max: 40, inputmode: "numeric", placeholder: "De exemplu 8" });
    const neagra = h("input", { type: "checkbox", checked: true });
    const prima = h("input", { type: "checkbox", checked: true });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Încarcă lucrarea" });
    const scrie = (t, tp) => arataMesaj(er, t, tp);
    // La alegerea fișierului se numără paginile din PDF și se completează singur numărul de pagini al lucrării.
    let nFisier = null, manual = false;
    const info = h("p", { class: "mic", "aria-live": "polite" });
    const primaInF = () => (sec ? prima.checked : true);
    const paginiLucrare = () => nFisier - (neagra.checked ? 1 : 0) + (primaInF() ? 0 : 1);
    const potriveste = () => {
      if (nFisier === null) { info.textContent = ""; return; }
      const fiz = paginiLucrare();
      if (!manual) pagini.value = String(fiz);
      const scris = parseInt(pagini.value, 10);
      info.textContent = "Fișierul are " + nFisier + " pagini" + (neagra.checked ? ", iar prima (pagina goală de la scanner) se ascunde de la evaluatori" : "") + (primaInF() ? "" : "; prima pagină a lucrării nu este în fișier") + ". "
        + (manual && scris !== fiz ? "Atenție: cu bifele de mai jos lucrarea ar avea " + fiz + " pagini, nu " + (scris || "—") + "." : "Lucrarea are " + fiz + " pagini" + (manual ? "." : " (completat automat)."));
    };
    fisier.addEventListener("change", async () => {
      nFisier = null; manual = false; info.textContent = ""; scrie("");
      const f = fisier.files && fisier.files[0]; if (!f) return;
      info.textContent = "Se numără paginile…";
      try {
        const PDF = await incarcaPdfLib();
        const d = await PDF.PDFDocument.load(new Uint8Array(await f.arrayBuffer()));
        if (!fisier.files || fisier.files[0] !== f) return;
        nFisier = d.getPageCount(); potriveste();
      } catch (_) { info.textContent = "Nu pot citi fișierul. Verifică dacă este un PDF valid."; }
    });
    pagini.addEventListener("input", () => { manual = true; potriveste(); });
    neagra.addEventListener("change", potriveste); prima.addEventListener("change", potriveste);
    const blocheaza = (b) => { ok.disabled = b; fisier.disabled = b; pagini.disabled = b; neagra.disabled = b; prima.disabled = b; nrIn.disabled = b || !!ctx.nr; };
    const trimite = async (cheie, octeti) => {
      const r = await fetch(adresaFisier(cheie), { method: "PUT", headers: { "Authorization": "Bearer " + (await jeton()), "Content-Type": "application/pdf" }, body: new Blob([octeti], { type: "application/pdf" }) });
      return r.ok ? null : await raspunsEroare(r);
    };
    ok.addEventListener("click", async () => {
      scrie("");
      const nr = nrIn.value.trim();
      const f = fisier.files && fisier.files[0];
      const fizice = parseInt(pagini.value, 10);
      if (sec && !nr) { scrie("Scrie numărul lucrării, așa cum este pe foaie."); return; }
      if (sec && !/^[0-9A-Za-z-]{1,12}$/.test(nr.replace(/\s+/g, ""))) { scrie("Numărul lucrării poate avea cel mult 12 caractere: cifre, litere sau liniuță."); return; }
      if (!f) { scrie("Alege fișierul PDF scanat."); return; }
      if (!(fizice >= 2 && fizice <= 40)) { scrie("Scrie numărul de pagini al lucrării (de pe lucrarea fizică)."); return; }
      if (f.size > MAX_MB * 1024 * 1024) { scrie("Fișierul depășește " + MAX_MB + " MB. Scanează cu o rezoluție mai mică."); return; }
      const primaInFisier = sec ? prima.checked : true;
      const asteptate = fizice + (neagra.checked ? 1 : 0) - (primaInFisier ? 0 : 1);
      const ascunse = (neagra.checked ? 1 : 0) + (sec ? 0 : 1);
      blocheaza(true);
      let PDF;
      try { PDF = await incarcaPdfLib(); } catch (_) { scrie("Componenta pentru PDF nu s-a putut încărca. Verifică conexiunea la internet."); blocheaza(false); return; }
      let n, octetiFull, octetiCopie;
      try {
        scrie("Se verifică fișierul…", "ok");
        octetiFull = new Uint8Array(await f.arrayBuffer());
        const sursa = await PDF.PDFDocument.load(octetiFull);
        n = sursa.getPageCount();
        if (n !== asteptate) {
          // Numărul scris nu se potrivește cu fișierul: îl corectăm singuri, după paginile din PDF și bifele de acum.
          nFisier = n; manual = false; potriveste();
          scrie("Fișierul are " + n + " pagini, iar tu ai scris " + fizice + " pentru lucrare. Am pus automat " + paginiLucrare() + " pagini (cu bifele de mai jos). Dacă e corect, apasă din nou „Încarcă lucrarea”; dacă nu, verifică scanarea și bifele.");
          blocheaza(false); return;
        }
        if (n - ascunse < 1) { scrie("După paginile ascunse nu mai rămâne nicio pagină de evaluat. Verifică bifele și scanarea."); blocheaza(false); return; }
        if (ascunse > 0) {
          const nou = await PDF.PDFDocument.create();
          const copiate = await nou.copyPages(sursa, Array.from({ length: n - ascunse }, (_, i) => i + ascunse));
          copiate.forEach((pg) => nou.addPage(pg));
          octetiCopie = await nou.save();
        } else octetiCopie = octetiFull;
        if (octetiFull.length > MAX_MB * 1024 * 1024) { scrie("Fișierul depășește " + MAX_MB + " MB."); blocheaza(false); return; }
        scrie("Se încarcă lucrarea…", "ok");
        if (ctx.inlocuire) {
          const { error: ei } = await db.rpc("examen_lucrare_inlocuieste", { p_proba: p.id, p_nr: sec ? ctx.nr : null, p_elev: elev ? elev.id : null });
          if (ei) { scrie(ei.message || "Lucrarea nu poate fi înlocuită."); blocheaza(false); return; }
        }
        const { data: pr, error: e1 } = await db.rpc("examen_lucrare_pregateste_v2", { p_proba: p.id, p_nr: sec ? nr : null, p_elev: elev ? elev.id : null, p_sala: salaSel && salaSel.value ? salaSel.value : null });
        if (e1 || !pr) { scrie((e1 && e1.message) || "Încărcarea nu a putut fi pregătită."); blocheaza(false); return; }
        const e2 = await trimite(pr.completa, octetiFull);
        if (e2) { scrie(e2); blocheaza(false); return; }
        const e3 = await trimite(pr.cheie, octetiCopie);
        if (e3) { scrie(e3); blocheaza(false); return; }
        const { error: e4 } = await db.rpc("examen_lucrare_finalizeaza", { p_proba: p.id, p_nr: pr.nr, p_pagini_fizice: fizice, p_pagini_scanate: n, p_marime: octetiFull.length, p_neagra: neagra.checked, p_prima: primaInFisier });
        if (e4) { scrie(e4.message || "Lucrarea nu a putut fi înregistrată."); blocheaza(false); return; }
      } catch (x) { scrie("Fișierul nu este un PDF valid sau nu poate fi citit. Scanează din nou lucrarea."); blocheaza(false); return; }
      dupa();
      const eticheta = elev ? "lucrarea lui " + elev.nume : "lucrarea nr. " + nr;
      if (refacere) { inchideFereastra(); mesajOk(eticheta.charAt(0).toUpperCase() + eticheta.slice(1) + " a fost încărcată."); return; }
      scrie("Lucrarea nr. " + nr + " a fost încărcată. Poți încărca următoarea.", "ok");
      fisier.value = ""; pagini.value = ""; nrIn.value = ""; nFisier = null; manual = false; info.textContent = ""; blocheaza(false); nrIn.focus();
    });
    const titluF = elev ? "Încarcă lucrarea · " + elev.nume : ctx.nr ? (ctx.inlocuire ? "Înlocuiește scanarea · lucrarea nr. " : "Încarcă · lucrarea nr. ") + ctx.nr : "Încarcă o lucrare";
    fereastra(titluF, h("div", null, er,
      h("p", { class: "mic", text: sec
        ? "Colțul cu numele este sigilat, deci scrii doar numărul de pe foaie. Scanează lucrarea ca pe o broșură. Platforma păstrează fișierul întreg pentru conducere; evaluatorii primesc doar o copie fără pagina goală de la scanner, cu prima pagină vizibilă numai dacă este în fișier."
        : "Alege fișierul scanat al lucrării acestui elev. Evaluatorii văd lucrarea de la pagina a treia: pagina goală de la scanner și prima pagină se ascund. Conducerea vede toate paginile." }),
      salaSel ? camp("Sala lucrării", salaSel, "Alege sala în care a fost scrisă lucrarea. Dacă nu o știi, lasă „Fără sală”. Se păstrează pentru lucrarea următoare.") : null,
      sec ? camp("Numărul lucrării (de pe foaie)", nrIn, "007 și 7 sunt același număr. Fiecare număr se folosește o singură dată în probă.") : null,
      camp("Fișierul PDF din scanner", fisier), info, camp("Numărul de pagini al lucrării", pagini, "Se completează singur după ce alegi fișierul (paginile din fișier, fără pagina goală). Îl poți corecta; trebuie să coincidă cu cel din procesul-verbal de predare."),
      h("label", { class: "ex-bif" }, neagra, h("span", { text: "Prima pagină din fișier este pagina goală de separare de la scanner" })),
      sec ? h("label", { class: "ex-bif" }, prima, h("span", { text: "Prima pagină (cu numărul lucrării) este în fișier" })) : null,
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: refacere ? "Renunță" : "Gata" }))));
    if (!refacere) setTimeout(() => nrIn.focus(), 50);
  }

  // ----- Baremul probei: modelul oficial + răspunsurile corecte la grile -----
  // Previzualizare pentru conducere: ecranul „Lucrări de evaluat” al unui evaluator, doar pentru vizualizare (aceleași coduri, aceleași stări, copia fără pagina de separare).
  let previzNr = 1;
  async function tabPrevizualizare(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_lucrari_evaluator_previzualizare", { p_proba: p.id, p_nr: previzNr });
    if (error) { umple(zonaTab); eroare(error, "Lucrările evaluatorului nu au putut fi încărcate."); return; }
    const l = Array.isArray(data) ? data : [];
    const lstEv = multiEv(p) ? p.evaluatori_nume : [p.evaluator, p.evaluator2].filter(Boolean);
    const nume = lstEv[previzNr - 1];
    const sel = h("select", { "aria-label": "Evaluatorul pentru care vezi ecranul" },
      lstEv.map((n, i) => [i + 1, n]).map(([k, n]) => h("option", { value: String(k), text: n, selected: k === previzNr })));
    sel.addEventListener("change", () => { previzNr = parseInt(sel.value, 10); tabPrevizualizare(p, zonaTab); });
    const stareText = (x) => x.nota_finala !== null && x.nota_finala !== undefined ? "Notă finală " + nz(x.nota_finala)
      : x.stare_mea === "finala" ? "Trimisă · " + nz(x.nota_mea) : x.de_reverificat ? "De reverificat" : x.stare_mea === "de_reanalizat" ? "De reanalizat" : "De evaluat";
    const stareCod = (x) => x.nota_finala !== null && x.nota_finala !== undefined ? "finala" : x.stare_mea === "finala" ? "trimisa" : (x.de_reverificat || x.stare_mea === "de_reanalizat") ? "atentie" : "nou";
    const semn = { finala: "✓", trimisa: "✓", atentie: "!", nou: "" };
    const buton = (x) => {
      const st = stareCod(x);
      const etichete = [x.necesita_nr ? "număr nescris" : null, x.fara_scan ? "nescanată" : null, x.scanare_marcata_la ? "scanare de refăcut" : null, x.cerere ? "cere redeschidere" : null, x.cheie && !x.fara_scan ? x.pagini + (x.pagini === 1 ? " pagină" : " pagini") : null].filter(Boolean);
      return h("button", { class: "ex-cod ex-cod-" + st, type: "button", disabled: !x.cheie || x.fara_scan, onclick: () => arataComplet(x.cheie, "Lucrarea " + x.cod + " · cum o vede " + nume), "aria-label": "Lucrarea " + x.cod + ", " + stareText(x) },
        h("span", { class: "ex-cod-semn", "aria-hidden": "true", text: semn[st] }),
        h("span", { class: "ex-cod-mij" }, h("b", { text: x.cod }), h("span", { class: "ex-cod-s", text: stareText(x) }),
          etichete.length ? h("span", { class: "ex-cod-et" }, etichete.map((t) => h("span", { class: "ex-cod-eticheta", text: t }))) : null),
        h("span", { class: "ex-cod-sag", "aria-hidden": "true", text: "›" }));
    };
    const de = l.filter((x) => x.stare_mea !== "finala"), ev = l.filter((x) => x.stare_mea === "finala");
    umple(zonaTab,
      h("div", { class: "card ex-form" },
        h("p", { class: "mic", text: "Vezi ce vede evaluatorul ales: aceleași coduri, aceleași stări și aceeași copie a lucrării (fără pagina de separare de la scanner). Doar vizualizare: nu poți completa borderoul, salva note sau marca scanări. Apasă o lucrare ca să o deschizi." }),
        camp("Evaluator", sel),
        h("p", { class: "bd-stare", text: l.length + (l.length === 1 ? " lucrare" : " lucrări") + " · " + ev.length + " trimise de " + (nume || "evaluator") })),
      h("div", { class: "ex-doua ex-lista4" }, h("div", { class: "card ex-coduri" },
        h("p", { class: "bd-sec", text: "De evaluat (" + de.length + ")" }), de.length ? de.map(buton) : h("p", { class: "mic", text: "Nimic de evaluat." }),
        h("p", { class: "bd-sec", text: "Evaluate (" + ev.length + ")" }), ev.length ? ev.map(buton) : h("p", { class: "mic", text: "Încă nicio lucrare." }))));
  }

  async function tabBarem(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: st } = await db.rpc("examen_barem_stare_mea", { p_proba: p.id });
    const liber = !!p.conducere || !!p._admin;
    const aprobata = !liber && st && st.stare === "aprobata";
    const asteptare = !liber && st && st.stare === "asteptare";
    const reincarca = (t) => { tabBarem(p, zonaTab); if (t) setTimeout(() => mesajOk(t), 50); };
    const b = JSON.parse(JSON.stringify(p.barem || baremSablon(tip, p.disciplina)));

    // Cererile profesorilor, la administrator
    let cardCereri = null;
    if (liber) {
      const { data: cr } = await db.rpc("examen_barem_cereri_lista", { p_proba: p.id });
      const l = cr || [];
      if (l.length) {
        const rezolva = async (x, aproba) => {
          if (!(await confirma(aproba ? "Aprobi modificarea baremului?" : "Respingi cererea?", aproba ? x.nume + " poate modifica baremul o singură dată." : x.nume + " primește o notificare că cererea a fost respinsă.", aproba ? "Aprobă" : "Respinge", !aproba))) return;
          const { error: e } = await db.rpc("examen_barem_cerere_rezolva", { p_id: x.id, p_aproba: aproba });
          if (e) { eroare(e, "Cererea nu a putut fi rezolvată."); return; }
          emailExamen(); actualizeazaNotificari(); reincarca(aproba ? "Cererea a fost aprobată." : "Cererea a fost respinsă.");
        };
        cardCereri = h("div", { class: "card bd-card" }, h("b", { text: "Cereri de modificare a baremului" }),
          l.map((x) => h("div", { class: "ex-membru" }, h("b", { text: x.nume }),
            h("span", { class: "mic", text: (x.stare === "aprobata" ? "Aprobată, încă nefolosită" : "În așteptare") + (x.motiv ? " · " + x.motiv : "") + " · " + dataOra(x.creat_la) }),
            x.stare === "asteptare" && poate("administrator") ? h("span", { class: "ex-butoane" }, h("button", { class: "btn mic", type: "button", text: "Aprobă", onclick: () => rezolva(x, true) }), h("button", { class: "btn neutru mic", type: "button", text: "Respinge", onclick: () => rezolva(x, false) })) : h("span", { class: "mic", text: x.stare === "asteptare" ? "o rezolvă administratorul" : "" }))));
      }
    }

    // Profesor fără aprobare: baremul se poate doar citi
    if (!liber && !aprobata) {
      const solicita = () => {
        const motiv = h("input", { type: "text", maxLength: 300, placeholder: "De exemplu: lipsesc răspunsurile corecte la grile" });
        const er = mesaj("", "");
        const ok = h("button", { class: "btn", type: "button", text: "Trimite cererea" });
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const { error: e } = await db.rpc("examen_barem_cerere", { p_proba: p.id, p_motiv: motiv.value });
          if (e) { ok.disabled = false; arataMesaj(er, e.message || "Cererea nu a putut fi trimisă."); return; }
          inchideFereastra(); emailExamen(); reincarca("Cererea a fost trimisă administratorului.");
        });
        fereastra("Solicită modificarea baremului", h("div", null, er, h("p", { class: "mic", text: "Baremul îl modifică doar administratorul sau tu, cu aprobarea lui. Aprobarea e valabilă pentru o singură salvare." }), camp("Motiv (opțional)", motiv),
          h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
      };
      const stareText = asteptare ? "Cererea ta de modificare este trimisă și așteaptă răspunsul administratorului." : (st && st.ultima === "respinsa" ? "Ultima ta cerere de modificare a fost respinsă." : (st && st.ultima === "folosita" ? "Ai modificat baremul cu aprobarea administratorului. Pentru o nouă modificare trimite o nouă cerere." : "Baremul poate fi modificat doar cu aprobarea administratorului."));
      const citire = (b.subiecte || []).map((sb) => h("div", { class: "card bd-card" }, h("b", { text: sb.nume }),
        h("div", { class: "bd-tab" }, (sb.itemi || []).map((it) => h("div", { class: "ex-membru" }, h("span", { text: "Item " + it.nume }), h("span", { class: "mic", text: (it.tip === "grila" ? "grilă · răspuns " + (it.raspuns ? String(it.raspuns).toUpperCase() : "necompletat") : "rezolvare") }), h("b", { text: String(it.puncte).replace(".", ",") + " p" }))))));
      umple(zonaTab, h("p", { class: "cr-nota", text: stareText }),
        h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", text: asteptare ? "Cerere trimisă" : "Solicită modificarea baremului", disabled: asteptare, onclick: solicita })),
        h("p", { class: "mic", text: "Oficiu: " + String(b.oficiu || 0).replace(".", ",") + " puncte." }), citire);
      return;
    }

    const { zona, total } = editorBarem(b, "1");
    const salv = h("button", { class: "btn", type: "button", text: "Salvează baremul" });
    salv.addEventListener("click", async () => {
      if (!b.subiecte.length) { arataMesaj(msg, "Adaugă cel puțin un subiect."); return; }
      if (b.subiecte.some((x) => !x.itemi.length || !String(x.nume).trim())) { arataMesaj(msg, "Fiecare subiect are nevoie de un nume și de cel puțin un item."); return; }
      b.subiecte.forEach((x) => { x.nume = String(x.nume).trim(); x.itemi.forEach((it) => { it.nume = String(it.nume || "").trim(); }); });
      if (aprobata && !(await confirma("Salvezi baremul?", "Aprobarea administratorului se folosește o singură dată: după salvare, baremul se blochează din nou.", "Salvează"))) return;
      salv.disabled = true;
      const { error: e } = await db.rpc("examen_barem_salveaza", { p_id: p.id, p_barem: b });
      salv.disabled = false;
      if (e) { eroare(e, "Baremul nu a putut fi salvat. Încearcă din nou."); return; }
      p.barem = JSON.parse(JSON.stringify(b));
      const lipsa = b.subiecte.reduce((n, x) => n + x.itemi.filter((it) => it.tip === "grila" && !String(it.raspuns || "").trim()).length, 0);
      if (aprobata) { reincarca(lipsa ? "Baremul a fost salvat, dar la " + lipsa + (lipsa === 1 ? " grilă lipsește" : " grile lipsește") + " răspunsul corect. Pentru completare trimite o nouă cerere." : "Baremul a fost salvat. Baremul este din nou blocat."); return; }
      if (lipsa) arataMesaj(msg, "Baremul a fost salvat, dar la " + lipsa + (lipsa === 1 ? " grilă" : " grile") + " lipsește răspunsul corect. Fără el nu se poate salva nota.");
      else mesajOk("Baremul a fost salvat.");
    });
    umple(zonaTab, cardCereri, aprobata ? h("p", { class: "cr-nota", text: "Administratorul ți-a aprobat modificarea baremului. Aprobarea se folosește o singură dată: după ce salvezi, baremul se blochează din nou." }) : null,
      h("p", { class: "cr-nota", text: "Structura urmează modelul oficial. Verific-o cu baremul primit pentru această probă și completează răspunsul corect (a, b, c, d) la fiecare item de tip grilă; fără el nota nu se poate calcula. Dacă modifici baremul după ce s-au salvat note, redeschide și salvează din nou notele afectate." }),
      zona, total, h("div", { class: "rand-btn" }, salv));
  }

  // ----- Lucrări de evaluat (evaluator): doar coduri, cu borderoul de punctaj -----
  async function tabLucrari(p, zonaTab) {
    const itemi = itemiBarem(p.barem);
    const { data: limDb } = await db.rpc("examen_limita_citeste", { p_proba: p.id });
    const limita = (limDb === null || limDb === undefined ? 1 : Number(limDb)).toFixed(2).replace(".", ",");
    let lista3 = [], curent = null;
    let actBord = () => {};
    let baremDoc = null; // baremul PDF al probei, pus de conducere; butonul „Barem” din bara lucrării îl deschide într-o fereastră nouă
    const { data: evEu } = await db.rpc("examen_evaluator_eu", { p_proba: p.id });
    const coloana = h("div", { class: "card ex-coduri" });
    const vizor = h("div", { class: "ex-vizor" });
    const panou = h("div", { class: "bd-panou" });
    const bara = h("div", { class: "ex-bara" });
    const loc = h("div", { class: "ex-lucru" }, bara, vizor, panou);
    const indicator = h("span", { class: "ex-bara-mij", "aria-live": "polite", text: "" });
    let barStare = { x: null, extra: [], extraBord: [], trimite: null, etichete: [] };
    db.rpc("examen_documente_lista", { p_proba: p.id }).then(({ data: dd }) => { baremDoc = (Array.isArray(dd) ? dd : []).find((d) => d.tip === "barem") || null; if (barStare && barStare.x) deseneazaBara(); });
    const golLucru = () => { eliberez(); loc.classList.remove("ex-plin"); loc.classList.add("ex-ascuns"); umple(bara); curent = null; umple(vizor); umple(panou); desenLista(); };
    const stareText = (x) => x.nota_finala !== null && x.nota_finala !== undefined ? "Notă finală " + nz(x.nota_finala)
      : x.stare_mea === "finala" ? "Trimisă · " + nz(x.nota_mea) : x.de_reverificat ? "De reverificat" : x.stare_mea === "de_reanalizat" ? "De reanalizat" : "De evaluat";
    const desenLista = () => {
      actBord();
      const de = lista3.filter((x) => x.stare_mea !== "finala"), ev = lista3.filter((x) => x.stare_mea === "finala");
      // Cartonașul unei lucrări: codul mare, starea cu culoare și semn, etichete pentru ce mai e de făcut.
      const stareCod = (x) => x.nota_finala !== null && x.nota_finala !== undefined ? "finala" : x.stare_mea === "finala" ? "trimisa" : (x.de_reverificat || x.stare_mea === "de_reanalizat") ? "atentie" : "nou";
      const semn = { finala: "✓", trimisa: "✓", atentie: "!", nou: "" };
      const buton = (x) => {
        const st = stareCod(x);
        const etichete = [x.necesita_nr ? (x.nr_neid ? "număr neidentificat" : "introdu numărul") : null, x.fara_scan ? "nescanată" : null, x.scanare_marcata_la ? "scanare de refăcut" : null].filter(Boolean);
        return h("button", { class: "ex-cod ex-cod-" + st + (curent === x.cod ? " activ" : ""), type: "button", onclick: () => deschide(x), "aria-label": "Lucrarea " + x.cod + ", " + stareText(x) },
          h("span", { class: "ex-cod-semn", "aria-hidden": "true", text: semn[st] }),
          h("span", { class: "ex-cod-mij" }, h("b", { text: x.cod }), h("span", { class: "ex-cod-s", text: stareText(x) }),
            etichete.length ? h("span", { class: "ex-cod-et" }, etichete.map((t) => h("span", { class: "ex-cod-eticheta", text: t }))) : null),
          h("span", { class: "ex-cod-sag", "aria-hidden": "true", text: "›" }));
      };
      umple(coloana, h("p", { class: "bd-sec", text: "De evaluat (" + de.length + ")" }), de.length ? de.map(buton) : h("p", { class: "mic", text: "Nimic de evaluat." }),
        h("p", { class: "bd-sec", text: "Evaluate (" + ev.length + ")" }), ev.length ? ev.map(buton) : h("p", { class: "mic", text: "Încă nicio lucrare." }));
    };
    const reincarcaLista = async () => {
      const [{ data, error }, { data: ne }] = await Promise.all([db.rpc("examen_lucrari_evaluator", { p_proba: p.id }), p.secretizate !== false ? db.rpc("examen_nr_neidentificat_mele", { p_proba: p.id }) : Promise.resolve({ data: [] })]);
      if (error) { eroare(error, "Lucrările nu au putut fi încărcate."); return false; }
      const marcate = new Set((Array.isArray(ne) ? ne : []).map((r) => r.cod));
      lista3 = (data || []).map((x) => ({ ...x, nr_neid: !!x.necesita_nr && marcate.has(x.cod) })); desenLista(); return true;
    };
    // Lucrarea se deschide pe tot ecranul: 5/6 pagina lucrării, 1/6 borderoul; sus, bara cu salvarea automată și „Salvează și trimite”.
    const deseneazaBara = () => {
      const x = barStare.x; if (!x) { umple(bara); return; }
      const bBarem = h("button", { class: "btn neutru mic", type: "button", disabled: !baremDoc, title: baremDoc ? "Deschide baremul într-o fereastră nouă" : "Baremul nu a fost încărcat încă", onclick: () => { if (baremDoc) deschideDocument(baremDoc); } }, "Barem");
      umple(bara, h("b", { text: "Lucrarea " + x.cod }), barStare.etichete, bBarem, barStare.extra, barStare.extraBord, indicator, barStare.trimite,
        h("button", { class: "btn neutru mic", type: "button", onclick: golLucru }, "Închide"));
    };
    const capPlin = (x, ...butoane) => { if (barStare.x === x) barStare.extra = butoane; deseneazaBara(); return null; };
    const deschide = (x) => {
      curent = x.cod; desenLista();
      barStare = { x, extra: [], extraBord: [], trimite: null, etichete: [] }; indicator.textContent = ""; indicator.classList.remove("gresit"); deseneazaBara();
      loc.classList.remove("ex-ascuns"); loc.classList.add("ex-plin"); document.body.classList.add("ex-plin-corp");
      if (x.necesita_nr) { poarta(x); return; }
      if (x.fara_scan) arataNescanat(x); else arataPdf(x);
      borderou(x);
    };
    // La lucrările secretizate numărul de pe foaie se scrie obligatoriu înainte de notare.
    const poarta = (x) => {
      libereazaUrl(); umple(panou);
      const nr = h("input", { type: "text", class: "ex-num", maxLength: 12, autocomplete: "off", placeholder: "Numărul lucrării", "aria-label": "Numărul lucrării" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Continuă" });
      const verifica = async () => {
        const v = nr.value.trim();
        if (!v) { arataMesaj(er, "Scrie numărul lucrării."); return; }
        ok.disabled = true;
        const { error: e } = await db.rpc("examen_nr_verifica", { p_proba: p.id, p_cod: x.cod, p_nr: v });
        ok.disabled = false;
        if (e) { arataMesaj(er, e.message || "Numărul nu a putut fi verificat."); return; }
        x.necesita_nr = false; if (curent === x.cod) deschide(x);
      };
      ok.addEventListener("click", verifica);
      nr.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); verifica(); } });
      // „Teză fără număr”: evaluatorul o marchează, apare la conducere, care stabilește numărul; apoi lucrarea se deblochează aici.
      const marcheaza = h("button", { class: "btn neutru lat", type: "button", text: "Marchează teză fără număr / Număr neidentificat" });
      marcheaza.addEventListener("click", async () => {
        if (!(await confirma("Marchezi teza fără număr?", "Lucrarea " + x.cod + " apare la conducere, care stabilește numărul. Până atunci nu o poți nota; o redeschizi singur după ce numărul este stabilit.", "Marchează"))) return;
        marcheaza.disabled = true;
        const { error: e } = await db.rpc("examen_nr_neidentificat_marcheaza", { p_proba: p.id, p_cod: x.cod, p_marcat: true });
        marcheaza.disabled = false;
        if (e) { arataMesaj(er, e.message || "Marcarea nu s-a putut face."); return; }
        emailExamen(); await reincarcaLista(); const nou = lista3.find((y) => y.cod === x.cod) || { ...x, nr_neid: true }; if (curent === x.cod) poarta(nou);
      });
      const formular = h("div", { class: "card bd-card" }, h("b", { text: "Numărul lucrării" }),
        h("p", { class: "mic", text: x.prima_scanata && !x.fara_scan ? "Prima pagină a lucrării este în fișier. Citește numărul de pe ea și scrie-l mai jos, ca să poți nota lucrarea." : "Prima pagină nu a fost scanată. Ia lucrarea de pe hârtie, găsește numărul de pe ea și scrie-l mai jos. Fără el nu poți nota lucrarea." }),
        marcheaza, er, nr, h("div", { class: "rand-btn" }, ok));
      // Teză marcată de evaluator: ecran de așteptare până când conducerea stabilește numărul.
      const erA = mesaj("", "");
      const verificaStare = async (manual) => {
        if (!(await reincarcaLista())) return;
        const nou = lista3.find((y) => y.cod === x.cod);
        if (nou && !nou.necesita_nr) { if (curent === x.cod) deschide(nou); return; }
        if (manual) arataMesaj(erA, "Numărul nu a fost stabilit încă. Revino peste puțin timp.");
      };
      const retrage = h("button", { class: "btn neutru", type: "button", text: "Retrage marcarea" });
      retrage.addEventListener("click", async () => {
        retrage.disabled = true;
        const { error: e } = await db.rpc("examen_nr_neidentificat_marcheaza", { p_proba: p.id, p_cod: x.cod, p_marcat: false });
        retrage.disabled = false;
        if (e) { arataMesaj(erA, e.message || "Marcarea nu s-a putut retrage."); return; }
        await reincarcaLista(); const nou = lista3.find((y) => y.cod === x.cod) || { ...x, nr_neid: false }; if (curent === x.cod) poarta(nou);
      });
      const asteptare = h("div", { class: "card bd-card" }, h("b", { text: "Număr neidentificat" }),
        h("p", { class: "mic", text: "Ai marcat lucrarea " + x.cod + " ca fiind fără număr. Conducerea o vede și stabilește numărul; imediat după aceea lucrarea se deblochează aici. Pagina se actualizează singură." }),
        erA, h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", text: "Verifică din nou", onclick: () => verificaStare(true) }), retrage));
      if (x.nr_neid) {
        umple(vizor, capPlin(x), h("div", { class: "ex-plin-card" }, asteptare));
        const urmator = () => setTimeout(async () => { if (curent !== x.cod || !asteptare.isConnected) return; await verificaStare(false); if (curent === x.cod && asteptare.isConnected) urmator(); }, 30000 + Math.random() * 6000);
        urmator(); return;
      }
      if (x.prima_scanata && !x.fara_scan) { arataPdf(x); umple(panou, formular); } else umple(vizor, capPlin(x), h("div", { class: "ex-plin-card" }, formular));
      setTimeout(() => nr.focus(), 50);
    };
    const arataNescanat = (x) => {
      libereazaUrl();
      umple(vizor, capPlin(x),
        h("div", { class: "card ex-plin-card" }, h("p", { class: "bd-stare", text: "Lucrare nescanată" }),
          h("p", { class: "mic", text: "Aceasta este lucrarea de pe hârtie cu numărul " + (x.nr_lucrare || "—") + ". O corectezi pe foaie și treci punctajul fiecărui item în borderou. Dacă lucrarea este scanată mai târziu, o vei vedea și aici, cu același cod." })));
    };
    const nescanataFereastra = () => {
      const nr = h("input", { type: "text", class: "ex-num", maxLength: 12, autocomplete: "off", placeholder: "De exemplu 27", "aria-label": "Numărul lucrării" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Deschide lucrarea" });
      ok.addEventListener("click", async () => {
        const v = nr.value.trim();
        if (!/^[0-9A-Za-z-]{1,12}$/.test(v)) { arataMesaj(er, "Scrie numărul lucrării, așa cum este pe foaie (cifre, litere sau liniuță)."); return; }
        ok.disabled = true;
        const { data: cod, error: e } = await db.rpc("examen_lucrare_nescanata_deschide", { p_proba: p.id, p_nr: v });
        ok.disabled = false;
        if (e) { arataMesaj(er, e.message || "Lucrarea nu a putut fi deschisă."); return; }
        inchideFereastra();
        if (!(await reincarcaLista())) return;
        const x = lista3.find((y) => y.cod === cod);
        if (x) deschide(x);
      });
      fereastra("Lucrare nescanată", h("div", null, er,
        h("p", { class: "mic", text: "Folosește asta doar dacă lucrarea nu a fost scanată. Scrie numărul de pe foaie și lucrarea se deschide pentru notare: o corectezi pe hârtie și treci punctajul în borderou. Dacă lucrarea este scanată între timp, o vei vedea și pe ecran, cu același cod." }),
        camp("Numărul lucrării (de pe foaie)", nr), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
      setTimeout(() => nr.focus(), 50);
    };

    const arataPdf = async (x) => {
      libereazaUrl();
      umple(vizor, capPlin(x), h("p", { class: "ex-plin-card mic", text: "Se încarcă lucrarea " + x.cod + "…" }));
      try {
        const r = await fetch(adresaFisier(x.cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
        if (curent !== x.cod) return;
        if (!r.ok) { umple(vizor, h("p", { class: "ex-atentie", text: await raspunsEroare(r) })); return; }
        const blobL = await r.blob();
        urlVizor = URL.createObjectURL(blobL);
        umple(vizor, capPlin(x, h("button", { class: "btn neutru mic", type: "button", onclick: () => marcheaza(x) }, "Scanare necorespunzătoare")),
          vizorPdf(blobL, urlVizor, "Lucrarea " + x.cod, "#toolbar=0&navpanes=0&view=FitH"));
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
    let coada = Promise.resolve();
    async function borderou(x) {
      umple(panou, h("p", { class: "mic", text: "Se încarcă borderoul…" }));
      const { data: b, error: e } = await db.rpc("examen_borderou_citeste", { p_proba: p.id, p_cod: x.cod });
      if (curent !== x.cod) return;
      if (e || !b) { umple(panou, h("p", { class: "ex-atentie", text: (e && e.message) || "Borderoul nu a putut fi încărcat." })); return; }
      if (!itemi.length) { umple(panou, h("p", { class: "ex-atentie", text: "Baremul probei nu are itemi. Conducerea sau evaluatorii îl completează în fila „Barem”." })); return; }
      const intrari = Object.assign({}, b.intrari);
      let nota = b.nota === undefined ? null : b.nota;
      const finalaAcceptata = b.stare === "de_reanalizat" && b.final !== null && b.final !== undefined;
      const trimisa = b.stare === "finala";
      const blocat = trimisa || b.blocat || finalaAcceptata;
      const reverif = new Set(b.reverifica || []);
      const etichetaItem = (it) => it.subiect + " · " + it.nume;
      const notaEl = h("div", { class: "bd-nota", "aria-live": "polite" });
      const actNota = () => umple(notaEl, h("span", { class: "mic", text: trimisa ? "Nota ta" : "Nota" }), h("b", { text: nota === null ? "Nu există" : nz(nota) }));
      const seteazaInd = (t, gresit) => { indicator.textContent = t; indicator.classList.toggle("gresit", !!gresit); };
      const ora = () => new Date().toLocaleTimeString("ro-RO", { timeZone: "Europe/Bucharest", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      if (!blocat) seteazaInd("Salvare automată activă"); else seteazaInd("");
      const campuri = [];
      const randuri = [];
      let subiect = null;
      itemi.forEach((it, ix) => {
        if (it.subiect !== subiect) {
          subiect = it.subiect; randuri.push(h("p", { class: "bd-sj", text: subiect }));
        }
        { const lt = literaItem(it), pr = itemi[ix - 1]; if (lt && !(pr && pr.subiect === it.subiect && literaItem(pr) === lt)) randuri.push(h("p", { class: "bd-litera", text: lt })); }
        const clasaIn = "bd-in" + (reverif.has(etichetaItem(it)) ? " bd-reverif" : "");
        const etichetaIn = it.subiect + ", itemul " + it.nume;
        let inp;
        if (it.tip === "grila") {
          // Răspunsul la grilă se alege din aceeași căsuță: a, b, c, d sau n (elevul nu a răspuns).
          const curent = intrari[it.cheie] === undefined ? "" : String(intrari[it.cheie]).toLowerCase();
          const litere = ["a", "b", "c", "d"];
          [String(it.raspuns || "").toLowerCase(), curent].forEach((l) => { if (/^[ef]$/.test(l) && !litere.includes(l)) litere.push(l); });
          litere.push("n");
          // Litera se scrie (nu se alege): o singură literă, a–d (sau n dacă elevul nu a răspuns).
          inp = h("input", { type: "text", class: clasaIn, maxLength: 1, autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "litera", disabled: blocat, "aria-label": etichetaIn, value: litere.includes(curent) ? curent.toUpperCase() : "" });
          inp.addEventListener("input", () => {
            inp.value = inp.value.toUpperCase();
          });
        } else {
          inp = h("input", { type: "text", class: clasaIn, inputMode: "decimal", maxLength: 6, autocomplete: "off", spellcheck: "false",
            value: intrari[it.cheie] === undefined ? "" : String(intrari[it.cheie]).replace(".", ","), placeholder: "0–" + nrf(it.puncte), disabled: blocat, "aria-label": etichetaIn });
        }
        const msgI = h("span", { class: "bd-msg" });
        const nr = campuri.length;
        campuri.push({ inp, it });
        const treciMai = () => { const n = campuri[nr + 1]; if (n && !n.inp.disabled) { n.inp.focus(); if (n.inp.select) n.inp.select(); } };
        let ultim = intrari[it.cheie] === undefined ? "" : String(intrari[it.cheie]);
        let temporizator = null;
        // Fiecare modificare se salvează singură, în ordine; indicatorul din bara de sus arată starea.
        const salveazaItem = () => {
          clearTimeout(temporizator);
          const v = inp.value.trim();
          const forma = v ? (it.tip === "grila" ? v.toLowerCase() : v.replace(",", ".")) : "";
          if (forma === ultim && !inp.classList.contains("bd-gresit")) return coada;
          coada = coada.then(async () => {
            inp.classList.remove("bd-gresit", "bd-lipsa"); msgI.textContent = "";
            seteazaInd("Se salvează…");
            const { data: r, error: er } = await db.rpc("examen_borderou_salveaza", { p_proba: p.id, p_cod: x.cod, p_item: it.cheie, p_val: it.tip === "grila" ? forma : v });
            if (er) { inp.classList.add("bd-gresit"); msgI.textContent = er.message || "Valoarea nu a putut fi salvată."; nota = null; actNota(); seteazaInd("Nu s-a salvat: verifică câmpul marcat", true); return; }
            ultim = forma; if (forma) intrari[it.cheie] = forma; else delete intrari[it.cheie];
            nota = r ? r.nota : null; actNota(); seteazaInd("Salvat automat la " + ora());
          });
          return coada;
        };
        inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); treciMai(); } });
        inp.addEventListener("input", () => { inp.classList.remove("bd-lipsa"); clearTimeout(temporizator); temporizator = setTimeout(salveazaItem, 500); if (it.tip === "grila" && /^[a-fnA-FN]$/.test(inp.value)) treciMai(); });
        inp.addEventListener("change", salveazaItem);
        randuri.push(h("div", { class: "bd-rand" }, h("label", { class: "bd-et" }, h("span", { text: it.nume }), h("span", { class: "mic", text: it.tip === "grila" ? "grilă" : "max " + nrf(it.puncte) }), inp), msgI));
      });

      const lipsesc = () => campuri.filter((c) => !c.inp.value.trim() || c.inp.classList.contains("bd-gresit"));
      const arataLipsa = (nume) => {
        campuri.forEach((c) => c.inp.classList.toggle("bd-lipsa", nume ? nume.includes(etichetaItem(c.it)) : (!c.inp.value.trim() || c.inp.classList.contains("bd-gresit"))));
        const prim = campuri.find((c) => c.inp.classList.contains("bd-lipsa")); if (prim) { prim.inp.scrollIntoView({ block: "center" }); prim.inp.focus(); }
      };
      const dialogLipsa = (nume) => {
        fereastra("Lucrarea nu poate fi trimisă", h("div", null,
          h("p", { text: "Nu ai completat toate căsuțele din borderou. Completează itemii de mai jos, apoi apasă din nou „Salvează și trimite”." }),
          h("ul", { class: "ex-lista-ap" }, nume.slice(0, 12).map((t) => h("li", { text: t })), nume.length > 12 ? h("li", { text: "… și încă " + (nume.length - 12) }) : null),
          h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: () => { inchideFereastra(); arataLipsa(nume); }, text: "Mă duc la câmpurile necompletate" }))));
      };
      const dupaTrimitere = async (r) => {
        emailExamen();
        await reincarcaLista(); await borderou(x);
        const lista = (v) => h("ul", { class: "ex-lista-ap" }, (v || []).map((t) => h("li", { text: t })));
        let titlu = "Lucrarea a fost trimisă", cont;
        if (r.rezultat === "finala" && r.al_treilea) cont = h("p", { text: "Lucrarea s-a închis cu nota ta, ca al treilea evaluator. Nota finală este " + nz(r.nota_finala) + "." });
        else if (r.rezultat === "finala") cont = h("p", { text: "Lucrarea s-a închis: nota ta se încadrează în marja admisă față de nota colegului. Nota finală este " + nz(r.nota_finala) + "." });
        else if (r.rezultat === "grila_reverificare") cont = h("p", { text: "Celuilalt evaluator i s-a redeschis lucrarea, ca să reverifice răspunsurile la grilă. Nu poate vedea ce ai notat tu; primește doar lista itemilor de reverificat, pe e-mail și în aplicație." });
        else if (r.rezultat === "depasit") { titlu = "Diferență peste limită"; cont = h("div", null, h("p", { text: "Diferența dintre cele două note depășește " + limita + " puncte. Lucrarea s-a întors la ambii evaluatori." + (r.ultima ? " Este ultima redeschidere: vezi acum și nota colegului. Reanalizează itemii cu diferențe (apar marcați în borderou) și trimite din nou lucrarea." : " Reanalizează itemii cu diferențe (apar marcați în borderou) și trimite din nou lucrarea.") })); }
        else if (r.rezultat === "depasit_singur") { titlu = "Diferență peste limită"; cont = h("p", { text: "Nota ta rămâne înregistrată, dar diferența față de nota colegului depășește în continuare " + limita + " puncte. Lucrarea rămâne deschisă doar pentru colegul tău, care o reanalizează." }); }
        else if (r.rezultat === "depasit_final") { titlu = "Fără consens"; cont = h("div", null, h("p", { text: "Diferența dintre note depășește în continuare limita, iar lucrarea nu se mai redeschide automat. Administratorul decide: poate accepta media, poate redeschide lucrarea pentru un evaluator sau vă poate trimite un mesaj." }), h("p", { class: "bd-stare alt", text: "Administratorul a fost anunțat." })); }
        else cont = h("p", { text: "Se așteaptă și al doilea evaluator." });
        if (r.fara_consens && r.rezultat !== "depasit" && r.rezultat !== "depasit_final") cont = h("div", null, cont, h("p", { class: "bd-stare alt", text: "Nu s-a ajuns la un consens asupra grilei. Administratorul a fost anunțat." }));
        fereastra(titlu, h("div", null, cont, h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: () => { inchideFereastra(); }, text: "Am înțeles" }))));
      };
      const trimite = async (continua) => {
        await coada;
        const lip = lipsesc();
        if (lip.length) { const nume = lip.map((c) => etichetaItem(c.it)); arataLipsa(nume); dialogLipsa(nume); return; }
        btnTrimite.disabled = true; seteazaInd("Se trimite…");
        const { data: r, error: er } = await db.rpc("examen_borderou_finalizeaza", { p_proba: p.id, p_cod: x.cod, p_continua: !!continua });
        btnTrimite.disabled = false;
        if (er) { seteazaInd("Lucrarea nu a fost trimisă", true); eroare(er, "Lucrarea nu a putut fi trimisă."); fereastra("Lucrarea nu a fost trimisă", h("div", null, h("p", { text: er.message || "A apărut o eroare. Încearcă din nou." }), h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: inchideFereastra, text: "Închide" })))); return; }
        if (r.rezultat === "incomplet") { seteazaInd("Mai sunt câmpuri necompletate", true); arataLipsa(r.lipsa); dialogLipsa(r.lipsa); return; }
        if (r.rezultat === "grila_atentie") {
          seteazaInd("Reverifică răspunsurile la grilă", true);
          campuri.forEach((c) => c.inp.classList.toggle("bd-reverif", r.itemi.includes(etichetaItem(c.it))));
          fereastra("Reverifică răspunsurile la grilă", h("div", null,
            h("p", { text: "La itemii de mai jos răspunsul tău la grilă nu coincide cu cel înregistrat de celălalt evaluator. La grilă nu pot exista diferențe: reverifică în lucrare ce a bifat elevul." }), lista3Itemi(r.itemi),
            h("p", { class: "mic", text: "Dacă ești sigur de răspunsurile tale, poți trimite lucrarea oricum: se poate ca celălalt evaluator să fi greșit. Lui i se va deschide lucrarea automat, pentru reverificare, cu lista itemilor (fără răspunsurile tale)." }),
            h("div", { class: "rand-btn" },
              h("button", { class: "btn", type: "button", onclick: () => { inchideFereastra(); const c = campuri.find((k) => r.itemi.includes(etichetaItem(k.it))); if (c) { c.inp.scrollIntoView({ block: "center" }); c.inp.focus(); } }, text: "Reverific" }),
              h("button", { class: "btn neutru", type: "button", onclick: async () => { inchideFereastra(); await trimite(true); }, text: "Trimit oricum" }))));
          return;
        }
        seteazaInd("Lucrarea a fost trimisă"); await dupaTrimitere(r);
      };
      const lista3Itemi = (v) => h("ul", { class: "ex-lista-ap" }, (v || []).map((t) => h("li", { text: t })));
      const btnTrimite = h("button", { class: "btn", type: "button", text: "Salvează și trimite", disabled: blocat, onclick: () => trimite(false) });

      // Solicitarea de redeschidere: după trimitere, doar administratorul poate redeschide lucrarea.
      const solicita = () => {
        const motiv = h("input", { type: "text", maxLength: 200, placeholder: "De exemplu: am trecut greșit punctajul la itemul 3" });
        const er = mesaj("", "");
        const ok = h("button", { class: "btn", type: "button", text: "Trimite cererea" });
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const { error: e2 } = await db.rpc("examen_cerere_redeschidere", { p_proba: p.id, p_cod: x.cod, p_motiv: motiv.value });
          if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Cererea nu a putut fi trimisă."); return; }
          inchideFereastra(); emailExamen(); await reincarcaLista(); await borderou(x);
          fereastra("Cerere trimisă", h("div", null, h("p", { text: "Administratorul a primit cererea ta, pe e-mail și în aplicație. Când redeschide lucrarea, primești și tu o notificare." }), h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", onclick: inchideFereastra, text: "Am înțeles" }))));
        });
        fereastra("Solicită deschiderea lucrării · " + x.cod, h("div", null, er, h("p", { class: "mic", text: "Lucrarea este trimisă și nu o mai poți modifica. Administratorul o poate redeschide pentru tine." }), camp("Motiv (opțional)", motiv),
          h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
      };

      // bara de sus: stare, salvare automată, trimitere / cerere de redeschidere
      barStare.etichete = [h("span", { class: "ex-bara-st " + (trimisa ? "ok" : (reverif.size ? "alt" : "")), text: trimisa ? "Trimisă" : (reverif.size ? "De reverificat" : "În lucru"), title: reverif.size && !trimisa ? "Itemii de reverificat sunt marcați cu portocaliu în borderou. Lista lor este în notificarea din pagina principală." : "" })];
      barStare.extraBord = trimisa && !b.blocat ? [h("button", { class: "btn mic", type: "button", disabled: !!b.cerere, onclick: solicita, text: b.cerere ? "Cerere trimisă" : "Solicită deschiderea lucrării" })] : [];
      barStare.trimite = trimisa ? null : btnTrimite;
      deseneazaBara();

      const tipar = trimisa ? h("button", { class: "btn neutru mic", type: "button", text: "Tipărește borderoul", onclick: () => tiparesteBorderou(p, x.cod, itemi, intrari, nota, evEu) }) : null;
      const notaColeg = b.nota_celuilalt !== null && b.nota_celuilalt !== undefined ? h("p", { class: "bd-stare alt", text: "Nota colegului: " + nz(b.nota_celuilalt) + " (ultima redeschidere). Itemii cu diferențe mari sunt marcați în borderou." }) : null;
      const stareEl = finalaAcceptata ? h("p", { class: "bd-stare ok", text: "Notă finală: " + nz(b.final) + " (media a fost acceptată de conducere)." })
        : trimisa
        ? h("p", { class: "bd-stare ok", text: b.final !== null && b.final !== undefined ? "Notă finală: " + nz(b.final) : "Lucrarea este trimisă. Se așteaptă și al doilea evaluator." })
        : null;
      // Lista itemilor de reverificat apare doar în notificare (pagina principală); aici itemii sunt doar marcați în borderou.
      const raport = null;
      umple(panou, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Borderou" }), notaEl), stareEl, notaColeg, raport, h("div", { class: "bd-itemi" }, randuri), tipar));
      actNota();
    }

    // Borderoul de notare ca la minister se poate tipări/exporta doar după ce toate lucrările au fost trimise.
    const bBordTipar = h("button", { class: "btn neutru mic", type: "button", onclick: () => borderouMinister(p, null, "tipar") }, "Tipărește borderoul de notare");
    const bBordExcel = h("button", { class: "btn neutru mic", type: "button", onclick: () => borderouMinister(p, null, "excel") }, "Exportă borderoul (Excel)");
    actBord = () => {
      const gata = lista3.filter((x) => x.stare_mea === "finala").length, tot = lista3.length, ok = tot > 0 && gata === tot;
      [bBordTipar, bBordExcel].forEach((b) => { b.disabled = !ok; b.title = ok ? "" : "Disponibil după ce trimiți toate lucrările (acum " + gata + " din " + tot + ")."; });
    };
    actBord();
    umple(zonaTab, h("p", { class: "mic", text: "Vezi doar coduri. " + (p.secretizate === false ? "Lucrarea se deschide de la pagina a treia. " : "La fiecare lucrare scrii mai întâi numărul de pe foaie. ") + "Introdu punctajul fiecărui item: la grile, litera aleasă de elev (n = niciun răspuns sau mai multe); la rezolvări, punctele acordate. Punctajul se salvează singur, iar nota apare când toate câmpurile sunt completate; apoi apeși Salvează și trimite." }),
      h("div", { class: "rand-btn" }, p.secretizate === false ? null : h("button", { class: "btn neutru mic", type: "button", onclick: nescanataFereastra }, "Evaluez o lucrare nescanată"),
        bBordTipar, bBordExcel,
        h("button", { class: "btn neutru mic", type: "button", onclick: () => tiparesteAdeverintaMea(p) }, "Tipărește adeverința")),
      h("div", { class: "ex-doua ex-lista4" }, coloana, loc));
    umple(vizor, h("p", { class: "mic", text: "Se încarcă…" }));
    if (!(await reincarcaLista())) { umple(zonaTab); return; }
    if (!lista3.length && p.secretizate === false) { umple(zonaTab, h("div", { class: "card" }, h("p", { text: "Nu a fost încărcată încă nicio lucrare." }))); return; }
    golLucru();
    if (!lista3.length) { loc.classList.remove("ex-ascuns"); umple(vizor, h("p", { class: "mic", text: "Nu a fost încărcată încă nicio lucrare. Dacă ai lucrări pe hârtie nescanate, folosește butonul de mai sus." })); }
  }

  // ----- Instrucțiuni (pe roluri) -----
  function instructiuniCorp(rol) {
    const i = instructiuni(rol, tip);
    if (!i) return h("p", { class: "mic", text: "Instrucțiunile pentru acest rol urmează." });
    let n = 0;
    return h("div", { class: "ex-instr" }, h("p", { class: "mic", text: i.intro }),
      i.sectiuni.map((sec) => h("div", { class: "card ex-instr-s" }, h("h3", { text: sec.titlu }), h("ol", { start: n + 1 }, sec.pasi.map(([t, d]) => { n++; return h("li", null, h("b", { text: t + ". " }), h("span", { text: d })); })))),
      h("div", { class: "card ex-instr-s" }, h("h3", { text: "Dacă ceva nu merge" }), h("ul", null, i.probleme.map(([t, d]) => h("li", null, h("b", { text: t + ". " }), h("span", { text: d }))))));
  }
  function tabInstructiuni(rol, zonaTab) {
    umple(zonaTab, h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Tipărește instrucțiunile", onclick: () => tipareste(instructiuniHtml(rol, tip)) })), instructiuniCorp(rol));
  }

  // ----- Corectare (conducere): progresul, fără punctaje pe itemi -----
  async function tabCorectare(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_progres", { p_proba: p.id });
    if (error) { umple(zonaTab); eroare(error, "Progresul corectării nu a putut fi încărcat."); return; }
    const l = data || [];
    const multi = multiEv(p);
    let grupSt = [];
    if (multi) { const { data: gs } = await db.rpc("examen_grup_stare", { p_proba: p.id }); grupSt = (gs && gs.evaluatori) || []; }
    const nm = (x, n) => n === 3 ? (x.ev3 || "al treilea evaluator") : multi ? (n === 1 ? x.ev1 : x.ev2) : (n === 1 ? nume1 : nume2);
    const salvata = (st) => st === "finala" || st === "de_reanalizat";
    const s1 = l.filter((x) => salvata(x.stare1)).length, s2 = l.filter((x) => salvata(x.stare2)).length, fin = l.filter((x) => x.nota_finala !== null).length;
    const rean = l.filter((x) => x.nota_finala === null && x.stare1 === "de_reanalizat" && x.stare2 === "de_reanalizat");
    const text = (st) => ({ neinceput: "nu a început", in_curs: "în curs", finala: "salvată", de_reanalizat: "de reanalizat" })[st] || st;
    const stat = (n, t) => h("div", { class: "ex-stat" }, h("b", { text: String(n) }), h("span", { class: "mic", text: t }));
    const stergeNescanata = async (x) => {
      if (!(await confirma("Ștergi lucrarea nescanată?", "Lucrarea cu numărul " + x.nr_lucrare + " dispare din listele evaluatorilor, împreună cu punctajele începute. Folosește asta doar dacă numărul a fost scris greșit. Dacă lucrarea există cu adevărat, nu o șterge.", "Șterge", true))) return;
      const { error: e } = await db.rpc("examen_lucrare_nescanata_sterge", { p_proba: p.id, p_nr: x.nr_lucrare });
      if (e) { eroare(e, "Lucrarea nu a putut fi ștearsă."); return; }
      tabCorectare(p, zonaTab);
    };
    const accepta = async (x) => {
      if (!(await confirma("Accepți media?", "Lucrarea " + x.nr_lucrare + ": " + (x.nota1 !== null && x.nota2 !== null ? "notele " + nz(x.nota1) + " și " + nz(x.nota2) + " rămân" : "rămân ultimele note trimise de cei doi evaluatori") + ", iar nota finală devine media lor." + " Lucrarea se blochează cu notele trimise (modificările netrimise ale unui evaluator se anulează), iar ambii evaluatori primesc o notificare că media a fost acceptată și lucrarea e închisă." + " La examenul real lucrarea ar merge la alți doi evaluatori. Acțiunea o decizi tu, ca administrator.", "Acceptă media"))) return;
      const { error: e } = await db.rpc("examen_depasire_accepta", { p_proba: p.id, p_cod: x.cod });
      if (e) { eroare(e, "Media nu a putut fi acceptată."); return; }
      tabCorectare(p, zonaTab);
    };
    const redeschide = (x, n) => {
      const motiv = h("input", { type: "text", maxLength: 200, placeholder: "De exemplu: evaluatorul a cerut corectarea unui punctaj" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Redeschide lucrarea" });
      ok.addEventListener("click", async () => {
        ok.disabled = true;
        const { error: e2 } = await db.rpc("examen_borderou_redeschide", { p_proba: p.id, p_cod: x.cod, p_evaluator: n, p_motiv: motiv.value });
        if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Lucrarea nu a putut fi redeschisă."); return; }
        inchideFereastra(); emailExamen(); tabCorectare(p, zonaTab);
      });
      fereastra("Redeschizi lucrarea " + (x.nr_lucrare || x.cod) + " pentru " + nm(x, n) + "?", h("div", null, er,
        h("p", { class: "mic", text: "Nota trimisă se anulează până când evaluatorul trimite din nou lucrarea. Evaluatorul primește o notificare, pe e-mail și în aplicație." }), camp("Motiv (opțional)", motiv),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const admin = poate("administrator");
    const poateMesaj = !!p.conducere || admin;
    // Mesaj către evaluatori (conducerea): ajunge ca notificare în aplicație și pe e-mail.
    const trimiteMesaj = (x) => {
      const unuEv = !p.evaluator2;
      const nm1 = p.evaluator || (unuEv ? "Evaluator" : "Primul evaluator"), nm2 = p.evaluator2 || "Al doilea evaluator";
      const er = mesaj("", "");
      const c1 = h("input", { type: "checkbox", checked: true, id: "mev1" }), c2 = h("input", { type: "checkbox", checked: true, id: "mev2" });
      const sel = h("select", { "aria-label": "Lucrarea" }, (multi ? [h("option", { value: "", text: "— alege lucrarea —" })] : [h("option", { value: "", text: "Fără o lucrare anume" })]).concat(l.slice().sort((u, v) => (Number(u.nr_lucrare) || 1e9) - (Number(v.nr_lucrare) || 1e9)).map((y) => h("option", { value: y.cod, text: "Lucrarea nr. " + y.nr_lucrare + " (cod " + y.cod + ")", selected: !!x && x.cod === y.cod }))));
      const txt = h("textarea", { rows: 5, maxLength: 500, placeholder: "De exemplu: Reverificați itemii B2 și C3, diferența dintre voi e mare.", "aria-label": "Mesajul" });
      const nr = h("span", { class: "mic", text: "0 / 500" });
      txt.addEventListener("input", () => { nr.textContent = txt.value.length + " / 500"; });
      const ok = h("button", { class: "btn", type: "button", text: "Trimite mesajul" });
      ok.addEventListener("click", async () => {
        const dest = multi ? [1, 2, 3] : [c1.checked ? 1 : null, !unuEv && c2.checked ? 2 : null].filter(Boolean);
        if (multi && !sel.value) { arataMesaj(er, "Alege lucrarea."); return; }
        if (!dest.length) { arataMesaj(er, "Alege cel puțin un evaluator."); return; }
        if (txt.value.trim().length < 2) { arataMesaj(er, "Scrie mesajul."); return; }
        ok.disabled = true; arataMesaj(er, "");
        const { error: e2 } = await db.rpc("examen_mesaj_evaluatori", { p_proba: p.id, p_evaluatori: dest, p_cod: sel.value || null, p_mesaj: txt.value.trim() });
        if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Mesajul nu a putut fi trimis."); return; }
        inchideFereastra(); emailExamen(); mesajOk("Mesajul a fost trimis evaluatorilor.");
      });
      fereastra("Trimite mesaj evaluatorilor", h("div", null, er,
        h("p", { class: "mic", text: "Evaluatorii primesc mesajul ca notificare în aplicație (clopoțel) și pe e-mail." }),
        multi ? h("p", { class: "mic", text: "Mesajul ajunge la evaluatorii care corectează lucrarea aleasă." }) : h("div", { class: "ex-dest" }, h("label", null, c1, " " + nm1), unuEv ? null : h("label", null, c2, " " + nm2)),
        camp(multi ? "Lucrarea" : "Lucrarea (opțional)", sel), camp("Mesaj", txt), nr,
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    // Grup de evaluatori: mutarea unei lucrări, al treilea evaluator, redistribuirea.
    const alesEv = (x, exclus, dupa) => {
      const sel = h("select", { "aria-label": "Evaluatorul" }, [h("option", { value: "", text: "— alege evaluatorul —" })].concat(grupSt.filter((g) => !exclus.includes(g.nume)).map((g) => h("option", { value: g.id, text: g.nume + " (" + g.alocate + " lucrări)" }))));
      return sel;
    };
    const mutaLucrare = (x) => {
      const er = mesaj("", "");
      const loc = h("select", { "aria-label": "Evaluatorul care se schimbă" }, [1, 2].filter((n) => (n === 1 ? x.stare1 : x.stare2) !== "finala").map((n) => h("option", { value: String(n), text: nm(x, n) })));
      if (!loc.options.length) { eroare(null, "Ambii evaluatori au trimis nota. Redeschide mai întâi lucrarea pentru cel pe care vrei să-l schimbi."); return; }
      const nou = alesEv(x, [x.ev1, x.ev2, x.ev3].filter(Boolean));
      const ok = h("button", { class: "btn", type: "button", text: "Mută lucrarea" });
      ok.addEventListener("click", async () => {
        if (!nou.value) { arataMesaj(er, "Alege evaluatorul."); return; }
        ok.disabled = true;
        const { error: e2 } = await db.rpc("examen_alocare_muta", { p_proba: p.id, p_cod: x.cod, p_slot: parseInt(loc.value, 10), p_angajat: nou.value });
        if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Lucrarea nu a putut fi mutată."); return; }
        inchideFereastra(); emailExamen(); tabCorectare(p, zonaTab);
      });
      fereastra("Muți lucrarea " + (x.nr_lucrare || x.cod) + " la alt evaluator", h("div", null, er,
        h("p", { class: "mic", text: "Noul evaluator începe lucrarea de la zero (punctajele începute de cel schimbat se șterg). Amândoi primesc notificare." }),
        camp("Cine se schimbă", loc), camp("Noul evaluator", nou),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const alTreilea = (x) => {
      const er = mesaj("", "");
      const nou = alesEv(x, [x.ev1, x.ev2].filter(Boolean));
      const ok = h("button", { class: "btn", type: "button", text: "Adaugă al treilea evaluator" });
      ok.addEventListener("click", async () => {
        if (!nou.value) { arataMesaj(er, "Alege evaluatorul."); return; }
        ok.disabled = true;
        const { error: e2 } = await db.rpc("examen_alocare_al_treilea", { p_proba: p.id, p_cod: x.cod, p_angajat: nou.value });
        if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Evaluatorul nu a putut fi adăugat."); return; }
        inchideFereastra(); emailExamen(); tabCorectare(p, zonaTab);
      });
      fereastra("Al treilea evaluator pentru lucrarea " + (x.nr_lucrare || x.cod), h("div", null, er,
        h("p", { class: "mic", text: "Nu vede notele celorlalți. Nota finală este media dintre nota lui și cea mai apropiată dintre cele două note de până acum, iar lucrarea se închide oricum." }),
        camp("Evaluatorul", nou),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const redistribuie = async (g) => {
      if (!(await confirma("Redistribui lucrările lui " + g.nume + "?", "Lucrările lui netrimise trec la ceilalți evaluatori, echilibrat. Cele deja trimise rămân la el. Folosește asta dacă lipsește.", "Redistribuie"))) return;
      const { data: n, error: e2 } = await db.rpc("examen_alocare_redistribuie", { p_proba: p.id, p_angajat: g.id });
      if (e2) { eroare(e2, "Lucrările nu au putut fi redistribuite."); return; }
      emailExamen(); tabCorectare(p, zonaTab); setTimeout(() => mesajOk(n ? n + (n === 1 ? " lucrare a fost redistribuită." : " lucrări au fost redistribuite.") : "Nu era nicio lucrare de redistribuit."), 50);
    };
    const echilibreaza = async () => {
      if (!(await confirma("Reechilibrezi repartizarea?", "Lucrările la care încă nu a început niciun evaluator se repartizează din nou, egal între toți. Cele începute rămân neschimbate.", "Reechilibrează"))) return;
      const { data: n, error: e2 } = await db.rpc("examen_alocare_echilibreaza", { p_proba: p.id });
      if (e2) { eroare(e2, "Repartizarea nu a putut fi reechilibrată."); return; }
      tabCorectare(p, zonaTab); setTimeout(() => mesajOk(n + (n === 1 ? " lucrare a fost repartizată din nou." : " lucrări au fost repartizate din nou.")), 50);
    };
    const cardGrup = multi ? h("div", { class: "card bd-card ex-grup" }, h("div", { class: "bd-cap" }, h("b", { text: "Repartizarea pe evaluatori (" + grupSt.length + ")" }), admin ? h("button", { class: "btn neutru mic", type: "button", text: "Reechilibrează", onclick: echilibreaza }) : null),
      h("p", { class: "mic", text: "Fiecare lucrare încărcată primește automat doi evaluatori diferiți, cei cu cele mai puține lucrări. Fiecare evaluator vede doar lucrările lui." }),
      grupSt.map((g) => h("div", { class: "ex-grup-rand" }, h("span", null, h("b", { text: g.nume }), h("span", { class: "mic", text: " · " + g.trimise + " trimise din " + g.alocate + " lucrări" })),
        admin && grupSt.length >= 4 && Number(g.alocate) > Number(g.trimise) ? h("button", { class: "btn neutru mic", type: "button", text: "Redistribuie lucrările lui", onclick: () => redistribuie(g) }) : null)))
      : null;
    const { data: cereriLista } = await db.rpc("examen_cereri_redeschidere_lista", { p_proba: p.id });
    const fc = l.filter((x) => x.fara_consens), cer = l.filter((x) => x.cereri && x.cereri.length);
    // Fiecare lucrare încărcată: cine o corectează (ambii evaluatori ai probei), stadiul fiecăruia și stadiul general.
    const unu = !p.evaluator2;
    const nume1 = p.evaluator || (unu ? "Evaluator" : "Primul evaluator"), nume2 = p.evaluator2 || "Al doilea evaluator";
    const respinge = (r) => {
      const motiv = h("input", { type: "text", maxLength: 200, placeholder: "De exemplu: punctajul este corect" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Respinge cererea" });
      ok.addEventListener("click", async () => {
        ok.disabled = true;
        const { error: e2 } = await db.rpc("examen_cerere_respinge", { p_proba: p.id, p_cod: r.cod, p_evaluator: r.evaluator, p_motiv: motiv.value });
        if (e2) { ok.disabled = false; arataMesaj(er, e2.message || "Cererea nu a putut fi respinsă."); return; }
        inchideFereastra(); emailExamen(); actualizeazaNotificari(); tabCorectare(p, zonaTab);
      });
      fereastra("Respingi cererea pentru lucrarea " + (r.nr_lucrare || r.cod) + "?", h("div", null, er,
        h("p", { class: "mic", text: "Lucrarea rămâne trimisă. Evaluatorul primește o notificare, pe e-mail și în aplicație." }), camp("Motiv (opțional)", motiv),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const cardCereri = (cereriLista || []).length ? h("div", { class: "card bd-card ex-cereri" }, h("b", { text: "Cereri de redeschidere (" + cereriLista.length + ")" }),
      cereriLista.map((r) => h("div", { class: "ex-cerere" },
        h("span", { text: "Lucrarea nr. " + r.nr_lucrare + " (cod " + r.cod + "): " + nm(l.find((y) => y.cod === r.cod) || {}, r.evaluator) + " cere să o poată modifica." + (r.motiv ? " Motiv: " + r.motiv : "") }),
        h("span", { class: "mic", text: dataOra(r.creat_la) }),
        admin ? h("span", { class: "ex-butoane" }, h("button", { class: "btn mic", type: "button", text: "Redeschide lucrarea", onclick: () => redeschide(l.find((y) => y.cod === r.cod) || { cod: r.cod, nr_lucrare: r.nr_lucrare }, r.evaluator) }), h("button", { class: "btn neutru mic", type: "button", text: "Respinge", onclick: () => respinge(r) }))
          : h("span", { class: "mic", text: "Doar administratorul poate decide." })))) : null;
    const stadiu = (x) => {
      if (x.nota_finala !== null) return { k: "final", t: "Notă finală " + nz(x.nota_finala) + (x.acceptata ? " (media acceptată)" : "") };
      if (unu) return x.stare1 === "neinceput" ? { k: "gol", t: "Neîncepută" } : { k: "curs", t: "În corectare" };
      if (x.ev3 && x.stare3 !== "finala") return { k: "alt", t: "Al treilea evaluator corectează" };
      if (x.fara_consens) return { k: "alt", t: "Fără consens" };
      if (x.stare1 === "de_reanalizat" && x.stare2 === "de_reanalizat") return { k: "alt", t: "Diferență peste limită" };
      if (x.stare1 === "neinceput" && x.stare2 === "neinceput") return { k: "gol", t: "Neîncepută" };
      if (x.stare1 === "finala" && x.stare2 !== "finala") return { k: "curs", t: "Așteaptă pe " + nm(x, 2) };
      if (x.stare2 === "finala" && x.stare1 !== "finala") return { k: "curs", t: "Așteaptă pe " + nm(x, 1) };
      return { k: "curs", t: "În corectare" };
    };
    const FILTRE = [["toate", "Toate"], ["gol", "Neîncepute"], ["curs", "În corectare"], ["alt", "De reanalizat"], ["final", "Cu notă finală"]];
    const nrFiltru = (k) => k === "toate" ? l.length : l.filter((x) => stadiu(x).k === k).length;
    const celula = (nume, st, nota) => h("div", { class: "ex-cr-ev" }, h("span", { class: "ex-cr-nume", text: nume }),
      h("span", { class: "ex-badge ex-badge-" + st, text: text(st) + (salvata(st) ? " · " + nz(nota) : "") }));
    const randLucrare = (x) => {
      const stariOk = (st) => st === "de_reanalizat" || st === "in_curs" || st === "finala";
      const amandoiAuTrimis = x.depasiri >= 1 || ((x.stare1 === "finala" || x.stare1 === "de_reanalizat") && (x.stare2 === "finala" || x.stare2 === "de_reanalizat"));
      const poate = x.nota_finala === null && amandoiAuTrimis && stariOk(x.stare1) && stariOk(x.stare2) && !(x.ev3 && x.stare3 !== "finala");
      const st = stadiu(x);
      return h("div", { class: "ex-cr ex-cr-" + st.k + (unu ? " ex-cr-unu" : "") },
        h("div", { class: "ex-cr-lucrare" }, h("b", { text: p.secretizate === false && x.elev ? x.elev : "nr. " + x.nr_lucrare }), h("span", { class: "mic", text: "cod " + x.cod + (x.fara_scan ? " · nescanată" : "") })),
        celula(multi ? x.ev1 : nume1, x.stare1, x.nota1), unu ? null : celula(multi ? x.ev2 : nume2, x.stare2, x.nota2),
        h("div", { class: "ex-cr-stadiu" }, h("span", { class: "ex-badge ex-badge-st-" + st.k, text: st.t }),
          x.ev3 ? h("span", { class: "mic", text: "Al treilea: " + x.ev3 + (salvata(x.stare3) ? " · " + nz(x.nota3) : " · în curs") }) : null),
        h("div", { class: "ex-cr-act" },
          poate ? h("button", { class: "btn mic", type: "button", text: "Acceptă media", onclick: () => accepta(x) }) : null,
          poateMesaj && (st.k === "alt" || (x.depasiri >= 1 && x.nota_finala === null)) ? h("button", { class: "btn neutru mic", type: "button", text: "Trimite mesaj", onclick: () => trimiteMesaj(x) }) : null,
          x.cereri && x.cereri.length ? h("span", { class: "bd-stare", text: "Cerere de redeschidere: " + x.cereri.map((n) => nm(x, n)).join(", ") }) : null,
          admin && (x.stare1 === "finala" || x.stare2 === "finala" || (x.ev3 && x.stare3 === "finala")) ? h("span", { class: "ex-butoane" }, [1, 2, 3].filter((n) => (n === 1 ? x.stare1 : n === 2 ? x.stare2 : x.ev3 ? x.stare3 : null) === "finala").map((n) => h("button", { class: "btn neutru mic", type: "button", text: "Redeschide pentru " + nm(x, n), onclick: () => redeschide(x, n) }))) : null,
          multi && admin && x.nota_finala === null ? h("button", { class: "btn neutru mic", type: "button", text: "Mută la alt evaluator", onclick: () => mutaLucrare(x) }) : null,
          multi && admin && x.fara_consens && !x.ev3 ? h("button", { class: "btn mic", type: "button", text: "Adaugă al treilea evaluator", onclick: () => alTreilea(x) }) : null,
          x.fara_scan && !salvata(x.stare1) && !salvata(x.stare2) ? h("button", { class: "btn neutru mic", type: "button", text: "Șterge lucrarea nescanată", onclick: () => stergeNescanata(x) }) : null));
    };
    const randuri = h("div", { class: "ex-cr-lista" });
    const bFiltre = h("div", { class: "ex-filtre", role: "group", "aria-label": "Filtrează lucrările" });
    const deseneaza = () => {
      const f = filtreCorectare[p.id] || "toate";
      umple(bFiltre, FILTRE.map(([k, t]) => h("button", { type: "button", class: "ex-filtru" + (f === k ? " activ" : ""), "aria-pressed": f === k ? "true" : "false", text: t + " (" + nrFiltru(k) + ")", onclick: () => { filtreCorectare[p.id] = k; deseneaza(); } })));
      const v = l.filter((x) => f === "toate" || stadiu(x).k === f);
      umple(randuri, h("div", { class: "ex-cr ex-cr-cap" + (unu ? " ex-cr-unu" : ""), "aria-hidden": "true" }, h("span", { text: "Lucrarea" }), h("span", { text: unu ? "Evaluator" : "Evaluator 1" }), unu ? null : h("span", { text: "Evaluator 2" }), h("span", { text: "Stadiu" }), h("span")),
        v.length ? v.map(randLucrare) : h("p", { class: "mic", text: "Nicio lucrare în această categorie." }));
    };
    deseneaza();
    const cadru = h("div", null, bFiltre, randuri);
    const bordMin = h("div", { class: "card ex-bm-card" }, h("b", { text: "Borderoul de notare (ca la minister)" }),
      h("p", { class: "mic", text: "Un rând pe lucrare, câte o coloană pe item, totaluri pe subiecte, din oficiu, total și nota. Se face separat pentru fiecare evaluator și se poate tipări doar după ce evaluatorul a trimis toate lucrările." }),
      (multi ? grupSt.map((g) => [g.poz, g.nume, Number(g.trimise), Number(g.alocate)]) : [[1, nume1, l.filter((x) => x.stare1 === "finala").length, l.length]].concat(unu ? [] : [[2, nume2, l.filter((x) => x.stare2 === "finala").length, l.length]]))
        .map(([n, numeEv, gata, tot]) => h("div", { class: "ex-bm-rand" }, h("b", { text: (unu && !multi ? "Evaluator" : "Evaluator " + n) + ": " + numeEv }),
        (() => {
          const ok = tot > 0 && gata === tot;
          return [h("button", { class: "btn neutru mic", type: "button", disabled: !ok, onclick: () => borderouMinister(p, n, "tipar") }, "Tipărește"),
            h("button", { class: "btn neutru mic", type: "button", disabled: !ok, onclick: () => borderouMinister(p, n, "excel") }, "Exportă Excel"),
            ok ? null : h("span", { class: "mic ex-bm-nota", text: "După ce trimite toate lucrările (acum " + gata + " din " + tot + ")." })];
        })())));
    umple(zonaTab, cardCereri, cardGrup, h("div", { class: "card bd-card" },
      h("div", { class: "bd-cap" }, h("b", { text: "Progresul corectării" }), poateMesaj ? h("button", { class: "btn neutru mic", type: "button", text: "Trimite mesaj evaluatorilor", onclick: () => trimiteMesaj(null) }) : null, h("button", { class: "btn neutru mic", type: "button", text: "Reîmprospătează", onclick: () => tabCorectare(p, zonaTab) })),
      h("div", { class: "ex-stats" }, stat(l.length, "lucrări încărcate"), multi ? null : stat(s1 + " / " + l.length, "note salvate de " + (p.evaluator || "primul evaluator")), multi || unu ? null : stat(s2 + " / " + l.length, "note salvate de " + (p.evaluator2 || "al doilea evaluator")), unu ? null : stat(String(fc.length), "fără consens"), stat(fin + " / " + l.length, "cu notă finală")),
      fc.length ? h("p", { class: "bd-stare alt", text: fc.length + (fc.length === 1 ? " lucrare nu are" : " lucrări nu au") + " consens între evaluatori. Poți redeschide lucrarea pentru un evaluator" + (admin ? "" : " (doar administratorul)") + " sau, la diferență de punctaj, poți accepta media." }) : null,
      rean.length ? h("p", { class: "bd-stare alt", text: rean.length + (rean.length === 1 ? " lucrare are" : " lucrări au") + " diferența peste limită și așteaptă reanalizarea." }) : null,
      bordMin,
      !l.length ? h("p", { class: "mic", text: "Nu a fost încărcată încă nicio lucrare." }) : cadru));
  }

  // ----- Rezultate: decodificarea o aprobă conducerea; apoi lucrările se leagă de elevi -----
  async function tabRezultate(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: s, error } = await db.rpc("examen_decodificare_stare", { p_proba: p.id });
    if (error || !s) { umple(zonaTab); eroare(error, "Starea corectării nu a putut fi încărcată."); return; }
    if (!s.aprobata) {
      const poate = s.total > 0 && s.finale === s.total;
      const nesec = p.secretizate === false;
      const aproba = p.conducere ? h("button", { class: "btn", type: "button", text: nesec ? "Aprobă rezultatele" : "Aprobă decodificarea", disabled: !poate, onclick: async () => {
        if (!(await confirma(nesec ? "Aprobi rezultatele?" : "Aprobi decodificarea?", nesec ? "Rezultatele elevilor devin vizibile, iar punctajele nu se mai pot modifica. Acțiunea nu se poate anula." : "Se deschide legarea numerelor lucrărilor de elevi (după colțurile desigilate), iar punctajele nu se mai pot modifica. Acțiunea nu se poate anula.", "Aprobă"))) return;
        const { error: e } = await db.rpc("examen_decodificare_aproba", { p_proba: p.id });
        if (e) { eroare(e, "Decodificarea nu a putut fi aprobată."); return; }
        tabRezultate(p, zonaTab);
      } }) : null;
      umple(zonaTab, h("div", { class: "card bd-card" }, h("p", { class: "bd-stare", text: s.finale + " din " + s.total + (s.total === 1 ? " lucrare are" : " lucrări au") + " nota finală." }),
        h("p", { class: "mic", text: p.conducere ? (nesec ? "Poți aproba rezultatele doar când toate lucrările încărcate au nota finală." : "Poți aproba decodificarea doar când toate lucrările încărcate au nota finală.") : (nesec ? "Rezultatele se văd după ce conducerea le aprobă." : "Numele elevilor se văd după ce conducerea aprobă decodificarea și leagă lucrările de elevi.") }), aproba));
      return;
    }
    const zonaLegare = h("div", null), zonaRez = h("div", null);
    umple(zonaTab, zonaLegare, zonaRez);
    const rezultate = async () => {
      const { data: l, error: e2 } = await db.rpc("examen_rezultate_lista", { p_proba: p.id });
      if (e2) { umple(zonaRez); eroare(e2, "Rezultatele nu au putut fi încărcate."); return; }
      const r = l || [];
      // Sortarea listei (și a Excel-ului / tipăririi, care citesc aceeași listă)
      let sortare = "nume";
      const notaDe = (x) => (x.stare === "incarcat" && x.nota_finala !== null ? Number(x.nota_finala) : null);
      const dupaNume = (a, b) => ro(a.nume || "", b.nume || "");
      const dupaNota = (d) => (a, b) => { const x = notaDe(a), y = notaDe(b); if (x === null || y === null) return x === y ? dupaNume(a, b) : (x === null ? 1 : -1); return (x - y) * d || dupaNume(a, b); };
      const nrDe = (x) => (Number(x.nr_lucrare) > 0 ? Number(x.nr_lucrare) : 1e9);
      const aplicaSortarea = () => r.sort(sortare === "nota-desc" ? dupaNota(-1) : sortare === "nota-asc" ? dupaNota(1) : sortare === "clasa" ? (a, b) => ro(a.clasa || "", b.clasa || "") || dupaNume(a, b) : sortare === "nr" ? (a, b) => nrDe(a) - nrDe(b) || dupaNume(a, b) : dupaNume);
      const text = (x) => x.stare === "incarcat" ? (x.nota_finala === null ? "Fără notă finală" : nz(x.nota_finala)) : (p.secretizate === false ? "Fără lucrare încărcată" : "Fără lucrare legată");
      const excel = async () => {
        let X;
        try { X = await incarcaXlsx(); } catch (_) { eroare(null, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
        const wb = X.utils.book_new();
        const ws = X.utils.aoa_to_sheet([["Nr.", "Elev", "Clasa", "Număr lucrare", "Cod", "Nota finală"]].concat(r.map((x, i) => [i + 1, x.nume, x.clasa, x.nr_lucrare || "", x.cod || "", x.stare === "incarcat" ? (x.nota_finala === null ? "" : Number(x.nota_finala)) : (p.secretizate === false ? "Fără lucrare încărcată" : "Fără lucrare legată")])));
        ws["!cols"] = [{ wch: 5 }, { wch: 32 }, { wch: 8 }, { wch: 14 }, { wch: 8 }, { wch: 20 }];
        X.utils.book_append_sheet(wb, ws, "Rezultate");
        X.writeFile(wb, "rezultate-" + (tip === "en" ? "evaluarea-nationala" : "bacalaureat") + ".xlsx");
      };
      const deseneaza = () => { aplicaSortarea(); umple(zonaRez, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Rezultate · " + r.length + (r.length === 1 ? " elev" : " elevi") }),
        h("select", { class: "ex-sortare", "aria-label": "Sortează rezultatele", onchange: (ev) => { sortare = ev.target.value; deseneaza(); } },
          [["nume", "Sortare: nume"], ["nota-desc", "Sortare: nota finală, mare → mică"], ["nota-asc", "Sortare: nota finală, mică → mare"], ["clasa", "Sortare: clasă"], ["nr", "Sortare: număr lucrare"]].map(([v, t]) => h("option", { value: v, text: t, selected: v === sortare }))),
        p.conducere ? h("button", { class: "btn mic", type: "button", text: "Borderou final", onclick: () => deschideBorderouFinal(p, eroare) }) : null,
        h("button", { class: "btn neutru mic", type: "button", text: "Descarcă în Excel", onclick: excel }),
        h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => tipareste("<h2>" + esc(p.titlu) + "</h2><p>" + esc(fmtData(p.data_proba) + " · clasa " + p.clasa + " · " + p.disciplina) + "</p><table><tr><th>Nr.</th><th>Elev</th><th>Clasa</th><th>Nr. lucrare</th><th>Cod</th><th>Nota finală</th></tr>" +
          r.map((x, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(x.nume) + "</td><td>" + esc(x.clasa) + "</td><td>" + esc(x.nr_lucrare || "") + "</td><td>" + esc(x.cod || "") + "</td><td>" + esc(text(x)) + "</td></tr>").join("") + "</table>") })),
        h("div", { class: "bd-tab" }, r.map((x, i) => h("div", { class: "bd-tr" }, h("span", { class: "mic", text: String(i + 1) }), h("span", { text: x.nume }), h("span", { class: "mic", text: x.clasa }), h("span", { class: "mic", text: x.nr_lucrare ? "nr. " + x.nr_lucrare : "" }), h("b", { text: text(x) })))))); };
      deseneaza();
    };
    if (!p.conducere || p.secretizate === false) { rezultate(); return; }
    // ---- legarea numerelor de elevi (conducere) ----
    const [lg, el, se] = await Promise.all([db.rpc("examen_legare_lista", { p_proba: p.id }), db.rpc("examen_elevi_nivel", { p_tip: tip }), db.rpc("examen_sali_elevi", { p_proba: p.id })]);
    const salaElev = new Map(((se && se.data) || []).map((e) => [e.elev_id, e]));
    if (lg.error || el.error) { eroare(lg.error || el.error, "Lista pentru decodificare nu a putut fi încărcată."); return; }
    const lucrari = lg.data || [];
    const elevi = (el.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const leg = new Map(lucrari.map((x) => [x.nr_lucrare, x.elev_id || ""]));
    const numeElev = (id) => { const e = elevi.find((x) => x.id === id); return e ? e.nume + " · " + e.clasa : ""; };
    const mesajLeg = h("p", { class: "mic bd-salvat", "aria-live": "polite" });
    const desenLegare = () => {
      const folosit = new Set([...leg.values()].filter(Boolean));
      const nelegate = [...leg.values()].filter((v) => !v).length;
      umple(zonaLegare, h("div", { class: "card bd-card" },
        h("div", { class: "bd-cap" }, h("b", { text: "Legarea lucrărilor de elevi" }), h("span", { class: "mic", text: nelegate ? nelegate + " nelegate din " + lucrari.length : "Toate cele " + lucrari.length + " lucrări sunt legate" })),
        h("p", { class: "mic", text: "Desigilează colțul fiecărei lucrări și alege elevul pentru numărul ei, sau completează un fișier Excel. Cele două variante pot fi combinate." }),
        h("div", { class: "rand-btn" }, h("button", { class: "btn sec mic", type: "button", onclick: () => sablonLegare(lucrari, elevi) }, "Descarcă lista în Excel"), h("button", { class: "btn sec mic", type: "button", onclick: () => importaLegare(p, lucrari, elevi, async (leg2) => { leg2.forEach((v, k) => leg.set(k, v)); desenLegare(); rezultate(); }) }, "Importă din Excel")),
        mesajLeg,
        h("div", { class: "bd-tab" }, lucrari.map((x) => {
          const disponibili = elevi.filter((e) => !folosit.has(e.id) || leg.get(x.nr_lucrare) === e.id);
          const opt = (e) => h("option", { value: e.id, text: e.nume + " · " + e.clasa, selected: leg.get(x.nr_lucrare) === e.id });
          const gol = h("option", { value: "", text: "— alege elevul —" });
          const inSala = x.sala_id ? disponibili.filter((e) => { const z = salaElev.get(e.id); return z && z.sala_id === x.sala_id && (!z.absent || leg.get(x.nr_lucrare) === e.id); }) : [];
          const sel = h("select", { class: "bd-sel", "aria-label": "Elevul lucrării nr. " + x.nr_lucrare },
            x.sala_id ? [gol, h("optgroup", { label: "Elevii din " + x.sala }, inSala.map(opt)), h("optgroup", { label: "Alți elevi" }, disponibili.filter((e) => !inSala.includes(e)).map(opt))] : [gol].concat(disponibili.map(opt)));
          sel.addEventListener("change", async () => {
            mesajLeg.textContent = "";
            const { error: e3 } = await db.rpc("examen_legare_seteaza", { p_proba: p.id, p_legaturi: [{ nr: x.nr_lucrare, elev: sel.value || null }] });
            if (e3) { eroare(e3, "Legarea nu a putut fi salvată."); sel.value = leg.get(x.nr_lucrare) || ""; return; }
            leg.set(x.nr_lucrare, sel.value); mesajLeg.textContent = "Salvat"; desenLegare(); rezultate();
          });
          return h("div", { class: "bd-tr bd-tl" }, h("b", { text: "nr. " + x.nr_lucrare }), h("span", { class: "mic", text: "cod " + x.cod + (x.sala ? " · " + x.sala : "") }), h("span", { class: "mic", text: nz(x.nota_finala) }), sel);
        }))));
    };
    desenLegare(); rezultate();
  }
  async function sablonLegare(lucrari, elevi) {
    let X;
    try { X = await incarcaXlsx(); } catch (_) { eroare(null, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
    const wb = X.utils.book_new();
    const ws = X.utils.aoa_to_sheet([["Număr lucrare", "Sala", "Clasa", "Nume", "Prenume"]].concat(lucrari.map((x) => [x.nr_lucrare, x.sala || "", "", "", ""])));
    ws["!cols"] = [{ wch: 16 }, { wch: 14 }, { wch: 10 }, { wch: 28 }, { wch: 28 }];
    X.utils.book_append_sheet(wb, ws, "Lucrări");
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Cum completezi"], ["1. Numerele lucrărilor (și sala în care au fost încărcate) sunt deja scrise. La fiecare completează clasa, numele și prenumele elevului (din colțul desigilat)."], ["2. Clasa, numele și prenumele trebuie să fie ca în lista elevilor din platformă."], ["3. Nu șterge rândul cu titlurile și nu schimba numerele lucrărilor."], ["4. Rândurile lăsate goale se ignoră."]]), "Instrucțiuni");
    X.writeFile(wb, "decodificare-" + (tip === "en" ? "evaluarea-nationala" : "bacalaureat") + ".xlsx");
  }
  function importaLegare(p, lucrari, elevi, dupa) {
    const fisier = h("input", { type: "file", accept: ".xlsx,.xls,.csv", "aria-label": "Fișierul Excel completat" });
    const rezumat = h("div", { class: "ex-rez" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Leagă lucrările", disabled: true });
    let legaturi = null;
    const norm = (t) => fara(t).replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean).sort().join(" ");
    const cheieClasa = (c) => fara(c).replace(/\s+/g, "");
    fisier.addEventListener("change", async () => {
      legaturi = null; ok.disabled = true; umple(rezumat); arataMesaj(er, "");
      const f = fisier.files && fisier.files[0];
      if (!f) return;
      let X;
      try { X = await incarcaXlsx(); } catch (_) { arataMesaj(er, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
      let rows, r0 = 0;
      try {
        const wb = X.read(await f.arrayBuffer(), { type: "array" });
        const foaie = wb.Sheets[wb.SheetNames.find((n) => fara(n) === "lucrari") || wb.SheetNames[0]];
        r0 = foaie["!ref"] ? X.utils.decode_range(foaie["!ref"]).s.r : 0;
        rows = X.utils.sheet_to_json(foaie, { header: 1, defval: "", blankrows: true });
      } catch (_) { arataMesaj(er, "Fișierul nu a putut fi citit. Folosește lista descărcată din platformă."); return; }
      const hi = rows.findIndex((r) => r.some((c) => fara(c) === "numar lucrare") && r.some((c) => fara(c) === "nume"));
      if (hi < 0) { arataMesaj(er, "Nu găsesc rândul cu titlurile Număr lucrare, Clasa, Nume, Prenume. Folosește lista descărcată din platformă."); return; }
      const cap = rows[hi].map(fara), inr = cap.indexOf("numar lucrare"), ic = cap.indexOf("clasa"), inu = cap.indexOf("nume"), ip = cap.indexOf("prenume");
      const fz = (n) => (/^[0-9]+$/.test(n) ? n.replace(/^0+(?=.)/, "") : n);
      const existente = new Map(lucrari.map((x) => [fz(String(x.nr_lucrare).toUpperCase()), x.nr_lucrare]));
      const folosit = new Map(), erori = [], rez = new Map();
      const val = (r, i) => (i >= 0 && r[i] !== undefined ? String(r[i]).trim() : "");
      rows.slice(hi + 1).forEach((r, i) => {
        const rand = r0 + hi + i + 2;
        let nr = val(r, inr).replace(/\s+/g, "").toUpperCase();
        const cl = val(r, ic), nm = val(r, inu), pr = val(r, ip);
        if (!nm && !pr) return;
        nr = fz(nr);
        if (!existente.has(nr)) { erori.push("Rândul " + rand + ": nu există lucrarea cu numărul „" + (nr || "gol") + "”."); return; }
        nr = existente.get(nr);
        const cheie = norm(nm + " " + pr);
        const gasiti = elevi.filter((e) => (!cl || cheieClasa(e.clasa) === cheieClasa(cl)) && norm(e.nume) === cheie);
        if (gasiti.length !== 1) { erori.push("Rândul " + rand + ": " + (gasiti.length ? "mai mulți elevi se potrivesc cu „" + (nm + " " + pr).trim() + "”; completează clasa." : "nu găsesc elevul „" + (nm + " " + pr).trim() + "”" + (cl ? " în clasa " + cl : "") + ".")); return; }
        const id = gasiti[0].id;
        if (folosit.has(id)) { erori.push("Rândul " + rand + ": elevul „" + gasiti[0].nume + "” apare și la lucrarea " + folosit.get(id) + "."); return; }
        if (rez.has(nr)) { erori.push("Rândul " + rand + ": lucrarea " + nr + " apare de două ori."); return; }
        folosit.set(id, nr); rez.set(nr, id);
      });
      if (erori.length) {
        umple(rezumat, h("div", { class: "ex-atentie" }, h("b", { text: "Corectează fișierul și alege-l din nou:" }), erori.slice(0, 8).map((t) => h("div", { text: t })), erori.length > 8 ? h("div", { text: "… și încă " + (erori.length - 8) + "." }) : null));
        return;
      }
      if (!rez.size) { arataMesaj(er, "Nu am găsit niciun elev completat în fișier."); return; }
      legaturi = rez;
      umple(rezumat, h("p", { class: "ex-ok", text: rez.size + (rez.size === 1 ? " lucrare va fi legată" : " lucrări vor fi legate") + " de elevi." }));
      ok.disabled = false;
    });
    ok.addEventListener("click", async () => {
      if (!legaturi) return;
      ok.disabled = true;
      const { error: e } = await db.rpc("examen_legare_seteaza", { p_proba: p.id, p_legaturi: [...legaturi].map(([nr, elev]) => ({ nr, elev })) });
      if (e) { ok.disabled = false; arataMesaj(er, e.message || "Legarea nu a putut fi salvată."); return; }
      inchideFereastra(); dupa(legaturi); mesajOk(legaturi.size + (legaturi.size === 1 ? " lucrare legată." : " lucrări legate."));
    });
    fereastra("Importă decodificarea din Excel", h("div", null, er, h("p", { class: "mic", text: "Descarcă lista cu numerele lucrărilor, completează clasa, numele și prenumele elevilor (din colțurile desigilate) și alege fișierul aici." }),
      camp("Fișierul Excel completat", fisier), rezumat, h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // ----- Săli (conducere): sălile probei, asistenții din fiecare și repartizarea elevilor -----
  async function tabSali(p, zonaTab, mod) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const [sl, el, an] = await Promise.all([db.rpc("examen_sali_lista", { p_proba: p.id }), db.rpc("examen_sali_elevi", { p_proba: p.id }), db.rpc("examen_angajati_lista")]);
    const e0 = sl.error || el.error || an.error;
    if (e0) { umple(zonaTab); eroare(e0, "Sălile nu au putut fi încărcate."); return; }
    const sali = sl.data || [];
    const elevi = (el.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const angajati = (an.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const desf = mod === "desfasurare";
    const reface = () => tabSali(p, zonaTab, mod);
    const info = h("p", { class: "bd-stare" });
    const zonaSali = h("div", null), zonaLista = h("div", null);
    const nrIn = (id) => elevi.filter((e) => e.sala_id === id).length;
    const norepartizati = () => elevi.filter((e) => !e.sala_id).length;

    function deseneazaSali() {
      umple(zonaSali, h("div", { class: "card bd-card" },
        h("div", { class: "bd-cap" }, h("b", { text: "Sălile probei" }), h("button", { class: "btn mic", type: "button", onclick: () => salaForm(null) }, svgIcon("plus", 16), "Adaugă o sală")),
        !sali.length ? h("p", { class: "mic", text: "Nu ai adăugat nicio sală. Adaugă sălile în care se desfășoară proba și alege asistenții din fiecare. Un asistent poate fi într-o singură sală. Dacă proba se ține într-o singură sală, poți lăsa această filă goală." })
          : sali.map((s) => {
            const n = nrIn(s.id), abs = elevi.filter((e) => e.sala_id === s.id && e.absent).length;
            return h("div", { class: "ex-sala" },
              h("b", { text: s.nume }),
              h("span", { class: "mic", text: s.asistenti_nume.length ? "Asistenți: " + s.asistenti_nume.join(", ") : "Fără asistenți: adaugă cel puțin unul" }),
              h("span", { class: "mic", text: n + (n === 1 ? " elev" : " elevi") + (s.locuri ? " din " + s.locuri + " locuri" : "") + (abs ? " · " + abs + (abs === 1 ? " absent" : " absenți") : "") + " · " + s.nr_incarcate + (s.nr_incarcate === 1 ? " lucrare încărcată" : " lucrări încărcate") }),
              s.locuri && n > s.locuri ? h("span", { class: "ex-atentie", text: "Sunt mai mulți elevi decât locuri." }) : null,
              h("div", { class: "ex-act" }, h("button", { class: "btn neutru mic", type: "button", onclick: () => salaForm(s) }, "Modifică"),
                h("button", { class: "btn neutru mic", type: "button", onclick: () => stergeSala(s) }, "Șterge")));
          })));
    }
    async function stergeSala(s) {
      if (!(await confirma("Ștergi sala?", "„" + s.nume + "” dispare, iar elevii repartizați în ea rămân fără sală. Asistenții ei nu mai pot încărca lucrări la această probă până îi adaugi la o altă sală.", "Șterge", true))) return;
      const { error: e } = await db.rpc("examen_sala_sterge", { p_sala: s.id });
      if (e) { eroare(e, "Sala nu a putut fi ștearsă."); return; }
      reface();
    }
    function salaForm(s) {
      const nume = h("input", { type: "text", maxLength: 60, value: s ? s.nume : "Sala " + (sali.length + 1), "aria-label": "Numele sălii" });
      const locuri = h("input", { type: "number", min: 1, max: 200, inputmode: "numeric", value: s && s.locuri ? String(s.locuri) : "", placeholder: "Opțional", "aria-label": "Numărul de locuri" });
      const alte = new Set(sali.filter((x) => !s || x.id !== s.id).flatMap((x) => x.asistenti));
      const asist = alegeAsistenti(angajati.filter((a) => !alte.has(a.id)), s ? s.asistenti : []);
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: s ? "Salvează" : "Adaugă sala" });
      ok.addEventListener("click", async () => {
        if (!nume.value.trim()) { arataMesaj(er, "Scrie numele sălii."); return; }
        ok.disabled = true;
        const { error: e } = await db.rpc("examen_sala_salveaza", { p_proba: p.id, p_sala: s ? s.id : null, p_nume: nume.value, p_locuri: locuri.value ? parseInt(locuri.value, 10) : null, p_asistenti: asist.alesi() });
        ok.disabled = false;
        if (e) { arataMesaj(er, e.message || "Sala nu a putut fi salvată."); return; }
        inchideFereastra(); reface();
      });
      fereastra(s ? "Modifică sala" : "Adaugă o sală", h("div", null, er, camp("Numele sălii", nume, "De exemplu „Sala 1” sau „Laboratorul de informatică”."), camp("Numărul de locuri", locuri, "Se folosește la repartizarea automată. Poți lăsa gol."),
        camp("Profesori asistenți din această sală", asist.el, "Apar doar profesorii care nu sunt deja într-o altă sală a probei. Cei aleși pot încărca lucrări doar din sala lor și văd doar elevii ei."),
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }

    // ---- repartizarea elevilor ----
    const clase = [...new Set(elevi.map((e) => e.clasa))].sort(ro);
    const fClasa = h("select", { "aria-label": "Arată elevii clasei" }, [h("option", { value: "", text: "Toate clasele" })].concat(clase.map((c) => h("option", { value: c, text: c }))));
    const fDoar = h("input", { type: "checkbox" });
    const actualizeazaInfo = () => { const n = norepartizati(); const na = elevi.filter((e) => e.absent).length; info.textContent = (elevi.length - n) + " din " + elevi.length + " elevi sunt repartizați" + (n ? " · " + n + " fără sală" : " · toți au sală") + " · " + na + (na === 1 ? " absent" : " absenți"); };
    function deseneazaLista() {
      const v = elevi.filter((e) => (!fClasa.value || e.clasa === fClasa.value) && (!fDoar.checked || (desf ? e.absent : !e.sala_id)));
      umple(zonaLista, v.length ? h("div", { class: "bd-tab" }, v.map((e, i) => {
        const sel = h("select", { class: "bd-sel", "aria-label": "Sala elevului " + e.nume }, [h("option", { value: "", text: "— fără sală —" })].concat(sali.map((s) => h("option", { value: s.id, text: s.nume, selected: s.id === e.sala_id }))));
        sel.addEventListener("change", async () => {
          const { error: ee } = await db.rpc("examen_sala_repartizeaza", { p_proba: p.id, p_alocari: [{ elev: e.elev_id, sala: sel.value || null }] });
          if (ee) { eroare(ee, "Repartizarea nu a putut fi salvată."); sel.value = e.sala_id || ""; return; }
          if (e.sala_id && e.sala_id !== (sel.value || null)) e.absent = false;
          e.sala_id = sel.value || null; actualizeazaInfo(); deseneazaSali();
        });
        const abs = h("input", { type: "checkbox", checked: !!e.absent, "aria-label": "Absent: " + e.nume });
        abs.addEventListener("change", async () => {
          const { error: ea } = await db.rpc("examen_absent_seteaza", { p_proba: p.id, p_elev: e.elev_id, p_absent: abs.checked });
          if (ea) { abs.checked = !abs.checked; eroare(ea, "Absența nu a putut fi salvată."); return; }
          e.absent = abs.checked; actualizeazaInfo(); deseneazaSali(); deseneazaLista();
        });
        return desf
          ? h("div", { class: "ex-rep ex-rep-abs" }, h("span", { class: "mic", text: String(i + 1) }), h("span", { class: e.absent ? "ex-bar" : "", text: e.nume }), h("span", { class: "mic", text: e.clasa }), h("span", { class: "mic", text: (sali.find((x) => x.id === e.sala_id) || {}).nume || "fără sală" }), h("label", { class: "ex-bif" }, abs, h("span", { text: "Absent" })))
          : h("div", { class: "ex-rep" }, h("span", { class: "mic", text: String(i + 1) }), h("span", { text: e.nume }), h("span", { class: "mic", text: e.clasa }), sel);
      })) : h("p", { class: "mic", text: elevi.length ? "Niciun elev de arătat cu filtrul ales." : "Lista elevilor este goală. Completeaz-o mai întâi în fila Elevii." }));
    }
    fClasa.addEventListener("change", deseneazaLista); fDoar.addEventListener("change", deseneazaLista);

    function auto() {
      const ordine = h("select", null, h("option", { value: "alfa", text: "Alfabetic, toate clasele amestecate" }), h("option", { value: "clasa", text: "Pe clase (elevii aceleiași clase împreună)" }));
      const doar = h("select", null, h("option", { value: "nerep", text: "Doar elevii încă nerepartizați" }), h("option", { value: "toti", text: "Toți elevii (refac repartizarea de la zero)" }));
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Repartizează" });
      ok.addEventListener("click", async () => {
        const toti = doar.value === "toti";
        const cand = elevi.filter((e) => toti || !e.sala_id).sort((a, b) => ordine.value === "clasa" ? (ro(a.clasa, b.clasa) || ro(a.nume, b.nume)) : ro(a.nume, b.nume));
        if (!cand.length) { arataMesaj(er, "Nu există elevi de repartizat."); return; }
        const ocupat = new Map(sali.map((s) => [s.id, toti ? 0 : nrIn(s.id)]));
        const total = cand.length + [...ocupat.values()].reduce((x, y) => x + y, 0);
        const parte = Math.ceil(total / sali.length);
        const liber = sali.map((s) => ({ s, loc: Math.max(0, (s.locuri || parte) - ocupat.get(s.id)) }));
        const locuriLibere = liber.reduce((x, y) => x + y.loc, 0);
        if (locuriLibere < cand.length) { arataMesaj(er, "Locurile nu ajung: ai " + cand.length + " elevi de repartizat și doar " + locuriLibere + " locuri libere. Mărește numărul de locuri la săli."); return; }
        const alocari = []; let k = 0;
        for (const { s, loc } of liber) for (let i = 0; i < loc && k < cand.length; i++) alocari.push({ elev: cand[k++].elev_id, sala: s.id });
        ok.disabled = true;
        const { error: e } = await db.rpc("examen_sala_repartizeaza", { p_proba: p.id, p_alocari: alocari });
        ok.disabled = false;
        if (e) { arataMesaj(er, e.message || "Repartizarea nu a putut fi salvată."); return; }
        inchideFereastra(); reface(); setTimeout(() => mesajOk(alocari.length + (alocari.length === 1 ? " elev repartizat." : " elevi repartizați.")), 50);
      });
      fereastra("Repartizează automat elevii", h("div", null, er, h("p", { class: "mic", text: "Elevii se pun pe rând în săli, în ordinea sălilor, până se umple fiecare. Sălile fără număr de locuri primesc părți egale. Poți corecta apoi manual, elev cu elev." }),
        camp("Ordinea elevilor", ordine), camp("Pe cine repartizez", doar), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }
    const tipar = () => {
      const bucati = sali.map((s) => {
        const v = elevi.filter((e) => e.sala_id === s.id);
        return "<div style=\"page-break-after:always\"><h2>" + esc(p.titlu) + "</h2><p><b>" + esc(s.nume) + "</b> · " + esc(fmtData(p.data_proba) + " · " + p.disciplina) + "</p><p>Profesori asistenți: " + esc(s.asistenti_nume.join(", ") || "—") + "</p><table><tr><th>Nr.</th><th>Elev</th><th>Clasa</th><th>Semnătură</th></tr>" +
          v.map((e, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(e.nume) + "</td><td>" + esc(e.clasa) + "</td><td style=\"width:30%\"></td></tr>").join("") + "</table></div>";
      });
      const fara = elevi.filter((e) => !e.sala_id);
      if (fara.length) bucati.push("<div><h2>Elevi fără sală</h2><table><tr><th>Nr.</th><th>Elev</th><th>Clasa</th></tr>" + fara.map((e, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(e.nume) + "</td><td>" + esc(e.clasa) + "</td></tr>").join("") + "</table></div>");
      tipareste(bucati.join(""));
    };
    async function excel() {
      let X;
      try { X = await incarcaXlsx(); } catch (_) { eroare(null, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
      const wb = X.utils.book_new();
      const ws = X.utils.aoa_to_sheet([["Clasa", "Nume", "Sala"]].concat(elevi.map((e) => [e.clasa, e.nume, e.sala_id ? (sali.find((s) => s.id === e.sala_id) || {}).nume || "" : ""])));
      ws["!cols"] = [{ wch: 10 }, { wch: 34 }, { wch: 24 }];
      X.utils.book_append_sheet(wb, ws, "Elevi");
      X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Cum completezi"], ["1. În foaia „Elevi” scrie, în coloana Sala, numele sălii fiecărui elev, exact ca în lista de mai jos."], ["2. Nu schimba clasa și numele elevilor și nu șterge rândul cu titlurile."], ["3. Rândurile cu Sala goală nu se modifică (elevul rămâne unde este acum)."], ["4. Salvează fișierul și alege-l în platformă la „Importă din Excel”."], [""], ["Sălile probei"]].concat(sali.length ? sali.map((s) => [s.nume]) : [["(nu ai adăugat încă nicio sală)"]])), "Instrucțiuni");
      X.writeFile(wb, "repartizare-sali-" + (tip === "en" ? "evaluarea-nationala" : "bacalaureat") + ".xlsx");
    }
    function importa() {
      const fisier = h("input", { type: "file", accept: ".xlsx,.xls,.csv", "aria-label": "Fișierul Excel completat" });
      const rezumat = h("div", { class: "ex-rez" });
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Repartizează elevii", disabled: true });
      let alocari = null;
      const normN = (t) => fara(t).replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean).sort().join(" ");
      const cheieClasa = (c) => fara(c).replace(/\s+/g, "");
      const cheieSala = (t) => fara(t).replace(/\s+/g, " ");
      fisier.addEventListener("change", async () => {
        alocari = null; ok.disabled = true; umple(rezumat); arataMesaj(er, "");
        const f = fisier.files && fisier.files[0];
        if (!f) return;
        if (!sali.length) { arataMesaj(er, "Adaugă mai întâi sălile probei."); return; }
        let X;
        try { X = await incarcaXlsx(); } catch (_) { arataMesaj(er, "Biblioteca Excel nu a putut fi încărcată. Verifică conexiunea."); return; }
        let rows, r0 = 0;
        try {
          const wb = X.read(await f.arrayBuffer(), { type: "array" });
          const foaie = wb.Sheets[wb.SheetNames.find((n) => fara(n) === "elevi") || wb.SheetNames[0]];
          r0 = foaie["!ref"] ? X.utils.decode_range(foaie["!ref"]).s.r : 0;
          rows = X.utils.sheet_to_json(foaie, { header: 1, defval: "", blankrows: true });
        } catch (_) { arataMesaj(er, "Fișierul nu a putut fi citit. Folosește lista descărcată din platformă."); return; }
        const hi = rows.findIndex((r) => r.some((c) => fara(c) === "sala") && r.some((c) => fara(c) === "nume"));
        if (hi < 0) { arataMesaj(er, "Nu găsesc rândul cu titlurile Clasa, Nume, Sala. Folosește lista descărcată din platformă."); return; }
        const cap = rows[hi].map(fara), ic = cap.indexOf("clasa"), inu = cap.indexOf("nume"), ip = cap.indexOf("prenume"), isa = cap.indexOf("sala");
        const val = (r, i) => (i >= 0 && r[i] !== undefined ? String(r[i]).trim() : "");
        const dupaSala = new Map(sali.map((s) => [cheieSala(s.nume), s]));
        const folosit = new Set(), erori = [], rez = [];
        rows.slice(hi + 1).forEach((r, i) => {
          const rand = r0 + hi + i + 2;
          const cl = val(r, ic), nm = val(r, inu), pr = val(r, ip), sa = val(r, isa);
          if (!nm && !pr) return;
          if (!sa) return;
          const cheie = normN(nm + " " + pr);
          const gasiti = elevi.filter((e) => (!cl || cheieClasa(e.clasa) === cheieClasa(cl)) && normN(e.nume) === cheie);
          if (gasiti.length !== 1) { erori.push("Rândul " + rand + ": " + (gasiti.length ? "mai mulți elevi se potrivesc cu „" + (nm + " " + pr).trim() + "”; completează clasa." : "nu găsesc elevul „" + (nm + " " + pr).trim() + "”" + (cl ? " în clasa " + cl : "") + ".")); return; }
          const sala = dupaSala.get(cheieSala(sa));
          if (!sala) { erori.push("Rândul " + rand + ": sala „" + sa + "” nu există la această probă."); return; }
          if (folosit.has(gasiti[0].elev_id)) { erori.push("Rândul " + rand + ": elevul „" + gasiti[0].nume + "” apare de două ori."); return; }
          folosit.add(gasiti[0].elev_id); rez.push({ elev: gasiti[0].elev_id, sala: sala.id });
        });
        if (erori.length) {
          umple(rezumat, h("div", { class: "ex-atentie" }, h("b", { text: "Corectează fișierul și alege-l din nou:" }), erori.slice(0, 8).map((t) => h("div", { text: t })), erori.length > 8 ? h("div", { text: "… și încă " + (erori.length - 8) + "." }) : null),
            h("p", { class: "mic", text: "Săli valide: " + sali.map((s) => s.nume).join(", ") + "." }));
          return;
        }
        if (!rez.length) { arataMesaj(er, "Nu am găsit niciun elev cu sala completată."); return; }
        alocari = rez;
        umple(rezumat, h("p", { class: "ex-ok", text: rez.length + (rez.length === 1 ? " elev va fi repartizat" : " elevi vor fi repartizați") + "." }));
        ok.disabled = false;
      });
      ok.addEventListener("click", async () => {
        if (!alocari) return;
        ok.disabled = true;
        const { error: e } = await db.rpc("examen_sala_repartizeaza", { p_proba: p.id, p_alocari: alocari });
        if (e) { ok.disabled = false; arataMesaj(er, e.message || "Repartizarea nu a putut fi salvată."); return; }
        const n = alocari.length; inchideFereastra(); reface(); setTimeout(() => mesajOk(n + (n === 1 ? " elev repartizat." : " elevi repartizați.")), 50);
      });
      fereastra("Importă repartizarea din Excel", h("div", null, er, h("p", { class: "mic", text: "Descarcă lista, completează coloana Sala și alege fișierul aici. Rândurile cu Sala goală nu se modifică." }),
        camp("Fișierul Excel completat", fisier), rezumat, h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }

    // Scanarea lucrărilor: responsabil, asistent scanner pe sală, încheierea scanării și acordurile.
    const zonaScanare = h("div", null);
    async function incarcaScanare() {
      if (p.secretizate === false) { umple(zonaScanare); return; }
      const { data: d, error: eS } = await db.rpc("examen_scanare_setari", { p_proba: p.id });
      if (eS || !d) { umple(zonaScanare); return; }
      const act = async (rpc, args, ok) => { const { error: e } = await db.rpc(rpc, args); if (e) { eroare(e, "Nu s-a putut salva."); return; } if (ok) mesajOk(ok); incarcaScanare(); };
      const inchisa = !!d.inchisa_la;
      const selResp = h("select", { "aria-label": "Responsabil scanare lucrări" }, [h("option", { value: "", text: "— niciunul —" })].concat(angajati.map((a) => h("option", { value: a.id, text: a.nume }))));
      selResp.value = d.responsabil_id || "";
      selResp.addEventListener("change", () => act("examen_scanare_responsabil_seteaza", { p_proba: p.id, p_angajat: selResp.value || null }, "Responsabilul scanării a fost salvat."));
      const acord = (id, nume, are) => !inchisa || !id ? null : h("button", { class: "btn mic" + (are ? " neutru" : ""), type: "button", onclick: () => act("examen_scanare_acord", { p_proba: p.id, p_angajat: id, p_acord: !are }, are ? "Acordul a fost retras." : "Acordul a fost dat pentru " + nume + ".") }, are ? "Retrage acordul" : "Dă acord de vizualizare");
      const rand = (eticheta, ce, buton) => h("div", { class: "ex-scan-rand" }, h("span", { class: "ex-scan-t" }, h("b", { text: eticheta })), ce, buton);
      umple(zonaScanare, h("div", { class: "card bd-card" },
        h("div", { class: "bd-cap" }, h("b", { text: "Scanarea lucrărilor" }), h("span", { class: "chip" + (inchisa ? "" : " ok"), text: inchisa ? "Încheiată" : "Deschisă" })),
        h("p", { class: "mic", text: "Asistentul scanner al fiecărei săli încarcă lucrările sălii lui. Responsabilul scanării poate încărca din toate sălile și vede tot ce s-a încărcat. După ce încheiezi scanarea, scannerii și responsabilul nu mai văd lucrările și nu mai încarcă, decât cu acordul tău." }),
        rand("Responsabil scanare lucrări", selResp, d.responsabil_id ? acord(d.responsabil_id, d.responsabil_nume, d.responsabil_acord) : null),
        (d.sali || []).map((z) => {
          const sel = h("select", { "aria-label": "Asistent scanner " + z.nume }, [h("option", { value: "", text: z.asistenti.length ? "— niciun scanner —" : "— adaugă întâi asistenți —" })].concat(z.asistenti.map((a) => h("option", { value: a.id, text: a.nume }))));
          sel.value = z.scanner_id || "";
          sel.addEventListener("change", () => act("examen_sala_scanner_seteaza", { p_sala: z.id, p_scanner: sel.value || null }, "Asistentul scanner a fost salvat."));
          return rand(z.nume + " · asistent scanner", sel, z.scanner_id ? acord(z.scanner_id, z.scanner_nume, z.scanner_acord) : null);
        }),
        !(d.sali || []).length ? h("p", { class: "mic", text: "Adaugă întâi sălile, apoi alege scannerul fiecăreia." }) : null,
        h("div", { class: "rand-btn" }, h("button", { class: "btn" + (inchisa ? " neutru" : ""), type: "button", onclick: async () => {
          if (!inchisa && !(await confirma("Încheie scanarea?", "Asistenții scanner și responsabilul nu mai văd lucrările și nu mai încarcă, decât dacă le dai acord. Evaluatorii și tu nu sunteți afectați. O poți redeschide oricând.", "Încheie scanarea"))) return;
          act("examen_scanare_incheie", { p_proba: p.id, p_inchisa: !inchisa }, inchisa ? "Scanarea a fost redeschisă." : "Scanarea a fost încheiată.");
        } }, inchisa ? "Redeschide scanarea" : "Încheie scanarea"))));
    }
    if (desf) incarcaScanare();
    deseneazaSali(); actualizeazaInfo(); deseneazaLista();
    if (desf) {
      umple(zonaTab,
        h("p", { class: "mic", text: "În ziua probei: marchezi absenții și urmărești scanarea lucrărilor. Sălile și repartizarea elevilor se fac din Organizare, la fila Săli." }),
        zonaScanare,
        h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Prezența elevilor" }), fClasa),
          info,
          h("label", { class: "ex-bif" }, fDoar, h("span", { text: "Arată doar absenții" })), zonaLista));
      return;
    }
    umple(zonaTab,
      h("p", { class: "mic", text: "Adaugă sălile în care se desfășoară proba, alege asistenții din fiecare și repartizează elevii. Fiecare asistent vede doar elevii din sala lui și poate încărca lucrări doar din sala lui. Repartizarea poate fi schimbată oricând, chiar în ziua probei. Absenții se marchează în ziua probei, din Desfășurare." }),
      zonaSali,
      h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Repartizarea elevilor" }), fClasa),
        info,
        h("div", { class: "rand-btn" },
          h("button", { class: "btn sec mic", type: "button", disabled: !sali.length || !elevi.length, onclick: auto }, "Repartizează automat"),
          h("button", { class: "btn sec mic", type: "button", disabled: !elevi.length, onclick: excel }, "Descarcă lista în Excel"),
          h("button", { class: "btn sec mic", type: "button", disabled: !sali.length || !elevi.length, onclick: importa }, "Importă din Excel"),
          h("button", { class: "btn neutru mic", type: "button", disabled: !sali.length, onclick: tipar }, "Tipărește listele pe săli")),
        h("label", { class: "ex-bif" }, fDoar, h("span", { text: "Arată doar elevii fără sală" })), zonaLista));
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
    umple(zonaTab, h("p", { class: "mic", text: "Toți elevii clasei " + p.clasa + ", din toate clasele. Asistenții văd doar elevii din sala lor (îi repartizezi în fila Săli), nu lista completă. " + (p.secretizate === false ? "Lucrările se încarcă în dreptul fiecărui elev, din lista sălii lui." : "Lucrările se încarcă după numărul de pe foaie, iar numele se leagă de lucrări abia la final, la decodificare (fila Rezultate).") + " Când adaugi elevi, alege mai întâi clasa lor." }),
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
        l.map((x, i) => h("div", { class: "ev-elev" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n", text: x.nume }), h("span", { class: "ev-elev-cl", text: x.clasa || "" }),
          h("button", { class: "btn text mic", type: "button", onclick: () => redenumeste(x, incarca, clase) }, "Modifică"),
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
  function redenumeste(x, dupa, clase) {
    const inp = h("input", { type: "text", maxLength: 120, value: x.nume });
    const lista = (clase || []).includes(x.clasa) ? clase : [x.clasa].concat(clase || []);
    const sCl = h("select", { "aria-label": "Clasa elevului" }, lista.map((c) => h("option", { value: c, text: c, selected: c === x.clasa })));
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error: e } = await db.rpc("examen_elev_modifica", { p_id: x.id, p_nume: inp.value, p_clasa: sCl.value || null });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Modificarea nu a putut fi salvată."); return; }
      inchideFereastra(); dupa();
    });
    fereastra("Modifică elevul", h("div", null, er, camp("Nume și prenume", inp), camp("Clasa", sCl), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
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
  // ----- Comisia: decizia de numire și membrii cu funcțiile lor (administrează directorul sau administratorul) -----
  const FUNCTII = ["Președinte", "Vicepreședinte", "Membru", "Membru responsabil cu supravegherea audio-video", "Persoană de contact", "Secretar", "Asistent sală", "Asistent sală responsabil cu scanarea", "Asistent scanare"];
  const normFct = (t) => String(t || "").toLowerCase().replace(/\s*\((primul|al doilea)\)\s*$/, "").trim();
  // Bife pentru funcțiile din comisie; funcțiile pe care persoana le are deja nu se mai oferă.
  function alegeFunctii(avute, sali) {
    const aveam = new Set((avute || []).map(normFct));
    const alese = new Set();
    // „Asistent scanare” are efect real: persoana devine scannerul unei săli, deci se alege sala.
    const selSala = h("select", { "aria-label": "Sala în care scanează" }, h("option", { value: "", text: "— alege sala —" }), (sali || []).map((z) => h("option", { value: z.id, text: z.nume })));
    const campSala = h("div", { class: "ex-scan-sala", style: "display:none" }, h("p", { class: "mic", text: (sali || []).length ? "Sala în care scanează lucrările. Încarcă doar lucrările acestei săli; dacă nu e asistent în ea, este adăugat." : "Adaugă întâi sălile probei (fila Săli), apoi alege sala scannerului." }), selSala);
    const arataSala = () => { campSala.style.display = [...alese].some((x) => normFct(x) === "asistent scanare") ? "" : "none"; };
    const rest = FUNCTII.filter((x) => !aveam.has(normFct(x)));
    const altele = h("input", { type: "text", maxLength: 60, placeholder: "Altă funcție (opțional)", "aria-label": "Altă funcție" });
    const el = h("div", null, h("div", { class: "ex-asist ex-functii" }, rest.map((x) => {
      const c = h("input", { type: "checkbox" });
      c.addEventListener("change", () => { if (c.checked) alese.add(x); else alese.delete(x); arataSala(); });
      return h("label", { class: "ex-asist-r" }, c, h("span", { text: x }));
    })), campSala, altele);
    return { el, sala: () => selSala.value, alese: () => { const v = [...alese]; const a = altele.value.trim(); if (a && !aveam.has(normFct(a)) && !v.some((y) => normFct(y) === normFct(a))) v.push(a); return v; } };
  }
  async function tabComisia(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_comisie_lista", { p_proba: p.id });
    if (error) { umple(zonaTab); eroare(error, "Comisia nu a putut fi încărcată."); return; }
    const membri = (data || []).map((m) => m.sursa === "asistent" ? Object.assign({}, m, { functie: "Asistent sală" }) : m);
    let angajati = [], sali = [];
    if (p.conducere) {
      const { data: an } = await db.rpc("examen_angajati_lista"); angajati = (an || []).slice().sort((a, b) => ro(a.nume, b.nume));
      const { data: st } = await db.rpc("examen_scanare_setari", { p_proba: p.id }); sali = (st && st.sali) || [];
    }
    const reincarca = (t) => { proba(p.id, "comisia"); if (t) setTimeout(() => mesajOk(t), 50); };
    const deschideDecizia = async () => {
      arataMesaj(msg, "Se deschide decizia…", "ok");
      try {
        const r = await fetch(adresaFisier(p.decizie_cheie), { headers: { "Authorization": "Bearer " + (await jeton()) } });
        if (!r.ok) { eroare(null, await raspunsEroare(r)); return; }
        const url = URL.createObjectURL(await r.blob()); arataMesaj(msg, "");
        fereastra("Decizia comisiei · " + (p.decizie_nume || ""), h("div", null, h("iframe", { class: "ex-pdf", src: url, title: "Decizia comisiei" }),
          h("div", { class: "rand-btn" }, h("a", { class: "btn neutru mic", href: url, target: "_blank", rel: "noopener", text: "Deschide separat" }))));
      } catch (_) { eroare(null, "Decizia nu a putut fi încărcată. Verifică conexiunea."); }
    };
    const fis = h("input", { type: "file", accept: "application/pdf,.pdf", "aria-label": "Decizia comisiei (PDF)" });
    const erD = mesaj("", "");
    const incarcaD = h("button", { class: "btn", type: "button", text: p.decizie_cheie ? "Înlocuiește decizia" : "Încarcă decizia" });
    incarcaD.addEventListener("click", async () => {
      const f = fis.files && fis.files[0];
      if (!f) { arataMesaj(erD, "Alege fișierul PDF cu decizia."); return; }
      if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) { arataMesaj(erD, "Decizia trebuie să fie un fișier PDF."); return; }
      if (f.size > MAX_MB * 1024 * 1024) { arataMesaj(erD, "Fișierul depășește " + MAX_MB + " MB."); return; }
      incarcaD.disabled = true; arataMesaj(erD, "Se încarcă…", "ok");
      const { data: cheie, error: e1 } = await db.rpc("examen_decizie_seteaza", { p_proba: p.id, p_nume: f.name });
      if (e1) { incarcaD.disabled = false; arataMesaj(erD, e1.message || "Nu s-a putut pregăti încărcarea."); return; }
      try {
        const r = await fetch(adresaFisier(cheie), { method: "PUT", headers: { "Authorization": "Bearer " + (await jeton()), "Content-Type": "application/pdf" }, body: f });
        if (!r.ok) { const t = await raspunsEroare(r); await db.rpc("examen_decizie_scoate", { p_proba: p.id }); incarcaD.disabled = false; arataMesaj(erD, t); return; }
      } catch (_) { await db.rpc("examen_decizie_scoate", { p_proba: p.id }); incarcaD.disabled = false; arataMesaj(erD, "Fișierul nu a putut fi trimis. Verifică conexiunea."); return; }
      reincarca("Decizia a fost încărcată.");
    });
    const scoateD = p.decizie_cheie ? h("button", { class: "btn neutru", type: "button", text: "Scoate decizia", onclick: async () => {
      if (!(await confirma("Scoți decizia?", "Decizia dispare din proba aceasta. Poți încărca alta oricând.", "Scoate", true))) return;
      const { error: e2 } = await db.rpc("examen_decizie_scoate", { p_proba: p.id });
      if (e2) { eroare(e2, "Decizia nu a putut fi scoasă."); return; }
      reincarca("Decizia a fost scoasă.");
    } }) : null;
    const cardDecizie = h("div", { class: "card ex-form" }, h("b", { text: "Decizia de numire a comisiei" }),
      p.decizie_cheie ? h("p", { class: "mic", text: "Decizie încărcată: " + (p.decizie_nume || "") }) : h("p", { class: "mic", text: "Nu a fost încărcată încă nicio decizie." }),
      p.decizie_cheie ? h("div", { class: "rand-btn" }, h("button", { class: "btn mic", type: "button", text: "Deschide decizia", onclick: deschideDecizia })) : null,
      p.conducere ? h("div", null, erD, camp("Fișier PDF", fis), h("div", { class: "rand-btn" }, incarcaD, scoateD)) : null);
    // Adaugă una sau mai multe funcții unei persoane (câte un rând în comisie pentru fiecare funcție).
    const adaugaFunctii = async (angajat, lista, er, sala) => {
      if (lista.some((x) => normFct(x) === "asistent scanare") && !sala) { arataMesaj(er, "Alege sala în care scanează."); return false; }
      for (const fn of lista) {
        const scanner = normFct(fn) === "asistent scanare";
        const { error: e4 } = scanner ? await db.rpc("examen_comisie_scanner_adauga", { p_proba: p.id, p_angajat: angajat, p_sala: sala })
          : await db.rpc("examen_comisie_adauga", { p_proba: p.id, p_angajat: angajat, p_functie: fn });
        if (e4) { arataMesaj(er, "„" + fn + "”: " + (e4.message || "nu s-a putut adăuga.")); return false; }
      }
      return true;
    };
    const fereastraFunctie = (g) => {
      const alegere = alegeFunctii(g.functii.map((m) => m.functie), sali);
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: "Adaugă" });
      ok.addEventListener("click", async () => {
        const v = alegere.alese();
        if (!v.length) { arataMesaj(er, "Bifează cel puțin o funcție."); return; }
        ok.disabled = true;
        const bine = await adaugaFunctii(g.angajat_id, v, er, alegere.sala());
        ok.disabled = false;
        if (!bine) return;
        inchideFereastra(); reincarca(v.length === 1 ? "Funcția a fost adăugată." : "Funcțiile au fost adăugate.");
      });
      fereastra("Adaugă funcție · " + g.nume, h("div", null, er, h("p", { class: "mic", text: "Bifează funcțiile pe care le are și în această probă. O persoană poate avea mai multe." }), alegere.el,
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const scoateFunctia = async (g, m) => {
      const esteScan = normFct(m.functie) === "asistent scanare";
      if (!(await confirma("Scoți funcția?", g.nume + " nu mai are funcția „" + m.functie + "” în această probă și nu va mai primi adeverința pentru ea." + (esteScan ? " Nu va mai putea încărca lucrări." : ""), "Scoate", true))) return;
      const { error: e3 } = await db.rpc("examen_comisie_scoate", { p_id: m.id });
      if (e3) { eroare(e3, "Nu s-a putut scoate funcția."); return; }
      reincarca("Funcția a fost scoasă.");
    };
    const scoateAsistent = async (g) => {
      if (!(await confirma("Scoți asistentul?", g.nume + " nu mai este asistent la această probă și dispare și din sala lui.", "Scoate", true))) return;
      const { error: e4 } = await db.rpc("examen_proba_modifica", { p_id: p.id, p_titlu: p.titlu, p_data: p.data_proba, p_evaluator: p.evaluator_id, p_evaluator2: p.evaluator2_id, p_asistenti: (p.asistenti || []).filter((x) => x !== g.angajat_id) });
      if (e4) { eroare(e4, "Nu s-a putut scoate asistentul."); return; }
      reincarca("Asistentul a fost scos.");
    };
    // O persoană apare o singură dată, cu toate funcțiile ei.
    const grupuri = [];
    { const dupa = new Map();
      for (const m of membri) {
        let g = dupa.get(m.angajat_id);
        if (!g) { g = { angajat_id: m.angajat_id, nume: m.nume, functii: [] }; dupa.set(m.angajat_id, g); grupuri.push(g); }
        g.functii.push(m);
      }
      grupuri.sort((a, b) => ro(a.nume, b.nume)); }
    // Membrii pe secțiuni, în ordinea din decizie; o secțiune apare doar dacă are persoane. O persoană cu mai multe funcții apare în fiecare secțiune a ei.
    const SECTIUNI_COMISIE = [
      ["Președinte", ["președinte"]], ["Vicepreședinte", ["vicepreședinte"]], ["Persoană de contact", ["persoană de contact"]], ["Secretar", ["secretar"]],
      ["Membri", ["membru", "membru responsabil cu supravegherea audio-video"]],
      ["Asistenți", ["asistent sală", "asistent sală responsabil cu scanarea", "asistent scanare"]],
      ["Evaluatori", ["evaluator"]]];
    const grupDe = new Map(grupuri.map((g) => [g.angajat_id, g]));
    const randSectiune = (titlu, g, mm) => h("div", { class: "ex-membru ex-membru-g" }, h("b", { text: g.nume }),
      h("div", { class: "ex-functii-chip" }, mm.map((m) => {
        const identic = normFct(m.functie) === normFct(titlu);
        const scoate = p.conducere && (m.sursa === "comisie" || m.sursa === "asistent");
        const actiune = m.sursa === "asistent" ? () => scoateAsistent(g) : () => scoateFunctia(g, m);
        if (identic) return scoate ? h("button", { class: "btn neutru mic", type: "button", "aria-label": "Scoate funcția " + m.functie, text: "Scoate", onclick: actiune }) : null;
        return h("span", { class: "chip ex-chip-f" }, h("span", { text: m.functie }),
          scoate ? h("button", { class: "ex-chip-x", type: "button", "aria-label": "Scoate funcția " + m.functie, text: "×", onclick: actiune }) : null);
      })),
      p.conducere && fereastraEvAs && mm.some((m) => m.sursa === "evaluator") ? h("button", { class: "btn neutru mic", type: "button", text: "Schimbă evaluatorii", onclick: fereastraEvAs }) : null,
      p.conducere ? h("button", { class: "btn neutru mic", type: "button", text: "Adaugă funcție", onclick: () => fereastraFunctie(g) }) : null);
    const sectiuniComisie = () => {
      const folosite = new Set();
      const iesire = [];
      const adauga = (titlu, mm) => {
        if (!mm.length) return;
        const persoane = [];
        for (const m of mm) { let x = persoane.find((q) => q.id === m.angajat_id); if (!x) { x = { id: m.angajat_id, mm: [] }; persoane.push(x); } x.mm.push(m); }
        persoane.sort((a, b) => ro(grupDe.get(a.id).nume, grupDe.get(b.id).nume));
        iesire.push(h("div", { class: "ex-comisie-sect" }, h("h3", { text: titlu + " (" + persoane.length + ")" }), persoane.map((x) => randSectiune(titlu, grupDe.get(x.id), x.mm))));
      };
      for (const [titlu, chei] of SECTIUNI_COMISIE) {
        const mm = membri.filter((m) => chei.includes(normFct(m.functie)));
        mm.forEach((m) => folosite.add(m));
        adauga(titlu, mm);
      }
      adauga("Alte funcții", membri.filter((m) => !folosite.has(m)));
      return iesire;
    };
    let cardAdauga = null;
    if (p.conducere) {
      const per = h("select", { "aria-label": "Persoana" }, h("option", { value: "", text: "— alege persoana —" }), angajati.map((a) => h("option", { value: a.id, text: a.nume })));
      const alegereNoua = alegeFunctii([], sali);
      const erA = mesaj("", "");
      const adauga = h("button", { class: "btn", type: "button", text: "Adaugă în comisie" });
      adauga.addEventListener("click", async () => {
        if (!per.value) { arataMesaj(erA, "Alege persoana."); return; }
        const v = alegereNoua.alese();
        if (!v.length) { arataMesaj(erA, "Bifează cel puțin o funcție."); return; }
        adauga.disabled = true;
        const bine = await adaugaFunctii(per.value, v, erA, alegereNoua.sala());
        adauga.disabled = false;
        if (!bine) { if (v.length > 1) reincarca(); return; }
        reincarca("Membrul a fost adăugat.");
      });
      cardAdauga = h("div", { class: "card ex-form" }, h("b", { text: "Adaugă un membru" }), erA, camp("Persoana", per), camp("Funcțiile în comisie", alegereNoua.el, "Bifează toate funcțiile persoanei. Dacă persoana e deja în listă, îi adaugi funcții cu butonul „Adaugă funcție” din dreptul ei."), h("div", { class: "rand-btn" }, adauga));
    }
    let fereastraEvAs = null;
    if (p.conducere) {
      const optiuni = (sel) => angajati.map((a) => h("option", { value: a.id, text: a.nume, selected: a.id === sel }));
      const ev1 = h("select", { "aria-label": "Primul evaluator" }, optiuni(p.evaluator_id)), ev2 = h("select", { "aria-label": "Al doilea evaluator" }, optiuni(p.evaluator2_id));
      const asist = alegeAsistenti(angajati, p.asistenti || []);
      const esteGrup = multiEv(p);
      const grupInit = esteGrup ? (p.evaluatori_grup || []) : [p.evaluator_id, p.evaluator2_id].filter(Boolean);
      const grupAles = alegeAsistenti(angajati, grupInit);
      const mod = h("select", { "aria-label": "Câți evaluatori are proba" },
        [["1", "Un singur evaluator"], ["2", "Doi evaluatori (fiecare lucrare e corectată de amândoi)"], ["g", "Un grup de evaluatori (3 sau mai mulți)"]]
          .filter(([v]) => !esteGrup || v === "g")
          .map(([v, t]) => h("option", { value: v, text: t, selected: v === (esteGrup ? "g" : p.evaluator2_id ? "2" : "1") })));
      const campEv1 = camp("Primul evaluator", ev1), campEv2E = camp("Al doilea evaluator", ev2);
      const campGrup = camp("Evaluatorii din grup", grupAles.el, "Fiecare lucrare încărcată primește automat doi evaluatori diferiți din grup, cei cu cele mai puține lucrări. Fiecare vede doar lucrările lui. Dacă lucrările au fost deja repartizate, evaluatorii care le au rămân în grup.");
      const arataMod = () => { campEv1.style.display = mod.value === "g" ? "none" : ""; campEv2E.style.display = mod.value === "2" ? "" : "none"; campGrup.style.display = mod.value === "g" ? "" : "none"; };
      mod.addEventListener("change", arataMod); arataMod();
      const erE = mesaj("", "");
      const okE = h("button", { class: "btn", type: "button", text: "Salvează" });
      okE.addEventListener("click", async () => {
        let ids = [];
        if (mod.value === "g") {
          const alesi = grupAles.alesi();
          if (alesi.length < 3) { arataMesaj(erE, "Un grup are cel puțin trei evaluatori. Pentru doi, alege „Doi evaluatori”."); return; }
          ids = grupInit.filter((x) => alesi.includes(x)).concat(alesi.filter((x) => !grupInit.includes(x)));
        } else if (mod.value === "2" && ev1.value === ev2.value) { arataMesaj(erE, "Cei doi evaluatori trebuie să fie persoane diferite."); return; }
        okE.disabled = true;
        const e1 = mod.value === "g" ? (p.evaluator_id || ids[0]) : ev1.value;
        const e2 = mod.value === "g" ? (p.evaluator2_id || ids[1]) : mod.value === "2" ? ev2.value : null;
        const { error: e5 } = await db.rpc("examen_proba_modifica", { p_id: p.id, p_titlu: p.titlu, p_data: p.data_proba, p_evaluator: e1, p_evaluator2: e2, p_asistenti: asist.alesi() });
        if (e5) { okE.disabled = false; arataMesaj(erE, e5.message || "Nu s-a putut salva."); return; }
        if (mod.value === "g") {
          const { error: e6 } = await db.rpc("examen_grup_seteaza", { p_proba: p.id, p_grup: ids });
          if (e6) { okE.disabled = false; arataMesaj(erE, e6.message || "Grupul de evaluatori nu a putut fi salvat."); return; }
        }
        okE.disabled = false;
        inchideFereastra(); reincarca("Evaluatorii și asistenții au fost salvați.");
      });
      fereastraEvAs = () => fereastra("Schimbă evaluatorii și asistenții", h("div", null, erE, camp("Evaluatori", mod), campEv1, campEv2E, campGrup,
        camp("Profesori asistenți (supraveghează, scanează și încarcă lucrările)", asist.el, "Poți alege mai mulți și îi poți schimba oricând, chiar în ziua probei. Lucrările deja încărcate rămân. Împărțirea pe săli se face în fila Săli; dacă scoți un asistent de aici, dispare și din sala lui."),
        h("div", { class: "rand-btn" }, okE, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }
    const cardMea = h("div", { class: "card ex-form" }, h("b", { text: "Adeverința mea" }), h("p", { class: "mic", text: "Adeverința de participare, cu număr de înregistrare, se găsește și în Personal → Documentele mele." }),
      h("div", { class: "rand-btn" }, h("button", { class: "btn mic", type: "button", text: "Tipărește adeverința", onclick: () => tiparesteAdeverintaMea(p) })));
    umple(zonaTab, cardDecizie, p.rol_evaluator || p.rol_asistent || p.rol_comisie ? cardMea : null, h("div", { class: "card bd-card" },
      h("div", { class: "bd-cap" }, h("b", { text: "Comisia probei (" + grupuri.length + ")" }), fereastraEvAs ? h("button", { class: "btn neutru mic", type: "button", text: "Schimbă evaluatorii și asistenții", onclick: fereastraEvAs }) : null),
      h("p", { class: "mic", text: "Membrii sunt grupați pe funcții; o persoană cu mai multe funcții apare în fiecare secțiune a ei. Toți au acces la această probă și primesc adeverința." }),
      grupuri.length ? sectiuniComisie() : h("p", { class: "mic", text: "Nu există încă niciun membru." })), cardAdauga);
  }

  // ----- Adeverințe (administrează directorul sau administratorul) -----
  async function tabAdeverinte(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("examen_adeverinte_lista_v2", { p_proba: p.id });
    if (error) { umple(zonaTab); eroare(error, "Adeverințele nu au putut fi încărcate."); return; }
    const l = data || [];
    const lipsa = l.filter((x) => !x.adeverinta_id);
    const azi0 = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Bucharest" });
    const reincarca = (t) => { tabAdeverinte(p, zonaTab); if (t) setTimeout(() => mesajOk(t), 50); };
    const dataImpl = String(p.data_proba || "").slice(0, 10);
    const detaliiImpl = "disciplina " + p.disciplina + ", clasa " + p.clasa;

    // Formularul adeverinței: titlul activității, detaliile din paranteză, data și funcția fiecărei persoane
    const formular = (persoane, ex) => {
      const titlu = h("input", { type: "text", maxLength: 150, value: (ex && ex.titlu_text) || p.titlu, "aria-label": "Titlul activității" });
      const detalii = h("input", { type: "text", maxLength: 200, value: ex && ex.titlu_text ? (ex.detalii || "") : detaliiImpl, "aria-label": "Detalii" });
      const dat = h("input", { type: "date", value: (ex && ex.data_activitate ? String(ex.data_activitate).slice(0, 10) : dataImpl) });
      const fct = persoane.map((x) => h("input", { type: "text", maxLength: 120, value: x.functii || "", list: "ex-functii-adev", "aria-label": "Funcția lui " + x.nume }));
      const lst = h("datalist", { id: "ex-functii-adev" }, ["evaluator", "asistent", "președinte", "secretar", "membru", "responsabil săli", "responsabil secretariat"].map((f) => h("option", { value: f })));
      const prev = h("p", { class: "ex-previz" });
      const refa = () => {
        const f = fct[0] ? fct[0].value.trim() : "";
        prev.textContent = "Se adeverește prin prezenta că " + persoane[0].nume + (persoane.length > 1 ? " (și ceilalți)" : "") + ", cadru didactic la Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești, a participat în data de " + fmtData(dat.value) + " la " + (titlu.value.trim() || p.titlu) + (detalii.value.trim() ? " (" + detalii.value.trim() + ")" : "") + ", organizată la nivelul unității de învățământ, în calitate de " + (f || "…") + ".";
      };
      [titlu, detalii, dat, ...fct].forEach((i) => i.addEventListener("input", refa)); refa();
      const er = mesaj("", "");
      const ok = h("button", { class: "btn", type: "button", text: ex ? "Salvează modificările" : (persoane.length > 1 ? "Generează " + persoane.length + " adeverințe" : "Generează adeverința") });
      ok.addEventListener("click", async () => {
        if (!dat.value) { arataMesaj(er, "Alege data activității."); return; }
        if (fct.some((i) => !i.value.trim())) { arataMesaj(er, "Completează funcția pentru fiecare persoană."); return; }
        ok.disabled = true;
        let r;
        if (ex) r = await db.rpc("examen_adeverinta_modifica", { p_id: ex.adeverinta_id, p_titlu: titlu.value, p_detalii: detalii.value, p_data: dat.value, p_functii: fct[0].value });
        else {
          const fn = {}; persoane.forEach((x, k) => { fn[x.angajat_id] = fct[k].value.trim(); });
          r = await db.rpc("examen_adeverinte_genereaza_v2", { p_proba: p.id, p_angajat: persoane.length === 1 ? persoane[0].angajat_id : null, p_titlu: titlu.value, p_detalii: detalii.value, p_data: dat.value, p_functii: fn });
        }
        ok.disabled = false;
        if (r.error) { arataMesaj(er, r.error.message || "Nu s-a putut salva."); return; }
        inchideFereastra(); actualizeazaNotificari();
        reincarca(ex ? "Adeverința a fost modificată." : r.data + (r.data === 1 ? " adeverință generată." : " adeverințe generate."));
      });
      fereastra(ex ? "Modifică adeverința · " + persoane[0].nume : "Generează adeverințe", h("div", null, er,
        h("p", { class: "mic", text: ex ? "Numărul și data înregistrării rămân aceleași." : "Completează ce scrie în adeverință, apoi se generează, cu număr automat din Registratură și data de azi." }),
        camp("Titlul activității", titlu, "Textul după „a participat în data de … la”."), camp("Detalii, în paranteză", detalii, "Lasă gol dacă nu vrei paranteză."), camp("Data activității", dat),
        persoane.length > 1 ? h("p", { class: "mic", text: "Funcția fiecărei persoane (poți schimba ce se completează aici):" }) : null,
        persoane.map((x, k) => camp(persoane.length > 1 ? x.nume : "Funcția în adeverință", fct[k])), lst,
        h("p", { class: "mic", text: "Previzualizare (la evaluatori, adeverința adaugă automat „evaluând un număr de … lucrări”, după câte lucrări a evaluat fiecare):" }), prev,
        h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    };
    const tipareste1 = async (x) => {
      const { data: d, error: e } = await db.rpc("adeverinta_date", { p_id: x.adeverinta_id });
      if (e || !d) { eroare(e, "Adeverința nu a putut fi pregătită."); return; }
      tiparesteAdeverinta(d);
    };
    const retrage = async (x) => {
      if (!(await confirma("Retragi adeverința?", "Adeverința nr. " + x.nr + " a lui " + x.nume + " dispare din Documentele lui. Numărul rămâne în Registratură, anulat. O poți genera din nou, cu număr nou.", "Retrage", true))) return;
      const { error: e } = await db.rpc("examen_adeverinta_retrage", { p_id: x.adeverinta_id });
      if (e) { eroare(e, "Adeverința nu a putut fi retrasă."); return; }
      actualizeazaNotificari(); reincarca("Adeverința a fost retrasă.");
    };
    umple(zonaTab, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Adeverințe de participare (" + l.filter((x) => x.adeverinta_id).length + " din " + l.length + ")" }),
        lipsa.length ? h("button", { class: "btn", type: "button", text: "Generează adeverințele lipsă (" + lipsa.length + ")", onclick: () => formular(lipsa) }) : null),
      h("p", { class: "mic", text: "Fiecare membru al comisiei (evaluatori, asistenți și cei adăugați în fila Comisia) primește o adeverință, cu număr automat din Registratură. Înainte de generare completezi titlul, detaliile, data și funcția. Numărul are data zilei în care generezi adeverința" + (p.data_proba && azi0 !== String(p.data_proba).slice(0, 10) ? " (azi nu este ziua probei, " + fmtData(p.data_proba) + ")" : " (azi este ziua probei)") + ". Adeverința apare la fiecare în Personal → Documentele mele. Ca să adaugi o persoană, adaug-o întâi în fila Comisia." }),
      l.length ? l.map((x) => h("div", { class: "ex-membru" }, h("b", { text: x.nume }),
        h("span", { class: "mic", text: x.functii + (x.adeverinta_id ? " · nr. " + x.nr + " din " + fmtData(x.data_inreg) : " · negenerată") }),
        h("span", { class: "ex-butoane" },
          x.adeverinta_id ? h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => tipareste1(x) }) : h("button", { class: "btn mic", type: "button", text: "Generează", onclick: () => formular([x]) }),
          x.adeverinta_id ? h("button", { class: "btn neutru mic", type: "button", text: "Modifică", onclick: () => formular([x], x) }) : null,
          x.adeverinta_id ? h("button", { class: "btn neutru mic", type: "button", text: "Retrage", onclick: () => retrage(x) }) : null))) : h("p", { class: "mic", text: "Proba nu are încă membri." })));
  }

  // ----- Închiderea simulării și trimiterea notelor către profesori (administrator) -----
  async function tabInchidere(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const admin = poate("administrator");
    const { data: s, error } = await db.rpc("examen_inchidere_stare", { p_proba: p.id });
    if (error || !s) { umple(zonaTab); eroare(error, "Starea simulării nu a putut fi încărcată."); return; }
    const reincarca = (t) => { tabInchidere(p, zonaTab); if (t) setTimeout(() => mesajOk(t), 50); };
    if (!s.decodificata) {
      umple(zonaTab, h("div", { class: "card bd-card" }, h("b", { text: "Închiderea simulării" }),
        h("p", { class: "mic", text: "Simularea se poate închide după ce rezultatele (sau decodificarea) au fost aprobate, în fila Rezultate. După închidere, administratorul trimite notele elevilor și punctajele pe itemi și subitemi profesorului disciplinei și dirigintelui fiecărei clase." })));
      return;
    }
    if (!s.inchisa_la) {
      const inchide = admin ? h("button", { class: "btn", type: "button", text: "Închide simularea", disabled: s.nelegate > 0 || s.incarcate === 0, onclick: async () => {
        if (!(await confirma("Închizi simularea?", "După închidere poți trimite notele și distribuția pe itemi profesorilor disciplinei și dirigintilor claselor. Dacă nu ai trimis încă nimic, o poți redeschide.", "Închide"))) return;
        const { error: e } = await db.rpc("examen_proba_inchide", { p_proba: p.id });
        if (e) { eroare(e, "Simularea nu a putut fi închisă."); return; }
        reincarca("Simularea a fost închisă.");
      } }) : null;
      umple(zonaTab, h("div", { class: "card bd-card" }, h("b", { text: "Închiderea simulării" }),
        h("p", { class: "mic", text: s.incarcate + (s.incarcate === 1 ? " lucrare încărcată" : " lucrări încărcate") + (s.nelegate > 0 ? ", dintre care " + s.nelegate + " încă nelegate de elevi (leagă-le în fila Rezultate)." : ".") }),
        admin ? h("p", { class: "mic", text: "Simularea o închide administratorul. După închidere poți trimite notele și punctajele pe itemi și subitemi profesorului disciplinei și dirigintelui fiecărei clase." }) : h("p", { class: "mic", text: "Simularea o închide administratorul." }), inchide));
      return;
    }
    const [dst, rap, cls, an] = await Promise.all([db.rpc("examen_destinatari", { p_proba: p.id }), db.rpc("examen_rapoarte_lista", { p_proba: p.id }), db.rpc("examen_clase_proba", { p_proba: p.id }), db.rpc("examen_angajati_lista")]);
    if (dst.error || rap.error || cls.error) { umple(zonaTab); eroare(dst.error || rap.error || cls.error, "Lista destinatarilor nu a putut fi încărcată."); return; }
    const netrimisi = (dst.data || []).filter((x) => !x.trimis);
    const trimise = (rap.data || []).filter((x) => !x.retras_la);
    const angajati = (an.data || []).slice().sort((a, b) => ro(a.nume, b.nume));
    const vezi = async (clasa) => {
      const { data: d, error: e } = await db.rpc("examen_raport_date", { p_proba: p.id, p_clasa: clasa });
      if (e || !d) { eroare(e, "Raportul nu a putut fi încărcat."); return; }
      fereastra("Note și punctaje · clasa " + clasa, h("div", null, h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => tiparesteRaport(d) })), construiesteRaport(d)));
    };
    const trimite = admin ? h("button", { class: "btn", type: "button", text: netrimisi.length ? "Trimite notele (" + netrimisi.length + (netrimisi.length === 1 ? " destinatar)" : " destinatari)") : "Toate notele au fost trimise", disabled: !netrimisi.length, onclick: async () => {
      if (!(await confirma("Trimiți notele?", "Profesorul disciplinei și dirigintele fiecărei clase primesc, în Personal → Documentele mele, notele elevilor lor și punctajele pe itemi și subitemi, plus o notificare și un e-mail fără note. Poți retrage accesul oricând.", "Trimite"))) return;
      const { data: n, error: e } = await db.rpc("examen_note_trimite", { p_proba: p.id });
      if (e) { eroare(e, "Notele nu au putut fi trimise."); return; }
      actualizeazaNotificari(); reincarca("Notele au fost trimise către " + n + (n === 1 ? " destinatar." : " destinatari."));
    } }) : null;
    const redeschide = admin && !trimise.length ? h("button", { class: "btn neutru", type: "button", text: "Redeschide simularea", onclick: async () => {
      if (!(await confirma("Redeschizi simularea?", "Simularea nu mai este închisă. Poți s-o închizi din nou oricând.", "Redeschide", true))) return;
      const { error: e } = await db.rpc("examen_proba_deschide_din_nou", { p_proba: p.id });
      if (e) { eroare(e, "Simularea nu a putut fi redeschisă."); return; }
      reincarca("Simularea a fost redeschisă.");
    } }) : null;
    const retrage = async (x) => {
      if (!(await confirma("Retragi accesul?", x.nume + " nu mai vede notele clasei " + x.clasa + " în Documentele lui.", "Retrage", true))) return;
      const { error: e } = await db.rpc("examen_raport_retrage", { p_id: x.id });
      if (e) { eroare(e, "Accesul nu a putut fi retras."); return; }
      actualizeazaNotificari(); reincarca("Accesul a fost retras.");
    };
    const clase = cls.data || [];
    const cardClase = h("div", { class: "card bd-card" }, h("b", { text: "Rapoarte pe clase" }),
      h("p", { class: "mic", text: "Pentru fiecare clasă: nota fiecărui elev și punctajul pe itemi și subitemi (media celor doi evaluatori)." }),
      clase.map((c) => h("div", { class: "ex-membru" }, h("b", { text: "Clasa " + c.clasa }), h("span", { class: "mic", text: c.nr_elevi + (c.nr_elevi === 1 ? " lucrare" : " lucrări") }),
        h("button", { class: "btn neutru mic", type: "button", text: "Vezi raportul", onclick: () => vezi(c.clasa) }))));
    const cardTrimise = h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Trimise către profesori (" + trimise.length + ")" }), trimite),
      netrimisi.length ? h("p", { class: "mic", text: "Încă netrimis: " + netrimisi.map((x) => x.nume + " (" + x.clasa + ", " + x.rol + ")").join("; ") + "." }) : null,
      !(dst.data || []).length && !trimise.length ? h("p", { class: "mic", text: "Nu s-au găsit profesori pentru clasele acestei probe. Îi poți adăuga mai jos." }) : null,
      trimise.length ? trimise.map((x) => h("div", { class: "ex-membru" }, h("b", { text: x.nume }), h("span", { class: "mic", text: "clasa " + x.clasa + " · " + x.rol + " · " + (x.vazut_la ? "văzut " + dataOra(x.vazut_la) : "nevăzut încă") }),
        admin || p.conducere ? h("button", { class: "btn neutru mic", type: "button", text: "Retrage", onclick: () => retrage(x) }) : null)) : h("p", { class: "mic", text: "Încă nu s-a trimis nimic." }));
    let cardAdauga = null;
    if (p.conducere && clase.length) {
      const cl = h("select", { "aria-label": "Clasa" }, h("option", { value: "", text: "— clasa —" }), clase.map((c) => h("option", { value: c.clasa, text: c.clasa })));
      const per = h("select", { "aria-label": "Persoana" }, h("option", { value: "", text: "— alege persoana —" }), angajati.map((a) => h("option", { value: a.id, text: a.nume })));
      const rol = h("input", { type: "text", maxLength: 60, placeholder: "De exemplu: profesor", "aria-label": "Rolul" });
      const erA = mesaj("", "");
      const ad = h("button", { class: "btn", type: "button", text: "Trimite și acestei persoane" });
      ad.addEventListener("click", async () => {
        if (!cl.value || !per.value) { arataMesaj(erA, "Alege clasa și persoana."); return; }
        ad.disabled = true;
        const { error: e } = await db.rpc("examen_raport_adauga", { p_proba: p.id, p_clasa: cl.value, p_angajat: per.value, p_rol: rol.value });
        ad.disabled = false;
        if (e) { arataMesaj(erA, e.message || "Nu s-a putut adăuga."); return; }
        actualizeazaNotificari(); reincarca("Persoana a primit raportul clasei.");
      });
      cardAdauga = h("div", { class: "card ex-form" }, h("b", { text: "Trimite unei alte persoane" }), h("p", { class: "mic", text: "De exemplu, un profesor care predă la clasă dar nu a fost găsit în orar." }), erA, camp("Clasa", cl), camp("Persoana", per), camp("Rolul", rol), h("div", { class: "rand-btn" }, ad));
    }
    umple(zonaTab, h("div", { class: "card bd-card" }, h("div", { class: "bd-cap" }, h("b", { text: "Simulare închisă · " + dataOra(s.inchisa_la) }), redeschide),
      h("p", { class: "mic", text: "Trimiterea notelor se face clasă cu clasă, către profesorul disciplinei și dirigintele clasei. Ei le văd în Personal → Documentele mele." })), cardClase, cardTrimise, cardAdauga);
  }

  // ----- Pregătirea probei: ce e făcut și ce mai lipsește înainte de ziua probei (fără barem, care ține de Evaluare) -----
  async function pregatireProba(p, card) {
    const [cm, sl, el, sc] = await Promise.all([db.rpc("examen_comisie_lista", { p_proba: p.id }), db.rpc("examen_sali_lista", { p_proba: p.id }), db.rpc("examen_sali_elevi", { p_proba: p.id }), db.rpc("examen_scanare_setari", { p_proba: p.id })]);
    const er = cm.error || sl.error || el.error || sc.error;
    if (er) { umple(card, h("b", { text: "Pregătirea probei" }), h("p", { class: "ex-atentie", text: er.message || "Lista nu a putut fi încărcată." })); return; }
    const membri = (cm.data || []).filter((m) => m.sursa === "comisie");
    const sali = sl.data || [], elevi = el.data || [];
    const setari = sc.data || {}, saliSet = setari.sali || [];
    const faraSala = elevi.filter((e) => !e.sala_id).length;
    const faraAsist = saliSet.filter((z) => !(z.asistenti || []).length).map((z) => z.nume);
    const faraScan = setari.responsabil_id ? [] : saliSet.filter((z) => !z.scanner_id).map((z) => z.nume);
    const presedinte = membri.some((m) => normFct(m.functie) === "președinte");
    const lista = (v) => v.slice(0, 4).join(", ") + (v.length > 4 ? " și încă " + (v.length - 4) : "");
    const pasi = [
      [!!p.data_proba, "Data probei stabilită", p.data_proba ? fmtData(p.data_proba) : "Alege data în cardul de mai jos.", null],
      [!!p.evaluator_id, multiEv(p) ? "Grup de " + p.evaluatori_nume.length + " evaluatori alocat" : p.evaluator2_id ? "Doi evaluatori alocați" : "Evaluator alocat", p.evaluator_id ? numeEvaluatori(p) : "Alege evaluatorii în Comisia, cardul „Evaluatori și asistenți”.", "comisia"],
      [!!p.decizie_cheie, "Decizia comisiei încărcată", p.decizie_cheie ? (p.decizie_nume || "") : "Încarcă decizia de numire în Comisia.", "comisia"],
      [presedinte, "Președintele comisiei desemnat", presedinte ? "" : "Adaugă funcția „Președinte” în Comisia.", "comisia"],
      [elevi.length > 0, "Elevii probei în listă", elevi.length ? elevi.length + " elevi" : "Adaugă elevii în fila Elevii.", "elevi"],
      [sali.length > 0, "Săli create", sali.length ? sali.length + (sali.length === 1 ? " sală" : " săli") : "Creează sălile în fila Săli.", "sali"],
      [sali.length > 0 && elevi.length > 0 && faraSala === 0, "Toți elevii repartizați în săli", faraSala ? faraSala + (faraSala === 1 ? " elev nerepartizat" : " elevi nerepartizați") : (elevi.length && sali.length ? "" : "După ce ai elevii și sălile."), "sali"],
      [saliSet.length > 0 && !faraAsist.length, "Fiecare sală are asistent", faraAsist.length ? "Lipsesc la: " + lista(faraAsist) : (saliSet.length ? "" : "După ce creezi sălile."), "sali"],
      [saliSet.length > 0 && !faraScan.length, "Scanarea acoperită în fiecare sală", faraScan.length ? "Fără asistent scanare: " + lista(faraScan) + ". Alege-l în Comisia (funcția „Asistent scanare”) sau desemnează un responsabil cu scanarea." : (saliSet.length ? (setari.responsabil_id ? "Responsabil cu scanarea: " + (setari.responsabil_nume || "") : "") : "După ce creezi sălile."), "comisia"]
    ];
    const gata = pasi.filter((x) => x[0]).length;
    umple(card, h("div", { class: "bd-cap" }, h("b", { text: "Pregătirea probei" }), h("span", { class: "mic", text: gata + " din " + pasi.length + " gata" })),
      h("ul", { class: "ex-pregatire-l" }, pasi.map(([ok, titlu, detaliu, tab]) => h("li", { class: ok ? "ok" : "lipsa" },
        h("span", { class: "ex-pregatire-m", "aria-hidden": "true", text: ok ? "✓" : "○" }),
        h("div", { class: "ex-pregatire-t" }, h("b", { text: titlu }), h("span", { class: "doar-cititor", text: ok ? " – gata" : " – de făcut" }), detaliu ? h("span", { class: "mic", text: detaliu }) : null),
        !ok && tab ? h("button", { class: "btn neutru mic", type: "button", text: "Deschide", onclick: () => proba(p.id, tab) }) : null))));
  }

  async function tabOrganizare(p, zonaTab) {
    umple(zonaTab, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data: an, error } = await db.rpc("examen_angajati_lista");
    if (error) { umple(zonaTab); eroare(error, "Lista angajaților nu a putut fi încărcată."); return; }
    const angajati = (an || []).slice().sort((a, b) => ro(a.nume, b.nume));
    // Limita diferenței dintre evaluatori se alege pe disciplină (administratorul); proba nouă o preia, iar probele deschise ale disciplinei se actualizează.
    const fmtLim = (v) => Number(v).toFixed(2).replace(".", ",");
    const limDisc = poate("administrator") ? (await db.rpc("examen_limite_discipline", { p_tip: tip })).data : null;
    const erLim = mesaj("", "");
    const randuriLim = Array.isArray(limDisc) ? limDisc.map((d) => {
      const cur = Number(d.limita);
      const opt = [0.5, 0.75, 1, 1.5, 2]; if (!opt.includes(cur)) opt.push(cur);
      const sel = h("select", { "aria-label": "Diferența maximă admisă la " + d.disciplina }, opt.sort((x, y) => x - y).map((v) => h("option", { value: String(v), text: fmtLim(v) + (v === 1 ? " (implicit)" : ""), selected: v === cur })));
      const salv = h("button", { class: "btn neutru mic", type: "button", text: "Salvează" });
      salv.addEventListener("click", async () => {
        salv.disabled = true;
        const { error: e } = await db.rpc("examen_limita_disciplina_seteaza", { p_tip: tip, p_disciplina: d.disciplina, p_limita: Number(sel.value) });
        salv.disabled = false;
        if (e) { arataMesaj(erLim, e.message || "Limita nu a putut fi salvată."); return; }
        proba(p.id, "organizare"); setTimeout(() => mesajOk("Limita la " + d.disciplina + " a fost salvată: " + fmtLim(sel.value) + " puncte."), 50);
      });
      return h("div", { class: "ex-limita-rand" }, h("div", null, h("b", { text: d.disciplina }), d.disciplina === p.disciplina ? h("span", { class: "mic", text: " · disciplina acestei probe" }) : null), sel, salv);
    }) : null;
    const cardLim = randuriLim ? h("div", { class: "card ex-form" }, h("b", { text: "Diferența maximă admisă între evaluatori, pe discipline" }), erLim,
      h("p", { class: "mic", text: "Implicit 1,00 puncte la toate disciplinele, inclusiv la Matematică la Evaluarea Națională. Dacă diferența dintre notele celor doi evaluatori depășește limita, lucrarea se întoarce la ambii. Limita aleasă se aplică probelor noi și probelor deja create la disciplina respectivă, până aprobi rezultatele; lucrările deja întoarse la reanaliză rămân așa." }),
      randuriLim) : null;
    const tit = h("input", { type: "text", maxLength: 120, value: p.titlu });
    const data = h("input", { type: "date", value: p.data_proba });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error: e } = await db.rpc("examen_proba_modifica", { p_id: p.id, p_titlu: tit.value, p_data: data.value, p_evaluator: p.evaluator_id, p_evaluator2: p.evaluator2_id, p_asistenti: p.asistenti || [] });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Nu s-a putut salva."); return; }
      proba(p.id, "organizare"); setTimeout(() => mesajOk("Salvat."), 50);
    });
    const sterge = h("button", { class: "btn neutru", type: "button", text: "Șterge proba", onclick: () => stergeProba(p) });
    const tipSel = h("select", null, h("option", { value: "da", text: "Lucrări secretizate", selected: p.secretizate !== false }), h("option", { value: "nu", text: "Lucrări nesecretizate", selected: p.secretizate === false }));
    const erTip = mesaj("", "");
    const okTip = h("button", { class: "btn neutru", type: "button", text: "Schimbă tipul" });
    okTip.addEventListener("click", async () => {
      okTip.disabled = true;
      const { error: e } = await db.rpc("examen_proba_secretizare", { p_id: p.id, p_secretizate: tipSel.value === "da" });
      okTip.disabled = false;
      if (e) { arataMesaj(erTip, e.message || "Tipul nu a putut fi schimbat."); return; }
      proba(p.id, "organizare"); setTimeout(() => mesajOk("Tipul probei a fost schimbat."), 50);
    });
    const cardPregatire = h("div", { class: "card ex-pregatire" }, h("b", { text: "Pregătirea probei" }), h("p", { class: "mic", text: "Se verifică…" }));
    pregatireProba(p, cardPregatire);
    umple(zonaTab, cardPregatire, cardLim, h("div", { class: "card ex-form" }, erTip, camp("Tipul lucrărilor", tipSel, "Secretizate: lucrarea se încarcă după numărul de pe foaie, iar numele se leagă la final. Nesecretizate: asistentul încarcă lucrarea în dreptul fiecărui elev și rezultatele se aprobă fără decodificare. Tipul se poate schimba doar până se încarcă prima lucrare."), h("div", { class: "rand-btn" }, okTip)),
      h("div", { class: "card ex-form" }, er, camp("Titlul probei", tit), camp("Data probei", data), h("div", { class: "rand-btn" }, ok, sterge)));
  }

  lista();
  return eliberez;
}
