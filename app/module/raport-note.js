// Raportul simulării pentru o clasă: nota fiecărui elev și punctajul pe itemi/subitemi (media celor doi evaluatori).
// Folosit de profesorul disciplinei și diriginte (Documentele mele) și de administrator (modulul probei).
import { h } from "../core.js?v=20261209zh";
import { tipareste } from "./adeverinta.js?v=20261209zh";

const esc = (t) => String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nr = (x) => (x === null || x === undefined || x === "" ? "" : (Number(x).toFixed(2).replace(/\.?0+$/, "") || "0").replace(".", ","));
const fd = (z) => (z ? String(z).slice(0, 10).split("-").reverse().join("/") : "");

// Calculează tot ce se afișează: coloane, rânduri, medii, distribuția notelor
export function pregateste(d) {
  const coloane = [];
  (d.subiecte || []).forEach((s) => (s.itemi || []).forEach((i) => coloane.push({ cheie: i.cheie, nume: i.nume, max: Number(i.puncte), subiect: s.nume })));
  const elevi = (d.elevi || []).map((e) => ({ nume: e.nume, stare: e.stare, nota: e.nota === null || e.nota === undefined ? null : Number(e.nota), puncte: e.puncte || null }));
  const cuNota = elevi.filter((e) => e.nota !== null);
  const media = cuNota.length ? Math.floor((cuNota.reduce((a, e) => a + e.nota, 0) / cuNota.length) * 100) / 100 : null;
  const medii = {};
  coloane.forEach((c) => {
    const v = cuNota.map((e) => (e.puncte && e.puncte[c.cheie] !== undefined ? Number(e.puncte[c.cheie]) : null)).filter((x) => x !== null);
    medii[c.cheie] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  });
  const distributie = [["sub 5", (n) => n < 5], ["5 – 6,99", (n) => n >= 5 && n < 7], ["7 – 8,99", (n) => n >= 7 && n < 9], ["9 – 10", (n) => n >= 9]].map(([e, f]) => [e, cuNota.filter((x) => f(x.nota)).length]);
  const fara = elevi.length - cuNota.length;
  return { coloane, elevi, media, medii, distributie, fara, oficiu: Number(d.oficiu || 0) };
}

const etichetaStare = (e) => (e.stare === "incarcat" ? "Fără notă finală" : "Absent / fără lucrare");

export function construiesteRaport(d) {
  const r = pregateste(d);
  const grupuri = [];
  r.coloane.forEach((c) => { const u = grupuri[grupuri.length - 1]; if (u && u.nume === c.subiect) u.n++; else grupuri.push({ nume: c.subiect, n: 1 }); });
  const antet1 = h("tr", null, h("th", { rowspan: 2, text: "Nr." }), h("th", { rowspan: 2, class: "rn-elev", text: "Elev" }), h("th", { rowspan: 2, text: "Nota" }),
    grupuri.map((g) => h("th", { colspan: g.n, class: "rn-sub", text: g.nume })));
  const antet2 = h("tr", null, r.coloane.map((c) => h("th", { class: "rn-it", title: c.subiect + " · item " + c.nume + " (max. " + nr(c.max) + ")" }, h("span", { text: c.nume }), h("small", { text: "/" + nr(c.max) }))));
  const randuri = r.elevi.map((e, i) => h("tr", null, h("td", { text: String(i + 1) }), h("td", { class: "rn-elev", text: e.nume }),
    e.nota !== null ? h("td", { class: "rn-nota", text: nr(e.nota) }) : h("td", { class: "rn-lipsa", colspan: 1 + r.coloane.length, text: etichetaStare(e) }),
    e.nota !== null ? r.coloane.map((c) => h("td", { text: e.puncte && e.puncte[c.cheie] !== undefined ? nr(e.puncte[c.cheie]) : "" })) : null));
  const sub = h("tr", { class: "rn-medie" }, h("td", { colspan: 2, text: "Media clasei" }), h("td", { class: "rn-nota", text: r.media === null ? "" : nr(r.media) }), r.coloane.map((c) => h("td", { text: r.medii[c.cheie] === null ? "" : nr(r.medii[c.cheie]) })));
  return h("div", { class: "rn" },
    h("div", { class: "rn-sumar" }, h("span", null, h("b", { text: String(r.elevi.length) }), " elevi în clasă · ", h("b", { text: String(r.elevi.length - r.fara) }), " cu notă finală", r.fara ? " · " + r.fara + " fără notă (absenți sau fără lucrare)" : ""),
      h("span", { text: "Distribuția notelor: " + r.distributie.map(([e, n]) => e + ": " + n).join(" · ") })),
    h("div", { class: "rn-scroll" }, h("table", { class: "rn-tab" }, h("thead", null, antet1, antet2), h("tbody", null, randuri, sub))),
    r.oficiu ? h("p", { class: "mic", text: "Din nota finală fac parte și " + nr(r.oficiu) + " puncte din oficiu. Punctajul pe item este media dintre cei doi evaluatori. Itemii marcați cu număr zecimal (de exemplu 5.1) sunt subitemii itemului respectiv." }) : h("p", { class: "mic", text: "Punctajul pe item este media dintre cei doi evaluatori." }));
}

