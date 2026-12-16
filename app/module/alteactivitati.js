// Alte activități: activități educative din tot anul (excursii, concursuri, proiecte, vizite). Pagină în lucru.
import { h, umple } from "../core.js?v=20261216a";
import { capPagina } from "../ui.js?v=20261216a";
export const randeaza = (zona) => {
  umple(zona, capPagina("Alte activități", "Excursii, concursuri, proiecte, vizite"),
    h("div", { class: "card" }, h("p", { text: "Pagina este în lucru. Aici vor fi propuse și raportate activitățile educative din tot anul." })));
};
