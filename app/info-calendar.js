// Calendarul meu – explicațiile butoanelor.
export default [
  [/^Adaugă$/, "Adaugă un memento sau un task personal, la data aleasă.", "Apare în calendarul tău; doar tu îl vezi. Dacă alegi notificare, primești anunț pe telefon (sau pe e-mail)."],
  ["Adaugă pe această zi", "Adaugă un memento sau un task pe ziua selectată.", "Apare în calendarul tău la acea zi."],
  ["Azi", "Te duce la luna și ziua de azi.", "Doar schimbi ce vezi."],
  ["Luna anterioară", "Arată luna dinainte.", "Doar schimbi ce vezi."],
  ["Luna următoare", "Arată luna următoare.", "Doar schimbi ce vezi."],
  [/^Task făcut:/, "Bifează taskul ca făcut (sau îl redeschizi).", "Taskul apare tăiat când e făcut și nu mai e socotit întârziat.", { titlu: "Task făcut" }],
  ["Salvează", "Salvează mementoul sau taskul.", "Apare în calendarul tău, cu notificarea aleasă."],
  ["Șterge", "Șterge definitiv elementul din calendar.", "Elementul dispare. Se cere confirmare."]
];
