// Alte activități: activități educative din tot anul (excursii, concursuri, proiecte, vizite).
// Deocamdată: cartonașul „Balul bobocilor” (fișă de activitate, juriu, raport), vizibil administratorilor și consilierului educativ.
import { db, h, umple, poate } from "../core.js?v=20261216m";
import { capPagina, camp, mesaj, arataMesaj, confirma, fereastra, inchideFereastra } from "../ui.js?v=20261216m";

const ACTIVITATI = [{ cod: "balul_bobocilor", titlu: "Balul bobocilor", sub: "Fișă de activitate, juriu, raport" }];
const FILE = [["fisa", "Fișă de activitate"], ["desfasurator", "Desfășurător"], ["juriu", "Juriu"], ["ghid", "Ghid"], ["raport", "Raport"]];

export async function randeaza(zona) {
  const gest = poate("administrator", "consilier_educativ");
  let jurat = [];
  const ac = await db.rpc("activitati_edu_acces");
  if (!ac.error && ac.data && Array.isArray(ac.data.jurat)) jurat = ac.data.jurat;
  const vizibile = ACTIVITATI.filter((a) => gest || jurat.includes(a.cod));
  if (!vizibile.length) {
    umple(zona, capPagina("Alte activități", "Excursii, concursuri, proiecte, vizite"),
      h("div", { class: "card" }, h("p", { text: "Pagina este în lucru. Aici vor fi propuse și raportate activitățile educative din tot anul." })));
    return;
  }
  lista();

  function lista() {
    umple(zona, capPagina("Alte activități", "Excursii, concursuri, proiecte, vizite"),
      h("div", { class: "ae-lista" }, vizibile.map((a) => h("button", { type: "button", class: "card ae-card", onclick: () => activitate(a) },
        h("strong", { text: a.titlu }), h("span", { class: "mic", text: gest ? a.sub : "Notarea concurenților" })))));
  }

  function activitate(a) {
    const eJurat = jurat.includes(a.cod);
    const file = gest ? FILE.concat(eJurat ? [["notare", "Notarea mea"]] : poate("administrator") ? [["previzualizare", "Vezi ca jurat"]] : []) : [["notare", "Notare"], ["desfasurator", "Desfășurător"], ["ghid", "Ghid"]];
    const corp = h("div", { class: "ae-corp" });
    const seg = h("div", { class: "segment", role: "tablist" });
    const arata = (k) => {
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      if (k === "fisa") fisa(a, corp);
      else if (k === "juriu") juriu(a, corp);
      else if (k === "desfasurator") desfasurator(a, corp);
      else if (k === "ghid") ghid(corp);
      else if (k === "notare") notarea(a, corp);
      else if (k === "previzualizare") notarea(a, corp, true);
      else umple(corp, h("div", { class: "card" }, h("p", { text: "În lucru. Această parte o construim după ce este gata notarea." })));
    };
    file.forEach(([k, t]) => seg.append(h("button", { type: "button", role: "tab", "data-k": k, "aria-selected": "false", text: t, onclick: () => arata(k) })));
    umple(zona, capPagina(a.titlu, "Activitate educativă", vizibile.length > 1 || gest ? [h("button", { class: "btn neutru", type: "button", text: "Toate activitățile", onclick: lista })] : null), file.length > 1 ? seg : null, corp);
    arata(file[0][0]);
  }
}

let mesajDupa = ""; // mesaj de arătat după reîncărcarea paginii Juriu
const MESAJE = /^(Mai|Ai|Cererea|Momentul|Proba|Persoana|Nu ai|Nu faci|Nu există|Nu este|Notarea|Doar|Scrie|Alege|Activitatea|Clasamentul|Nota|Concurentul)/;
const mesajServer = (e, implicit) => (e && MESAJE.test(e.message || "") ? e.message : implicit);

