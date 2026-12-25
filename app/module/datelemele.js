// Datele mele: datele personale ale fiecărui angajat, introduse o singură dată și folosite automat pe documentele lui
// (acum: cererea de navetă și referatul). Datele text stau într-o schemă separată a bazei de date, iar copiile după actul de identitate
// și după actul mașinii într-un spațiu de stocare privat. Nu sunt expuse prin API, nu intră în copia de siguranță și le vede doar titularul.
import { db, h, umple, poate, stare } from "../core.js?v=20261225y";
import { confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261225y";

const BUCKET = "date-personale";
const TIPURI = [
  { cod: "buletin", titlu: "Copie după actul de identitate", ajutor: "Fotografiază actul pe față și pe verso (două fotografii). Se anexează automat la referat, în fiecare lună." },
  { cod: "masina", titlu: "Copie după certificatul de înmatriculare al mașinii", ajutor: "Certificatul de înmatriculare (talonul) al mașinii cu care faci naveta. Se anexează automat la referat.", cand: (v) => v.mod !== "comun" },
  { cod: "comodat", titlu: "Contract de comodat", ajutor: "Mașina aparține altei persoane: adaugă contractul de comodat. Se anexează automat la referat.", cand: (v) => v.mod !== "comun" && v.masina === "alta" },
];
const MOD = [["comun", "Cu transport în comun (abonament sau bilete)"], ["auto_preferat", "Cu autoturismul, deși există transport în comun (se decontează valoarea unui abonament)"], ["auto_fara_transport", "Cu autoturismul, deoarece nu există transport în comun (se decontează combustibilul)"]];
const MASINA = [["proprie", "A mea"], ["familie", "A unei persoane din familie"], ["alta", "A altei persoane (contract de comodat)"]];
const optiuni = (lista, v, gol) => [h("option", { value: "", text: gol }), ...lista.map(([c, t]) => h("option", { value: c, text: t, selected: c === v }))];
const MAX_LATURA = 1600;

// Fotografie micșorată și salvată ca JPEG (poza de pe telefon are câțiva megabiți)
function micsoreaza(fisier) {
  return new Promise((rezolva, respinge) => {
    const url = URL.createObjectURL(fisier), img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX_LATURA / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => b ? rezolva(b) : respinge(new Error("conversie")), "image/jpeg", 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); respinge(new Error("imagine")); };
    img.src = url;
  });
}

// Săptămâna de lucru: cinci zile, cu structura (sau structurile) la care lucrează profesorul în fiecare zi; se ia automat din normă
function calendarLocuri(locuri) {
  const ZILE5 = [["lu", "Luni"], ["ma", "Marți"], ["mi", "Miercuri"], ["jo", "Joi"], ["vi", "Vineri"]];
  const celula = "border:1px solid #666;padding:8px 4px;text-align:center;vertical-align:top;width:20%";
  const tabel = h("table", { style: "width:100%;border-collapse:collapse;table-layout:fixed;margin:6px 0" },
    h("thead", null, h("tr", null, ...ZILE5.map(([, n]) => h("th", { style: celula + ";background:#eee", text: n })))),
    h("tbody", null, h("tr", null, ...ZILE5.map(([k]) => {
      const aici = locuri.filter((l) => l[k]);
      return h("td", { style: celula + ";min-height:40px" }, ...(aici.length ? aici.map((l) => h("div", { style: "font-weight:600", text: l.loc })) : [h("span", { style: "color:#777", text: "—" })]));
    }))));
  return h("div", { class: "camp" }, h("span", { text: "Locul de muncă, pe zilele săptămânii" }), tabel,
    ...locuri.map((l) => h("p", { class: "mic", text: l.loc + ": " + l.functie + ", " + l.zile + (l.zile === 1 ? " zi" : " zile") + " pe săptămână" })),
    locuri.length ? null : h("p", { class: "mic", text: "Nu s-a găsit norma ta în platformă." }),
    h("p", { class: "ajutor", text: "Se ia automat din norma și orarul tău. Dacă ceva nu e corect, spune administratorului." }));
}

