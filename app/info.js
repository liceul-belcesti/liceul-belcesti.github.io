// Butonul „i” din cerc: câte unul pe secțiune (lângă titlu); la click se deschide o explicație cu ce face fiecare buton de acolo și care e efectul.
// Explicațiile stau în fișiere separate (info-*.js), ca să se poată completa fără să se atingă modulele.
// Formatul unei intrări: [potrivire, ceFace, efect?, { in: /context/, titlu: "…" }?]
//  - potrivire: text exact (fără diferență între litere mari/mici) sau expresie regulată, comparată cu textul butonului
//  - unde: opțional, selector CSS al unui element-părinte în care trebuie să fie butonul (de exemplu „.ex-pregatire”)
//  - in: opțional, se potrivește cu titlul ferestrei în care e butonul sau cu titlul cardului lui (pentru butoane cu același nume și efecte diferite)
import { h } from "./core.js?v=20261226l";

const MODULE_FISIERE = {
  "": ["info-acasa"],
  evnat: ["info-examen"], bacalaureat: ["info-examen"],
  cereri: ["info-cereri"], calendar: ["info-calendar"], anunturi: ["info-anunturi"], documente: ["info-documente"],
  ecrane: ["info-ecrane"], registru: ["info-registru"], utilizatori: ["info-utilizatori"], wifi: ["info-wifi"],
  evaluare: ["info-evaluare"], orarmeu: ["info-orarmeu"], dirigentie: ["info-dirigentie"],
  azi: ["info-azi"], rezumat: ["info-rezumat"], orar: ["info-orar"], cereriform: ["info-cereriform"], pontaj: ["info-vechi"], administrare: ["info-vechi"],
  structura: ["info-structura", "info-vechi"], scoalaaltfel: ["info-altfel"], saptamanaverde: ["info-altfel"], serviciu: ["info-serviciu"]
};
const dictionare = new Map(); // fișier → intrări
let intrari = [];
let popup = null, ancora = null;
let programat = false, gen = 1;

