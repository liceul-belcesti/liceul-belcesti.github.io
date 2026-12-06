// Documentele mele: documentele din registru repartizate contului curent
import { db, h, umple, fmtData, actualizeazaNotificari } from "../core.js?v=20261204j";
import { capPagina, mesaj, arataMesaj } from "../ui.js?v=20261204j";
import { DIR_REG, dataOra, linie, butoaneFisiere } from "./registru-comun.js?v=20261204j";

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "rg-corp" }, h("p", { class: "mic", text: "Se încarcă…" }));
  umple(zona, capPagina("Documentele mele", "Documente repartizate ție"), msg, corp);
  const r = await db.rpc("registru_ale_mele");
  if (r.error || !Array.isArray(r.data)) { umple(corp); arataMesaj(msg, "Documentele nu au putut fi încărcate. Încearcă din nou."); return; }
  if (!r.data.length) {
    umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ai documente repartizate. Documentele apar aici dacă contul tău este legat de numele tău din lista de angajați." })));
    return;
  }
  umple(corp, r.data.map(card));

  function card(d) {
    let corpD = null;
    const nou = d.vazut_la ? null : h("span", { class: "chip rg-chip", text: "Nou" });
    const cap = h("button", { class: "rg-cap", type: "button", "aria-expanded": "false" },
      h("span", { class: "rg-cap-t" }, h("b", { text: "Nr. " + d.nr }), h("span", { class: "mic", text: " · " + fmtData(d.data_inreg) + " · " + (DIR_REG[d.directie] || d.directie) })),
      h("span", { class: "rg-chips" }, nou, (d.fisiere || []).length ? h("span", { class: "chip", text: "📎 " + d.fisiere.length }) : null));
    const k = h("div", { class: "card rg-card" }, cap,
      h("p", { class: "rg-rez", text: (d.directie === "intrare" ? "De la " : "Către ") + d.partener + " — " + d.continut }));
    cap.addEventListener("click", async () => {
      if (corpD) { corpD.remove(); corpD = null; cap.setAttribute("aria-expanded", "false"); return; }
      cap.setAttribute("aria-expanded", "true");
      corpD = h("div", { class: "rg-detalii" },
        linie(d.directie === "intrare" ? "Emitent" : "Destinatar", d.partener),
        linie("Documentul", [d.nr_document ? "nr. " + d.nr_document : "", d.data_document ? "din " + fmtData(d.data_document) : ""].filter(Boolean).join(" ")),
        linie("Conținut", d.continut), linie("Număr de file / anexe", d.nr_file), linie("Rezoluție", d.rezolutie), linie("Repartizat", d.repartizat_la ? dataOra(d.repartizat_la) : ""),
        (d.fisiere || []).length ? butoaneFisiere(d.fisiere, (t) => arataMesaj(msg, t)) : null);
      k.append(corpD);
      if (!d.vazut_la) {
        d.vazut_la = new Date().toISOString();
        if (nou) nou.remove();
        await db.rpc("registru_marcheaza_vazut", { p_id: d.id });
        actualizeazaNotificari();
      }
    });
    return k;
  }
}
