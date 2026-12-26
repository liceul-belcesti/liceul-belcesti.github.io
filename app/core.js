// Nucleul aplicației: conexiunea la baza de date, ajutoare mici, rolurile și modulele.
import { fetchCuReinnoire } from "./sesiune.js?v=20261226k";
// hook.sesiuneExpirata e pus de main.js (arată ecranul de autentificare cu mesaj)
export const hook = { sesiuneExpirata: null };
export const db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY, {
  global: { fetch: (u, o) => fetchCuReinnoire(u, o, { db: () => db, conectat: () => !!stare.id, expirat: () => { if (hook.sesiuneExpirata) hook.sesiuneExpirata(); } }) }
});
export const $ = (id) => document.getElementById(id);

// h("div", { class: "x", onclick: fn, "aria-label": "..." }, "text", altElement)
export function h(tag, props, ...copii) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k === "html") e.innerHTML = v; // doar pentru pictograme proprii, niciodată text din baza de date
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k in e && k !== "list" && k !== "style" && typeof v !== "object") { try { e[k] = v; } catch (_) { e.setAttribute(k, v); } }
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of copii.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}

// Înlocuiește conținutul unui element; ignoră null/false și aplatizează listele (replaceChildren nativ nu face asta).
export function umple(parinte, ...copii) {
  parinte.replaceChildren(...copii.flat(2).filter((x) => x != null && x !== false).map((x) => (x.nodeType ? x : document.createTextNode(String(x)))));
  return parinte;
}