const norm = (t) => (t || "").replace(/\s+/g, " ").trim();
const modulCurent = () => { const m = /^#\/m\/([a-z0-9]+)/.exec(location.hash); return m ? m[1] : ""; };

async function incarcaDictionare() {
  const fisiere = ["info-comun", ...(MODULE_FISIERE[modulCurent()] || [])];
  for (const f of fisiere) {
    if (dictionare.has(f)) continue;
    dictionare.set(f, []);
    try { const m = await import("./" + f + ".js?v=20261226l"); dictionare.set(f, m.default || []); } catch (_) { /* fără explicații pentru acest modul */ }
  }
  intrari = fisiere.flatMap((f) => dictionare.get(f) || []);
  gen++;
}

const SELECTOR = "button, a.btn, [role=tab], [role=button]";
const eliminaCifre = (t) => t.replace(/\s*\(\d+\)\s*$/, "");

// Titlul ferestrei sau al cardului în care se află elementul
function context(el) {
  const foaie = el.closest(".foaie");
  if (foaie) { const t = foaie.querySelector("h2"); return t ? textAntet(t) : ""; }
  const card = el.closest(".cutie, .card, .bd-card");
  if (card) { const t = card.querySelector("h2, h3, b"); return t ? textAntet(t) : ""; }
  return "";
}

function gaseste(el) {
  const text = norm(el.getAttribute("aria-label") && !norm(el.textContent) ? el.getAttribute("aria-label") : el.textContent);
  if (!text || text.length > 120) return null;
  const fara = eliminaCifre(text).toLowerCase();
  let ctx = null;
  for (const e of intrari) {
    const [p, , , o] = e;
    const ok = p instanceof RegExp ? p.test(text) : (p.toLowerCase() === fara || p.toLowerCase() === text.toLowerCase());
    if (!ok) continue;
    if (o && o.unde && !el.closest(o.unde)) continue;
    if (o && o.in) { if (ctx === null) ctx = context(el); if (!o.in.test(ctx)) continue; }
    return { e, text };
  }
  return null;
}

// Un singur „i” pe secțiune (pagină, card sau fereastră): stă lângă titlul secțiunii, iar explicația listează butoanele de acolo.
const vizibil = (el) => !!(el.offsetParent || getComputedStyle(el).position === "fixed") && el.getClientRects().length > 0;
const SEC = ".foaie, .card, .bd-card, .cutie, section, article, fieldset";
const ANTET = "h1, h2, h3";
const textAntet = (t) => { const c = t.cloneNode(true); c.querySelectorAll(".info-i").forEach((x) => x.remove()); return norm(c.textContent); };

// Titlul secțiunii în care se află butonul: cel mai apropiat strămoș-secțiune care are un titlu propriu
function sectiuneaButonului(el, radacina) {
  for (let a = el.parentElement; a; a = a.parentElement) {
    const radacinaAcum = a === radacina;
    if (!radacinaAcum && !a.matches(SEC)) continue;
    for (const t of a.querySelectorAll(ANTET)) {
      const parinte = t.parentElement ? t.parentElement.closest(SEC) : null;
      if (radacinaAcum ? (parinte && radacina.contains(parinte)) : parinte !== a) continue;
      return { sec: a, t };
    }
    if (radacinaAcum) break;
  }
  return null;
}

function adaugaInfo(radacina) {
  if (!radacina) return;
  const grupuri = new Map(); // titlu → { elemente: Map(intrare → { texte }) }
  radacina.querySelectorAll(SELECTOR).forEach((el) => {
    if (el.closest(".info-pop") || el.classList.contains("info-i") || el.closest("[data-fara-info]")) return;
    if (el.closest(".bl-nav, .nav-jos, .bara-laterala")) return; // meniul principal are descrierile pe pagina Acasă
    if (el.getAttribute("role") === "tab" && !el.classList.contains("ev-sect-t")) return; // filele mici doar schimbă vizualizarea
    if (!vizibil(el)) return;
    const g = gaseste(el);
    if (!g) { if (window.__infoLipsa) window.__infoLipsa.add(modulCurent() + " | " + g_text(el) + " @ " + (el.parentElement ? el.parentElement.className : "") + " / " + (el.closest(".foaie") ? "dialog:" + ((el.closest(".foaie").querySelector("h2") || {}).textContent || "") : (context(el) || "-"))); return; }
    const s = sectiuneaButonului(el, radacina);
    if (!s) { if (window.__infoLipsa) window.__infoLipsa.add(modulCurent() + " | fără titlu: " + g.text); return; }
    let grup = grupuri.get(s.t);
    if (!grup) { grup = new Map(); grupuri.set(s.t, grup); }
    const titlu = (g.e[3] && g.e[3].titlu) || eliminaCifre(g.text);
    const cur = grup.get(g.e) || { e: g.e, texte: [] };
    if (!cur.texte.includes(titlu)) cur.texte.push(titlu);
    grup.set(g.e, cur);
  });
  const pastrate = new Set();
  grupuri.forEach((grup, t) => {
    const elemente = [...grup.values()];
    const sig = elemente.map((x) => x.texte.join("/")).join("|");
    let b = t.querySelector(":scope > .info-i");
    if (!b) {
      b = h("button", { class: "info-i", type: "button", "aria-haspopup": "dialog", "aria-expanded": "false", title: "Ce fac butoanele de aici" }, h("span", { "aria-hidden": "true", text: "i" }));
      b.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); deschide(b, b.__titlu, b.__elemente); });
      b.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      t.append(b);
    }
    if (b.__sig !== sig) {
      b.__sig = sig; b.__elemente = elemente; b.__titlu = textAntet(t) || "Explicații";
      b.setAttribute("aria-label", "Ce fac butoanele din: " + b.__titlu);
    }
    pastrate.add(b);
  });
  radacina.querySelectorAll(".info-i").forEach((b) => { if (!pastrate.has(b)) b.remove(); });
}
const g_text = (el) => norm(el.getAttribute("aria-label") && !norm(el.textContent) ? el.getAttribute("aria-label") : el.textContent).slice(0, 80);

