// Gazda modulelor mutate din versiunea veche: montează motorul generat (vechi-motor.js) în pagina nouă.
import { h, umple, rolurileVazute, titluModul, descriereModul } from "./core.js?v=20261226i";
import { capPagina } from "./ui.js?v=20261226i";

const stilul = () => new Promise((gata) => {
  if (document.getElementById("stil-vechi")) return gata();
  const l = document.createElement("link"); l.id = "stil-vechi"; l.rel = "stylesheet"; l.href = "app/stil-vechi.css?v=20261226i";
  l.onload = l.onerror = () => gata(); document.head.append(l);
});
const naviga = (m) => { location.hash = m ? "#/m/" + m : "#/"; };

// sectiune = ce secțiune din versiunea veche se afișează; id = modulul din meniu (pentru titlu)
export async function monteaza(zona, sectiune, id, optiuni) {
  const [, motor] = await Promise.all([stilul(), import("./vechi-motor.js?v=20261226i")]);
  const roluri = rolurileVazute();
  const radacina = h("div", { class: "vz", "data-sectiune": sectiune });
  radacina.innerHTML = motor.HTML[sectiune];
  umple(zona, capPagina(titluModul(id, roluri), descriereModul(id, roluri)), radacina);
  const principal = radacina.querySelector("main.wrap"); if (principal) principal.classList.remove("hidden");
  const m = motor.porneste(radacina, {
    naviga, acasa: () => naviga(""),
    mele: () => { try { sessionStorage.setItem("cereriMele", "1"); } catch (_) { /* fără memorare */ } naviga("cereri"); },
    absenta: (data) => { try { sessionStorage.setItem("cereriOptiuni", JSON.stringify({ absenta: true, data: data || null })); } catch (_) { /* fără memorare */ } naviga("cereriform"); }
  });
  if (id === "administrare") { const b = radacina.querySelector("#bar-pontaj"); if (b) b.classList.add("hidden"); }
  try { await m.intra[id === "administrare" ? "administrare" : sectiune](optiuni); } catch (e) { m.curata(); throw e; }
  return m.curata;
}
