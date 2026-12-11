// Cereri de învoire, partea profesorului: cererile mele (cu detalii, istoric, retragere, ștergere)
// și cererile de suplinire primite de la colegi. Formularul de cerere nouă, panoul conducerii și tipărirea
// sunt în pagina „cereriform” (motorul mutat din versiunea veche, vezi vechi-gazda.js).
import { db, h, umple, stare, poate, dinIso, fmtData, ZILE, actualizeazaNotificari } from "../core.js?v=20261209zb";
import { capPagina, svgIcon, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209zb";

const ST = { in_asteptare: ["În așteptare", "att"], aprobata: ["Aprobată", "ok"], respinsa: ["Respinsă", "rau"], anulata: ["Retrasă", "nul"] };
const ACC = { in_asteptare: ["așteaptă răspunsul", "att"], acceptat: ["a acceptat", "ok"], refuzat: ["a refuzat", "rau"] };
const ETIP = { CM: "Concediu medical", CO: "Concediu de odihnă", S: "Interes de serviciu" }; // învoirea obișnuită nu are etichetă
const ACTIUNI = { creata: "Cerere trimisă", modificata: "Cerere modificată", anulata: "Cerere retrasă", aprobata: "Cerere aprobată", respinsa: "Cerere respinsă", stearsa: "Cerere ștearsă", retragere_ceruta: "Retragere cerută", retragere_aprobata: "Retragere aprobată", retragere_respinsa: "Retragere refuzată", stearsa_de_profesor: "Ștearsă de profesor" };
const FILTRE = [["toate", "Toate"], ["in_asteptare", "În așteptare"], ["aprobata", "Aprobate"], ["respinsa", "Respinse"], ["anulata", "Retrase"]];

const hm = (min) => String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
const intervalOra = (o) => { const st = 480 + (o - 1) * 60; return hm(st) + "–" + hm(st + 50); }; // ora 1 = 8:00; 50 de minute + pauză de 10
const perioada = (c) => (c.de_la === c.pana_la ? fmtData(c.de_la) : fmtData(c.de_la) + " – " + fmtData(c.pana_la));
const dataOra = (t) => {
  if (!t) return "—";
  const p = {};
  new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute;
};
const fOra = (k) => { const p = k.split("|"); return ZILE[dinIso(p[0]).getDay()] + " " + fmtData(p[0]) + " · ora " + p[1] + " (" + intervalOra(Number(p[1])) + ") · " + p.slice(2).join("|"); };
const sortareNoi = (l) => l.slice().sort((a, b) => (a.creat_la < b.creat_la ? 1 : a.creat_la > b.creat_la ? -1 : 0));
const pl = (n, unu, mai) => n + " " + (n === 1 ? unu : mai);

// Zilele lucrătoare (luni–vineri) acoperite de cerere
function zileCerere(c) {
  if (c.ore_alese && c.ore_alese.length && /^\d{4}-/.test(c.ore_alese[0])) return new Set(c.ore_alese.map((k) => k.split("|")[0])).size;
  let n = 0;
  for (let d = dinIso(c.de_la); d <= dinIso(c.pana_la); d.setDate(d.getDate() + 1)) if (d.getDay() >= 1 && d.getDay() <= 5) n++;
  return n;
}
// Începutul primei ore a cererii: până atunci profesorul retrage direct, după aceea retragerea cere acordul conducerii
function inceputCerere(c) {
  let t = null;
  (c.ore_alese || []).filter((x) => /^\d{4}-\d{2}-\d{2}\|\d{1,2}\|/.test(x)).forEach((x) => {
    const p = x.split("|"), d = dinIso(p[0]); d.setHours(7 + Number(p[1]), 0, 0, 0);
    if (t === null || d < t) t = d;
  });
  if (t === null) { t = dinIso(c.de_la); t.setHours(8, 0, 0, 0); }
  return t;
}
const inceputa = (c) => new Date() >= inceputCerere(c);
const anuntaRetragere = (id) => { try { db.functions.invoke("serviciu-notificari", { body: { actiune: "retrase", cerere_id: id } }).catch(() => {}); } catch (_) { /* înlocuitorii văd schimbarea în orar */ } };
const deschideFormular = () => { location.hash = "#/m/cereriform"; };

const pastila = (text, tip) => h("span", { class: "cr-st " + (tip || "nul"), text });
const stCerere = (st) => ST[st] || [st, "nul"];

function listaOre(ore) {
  return h("details", { class: "cr-ore" }, h("summary", { text: pl(ore.length, "oră", "ore") }),
    h("div", { class: "cr-ore-l" }, [...ore].sort().map((k) => h("div", { text: /^\d{4}-/.test(k) ? fOra(k) : k }))));
}
function optiuniClasa(o, faraNota) {
  return h("div", { class: "cr-ore-l cr-opt" },
    faraNota ? null : h("p", { class: "cr-nota", text: "Include ore în care clasa vine mai târziu sau pleacă acasă: cererea este aprobată doar de director." }),
    Object.keys(o).sort().map((k) => { const v = o[k]; return h("div", { text: fOra(k) + " → " + (v.tip === "vine" ? "clasa vine de la ora " : "clasa pleacă acasă de la ora ") + intervalOra(v.ora).split("–")[0] }); }));
}
// După decizie, un înlocuitor care nu a răspuns nu mai „așteaptă”: cererea a mers mai departe fără el
const stareInlocuitor = (st, stareCerere) => (st === "in_asteptare" && stareCerere !== "in_asteptare" ? ["nu a răspuns", "nul"] : ACC[st] || [st, "nul"]);
function inlocuitori(c, lista) {
  const prop = c.propuneri || {}, dupaId = new Map((lista || []).map((x) => [x.angajat_id, x]));
  const chei = Object.keys(prop).filter((k) => dupaId.has(prop[k])).sort();
  if (chei.length) return chei.map((k) => { const x = dupaId.get(prop[k]), s = stareInlocuitor(x.stare, c.stare); return h("div", { class: "cr-acc" }, h("span", { text: fOra(k) + " → " + x.nume }), pastila(s[0], s[1])); });
  return (lista || []).map((x) => { const s = stareInlocuitor(x.stare, c.stare); return h("div", { class: "cr-acc" }, h("span", { text: x.nume }), pastila(s[0], s[1])); });
}
function descIstoric(x) {
  const d = x.detalii || {};
  const per = (p) => (p.de_la === p.pana_la ? fmtData(p.de_la) : fmtData(p.de_la) + " – " + fmtData(p.pana_la)) + ", " + pl(p.ore, "oră", "ore");
  if (x.actiune === "modificata" && d.inainte && d.dupa) return "înainte: " + per(d.inainte) + " · după: " + per(d.dupa) + (d.inainte.motiv !== d.dupa.motiv ? " · motiv schimbat" : "");
  if (x.actiune === "creata" && d.de_la) return per(d);
  if (d.nota) return "nota: " + d.nota;
  if (x.actiune === "stearsa" && d.angajat) return d.angajat + ", " + per(d);
  return "";
}

export async function randeaza(zona) {
  // Administratorii intră în Panoul conducerii (pagina „cereriform”); „Cererile mele” de acolo vine aici, cu semnul „cereriMele”
  if (poate("administrator")) {
    let mele = false; try { mele = sessionStorage.getItem("cereriMele") === "1"; sessionStorage.removeItem("cereriMele"); } catch (_) { /* fără memorare */ }
    if (!mele) { location.replace("#/m/cereriform"); return; }
  }
  const S = { cereri: [], numere: new Map(), acc: new Map(), pentruMine: [], areOrar: true, deDecis: 0, filtru: "toate", deschise: new Set() };
  const msg = mesaj("", "");
  const corp = h("div", { class: "cr-corp" });
  const poateDecide = poate("administrator", "director", "director_adjunct");
  const actiuni = [h("button", { class: "btn", type: "button", onclick: () => deschideFormular() }, svgIcon("plus", 18), "Cerere nouă")];
  umple(zona, capPagina("Cereri de învoire", "Cere o învoire și vezi răspunsul", actiuni), msg, corp);
  umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));

  db.rpc("cereri_decizie_vazuta").then(() => actualizeazaNotificari()); // deciziile pe cererile mele devin „văzute” la intrarea în modul

  async function incarca() {
    const [c, o, nr, ac, pm, dd] = await Promise.all([
      db.from("cereri_invoire").select("id, an_id, de_la, pana_la, ore_alese, motiv, inlocuitor_propus, propuneri, optiuni_clasa, stare, nota_decizie, decis_la, creat_la, tip, retragere_ceruta_la, retragere_motiv, retragere_nota").eq("cerut_de", stare.id).is("stearsa_de_profesor_la", null).order("creat_la", { ascending: false }).limit(100),
      db.rpc("orar_propriu_disc"), db.rpc("cereri_numere"), db.rpc("acceptari_cereri_mele"), db.rpc("cereri_pentru_mine"),
      poateDecide ? db.rpc("cereri_de_decis_v2") : Promise.resolve({ data: [] })
    ]);
    if (c.error) throw c.error;
    S.cereri = c.data || [];
    S.areOrar = !o.error && Array.isArray(o.data) && o.data.length > 0;
    S.numere = new Map((nr.error ? [] : nr.data || []).map((x) => [x.cerere_id, x]));
    S.acc = new Map();
    (ac.error ? [] : ac.data || []).forEach((x) => { if (!S.acc.has(x.cerere_id)) S.acc.set(x.cerere_id, []); S.acc.get(x.cerere_id).push(x); });
    S.pentruMine = pm.error ? [] : pm.data || [];
    S.deDecis = dd.error || !Array.isArray(dd.data) ? 0 : dd.data.length;
  }
  async function reincarca(text, ok) {
    try { await incarca(); } catch (_) { /* rămâne lista veche */ }
    arataMesaj(msg, text, ok ? "ok" : "");
    deseneaza(); actualizeazaNotificari();
  }

  // ---------- Cereri de suplinire pentru mine ----------
  function sectiuneSuplinire() {
    if (!S.pentruMine.length) return null;
    return h("section", { class: "cr-sect" }, h("h2", { text: "Cereri de suplinire pentru tine" }),
      sortareNoi(S.pentruMine.map((x) => ({ ...x, creat_la: x.creat_la || x.de_la }))).map((c) => {
        const deRaspuns = c.stare_cerere === "in_asteptare" && c.stare_mea === "in_asteptare";
        const sc = stCerere(c.stare_cerere);
        const card = h("div", { class: "card cr-sup" + (deRaspuns ? " de-raspuns" : "") },
          h("div", { class: "cr-cap" }, h("b", { text: c.solicitant }), pastila("Cerere " + sc[0].toLowerCase(), sc[1])),
          h("p", { class: "cr-det", text: perioada(c) + " · motiv: " + c.motiv }),
          listaOre(c.ore || []),
          h("p", { class: "cr-det", text: "Răspunsul tău: " + (c.stare_mea === "in_asteptare" ? "încă nu ai răspuns" : c.stare_mea === "acceptat" ? "ai acceptat" : "ai refuzat") }));
        if (c.stare_cerere === "in_asteptare") {
          const raspunde = async (accepta, btn) => {
            btn.disabled = true;
            const { error } = await db.rpc("cerere_invoire_raspunde", { p_id: c.cerere_id, p_accepta: accepta });
            if (error) { await reincarca(error.message || "Răspunsul nu a putut fi trimis."); return; }
            await reincarca(accepta ? "Ai acceptat suplinirea." : "Ai refuzat suplinirea.", true);
          };
          const ba = h("button", { class: "btn mic", type: "button", text: "Accept suplinirea", disabled: c.stare_mea === "acceptat", onclick: (ev) => raspunde(true, ev.currentTarget) });
          const br = h("button", { class: "btn sec mic", type: "button", text: "Refuz suplinirea", disabled: c.stare_mea === "refuzat", onclick: (ev) => raspunde(false, ev.currentTarget) });
          card.append(h("div", { class: "rand-btn" }, ba, br));
        }
        return card;
      }));
  }

  // ---------- Ferestre: retragere cu motiv ----------
  function cereRetragerea(c, directa, aprobata) {
    const nt = h("textarea", { rows: 3, maxLength: 500, placeholder: "Motivul retragerii (obligatoriu)" });
    const er = mesaj("", "");
    const trimite = h("button", { class: "btn", type: "button", text: "Trimite cererea de retragere", onclick: async (ev) => {
      if (nt.value.trim().length < 3) return arataMesaj(er, "Scrie motivul retragerii.");
      ev.currentTarget.disabled = true;
      await retrage(c, nt.value.trim(), aprobata, er, ev.currentTarget);
    } });
    fereastra("Cere retragerea cererii", h("div", null, h("p", { class: "mic", text: "Cererea a început deja, deci retragerea o soluționează directorul sau administratorul." }), er, camp("Motivul retragerii", nt),
      h("div", { class: "rand-btn" }, trimite, h("button", { class: "btn neutru", type: "button", text: "Renunț", onclick: inchideFereastra }))));
  }
  async function retrage(c, motiv, aprobata, er, btn) {
    const { data: rez, error } = await db.rpc("cerere_invoire_retrage", { p_id: c.id, p_motiv: motiv || null });
    if (error) { if (btn) btn.disabled = false; if (er) arataMesaj(er, error.message || "Cererea nu a putut fi retrasă."); else arataMesaj(msg, error.message || "Cererea nu a putut fi retrasă."); return; }
    inchideFereastra();
    if (rez === "retrasa" && aprobata) anuntaRetragere(c.id); // înlocuitorii care primiseră anunțul află că nu mai preiau nimic
    await reincarca(rez === "ceruta" ? "Cererea de retragere a fost trimisă. O soluționează directorul sau administratorul." : "Cererea a fost retrasă.", true);
  }

  // ---------- Cartea unei cereri (detalii desfăcute) ----------
  function detalii(c) {
    const aprobata = c.stare === "aprobata", activa = c.stare === "in_asteptare" || aprobata;
    const nZile = zileCerere(c);
    const d = h("div", { class: "cr-detalii" },
      h("p", { class: "cr-motiv", text: c.motiv }),
      h("p", { class: "cr-det", text: (c.ore_alese ? pl(c.ore_alese.length, "oră aleasă", "ore alese") : "Toate orele") + (ETIP[c.tip] ? " · " + ETIP[c.tip] : "") }),
      c.ore_alese && c.ore_alese.length ? listaOre(c.ore_alese) : null,
      c.optiuni_clasa ? optiuniClasa(c.optiuni_clasa, c.stare !== "in_asteptare") : null,
      inlocuitori(c, S.acc.get(c.id)),
      c.nota_decizie ? h("p", { class: "cr-nota", text: "Răspuns: " + c.nota_decizie }) : null,
      h("p", { class: "cr-det", text: "Trimisă la " + dataOra(c.creat_la) + " · " + pl(nZile, "zi", "zile") }));
    if (c.retragere_ceruta_la) d.append(h("p", { class: "cr-nota", text: "Ai cerut retragerea cererii (" + dataOra(c.retragere_ceruta_la) + "). Directorul sau administratorul o va soluționa." }));
    else if (aprobata && c.retragere_nota) d.append(h("p", { class: "cr-nota", text: "Retragerea nu a fost aprobată: " + c.retragere_nota }));

    const bara = h("div", { class: "rand-btn" });
    bara.append(h("button", { class: "btn sec mic", type: "button", text: "Modifică sau tipărește", onclick: () => deschideFormular() }));
    if (activa && !c.retragere_ceruta_la) {
      const directa = !aprobata || !inceputa(c);
      bara.append(h("button", { class: "btn sec mic", type: "button", text: directa ? "Retrage cererea" : "Cere retragerea cererii", onclick: async () => {
        if (!directa) return cereRetragerea(c, directa, aprobata);
        const da = await confirma("Retragi cererea?", aprobata ? "Cererea este aprobată. Retragerea o scoate din pontaj și din „Azi în școală”, iar înlocuitorii vor fi anunțați." : "Cererea va fi retrasă.", "Retrag cererea");
        if (da) await retrage(c, null, aprobata);
      } }));
    }
    // Ștergerea ascunde cererea din lista ta; conducerea o vede în continuare, marcată „ștearsă de profesor”
    if (c.stare === "anulata" || c.stare === "respinsa" || c.stare === "in_asteptare" || (aprobata && !inceputa(c))) {
      bara.append(h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: async (ev) => {
        const da = await confirma("Ștergi cererea?", "Va dispărea din lista ta, dar administratorul va vedea că a fost ștearsă de tine." + (activa ? " Întâi va fi retrasă" + (aprobata ? " (iese din pontaj și din „Azi în școală”, iar înlocuitorii sunt anunțați)." : ".") : ""), "Șterge cererea", true);
        if (!da) return;
        const { error } = await db.rpc("cerere_invoire_sterge_a_mea", { p_id: c.id });
        if (error) { arataMesaj(msg, error.message || "Cererea nu a putut fi ștearsă."); return; }
        if (aprobata) anuntaRetragere(c.id);
        await reincarca("Cererea a fost ștearsă.", true);
      } }));
    }
    d.append(bara);

    const ist = h("div", { class: "cr-istoric" }, h("p", { class: "cr-det", text: "Se încarcă istoricul…" }));
    d.append(ist);
    db.rpc("istoric_cerere", { p_id: c.id }).then(({ data, error }) => {
      umple(ist, h("b", { text: "Istoric" }));
      if (error || !Array.isArray(data) || !data.length) { ist.append(h("p", { class: "cr-det", text: error ? "Istoricul nu a putut fi încărcat." : "Nu există înregistrări." })); return; }
      data.forEach((x) => ist.append(h("div", { class: "cr-ist-rand" }, h("span", { class: "cr-ist-la", text: dataOra(x.la) }), h("span", { text: (ACTIUNI[x.actiune] || x.actiune) + (x.de_catre ? " · " + x.de_catre : "") + (descIstoric(x) ? " — " + descIstoric(x) : "") }))));
    });
    return d;
  }

  function rand(c, nr) {
    const x = S.numere.get(c.id), sc = stCerere(c.stare), deschis = S.deschise.has(c.id);
    const cap = h("button", { class: "cr-rand", type: "button", "aria-expanded": String(deschis) },
      h("span", { class: "cr-rand-nr", text: nr + "." }),
      h("span", { class: "cr-rand-t" },
        h("b", { text: perioada(c) }),
        h("small", { text: x ? "Nr. " + x.nr + " din " + fmtData(x.data_inreg) + (x.anulat ? " (anulat)" : "") : "fără număr de înregistrare" })),
      pastila(sc[0], sc[1]),
      h("span", { class: "cr-sag", "aria-hidden": "true" }, svgIcon("dreapta", 18)));
    const el = h("div", { class: "card cr-card" + (deschis ? " deschis" : "") }, cap);
    if (deschis) el.append(detalii(c));
    cap.addEventListener("click", () => {
      if (S.deschise.has(c.id)) { S.deschise.delete(c.id); el.classList.remove("deschis"); cap.setAttribute("aria-expanded", "false"); const d = el.querySelector(".cr-detalii"); if (d) d.remove(); }
      else { S.deschise.add(c.id); el.classList.add("deschis"); cap.setAttribute("aria-expanded", "true"); el.append(detalii(c)); }
    });
    return el;
  }

  function deseneaza() {
    const sect = sectiuneSuplinire();
    const nr = (k) => (k === "toate" ? S.cereri.length : S.cereri.filter((c) => c.stare === k).length);
    const filtre = h("div", { class: "segment cr-filtre", role: "group", "aria-label": "Filtrează cererile" },
      FILTRE.map(([k, et]) => h("button", { type: "button", "aria-pressed": String(S.filtru === k), onclick: () => { S.filtru = k; deseneaza(); } }, et, nr(k) ? h("span", { class: "cr-nr", text: String(nr(k)) }) : null)));
    const ordonate = sortareNoi(S.cereri), total = ordonate.length;
    const vizibile = ordonate.map((c, i) => [c, total - i]).filter(([c]) => S.filtru === "toate" || c.stare === S.filtru);
    umple(corp,
      poateDecide ? h("div", { class: "card cr-conducere" },
        h("div", null, h("b", { text: "Panoul conducerii" }), h("p", { class: "mic", text: S.deDecis ? pl(S.deDecis, "cerere așteaptă decizia ta.", "cereri așteaptă decizia ta.") : "Aprobări, liste pe profesori și statistici pe toată școala." }),
          null),
        h("button", { class: "btn sec mic", type: "button", text: "Deschide panoul", onclick: () => deschideFormular() })) : null,
      sect,
      !S.areOrar ? h("div", { class: "mesaj info", text: "Contul tău nu este legat încă de numele tău din lista de angajați sau nu ai orar. Cere administratorului să îl lege, ca să poți trimite cereri." }) : null,
      h("section", { class: "cr-sect" }, h("h2", { text: "Cererile mele" }), S.cereri.length ? filtre : null,
        !S.cereri.length ? h("div", { class: "card an-gol" }, svgIcon("cerere", 30), h("p", { text: "Nu ai trimis nicio cerere." }))
          : !vizibile.length ? h("p", { class: "mic", text: "Nicio cerere în această categorie." })
          : h("div", { class: "cr-lista" }, vizibile.map(([c, n]) => rand(c, n)))));
  }

  try { await incarca(); } catch (_) { umple(corp); arataMesaj(msg, "Cererile nu au putut fi încărcate. Încearcă din nou."); return; }
  deseneaza();
}
