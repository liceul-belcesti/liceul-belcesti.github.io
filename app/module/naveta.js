// Naveta: pagina navetiștilor, cu trei butoane: Datele tale, Cerere CA navetă, Referat navetă.
// Apare doar celor marcați navetiști de administrator (administratorul o vede mereu).
import { db, h, umple, poate, azi, iso, dinIso, fmtData, LUNI, ZILE, cap1 } from "../core.js?v=20261225p";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261225p";
import { umpleDate } from "./datelemele.js?v=20261225p";
import { tipareste } from "./naveta-tipar.js?v=20261225p";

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

// Cererea către consiliul de administrație: luna, zilele lucrate (din orar, corectate cu pontajul). Se tipărește abia din 1 a lunii următoare.
// Lista lunilor anului școlar curent, de la septembrie până în luna curentă; implicit, luna precedentă
function alegeLuna() {
  const acum = dinIso(azi());
  const prima = new Date(acum.getMonth() >= 8 ? acum.getFullYear() : acum.getFullYear() - 1, 8, 1);
  const luni = [];
  for (let d = new Date(acum.getFullYear(), acum.getMonth(), 1); d >= prima; d = new Date(d.getFullYear(), d.getMonth() - 1, 1)) luni.push(new Date(d));
  const cheie = (d) => iso(new Date(d.getFullYear(), d.getMonth(), 1));
  return h("select", null, ...luni.map((d, i) => h("option", { value: cheie(d), text: cap1(LUNI[d.getMonth()]) + " " + d.getFullYear(), selected: i === (luni.length > 1 ? 1 : 0) })));
}

async function fataCerere(corp) {
  const sel = alegeLuna();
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
  const sumaZona = h("div");
  corp.append(sumaZona, h("div", { class: "card" }, butonTipar(sel, "cerere", "Tipărește cererea"),
    h("p", { class: "mic", text: "La prima tipărire primește număr din Registrul contabilitate (același număr și pe referat). Se tipărește după ce ai trecut bonurile în „Referat navetă”." })));
  const arataSuma = async () => {
    const { data } = await db.rpc("naveta_cerere_mea", { p_luna: sel.value });
    const r = data && data[0];
    umple(sumaZona, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Suma solicitată" })),
      r && Number(r.suma) > 0 ? h("p", { style: "font-size:1.15rem" }, "Suma cheltuielilor pentru navetă: ", h("b", { text: lei(Number(r.suma)) })) : h("p", { class: "mic", text: "Nu ai trecut încă bonurile acestei luni." }),
      h("p", { class: "mic", text: "Suma se calculează din bonurile, abonamentul sau biletele pe care le treci în „Referat navetă”." })));
  };
  sel.addEventListener("change", () => { arata(); arataSuma(); });
  await arata();
  await arataSuma();
}

// Butonul de tipărire; numărul din Registrul contabilitate se ia la prima tipărire, iar baza de date refuză tipărirea înainte de 1 a lunii următoare
function butonTipar(sel, tip, text) {
  const m = mesaj("", "");
  const b = h("button", { class: "btn", type: "button", text, onclick: async () => {
    arataMesaj(m, ""); b.disabled = true;
    const e = await tipareste(sel.value, tip);
    b.disabled = false;
    if (e) arataMesaj(m, e);
  } });
  return h("div", { style: "margin:10px 0" }, h("div", { class: "rand-btn" }, b), m);
}

const lei = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(".", ",") + " lei";
const numar = (t) => { const v = Number(String(t).replace(",", ".").replace(/\s/g, "")); return Number.isFinite(v) ? v : NaN; };

