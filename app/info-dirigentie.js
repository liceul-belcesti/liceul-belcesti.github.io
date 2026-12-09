// Dirigenție – explicațiile butoanelor.
export default [
  [/.+/, "Deschide clasa: lista elevilor ei.", "Doar schimbi pagina.", { unde: ".ev-clasa-card", titlu: "Cartonașul unei clase" }],
  [/^Clasele$/, "Te întoarce la lista claselor.", "Doar schimbi pagina.", { unde: ".ev-inapoi" }],
  ["Adaugă", "Adaugă în clasă elevul al cărui nume l-ai scris în câmp (nume și prenume).", "Elevul apare în lista clasei, inclusiv în „Evaluare clase”, la profesorii care predau la clasă. Un nume deja existent nu se dublează."],
  ["Lipește lista din Excel", "Deschide o fereastră în care lipești o coloană cu numele elevilor, câte un nume pe rând.", "Nu se adaugă nimic până nu apeși „Adaugă elevii”."],
  ["Adaugă elevii", "Adaugă toți elevii găsiți în textul lipit.", "Numele deja existente se sar, iar numerele de ordine se ignoră. O clasă poate avea cel mult 60 de elevi."],
  ["Modifică", "Deschide o fereastră în care corectezi numele elevului.", "După „Salvează”, numele se schimbă peste tot unde apare lista clasei.", { unde: ".ev-elev" }],
  ["Salvează", "Salvează numele corectat.", "Numele nou apare în lista clasei."],
  ["Șterge", "Scoate elevul din lista clasei (se cere confirmare).", "Elevul dispare din lista clasei, inclusiv din „Evaluare clase”.", { unde: ".ev-elev" }]
];
