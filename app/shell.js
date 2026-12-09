// Cadrul aplicației: bară laterală (laptop), bară de jos (telefon), rute, meniul contului, clopoțel.
import { db, h, umple, $, stare, modulePentruVedere, moduleleMele, MODULE, titluModul, descriereModul, ETICHETE_ROL, rolurileVazute, actualizeazaNotificari } from "./core.js?v=20261209k";
import { svgIcon, icon, fereastra, inchideFereastra, capPagina } from "./ui.js?v=20261209k";
import { temaAleasa, aplicaTema } from "./tema.js?v=20261209k";

// Modulele platformei (fiecare se încarcă doar când este deschis).
const RESCRISE = {
  calendar: () => import("./module/calendar.js?v=20261209k"),
  orarmeu: () => import("./module/orarmeu.js?v=20261209k"),
  anunturi: () => import("./module/anunturi.js?v=20261209k"),
  cereri: () => import("./module/cereri.js?v=20261209k"),
  evaluare: () => import("./module/evaluare.js?v=20261209k"),
  evnat: () => import("./module/evnat.js?v=20261209k"),
  bacalaureat: () => import("./module/bacalaureat.js?v=20261209k"),
  registru: () => import("./module/registru.js?v=20261209k"),
  documente: () => import("./module/documente.js?v=20261209k"),
  ecrane: () => import("./module/ecrane.js?v=20261209k"),
  wifi: () => import("./module/wifi.js?v=20261209k"),
  utilizatori: () => import("./module/utilizatori.js?v=20261209k"),
  azi: () => import("./module/azi.js?v=20261209k"),
  orar: () => import("./module/orar.js?v=20261209k"),
  pontaj: () => import("./module/pontaj.js?v=20261209k"),
  administrare: () => import("./module/administrare.js?v=20261209k"),
  structura: () => import("./module/structura.js?v=20261209k"),
  altfel: () => import("./module/altfel.js?v=20261209k"),
  serviciu: () => import("./module/serviciu.js?v=20261209k"),
  cereriform: () => import("./module/cereriform.js?v=20261209k")
};
// Pagini care nu apar în meniu și folosesc dreptul altui modul
const DREPT_DE_LA = { cereriform: "cereri" };
// Meniul din stânga, pe secțiuni (fiecare se poate strânge; starea se ține minte pe acest dispozitiv)
const GRUPE_MENIU = [
  ["Zilnic", ["azi", "orarmeu", "calendar", "anunturi"]],
  ["Personal", ["cereri", "pontaj", "documente"]],
  ["Școală", ["orar", "structura", "altfel", "serviciu"]],
  ["Evaluare", ["evaluare", "evnat", "bacalaureat"]],
  ["Documente", ["registru"]],
  ["Platformă", ["ecrane", "utilizatori", "wifi", "administrare"]]
];
const grupeInchise = () => { try { return new Set(JSON.parse(localStorage.getItem("meniuInchise") || "[]")); } catch (_) { return new Set(); } };
let curat = null, versiune = 0;

export function pornesteCadru(radacina) {
  const nav = h("nav", { class: "bl-nav", "aria-label": "Module", id: "bl-nav" });
  const numeUser = h("button", { class: "nume", type: "button", onclick: deschideContul }, h("b", { id: "bl-nume" }), h("small", { id: "bl-rol" }));
  const avatarL = h("button", { class: "avatar", id: "bl-avatar", type: "button", "aria-label": "Contul meu", onclick: deschideContul });
  const lateral = h("aside", { class: "bara-laterala", "aria-label": "Meniu" },
    h("div", { class: "bl-sigla" }, h("span", { class: "bl-logo", "aria-hidden": "true", text: "VM" }), h("b", null, "Spațiul virtual", h("br"), "al școlii")),
    nav, h("div", { class: "bl-user" }, avatarL, numeUser,
      h("button", { class: "buton-icon gol", type: "button", "aria-label": "Ieși din cont", title: "Ieși din cont", onclick: iesire }, svgIcon("iesire"))));
  const jos = h("nav", { class: "nav-jos", id: "nav-jos", "aria-label": "Navigare principală" });
  const continut = h("main", { class: "continut", id: "continut", tabindex: "-1" });
  radacina.replaceChildren(h("div", { class: "aplicatie" }, lateral, continut, jos));
  window.addEventListener("hashchange", ruteaza);
  window.addEventListener("notificari", () => { deseneazaNavigarea(); });
  window.addEventListener("storage", (ev) => { if (ev.key === "tema") window.dispatchEvent(new CustomEvent("tema")); });
  actualizeazaUtilizator();
  deseneazaNavigarea();
  ruteaza();
}

