// Structura anului școlar (și Zile libere, Practică comasată, Orar profesori) – explicațiile butoanelor.
export default [
  [/^\+ Adaugă perioadă( de practică comasată)?$|^\+ Adaugă /, "Deschide formularul pentru o perioadă nouă (de exemplu o vacanță, un modul sau o practică comasată).", "După salvare apare în structura anului și se ține cont de ea în pontaj și în orar."],
  ["Modifică", "Deschide perioada de pe rând pentru modificare.", "După salvare, modificarea se vede în structura anului.", { unde: "main, .vz" }],
  ["Șterge", "Șterge perioada de pe rând.", "Perioada dispare din structura anului. Se cere confirmare."],
  ["Adaugă", "Salvează perioada nouă.", "Perioada apare în listă."],
  ["Salvează", "Salvează modificările perioadei.", "Modificarea apare în listă."],
  ["Renunță", "Închide formularul fără să salvezi.", "Nu se modifică nimic."],
  ["+ Adaugă zi liberă", "Adaugă o zi liberă (a școlii sau stabilită de minister).", "Ziua nu se mai numără ca zi lucrătoare în pontaj."],
  ["🖨 Tipărește", "Pregătește pentru tipărire ce ai pe ecran.", "Se deschide fereastra de tipărire."]
];
