// Pornirea aplicației: verifică sesiunea, apoi arată intrarea sau cadrul aplicației.
import { db, $, stare, prenumeSalut, hook } from "./core.js?v=20261226m";
import * as auth from "./auth.js?v=20261226m";
import { pornesteCadru, actualizeazaUtilizator } from "./shell.js?v=20261226m";
import { actualizeazaNotificari, actualizeazaNotificariDacaVechi, cuIntarziere } from "./core.js?v=20261226m";
import { pornesteActualizarea } from "./versiune.js?v=20261226m";
import { pornesteCulorile } from "./culori-butoane.js?v=20261226m";

let mesajRamas = "";
async function verificaAcces(sesiune) {
  if (!sesiune) { stare.id = null; return auth.arataLogin(auth.intrare.mesajRamas); }
  const { data, error } = await db.from("profiluri").select("nume, roluri, activ, completat, sters_la, angajat_nume, persoana_id").eq("id", sesiune.user.id).maybeSingle();
  if (data && data.sters_la) { auth.intrare.mesajRamas = "Contul tău a fost șters. Contactează administratorul."; await db.auth.signOut(); return auth.arataLogin(auth.intrare.mesajRamas); }
  if (error || !data) { auth.intrare.mesajRamas = error ? auth.MESAJ_EROARE_CONEXIUNE : auth.MESAJ_FARA_ACCES; await db.auth.signOut(); return auth.arataLogin(auth.intrare.mesajRamas); }
  if (!data.activ) {
    if (!data.completat) { auth.intrare.mesajRamas = ""; return auth.arataCompletare(data); }
    auth.intrare.mesajRamas = auth.MESAJ_ASTEPTARE; await db.auth.signOut(); return auth.arataLogin(auth.MESAJ_ASTEPTARE);
  }
  auth.intrare.mesajRamas = "";
  const deja = stare.id === sesiune.user.id && $("continut");
  stare.id = sesiune.user.id; stare.email = sesiune.user.email || ""; stare.nume = (data.nume || "").trim(); stare.prenume = prenumeSalut(data.angajat_nume, data.nume); stare.roluri = data.roluri || []; stare.angajat = !!data.persoana_id;
  try { const { data: acces } = await db.rpc("examen_acces"); stare.examen = acces === true; } catch (_) { stare.examen = false; }
  try { const { data: ap } = await db.rpc("examen_acces_profesor"); stare.examenProf = ap === true; } catch (_) { stare.examenProf = false; }
  try { const { data: nv } = await db.rpc("naveta_acces"); stare.navetist = nv === true; } catch (_) { stare.navetist = false; }
  try { const { data: da } = await db.rpc("documente_acces"); stare.documente = da === true; } catch (_) { stare.documente = false; }
  try { const { data: dg } = await db.rpc("dirigentie_acces"); stare.dirigentie = dg === true; } catch (_) { stare.dirigentie = false; }
  try { const { data: ae } = await db.rpc("activitati_edu_acces"); stare.jurat = !!(ae && ae.jurat && ae.jurat.length); } catch (_) { stare.jurat = false; }
  try { const { data: sp } = await db.rpc("examen_statistici_acces"); stare.statprimite = sp === true; } catch (_) { stare.statprimite = false; }
  try { const r = localStorage.getItem("rolActiv"); stare.rolActiv = r && stare.roluri.includes(r) ? r : ""; } catch (_) { stare.rolActiv = ""; }
  if (deja) { actualizeazaUtilizator(); return; } // reverificare (revenire în filă): nu te mutăm din pagina curentă
  pornesteCadru($("radacina"));
  if (stare.roluri.includes("administrator")) import("./module/utilizatori.js?v=20261226m").then((m) => m.popupCopie()).catch(() => {});
  actualizeazaNotificari();
  setInterval(() => { if (!document.hidden && stare.id) actualizeazaNotificari(); }, 300000);
  document.addEventListener("visibilitychange", cuIntarziere(() => { if (!document.hidden && stare.id) actualizeazaNotificariDacaVechi(); }));
}
auth.intrare.dupaParolaNoua = verificaAcces;
// Sesiunea nu mai e valabilă (serverul refuză cererile și reînnoirea eșuează): ecran de autentificare cu mesaj clar, nu eroare tehnică.
hook.sesiuneExpirata = () => {
  if (!stare.id) return;
  stare.id = null;
  auth.intrare.mesajRamas = "Sesiunea a expirat. Conectează-te din nou.";
  db.auth.signOut().catch(() => {}).finally(() => auth.arataLogin(auth.intrare.mesajRamas));
};

// Erori întoarse în adresă (Google/Supabase)
(function () {
  const text = location.search + "&" + location.hash.replace(/^#/, "");
  if (/error(_code)?=/.test(text)) {
    auth.intrare.mesajRamas = /signup_disabled/.test(text) ? "Crearea de conturi noi nu este deschisă momentan. Contactează administratorul școlii." : "Autentificarea nu a reușit. Încearcă din nou sau contactează administratorul.";
    history.replaceState(null, "", location.pathname);
  }
})();
// Link de confirmare din e-mail (adresa școlii): confirmăm contul și intrăm direct.
(function () {
  const q = new URLSearchParams(location.search), th = q.get("token_hash"), tip = q.get("type");
  if (!th || !/^(signup|recovery|magiclink|magic_link|invite|email_change|email)$/.test(tip || "")) return;
  history.replaceState(null, "", location.pathname);
  if (tip === "recovery") auth.intrare.recuperare = true;
  db.auth.verifyOtp({ token_hash: th, type: tip === "magic_link" ? "magiclink" : tip }).then(({ error }) => {
    if (error) {
      auth.intrare.recuperare = false;
      auth.intrare.mesajRamas = tip === "recovery" ? "Linkul pentru parola nouă a expirat sau a fost deja folosit. Apasă „Am uitat parola” și cere alt link." : "Linkul din e-mail a expirat sau a fost deja folosit. Intră cu e-mail și parolă sau cere alt link.";
      auth.arataLogin(auth.intrare.mesajRamas);
    } else if (tip === "recovery") auth.arataParolaNoua();
  });
})();
// setTimeout: evită apelurile către Supabase direct în callback-ul de autentificare
// Biblioteca anunță autentificarea din nou la fiecare revenire în filă și la fiecare reînnoire a sesiunii; reverificăm contul cel mult o dată la 10 minute (4 cereri de fiecare dată).
let ultimaVerificare = 0;
db.auth.onAuthStateChange((_ev, sesiune) => setTimeout(() => {
  if (auth.intrare.recuperare) { if (sesiune) auth.arataParolaNoua(); return; }
  if (sesiune && stare.id === sesiune.user.id && $("continut") && Date.now() - ultimaVerificare < 600000) return;
  ultimaVerificare = Date.now();
  verificaAcces(sesiune);
}, 0));
pornesteActualizarea();
pornesteCulorile();