export function actualizeazaUtilizator() {
  const n = (stare.nume || "").trim();
  const nume = $("bl-nume"); if (!nume) return;
  nume.textContent = n || "Contul meu";
  $("bl-rol").textContent = stare.rolActiv && stare.roluri.includes(stare.rolActiv) ? "Vezi ca: " + (ETICHETE_ROL[stare.rolActiv] || stare.rolActiv) : stare.roluri.map((r) => ETICHETE_ROL[r] || r).join(" · ");
  $("bl-avatar").textContent = n ? n.charAt(0).toUpperCase() : "•";
}

export const ruta = () => { const m = /^#\/m\/([a-z0-9]+)/.exec(location.hash); return m ? m[1] : ""; };
export const naviga = (id) => { location.hash = id ? "#/m/" + id : "#/"; };

function deseneazaNavigarea() {
  const nav = $("bl-nav"); if (!nav) return;
  const roluri = rolurileVazute(), module = moduleleMele(roluri), curent = ruta();
  const nr0 = (id) => ({ anunturi: stare.notif.anunturi, cereri: stare.notif.cereri, documente: stare.notif.documente, utilizatori: stare.notif.utilizatori, evnat: stare.notif.examen })[id] || 0;
  const item = (id, ico, text, nrNotif) => h("button", { class: "bl-item", type: "button", "data-k": id, "aria-current": curent === id ? "page" : null, onclick: () => naviga(id) },
    svgIcon(ico), h("span", { class: "t", text }), nrNotif > 0 ? h("span", { class: "badge", "aria-label": nrNotif + " noi", text: String(nrNotif) }) : null);
  const inchise = grupeInchise();
  const grupuri = GRUPE_MENIU.map(([titlu, chei]) => [titlu, chei.filter((id) => module.includes(id))]);
  grupuri[2][1].push(...module.filter((id) => !GRUPE_MENIU.some((g) => g[1].includes(id)))); // module necunoscute: la „Școala”
  umple(nav, item("", "acasa", "Acasă", 0), grupuri.filter(([, chei]) => chei.length).map(([titlu, chei]) => {
    const are = chei.includes(curent), stra = inchise.has(titlu) && !are, nr = chei.reduce((t, id) => t + nr0(id), 0);
    const g = h("div", { class: "bl-grup" + (stra ? " inchis" : ""), "data-g": titlu });
    const t = h("button", { class: "bl-grup-t", type: "button", "aria-expanded": String(!stra), onclick: () => {
      const inch = g.classList.toggle("inchis"); t.setAttribute("aria-expanded", String(!inch));
      try { localStorage.setItem("meniuInchise", JSON.stringify([...nav.querySelectorAll(".bl-grup.inchis")].map((x) => x.dataset.g))); } catch (_) { /* fără memorare */ }
    } }, h("span", { class: "bl-grup-s", text: titlu }), nr ? h("span", { class: "bl-grup-n", text: String(nr) }) : null, svgIcon("jos", 14));
    g.append(t, h("div", { class: "bl-grup-c" }, chei.map((id) => item(id, MODULE[id].ico, titluModul(id, roluri), nr0(id)))));
    return g;
  }));
  // bara de jos (telefon): Acasă, Orar, Calendar, Cont
  const jos = $("nav-jos"); if (!jos) return;
  const orar = module.includes("orarmeu") ? "orarmeu" : module.includes("orar") ? "orar" : "";
  const buton = (k, ico, eticheta, fa, curentAici) => h("button", { type: "button", "aria-label": eticheta, "aria-current": curentAici ? "page" : null, onclick: fa }, svgIcon(ico, 22), h("span", { class: "et", text: eticheta }));
  umple(jos, 
    buton("", "acasa", "Acasă", () => naviga(""), curent === ""),
    orar ? buton(orar, "orar", "Orar", () => naviga(orar), curent === orar) : null,
    module.includes("calendar") ? buton("calendar", "calendar", "Calendar", () => naviga("calendar"), curent === "calendar") : null,
    buton("cont", "cont", "Cont", deschideContul, false));
}

async function ruteaza() {
  const id = ruta(), v = ++versiune, zona = $("continut"); if (!zona) return;
  if (curat) { try { curat(); } catch (_) { /* nimic */ } curat = null; }
  deseneazaNavigarea();
  if (id && !moduleleMele(rolurileVazute()).includes(DREPT_DE_LA[id] || id)) { location.hash = "#/"; return; }
  umple(zona); window.scrollTo(0, 0);
  document.title = (id ? titluModul(DREPT_DE_LA[id] || id, rolurileVazute()) + " · " : "") + "Spațiul digital al școlii";
  try {
    if (!id) { const m = await import("./acasa.js?v=20261209k"); if (v !== versiune) return; curat = (await m.randeaza(zona)) || null; }
    else if (RESCRISE[id]) { const m = await RESCRISE[id](); if (v !== versiune) return; curat = (await m.randeaza(zona)) || null; }
    else { location.hash = "#/"; return; }
  } catch (e) {
    console.error(e);
    umple(zona, capPagina("Ceva nu a mers", null), h("div", { class: "card" }, h("p", { text: "Pagina nu a putut fi încărcată. Încearcă din nou." }), h("button", { class: "btn", type: "button", text: "Reîncarcă", onclick: () => location.reload() })));
  }
}

async function iesire() { stare.id = null; await db.auth.signOut(); }

export function deschideContul() {
  const tema = temaAleasa(), roluri = stare.roluri;
  const corp = h("div", null, h("p", { class: "mic", text: stare.email }), roluri.length ? h("span", { class: "chip", text: roluri.map((r) => ETICHETE_ROL[r] || r).join(" · ") }) : null);
  if (roluri.length > 1) {
    corp.append(h("h3", { text: "Vezi platforma ca" }), h("p", { class: "mic", text: "Alege rolul cu care vrei să vezi meniul și opțiunile. Se schimbă doar ce vezi; drepturile contului tău rămân aceleași." }));
    const seg = h("div", { class: "segment", role: "group", "aria-label": "Vezi platforma ca" });
    [["", "Toate"], ...roluri.map((r) => [r, ETICHETE_ROL[r] || r])].forEach(([v, t]) => seg.append(h("button", { type: "button", "aria-pressed": String((stare.rolActiv || "") === v), text: t, onclick: () => {
      stare.rolActiv = v; try { v ? localStorage.setItem("rolActiv", v) : localStorage.removeItem("rolActiv"); } catch (_) { /* fără memorare */ }
      inchideFereastra(); actualizeazaUtilizator(); deseneazaNavigarea(); actualizeazaNotificari(); if (ruta()) naviga(""); else ruteaza();
    } })));
    corp.append(seg);
  }
  corp.append(h("h3", { text: "Aspect" }));
  const segT = h("div", { class: "segment", role: "group", "aria-label": "Tema" });
  [["auto", "Automat"], ["luminos", "Luminos"], ["intunecat", "Întunecat"]].forEach(([k, t]) => segT.append(h("button", { type: "button", "aria-pressed": String(tema === k), text: t, onclick: (ev) => { aplicaTema(k); segT.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === ev.currentTarget))); } })));
  corp.append(segT, h("h3", { text: "Cont" }),
    h("div", { class: "rand-btn", style: "flex-direction:column" },
      stare.roluri.includes("administrator") ? h("button", { class: "btn neutru", type: "button", text: "Ajutor (asistentul platformei)", onclick: async () => { inchideFereastra(); (await import("./ajutor.js?v=20261209k")).deschideAjutor(); } }) : null,
      h("button", { class: "btn neutru", type: "button", text: "Reîmprospătează pagina", onclick: () => location.reload() }),
      h("button", { class: "btn pericol", type: "button", text: "Ieși din cont", onclick: () => { inchideFereastra(); iesire(); } })));
  fereastra(stare.nume || "Contul meu", corp);
}

// Meniul clopoțelului: ce așteaptă atenția ta
export function deschideClopot(ancora) {
  const vechi = document.getElementById("meniu-clopot"); if (vechi) { vechi.remove(); return; }
  const n = stare.notif, intrari = [["Cereri de învoire", "cereri", n.cereri], ["Anunțuri noi", "anunturi", n.anunturi], ["Documente repartizate", "documente", n.documente], ["Corectare examene", "evnat", n.examen]].filter((x) => x[2] > 0);
  if (intrari.length < 2) return naviga(intrari.length ? intrari[0][1] : "anunturi");
  const m = h("div", { class: "meniu-clopot", id: "meniu-clopot" }); const r = ancora.getBoundingClientRect();
  m.style.top = r.bottom + 6 + "px"; m.style.left = Math.max(8, Math.min(r.left - 150, window.innerWidth - 250)) + "px";
  intrari.forEach(([t, k, c]) => m.append(h("button", { type: "button", text: t + " (" + c + ")", onclick: () => { m.remove(); naviga(k); } })));
  document.body.append(m);
  setTimeout(() => document.addEventListener("click", function f() { m.remove(); document.removeEventListener("click", f); }, { once: true }), 0);
}
