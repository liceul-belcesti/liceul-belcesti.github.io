// Alte activități: activități educative din tot anul (excursii, concursuri, proiecte, vizite).
// Deocamdată: cartonașul „Balul bobocilor” (fișă de activitate, juriu, raport), vizibil administratorilor și consilierului educativ.
import { db, h, umple, poate } from "../core.js?v=20261216g";
import { capPagina, camp, mesaj, arataMesaj, confirma } from "../ui.js?v=20261216g";

const ACTIVITATI = [{ cod: "balul_bobocilor", titlu: "Balul bobocilor", sub: "Fișă de activitate, juriu, raport" }];
const FILE = [["fisa", "Fișă de activitate"], ["juriu", "Juriu"], ["raport", "Raport"]];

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
    const file = gest ? FILE.concat(eJurat ? [["notare", "Notarea mea"]] : []) : [["notare", "Notare"]];
    const corp = h("div", { class: "ae-corp" });
    const seg = h("div", { class: "segment", role: "tablist" });
    const arata = (k) => {
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      if (k === "fisa") fisa(a, corp);
      else if (k === "juriu") juriu(a, corp);
      else if (k === "notare") notarea(a, corp);
      else umple(corp, h("div", { class: "card" }, h("p", { text: "În lucru. Această parte o construim după ce este gata notarea." })));
    };
    file.forEach(([k, t]) => seg.append(h("button", { type: "button", role: "tab", "data-k": k, "aria-selected": "false", text: t, onclick: () => arata(k) })));
    umple(zona, capPagina(a.titlu, "Activitate educativă", vizibile.length > 1 || gest ? [h("button", { class: "btn neutru", type: "button", text: "Toate activitățile", onclick: lista })] : null), file.length > 1 ? seg : null, corp);
    arata(file[0][0]);
  }
}

let mesajDupa = ""; // mesaj de arătat după reîncărcarea paginii Juriu
const MESAJE = /^(Persoana|Nu ai|Nu faci|Nu există|Nu este|Notarea|Doar|Scrie|Alege|Activitatea|Clasamentul|Nota|Concurentul)/;
const mesajServer = (e, implicit) => (e && MESAJE.test(e.message || "") ? e.message : implicit);

// Notarea mea: fiecare membru al juriului dă fiecărui concurent o notă de la 1 la 5 (se salvează la apăsare).
async function notarea(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const { data, error } = await db.rpc("activitate_edu_notare_mea", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: mesajServer(error, "Notarea nu a putut fi încărcată. Încearcă din nou.") }))); return; }
  const msg = mesaj("", "");
  const sumar = h("p", { class: "mic" });
  const note = new Map(data.concurenti.map((c) => [c.id, c.nota]));
  const actualizeaza = () => { const n = [...note.values()].filter((x) => x != null).length; sumar.textContent = "Ai notat " + n + " din " + note.size + " concurenți." + (data.inchisa ? " Notarea este închisă." : ""); };
  const rand = (c) => {
    const butoane = h("div", { class: "segment ae-nota" });
    const deseneaza = () => butoane.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(note.get(c.id) === Number(b.dataset.n))));
    [1, 2, 3, 4, 5].forEach((n) => butoane.append(h("button", { type: "button", "data-n": String(n), "aria-pressed": "false", disabled: data.inchisa, text: String(n), onclick: async () => {
      arataMesaj(msg, "");
      const r = await db.rpc("activitate_edu_noteaza", { p_cod: a.cod, p_concurent: c.id, p_nota: n });
      if (r.error) { arataMesaj(msg, mesajServer(r.error, "Nota nu a fost salvată. Încearcă din nou.")); return; }
      note.set(c.id, n); deseneaza(); actualizeaza();
    } })));
    deseneaza();
    return h("div", { class: "ae-nrand" }, h("div", null, h("strong", { text: c.nume }), h("span", { class: "mic", text: " · " + c.clasa })), butoane);
  };
  const grup = (k) => {
    const l = data.concurenti.filter((c) => c.categorie === k);
    return l.length ? h("div", { class: "ae-grup" }, h("h3", { text: CATEGORII[k] }), l.map(rand)) : null;
  };
  actualizeaza();
  umple(corp, msg, h("div", { class: "card" }, h("h2", { text: "Notarea concurenților" }),
    h("p", { class: "mic", text: "Dă fiecărui concurent o notă de la 1 la 5. Nota se salvează când o apeși și o poți schimba cât timp notarea este deschisă." }),
    sumar, data.concurenti.length ? [grup("miss"), grup("mister")] : h("p", { class: "mic", text: "Nu sunt încă concurenți." })));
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

