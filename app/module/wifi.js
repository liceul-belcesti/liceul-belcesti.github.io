// Wi-Fi: contul de Wi-Fi al fiecărui profesor (parola se salvează doar ca amprentă, prin funcția „wifi-parola”).
// Administratorul și directorii văd două fișe: conturile profesorilor și propria parolă; ceilalți văd doar „Parola mea de Wi-Fi”.
import { db, h, umple, poate } from "../core.js?v=20261209zf";
import { capPagina, fereastra, inchideFereastra, confirma, camp, mesaj, arataMesaj } from "../ui.js?v=20261209zf";
import { dataOra } from "./registru-comun.js?v=20261209zf";

const WIFI_MIN = 10, WIFI_MAX = 64;
const zi = (t) => dataOra(t).slice(0, 10);
const faraDiac = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const textDisp = (n) => n + " " + (n === 1 ? "dispozitiv" : (n % 100 === 0 || n % 100 >= 20) ? "de dispozitive" : "dispozitive");

// Mesajul de eroare trimis de funcție (sau unul general)
async function eroareFunctie(error, general) {
  try { if (error && error.context && typeof error.context.json === "function") { const j = await error.context.json(); if (j && j.eroare) return j.eroare; } } catch (_) { /* mesaj general */ }
  return general;
}
// Parolă generată: litere și cifre fără semne greu de scris sau de confundat
function parolaGenerata() {
  const alfabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const v = new Uint32Array(12); crypto.getRandomValues(v);
  return Array.from(v, (x) => alfabet[x % alfabet.length]).join("");
}
// Întrebare cu un câmp de text, în locul lui prompt()
function intreaba(titlu, eticheta, valoare, buton) {
  return new Promise((rezolva) => {
    const inp = h("input", { type: "text", value: valoare || "" });
    const inchide = (v) => { inchideFereastra(); rezolva(v); };
    const f = fereastra(titlu, h("div", null, camp(eticheta, inp), h("div", { class: "rand-btn" },
      h("button", { class: "btn", type: "button", text: buton || "Salvează", onclick: () => inchide(inp.value) }),
      h("button", { class: "btn neutru", type: "button", text: "Renunță", onclick: () => inchide(null) }))));
    f.addEventListener("click", (ev) => { if (ev.target === f) rezolva(null); });
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") inchide(inp.value); });
  });
}

