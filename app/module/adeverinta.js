// Adeverința de participare la simulare: model de tipărit (A4), folosit în Documente și în modulul probei.
const esc = (t) => String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fd = (z) => (z ? String(z).slice(0, 10).split("-").reverse().join("/") : "");
// „o lucrare”, „5 lucrări”, „23 de lucrări”, „119 lucrări”, „120 de lucrări”
const lucrari = (n) => (n === 1 ? "o lucrare" : (n % 100 >= 1 && n % 100 <= 19 ? n + " lucrări" : n + " de lucrări"));
const nrLucrari = (n) => (n !== null && n !== undefined && Number(n) > 0 ? ", evaluând un număr de " + lucrari(Number(n)) : "");
const DIRECTOR = "prof. Cătălin Ionuț BAZILUC";

export function tipareste(titlu, corpHtml, css) {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.append(f);
  const d = f.contentWindow.document;
  d.open();
  d.write("<!doctype html><html lang=\"ro\"><head><meta charset=\"utf-8\"><title>" + esc(titlu) + "</title><style>@page{size:A4;margin:18mm}body{font-family:'Times New Roman',Times,serif;color:#000;font-size:14px;line-height:1.5}" + (css || "") + "</style></head><body>" + corpHtml + "</body></html>");
  d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* tipărirea blocată */ } setTimeout(() => f.remove(), 60000); }, 400);
}

// a = rezultatul funcției adeverinta_date
export function tiparesteAdeverinta(a) {
  const adr = a.sex === "f" ? "doamna" : a.sex === "m" ? "domnul" : "domnul/doamna";
  const logo = location.origin + "/logo-scoala.jpg";
  const corp = "<div class=\"cap\"><img src=\"" + esc(logo) + "\" alt=\"\" style=\"height:70px\"><div><b>LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU”</b><br><b>BELCEȘTI</b></div></div>" +
    "<p class=\"nr\">Nr. " + esc(a.nr) + " din " + esc(fd(a.data_inreg)) + "</p>" +
    "<h1>ADEVERINȚĂ</h1>" +
    "<p class=\"t\">Se adeverește prin prezenta că " + adr + " <b>" + esc(a.nume) + "</b>, cadru didactic la Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești, a participat în data de <b>" + esc(fd(a.data_proba)) + "</b> la <b>" + esc(a.titlu) + "</b>" + ("detalii" in a ? (a.detalii ? " (" + esc(a.detalii) + ")" : "") : " (disciplina " + esc(a.disciplina) + ", clasa " + esc(a.clasa) + ")") + ", organizată la nivelul unității de învățământ, în calitate de <b>" + esc(a.functii) + "</b>" + nrLucrari(a.nr_lucrari) + ".</p>" +
    "<p class=\"t\">Prezenta adeverință se eliberează pentru a-i servi la dosarul personal.</p>" +
    "<div class=\"semn\"><div><b>Director,</b><br>" + esc(DIRECTOR) + "</div><div class=\"stamp\">L.S.</div></div>";
  tipareste("Adeverință " + a.nr, corp, ".cap{display:flex;align-items:center;gap:14px;text-align:left;margin-bottom:26px}.nr{margin:0 0 30px}h1{text-align:center;letter-spacing:.2em;font-size:22px;margin:30px 0}.t{text-align:justify;text-indent:30px;margin:0 0 14px}.semn{display:flex;justify-content:space-between;align-items:flex-end;margin-top:70px}.stamp{color:#666}");
}
