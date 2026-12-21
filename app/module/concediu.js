// Concediu de odihnă: programarea zilelor (doar în vacanțele școlare), aprobarea și dreptul de zile pe angajat.
// Zilele aprobate intră automat ca CO în foaia de Pontaj, doar în lunile încă deschise.
import { db, h, umple, poate, stare, fmtData, LUNI, ZILE, cap1 } from "../core.js?v=20261222a";
import { capPagina, camp, mesaj, arataMesaj, confirma } from "../ui.js?v=20261222a";

const STARI = { in_asteptare: "În așteptare", aprobata: "Aprobată", respinsa: "Respinsă" };
const eroare = (e, implicit) => (e && e.message && e.message.length < 220 ? e.message : implicit);
const ziScurta = (z) => { const d = new Date(z + "T00:00:00"); return ZILE[d.getDay()].slice(0, 2) + " " + z.slice(8, 10); };

// zile consecutive (în lista zilelor posibile) → „28/12/2026 – 31/12/2026”
function intervale(zile, posibile) {
  const poz = new Map(posibile.map((z, i) => [z, i]));
  const s = zile.slice().sort();
  const out = [];
  let a = null, b = null;
  for (const z of s) {
    if (a && poz.get(z) === poz.get(b) + 1) b = z;
    else { if (a) out.push([a, b]); a = b = z; }
  }
  if (a) out.push([a, b]);
  return out.map(([x, y]) => (x === y ? fmtData(x) : fmtData(x) + " – " + fmtData(y)));
}

export async function randeaza(zona) {
  const gest = poate("administrator", "director", "director_adjunct", "secretariat");
  const file = [];
  if (stare.angajat) file.push({ cod: "mea", titlu: "Cererea mea" });
  if (gest) file.push({ cod: "adm", titlu: "Administrare" });
  const corp = h("div");
  const butoane = h("div", { class: "rand-btn", role: "tablist", style: "margin-bottom:12px;flex-wrap:wrap" });
  umple(zona, capPagina("Concediu de odihnă", "Programarea zilelor de concediu, doar în vacanțele școlare", []), file.length > 1 ? butoane : null, corp);
  if (!file.length) { umple(corp, mesaj("Contul tău nu este legat de numele tău din lista de angajați. Cere-i administratorului să te lege.")); return; }
  const afiseaza = async (cod) => {
    [...butoane.children].forEach((b) => { const on = b.dataset.cod === cod; b.className = "btn" + (on ? "" : " neutru"); b.setAttribute("aria-selected", on ? "true" : "false"); });
    corp.replaceChildren();
    if (cod === "mea") await fataMea(corp); else await fataAdm(corp);
  };
  file.forEach((f) => butoane.append(h("button", { type: "button", role: "tab", "data-cod": f.cod, text: f.titlu, onclick: () => afiseaza(f.cod) })));
  await afiseaza(file[0].cod);
}