export function tiparesteRaport(d) {
  const r = pregateste(d);
  const grupuri = [];
  r.coloane.forEach((c) => { const u = grupuri[grupuri.length - 1]; if (u && u.nume === c.subiect) u.n++; else grupuri.push({ nume: c.subiect, n: 1 }); });
  const logo = location.origin + "/logo-scoala.jpg";
  const corp = "<div class=\"cap\"><img src=\"" + esc(logo) + "\" alt=\"\" style=\"height:46px\"><div><b>LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI</b></div></div>" +
    "<h2>" + esc(d.proba.titlu) + " · clasa " + esc(d.clasa) + "</h2><p class=\"m\">" + esc(d.proba.disciplina) + " · " + esc(fd(d.proba.data)) + " · note și punctaje pe itemi (media celor doi evaluatori)</p>" +
    "<table><thead><tr><th rowspan=\"2\">Nr.</th><th rowspan=\"2\" class=\"e\">Elev</th><th rowspan=\"2\">Nota</th>" + grupuri.map((g) => "<th colspan=\"" + g.n + "\">" + esc(g.nume) + "</th>").join("") + "</tr>" +
    "<tr>" + r.coloane.map((c) => "<th>" + esc(c.nume) + "<br><small>/" + esc(nr(c.max)) + "</small></th>").join("") + "</tr></thead><tbody>" +
    r.elevi.map((e, i) => "<tr><td>" + (i + 1) + "</td><td class=\"e\">" + esc(e.nume) + "</td>" + (e.nota !== null ? "<td><b>" + esc(nr(e.nota)) + "</b></td>" + r.coloane.map((c) => "<td>" + esc(e.puncte && e.puncte[c.cheie] !== undefined ? nr(e.puncte[c.cheie]) : "") + "</td>").join("") : "<td colspan=\"" + (1 + r.coloane.length) + "\" class=\"l\">" + esc(etichetaStare(e)) + "</td>") + "</tr>").join("") +
    "<tr class=\"med\"><td colspan=\"2\">Media clasei</td><td>" + esc(r.media === null ? "" : nr(r.media)) + "</td>" + r.coloane.map((c) => "<td>" + esc(r.medii[c.cheie] === null ? "" : nr(r.medii[c.cheie])) + "</td>").join("") + "</tr></tbody></table>" +
    "<p class=\"m\">Distribuția notelor: " + esc(r.distributie.map(([e, n]) => e + ": " + n).join(" · ")) + "</p>";
  tipareste("Note " + d.clasa, corp, "@page{size:A4 landscape;margin:10mm}body{font-size:11px;line-height:1.3}.cap{display:flex;align-items:center;gap:10px;margin-bottom:8px}h2{font-size:15px;margin:6px 0 2px}.m{margin:2px 0 8px;color:#333}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:2px 3px;text-align:center;font-size:10px}th small{font-weight:normal}.e{text-align:left;white-space:nowrap}.l{text-align:left;font-style:italic}.med td{font-weight:bold;background:#eee}");
}