// Notarea mea: probele sunt cartonașe, deschise pe rând. La fiecare probă, juratul dă fiecărui concurent o notă de la 1 la 5 (se salvează la apăsare).
// Când închide proba (după ce a notat toți concurenții), se deschide următoarea; o probă închisă se poate redeschide doar la cererea juratului, aprobată de administrator.
async function notarea(a, corp, previzualizare) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  let { data, error } = previzualizare ? await db.rpc("activitate_edu_juriu_stare", { p_cod: a.cod }) : await db.rpc("activitate_edu_notare_mea", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: mesajServer(error, "Notarea nu a putut fi încărcată. Încearcă din nou.") }))); return; }
  if (previzualizare) data = { inchisa: false, probe: data.probe.map((r, i) => ({ ...r, stare: i === 0 ? "deschisa" : "blocata", cerere: null, concurenti: data.concurenti.map((c) => ({ ...c, nota: null })) })) }; // ce vede un jurat, fără note salvate
  const msg = mesaj("", "");
  if (previzualizare) arataMesaj(msg, "Previzualizare: așa vede notarea un membru al juriului. Poți apăsa cartonașele și butoanele, dar nu se salvează nimic.", "ok");
  const extinse = new Set(data.probe.filter((r) => r.stare === "deschisa").map((r) => r.id));
  const stareDe = (r) => (data.inchisa ? "inchisa" : r.stare);
  const ETICHETA = { deschisa: "Deschisă", inchisa: "Închisă", blocata: "Blocată" };

  const nota = (r, c, stare) => {
    if (stare !== "deschisa") return h("span", { class: "ae-nota-ro", "aria-label": "Nota dată", text: c.nota == null ? "–" : String(c.nota) });
    const butoane = h("div", { class: "ae-carto" });
    [1, 2, 3, 4, 5].forEach((n) => butoane.append(h("button", { type: "button", "aria-pressed": String(c.nota === n), text: String(n), onclick: async () => {
      arataMesaj(msg, "");
      if (!previzualizare) {
        const rr = await db.rpc("activitate_edu_noteaza", { p_cod: a.cod, p_proba: r.id, p_concurent: c.id, p_nota: n });
        if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Nota nu a fost salvată. Încearcă din nou.")); return; }
      }
      c.nota = n; deseneaza();
    } })));
    return butoane;
  };
  const rand = (r, c, stare) => h("div", { class: "ae-nrand" }, h("div", null, h("strong", { text: c.nume }), h("span", { class: "mic", text: " · " + c.clasa })), nota(r, c, stare));
  const grup = (r, k, stare) => {
    const l = r.concurenti.filter((c) => c.categorie === k);
    return l.length ? h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: CATEGORII[k] }), l.map((c) => rand(r, c, stare))) : null;
  };
  const cerere = (r) => {
    const buton = (text) => h("button", { class: "btn neutru", type: "button", text, onclick: () => {
      const motiv = h("textarea", { maxlength: "500", rows: "3", placeholder: "De ce vrei să redeschizi proba (ex.: am apăsat o notă greșit)" });
      const er = mesaj("", "");
      const trimite = h("button", { class: "btn", type: "button", text: "Trimite cererea" });
      trimite.addEventListener("click", async () => {
        if (previzualizare) { inchideFereastra(); arataMesaj(msg, "Previzualizare: cererea nu se trimite.", "ok"); return; }
        trimite.disabled = true; arataMesaj(er, "");
        const rr = await db.rpc("activitate_edu_cere_redeschidere", { p_cod: a.cod, p_proba: r.id, p_motiv: motiv.value });
        trimite.disabled = false;
        if (rr.error) { arataMesaj(er, mesajServer(rr.error, "Cererea nu a putut fi trimisă. Încearcă din nou.")); return; }
        inchideFereastra(); await notarea(a, corp);
      });
      fereastra("Cere redeschiderea probei", h("div", null, er, h("p", { class: "mic", text: r.nume }), camp("Motivul cererii", motiv), h("div", { class: "rand-btn" }, trimite, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunță" }))));
    } });
    if (data.inchisa) return h("p", { class: "mic", text: "Notarea este închisă." });
    if (r.cerere && r.cerere.stare === "in_asteptare") return h("p", { class: "mic", text: "Ai cerut redeschiderea. Cererea așteaptă răspunsul administratorului." });
    return h("div", null, r.cerere && r.cerere.stare === "respinsa" ? h("p", { class: "mic", text: "Cererea ta anterioară a fost respinsă." }) : null,
      h("p", { class: "mic", text: "Proba este închisă: îți vezi notele, dar nu le poți schimba. Dacă ai nevoie, ceri administratorului să o redeschidă." }), h("div", { class: "rand-btn" }, buton(r.cerere && r.cerere.stare === "respinsa" ? "Cere din nou redeschiderea" : "Cere redeschiderea")));
  };
  const inchide = (r, i) => {
    const urm = data.probe[i + 1];
    const text = urm && urm.stare === "blocata" ? "Închide proba și treci la următoarea" : "Închide proba";
    const gata = r.concurenti.length > 0 && r.concurenti.every((c) => c.nota != null);
    return h("div", null, h("p", { class: "mic", text: gata ? "Ai notat toți concurenții la această probă." : "Închiderea se activează după ce notezi toți concurenții la această probă." }),
      h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", text, disabled: !gata, onclick: async () => {
        if (!(await confirma("Închizi proba?", "După închidere nu mai poți schimba notele la „" + r.nume + "”. Dacă ai nevoie, poți cere administratorului să o redeschidă.", "Închide proba"))) return;
        if (previzualizare) {
          r.stare = "inchisa"; extinse.delete(r.id);
          if (urm && urm.stare === "blocata") { urm.stare = "deschisa"; extinse.add(urm.id); }
          deseneaza(); return;
        }
        const rr = await db.rpc("activitate_edu_inchide_proba", { p_cod: a.cod, p_proba: r.id });
        if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Proba nu a putut fi închisă. Încearcă din nou.")); return; }
        await notarea(a, corp);
      } })));
  };
  const cartonas = (r, i) => {
    const stare = stareDe(r), deschisa = extinse.has(r.id);
    const notate = r.concurenti.filter((c) => c.nota != null).length;
    const cap = h("button", { type: "button", class: "ae-pcap", disabled: stare === "blocata", "aria-expanded": String(deschisa && stare !== "blocata"), onclick: () => { if (extinse.has(r.id)) extinse.delete(r.id); else extinse.add(r.id); deseneaza(); } },
      h("span", { class: "ae-pnume", text: (i + 1) + ". " + r.nume }),
      h("span", { class: "ae-badge ae-b-" + stare, text: ETICHETA[stare] + (stare === "blocata" ? "" : " · " + notate + "/" + r.concurenti.length) }));
    let continut = [];
    if (stare === "blocata") continut = [h("p", { class: "mic", text: "Se deschide după ce închizi proba anterioară." })];
    else if (deschisa) continut = [
      r.barem ? h("div", { class: "ae-barem" }, h("strong", { text: "Barem" }), h("p", { text: r.barem })) : null,
      ...(r.concurenti.length ? [grup(r, "miss", stare), grup(r, "mister", stare)] : [h("p", { class: "mic", text: "Nu sunt încă concurenți." })]),
      stare === "deschisa" ? inchide(r, i) : cerere(r)];
    return h("div", { class: "card ae-s ae-pc" + (i % 7) + (stare === "blocata" ? " ae-blocat" : "") }, cap, continut);
  };
  function deseneaza() {
    umple(corp, msg, h("div", { class: "card ae-s ae-c1" }, h("h2", { text: "Notarea concurenților" }),
      h("p", { class: "mic", text: "Probele se deschid pe rând. La fiecare probă dă fiecărui concurent o notă de la 1 la 5, apăsând cartonașul, apoi închide proba ca să treci la următoarea. Notele din probele închise se văd, dar nu se mai pot schimba." })),
      data.probe.length ? data.probe.map(cartonas) : h("div", { class: "card" }, h("p", { class: "mic", text: "Nu sunt încă probe. Administratorul sau consilierul le adaugă." })));
  }
  deseneaza();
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
  umple(corp, h("div", { class: "card ae-s ae-c8" }, msg,
    camp("Data", data_), camp("Locul", loc), camp("Clase participante", clase), camp("Responsabil", resp),
    camp("Descriere", desc), camp("Buget (lei)", buget), h("div", { class: "rand-btn" }, salv)));
}

