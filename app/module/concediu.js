// Concediu de odihnă: programarea zilelor (doar în vacanțele școlare), aprobarea și dreptul de zile pe angajat.
// Zilele aprobate intră automat ca CO în foaia de Pontaj, doar în lunile încă deschise.
import { db, h, umple, poate, stare, fmtData, LUNI, ZILE, cap1 } from "../core.js?v=20261225g";
import { capPagina, camp, mesaj, arataMesaj, confirma } from "../ui.js?v=20261225g";

const STARI = { in_asteptare: "În așteptare", aprobata: "Aprobată", respinsa: "Respinsă" };
const eroare = (e, implicit) => (e && e.message && e.message.length < 220 ? e.message : implicit);
const ziScurta = (z) => { const d = new Date(z + "T00:00:00"); return ZILE[d.getDay()].slice(0, 2) + " " + z.slice(8, 10); };

// zile consecutive (în lista zilelor posibile) → „28/12/2026 – 31/12/2026”
// pastile colorate pentru cifrele importante
const pastile = (...l) => l.map(([clasa, et, val]) => h("span", { class: "co-pastila " + clasa }, h("small", { text: et }), h("b", { text: String(val) })));

function intervale(zile, posibile) {
  const poz = new Map(posibile.map((z, i) => [z, i]));
  const s = zile.slice().sort();
  const out = [];
  let a = null, b = null;
  for (const z of s) {
    if (a && poz.get(z) === poz.get(b) + 1) b = z;
    else { if (a) out.push([a, b]); a = b = z; }
  }
  if (a) out.push([a, b]);
  return out.map(([x, y]) => (x === y ? fmtData(x) : fmtData(x) + " – " + fmtData(y)));
}

let LIBERE = {}; // zi (YYYY-MM-DD) -> motivul zilei libere (sărbătoare etc.)
export async function randeaza(zona) {
  try { const r = await db.rpc("co_zile_libere"); LIBERE = (r && r.data) || {}; } catch (e) { LIBERE = {}; }
  const gest = poate("administrator", "director", "director_adjunct", "secretariat");
  const file = [];
  if (stare.angajat) file.push({ cod: "mea", titlu: "Cererea mea" });
  if (gest) { file.push({ cod: "adm", titlu: "Administrare" }); file.push({ cod: "luni", titlu: "Pe luni" }); }
  const corp = h("div");
  const butoane = h("div", { class: "rand-btn", role: "tablist", style: "margin-bottom:12px;flex-wrap:wrap" });
  umple(zona, capPagina("Concediu de odihnă", "Programarea zilelor de concediu, doar în vacanțele școlare", []), file.length > 1 ? butoane : null, corp);
  if (!file.length) { umple(corp, mesaj("Contul tău nu este legat de numele tău din lista de angajați. Cere-i administratorului să te lege.")); return; }
  const afiseaza = async (cod) => {
    [...butoane.children].forEach((b) => { const on = b.dataset.cod === cod; b.className = "btn" + (on ? "" : " neutru"); b.setAttribute("aria-selected", on ? "true" : "false"); });
    corp.replaceChildren();
    if (cod === "mea") await fataMea(corp); else if (cod === "luni") await fataLuni(corp); else await fataAdm(corp);
  };
  file.forEach((f) => butoane.append(h("button", { type: "button", role: "tab", "data-cod": f.cod, text: f.titlu, onclick: () => afiseaza(f.cod) })));
  await afiseaza(file[0].cod);
}

