// Orar – explicațiile butoanelor.
export default [
  ["Profesori", "Arată orarul pe profesori.", "Doar schimbi ce vezi."],
  ["Clase", "Arată orarul pe clase.", "Doar schimbi ce vezi."],
  ["‹", "Treci la ziua sau săptămâna dinainte.", "Doar schimbi ce vezi.", { titlu: "‹ Înapoi în timp" }],
  ["›", "Treci la ziua sau săptămâna următoare.", "Doar schimbi ce vezi.", { titlu: "› Înainte în timp" }],
  [/^🖨 Tipărește orarul$/, "Deschide opțiunile de tipărire a orarului (cu sau fără serviciul pe școală).", "După ce alegi, se deschide fereastra de tipărire; nu se schimbă nimic în orar."],
  [/^Orarul /, "Tipărește orarul în varianta aleasă.", "Se deschide fereastra de tipărire."],
  [/^🖨 Tipărește$/, "Tipărește orarul alesului (profesor sau clasă), în varianta selectată alături.", "Se deschide fereastra de tipărire."],
  ["Azi", "Te duce la ziua de azi.", "Doar schimbi ce vezi."],
  [/^(Ziua|Săptămâna) (precedentă|următoare)$/, "Treci la ziua sau săptămâna alăturată.", "Doar schimbi ce vezi."],
  ["Deschide ziua ›", "Deschide ziua aleasă, cu toate orele ei.", "Doar schimbi ce vezi."]
];
