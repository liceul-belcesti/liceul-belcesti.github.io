// Utilizatori: conturi, roluri, aprobări, conturi șterse, istoric și copia de siguranță (administrator și director; regulile din baza de date decid efectiv)
import { db, h, umple, poate, stare, ETICHETE_ROL, actualizeazaNotificari } from "../core.js?v=20261226a";
import { capPagina, fereastra, inchideFereastra, confirma, mesaj, arataMesaj } from "../ui.js?v=20261226a";
import { dataOra } from "./registru-comun.js?v=20261226a";

const colator = new Intl.Collator("ro");
const ROLURI_MESAJ = /^(Trebuie|Doar|Nu |Contul|Mută|Dezactivează)/;
const gestionar = () => poate("administrator", "director", "director_adjunct");

// ---------- Copia de siguranță ----------
async function ultimaCopie() { const { data, error } = await db.rpc("ultima_copie"); return error ? undefined : data; }
async function descarcaCopie() {
  const { data, error } = await db.rpc("copie_siguranta");
  if (error || !data) return null;
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  const a = h("a", { href: url, download: "copie-liceul-belcesti-" + new Date().toISOString().slice(0, 10) + ".json" });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  return data;
}
// La intrare, administratorul primește o fereastră (o singură dată pe sesiune) dacă ultima copie are 7 zile sau nu există
export async function popupCopie() {
  if (!poate("administrator")) return;
  const ultima = await ultimaCopie();
  if (ultima === undefined) return;
  const zile = ultima ? Math.floor((Date.now() - new Date(ultima).getTime()) / 864e5) : null;
  if (zile !== null && zile < 7) return;
  let gata = false; try { gata = sessionStorage.getItem("popupCopie") === "1"; sessionStorage.setItem("popupCopie", "1"); } catch (_) { /* fără memorare */ }
  if (gata || document.getElementById("popup-copie")) return;
  const m = h("p", { class: "mic" });
  const da = h("button", { class: "btn", type: "button", text: "Descarcă acum" });
  da.addEventListener("click", async () => {
    da.disabled = true; m.textContent = "Se pregătește copia…";
    if (!(await descarcaCopie())) { da.disabled = false; m.textContent = "Copia nu s-a putut descărca. Încearcă din nou."; return; }
    inchideFereastra();
  });
  const f = fereastra("Copie de siguranță", h("div", null,
    h("p", { text: zile === null ? "Nu ai făcut încă nicio copie de siguranță a datelor." : "Au trecut " + zile + " zile de la ultima copie de siguranță a datelor." }),
    h("p", { class: "mic", text: "Descarc-o acum și păstreaz-o pe un disc sau un stick al tău." }), m,
    h("div", { class: "rand-btn" }, da, h("button", { class: "btn neutru", type: "button", text: "Mai târziu", onclick: inchideFereastra }))));
  f.querySelector(".foaie").id = "popup-copie";
}

