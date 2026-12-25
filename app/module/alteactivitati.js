// Alte activități: activități educative din tot anul (excursii, concursuri, proiecte, vizite).
// Deocamdată: cartonașul „Balul bobocilor” (fișă de activitate, juriu, raport), vizibil administratorilor și consilierului educativ.
import { db, h, umple, poate } from "../core.js?v=20261225u";
import { capPagina, camp, mesaj, arataMesaj, confirma, fereastra, inchideFereastra } from "../ui.js?v=20261225u";

const ACTIVITATI = [{ cod: "balul_bobocilor", titlu: "Balul bobocilor", sub: "Fișă de activitate, juriu, raport" }];
const FILE = [["fisa", "Fișă de activitate"], ["desfasurator", "Desfășurător"], ["juriu", "Juriu"], ["ghid", "Ghid"], ["raport", "Raport"]];

export async function randeaza(zona) {
  const gest = poate("administrator", "consilier_educativ");
  let jurat = [];
  const incarcaJurat = async () => { const r = await db.rpc("activitati_edu_acces"); if (!r.error && r.data && Array.isArray(r.data.jurat)) jurat = r.data.jurat; };
  await incarcaJurat();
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
    const eAdmin = poate("administrator");
    const eJurat = () => jurat.includes(a.cod); // se actualizează din server: administratorul se poate bifa în juriu cât pagina e deschisă
    const JURAT = [["concurenti", "Concurenți"], ["notare", "Notare"], ["rezultat", "Rezultat"], ["desfasurator", "Desfășurător"], ["ghid", "Ghid"]];
    let mod = "admin"; // administratorul alege dacă vede pagina ca administrator sau ca jurat
    const restrans = () => eAdmin && eJurat(); // administrator care e și în juriu: vede doar partea de jurat și poate aproba rezultatele finale
    const fileAcum = () => !gest ? JURAT : eAdmin ? (restrans() || mod === "jurat" ? JURAT : FILE) : FILE.concat(eJurat() ? [["concurenti", "Concurenți"], ["notare", "Notarea mea"]] : []);
    const corp = h("div", { class: "ae-corp" });
    const seg = h("div", { class: "segment ae-seg", role: "tablist" });
    const comutator = eAdmin ? h("div", { class: "segment ae-mod", role: "tablist", "aria-label": "Vezi pagina ca" }) : null;
    const arata = async (k) => {
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      const caJurat = !gest || restrans() || mod === "jurat";
      if (k === "notare" || k === "concurenti") { umple(corp, h("p", { class: "mic", text: "Se încarcă…" })); await incarcaJurat(); }
      if (k === "fisa") fisa(a, corp);
      else if (k === "juriu") juriu(a, corp);
      else if (k === "desfasurator") desfasurator(a, corp);
      else if (k === "ghid") ghid(corp, caJurat ? { admin: false, consilier: false, jurat: true, adminJurat: restrans() } : { admin: eAdmin, consilier: poate("consilier_educativ"), jurat: eJurat() });
      else if (k === "notare") notarea(a, corp, eAdmin && mod === "jurat" && !eJurat(), false, restrans());
      else if (k === "concurenti") notarea(a, corp, eAdmin && mod === "jurat" && !eJurat(), true);
      else if (k === "rezultat") rezultat(a, corp);
      else if (k === "raport") raport(a, corp);
      else umple(corp, h("div", { class: "card" }, h("p", { text: "În lucru. Această parte o construim după ce este gata notarea." })));
    };
    const taburi = () => {
      const file = fileAcum();
      umple(seg, file.map(([k, t]) => h("button", { type: "button", role: "tab", "data-k": k, "aria-selected": "false", text: t, onclick: () => arata(k) })));
      seg.hidden = file.length < 2;
      if (comutator) comutator.hidden = restrans();
      arata(file[0][0]);
    };
    if (comutator) {
      umple(comutator, [["admin", "Administrator"], ["jurat", "Jurat"]].map(([k, t]) => h("button", { type: "button", role: "tab", "data-m": k, "aria-selected": String(k === mod), text: t, onclick: () => {
        mod = k; comutator.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.m === mod))); taburi();
      } })));
    }
    umple(zona, capPagina(a.titlu, "Activitate educativă", vizibile.length > 1 || gest ? [h("button", { class: "btn neutru", type: "button", text: "Toate activitățile", onclick: lista })] : null), comutator, seg, corp);
    taburi();
  }
}

function clasamentGrupe(d, nrJ) {
      const nrP = d.probe.length;
      const maxim = Math.max(1, nrJ * nrP * 5);
      const nec = nrJ * nrP;
      const g = (k) => {
        const l = d.clasament.filter((c) => c.categorie === k);
        const pluralNote = (n) => n + (n === 1 ? " notă" : " note");
        const rand = (c, i) => {
          const suma = Number(c.suma) || 0;
          const egal = l.filter((x) => x.loc === c.loc).length > 1;
          const sus = l.filter((x) => x.loc < c.loc).sort((x, y) => y.loc - x.loc)[0];
          const jos = l.filter((x) => x.loc > c.loc).sort((x, y) => x.loc - y.loc)[0];
          let dif = null;
          if (suma > 0 && !egal) {
            if (!sus && jos) dif = "+" + (suma - Number(jos.suma)) + " față de locul " + jos.loc;
            else if (sus) dif = "−" + (Number(sus.suma) - suma) + " față de locul " + sus.loc;
          }
          const lipsa = Math.max(0, nec - Number(c.note));
          const pp = d.probe.map((r) => Number((c.pe_proba || {})[r.id] ?? 0));
          const pmax = Math.max(...pp);
          const pas = Math.min(c.loc, 4);
          return h("div", { class: "ae-clas ae-pod" + (suma > 0 ? pas : 0) },
            h("div", { class: "ae-loc", "aria-label": "Locul " + c.loc, text: String(c.loc) }),
            h("div", { class: "ae-clas-nume" },
              h("strong", { text: (c.loc === 1 && suma > 0 ? "👑 " : "") + c.nume }), h("span", { class: "mic", text: " · " + c.clasa }),
              h("div", { class: "ae-bara", role: "img", "aria-label": suma + " puncte din " + maxim }, h("span", { style: "width:" + Math.round((suma / maxim) * 100) + "%" }))),
            h("div", { class: "ae-total" }, h("strong", { text: String(suma) }), h("span", { class: "mic", text: " p" })),
            nrP > 1 ? h("div", { class: "ae-pe-probe" + (nrP > 3 ? " ae-pe-compact" : "") }, d.probe.map((r, j) => h("span", { class: "ae-chip" + (pp[j] === pmax && pmax > 0 ? " ae-chip-max" : ""), title: r.nume }, h("span", { class: "mic", text: nrP > 3 ? "P" + (j + 1) : r.nume }), h("strong", { text: String(pp[j]) })))) : null,
            h("div", { class: "ae-clas-info mic" }, [egal && suma > 0 ? "egalitate pe locul " + c.loc : null, dif, !d.inchisa && lipsa > 0 ? "încă lipsesc " + pluralNote(lipsa) : null].filter(Boolean).join(" · ")));
        };
        return h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: "Clasament " + CATEGORII[k] }), nrP > 3 ? h("p", { class: "ae-legenda mic", text: d.probe.map((r, j) => "P" + (j + 1) + " = " + r.nume).join(" · ") }) : null, l.length ? l.map(rand) : h("p", { class: "mic", text: "Niciun concurent încă." }));
      };
      return { g, nec };
}

async function rezultat(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const r = await db.rpc("activitate_edu_rezultat", { p_cod: a.cod });
  if (r.error || !r.data) {
    umple(corp, h("div", { class: "card ae-s ae-c5" }, h("h2", { text: "Rezultat" }), h("p", { text: mesajServer(r.error, "Rezultatul nu a putut fi încărcat. Încearcă din nou.") })));
    return;
  }
  const d = r.data, nota = new Map(d.note.map((x) => [x.proba + "|" + x.concurent + "|" + x.jurat, x.nota]));
  const { g } = clasamentGrupe(d, d.jurati.length);
  const tabel = (p) => h("div", { class: "ae-grup ae-g-proba" }, h("h3", { text: p.nume }), h("div", { class: "ae-tab ae-rez" }, h("table", null,
    h("thead", null, h("tr", null, h("th", { text: "Concurent" }), d.jurati.map((j) => h("th", { class: "ae-c", title: j.nume, text: scurt(j.nume) })), h("th", { class: "ae-c", text: "Total" }))),
    h("tbody", null, d.clasament.map((c) => h("tr", null, h("td", { class: "ae-nume", text: c.nume + " (" + c.clasa + ")" }),
      d.jurati.map((j) => h("td", { class: "ae-c", text: String(nota.get(p.id + "|" + c.id + "|" + j.id) ?? "–") })),
      h("td", { class: "ae-c" }, h("strong", { text: String((c.pe_proba || {})[p.id] ?? 0) }))))))));
  const scurt = (n) => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? w[0] + " " + w[1][0] + "." : w[0]; };
  const general = (k) => {
    const l = d.clasament.filter((c) => c.categorie === k);
    return l.length ? h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: CATEGORII[k] }), h("div", { class: "ae-tab ae-rez" }, h("table", null,
      h("thead", null, h("tr", null, h("th", { text: "Concurent" }), d.probe.map((p, j) => h("th", { class: "ae-c", title: p.nume, text: "P" + (j + 1) })), h("th", { class: "ae-c", text: "Total" }))),
      h("tbody", null, l.map((c) => h("tr", null, h("td", { class: "ae-nume" }, h("strong", { text: c.loc + ". " }), document.createTextNode(c.nume + " (" + c.clasa + ")")),
        d.probe.map((p) => h("td", { class: "ae-c", text: String((c.pe_proba || {})[p.id] ?? 0) })), h("td", { class: "ae-c" }, h("strong", { text: String(c.suma) })))))))) : null;
  };
  umple(corp,
    h("div", { class: "card ae-s ae-c5" }, h("h2", { text: "Rezultat" }), h("p", { class: "mic", text: "Notarea este închisă. Rezultatele sunt finale și nu se mai pot schimba. Tabelele sunt doar de citit." }), g("miss"), g("mister")),
    h("div", { class: "card ae-s ae-c2" }, h("h2", { text: "Borderou: toate probele" }), d.probe.length > 3 ? h("p", { class: "ae-legenda mic", text: d.probe.map((p, j) => "P" + (j + 1) + " = " + p.nume).join(" · ") }) : null, general("miss"), general("mister")),
    h("div", { class: "card ae-s ae-c6" }, h("h2", { text: "Borderou: notele fiecărui jurat" }), d.probe.map(tabel)));
}


