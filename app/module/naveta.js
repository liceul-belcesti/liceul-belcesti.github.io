// Naveta: pagina navetiștilor, cu trei butoane: Datele tale, Cerere CA navetă, Referat navetă.
// Apare doar celor marcați navetiști de administrator (administratorul o vede mereu).
import { db, h, umple, poate } from "../core.js?v=20261218l";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261218l";
import { umpleDate } from "./datelemele.js?v=20261218l";

const FILE = [
  { cod: "date", titlu: "Datele tale" },
  { cod: "cerere", titlu: "Cerere CA navetă" },
  { cod: "referat", titlu: "Referat navetă" },
];

export async function randeaza(zona) {
  const corp = h("div");
  const butoane = h("div", { class: "rand-btn", role: "tablist", style: "margin-bottom:12px;flex-wrap:wrap" });
  umple(zona, capPagina("Naveta", "Decontarea navetei", []), butoane, corp);

  const afiseaza = async (cod) => {
    [...butoane.children].forEach((b) => { const on = b.dataset.cod === cod; b.className = "btn" + (on ? "" : " neutru"); b.setAttribute("aria-selected", on ? "true" : "false"); });
    corp.replaceChildren();
    if (cod === "date") await fataDate(corp);
    else if (cod === "cerere") fataInPregatire(corp, "Cerere către consiliul de administrație", "Se discută pe rând.");
    else await fataReferat(corp);
  };
  FILE.forEach((f) => butoane.append(h("button", { type: "button", role: "tab", "data-cod": f.cod, text: f.titlu, onclick: () => afiseaza(f.cod) })));
  await afiseaza("date");
}

function fataInPregatire(corp, titlu, text) {
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: titlu })), h("p", { class: "mic", text })));
}

async function fataDate(corp) {
  const dateMele = h("div");
  umple(corp, dateMele);
  await umpleDate(dateMele);
}

async function fataReferat(corp) {
  fataInPregatire(corp, "Referat către director", "Se discută pe rând.");
  if (!poate("administrator")) return;
  const r = await db.from("naveta_setari").select("valoare").eq("cheie", "temei_legal").maybeSingle();
  const t = h("textarea", { rows: 4, maxLength: 400, value: (r.data && r.data.valoare) || "" });
  const m = mesaj("", "");
  const b = h("button", { class: "btn", type: "submit", text: "Salvează" });
  corp.append(h("form", { class: "card", novalidate: true, onsubmit: async (ev) => {
    ev.preventDefault(); b.disabled = true;
    const x = await db.rpc("naveta_setare_salveaza", { p_cheie: "temei_legal", p_valoare: t.value });
    b.disabled = false;
    arataMesaj(m, x.error ? (x.error.message.length < 120 ? x.error.message : "Nu s-a putut salva.") : "Salvat.", x.error ? "" : "ok");
  } },
    h("div", { class: "cap" }, h("h2", { text: "Temeiul legal de pe referat" })), m,
    camp("Textul care apare pe referat", t, "Vizibil doar pentru administrator. Se poate schimba dacă se modifică legea (de exemplu după 1 septembrie 2027)."),
    h("div", { class: "rand-btn" }, b)));
}
