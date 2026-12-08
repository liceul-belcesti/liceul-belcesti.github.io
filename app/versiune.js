// Actualizare automată: aplicația verifică din când în când dacă s-a publicat o versiune nouă.
// Nu reîncarcă pagina în timp ce lucrezi; arată o bandă „Versiune nouă” și, dacă ai lăsat aplicația
// în fundal mai mult de 10 minute, se actualizează singură la revenire.
const VERIFICA_LA = 5 * 60 * 1000, FUNDAL_MAX = 10 * 60 * 1000;
const curenta = () => { const s = document.querySelector('script[type="module"][src*="main.js"]'); const m = s && /[?&]v=([0-9A-Za-z]+)/.exec(s.getAttribute("src") || ""); return m ? m[1] : null; };
let banda = null, ascunsLa = 0, ultima = 0;

async function ceaNoua() {
  try {
    const r = await fetch("index.html?_=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return null;
    const m = /main\.js\?v=([0-9A-Za-z]+)/.exec(await r.text());
    return m ? m[1] : null;
  } catch (_) { return null; }
}
const reincarca = () => { try { location.reload(); } catch (_) { location.href = location.pathname; } };
function arataBanda() {
  if (banda) return;
  banda = document.createElement("div");
  banda.className = "versiune-noua"; banda.setAttribute("role", "status");
  const t = document.createElement("span"); t.textContent = "A apărut o versiune nouă a aplicației.";
  const b = document.createElement("button"); b.type = "button"; b.className = "btn mic"; b.textContent = "Actualizează acum"; b.addEventListener("click", reincarca);
  banda.append(t, b); document.body.appendChild(banda);
}
async function verifica(dupaFundal) {
  const acum = curenta(); if (!acum || Date.now() - ultima < 60000) return;
  ultima = Date.now();
  const nou = await ceaNoua();
  if (!nou || nou === acum) return;
  if (dupaFundal) { reincarca(); return; }
  arataBanda();
}
export function pornesteActualizarea() {
  if (!curenta()) return;
  setInterval(() => { if (!document.hidden) verifica(false); }, VERIFICA_LA + Math.floor(Math.random() * 30000));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { ascunsLa = Date.now(); return; }
    const lipsa = ascunsLa ? Date.now() - ascunsLa : 0; ascunsLa = 0;
    verifica(lipsa > FUNDAL_MAX);
  });
  setTimeout(() => verifica(false), 20000);
}
