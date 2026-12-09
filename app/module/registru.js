// Registratură: registrul general de intrare-ieșire (administrator, director, director adjunct, secretariat)
// și registrul semnăturilor electronice (administrator, director, director adjunct).
import { db, h, umple, poate, fmtData, ETICHETE_ROL } from "../core.js?v=20261209za";
import { capPagina, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209za";
import { faraDiacritice, dataOra, linie, descarcaCsv } from "./registru-comun.js?v=20261209za";

const ETICHETE_CAMP = { partener: "Emitent / destinatar", nr_document: "Număr document", data_document: "Data documentului", continut: "Conținut", nr_file: "Număr de file", rezolutie: "Rezoluție", observatii: "Observații" };
const ACT_SEM = { semnat: "Semnat de solicitant", acord: "Acord al înlocuitorului", refuz: "Refuz al înlocuitorului", aprobat: "Aprobat", respins: "Respins", retras: "Retras" };
const DOC_SEM = { cerere_invoire: "Cerere de învoire" };
const STARE_DOC_SEM = { neschimbat: "Neschimbat de atunci", modificat: "Modificat ulterior", sters: "Documentul a fost șters" };
const nrText = (r) => r.nr + (r.sufix ? "/" + r.sufix : "");
const docText = (r) => [r.nr_document ? "nr. " + r.nr_document : "", r.data_document ? "din " + fmtData(r.data_document) : ""].filter(Boolean).join(" ");
const azi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Bucharest" });
const eteRol = (x) => ETICHETE_ROL[x] || x;

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "rg-corp" });
  umple(zona, capPagina("Registratură", "Registrul general de intrare-ieșire"), msg, corp);
  if (!poate("administrator", "director", "director_adjunct", "secretariat")) {
    umple(corp, h("div", { class: "card" }, h("p", { text: "Nu ai acces la acest modul." })));
    return;
  }
  const eAdmin = poate("administrator");
  const poateAnula = poate("administrator", "director", "director_adjunct");
  const ok = (t) => arataMesaj(msg, t, "ok");
  const eroare = (t) => arataMesaj(msg, t);
  await registru();

  // ---------------- Registrul de documente ----------------
  async function registru() {
    arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const ra = await db.rpc("registru_ani");
    if (ra.error || !Array.isArray(ra.data)) { umple(corp); eroare("Registrul nu a putut fi încărcat. Încearcă din nou."); return; }
    const ani = ra.data.length ? ra.data : [new Date().getFullYear()];
    const st = { an: ani[0], rows: [], q: "", ascunde: false };
    const deschise = new Set();

    const selAn = h("select", { "aria-label": "Anul registrului" }, ani.map((a) => h("option", { value: String(a), text: "Anul " + a })));
    const cauta = h("input", { type: "search", placeholder: "Caută după număr, emitent, conținut…", "aria-label": "Căutare", autocomplete: "off" });
    const cbAn = h("input", { type: "checkbox" });
    const sumar = h("p", { class: "mic rg-sumar" });
    const lista = h("div", { class: "rg-tabwrap" });
    const butoane = [
      h("button", { class: "btn", type: "button", onclick: () => formular(null, null), text: "+ Înregistrare nouă" }),
      selAn,
      h("button", { class: "btn neutru", type: "button", onclick: tipareste, text: "Tipărește registrul" }),
      h("button", { class: "btn neutru", type: "button", onclick: csv, text: "Descarcă CSV" })
    ];
    if (poateAnula) butoane.push(h("button", { class: "btn sec", type: "button", onclick: semnaturi, text: "Registrul semnăturilor electronice" }));
    if (eAdmin) butoane.push(h("button", { class: "btn pericol", type: "button", onclick: deLaZero, text: "Începe registrul de la zero" }));
    umple(corp, h("div", { class: "card rg-sus" }, butoane),
      h("div", { class: "rg-filtre" }, cauta, h("label", { class: "rg-bifa" }, cbAn, " Ascunde înregistrările anulate")), sumar, lista);
    selAn.addEventListener("change", async () => { st.an = Number(selAn.value); deschise.clear(); await incarca(); });
    cauta.addEventListener("input", () => { st.q = cauta.value; deseneaza(); });
    cbAn.addEventListener("change", () => { st.ascunde = cbAn.checked; deseneaza(); });

    const filtrate = () => {
      const t = faraDiacritice(st.q).trim();
      return st.rows.filter((r) => (!st.ascunde || !r.anulat_la) && (!t || faraDiacritice([nrText(r), r.partener, r.nr_document, r.continut].join(" ")).includes(t)));
    };
    async function incarca() {
      const r = await db.rpc("registru_lista", { p_an: st.an });
      if (r.error || !Array.isArray(r.data)) { eroare("Lista nu a putut fi încărcată. Încearcă din nou."); return false; }
      st.rows = r.data.slice().sort((a, b) => b.nr - a.nr || (b.sufix || 0) - (a.sufix || 0));
      deseneaza();
      return true;
    }

    function deseneaza() {
      const f = filtrate();
      sumar.textContent = st.rows.length
        ? (f.length === st.rows.length ? st.rows.length + (st.rows.length === 1 ? " înregistrare" : " înregistrări") : f.length + " din " + st.rows.length + " înregistrări") + " în anul " + st.an
        : "Nu există înregistrări în anul " + st.an + ".";
      if (!f.length) { umple(lista, st.rows.length ? h("p", { class: "mic", text: "Nicio înregistrare nu se potrivește căutării." }) : null); return; }
      const corpTab = [];
      f.forEach((r) => {
        const deschis = deschise.has(r.id);
        const comuta = () => { if (deschise.has(r.id)) deschise.delete(r.id); else deschise.add(r.id); deseneaza(); };
        const tr = h("tr", { class: "rg-r" + (r.anulat_la ? " rg-anulat" : ""), tabIndex: 0, role: "button", "aria-expanded": String(deschis), onclick: comuta,
          onkeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); comuta(); } } },
          h("td", { class: "rg-c-nr", text: nrText(r) }), h("td", { text: fmtData(r.data_inreg) }), h("td", { text: r.partener }), h("td", { text: docText(r) }),
          h("td", null, r.continut, r.anulat_la ? h("span", { class: "chip rg-chip", text: "Anulat" }) : null));
        corpTab.push(tr);
        if (deschis) corpTab.push(h("tr", { class: "rg-r-act" }, h("td", { class: "rg-act", colSpan: 5 }, actiuni(r))));
      });
      umple(lista, h("table", { class: "rg-tab" },
        h("thead", null, h("tr", null, ["Nr. crt.", "Data", "De la cine provine", "Nr. și data documentului", "Conținut"].map((x) => h("th", { text: x })))),
        h("tbody", null, corpTab)));
    }

    function actiuni(r) {
      const gol = r.partener === "" && r.continut === "" && !r.anulat_la;
      const sub = h("button", { class: "btn neutru mic", type: "button", text: "Adaugă sub acest număr", onclick: () => formular(null, r) });
      const sterge = eAdmin ? h("button", { class: "btn pericol mic", type: "button", text: "Șterge înregistrarea", onclick: async () => {
        if (!(await confirma("Ștergi înregistrarea?", "Rândul nr. " + nrText(r) + " rămâne în registru cu numărul și data, dar fără emitent și conținut. Nu se mai poate anula.", "Șterge", true))) return;
        const { error } = await db.rpc("registru_sterge", { p_id: r.id });
        if (error) { eroare(error.message || "Ștergerea nu a reușit."); return; }
        deschise.delete(r.id); ok("Înregistrarea nr. " + nrText(r) + " a fost ștearsă. Numărul rămâne în registru, gol."); await incarca();
      } }) : null;
      if (r.anulat_la) {
        return [h("p", { class: "rg-linie", text: "Anulat la " + dataOra(r.anulat_la) + (r.anulat_de_nume ? " de " + r.anulat_de_nume : "") + ". Motiv: " + r.anulat_motiv + ". Numărul rămâne în registru." }),
          h("div", { class: "rand-btn" }, sub, sterge)];
      }
      const edit = h("button", { class: "btn mic", type: "button", text: "Editează", onclick: () => formular(r, null) });
      const anuleaza = poateAnula && !gol ? h("button", { class: "btn pericol mic", type: "button", text: "Anulează înregistrarea", onclick: () => anulare(r) }) : null;
      return h("div", { class: "rand-btn" }, edit, sub, anuleaza, sterge);
    }

    function anulare(r) {
      const motiv = h("textarea", { rows: 3, maxLength: 500, placeholder: "Motivul anulării (obligatoriu)" });
      const er = mesaj("", "");
      const bt = h("button", { class: "btn pericol", type: "button", text: "Confirmă anularea" });
      bt.addEventListener("click", async () => {
        if (motiv.value.trim().length < 3) { arataMesaj(er, "Scrie motivul anulării."); return; }
        bt.disabled = true;
        const { error } = await db.rpc("registru_anuleaza", { p_id: r.id, p_motiv: motiv.value.trim() });
        if (error) { bt.disabled = false; arataMesaj(er, error.message || "Anularea nu a reușit."); return; }
        inchideFereastra(); ok("Înregistrarea nr. " + nrText(r) + " a fost anulată. Numărul rămâne în registru."); await incarca();
      });
      fereastra("Anulează înregistrarea nr. " + nrText(r), h("div", null, er, camp("Motiv", motiv), h("div", { class: "rand-btn" }, bt, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }

    // Înregistrare nouă, editare, sau număr suplimentar sub unul existent (57/1, 57/2…)
    function formular(r, baza) {
      const sufNou = baza ? Math.max(0, ...st.rows.filter((x) => x.nr === baza.nr).map((x) => x.sufix || 0)) + 1 : 0;
      const titlu = r ? "Modifică înregistrarea nr. " + nrText(r) : baza ? "Număr nou sub nr. " + baza.nr + ": va fi " + baza.nr + "/" + sufNou : "Înregistrare nouă";
      const cuData = !!baza || !!(r && r.sufix);
      const anReg = baza ? baza.an : r ? r.an : st.an;
      const maxD = azi() < anReg + "-12-31" ? azi() : anReg + "-12-31";
      const dataInreg = h("input", { type: "date", min: anReg + "-01-01", max: maxD, value: r ? r.data_inreg : azi() });
      const partener = h("input", { type: "text", maxLength: 200, autocomplete: "off", value: r ? r.partener : "" });
      const nrDoc = h("input", { type: "text", maxLength: 60, autocomplete: "off", value: r && r.nr_document ? r.nr_document : "" });
      const dataDoc = h("input", { type: "date", value: r && r.data_document ? r.data_document : "" });
      const continut = h("textarea", { rows: 3, maxLength: 1000, value: r ? r.continut : "" });
      const er = mesaj("", "");
      const salv = h("button", { class: "btn", type: "button", text: r ? "Salvează" : "Înregistrează" });
      salv.addEventListener("click", async () => {
        if (cuData && !dataInreg.value) { arataMesaj(er, "Alege data înregistrării."); return; }
        if (!partener.value.trim()) { arataMesaj(er, "Scrie de la cine provine documentul."); return; }
        if (!continut.value.trim()) { arataMesaj(er, "Scrie conținutul documentului."); return; }
        salv.disabled = true; arataMesaj(er, "Se salvează…");
        let nr = r && nrText(r);
        if (baza) {
          const { data, error } = await db.rpc("registru_adauga_sub", { p_baza: baza.id, p_data: dataInreg.value, p_partener: partener.value, p_nr_document: nrDoc.value || null, p_data_document: dataDoc.value || null, p_continut: continut.value });
          if (error || !data) { salv.disabled = false; arataMesaj(er, (error && error.message) || "Înregistrarea nu a reușit."); return; }
          nr = data.nr + "/" + data.sufix;
        } else if (r) {
          const { error } = await db.rpc("registru_corecteaza", { p_id: r.id, p_partener: partener.value, p_nr_document: nrDoc.value || null, p_data_document: dataDoc.value || null, p_continut: continut.value });
          if (error) { salv.disabled = false; arataMesaj(er, error.message || "Salvarea nu a reușit."); return; }
          if (r.sufix && dataInreg.value && dataInreg.value !== r.data_inreg) {
            const e2 = await db.rpc("registru_schimba_data", { p_id: r.id, p_data: dataInreg.value });
            if (e2.error) { salv.disabled = false; arataMesaj(er, e2.error.message || "Data nu a putut fi schimbată."); return; }
          }
        } else {
          const { data, error } = await db.rpc("registru_adauga", { p_partener: partener.value, p_nr_document: nrDoc.value || null, p_data_document: dataDoc.value || null, p_continut: continut.value });
          if (error || !data) { salv.disabled = false; arataMesaj(er, (error && error.message) || "Înregistrarea nu a reușit."); return; }
          nr = data.nr;
          if (ani.includes(data.an)) { st.an = data.an; selAn.value = String(data.an); }
        }
        inchideFereastra();
        ok(r ? "Înregistrarea nr. " + nr + " a fost modificată." : "Documentul a fost înregistrat cu numărul " + nr + ".");
        await incarca();
      });
      fereastra(titlu, h("div", { class: "ex-form" }, er,
        cuData ? camp("Data înregistrării", dataInreg) : null, camp("De la cine provine documentul", partener),
        h("div", { class: "rg-form2" }, camp("Numărul documentului (dacă are)", nrDoc), camp("Data documentului (dacă are)", dataDoc)),
        camp("Conținut", continut), h("div", { class: "rand-btn" }, salv, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }

    // Doar administratorul: șterge tot registrul, din toți anii; numerotarea reîncepe de la 1
    async function deLaZero() {
      let total = 0;
      for (const an of ani) { const x = await db.rpc("registru_lista", { p_an: an }); if (Array.isArray(x.data)) total += x.data.length; }
      const cuvant = h("input", { type: "text", autocomplete: "off", maxLength: 20 });
      const er = mesaj("", "");
      const bt = h("button", { class: "btn pericol", type: "button", text: "Șterge tot registrul", disabled: true });
      cuvant.addEventListener("input", () => { bt.disabled = faraDiacritice(cuvant.value).trim() !== "sterge"; });
      bt.addEventListener("click", async () => {
        bt.disabled = true; arataMesaj(er, "Se șterge…");
        const { data, error } = await db.rpc("registru_de_la_zero");
        if (error) { bt.disabled = false; arataMesaj(er, error.message || "Nu a reușit. Încearcă din nou."); return; }
        inchideFereastra(); await registru();
        ok("Registrul a fost șters" + (data && data.sterse ? " (" + data.sterse + (data.sterse === 1 ? " înregistrare" : " înregistrări") + ")" : "") + ". Următorul număr este 1.");
      });
      fereastra("Începe registrul de la zero", h("div", null, er,
        h("p", { class: "mic", text: "Se șterg definitiv toate înregistrările registrului" + (total ? " (" + total + (total === 1 ? " înregistrare" : " înregistrări") + ", din toți anii)" : "") + ", împreună cu istoricul lor. Următorul număr va fi 1. Cererile de învoire legate de aceste numere rămân fără număr. Nu se poate anula." }),
        camp("Ca să confirmi, scrie cuvântul ȘTERGE", cuvant), h("div", { class: "rand-btn" }, bt, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    }

    // Tipărire și CSV: după căutarea de pe ecran, în ordinea numerelor
    const randuriExport = () => filtrate().slice().sort((a, b) => a.nr - b.nr || (a.sufix || 0) - (b.sufix || 0));
    function tipareste() {
      const rows = randuriExport();
      if (!rows.length) { eroare("Nu există înregistrări de tipărit."); return; }
      const vechi = document.getElementById("tipar-registru"); if (vechi) vechi.remove();
      const col = h("colgroup", null, [7, 11, 22, 17, 43].map((w) => h("col", { style: "width:" + w + "%" })));
      const c = h("div", { id: "tipar-registru" },
        h("p", { class: "tr-scoala", text: "LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI" }), h("h1", { text: "Registru de documente" }),
        h("p", { class: "tr-sub", text: "Anul " + st.an + (st.q.trim() ? " · căutare: „" + st.q.trim() + "”" : "") }),
        h("table", null, col, h("thead", null, h("tr", null, ["Nr. crt.", "Data", "De la cine provine", "Nr. și data documentului", "Conținut"].map((x) => h("th", { text: x })))),
          h("tbody", null, rows.map((r) => h("tr", { class: r.anulat_la ? "tr-anulat" : "" },
            [nrText(r), fmtData(r.data_inreg), r.partener, docText(r), (r.anulat_la ? "ANULAT (" + r.anulat_motiv + "). " : "") + r.continut]
              .map((v, i) => h("td", null, r.anulat_la && i >= 2 ? h("span", { class: "tr-bara", text: String(v) }) : String(v))))))));
      document.body.append(c); document.body.classList.add("tipar-registru");
      const curata = () => { document.body.classList.remove("tipar-registru"); const x = document.getElementById("tipar-registru"); if (x) x.remove(); window.removeEventListener("afterprint", curata); };
      window.addEventListener("afterprint", curata); window.print(); setTimeout(curata, 1500);
    }
    function csv() {
      const rows = randuriExport();
      if (!rows.length) { eroare("Nu există înregistrări de descărcat."); return; }
      descarcaCsv("registru-" + st.an + ".csv", [["Nr. crt.", "Data", "De la cine provine", "Nr. document", "Data documentului", "Conținut", "Anulat"]]
        .concat(rows.map((r) => [nrText(r), fmtData(r.data_inreg), r.partener, r.nr_document || "", fmtData(r.data_document), r.continut, r.anulat_la ? "da: " + r.anulat_motiv : ""])));
    }
    await incarca();
  }

  // ---------------- Registrul semnăturilor electronice ----------------
  async function semnaturi() {
    if (!poateAnula) return;
    arataMesaj(msg, "");
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const [rl, rv] = await Promise.all([db.rpc("semnaturi_lista", { p_text: null, p_limita: 2000 }), db.rpc("semnaturi_verifica")]);
    const inapoi = h("button", { class: "btn neutru mic", type: "button", text: "← Registrul de documente", onclick: registru });
    if (rl.error || !Array.isArray(rl.data)) { umple(corp, inapoi); eroare("Registrul semnăturilor nu a putut fi încărcat. Încearcă din nou."); return; }
    const rows = rl.data, deschise = new Set();
    let q = "";
    const v = rv.error ? null : rv.data;
    const verif = h("p", { class: "rg-linie", text: !v ? "Verificarea integrității nu a putut fi făcută acum."
      : v.corect ? "✓ Integritatea registrului este verificată: " + v.verificate + (v.verificate === 1 ? " semnătură, nicio nepotrivire." : " semnături, nicio nepotrivire.")
      : "ATENȚIE: registrul nu se potrivește la semnătura cu numărul " + v.primul_eronat + ". Anunță de urgență administratorul bazei de date." });
    if (v && !v.corect) verif.style.fontWeight = "700";
    const cauta = h("input", { type: "search", placeholder: "Caută după nume, număr de înregistrare sau cod…", "aria-label": "Căutare", autocomplete: "off" });
    const sumar = h("p", { class: "mic rg-sumar" }), lista = h("div", { class: "rg-tabwrap" });
    const cine = (r) => r.nume + ((r.roluri || []).length ? " (" + r.roluri.map(eteRol).join(", ") + ")" : "");
    const docul = (r) => (DOC_SEM[r.tip_document] || r.tip_document) + (r.document_nr ? ", nr. " + r.document_nr : "");
    const filtrate = () => { const t = faraDiacritice(q).trim(); return rows.filter((r) => !t || faraDiacritice([r.nume, r.document_nr, r.amprenta, ACT_SEM[r.actiune]].join(" ")).includes(t)); };
    function deseneaza() {
      const f = filtrate();
      sumar.textContent = rows.length ? (f.length === rows.length ? rows.length + (rows.length === 1 ? " semnătură" : " semnături") : f.length + " din " + rows.length + " semnături") : "Nu există încă nicio semnătură electronică.";
      if (!f.length) { umple(lista); return; }
      const tb = [];
      f.forEach((r) => {
        const comuta = () => { if (deschise.has(r.id)) deschise.delete(r.id); else deschise.add(r.id); deseneaza(); };
        tb.push(h("tr", { class: "rg-r", tabIndex: 0, role: "button", "aria-expanded": String(deschise.has(r.id)), onclick: comuta, onkeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); comuta(); } } },
          [dataOra(r.la, true), docul(r), ACT_SEM[r.actiune] || r.actiune, cine(r), r.amprenta.slice(0, 12)].map((x) => h("td", { text: x }))));
        if (deschise.has(r.id)) {
          tb.push(h("tr", null, h("td", { class: "rg-act", colSpan: 5 },
            [["Starea documentului", STARE_DOC_SEM[r.document_actual] || r.document_actual], ["E-mail al contului", r.email], ["Adresa de rețea (IP)", r.ip], ["Dispozitiv", r.dispozitiv],
              ["Amprenta textului semnat", r.amprenta], ["Amprenta rândului din registru", r.hash]].map(([e, val]) => linie(e, val)))));
        }
      });
      umple(lista, h("table", { class: "rg-tab" }, h("thead", null, h("tr", null, ["Data și ora", "Document", "Acțiunea", "Cine", "Cod"].map((x) => h("th", { text: x })))), h("tbody", null, tb)));
    }
    cauta.addEventListener("input", () => { q = cauta.value; deseneaza(); });
    const bCsv = h("button", { class: "btn neutru mic", type: "button", text: "Descarcă CSV", onclick: () => {
      if (!rows.length) { eroare("Nu există semnături de descărcat."); return; }
      descarcaCsv("registru-semnaturi-electronice.csv", [["Nr.", "Data și ora", "Document", "Număr de înregistrare", "Acțiunea", "Cine", "Funcții", "E-mail", "IP", "Dispozitiv", "Starea documentului", "Amprenta textului", "Amprenta rândului"]]
        .concat(rows.slice().sort((a, b) => a.id - b.id).map((r) => [r.id, dataOra(r.la, true), DOC_SEM[r.tip_document] || r.tip_document, r.document_nr || "", ACT_SEM[r.actiune] || r.actiune, r.nume,
          (r.roluri || []).map(eteRol).join(", "), r.email || "", r.ip || "", r.dispozitiv || "", STARE_DOC_SEM[r.document_actual] || "", r.amprenta, r.hash])));
    } });
    umple(corp, h("div", { class: "rand-btn" }, inapoi, bCsv), h("div", { class: "card" }, h("h2", { text: "Registrul semnăturilor electronice" }),
      h("p", { class: "mic", text: "Fiecare acțiune făcută în platformă care ține loc de semnătură (trimiterea cererii, acordul înlocuitorului, aprobarea, respingerea, retragerea) se scrie aici automat, cu persoana, data și ora, dispozitivul și o copie a textului semnat. Rândurile nu se pot modifica sau șterge, iar fiecare este legat de cel dinainte printr-o amprentă, ca orice schimbare ulterioară să se vadă." }), verif),
      h("div", { class: "rg-filtre" }, cauta), sumar, lista);
    deseneaza();
  }
}
