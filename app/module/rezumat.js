// Rezumatul săptămânii (doar conducerea): ce urmează în școală, calculat pentru orice săptămână, plus arhiva rezumatelor trimise luni dimineața.
// Calculul se face pe server (funcția „rezumat_saptamanal_calculeaza”, cu drept doar pentru administrator, director și director adjunct).
import { db, h, umple, iso, fmtData } from "../core.js?v=20261226m";
import { capPagina, mesaj, arataMesaj } from "../ui.js?v=20261226m";

const LUNI = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
const PRAG_NUME = 6; // peste atâtea persoane se arată doar numărul, cu buton pentru nume
const zi = (s) => { const [a, l, d] = String(s).split("-").map(Number); return new Date(a, l - 1, d); };
const adauga = (s, n) => { const d = zi(s); d.setDate(d.getDate() + n); return iso(d); };
const scurt = (s) => (s ? s.slice(8, 10) + "/" + s.slice(5, 7) : "");
const interval = (a, b) => (a === b ? fmtData(a) : fmtData(a) + " – " + fmtData(b));
const lunaText = (l) => { const [a, m] = String(l).split("-"); return LUNI[Number(m) - 1] + " " + a; };
const zileText = (n) => n + (n === 1 ? " zi" : (n % 100 === 0 || n % 100 >= 20) ? " de zile" : " zile");
const stareText = (s) => ({ in_lucru: "în lucru", "lipsește": "nu a fost început", inchis: "închis" })[s] || String(s || "").replace(/_/g, " ");

function lunaCurenta() {
  const d = new Date(), n = d.getDay(); // 0 = duminică
  d.setDate(d.getDate() + (n === 0 ? 1 : n === 6 ? 2 : 1 - n)); // sâmbăta și duminica: săptămâna următoare
  return iso(d);
}

function sectiune(titlu, ...corp) { return h("section", { class: "card", style: "margin-top:12px" }, h("h2", { text: titlu }), ...corp); }
const nimic = () => h("p", { class: "mic", text: "Nimic de semnalat." });
const lista = (randuri) => h("ul", { style: "margin:6px 0 0;padding-left:20px" }, ...randuri.map((r) => h("li", { style: "margin:4px 0" }, r)));

function absente(c) {
  const grupuri = c.absente || [];
  if (!grupuri.length) return nimic();
  return lista(grupuri.map((g) => {
    const eticheta = g.tip + ", " + interval(g.de_la, g.pana_la) + ": ";
    const nume = (g.nume || []).join(", ");
    if (g.numar <= PRAG_NUME) return h("span", null, h("b", { text: eticheta }), nume);
    const lista_nume = h("div", { class: "mic", style: "margin-top:4px", text: nume, hidden: true });
    const btn = h("button", { class: "btn sec", type: "button", style: "margin-top:6px", text: "Arată numele" });
    btn.addEventListener("click", () => { lista_nume.hidden = !lista_nume.hidden; btn.textContent = lista_nume.hidden ? "Arată numele" : "Ascunde numele"; });
    return h("span", null, h("b", { text: eticheta }), g.numar + " persoane", h("div", null, btn), lista_nume);
  }));
}

function oreNeacoperite(c) {
  const o = c.ore_neacoperite || [];
  if (!o.length) return nimic();
  return lista(o.map((x) => h("span", null, h("b", { text: fmtData(x.data) + ", ora " + x.ora + (x.clasa ? ", clasa " + x.clasa : "") }), " – absent: " + x.absent)));
}

function inlocuitori(c) {
  const o = c.inlocuitori_fara_raspuns || [];
  if (!o.length) return null;
  return sectiune("Înlocuitori care nu au răspuns încă", lista(o.map((x) => h("span", null, h("b", { text: x.absent }), " → " + x.inlocuitor + " (" + interval(x.de_la, x.pana_la) + ")"))));
}

function cereri(c) {
  const o = c.cereri_in_asteptare || [];
  if (!o.length) return nimic();
  return lista(o.map((x) => h("span", null, h("b", { text: x.nume }), " – " + x.categorie + ", " + interval(x.de_la, x.pana_la) + "; în așteptare de " + zileText(x.zile_asteptare) + (x.trecuta ? " (perioada a trecut)" : ""))));
}

