// Anunțuri – explicațiile butoanelor.
export default [
  ["Anunț nou", "Deschide formularul pentru un anunț nou: titlu, text, cui se adresează, fișiere atașate.", "Anunțul se publică pentru destinatarii aleși, iar ei primesc notificare (și e-mail, dacă ai lăsat bifa)."],
  ["Publică", "Publică anunțul.", "Anunțul apare în lista destinatarilor; cei aleși primesc notificare și, dacă ai bifat, e-mail."],
  ["Salvează", "Salvează modificările anunțului.", "Anunțul se actualizează pentru toți destinatarii."],
  ["Marchează ca necitit", "Readuce anunțul în lista celor necitite.", "Apare din nou ca „necitit” doar pentru tine."],
  ["Cine a citit", "Arată lista destinatarilor și cine a deschis anunțul.", "Doar vezi lista; nu se schimbă nimic."],
  ["Modifică", "Deschide anunțul pentru modificare (text, destinatari, fișiere).", "După salvare, modificarea se vede pentru toți."],
  ["Șterge", "Șterge anunțul.", "Dispare pentru toți, împreună cu fișierele atașate. Nu se poate anula. Se cere confirmare."],
  [/\(\d+(\.\d+)? ?(B|KB|MB)\)$/, "Descarcă fișierul atașat anunțului.", "Se salvează o copie pe dispozitivul tău."]
];