// Calendarul pe vacanțe (săptămâni pe rânduri). Folosit de profesor și de administrare.
// o: { posibile, vacante, inchise:Set("YYYY-MM"), blocate:(z)=>bool, alese:Set, limita:()=>number|null, aviz:(text)=>void, schimbat:()=>void }
function vacanteUI(o) {
  const { posibile, inchise, alese } = o;
  const pos = new Set(posibile);
  const dz = (z) => { const [y, mm, d] = z.split("-").map(Number); return Date.UTC(y, mm - 1, d); };
  const izi = (t) => new Date(t).toISOString().slice(0, 10);
  const lunaS = (z) => LUNI[Number(z.slice(5, 7)) - 1].slice(0, 3).toLowerCase();
  const stilVac = (v) => { const l = Number(v.de_la.slice(5, 7)); return l >= 10 && l <= 11 ? ["#ef6c00", "🍂"] : l === 12 || l === 1 ? ["#1565c0", "❄️"] : l === 2 ? ["#7b1fa2", "🎿"] : l === 4 || l === 5 ? ["#2e7d32", "🌷"] : ["#c62828", "☀️"]; };
  const etichetaVac = (v) => { const l = Number(v.de_la.slice(5, 7)); return l >= 10 && l <= 11 ? "Vacanța de toamnă" : l === 12 || l === 1 ? "Vacanța de iarnă" : l === 2 ? "Vacanța mobilă" : l === 4 || l === 5 ? "Vacanța de primăvară" : l >= 6 && l <= 9 ? "Vacanța de vară" : "Vacanță"; };
  const vacante = (o.vacante || []).filter((v) => posibile.some((z) => z >= v.de_la && z <= v.pana_la));
  const blocheaza = (z) => inchise.has(z.slice(0, 7)) || o.blocate(z);
  return vacante.map((v) => {
    const zileVac = posibile.filter((z) => z >= v.de_la && z <= v.pana_la);
    const libere = zileVac.filter((z) => !blocheaza(z));
    const toataInchisa = zileVac.every((z) => inchise.has(z.slice(0, 7)));
    const contorVac = h("span", { class: "co-contor-vac" });
    const butoaneZi = new Map();
    const actVac = () => { const n = zileVac.filter((z) => alese.has(z)).length; contorVac.textContent = n + " din " + zileVac.length + " zile alese"; luniAct.forEach((f) => f()); };
    const pune = (z) => { const b = butoaneZi.get(z); if (!b) return; const on = alese.has(z); const prog = !on && o.programata && o.programata(z); b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("co-prog", !!prog); const eticheta = inchise.has(z.slice(0, 7)) ? "închisă" : blocheaza(z) ? "în cerere" : prog ? "programată" : "";
      b.replaceChildren((on ? "✓ " : prog ? "● " : "") + String(Number(z.slice(8, 10))), eticheta ? h("small", { class: "co-et-zi", text: eticheta }) : "" ); };
    const alegeZi = (z, spun) => {
      spun = spun || o.aviz;
      if (o.preia && !alese.has(z) && o.preia(z)) return true;
      if (alese.has(z)) alese.delete(z);
      else { const lim = o.limita(); if (lim != null && alese.size >= lim) { spun(o.msgLimita ? o.msgLimita() : "Ai atins numărul de zile la care are dreptul."); return false; } alese.add(z); }
      o.aviz(""); spun(""); pune(z); actVac(); o.schimbat(); return true;
    };
    const luniAct = [];
    if (o.golesc) o.golesc.push(() => { zileVac.filter((z) => !blocheaza(z)).forEach((z) => { alese.delete(z); pune(z); }); actVac(); });
    const aleg = (lista) => { for (const z of lista) { if (!alese.has(z) && !alegeZi(z)) break; } };
    const sterg = (lista) => { lista.forEach((z) => { alese.delete(z); pune(z); }); actVac(); o.schimbat(); };
    const luniVac = [...new Set(zileVac.map((z) => z.slice(0, 7)))];
    // grila unei singure luni: săptămâni pe rânduri, doar zilele lunii respective
    const grilaLuna = (lk, spune) => {
      const legenda = new Set(); const libere = [];
      const grila = h("div", { class: "co-grila" }, h("span", { class: "co-et" }), ...["Lu", "Ma", "Mi", "Jo", "Vi"].map((t) => h("span", { class: "co-cap", text: t })));
      const inLuna = (z) => z.startsWith(lk) && z >= v.de_la && z <= v.pana_la;
      const t0 = dz(v.de_la) - ((new Date(dz(v.de_la)).getUTCDay() + 6) % 7) * 864e5;
      for (let t = t0; t <= dz(v.pana_la); t += 7 * 864e5) {
        const zile = [0, 1, 2, 3, 4].map((i) => izi(t + i * 864e5));
        const deLuna = zile.filter(inLuna);
        if (!deLuna.length) continue;
        const f = deLuna[0], l = deLuna[deLuna.length - 1];
        grila.append(h("span", { class: "co-et", text: Number(f.slice(8, 10)) + " – " + Number(l.slice(8, 10)) + " " + lunaS(f) }));
        zile.forEach((z) => {
          if (!inLuna(z)) { grila.append(h("span", { class: "co-gol" })); return; }
          if (!pos.has(z)) {
            legenda.add("nel");
            const zNume = LIBERE[z];
            if (zNume) libere.push(Number(z.slice(8, 10)) + " " + lunaS(z) + " – " + zNume);
            const motivNel = "Ziua " + Number(z.slice(8, 10)) + " " + lunaS(z) + " nu se poate alege: " + (zNume ? "zi liberă (" + zNume + ")." : "este zi liberă sau în afara anului școlar.") + " CE POȚI FACE: nimic, în această zi nu se lucrează oricum și nu se scade din concediu.";
            const nel = h("span", { class: "co-gol nel", title: motivNel }, h("span", { text: Number(z.slice(8, 10)) }), h("small", { class: "co-et-zi", text: zNume || "liberă" }));
            nel.addEventListener("click", () => spune(motivNel));
            grila.append(nel); return;
          }
          const blocata = blocheaza(z);
          const motivBloc = inchise.has(z.slice(0, 7)) ? "Ziua " + Number(z.slice(8, 10)) + " " + lunaS(z) + " nu se poate alege: luna este închisă în Pontaj. CE POȚI FACE: " + (o.solutieInchisa || "o zi dintr-o lună închisă se schimbă doar cu acordul directorului. Cere-i administratorului o „Modificare într-o lună închisă”.")
            : "Ziua " + Number(z.slice(8, 10)) + " " + lunaS(z) + " nu se poate alege: este deja într-o cerere.";
          if (blocata) legenda.add(inchise.has(z.slice(0, 7)) ? "inch" : "cer");
          if (!blocata && o.programata && o.programata(z)) legenda.add("prog");
          const b = h("button", { type: "button", class: "co-zi" + (blocata ? " co-blocat" : ""), "aria-disabled": blocata ? "true" : "false", title: blocata ? motivBloc : o.programata && o.programata(z) ? "Zi deja programată. Apasă ca s-o scoți din cerere." : "" });
          butoaneZi.set(z, b); pune(z);
          b.addEventListener("click", () => { if (blocata) spune(motivBloc); else alegeZi(z, spune); });
          grila.append(b);
        });
      }
      return [grila, legenda, libere];
    };
    const blocuriLuni = luniVac.map((lk) => {
      const zl = zileVac.filter((z) => z.startsWith(lk));
      const lib = zl.filter((z) => !blocheaza(z));
      const numeLuna = cap1(LUNI[Number(lk.slice(5, 7)) - 1]) + " " + lk.slice(0, 4);
      const cnt = h("span", { class: "co-contor-vac" });
      const act = () => { cnt.textContent = zl.filter((z) => alese.has(z)).length + " din " + zl.length; };
      luniAct.push(act);
      const inch = inchise.has(lk);
      const notaMotiv = h("p", { class: "co-motiv", role: "status", hidden: true });
      const spune = (t) => { notaMotiv.textContent = t || ""; notaMotiv.hidden = !t; };
      const [grilaEl, legenda, libere] = grilaLuna(lk, spune);
      const TXT = { nel: libere.length ? "· zi liberă (" + libere.join("; ") + ")" : "· zi liberă", inch: "▨ lună închisă în Pontaj", cer: "▨ deja într-o cerere", prog: "● zi deja programată (apasă ca s-o scoți)" };
      const leg = legenda.size ? h("p", { class: "co-legenda", text: "Zile care nu se pot alege: " + ["nel", "inch", "cer"].filter((k) => legenda.has(k)).map((k) => TXT[k]).join(" · ") + (legenda.has("prog") ? " · " + TXT.prog : "") + ". Apasă pe ele ca să vezi motivul." }) : null;
      return h("div", { class: "co-bloc-luna" },
        h("div", { class: "co-luna" },
          h("b", { text: numeLuna }), cnt,
          inch ? h("span", { class: "mic", text: "închisă în Pontaj" }) : h("span", { class: "co-actiuni" },
            h("button", { type: "button", class: "co-mic", text: "Alege toată luna", disabled: !lib.length, onclick: () => aleg(lib) }),
            h("button", { type: "button", class: "co-mic", text: "Șterge luna", disabled: !lib.length, onclick: () => sterg(lib) }))),
        notaMotiv, grilaEl, leg);
    });
    actVac();
    const [culoare, pict] = stilVac(v);
    const antet = h("div", { class: "co-antet" }, h("div", { class: "co-titlu" }, h("span", { class: "co-pict", text: pict }), h("b", { text: etichetaVac(v) }), h("span", { class: "co-interval", text: fmtData(v.de_la) + " – " + fmtData(v.pana_la) }), toataInchisa ? h("span", { class: "co-inchis", text: "închisă în Pontaj" }) : null), contorVac);
    const butoaneVac = luniVac.length > 1 ? [h("div", { class: "co-actiuni" }, h("button", { type: "button", class: "co-mic", text: "Alege toată vacanța", disabled: !libere.length, onclick: () => aleg(libere) }), h("button", { type: "button", class: "co-mic", text: "Șterge toată vacanța", disabled: !libere.length, onclick: () => sterg(libere) }))] : [];
    return toataInchisa
      ? h("details", { class: "co-vac", style: "--vc:" + culoare }, h("summary", null, antet), h("div", { class: "co-luni" }, ...blocuriLuni))
      : h("div", { class: "co-vac", style: "--vc:" + culoare }, antet, ...butoaneVac, h("div", { class: "co-luni" }, ...blocuriLuni));
  });
}