const CATEGORII = { miss: "Miss boboc", mister: "Mister boboc" };
const faraDia = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Juriu: concurenții (Miss și Mister boboc) și membrii juriului. Notarea urmează în pasul următor.
async function juriu(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const { data, error } = await db.rpc("activitate_edu_juriu_stare", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: "Pagina nu a putut fi încărcată. Încearcă din nou." }))); return; }
  const pr = await db.rpc("activitate_edu_notare_progres", { p_cod: a.cod });
  const progres = pr.data || { inchisa: false, concurenti: 0, probe: 0, jurati: [] };
  const inchisa = !!progres.inchisa;
  const msg = mesaj("", "");
  if (mesajDupa) { arataMesaj(msg, mesajDupa, "ok"); mesajDupa = ""; }
  const eroare = (e, implicit) => arataMesaj(msg, mesajServer(e, implicit));
  const alesi = new Set(data.juriu);

  // --- concurenți ---
  const nume = h("input", { type: "text", maxlength: "120", autocomplete: "off" });
  const clasa = h("input", { type: "text", maxlength: "30", placeholder: "ex.: 9A", autocomplete: "off" });
  const cat = h("select", null, Object.entries(CATEGORII).map(([k, t]) => h("option", { value: k, text: t })));
  const adauga = h("button", { class: "btn", type: "button", text: "Adaugă concurentul", disabled: inchisa });
  adauga.addEventListener("click", async () => {
    adauga.disabled = true; arataMesaj(msg, "");
    const r = await db.rpc("activitate_edu_concurent_adauga", { p_cod: a.cod, p_nume: nume.value, p_clasa: clasa.value, p_categorie: cat.value });
    adauga.disabled = false;
    if (r.error) { eroare(r.error, "Adăugarea nu a reușit. Încearcă din nou."); return; }
    await juriu(a, corp);
  });
  const grup = (k) => {
    const lista = data.concurenti.filter((c) => c.categorie === k);
    return h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: CATEGORII[k] + " (" + lista.length + ")" }),
      lista.length ? lista.map((c) => h("div", { class: "ae-rand" }, h("span", { text: c.nume + " · " + c.clasa }),
        inchisa ? null : h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
          if (!(await confirma("Ștergi concurentul?", c.nume + " (" + c.clasa + ") va fi scos din listă.", "Șterge", true))) return;
          const r = await db.rpc("activitate_edu_concurent_sterge", { p_id: c.id });
          if (r.error) { eroare(r.error, "Ștergerea nu a reușit."); return; }
          await juriu(a, corp);
        } }))) : h("p", { class: "mic", text: "Niciun concurent." }));
  };

  // --- probe și barem ---
  let probaEditata = null;
  const pNume = h("input", { type: "text", maxlength: "120", autocomplete: "off", placeholder: "ex.: Proba de talent" });
  const pBarem = h("textarea", { maxlength: "3000", rows: "4", placeholder: "Baremul: ce înseamnă notele 1, 2, 3, 4 și 5 la această probă" });
  const pSalv = h("button", { class: "btn", type: "button", text: "Adaugă proba", disabled: inchisa });
  const pRenunta = h("button", { class: "btn neutru", type: "button", text: "Renunță", hidden: true });
  const resetP = () => { probaEditata = null; pNume.value = ""; pBarem.value = ""; pSalv.textContent = "Adaugă proba"; pRenunta.hidden = true; };
  pRenunta.addEventListener("click", resetP);
  pSalv.addEventListener("click", async () => {
    pSalv.disabled = true; arataMesaj(msg, "");
    const r = await db.rpc("activitate_edu_proba_salveaza", { p_cod: a.cod, p_id: probaEditata, p_nume: pNume.value, p_barem: pBarem.value });
    pSalv.disabled = false;
    if (r.error) { eroare(r.error, "Proba nu a putut fi salvată. Încearcă din nou."); return; }
    mesajDupa = probaEditata ? "Proba a fost modificată." : "Proba a fost adăugată.";
    await juriu(a, corp);
  });
  const listaProbe = data.probe.map((r, i) => h("div", { class: "ae-proba ae-s ae-pc" + (i % 7) }, h("div", { class: "ae-rand ae-rand0" }, h("strong", { text: r.nume }),
      inchisa ? null : h("span", { class: "ae-btns" },
        h("button", { class: "btn neutru", type: "button", text: "Modifică", onclick: () => { probaEditata = r.id; pNume.value = r.nume; pBarem.value = r.barem || ""; pSalv.textContent = "Salvează proba"; pRenunta.hidden = false; pNume.focus(); } }),
        h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
          if (!(await confirma("Ștergi proba?", "„" + r.nume + "” și notele date la ea vor fi șterse.", "Șterge", true))) return;
          const rr = await db.rpc("activitate_edu_proba_sterge", { p_id: r.id });
          if (rr.error) { eroare(rr.error, "Proba nu a putut fi ștearsă."); return; }
          await juriu(a, corp);
        } }))),
    r.barem ? h("p", { class: "mic ae-barem-txt", text: r.barem }) : h("p", { class: "mic", text: "Fără barem." })));

  // --- membrii juriului ---
  const cauta = h("input", { type: "search", placeholder: "Caută un utilizator…", autocomplete: "off", "aria-label": "Caută un utilizator" });
  const sumar = h("p", { class: "mic" });
  const lista = h("div", { class: "ae-useri" });
  const salvJ = h("button", { class: "btn", type: "button", text: "Salvează juriul", disabled: inchisa });
  const deseneaza = () => {
    const t = faraDia(cauta.value);
    sumar.textContent = "Membri în juriu: " + alesi.size;
    umple(lista, data.utilizatori.filter((u) => alesi.has(u.id) || !t || faraDia(u.nume).includes(t)).map((u) => {
      const cb = h("input", { type: "checkbox" }); cb.checked = alesi.has(u.id); cb.disabled = inchisa;
      cb.addEventListener("change", () => { if (cb.checked) alesi.add(u.id); else alesi.delete(u.id); sumar.textContent = "Membri în juriu: " + alesi.size; });
      return h("label", { class: "rg-bifa ae-user" }, cb, " " + u.nume);
    }));
  };
  cauta.addEventListener("input", deseneaza);
  salvJ.addEventListener("click", async () => {
    salvJ.disabled = true; arataMesaj(msg, "");
    const r = await db.rpc("activitate_edu_juriu_seteaza", { p_cod: a.cod, p_useri: [...alesi] });
    salvJ.disabled = false;
    if (r.error) { eroare(r.error, "Salvarea nu a reușit. Încearcă din nou."); return; }
    mesajDupa = "Juriul a fost salvat.";
    await juriu(a, corp);
  });
  deseneaza();

  umple(corp, msg,
    h("div", { class: "card ae-s ae-c2" }, h("h2", { text: "Concurenți" }),
      h("div", { class: "ae-form" }, camp("Nume și prenume", nume), camp("Clasa", clasa), camp("Categoria", cat)),
      h("div", { class: "rand-btn" }, adauga), grup("miss"), grup("mister")),
    h("div", { class: "card ae-s ae-c3" }, h("h2", { text: "Probe și barem" }),
      h("p", { class: "mic", text: "Fiecare probă are baremul ei (un text care explică notele). La fiecare probă, fiecare jurat dă fiecărui concurent o notă de la 1 la 5." }),
      listaProbe.length ? listaProbe : h("p", { class: "mic", text: "Nicio probă adăugată." }),
      h("div", { class: "ae-form1" }, camp("Numele probei", pNume), camp("Baremul de notare", pBarem)), h("div", { class: "rand-btn" }, pSalv, pRenunta)),
    h("div", { class: "card ae-s ae-c4" }, h("h2", { text: "Membrii juriului" }),
      h("p", { class: "mic", text: "Bifează persoanele din juriu. Dacă cineva nu are cont, creează-i întâi unul din „Utilizatori”." }),
      cauta, sumar, lista, h("div", { class: "rand-btn" }, salvJ)),
    await sectiuneCereri(),
    await sectiuneNotare());

  async function sectiuneCereri() {
    if (!poate("administrator")) return null;
    const cr = await db.rpc("activitate_edu_cereri_lista", { p_cod: a.cod });
    if (cr.error || !Array.isArray(cr.data)) return null;
    const asteapta = cr.data.filter((x) => x.stare === "in_asteptare");
    const istoric = cr.data.filter((x) => x.stare !== "in_asteptare").slice(0, 10);
    const data_ = (t) => (t ? new Date(t).toLocaleString("ro-RO", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Bucharest" }) : "");
    const rezolva = async (c, aproba) => {
      const r = await db.rpc("activitate_edu_cerere_rezolva", { p_id: c.id, p_aproba: aproba });
      if (r.error) { eroare(r.error, "Cererea nu a putut fi rezolvată."); return; }
      mesajDupa = aproba ? "Cererea a fost aprobată: proba s-a redeschis pentru " + c.jurat + "." : "Cererea a fost respinsă.";
      await juriu(a, corp);
    };
    return h("div", { class: "card ae-s ae-c9" }, h("h2", { text: "Cereri de redeschidere" + (asteapta.length ? " (" + asteapta.length + ")" : "") }),
      asteapta.length ? asteapta.map((c) => h("div", { class: "ae-cerere" }, h("strong", { text: c.jurat + " · " + c.proba }), h("p", { class: "mic", text: "„" + c.motiv + "” · " + data_(c.creat_la) }),
        h("div", { class: "rand-btn" }, h("button", { class: "btn", type: "button", text: "Aprobă", onclick: () => rezolva(c, true) }), h("button", { class: "btn neutru", type: "button", text: "Respinge", onclick: () => rezolva(c, false) }))))
        : h("p", { class: "mic", text: "Nicio cerere în așteptare. Când un jurat cere redeschiderea unei probe închise, cererea apare aici." }),
      istoric.length ? h("div", { class: "ae-grup" }, h("h3", { text: "Rezolvate recent" }), istoric.map((c) => h("div", { class: "ae-rand" }, h("span", { text: c.jurat + " · " + c.proba }), h("span", { class: "mic", text: (c.stare === "aprobata" ? "Aprobată" : "Respinsă") + " · " + data_(c.rezolvat_la) })))) : null);
  }

  async function sectiuneNotare() {
    const necesare = progres.concurenti * progres.probe * progres.jurati.length;
    const puse = progres.jurati.reduce((t, j) => t + Number(j.note), 0);
    const inchide = h("button", { class: "btn pericol", type: "button", text: "Închide notarea", disabled: !progres.complet });
    inchide.addEventListener("click", async () => {
      if (!(await confirma("Închizi notarea?", "După închidere notele, concurenții, probele și juriul nu se mai pot schimba. Clasamentul devine vizibil administratorilor și consilierului.", "Închide notarea", true))) return;
      const r = await db.rpc("activitate_edu_notare_inchide", { p_cod: a.cod });
      if (r.error) { eroare(r.error, "Notarea nu a putut fi închisă."); return; }
      await juriu(a, corp);
    });
    const continut = [h("h2", { text: "Notarea" })];
    if (inchisa) {
      continut.push(h("p", { class: "mic", text: progres.poate_modifica ? "Notarea este închisă. Ca să schimbi concurenții, probele sau juriul, redeschide notarea." : "Notarea este închisă." }));
      if (progres.poate_modifica) continut.push(h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Redeschide notarea", onclick: async () => {
        if (!(await confirma("Redeschizi notarea?", "Juriul va putea din nou să schimbe notele, iar tu poți modifica concurenții, probele și juriul. Clasamentul se ascunde consilierului până la o nouă închidere.", "Redeschide"))) return;
        const r = await db.rpc("activitate_edu_notare_deschide", { p_cod: a.cod });
        if (r.error) { eroare(r.error, "Notarea nu a putut fi redeschisă."); return; }
        await juriu(a, corp);
      } })));
    }
    else {
      if (progres.ascuns) continut.push(h("p", { class: "mic", text: "Fiind și în juriu, vezi notele ca ceilalți membri ai juriului. Clasamentul și notele celorlalți apar după închidere." }));
      else {
        continut.push(h("p", { class: "mic", text: necesare ? "Note puse: " + puse + " din " + necesare + "." : "Adaugă concurenți, probe și membri în juriu ca să înceapă notarea." }));
        progres.jurati.forEach((j) => continut.push(h("div", { class: "ae-rand" }, h("span", { text: j.nume }), h("span", { class: "mic", text: j.note + " din " + (progres.concurenti * progres.probe) + " note" }))));
      }
      if (poate("administrator")) continut.push(h("p", { class: "mic", text: "Notarea se poate închide doar după ce toate notele sunt puse." }), h("div", { class: "rand-btn" }, inchide));
      else continut.push(h("p", { class: "mic", text: "Notarea o închide administratorul, după ce toate notele sunt puse." }));
    }
    if (poate("administrator")) continut.push(h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Reia notarea de la zero", onclick: async () => {
      if (!(await confirma("Reiei notarea de la zero?", "Se șterg TOATE notele date de juriu și notarea se redeschide. Concurenții, probele și juriul rămân. Folosește asta pentru probe și încercări; acțiunea nu poate fi anulată.", "Reia de la zero", true))) return;
      const r = await db.rpc("activitate_edu_notare_reia", { p_cod: a.cod });
      if (r.error) { eroare(r.error, "Notarea nu a putut fi reluată."); return; }
      mesajDupa = "Notarea a fost reluată de la zero: toate notele au fost șterse.";
      await juriu(a, corp);
    } })));
    const carduri = [h("div", { class: "card ae-s ae-c1" }, continut)];
    const cl = await db.rpc("activitate_edu_clasament", { p_cod: a.cod });
    if (!cl.error && cl.data && Array.isArray(cl.data.clasament)) {
      const d = cl.data;
      const g = (k) => h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: "Clasament " + CATEGORII[k] }),
        d.clasament.filter((c) => c.categorie === k).map((c) => h("div", { class: "ae-rand" }, h("div", null, h("span", { text: c.loc + ". " + c.nume + " · " + c.clasa }), d.probe.length > 1 ? h("div", { class: "mic" }, d.probe.map((r) => r.nume + ": " + ((c.pe_proba || {})[r.id] ?? 0)).join(" · ")) : null), h("strong", { text: c.suma + " p" }))));
      carduri.push(h("div", { class: "card ae-s ae-c5" }, h("h2", { text: d.inchisa ? "Clasament" : "Clasament în timp real" }),
        d.inchisa ? null : h("p", { class: "mic", text: "Provizoriu: notarea nu este închisă. Îl vezi doar tu, ca administrator." }), g("miss"), g("mister")));
      if (Array.isArray(d.note) && Array.isArray(d.jurati) && d.jurati.length) {
        const nota = new Map(d.note.map((x) => [x.proba + "|" + x.concurent + "|" + x.jurat, x.nota]));
        const celula = (r, c, j, v) => {
          if (!progres.poate_modifica) return document.createTextNode(String(v ?? "–"));
          const sel = h("select", { class: "ae-sel", "aria-label": "Nota lui " + j.nume + " pentru " + c.nume + " la " + r.nume }, [["", "–"], ...[1, 2, 3, 4, 5].map((n) => [String(n), String(n)])].map(([x, t]) => h("option", { value: x, text: t })));
          sel.value = v == null ? "" : String(v);
          sel.addEventListener("change", async () => {
            const rr = await db.rpc("activitate_edu_nota_admin", { p_cod: a.cod, p_proba: r.id, p_concurent: c.id, p_jurat: j.id, p_nota: sel.value === "" ? null : Number(sel.value) });
            if (rr.error) { eroare(rr.error, "Nota nu a putut fi schimbată."); return; }
            mesajDupa = "Nota a fost modificată.";
            await juriu(a, corp);
          });
          return sel;
        };
        const tabel = (r) => {
          const rand = (c) => h("tr", null, h("td", { text: c.nume + " (" + c.clasa + ")" }),
            d.jurati.map((j) => h("td", { class: "ae-c" }, celula(r, c, j, nota.get(r.id + "|" + c.id + "|" + j.id)))),
            h("td", { class: "ae-c" }, h("strong", { text: String((c.pe_proba || {})[r.id] ?? 0) })));
          return h("div", { class: "ae-grup ae-g-proba" }, h("h3", { text: r.nume }), h("div", { class: "ae-tab" }, h("table", null,
            h("thead", null, h("tr", null, h("th", { text: "Concurent" }), d.jurati.map((j) => h("th", { class: "ae-c", text: j.nume })), h("th", { class: "ae-c", text: "Total probă" }))),
            h("tbody", null, d.clasament.map(rand)))));
        };
        carduri.push(h("div", { class: "card ae-s ae-c6" }, h("h2", { text: "Notele fiecărui membru al juriului" }),
          progres.poate_modifica ? h("p", { class: "mic", text: "Poți schimba orice notă din tabele („–” șterge nota)." }) : null, d.probe.map(tabel)));
      }
    }
    return carduri;
  }
}

