// Naveta: cererea lunară de decontare a navetei. Pagina apare doar celor marcați navetiști de administrator.
// Datele personale (act de identitate, CNP, reședință, copii după acte) se iau din „Datele mele”.
import { db, h, umple } from "../core.js?v=20261218g";
import { capPagina, mesaj } from "../ui.js?v=20261218g";

export async function randeaza(zona) {
  const { data } = await db.rpc("naveta_date_mele");
  const d = (data && data[0]) || {};
  const complet = d.ci_serie && d.ci_numar && d.cnp && d.localitate;
  umple(zona, capPagina("Naveta", "Cererea lunară de decontare a navetei", []),
    h("div", { class: "card" },
      h("div", { class: "cap" }, h("h2", { text: "Datele tale" })),
      mesaj(complet ? "Datele tale de identificare sunt completate." : "Completează mai întâi datele tale în pagina „Datele mele” (act de identitate, CNP, localitate și fotografiile actelor).", complet ? "ok" : ""),
      h("p", { class: "mic", text: "Cererea lunară către consiliul de administrație și referatul către director se vor completa aici." })));
}