// Buton „Debifează toate zilele” (golește alegerea curentă, fără să salveze nimic)
function butonDebifeaza(golesc, dupa) {
  return h("button", { type: "button", class: "co-mic co-gol-tot", text: "Debifează toate zilele", onclick: () => { golesc.forEach((f) => f()); dupa(); } });
}

// ---- profesorul: își alege zilele ----
async function fataMea(corp) {
  const { data: st, error } = await db.rpc("co_stare_mea");
  if (error || !st) { umple(corp, mesaj(eroare(error, "Datele nu au putut fi încărcate. Încearcă din nou."))); return; }
  const posibile = st.posibile || [];
  const inchise = new Set((st.inchise || []).map((l) => l.slice(0, 7)));
  const cereri = st.cereri || [];
  let editez = null; // cererea care se modifică (sau null = cerere nouă)
  const alese = new Set();
  const ocupate = new Map(); // zi -> cererea în care e deja
  cereri.forEach((c) => { if (c.stare === "in_asteptare" || c.stare === "aprobata") (c.zile || []).forEach((z) => ocupate.set(z, c.id)); });

  const sumar = h("div", { class: "card" });
  const calendar = h("div", { class: "card" });
  const lista = h("div", { class: "card" });
  const m = mesaj("", "");
  corp.append(sumar, calendar, lista);

  const deseneazaSumar = () => {
    const drept = st.drept, folosite = st.folosite;
    umple(sumar, h("div", { class: "cap" }, h("h2", { text: "Zilele tale de concediu" })),
      drept == null ? mesaj("Numărul tău de zile de concediu nu a fost stabilit încă. Cere-i administratorului sau secretariatului să-l treacă.")
        : h("div", { style: "margin:6px 0" }, ...pastile(["cuv", "Ai dreptul la", drept], ["plan", "Programate", folosite], ["ram", "Mai poți programa", Math.max(0, drept - folosite)])));
  };

  const deseneazaCalendar = () => {
    const rest = () => (st.drept == null ? 0 : st.drept - st.folosite + (editez ? (editez.zile || []).length : 0));
    const nr = h("p", { class: "co-contor" });
    const actNr = () => { const r = rest(); nr.replaceChildren(h("b", { text: String(alese.size) }), " zile alese" + (st.drept != null ? " · mai poți alege " : ""), st.drept != null ? h("b", { text: String(Math.max(0, r - alese.size)) }) : ""); };
    const golesc = [];
    const cerereZi = (z) => cereri.find((c) => (c.stare === "in_asteptare" || c.stare === "aprobata") && (c.zile || []).includes(z));
    const blocuri = vacanteUI({ posibile, vacante: st.vacante, inchise, alese, golesc, limita: () => (st.drept == null ? 0 : rest()),
      msgLimita: () => st.drept == null ? "Nu poți alege zile: numărul tău de zile de concediu nu este stabilit. CE POȚI FACE: cere-i administratorului sau secretariatului să-l treacă."
        : "Ai ajuns la numărul de zile la care ai dreptul (" + st.drept + "). CE POȚI FACE: scoate întâi o zi (apasă pe o zi bifată ✓ sau pe una programată ●), apoi alege ziua dorită. Dacă ai nevoie de mai multe zile, cere administratorului să-ți mărească numărul de zile cuvenite.",
      solutieInchisa: "dacă trebuie neapărat să schimbi o zi din luna aceasta, cere-i administratorului (cu acordul directorului) o „Modificare într-o lună închisă”.",
      blocate: () => false,
      programata: (z) => { const c = cerereZi(z); return !!c && (!editez || editez.id !== c.id); },
      // click pe o zi deja programată: se deschide modificarea cererii ei, cu ziua scoasă
      preia: (z) => {
        const c = cerereZi(z);
        if (!c || (editez && editez.id === c.id)) return false;
        if (editez) { arataMesaj(m, "Modifici deja altă cerere. Salvează-o sau apasă „Renunță la modificare”, apoi alege din nou."); return true; }
        if (alese.size) { arataMesaj(m, "Ai zile alese pentru o cerere nouă. Trimite cererea sau apasă „Debifează toate zilele”, apoi apasă pe ziua programată."); return true; }
        editez = c; alese.clear(); (c.zile || []).forEach((x) => alese.add(x)); alese.delete(z);
        deseneazaCalendar(); arataMesaj(m, "Modifici o cerere existentă: ziua a fost scoasă. Apasă „Salvează modificarea” ca să rămână.", "ok"); return true;
      },
      aviz: (t) => arataMesaj(m, t), schimbat: actNr });
    const debif = butonDebifeaza(golesc, () => { arataMesaj(m, ""); actNr(); });
    const trimite = h("button", { class: "btn", type: "button", text: editez ? "Salvează modificarea" : "Trimite cererea" });
    trimite.addEventListener("click", async () => {
      arataMesaj(m, "");
      if (!alese.size) return arataMesaj(m, "Alege cel puțin o zi.");
      trimite.disabled = true;
      const zile = [...alese].sort();
      const x = editez ? await db.rpc("co_modifica", { p_cerere: editez.id, p_zile: zile }) : await db.rpc("co_depune", { p_zile: zile });
      trimite.disabled = false;
      if (x.error) return arataMesaj(m, eroare(x.error, "Nu s-a putut salva. Încearcă din nou."));
      corp.replaceChildren(); await fataMea(corp);
    });
    const renunta = editez ? h("button", { class: "btn neutru", type: "button", text: "Renunță la modificare", onclick: () => { editez = null; alese.clear(); deseneazaCalendar(); } }) : null;
    umple(calendar, h("div", { class: "cap" }, h("h2", { text: editez ? "Modifici cererea" : "Cerere nouă de concediu" })),
      h("p", { class: "mic", text: "Apasă pe zilele în care vrei concediu de odihnă. Zilele marcate cu ● sunt deja programate: apasă pe una ca s-o scoți din cerere. Sunt afișate doar vacanțele școlare; zilele libere și cele din luni închise nu se pot alege." }),
      h("div", { class: "co-actiuni" }, nr, debif), m, ...(blocuri.length ? blocuri : [h("p", { class: "mic", text: "Nu sunt vacanțe trecute în structura anului școlar." })]),
      h("div", { class: "rand-btn" }, trimite, renunta));
    actNr();
  };

  const deseneazaLista = () => {
    umple(lista, h("div", { class: "cap" }, h("h2", { text: "Cererile tale" })),
      cereri.length ? h("div", null, ...cereri.map((c) => {
        const poateSchimba = c.stare === "in_asteptare" || c.stare === "aprobata";
        const mm = mesaj("", "");
        return h("div", { style: "border-top:1px solid #bbb;padding:10px 0" },
          h("p", { style: "margin:0" }, h("b", { text: STARI[c.stare] || c.stare }), " · " + (c.zile || []).length + " zile · trimisă " + fmtData(c.creat_la.slice(0, 10))),
          h("p", { class: "mic", style: "margin:4px 0", text: intervale(c.zile || [], posibile).join("; ") }),
          c.stare === "respinsa" && c.motiv ? h("p", { class: "mic", text: "Motiv: " + c.motiv }) : null,
          mm,
          poateSchimba ? h("div", { class: "rand-btn" },
            h("button", { class: "btn neutru mic", type: "button", text: "Modifică zilele", onclick: () => { editez = c; alese.clear(); (c.zile || []).forEach((z) => alese.add(z)); deseneazaCalendar(); calendar.scrollIntoView({ behavior: "smooth" }); } }),
            c.stare === "in_asteptare" ? h("button", { class: "btn neutru mic", type: "button", text: "Retrage cererea", onclick: async () => {
              if (!(await confirma("Retragi cererea?", "Zilele din ea se eliberează și le poți alege din nou.", "Retrage", true))) return;
              const x = await db.rpc("co_retrage", { p_cerere: c.id });
              if (x.error) return arataMesaj(mm, eroare(x.error, "Nu s-a putut retrage."));
              corp.replaceChildren(); await fataMea(corp);
            } }) : null) : null);
      })) : h("p", { class: "mic", text: "Nu ai încă nicio cerere de concediu." }));
  };
  deseneazaSumar(); deseneazaCalendar(); deseneazaLista();
}