// Raport: date generale, rezultate finale, buget real, observații. Se poate tipări (alb-negru, A4) și finaliza (doar administratorul).
let mesajRaport = "";
const leiRo = (n) => (Number(n) || 0).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " lei";
const dataZi = (d) => (d ? String(d).slice(0, 10).split("-").reverse().join(".") : "");

async function raport(a, corp) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  const r = await db.rpc("activitate_edu_raport_citeste", { p_cod: a.cod });
  if (r.error || !r.data) { umple(corp, h("div", { class: "card" }, h("p", { text: mesajServer(r.error, "Raportul nu a putut fi încărcat. Încearcă din nou.") }))); return; }
  const d = r.data, final = !!d.finalizat_la, edit = !final;
  const msg = mesaj("", "");
  if (mesajRaport) { arataMesaj(msg, mesajRaport, "ok"); mesajRaport = ""; }
  const cheltuieli = Array.isArray(d.cheltuieli) ? d.cheltuieli.slice() : [];
  const total = () => cheltuieli.reduce((t, c) => t + Number(c.suma), 0);

  // câmpuri editabile
  const spect = h("input", { type: "number", min: "0", step: "1", inputmode: "numeric", value: d.spectatori == null ? "" : String(d.spectatori), disabled: !edit });
  const profi = h("input", { type: "text", maxlength: "500", value: d.profesori || "", autocomplete: "off", placeholder: "ex.: Nohai Iuliana, diriginții claselor a IX-a", disabled: !edit });
  const mk = (v) => { const t = h("textarea", { maxlength: "4000", rows: "4", disabled: !edit }); t.value = v || ""; return t; };
  const bune = mk(d.obs_bune), imbun = mk(d.obs_imbunatatire), altele = mk(d.obs_altele);

  const valori = () => {
    const sp = spect.value.trim();
    return { p_cod: a.cod, p_spectatori: sp === "" ? null : Math.round(Number(sp)), p_profesori: profi.value, p_bune: bune.value, p_imbunatatire: imbun.value, p_altele: altele.value };
  };
  const salveaza = async () => {
    const v = valori();
    if (v.p_spectatori !== null && (!Number.isFinite(v.p_spectatori) || v.p_spectatori < 0)) { arataMesaj(msg, "Numărul de elevi prezenți trebuie să fie un număr întreg, zero sau mai mare."); return false; }
    const rr = await db.rpc("activitate_edu_raport_salveaza", v);
    if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Salvarea nu a reușit. Încearcă din nou.")); return false; }
    return true;
  };
  const salv = h("button", { class: "btn", type: "button", text: "Salvează raportul" });
  salv.addEventListener("click", async () => {
    salv.disabled = true; arataMesaj(msg, "");
    if (await salveaza()) arataMesaj(msg, "Raportul a fost salvat.", "ok");
    salv.disabled = false;
  });

  // buget: se actualizează pe loc, fără să piardă ce ai scris în celelalte câmpuri
  const bugetZona = h("div");
  const planificat = d.buget_planificat == null ? null : Number(d.buget_planificat);
  const desenBuget = () => {
    const real = total();
    const dif = planificat == null ? null : real - planificat;
    const rand = (c) => h("div", { class: "ae-rand ae-rand0" }, h("span", null, h("strong", { text: c.descriere })), h("span", { class: "ae-suma", text: leiRo(c.suma) }),
      edit ? h("span", { class: "ae-btns" },
        h("button", { class: "btn neutru", type: "button", text: "Modifică", onclick: () => modificaCh(c) }),
        h("button", { class: "btn neutru", type: "button", text: "Șterge", onclick: async () => {
          if (!(await confirma("Ștergi cheltuiala?", "„" + c.descriere + "” (" + leiRo(c.suma) + ") se șterge din raport.", "Șterge", true))) return;
          const rr = await db.rpc("activitate_edu_cheltuiala_sterge", { p_cod: a.cod, p_id: c.id });
          if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Cheltuiala nu a putut fi ștearsă.")); return; }
          cheltuieli.splice(cheltuieli.findIndex((x) => x.id === c.id), 1); desenBuget();
        } })) : null);
    const descr = h("input", { type: "text", maxlength: "200", placeholder: "ex.: premii, diplome, decor", autocomplete: "off" });
    const suma = h("input", { type: "number", min: "0", step: "0.01", inputmode: "decimal", placeholder: "lei" });
    const adauga = h("button", { class: "btn", type: "button", text: "Adaugă cheltuiala" });
    adauga.addEventListener("click", async () => {
      arataMesaj(msg, "");
      const sv = Number(suma.value);
      if (!descr.value.trim()) { arataMesaj(msg, "Scrie ce s-a cumpărat sau plătit."); return; }
      if (suma.value.trim() === "" || !Number.isFinite(sv) || sv < 0) { arataMesaj(msg, "Suma trebuie să fie un număr pozitiv, în lei."); return; }
      adauga.disabled = true;
      const rr = await db.rpc("activitate_edu_cheltuiala_salveaza", { p_cod: a.cod, p_id: null, p_descriere: descr.value, p_suma: sv });
      adauga.disabled = false;
      if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Cheltuiala nu a putut fi adăugată.")); return; }
      cheltuieli.push({ id: rr.data, descriere: descr.value.trim(), suma: Math.round(sv * 100) / 100 }); desenBuget();
    });
    umple(bugetZona,
      h("div", { class: "ae-buget-sumar" },
        h("div", null, h("span", { class: "mic", text: "Buget planificat (din Fișă)" }), h("strong", { text: planificat == null ? "necompletat" : leiRo(planificat) })),
        h("div", null, h("span", { class: "mic", text: "Cheltuit în realitate" }), h("strong", { text: leiRo(real) })),
        dif == null ? null : h("div", null, h("span", { class: "mic", text: dif > 0 ? "Depășire față de plan" : dif < 0 ? "Economie față de plan" : "Față de plan" }), h("strong", { text: dif === 0 ? "la fel" : leiRo(Math.abs(dif)) }))),
      cheltuieli.length ? cheltuieli.map(rand) : h("p", { class: "mic", text: "Nu ai adăugat încă nicio cheltuială." }),
      edit ? h("div", { class: "ae-adauga" }, camp("Ce s-a cumpărat sau plătit", descr), camp("Suma (lei)", suma), h("div", { class: "rand-btn" }, adauga)) : null);
  };
  const modificaCh = (c) => {
    const descr = h("input", { type: "text", maxlength: "200", value: c.descriere, autocomplete: "off" });
    const suma = h("input", { type: "number", min: "0", step: "0.01", inputmode: "decimal", value: String(c.suma) });
    const m2 = mesaj("", "");
    const ok = h("button", { class: "btn", type: "button", text: "Salvează" });
    ok.addEventListener("click", async () => {
      const sv = Number(suma.value);
      if (!descr.value.trim()) { arataMesaj(m2, "Scrie ce s-a cumpărat sau plătit."); return; }
      if (suma.value.trim() === "" || !Number.isFinite(sv) || sv < 0) { arataMesaj(m2, "Suma trebuie să fie un număr pozitiv, în lei."); return; }
      ok.disabled = true;
      const rr = await db.rpc("activitate_edu_cheltuiala_salveaza", { p_cod: a.cod, p_id: c.id, p_descriere: descr.value, p_suma: sv });
      ok.disabled = false;
      if (rr.error) { arataMesaj(m2, mesajServer(rr.error, "Cheltuiala nu a putut fi salvată.")); return; }
      c.descriere = descr.value.trim(); c.suma = Math.round(sv * 100) / 100; inchideFereastra(); desenBuget();
    });
    fereastra("Modifică cheltuiala", h("div", null, m2, camp("Ce s-a cumpărat sau plătit", descr), camp("Suma (lei)", suma),
      h("div", { class: "rand-btn" }, ok, h("button", { class: "btn neutru", type: "button", text: "Renunță", onclick: inchideFereastra }))));
  };
  desenBuget();

  // fotografii: se micșorează în aplicație (cel mult 1600 px, JPEG), se păstrează privat în Supabase Storage
  const BUCKET = "activitati-poze";
  let poze = [];
  try { const pr = await db.rpc("activitate_edu_poze_lista", { p_cod: a.cod }); if (!pr.error && Array.isArray(pr.data)) poze = pr.data; } catch (_) { /* fără fotografii */ }
  const adrese = new Map();
  const incarcaAdrese = async () => {
    const lipsa = poze.map((x) => x.cale).filter((c) => !adrese.has(c));
    if (!lipsa.length) return;
    try { const rs = await db.storage.from(BUCKET).createSignedUrls(lipsa, 3600); if (rs.data) rs.data.forEach((x) => { if (x.signedUrl) adrese.set(x.path, x.signedUrl); }); } catch (_) { /* se arată fără imagine */ }
  };
  const comprima = async (f) => {
    let bmp;
    try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch (_) { bmp = await createImageBitmap(f); }
    const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * sc)), hh = Math.max(1, Math.round(bmp.height * sc));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = hh;
    cv.getContext("2d").drawImage(bmp, 0, 0, w, hh);
    if (bmp.close) bmp.close();
    const blob = await new Promise((rez) => cv.toBlob(rez, "image/jpeg", 0.82));
    if (!blob) throw new Error("jpeg");
    return { blob, w, h: hh };
  };
  const pozeZona = h("div");
  const fisierePoze = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
  const stare = h("p", { class: "mic", "aria-live": "polite" });
  const adaugaPoze = async (fisiere) => {
    const lista = Array.from(fisiere || []).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name));
    if (!lista.length) { arataMesaj(msg, "Alege una sau mai multe fotografii."); return; }
    arataMesaj(msg, ""); let ok = 0, esec = 0;
    for (let i = 0; i < lista.length; i++) {
      stare.textContent = "Se încarcă fotografia " + (i + 1) + " din " + lista.length + "…";
      let cale = null;
      try {
        const c = await comprima(lista[i]);
        cale = a.cod + "/" + crypto.randomUUID() + ".jpg";
        const up = await db.storage.from(BUCKET).upload(cale, c.blob, { contentType: "image/jpeg", upsert: false });
        if (up.error) throw up.error;
        const rr = await db.rpc("activitate_edu_poza_adauga", { p_cod: a.cod, p_cale: cale, p_latime: c.w, p_inaltime: c.h });
        if (rr.error) { await db.storage.from(BUCKET).remove([cale]); arataMesaj(msg, mesajServer(rr.error, "Fotografia nu a putut fi adăugată.")); esec++; break; }
        poze.push({ id: rr.data, cale, legenda: "", latime: c.w, inaltime: c.h }); ok++;
      } catch (_) { esec++; }
    }
    stare.textContent = "";
    await incarcaAdrese(); desenPoze();
    if (esec && !ok) arataMesaj(msg, "Fotografiile nu au putut fi încărcate. Verifică conexiunea și încearcă din nou.");
    else if (esec) arataMesaj(msg, ok + " fotografii adăugate; " + esec + " nu au putut fi încărcate.");
    else arataMesaj(msg, ok === 1 ? "Fotografia a fost adăugată." : ok + " fotografii au fost adăugate.", "ok");
  };
  const marestePoza = (x) => fereastra(x.legenda || "Fotografie", h("div", null,
    h("img", { class: "ae-poza-mare", src: adrese.get(x.cale) || "", alt: x.legenda || "Fotografie din raport" })));
  const desenPoze = () => {
    umple(pozeZona,
      poze.length ? h("div", { class: "ae-poze" }, poze.map((x) => h("figure", { class: "ae-poza" },
        h("img", { src: adrese.get(x.cale) || "", alt: x.legenda || "Fotografie din raport", loading: "lazy", onclick: () => marestePoza(x) }),
        edit ? h("input", { type: "text", maxlength: "200", value: x.legenda || "", placeholder: "Legendă (opțional)", autocomplete: "off", "aria-label": "Legenda fotografiei",
          onchange: async (ev) => {
            const v = ev.target.value.trim();
            const rr = await db.rpc("activitate_edu_poza_legenda", { p_cod: a.cod, p_id: x.id, p_legenda: v });
            if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Legenda nu a putut fi salvată.")); ev.target.value = x.legenda || ""; return; }
            x.legenda = v;
          } }) : (x.legenda ? h("figcaption", { class: "mic", text: x.legenda }) : null),
        edit ? h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: async () => {
          if (!(await confirma("Ștergi fotografia?", "Fotografia se șterge din raport și din stocare.", "Șterge", true))) return;
          const rr = await db.rpc("activitate_edu_poza_sterge", { p_cod: a.cod, p_id: x.id });
          if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Fotografia nu a putut fi ștearsă.")); return; }
          try { await db.storage.from(BUCKET).remove([rr.data]); } catch (_) { /* rămâne un fișier orfan, fără efect */ }
          poze.splice(poze.findIndex((y) => y.id === x.id), 1); desenPoze();
        } }) : null))) : h("p", { class: "mic", text: "Nu ai adăugat încă nicio fotografie." }),
      edit ? h("div", { class: "rand-btn" },
        h("button", { class: "btn", type: "button", text: "Adaugă fotografii", onclick: () => fisierePoze.click() }), fisierePoze) : null,
      stare);
  };
  fisierePoze.addEventListener("change", () => { const f = Array.from(fisierePoze.files || []); fisierePoze.value = ""; adaugaPoze(f); });
  await incarcaAdrese(); desenPoze();

  // rezultate
  const podium = (k) => {
    const l = (d.rezultate || []).filter((c) => c.categorie === k);
    return h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: CATEGORII[k] }),
      l.length ? l.map((c) => h("div", { class: "ae-clas ae-pod" + Math.min(c.loc, 4) }, h("div", { class: "ae-loc", "aria-label": "Locul " + c.loc, text: String(c.loc) }),
        h("div", { class: "ae-clas-nume" }, h("strong", { text: c.nume }), h("span", { class: "mic", text: " · " + c.clasa })),
        h("div", { class: "ae-total" }, h("strong", { text: String(c.suma) }), h("span", { class: "mic", text: " p" })))) : h("p", { class: "mic", text: "Niciun concurent." }));
  };

  // finalizare (doar administratorul)
  const finalizeaza = async (valoare) => {
    if (valoare) {
      if (!d.inchisa) { arataMesaj(msg, "Raportul se poate finaliza după închiderea notării."); return; }
      if (!(await confirma("Finalizezi raportul?", "După finalizare nimeni nu mai poate modifica raportul (nici cheltuielile, nici observațiile), până îl redeschizi tu. Ce ai scris acum în câmpuri se salvează înainte.", "Finalizează"))) return;
      if (!(await salveaza())) return;
    } else if (!(await confirma("Redeschizi raportul?", "Raportul poate fi din nou completat și modificat.", "Redeschide"))) return;
    const rr = await db.rpc("activitate_edu_raport_finalizeaza", { p_cod: a.cod, p_finalizat: valoare });
    if (rr.error) { arataMesaj(msg, mesajServer(rr.error, "Operația nu a reușit. Încearcă din nou.")); return; }
    mesajRaport = valoare ? "Raportul a fost finalizat." : "Raportul a fost redeschis.";
    await raport(a, corp);
  };

  // tipărire: un bloc alb-negru, atașat direct la body, care e singurul vizibil la imprimare
  const tipareste = () => {
    const tab = (cap, rows) => h("table", null, cap ? h("thead", null, h("tr", null, cap.map((t) => h("th", { text: t })))) : null, h("tbody", null, rows));
    const rez = (k) => (d.rezultate || []).filter((c) => c.categorie === k);
    const real = total(), dif = planificat == null ? null : real - planificat;
    const para = (t) => h("p", { text: t && t.trim() ? t.trim() : "–" });
    const bloc = h("div", { class: "ae-raport-print" },
      h("p", { class: "ae-rp-scoala", text: "Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești" }),
      h("h1", { text: "Raport de activitate: " + d.titlu }),
      h("h2", { text: "1. Date generale" }),
      tab(null, [
        ["Data", dataZi(d.data) || "–"], ["Locul", d.loc || "–"], ["Clase participante", d.clase || "–"], ["Responsabil", d.responsabil || "–"],
        ["Concurenți", (d.concurenti.miss + d.concurenti.mister) + " (" + d.concurenti.miss + " Miss boboc, " + d.concurenti.mister + " Mister boboc)"],
        ["Juriu", d.jurati.length ? d.jurati.join(", ") : "–"], ["Elevi prezenți (public)", spect.value.trim() || "–"], ["Profesori implicați", profi.value.trim() || "–"]
      ].map(([x, y]) => h("tr", null, h("th", { text: x }), h("td", { text: y })))),
      h("h2", { text: "2. Rezultate finale" }),
      d.rezultate ? ["miss", "mister"].map((k) => h("div", null, h("h3", { text: CATEGORII[k] }), rez(k).length ? tab(["Loc", "Nume", "Clasa", "Puncte"], rez(k).map((c) => h("tr", null, h("td", { text: String(c.loc) }), h("td", { text: c.nume }), h("td", { text: c.clasa }), h("td", { text: String(c.suma) })))) : h("p", { text: "–" }))) : h("p", { text: "Notarea nu este încă închisă." }),
      h("h2", { text: "3. Buget" }),
      h("p", { text: "Buget planificat: " + (planificat == null ? "necompletat" : leiRo(planificat)) + ". Cheltuit în realitate: " + leiRo(real) + (dif == null ? "." : dif > 0 ? ". Depășire față de plan: " + leiRo(dif) + "." : dif < 0 ? ". Economie față de plan: " + leiRo(-dif) + "." : ". Exact cât planul.") }),
      cheltuieli.length ? tab(["Cheltuială", "Suma"], cheltuieli.map((c) => h("tr", null, h("td", { text: c.descriere }), h("td", { text: leiRo(c.suma) })))) : h("p", { text: "Nicio cheltuială înregistrată." }),
      h("h2", { text: "4. Observații" }),
      h("h3", { text: "Ce a mers bine" }), para(bune.value), h("h3", { text: "Ce poate fi îmbunătățit" }), para(imbun.value), h("h3", { text: "Alte observații" }), para(altele.value),
      poze.length ? h("div", { class: "ae-rp-poze" }, h("h2", { text: "5. Fotografii" }),
        h("div", { class: "ae-rp-grila" }, poze.map((x) => h("figure", null, h("img", { src: adrese.get(x.cale) || "", alt: "" }), x.legenda ? h("figcaption", { text: x.legenda }) : null)))) : null,
      h("div", { class: "ae-rp-semn" }, h("span", { text: "Responsabil: ______________________" }), h("span", { text: "Director: ______________________" })),
      h("p", { class: "ae-rp-data", text: "Întocmit la " + dataZi(new Date().toISOString()) + (final ? ". Raport finalizat la " + dataZi(d.finalizat_la) + "." : ". Raport în lucru (nefinalizat).") }));
    document.body.append(bloc); document.body.classList.add("ae-printare");
    let curat = false;
    const curata = () => { if (curat) return; curat = true; bloc.remove(); document.body.classList.remove("ae-printare"); window.removeEventListener("afterprint", curata); };
    window.addEventListener("afterprint", curata);
    setTimeout(curata, 120000);
    Promise.race([Promise.all(Array.from(bloc.querySelectorAll("img")).map((im) => (im.decode ? im.decode().catch(() => null) : null))), new Promise((r) => setTimeout(r, 8000))]).then(() => window.print());
  };

  umple(corp,
    h("div", { class: "card ae-s ae-c5" }, msg,
      h("div", { class: "ae-rand ae-rand0" }, h("h2", { text: "Raportul activității" }), h("span", { class: "ae-badge " + (final ? "ae-b-ok" : ""), text: final ? "Finalizat la " + dataZi(d.finalizat_la) : "Ciornă" })),
      h("p", { class: "mic", text: final ? "Raportul este finalizat și nu se mai poate modifica. Administratorul îl poate redeschide." : "Completează cele cinci părți, apoi salvează. Administratorul finalizează raportul după închiderea notării." }),
      h("div", { class: "rand-btn" },
        h("button", { class: "btn neutru", type: "button", text: "Tipărește", onclick: tipareste }),
        d.poate_finaliza ? (final ? h("button", { class: "btn neutru", type: "button", text: "Redeschide raportul", onclick: () => finalizeaza(false) })
          : h("button", { class: "btn", type: "button", text: "Finalizează raportul", disabled: !d.inchisa, title: d.inchisa ? "" : "După închiderea notării", onclick: () => finalizeaza(true) })) : null)),
    h("div", { class: "card ae-s ae-c1" }, h("h2", { text: "1. Date generale" }),
      h("p", { class: "mic", text: "Data, locul, clasele și responsabilul se iau din Fișă. Concurenții și juriul se iau din fila Juriu." }),
      h("div", { class: "ae-date" }, [
        ["Data", dataZi(d.data)], ["Locul", d.loc], ["Clase participante", d.clase], ["Responsabil", d.responsabil],
        ["Concurenți", (d.concurenti.miss + d.concurenti.mister) + " (" + d.concurenti.miss + " Miss boboc, " + d.concurenti.mister + " Mister boboc)"],
        ["Juriu", d.jurati.join(", ")]
      ].map(([x, y]) => h("div", null, h("span", { class: "mic", text: x }), h("strong", { text: y || "necompletat în Fișă" })))),
      camp("Elevi prezenți (public)", spect), camp("Profesori implicați", profi)),
    h("div", { class: "card ae-s ae-c2" }, h("h2", { text: "2. Rezultate finale" }),
      d.inchisa ? [h("p", { class: "mic", text: "Primele trei locuri, luate automat din note. Rezultatele sunt finale." }), podium("miss"), podium("mister")]
        : h("p", { class: "mic", text: "Rezultatele apar după ce administratorul închide notarea." })),
    h("div", { class: "card ae-s ae-c3" }, h("h2", { text: "3. Buget" }), bugetZona),
    h("div", { class: "card ae-s ae-c6" }, h("h2", { text: "4. Observații" }),
      camp("Ce a mers bine", bune), camp("Ce poate fi îmbunătățit", imbun), camp("Alte observații", altele),
      edit ? h("div", { class: "rand-btn" }, salv) : null,
      edit ? h("p", { class: "mic", text: "„Salvează raportul” salvează datele generale și observațiile. Cheltuielile și fotografiile se salvează singure, la fiecare adăugare." }) : null),
    h("div", { class: "card ae-s ae-c7" }, h("h2", { text: "5. Fotografii" }),
      h("p", { class: "mic", text: "Fotografiile se micșorează automat (cel mult 1600 px) ca pagina să meargă repede. Le văd doar administratorii și consilierul educativ." }), pozeZona));
}