// ---------- Date (zi/lună/an) ----------
export const p2 = (n) => String(n).padStart(2, "0");
export const iso = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
export const dinIso = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
export const azi = () => iso(new Date());
export const fmtData = (s) => (s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "");
export const LUNI = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
export const ZILE = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
export const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- Roluri și module ----------
export const ETICHETE_ROL = {
  administrator: "Administrator", director: "Director", director_adjunct: "Director adjunct", secretariat: "Secretariat", contabilitate: "Contabilitate", consilier_educativ: "Consilier educativ",
  profesor: "Profesor", parinte: "Părinte", elev: "Elev"
};
const PE_ROL = {
  director: ["utilizatori", "azi", "rezumat", "pontaj", "structura", "anunturi", "orar", "cereri", "dirigentie", "evaluare", "evnat", "bacalaureat", "scoalaaltfel", "saptamanaverde", "serviciu", "ecrane", "registru", "calendar", "wifi", "administrare"],
  director_adjunct: ["utilizatori", "azi", "rezumat", "pontaj", "structura", "anunturi", "orar", "cereri", "dirigentie", "evaluare", "evnat", "bacalaureat", "scoalaaltfel", "saptamanaverde", "serviciu", "ecrane", "registru", "calendar", "wifi", "administrare"],
  secretariat: ["azi", "pontaj", "structura", "anunturi", "orar", "scoalaaltfel", "saptamanaverde", "serviciu", "registru", "calendar", "administrare"],
  contabilitate: ["pontaj", "structura", "anunturi", "calendar", "administrare"],
  consilier_educativ: ["alteactivitati"],
  profesor: ["pontaj", "orarmeu", "calendar", "cereri", "evaluare", "scoalaaltfel", "saptamanaverde", "alteactivitati", "anunturi", "wifi"],
  parinte: ["anunturi", "orar"],
  elev: ["anunturi", "orar"]
};
// culoarea pictogramei (--k) și ordinea de pe pagina principală
export const MODULE = {
  azi: { titlu: "Azi în școală", desc: "Cine lipsește, ore neacoperite, suplinitori", k: "#0e9aa0", ico: "scoala" },
  rezumat: { titlu: "Rezumatul săptămânii", desc: "Absențe, ore neacoperite, cereri, pontaj", k: "#0e9aa0", ico: "bifa" },
  utilizatori: { titlu: "Utilizatori", desc: "Aprobă conturi și atribuie roluri", k: "#3d4446", ico: "utilizatori" },
  orarmeu: { titlu: "Orarul meu", desc: "Orele și serviciul tău pe școală", k: "#0e9aa0", ico: "orar" },
  calendar: { titlu: "Calendarul meu", desc: "Mementouri și taskuri", k: "#ea6a0a", ico: "calendar" },
  anunturi: { titlu: "Anunțuri", desc: "Informări de la școală", k: "#ea6a0a", ico: "anunturi" },
  concediu: { titlu: "Concediu de odihnă", desc: "Programează zilele de concediu din vacanțe", k: "#0e9aa0", ico: "calendar" },
  naveta: { titlu: "Naveta", desc: "Cererea lunară de decontare a navetei", k: "#0e9aa0", ico: "cerere" },
  cereri: { titlu: "Cereri de învoire", desc: "Cere o învoire și vezi răspunsul", k: "#0e9aa0", ico: "cerere" },
  documente: { titlu: "Documentele mele", desc: "Adeverințe și documente repartizate ție", k: "#ea6a0a", ico: "dosar" },
  dirigentie: { titlu: "Dirigenție", desc: "Clasa ta și elevii ei", k: "#0e9aa0", ico: "utilizatori" },
  evaluare: { titlu: "Evaluare clase", desc: "Teste pentru clasele tale", k: "#0e9aa0", ico: "bifa" },
  evnat: { titlu: "Evaluarea Națională", desc: "Probele clasei a VIII-a: scanare și corectare", k: "#0e9aa0", ico: "bifa2" },
  bacalaureat: { titlu: "Bacalaureat", desc: "Probele clasei a XII-a: scanare și corectare", k: "#0e9aa0", ico: "bifa2" },
  statprimite: { titlu: "Statistici primite", desc: "Rezultatele claselor tale la examene", k: "#0e9aa0", ico: "bifa" },
  pontaj: { titlu: "Pontaj", desc: "Prezența lunară", k: "#3d4446", ico: "ceas" },
  scoalaaltfel: { titlu: "Școala Altfel", desc: "Programul săptămânii Școala Altfel", k: "#ea6a0a", ico: "stea" },
  saptamanaverde: { titlu: "Săptămâna Verde", desc: "Programul Săptămânii Verzi", k: "#ea6a0a", ico: "frunza" },
  alteactivitati: { titlu: "Alte activități", desc: "Excursii, concursuri, proiecte, vizite", k: "#ea6a0a", ico: "pin" },
  serviciu: { titlu: "Serviciu pe școală", desc: "Zone, clase și scutiri", k: "#3d4446", ico: "scut" },
  structura: { titlu: "Structura anului școlar", desc: "Cursuri, vacanțe, practică", k: "#3d4446", ico: "straturi" },
  orar: { titlu: "Orar", desc: "Orarul profesorilor și al claselor", k: "#0e9aa0", ico: "orar2" },
  ecrane: { titlu: "Ecrane pentru cancelarie", desc: "Linkuri pentru televizoare", k: "#3d4446", ico: "ecran" },
  registru: { titlu: "Registratură", desc: "Registrul documentelor", k: "#ea6a0a", ico: "carte" },
  wifi: { titlu: "Parola mea de Wi‑Fi", desc: "Parola ta pentru Wi‑Fi-ul școlii", k: "#3d4446", ico: "wifi" },
  administrare: { titlu: "Administrare", desc: "Anii școlari, angajații și normele", k: "#3d4446", ico: "setari" }
};
export const ORDINE = ["azi", "rezumat", "utilizatori", "orarmeu", "calendar", "anunturi", "cereri", "concediu", "naveta", "documente", "dirigentie", "evaluare", "evnat", "bacalaureat", "statprimite", "pontaj", "scoalaaltfel", "saptamanaverde", "alteactivitati", "serviciu", "structura", "orar", "ecrane", "registru", "wifi", "administrare"];

