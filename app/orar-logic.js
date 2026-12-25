// Logica orarului propriu: ce se întâmplă într-o zi (ore, zile libere, vacanțe, practică, suplinire, serviciu).
// Folosită de pagina Acasă și, mai târziu, de modulul „Orarul meu”.
import { db, iso, dinIso } from "./core.js?v=20261226i";

export const ZL7 = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"];
export const ziSapt = (d) => (d.getDay() + 6) % 7; // 0 = luni … 6 = duminică
export const hm = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
export const stOra = (ora) => 480 + (ora - 1) * 60; // ora 1 începe la 8:00; 50 de minute + pauză de 10
export const intervalOra = (ora) => hm(stOra(ora)) + "–" + hm(stOra(ora) + 50);
export const stPauza = (k) => stOra(k) + 50; // pauza k este între ora k și ora k+1
const TIP_LIBER = { legala: "Zi liberă legală", men: "Zi liberă stabilită de minister" };
export const ordClasa = (x, y) => { const f = (c) => { const m = /^(\d+)(.*)$/.exec(c); return m ? [Number(m[1]), m[2]] : [99, c]; }; const p = f(x), q = f(y); return p[0] - q[0] || p[1].localeCompare(q[1], "ro", { numeric: true }); };
export const anulScolarZilei = () => { const d = new Date(); const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; return y + "–" + (y + 1); };

// o cerere care eșuează (inclusiv eroare de rețea) nu strică restul: întoarce {error}
const sigur = (p) => Promise.resolve(p).catch((e) => ({ error: e || true }));
export async function incarcaDateOrar() {
  const [r1, r2, r3, r4] = await Promise.all([sigur(db.rpc("orar_propriu_disc")), sigur(db.rpc("serviciu_al_meu")), sigur(db.rpc("orar_calendar")), sigur(db.rpc("nume_angajat_propriu"))]);
  if (r1.error || !r1.data || !r1.data.length) return null;
  const data = r1.data;
  const eroareSv = !r2 || !!r2.error, eroareCal = !r3 || !!r3.error || !r3.data || !r3.data.structura;
  let sv = r2 && !r2.error && r2.data ? r2.data : [];
  const idAn = (sv.find((x) => x.denumire === anulScolarZilei()) || sv[0] || {}).an_id; sv = sv.filter((x) => x.an_id === idAn);
  const cal = eroareCal ? { structura: [], libere: [], practica: [], indisponibil: true } : r3.data;
  const ani = []; data.forEach((r) => { if (!ani.find((x) => x.id === r.an_id)) ani.push({ id: r.an_id, den: r.denumire }); });
  return { data, sv, cal, ani, numeProf: r4 && r4.data, eroareSv, eroareCal };
}
// serviciul preluat și absențele/înlocuirile din pontaj pentru o zi (pentru pagina Acasă)
export async function incarcaExtraZi(f) {
  // la eroare întoarce null pentru sursa respectivă (nu listă goală): apelantul păstrează ultimele date bune și avertizează
  const [a, b] = await Promise.all([sigur(db.rpc("serviciu_preluat_propriu", { p_de: f, p_pana: f })), sigur(db.rpc("program_propriu", { p_de: f, p_pana: f }))]);
  return { pre: a && !a.error && Array.isArray(a.data) ? a.data : null, prg: b && !b.error && Array.isArray(b.data) ? b.data : null };
}
export async function incarcaPlanZi(f) {
  const r = await sigur(db.rpc("plan_propriu", { p_de: f, p_pana: f }));
  return !r || r.error || !Array.isArray(r.data) ? null : r.data.filter((x) => x.data === f);
}

