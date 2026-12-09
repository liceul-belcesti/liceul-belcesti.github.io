// Orarul meu – explicațiile butoanelor.
export default [
  ["Deschide ziua ›", "Deschide ziua aleasă, cu toate orele ei.", "Doar schimbi ce vezi."],
  ["Azi", "Te duce la ziua de azi.", "Doar schimbi ce vezi."],
  ["Ziua", "Arată orarul pe zile.", "Doar schimbi ce vezi."],
  ["Săptămâna", "Arată orarul pe săptămâni.", "Doar schimbi ce vezi."],
  [/^(Ziua|Săptămâna) (precedentă|următoare)$/, "Treci la ziua sau săptămâna alăturată.", "Doar schimbi ce vezi."]
];
