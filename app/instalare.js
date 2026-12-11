// Instalarea aplicației pe telefon, direct de pe ecranul de autentificare.
// Android (Chrome) și Windows (Chrome, Edge): butonul pornește instalarea; pictograma „Școala” apare singură pe ecranul telefonului sau pe desktop.
// iPhone / iPad: Apple nu permite instalarea automată dintr-o pagină, deci butonul arată cei 3 pași.
import { h } from "./core.js?v=20261209zg";

const ua = navigator.userAgent || "";
const eIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const eAndroid = /Android/i.test(ua);
const eEdge = /Edg\//.test(ua);
// Calculator cu Chrome sau Edge (Windows, macOS, Linux): se pot instala ca aplicație.
const eCalculator = !eIos && !eAndroid && /Chrome\/|Edg\//.test(ua);
const eInstalata = () => !!(navigator.standalone || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches));
// Browserele din interiorul altor aplicații (Facebook, Messenger, Viber, WhatsApp etc.) nu pot instala nimic.
const eInterior = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Viber|Snapchat|TikTok|\bwv\)/i.test(ua);

export function butonInstalare() {
  if (eInstalata() || !(eIos || eAndroid || eCalculator || window.__instaleaza)) return null;
  const info = h("p", { class: "sub", role: "status", hidden: true });
  const pasi = h("div", { class: "instaleaza-pasi", hidden: true });
  const arataPasi = () => {
    const lista = eIos
      ? [eInterior ? "Deschide această pagină în Safari (din meniul aplicației în care ești acum), apoi revino aici." : null,
         "Apasă butonul Partajează (pătratul cu săgeată în sus): în Safari e jos pe ecran, în Chrome e sus.",
         "Derulează meniul și alege „Adaugă pe ecranul principal”.",
         "Apasă „Adaugă”. Pictograma „Școala” apare pe ecranul telefonului."]
      : eCalculator
      ? [eEdge ? "Apasă meniul ⋯ din dreapta sus a browserului, apoi Aplicații." : "Apasă meniul ⋮ din dreapta sus a browserului, apoi „Salvează și partajează” (sau „Trimite, salvează și partajează”).",
         eEdge ? "Alege „Instalează acest site ca aplicație”." : "Alege „Instalează pagina ca aplicație” (sau „Instalează Spațiul digital al școlii”).",
         "Confirmă cu „Instalează”. Aplicația „Școala” se deschide într-o fereastră proprie, iar pictograma apare în meniul Start și poate fi fixată pe bara de activități sau pe desktop."]
      : [eInterior ? "Deschide această pagină în Chrome (din meniul aplicației în care ești acum), apoi apasă din nou butonul de instalare." : null,
         "Apasă meniul ⋮ din colțul browserului.",
         "Alege „Instalează aplicația” (sau „Adaugă pe ecranul principal”).",
         "Confirmă cu „Instalează”. Pictograma „Școala” apare pe ecranul telefonului."];
    pasi.replaceChildren(
      h("p", { class: "sub", text: eIos ? "Pe iPhone, instalarea se face în 3 pași (Apple nu permite instalarea automată):" : "Instalează în 3 pași:" }),
      h("ol", null, lista.filter(Boolean).map((t) => h("li", { text: t }))));
    pasi.hidden = false;
  };
  const buton = h("button", { class: "btn sec lat", type: "button", text: eCalculator ? "Instalează aplicația pe calculator" : "Instalează aplicația pe telefon", onclick: async () => {
    info.hidden = true;
    const ev = window.__instaleaza;
    if (!eIos && ev) {
      window.__instaleaza = null; // o cerere de instalare poate fi folosită o singură dată
      try {
        await ev.prompt();
        const r = await ev.userChoice;
        if (r && r.outcome === "accepted") { pasi.hidden = true; info.textContent = eCalculator ? "Se instalează. Caută aplicația „Școala” în meniul Start." : "Se instalează. Caută pictograma „Școala” pe ecranul telefonului."; info.hidden = false; return; }
      } catch (_) { /* arătăm pașii manuali mai jos */ }
    }
    arataPasi();
  } });
  const zona = h("section", { class: "instaleaza" }, h("div", { class: "sep", text: eCalculator ? "aplicație pe calculator" : "aplicație pe telefon" }), buton, info, pasi);
  window.addEventListener("appinstalled", () => { if (zona.isConnected) { zona.replaceChildren(h("p", { class: "sub", text: (eCalculator ? "Aplicația este instalată. Caută-o în meniul Start: „Școala”." : "Aplicația este instalată. Caută pictograma „Școala” pe ecranul telefonului.") })); } }, { once: true });
  return zona;
}
