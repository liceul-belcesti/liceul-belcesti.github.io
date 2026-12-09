// Explicații comune, valabile în orice modul.
export default [
  [/^Renunț[ăa]?$/, "Închide fereastra sau formularul fără să salvezi nimic.", "Nu se modifică nimic."],
  [/^Mai târziu$/, "Amână acțiunea propusă.", "Fereastra se închide; ți se va propune din nou mai târziu."],
  // ---------- Fereastra „Contul meu” ----------
  [/^.+$/, "Alegi cu ce rol vezi meniul și opțiunile („Toate” = toate rolurile contului tău).", "Se schimbă doar ce vezi; drepturile contului rămân aceleași.", { unde: ".segment[aria-label='Vezi platforma ca']", titlu: "Vezi platforma ca…" }],
  ["Automat", "Aspectul urmează setarea dispozitivului (luminos sau întunecat).", "Se aplică imediat și rămâne ales pe acest dispozitiv.", { unde: ".segment[aria-label='Tema']" }],
  ["Luminos", "Folosește mereu aspectul luminos.", "Se aplică imediat și rămâne ales pe acest dispozitiv.", { unde: ".segment[aria-label='Tema']" }],
  ["Întunecat", "Folosește mereu aspectul întunecat.", "Se aplică imediat și rămâne ales pe acest dispozitiv.", { unde: ".segment[aria-label='Tema']" }],
  ["Ajutor (asistentul platformei)", "Deschide asistentul care răspunde la întrebări despre platformă.", "Se deschide o fereastră de conversație."],
  ["Reîmprospătează pagina", "Reîncarcă pagina.", "Se încarcă din nou ultima versiune a platformei; ce nu ai salvat se pierde."],
  ["Ieși din cont", "Te deconectează din platformă.", "Trebuie să te autentifici din nou ca să revii."]
];