// ---- director / secretariat / administrator ----
async function fataAdm(corp, ramasPe) {
  const { data, error } = await db.rpc("co_lista");
  if (error || !data) { umple(corp, mesaj(eroare(error, "Datele nu au putut fi încărcate."))); return; }
  const angajati = (data.angajati || []).map((a) => ({ ...a }));
  const decis = h("div", { class: "card" });
  const inchise = h("div", { class: "card", hidden: true });
  const tabel = h("div", { class: "card" });
  corp.append(decis, inchise, tabel);
  const reincarca = async () => { corp.replaceChildren(); await fataAdm(corp); };
  desenInchise(inchise, reincarca);

  // --- cereri de decis ---
  umple(decis, h("div", { class: "cap" }, h("h2", { text: "Cereri de decis" })),
    (data.de_decis || []).length ? h("div", null, ...data.de_decis.map((c) => {
      const mm = mesaj("", "");
      const motiv = h("input", { type: "text", maxLength: 300, placeholder: "Motivul respingerii", style: "width:100%;margin:6px 0", hidden: true });
      const aproba = h("button", { class: "btn mic", type: "button", text: "Aprobă" });
      const respinge = h("button", { class: "btn neutru mic", type: "button", text: "Respinge" });
      aproba.addEventListener("click", async () => {
        aproba.disabled = true;
        const x = await db.rpc("co_decide", { p_cerere: c.id, p_aproba: true });
        if (x.error) { aproba.disabled = false; return arataMesaj(mm, eroare(x.error, "Nu s-a putut aproba.")); }
        await reincarca();
      });
      respinge.addEventListener("click", async () => {
        if (motiv.hidden) { motiv.hidden = false; motiv.focus(); return; }
        const x = await db.rpc("co_decide", { p_cerere: c.id, p_aproba: false, p_motiv: motiv.value });
        if (x.error) return arataMesaj(mm, eroare(x.error, "Nu s-a putut respinge."));
        await reincarca();
      });
      return h("div", { style: "border-top:1px solid #bbb;padding:10px 0" },
        h("p", { style: "margin:0" }, h("b", { text: c.nume }), " · " + c.zile.length + " zile"),
        h("p", { class: "mic", style: "margin:4px 0", text: c.zile.map(fmtData).join(", ") }),
        motiv, mm, h("div", { class: "rand-btn" }, aproba, respinge));
    })) : h("p", { class: "mic", text: "Nu sunt cereri în așteptare." }));

  // --- statistica pe angajat ---
  const planificate = (a) => a.aprobate + a.in_asteptare;
  const ramase = (a) => (a.drept == null ? null : Math.max(0, a.drept - planificate(a)));
  const sumar = h("p", { class: "co-contor" });
  const caut = h("input", { type: "search", placeholder: "Caută după nume", style: "flex:1 1 14rem;min-width:10rem" });
  const doarRamase = h("input", { type: "checkbox", id: "co-doar-ramase" });
  const filtru = h("div", { style: "display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:8px 0" }, caut, h("label", { for: "co-doar-ramase", style: "display:flex;gap:6px;align-items:center" }, doarRamase, "Doar cu zile neplanificate"));
  const tbody = h("tbody");
  const randuri = angajati.map((a) => {
    const inp = h("input", { type: "number", min: 0, max: 120, inputMode: "numeric", value: a.drept != null ? String(a.drept) : "", class: "co-nr", "aria-label": "Zile de concediu cuvenite lui " + a.nume });
    const mm = h("span", { class: "mic" });
    const tdPlan = h("td", { class: "co-c" });
    const tdRam = h("td", { class: "co-c" });
    const actCelule = () => {
      tdPlan.replaceChildren(h("b", { text: String(planificate(a)) }), a.in_asteptare ? h("span", { class: "mic", text: " (" + a.in_asteptare + " în așteptare)" }) : "");
      const r = ramase(a);
      tdRam.replaceChildren(r == null ? "—" : h("b", { text: String(r), class: r > 0 ? "co-ramase" : "" }));
    };
    // salvare automată; câmpul gol șterge numărul și rămâne gol
    inp.addEventListener("change", async () => {
      const gol = inp.value.trim() === "";
      const v = gol ? null : Number(inp.value);
      if (!gol && (!Number.isInteger(v) || v < 0)) { mm.textContent = "Scrie un număr întreg."; inp.value = a.drept != null ? String(a.drept) : ""; return; }
      mm.textContent = "Se salvează…";
      const x = await db.rpc("co_drept_seteaza", { p_angajat: a.angajat_id, p_zile: v });
      if (x.error) { mm.textContent = eroare(x.error, "Nu s-a salvat."); inp.value = a.drept != null ? String(a.drept) : ""; return; }
      a.drept = v; mm.textContent = gol ? "Șters" : "Salvat"; actCelule(); filtreaza();
    });
    const planifica = h("button", { class: "co-mic", type: "button", text: "Planifică", onclick: () => fataPlanifica(corp, a) });
    const tr = h("tr", { "data-nume": a.nume.toLowerCase() }, h("td", null, h("b", { text: a.nume })), h("td", { class: "co-c" }, inp, h("div", null, mm)), tdPlan, tdRam, h("td", { class: "co-c" }, planifica));
    actCelule();
    a.tr = tr;
    return tr;
  });
  const filtreaza = () => {
    const q = caut.value.trim().toLowerCase();
    let fara = 0;
    angajati.forEach((a) => {
      const r = ramase(a);
      if (a.drept != null && r > 0) fara++;
      const ascuns = (q && !a.nume.toLowerCase().includes(q)) || (doarRamase.checked && !(r != null && r > 0));
      a.tr.hidden = !!ascuns;
    });
    const fd = angajati.filter((a) => a.drept == null).length;
    const totalRamase = angajati.reduce((t, a) => t + (ramase(a) || 0), 0);
    sumar.replaceChildren(h("b", { text: String(fara) }), " angajați cu zile neplanificate (în total ", h("b", { text: String(totalRamase) }), " zile)", fd ? " · " + fd + " fără număr de zile stabilit" : "");
  };
  caut.addEventListener("input", filtreaza); doarRamase.addEventListener("change", filtreaza);
  randuri.forEach((r) => tbody.append(r));
  umple(tabel, h("div", { class: "cap" }, h("h2", { text: "Zile de concediu pe angajat" })),
    h("p", { class: "mic", text: "Treci numărul de zile cuvenite fiecărui angajat. „Planifică” îți deschide calendarul vacanțelor ca să alegi tu zilele în locul lui." }),
    sumar, filtru,
    h("div", { class: "co-tabel" }, h("table", null,
      h("thead", null, h("tr", null, ...["Angajat", "Cuvenite", "Planificate", "Rămase", ""].map((t) => h("th", { text: t })))), tbody)));
  filtreaza();
}