export async function randeaza(zona) {
  const gest = poate("administrator", "director", "director_adjunct");
  const msg = mesaj("", "");
  const corp = h("div", { class: "wf-corp" });
  const intro = h("p", { class: "mic" });
  const tab = h("div", { class: "segment", role: "tablist" });
  let vedere = gest ? "conturi" : "meu", parolaNoua = null, persoanaDeschisa = null;
  umple(zona, capPagina(gest ? "Wi-Fi" : "Parola mea de Wi-Fi", "Rețeaua Wi-Fi „Profesori” din școală"), msg, gest ? tab : null, intro, corp);
  const ok = (t) => arataMesaj(msg, t, "ok");
  const eroare = (t) => arataMesaj(msg, t);
  const copiaza = async (t, bun, rau) => { try { await navigator.clipboard.writeText(t); ok(bun); } catch (_) { eroare(rau); } };

  async function arata(v) {
    vedere = v; arataMesaj(msg, "");
    umple(tab, [["conturi", "Conturile profesorilor"], ["meu", "Parola mea"]].map(([k, et]) =>
      h("button", { type: "button", role: "tab", "aria-selected": String(k === v), onclick: () => arata(k), text: et })));
    intro.textContent = v === "conturi" ? "Cine are acces la rețeaua Wi-Fi „Profesori” și pe câte dispozitive."
      : "Rețeaua Wi-Fi „Profesori” din școală, cu contul tău personal. Parola de Wi-Fi este separată de parola din platformă.";
    if (v === "conturi") await conturi(); else await contulMeu();
  }

  // ---------- Parola mea ----------
  function formularParola(utilizator, areParola) {
    const p1 = h("input", { type: "password", maxLength: WIFI_MAX, autocomplete: "new-password", placeholder: "Parola de Wi-Fi", "aria-label": "Parola de Wi-Fi", spellcheck: false });
    const cb = h("input", { type: "checkbox" });
    cb.addEventListener("change", () => { p1.type = cb.checked ? "text" : "password"; });
    const nota = h("p", { class: "mic", text: "Între " + WIFI_MIN + " și " + WIFI_MAX + " de caractere, fără diacritice și fără spații. Nu o folosi și în altă parte." });
    const sv = h("button", { class: "btn", type: "button", text: "Salvează parola" });
    const gen = h("button", { class: "btn sec", type: "button", text: "Generează o parolă", onclick: () => {
      p1.value = parolaGenerata(); cb.checked = true; p1.type = "text"; nota.textContent = "Noteaz-o înainte să salvezi: după salvare nu mai poate fi văzută."; arataMesaj(msg, "");
    } });
    sv.addEventListener("click", async () => {
      arataMesaj(msg, "");
      const a = p1.value;
      if (a.length < WIFI_MIN) { eroare("Parola trebuie să aibă cel puțin " + WIFI_MIN + " caractere."); return; }
      if (a.length > WIFI_MAX) { eroare("Parola poate avea cel mult " + WIFI_MAX + " de caractere."); return; }
      if (!/^[\x21-\x7e]+$/.test(a)) { eroare("Folosește doar litere fără diacritice, cifre și semne, fără spații."); return; }
      if (a.toLowerCase() === String(utilizator).toLowerCase()) { eroare("Parola nu poate fi la fel cu numele de utilizator."); return; }
      sv.disabled = true;
      const { error } = await db.functions.invoke("wifi-parola", { body: { parola: a } });
      p1.value = "";
      if (error) { sv.disabled = false; eroare(await eroareFunctie(error, "Parola nu a putut fi salvată. Încearcă din nou.")); return; }
      await contulMeu(); ok("Parola de Wi-Fi a fost salvată. O poți folosi acum la conectare.");
    });
    return h("div", { class: "card ex-form" }, h("h2", { text: areParola ? "Schimbă parola de Wi-Fi" : "Alege parola de Wi-Fi" }), p1,
      h("label", { class: "rg-bifa" }, cb, " Arată parola"), nota, h("div", { class: "rand-btn" }, sv, gen));
  }

  async function dispozitive(c) {
    const { data, error } = await db.rpc("wifi_dispozitive_ale_mele");
    const lista = Array.isArray(data) ? data : [];
    const max = c.max_dispozitive || 2;
    const box = h("div", { class: "card wf-disp" }, h("h2", { text: "Dispozitivele mele: " + lista.length + " din " + max }));
    if (error) { box.append(h("p", { class: "mic", text: "Dispozitivele nu au putut fi încărcate." })); return box; }
    box.append(h("p", { class: "mic", text: lista.length >= max
      ? "Ai folosit toate dispozitivele. Ca să conectezi altul, șterge unul de mai jos sau scrie un mesaj ori trimite o cerere directorului, care îți poate mări numărul."
      : "Un dispozitiv nou se adaugă singur la prima conectare. Mai poți adăuga " + textDisp(max - lista.length) + ". Pentru mai multe, scrie un mesaj sau trimite o cerere directorului." }));
    lista.forEach((d, i) => {
      const re = h("button", { class: "btn neutru mic", type: "button", text: "Redenumește", onclick: async () => {
        const nume = await intreaba("Cum se numește dispozitivul?", "Nume (de exemplu Telefon)", d.nume || "");
        if (nume === null) return;
        arataMesaj(msg, "");
        const { error: e } = await db.rpc("wifi_dispozitiv_nume", { p_id: d.id, p_nume: nume });
        if (e) { eroare("Numele nu a putut fi salvat. Încearcă din nou."); return; }
        await contulMeu(); ok("Numele a fost salvat.");
      } });
      const sh = h("button", { class: "btn neutru mic", type: "button", text: "Șterge", onclick: async () => {
        if (!(await confirma("Ștergi dispozitivul?", "Dispozitivul se șterge din cont și face loc altuia.", "Șterge", true))) return;
        arataMesaj(msg, "");
        const { error: e } = await db.rpc("wifi_dispozitiv_sterge", { p_id: d.id });
        if (e) { eroare("Dispozitivul nu a putut fi șters. Încearcă din nou."); return; }
        await contulMeu(); ok("Dispozitivul a fost șters.");
      } });
      box.append(h("div", { class: "wf-linie wf-d" }, h("div", null, h("b", { text: d.nume || "Dispozitiv " + (i + 1) }),
        h("p", { class: "mic", text: "Ultima conectare: " + zi(d.ultima_conectare) + " · adresa " + d.mac })), h("div", { class: "rand-btn" }, re, sh)));
    });
    return box;
  }

  async function contulMeu() {
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("wifi_cont_al_meu");
    const c = Array.isArray(data) ? data[0] : data;
    if (error || !c) { umple(corp); eroare("Contul de Wi-Fi nu a putut fi încărcat. Încearcă din nou."); return; }
    if (!c.permis) { umple(corp, h("div", { class: "card" }, h("p", { text: "Contul tău nu are drept de Wi-Fi în școală. Dacă ai nevoie de acces, vorbește cu administratorul." }))); return; }
    const stareBadge = !c.activ ? ["stop", "Acces oprit"] : c.are_parola ? ["da", "Parolă setată la " + zi(c.parola_setata_la)] : ["nu", "Nu ai încă o parolă"];
    const date = h("div", { class: "card wf-date" }, h("h2", { text: "Datele tale de conectare" }),
      h("div", { class: "wf-linie" }, h("span", { class: "mic", text: "Rețea" }), h("b", { text: "Profesori" })),
      h("div", { class: "wf-linie" }, h("span", { class: "mic", text: "Utilizator (adresa ta de e-mail)" }),
        h("span", { class: "wf-val" }, h("b", { text: c.utilizator }), h("button", { class: "btn neutru mic", type: "button", text: "Copiază", onclick: () => copiaza(c.utilizator, "Adresa de e-mail a fost copiată.", "Nu am putut copia. Scrie adresa de mână.") }))),
      h("div", { class: "wf-linie" }, h("span", { class: "mic", text: "Parola de Wi-Fi" }), h("span", { class: "wf-badge " + stareBadge[0], text: stareBadge[1] })));
    if (!c.activ) { umple(corp, date, h("p", { class: "mic", text: "Accesul tău la Wi-Fi a fost oprit de administrator. Dacă ai nevoie de el, vorbește cu administratorul." })); return; }
    let parola;
    if (c.are_parola) {
      const zonaP = h("div");
      const b = h("button", { class: "btn sec", type: "button", text: "Schimbă parola" });
      b.addEventListener("click", () => { b.hidden = true; umple(zonaP, formularParola(c.utilizator, true)); });
      parola = [b, zonaP];
    } else parola = formularParola(c.utilizator, false);
    const disp = await dispozitive(c);
    const ghid = h("details", { class: "card wf-ghid" }, h("summary", { text: "Cum te conectezi" }),
      ["Alege rețeaua „Profesori” din lista de Wi-Fi a telefonului sau a calculatorului.",
        "La „Identitate” sau „Utilizator” scrie adresa ta de e-mail de mai sus, iar la „Parolă”, parola de Wi-Fi.",
        "Dacă telefonul întreabă despre certificat, acceptă-l.",
        "Pe telefon, oprește adresa Wi-Fi privată doar pentru rețeaua „Profesori”, altfel telefonul poate fi socotit dispozitiv nou. iPhone: în setările rețelei, „Adresă Wi-Fi privată” pe Oprit. Android: „Folosește MAC-ul dispozitivului”."]
        .map((t, i) => h("p", { class: "mic", text: (i + 1) + ". " + t })));
    if (c.are_parola && !disp.querySelector(".wf-d")) ghid.open = true;
    umple(corp, date, parola, disp, ghid);
  }

  // ---------- Conturile profesorilor (administrator, director) ----------
  async function conturi() {
    umple(corp, h("p", { class: "mic", text: "Se încarcă…" }));
    const { data, error } = await db.rpc("wifi_lista");
    if (error || !Array.isArray(data)) { umple(corp); eroare("Lista de Wi-Fi nu a putut fi încărcată. Încearcă din nou."); return; }
    const parts = [];
    if (parolaNoua) {
      parts.push(h("div", { class: "card wf-nou" }, h("h2", { text: "Parola nouă pentru " + parolaNoua.nume }), h("div", { class: "wf-parola-noua", text: parolaNoua.parola }),
        h("p", { class: "mic", text: "Notează-o acum și dă-o persoanei. După ce închizi, nu se mai poate vedea. Persoana își poate alege alta din „Parola mea”." }),
        h("div", { class: "rand-btn" },
          h("button", { class: "btn neutru", type: "button", text: "Copiază", onclick: (ev) => copiaza(parolaNoua.parola, "Parola a fost copiată.", "Nu s-a putut copia.").then(() => { ev.target.textContent = "Copiată"; }) }),
          h("button", { class: "btn", type: "button", text: "Am notat-o", onclick: () => { parolaNoua = null; conturi(); } }))));
    }
    if (!data.length) { umple(corp, parts, h("p", { class: "mic", text: "Nu există conturi cu drept de Wi-Fi." })); return; }
    const n = (s) => data.filter((x) => x.stare === s).length;
    const cauta = h("input", { type: "search", placeholder: "Caută o persoană", "aria-label": "Caută o persoană", class: "wf-cauta" });
    const ET = { activ: ["da", "Cu acces"], fara_parola: ["nu", "Fără parolă"], oprit: ["stop", "Oprit"] };
    const act = async (fn, args, mesajOk) => {
      arataMesaj(msg, "");
      const { error: e } = await db.rpc(fn, args);
      if (e) { eroare("Operația nu a reușit. Încearcă din nou."); return; }
      await conturi(); ok(mesajOk);
    };
    const buton = (text, f, pericol) => h("button", { class: "btn mic " + (pericol ? "pericol" : "neutru"), type: "button", text, onclick: f });
    const carduri = data.map((x) => {
      const det = h("details", { class: "card wf-pers" });
      if (persoanaDeschisa === x.user_id) det.open = true;
      det.addEventListener("toggle", () => { if (det.open) persoanaDeschisa = x.user_id; else if (persoanaDeschisa === x.user_id) persoanaDeschisa = null; });
      det.append(h("summary", null, h("div", { class: "wf-pers-nume" }, h("b", { text: x.nume }),
        h("p", { class: "mic", text: (x.utilizator || "fără adresă de e-mail") + " · " + x.dispozitive + " din " + x.max_dispozitive + " dispozitive" })),
        h("span", { class: "wf-badge " + ET[x.stare][0], text: ET[x.stare][1] })));
      const grup = (titlu, butoane) => det.append(h("div", { class: "wf-grup" }, h("div", { class: "mic", text: titlu }), h("div", { class: "rand-btn" }, butoane)));
      const pb = [buton("Resetează parola", async (ev) => {
        if (!(await confirma("Resetezi parola?", "Se creează o parolă nouă pentru " + x.nume + ", iar cea veche nu va mai funcționa.", "Resetează", true))) return;
        ev.target.disabled = true; arataMesaj(msg, "");
        const { data: r, error: e } = await db.functions.invoke("wifi-parola", { body: { user_id: x.user_id } });
        if (e || !r || !r.parola) { ev.target.disabled = false; eroare(await eroareFunctie(e, "Parola nu a putut fi resetată. Încearcă din nou.")); return; }
        parolaNoua = { nume: x.nume, parola: r.parola };
        await conturi(); ok("Parola lui " + x.nume + " a fost resetată.");
      })];
      if (x.stare !== "fara_parola") pb.push(buton("Șterge parola", async () => {
        if (!(await confirma("Ștergi parola?", "Parola de Wi-Fi a lui " + x.nume + " se șterge, iar persoana trebuie să-și aleagă alta.", "Șterge", true))) return;
        act("wifi_sterge_parola", { p_user: x.user_id }, "Parola de Wi-Fi a lui " + x.nume + " a fost ștearsă.");
      }));
      grup("Parola", pb);
      grup("Accesul", [x.stare === "oprit"
        ? buton("Pornește accesul", () => act("wifi_seteaza_activ", { p_user: x.user_id, p_activ: true }, "Accesul la Wi-Fi al lui " + x.nume + " a fost pornit."))
        : buton("Oprește accesul", async () => {
          if (!(await confirma("Oprești accesul?", x.nume + " nu se va mai putea conecta la Wi-Fi.", "Oprește", true))) return;
          act("wifi_seteaza_activ", { p_user: x.user_id, p_activ: false }, "Accesul la Wi-Fi al lui " + x.nume + " a fost oprit.");
        })]);
      const dd = [buton("Schimbă numărul", async () => {
        const v = await intreaba("Număr de dispozitive", "Pe câte dispozitive poate folosi " + x.nume + " parola? (între 1 și 100)", String(x.max_dispozitive));
        if (v === null) return;
        const k = Number(String(v).trim());
        if (!Number.isInteger(k) || k < 1 || k > 100) { eroare("Scrie un număr întreg între 1 și 100."); return; }
        act("wifi_seteaza_limita", { p_user: x.user_id, p_limita: k }, x.nume + " poate folosi acum " + textDisp(k) + ".");
      })];
      if (x.dispozitive > 0) dd.push(buton("Șterge dispozitivele", async () => {
        if (!(await confirma("Ștergi dispozitivele?", "Toate dispozitivele lui " + x.nume + " se șterg, iar următoarele se înregistrează din nou la conectare.", "Șterge", true))) return;
        act("wifi_dispozitive_reseteaza", { p_user: x.user_id }, "Dispozitivele lui " + x.nume + " au fost șterse.");
      }));
      grup("Dispozitive: " + x.dispozitive + " din " + x.max_dispozitive, dd);
      if (x.parola_setata_la) det.append(h("p", { class: "mic", text: "Parola a fost setată la " + zi(x.parola_setata_la) + "." }));
      return [det, faraDiac(x.nume + " " + (x.utilizator || ""))];
    });
    cauta.addEventListener("input", () => { const q = faraDiac(cauta.value.trim()); carduri.forEach(([d, t]) => { d.hidden = q !== "" && !t.includes(q); }); });
    umple(corp, parts,
      h("div", { class: "wf-sumar" }, h("span", { class: "wf-badge da", text: n("activ") + " cu acces" }), h("span", { class: "wf-badge nu", text: n("fara_parola") + " fără parolă" }), h("span", { class: "wf-badge stop", text: n("oprit") + " oprite" })),
      cauta, h("p", { class: "mic", text: "Apasă pe o persoană ca să-i resetezi parola, să-i oprești accesul sau să-i schimbi numărul de dispozitive." }), carduri.map((c) => c[0]));
  }

  await arata(vedere);
}
