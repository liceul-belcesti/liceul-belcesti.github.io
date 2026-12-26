// Rezumatul săptămânii – explicațiile butoanelor.
export default [
  ["Arată numele", "Arată lista completă a persoanelor din rând.", "Doar o afișezi; nu se schimbă nimic."],
  ["Ascunde numele", "Strânge din nou lista persoanelor.", "Doar o ascunzi; nu se schimbă nimic."],
  [/Anterioară/, "Calculează rezumatul pentru săptămâna de dinainte.", "Se afișează datele din acea săptămână; nu se trimite nimic."],
  [/^Aceasta$/, "Revine la săptămâna curentă (sâmbăta și duminica, la cea următoare).", "Se afișează datele de acum; nu se trimite nimic."],
  [/Următoare/, "Calculează rezumatul pentru săptămâna următoare.", "Se afișează datele din acea săptămână; nu se trimite nimic."]
];
