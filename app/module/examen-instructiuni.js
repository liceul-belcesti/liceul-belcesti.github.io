// Instrucțiunile pentru Evaluarea Națională și Bacalaureat, pe roluri: ce are de făcut fiecare, pas cu pas.
// Se completează rol cu rol; un rol fără instrucțiuni scrise încă nu are fila „Instrucțiuni”.

const lim = () => "1,00 punct, la toate probele, inclusiv la Matematică la Evaluarea Națională";

export function instructiuni(rol, tip) {
  const modul = tip === "en" ? "Evaluarea Națională" : "Bacalaureat";
  const nivel = tip === "en" ? "a VIII-a" : "a XII-a";
  if (rol === "conducere") {
    return {
      titlu: "Administrator și director",
      intro: "Tu pregătești proba, urmărești corectarea, aprobi decodificarea și legi lucrările de elevi. Pașii sunt în ordinea în care îi faci.",
      sectiuni: [
        { titlu: "Înainte de probă", pasi: [
          ["Verifică conturile", "Fiecare evaluator și fiecare asistent trebuie să aibă cont activ, asociat cu numele lui de angajat (Utilizatori → alegi contul → câmpul „Cine este (angajat)”). Fără această asociere contul nu apare în liste și nu vede proba."],
          ["Creează proba", "Meniu → " + modul + " → Probă nouă. Alege disciplina, scrie titlul și data, alege tipul lucrărilor (pasul următor), cei doi evaluatori (persoane diferite) și profesorii asistenți, apoi apasă Creează proba. Proba este pentru toți elevii clasei " + nivel + ", din toate clasele."],
          ["Alege tipul lucrărilor", "La Probă nouă alegi: Lucrări secretizate sau Lucrări nesecretizate. Secretizate: asistentul încarcă lucrarea după numărul de pe foaie, evaluatorii văd doar coduri și scriu obligatoriu numărul lucrării, iar la final tu legi numerele de elevi (decodificarea). Nesecretizate: asistentul încarcă lucrarea în dreptul fiecărui elev, din lista sălii lui; nu există număr și nici decodificare, iar rezultatele apar după ce le aprobi. Tipul se poate schimba la Organizare doar până se încarcă prima lucrare. La lucrări nesecretizate sălile și repartizarea elevilor sunt obligatorii."],
          ["Comisia și decizia", "Fila Comisia: încarci decizia de numire a comisiei (PDF) și adaugi membri cu funcții (președinte, secretar, membru etc.). Evaluatorii și asistenții se aleg în Organizare și apar singuri în listă. Modulele " + modul + " se văd doar de cei desemnați evaluator, asistent sau membru al comisiei (și de conducere)."],
          ["Verifică baremul", "Deschide proba → fila Barem. Compară structura cu baremul oficial primit și corectează itemii dacă diferă. La fiecare item de tip grilă completează răspunsul corect (a, b, c sau d). Apasă Salvează baremul. Fără răspunsurile corecte la grile, evaluatorii nu pot trimite lucrarea. Dacă schimbi baremul după ce au început corectarea, evaluatorii trebuie să redeschidă și să salveze din nou notele afectate. Evaluatorii văd baremul doar pentru citire; ca să-l modifice, trimit o cerere (fila Barem → Solicită modificarea baremului). Cererea ajunge la administrator, ca notificare și e-mail, iar în fila Barem o aprobă sau o respinge. Aprobarea se folosește o singură dată: după salvare, baremul se blochează din nou."],
          ["Completează lista elevilor", "Fila Elevii → Descarcă șablonul Excel → completează Clasa, Nume, Prenume → Importă din Excel. Clasele sunt cele din orar. Poți face asta și mai târziu, până la decodificare. Asistenții nu văd lista completă, ci doar elevii din sala lor."],
          ["Împarte sălile", "Fila Săli → Adaugă o sală: scrie numele sălii (de exemplu Sala 1), numărul de locuri și alege profesorii asistenți din ea. Un asistent poate fi într-o singură sală. Apoi repartizează elevii: Repartizează automat (alfabetic sau pe clase), sau alegi sala la fiecare elev, sau Descarcă lista în Excel → completezi coloana Sala → Importă din Excel. Rândurile cu Sala goală nu se modifică. Poți tipări listele pe săli, cu loc de semnătură, pentru uși și pentru procesul-verbal. Dacă proba are o singură sală, poți sări peste acest pas: asistenții încarcă atunci lucrările fără sală."],
          ["Spune fiecăruia ce are de făcut", "Asistenții văd sala lor și elevii din ea și marchează absenții. La lucrări secretizate scriu doar numărul de pe foaia lucrării când o încarcă; la lucrări nesecretizate apasă Încarcă lucrarea în dreptul elevului. Fișierul scanat începe cu o pagină neagră (de la scanner), apoi urmează prima pagină a lucrării, apoi răspunsurile: asistentul bifează ce conține fișierul și platforma ascunde automat paginile care nu se văd evaluatorilor. Evaluatorii văd doar coduri, fără nume. La lucrări secretizate văd prima pagină (cu numărul) dacă a fost scanată și scriu numărul lucrării înainte de notare; la lucrări nesecretizate văd lucrarea direct de la pagina a treia. Fiecare vede în platformă proba la care este desemnat."]
        ] },
        { titlu: "În ziua probei și la predarea lucrărilor", pasi: [
          ["Urmărește încărcarea", "Asistenții încarcă lucrările în fila Sala, pe măsură ce le scanează, și marchează elevii absenți din sala lor. Fila Săli îți arată, pentru fiecare sală, câți elevi are, câți sunt absenți și câte lucrări sunt încărcate; fila Sala arată fiecare lucrare cu sala ei. Compară numărul cu cel din procesul-verbal de predare. La fiecare lucrare încărcată, în fila Sala, ai trei butoane: Previzualizează (vezi toate paginile: pagina neagră, prima pagină și răspunsurile; evaluatorii nu le văd), Încarcă din nou (înlocuiește scanarea, de exemplu dacă a ieșit prost) și Șterge (lucrarea dispare și o poți încărca din nou). Le are și asistentul din sala lucrării. Nu se pot folosi după ce un evaluator a salvat nota acelei lucrări (evaluatorul o redeschide mai întâi) și nu după aprobarea rezultatelor. Fișierul vechi rămâne în stocare, dar nu mai este legat de nicio lucrare."],
          ["Încărcările neterminate", "Dacă la un număr apare „Încărcare neterminată”, asistentul trebuie să încarce din nou acea lucrare. O lucrare scanată greșit se poate încărca din nou cu același număr."],
          ["Schimbă o persoană", "Dacă un evaluator nu mai poate lucra: fila Organizare → alegi altă persoană → Salvează. Dacă un asistent lipsește: fila Săli → Modifică sala → scoți și adaugi asistenții. Un asistent scos dintr-o sală nu mai poate încărca din ea. Lucrările încărcate rămân. Noul evaluator preia și punctajele deja introduse pe locul respectiv (primul sau al doilea evaluator)."]
        ] },
        { titlu: "Corectarea", pasi: [
          ["Urmărește progresul", "Fila Corectare arată câte lucrări au nota trimisă de primul și de al doilea evaluator și câte au nota finală. Reîmprospăteaz-o din când în când. Nu vezi punctajele pe itemi. Notificările (clopoțelul și lista din pagina modulului, plus e-mailul) te anunță când un evaluator cere redeschiderea unei lucrări sau când evaluatorii nu ajung la un consens."],
          ["Diferența dintre evaluatori", "Nota finală este media celor două note, cu două zecimale, fără rotunjire. Diferența admisă este de " + lim(tip) + ". Administratorul poate alege altă valoare pentru fiecare probă (fila Organizare → Diferența maximă admisă), cât timp rezultatele nu sunt aprobate. Peste limită, lucrarea se întoarce automat la ambii evaluatori: fiecare primește (în aplicație și pe e-mail) lista itemilor la care punctajele diferă, fără valorile celuilalt, reanalizează și trimite din nou lucrarea."],
          ["Răspunsuri diferite la grile", "La grilă nu pot exista diferențe. Dacă al doilea evaluator trimite un răspuns diferit de al primului, este avertizat să reverifice și poate trimite oricum. Atunci primului evaluator i se redeschide automat lucrarea, cu lista itemilor de reverificat. Dacă și după reverificare răspunsurile rămân diferite, primești notificare (aplicație și e-mail) și lucrarea apare în fila Corectare cu mențiunea „Fără consens”: o poți redeschide pentru unul dintre evaluatori."],
          ["Diferența rămâne peste limită", "Dacă după reanalizare diferența este tot peste limită, primești notificare, în fila Corectare vezi ambele note și poți apăsa Acceptă media. La examenul real lucrarea ar merge la alți doi evaluatori; aici decizi tu. Butonul apare doar după ce ambii evaluatori au reanalizat."],
          ["Redeschiderea unei lucrări trimise", "După ce evaluatorul apasă Salvează și trimite, lucrarea nu o mai poate modifica el. Doar administratorul o redeschide, din fila Corectare: Redeschide pentru Ev. 1 sau Ev. 2 (poți scrie un motiv). Evaluatorul primește notificare în aplicație și pe e-mail. Evaluatorul poate cere redeschiderea cu butonul Solicită deschiderea lucrării; cererea ta apare în fila Corectare și îți vine notificare."],
          ["Lucrări nescanate (doar la lucrări secretizate)", "Un evaluator poate corecta și o lucrare care nu a fost scanată: apasă Evaluez o lucrare nescanată, scrie numărul de pe foaie și lucrarea se deschide pentru notare, fără pagini pe ecran; o corectează pe hârtie și trece punctajul în borderou. Lucrarea apare și la celălalt evaluator, cu același cod, după ce scrie și el numărul. În fila Corectare o vezi cu mențiunea „nescanată”. Dacă asistentul încarcă apoi scanarea cu același număr, lucrarea primește scanarea și își păstrează codul și punctajele. Dacă un număr a fost scris greșit și nimeni nu a salvat nota, în fila Corectare poți apăsa Șterge lucrarea nescanată."],
          ["Scanări necorespunzătoare", "Evaluatorul poate marca o scanare ca necorespunzătoare. În fila Sala apare „Scanare de refăcut” și asistentul o încarcă din nou. Urmărește să nu rămână lucrări în această stare."]
        ] },
        { titlu: "Decodificarea și rezultatele", pasi: [
          ["Aprobă decodificarea", "Când toate lucrările încărcate au nota finală, fila Rezultate → Aprobă decodificarea (la lucrări nesecretizate: Aprobă rezultatele, iar rezultatele pe elevi apar imediat, fără pasul următor). După aprobare punctajele se blochează și acțiunea nu se mai poate anula. Butonul se activează doar când toate lucrările încărcate au nota finală."],
          ["Leagă lucrările de elevi (doar la lucrări secretizate)", "Desigilează colțurile lucrărilor. În fila Rezultate alege, la fiecare număr de lucrare, elevul (lista îi arată întâi pe cei din sala în care a fost încărcată lucrarea), sau descarcă lista în Excel, completează clasa, numele și prenumele și importă fișierul. Un elev poate avea o singură lucrare."],
          ["Verifică", "Când scrie „Toate lucrările sunt legate”, verifică tabelul de rezultate. Elevii cu „Fără lucrare legată” sunt absenții sau cei a căror lucrare nu a fost încărcată (la lucrări nesecretizate: „Fără lucrare încărcată”)."],
          ["Tipărește sau descarcă", "Din fila Rezultate: Tipărește sau Descarcă în Excel."],
          ["Adeverințele membrilor comisiei", "Fila Adeverințe: apeși Generează (pentru toți sau pentru o persoană) și se deschide un formular: titlul activității, detaliile din paranteză (sau gol), data activității și funcția fiecărei persoane (evaluator, asistent, președinte, secretar…), cu previzualizarea textului. Apoi se generează adeverința, cu număr automat din Registratură și data zilei în care o generezi (generează-le în ziua probei). Adeverința apare la fiecare în Personal → Documentele mele și o poate tipări și din modulul probei. Poți tipări, modifica (titlul, detaliile, data sau funcția, cu același număr), retrage (dispare de la profesor, iar numărul rămâne anulat în Registratură) sau genera din nou o adeverință. O persoană nouă se adaugă întâi în fila Comisia."],
          ["Închiderea simulării și trimiterea notelor", "Fila Închidere și note (doar după ce ai aprobat rezultatele). Administratorul apasă Închide simularea, apoi Trimite notele: fiecare clasă ajunge la profesorul disciplinei și la dirigintele ei, în Personal → Documentele mele, cu nota fiecărui elev și punctajul pe itemi și subitemi (media celor doi evaluatori). Primesc și o notificare și un e-mail fără note. Cu Vezi raportul poți vedea și tipări raportul fiecărei clase; cu Retrage scoți accesul cuiva; cu Trimite unei alte persoane adaugi pe cineva negăsit în orar. Simularea se poate redeschide doar cât timp nu s-a trimis nimic."]
        ] },
        { titlu: "După probă", pasi: [
          ["Curăță", "O probă de test se șterge din lista probelor (Șterge), iar elevii de test din fila Elevii, ca să nu apară în probele reale. Fișierele scanate din Cloudflare nu se șterg încă automat odată cu proba."]
        ] }
      ],
      probleme: [
        ["Asistentul scrie „Nu ești repartizat într-o sală”", "Proba are săli, dar asistentul nu este adăugat la nicio sală. Fila Săli → Modifică sala → îl alegi."],
        ["Evaluatorul sau asistentul nu vede proba", "Contul lui nu este asociat cu un angajat (Utilizatori) sau nu este desemnat la această probă (Organizare)."],
        ["Clasa elevilor nu apare la import", "Clasa trebuie să existe în orar pentru acest nivel. Verifică orarul."],
        ["Evaluatorul nu poate trimite lucrarea", "Mai sunt câmpuri necompletate (platforma le arată și le marchează) sau în barem lipsește răspunsul corect la o grilă (fila Barem)."],
        ["Nu pot aproba decodificarea", "Încă există lucrări fără notă finală. Vezi în fila Corectare care."],
        ["Fișierul are alt număr de pagini decât se așteaptă", "Asistentul scrie numărul de pagini al lucrării fizice, fără pagina neagră, și bifează dacă fișierul începe cu pagina neagră și dacă prima pagină este în fișier. Platforma calculează singură câte pagini trebuie să aibă fișierul."],
        ["Mesajul „Încărcarea nu este activată”", "Lipsește adresa serverului de fișiere din platformă. Anunță administratorul tehnic."]
      ]
    };
  }
  return null;
}

export function instructiuniHtml(rol, tip) {
  const i = instructiuni(rol, tip);
  if (!i) return "";
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let n = 0;
  return "<h2>Instrucțiuni · " + e(i.titlu) + "</h2><p>" + e(i.intro) + "</p>" + i.sectiuni.map((s) => "<h3>" + e(s.titlu) + "</h3>" + s.pasi.map(([t, d]) => "<p><b>" + (++n) + ". " + e(t) + ".</b> " + e(d) + "</p>").join("")).join("") +
    "<h3>Dacă ceva nu merge</h3>" + i.probleme.map(([t, d]) => "<p><b>" + e(t) + ".</b> " + e(d) + "</p>").join("");
}