// Secțiunea „Datele mele” din pagina Naveta (se arată doar navetiștilor și administratorului)
export async function umpleDate(zona) {
  const msg = mesaj("", "");
  const corp = h("div");
  const ghid = h("details", { class: "ghid", open: true }, h("summary", { text: "Cum funcționează" }), h("ol", null,
    h("li", { text: "Completezi aici o singură dată datele tale și adaugi fotografiile actelor (act de identitate și, dacă faci naveta cu mașina, actul mașinii)." }),
    h("li", { text: "Ele se trec automat pe documentele tale (cererea de navetă și referatul); nu le mai scrii și nu le mai atașezi de mână în fiecare lună." }),
    h("li", { text: "Le vezi și le poți modifica doar tu. Nu apar în copia de siguranță a platformei și nu le văd ceilalți utilizatori." }),
    h("li", { text: "Dacă ți se schimbă actul de identitate, reședința sau mașina, revii aici și modifici." })));
  umple(zona, ghid, msg, corp);

  const sesiune = await db.auth.getSession();
  const uid = sesiune && sesiune.data && sesiune.data.session && sesiune.data.session.user.id;
  const { data, error } = await db.rpc("naveta_date_mele");
  if (error || !uid) { arataMesaj(msg, "Datele nu au putut fi încărcate. Încearcă din nou."); return; }
  const d = (data && data[0]) || {};
  const lm = await db.rpc("naveta_locuri_munca");
  const locuri = lm.data || [];

  // ---- Datele text
  const serie = h("input", { type: "text", maxLength: 2, autocomplete: "off", autocapitalize: "characters", value: d.ci_serie || "", style: "text-transform:uppercase" });
  const numar = h("input", { type: "text", maxLength: 6, inputMode: "numeric", autocomplete: "off", value: d.ci_numar || "" });
  const cnp = h("input", { type: "text", maxLength: 13, inputMode: "numeric", autocomplete: "off", value: d.cnp || "" });
  const loc = h("input", { type: "text", maxLength: 80, autocomplete: "off", value: d.localitate || "" });
  const mod = h("select", null, ...optiuni(MOD, d.mod_transport, "Alege felul navetei"));
  const masina = h("select", null, ...optiuni(MASINA, d.masina_a_cui, "Alege a cui este mașina"));
  const campMasina = camp("Autoturismul este", masina);
  const m = mesaj("", "");
  const salveaza = h("button", { class: "btn", type: "submit", text: "Salvează" });
  const cifre = (inp) => inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, ""); });
  cifre(numar); cifre(cnp);
  const valori = () => ({ mod: mod.value, masina: masina.value });
  const arataMasina = () => { campMasina.style.display = mod.value && mod.value !== "comun" ? "" : "none"; };
  arataMasina();
  const formul = h("form", { class: "card", novalidate: true, onsubmit: async (ev) => {
    ev.preventDefault(); arataMesaj(m, "");
    salveaza.disabled = true;
    const r = await db.rpc("naveta_date_salveaza", { p_ci_serie: serie.value, p_ci_numar: numar.value, p_cnp: cnp.value, p_localitate: loc.value,
      p_mod_transport: mod.value, p_masina_a_cui: mod.value && mod.value !== "comun" ? masina.value : "" });
    salveaza.disabled = false;
    if (r.error) return arataMesaj(m, r.error.message && r.error.message.length < 140 ? r.error.message : "Nu s-au putut salva datele. Încearcă din nou.");
    arataMesaj(m, "Datele au fost salvate.", "ok");
  } },
    h("div", { class: "cap" }, h("h2", { text: "Datele tale" })),
    m,
    camp("Nume și prenume", h("input", { type: "text", value: stare.nume || "", readOnly: true }), "Se ia din contul tău."),
    calendarLocuri(locuri),
    camp("Localitatea de reședință", loc, "Localitatea din care faci naveta, ex. Valea Lupului. Locul de muncă este comuna Belcești."),
    h("div", { style: "display:grid;grid-template-columns:1fr 2fr;gap:12px" },
      camp("Seria actului de identitate", serie, "Două litere, ex. IS"),
      camp("Numărul actului de identitate", numar, "Șase cifre")),
    camp("CNP", cnp, "Treisprezece cifre"),
    camp("Cum faci naveta", mod),
    campMasina,
    h("div", { class: "rand-btn" }, salveaza));
  mod.addEventListener("change", () => { arataMasina(); redeseneazaFisiere(); });
  masina.addEventListener("change", () => redeseneazaFisiere());

  // ---- Copiile după acte
  const fisiere = h("div");
  async function deseneazaTip(t) {
    const zonaT = h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: t.titlu })), h("p", { class: "mic", text: t.ajutor }));
    const mt = mesaj("", "");
    const galerie = h("div", { style: "display:flex;flex-wrap:wrap;gap:12px;margin:12px 0" });
    const inp = h("input", { type: "file", accept: "image/*", style: "display:none" });
    const adauga = h("button", { class: "btn", type: "button", text: "Adaugă o fotografie", onclick: () => inp.click() });
    inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0]; inp.value = "";
      if (!f) return;
      if (!/^image\//.test(f.type)) return arataMesaj(mt, "Alege o fotografie (imagine).");
      adauga.disabled = true; arataMesaj(mt, "Se încarcă…");
      try {
        const blob = await micsoreaza(f);
        const cale = uid + "/" + t.cod + "/" + Date.now() + ".jpg";
        const up = await db.storage.from(BUCKET).upload(cale, blob, { contentType: "image/jpeg", upsert: false });
        if (up.error) throw up.error;
        arataMesaj(mt, "Fotografia a fost adăugată.", "ok");
        await incarca();
      } catch (_) { arataMesaj(mt, "Fotografia nu a putut fi adăugată. Încearcă din nou."); }
      adauga.disabled = false;
    });
    async function incarca() {
      const ls = await db.storage.from(BUCKET).list(uid + "/" + t.cod, { limit: 20, sortBy: { column: "name", order: "asc" } });
      const lista = (ls.data || []).filter((x) => x.name && x.id);
      galerie.replaceChildren();
      if (!lista.length) { galerie.append(h("p", { class: "mic", text: "Nicio fotografie adăugată." })); return; }
      const cai = lista.map((x) => uid + "/" + t.cod + "/" + x.name);
      const sg = await db.storage.from(BUCKET).createSignedUrls(cai, 3600);
      const adrese = new Map((sg.data || []).map((x) => [x.path, x.signedUrl]));
      cai.forEach((cale, i) => {
        galerie.append(h("div", { style: "width:150px" },
          h("img", { src: adrese.get(cale) || "", alt: t.titlu + " " + (i + 1), style: "width:150px;height:105px;object-fit:cover;border:1px solid #999;border-radius:4px" }),
          h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
            if (!await confirma("Ștergi fotografia?", "Fotografia va fi ștearsă din platformă. Poți adăuga alta oricând.", "Șterge", true)) return;
            const r = await db.storage.from(BUCKET).remove([cale]);
            if (r.error) return arataMesaj(mt, "Fotografia nu a putut fi ștearsă.");
            arataMesaj(mt, "Fotografia a fost ștearsă.", "ok"); await incarca();
          } })));
      });
    }
    zonaT.append(mt, galerie, h("div", { class: "rand-btn" }, adauga), inp);
    fisiere.append(zonaT);
    await incarca();
  }

  async function redeseneazaFisiere() {
    fisiere.replaceChildren();
    const v = valori();
    for (const t of TIPURI) if (!t.cand || t.cand(v)) await deseneazaTip(t);
  }
  umple(corp, formul, fisiere);
  await redeseneazaFisiere();
  if (poate("administrator")) corp.append(await listaAngajati());
}

