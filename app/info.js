// Butonul „i” din cerc: lângă butoanele cunoscute apare un „i”; la click se deschide o explicație (ce face butonul și care e efectul).
// Explicațiile stau în fișiere separate (info-*.js), ca să se poată completa fără să se atingă modulele.
// Formatul unei intrări: [potrivire, ceFace, efect?, { in: /context/, titlu: "…" }?]
//  - potrivire: text exact (fără diferență între litere mari/mici) sau expresie regulată, comparată cu textul butonului
//  - unde: opțional, selector CSS al unui element-părinte în care trebuie să fie butonul (de exemplu „.ex-pregatire”)
//  - in: opțional, se potrivește cu titlul ferestrei în care e butonul sau cu titlul cardului lui (pentru butoane cu același nume și efecte diferite)
import { h } from "./core.js?v=20261209v";

const MODULE_FISIERE = {
  evnat: ["info-examen"], bacalaureat: ["info-examen"],
  cereri: ["info-cereri"], calendar: ["info-calendar"], anunturi: ["info-anunturi"], documente: ["info-documente"],
  ecrane: ["info-ecrane"], registru: ["info-registru"], utilizatori: ["info-utilizatori"], wifi: ["info-wifi"],
  evaluare: ["info-evaluare"], orarmeu: ["info-orarmeu"]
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
    try { const m = await import("./" + f + ".js?v=20261209v"); dictionare.set(f, m.default || []); } catch (_) { /* fără explicații pentru acest modul */ }
  }
  intrari = fisiere.flatMap((f) => dictionare.get(f) || []);
  gen++;
}

const SELECTOR = "button, a.btn, [role=tab], [role=button]";
const eliminaCifre = (t) => t.replace(/\s*\(\d+\)\s*$/, "");

// Titlul ferestrei sau al cardului în care se află elementul
function context(el) {
  const foaie = el.closest(".foaie");
  if (foaie) { const t = foaie.querySelector("h2"); return t ? norm(t.textContent) : ""; }
  const card = el.closest(".card, .bd-card");
  if (card) { const t = card.querySelector("b, h2, h3"); return t ? norm(t.textContent) : ""; }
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

const perechi = new Map(); // [„i”, butonul lui]
const vizibil = (el) => !!(el.offsetParent || getComputedStyle(el).position === "fixed") && el.getClientRects().length > 0;

// „i” nu intră niciodată în fluxul paginii (ca să nu strice aranjarea): stă deasupra, în dreapta butonului.
// Butoanele late (de la 140 px) îl au înăuntru, în dreapta; cele mici îl au pe colțul de sus-dreapta.
const lat = (el) => el.offsetWidth >= 140;
function plaseaza(b, el) {
  if (!el.isConnected) { b.remove(); perechi.delete(b); return; }
  b.hidden = !vizibil(el);
  if (b.hidden) return;
  if (lat(el)) {
    b.style.left = (el.offsetLeft + el.offsetWidth - 28) + "px";
    b.style.top = (el.offsetTop + Math.max(4, (el.offsetHeight - 20) / 2)) + "px";
  } else {
    b.style.left = (el.offsetLeft + el.offsetWidth - 13) + "px";
    b.style.top = (el.offsetTop - 7) + "px";
  }
}
function reposiționeaza() { perechi.forEach((el, b) => plaseaza(b, el)); }

function adaugaInfo(radacina) {
  if (!radacina) return;
  radacina.querySelectorAll(SELECTOR).forEach((el) => {
    if (el.dataset.info === "ok" || el.dataset.info === String(gen) || el.closest(".info-pop") || el.classList.contains("info-i") || el.closest("[data-fara-info]")) return;
    if (el.closest(".bl-nav, .nav-jos, .bara-laterala")) return; // meniul principal are descrierile pe pagina Acasă
    if (el.getAttribute("role") === "tab" && !el.classList.contains("ev-sect-t")) return; // filele mici doar schimbă vizualizarea
    if (!vizibil(el)) return;
    const g = gaseste(el);
    el.dataset.info = g ? "ok" : String(gen);
    if (!g) { if (window.__infoLipsa) window.__infoLipsa.add(modulCurent() + " | " + g_text(el) + " @ " + (el.parentElement ? el.parentElement.className : "") + " / " + (el.closest(".foaie") ? "dialog:" + ((el.closest(".foaie").querySelector("h2") || {}).textContent || "") : (context(el) || "-"))); return; }
    const [, ceFace, efect, o] = g.e;
    const titlu = (o && o.titlu) || eliminaCifre(g.text);
    if (lat(el)) el.classList.add("info-cu-i");
    const b = h("button", { class: "info-i", type: "button", "aria-label": "Ce face: " + titlu, "aria-haspopup": "dialog", "aria-expanded": "false", title: "Ce face acest buton" }, h("span", { "aria-hidden": "true", text: "i" }));
    b.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); deschide(b, titlu, ceFace, efect); });
    b.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    el.after(b);
    perechi.set(b, el);
    plaseaza(b, el);
  });
}
const g_text = (el) => norm(el.getAttribute("aria-label") && !norm(el.textContent) ? el.getAttribute("aria-label") : el.textContent).slice(0, 80);

function inchide() {
  if (!popup) return;
  popup.remove(); popup = null;
  if (ancora) { ancora.setAttribute("aria-expanded", "false"); try { ancora.focus({ preventScroll: true }); } catch (_) { /* nimic */ } ancora = null; }
}

function deschide(b, titlu, ceFace, efect) {
  if (popup && ancora === b) { inchide(); return; }
  inchide();
  ancora = b; b.setAttribute("aria-expanded", "true");
  const paragrafe = (t) => String(t).split("\n").map((x) => h("p", { text: x }));
  const x = h("button", { class: "info-x", type: "button", "aria-label": "Închide explicația", onclick: (ev) => { ev.stopPropagation(); inchide(); } }, "×");
  popup = h("div", { class: "info-pop", role: "dialog", "aria-label": "Explicație: " + titlu },
    h("div", { class: "info-cap" }, h("b", { text: titlu }), x),
    h("div", { class: "info-sec" }, h("span", { class: "info-et", text: "Ce face" }), paragrafe(ceFace)),
    efect ? h("div", { class: "info-sec" }, h("span", { class: "info-et", text: "Efect" }), paragrafe(efect)) : null);
  document.body.append(popup);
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
window.addEventListener("resize", () => { pozitioneaza(); reposiționeaza(); });
window.addEventListener("scroll", (ev) => { if (popup && !popup.contains(ev.target) && window.innerWidth >= 640) inchide(); }, true);
window.addEventListener("hashchange", () => { inchide(); incarcaDictionare().then(programeaza); });

function programeaza() {
  if (programat) return; programat = true;
  requestAnimationFrame(() => {
    programat = false;
    adaugaInfo(document.getElementById("continut"));
    adaugaInfo(document.getElementById("fereastra-activa"));
    reposiționeaza();
    setTimeout(reposiționeaza, 300);
  });
}

export async function porneste() {
  if (window.__infoPornit) return; window.__infoPornit = true;
  await incarcaDictionare();
  new MutationObserver(programeaza).observe(document.body, { childList: true, subtree: true });
  if (window.ResizeObserver) new ResizeObserver(() => reposiționeaza()).observe(document.body);
  programeaza();
}
