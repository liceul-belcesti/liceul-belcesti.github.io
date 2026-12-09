// Registrul de documente – explicațiile butoanelor.
export default [
  ["+ Înregistrare nouă", "Deschide formularul pentru o înregistrare nouă în registru: de la cine / către cine, conținut, fișiere.", "Primești automat următorul număr de înregistrare."],
  ["Înregistrează", "Salvează înregistrarea cu numărul primit.", "Înregistrarea apare în registru; numărul nu se mai schimbă."],
  ["Salvează", "Salvează modificările înregistrării.", "Înregistrarea se actualizează; numărul rămâne același."],
  ["Tipărește registrul", "Pregătește registrul anului ales pentru tipărire.", "Se deschide fereastra de tipărire; nu se schimbă date."],
  ["Descarcă CSV", "Descarcă registrul într-un fișier CSV, care se deschide în Excel.", "Obții o copie; nu se schimbă nimic în platformă."],
  ["Registrul semnăturilor electronice", "Deschide registrul semnăturilor electronice ale documentelor.", "Doar vezi lista și verificarea ei."],
  ["← Registrul de documente", "Te întoarce la registrul de documente.", "Doar schimbi pagina."],
  ["Începe registrul de la zero", "Șterge toate înregistrările registrului, din toți anii, și reîncepe numerotarea de la 1.", "Acțiune definitivă, doar pentru administrator. Trebuie să scrii cuvântul ȘTERGE."],
  ["Șterge tot registrul", "Confirmă ștergerea întregului registru.", "Toate înregistrările și istoricul lor se șterg definitiv; următorul număr este 1."],
  ["Editează", "Modifică datele înregistrării (emitent, conținut etc.).", "Numărul rămâne același; modificarea se păstrează în istoric."],
  ["Adaugă sub acest număr", "Creează un număr suplimentar sub unul existent (de exemplu 57/1).", "Se adaugă un rând nou legat de numărul ales."],
  ["Anulează înregistrarea", "Anulează înregistrarea, cu motiv scris.", "Numărul rămâne în registru, marcat anulat, cu motivul și data."],
  ["Confirmă anularea", "Anulează înregistrarea cu motivul scris.", "Înregistrarea apare ca anulată; numărul nu se reutilizează."],
  ["Șterge înregistrarea", "Șterge conținutul înregistrării.", "Rândul rămâne în registru doar cu numărul și data, gol. Nu se mai poate anula. Se cere confirmare."],
  [/^📎/, "Descarcă fișierul atașat înregistrării.", "Se salvează o copie pe dispozitiv."]
];