export async function randeaza(zona) {
  const msg = mesaj("", "");
  const corp = h("div", { class: "ut-lista" });
  const tab = h("div", { class: "segment", role: "tablist", "aria-label": "Utilizatori" });
  const adm = poate("administrator");
  let vedere = "conturi", persoaneAng = [];
  umple(zona, capPagina("Utilizatori", "Aprobă conturi și atribuie roluri"), msg, tab, corp);
  const ok = (t) => arataMesaj(msg, t, "ok");
  const eroare = (t) => arataMesaj(msg, t);
  const eRol = (r) => ETICHETE_ROL[r] || r;

  function taburi() {
    const lista = [["conturi", "Conturi"], ["sterse", "Șterse"], ["istoric", "Istoric"]];
    if (adm) lista.push(["copie", "Copie de siguranță"]);
    umple(tab, lista.map(([k, et]) => h("button", { type: "button", role: "tab", "aria-selected": String(k === vedere), text: et, onclick: () => { vedere = k; arataMesaj(msg, ""); taburi(); incarca(); } })));
  }
  taburi();
  await incarca();

  async function incarca() {
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    if (vedere === "copie") return copie();
    if (vedere === "istoric") return istoric();
    const campuri = "id, nume, roluri, activ, creat_la, email, calitate, detalii, completat, protejat, sters_la, sters_de, angajat_nume, persoana_id";
    let q = db.from("profiluri").select(campuri);
    q = vedere === "sterse" ? q.not("sters_la", "is", null).order("sters_la", { ascending: false })
      : q.is("sters_la", null).order("activ", { ascending: true }).order("creat_la", { ascending: false });
    const { data, error } = await q;
    if (error) { umple(corp); eroare("Nu s-a putut încărca lista. Încearcă din nou."); return; }
    if (vedere === "sterse") {
      umple(corp, data.length ? data.map(randSters) : h("p", { class: "mic", text: "Nu există conturi șterse." }));
    } else {
      // Lista angajaților (fără dubluri), ca să legăm fiecare cont de o persoană
      const [{ data: ang }, { data: coduri }] = await Promise.all([db.from("angajati").select("nume, persoana_id").is("sters_la", null), db.from("persoane").select("id, cod")]);
      const codDe = new Map((coduri || []).map((x) => [x.id, x.cod]));
      persoaneAng = [...new Map((ang || []).map((x) => [x.persoana_id, { id: x.persoana_id, nume: x.nume, cod: codDe.get(x.persoana_id) || "" }])).values()].sort((a, b) => colator.compare(a.nume, b.nume));
      const nrNume = new Map(); persoaneAng.forEach((pe) => nrNume.set(pe.nume, (nrNume.get(pe.nume) || 0) + 1));
      persoaneAng.forEach((pe) => { pe.eticheta = pe.nume + (nrNume.get(pe.nume) > 1 && pe.cod ? " · " + pe.cod : ""); }); // codul intern apare doar la omonime
      const luate = new Map(data.filter((x) => x.persoana_id && !(x.roluri || []).includes("administrator")).map((x) => [x.persoana_id, x.id]));
      umple(corp, data.map((u) => randUtilizator(u, luate)));
    }
    actualizeazaNotificari();
  }

  // ---------- Copie de siguranță ----------
  async function copie() {
    if (!adm) { umple(corp); eroare("Doar administratorul poate descărca copia de siguranță."); return; }
    const ultima = await ultimaCopie();
    const st = h("p", { class: "mic", text: ultima ? "Ultima copie descărcată: " + dataOra(ultima) : "Nu s-a descărcat încă nicio copie." });
    const b = h("button", { class: "btn", type: "button", text: "Descarcă copia de siguranță" });
    b.addEventListener("click", async () => {
      b.disabled = true; arataMesaj(msg, "Se pregătește copia…");
      const data = await descarcaCopie();
      if (!data) { b.disabled = false; eroare("Copia nu s-a putut descărca. Încearcă din nou."); return; }
      ok("Copia a fost descărcată (" + data.randuri + " înregistrări). Păstreaz-o într-un loc sigur.");
      b.disabled = false; st.textContent = "Ultima copie descărcată: " + dataOra((await ultimaCopie()) || new Date());
    });
    umple(corp, h("div", { class: "card" }, h("h2", { text: "Copie de siguranță a datelor" }),
      h("p", { class: "mic", text: "Fișierul conține toate datele platformei: angajați, norme, pontaj, orar, structura anului, conturi și istoric. Conține date personale: păstrează-l pe un disc sau un stick al tău, nu în folderul site-ului și nu îl trimite prin e-mail." }), st, h("div", { class: "rand-btn" }, b)));
  }

  // ---------- Istoric ----------
  async function istoric() {
    const { data, error } = await db.from("istoric_conturi").select("id, la, cine_nume, cont_nume, cont_email, actiune, detalii").order("la", { ascending: false }).limit(150);
    if (error) { umple(corp); eroare("Nu s-a putut încărca istoricul. Încearcă din nou."); return; }
    if (!data.length) { umple(corp, h("p", { class: "mic", text: "Nu există nicio înregistrare." })); return; }
    const gol = gestionar() ? h("div", { class: "rand-btn" }, h("button", { class: "btn pericol mic", type: "button", text: "Șterge tot istoricul", onclick: async () => {
      if (!(await confirma("Ștergi tot istoricul?", "Toate înregistrările din istoric se șterg definitiv.", "Șterge tot", true))) return;
      const { error: e } = await db.rpc("sterge_istoric", {});
      arataMesaj(msg, e ? "Ștergerea nu a reușit." : "Istoricul a fost șters.", e ? "" : "ok"); incarca();
    } })) : null;
    umple(corp, gol, data.map((x) => {
      const r = h("div", { class: "card ut-rand" }, h("div", { class: "ut-sus" }, h("b", { text: x.actiune + ": " + (x.cont_nume || "—") }), h("span", { class: "chip", text: dataOra(x.la) })),
        h("p", { class: "mic", text: x.cont_email || "" }),
        h("p", { class: "mic", text: (x.cine_nume ? "De către: " + x.cine_nume : "De către: sistem / cont nou") + (x.detalii ? " · " + x.detalii : "") }));
      if (gestionar()) r.append(h("div", { class: "rand-btn" }, h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: async (ev) => {
        ev.target.disabled = true;
        const { error: e } = await db.rpc("sterge_istoric", { p_id: x.id });
        if (e) { ev.target.disabled = false; eroare("Ștergerea nu a reușit."); } else r.remove();
      } })));
      return r;
    }));
  }

  // ---------- Conturi șterse ----------
  function randSters(u) {
    const blocat = !gestionar() && (u.roluri || []).includes("administrator");
    const re = h("button", { class: "btn mic", type: "button", text: "Reactivează contul", disabled: blocat });
    re.addEventListener("click", async () => {
      re.disabled = true;
      const { error } = await db.rpc("reactiveaza_cont", { p_id: u.id });
      if (error) { const m = error.message || ""; eroare(/^(Trebuie|Doar|Nu |Contul)/.test(m) ? m : "Reactivarea nu a reușit."); }
      else ok("Cont reactivat cu rolurile de dinainte: " + u.nume);
      incarca();
    });
    const def = gestionar() ? h("button", { class: "btn pericol mic", type: "button", text: "Șterge definitiv", disabled: !!u.protejat, onclick: async () => {
      if (!(await confirma("Ștergi definitiv contul?", "Contul lui " + u.nume + " se șterge definitiv. Nu se mai poate anula.", "Șterge definitiv", true))) return;
      const { error } = await db.rpc("sterge_definitiv", { p_id: u.id });
      if (error) { const m = error.message || ""; eroare(ROLURI_MESAJ.test(m) ? m : "Ștergerea definitivă nu a reușit."); } else ok("Cont șters definitiv: " + u.nume);
      incarca();
    } }) : null;
    return h("div", { class: "card ut-rand" }, h("div", { class: "ut-sus" }, h("b", { text: u.nume }), h("span", { class: "chip", text: "Șters" })),
      h("p", { class: "mic", text: u.email || "" }),
      h("p", { class: "mic", text: "Șters la " + dataOra(u.sters_la) + " · Roluri păstrate: " + ((u.roluri || []).map(eRol).join(", ") || "niciunul") }),
      h("div", { class: "rand-btn" }, re, def));
  }

  // ---------- Un cont ----------
  function randUtilizator(u, luate) {
    const eu = u.id === stare.id, euAdmin = gestionar();
    const roluriU = u.roluri || [];
    const protejat = !!u.protejat && roluriU.includes("administrator");
    const blocat = (eu && !euAdmin) || (!euAdmin && roluriU.includes("administrator"));
    const casete = Object.keys(ETICHETE_ROL).map((k) => {
      const cb = h("input", { type: "checkbox", value: k, checked: u.activ ? roluriU.includes(k) : (roluriU.includes(k) || k === u.calitate), disabled: blocat || (k === "administrator" && (!euAdmin || protejat)) });
      return cb;
    });
    const selAng = h("select", { disabled: blocat }, h("option", { value: "", text: "— nealocat —" }),
      persoaneAng.filter((pe) => { const idLuat = luate && luate.get(pe.id); return !(idLuat && idLuat !== u.id && !roluriU.includes("administrator")); }).map((pe) => h("option", { value: pe.id, text: pe.eticheta })));
    if (u.persoana_id && !persoaneAng.some((pe) => pe.id === u.persoana_id)) selAng.append(h("option", { value: u.persoana_id, text: u.angajat_nume || "(persoană fără fișă activă)" }));
    selAng.value = u.persoana_id || "";

    const salvare = h("button", { class: "btn mic", type: "button", text: u.activ ? "Salvează" : "Aprobă contul", disabled: blocat });
    const dezactiv = h("button", { class: "btn pericol mic", type: "button", text: "Dezactivează", disabled: blocat || eu || protejat });
    const sterge = h("button", { class: "btn pericol mic", type: "button", text: "Șterge contul", disabled: blocat || protejat });
    // pers: undefined = legătura cu persoana nu se schimbă; altfel id-ul persoanei alese (sau null = nealocat)
    async function salveaza(camp, pers) {
      casete.forEach((c) => { c.disabled = true; }); selAng.disabled = true; salvare.disabled = dezactiv.disabled = true;
      const { error } = await db.from("profiluri").update(camp).eq("id", u.id);
      let eroareLeg = null;
      if (!error && pers !== undefined && (pers || null) !== (u.persoana_id || null)) {
        const r = await db.rpc("cont_seteaza_persoana", { p_cont: u.id, p_persoana: pers });
        if (r.error) eroareLeg = r.error.message || "";
      }
      if (error) {
        const m = error.message || "";
        eroare(/^(Trebuie|Doar|Nu îți|Contul)/.test(m) ? m : "Modificarea nu a reușit.");
      } else if (eroareLeg !== null) {
        eroare("Rolurile s-au salvat, dar legarea de persoană nu a reușit: " + (/^(Persoana|Doar|Contul)/.test(eroareLeg) ? eroareLeg : "încearcă din nou."));
      } else {
        ok("Salvat: " + u.nume);
        if (eu && camp.roluri) { stare.roluri = camp.roluri; setTimeout(() => location.reload(), 800); return; }
      }
      incarca(); // reîncarcă lista cu starea reală din baza de date
    }
    salvare.addEventListener("click", () => {
      const r = casete.filter((c) => c.checked).map((c) => c.value);
      if (!r.length) { eroare("Alege cel puțin un rol."); return; }
      const pers = selAng.value || null;
      salveaza(u.activ ? { roluri: r } : { activ: true, roluri: r }, pers);
    });
    dezactiv.addEventListener("click", async () => {
      if (!(await confirma("Dezactivezi contul?", u.nume + " nu se va mai putea folosi platforma până când contul e activat din nou.", "Dezactivează", true))) return;
      salveaza({ activ: false });
    });
    sterge.addEventListener("click", async () => {
      if (!(await confirma("Ștergi contul?", "Contul lui " + u.nume + " se mută în „Șterse” și poate fi reactivat oricând.", "Șterge contul", true))) return;
      casete.forEach((c) => { c.disabled = true; }); salvare.disabled = sterge.disabled = true;
      const { error } = await db.rpc("sterge_cont", { p_id: u.id });
      if (error) { const m = error.message || ""; eroare(ROLURI_MESAJ.test(m) ? m : "Ștergerea nu a reușit."); } else ok("Cont mutat în „Șterse”: " + u.nume + ". Poate fi reactivat oricând.");
      incarca();
    });
    const info = u.calitate ? "Cere: " + (ETICHETE_ROL[u.calitate] || "—") + (u.detalii ? " · " + u.detalii : "") + (u.activ ? "" : " · cont creat " + dataOra(u.creat_la))
      : (u.activ ? "" : "Nu a completat încă datele.");
    return h("div", { class: "card ut-rand" + (!u.activ && u.completat ? " ut-nou" : "") },
      h("div", { class: "ut-sus" }, h("b", { text: u.nume + (eu ? " (tu)" : "") }),
        h("span", { class: "chip", text: protejat ? "🔒 Protejat" : u.activ ? "Activ" : u.completat ? "🔔 Nou · de aprobat" : "În așteptare" })),
      h("p", { class: "mic", text: u.email || "" }), info ? h("p", { class: "mic", text: info }) : null,
      h("div", { class: "ut-roluri" }, casete.map((cb) => h("label", { class: "rg-bifa" }, cb, " " + ETICHETE_ROL[cb.value]))),
      h("label", { class: "camp" }, h("span", { text: "Cine este (angajat)" }), selAng),
      h("div", { class: "rand-btn" }, salvare, u.activ ? dezactiv : sterge));
  }
}