// planificarea de către administrator / secretariat / director a zilelor unui angajat (se aprobă pe loc)
async function fataPlanifica(corp, a) {
  corp.replaceChildren(mesaj("Se încarcă…"));
  const { data: st, error } = await db.rpc("co_stare_angajat", { p_angajat: a.angajat_id });
  if (error || !st) { umple(corp, mesaj(eroare(error, "Datele nu au putut fi încărcate."))); return; }
  const inchise = new Set((st.inchise || []).map((l) => l.slice(0, 7)));
  const alese = new Set(st.zile_active || []);
  const m = mesaj("", "");
  const stat = h("p", { class: "co-contor" });
  let nesalvat = false;
  const nota = h("p", { class: "co-nesalvat", hidden: true, text: "● Modificări nesalvate. Apasă „Salvează planificarea”, altfel nu rămân." });
  const actStat = () => {
    nota.hidden = !nesalvat;
    if (st.drept == null) { stat.replaceChildren("Numărul de zile cuvenite nu este stabilit. Treci-l întâi în tabel."); return; }
    stat.replaceChildren(...pastile(["cuv", "Cuvenite", st.drept], ["plan", "Planificate", alese.size], ["ram", "Rămase neplanificate", Math.max(0, st.drept - alese.size)]));
  };
  const inpDrept = h("input", { type: "number", min: 0, max: 120, inputMode: "numeric", class: "co-nr", value: st.drept != null ? String(st.drept) : "", "aria-label": "Zile de concediu cuvenite" });
  inpDrept.addEventListener("change", async () => {
    const gol = inpDrept.value.trim() === "";
    const v = gol ? null : Number(inpDrept.value);
    const revine = () => { inpDrept.value = st.drept != null ? String(st.drept) : ""; };
    if (!gol && (!Number.isInteger(v) || v < 0)) { revine(); return arataMesaj(m, "Scrie un număr întreg de zile cuvenite."); }
    const x = await db.rpc("co_drept_seteaza", { p_angajat: a.angajat_id, p_zile: v });
    if (x.error) { revine(); return arataMesaj(m, eroare(x.error, "Nu s-a salvat.")); }
    st.drept = v; a.drept = v; arataMesaj(m, gol ? "Numărul de zile cuvenite a fost șters." : "Numărul de zile cuvenite a fost salvat.", "ok"); actStat();
  });
  const drept = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0" }, h("label", { for: "co-drept-inline", text: "Zile cuvenite (se salvează singur):" }), inpDrept);
  inpDrept.id = "co-drept-inline";
  const golesc = [];
  const blocuri = vacanteUI({ posibile: st.posibile || [], vacante: st.vacante, inchise, alese, golesc, limita: () => (st.drept == null ? 0 : st.drept), blocate: () => false,
    msgLimita: () => st.drept == null ? "Mai întâi scrie numărul de zile cuvenite (câmpul de sus). El se salvează singur, apoi poți alege zile."
      : "Persoana are deja toate cele " + st.drept + " zile planificate. CE POȚI FACE: scoate întâi o zi bifată ✓ (sau apasă „Debifează toate zilele”), apoi alege ziua dorită. Sau mărește „Zile cuvenite” din câmpul de sus.",
    solutieInchisa: "apasă butonul „Modificare într-o lună închisă” din josul paginii. Lunile rămân închise, iar schimbarea se aprobă de director și apare în Pontaj la „Modificări după închidere”.",
    aviz: (t) => arataMesaj(m, t), schimbat: () => { nesalvat = true; actStat(); } });
  const salveaza = h("button", { class: "btn", type: "button", text: "Salvează planificarea" });
  salveaza.addEventListener("click", async () => {
    arataMesaj(m, ""); salveaza.disabled = true;
    const x = await db.rpc("co_planifica", { p_angajat: a.angajat_id, p_zile: [...alese].sort() });
    salveaza.disabled = false;
    if (x.error) return arataMesaj(m, eroare(x.error, "Nu s-a putut salva. Încearcă din nou."));
    nesalvat = false; actStat();
    arataMesaj(m, "Planificarea a fost salvată: " + alese.size + " zile. Apar ca CO în Pontaj, în lunile deschise.", "ok");
    m.scrollIntoView({ block: "center", behavior: "smooth" });
  });
  const inch = h("button", { class: "btn neutru", type: "button", text: "Modificare într-o lună închisă", hidden: !(st.inchise || []).length,
    onclick: async () => { if (nesalvat && !(await confirma("Modificări nesalvate", "Ai modificări nesalvate în lunile deschise. Salvează-le întâi, altfel se pierd.", "Continuă fără salvare", true))) return; fataInchise(corp, a, st); } });
  const inapoi = h("button", { class: "btn neutru", type: "button", text: "Înapoi la listă", onclick: async () => {
    if (nesalvat && !(await confirma("Ieși fără să salvezi?", "Ai modificări nesalvate. Dacă ieși acum, ele se pierd.", "Ieși fără salvare", true))) return;
    corp.replaceChildren(); await fataAdm(corp); } });
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Planifici concediul pentru " + st.nume })),
    h("p", { class: "mic", text: "Zilele alese de tine se aprobă pe loc și apar ca CO în Pontaj, în lunile încă deschise. Zilele din luni închise nu se pot schimba aici." }),
    drept, h("div", { class: "co-actiuni" }, stat, butonDebifeaza(golesc, () => { nesalvat = true; arataMesaj(m, ""); actStat(); })), nota, m, ...(blocuri.length ? blocuri : [h("p", { class: "mic", text: "Nu sunt vacanțe trecute în structura anului școlar." })]),
    h("div", { class: "rand-btn co-bara-salvare" }, salveaza, inch, inapoi)));
  actStat();
}

