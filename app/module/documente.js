// Documentele mele: documentele din registru repartizate contului curent
import { db, h, umple, fmtData, actualizeazaNotificari } from "../core.js?v=20261209za";
import { capPagina, fereastra, mesaj, arataMesaj } from "../ui.js?v=20261209za";
import { DIR_REG, dataOra, linie, butoaneFisiere } from "./registru-comun.js?v=20261209za";
import { tiparesteAdeverinta } from "./adeverinta.js?v=20261209za";
import { construiesteRaport, tiparesteRaport } from "./raport-note.js?v=20261209za";

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "rg-corp" }, h("p", { class: "mic", text: "Se încarcă…" }));
  umple(zona, capPagina("Documentele mele", "Adeverințe și documente repartizate ție"), msg, corp);
  const [r, av, rp] = await Promise.all([db.rpc("registru_ale_mele"), db.rpc("adeverinte_ale_mele"), db.rpc("examen_rapoarte_mele")]);
  const repartizate = !r.error && Array.isArray(r.data) ? r.data : [];
  const adeverinte = !av.error && Array.isArray(av.data) ? av.data : [];
  const rapoarte = !rp.error && Array.isArray(rp.data) ? rp.data : [];
  if (r.error && av.error) { umple(corp); arataMesaj(msg, "Documentele nu au putut fi încărcate. Încearcă din nou."); return; }
  if (!repartizate.length && !adeverinte.length && !rapoarte.length) {
    umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ai documente. Adeverințele de participare la simulări, rezultatele simulărilor claselor tale și documentele repartizate ție apar aici, dacă contul tău este legat de numele tău din lista de angajați." })));
    return;
  }
  umple(corp, rapoarte.length ? h("div", { class: "card bd-card" }, h("b", { text: "Rezultate simulări" }), h("p", { class: "mic", text: "Notele elevilor și punctajele pe itemi și subitemi, pentru clasele la care predai sau pe care le conduci." }), rapoarte.map(cardRaport)) : null, adeverinte.length ? h("div", { class: "card bd-card" }, h("b", { text: "Adeverințe" }), adeverinte.map(cardAdeverinta)) : null, repartizate.map(card));

  function cardRaport(x) {
    const nou = x.vazut_la ? null : h("span", { class: "chip rg-chip", text: "Nou" });
    const deschide = h("button", { class: "btn mic", type: "button", text: "Vezi notele și punctajele" });
    deschide.addEventListener("click", async () => {
      deschide.disabled = true;
      const { data: d, error: e } = await db.rpc("examen_raport_date", { p_proba: x.proba_id, p_clasa: x.clasa });
      deschide.disabled = false;
      if (e || !d) { arataMesaj(msg, (e && e.message) || "Raportul nu a putut fi încărcat."); return; }
      fereastra(x.titlu + " · clasa " + x.clasa, h("div", null, h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Tipărește", onclick: () => tiparesteRaport(d) })), construiesteRaport(d)));
      if (!x.vazut_la) { x.vazut_la = new Date().toISOString(); if (nou) nou.remove(); actualizeazaNotificari(); }
    });
    return h("div", { class: "ex-membru" }, h("span", null, h("b", { text: "Clasa " + x.clasa }), " ", nou),
      h("span", { class: "mic", text: x.titlu + " · " + fmtData(x.data_proba) + " · " + x.rol }), deschide);
  }

  function cardAdeverinta(a) {
    const nou = a.vazut_la ? null : h("span", { class: "chip rg-chip", text: "Nou" });
    const tip = h("button", { class: "btn mic", type: "button", text: "Tipărește adeverința" });
    tip.addEventListener("click", async () => {
      tip.disabled = true;
      const { data: d, error: e } = await db.rpc("adeverinta_date", { p_id: a.id });
      tip.disabled = false;
      if (e || !d) { arataMesaj(msg, (e && e.message) || "Adeverința nu a putut fi pregătită."); return; }
      tiparesteAdeverinta(d);
      if (!a.vazut_la) { a.vazut_la = new Date().toISOString(); if (nou) nou.remove(); await db.rpc("adeverinta_marcheaza_vazuta", { p_id: a.id }); actualizeazaNotificari(); }
    });
    return h("div", { class: "ex-membru" }, h("span", null, h("b", { text: "Adeverință nr. " + a.nr + " din " + fmtData(a.data_inreg) }), " ", nou),
      h("span", { class: "mic", text: a.titlu + " · " + fmtData(a.data_proba) + " · " + a.functii }), tip);
  }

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
