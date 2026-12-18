// Naveta: pagina navetiștilor, cu trei butoane: Datele tale, Cerere CA navetă, Referat navetă.
// Apare doar celor marcați navetiști de administrator (administratorul o vede mereu).
import { db, h, umple, poate, azi, iso, dinIso, fmtData, LUNI, ZILE, cap1 } from "../core.js?v=20261218o";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261218o";
import { umpleDate } from "./datelemele.js?v=20261218o";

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
    else if (cod === "cerere") await fataCerere(corp);
    else await fataReferat(corp);
  };
  FILE.forEach((f) => butoane.append(h("button", { type: "button", role: "tab", "data-cod": f.cod, text: f.titlu, onclick: () => afiseaza(f.cod) })));
  await afiseaza("date");
}

function fataInPregatire(corp, titlu, text) {
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: titlu })), h("p", { class: "mic", text })));
}

// Cererea către consiliul de administrație: luna, zilele lucrate (din orar, corectate cu pontajul). Se tipărește abia din 1 a lunii următoare.
async function fataCerere(corp) {
  const acum = dinIso(azi());
  const prima = new Date(acum.getMonth() >= 8 ? acum.getFullYear() : acum.getFullYear() - 1, 8, 1); // septembrie al anului școlar curent
  const luni = [];
  for (let d = new Date(acum.getFullYear(), acum.getMonth(), 1); d >= prima; d = new Date(d.getFullYear(), d.getMonth() - 1, 1)) luni.push(new Date(d));
  const cheie = (d) => iso(new Date(d.getFullYear(), d.getMonth(), 1));
  const sel = h("select", null, ...luni.map((d, i) => h("option", { value: cheie(d), text: cap1(LUNI[d.getMonth()]) + " " + d.getFullYear(), selected: i === (luni.length > 1 ? 1 : 0) })));
  const rez = h("div");
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Cerere către consiliul de administrație" })),
    camp("Luna pentru care soliciți decontarea", sel), rez));
  const arata = async () => {
    rez.replaceChildren(h("p", { class: "mic", text: "Se încarcă…" }));
    const luna = sel.value;
    const { data, error } = await db.rpc("naveta_zile_luna", { p_luna: luna });
    if (error) { umple(rez, mesaj("Zilele nu au putut fi calculate. Încearcă din nou.")); return; }
    const zile = data || [];
    const urmatoarea = iso(new Date(dinIso(luna).getFullYear(), dinIso(luna).getMonth() + 1, 1));
    const poateTipari = azi() >= urmatoarea;
    const celula = "border:1px solid #666;padding:4px 8px";
    umple(rez,
      h("p", { style: "font-size:1.15rem;margin:8px 0" }, "Zile lucrate în lună: ", h("b", { text: String(zile.length) })),
      h("p", { class: "mic", text: "Se iau din orarul tău, corectat cu pontajul: fără zilele libere, vacanțele, concediile și învoirile pe toată ziua. O zi la două structuri se numără o singură dată." }),
      zile.length ? h("table", { style: "border-collapse:collapse;margin:8px 0" },
        h("thead", null, h("tr", null, h("th", { style: celula, text: "Data" }), h("th", { style: celula, text: "Ziua" }), h("th", { style: celula, text: "Structura" }))),
        h("tbody", null, ...zile.map((z) => h("tr", null, h("td", { style: celula, text: fmtData(z.zi) }), h("td", { style: celula, text: ZILE[dinIso(z.zi).getDay()] }), h("td", { style: celula, text: z.inlocuire ? "Suplinire" : z.structuri }))))) : h("p", { class: "mic", text: "Nu sunt zile lucrate în această lună." }),
      mesaj(poateTipari ? "Cererea pentru această lună se poate tipări." : "Cererea pentru această lună se poate tipări începând cu " + fmtData(urmatoarea) + ".", poateTipari ? "ok" : ""));
  };
  sel.addEventListener("change", arata);
  await arata();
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
