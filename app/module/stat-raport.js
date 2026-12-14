// Raportul pe elev (A4, alb-negru): pe fiecare item, punctajul dat de evaluatori, ce a făcut elevul și ce are de făcut.
// Comentariile sunt scrise după corectarea oficială; punctajele nu se schimbă niciodată din raport.
import { fmtData } from "../core.js?v=20261209zo";
import { esc, fmt, nz } from "./stat-fise.js?v=20261209zo";

const text = (t) => esc(t).replace(/\n/g, "<br>");

export const CSS_RAPORT = ".rap{page-break-after:always;font-size:10.5px;line-height:1.3}.rap:last-child{page-break-after:auto}.rap .antet{font-size:10px;letter-spacing:.04em;text-transform:uppercase;border-bottom:2px solid #000;padding-bottom:3px}.rap h1{font-size:16px;margin:8px 0 2px}.rap .date{margin-bottom:6px;font-size:11.5px}.rap .nota{display:flex;align-items:center;gap:14px;border:2px solid #000;padding:6px 10px;margin:6px 0 8px}.rap .nota b{font-size:30px;line-height:1}.rap .nota span{font-size:11px}.rap h3.sj{background:#000;color:#fff;font-size:11px;margin:9px 0 3px;padding:3px 6px;-webkit-print-color-adjust:exact;print-color-adjust:exact;page-break-after:avoid}.rap p.gr{margin:3px 0 4px;font-size:10.5px}.rap table{margin-top:2px;table-layout:fixed}.rap tr{page-break-inside:avoid}.rap th,.rap td{padding:2px 5px;font-size:10px;vertical-align:top}.rap th{background:#fff}.rap td.i,.rap th.i{width:9%;white-space:nowrap}.rap td.n,.rap th.n{width:11%;text-align:right;white-space:nowrap}.rap td.c,.rap th.c{width:34%}.rap td.o,.rap th.o{width:46%}.rap.c{font-size:9.5px}.rap.c th,.rap.c td{font-size:9px;padding:1px 4px}.rap.m{font-size:8.5px}.rap.m th,.rap.m td{font-size:8px;padding:0 3px;line-height:1.2}.rap .ft{margin-top:8px;font-size:9px}";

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
      corp += "<h3 class=\"sj\">" + esc(ix[0].subiect) + " · " + fmt(obs) + " din " + fmt(tot) + " puncte</h3>";
      const grile = ix.filter((x) => x.tip === "grila"), alte = ix.filter((x) => x.tip !== "grila" || com(x).c || com(x).o);
      if (grile.length) {
        corp += "<p class=\"gr\"><b>Grile:</b> " + grile.map((x) => {
          const l = lit(x);
          if (!l) return esc(x.nume) + " ✗ (fără răspuns, corect " + esc(x.raspuns || "?") + ")";
          return l === x.raspuns ? esc(x.nume) + " ✓" : esc(x.nume) + " ✗ (ai ales " + esc(l) + ", corect " + esc(x.raspuns || "?") + ")";
        }).join(" · ") + "</p>";
      }
      if (alte.length) {
        const bune = alte.filter((x) => sc(x) >= Number(x.puncte) && !com(x).c && !com(x).o), cu = alte.filter((x) => !bune.includes(x));
        if (bune.length) corp += "<p class=\"gr\"><b>Itemi cu punctaj maxim:</b> " + bune.map((x) => esc(x.nume)).join(" · ") + "</p>";
        if (cu.length) {
          corp += "<table><tr><th class=\"i\">Item</th><th class=\"n\">Punctaj</th><th class=\"c\">Comentariu</th><th class=\"o\">Observații și indicații</th></tr>" + cu.map((x) => {
            const c = com(x);
            return "<tr><td class=\"i\">" + esc(x.nume) + "</td><td class=\"n\"><b>" + fmt(sc(x)) + "</b> / " + fmt(Number(x.puncte)) + "</td><td class=\"c\">" + (c.c ? text(c.c) : "—") + "</td><td class=\"o\">" + (c.o ? text(c.o) : "—") + "</td></tr>";
          }).join("") + "</table>";
        }
      }
    });
    const html = "<section class=\"rap" + clasaCss + "\"><div class=\"antet\">Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești</div><h1>Raport pe elev · " + esc(q.eticheta) + "</h1>" +
      "<div class=\"date\">Elev: <b>" + esc(r.nume) + "</b> · Clasa: <b>" + esc(r.clasa) + "</b>" + (q.data ? " · Data probei: " + esc(fmtData(q.data)) : "") + "</div>" +
      "<div class=\"nota\"><span>Nota finală</span><b>" + nz(r.nota) + "</b><span>Punctaj la itemi: " + fmt(ob) + " din " + fmt(maxTot) + "</span></div>" + corp + "</section>";
    return { elev_id: r.elev_id, nume: r.nume, clasa: r.clasa, html };
  });
}