export function moduleleMele(roluri) {
  const set = new Set();
  roluri.forEach((r) => (r === "administrator" ? Object.keys(MODULE) : PE_ROL[r] || []).forEach((k) => set.add(k)));
  if (!set.size) set.add("anunturi");
  // Evaluarea Națională și Bacalaureatul: doar profesorii de matematică, română și geografie sau cei desemnați la o probă (calculat la intrare)
  const gest = roluri.some((r) => ["administrator", "director", "director_adjunct"].includes(r));
  if ((gest ? stare.examen : stare.examenProf) && !roluri.every((r) => ["parinte", "elev"].includes(r))) { set.add("evnat"); set.add("bacalaureat"); }
  if (stare.dirigentie && !roluri.every((r) => ["parinte", "elev"].includes(r))) set.add("dirigentie"); // dirigintele sau învățătorul unei clase
  if (stare.jurat) set.add("alteactivitati"); // membru al unui juriu (ex.: Balul bobocilor)
  set.delete("concediu"); // doar cine e legat de un angajat sau conduce școala (director, secretariat, administrator)
  if (roluri.some((r) => ["administrator", "director", "director_adjunct", "secretariat"].includes(r)) || (stare.angajat && !roluri.every((r) => ["parinte", "elev"].includes(r)))) set.add("concediu");
  set.delete("naveta"); // apare doar celor marcați de administrator ca navetiști (administratorul o vede mereu)
  if (roluri.includes("administrator") || (stare.navetist && !roluri.every((r) => ["parinte", "elev"].includes(r)))) set.add("naveta");
  set.delete("statprimite"); // apare doar celor cărora li s-au trimis statistici (și administratorul primește toate modulele din listă)
  if (stare.statprimite && !roluri.every((r) => ["parinte", "elev"].includes(r))) set.add("statprimite"); // dirigintele sau profesorul căruia i s-au trimis statistici
  if (stare.documente && !roluri.every((r) => ["parinte", "elev"].includes(r))) set.add("documente");
  return ORDINE.filter((k) => set.has(k) && MODULE[k]);
}
export function titluModul(id, roluri) {
  const gest = roluri.some((r) => ["administrator", "director", "director_adjunct"].includes(r));
  if (id === "wifi" && gest) return "Wi‑Fi";
  return MODULE[id] ? MODULE[id].titlu : id;
}
export function descriereModul(id, roluri) {
  const admin = roluri.some((r) => ["administrator", "director", "director_adjunct", "secretariat", "contabilitate"].includes(r));
  if (id === "pontaj" && !admin) return "Pontajele închise ale tale";
  if ((id === "scoalaaltfel" || id === "saptamanaverde") && !roluri.some((r) => ["administrator", "director", "director_adjunct", "secretariat"].includes(r))) return "Activitățile tale";
  if (id === "wifi" && roluri.some((r) => ["administrator", "director", "director_adjunct"].includes(r))) return "Conturile de Wi‑Fi ale profesorilor";
  return MODULE[id] ? MODULE[id].desc : "";
}

// ---------- Starea utilizatorului curent ----------
// Numele din lista de angajați este scris „Nume Prenume(e)”: pentru salut luăm prenumele (tot ce urmează după primul cuvânt).
// Fără legătură cu un angajat folosim numele din cont, dar nu cel generic „Administrator” sau o adresă de e-mail.
export function prenumeSalut(angajatNume, nume) {
  const a = (angajatNume || "").trim().split(/\s+/).filter(Boolean);
  if (a.length > 1) return a.slice(1).join(" ");
  if (a.length === 1) return a[0];
  const n = (nume || "").trim();
  return !n || n.includes("@") || /^administrator$/i.test(n) ? "" : n;
}
export const stare = { id: null, email: "", nume: "", roluri: [], angajat: false, examen: false, examenProf: false, navetist: false, documente: false, dirigentie: false, statprimite: false, rolActiv: "", notif: { anunturi: 0, cereri: 0, documente: 0, utilizatori: 0, examen: 0, total: 0 } };
export const rolurileVazute = () => (stare.rolActiv && stare.roluri.includes(stare.rolActiv) ? [stare.rolActiv] : stare.roluri);
export const modulePentruVedere = () => moduleleMele(rolurileVazute());
// „Poate” urmează rolul ales la „Vezi platforma ca”; drepturile reale ale contului rămân verificate în baza de date.
export const poate = (...roluri) => { const v = rolurileVazute(); return roluri.some((r) => v.includes(r)); };