const anPentru = (f, cal, ani) => {
  const interv = new Map(); cal.structura.forEach((x) => { const v = interv.get(x.an_id) || [x.de_la, x.pana_la]; interv.set(x.an_id, [x.de_la < v[0] ? x.de_la : v[0], x.pana_la > v[1] ? x.pana_la : v[1]]); });
  const g = ani.find((x) => interv.has(x.id) && interv.get(x.id)[0] <= f && f <= interv.get(x.id)[1]);
  return g ? g.id : ani[0].id;
};
export function infoZi(d, cal, claseMele) {
  const f = iso(d), w = ziSapt(d);
  const lib = cal.libere.find((x) => x.data === f);
  const per = cal.structura.filter((x) => x.de_la <= f && f <= x.pana_la);
  const vac = per.find((x) => /vacanta/.test(x.tip));
  const alt = per.find((x) => x.tip === "scoala_altfel" || x.tip === "saptamana_verde");
  const cur = per.find((x) => x.tip === "cursuri");
  const prim = cal.structura.length ? cal.structura.reduce((m, x) => (x.de_la < m ? x.de_la : m), "9999") : "0000";
  // o clasă poate avea mai multe rânduri de practică în aceeași zi: coordonarea (al_meu) se păstrează dacă oricare rând o are
  const practicaPeClasa = new Map();
  for (const x of cal.practica.filter((x) => x.de_la <= f && f <= x.pana_la && (claseMele.has(x.clasa) || x.al_meu))) {
    const e = practicaPeClasa.get(x.clasa);
    practicaPeClasa.set(x.clasa, e ? { ...x, al_meu: !!(e.al_meu || x.al_meu) } : x);
  }
  const practica = [...practicaPeClasa.values()].sort((x, y) => ordClasa(x.clasa, y.clasa));
  const i = { f, w, modul: cur ? cur.denumire : "", practica, suspendat: false, tip: "cursuri", titlu: "", sub: "", calIndisponibil: !!cal.indisponibil }; // calendar indisponibil: nu se declară „în afara anului”, ziua rămâne cu orele ei
  if (lib) Object.assign(i, { suspendat: true, tip: "liber", titlu: lib.motiv || "Zi liberă", sub: TIP_LIBER[lib.tip] || "Zi liberă" });
  else if (w > 4) Object.assign(i, { suspendat: true, tip: "weekend", titlu: ZL7[w], sub: "Weekend" });
  else if (vac) Object.assign(i, { suspendat: true, tip: "vacanta", titlu: vac.denumire, sub: "Nu se țin ore" });
  else if (alt) Object.assign(i, { suspendat: true, tip: "program", titlu: alt.denumire, sub: "Program special – orele nu se țin după orar" });
  else if (!per.length && !cal.indisponibil) Object.assign(i, { suspendat: true, tip: "afara", titlu: f < prim ? "Înainte de începutul anului școlar" : "În afara anului școlar", sub: "Nu se țin ore" });
  return i;
};
const locSv = (x) => [x.sediu && x.sediu !== "Centru" ? x.sediu : "", x.corp && x.corp !== "Corp unic" && x.corp !== x.zona ? x.corp : "", x.zona].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
const svPauze = (rows) => { const g = new Map(); rows.filter((x) => x.pauza).forEach((x) => { const o = g.get(x.pauza) || g.set(x.pauza, { pauza: x.pauza, locuri: [], note: [] }).get(x.pauza); const l = locSv(x); if (l && !o.locuri.includes(l)) o.locuri.push(l); if (x.nota) o.note.push(x.nota); }); return [...g.values()].sort((a, b) => a.pauza - b.pauza); };
const svSchimburi = (rows) => rows.filter((x) => !x.pauza && x.schimb).map((x) => ({ loc: locSv(x), text: (x.schimb === "dimineata" ? "dimineața" : x.schimb === "dupa_amiaza" ? "după-amiaza" : x.schimb) + (x.ore_interval ? " · " + x.ore_interval : ""), nota: x.nota }));
const MOTIV_ABS = { CO: "concediu de odihnă", CM: "concediu medical", CCC: "concediu pentru creșterea copilului", I: "învoire", BP: "bilet de trimitere", AM: "absență motivată", M: "absență motivată", O: "absență", N: "absență" };
export const motivAbs = (c) => MOTIV_ABS[c] || c;
const textPlanBaza = (p) => p.mod === "absent" ? "" : p.mod === "sup_coordonator" ? "Ești coordonator de practică în această zi · suplinire de verificat" : p.mod === "sup_refuzata" ? (p.mixt ? "Stări diferite pentru aceeași oră · de verificat" : "Ai refuzat suplinirea · de verificat") : p.mod === "inlocuitor" && p.acceptare === "refuzat" ? p.inlocuitor + " a refuzat suplinirea · de verificat" : p.mod === "inlocuitor" ? "Ora ta este preluată de " + p.inlocuitor + (p.acceptare === "in_asteptare" ? " (încă neacceptat)" : "") : p.mod === "neacoperita" ? "Ora ta nu are încă suplinitor" : p.mod === "pleaca" ? "Clasa pleacă acasă" + (p.de_la_ora ? " de la ora " + p.de_la_ora : "") : "Clasa vine" + (p.de_la_ora ? " de la ora " + p.de_la_ora : " mai târziu");
export const textPlan = (p) => p.motiv ? "Ești absent · " + p.motiv + (textPlanBaza(p) ? " · " + textPlanBaza(p) : "") : textPlanBaza(p);
export const detOra = (r) => (r.eticheta || r.clasa) + (r.text || r.complet ? " · " + (r.text || r.complet) : "");