let mesajDupa = ""; // mesaj de arătat după reîncărcarea paginii Juriu
const dataOraRo = (t) => (t ? new Date(t).toLocaleString("ro-RO", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Bucharest" }) : "");
const MESAJE = /^(Raportul|Fotografia|Legenda|Calea|Cheltuiala|Suma|Descrierea|Numărul|Rezultatul|Intrarea|Reperul|Mai|Ai|Cererea|Momentul|Proba|Persoana|Nu ai|Nu faci|Nu există|Nu este|Notarea|Doar|Scrie|Alege|Activitatea|Clasamentul|Nota|Concurentul)/;
const mesajServer = (e, implicit) => (e && MESAJE.test(e.message || "") ? e.message : implicit);

// Notarea mea: probele sunt cartonașe, deschise pe rând. La fiecare probă, juratul dă fiecărui concurent o notă de la 1 la 5 (se salvează la apăsare).
// Când închide proba (după ce a notat toți concurenții), se deschide următoarea; o probă închisă se poate redeschide doar la cererea juratului, aprobată de administrator.
async function notarea(a, corp, previzualizare, doarConcurenti, aprobare) {
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
  let { data, error } = previzualizare ? await db.rpc("activitate_edu_juriu_stare", { p_cod: a.cod }) : await db.rpc("activitate_edu_notare_mea", { p_cod: a.cod });
  if (error || !data) { umple(corp, h("div", { class: "card" }, h("p", { text: mesajServer(error, "Notarea nu a putut fi încărcată. Încearcă din nou.") }))); return; }
  if (previzualizare) data = { inchisa: false, concurenti: data.concurenti.map((c) => ({ ...c, reper: null })), probe: data.probe.map((r, i) => ({ ...r, stare: i === 0 ? "deschisa" : "blocata", cerere: null, concurenti: data.concurenti.map((c) => ({ ...c, nota: null })) })) }; // ce vede un jurat, fără note salvate
  const carduriSumar = [], salvari = [];
  const repere = {}; // reperul meu pentru fiecare concurent (privat)
  (data.concurenti || []).forEach((c) => { repere[c.id] = c.reper || ""; });
  const msg = mesaj("", "");
  if (previzualizare) arataMesaj(msg, "Nu ești în juriu, deci aceasta este doar o previzualizare: nu se salvează nimic (nici note, nici repere). Ca să notezi sau să scrii repere, bifează-te în fila Juriu (modul Administrator), apoi revino aici.", "ok");
  const extinse = new Set(data.probe.filter((r) => r.stare === "deschisa").map((r) => r.id));
  const stareDe = (r) => (data.inchisa ? "inchisa" : r.stare);
  const ETICHETA = { deschisa: "Deschisă", inchisa: "Închisă", blocata: "Blocată" };

  const nota = (r, c, stare) => {
    if (stare !== "deschisa") return h("span", { class: "ae-nota-ro" + (c.nota != null ? " ae-n" + c.nota : ""), "aria-label": "Nota dată", text: c.nota == null ? "–" : String(c.nota) });
    const butoane = h("div", { class: "ae-carto" + (c.nota != null ? " ae-aleasa" : "") });
    [1, 2, 3, 4, 5].forEach((n) => butoane.append(h("button", { type: "button", class: "ae-n" + n, "aria-pressed": String(c.nota === n), text: String(n), onclick: async () => {
      arataMesaj(msg, "");
      const sterge = c.nota === n; // a doua apăsare pe aceeași notă o șterge
      if (!previzualizare) {
        const rr = sterge
          ? await db.rpc("activitate_edu_noteaza_sterge", { p_cod: a.cod, p_proba: r.id, p_concurent: c.id })
          : await db.rpc("activitate_edu_noteaza", { p_cod: a.cod, p_proba: r.id, p_concurent: c.id, p_nota: n });
        if (rr.error) { arataMesaj(msg, mesajServer(rr.error, sterge ? "Nota nu a putut fi ștearsă. Încearcă din nou." : "Nota nu a fost salvată. Încearcă din nou.")); return; }
      }
      c.nota = sterge ? null : n; deseneaza();
    } })));
    return butoane;
  };
  const rand = (r, c, stare) => h("div", { class: "ae-nrand ae-g-" + c.categorie }, h("div", null, h("strong", { text: c.nume }), h("span", { class: "mic", text: " · " + c.clasa }), h("div", { class: "ae-reper-ro mic", "data-reper": c.id, text: repere[c.id] || "", hidden: !repere[c.id] })), nota(r, c, stare));
  const cardConcurenti = () => {
    const grupC = (k) => {
      const l = (data.concurenti || []).filter((c) => c.categorie === k);
      return l.length ? h("div", { class: "ae-grup ae-g-" + k }, h("h3", { text: CATEGORII[k] + " (" + l.length + ")" }), l.map((c) => {
        const camp_ = h("input", { type: "text", maxlength: "300", autocomplete: "off", value: repere[c.id] || "", placeholder: "Reperul tău (ex.: " + (c.categorie === "mister" ? "cămașă albă, papion, ochelari" : "rochie roșie, păr prins") + ")", "aria-label": "Reperul tău pentru " + c.nume });
        const stareR = h("span", { class: "mic ae-salvat", "aria-live": "polite" });
        let ceas = null, ultimul = repere[c.id] || "";
        const salveaza = async () => {
          clearTimeout(ceas); ceas = null;
          const v = camp_.value.trim();
          if (v === ultimul) { if (stareR.textContent === "Se salvează…") stareR.textContent = ""; return; }
          stareR.textContent = "Se salvează…";
          if (!previzualizare) {
            const rr = await db.rpc("activitate_edu_reper_seteaza", { p_cod: a.cod, p_concurent: c.id, p_reper: v });
            if (rr.error) { stareR.textContent = mesajServer(rr.error, "Nu s-a salvat. Încearcă din nou."); return; }
          }
          ultimul = v; repere[c.id] = v; stareR.textContent = previzualizare ? "Previzualizare: nu se salvează" : "Salvat";
          carduriSumar.forEach((f) => f());
          corp.querySelectorAll('[data-reper="' + c.id + '"]').forEach((e) => { e.textContent = v; e.hidden = !v; });
        };
        camp_.addEventListener("input", () => { stareR.textContent = "Se salvează…"; clearTimeout(ceas); ceas = setTimeout(salveaza, 700); }); // se salvează singur, la o scurtă pauză
        camp_.addEventListener("change", salveaza);
        camp_.addEventListener("blur", salveaza);
        salvari.push(salveaza);
        return h("div", { class: "ae-reper" }, h("div", null, h("strong", { text: c.nume }), h("span", { class: "mic", text: " · " + c.clasa })), camp_, stareR);
      })) : null;
    };
    const nrScrise = () => Object.values(repere).filter(Boolean).length;
    const sumar = h("span", { class: "mic ae-sumar" });
    const actualizeazaSumar = () => { const n = nrScrise(); sumar.textContent = n ? " · repere scrise: " + n + " (apasă ca să deschizi sau să închizi)" : " · apasă ca să scrii repere"; };
    actualizeazaSumar();
    carduriSumar.push(actualizeazaSumar);
    const det = h("details", { class: "card ae-s ae-c6 ae-detalii", open: nrScrise() === 0 }, h("summary", null, h("h2", { text: "Concurenții (" + (data.concurenti || []).length + ")" }), sumar),
      h("p", { class: "mic", text: "Toți concurenții, indiferent de proba la care ești. Scrie lângă fiecare un reper cu care să-l recunoști (ce vrei tu). Reperul îl vezi doar tu și apare sub numele concurentului, la fila „Notare”." }),
      (data.concurenti || []).length ? [grupC("miss"), grupC("mister")] : h("p", { class: "mic", text: "Nu sunt încă concurenți." }),
      h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Gata, restrânge", onclick: async () => { await Promise.all(salvari.map((f) => f())); det.open = false; det.scrollIntoView({ block: "nearest" }); } })));
    return det;
  };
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
    return h("div", { class: "card ae-s ae-pc" + (i % 7) + " ae-st-" + stare + (stare === "blocata" ? " ae-blocat" : "") }, cap, continut);
  };
  if (doarConcurenti) { umple(corp, msg, cardConcurenti()); return; }
  // administrator care e și jurat: poate doar să aprobe rezultatele finale (să închidă notarea), când toate notele sunt puse
  const zonaAprobare = aprobare ? h("div") : null;
  async function incarcaAprobare() {
    if (!zonaAprobare) return;
    const pr = await db.rpc("activitate_edu_notare_progres", { p_cod: a.cod });
    const d = pr.data;
    if (pr.error || !d) { umple(zonaAprobare, null); return; }
    if (d.inchisa) { umple(zonaAprobare, h("div", { class: "card ae-s ae-c5" }, h("h2", { text: "Rezultate aprobate" }), h("p", { text: "Rezultatele finale au fost aprobate, iar notarea este închisă. Nu se mai poate schimba nicio notă." }))); return; }
    const buton = h("button", { class: "btn", type: "button", text: "Aprobă rezultatele finale", disabled: !d.complet });
    buton.addEventListener("click", async () => {
      if (!(await confirma("Aprobi rezultatele finale?", "Notarea se închide pentru toți membrii juriului și nu se mai poate schimba nicio notă.", "Aprobă rezultatele"))) return;
      buton.disabled = true; arataMesaj(msg, "");
      const r = await db.rpc("activitate_edu_notare_inchide", { p_cod: a.cod });
      if (r.error) { buton.disabled = false; arataMesaj(msg, mesajServer(r.error, "Rezultatele nu au putut fi aprobate. Încearcă din nou.")); return; }
      await notarea(a, corp, false, false, true);
    });
    umple(zonaAprobare, h("div", { class: "card ae-s ae-c5" }, h("h2", { text: "Aprobarea rezultatelor finale" }),
      h("p", { class: "mic", text: d.complet ? "Toate notele sunt puse de toți membrii juriului. Poți aproba rezultatele finale." : "Butonul se activează când toți membrii juriului au pus toate notele, la toate probele. Mai așteptăm notele juriului." }),
      h("div", { class: "rand-btn" }, buton)));
  }
  function deseneaza() {
    umple(corp, msg, h("div", { class: "card ae-s ae-c1" }, h("h2", { text: "Notarea concurenților" }),
      h("p", { class: "mic", text: "Probele se deschid pe rând. La fiecare probă dă fiecărui concurent o notă de la 1 la 5, apăsând cartonașul, apoi închide proba ca să treci la următoarea. Notele din probele închise se văd, dar nu se mai pot schimba." })),
      data.probe.length ? data.probe.map(cartonas) : h("div", { class: "card" }, h("p", { class: "mic", text: "Nu sunt încă probe. Administratorul sau consilierul le adaugă." })), zonaAprobare);
    incarcaAprobare();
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
        progres.poate_modifica ? h("button", { class: "btn neutru", type: "button", text: "Resetează proba", onclick: async () => {
          if (!(await confirma("Resetezi proba?", "Se șterg notele tuturor juraților la „" + r.nume + "”, iar juraților li se redeschide proba ca s-o noteze din nou. Notele șterse se păstrează în „Istoric”, de unde le poți restaura.", "Resetează proba", true))) return;
          const rr = await db.rpc("activitate_edu_proba_reseteaza", { p_cod: a.cod, p_proba: r.id });
          if (rr.error) { eroare(rr.error, "Proba nu a putut fi resetată."); return; }
          mesajDupa = "Proba „" + r.nume + "” a fost resetată (" + rr.data + " note). Notele sunt păstrate în Istoric.";
          await juriu(a, corp);
        } }) : null,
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
    await sectiuneRepere(),
    await sectiuneNotare(),
    await sectiuneIstoric());

  async function sectiuneIstoric() {
    if (!poate("administrator")) return null;
    const ih = await db.rpc("activitate_edu_istoric_lista", { p_cod: a.cod });
    if (ih.error || !Array.isArray(ih.data)) return null;
    const text = (x) => ({
      reset_proba: "Proba „" + (x.proba || "") + "” a fost resetată",
      reia_zero: "Resetare generală",
      restaurare: "Restaurare" + (x.proba ? " la „" + x.proba + "”" : "") + " (ce a fost înlocuit este păstrat aici)",
      nota_modificata: "Notă modificată la „" + (x.proba || "") + "”",
      nota_stearsa: "Notă ștearsă la „" + (x.proba || "") + "”",
      proba_stearsa: "Proba „" + (x.proba || "") + "” a fost ștearsă",
      concurent_sters: "Concurent șters"
    })[x.tip] || x.tip;
    const vezi = async (x) => {
      const r = await db.rpc("activitate_edu_istoric_note", { p_id: x.id });
      if (r.error || !r.data) { eroare(r.error, "Intrarea nu a putut fi încărcată."); return; }
      const rez = r.data.note || [], stari = r.data.stari || [], rep = r.data.repere || [];
      const tab = (cap, rows) => h("div", { class: "ae-tab" }, h("table", { class: "ae-tabel" }, h("thead", null, h("tr", null, cap.map((t) => h("th", { text: t })))), h("tbody", null, rows)));
      const parti = [
        rez.length ? h("div", null, h("h3", { text: "Note (" + rez.length + ")" }), tab(["Probă", "Concurent", "Jurat", "Nota"], rez.map((n) => h("tr", null, h("td", { text: n.proba }), h("td", { text: n.concurent + " · " + n.clasa }), h("td", { text: n.jurat }), h("td", { text: String(n.nota) }))))) : null,
        stari.length ? h("div", null, h("h3", { text: "Probe închise de jurați (" + stari.length + ")" }), tab(["Probă", "Jurat"], stari.map((n) => h("tr", null, h("td", { text: n.proba }), h("td", { text: n.jurat }))))) : null,
        rep.length ? h("div", null, h("h3", { text: "Repere (" + rep.length + ")" }), tab(["Concurent", "Jurat", "Reper"], rep.map((n) => h("tr", null, h("td", { text: n.concurent + " · " + n.clasa }), h("td", { text: n.jurat }), h("td", { text: n.reper }))))) : null
      ].filter(Boolean);
      fereastra("Salvat: " + text(x), h("div", null, h("p", { class: "mic", text: dataOraRo(r.data.creat_la) + " · " + (r.data.actor || "") + (r.data.detalii ? " · " + r.data.detalii : "") }),
        ...(parti.length ? parti : [h("p", { class: "mic", text: "Nimic salvat." })]),
        h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Închide" }))));
    };
    const restaureaza = async (x) => {
      if (!(await confirma("Restaurezi?", "Se pun înapoi notele salvate" + (x.nr_probe_inchise ? ", probele închise" : "") + (x.nr_repere ? " și reperele" : "") + (x.proba ? " la „" + x.proba + "”" : " (pentru toate probele)") + ". Ce există acum în același loc se păstrează la rândul lui în Istoric, deci poți reveni.", "Restaurează"))) return;
      const rr = await db.rpc("activitate_edu_istoric_restaureaza", { p_id: x.id });
      if (rr.error) { eroare(rr.error, "Restaurarea nu a putut fi făcută."); return; }
      mesajDupa = "Restaurat: " + rr.data.restaurate + " note" + (rr.data.probe_inchise ? ", " + rr.data.probe_inchise + " probe închise" : "") + (rr.data.repere ? ", " + rr.data.repere + " repere" : "") + (rr.data.omise ? " (" + rr.data.omise + " note omise, fiindcă persoana sau proba nu mai există)" : "") + ".";
      await juriu(a, corp);
    };
    const sterge = async (x) => {
      if (!(await confirma("Ștergi definitiv?", "Se șterge intrarea „" + text(x) + "” din " + dataOraRo(x.creat_la) + ". Notele, probele închise și reperele salvate în ea se pierd și nu se mai pot restaura. Notele curente și celelalte intrări din Istoric nu se schimbă.", "Șterge definitiv", true))) return;
      const rr = await db.rpc("activitate_edu_istoric_sterge", { p_id: x.id });
      if (rr.error) { eroare(rr.error, "Intrarea nu a putut fi ștearsă."); return; }
      mesajDupa = "Intrarea a fost ștearsă definitiv din Istoric.";
      await juriu(a, corp);
    };
    return h("div", { class: "card ae-s ae-c8" }, h("h2", { text: "Istoric" }),
      h("p", { class: "mic", text: "Aici se păstrează ce se șterge: notele, probele închise și reperele la „Resetare generală”, notele la resetarea unei probe, la corecturi și la ștergerea unei probe sau a unui concurent. Le poți vedea, iar la resetări le poți restaura. Poți șterge definitiv o intrare, cu confirmare. Istoricul îl vezi doar tu." }),
      ih.data.length ? ih.data.map((x) => h("div", { class: "ae-cerere" }, h("strong", { text: text(x) }),
        h("p", { class: "mic", text: dataOraRo(x.creat_la) + " · " + (x.actor || "") + " · " + x.nr_note + (x.nr_note === 1 ? " notă" : " note") + (x.nr_repere ? " · " + x.nr_repere + " repere" : "") + (x.nr_probe_inchise ? " · " + x.nr_probe_inchise + " probe închise" : "") + (x.detalii ? " · " + x.detalii : "") + (x.restaurat_la ? " · restaurat " + dataOraRo(x.restaurat_la) : "") }),
        h("div", { class: "rand-btn" }, x.nr_note || x.nr_repere || x.nr_probe_inchise ? h("button", { class: "btn neutru", type: "button", text: "Vezi ce s-a salvat", onclick: () => vezi(x) }) : null,
          x.poate_restaura && !inchisa && progres.poate_modifica ? h("button", { class: "btn", type: "button", text: "Restaurează", onclick: () => restaureaza(x) }) : null,
          progres.poate_modifica ? h("button", { class: "btn pericol", type: "button", text: "Șterge definitiv", onclick: () => sterge(x) }) : null)))
        : h("p", { class: "mic", text: "Încă nu e nimic în istoric." }));
  }

  async function sectiuneRepere() {
    if (!poate("administrator")) return null;
    const rp = await db.rpc("activitate_edu_repere_toate", { p_cod: a.cod });
    if (rp.error || !Array.isArray(rp.data)) return null;
    const dupa = new Map();
    rp.data.forEach((x) => { if (!dupa.has(x.concurent)) dupa.set(x.concurent, []); dupa.get(x.concurent).push(x); });
    return h("div", { class: "card ae-s ae-c5" }, h("h2", { text: "Reperele juraților" }),
      h("p", { class: "mic", text: "Ce și-au notat membrii juriului ca să recunoască concurenții. Le vezi doar tu, ca administrator." }),
      dupa.size ? data.concurenti.filter((c) => dupa.has(c.id)).map((c) => h("div", { class: "ae-cerere" }, h("strong", { text: c.nume + " · " + c.clasa }),
        dupa.get(c.id).map((x) => h("p", { class: "mic" }, h("b", { text: x.jurat + ": " }), x.reper))))
        : h("p", { class: "mic", text: "Niciun jurat nu a scris încă un reper." }));
  }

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
    if (poate("administrator")) continut.push(h("div", { class: "rand-btn" }, h("button", { class: "btn neutru", type: "button", text: "Resetare generală", onclick: async () => {
      if (!(await confirma("Resetare generală?", "Totul revine la zero: se șterg TOATE notele juriului, toate reperele juraților și cererile de redeschidere, toate probele se redeschid, iar notarea se redeschide dacă era închisă. Concurenții, probele și juriul rămân. Tot ce se șterge se păstrează în „Istoric”, de unde poți restaura notele, probele închise și reperele.", "Resetare generală", true))) return;
      const r = await db.rpc("activitate_edu_notare_reia", { p_cod: a.cod });
      if (r.error) { eroare(r.error, "Resetarea generală nu a putut fi făcută."); return; }
      mesajDupa = "Resetare generală făcută: totul a revenit la zero. Ce s-a șters este păstrat în Istoric.";
      await juriu(a, corp);
    } })));
    const carduri = [h("div", { class: "card ae-s ae-c1" }, continut)];
    const cl = await db.rpc("activitate_edu_clasament", { p_cod: a.cod });
    if (!cl.error && cl.data && Array.isArray(cl.data.clasament)) {
      const d = cl.data;
      const { g, nec } = clasamentGrupe(d, progres.jurati.length);
      const totalNec = d.clasament.length * nec, totalPuse = d.clasament.reduce((t, c) => t + Number(c.note), 0);
      carduri.push(h("div", { class: "card ae-s ae-c5" }, h("h2", { text: d.inchisa ? "Clasament" : "Clasament în timp real" }),
        d.inchisa ? null : h("p", { class: "mic", text: "Provizoriu: notarea nu este închisă. Îl vezi doar tu, ca administrator. Se schimbă pe măsură ce juraților le apar notele." }),
        totalNec ? h("div", { class: "ae-progres-clas" }, h("div", { class: "ae-bara" }, h("span", { style: "width:" + Math.round((totalPuse / totalNec) * 100) + "%" })), h("span", { class: "mic", text: "Note puse: " + totalPuse + " din " + totalNec })) : null,
        g("miss"), g("mister")));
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

// Ghid: fiecare categorie își vede propriul ghid (juriu / consilier educativ / administrator)
// Un bloc este { p: "text" }, { ol: [pași] }, { ul: [puncte] } sau { sfat: ["titlu", "text"] }.
const GHID_JURIU = [
  ["ae-c4", "Cum arată ecranul de notare", [
    { p: "La „Notare” vezi un cartonaș pentru fiecare probă, în ordinea din desfășurător. Pe fiecare cartonaș scrie numărul probei, numele ei și o etichetă colorată cu starea:" },
    { ul: [
      "Deschisă – este proba la care notezi acum. Lângă etichetă vezi câți concurenți ai notat din câți sunt (de exemplu „Deschisă · 3/15” înseamnă că ai notat 3 din 15).",
      "Închisă – ai terminat-o. Îți vezi notele, dar nu le mai poți schimba.",
      "Blocată – este o probă viitoare. Nu se poate deschide până nu închizi proba dinainte. Nu îi vezi nici baremul, nici concurenții."] },
    { p: "Pe cartonașul deschis găsești, de sus în jos: baremul probei, lista Miss boboc, lista Mister boboc și, la sfârșit, butonul de închidere a probei. Pentru fiecare concurent vezi numele, clasa și cinci cartonașe cu cifrele 1, 2, 3, 4, 5." },
    { p: "Poți strânge sau deschide un cartonaș apăsând pe titlul lui. Asta schimbă doar ce vezi pe ecran, nu modifică nicio notă. Cartonașele blocate nu se pot deschide." }]],
  ["ae-c6", "Concurenții și reperele tale", [
    { p: "Înaintea filei „Notare” ai fila „Concurenți”, cu toți concurenții: Miss boboc și Mister boboc, cu clasa lor. Îi vezi mereu pe toți, chiar dacă la probele blocate nu sunt afișați." },
    { ol: [
      "Lângă fiecare concurent ai un câmp pentru reperul tău. Scrie acolo ce vrei: haine, culoare, păr, număr, orice te ajută să-l recunoști (maximum 300 de caractere).",
      "Când termini de scris și treci mai departe, reperul se salvează singur. Lângă câmp apare „Salvat”.",
      "Reperul apare, cu litere mici, sub numele concurentului la fiecare probă din fila „Notare”, ca să-l găsești repede când notezi.",
      "După ce ai scris repere, zona se restrânge singură, ca să nu încurce (rămâne doar titlul „Concurenții” cu numărul reperelor scrise). O redeschizi oricând apăsând pe titlu, iar „Gata, restrânge” o închide la loc.",
      "Îl poți schimba sau șterge oricând, chiar și după ce notarea s-a închis. Nu influențează notele."] },
    { sfat: ["Cine vede reperele", "Reperele tale le vezi tu, iar administratorul vede reperele tuturor juraților. Ceilalți jurați și consilierul nu le văd."] }]],
  ["ae-c1", "Cum dai o notă", [
    { ol: [
      "Citește baremul probei, scris chiar sub titlu (vezi secțiunea următoare).",
      "Găsește concurentul în lista Miss boboc sau Mister boboc.",
      "Apasă cifra de la 1 la 5 pe care vrei s-o dai. Cifra aleasă rămâne în culoarea ei plină, cu bifă, iar celelalte patru devin gri: asta înseamnă că nota a fost salvată.",
      "Dacă te răzgândești, apasă altă cifră la același concurent. Nota nouă o înlocuiește pe cea veche. Dacă apeși din nou pe cifra aleasă, nota se șterge și toate cele cinci cifre revin la culorile lor. Cât timp proba este deschisă, poți schimba sau șterge o notă de câte ori ai nevoie.",
      "Treci la următorul concurent. Nu trebuie să notezi în ordine, dar trebuie să-i notezi pe toți."] },
    { sfat: ["Nu există butonul „Salvează”", "Fiecare apăsare se salvează imediat. Dacă pe ecran apare un mesaj roșu, nota nu s-a salvat: apasă-o din nou. Dacă ștergi o notă, concurentul rămâne nenotat, iar un concurent rămas fără notă te oprește din a închide proba."] }]],
  ["ae-c3", "Cum folosești baremul", [
    { p: "Baremul este un text care explică ce înseamnă notele pentru proba respectivă. Citește-l la începutul fiecărei probe, pentru că fiecare probă are propriul ei barem." },
    { ul: [
      "Nota 1 înseamnă că elevul a participat, nimic mai mult. Toți concurenții primesc cel puțin 1, deoarece nu există „zero”.",
      "Nota 5 este cea mai mare și o primește doar cine îndeplinește cel mai bine ce scrie în barem.",
      "Notele 2, 3 și 4 sunt trepte între participare și performanța maximă. Baremul îți spune la ce se referă fiecare.",
      "Folosește toată scala. Dacă toți concurenții primesc 5 sau toți primesc 1, nota nu mai arată diferența dintre ei."] }]],
  ["ae-c2", "Cum închizi proba", [
    { p: "Când ai terminat de notat toți concurenții dintr-o probă, o închizi. Astfel treci la următoarea." },
    { ol: [
      "Verifică la titlul probei: contorul trebuie să arate toți concurenții notați (de exemplu 15/15). Sub liste apare mesajul „Ai notat toți concurenții la această probă.”",
      "Apasă butonul „Închide proba și treci la următoarea”. La ultima probă butonul se numește doar „Închide proba”.",
      "Apare o fereastră de confirmare. Citește mesajul și apasă „Închide proba” ca să confirmi. Dacă te-ai răzgândit, renunți și proba rămâne deschisă.",
      "Proba se închide pentru tine, iar proba următoare se deschide singură. Nu trebuie să cauți și să apeși nimic în plus."] },
    { sfat: ["Butonul este stins (gri)?", "Înseamnă că mai ai concurenți nenotați la proba respectivă. Derulează listele Miss boboc și Mister boboc și caută rândul la care niciuna dintre cifre nu este înnegrită."] },
    { p: "Închiderea este doar a ta. Nu închide proba pentru ceilalți membri ai juriului și nu depinzi de ei: fiecare jurat înaintează în ritmul lui." }]],
  ["ae-c5", "Ultima probă și sfârșitul notării", [
    { ul: [
      "După ce închizi ultima probă, ai terminat de notat. Nu mai ai nimic de apăsat.",
      "Notarea se încheie oficial când administratorul o închide, după ce toți membrii juriului au pus toate notele. De la acel moment nu se mai poate schimba nicio notă și nu se mai pot cere redeschideri.",
      "După ce administratorul închide notarea, apare butonul „Rezultat”: vezi clasamentul și borderoul complet, cu notele tuturor membrilor juriului. Sunt doar de citit."] }]],
  ["ae-c9", "Ai greșit o notă la o probă închisă", [
    { p: "Dacă proba e închisă, nu poți schimba singur nota, dar poți cere administratorului să o redeschidă." },
    { ol: [
      "Deschide cartonașul probei închise (apasă pe titlu).",
      "Apasă „Cere redeschiderea”.",
      "În fereastra care apare, scrie pe scurt motivul (de exemplu: „am apăsat 5 în loc de 3 la Ion”). Motivul este obligatoriu și poate avea cel mult 500 de caractere.",
      "Apasă „Trimite cererea”. La proba respectivă apare mesajul „Ai cerut redeschiderea. Cererea așteaptă răspunsul administratorului.”",
      "Administratorul primește o notificare în clopoțel, vede cererea în fila Juriu și o aprobă sau o respinge."] },
    { p: "Când administratorul răspunde, primești o notificare în clopoțelul din pagina principală, cu rezultatul (aprobată sau respinsă). Dacă cererea e aprobată:" },
    { ul: [
      "Proba redevine „Deschisă”, doar pentru tine. Ceilalți jurați nu sunt afectați.",
      "Îți corectezi notele, apoi apeși din nou „Închide proba” ca s-o blochezi la loc. Nu uita acest pas: proba rămâne deschisă până o închizi.",
      "Proba la care ajunseseși rămâne deschisă, iar notele de acolo nu se pierd."] },
    { p: "Dacă cererea e respinsă, proba rămâne închisă, iar la ea apare „Cererea ta anterioară a fost respinsă.”. Poți apăsa „Cere din nou redeschiderea” cu un motiv nou." },
    { sfat: ["Câte cereri poți trimite", "Poți avea o singură cerere în așteptare pentru aceeași probă. Dacă ai trimis-o deja, aștepți răspunsul. Pentru probe diferite poți avea câte o cerere pentru fiecare."] }]],
  ["ae-c6", "Ce nu vezi și ce nu poți face", [
    { p: "Aceste limite sunt voite, ca notarea să fie corectă. Nu sunt o defecțiune." },
    { ul: [
      "Cât timp se notează, nu vezi notele celorlalți membri ai juriului.",
      "Cât timp se notează, nu vezi clasamentul, nici cât de mult înaintează colegii. Le vezi după închiderea notării, la butonul „Rezultat”.",
      "Nu vezi baremul și concurenții probelor blocate.",
      "Nu poți nota o probă blocată sau una închisă.",
      "Nu poți sări peste un concurent și nu poți șterge o notă, doar o poți schimba cât proba e deschisă.",
      "Nu poți schimba probele, baremele sau lista concurenților."] }]],
  ["ae-c7", "Probleme frecvente", [
    { ul: [
      "Apar mesajul roșu și nota nu se salvează: verifică internetul și apasă din nou cifra. Cifra înnegrită arată că nota este salvată.",
      "Mi-a căzut internetul în timpul probei: notele pe care le vedeai înnegrite erau deja salvate. Când revii, reîncarcă pagina și verifică contorul de la titlul probei (de exemplu 9/15), apoi continuă de unde ai rămas.",
      "Butonul de închidere a probei este gri: mai ai cel puțin un concurent nenotat, caută-l în ambele liste.",
      "Proba următoare este blocată: se deschide abia după ce o închizi pe cea dinainte.",
      "Am închis proba din greșeală: trimite o cerere de redeschidere, așa cum este descris mai sus.",
      "Scrie „Notarea este închisă”: administratorul a încheiat notarea. Nu se mai poate schimba nimic.",
      "Nu văd pagina „Alte activități” sau nu apare Balul bobocilor: nu ești bifat în juriu sau contul nu are acces. Spune-i administratorului."] }]],
  ["ae-c8", "Reguli de corectitudine", [
    { ul: [
      "Notează individual, după baremul probei, și fără să discuți notele cu ceilalți membri ai juriului în timpul probei.",
      "Notează fiecare concurent în funcție de ce a făcut la proba respectivă, nu de ce a făcut la probele anterioare.",
      "Notele tale se adună cu ale celorlalți jurați. Clasamentul fiecărui concurent este suma tuturor notelor, de la toate probele și de la toți jurații."] }]]
];

const GHID_CONSILIER = [
  ["ae-c2", "Ce poți face ca Consilier educativ", [
    { ul: [
      "În fila „Fișă de activitate” completezi data, locul, clasele, responsabilul, descrierea și bugetul.",
      "În fila „Desfășurător” adaugi, redenumești, muți și ștergi momentele programului. Desfășurătorul îl văd și membrii juriului, fără detalii.",
      "În fila „Juriu” adaugi sau ștergi concurenții (Miss boboc și Mister boboc), adaugi probele și scrii baremul fiecăreia, și bifezi membrii juriului.",
      "Poți face aceste modificări doar cât timp notarea nu este închisă."] }]],
  ["ae-c1", "Cum pregătești probele și baremele", [
    { ol: [
      "În fila „Juriu”, la „Probe și barem”, adaugă fiecare probă cu un nume clar.",
      "Scrie la fiecare probă baremul: ce înseamnă notele de la 1 la 5. Nota 1 este pentru participare, iar scala crește de aici până la 5.",
      "Jurații primesc probele în ordinea în care le-ai adăugat, una câte una. Adaugă-le deci în ordinea desfășurătorului.",
      "Adaugă concurenții înainte de începerea notării."] },
    { sfat: ["Fii atent înainte de începerea notării", "Dacă adaugi un concurent după ce jurații au închis probe, ei vor avea acolo un concurent nenotat și vor trebui să ceară administratorului redeschiderea probelor. Termină lista concurenților înainte să înceapă notarea."] }]],
  ["ae-c4", "Ce vezi în timpul notării", [
    { ul: [
      "Vezi doar câte note a dat fiecare jurat din totalul necesar. Nu vezi valorile notelor.",
      "Clasamentul și borderoul complet apar la butonul „Rezultat”, după ce administratorul închide notarea.",
      "Nu vezi și nu poți rezolva cererile de redeschidere. Acestea ajung la administrator."] }]],
  ["ae-c4", "Raportul activității", [
    { p: "În fila „Raport” întocmești raportul activității, după ce ea s-a încheiat. Raportul are cinci părți." },
    { ol: [
      "Date generale: data, locul, clasele și responsabilul se iau singure din Fișă, iar numărul concurenților și numele juraților din fila Juriu. Tu completezi numărul de elevi prezenți ca public și profesorii implicați.",
      "Rezultate finale: podiumul Miss și Mister apare singur, cu punctele, după închiderea notării.",
      "Buget: bugetul planificat vine din Fișă. Adaugi fiecare cheltuială reală (ce s-a cumpărat și suma). Platforma face totalul și arată dacă ai depășit sau ai economisit față de plan.",
      "Observații: scrii ce a mers bine, ce poate fi îmbunătățit și alte observații.",
      "Fotografii: apeși „Adaugă fotografii” și alegi pozele (poți alege mai multe odată). Platforma le micșorează singură, iar tu poți scrie o legendă sub fiecare sau o poți șterge. Apăsând pe o fotografie o vezi mare.",
      "Apeși „Salvează raportul”. Cheltuielile și fotografiile se salvează singure, la fiecare adăugare, modificare sau ștergere."] },
    { ul: [
      "„Tipărește” scoate raportul pe foi A4, alb-negru (fotografiile pe o pagină separată), cu locuri de semnătură pentru responsabil și director.",
      "Doar administratorul poate finaliza raportul (după închiderea notării) și îl poate redeschide. După finalizare nimeni nu mai modifică nimic.",
      "Raportul îl văd administratorul și consilierul educativ, nu și juriul."] }]],
  ["ae-c6", "Ce nu poți face", [
    { ul: [
      "Nu poți închide, redeschide sau face resetarea generală. Doar administratorul poate.",
      "Nu poți schimba sau șterge notele juraților.",
      "Dacă ești și în juriu, ai și fila „Notarea mea” și o folosești ca orice jurat (vezi ghidul juriului, afișat mai jos).",
      "Nu poți finaliza sau redeschide raportul activității. Doar administratorul poate."] }]]
];

const GHID_ADMIN = [
  ["ae-c9", "Ce poți face ca administrator", [
    { ul: [
      "Tot ce poate face consilierul educativ: fișa de activitate, desfășurătorul, concurenții, probele cu baremul lor și juriul.",
      "Singurul care poate închide, redeschide sau face resetarea generală.",
      "Singurul care vede și rezolvă cererile de redeschidere ale juraților.",
      "Dacă nu ești în juriu, poți corecta sau șterge orice notă.",
      "Sus ai butoanele „Administrator” și „Jurat”. Cu „Jurat” vezi pagina exact cum o văd membrii juriului (notare, desfășurător, ghid). Dacă nu ești în juriu, e doar o previzualizare și nu se salvează nimic.",
      "Vezi reperele pe care și le notează juraților pentru concurenți, într-un card separat din fila „Juriu”."] }]],
  ["ae-c1", "Pregătirea notării", [
    { ol: [
      "În fila „Juriu” adaugă concurenții și probele cu baremele lor.",
      "Bifează membrii juriului. Pot fi doar persoane cu cont activ în platformă.",
      "Probele se adaugă în ordinea desfășurării, pentru că jurații le primesc în ordinea adăugării.",
      "Nu schimba juriul și nu adăuga concurenți după ce a început notarea. Dacă scoți un jurat din juriu, notele lui, starea probelor și cererile lui se șterg."] },
    { sfat: ["Verificarea de dinainte de seară", "Apasă butonul „Jurat” de sus ca să vezi cartonașele așa cum le vor vedea juraților. Apeși orice, dar nu se salvează nimic. Dacă vrei să încerci notarea cu note reale, bifează-te în juriu, iar la sfârșit folosește „Resetare generală” ca să ștergi totul (se păstrează în Istoric)."] }]],
  ["ae-c4", "Cum decurge notarea (ce se întâmplă la jurați)", [
    { ul: [
      "Jurații primesc probele ca cartonașe, pe rând. La fiecare probă notează toți concurenții de la 1 la 5.",
      "Un jurat închide proba lui doar după ce a notat toți concurenții. Proba următoare i se deschide automat.",
      "Dacă un jurat greșește o notă într-o probă închisă, îți trimite o cerere de redeschidere. Primești o notificare în clopoțelul din pagina principală, care rămâne „de rezolvat” până răspunzi."] }]],
  ["ae-c3", "Cererile de redeschidere", [
    { ol: [
      "În fila „Juriu” apare cardul „Cereri de redeschidere”, cu numărul cererilor în așteptare. Fiecare cerere arată juratul, proba, motivul și ora.",
      "Apasă „Aprobă” ca să redeschizi proba, doar pentru acel jurat. El își corectează notele și închide proba din nou.",
      "Apasă „Respinge” dacă nu ești de acord. Juratul vede că cererea a fost respinsă și poate cere din nou.",
      "Mai jos vezi ultimele cereri rezolvate, cu rezultatul și ora."] },
    { sfat: ["Aprobarea nu merge după închiderea notării", "Dacă notarea este închisă, redeschide-o întâi, apoi aprobă cererea."] }]],
  ["ae-c5", "Ce vezi în timp real", [
    { ul: [
      "Dacă nu ești în juriu, vezi clasamentul, câte note a dat fiecare jurat și un tabel cu toate notele, pe jurați și pe probe.",
      "Poți schimba o notă din tabel alegând valoarea nouă, sau o poți șterge.",
      "Dacă ești și în juriu, vezi doar notele tale, ca ceilalți jurați, și clasamentul abia după închiderea notării. Poți totuși închide notarea."] }]],
  ["ae-c8", "Resetarea unei probe și Istoricul", [
    { p: "Dacă o probă trebuie refăcută, nu ești obligat să reiei toată notarea. Doar administratorul care nu este în juriu poate reseta o probă, și doar cât notarea nu e închisă." },
    { ol: [
      "În fila „Juriu”, la „Probe și barem”, apasă „Resetează proba” la proba dorită și confirmă.",
      "Se șterg notele tuturor juraților la proba aceea. Jurații care o închiseseră o găsesc deschisă și o notează din nou. Celelalte probe nu se ating, iar cererile de redeschidere în așteptare pentru proba aceea se anulează.",
      "Notele șterse nu se pierd: le găsești în cardul „Istoric” din aceeași filă."] },
    { ul: [
      "La fiecare intrare din Istoric: „Vezi notele” arată un tabel cu probă, concurent, jurat și notă.",
      "„Restaurează” (la resetările de probe și la „Resetare generală”) pune înapoi notele salvate, probele închise de jurați și, la resetarea generală, reperele. Ce există acum în același loc se păstrează la rândul lui în Istoric, deci poți reveni oricând.",
      "În Istoric apar și notele modificate sau șterse de tine în tabelul de note, și notele pierdute când ștergi o probă sau un concurent. Acestea se pot doar vedea, nu restaura.",
      "Fiecare intrare se poate șterge definitiv cu „Șterge definitiv”, după confirmare: se pierd doar notele, probele închise și reperele salvate în ea, nu cele curente. Istoricul îl vezi doar tu, ca administrator."] }]],
  ["ae-c4", "Raportul activității", [
    { p: "În fila „Raport” întocmești raportul activității, după ce ea s-a încheiat. Raportul are cinci părți." },
    { ol: [
      "Date generale: data, locul, clasele și responsabilul se iau singure din Fișă, iar numărul concurenților și numele juraților din fila Juriu. Tu completezi numărul de elevi prezenți ca public și profesorii implicați.",
      "Rezultate finale: podiumul Miss și Mister apare singur, cu punctele, după închiderea notării.",
      "Buget: bugetul planificat vine din Fișă. Adaugi fiecare cheltuială reală (ce s-a cumpărat și suma). Platforma face totalul și arată dacă ai depășit sau ai economisit față de plan.",
      "Observații: scrii ce a mers bine, ce poate fi îmbunătățit și alte observații.",
      "Fotografii: apeși „Adaugă fotografii” și alegi pozele (poți alege mai multe odată). Platforma le micșorează singură, iar tu poți scrie o legendă sub fiecare sau o poți șterge. Apăsând pe o fotografie o vezi mare.",
      "Apeși „Salvează raportul”. Cheltuielile și fotografiile se salvează singure, la fiecare adăugare, modificare sau ștergere."] },
    { ul: [
      "„Tipărește” scoate raportul pe foi A4, alb-negru (fotografiile pe o pagină separată), cu locuri de semnătură pentru responsabil și director.",
      "Doar administratorul poate finaliza raportul (după închiderea notării) și îl poate redeschide. După finalizare nimeni nu mai modifică nimic.",
      "Raportul îl văd administratorul și consilierul educativ, nu și juriul."] }]],
  ["ae-c2", "Închiderea notării", [
    { ol: [
      "Notarea se poate închide doar când fiecare jurat a pus toate notele la toate probele, și există cel puțin un concurent, o probă și un jurat.",
      "În fila „Juriu” apasă „Închide notarea” și confirmă.",
      "După închidere, clasamentul este final: nu se mai schimbă note, concurenți, probe sau juriu și nu se mai primesc cereri."] },
    { ul: [
      "„Redeschide notarea” – disponibil doar dacă nu ești în juriu. Notele rămân, iar jurații pot cere din nou redeschideri.",
      "„Resetare generală” (în cardul Notarea) – totul revine la zero: șterge toate notele, reperele juraților și cererile, redeschide toate probele și redeschide notarea dacă era închisă. Concurenții, probele și juriul rămân. Se cere confirmare. Tot ce se șterge se păstrează în Istoric și poate fi restaurat (note, probe închise, repere)."] }]],
  ["ae-c8", "Clasamentul", [
    { ul: [
      "Clasamentul fiecărui concurent este suma tuturor notelor primite, de la toate probele și de la toți jurații. Vezi și totalul pe fiecare probă.",
      "Miss boboc și Mister boboc se clasează separat. Concurenții cu același total au același loc."] }]]
];

function ghidAprobare() {
  return [h("div", { class: "card ae-s ae-c9" }, h("h2", { text: "Aprobarea rezultatelor finale" }),
    h("ul", { class: "ae-ghid" }, [
      "Ești și administrator, dar în notare ești membru al juriului, deci vezi doar partea de jurat.",
      "La sfârșitul filei „Notare” ai butonul „Aprobă rezultatele finale”. Se activează doar când toți membrii juriului au pus toate notele, la toate probele.",
      "Apăsat, cere o confirmare și apoi închide notarea pentru toată lumea. După aprobare nu se mai poate schimba nicio notă.",
      "Cererile de redeschidere și celelalte setări le rezolvă administratorul care nu e în juriu."].map((x) => h("li", { text: x }))))];
}

function ghid(corp, rol) {
  const bloc = (b) => {
    if (b.p) return h("p", { text: b.p });
    if (b.ol) return h("ol", { class: "ae-ghid" }, b.ol.map((x) => h("li", { text: x })));
    if (b.ul) return h("ul", { class: "ae-ghid" }, b.ul.map((x) => h("li", { text: x })));
    if (b.sfat) return h("div", { class: "ae-barem" }, h("strong", { text: b.sfat[0] }), h("p", { text: b.sfat[1] }));
    return null;
  };
  const ghidul = (titlu, lista) => [h("div", { class: "card" }, h("h2", { text: titlu })),
    ...lista.map(([clasa, t, blocuri]) => h("div", { class: "card ae-s " + clasa }, h("h2", { text: t }), blocuri.map(bloc)))];
  const ghiduri = [];
  if (rol.admin || rol.consilier || rol.jurat) {
    if (rol.admin) ghiduri.push(["admin", "Administrator", "Ghidul administratorului", GHID_ADMIN]);
    if (rol.admin || rol.consilier) ghiduri.push(["consilier", "Consilier educativ", "Ghidul consilierului educativ", GHID_CONSILIER]);
    ghiduri.push(["juriu", "Membru al juriului", "Ghidul membrului juriului", GHID_JURIU]);
  }
  // Administratorul le vede pe toate trei (cu comutator); consilierul pe ale lui, dacă e și jurat și pe cel al juriului; juratul doar pe al juriului.
  const vizibile = rol.admin ? ghiduri : ghiduri.filter(([k]) => k === "juriu" ? rol.jurat : rol.consilier);
  if (!vizibile.length) { umple(corp, h("div", { class: "card" }, h("p", { class: "mic", text: "Nu există un ghid pentru contul tău." }))); return; }
  const zona = h("div");
  const arata = (k) => {
    const g = vizibile.find(([x]) => x === k);
    umple(zona, ghidul(g[2], g[3]));
  };
  if (vizibile.length === 1) { arata(vizibile[0][0]); if (rol.adminJurat) zona.append(...ghidAprobare()); umple(corp, zona); return; }
  const seg = h("div", { class: "segment", role: "tablist" });
  vizibile.forEach(([k, et]) => seg.append(h("button", { type: "button", role: "tab", "data-k": k, "aria-selected": "false", text: et, onclick: () => { seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k))); arata(k); } })));
  seg.querySelector("button").setAttribute("aria-selected", "true"); arata(vizibile[0][0]);
  umple(corp, seg, zona);
}