// ---------- Notificări (clopoțel, insigne) ----------
let ruleaza = false, dinNou = false, ultimaNotificare = 0;
// La revenirea în filă, mulți utilizatori reacționează în aceeași clipă: amânăm cu o fracțiune de secundă aleatorie, ca să nu lovească serverul toți odată.
export const cuIntarziere = (f, max = 6000) => (...a) => { setTimeout(() => f(...a), Math.random() * max); };
// Reîmprospătare la revenire: sare peste dacă notificările au fost citite chiar acum.
export function actualizeazaNotificariDacaVechi(maiVechiDeMs = 120000) { if (Date.now() - ultimaNotificare >= maiVechiDeMs) actualizeazaNotificari(); }
export async function actualizeazaNotificari() {
  if (ruleaza) { dinNou = true; return; }
  ruleaza = true; ultimaNotificare = Date.now();
  try { await incarcaNotificari(); } finally { ruleaza = false; }
  if (dinNou) { dinNou = false; actualizeazaNotificari(); }
}
async function incarcaNotificari() {
  if (!stare.id) return;
  const m = moduleleMele(rolurileVazute()), a = azi();
  const decide = poate("administrator", "director", "director_adjunct") && m.includes("cereri");
  const areCereri = m.includes("cereri"), areDoc = m.includes("documente"), areAnunturi = m.includes("anunturi");
  const gestUtil = poate("administrator", "director", "director_adjunct");
  const [an, ci, cd, cm, cn, dn, ut, ex, ad, ae, ce] = await Promise.all([
    areAnunturi ? db.from("anunturi").select("id, creat_de, expira_la").is("sters_la", null) : { data: [] },
    areAnunturi ? db.from("anunturi_citite").select("anunt_id, necitit") : { data: [] },
    decide ? db.rpc("cereri_de_decis_v2") : { data: [] },
    areCereri ? db.rpc("cereri_pentru_mine") : { data: [] },
    areCereri ? db.rpc("cereri_decise_nevazute") : { data: 0 },
    areDoc ? db.rpc("registru_nevazute") : { data: 0 },
    gestUtil ? db.from("profiluri").select("id", { count: "exact", head: true }).eq("activ", false).eq("completat", true).is("sters_la", null) : { count: 0 },
    (m.includes("evnat") || m.includes("bacalaureat")) ? db.rpc("examen_notificari_necitite_pe_tip") : { data: null },
    areDoc ? db.rpc("adeverinte_necitite") : { data: 0 },
    m.includes("alteactivitati") ? db.rpc("activitate_edu_notificari_necitite") : { data: 0 },
    m.includes("concediu") ? db.rpc("co_notificari_necitite") : { data: 0 }
  ]);
  if (an.error || ci.error) return;
  const citite = new Set((ci.data || []).filter((x) => !x.necitit).map((x) => x.anunt_id));
  const anunturi = (an.data || []).filter((x) => x.creat_de !== stare.id && !citite.has(x.id) && (!x.expira_la || x.expira_la >= a)).length;
  const deDecis = cd.error || !Array.isArray(cd.data) ? 0 : cd.data.length;
  const deRaspuns = cm.error || !Array.isArray(cm.data) ? 0 : cm.data.filter((x) => x.stare_cerere === "in_asteptare" && x.stare_mea === "in_asteptare").length;
  const decise = cn.error || typeof cn.data !== "number" ? 0 : cn.data;
  const cereri = deDecis + deRaspuns + decise;
  const documente = (dn.error || typeof dn.data !== "number" ? 0 : dn.data) + (ad.error || typeof ad.data !== "number" ? 0 : ad.data);
  const utilizatori = ut.error ? 0 : ut.count || 0;
  const examenEn = ex.error || !ex.data || typeof ex.data.en !== "number" ? 0 : ex.data.en, examenBac = ex.error || !ex.data || typeof ex.data.bac !== "number" ? 0 : ex.data.bac, examen = examenEn + examenBac;
  const activitati = ae.error || typeof ae.data !== "number" ? 0 : ae.data;
  const concediu = ce.error || typeof ce.data !== "number" ? 0 : ce.data;
  stare.notif = { anunturi, cereri, documente, utilizatori, examen, examenEn, examenBac, activitati, concediu, total: anunturi + cereri + documente + examen + activitati + concediu };
  window.dispatchEvent(new CustomEvent("notificari"));
}
