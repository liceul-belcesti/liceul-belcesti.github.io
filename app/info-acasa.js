// Pagina Acasă – explicațiile butoanelor.
export default [
  [/^.$/, "Deschide contul tău: rolul cu care vezi platforma, aspectul și ieșirea din cont.", "Se deschide o fereastră; nu se schimbă nimic până nu alegi ceva.", { unde: ".avatar", titlu: "Contul meu" }],
  [/^Temă (luminoasă|întunecată)$/, "Comută între aspectul luminos și cel întunecat.", "Alegerea se păstrează pe acest dispozitiv.", { titlu: "Temă luminoasă / întunecată" }],
  [/^(\d+\+? )?notificări$/i, "Deschide notificările tale (anunțuri, cereri, documente care așteaptă atenția ta).", "Poți merge direct la ce te privește.", { titlu: "Notificări" }],
  [/^\d+\+?$/, "Deschide notificările tale (anunțuri, cereri, documente care așteaptă atenția ta).", "Poți merge direct la ce te privește.", { unde: ".buton-icon", titlu: "Notificări" }],
  ["Vezi tot", "Deschide calendarul tău complet.", "Doar schimbi pagina.", { in: /calendar/i }],
  ["Vezi tot", "Deschide pagina cu toate anunțurile.", "Doar schimbi pagina.", { in: /Anun/i }]
];
