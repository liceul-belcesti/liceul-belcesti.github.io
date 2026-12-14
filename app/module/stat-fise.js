// Fișele A4 pe elev (nota, punctajul pe itemi, medii de comparație, observații descriptive): folosite de conducere (Statistici) și de destinatarii statisticilor trimise.
import { fmtData, h } from "../core.js?v=20261209zp";
import { fereastra, inchideFereastra } from "../ui.js?v=20261209zp";

export const esc = (t) => String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const nz = (x) => (x === null || x === undefined ? "" : Number(x).toFixed(2).replace(".", ","));
const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
export const fmt = (v) => (Math.round(Number(v) * 100) / 100).toString().replace(".", ",");
const medieL = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

export function tipareste(corp, css) {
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

export const CSS_FISA = ".fisa{page-break-after:always;font-size:10.5px;line-height:1.3}.fisa:last-child{page-break-after:auto}.fisa .antet{font-size:10px;letter-spacing:.04em;text-transform:uppercase;border-bottom:2px solid #000;padding-bottom:3px}.fisa h1{font-size:16px;margin:8px 0 2px}.fisa .date{margin-bottom:6px;font-size:11.5px}.fisa .nota{display:flex;align-items:center;gap:14px;border:2px solid #000;padding:6px 10px;margin:6px 0 8px}.fisa .nota b{font-size:30px;line-height:1}.fisa .nota span{font-size:11px}.fisa table{margin-top:4px;page-break-inside:auto}.fisa tr{page-break-inside:avoid}.fisa th,.fisa td{padding:2px 5px;font-size:10.5px}.fisa th.n,.fisa td.n{text-align:right;white-space:nowrap}.fisa tr.sj td{background:#000;color:#fff;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}.fisa .bara{display:block;width:100%;min-width:70px;height:9px;border:1px solid #000}.fisa .bara i{display:block;height:100%;background:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}.fisa h3{font-size:12px;margin:10px 0 3px}.fisa ul{margin:0;padding-left:16px}.fisa li{margin:1px 0}.fisa.c{font-size:9px}.fisa.c th,.fisa.c td{padding:1px 4px;font-size:9px}.fisa.c .bara{height:6px;min-width:60px}.fisa.c .nota{margin:4px 0 5px;padding:4px 8px}.fisa.c .nota b{font-size:24px}.fisa.c h1{font-size:14px;margin:5px 0 1px}.fisa.c .date{font-size:10.5px;margin-bottom:3px}.fisa.c h3{margin:6px 0 2px;font-size:10.5px}.fisa.c li{font-size:9px;margin:0}.fisa.m th,.fisa.m td{padding:0 3px;font-size:8px;line-height:1.2}.fisa.m li{font-size:8px}.fisa.m .bara{height:5px}";

// q = { eticheta, data }; itemi = lista itemilor probei (subiect_nr, subiect, item_nr, nume, tip, puncte, raspuns);
// fs = rândurile fișelor (elev_id, nume, clasa, nota, scoruri); mediiScoala/notaScoala se dau când fs conține doar o clasă.
// Întoarce [{ elev_id, nume, clasa, html }] pentru elevii clasei cerute (sau ai tuturor claselor, fără clasă).
export function fiseProba({ q, itemi, fs, clasa, mediiScoala, notaScoala }) {
  if (!itemi.length) return [];
  const nume = (x) => String(x.subiect || "").replace(/^Subiectul\s+/i, "") + "." + x.nume;
  const cheie = (x) => x.subiect_nr + "-" + x.item_nr;
  const sc = (r, x) => { const o = r.scoruri && r.scoruri[cheie(x)]; return o ? Number(o.s) : 0; };
  const mediiItem = (rows) => itemi.map((x) => medieL(rows.map((r) => sc(r, x))));
  const mS = mediiScoala || mediiItem(fs), nS = notaScoala !== undefined && notaScoala !== null ? Number(notaScoala) : medieL(fs.map((r) => Number(r.nota)));
  const clase = new Map();
  fs.forEach((r) => { if (!clase.has(r.clasa)) clase.set(r.clasa, fs.filter((z) => z.clasa === r.clasa)); });
  const subiecte = [...new Set(itemi.map((x) => x.subiect_nr))];
  const iesire = [];
  fs.filter((r) => !clasa || r.clasa === clasa).forEach((r) => {
    const rc = clase.get(r.clasa), mediiClasa = mediiItem(rc), notaClasa = medieL(rc.map((z) => Number(z.nota)));
    const maxim = [], partial = [], zero = [], gresite = [], fara = [], pe = [];
    let corp = "";
    subiecte.forEach((sn) => {
      const ix = itemi.map((x, i) => [x, i]).filter(([x]) => x.subiect_nr === sn);
      const tot = ix.reduce((a, [x]) => a + Number(x.puncte), 0), ob = ix.reduce((a, [x]) => a + sc(r, x), 0), mc = ix.reduce((a, [, i]) => a + (mediiClasa[i] || 0), 0), ms = ix.reduce((a, [, i]) => a + (mS[i] || 0), 0);
      corp += "<tr class=\"sj\"><td>" + esc(ix[0][0].subiect) + "</td><td class=\"n\">" + fmt(ob) + "</td><td class=\"n\">" + fmt(tot) + "</td><td>" + (tot ? Math.round(ob * 100 / tot) + "%" : "") + "</td><td></td><td class=\"n\">" + fmt(mc) + "</td><td class=\"n\">" + fmt(ms) + "</td></tr>";
      pe.push(ix[0][0].subiect + ": " + fmt(ob) + " din " + fmt(tot) + " puncte" + (tot ? " (" + Math.round(ob * 100 / tot) + "%)" : "") + ". Media clasei: " + fmt(mc) + ".");
      ix.forEach(([x, i]) => {
        const pt = Number(x.puncte), s = sc(r, x), o = r.scoruri && r.scoruri[cheie(x)], lit = o ? o.l : null, grila = x.tip === "grila";
        if (pt > 0 && s >= pt) maxim.push(nume(x)); else if (s > 0) partial.push(nume(x)); else zero.push(nume(x));
        let ras = "";
        if (grila) { if (!lit) { ras = "—"; fara.push(nume(x)); } else if (lit === x.raspuns) ras = lit + " ✓"; else { ras = lit + " (corect " + (x.raspuns || "?") + ")"; gresite.push(nume(x) + " (ales " + lit + ", corect " + (x.raspuns || "?") + ")"); } }
        corp += "<tr><td>" + esc(nume(x)) + "</td><td class=\"n\"><b>" + fmt(s) + "</b></td><td class=\"n\">" + fmt(pt) + "</td><td><span class=\"bara\"><i style=\"width:" + (pt > 0 ? Math.min(100, Math.round(s * 100 / pt)) : 0) + "%\"></i></span></td><td>" + esc(ras) + "</td><td class=\"n\">" + fmt(mediiClasa[i] || 0) + "</td><td class=\"n\">" + fmt(mS[i] || 0) + "</td></tr>";
      });
    });
    const li = (t, l) => (l.length ? "<li>" + t + ": " + esc(l.join(", ")) + ".</li>" : "");
    const html = "<section class=\"fisa" + (itemi.length > 40 ? " c m" : itemi.length > 22 ? " c" : "") + "\"><div class=\"antet\">Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești</div><h1>Fișa rezultatelor · " + esc(q.eticheta) + "</h1>" +
      "<div class=\"date\">Elev: <b>" + esc(r.nume) + "</b> · Clasa: <b>" + esc(r.clasa) + "</b>" + (q.data ? " · Data probei: " + esc(fmtData(q.data)) : "") + "</div>" +
      "<div class=\"nota\"><span>Nota finală</span><b>" + nz(r.nota) + "</b><span>Media clasei: " + nz(notaClasa) + " · Media școlii: " + nz(nS) + "</span></div>" +
      "<table><tr><th>Item</th><th class=\"n\">Obținut</th><th class=\"n\">Maxim</th><th>Distribuție</th><th>Răspuns la grilă</th><th class=\"n\">Media clasei</th><th class=\"n\">Media școlii</th></tr>" + corp + "</table>" +
      "<h3>Observații</h3><ul><li>Nota finală: " + nz(r.nota) + ". Media clasei: " + nz(notaClasa) + ". Media școlii: " + nz(nS) + ".</li>" + pe.map((t) => "<li>" + esc(t) + "</li>").join("") +
      li("Punctaj maxim la itemii", maxim) + li("Punctaj parțial la itemii", partial) + li("0 puncte la itemii", zero) + li("Grile cu alt răspuns decât cel corect", gresite) + li("Grile fără răspuns", fara) + "</ul></section>";
    iesire.push({ elev_id: r.elev_id, nume: r.nume, clasa: r.clasa, html });
  });
  return iesire;
}

// Grupează fișele pe elev (toate probele elevului la rând) și le ordonează după clasă și nume.
export function grupeazaPeElev(liste) {
  const pagini = new Map();
  liste.forEach((e) => { if (!pagini.has(e.elev_id)) pagini.set(e.elev_id, { elev_id: e.elev_id, nume: e.nume, clasa: e.clasa, p: [] }); pagini.get(e.elev_id).p.push(e.html); });
  return [...pagini.values()].sort((a, b) => ro(a.clasa, b.clasa) || ro(a.nume, b.nume));
}

// Previzualizare pe ecran (pagini A4) înainte de tipărire. lista = rezultatul lui grupeazaPeElev().
export function previzualizeazaFise(lista, titlu, css, introducere, etichetaUnu) {
  const CSS = css || CSS_FISA;
  const doc = "<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:12px;margin:0;background:#cfd4d7;padding:12px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #000;padding:4px 6px;text-align:left}" + CSS +
    ".fisa,.rap{background:#fff;width:210mm;min-height:297mm;box-sizing:border-box;padding:14mm;margin:0 auto 14px;box-shadow:0 1px 6px rgba(0,0,0,.35);page-break-after:auto}.fisa:last-child,.rap:last-child{page-break-after:auto}.elev-bloc{scroll-margin-top:12px}</style></head><body>" +
    lista.map((e, i) => "<div class=\"elev-bloc\" id=\"e" + i + "\">" + e.p.join("") + "</div>").join("") + "</body></html>";
  const f = h("iframe", { class: "fisa-prev", title: "Previzualizare fișe", style: "width:100%;height:calc(94vh - 200px);min-height:300px;border:1px solid var(--line);border-radius:10px;background:#cfd4d7" });
  const sel = h("select", { "aria-label": "Alege elevul", onchange: () => { const d = f.contentDocument; const el = d && d.getElementById("e" + sel.value); if (el) el.scrollIntoView(); } },
    lista.map((e, i) => h("option", { value: String(i), text: e.clasa + " · " + e.nume })));
  const doar = h("button", { class: "btn neutru mic", type: "button", text: etichetaUnu || "Tipărește fișa elevului ales", onclick: () => { const e = lista[Number(sel.value)]; if (e) tipareste(e.p.join(""), CSS); } });
  const toate = h("button", { class: "btn mic", type: "button", text: "Tipărește toate (" + lista.length + ")", onclick: () => tipareste(lista.map((e) => e.p.join("")).join(""), CSS) });
  const fund = fereastra(titlu || "Fișe pe elev", h("div", null,
    h("p", { class: "mic", text: introducere || "Așa arată fișele la tipărire: fiecare elev pe câte o pagină A4. Alege un elev ca să-l vezi, apoi tipărește." }),
    h("div", { class: "ex-stat-filtre" }, sel, doar, toate, h("button", { class: "btn neutru mic", type: "button", text: "Închide", onclick: inchideFereastra })), f), { focus: "select" });
  const foaie = fund.querySelector(".foaie");
  if (foaie) foaie.style.cssText += ";width:min(980px,96vw);max-width:96vw;max-height:96vh;overflow:auto";
  f.srcdoc = doc;
  f.addEventListener("load", () => { const d = f.contentDocument; if (d && d.body) { const z = Math.min(1, (f.clientWidth - 24) / 794); if (z < 1) d.body.style.zoom = String(z); } });
}

// Previzualizare generică (un document A4 pe ecran, cu aceleași reguli de pagină ca la tipărire).
// butoane: funcție (iframe) => [elemente]; tipărirea se face chiar din previzualizare, deci iese exact ce se vede.
export function previzualizeazaDoc(titlu, html, css, butoane) {
  const doc = "<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:12px;margin:0;background:#cfd4d7;padding:12px}" +
    ".pag{background:#fff;width:210mm;box-sizing:border-box;padding:14mm;margin:0 auto;min-height:297mm;box-shadow:0 1px 6px rgba(0,0,0,.35)}@media print{body{background:#fff;padding:0}.pag{width:auto;padding:0;margin:0;min-height:0;box-shadow:none}}" +
    (css || "") + "</style></head><body><div class=\"pag\">" + html + "</div></body></html>";
  const f = h("iframe", { class: "fisa-prev", title: "Previzualizare", style: "width:100%;height:calc(94vh - 190px);min-height:300px;border:1px solid var(--line);border-radius:10px;background:#cfd4d7" });
  const tipar = h("button", { class: "btn mic", type: "button", text: "Tipărește", onclick: () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* tipărirea blocată */ } } });
  const fund = fereastra(titlu, h("div", null,
    h("p", { class: "mic", text: "Așa arată pe hârtie (A4). Tipărirea iese exact ca în previzualizare." }),
    h("div", { class: "ex-stat-filtre" }, tipar, (butoane ? butoane(f) : []), h("button", { class: "btn neutru mic", type: "button", text: "Închide", onclick: inchideFereastra })), f), { focus: "button" });
  const foaie = fund.querySelector(".foaie");
  if (foaie) foaie.style.cssText += ";width:min(980px,96vw);max-width:96vw;max-height:96vh;overflow:auto";
  f.srcdoc = doc;
  f.addEventListener("load", () => { const d = f.contentDocument; if (d && d.body) { const z = Math.min(1, (f.clientWidth - 24) / 794); if (z < 1) d.body.style.zoom = String(z); } });
}
