// Formularul de cerere, tipărirea și panoul conducerii: mutate din versiunea veche (vezi vechi-gazda.js).
import { monteaza } from "../vechi-gazda.js?v=20261209zd";
export const randeaza = (zona) => {
  let o; try { o = JSON.parse(sessionStorage.getItem("cereriOptiuni") || "null"); sessionStorage.removeItem("cereriOptiuni"); } catch (_) { o = null; }
  return monteaza(zona, "cereri", "cereri", o || undefined);
};
