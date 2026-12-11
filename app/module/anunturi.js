// Anunțuri: informări de la școală. Publică administratorul, directorul, directorul adjunct și secretariatul.
import { db, h, umple, stare, poate, azi as aziIso, iso, fmtData, actualizeazaNotificari, cuIntarziere } from "../core.js?v=20261209zb";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209zb";

const PENTRU = { toti: "Toți", profesor: "Profesori", parinte: "Părinți", elev: "Elevi", contabilitate: "Contabilitate" };
const FISIERE_OK = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
const MAX_FISIER = 10 * 1024 * 1024;
const marime = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
const dataDin = (t) => fmtData(iso(new Date(t)));
const extensia = (nume) => (nume.split(".").pop() || "").toLowerCase();
const poatePublica = () => poate("administrator", "director", "director_adjunct", "secretariat");

export async function randeaza(zona) {
  const S = { lista: [], citite: new Map(), filtru: "toate", deschise: new Set() };
  const msg = mesaj("", "");
  const corp = h("div", { class: "an-lista" });
  const filtre = h("div", { class: "segment an-filtre", role: "group", "aria-label": "Filtrează anunțurile" });
  const actiuni = poatePublica() ? [h("button", { class: "btn", type: "button", onclick: () => formular(null) }, svgIcon("plus", 18), "Anunț nou")] : [];
  umple(zona, capPagina("Anunțuri", "Informări de la școală", actiuni), msg, filtre, corp);

  async function incarca() {
    const { data, error } = await db.from("anunturi")
      .select("id, titlu, continut, important, pentru, expira_la, creat_la, creat_de, anunturi_fisiere(id, cale, nume, marime)")
      .is("sters_la", null).order("important", { ascending: false }).order("creat_la", { ascending: false }).limit(100);
    if (error) { arataMesaj(msg, "Nu s-au putut încărca anunțurile. Încearcă din nou."); return false; }
    const { data: cit } = await db.from("anunturi_citite").select("anunt_id, necitit");
    S.lista = data || []; S.citite = new Map((cit || []).map((x) => [x.anunt_id, x]));
    return true;
  }
  const esteNecitit = (a) => a.creat_de !== stare.id && (!S.citite.has(a.id) || S.citite.get(a.id).necitit);
  const expirat = (a) => !!a.expira_la && a.expira_la < aziIso();

  async function reincarca() { if (await incarca()) { deseneaza(); actualizeazaNotificari(); } }

  function deseneazaFiltre() {
    const nec = S.lista.filter(esteNecitit).length, imp = S.lista.filter((a) => a.important).length;
    const optiuni = [["toate", "Toate", S.lista.length], ["necitite", "Necitite", nec], ["importante", "Importante", imp]];
    umple(filtre, optiuni.map(([k, et, n]) => h("button", { type: "button", "aria-pressed": String(S.filtru === k), onclick: () => { S.filtru = k; deseneaza(); } }, et, n ? h("span", { class: "an-nr", text: String(n) }) : null)));
  }
  function deseneaza() {
    deseneazaFiltre();
    const vizibile = S.lista.filter((a) => (S.filtru === "necitite" ? esteNecitit(a) : S.filtru === "importante" ? a.important : true));
    if (!vizibile.length) {
      umple(corp, h("div", { class: "card an-gol" }, svgIcon("anunturi", 30), h("p", { text: S.filtru === "necitite" ? "Nu ai anunțuri necitite." : S.filtru === "importante" ? "Nu există anunțuri importante." : "Nu există anunțuri." })));
      return;
    }
    umple(corp, vizibile.map(card));
  }

  function card(a) {
    const propriu = a.creat_de === stare.id, exp = expirat(a);
    let are = S.citite.has(a.id), necitit = esteNecitit(a);
    const fis = a.anunturi_fisiere || [];
    const deschis = S.deschise.has(a.id);
    const punct = h("span", { class: "an-punct" + (necitit ? " nou" : ""), "aria-hidden": "true" });
    const stareEt = h("span", { class: "an-stare", text: propriu ? "Al tău" : necitit ? "Necitit" : "Citit" });
    const cap = h("button", { class: "an-cap", type: "button", "aria-expanded": String(deschis) },
      punct,
      h("span", { class: "an-t" },
        h("span", { class: "an-titlu", text: a.titlu }),
        h("span", { class: "an-meta", text: "Publicat la " + dataDin(a.creat_la) + (a.expira_la ? " · " + (exp ? "expirat" : "afișat până la") + " " + fmtData(a.expira_la) : "") + (poatePublica() ? " · pentru: " + a.pentru.map((x) => PENTRU[x] || x).join(", ") : "") })),
      a.important ? h("span", { class: "badge" }, "Important") : null,
      stareEt,
      h("span", { class: "an-sag", "aria-hidden": "true" }, svgIcon("dreapta", 18)));
    const interior = h("div", { class: "an-corp" });
    const el = h("div", { class: "card an-card" + (a.important ? " imp" : "") + (exp ? " exp" : "") + (necitit ? " nou" : "") + (deschis ? " deschis" : ""), "data-id": a.id }, cap, interior);

    const arataStare = () => {
      punct.classList.toggle("nou", necitit); el.classList.toggle("nou", necitit);
      if (!propriu) stareEt.textContent = necitit ? "Necitit" : "Citit";
    };
    const scrieStare = async (nec) => {
      const { error } = are
        ? await db.from("anunturi_citite").update({ necitit: nec }).eq("anunt_id", a.id).eq("user_id", stare.id)
        : await db.from("anunturi_citite").insert({ anunt_id: a.id, user_id: stare.id, necitit: nec });
      if (error) { arataMesaj(msg, "Nu s-a putut schimba starea anunțului."); return false; }
      are = true; necitit = nec; S.citite.set(a.id, { anunt_id: a.id, necitit: nec }); arataStare();
      actualizeazaNotificari(); deseneazaFiltre();
      return true;
    };

    if (a.continut) interior.append(h("div", { class: "an-text", text: a.continut }));
    if (fis.length) {
      interior.append(h("div", { class: "an-fis" }, fis.map((f) => {
        const b = h("button", { class: "btn neutru mic", type: "button", onclick: async () => {
          b.disabled = true;
          const { data, error } = await db.storage.from("anunturi").download(f.cale);
          b.disabled = false;
          if (error || !data) return arataMesaj(msg, "Fișierul nu a putut fi descărcat.");
          const url = URL.createObjectURL(data);
          const l = h("a", { href: url, download: f.nume }); document.body.append(l); l.click(); l.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
        } }, svgIcon("dosar", 16), f.nume + " (" + marime(f.marime) + ")");
        return b;
      })));
    }
    const jos = h("div", { class: "an-jos" });
    if (!propriu) {
      jos.append(h("button", { class: "btn text", type: "button", onclick: async (ev) => {
        const b = ev.currentTarget; b.disabled = true; const ok = await scrieStare(true); b.disabled = false;
        if (ok) { S.deschise.delete(a.id); el.classList.remove("deschis"); cap.setAttribute("aria-expanded", "false"); if (S.filtru === "necitite") deseneaza(); }
      }, text: "Marchează ca necitit" }));
    }
    if (poatePublica()) {
      const lista = h("div", { class: "an-cititori", hidden: true });
      jos.append(h("button", { class: "btn text", type: "button", onclick: async (ev) => {
        const b = ev.currentTarget;
        if (!lista.hidden) { lista.hidden = true; return; }
        b.disabled = true; const { data, error } = await db.rpc("cititori_anunt", { p_id: a.id }); b.disabled = false;
        if (error) return arataMesaj(msg, "Lista nu a putut fi încărcată.");
        const total = data.length, citit = data.filter((x) => x.citit_la).length;
        umple(lista, h("div", { class: "an-cititori-cap", text: "Au deschis anunțul: " + citit + " din " + total }),
          data.map((x) => h("div", { class: x.citit_la ? "da" : "nu", text: (x.citit_la ? "✓ " : "○ ") + x.nume + (x.citit_la ? " · " + dataDin(x.citit_la) : " · nu l-a deschis") })));
        lista.hidden = false;
      }, text: "Cine a citit" }));
      jos.append(h("span", { class: "an-spatiu" }),
        h("button", { class: "btn sec mic", type: "button", onclick: () => formular(a), text: "Modifică" }),
        h("button", { class: "btn pericol mic", type: "button", onclick: async () => {
          if (!await confirma("Ștergi anunțul?", "„" + a.titlu + "” va dispărea pentru toți. Acțiunea nu poate fi anulată.", "Șterge", true)) return;
          if (fis.length) await db.storage.from("anunturi").remove(fis.map((f) => f.cale));
          await db.from("anunturi_fisiere").delete().eq("anunt_id", a.id);
          const { error } = await db.rpc("sterge_anunt", { p_id: a.id });
          if (error) return arataMesaj(msg, "Ștergerea nu a reușit.");
          arataMesaj(msg, "Anunțul a fost șters.", "ok"); reincarca();
        }, text: "Șterge" }));
      interior.append(jos, lista);
    } else if (jos.childNodes.length) interior.append(jos);

    cap.addEventListener("click", async () => {
      const acum = !el.classList.contains("deschis");
      if (acum) S.deschise.add(a.id); else S.deschise.delete(a.id);
      el.classList.toggle("deschis", acum); cap.setAttribute("aria-expanded", String(acum));
      if (acum && !propriu && necitit) await scrieStare(false); // deschiderea = citit
    });
    return el;
  }

  function formular(a) {
    arataMesaj(msg, "");
    const info = mesaj("", "");
    const titlu = h("input", { maxLength: 150, autocomplete: "off", value: a ? a.titlu : "" });
    const text = h("textarea", { maxLength: 5000, rows: 6, value: a ? a.continut || "" : "" });
    const cb = {};
    const grup = h("div", { class: "an-pentru" }, Object.keys(PENTRU).map((k) => {
      const c = h("input", { type: "checkbox", value: k, checked: a ? a.pentru.includes(k) : k === "toti" }); cb[k] = c;
      return h("label", { class: "an-bifa" }, c, h("span", { text: PENTRU[k] }));
    }));
    const exp = h("input", { type: "date", value: a && a.expira_la ? a.expira_la : "" });
    const imp = h("input", { type: "checkbox", checked: !!(a && a.important) });
    const mail = !a ? h("input", { type: "checkbox", checked: true }) : null;
    const sterse = new Set();
    const fisExistente = a && (a.anunturi_fisiere || []).length ? h("div", { class: "camp" }, h("span", { text: "Fișiere atașate (bifează pentru a le elimina)" }),
      a.anunturi_fisiere.map((x) => { const c = h("input", { type: "checkbox", onchange: () => (c.checked ? sterse.add(x) : sterse.delete(x)) }); return h("label", { class: "an-bifa" }, c, h("span", { text: x.nume })); })) : null;
    const fis = h("input", { type: "file", multiple: true, accept: ".pdf,.png,.jpg,.jpeg,.docx,.xlsx" });
    const salv = h("button", { class: "btn", type: "button", text: a ? "Salvează" : "Publică" });
    const corpForm = h("div", null, info,
      camp("Titlu", titlu), camp("Text", text),
      h("div", { class: "camp" }, h("span", { text: "Cui se adresează" }), grup),
      camp("Afișat până la data de (opțional)", exp),
      h("label", { class: "an-bifa" }, imp, h("span", { text: "Important (apare primul)" })),
      mail ? h("label", { class: "an-bifa" }, mail, h("span", { text: "Trimite și pe e-mail destinatarilor" })) : null,
      fisExistente,
      camp("Adaugă fișiere", fis, "PDF, PNG, JPG, DOCX sau XLSX; cel mult 10 MB fiecare."),
      h("div", { class: "rand-btn" }, salv, h("button", { class: "btn neutru", type: "button", onclick: inchideFereastra, text: "Renunț" })));
    fereastra(a ? "Modifică anunțul" : "Anunț nou", corpForm, { focus: "input" });

    salv.addEventListener("click", async () => {
      const t = titlu.value.trim(); if (!t) return arataMesaj(info, "Scrie un titlu.");
      let pentru = Object.keys(cb).filter((k) => cb[k].checked); if (pentru.includes("toti")) pentru = ["toti"];
      if (!pentru.length) return arataMesaj(info, "Alege cui se adresează anunțul.");
      const noi = [...fis.files];
      for (const x of noi) {
        if (!FISIERE_OK[extensia(x.name)]) return arataMesaj(info, "Fișierul „" + x.name + "” nu are un tip permis.");
        if (x.size > MAX_FISIER) return arataMesaj(info, "Fișierul „" + x.name + "” depășește 10 MB.");
      }
      salv.disabled = true; arataMesaj(info, "Se salvează…", "info");
      const rand = { titlu: t, continut: text.value.trim(), pentru, expira_la: exp.value || null, important: imp.checked };
      let id = a && a.id;
      if (a) { const { error } = await db.from("anunturi").update(rand).eq("id", a.id); if (error) { salv.disabled = false; return arataMesaj(info, "Salvarea nu a reușit."); } }
      else { const { data, error } = await db.from("anunturi").insert(rand).select("id").single(); if (error || !data) { salv.disabled = false; return arataMesaj(info, "Publicarea nu a reușit."); } id = data.id; }
      let esuate = 0;
      for (const x of [...sterse]) {
        await db.storage.from("anunturi").remove([x.cale]);
        const { error } = await db.from("anunturi_fisiere").delete().eq("id", x.id); if (error) esuate++;
      }
      for (const x of noi) {
        const ext = extensia(x.name), cale = id + "/" + crypto.randomUUID() + "." + ext;
        const { error: e1 } = await db.storage.from("anunturi").upload(cale, x, { contentType: FISIERE_OK[ext], upsert: false });
        if (e1) { esuate++; continue; }
        const { error: e2 } = await db.from("anunturi_fisiere").insert({ anunt_id: id, cale, nume: x.name.slice(0, 200), tip: FISIERE_OK[ext], marime: x.size });
        if (e2) { esuate++; await db.storage.from("anunturi").remove([cale]); }
      }
      let notaMail = "";
      if (!a && mail && mail.checked) {
        arataMesaj(info, "Se trimit e-mailurile…", "info");
        try {
          const { data: r, error: er } = await db.functions.invoke("trimite-anunt-email", { body: { anunt_id: id } });
          if (er || !r || r.eroare) notaMail = " E-mailurile nu au putut fi trimise.";
          else notaMail = " E-mail trimis către " + r.trimise + (r.trimise === 1 ? " persoană" : " persoane") + (r.esuate ? ", " + r.esuate + " nereușite" : "") + ".";
        } catch (_) { notaMail = " E-mailurile nu au putut fi trimise."; }
      }
      inchideFereastra();
      arataMesaj(msg, esuate ? "Anunțul a fost salvat, dar " + esuate + (esuate === 1 ? " fișier nu a putut fi procesat." : " fișiere nu au putut fi procesate.") : (a ? "Anunțul a fost modificat." : "Anunțul a fost publicat.") + notaMail, esuate ? "" : "ok");
      reincarca();
    });
  }

  if (await incarca()) deseneaza();
  const laFocus = cuIntarziere(() => { if (!document.hidden && !document.getElementById("fereastra-activa")) reincarca(); });
  document.addEventListener("visibilitychange", laFocus);
  const timer = setInterval(laFocus, 5 * 60 * 1000);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", laFocus); };
}