// ---- profesorul: își alege zilele ----
async function fataMea(corp) {
  const { data: st, error } = await db.rpc("co_stare_mea");
  if (error || !st) { umple(corp, mesaj(eroare(error, "Datele nu au putut fi încărcate. Încearcă din nou."))); return; }
  const posibile = st.posibile || [];
  const inchise = new Set((st.inchise || []).map((l) => l.slice(0, 7)));
  const cereri = st.cereri || [];
  let editez = null; // cererea care se modifică (sau null = cerere nouă)
  const alese = new Set();
  const ocupate = new Map(); // zi -> cererea în care e deja
  cereri.forEach((c) => { if (c.stare === "in_asteptare" || c.stare === "aprobata") (c.zile || []).forEach((z) => ocupate.set(z, c.id)); });

  const sumar = h("div", { class: "card" });
  const calendar = h("div", { class: "card" });
  const lista = h("div", { class: "card" });
  const m = mesaj("", "");
  corp.append(sumar, calendar, lista);

  const deseneazaSumar = () => {
    const drept = st.drept, folosite = st.folosite;
    umple(sumar, h("div", { class: "cap" }, h("h2", { text: "Zilele tale de concediu" })),
      drept == null ? mesaj("Numărul tău de zile de concediu nu a fost stabilit încă. Cere-i administratorului sau secretariatului să-l treacă.")
        : h("p", { style: "font-size:1.15rem;margin:6px 0" }, "Ai dreptul la ", h("b", { text: String(drept) }), " zile. Programate: ", h("b", { text: String(folosite) }), ". Mai poți programa: ", h("b", { text: String(Math.max(0, drept - folosite)) }), "."));
  };

  const deseneazaCalendar = () => {
    const pe = new Map();
    posibile.forEach((z) => { const k = z.slice(0, 7); if (!pe.has(k)) pe.set(k, []); pe.get(k).push(z); });
    const nr = h("p", { class: "mic" });
    const actNr = () => { nr.textContent = "Zile alese: " + alese.size; };
    const grupe = [...pe.entries()].map(([k, zile]) => {
      const [an, luna] = k.split("-").map(Number);
      return h("div", { style: "margin:10px 0" },
        h("h3", { style: "margin:0 0 6px", text: cap1(LUNI[luna - 1]) + " " + an + (inchise.has(k) ? " (închisă în Pontaj)" : "") }),
        h("div", { style: "display:flex;flex-wrap:wrap;gap:6px" }, ...zile.map((z) => {
          const alta = ocupate.has(z) && (!editez || ocupate.get(z) !== editez.id);
          const blocata = inchise.has(k) || alta;
          const b = h("button", { type: "button", class: "btn neutru mic", text: ziScurta(z), disabled: blocata, "aria-pressed": alese.has(z) ? "true" : "false",
            title: inchise.has(k) ? "Luna este închisă în Pontaj" : alta ? "Ziua este deja într-o cerere" : "" });
          const pune = () => { const on = alese.has(z); b.className = "btn mic" + (on ? "" : " neutru"); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = (on ? "✓ " : "") + ziScurta(z); };
          pune();
          b.addEventListener("click", () => { if (alese.has(z)) alese.delete(z); else alese.add(z); pune(); actNr(); });
          return b;
        })));
    });
    const trimite = h("button", { class: "btn", type: "button", text: editez ? "Salvează modificarea" : "Trimite cererea" });
    trimite.addEventListener("click", async () => {
      arataMesaj(m, "");
      if (!alese.size) return arataMesaj(m, "Alege cel puțin o zi.");
      trimite.disabled = true;
      const zile = [...alese].sort();
      const x = editez ? await db.rpc("co_modifica", { p_cerere: editez.id, p_zile: zile }) : await db.rpc("co_depune", { p_zile: zile });
      trimite.disabled = false;
      if (x.error) return arataMesaj(m, eroare(x.error, "Nu s-a putut salva. Încearcă din nou."));
      corp.replaceChildren(); await fataMea(corp);
    });
    const renunta = editez ? h("button", { class: "btn neutru", type: "button", text: "Renunță la modificare", onclick: () => { editez = null; alese.clear(); deseneazaCalendar(); } }) : null;
    umple(calendar, h("div", { class: "cap" }, h("h2", { text: editez ? "Modifici cererea" : "Cerere nouă de concediu" })),
      h("p", { class: "mic", text: "Apasă pe zilele în care vrei concediu de odihnă. Apar doar zilele lucrătoare din vacanțele școlare." }),
      ...(posibile.length ? grupe : [h("p", { class: "mic", text: "Nu sunt vacanțe trecute în structura anului școlar." })]), nr, m,
      h("div", { class: "rand-btn" }, trimite, renunta));
    actNr();
  };

  const deseneazaLista = () => {
    umple(lista, h("div", { class: "cap" }, h("h2", { text: "Cererile tale" })),
      cereri.length ? h("div", null, ...cereri.map((c) => {
        const poateSchimba = c.stare === "in_asteptare" || c.stare === "aprobata";
        const mm = mesaj("", "");
        return h("div", { style: "border-top:1px solid #bbb;padding:10px 0" },
          h("p", { style: "margin:0" }, h("b", { text: STARI[c.stare] || c.stare }), " · " + (c.zile || []).length + " zile · trimisă " + fmtData(c.creat_la.slice(0, 10))),
          h("p", { class: "mic", style: "margin:4px 0", text: intervale(c.zile || [], posibile).join("; ") }),
          c.stare === "respinsa" && c.motiv ? h("p", { class: "mic", text: "Motiv: " + c.motiv }) : null,
          mm,
          poateSchimba ? h("div", { class: "rand-btn" },
            h("button", { class: "btn neutru mic", type: "button", text: "Modifică zilele", onclick: () => { editez = c; alese.clear(); (c.zile || []).forEach((z) => alese.add(z)); deseneazaCalendar(); calendar.scrollIntoView({ behavior: "smooth" }); } }),
            c.stare === "in_asteptare" ? h("button", { class: "btn neutru mic", type: "button", text: "Retrage cererea", onclick: async () => {
              if (!(await confirma("Retragi cererea?", "Zilele din ea se eliberează și le poți alege din nou.", "Retrage", true))) return;
              const x = await db.rpc("co_retrage", { p_cerere: c.id });
              if (x.error) return arataMesaj(mm, eroare(x.error, "Nu s-a putut retrage."));
              corp.replaceChildren(); await fataMea(corp);
            } }) : null) : null);
      })) : h("p", { class: "mic", text: "Nu ai încă nicio cerere de concediu." }));
  };
  deseneazaSumar(); deseneazaCalendar(); deseneazaLista();
}