// Desfășurător: doar probele și momentele serii, în ordine (fără detalii). Îl văd administratorii, consilierul și juriul; îl modifică administratorii și consilierul.
async function desfasurator(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const { data, error } = await db.rpc("activitate_edu_desfasurator", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: mesajServer(error, "Desfășurătorul nu a putut fi încărcat. Încearcă din nou.") }))); return; }
  const msg = mesaj("", "");
  const eroare = (e, implicit) => arataMesaj(msg, mesajServer(e, implicit));
  const reincarca = () => desfasurator(a, corp);
  const rand = (m, i) => h("div", { class: "ae-moment" + (/^Proba/.test(m.titlu) ? " ae-moment-p" : "") },
    h("span", { class: "ae-nr", text: String(i + 1) + "." }), h("span", { class: "ae-titlu" + (/^Proba/.test(m.titlu) ? " ae-proba-t" : ""), text: m.titlu }),
    data.poate_edita ? h("span", { class: "ae-btns" },
      h("button", { class: "btn neutru", type: "button", "aria-label": "Mută mai sus", text: "↑", disabled: i === 0, onclick: async () => { const r = await db.rpc("activitate_edu_desf_muta", { p_id: m.id, p_sus: true }); if (r.error) { eroare(r.error, "Mutarea nu a reușit."); return; } await reincarca(); } }),
      h("button", { class: "btn neutru", type: "button", "aria-label": "Mută mai jos", text: "↓", disabled: i === data.momente.length - 1, onclick: async () => { const r = await db.rpc("activitate_edu_desf_muta", { p_id: m.id, p_sus: false }); if (r.error) { eroare(r.error, "Mutarea nu a reușit."); return; } await reincarca(); } }),
      h("button", { class: "btn neutru", type: "button", text: "Modifică", onclick: () => { editat = m.id; nume.value = m.titlu; salv.textContent = "Salvează momentul"; renunta.hidden = false; nume.focus(); } }),
      h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
        if (!(await confirma("Ștergi momentul?", "„" + m.titlu + "” va fi scos din desfășurător.", "Șterge", true))) return;
        const r = await db.rpc("activitate_edu_desf_sterge", { p_id: m.id }); if (r.error) { eroare(r.error, "Ștergerea nu a reușit."); return; } await reincarca();
      } })) : null);
  let editat = null;
  const nume = h("input", { type: "text", maxlength: "200", autocomplete: "off", placeholder: "ex.: Proba de talente" });
  const salv = h("button", { class: "btn", type: "button", text: "Adaugă momentul" });
  const renunta = h("button", { class: "btn neutru", type: "button", text: "Renunță", hidden: true });
  renunta.addEventListener("click", () => { editat = null; nume.value = ""; salv.textContent = "Adaugă momentul"; renunta.hidden = true; });
  salv.addEventListener("click", async () => {
    salv.disabled = true; arataMesaj(msg, "");
    const r = await db.rpc("activitate_edu_desf_salveaza", { p_cod: a.cod, p_id: editat, p_titlu: nume.value });
    salv.disabled = false;
    if (r.error) { eroare(r.error, "Momentul nu a putut fi salvat."); return; }
    await reincarca();
  });
  umple(corp, msg, h("div", { class: "card ae-s ae-c7" }, h("h2", { text: "Desfășurătorul serii" }),
    data.momente.length ? data.momente.map(rand) : h("p", { class: "mic", text: "Desfășurătorul este gol." }),
    data.poate_edita ? [h("div", { class: "ae-form1" }, camp("Moment nou sau modificat", nume)), h("div", { class: "rand-btn" }, salv, renunta)] : null));
}