function pontaj(c) {
  const p = c.pontaj || {};
  const rd = [];
  (p.luni_neinchise || []).forEach((x) => rd.push(h("span", null, h("b", { text: "Pontajul pe " + lunaText(x.luna) }), ": " + stareText(x.stare))));
  if (p.luna_curenta) rd.push(h("span", null, "Luna curentă, " + lunaText(p.luna_curenta.luna) + ": " + stareText(p.luna_curenta.stare)));
  return rd.length ? lista(rd) : nimic();
}

function rezumat(c) {
  const fel = h("div", null);
  const inl = inlocuitori(c);
  umple(fel,
    h("p", { class: "mic", text: "Săptămâna " + interval(c.luni, c.vineri) }),
    sectiune("1. Absențe și învoiri aprobate", absente(c)),
    sectiune("2. Ore fără înlocuitor", oreNeacoperite(c)),
    inl,
    sectiune("3. Cereri în așteptare", cereri(c)),
    sectiune("4. Pontaj", pontaj(c)));
  return fel;
}

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const tab = h("div", { class: "segment", role: "tablist" });
  const corp = h("div", null);
  let vedere = "sapt", luni = lunaCurenta();
  umple(zona, capPagina("Rezumatul săptămânii", "Ce urmează în școală: absențe, ore fără înlocuitor, cereri, pontaj"), msg, tab, corp);

  async function saptamana() {
    arataMesaj(msg, "");
    const ant = h("button", { class: "btn sec", type: "button", style: "flex:1;min-width:0;padding-left:8px;padding-right:8px", text: "‹ Anterioară", onclick: () => { luni = adauga(luni, -7); saptamana(); } });
    const urm = h("button", { class: "btn sec", type: "button", style: "flex:1;min-width:0;padding-left:8px;padding-right:8px", text: "Următoare ›", onclick: () => { luni = adauga(luni, 7); saptamana(); } });
    const acum = h("button", { class: "btn sec", type: "button", style: "flex:1;min-width:0;padding-left:8px;padding-right:8px", text: "Aceasta", onclick: () => { luni = lunaCurenta(); saptamana(); } });
    const rezultat = h("div", null, h("p", { class: "mic", text: "Se calculează…" }));
    umple(corp, h("div", { style: "display:flex;gap:8px;margin:10px 0" }, ant, acum, urm), rezultat);
    const { data, error } = await db.rpc("rezumat_saptamanal_calculeaza", { p_luni: luni });
    if (error || !data) { umple(rezultat); arataMesaj(msg, "Rezumatul nu a putut fi calculat. Încearcă din nou."); return; }
    umple(rezultat, rezumat(data));
  }

  async function arhiva() {
    arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.from("rezumate_saptamanale").select("luni,continut,trimis_la").order("luni", { ascending: false }).limit(30);
    if (error) { umple(corp); arataMesaj(msg, "Arhiva nu a putut fi încărcată. Încearcă din nou."); return; }
    if (!data || !data.length) { umple(corp, h("p", { class: "mic", text: "Nu s-a trimis încă niciun rezumat. Primul se trimite luni la 07:30, în prima zi lucrătoare de după vacanță." })); return; }
    const detaliu = h("div", null);
    const butoane = data.map((r) => h("button", { class: "btn sec", type: "button", text: interval(r.luni, adauga(r.luni, 4)) + (r.trimis_la ? "" : " (netrimis)"), onclick: () => umple(detaliu, rezumat(r.continut)) }));
    umple(corp, h("div", { class: "rand-btn", style: "margin:10px 0;flex-wrap:wrap" }, ...butoane), detaliu);
    butoane[0].click();
  }

  async function arata(v) {
    vedere = v;
    umple(tab, [["sapt", "Pe săptămână"], ["arhiva", "Trimise luni dimineața"]].map(([k, et]) =>
      h("button", { type: "button", role: "tab", "aria-selected": String(k === v), onclick: () => arata(k), text: et })));
    if (v === "sapt") await saptamana(); else await arhiva();
  }
  await arata(vedere);
}
