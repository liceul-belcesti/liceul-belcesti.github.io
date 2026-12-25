// Centrul de notificări (clopoțelul): tot ce e nou în platformă, într-o singură listă, cu file „Nevăzute” și „Văzute”.
import { db, h, umple, stare, poate, moduleleMele, rolurileVazute, actualizeazaNotificari } from "./core.js?v=20261226b";
import { fereastra, inchideFereastra } from "./ui.js?v=20261226b";

const MODULE_ET = { anunturi: "Anunțuri", cereri: "Cereri de învoire", documente: "Documente", evnat: "Evaluarea Națională", bacalaureat: "Bacalaureat", statprimite: "Statistici primite", utilizatori: "Utilizatori", alteactivitati: "Alte activități", concediu: "Concediu de odihnă" };
// Notificările de examen duc direct în fila unde se rezolvă.
const FILA_EXAMEN = { cerere_redeschidere: "corectare", fara_consens: "corectare", mesaj_conducere: "lucrari", media_acceptata: "lucrari", lucrare_inchisa: "lucrari", alocare_noua: "lucrari", alocare_mutata: "lucrari", cerere_barem: "barem", nr_neidentificat: "sala", redeschis_admin: "lucrari", redeschis_nota: "lucrari", cerere_respinsa: "lucrari", barem_aprobat: "barem", barem_respins: "barem" };
const dataOra = (t) => {
  if (!t) return "";
  const p = {};
  new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute;
};
const dataScurta = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : ""; };

async function strangeElemente() {
  const m = moduleleMele(rolurileVazute()), azi = new Date().toISOString().slice(0, 10);
  const decide = poate("administrator", "director", "director_adjunct") && m.includes("cereri");
  const gestUtil = poate("administrator", "director", "director_adjunct");
  const [srv, an, ci, cd, cm, ut, asc, cok] = await Promise.all([
    db.rpc("notificari_centru"),
    m.includes("anunturi") ? db.from("anunturi").select("id, titlu, important, creat_de, creat_la, expira_la").is("sters_la", null).order("creat_la", { ascending: false }).limit(40) : { data: [] },
    m.includes("anunturi") ? db.from("anunturi_citite").select("anunt_id, necitit") : { data: [] },
    decide ? db.rpc("cereri_de_decis_v2") : { data: [] },
    m.includes("cereri") ? db.rpc("cereri_pentru_mine") : { data: [] },
    gestUtil ? db.from("profiluri").select("id", { count: "exact", head: true }).eq("activ", false).eq("completat", true).is("sters_la", null) : { count: 0 },
    m.includes("anunturi") ? db.rpc("notificari_ascunse_anunturi") : { data: [] },
    m.includes("concediu") ? db.rpc("co_notificari_centru") : { data: [] }
  ]);
  const ascunse = new Set(Array.isArray(asc.data) ? asc.data : []);
  const el = [];
  (Array.isArray(srv.data) ? srv.data : []).forEach((x) => el.push({ sursa: x.sursa, id: x.id, mesaj: x.mesaj, creat_la: x.creat_la, vazut: !!x.vazut, actiune: !!x.actiune, modul: x.modul, proba_id: x.proba_id, tab: FILA_EXAMEN[x.tip] }));
  (Array.isArray(cok.data) ? cok.data : []).forEach((x) => el.push({ sursa: x.sursa, id: x.id, mesaj: x.mesaj, creat_la: x.creat_la, vazut: !!x.vazut, modul: x.modul }));
  const citite = new Map((ci.data || []).map((x) => [x.anunt_id, x]));
  const anuntNou = [];
  (an.data || []).filter((x) => x.creat_de !== stare.id && (!x.expira_la || x.expira_la >= azi) && !ascunse.has(x.id)).forEach((x) => {
    const c = citite.get(x.id), vazut = !!c && !c.necitit;
    if (!vazut) anuntNou.push({ id: x.id, existent: !!c });
    el.push({ sursa: "anunt", id: x.id, mesaj: (x.important ? "Anunț important: " : "Anunț: ") + x.titlu, creat_la: x.creat_la, vazut, modul: "anunturi" });
  });
  // De rezolvat: rămân la „Nevăzute” până se rezolvă
  if (Array.isArray(cd.data)) cd.data.forEach((c) => el.push({ mesaj: "Cerere de învoire de la " + c.solicitant + (c.de_la ? " (" + dataScurta(c.de_la) + (c.pana_la && c.pana_la !== c.de_la ? " – " + dataScurta(c.pana_la) : "") + ")" : "") + ", în așteptarea deciziei", creat_la: c.creat_la, vazut: false, actiune: true, modul: "cereri" }));
  if (Array.isArray(cm.data)) cm.data.filter((x) => x.stare_cerere === "in_asteptare" && x.stare_mea === "in_asteptare").forEach((x) => el.push({ mesaj: x.solicitant + " îți cere o înlocuire" + (x.de_la ? " (" + dataScurta(x.de_la) + ")" : "") + ". Răspunde la cerere.", creat_la: x.de_la ? x.de_la + "T00:00:00Z" : new Date().toISOString(), vazut: false, actiune: true, modul: "cereri" }));
  const nu = ut.count || 0;
  if (nu > 0) el.push({ mesaj: nu + (nu === 1 ? " cont nou așteaptă" : " conturi noi așteaptă") + " aprobarea", creat_la: new Date().toISOString(), vazut: false, actiune: true, modul: "utilizatori" });
  el.sort((a, b) => String(b.creat_la).localeCompare(String(a.creat_la)));
  return { el, anuntNou };
}