// Ghid: regulile Balului bobocilor, pe înțelesul fiecăruia (administratori, consilier, juriu)
function ghid(corp) {
  const sec = (clasa, titlu, puncte) => h("div", { class: "card ae-s " + clasa }, h("h2", { text: titlu }), h("ul", { class: "ae-ghid" }, puncte.map((p) => h("li", { text: p }))));
  umple(corp,
    sec("ae-c4", "Pentru membrii juriului", [
      "La „Notare” vezi probele ca cartonașe, în ordinea din desfășurător. Doar proba curentă este deschisă; cele următoare sunt blocate.",
      "La fiecare probă citești baremul (ce înseamnă notele 1–5) și dai fiecărui concurent o notă, apăsând cartonașul cu numărul ales. Nota se salvează imediat și o poți schimba cât timp proba este deschisă.",
      "Când ai notat toți concurenții, apeși „Închide proba și treci la următoarea”. Proba se închide automat pentru tine și se deschide următoarea.",
      "La o probă închisă îți vezi notele, dar nu le mai poți modifica.",
      "Dacă ai greșit și vrei să schimbi o notă, apeși „Cere redeschiderea”, scrii motivul și aștepți. Administratorul aprobă sau respinge cererea.",
      "Dacă cererea e aprobată, proba se redeschide doar pentru tine. După ce îți corectezi notele, apeși „Închide proba” ca s-o blochezi la loc.",
      "Nu vezi notele celorlalți jurați și nici clasamentul."]),
    sec("ae-c9", "Pentru administrator", [
      "În fila „Juriu” adaugi concurenții, probele cu baremul lor și bifezi membrii juriului. Cererile de redeschidere apar într-un card separat, cu Aprobă și Respinge.",
      "Aprobarea redeschide proba doar pentru juratul care a cerut-o. Nu merge cât timp notarea este închisă; o redeschizi întâi.",
      "Dacă nu ești în juriu, vezi în timp real clasamentul, câte note a dat fiecare jurat și un tabel cu toate notele, pe care poți să le schimbi sau să le ștergi. Dacă ești și în juriu, vezi doar ca ceilalți jurați.",
      "Notarea o închizi doar tu, și doar când toate notele sunt puse. După închidere nu se mai schimbă nici notele, nici concurenții, nici probele, nici juriul.",
      "Dacă nu ești în juriu poți redeschide notarea închisă sau o poți relua de la zero (se șterg toate notele, pentru probe și încercări).",
      "„Vezi ca jurat” îți arată exact cartonașele juraților, ca previzualizare, fără să salveze nimic."]),
    sec("ae-c2", "Pentru consilierul educativ", [
      "Completezi fișa de activitate, desfășurătorul, concurenții, probele și baremul, și alegi juriul, cât timp notarea este deschisă.",
      "Clasamentul apare după ce administratorul închide notarea. Până atunci vezi doar câte note a dat fiecare jurat.",
      "Nu poți închide, redeschide sau relua notarea și nu poți modifica notele juraților."]),
    sec("ae-c5", "Clasamentul", [
      "Clasamentul fiecărui concurent este suma tuturor notelor primite, de la toate probele și de la toți jurații.",
      "Miss boboc și Mister boboc se clasează separat. Concurenții cu același total au același loc."]));
}
