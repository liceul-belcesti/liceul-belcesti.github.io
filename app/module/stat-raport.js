// Raportul pe elev (A4, alb-negru): pe fiecare item, punctajul dat de evaluatori, ce a făcut elevul și ce are de făcut.
// Comentariile sunt scrise după corectarea oficială; punctajele nu se schimbă niciodată din raport.
import { fmtData } from "../core.js?v=20261209zq";
import { esc, fmt, nz } from "./stat-fise.js?v=20261209zq";

const et = (x) => (/^\d/.test(x.nume) ? (x.tip === "grila" ? "Grila " : "Item ") + x.nume : x.nume);
const text = (t) => esc(t).replace(/\n/g, "<br>");

export const CSS_RAPORT = ".rap{page-break-after:always;font-size:10.5px;line-height:1.3}.rap:last-child{page-break-after:auto}.rap .antet{font-size:10px;letter-spacing:.04em;text-transform:uppercase;border-bottom:2px solid #000;padding-bottom:3px}.rap h1{font-size:16px;margin:8px 0 2px}.rap .date{margin-bottom:6px;font-size:11.5px}.rap .nota{display:flex;align-items:center;gap:14px;border:2px solid #000;padding:6px 10px;margin:6px 0 8px}.rap .nota b{font-size:30px;line-height:1}.rap .nota span{font-size:11px}.rap h3.sj{display:flex;justify-content:space-between;background:#000;color:#fff;font-size:12.5px;margin:12px 0 0;padding:4px 8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;page-break-after:avoid}.rap table{width:100%;border-collapse:collapse;table-layout:fixed}.rap th,.rap td{border:1.5px solid #000;padding:3px 6px;vertical-align:top;text-align:left;font-size:10px}.rap th{background:#dcdcdc;font-size:9px;text-transform:uppercase;letter-spacing:.05em;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rap th.a,.rap td.a{width:30%}.rap th.b,.rap td.b{width:34%}.rap th.d,.rap td.d{width:36%}.rap tr{page-break-inside:avoid}.rap thead{display:table-header-group}.rap thead tr{break-after:avoid}.rap tbody tr:first-child{break-before:avoid}.rap td.a .ni{display:flex;justify-content:space-between;gap:6px;font-size:11px;margin-bottom:2px}.rap td.a .ni b.p{white-space:nowrap}.rap .st{display:inline-block;font-weight:bold;font-size:11px;padding:0 6px;margin-bottom:2px;border:1.5px solid #000}.rap .st.rau{background:#000;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rap .st.par{background:#dcdcdc;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rap .st.bun{border-color:transparent;padding-left:0}.rap tr.ok td{padding-top:1px;padding-bottom:1px}.rap tr.ok td.a .ni{margin:0}.rap.c{font-size:9.5px}.rap.c th,.rap.c td{font-size:9px;padding:2px 4px}.rap.m{font-size:8.5px}.rap.m th,.rap.m td{font-size:8px;padding:1px 3px;line-height:1.2}.rap .ft{margin-top:8px;font-size:9px}";

// q = { eticheta, data }; itemi = lista itemilor probei (subiect_nr, subiect, item_nr, nume, tip, puncte, raspuns);
// rs = rândurile din examen_rapoarte_citeste (elev_id, nume, clasa, nota, scoruri, comentarii).
// Întoarce [{ elev_id, nume, clasa, html }]; grupeazaPeElev() le pune pe elev, apoi previzualizeazaFise / tipareste.
export function rapoarteProba({ q, itemi, rs, clasa }) {
  if (!itemi.length) return [];
  const cheie = (x) => x.subiect_nr + "-" + x.item_nr;
  const subiecte = [...new Set(itemi.map((x) => x.subiect_nr))];
  const nrAlte = itemi.filter((x) => x.tip !== "grila").length;
  const clasaCss = nrAlte > 60 ? " c m" : nrAlte > 40 ? " c" : "";
  const maxTot = itemi.reduce((a, x) => a + Number(x.puncte), 0);
  return (rs || []).filter((r) => !clasa || r.clasa === clasa).map((r) => {
    const sc = (x) => { const o = r.scoruri && r.scoruri[cheie(x)]; return o ? Number(o.s) : 0; };
    const lit = (x) => { const o = r.scoruri && r.scoruri[cheie(x)]; return o ? o.l : null; };
    const com = (x) => (r.comentarii && r.comentarii[cheie(x)]) || {};
    const ob = itemi.reduce((a, x) => a + sc(x), 0);
    let corp = "";
    subiecte.forEach((sn) => {
      const ix = itemi.filter((x) => x.subiect_nr === sn);
      const tot = ix.reduce((a, x) => a + Number(x.puncte), 0), obs = ix.reduce((a, x) => a + sc(x), 0);
      corp += "<h3 class=\"sj\"><span>" + esc(ix[0].subiect) + "</span><span>" + fmt(obs) + " din " + fmt(tot) + " puncte</span></h3>";
      corp += "<table><thead><tr><th class=\"a\">Ce ai făcut</th><th class=\"b\">Corect / Incorect / Parțial corect</th><th class=\"d\">Ce trebuie îmbunătățit</th></tr></thead><tbody>" + ix.map((x) => {
        const c = com(x), l = lit(x), gr = x.tip === "grila", mx = Number(x.puncte), pct = sc(x);
        const stare = (gr ? l && l === x.raspuns : pct >= mx) ? "bun" : pct > 0 ? "par" : "rau";
        const eti = stare === "bun" ? "✓ Corect" : stare === "par" ? "½ Parțial corect" : "✗ Incorect";
        const ales = gr ? (l ? "Ai ales " + esc(l) + "." : "Nu ai dat răspuns.") : "";
        const cc = (c.c ? text(c.c) : "") || ales || (stare === "bun" ? "" : "—");
        const ee = c.e ? text(c.e) : gr && stare !== "bun" ? "Răspunsul corect este " + esc((x.raspuns || "?").toUpperCase()) + "." : "";
        return "<tr class=\"" + (stare === "bun" && !c.c && !c.e && !c.o ? "ok" : "") + "\"><td class=\"a\"><div class=\"ni\"><b>" + esc(et(x)) + "</b><b class=\"p\">" + fmt(pct) + " / " + fmt(mx) + "</b></div>" + cc + "</td>" +
          "<td class=\"b\"><span class=\"st " + stare + "\">" + eti + "</span>" + (ee ? "<br>" + ee : "") + "</td>" +
          "<td class=\"d\">" + (c.o ? text(c.o) : "") + "</td></tr>";
      }).join("") + "</tbody></table>";
    });
    const html = "<section class=\"rap" + clasaCss + "\"><div class=\"antet\">Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești</div><h1>Raport pe elev · " + esc(q.eticheta) + "</h1>" +
      "<div class=\"date\">Elev: <b>" + esc(r.nume) + "</b> · Clasa: <b>" + esc(r.clasa) + "</b>" + (q.data ? " · Data probei: " + esc(fmtData(q.data)) : "") + "</div>" +
      "<div class=\"nota\"><span>Nota finală</span><b>" + nz(r.nota) + "</b><span>Punctaj la itemi: " + fmt(ob) + " din " + fmt(maxTot) + "</span></div>" + corp + "</section>";
    return { elev_id: r.elev_id, nume: r.nume, clasa: r.clasa, html };
  });
}
