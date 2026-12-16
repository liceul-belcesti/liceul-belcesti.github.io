// Săptămâna Verde: aceeași pagină din versiunea veche, doar fila Săptămâna Verde (vezi vechi-gazda.js).
import { monteaza } from "../vechi-gazda.js?v=20261216t";
export const randeaza = (zona) => monteaza(zona, "altfel", "saptamanaverde", { tab: "saptamana_verde" });
