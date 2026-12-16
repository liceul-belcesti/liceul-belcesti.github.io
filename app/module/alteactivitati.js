// Alte activități: activități educative din tot anul (excursii, concursuri, proiecte, vizite).
// Deocamdată: cartonașul „Balul bobocilor” (fișă de activitate, juriu, raport), vizibil administratorilor și consilierului educativ.
import { db, h, umple, poate } from "../core.js?v=20261216c";
import { capPagina, camp, mesaj, arataMesaj } from "../ui.js?v=20261216c";

const ACTIVITATI = [{ cod: "balul_bobocilor", titlu: "Balul bobocilor", sub: "Fișă de activitate, juriu, raport" }];
const FILE = [["fisa", "Fișă de activitate"], ["juriu", "Juriu"], ["raport", "Raport"]];

export function randeaza(zona) {
  if (!poate("administrator", "consilier_educativ")) {
    umple(zona, capPagina("Alte activități", "Excursii, concursuri, proiecte, vizite"),
      h("div", { class: "card" }, h("p", { text: "Pagina este în lucru. Aici vor fi propuse și raportate activitățile educative din tot anul." })));
    return;
  }
  lista();

  function lista() {
    umple(zona, capPagina("Alte activități", "Excursii, concursuri, proiecte, vizite"),
      h("div", { class: "ae-lista" }, ACTIVITATI.map((a) => h("button", { type: "button", class: "card ae-card", onclick: () => activitate(a) },
        h("strong", { text: a.titlu }), h("span", { class: "mic", text: a.sub })))));
  }

  function activitate(a) {
    const corp = h("div", { class: "ae-corp" });
    const seg = h("div", { class: "segment", role: "tablist" });
    const arata = (k) => {
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      if (k === "fisa") fisa(a, corp);
      else umple(corp, h("div", { class: "card" }, h("p", { text: "În lucru. Această parte o construim după ce este gata fișa de activitate." })));
    };
    FILE.forEach(([k, t]) => seg.append(h("button", { type: "button", role: "tab", "data-k": k, "aria-selected": "false", text: t, onclick: () => arata(k) })));
    umple(zona, capPagina(a.titlu, "Activitate educativă", [h("button", { class: "btn neutru", type: "button", text: "Toate activitățile", onclick: lista })]), seg, corp);
    arata("fisa");
  }
}

async function fisa(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const { data, error } = await db.rpc("activitate_edu_fisa", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: "Fișa nu a putut fi încărcată. Încearcă din nou." }))); return; }
  const msg = mesaj("", "");
  const data_ = h("input", { type: "date", value: data.data || "" });
  const loc = h("input", { type: "text", maxlength: "200", value: data.loc || "", autocomplete: "off" });
  const clase = h("input", { type: "text", maxlength: "300", value: data.clase || "", placeholder: "ex.: a IX-a A, a IX-a B", autocomplete: "off" });
  const resp = h("input", { type: "text", maxlength: "200", value: data.responsabil || "", autocomplete: "off" });
  const desc = h("textarea", { maxlength: "4000", rows: "5" }); desc.value = data.descriere || "";
  const buget = h("input", { type: "number", min: "0", step: "0.01", inputmode: "decimal", value: data.buget == null ? "" : String(data.buget) });
  const salv = h("button", { class: "btn", type: "button", text: "Salvează" });
  salv.addEventListener("click", async () => {
    salv.disabled = true; arataMesaj(msg, "");
    const b = buget.value.trim() === "" ? null : Number(buget.value);
    if (b !== null && (!Number.isFinite(b) || b < 0)) { salv.disabled = false; arataMesaj(msg, "Bugetul trebuie să fie un număr, în lei."); return; }
    const r = await db.rpc("activitate_edu_salveaza", { p_cod: a.cod, p_data: data_.value || null, p_loc: loc.value, p_clase: clase.value, p_responsabil: resp.value, p_descriere: desc.value, p_buget: b });
    salv.disabled = false;
    if (r.error) { arataMesaj(msg, /^Nu ai acces|^Activitatea/.test(r.error.message || "") ? r.error.message : "Salvarea nu a reușit. Încearcă din nou."); return; }
    arataMesaj(msg, "Fișa a fost salvată.", "ok");
  });
  umple(corp, h("div", { class: "card" }, msg,
    camp("Data", data_), camp("Locul", loc), camp("Clase participante", clase), camp("Responsabil", resp),
    camp("Descriere", desc), camp("Buget (lei)", buget), h("div", { class: "rand-btn" }, salv)));
}
