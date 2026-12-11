// Dirigenție: pentru diriginți și învățători. Prima versiune: „Elevii clasei”.
// Dirigintele (sau învățătorul) vede doar clasa lui, din fila Diriginți din Administrare; conducerea și administratorul văd toate clasele.
// Lista elevilor este aceeași cu cea din „Evaluare clase” (tabela evaluare_elevi), ca elevii să fie introduși o singură dată.
import { db, h, umple } from "../core.js?v=20261209zi";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209zi";

const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
const nrElevi = (n) => n + (n === 1 ? " elev" : " elevi");

// Un nume pe rând; din Excel vin și rânduri cu celule separate prin tab (nume, prenume) sau cu număr de ordine în față
function parseazaNume(text) {
  return text.split(/\r?\n/).map((r) => r.split("\t").map((c) => c.trim()).filter((c) => c && !/^\d+[.)]?$/.test(c)).join(" ").replace(/^\d+[.)]\s+/, "").replace(/\s+/g, " ").trim()).filter((r) => r.length >= 2);
}

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "ev-corp" });
  umple(zona, capPagina("Dirigenție", "Clasa ta și elevii ei"), msg, corp);
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));

  const mesajOk = (t) => { arataMesaj(msg, t, "ok"); setTimeout(() => { if (msg.textContent === t) arataMesaj(msg, ""); }, 2500); };
  const eroare = (e, implicit) => arataMesaj(msg, (e && e.message) || implicit);
  const inapoi = (text, f) => h("button", { class: "btn neutru mic ev-inapoi", type: "button", onclick: f }, svgIcon("inapoi", 16), text);

  const { data, error } = await db.rpc("dirigentie_clase");
  if (error) { umple(corp); arataMesaj(msg, "Clasele nu au putut fi încărcate. Încearcă din nou."); return; }
  const clase = (data || []).slice().sort((a, b) => ro(a.clasa, b.clasa));
  if (!clase.length) {
    umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ești trecut ca diriginte sau învățător la nicio clasă. Dacă ești, cere administratorului să te treacă în Administrare, la fila Diriginți." })));
    return;
  }

  // ---------- 1. Clasele ----------
  function listaClase() {
    arataMesaj(msg, "");
    const grila = h("div", { class: "ev-grila" });
    const cauta = clase.length > 8 ? h("input", { type: "search", placeholder: "Caută clasa sau dirigintele", "aria-label": "Caută clasa sau dirigintele", class: "dg-cauta" }) : null;
    const deseneaza = () => {
      const q = cauta ? cauta.value.trim().toLowerCase() : "";
      const v = clase.filter((c) => !q || c.clasa.toLowerCase().includes(q) || (c.diriginte || "").toLowerCase().includes(q));
      umple(grila, v.length ? v.map((c) => h("button", { class: "card ev-clasa-card", type: "button", onclick: () => clasaMea(c) },
        h("b", { class: "ev-clasa", text: c.clasa }),
        h("span", { class: "ev-disc" }, h("span", { class: "chip", text: c.diriginte ? "Diriginte: " + c.diriginte : "Fără diriginte" }), h("span", { class: "chip", text: nrElevi(c.nr_elevi) }))))
        : h("p", { class: "mic", text: "Nicio clasă găsită." }));
    };
    if (cauta) cauta.addEventListener("input", deseneaza);
    deseneaza();
    umple(corp, h("p", { class: "mic", text: clase.length + (clase.length === 1 ? " clasă" : " clase") }), cauta, grila);
  }

  // ---------- 2. O clasă: elevii clasei ----------
  async function clasaMea(c) {
    arataMesaj(msg, "");
    const nume = c.clasa;
    const lista = h("div", { class: "ev-lista" });
    const nou = h("input", { type: "text", maxLength: 120, placeholder: "Nume și prenume", "aria-label": "Nume și prenume" });
    const adaugaUnul = async () => {
      const v = nou.value.trim(); if (v.length < 2) return;
      const { error: e } = await db.rpc("dirigentie_elevi_adauga", { p_clasa: nume, p_nume: [v] });
      if (e) { eroare(e, "Elevul nu a putut fi adăugat."); return; }
      nou.value = ""; arataMesaj(msg, ""); incarca(); nou.focus();
    };
    nou.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); adaugaUnul(); } });
    const cap = h("div", { class: "ev-cap" }, h("h2", { text: "Clasa " + nume }), h("p", { class: "mic", text: c.diriginte ? "Diriginte: " + c.diriginte : "Fără diriginte trecut în Administrare" }));
    umple(corp, clase.length > 1 ? inapoi("Clasele", listaClase) : null, cap,
      h("section", { class: "dg-sect" },
        h("h3", { text: "Elevii clasei" }),
        h("p", { class: "mic", text: "Lista este aceeași și în „Evaluare clase”, la profesorii care predau la această clasă." }),
        h("div", { class: "card ev-adauga" },
          h("div", { class: "ev-adauga-r" }, nou, h("button", { class: "btn", type: "button", onclick: adaugaUnul }, svgIcon("plus", 18), "Adaugă")),
          h("button", { class: "btn sec mic", type: "button", onclick: () => lipeste(nume, incarca) }, "Lipește lista din Excel")),
        lista));
    async function incarca() {
      const { data: el, error: e } = await db.rpc("dirigentie_elevi_lista", { p_clasa: nume });
      if (e) { eroare(e, "Lista elevilor nu a putut fi încărcată."); return; }
      const l = (el || []).slice().sort((a, b) => ro(a.nume, b.nume));
      c.nr_elevi = l.length;
      umple(lista, l.length ? h("div", { class: "card ev-elevi" },
        h("p", { class: "mic", text: nrElevi(l.length) }),
        l.map((x, i) => h("div", { class: "ev-elev" }, h("span", { class: "ev-elev-nr", text: String(i + 1) }), h("span", { class: "ev-elev-n", text: x.nume }),
          h("button", { class: "btn text mic", type: "button", onclick: () => redenumeste(x, incarca) }, "Modifică"),
          h("button", { class: "btn text mic", type: "button", onclick: async () => {
            if (!(await confirma("Ștergi elevul?", "„" + x.nume + "” dispare din lista clasei, inclusiv din „Evaluare clase”.", "Șterge", true))) return;
            const { error: e2 } = await db.rpc("dirigentie_elev_sterge", { p_id: x.id });
            if (e2) { eroare(e2, "Elevul nu a putut fi șters."); return; }
            incarca();
          } }, "Șterge")))) : h("p", { class: "mic", text: "Nu există încă elevi în listă. Adaugă-i unul câte unul sau lipește coloana cu nume din Excel." }));
    }
    umple(lista, h("p", { class: "mic", text: "Se încarcă…" }));
    incarca();
  }

  function redenumeste(x, dupa) {
    const inp = h("input", { type: "text", maxLength: 120, value: x.nume });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      ok.disabled = true;
      const { error: e } = await db.rpc("dirigentie_elev_redenumeste", { p_id: x.id, p_nume: inp.value });
      ok.disabled = false;
      if (e) { arataMesaj(er, e.message || "Numele nu a putut fi salvat."); return; }
      inchideFereastra(); dupa();
    });
    fereastra("Modifică numele", h("div", null, er, camp("Nume și prenume", inp), h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  function lipeste(nume, dupa) {
    const ta = h("textarea", { rows: 10, placeholder: "Lipește aici coloana cu numele elevilor, câte un nume pe rând", "aria-label": "Lista elevilor" });
    const info = h("p", { class: "mic", text: "" });
    const er = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Adaugă elevii", disabled: true });
    ta.addEventListener("input", () => { const n = parseazaNume(ta.value).length; info.textContent = n ? n + (n === 1 ? " nume găsit" : " nume găsite") : ""; ok.disabled = !n; });
    ok.addEventListener("click", async () => {
      const nume2 = parseazaNume(ta.value); ok.disabled = true;
      const { data: n, error: e } = await db.rpc("dirigentie_elevi_adauga", { p_clasa: nume, p_nume: nume2 });
      if (e) { ok.disabled = false; arataMesaj(er, e.message || "Elevii nu au putut fi adăugați."); return; }
      inchideFereastra(); dupa();
      mesajOk(n + (n === 1 ? " elev adăugat." : " elevi adăugați.") + (n < nume2.length ? " Ceilalți erau deja în listă." : ""));
    });
    fereastra("Lipește lista elevilor", h("div", null, er, camp("Numele elevilor", ta, "Dacă în Excel numele și prenumele sunt în coloane separate, lipește-le împreună: se unesc singure. Numerele de ordine se ignoră."), info,
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
  }

  // Cine are o singură clasă intră direct în ea
  if (clase.length === 1) clasaMea(clase[0]); else listaClase();
}
