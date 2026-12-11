// Ecrane pentru cancelarie: câte un link secret pe cancelarie (administrator, director, director adjunct)
import { db, h, umple, poate } from "../core.js?v=20261209ze";
import { capPagina, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209ze";

const ADRESA_ECRAN = "https://liceul-belcesti.org/ecran.html#";
const cand = (t) => new Date(t).toLocaleString("ro-RO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", "");

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "ec-lista" });
  umple(zona, capPagina("Ecrane", "Ecranele de pe televizoarele din cancelarii"), msg, corp);
  if (!poate("administrator", "director", "director_adjunct")) { umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ai acces la acest modul." }))); return; }
  const ok = (t) => arataMesaj(msg, t, "ok");
  const eroare = (t) => arataMesaj(msg, t);
  await deseneaza(null);

  // Formular pentru un ecran nou sau pentru modificarea unuia: nume, sediu, zonele care se văd
  function formular(x, optiuni) {
    const nume = h("input", { type: "text", maxLength: 60, value: x ? x.denumire : "", placeholder: "de exemplu Corp A" });
    const sed = h("select", null, [...new Set(optiuni.map((o) => o.sediu))].map((s) => h("option", { value: s, text: s })));
    if (x) sed.value = x.sediu;
    const alese = new Set(x ? x.grupe : []);
    const zone = h("div", { class: "ec-zone" });
    const zoneDe = () => umple(zone, h("p", { class: "mic", text: "Zonele care se văd pe acest ecran (dacă nu bifezi nimic, se văd toate zonele sediului):" }),
      optiuni.filter((o) => o.sediu === sed.value).map((o) => {
        const cb = h("input", { type: "checkbox", checked: alese.has(o.grupa) });
        cb.addEventListener("change", () => { if (cb.checked) alese.add(o.grupa); else alese.delete(o.grupa); });
        return h("label", { class: "rg-bifa" }, cb, " " + o.grupa);
      }));
    sed.addEventListener("change", () => { alese.clear(); zoneDe(); });
    zoneDe();
    const sv = h("button", { class: "btn", type: "button", text: x ? "Salvează" : "Adaugă ecranul" });
    sv.addEventListener("click", async () => {
      if (!nume.value.trim()) { eroare("Scrie numele ecranului."); return; }
      sv.disabled = true; arataMesaj(msg, "");
      const { error } = await db.rpc("ecran_salveaza", { p_id: x ? x.id : null, p_denumire: nume.value, p_sediu: sed.value, p_grupe: [...alese] });
      if (error) { sv.disabled = false; eroare("Ecranul nu a putut fi salvat."); return; }
      await deseneaza(null); ok(x ? "Ecranul a fost modificat." : "Ecranul a fost adăugat.");
    });
    return h("div", { class: "card ex-form" }, camp("Numele ecranului", nume), camp("Sediul", sed), zone,
      h("div", { class: "rand-btn" }, sv, h("button", { class: "btn neutru", type: "button", text: "Renunță", onclick: () => deseneaza(null) })));
  }

  // linkNou = { id, link } imediat după generare (linkul se arată o singură dată); form = null | "nou" | id-ul ecranului modificat
  async function deseneaza(linkNou, form) {
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const [r1, r2] = await Promise.all([db.rpc("ecrane_stare"), db.rpc("ecrane_optiuni")]);
    const data = r1.data, optiuni = r2.data;
    if (r1.error || r2.error || !Array.isArray(data) || !Array.isArray(optiuni)) { umple(corp); eroare("Ecranele nu au putut fi încărcate. Încearcă din nou."); return; }
    const carduri = data.map((x) => {
      if (form === x.id) return formular(x, optiuni);
      const eticheta = x.sediu === x.denumire ? x.sediu : x.denumire;
      const gen = h("button", { class: "btn" + (x.activ ? " sec" : ""), type: "button", text: x.activ ? "Generează un link nou" : "Generează link" });
      gen.addEventListener("click", async () => {
        if (x.activ && !(await confirma("Generezi un link nou?", "Linkul de acum va înceta să funcționeze, iar televizorul din " + eticheta + " va trebui deschis cu noul link.", "Continuă"))) return;
        gen.disabled = true; arataMesaj(msg, "");
        const { data: tok, error } = await db.rpc("ecran_genereaza", { p_id: x.id });
        if (error || typeof tok !== "string") { gen.disabled = false; eroare("Linkul nu a putut fi generat."); return; }
        await deseneaza({ id: x.id, link: ADRESA_ECRAN + tok });
      });
      const opreste = x.activ ? h("button", { class: "btn sec", type: "button", text: "Oprește ecranul", onclick: async () => {
        if (!(await confirma("Oprești ecranul?", "Ecranul din " + eticheta + " va înceta să mai afișeze informații.", "Oprește", true))) return;
        const { error } = await db.rpc("ecran_dezactiveaza", { p_id: x.id });
        if (error) { eroare("Ecranul nu a putut fi oprit."); return; }
        await deseneaza(null); ok("Ecranul din " + eticheta + " a fost oprit.");
      } }) : null;
      const sterge = h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
        if (!(await confirma("Ștergi ecranul?", "Ecranul „" + eticheta + "” va fi șters, iar linkul lui nu va mai funcționa.", "Șterge", true))) return;
        const { error } = await db.rpc("ecran_sterge", { p_id: x.id });
        if (error) { eroare("Ecranul nu a putut fi șters."); return; }
        await deseneaza(null); ok("Ecranul a fost șters.");
      } });
      let caseta = null;
      if (linkNou && linkNou.id === x.id) {
        const c = h("input", { type: "text", readOnly: true, value: linkNou.link, "aria-label": "Linkul ecranului" });
        c.addEventListener("focus", () => c.select());
        caseta = h("div", { class: "ec-link" }, h("p", { class: "mic", text: "Linkul ecranului din " + eticheta + " (se arată doar acum; copiază-l și deschide-l pe televizor):" }), c,
          h("button", { class: "btn", type: "button", text: "Copiază linkul", onclick: async () => {
            try { await navigator.clipboard.writeText(linkNou.link); ok("Linkul a fost copiat."); } catch (_) { c.focus(); c.select(); eroare("Selectează linkul și copiază-l."); }
          } }));
      }
      return h("div", { class: "card ec-card" },
        h("div", null, h("b", { text: x.sediu === x.denumire ? x.sediu : x.sediu + " · " + x.denumire }),
          h("p", { class: "mic", text: x.grupe.length ? "Zone: " + x.grupe.join(", ") : "Toate zonele sediului" }),
          h("p", { class: "mic", text: x.activ ? "Ecran activ · link generat la " + cand(x.generat_la) : x.generat_la ? "Ecran oprit · ultimul link a fost generat la " + cand(x.generat_la) : "Nu există încă un link pentru acest ecran." })),
        h("div", { class: "rand-btn" }, gen, opreste, h("button", { class: "btn neutru", type: "button", text: "Modifică", onclick: () => deseneaza(null, x.id) }), sterge), caseta);
    });
    umple(corp, carduri, form === "nou" ? formular(null, optiuni)
      : !form ? h("div", { class: "rand-btn" }, h("button", { class: "btn sec", type: "button", text: "Adaugă un ecran", onclick: () => deseneaza(null, "nou") })) : null);
  }
}