// Rezumatul unei zile pentru pagina Acasă
export function rezumatZi(date, dataZi, plan, acum, pre, prg) {
  const { data, cal, ani, sv } = date;
  const w = ziSapt(dataZi), f = iso(dataZi), mN = acum.getHours() * 60 + acum.getMinutes();
  const id = anPentru(f, cal, ani);
  const valid = (r) => (!r.de_la || f >= r.de_la) && (!r.pana_la || f <= r.pana_la); // orele preluate în norma proprie pe perioada unui concediu pentru creșterea copilului
  const ore = data.filter((r) => r.an_id === id && valid(r));
  const claseMele = new Set(ore.map((r) => r.clasa));
  const info = infoZi(dataZi, cal, claseMele);
  const prac = new Set(info.practica.map((x) => x.clasa));
  let lista = [];
  // absența proprie din pontaj / concediu lung (altele decât învoirile la câteva ore, care vin din plan)
  const prgZi = info.suspendat ? [] : (prg || []).filter((x) => x.data === f);
  const motive = [...new Set(prgZi.filter((x) => x.tip === "absent").map((x) => x.motiv))];
  const absentMotiv = motive.length ? motive.map(motivAbs).join(", ") : "";
  const doarCcc = motive.length > 0 && motive.every((m) => m === "CCC"); // titularul în concediu pentru creșterea copilului: orele nu mai sunt ale lui
  if (!info.suspendat && w <= 4) {
    const cheie = (o, c) => o + "|" + c;
    // orele mele acoperite efectiv prin pontaj / concediu lung (comparația cu refuzul se face după persoană, nu după nume)
    const acop = new Map(prgZi.filter((x) => x.tip === "acoperita").map((x) => [cheie(x.ora, x.clasa), { nume: x.inlocuitor_nume, persoana: x.inlocuitor_persoana || null }]));
    const vazute = new Set();
    // baza proprie: rânduri noi (nu se modifică `date.data`), fără rânduri identice
    const baza = (doarCcc ? [] : ore).filter((r) => r.zi === w + 1).filter((r) => { const k = cheie(r.ora, r.clasa); if (vazute.has(k)) return false; vazute.add(k); return true; }).map((r) => {
      const p = plan.find((x) => x.eu_absent && x.ora === r.ora && x.clasa === r.clasa), c = acop.get(cheie(r.ora, r.clasa));
      let pl = p;
      // aceeași regulă ca în „Azi în școală”: dacă planul are refuz (sau nimic) și pontajul desemnează efectiv pe altcineva, contează desemnarea efectivă; aceeași persoană sau persoană necunoscută (fără id) rămâne „refuzat / de verificat”
      if (c && (!p || p.mod === "neacoperita" || (p.mod === "inlocuitor" && p.acceptare === "refuzat" && !!(c.persoana && p.inlocuitor_persoana && p.inlocuitor_persoana !== c.persoana)))) pl = { ...(p || {}), mod: "inlocuitor", inlocuitor: c.nume, inlocuitor_persoana: c.persoana, acceptare: "efectiv" };
      if (absentMotiv) pl = { ...(pl || { mod: "absent" }), motiv: absentMotiv };
      return pl ? { ...r, plan: pl } : { ...r };
    });
    const dePlan = new Set(plan.filter((x) => x.eu_inlocuitor && x.mod === "inlocuitor").map((x) => cheie(x.ora, x.clasa))); // aceeași oră din plan și din pontaj se numără o dată
    const activeBaza = new Set(baza.filter((r) => !r.plan).map((r) => cheie(r.ora, r.clasa))); // aceeași clasă și oră ca ora proprie: clase reunite sau duplicat, nu o obligație în plus
    const grup = new Map();
    plan.filter((x) => x.eu_inlocuitor && x.mod === "inlocuitor").forEach((x) => { const k = cheie(x.ora, x.clasa); if (!grup.has(k)) grup.set(k, []); grup.get(k).push(x); });
    const supPlan = [...grup.values()].map((g) => {
      const x = g[0], refuz = g.some((y) => y.acceptare === "refuzat"), mixt = refuz && g.some((y) => y.acceptare !== "refuzat"), asteapta = g.some((y) => y.acceptare === "in_asteptare");
      const baz = { an_id: id, zi: w + 1, ora: x.ora, clasa: x.clasa, sup: true, text: "Suplinire · în locul lui " + [...new Set(g.map((y) => y.absent))].join(", ") };
      return refuz ? { ...baz, plan: { mod: "sup_refuzata", mixt } } : { ...baz, text: baz.text + (asteapta ? " · încă neacceptată" : "") };
    });
    const supPontaj = [...new Map(prgZi.filter((x) => x.tip === "inlocuiesc" && !dePlan.has(cheie(x.ora, x.clasa))).map((x) => [cheie(x.ora, x.clasa), x])).values()]
      .map((x) => ({ an_id: id, zi: w + 1, ora: x.ora, clasa: x.clasa, text: "Suplinire · în locul lui " + x.absent_nume, sup: true }));
    // coordonatorul de practică face practica cu clasa toată ziua (aceeași regulă ca în „Azi în școală”): nu poate acoperi suplinirea, o ia „de verificat”; simpla practică a unei clase proprii nu schimbă nimic
    const coordonator = info.practica.some((x) => x.al_meu);
    const sup = (absentMotiv ? [] : [...supPlan, ...supPontaj].filter((x) => !activeBaza.has(cheie(x.ora, x.clasa)))).map((x) => coordonator && !x.plan ? { ...x, plan: { mod: "sup_coordonator" } } : x);
    lista = [...baza, ...sup].sort((x, y) => x.ora - y.ora || String(x.clasa).localeCompare(String(y.clasa), "ro"));
    // două ore diferite în același timp, doar între obligațiile active (aceeași clasă = clase reunite; practica și orele cu plan nu intră)
    const activa = (r) => !r.plan && !prac.has(r.clasa);
    lista.forEach((x) => { if (activa(x) && lista.some((y) => y !== x && activa(y) && y.ora === x.ora && y.clasa !== x.clasa)) x.suprapus = true; });
  }
  const active = lista.filter((r) => !prac.has(r.clasa) && !r.plan);
  // serviciul preluat (din „serviciu_preluat_propriu”): al meu preluat de altcineva ies din „svR” și merg în „svX”; serviciul altora preluat de mine intră în „svR”
  const svBaza = info.suspendat ? [] : (sv || []).filter((x) => x.zi === w + 1);
  const preZi = info.suspendat ? [] : (pre || []).filter((x) => x.data === f);
  const cheieSv = (x) => [x.zona, x.sediu, x.corp, x.pauza || "", x.schimb || ""].join("|");
  const absente = preZi.filter((x) => x.eu_absent), cheiAbs = new Set(absente.map(cheieSv));
  // preluarea serviciului nu se prezintă ca sigură dacă cel care preia a refuzat suplinirea orei corespunzătoare (după regula din „Azi în școală”)
  const oreRefuz = new Set(plan.filter((x) => x.eu_inlocuitor && x.mod === "inlocuitor" && x.acceptare === "refuzat").map((x) => x.ora));
  const refuzPreia = (x) => (x.pauza ? oreRefuz.has(x.pauza) : oreRefuz.size > 0);
  const refuzDeAlt = (x) => x.preia_nume && plan.some((p) => p.eu_absent && p.mod === "inlocuitor" && p.acceptare === "refuzat" && p.inlocuitor_persoana && x.preia_persoana && p.inlocuitor_persoana === x.preia_persoana && (!x.pauza || p.ora === x.pauza));
  // absent toată ziua (pontaj / concediu): tot serviciul propriu nepreluat rămâne marcat „nu este preluat de nimeni”, iar serviciu de preluat nu primește
  const svX = [...absente.map((x) => ({ ...x, nota: x.preia_nume ? (refuzDeAlt(x) ? x.preia_nume + " a refuzat suplinirea · de verificat" : "preluat de " + x.preia_nume) : "nu este preluat de nimeni" })), ...(absentMotiv ? svBaza.filter((x) => !cheiAbs.has(cheieSv(x))).map((x) => ({ ...x, nota: "nu este preluat de nimeni" })) : [])];
  const svR = absentMotiv ? [] : [...svBaza.filter((x) => !cheiAbs.has(cheieSv(x))), ...preZi.filter((x) => x.eu_preia).map((x) => ({ ...x, zi: w + 1, nota: "în locul lui " + x.de_nume + (refuzPreia(x) ? " · ai refuzat suplinirea · de verificat" : "") }))];
  const cur = active.find((r) => mN >= stOra(r.ora) && mN < stOra(r.ora) + 50);
  const urm = cur ? null : active.find((r) => stOra(r.ora) > mN);
  return { id, ore, info, lista, active, prac, cur, urm, mN, absentMotiv, svR, svP: svPauze(svR), svS: svSchimburi(svR), svXP: svPauze(svX).map((g) => ({ ...g, x: true })), svXS: svSchimburi(svX).map((g) => ({ ...g, x: true })) };
}

// ---------- Ajutoare pentru modulul „Orarul meu” ----------
export const adauga = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const luniDe = (d) => adauga(d, -ziSapt(d));
export const luSapt = (d) => (ziSapt(d) > 4 ? adauga(d, 7 - ziSapt(d)) : luniDe(d)); // în weekend se arată săptămâna următoare
export const oraS = (n) => n + (n === 1 ? " oră" : " ore");
export const durata = (m) => { const o = Math.floor(m / 60), r = m % 60; return o ? o + (o === 1 ? " oră" : " ore") + (r ? " și " + r + " min" : "") : r + " min"; };
export const intervalPauza = (k) => hm(stPauza(k)) + "–" + hm(stPauza(k) + 10);
export const textSv = (g) => "Serviciu pe școală" + (g.locuri.length ? " · " + g.locuri.join(", ") : "") + (g.note.length ? " (" + g.note.join("; ") + ")" : "");
export const textSvX = (g) => "Serviciu pe școală" + (g.locuri.length ? " · " + g.locuri.join(", ") : "") + (g.note.length ? " · " + g.note.join("; ") : "");
export { anPentru, svPauze, svSchimburi, locSv };