// Bonurile fiscale / abonamentul / biletele: seria sau numărul și valoarea; totalul se calculează singur
async function bonuri(zona, luna) {
  zona.replaceChildren();
  const { data } = await db.rpc("naveta_cerere_mea", { p_luna: luna });
  const salvate = (data && data[0] && data[0].bonuri) || [];
  const lista = h("div");
  const total = h("p", { style: "font-size:1.15rem;margin:10px 0" });
  const m = mesaj("", "");
  const randuri = [];
  const recalculeaza = () => {
    const s = randuri.reduce((a, r) => { const v = numar(r.val.value); return a + (v > 0 ? v : 0); }, 0);
    umple(total, "Total: ", h("b", { text: lei(s) }));
  };
  const adauga = (serie, valoare) => {
    const ser = h("input", { type: "text", maxLength: 40, placeholder: "Seria / numărul", autocomplete: "off", value: serie || "", style: "flex:2;min-width:0" });
    const val = h("input", { type: "text", inputMode: "decimal", placeholder: "Valoare (lei)", autocomplete: "off", value: valoare != null ? String(valoare).replace(".", ",") : "", style: "flex:1;min-width:0" });
    val.addEventListener("input", recalculeaza);
    const rand = { ser, val };
    const el = h("div", { style: "display:flex;gap:8px;margin:6px 0;align-items:center" }, ser, val,
      h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: () => { randuri.splice(randuri.indexOf(rand), 1); el.remove(); recalculeaza(); } }));
    randuri.push(rand); lista.append(el); recalculeaza();
  };
  salvate.forEach((b) => adauga(b.serie, b.valoare));
  if (!salvate.length) adauga("", null);
  const salveaza = h("button", { class: "btn", type: "button", text: "Salvează bonurile" });
  salveaza.addEventListener("click", async () => {
    arataMesaj(m, "");
    const lis = [];
    for (const r of randuri) {
      if (!r.ser.value.trim() && !r.val.value.trim()) continue;
      const v = numar(r.val.value);
      if (!(v > 0)) return arataMesaj(m, "Completează valoarea fiecărui bon, cu un număr mai mare ca zero.");
      lis.push({ serie: r.ser.value.trim(), valoare: v });
    }
    salveaza.disabled = true;
    const x = await db.rpc("naveta_cerere_salveaza", { p_luna: luna, p_bonuri: lis });
    salveaza.disabled = false;
    if (x.error) return arataMesaj(m, x.error.message && x.error.message.length < 140 ? x.error.message : "Bonurile nu au putut fi salvate. Încearcă din nou.");
    arataMesaj(m, "Salvat. Total: " + lei(Number(x.data)) + ".", "ok");
  });
  umple(zona, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Bonuri, abonament sau bilete" })),
    h("p", { class: "mic", text: "Pentru fiecare bon (sau abonament, sau bilet) scrie seria sau numărul și valoarea de pe el. Totalul se calculează singur." }),
    lista, h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Adaugă bon", onclick: () => adauga("", null) })),
    total, m, h("div", { class: "rand-btn" }, salveaza)));
}

async function fataDate(corp) {
  const dateMele = h("div");
  umple(corp, dateMele);
  await umpleDate(dateMele);
}

async function fataReferat(corp) {
  const sel = alegeLuna();
  const zileZona = h("p", { class: "mic" });
  const bonuriZona = h("div");
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Referat către director" })),
    camp("Luna pentru care soliciți decontarea", sel), zileZona), bonuriZona,
    h("div", { class: "card" }, butonTipar(sel, "referat", "Tipărește referatul cu anexele"),
      h("p", { class: "mic", text: "Se tipărește din prima zi a lunii următoare. Anexele (act de identitate, certificat de înmatriculare, contract de comodat) se adaugă automat din „Datele tale”." })));
  const arata = async () => {
    zileZona.textContent = "";
    const { data } = await db.rpc("naveta_zile_luna", { p_luna: sel.value });
    umple(zileZona, "Număr de zile pe referat: ", h("b", { text: String((data || []).length) }), " (din orar, corectat cu pontajul; vezi lista în „Cerere CA navetă”).");
    await bonuri(bonuriZona, sel.value);
  };
  sel.addEventListener("change", arata);
  await arata();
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
