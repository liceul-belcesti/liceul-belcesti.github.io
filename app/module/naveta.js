// Naveta: cererea lunară de decontare a navetei. Pagina apare doar celor marcați navetiști de administrator.
// Datele personale (act de identitate, CNP, reședință, copii după acte) se iau din „Datele mele”.
import { db, h, umple, poate } from "../core.js?v=20261218i";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261218i";
import { umpleDate } from "./datelemele.js?v=20261218i";

export async function randeaza(zona) {
  const { data } = await db.rpc("naveta_date_mele");
  const d = (data && data[0]) || {};
  const complet = d.ci_serie && d.ci_numar && d.cnp && d.localitate;
  const carduri = [h("div", { class: "card" },
    h("div", { class: "cap" }, h("h2", { text: "Datele tale" })),
    mesaj(complet ? "Datele tale de identificare sunt completate." : "Completează mai întâi datele tale în pagina „Datele mele” (act de identitate, CNP, localitate și fotografiile actelor).", complet ? "ok" : ""),
    h("p", { class: "mic", text: "Cererea lunară către consiliul de administrație și referatul către director se vor completa aici." }))];

  if (poate("administrator")) {
    const r = await db.from("naveta_setari").select("valoare").eq("cheie", "temei_legal").maybeSingle();
    const t = h("textarea", { rows: 4, maxLength: 400, value: (r.data && r.data.valoare) || "" });
    const m = mesaj("", "");
    const b = h("button", { class: "btn", type: "submit", text: "Salvează" });
    carduri.push(h("form", { class: "card", novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault(); b.disabled = true;
      const x = await db.rpc("naveta_setare_salveaza", { p_cheie: "temei_legal", p_valoare: t.value });
      b.disabled = false;
      arataMesaj(m, x.error ? (x.error.message.length < 120 ? x.error.message : "Nu s-a putut salva.") : "Salvat.", x.error ? "" : "ok");
    } },
      h("div", { class: "cap" }, h("h2", { text: "Temeiul legal de pe referat" })), m,
      camp("Textul care apare pe referat", t, "Se poate schimba dacă se modifică legea (de exemplu după 1 septembrie 2027). Modificarea se aplică referatelor generate după aceea."),
      h("div", { class: "rand-btn" }, b)));
  }
  const dateMele = h("div");
  umple(zona, capPagina("Naveta", "Cererea lunară de decontare a navetei", []), ...carduri, dateMele);
  await umpleDate(dateMele);
}