// Ce a fost afișat devine „văzut” (la următoarea deschidere trece la „Văzute”).
async function marcheazaVazute(anuntNou) {
  await db.rpc("notificari_marcheaza_vazut");
  for (const a of anuntNou) {
    if (a.existent) await db.from("anunturi_citite").update({ necitit: false }).eq("anunt_id", a.id).eq("user_id", stare.id);
    else await db.from("anunturi_citite").insert({ anunt_id: a.id, user_id: stare.id, necitit: false });
  }
  actualizeazaNotificari();
}

export async function deschideCentru(naviga) {
  const corp = h("div", { class: "nc" }, h("p", { class: "mic", text: "Se încarcă notificările…" }));
  fereastra("Notificări", corp);
  let rez;
  try { rez = await strangeElemente(); } catch (_) { umple(corp, h("p", { class: "mic", text: "Notificările nu au putut fi încărcate. Încearcă din nou." })); return; }
  const nevazute = rez.el.filter((x) => !x.vazut), vazute = rez.el.filter((x) => x.vazut);
  const mergi = (x) => { inchideFereastra(); if (x.proba_id) stare.deschideProba = { id: x.proba_id, tab: x.tab }; naviga(x.modul); };
  const stergeLista = async (l) => {
    const de = l.filter((x) => x.vazut && !x.actiune && x.sursa && x.id);
    if (!de.length) return;
    const { error } = await db.rpc("notificari_sterge", { p_elemente: de.map((x) => ({ sursa: x.sursa, id: String(x.id) })) });
    if (error) { arata(true); lista.prepend(h("p", { class: "mic", role: "alert", text: "Notificările nu au putut fi șterse. Încearcă din nou." })); return; }
    de.forEach((x) => { const i = vazute.indexOf(x); if (i >= 0) vazute.splice(i, 1); const j = rez.el.indexOf(x); if (j >= 0) rez.el.splice(j, 1); });
    bV.textContent = "Văzute (" + vazute.length + ")";
    arata(true);
  };
  const rand = (x) => h("div", { class: "nc-linie" },
    h("button", { class: "nc-rand" + (x.vazut ? "" : " nou"), type: "button", onclick: () => mergi(x) },
      h("span", { class: "nc-text", text: x.mesaj }),
      h("span", { class: "nc-meta" }, (MODULE_ET[x.modul] || "") + " · " + dataOra(x.creat_la), x.actiune ? h("b", { class: "nc-de-facut", text: " · de rezolvat" }) : null)),
    x.vazut && !x.actiune ? h("button", { class: "nc-sterge", type: "button", "aria-label": "Șterge notificarea", title: "Șterge", text: "Șterge", onclick: () => stergeLista([x]) }) : null);
  const lista = h("div", { class: "nc-lista" });
  const bN = h("button", { class: "nc-tab", type: "button", role: "tab" }), bV = h("button", { class: "nc-tab", type: "button", role: "tab" });
  const arata = (vaz) => {
    bN.setAttribute("aria-selected", vaz ? "false" : "true"); bV.setAttribute("aria-selected", vaz ? "true" : "false");
    const l = vaz ? vazute : nevazute;
    let gata = false;
    const bTot = vaz && l.length ? h("button", { class: "btn neutru mic nc-sterge-toate", type: "button", text: "Șterge toate cele văzute" }) : null;
    if (bTot) bTot.onclick = () => {
      if (!gata) { gata = true; bTot.textContent = "Sigur? Apasă încă o dată pentru a șterge"; bTot.classList.add("pericol"); return; }
      stergeLista(vazute.slice());
    };
    umple(lista, bTot, l.length ? l.map(rand) : h("p", { class: "mic", text: vaz ? "Nu ai notificări văzute." : "Nu ai notificări nevăzute." }));
  };
  bN.textContent = "Nevăzute (" + nevazute.length + ")"; bV.textContent = "Văzute (" + vazute.length + ")";
  bN.onclick = () => arata(false); bV.onclick = () => arata(true);
  umple(corp, h("div", { class: "nc-tabs", role: "tablist" }, bN, bV), lista);
  arata(!nevazute.length && vazute.length > 0);
  if (rez.el.some((x) => !x.vazut && !x.actiune)) marcheazaVazute(rez.anuntNou).catch(() => {});
}