const CATEGORII = { miss: "Miss boboc", mister: "Mister boboc" };
const faraDia = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Juriu: concurenții (Miss și Mister boboc) și membrii juriului. Notarea urmează în pasul următor.
async function juriu(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const { data, error } = await db.rpc("activitate_edu_juriu_stare", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: "Pagina nu a putut fi încărcată. Încearcă din nou." }))); return; }
  const pr = await db.rpc("activitate_edu_notare_progres", { p_cod: a.cod });
  const progres = pr.data || { inchisa: false, concurenti: 0, jurati: [] };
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
    return h("div", { class: "ae-grup" }, h("h3", { text: CATEGORII[k] + " (" + lista.length + ")" }),
      lista.length ? lista.map((c) => h("div", { class: "ae-rand" }, h("span", { text: c.nume + " · " + c.clasa }),
        inchisa ? null : h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
          if (!(await confirma("Ștergi concurentul?", c.nume + " (" + c.clasa + ") va fi scos din listă.", "Șterge", true))) return;
          const r = await db.rpc("activitate_edu_concurent_sterge", { p_id: c.id });
          if (r.error) { eroare(r.error, "Ștergerea nu a reușit."); return; }
          await juriu(a, corp);
        } }))) : h("p", { class: "mic", text: "Niciun concurent." }));
  };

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
    h("div", { class: "card" }, h("h2", { text: "Concurenți" }),
      h("div", { class: "ae-form" }, camp("Nume și prenume", nume), camp("Clasa", clasa), camp("Categoria", cat)),
      h("div", { class: "rand-btn" }, adauga), grup("miss"), grup("mister")),
    h("div", { class: "card" }, h("h2", { text: "Membrii juriului" }),
      h("p", { class: "mic", text: "Bifează persoanele din juriu. Dacă cineva nu are cont, creează-i întâi unul din „Utilizatori”." }),
      cauta, sumar, lista, h("div", { class: "rand-btn" }, salvJ)),
    await sectiuneNotare());

  async function sectiuneNotare() {
    const necesare = progres.concurenti * progres.jurati.length;
    const puse = progres.jurati.reduce((t, j) => t + Number(j.note), 0);
    const inchide = h("button", { class: "btn pericol", type: "button", text: "Închide notarea", disabled: !progres.complet });
    inchide.addEventListener("click", async () => {
      if (!(await confirma("Închizi notarea?", "După închidere notele, concurenții și juriul nu se mai pot schimba. Clasamentul devine vizibil administratorilor și consilierului.", "Închide notarea", true))) return;
      const r = await db.rpc("activitate_edu_notare_inchide", { p_cod: a.cod });
      if (r.error) { eroare(r.error, "Notarea nu a putut fi închisă."); return; }
      await juriu(a, corp);
    });
    const continut = [h("h2", { text: "Notarea" })];
    if (inchisa) {
      continut.push(h("p", { class: "mic", text: progres.poate_modifica ? "Notarea este închisă. Ca să schimbi concurenții sau juriul, redeschide notarea." : "Notarea este închisă." }));
      if (progres.poate_modifica) continut.push(h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Redeschide notarea", onclick: async () => {
        if (!(await confirma("Redeschizi notarea?", "Juriul va putea din nou să schimbe notele, iar tu poți modifica concurenții și juriul. Clasamentul se ascunde consilierului până la o nouă închidere.", "Redeschide"))) return;
        const r = await db.rpc("activitate_edu_notare_deschide", { p_cod: a.cod });
        if (r.error) { eroare(r.error, "Notarea nu a putut fi redeschisă."); return; }
        await juriu(a, corp);
      } })));
    }
    else {
      if (progres.ascuns) continut.push(h("p", { class: "mic", text: "Fiind și în juriu, vezi notele ca ceilalți membri ai juriului. Clasamentul și notele celorlalți apar după închidere." }));
      else {
        continut.push(h("p", { class: "mic", text: necesare ? "Note puse: " + puse + " din " + necesare + "." : "Adaugă concurenți și membri în juriu ca să înceapă notarea." }));
        progres.jurati.forEach((j) => continut.push(h("div", { class: "ae-rand" }, h("span", { text: j.nume }), h("span", { class: "mic", text: j.note + " din " + progres.concurenti + " note" }))));
      }
      if (poate("administrator")) continut.push(h("p", { class: "mic", text: "Notarea se poate închide doar după ce toate notele sunt puse." }), h("div", { class: "rand-btn" }, inchide));
      else continut.push(h("p", { class: "mic", text: "Notarea o închide administratorul, după ce toate notele sunt puse." }));
    }
    const carduri = [h("div", { class: "card" }, continut)];
    const cl = await db.rpc("activitate_edu_clasament", { p_cod: a.cod });
    if (!cl.error && cl.data && Array.isArray(cl.data.clasament)) {
      const d = cl.data;
      const g = (k) => h("div", { class: "ae-grup" }, h("h3", { text: "Clasament " + CATEGORII[k] }),
        d.clasament.filter((c) => c.categorie === k).map((c) => h("div", { class: "ae-rand" }, h("span", { text: c.loc + ". " + c.nume + " · " + c.clasa }), h("strong", { text: c.suma + " p" }))));
      carduri.push(h("div", { class: "card" }, h("h2", { text: d.inchisa ? "Clasament" : "Clasament în timp real" }),
        d.inchisa ? null : h("p", { class: "mic", text: "Provizoriu: notarea nu este închisă. Îl vezi doar tu, ca administrator." }), g("miss"), g("mister")));
      if (Array.isArray(d.note) && Array.isArray(d.jurati) && d.jurati.length) {
        const nota = new Map(d.note.map((x) => [x.concurent + "|" + x.jurat, x.nota]));
        const celula = (c, j, v) => {
          if (!progres.poate_modifica) return document.createTextNode(String(v ?? "–"));
          const sel = h("select", { class: "ae-sel", "aria-label": "Nota lui " + j.nume + " pentru " + c.nume }, [["", "–"], ...[1, 2, 3, 4, 5].map((n) => [String(n), String(n)])].map(([x, t]) => h("option", { value: x, text: t })));
          sel.value = v == null ? "" : String(v);
          sel.addEventListener("change", async () => {
            const r = await db.rpc("activitate_edu_nota_admin", { p_cod: a.cod, p_concurent: c.id, p_jurat: j.id, p_nota: sel.value === "" ? null : Number(sel.value) });
            if (r.error) { eroare(r.error, "Nota nu a putut fi schimbată."); return; }
            mesajDupa = "Nota a fost modificată.";
            await juriu(a, corp);
          });
          return sel;
        };
        const rand = (c) => h("tr", null, h("td", { text: c.nume + " (" + c.clasa + ")" }), d.jurati.map((j) => h("td", { class: "ae-c" }, celula(c, j, nota.get(c.id + "|" + j.id)))), h("td", { class: "ae-c" }, h("strong", { text: String(c.suma) })));
        carduri.push(h("div", { class: "card" }, h("h2", { text: "Notele fiecărui membru al juriului" }), progres.poate_modifica ? h("p", { class: "mic", text: "Poți schimba orice notă din tabel (“–” șterge nota)." }) : null,
          h("div", { class: "ae-tab" }, h("table", null, h("thead", null, h("tr", null, h("th", { text: "Concurent" }), d.jurati.map((j) => h("th", { class: "ae-c", text: j.nume })), h("th", { class: "ae-c", text: "Total" }))),
            h("tbody", null, d.clasament.map(rand))))));
      }
    }
    return carduri;
  }
}
