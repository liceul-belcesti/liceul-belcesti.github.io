// Culorile butoanelor, aceleași peste tot, după rolul butonului (recunoscut din textul lui):
//  inainte = verde (Salvează, Trimite, Aprobă, Continuă…), inapoi = albastru (Înapoi, Renunță, Anulează, Închide…),
//  pericol = roșu (Șterge, Respinge…), atentie = portocaliu (Editează, Schimbă, Redeschide…), obisnuit = turcoaz (Adaugă, Deschide, Arată…).
// Rolul se pune ca atribut data-rol; culorile stau în stil.css. Butoanele care nu se recunosc rămân cum erau.
const REGULI = [
  ["pericol", /^(refuz|sterge|stergere|respinge|respingere|elimina|scoate|retrage|revoca|dezactiveaza|opreste|goleste|deconecteaza|renunta definitiv)\b/],
  ["inapoi", /^(inapoi|renunt|anulea|anular|inchid|nu\b|lasa asa|mai tarziu|anterio|revino|iesi|iesire)/],
  ["inainte", /^(accept|reactiveaza|restaureaza|salveaza|salvare|trimite|trimitere|aproba|aprobare|continua|confirma|confirmare|urmato|mai departe|genereaza|creeaza|publica|finalizeaza|porneste|activeaza|aplica|importa|gata|da\b|am notat|inregistreaza|semneaza|depune|solicita|cere\b|raspunde|accepta|inainte|pregateste|predau|incepe|adauga in|trimit)/],
  ["atentie", /^(editeaza|modifica|schimba|redeschide|reseteaza|redenumeste|corecteaza|recorecteaza|inlocuieste|muta|reia|reface|refa)/],
  ["obisnuit", /^(adauga|deschide|arata|ascunde|vezi|descarca|tipareste|printeaza|exporta|copiaza|cauta|selecteaza|alege|incarca|ataseaza|previzualizeaza|detalii|filtreaza|actualizeaza|reincarca|aceasta|toate)/]
];
const curat = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^[^a-z]+/, "").replace(/\s+/g, " ").trim();

function rolul(b) {
  if (b.classList.contains("pericol")) return "pericol";
  if (b.hasAttribute("aria-pressed") || b.hasAttribute("aria-selected")) return "";
  const t = curat(b.textContent);
  if (!t) return "";
  for (const [rol, re] of REGULI) if (re.test(t)) return rol;
  return "";
}
function coloreaza(b) {
  const r = rolul(b);
  if (r) b.dataset.rol = r; else delete b.dataset.rol;
}
function scaneaza(radacina) {
  if (!radacina || radacina.nodeType !== 1) return;
  if (radacina.matches && radacina.matches(".btn")) coloreaza(radacina);
  radacina.querySelectorAll && radacina.querySelectorAll(".btn").forEach(coloreaza);
}
export function pornesteCulorile() {
  scaneaza(document.body);
  new MutationObserver((lista) => {
    for (const m of lista) {
      if (m.type === "childList") {
        m.addedNodes.forEach((n) => { if (n.nodeType === 1) scaneaza(n); });
        const p = m.target.closest && m.target.closest(".btn");
        if (p) coloreaza(p);
      } else if (m.type === "characterData") {
        const p = m.target.parentElement && m.target.parentElement.closest(".btn");
        if (p) coloreaza(p);
      }
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