// Situația pe luni: câte zile de CO are programate fiecare persoană în luna aleasă.
async function fataLuni(corp) {
  const azi = new Date();
  const start = azi.getMonth() >= 8 ? azi.getFullYear() : azi.getFullYear() - 1;
  const luni = [];
  for (let i = 0; i < 12; i++) { const m = (8 + i) % 12; const y = start + (8 + i >= 12 ? 1 : 0); luni.push(y + "-" + String(m + 1).padStart(2, "0") + "-01"); }
  const curenta = azi.getFullYear() + "-" + String(azi.getMonth() + 1).padStart(2, "0") + "-01";
  const sel = h("select", { "aria-label": "Luna" }, ...luni.map((l) => h("option", { value: l, text: cap1(LUNI[Number(l.slice(5, 7)) - 1]) + " " + l.slice(0, 4), selected: l === curenta })));
  const cauta = h("input", { type: "search", placeholder: "Caută după nume", autocomplete: "off" });
  const zonaTabel = h("div");
  const info = h("p", { class: "co-contor" });
  let date = null;
  const desen = () => {
    if (!date) return;
    const q = cauta.value.trim().toLowerCase();
    const toti = date.persoane || [];
    const lista = toti.filter((p) => (p.aprobate.length || p.in_asteptare.length || p.in_pontaj) && (!q || (p.nume || "").toLowerCase().includes(q)));
    const sumAprob = toti.reduce((n, p) => n + p.aprobate.length, 0);
    const nr = toti.filter((p) => p.aprobate.length).length;
    info.replaceChildren(h("b", { text: String(nr) }), " persoane cu concediu programat în ", h("b", { text: cap1(LUNI[Number(date.luna.slice(5, 7)) - 1]) }), ", în total ", h("b", { text: String(sumAprob) }), " zile.", date.inchisa ? " Luna este închisă în Pontaj." : "");
    if (!lista.length) { umple(zonaTabel, h("p", { class: "mic", text: "Nimeni nu are zile de concediu de odihnă în luna aceasta." })); return; }
    const zi = (z) => String(Number(z.slice(8, 10)));
    umple(zonaTabel, h("div", { style: "overflow-x:auto" }, h("table", { class: "co-tabel" },
      h("thead", null, h("tr", null, ["Nume", "Zile programate", "Zilele", "În așteptare", "În Pontaj"].map((t) => h("th", { text: t })))),
      h("tbody", null, ...lista.map((p) => h("tr", null,
        h("td", { text: p.nume }),
        h("td", { class: "co-c", text: String(p.aprobate.length) }),
        h("td", { text: p.aprobate.map(zi).join(", ") }),
        h("td", { class: "co-c", text: p.in_asteptare.length ? p.in_asteptare.length + " (" + p.in_asteptare.map(zi).join(", ") + ")" : "–" }),
        h("td", { class: "co-c", text: String(p.in_pontaj), title: "Zile cu CO în foaia de Pontaj" + (p.in_pontaj !== p.aprobate.length ? " (diferă de cele programate: unele sunt trecute direct în Pontaj sau luna este închisă)" : "") })))))),
      h("p", { class: "mic", text: "„În Pontaj” numără zilele cu CO din foaia de pontaj. Dacă diferă de „Zile programate”, unele zile au fost puse direct în Pontaj." }));
  };
  const incarca = async () => {
    umple(zonaTabel, mesaj("Se încarcă…"));
    const { data, error } = await db.rpc("co_pe_luna", { p_luna: sel.value });
    if (error || !data) { umple(zonaTabel, mesaj(eroare(error, "Datele nu au putut fi încărcate."))); return; }
    date = data; desen();
  };
  sel.addEventListener("change", incarca);
  cauta.addEventListener("input", desen);
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Concedii pe luni" })),
    h("div", { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0" }, sel, cauta), info, zonaTabel));
  await incarca();
}

// Cereri de modificare în luni închise: lista (cu decizia directorului)
async function desenInchise(card, reincarca) {
  const { data, error } = await db.rpc("co_inchise_lista");
  if (error || !data || !(data.cereri || []).length) return;
  const zile = (l) => (l || []).map(fmtData).join(", ");
  const stareT = { in_asteptare: "în așteptarea directorului", aprobata: "aprobată", respinsa: "respinsă" };
  card.hidden = false;
  umple(card, h("div", { class: "cap" }, h("h2", { text: "Modificări în luni închise" })),
    h("p", { class: "mic", text: "Lunile rămân închise în Pontaj. După aprobare, schimbarea apare în lista „Modificări după închidere” din Pontaj, ca să fie trecută în foaie." }),
    ...data.cereri.map((c) => {
      const mm = mesaj("", "");
      const motiv = h("input", { type: "text", maxLength: 300, placeholder: "Motivul respingerii", style: "width:100%;margin:6px 0", hidden: true });
      const butoane = c.stare === "in_asteptare" && data.poate_decide ? (() => {
        const ap = h("button", { class: "btn mic", type: "button", text: "Aprobă" });
        const re = h("button", { class: "btn neutru mic", type: "button", text: "Respinge" });
        const decide = async (aproba) => {
          ap.disabled = re.disabled = true;
          const x = await db.rpc("co_inchise_decide", { p_id: c.id, p_aproba: aproba, p_motiv: motiv.value });
          if (x.error) { ap.disabled = re.disabled = false; arataMesaj(mm, eroare(x.error, "Nu s-a putut salva.")); return; }
          await reincarca();
        };
        ap.addEventListener("click", () => decide(true));
        re.addEventListener("click", () => { if (motiv.hidden) { motiv.hidden = false; motiv.focus(); arataMesaj(mm, "Scrie motivul și apasă din nou „Respinge”."); return; } decide(false); });
        return h("div", { class: "rand-btn" }, ap, re);
      })() : null;
      return h("div", { class: "co-cerere" },
        h("b", { text: c.nume || "?" }), " · ", h("span", { class: "mic", text: stareT[c.stare] || c.stare }),
        c.adauga && c.adauga.length ? h("div", { class: "mic", text: "Adaugă: " + zile(c.adauga) }) : null,
        c.scoate && c.scoate.length ? h("div", { class: "mic", text: "Scoate: " + zile(c.scoate) }) : null,
        h("div", { class: "mic", text: "Motiv: " + c.motiv + (c.cerut_de ? " (cerut de " + c.cerut_de + ")" : "") }),
        c.motiv_decizie ? h("div", { class: "mic", text: "Motivul directorului: " + c.motiv_decizie }) : null,
        motiv, mm, butoane);
    }));
}

// Formular: cerere de modificare în lunile închise (acordul directorului)
async function fataInchise(corp, a, st) {
  const inchiseLuni = new Set((st.inchise || []).map((l) => l.slice(0, 7)));
  const posibile = (st.posibile || []).filter((z) => inchiseLuni.has(z.slice(0, 7)));
  const initial = new Set((st.zile_active || []).filter((z) => inchiseLuni.has(z.slice(0, 7))));
  const alte = (st.zile_active || []).length - initial.size;
  const alese = new Set(initial);
  const m = mesaj("", "");
  const stat = h("p", { class: "co-contor" });
  const actStat = () => { stat.replaceChildren(...pastile(["cuv", "Cuvenite", st.drept ?? "?"], ["plan", "În lunile închise", alese.size], ["alt", "În alte luni", alte])); };
  const blocuri = vacanteUI({ posibile, vacante: st.vacante, inchise: new Set(), alese, limita: () => (st.drept == null ? 0 : Math.max(0, st.drept - alte)), blocate: () => false, aviz: (t) => arataMesaj(m, t), schimbat: actStat });
  const motiv = h("textarea", { rows: 3, maxLength: 400, placeholder: "De ce trebuie modificat? (obligatoriu)", style: "width:100%;margin:8px 0", "aria-label": "Motivul modificării" });
  const director = poate("director", "director_adjunct");
  const trimite = h("button", { class: "btn", type: "button", text: director ? "Aplică modificarea" : "Trimite cererea la director" });
  trimite.addEventListener("click", async () => {
    const adauga = [...alese].filter((z) => !initial.has(z)).sort(), scoate = [...initial].filter((z) => !alese.has(z)).sort();
    if (!adauga.length && !scoate.length) return arataMesaj(m, "Nu ai schimbat nicio zi.");
    if (motiv.value.trim().length < 10) return arataMesaj(m, "Scrie motivul modificării (măcar câteva cuvinte).");
    trimite.disabled = true;
    const x = await db.rpc("co_inchise_cere", { p_angajat: a.angajat_id, p_adauga: adauga, p_scoate: scoate, p_motiv: motiv.value.trim() });
    trimite.disabled = false;
    if (x.error) return arataMesaj(m, eroare(x.error, "Nu s-a putut trimite."));
    corp.replaceChildren(); await fataAdm(corp);
  });
  const inapoi = h("button", { class: "btn neutru", type: "button", text: "Înapoi", onclick: () => fataPlanifica(corp, a) });
  umple(corp, h("div", { class: "card" }, h("div", { class: "cap" }, h("h2", { text: "Modificare în lună închisă – " + st.nume })),
    h("p", { class: "mic", text: director ? "Ca director, modificarea se aplică imediat. Lunile rămân închise; schimbarea apare în Pontaj în lista „Modificări după închidere”." : "Lunile rămân închise. Cererea merge la director, iar după aprobare schimbarea apare în Pontaj în lista „Modificări după închidere”." }),
    stat, m, ...(blocuri.length ? blocuri : [h("p", { class: "mic", text: "Nu există vacanțe în lunile închise." })]), motiv,
    h("div", { class: "rand-btn co-bara-salvare" }, trimite, inapoi)));
  actStat();
}
