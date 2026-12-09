// Azi în școală – explicațiile butoanelor.
export default [
  ["Profesori", "Arată orarul pe profesori.", "Doar schimbi ce vezi."],
  ["Clase", "Arată orarul pe clase.", "Doar schimbi ce vezi."],
  ["‹", "Treci la ziua sau săptămâna dinainte.", "Doar schimbi ce vezi.", { titlu: "‹ Înapoi în timp" }],
  ["›", "Treci la ziua sau săptămâna următoare.", "Doar schimbi ce vezi.", { titlu: "› Înainte în timp" }],
  ["＋ Absență", "Deschide formularul prin care înregistrezi o absență (cerere de învoire).", "Se deschide pagina de cereri; cererea o trimiți de acolo."],
  ["Astăzi", "Te întoarce la ziua de azi.", "Doar schimbi ce vezi."],
  [/^(Ziua|Săptămâna) (precedentă|următoare)$/, "Treci la ziua sau săptămâna alăturată.", "Doar schimbi ce vezi."],
  ["Azi", "Te întoarce la ziua de azi.", "Doar schimbi ce vezi."],
  ["Deschide ziua ›", "Deschide ziua aleasă, cu toate orele ei.", "Doar schimbi ce vezi."]
];
