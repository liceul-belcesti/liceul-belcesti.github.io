// Naveta: datele personale necesare cererii lunare de decontare a navetei (HG 569/2015).
// Datele se introduc o singură dată și se trec automat pe cereri. Se văd doar de titular: stau într-o schemă separată a bazei de date,
// care nu este expusă prin API și nu intră în copia de siguranță.
import { db, h, umple } from "../core.js?v=20261218d";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261218d";

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div");
  const ghid = h("details", { class: "ghid", open: true }, h("summary", { text: "Cum funcționează" }), h("ol", null,
    h("li", { text: "Completează aici o singură dată datele tale: seria și numărul actului de identitate, CNP-ul și localitatea de reședință." }),
    h("li", { text: "Ele se trec automat pe cererea către consiliul de administrație și pe referatul către director, în fiecare lună; nu le mai scrii de mână." }),
    h("li", { text: "Le vezi și le poți modifica doar tu. Nu apar în copia de siguranță a platformei și nu le văd ceilalți utilizatori." }),
    h("li", { text: "Dacă ți se schimbă actul de identitate sau reședința, revii aici și modifici." })));
  umple(zona, capPagina("Naveta", "Datele tale pentru decontarea navetei", []), ghid, msg, corp);

  const { data, error } = await db.rpc("naveta_date_mele");
  if (error) { arataMesaj(msg, "Datele nu au putut fi încărcate. Încearcă din nou."); return; }
  const d = (data && data[0]) || {};

  const serie = h("input", { type: "text", maxLength: 2, autocomplete: "off", autocapitalize: "characters", value: d.ci_serie || "", style: "text-transform:uppercase" });
  const numar = h("input", { type: "text", maxLength: 6, inputMode: "numeric", autocomplete: "off", value: d.ci_numar || "" });
  const cnp = h("input", { type: "text", maxLength: 13, inputMode: "numeric", autocomplete: "off", value: d.cnp || "" });
  const loc = h("input", { type: "text", maxLength: 80, autocomplete: "off", value: d.localitate || "" });
  const m = mesaj("", "");
  const salveaza = h("button", { class: "btn", type: "submit", text: "Salvează" });
  const cifre = (inp) => inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, ""); });
  cifre(numar); cifre(cnp);

  const formul = h("form", { class: "card", novalidate: true, onsubmit: async (ev) => {
    ev.preventDefault(); arataMesaj(m, "");
    salveaza.disabled = true;
    const r = await db.rpc("naveta_date_salveaza", { p_ci_serie: serie.value, p_ci_numar: numar.value, p_cnp: cnp.value, p_localitate: loc.value });
    salveaza.disabled = false;
    if (r.error) return arataMesaj(m, r.error.message && r.error.message.length < 140 ? r.error.message : "Nu s-au putut salva datele. Încearcă din nou.");
    arataMesaj(m, "Datele au fost salvate.", "ok");
  } },
    h("div", { class: "cap" }, h("h2", { text: "Datele mele" })),
    m,
    h("div", { style: "display:grid;grid-template-columns:1fr 2fr;gap:12px" },
      camp("Seria actului de identitate", serie, "Două litere, ex. IS"),
      camp("Numărul actului de identitate", numar, "Șase cifre")),
    camp("CNP", cnp, "Treisprezece cifre"),
    camp("Localitatea de reședință", loc, "Localitatea din care faci naveta, ex. Valea Lupului"),
    h("div", { class: "rand-btn" }, salveaza));
  umple(corp, formul);
}
