// Ajutor: asistent care explică platforma (doar administratorul; verificat și pe server, în funcția „ajutor”).
import { db, h, umple } from "./core.js?v=20261209zi";
import { fereastra } from "./ui.js?v=20261209zi";

const conv = []; // conversația rămâne cât timp pagina e deschisă
const SALUT = "Salut! Întreabă-mă, de exemplu: „cum generez graficul de serviciu?” sau „cum adaug un concediu de creștere a copilului?”.";

export function deschideAjutor() {
  let ocupat = false;
  const zona = h("div", { class: "aj-mesaje", "aria-live": "polite" });
  const camp = h("textarea", { rows: 2, maxlength: 2000, placeholder: "Întreabă ceva despre platformă…", "aria-label": "Întrebarea ta" });
  const trimite = h("button", { class: "btn", type: "submit", text: "Trimite" });
  const bula = (cls, text) => { const d = h("div", { class: "aj-m " + cls, text }); zona.append(d); zona.scrollTop = zona.scrollHeight; return d; };
  const gol = () => umple(zona, h("p", { class: "aj-gol", text: SALUT }));
  if (conv.length) conv.forEach((c) => bula(c.rol === "user" ? "eu" : "el", c.text)); else gol();
  const form = h("form", { class: "aj-form", onsubmit: async (ev) => {
    ev.preventDefault();
    const t = camp.value.trim(); if (!t || ocupat) return;
    if (!conv.length) umple(zona);
    ocupat = true; trimite.disabled = true;
    conv.push({ rol: "user", text: t }); bula("eu", t); camp.value = "";
    const gand = bula("el", "Se gândește…");
    let raspuns = "", eroare = "";
    try {
      const { data, error } = await db.functions.invoke("ajutor", { body: { mesaje: conv.slice(-12) } });
      if (error) {
        eroare = "Nu am putut obține răspunsul. Încearcă din nou.";
        try { const j = await error.context.json(); if (j && j.eroare) eroare = j.eroare; } catch (_) { /* mesaj general */ }
      } else if (data && data.raspuns) raspuns = data.raspuns;
      else eroare = (data && data.eroare) || "Nu am primit un răspuns. Încearcă din nou.";
    } catch (_) { eroare = "Nu am putut obține răspunsul. Încearcă din nou."; }
    gand.remove();
    if (raspuns) { conv.push({ rol: "assistant", text: raspuns }); bula("el", raspuns); }
    else { conv.pop(); bula("err", eroare); camp.value = t; }
    ocupat = false; trimite.disabled = false; camp.focus();
  } }, camp, trimite);
  camp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); } });
  const sterge = h("button", { class: "btn neutru mic", type: "button", text: "Conversație nouă", onclick: () => { if (ocupat) return; conv.length = 0; gol(); camp.focus(); } });
  fereastra("Ajutor", h("div", { class: "aj" }, zona, form, h("p", { class: "mic", text: "Ajutorul explică platforma. Nu vede date despre angajați, elevi sau orar." }), h("div", { class: "rand-btn" }, sterge)), { focus: "textarea" });
}