// ---- director / secretariat / administrator ----
async function fataAdm(corp) {
  const { data, error } = await db.rpc("co_lista");
  if (error || !data) { umple(corp, mesaj(eroare(error, "Datele nu au putut fi încărcate."))); return; }
  const decis = h("div", { class: "card" });
  const tabel = h("div", { class: "card" });
  corp.append(decis, tabel);

  umple(decis, h("div", { class: "cap" }, h("h2", { text: "Cereri de decis" })),
    (data.de_decis || []).length ? h("div", null, ...data.de_decis.map((c) => {
      const mm = mesaj("", "");
      const motiv = h("input", { type: "text", maxLength: 300, placeholder: "Motivul respingerii", style: "width:100%;margin:6px 0", hidden: true });
      const aproba = h("button", { class: "btn mic", type: "button", text: "Aprobă" });
      const respinge = h("button", { class: "btn neutru mic", type: "button", text: "Respinge" });
      aproba.addEventListener("click", async () => {
        aproba.disabled = true;
        const x = await db.rpc("co_decide", { p_cerere: c.id, p_aproba: true });
        if (x.error) { aproba.disabled = false; return arataMesaj(mm, eroare(x.error, "Nu s-a putut aproba.")); }
        corp.replaceChildren(); await fataAdm(corp);
      });
      respinge.addEventListener("click", async () => {
        if (motiv.hidden) { motiv.hidden = false; motiv.focus(); return; }
        const x = await db.rpc("co_decide", { p_cerere: c.id, p_aproba: false, p_motiv: motiv.value });
        if (x.error) return arataMesaj(mm, eroare(x.error, "Nu s-a putut respinge."));
        corp.replaceChildren(); await fataAdm(corp);
      });
      return h("div", { style: "border-top:1px solid #bbb;padding:10px 0" },
        h("p", { style: "margin:0" }, h("b", { text: c.nume }), " · " + c.zile.length + " zile"),
        h("p", { class: "mic", style: "margin:4px 0", text: c.zile.map(fmtData).join(", ") }),
        motiv, mm, h("div", { class: "rand-btn" }, aproba, respinge));
    })) : h("p", { class: "mic", text: "Nu sunt cereri în așteptare." }));

  const caut = h("input", { type: "search", placeholder: "Caută după nume", style: "width:100%;margin:6px 0" });
  const corpTabel = h("div");
  const randuri = (data.angajati || []).map((a) => {
    const inp = h("input", { type: "number", min: 0, max: 120, inputMode: "numeric", value: a.drept != null ? String(a.drept) : "", style: "width:5em", "aria-label": "Zile de concediu pentru " + a.nume });
    const mm = h("span", { class: "mic" });
    inp.addEventListener("change", async () => {
      const v = inp.value.trim() === "" ? null : Number(inp.value);
      if (v == null || !Number.isInteger(v)) { mm.textContent = "Scrie un număr întreg."; return; }
      const x = await db.rpc("co_drept_seteaza", { p_angajat: a.angajat_id, p_zile: v });
      mm.textContent = x.error ? eroare(x.error, "Nu s-a salvat.") : "Salvat";
    });
    const tr = h("tr", { "data-nume": a.nume.toLowerCase() },
      h("td", { style: "padding:4px 8px", text: a.nume }), h("td", { style: "padding:4px 8px" }, inp, " ", mm),
      h("td", { style: "padding:4px 8px;text-align:center", text: String(a.aprobate) }), h("td", { style: "padding:4px 8px;text-align:center", text: String(a.in_asteptare) }));
    return tr;
  });
  caut.addEventListener("input", () => { const q = caut.value.trim().toLowerCase(); randuri.forEach((r) => { r.hidden = q && !r.dataset.nume.includes(q); }); });
  umple(corpTabel, h("table", { style: "border-collapse:collapse;width:100%" },
    h("thead", null, h("tr", null, ...["Angajat", "Zile cuvenite", "Aprobate", "În așteptare"].map((t) => h("th", { style: "text-align:left;padding:4px 8px;border-bottom:2px solid #444", text: t })))),
    h("tbody", null, ...randuri)));
  umple(tabel, h("div", { class: "cap" }, h("h2", { text: "Zile de concediu pe angajat" })),
    h("p", { class: "mic", text: "Treci numărul de zile de concediu la care are dreptul fiecare angajat. Profesorul nu poate programa mai multe zile." }), caut, corpTabel);
}