function inchide() {
  if (!popup) return;
  popup.remove(); popup = null;
  document.querySelectorAll(".info-fundal").forEach((x) => x.remove());
  if (ancora) { ancora.setAttribute("aria-expanded", "false"); try { ancora.focus({ preventScroll: true }); } catch (_) { /* nimic */ } ancora = null; }
}

function deschide(b, titlu, elemente) {
  if (popup && ancora === b) { inchide(); return; }
  inchide();
  ancora = b; b.setAttribute("aria-expanded", "true");
  const paragrafe = (t) => String(t).split("\n").map((x) => h("p", { text: x }));
  const x = h("button", { class: "info-x", type: "button", "aria-label": "Închide explicația", onclick: (ev) => { ev.stopPropagation(); inchide(); } }, "×");
  popup = h("div", { class: "info-pop", role: "dialog", "aria-label": "Explicații: " + titlu },
    h("div", { class: "info-maner", "aria-hidden": "true" }),
    h("div", { class: "info-cap" }, h("b", { text: titlu }), x),
    h("div", { class: "info-lista" }, elemente.map((it) => h("div", { class: "info-sec" },
      h("span", { class: "info-et", text: it.texte.slice(0, 3).join(" / ") }),
      h("div", { class: "info-ce" }, paragrafe(it.e[1])),
      it.e[2] ? h("p", { class: "info-ef" }, h("b", { text: "Efect: " }), it.e[2]) : null))));
  if (window.innerWidth < 640) document.body.append(h("div", { class: "info-fundal" }));
  document.body.append(popup);
  const lista = popup.querySelector(".info-lista"); if (lista) lista.scrollTop = 0;
  pozitioneaza();
  x.focus({ preventScroll: true });
}

// Pe telefon: foaie jos; pe laptop: lângă butonul „i”, în interiorul ecranului
function pozitioneaza() {
  if (!popup || !ancora) return;
  if (window.innerWidth < 640) { popup.classList.add("info-jos"); popup.style.cssText = ""; return; }
  popup.classList.remove("info-jos");
  const r = ancora.getBoundingClientRect(), pw = popup.offsetWidth, ph = popup.offsetHeight, m = 10;
  let stanga = r.left + r.width / 2 - pw / 2;
  stanga = Math.max(m, Math.min(stanga, window.innerWidth - pw - m));
  let sus = r.bottom + 8;
  if (sus + ph > window.innerHeight - m) sus = Math.max(m, r.top - ph - 8);
  popup.style.left = stanga + "px"; popup.style.top = sus + "px";
}

document.addEventListener("pointerdown", (ev) => { if (popup && !popup.contains(ev.target) && !(ancora && ancora.contains(ev.target))) inchide(); }, true);
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && popup) { ev.stopImmediatePropagation(); inchide(); } }, true);
window.addEventListener("resize", () => { pozitioneaza(); });
window.addEventListener("scroll", (ev) => { if (popup && !popup.contains(ev.target) && window.innerWidth >= 640) inchide(); }, true);
window.addEventListener("hashchange", () => { inchide(); incarcaDictionare().then(programeaza); });

function programeaza() {
  if (programat) return; programat = true;
  requestAnimationFrame(() => {
    programat = false;
    adaugaInfo(document.getElementById("continut"));
    adaugaInfo(document.getElementById("fereastra-activa"));
  });
}

export async function porneste() {
  if (window.__infoPornit) return; window.__infoPornit = true;
  await incarcaDictionare();
  new MutationObserver(programeaza).observe(document.body, { childList: true, subtree: true });
  programeaza();
}