// Administratorul vede datele și fotografiile tuturor angajaților (doar citire)
async function listaAngajati() {
  const card = h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Datele angajaților" })),
    h("p", { class: "mic", text: "Vizibil doar pentru administrator. Sunt toți angajații școlii, chiar dacă nu și-au făcut încă cont. Bifează „navetist” pentru cei care fac naveta: doar lor li se arată pagina „Naveta” (și când își fac contul). Apasă pe un nume ca să vezi datele și fotografiile." }));
  const mCard = mesaj("", "");
  card.append(mCard);
  const { data, error } = await db.rpc("naveta_date_toti");
  if (error) { arataMesaj(mCard, "Lista nu a putut fi încărcată."); return card; }
  for (const p of data || []) {
    const complet = p.ci_serie && p.ci_numar && p.cnp && p.localitate && p.mod_transport;
    const bifa = h("input", { type: "checkbox", checked: !!p.navetist, "aria-label": "Face naveta: " + p.nume, onclick: (ev) => ev.stopPropagation(), onchange: async () => {
      const r = await db.rpc("naveta_seteaza_persoana", { p_persoana: p.persoana_id, p_val: bifa.checked });
      if (r.error) { bifa.checked = !bifa.checked; arataMesaj(mCard, "Bifa nu a putut fi salvată. Încearcă din nou."); } else arataMesaj(mCard, "", "");
    } });
    const stareDate = !p.user_id ? " — fără cont încă" : complet ? "" : (p.cnp || p.ci_numar || p.localitate ? " — date incomplete" : " — nu a completat");
    const det = h("details", { style: "margin:6px 0;padding:6px 0;border-top:1px solid #ccc" },
      h("summary", null, h("label", { onclick: (ev) => ev.stopPropagation(), style: "margin-right:10px;white-space:nowrap" }, bifa, " navetist"), h("span", { text: p.nume + stareDate })));
    const linie = (e, v) => h("p", { class: "mic" }, h("b", { text: e + ": " }), v || "—");
    det.append(linie("Loc de muncă", p.locuri), linie("Navetă", (MOD.find((x) => x[0] === p.mod_transport) || [])[1]), linie("Mașina", (MASINA.find((x) => x[0] === p.masina_a_cui) || [])[1]), linie("Act de identitate", [p.ci_serie, p.ci_numar].filter(Boolean).join(" ")), linie("CNP", p.cnp), linie("Localitatea de reședință", p.localitate));
    let incarcat = false;
    det.addEventListener("toggle", async () => {
      if (!det.open || incarcat || !p.user_id) return; incarcat = true;
      for (const t of TIPURI) {
        const ls = await db.storage.from(BUCKET).list(p.user_id + "/" + t.cod, { limit: 20, sortBy: { column: "name", order: "asc" } });
        const lista = (ls.data || []).filter((x) => x.name && x.id);
        const gal = h("div", { style: "display:flex;flex-wrap:wrap;gap:12px;margin:6px 0" });
        det.append(h("p", { class: "mic" }, h("b", { text: t.titlu + ": " }), lista.length ? "" : "nicio fotografie"), gal);
        if (!lista.length) continue;
        const cai = lista.map((x) => p.user_id + "/" + t.cod + "/" + x.name);
        const sg = await db.storage.from(BUCKET).createSignedUrls(cai, 3600);
        (sg.data || []).forEach((x) => { if (x.signedUrl) gal.append(h("a", { href: x.signedUrl, target: "_blank", rel: "noopener" }, h("img", { src: x.signedUrl, alt: t.titlu, style: "width:150px;height:105px;object-fit:cover;border:1px solid #999;border-radius:4px" }))); });
      }
    });
    card.append(det);
  }
  return card;
}
