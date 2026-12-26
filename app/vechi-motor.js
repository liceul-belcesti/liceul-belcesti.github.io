// Codul modulelor Azi, Orar, Pontaj, Administrare, Structura, Școala Altfel, Serviciu și Cereri (formular/panou), mutat o singură dată
// din versiunea veche. De acum se întreține direct aici. Se montează în pagină prin vechi-gazda.js; stilurile sunt în stil-vechi.css.
import { db, stare, rolurileVazute, ETICHETE_ROL, actualizeazaNotificari as _notif } from "./core.js?v=20261226n";
export const HTML = {"azi":"    <main id=\"azi\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Azi în școală</h1>\n      <div id=\"azi-msg\" class=\"panel-msg\" role=\"alert\"></div>\n      <div id=\"azi-corp\"></div>\n    </main>\n","orar":"    <main id=\"orar\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Orar</h1>\n      <div id=\"orar-msg\" class=\"panel-msg\" role=\"alert\"></div>\n      <div id=\"orar-corp\"></div>\n    </main>\n","pontaj":"    <main id=\"pontaj\" class=\"wrap hidden\">\n      <div class=\"tit-rand\">\n        <h1 class=\"hello\">Pontaj</h1>\n      </div>\n      <div id=\"bar-pontaj\" class=\"bar-pontaj\"><button id=\"btn-pco\" class=\"secondary\" type=\"button\" aria-label=\"Plata cu ora\" title=\"Plata cu ora\">Plata cu ora</button><button id=\"btn-co-pag\" class=\"secondary\" type=\"button\" aria-label=\"Concediu de odihnă\" title=\"Concediu de odihnă\">Concediu de odihnă</button></div>\n      <div class=\"an-bara\" id=\"rand-an-luna\">\n        <label for=\"an-select\" class=\"an-et\">Anul școlar</label>\n        <select id=\"an-select\"></select>\n        <div class=\"luna-bara\">\n          <button id=\"luna-prev\" class=\"secondary\" type=\"button\" aria-label=\"Luna anterioară\">‹</button>\n          <select id=\"luna-select\" aria-label=\"Luna\"></select>\n          <button id=\"luna-next\" class=\"secondary\" type=\"button\" aria-label=\"Luna următoare\">›</button>\n        </div>\n        <div class=\"inreg-bara\">\n          <label for=\"inreg-nr\" class=\"an-et\">Nr. înregistrare</label>\n          <input id=\"inreg-nr\" maxlength=\"20\" autocomplete=\"off\" inputmode=\"numeric\" placeholder=\"…………\">\n          <label for=\"inreg-data\" class=\"an-et\">din</label>\n          <input id=\"inreg-data\" type=\"date\">\n        </div>\n      </div>\n      <div id=\"pontaj-msg\" class=\"panel-msg\" role=\"alert\"></div>\n      <div id=\"pont-principal\">\n        <p id=\"luna-info\" class=\"who\"></p>\n        <div id=\"luna-stare\" class=\"stare-bara\"></div>\n        <div id=\"luna-modificari\" class=\"modif-inchisa\"></div>\n        <div id=\"luna-tiparit\" class=\"tiparit-info\"></div>\n        <p id=\"info-profesor\" class=\"who hidden\">Pontajul tău apare aici după ce secretariatul închide luna. O cifră dintr-o căsuță înseamnă orele lucrate în ziua respectivă. Dacă în loc de cifră apare un cod: <b>CO</b> concediu de odihnă · <b>CM</b> concediu medical · <b>BP</b> boală profesională · <b>AM</b> accident de muncă · <b>M</b> maternitate · <b>CCC</b> concediu pentru creșterea copilului · <b>PRM</b> program redus maternitate · <b>PRB</b> program redus boală · <b>I</b> învoire sau concediu fără plată · <b>O</b> obligații cetățenești · <b>N</b> absență nemotivată · <b>L</b> zi liberă stabilită de minister. În dreapta foii sunt totalurile tale (ore lucrate, zile lucrate și, la plata cu ora, DT și PIP). Dacă ceva nu este corect, anunță secretariatul.</p>\n        <details class=\"legenda\"><summary>Explicații pentru coduri și calcul</summary>\n          <p>O cifră înseamnă ore lucrate (număr întreg). În celule apar codurile: <b>CO</b> concediu de odihnă · <b>CM</b> concediu medical · <b>BP</b> boală profesională · <b>AM</b> accident de muncă · <b>M</b> maternitate · <b>CCC</b> concediu pentru creșterea copilului · <b>PRM</b> program redus maternitate · <b>PRB</b> program redus boală · <b>I</b> învoiri sau concediu fără plată · <b>O</b> obligații cetățenești · <b>N</b> absențe nemotivate · <b>L</b> liber stabilit de minister · <b>PCO</b> plata cu ora.</p>\n          <p>Pentru cei care au doar plata cu ora: <b>Total ore lucrate</b> = suma orelor din foaie, <b>Zile lucrate</b> = zilele cu cel puțin o oră, iar DT și PIP = ore pe săptămână × (0,2 × zilele lucrătoare din lună), rotunjit; plata cu ora = DT + PIP.</p>\n          <p>Zilele cu linii fine gri, fără cifre, sunt în afara perioadei de angajare a persoanei: nu se numără. Perioada se trece la fișa angajatului, la fiecare normă. Concediul pentru creșterea copilului se adaugă din butonul de deasupra foii; înlocuitorul preia automat orele (toate sau doar ale claselor alese), iar ele apar în Anexa 1.</p>\n          <p>Zilele cu fundal bej sunt vacanță școlară (după structura anului școlar): sunt doar informative, nu schimbă calculul. Numărul lor apare în antet.</p>\n          <p>Celulele cu chenar colorat sunt completate de tine; cele roșii sunt ore sau zile tăiate (nu se numără, iar o zi tăiată complet nu intră la zile lucrate); orele scrise îngroșat, cu portocaliu, sunt ajustate automat din cauza practicii comasate; celelalte vin automat din program și calendar. Apasă pe o celulă ca s-o modifici.</p>\n          <p>Plata cu ora, DT (teorie) și PIP (instruire practică) = ore pe săptămână × (zile lucrate × 0,2), rotunjit. Zile lucrate = zilele lucrătoare, fără sărbători legale și fără zilele cu concediu sau absență. Coloanele din dreapta sunt aceleași în toate locațiile și apar doar dacă au valori undeva în foaie.</p>\n        </details>\n        <p id=\"foaie-libere\" class=\"who libere\"></p>\n        <p id=\"foaie-vacante\" class=\"who libere vacante\"></p>\n        <h2 id=\"print-titlu\" class=\"doar-tipar\"></h2>\n        <div id=\"bara-foaie\">\n          <div id=\"inloc-btns\" class=\"tit-btn hidden\">\n            <button type=\"button\" id=\"btn-cm\">+ Adaugă concediu medical</button>\n            <button type=\"button\" id=\"btn-inv\">+ Adaugă învoire</button>\n            <button type=\"button\" id=\"btn-ccc\">+ Adaugă concediu creștere copil</button>\n            <button type=\"button\" id=\"btn-co-toti\">+ Concediu de odihnă pentru mai mulți</button>\n          </div>\n          <div id=\"export-btns\" class=\"tit-btn\">\n            <button type=\"button\" id=\"btn-xls\" class=\"secondary\">⬇ Exportă Excel</button>\n            <button type=\"button\" id=\"btn-pdf\" class=\"secondary\">🖨 Exportă PDF</button>\n          </div>\n        </div>\n        <details id=\"ccc-lista\" class=\"legenda hidden\"><summary id=\"ccc-titlu\"></summary><div id=\"ccc-corp\"></div></details>\n        <p id=\"foaie-numar\" class=\"who\"></p>\n        <div id=\"foaie\"></div>\n      </div>\n      <div id=\"plata-ora\" class=\"hidden\">\n        <button id=\"inapoi-pco\" class=\"back\" type=\"button\">← Pontaj</button>\n        <h3 class=\"sect\">Plata cu ora</h3>\n        <div class=\"an-bara\">\n          <label for=\"pco-tabel\" class=\"an-et\">Tabel</label>\n          <select id=\"pco-tabel\"></select>\n        </div>\n        <div id=\"pco-info\" class=\"verif hidden\"></div>\n        <div id=\"pco-actiuni\" class=\"an-actiuni\">\n          <button id=\"pco-nou\" class=\"secondary\" type=\"button\">+ Tabel nou de la…</button>\n          <button id=\"pco-sterge\" class=\"secondary hidden\" type=\"button\">Șterge tabelul</button>\n        </div>\n        <div id=\"pco-form-loc\"></div>\n        <input id=\"pco-cauta\" type=\"search\" placeholder=\"Caută după nume\" autocomplete=\"off\">\n        <p id=\"pco-numar\" class=\"who\"></p>\n        <div id=\"pco-lista\"></div>\n      </div>\n      <div id=\"administrare\" class=\"hidden\">\n      <button id=\"inapoi-admin\" class=\"back\" type=\"button\">← Înapoi</button>\n      <div id=\"an-actiuni\" class=\"an-actiuni hidden\">\n        <button id=\"an-nou\" class=\"secondary\" type=\"button\">+ Anul școlar nou</button>\n        <button id=\"an-inchide\" class=\"secondary\" type=\"button\">Închide anul</button>\n      </div>\n      <div id=\"an-nou-form\" class=\"ang-form hidden\">\n        <h3>Anul școlar nou</h3>\n        <label for=\"an-nou-nume\">Denumire (ex. 2027–2028)</label>\n        <input id=\"an-nou-nume\" maxlength=\"9\" autocomplete=\"off\">\n        <label class=\"ang-inactivi\"><input id=\"an-nou-copie\" type=\"checkbox\" checked> <span id=\"an-nou-copie-et\">Copiază lista de angajați din anul curent</span></label>\n        <div class=\"ctl\"><button id=\"an-nou-salveaza\" type=\"button\">Creează</button><button id=\"an-nou-renunta\" class=\"secondary\" type=\"button\">Renunță</button></div>\n      </div>\n      <div id=\"an-inchis\" class=\"verif hidden\">Anul școlar este închis: se poate doar consulta.</div>\n      <div class=\"tabs t4\" role=\"tablist\" id=\"tab-pontaj\">\n        <button type=\"button\" role=\"tab\" data-v=\"angajati\" aria-selected=\"true\">👥 Angajați</button>\n        <button type=\"button\" role=\"tab\" data-v=\"sterse\" aria-selected=\"false\">🗑 Șterși</button>\n        <button type=\"button\" role=\"tab\" data-v=\"istoric\" aria-selected=\"false\">🕘 Istoric</button>\n        <button type=\"button\" role=\"tab\" data-v=\"diriginti\" aria-selected=\"false\">🎓 Diriginți</button>\n      </div>\n      <div id=\"ang-filtre\" class=\"ang-filtre\">\n        <input id=\"ang-cauta\" type=\"search\" placeholder=\"Caută după nume\" autocomplete=\"off\">\n        <select id=\"ang-loc\"><option value=\"\">Toate locurile</option><option>Centru</option><option>Tansa</option><option>Munteni</option></select>\n      </div>\n      <button id=\"ang-adauga\" class=\"hidden\" type=\"button\">+ Adaugă angajat</button>\n      <div id=\"ang-excel\" class=\"ang-excel hidden\">\n        <a id=\"ang-sablon\" class=\"mic\" href=\"sablon-angajati.xlsx\" download>⬇ Șablon gol</a>\n        <button id=\"ang-export\" class=\"mic\" type=\"button\">⬇ Lista curentă</button>\n        <button id=\"ang-tipar\" class=\"mic\" type=\"button\">🖨 Tipărește lista</button>\n        <button id=\"ang-import\" class=\"mic\" type=\"button\">⬆ Importă din Excel</button>\n        <input id=\"ang-fisier\" type=\"file\" accept=\".xlsx\" hidden>\n      </div>\n      <div id=\"ang-tipar-alege\" class=\"ang-tipar-alege hidden\"></div>\n      <div id=\"ang-previzualizare\"></div>\n      <div id=\"ang-form-loc\"></div>\n      <p id=\"ang-numar\" class=\"who\"></p>\n      <div id=\"ang-lista\"></div>\n      </div>\n      <div id=\"cel-editor\" class=\"cel-editor hidden\" role=\"dialog\" aria-modal=\"true\"></div>\n    </main>\n","structura":"    <main id=\"structura\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Structura anului școlar</h1>\n      <div class=\"an-bara\">\n        <label for=\"str-an\" class=\"an-et\">Anul școlar</label>\n        <select id=\"str-an\"></select>\n      </div>\n      <div class=\"tabs t6\" role=\"tablist\" id=\"tab-str\">\n        <button type=\"button\" role=\"tab\" data-v=\"structura\" aria-selected=\"true\">📆 Structura anului școlar</button>\n        <button type=\"button\" role=\"tab\" data-v=\"altfel\" aria-selected=\"false\">🎨 Școala Altfel</button>\n        <button type=\"button\" role=\"tab\" data-v=\"verde\" aria-selected=\"false\">🌿 Săptămâna Verde</button>\n        <button type=\"button\" role=\"tab\" data-v=\"practica\" aria-selected=\"false\">🛠 Practică comasată</button>\n        <button type=\"button\" role=\"tab\" data-v=\"orar\" aria-selected=\"false\">🗓 Orar profesori</button>\n        <button type=\"button\" role=\"tab\" data-v=\"libere\" aria-selected=\"false\">🏖 Zile libere</button>\n      </div>\n      <div id=\"str-msg\" class=\"panel-msg\" role=\"status\"></div>\n      <div id=\"str-form-loc\"></div>\n      <p id=\"str-numar\" class=\"who\"></p>\n      <div id=\"str-lista\"></div>\n    </main>\n","altfel":"    <main id=\"altfel\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Școala Altfel și Săptămâna Verde</h1>\n      <div class=\"an-bara\">\n        <label for=\"altfel-an\" class=\"an-et\">Anul școlar</label>\n        <select id=\"altfel-an\"></select>\n      </div>\n      <div class=\"tabs\" role=\"tablist\" id=\"altfel-tab\">\n        <button type=\"button\" role=\"tab\" data-v=\"scoala_altfel\" aria-selected=\"true\">🎨 Școala Altfel</button>\n        <button type=\"button\" role=\"tab\" data-v=\"saptamana_verde\" aria-selected=\"false\">🌿 Săptămâna Verde</button>\n      </div>\n      <div id=\"altfel-msg\" class=\"panel-msg\" role=\"status\"></div>\n      <div id=\"altfel-antet\"></div>\n      <div id=\"altfel-form\"></div>\n      <div id=\"altfel-lista\"></div>\n    </main>\n","serviciu":"    <main id=\"serviciu\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Serviciu pe școală</h1>\n      <div class=\"an-bara\">\n        <label for=\"serviciu-an\" class=\"an-et\">Anul școlar</label>\n        <select id=\"serviciu-an\"></select>\n      </div>\n      <div class=\"tabs\" role=\"tablist\" id=\"serviciu-tab\">\n        <button type=\"button\" role=\"tab\" data-v=\"grafic\" aria-selected=\"true\">🗓️ Grafic pe zone</button>\n        <button type=\"button\" role=\"tab\" data-v=\"profesori\" aria-selected=\"false\">👤 Grafic pe profesori</button>\n        <button type=\"button\" role=\"tab\" data-v=\"raport\" aria-selected=\"false\">📊 Raport</button>\n        <button type=\"button\" role=\"tab\" data-v=\"zone\" aria-selected=\"false\" class=\"hidden\">🏢 Zone și clase</button>\n        <button type=\"button\" role=\"tab\" data-v=\"scutiri\" aria-selected=\"false\" class=\"hidden\">🚫 Scutiri</button>\n        <button type=\"button\" role=\"tab\" data-v=\"generare\" aria-selected=\"false\" class=\"hidden\">⚙️ Generare grafic</button>\n      </div>\n      <div class=\"ctl\"><button id=\"serviciu-admin\" class=\"secondary\" type=\"button\">⚙ Administrare serviciu pe școală</button></div>\n      <div id=\"serviciu-msg\" class=\"panel-msg\" role=\"status\"></div>\n      <div id=\"serviciu-antet\"></div>\n      <div id=\"serviciu-form\"></div>\n      <div id=\"serviciu-lista\"></div>\n    </main>\n","cereri":"    <main id=\"cereri\" class=\"wrap hidden\">\n      <h1 class=\"hello\">Cereri de învoire</h1>\n      <div id=\"cereri-msg\" class=\"panel-msg\" role=\"alert\"></div>\n      <div id=\"cereri-corp\"></div>\n    </main>\n"};
export function porneste(radacina, ctx) {
  const __curat = [];
  const __ascult = (t, e, f, o) => { t.addEventListener(e, f, o); __curat.push(() => t.removeEventListener(e, f, o)); };
  const __interval = (f, ms) => { const id = setInterval(f, ms); __curat.push(() => clearInterval(id)); return id; };
  const __obs = (o) => { __curat.push(() => o.disconnect()); return o; };
  const __lab = (e) => { if (e && e.classList) e.classList.add("vz"); return document.body.appendChild(e); };
  const __fals = new Map();
  const $ = (id) => document.getElementById(id) || (__fals.get(id) || (__fals.set(id, document.createElement("div")), __fals.get(id)));
  const __acasaWrap = document.createElement("main"), __bar = document.createElement("header");
  let __aziL = false;
  const ETICHETE = ETICHETE_ROL;
  const euRoluri = rolurileVazute().slice();
  let euId = stare.id, euNume = stare.nume || "";
  let vedere = "conturi";
  const arataPrincipal = (p) => { if (p !== true) ctx.acasa(); };
  const memoreazaVedere = () => {};
  const actualizeazaNotificari = () => _notif();
  const deschideModul = (c) => ctx.naviga(c);
  var actualizeazaClopot = () => {};
  const p2 = (n) => String(n).padStart(2, "0");
  const dataRo = (t) => { const d = new Date(t); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + p2(d.getHours()) + ":" + p2(d.getMinutes()); };
  const fmtData = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v.slice(8, 10) + "/" + v.slice(5, 7) + "/" + v.slice(0, 4) : "");
  function imbracaData(inp) {
        if (inp.dataset.dt) return; inp.dataset.dt = "1";
        const w = document.createElement("span"); w.className = "dt";
        const af = document.createElement("span"); af.className = "dt-afis"; af.setAttribute("aria-hidden", "true");
        inp.parentNode.insertBefore(w, inp); w.append(inp, af); inp.classList.add("dt-in");
        const arata = () => { const t = fmtData(inp.value); af.textContent = t || "zz/ll/aaaa"; af.classList.toggle("gol", !t); };
        const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
        Object.defineProperty(inp, "value", { get() { return d.get.call(inp); }, set(v) { d.set.call(inp, v); arata(); }, configurable: true });
        inp.addEventListener("input", arata); inp.addEventListener("change", arata);
        inp.addEventListener("click", () => { try { if (inp.showPicker) inp.showPicker(); } catch (e) { /* fără selector nativ */ } });
        arata();
      }
  const gasesteDate = (nod) => { if (nod.nodeType !== 1) return; if (nod.matches && nod.matches('input[type="date"]')) imbracaData(nod); nod.querySelectorAll && nod.querySelectorAll('input[type="date"]').forEach(imbracaData); };
  __obs(new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(gasesteDate)))).observe(radacina, { childList: true, subtree: true });
  radacina.querySelectorAll('input[type="date"]').forEach(imbracaData);
  const nuantaOrar = (c) => { let h = 0; for (const ch of String(c)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const ZILE_ORAR = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"];
  const hmOrar = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
  const intervalOra = (h) => { const st = 480 + (h - 1) * 60; return hmOrar(st) + "–" + hmOrar(st + 50); };
  const ordClasaOrar = (x, y) => { const f = (c) => { const m = /^(\d+)(.*)$/.exec(c); return m ? [Number(m[1]), m[2]] : [99, c]; }; const p = f(x), q = f(y); return p[0] - q[0] || p[1].localeCompare(q[1], "ro", { numeric: true }); };
  const nivelClasa = (c) => (/CP/.test(c) ? 0 : parseInt((/\d+/.exec(c) || ["99"])[0], 10));
  function limiteOrar(ore) {
        if (!ore.length) return { de: 1, max: 7 };
        const mx = Math.max(...ore.map((r) => r.ora)), mn = Math.min(...ore.map((r) => r.ora));
        if (ore.every((r) => nivelClasa(r.clasa) <= 4)) return mn >= 5 ? { de: 5, max: Math.max(8, mx) } : { de: 1, max: Math.max(4, mx) };
        return { de: 1, max: Math.max(7, mx) };
      }
  function grilaOrar(celula, max, viu, de) {
        de = de || 1;
        const acum = new Date(), ziAz = (acum.getDay() + 6) % 7, minAz = acum.getHours() * 60 + acum.getMinutes();
        const t = el("table", "orar-g"); const th = el("tr"); th.appendChild(el("th", "", ""));
        for (let h = de; h <= max; h++) { const c = el("th", "", String(h)); c.appendChild(el("small", "", intervalOra(h))); th.appendChild(c); }
        t.appendChild(el("thead")).appendChild(th);
        const tb = el("tbody");
        ZILE_ORAR.forEach((zn, i) => {
          const tr = el("tr"); tr.appendChild(el("th", viu && i === ziAz ? "azi" : "", zn));
          for (let h = de; h <= max; h++) { const v = celula(i + 1, h); const st0 = 480 + (h - 1) * 60; const td = el("td", (v.length ? "plin" : "") + (viu && v.length && i === ziAz && minAz >= st0 && minAz < st0 + 50 ? " acum" : "")); if (v.length) td.style.setProperty("--h", nuantaOrar(Array.isArray(v[0]) ? v[0][1] : v[0])); v.forEach((x, k) => { if (k) td.appendChild(document.createElement("br")); if (Array.isArray(x)) { td.appendChild(el("span", "ab", x[0])); td.appendChild(document.createElement("br")); td.appendChild(document.createTextNode(x[1])); } else td.appendChild(document.createTextNode(x)); }); tr.appendChild(td); }
          tb.appendChild(tr);
        });
        t.appendChild(tb); return t;
      }
  const locServOrar = (x) => [x.sediu && x.sediu !== "Centru" ? x.sediu : "", x.corp && x.corp !== "Corp unic" && x.corp !== x.zona ? x.corp : "", x.zona].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
  function blocServiciu(sv) {
        const pz = (sv || []).filter((x) => x.pauza && x.zi >= 1 && x.zi <= 5), sc = (sv || []).filter((x) => !x.pauza && x.schimb && x.zi >= 1 && x.zi <= 5);
        if (!pz.length && !sc.length) return null;
        const d = el("div", "orar-sv"); d.appendChild(el("p", "orar-sv-t", "Serviciu pe școală"));
        if (pz.length) {
          const mn = Math.min(...pz.map((x) => x.pauza)), mx = Math.max(...pz.map((x) => x.pauza));
          const t = el("table", "orar-g orar-g-sv"); const th = el("tr"); th.appendChild(el("th", "", "Pauza"));
          for (let k = mn; k <= mx; k++) { const c = el("th", "", k + "–" + (k + 1)); c.appendChild(el("small", "", hmOrar(480 + (k - 1) * 60 + 50) + "–" + hmOrar(480 + k * 60))); th.appendChild(c); }
          t.appendChild(el("thead")).appendChild(th);
          const tb = el("tbody");
          ZILE_ORAR.forEach((zn, i) => {
            const tr = el("tr"); tr.appendChild(el("th", "", zn));
            for (let k = mn; k <= mx; k++) { const l = [...new Set(pz.filter((x) => x.zi === i + 1 && x.pauza === k).map(locServOrar).filter(Boolean))]; const td = el("td", l.length ? "plin" : "", l.join("; ")); tr.appendChild(td); }
            tb.appendChild(tr);
          });
          t.appendChild(tb); d.appendChild(t);
        }
        sc.sort((a, b) => a.zi - b.zi).forEach((x) => d.appendChild(el("p", "orar-sv-sch", ZILE_ORAR[x.zi - 1] + ": " + (x.schimb === "dimineata" ? "dimineața" : x.schimb === "dupa_amiaza" ? "după-amiaza" : x.schimb) + (x.ore_interval ? " (" + x.ore_interval + ")" : "") + (locServOrar(x) ? " · " + locServOrar(x) : "") + (x.nota ? " · " + x.nota : ""))));
        return d;
      }
  function legendaOrar(items) {
        const m = new Map(); (items || []).forEach((x) => { if (x && x[0]) m.set(x[0], x[1]); });
        if (!m.size) return null;
        const d = el("div", "orar-leg");
        [...m].sort((a, b) => a[1].localeCompare(b[1], "ro")).forEach(([sc, c]) => { const p = el("p", ""); p.append(el("b", "", sc), " – " + c); d.appendChild(p); });
        return d;
      }
  function tiparesteOrar(pagini, an) {
        const vechi = document.getElementById("tipar-orar"); if (vechi) vechi.remove();
        const cont = el("div", ""); cont.id = "tipar-orar";
        pagini.forEach((p) => {
          const pg = el("section", "pag-orar");
          const cap = el("div", "po-cap"); const lg = el("img", "po-logo"); lg.src = "logo-sigla.png"; lg.alt = "";
          const sc = el("p", "po-scoala"); sc.append(el("span", "l1", "LICEUL TEHNOLOGIC"), el("span", "l2", "VICTOR MIHĂILESCU CRAIU"), el("span", "l3", "BELCEȘTI"));
          cap.append(lg, sc); pg.appendChild(cap);
          // p.mod: „fara” = orarul fără serviciul pe școală; „sv” = numai serviciul pe școală; altfel orarul cu serviciul (dacă există)
          const doarSv = p.mod === "sv";
          pg.appendChild(el("p", "po-titlu", doarSv ? "Serviciul pe școală" : p.titlu));
          if (p.sub) pg.appendChild(el("p", "po-nume", p.sub));
          pg.appendChild(el("p", "po-sub", an ? "Anul școlar " + an : ""));
          if (!doarSv) pg.appendChild(grilaOrar(p.celula, p.max, false, p.de));
          const bsv = p.mod === "fara" ? null : blocServiciu(p.sv);
          if (bsv) { pg.classList.add(doarSv ? "doar-sv" : "cu-sv"); if (doarSv) bsv.querySelector(".orar-sv-t").remove(); pg.appendChild(bsv); }
          else if (doarSv) pg.appendChild(el("p", "po-sub", "Fără serviciu pe școală în acest an școlar."));
          const lg2 = doarSv ? null : legendaOrar(p.leg); if (lg2) pg.appendChild(lg2);
          cont.appendChild(pg);
        });
        __lab(cont); document.body.classList.add("tipar-orar");
        const curata = () => { document.body.classList.remove("tipar-orar"); const c = document.getElementById("tipar-orar"); if (c) c.remove(); window.removeEventListener("afterprint", curata); };
        __ascult(window, "afterprint", curata);
        window.print();
        setTimeout(curata, 1500);
      }
  function barTiparOrar(areOre, areSv, tipareste) {
        const bara = el("div", "oz-tipar-bara");
        const b = el("button", "oz-tipar", "🖨 Tipărește orarul"); b.type = "button";
        const opt = [];
        if (areOre) opt.push(["fara", "Orarul fără serviciul pe școală"]);
        if (areOre && areSv) opt.push(["cu", "Orarul cu serviciul pe școală"]);
        if (areSv) opt.push(["sv", "Numai serviciul pe școală"]);
        if (!opt.length) return null;
        bara.appendChild(b);
        if (opt.length === 1) { b.addEventListener("click", () => tipareste(opt[0][0])); return bara; }
        const meniu = el("div", "oz-tipar-meniu hidden");
        opt.forEach(([m, et]) => { const x = el("button", "", et); x.type = "button"; x.addEventListener("click", () => { meniu.classList.add("hidden"); b.setAttribute("aria-expanded", "false"); tipareste(m); }); meniu.appendChild(x); });
        b.setAttribute("aria-expanded", "false");
        b.addEventListener("click", () => { const h = meniu.classList.toggle("hidden"); b.setAttribute("aria-expanded", String(!h)); });
        bara.appendChild(meniu);
        return bara;
      }
  $("inapoi-orar").addEventListener("click", arataPrincipal);
  function randeazaServiciu(rows, titlu) {
        if (!rows || !rows.length) return null;
        const ZILE = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"];
        const azi = (new Date().getDay() + 6) % 7 + 1;
        const loc = (x) => [x.sediu && x.sediu !== "Centru" ? x.sediu : "", x.corp && x.corp !== "Corp unic" && x.corp !== x.zona ? x.corp : "", x.zona].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
        const card = el("section", "sv-card"); card.appendChild(el("h3", "", "🛎️ " + titlu));
        for (let zi = 1; zi <= 5; zi++) {
          const dz = rows.filter((r) => r.zi === zi); if (!dz.length) continue;
          const grupe = new Map();
          dz.forEach((r) => { const k = loc(r); const g = grupe.get(k) || grupe.set(k, { pauze: [], schimburi: [], note: [], intervale: new Map() }).get(k); if (r.pauza) g.pauze.push(r.pauza); if (r.schimb) { g.schimburi.push(r.schimb); if (r.ore_interval) g.intervale.set(r.schimb, r.ore_interval); } if (r.nota) g.note.push(r.nota); });
          const rand = el("div", "sv-rand" + (zi === azi ? " azi" : ""));
          rand.appendChild(el("span", "sv-zi", ZILE[zi - 1] + (zi === azi ? " · azi" : "")));
          const bucati = [...grupe.entries()].map(([k, g]) => {
            const p = [...new Set(g.pauze)].sort((a, b) => a - b).map((n) => n + "–" + (n + 1));
            const parti = [];
            if (p.length) parti.push((p.length === 1 ? "pauza " : "pauzele ") + p.join(", "));
            g.schimburi.forEach((sc) => { const iv = (g.intervale && g.intervale.get(sc)) || ""; parti.push((sc === "dimineata" ? "toată dimineața" : sc === "dupa_amiaza" ? "după-amiaza" : sc) + (iv ? " (" + iv + ")" : "")); });
            return (k ? k + ": " : "") + parti.join(", ") + (g.note.length ? " (" + g.note.join("; ") + ")" : "");
          });
          rand.appendChild(el("span", "sv-text", bucati.join(" · ")));
          card.appendChild(rand);
        }
        return card;
      }
  async function deschideOrar() {
        memoreazaVedere("orar");
        __acasaWrap.classList.add("hidden");
        $("orar").classList.remove("hidden");
        const msg = $("orar-msg"), corp = $("orar-corp"); msg.textContent = ""; corp.replaceChildren();
        const { data: ani, error } = await db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false });
        if (error || !ani.length) { msg.textContent = "Anii școlari nu au putut fi încărcați."; return; }
        const selAn = document.createElement("select"); selAn.setAttribute("aria-label", "An școlar");
        ani.forEach((x) => selAn.add(new Option(x.denumire + (x.inchis ? " · închis" : ""), x.id)));
        selAn.value = (ani.find((x) => x.denumire === anulScolarZilei()) || ani[0]).id;
        const bara = el("div", "orar-bara");
        const comut = el("div", "comut");
        let mod = "profesori";
        const bP = el("button", "", "Profesori"), bC = el("button", "", "Clase"); bP.type = bC.type = "button";
        comut.append(bP, bC);
        const selX = document.createElement("select"); selX.setAttribute("aria-label", "Alege");
        const ctl = el("div", "ctl");
        const bUnu = el("button", "", "🖨 Tipărește"); bUnu.type = "button";
        const bToti = el("button", "secondary", ""); bToti.type = "button";
        // Ce se tipărește la profesori (și pentru unul, și pentru toți): orarul fără serviciu, orarul cu serviciu sau numai serviciul pe școală
        const selTip = document.createElement("select"); selTip.setAttribute("aria-label", "Ce se tipărește");
        [["fara", "Orarul fără serviciul pe școală"], ["cu", "Orarul cu serviciul pe școală"], ["sv", "Numai serviciul pe școală"]].forEach(([v, et]) => selTip.add(new Option(et, v)));
        selTip.value = "cu";
        ctl.append(bUnu, bToti);
        bara.append(selAn, comut, selX, selTip, ctl);
        const zona = el("div", "");
        corp.append(bara, zona);
        let date = null; // { an, rows, nume(Map), profesori[], clase[] }
        let vedere = "calendar";
        const incarca = async () => {
          zona.replaceChildren(el("p", "who", "Se încarcă…"));
          const a = ani.find((x) => x.id === selAn.value);
          try {
            const [ang, rows, disc, svRows, svZone] = await Promise.all([angajatiAn(a), toate(() => db.from("orar_profesori").select("angajat_id, zi, ora, clasa, disciplina_id").eq("an_id", a.id).order("angajat_id").order("zi").order("ora")), toate(() => db.from("discipline").select("id, scurt, complet").order("id")),
              toate(() => db.from("serviciu_grafic").select("id, angajat_id, zi, pauza, schimb, zona_id, nota").eq("an_id", a.id).order("id")).catch(() => []),
              toate(() => db.from("serviciu_zone").select("id, denumire, sediu, corp, tip, pauza_max").eq("an_id", a.id).order("id")).catch(() => [])]);
            const dm = new Map(disc.map((x) => [x.id, x]));
            const nume = new Map(ang.map((x) => [x.id, x.eticheta || x.nume]));
            const pe = new Map(); rows.forEach((r) => { if (!pe.has(r.angajat_id)) pe.set(r.angajat_id, []); pe.get(r.angajat_id).push(r); });
            const profesori = ang.filter((x) => pe.has(x.id)).sort((x, y) => x.nume.localeCompare(y.nume, "ro"));
            const clase = [...new Set(rows.map((r) => r.clasa))].sort(ordClasaOrar);
            const { data: calDb } = await db.rpc("orar_calendar");
            const cal = calDb && calDb.structura ? calDb : { structura: [], libere: [], practica: [] };
            const zn = new Map(svZone.map((z) => [z.id, z]));
            date = { an: a.denumire, rows, nume, pe, profesori, clase, dm, cal, sv: svRows.map((g) => { const z = zn.get(g.zona_id) || {}; return { angajat_id: g.angajat_id, zi: g.zi, pauza: g.pauza, schimb: g.schimb, nota: g.nota, zona: z.denumire, sediu: z.sediu, corp: z.corp, ore_interval: g.schimb && z.id ? intervalSchimbZ(svZone, z, g.schimb) : "" }; }) };
          } catch (e) { date = null; zona.replaceChildren(); msg.textContent = "Orarul nu a putut fi încărcat."; return; }
          msg.textContent = ""; umple();
        };
        const dsc = (r) => date.dm.get(r.disciplina_id);
        const legDe = (ore) => ore.map((r) => { const d = dsc(r); return d ? [d.scurt, d.complet] : null; }).filter(Boolean);
        const areSv = (x) => date.sv.some((g) => g.angajat_id === x.id && g.zi >= 1 && g.zi <= 5 && (g.pauza || g.schimb));
        const profTipar = () => (selTip.value === "sv" ? date.profesori.filter(areSv) : date.profesori); // „numai serviciul”: doar cei care au serviciu
        const etichetaToti = () => { bToti.textContent = "🖨 Tipărește toți profesorii (" + profTipar().length + ")"; };
        const pagProf = (x) => { const ore = date.pe.get(x.id) || []; return { titlu: "Orarul profesorului", sub: x.nume, mod: selTip.value, sv: date.sv.filter((g) => g.angajat_id === x.id), ...(({ de, max }) => ({ de, max }))(limiteOrar(ore)), leg: legDe(ore), celula: (z, h) => ore.filter((r) => r.zi === z && r.ora === h).map((r) => { const d = dsc(r); return d ? [d.scurt, r.clasa] : r.clasa; }) }; };
        const pagClasa = (c) => { const ore = date.rows.filter((r) => r.clasa === c); return { titlu: "Orarul clasei " + c, sub: "", ...(({ de, max }) => ({ de, max }))(limiteOrar(ore)), leg: legDe(ore), celula: (z, h) => ore.filter((r) => r.zi === z && r.ora === h).map((r) => { const n = date.nume.get(r.angajat_id) || "?", d = dsc(r); return d ? [d.scurt, n] : n; }).sort((x, y) => String(Array.isArray(x) ? x[1] : x).localeCompare(String(Array.isArray(y) ? y[1] : y), "ro")) }; };
        function umple() {
          bP.setAttribute("aria-pressed", String(mod === "profesori")); bC.setAttribute("aria-pressed", String(mod === "clase"));
          selX.replaceChildren(); selTip.classList.toggle("hidden", mod !== "profesori");
          if (mod === "profesori") { selX.add(new Option("Alege profesorul", "")); date.profesori.forEach((x) => selX.add(new Option((x.etichetaCod || x.eticheta || x.nume) + " (" + date.pe.get(x.id).length + " ore)" + (areSv(x) ? " · serviciu" : ""), x.id))); etichetaToti(); }
          else { selX.add(new Option("Alege clasa", "")); date.clase.forEach((c) => selX.add(new Option("Clasa " + c, c))); bToti.textContent = "🖨 Tipărește toate clasele (" + date.clase.length + ")"; }
          arata();
        }
        function arata() {
          zona.replaceChildren(); bUnu.disabled = !selX.value;
          if (!selX.value) return zona.appendChild(el("p", "who", mod === "profesori" ? "Alege un profesor ca să vezi și să tipărești orarul lui." : "Alege o clasă ca să vezi și să tipărești orarul ei."));
          const p = mod === "profesori" ? pagProf(date.profesori.find((x) => x.id === selX.value)) : pagClasa(selX.value);
          zona.appendChild(el("p", "who", p.titlu + (p.sub ? " · " + p.sub : "") + " · " + date.an));
          if (mod === "profesori") { const numeSel = date.nume.get(selX.value); const sv = randeazaServiciu(date.sv.filter((g) => date.nume.get(g.angajat_id) === numeSel), "Serviciu pe școală"); if (sv) zona.appendChild(sv); }
          const vb = el("div", "oz-vedere");
          [["calendar", "Calendar"], ["grila", "Grilă"]].forEach(([k, et]) => { const b = el("button", "", et); b.type = "button"; b.setAttribute("aria-pressed", String(vedere === k)); b.addEventListener("click", () => { vedere = k; arata(); }); vb.appendChild(b); });
          zona.appendChild(vb);
          if (vedere === "grila") {
            const sc = el("div", "orar-g-scroll"); sc.appendChild(grilaOrar(p.celula, p.max, true, p.de)); zona.appendChild(sc);
            const bsvz = blocServiciu(p.sv); if (bsvz) zona.appendChild(bsvz);
            const lgz = legendaOrar(p.leg); if (lgz) zona.appendChild(lgz);
          } else {
            const rez = el("div", "orm"); zona.appendChild(rez);
            const ore = mod === "profesori" ? date.pe.get(selX.value) || [] : date.rows.filter((r) => r.clasa === selX.value);
            const rd = ore.map((r) => { const d = dsc(r); const baza = { an_id: selAn.value, zi: r.zi, ora: r.ora, clasa: r.clasa, scurt: d ? d.scurt : "", complet: d ? d.complet : "" }; return mod === "profesori" ? baza : { ...baza, eticheta: (d && d.scurt) || "Ora " + r.ora, text: date.nume.get(r.angajat_id) || "", grup: date.nume.get(r.angajat_id) || "?" }; });
            const updA = randeazaOrarModern({ zona: rez, data: rd, numeProf: "", cal: date.cal, ani: [{ id: selAn.value, den: date.an }], tipar: false, etGrup: mod === "clase" ? "Ore pe profesori" : "", sv: mod === "profesori" ? date.sv.filter((g) => g.angajat_id === selX.value) : [] });
            let sC = JSON.stringify(date.cal);
            window.__ozRef = async () => {
              if (!rez.isConnected || rez.offsetParent === null) return;
              try { const r = await db.rpc("orar_calendar"); if (!r.error && r.data && r.data.structura && JSON.stringify(r.data) !== sC) { sC = JSON.stringify(r.data); date.cal = r.data; updA(null, r.data); } } catch (e) { /* la următoarea încercare */ }
            };
          }
        }
        bP.addEventListener("click", () => { mod = "profesori"; umple(); });
        bC.addEventListener("click", () => { mod = "clase"; umple(); });
        selX.addEventListener("change", arata); selAn.addEventListener("change", incarca);
        bUnu.addEventListener("click", () => { if (!date || !selX.value) return; tiparesteOrar([mod === "profesori" ? pagProf(date.profesori.find((x) => x.id === selX.value)) : pagClasa(selX.value)], date.an); });
        selTip.addEventListener("change", () => { if (date && mod === "profesori") etichetaToti(); });
        bToti.addEventListener("click", () => { if (!date) return; const lista = mod === "profesori" ? profTipar() : date.clase; if (!lista.length) { msg.textContent = "Niciun profesor nu are serviciu pe școală în acest an școlar."; return; } msg.textContent = ""; tiparesteOrar(mod === "profesori" ? lista.map(pagProf) : lista.map(pagClasa), date.an); });
        incarca();
      }
  function randeazaOrarModern({ zona, data, numeProf, cal, ani, tipar, etGrup, sv, compact, plan, barTipar, onAzi }) {
        const ZL = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"];
        const ZL7 = [...ZL, "Sâmbătă", "Duminică"];
        const LUNI_RO = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
        const hm = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
        const interval = (h) => { const st = 480 + (h - 1) * 60; return hm(st) + "–" + hm(st + 50); }; // 50 de minute + pauză de 10
        const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        const dinIso = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(y, m - 1, z); };
        const adauga = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
        const ziSapt = (d) => (d.getDay() + 6) % 7; // 0 = luni … 6 = duminică
        const luniDe = (d) => adauga(d, -ziSapt(d));
        const textData = (d) => ZL7[ziSapt(d)] + ", " + d.getDate() + " " + LUNI_RO[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "");
        const durata = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? h + (h === 1 ? " oră" : " ore") + (r ? " și " + r + " min" : "") : r + " min"; };
        const oraS = (n) => n + (n === 1 ? " oră" : " ore");
        const stOra = (r) => 480 + (r.ora - 1) * 60;
        // Serviciul pe școală în orar: pauza k este între ora k și ora k+1 (începe la 8:50 + (k − 1) ore, durează 10 minute)
        const stPauza = (k) => 480 + (k - 1) * 60 + 50;
        const intervalP = (k) => hm(stPauza(k)) + "–" + hm(stPauza(k) + 10);
        const locSv = (x) => [x.sediu && x.sediu !== "Centru" ? x.sediu : "", x.corp && x.corp !== "Corp unic" && x.corp !== x.zona ? x.corp : "", x.zona].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
        const svZi = (d, info) => (!sv || info.suspendat ? [] : sv.filter((x) => x.zi === ziSapt(d) + 1));
        const svPauze = (rows) => { const g = new Map(); rows.filter((x) => x.pauza).forEach((x) => { const o = g.get(x.pauza) || g.set(x.pauza, { pauza: x.pauza, locuri: [], note: [] }).get(x.pauza); const l = locSv(x); if (l && !o.locuri.includes(l)) o.locuri.push(l); if (x.nota) o.note.push(x.nota); }); return [...g.values()].sort((a, b) => a.pauza - b.pauza); };
        const svSchimburi = (rows) => rows.filter((x) => !x.pauza && x.schimb).map((x) => ({ loc: locSv(x), text: (x.schimb === "dimineata" ? "dimineața" : x.schimb === "dupa_amiaza" ? "după-amiaza" : x.schimb) + (x.ore_interval ? " · " + x.ore_interval : ""), nota: x.nota }));
        const textSv = (g) => "Serviciu pe școală" + (g.locuri.length ? " · " + g.locuri.join(", ") : "") + (g.note.length ? " (" + g.note.join("; ") + ")" : "");
        const randSv = (g, k, eCur, eTrecut) => { // un rând de serviciu în pauză, pe linia timpului
          const o = el("div", "oz-ora oz-serv" + (eCur ? " acum" : "") + (eTrecut ? " trecut" : "")); o.style.setProperty("--k", k);
          const t = el("div", "oz-t"); t.append(el("b", "", intervalP(g.pauza).split("–")[0]), el("span", "", intervalP(g.pauza).split("–")[1]));
          const card = el("div", "oz-card"); const r1 = el("div", "oz-rand"); r1.append(el("span", "oz-clasa", "🛎️"), el("span", "oz-disc", textSv(g))); card.appendChild(r1);
          const mt = el("div", "oz-meta2"); mt.appendChild(el("span", "oz-nr", "pauza " + g.pauza + "–" + (g.pauza + 1))); if (eCur) mt.appendChild(el("span", "oz-cl oz-ac", "acum")); card.appendChild(mt);
          o.append(t, el("div", "oz-nod"), card); return o;
        };
        // Suplinirile contului meu (din cererile aprobate): ora mea preluată de un coleg sau o oră pe care o suplinesc eu
        const textPlan = (p) => p.mod === "inlocuitor" ? "Ora ta este preluată de " + p.inlocuitor : p.mod === "neacoperita" ? "Ora ta nu are încă suplinitor" : p.mod === "pleaca" ? "Clasa pleacă acasă" + (p.de_la_ora ? " de la ora " + p.de_la_ora : "") : "Clasa vine" + (p.de_la_ora ? " de la ora " + p.de_la_ora : " mai târziu");
        const planC = new Map(), planT = new Map();
        const incarcaPlan = (lu) => {
          if (!plan) return;
          const k = iso(lu), t = planT.get(k); if (t && Date.now() - t < 90000) return;
          planT.set(k, Date.now());
          const zileS = Array.from({ length: 5 }, (_, i) => iso(adauga(lu, i)));
          db.rpc("plan_propriu", { p_de: k, p_pana: zileS[4] }).then(({ data: rez, error }) => {
            if (error || !Array.isArray(rez)) return;
            const inainte = JSON.stringify(zileS.map((f) => planC.get(f) || []));
            zileS.forEach((f) => planC.set(f, rez.filter((x) => x.data === f)));
            if (JSON.stringify(zileS.map((f) => planC.get(f) || [])) !== inainte && zona.isConnected) deseneaza();
          }).catch(() => {});
        };
        const randClasa = (r, cls) => { const d = el("div", cls); d.appendChild(el("span", "oz-clasa", r.eticheta || r.clasa)); const tx = r.text || r.complet; if (tx) d.appendChild(el("span", "oz-disc", tx)); return d; };
        const anPentru = (f) => {
          const interv = new Map(); cal.structura.forEach((x) => { const v = interv.get(x.an_id) || [x.de_la, x.pana_la]; interv.set(x.an_id, [x.de_la < v[0] ? x.de_la : v[0], x.pana_la > v[1] ? x.pana_la : v[1]]); });
          const g = ani.find((x) => interv.has(x.id) && interv.get(x.id)[0] <= f && f <= interv.get(x.id)[1]);
          return g ? g.id : ani[0].id;
        };
        const TIP_LIBER = { legala: "Zi liberă legală", men: "Zi liberă stabilită de minister" };
        // Ce este special într-o zi: zi liberă, vacanță, program special, practică, modulul în curs
        const infoZi = (d, claseMele) => {
          const f = iso(d), w = ziSapt(d);
          const lib = cal.libere.find((x) => x.data === f);
          const per = cal.structura.filter((x) => x.de_la <= f && f <= x.pana_la);
          const vac = per.find((x) => /vacanta/.test(x.tip));
          const alt = per.find((x) => x.tip === "scoala_altfel" || x.tip === "saptamana_verde");
          const cur = per.find((x) => x.tip === "cursuri");
          const prim = cal.structura.length ? cal.structura.reduce((m, x) => (x.de_la < m ? x.de_la : m), "9999") : "0000";
          const practica = [...cal.practica.filter((x) => x.de_la <= f && f <= x.pana_la && (claseMele.has(x.clasa) || x.al_meu)).reduce((m, x) => m.set(x.clasa, m.has(x.clasa) ? { ...x, al_meu: !!(m.get(x.clasa).al_meu || x.al_meu) } : x), new Map()).values()].sort((x, y) => ordClasaOrar(x.clasa, y.clasa));
          const i = { f, w, modul: cur ? cur.denumire : "", practica, suspendat: false, tip: "cursuri", titlu: "", sub: "" };
          if (lib) Object.assign(i, { suspendat: true, tip: "liber", titlu: lib.motiv || "Zi liberă", sub: TIP_LIBER[lib.tip] || "Zi liberă" });
          else if (w > 4) Object.assign(i, { suspendat: true, tip: "weekend", titlu: ZL7[w], sub: "Weekend" });
          else if (vac) Object.assign(i, { suspendat: true, tip: "vacanta", titlu: vac.denumire, sub: "Nu se țin ore" });
          else if (alt) Object.assign(i, { suspendat: true, tip: "program", titlu: alt.denumire, sub: "Program special – orele nu se țin după orar" });
          else if (!per.length) Object.assign(i, { suspendat: true, tip: "afara", titlu: f < prim ? "Înainte de începutul anului școlar" : "În afara anului școlar", sub: "Nu se țin ore" });
          return i;
        };
        let mod = "zile";
        const aziD = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
        const luSapt = (d) => (ziSapt(d) > 4 ? adauga(d, 7 - ziSapt(d)) : luniDe(d)); // în weekend se arată săptămâna următoare
        let dataSel = aziD();
        const deseneaza = () => {
          zona.replaceChildren();
          const acum = new Date(), mN = acum.getHours() * 60 + acum.getMinutes(), azi = new Date(acum.getFullYear(), acum.getMonth(), acum.getDate());
          const fSel = iso(dataSel), eAzi = fSel === iso(azi);
          const id = anPentru(fSel);
          const an = ani.find((x) => x.id === id);
          const ore = data.filter((r) => r.an_id === id);
          const claseMele = new Set(ore.map((r) => r.clasa));
          incarcaPlan(luSapt(dataSel));
          const oreZi = (d) => {
            const w = ziSapt(d); if (w > 4) return [];
            const pl = planC.get(iso(d)) || [];
            const baza = ore.filter((r) => r.zi === w + 1).map((r) => { const p = pl.find((x) => x.eu_absent && x.ora === r.ora && x.clasa === r.clasa); return p ? { ...r, plan: p } : r; });
            const sup = pl.filter((x) => x.eu_inlocuitor && x.mod === "inlocuitor").map((x) => ({ an_id: id, zi: w + 1, ora: x.ora, clasa: x.clasa, text: "Suplinire · în locul lui " + x.absent, sup: true }));
            return [...baza, ...sup].sort((x, y) => x.ora - y.ora || String(x.clasa).localeCompare(String(y.clasa), "ro"));
          };
          const tit = (r) => r.complet || "Ora " + r.ora;
          // ---- Rezumat scurt al zilei (pagina principală): fără navigare, fără linia timpului
          if (compact) {
            const info = infoZi(dataSel, claseMele), prac = new Set(info.practica.map((x) => x.clasa));
            const lista = info.suspendat ? [] : oreZi(dataSel), active = lista.filter((r) => !prac.has(r.clasa) && !r.plan);
            const svR = svZi(dataSel, info), svP = svPauze(svR), svS = svSchimburi(svR);
            const cur = active.find((r) => mN >= stOra(r) && mN < stOra(r) + 50), urm = cur ? null : active.find((r) => stOra(r) > mN);
            if (onAzi) { try { onAzi({ info, lista, active, prac, cur, urm, mN, svP, svS, u: { hm, stOra, textPlan, interval, stPauza } }); } catch (e) { /* cardurile de pe laptop nu opresc „Ziua mea” */ } }
            const cd = el("div", "zm-card"), cp = el("div", "zm-cap");
            cp.append(el("b", "", "☀️ Ziua mea"), el("span", "", textData(dataSel) + (info.modul ? " · " + info.modul : "")), el("span", "zm-mai", "Orarul complet ›")); cd.appendChild(cp);
            const ul = el("ul", "zm-lista");
            const li = (ico, tx, cls) => { const x = el("li", cls || ""); x.append(el("span", "zm-ico", ico), el("span", "", tx)); ul.appendChild(x); };
            const detOra = (r) => (r.eticheta || r.clasa) + (r.text || r.complet ? " · " + (r.text || r.complet) : "");
            if (info.suspendat) li("📅", info.titlu + (info.sub ? " · " + info.sub : ""));
            else if (!active.length) li("📚", "Nicio oră de predat azi");
            else {
              li("📚", oraS(active.length) + " · de la " + interval(active[0].ora).split("–")[0] + " până la " + interval(active[active.length - 1].ora).split("–")[1]);
              if (cur) li("▶️", "Acum: ora " + cur.ora + " · " + detOra(cur) + " · până la " + hm(stOra(cur) + 50), "zm-acum");
              else if (urm) li("⏭️", "Urmează: ora " + urm.ora + ", la " + hm(stOra(urm)) + " · " + detOra(urm));
              else li("✅", "Orele de azi s-au încheiat");
            }
            const preluate = lista.filter((r) => r.plan);
            if (preluate.length) li("🔁", (preluate.length === 1 ? "Ora " : "Orele ") + preluate.map((r) => r.ora + " · " + (r.eticheta || r.clasa)).join(", ") + ": " + [...new Set(preluate.map((r) => textPlan(r.plan).replace(/^Ora ta (este )?/, "")))].join("; "));
            svS.forEach((x) => li("🛎️", "Serviciu pe școală · " + x.text + (x.loc ? " · " + x.loc : "")));
            if (svP.length) li("🛎️", "Serviciu pe școală · " + (svP.length === 1 ? "pauza " : "pauzele ") + svP.map((g) => g.pauza + "–" + (g.pauza + 1) + " (" + hm(stPauza(g.pauza)) + ")").join(", ") + (svP.some((g) => g.locuri.length) ? " · " + [...new Set(svP.flatMap((g) => g.locuri))].join(", ") : ""));
            const prAz = info.practica.filter((x) => lista.some((r) => r.clasa === x.clasa) || x.al_meu);
            if (prAz.length) li("🧰", "Practică: " + (prAz.length === 1 ? "clasa " : "clasele ") + prAz.map((x) => x.clasa).join(", "));
            cd.appendChild(ul); zona.appendChild(cd); return;
          }
          // ---- Comutator Ziua / Săptămâna
          const comut = el("div", "oz-comut");
          [["zile", "Ziua"], ["sapt", "Săptămâna"]].forEach(([k, et]) => {
            const bt = el("button", "", et); bt.type = "button"; bt.setAttribute("aria-pressed", String(mod === k));
            bt.addEventListener("click", () => { mod = k; deseneaza(); }); comut.appendChild(bt);
          });
          // ---- Navigare în calendar: ‹ data › + alegere oricare zi
          const nav = el("div", "oz-nav");
          const pas = mod === "zile" ? 1 : 7;
          const bPrev = el("button", "oz-sg", "‹"); bPrev.type = "button"; bPrev.setAttribute("aria-label", mod === "zile" ? "Ziua precedentă" : "Săptămâna precedentă");
          const bNext = el("button", "oz-sg", "›"); bNext.type = "button"; bNext.setAttribute("aria-label", mod === "zile" ? "Ziua următoare" : "Săptămâna următoare");
          const inp = document.createElement("input"); inp.type = "date"; inp.value = fSel; inp.className = "oz-data-in"; inp.setAttribute("aria-label", "Alege o zi din an");
          const luS = luSapt(dataSel);
          const bAzi = el("button", "oz-azi", "Azi"); bAzi.type = "button"; bAzi.disabled = eAzi && mod === "zile";
          bPrev.addEventListener("click", () => { dataSel = mod === "zile" ? adauga(dataSel, -1) : adauga(luS, -7); deseneaza(); });
          bNext.addEventListener("click", () => { dataSel = mod === "zile" ? adauga(dataSel, 1) : adauga(luS, 7); deseneaza(); });
          inp.addEventListener("change", () => { if (inp.value) { dataSel = dinIso(inp.value); deseneaza(); } });
          bAzi.addEventListener("click", () => { dataSel = azi; deseneaza(); });
          const cap = el("div", "oz-cap"); cap.append(bPrev, inp, bNext);
          const sus = el("div", "oz-top"); sus.append(comut, bAzi, el("span", "oz-nav-msg", "Selectează o zi în care vrei să vizualizezi orarul"), cap);
          zona.append(sus);
          const aviz = (info, faraZi) => { // bannere discrete: zi liberă / vacanță / program special / practică
            const w = el("div", "oz-avize");
            if (!faraZi && info.suspendat && info.tip !== "weekend") { const b = el("div", "oz-aviz t-" + info.tip); b.append(el("b", "", info.titlu), el("span", "", info.sub)); w.appendChild(b); }
            if (info.practica.length) { const b = el("div", "oz-aviz t-practica"); b.append(el("b", "", "Practică"), el("span", "", (info.practica.length === 1 ? "Clasa " : "Clasele ") + info.practica.map((x) => x.clasa).join(", ") + " " + (info.practica.length === 1 ? "este" : "sunt") + " la practică" + (info.practica.some((x) => x.al_meu) ? " · ești coordonator" : ""))); w.appendChild(b); }
            return w.childNodes.length ? w : null;
          };
          if (mod === "zile") {
            const info = infoZi(dataSel, claseMele);
            const prac = new Set(info.practica.map((x) => x.clasa));
            const lista = info.suspendat ? [] : oreZi(dataSel);
            const svR = svZi(dataSel, info), svP = svPauze(svR), svS = svSchimburi(svR);
            const active = lista.filter((r) => !prac.has(r.clasa) && !r.plan);
            // ---- Cartea de vizită a zilei
            const cur = eAzi ? active.find((r) => mN >= stOra(r) && mN < stOra(r) + 50) : null;
            const urm = eAzi && !cur ? active.find((r) => stOra(r) > mN) : null;
            const hero = el("div", "oz-hero" + (info.suspendat ? " t-" + info.tip : ""));
            hero.appendChild(el("div", "oz-data", textData(dataSel) + (info.modul ? " · " + info.modul : "")));
            if (cur) {
              hero.append(el("span", "oz-pill live", "Acum"), randClasa(cur, "oz-rand"), el("div", "oz-meta", interval(cur.ora)));
              const bar = el("div", "oz-bar"); const bi = el("i"); bi.style.width = Math.round(((mN - stOra(cur)) / 50) * 100) + "%"; bar.appendChild(bi);
              hero.append(bar, el("div", "oz-mic", "Mai sunt " + (stOra(cur) + 50 - mN) + " min din oră"));
            } else if (urm) {
              hero.append(el("span", "oz-pill", "Urmează"), randClasa(urm, "oz-rand"), el("div", "oz-meta", interval(urm.ora)), el("div", "oz-mic", "Începe peste " + durata(stOra(urm) - mN)));
            } else if (info.suspendat) {
              hero.append(el("span", "oz-pill", info.sub), el("h2", "oz-h2", info.titlu));
            } else if (!lista.length) {
              hero.append(el("span", "oz-pill", "Zi liberă"), el("h2", "oz-h2", "Nicio oră în această zi"));
            } else if (eAzi && active.length) {
              hero.append(el("span", "oz-pill", "Gata pentru azi"), el("h2", "oz-h2", "Orele de azi s-au încheiat"));
            } else {
              hero.append(el("span", "oz-pill", "Orarul zilei"), el("h2", "oz-h2", active.length ? oraS(active.length) : (etGrup ? "Nicio oră în program" : "Nicio oră de predat")), el("div", "oz-meta", active.length ? "de la " + interval(active[0].ora).split("–")[0] + " până la " + interval(active[active.length - 1].ora).split("–")[1] : (etGrup ? "Clasa este la practică" : "Toate clasele sunt la practică")));
            }
            if (svR.length) { const sx = el("div", "oz-sv-hero"); sx.append(el("span", "", "🛎️ Serviciu pe școală"), el("b", "", [...svS.map((x) => x.text), ...(svP.length ? [(svP.length === 1 ? "pauza " : "pauzele ") + svP.map((g) => g.pauza + "–" + (g.pauza + 1)).join(", ")] : [])].join(" · "))); hero.appendChild(sx); }
            if (active.length) { const ch = el("div", "oz-chips"); ch.append(el("span", "", oraS(active.length) + (eAzi ? " azi" : "")), el("span", "", "de la " + interval(active[0].ora).split("–")[0]), el("span", "", "până la " + interval(active[active.length - 1].ora).split("–")[1])); hero.appendChild(ch); }
            zona.appendChild(hero);
            const av = aviz(info, true); if (av) zona.appendChild(av);
            // ---- Zilele săptămânii selectate (pastile)
            const lu = luS;
            const zile = el("div", "oz-zile");
            for (let k = 0; k < 5; k++) {
              const d = adauga(lu, k), inf = infoZi(d, claseMele), n = inf.suspendat ? 0 : oreZi(d).length;
              const bz = el("button", "oz-zi" + (iso(d) === iso(azi) ? " azi" : "") + (inf.suspendat ? " sus t-" + inf.tip : "")); bz.type = "button"; bz.setAttribute("aria-pressed", String(iso(d) === fSel));
              bz.setAttribute("aria-label", ZL[k] + " " + d.getDate() + ", " + (inf.suspendat ? inf.titlu : oraS(n)));
              bz.append(el("b", "", ZL[k]), el("span", "nr", String(d.getDate())));
              const pct = el("span", "pct"); if (inf.suspendat) pct.appendChild(el("i", "x")); else for (let q = 0; q < n; q++) pct.appendChild(el("i")); if (inf.practica.some((p) => (inf.suspendat ? [] : oreZi(d)).some((r) => r.clasa === p.clasa) || p.al_meu)) pct.appendChild(el("i", "pr")); bz.appendChild(pct);
              bz.addEventListener("click", () => { dataSel = d; deseneaza(); }); zile.appendChild(bz);
            }
            zona.appendChild(zile);
            // ---- Linia timpului
            const tl = el("div", "oz-tl");
            svS.forEach((x) => { const b = el("div", "oz-serv-sch"); b.append(el("span", "", "🛎️"), el("b", "", "Serviciu pe școală · " + x.text), el("span", "oz-serv-loc", [x.loc, x.nota].filter(Boolean).join(" · "))); tl.appendChild(b); });
            let ps = 0; const pauzaAcum = (g) => eAzi && mN >= stPauza(g.pauza) && mN < stPauza(g.pauza) + 10, pauzaTrecuta = (g) => eAzi && mN >= stPauza(g.pauza) + 10;
            const verso = (limita) => { while (ps < svP.length && svP[ps].pauza < limita) { tl.appendChild(randSv(svP[ps], ps, pauzaAcum(svP[ps]), pauzaTrecuta(svP[ps]))); ps++; } };
            if (!lista.length && !svR.length && info.tip !== "weekend") tl.appendChild(el("div", "oz-gol", info.suspendat ? "Nu sunt ore în această zi." : "Nicio oră în ziua de " + ZL7[info.w].toLowerCase() + "."));
            lista.forEach((r, k) => {
              verso(r.ora);
              if (k && r.ora - lista[k - 1].ora > 1) { const g = r.ora - lista[k - 1].ora - 1; { const fz = el("div", "oz-pauza"); fz.append(el("b", "", "Fereastră"), el("span", "", oraS(g) + " · " + interval(lista[k - 1].ora + 1).split("–")[0] + "–" + interval(r.ora - 1).split("–")[1])); tl.appendChild(fz); } }
              const lp = prac.has(r.clasa) || !!r.plan, eCur = r === cur, eUrm = r === urm, eTrecut = eAzi && !lp && !eCur && stOra(r) + 50 <= mN;
              const o = el("div", "oz-ora" + (eCur ? " acum" : "") + (eUrm ? " urm" : "") + (eTrecut ? " trecut" : "") + (lp ? " lapr" : "")); o.style.setProperty("--k", k);
              const t = el("div", "oz-t"); t.append(el("b", "", interval(r.ora).split("–")[0]), el("span", "", interval(r.ora).split("–")[1]));
              const card = el("div", "oz-card"); card.appendChild(randClasa(r, "oz-rand"));
              const mt = el("div", "oz-meta2"); mt.appendChild(el("span", "oz-nr", "ora " + r.ora)); if (lp) mt.appendChild(el("span", "oz-cl oz-pr", r.plan ? textPlan(r.plan) : "clasa este la practică")); else if (eCur) mt.appendChild(el("span", "oz-cl oz-ac", "acum")); else if (eUrm) mt.appendChild(el("span", "oz-cl oz-ac", "urmează"));
              if (r.sup) mt.appendChild(el("span", "oz-cl", "suplinire"));
              card.appendChild(mt); o.append(t, el("div", "oz-nod"), card); tl.appendChild(o);
            });
            verso(99);
            zona.appendChild(tl);
          } else {
            // ---- Săptămâna ca agendă: o carte pentru fiecare zi
            const lu = luS, vi = adauga(lu, 4);
            const cap = el("div", "oz-sapt-cap"); cap.append(el("b", "", lu.getDate() + (lu.getMonth() !== vi.getMonth() ? " " + LUNI_RO[lu.getMonth()] : "") + " – " + vi.getDate() + " " + LUNI_RO[vi.getMonth()] + " " + vi.getFullYear()));
            const totS = Array.from({ length: 5 }, (_, k) => { const d = adauga(lu, k), inf = infoZi(d, claseMele), p = new Set(inf.practica.map((x) => x.clasa)); return inf.suspendat ? 0 : oreZi(d).filter((r) => !p.has(r.clasa) && !r.plan).length; }).reduce((x, y) => x + y, 0);
            cap.appendChild(el("span", "", oraS(totS) + (etGrup ? " în program în această săptămână" : " de predat în această săptămână"))); zona.appendChild(cap);
            for (let k = 0; k < 5; k++) {
              const d = adauga(lu, k), info = infoZi(d, claseMele), prac = new Set(info.practica.map((x) => x.clasa));
              const lista = info.suspendat ? [] : oreZi(d);
              const svR = svZi(d, info), svP = svPauze(svR), svS = svSchimburi(svR);
              const infoR = { ...info, practica: info.practica.filter((p) => lista.some((r) => r.clasa === p.clasa) || p.al_meu) };
              const card = el("section", "oz-zi-card" + (iso(d) === iso(azi) ? " azi" : "") + (info.suspendat ? " sus t-" + info.tip : "")); card.style.setProperty("--k", k);
              const h = el("div", "oz-zc-cap"); const st = el("div", "oz-zc-t"); st.append(el("b", "", ZL[k]), el("span", "", d.getDate() + " " + LUNI_RO[d.getMonth()])); h.appendChild(st);
              const dr = el("div", "oz-zc-r"); if (iso(d) === iso(azi)) dr.appendChild(el("span", "oz-cl oz-ac", "azi")); dr.appendChild(el("span", "oz-zc-n", info.suspendat ? info.titlu : (lista.length ? oraS(lista.length) : (svR.length ? "fără ore" : "liber")))); h.appendChild(dr);
              card.appendChild(h);
              const av = aviz(infoR, false); if (av) card.appendChild(av);
              svS.forEach((x) => { const rd = el("div", "oz-sr oz-sr-sv"); rd.append(el("span", "oz-sr-t", "🛎️"), el("span", "oz-disc", "Serviciu pe școală · " + [x.loc, x.text].filter(Boolean).join(" · "))); card.appendChild(rd); });
              const intrari = [...lista.map((r) => ({ t: stOra(r), r })), ...svP.map((g) => ({ t: stPauza(g.pauza) - 1, g }))].sort((a, b) => a.t - b.t);
              intrari.forEach((x) => {
                if (x.g) { const rd = el("div", "oz-sr oz-sr-sv"); rd.append(el("span", "oz-sr-t", intervalP(x.g.pauza).split("–")[0]), el("span", "oz-clasa mic", "🛎️"), el("span", "oz-disc", textSv(x.g) + " · pauza " + x.g.pauza + "–" + (x.g.pauza + 1))); card.appendChild(rd); return; }
                const r = x.r; const lp = prac.has(r.clasa) || !!r.plan; const rd = el("div", "oz-sr" + (lp ? " lapr" : "")); rd.append(el("span", "oz-sr-t", interval(r.ora).split("–")[0]), el("span", "oz-clasa mic", r.eticheta || r.clasa), el("span", "oz-disc", lp ? (r.plan ? textPlan(r.plan) : "este la practică") : (r.text || r.complet || "Ora " + r.ora))); card.appendChild(rd);
              });
              card.addEventListener("click", (e) => { if (e.target.closest("button")) return; });
              const bz = el("button", "oz-vezi", "Deschide ziua ›"); bz.type = "button"; bz.addEventListener("click", () => { dataSel = d; mod = "zile"; deseneaza(); window.scrollTo({ top: 0, behavior: "smooth" }); }); card.appendChild(bz);
              zona.appendChild(card);
            }
          }
          const nrc = new Map(); ore.forEach((r) => { const g = r.grup || r.clasa; nrc.set(g, (nrc.get(g) || 0) + 1); });
          const rc = el("div", "oz-clase"); rc.appendChild(el("span", "oz-et", etGrup || "Ore pe clase"));
          [...nrc].sort((x, y) => (etGrup ? String(x[0]).localeCompare(String(y[0]), "ro") : ordClasaOrar(x[0], y[0]))).forEach(([c, n]) => rc.appendChild(el("span", "oz-cl", c + " · " + n)));
          zona.appendChild(rc);
          const { de: deO, max } = limiteOrar(ore);
          const pagOrar = (mod) => ({ titlu: "Orarul profesorului", sub: numeProf || ($("cine").textContent || "").split(" · ")[0], sv: sv || [], mod, max, de: deO, leg: ore.filter((r) => r.scurt).map((r) => [r.scurt, r.complet]), celula: (z, h) => ore.filter((r) => r.zi === z && r.ora === h).map((r) => (r.scurt ? [r.scurt, r.clasa] : r.clasa)) });
          if (tipar && barTipar) {
            const svAn = (sv || []).some((x) => x.zi >= 1 && x.zi <= 5 && (x.pauza || x.schimb));
            barTipar.replaceChildren(); const bb = barTiparOrar(ore.length > 0, svAn, (m) => tiparesteOrar([pagOrar(m)], an.den)); if (bb) barTipar.appendChild(bb);
          } else if (tipar) {
            const tp = el("button", "oz-tipar", "🖨 Tipărește orarul"); tp.type = "button";
            tp.addEventListener("click", () => tiparesteOrar([pagOrar()], an.den));
            zona.appendChild(tp);
          }
          zona.appendChild(el("p", "oz-mic2", "Ore de 50 de minute, cu pauze de 10 minute, începând cu 8:00."));
          // aliniere: toate casetele de clasă au aceeași lățime, ca numele disciplinelor să înceapă din același loc
          [".oz-ora .oz-clasa", ".oz-sr .oz-clasa"].forEach((sel) => {
            const ch = [...zona.querySelectorAll(sel)];
            const w = Math.max(0, ...ch.map((x) => x.getBoundingClientRect().width));
            if (w) ch.forEach((x) => { x.style.minWidth = Math.ceil(w) + "px"; x.style.textAlign = "center"; x.style.boxSizing = "border-box"; });
          });
        };
        const numeInt = compact ? "__ozIntZm" : "__ozInt";
        if (compact) window.__zmRedesenat = deseneaza;
        clearInterval(window[numeInt]); window[numeInt] = __interval(() => { const n = new Date(); if (!document.hidden && zona.isConnected && zona.offsetParent !== null && iso(n) === iso(dataSel)) deseneaza(); }, 60000);
        deseneaza();
        return (nd, nc) => { if (nd) data = nd; if (nc) cal = nc; deseneaza(); }; // actualizare fără reîncărcarea paginii
      }
  $("inapoi-azi").addEventListener("click", arataPrincipal);
  async function deschideAzi() {
        memoreazaVedere("azi");
        __acasaWrap.classList.add("hidden");
        $("azi").classList.remove("hidden");
        const msg = $("azi-msg"), corp = $("azi-corp"); msg.textContent = ""; corp.replaceChildren(el("p", "who", "Se încarcă…"));
        const ZL = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"], ZL7 = [...ZL, "Sâmbătă", "Duminică"];
        const LUNI_RO = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
        const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        const dinIso = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(y, m - 1, z); };
        const adauga = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
        const ziSapt = (d) => (d.getDay() + 6) % 7;
        const luSapt = (d) => (ziSapt(d) > 4 ? adauga(d, 7 - ziSapt(d)) : adauga(d, -ziSapt(d)));
        const aziD = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
        const textData = (d) => ZL7[ziSapt(d)] + ", " + d.getDate() + " " + LUNI_RO[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "");
        const oraS = (n) => n + (n === 1 ? " oră" : " ore");
        const cer = async (p) => { const r = await p; if (r.error) throw r.error; return r.data; };
        const ABS = ["CO", "CM", "BP", "AM", "M", "CCC", "I", "O", "N"];
        const MOTIV = { CO: "Concediu de odihnă", CM: "Concediu medical", BP: "Boală profesională", AM: "Accident de muncă", M: "Maternitate", CCC: "Creșterea copilului", I: "Învoire", Ip: "Învoire la câteva ore", O: "Obligații cetățenești", N: "Absență nemotivată" };
        let ani, struct, libere, disc;
        try {
          [ani, struct, libere, disc] = await Promise.all([
            cer(db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false })),
            toate(() => db.from("structura_an").select("an_id, tip, denumire, de_la, pana_la").is("sters_la", null).order("de_la")),
            toate(() => db.from("zile_libere").select("data, motiv, tip").order("data")),
            toate(() => db.from("discipline").select("id, scurt, complet").order("id"))
          ]);
        } catch (e) { corp.replaceChildren(); msg.textContent = "Datele nu au putut fi încărcate. Încearcă din nou."; return; }
        if (!ani.length) { corp.replaceChildren(); msg.textContent = "Nu există ani școlari."; return; }
        const dm = new Map(disc.map((x) => [x.id, x]));
        const anPentru = (f) => {
          const interv = new Map(); struct.forEach((x) => { const v = interv.get(x.an_id) || [x.de_la, x.pana_la]; interv.set(x.an_id, [x.de_la < v[0] ? x.de_la : v[0], x.pana_la > v[1] ? x.pana_la : v[1]]); });
          const g = ani.find((x) => interv.has(x.id) && interv.get(x.id)[0] <= f && f <= interv.get(x.id)[1]);
          return g ? g.id : ani[0].id;
        };
        const infoZi = (d) => {
          const f = iso(d), w = ziSapt(d);
          const lib = libere.find((x) => x.data === f);
          const per = struct.filter((x) => x.de_la <= f && f <= x.pana_la);
          const vac = per.find((x) => /vacanta/.test(x.tip)), alt = per.find((x) => x.tip === "scoala_altfel" || x.tip === "saptamana_verde"), cur = per.find((x) => x.tip === "cursuri");
          const i = { f, w, modul: cur ? cur.denumire : "", suspendat: false, tip: "cursuri", titlu: "", sub: "" };
          if (lib) Object.assign(i, { suspendat: true, tip: "liber", titlu: lib.motiv || "Zi liberă", sub: lib.tip === "men" ? "Zi liberă stabilită de minister" : "Zi liberă legală" });
          else if (w > 4) Object.assign(i, { suspendat: true, tip: "weekend", titlu: ZL7[w], sub: "Weekend" });
          else if (vac) Object.assign(i, { suspendat: true, tip: "vacanta", titlu: vac.denumire, sub: "Nu se țin ore" });
          else if (alt) Object.assign(i, { suspendat: true, tip: "program", titlu: alt.denumire, sub: "Program special – orele nu se țin după orar" });
          else if (!per.length) Object.assign(i, { suspendat: true, tip: "afara", titlu: "În afara anului școlar", sub: "Nu se țin ore" });
          return i;
        };
        const bazaAni = new Map();
        const baza = async (anId) => {
          const ce = bazaAni.get(anId); if (ce && Date.now() - ce.t < 600000) return ce.b; // orarul și graficul se citesc din nou la cel mult 10 minute
          const erori = [];
          const [ang, orar, svGrafic, svZone] = await Promise.all([
            toate(() => db.from("angajati").select("id, nume, persoana_id, persoane(cod), norme(id)").eq("an_id", anId).is("sters_la", null).order("nume")),
            toate(() => db.from("orar_profesori").select("angajat_id, zi, ora, clasa, disciplina_id").eq("an_id", anId).order("angajat_id").order("zi").order("ora")),
            toate(() => db.from("serviciu_grafic").select("zona_id, zi, pauza, schimb, angajat_id").eq("an_id", anId).order("id")).catch(() => { if (!erori.includes("sv")) erori.push("sv"); return []; }),
            toate(() => db.from("serviciu_zone").select("id, sediu, corp, denumire, tip, ordine, pauza_max").eq("an_id", anId).order("id")).catch(() => { if (!erori.includes("sv")) erori.push("sv"); return []; })
          ]);
          eticheteOmonime(ang);
          const b = { ang, orar, svGrafic, svZone, erori, nume: new Map(ang.map((x) => [x.id, x.eticheta || x.nume])), dePeNorma: new Map(ang.flatMap((x) => (x.norme || []).map((n) => [n.id, x.id]))) };
          if (!erori.length) bazaAni.set(anId, { b, t: Date.now() }); // o încărcare eșuată nu se păstrează: la următoarea deschidere se încearcă din nou
          return b;
        };
        const dinamic = async (anId, f) => {
          const erori = [];
          const [manual, inloc, ccc, pract, svPr, plan] = await Promise.all([
            toate(() => db.from("pontaj_manual").select("norma_id, zi, valoare").eq("zi", f).in("valoare", ABS)),
            toate(() => db.from("pontaj_inlocuiri").select("norma_id, tip, de_la, pana_la, inlocuitor_angajat_id, inlocuitor_nume, ore, ore_clase, partial").is("sters_la", null).lte("de_la", f).gte("pana_la", f).order("de_la").order("id")),
            toate(() => db.from("concedii_lungi").select("angajat_id, tip, de_la, pana_la, inlocuitor_angajat_id, toate_orele, clase").eq("an_id", anId).is("sters_la", null).lte("de_la", f).gte("pana_la", f)),
            toate(() => db.from("practica_clase").select("clasa, angajat_id, de_la, pana_la").eq("an_id", anId).is("sters_la", null).lte("de_la", f).gte("pana_la", f).order("clasa")),
            // cine preia serviciul celor învoiți (din cererile aprobate); fără această funcție, graficul rămâne neschimbat
            (async () => { try { const r = await db.rpc("serviciu_preluat", { p_data: f }); if (r.error) { erori.push("svpr"); return []; } return r.data || []; } catch (e) { erori.push("svpr"); return []; } })(),
            // orele schimbate prin învoiri aprobate (inclusiv cele la câteva ore, care nu trec prin concedii)
            (async () => { try { const r = await db.rpc("plan_zi", { p_data: f }); if (r.error) { erori.push("plan"); return []; } return r.data || []; } catch (e) { erori.push("plan"); return []; } })()
          ]);
          return { manual, inloc, ccc, pract, svPr, plan, erori };
        };
        // Calculul zilei: cine lipsește, ce ore ale lor sunt acoperite și de cine
        const calculeaza = (f, w, b, dn) => {
          const absent = new Map(); // angajat_id -> { motive:Set, acoperiri:[] }
          const ia = (id) => { if (!absent.has(id)) absent.set(id, { motive: new Set(), inloc: [], ccc: [], plan: [], doarPlan: false }); return absent.get(id); };
          dn.manual.forEach((x) => { const a = b.dePeNorma.get(x.norma_id); if (a) ia(a).motive.add(x.valoare); });
          dn.inloc.forEach((q) => { if (q.partial) return; const a = b.dePeNorma.get(q.norma_id); if (a) { const r = ia(a); r.motive.add(q.tip); r.inloc.push(q); } });
          dn.ccc.forEach((c) => { const r = ia(c.angajat_id); r.motive.add(c.tip || "CCC"); r.ccc.push(c); });
          // învoiri aprobate la câteva ore: cine nu e absent toată ziua lipsește doar la orele alese
          // rezervă: dacă planul zilei (plan_zi) nu s-a încărcat, orele cu suplinitor din rândurile parțiale ale pontajului țin loc de plan (incomplet: orele fără suplinitor lipsesc; eroarea „plan” rămâne afișată)
          const planEf = (dn.erori || []).includes("plan") ? dn.inloc.filter((q) => q.partial && q.ore_clase && q.ore_clase[f]).flatMap((q) => { const ab = b.dePeNorma.get(q.norma_id); if (!ab) return []; return q.ore_clase[f].map((x) => ({ absent_id: ab, ora: Number(x.split(":")[0]), clasa: x.split(":").slice(1).join(":"), mod: q.inlocuitor_angajat_id ? "inlocuitor" : "neacoperita", inlocuitor: q.inlocuitor_angajat_id ? (b.nume.get(q.inlocuitor_angajat_id) || q.inlocuitor_nume || "") : "", inlocuitor_id: q.inlocuitor_angajat_id || null })); }) : (dn.plan || []);
          planEf.forEach((p) => { if (!b.nume.has(p.absent_id)) return; const r = ia(p.absent_id); if (!r.motive.size) { r.motive.add("Ip"); r.doarPlan = true; } r.plan.push(p); });
          const practica = new Set(dn.pract.map((p) => p.clasa));
          const numeInl = (id, nm) => (id && b.nume.get(id)) || nm || "alt coleg";
          const rez = [], supl = new Map();
          absent.forEach((r, id) => {
            const estimat = []; // suplinire notată doar ca număr de ore, fără clase: nu ghicim orele
            const ore = b.orar.filter((o) => o.angajat_id === id && Number(o.zi) === w && (!r.doarPlan || r.plan.some((p) => Number(p.ora) === Number(o.ora) && p.clasa === o.clasa))).sort((x, y) => x.ora - y.ora).map((o) => { const d = dm.get(o.disciplina_id); return { ora: Number(o.ora), clasa: o.clasa, disc: d ? d.complet : "", status: practica.has(o.clasa) ? "practica" : "neacoperita", de: "" }; });
            const liber = () => ore.filter((o) => o.status === "neacoperita");
            r.inloc.forEach((q) => {
              const nm = numeInl(q.inlocuitor_angajat_id, q.inlocuitor_nume), oc = q.ore_clase && q.ore_clase[f];
              if (oc) oc.forEach((x) => { const ora = Number(x.split(":")[0]), cl = x.split(":").slice(1).join(":"); const o = ore.find((y) => y.ora === ora && y.clasa === cl && y.status === "neacoperita"); if (o) { o.status = "acoperita"; o.de = nm; o.deId = q.inlocuitor_angajat_id || null; } });
              else { const n = Number((q.ore || {})[f]) || 0; if (n > 0) { const cheieI = q.inlocuitor_angajat_id || ("nume:" + nm); const e = estimat.find((x) => x.cheie === cheieI); if (e) e.n += n; else estimat.push({ cheie: cheieI, nume: nm, n }); } }
            });
            r.ccc.forEach((c) => {
              const nm = numeInl(c.inlocuitor_angajat_id, "");
              if (!c.inlocuitor_angajat_id) return;
              liber().forEach((o) => { if (c.toate_orele || (c.clase || []).includes(o.clasa)) { o.status = "acoperita"; o.de = nm; o.deId = c.inlocuitor_angajat_id || null; } });
            });
            r.plan.forEach((p) => {
              // ora e deja acoperită din pontaj (cerere de zi întreagă): refuzul din plan se atașează doar dacă e același suplinitor (după ID)
              const oAc = ore.find((y) => y.ora === Number(p.ora) && y.clasa === p.clasa && y.status === "acoperita");
              if (oAc && p.mod === "inlocuitor" && p.acceptare === "refuzat" && p.inlocuitor_id && oAc.deId === p.inlocuitor_id) oAc.refuzat = true;
              const o = ore.find((y) => y.ora === Number(p.ora) && y.clasa === p.clasa && y.status === "neacoperita"); if (!o) return;
              if (p.mod === "inlocuitor" && p.inlocuitor) { o.status = "acoperita"; o.de = p.inlocuitor; o.deId = p.inlocuitor_id || null; o.refuzat = p.acceptare === "refuzat"; }
              else if (p.mod === "vine" || p.mod === "pleaca") { o.status = "clasa"; o.de = p.mod === "vine" ? "clasa vine de la ora " + p.de_la_ora : "clasa pleacă acasă de la ora " + p.de_la_ora; }
            });
            // Concediul pentru creșterea copilului ține până la sfârșitul anului: nu este absență de zi (nu apare la „Lipsesc” și nu se socotește ca suplinire zilnică)
            const doarCcc = r.motive.size > 0 && [...r.motive].every((m) => m === "CCC");
            if (!doarCcc) ore.filter((o) => o.status === "acoperita").forEach((o) => { const kS = o.deId || "n:" + o.de; /* după ID: doi colegi cu același nume rămân doi */ if (!supl.has(kS)) supl.set(kS, []); supl.get(kS).push({ nm: o.de, ora: o.ora, clasa: o.clasa, pentru: b.nume.get(id) || "?", ref: o }); });
            rez.push({ id, nume: b.nume.get(id) || "?", motive: [...r.motive], ore, ccc: doarCcc, doarPlan: !!r.doarPlan, estimat });
          });
          rez.sort((x, y) => x.nume.localeCompare(y.nume, "ro"));
          const cccIds = new Set(rez.filter((r) => r.ccc).map((r) => r.id));
          const zilnici = rez.filter((r) => !r.ccc);
          const profCuOre = new Set(b.orar.filter((o) => Number(o.zi) === w && b.nume.has(o.angajat_id) && !cccIds.has(o.angajat_id)).map((o) => o.angajat_id)).size;
          const neacop = rez.flatMap((r) => r.ore.filter((o) => o.status === "neacoperita").map((o) => ({ ...o, nume: r.nume, aid: r.id }))).sort((x, y) => x.ora - y.ora || ordClasaOrar(x.clasa, y.clasa));
          // Statistici ale zilei: ore și serviciul pe școală
          const oreOrar = b.orar.filter((o) => Number(o.zi) === w && b.nume.has(o.angajat_id)).length; // orele unui angajat șters nu se numără
          const oreAbsenti = zilnici.reduce((t, r) => t + r.ore.length, 0);
          const oreAcop = [...supl.values()].reduce((t, l) => t + l.length, 0);
          const partId = new Map(zilnici.filter((r) => r.doarPlan && r.ore.length && b.nume.has(r.id)).map((r) => [r.id, r.ore.map((o) => o.ora)])); // învoire doar la câteva ore: lipsește la acele ore, e prezent la celelalte
          const prezenti = profCuOre - zilnici.filter((r) => r.ore.length).length + [...partId.keys()].filter((id) => (b.orar.filter((o) => Number(o.zi) === w && o.angajat_id === id).length) > partId.get(id).length).length;
          const motive = new Map(); zilnici.forEach((r) => r.motive.forEach((m) => motive.set(m, (motive.get(m) || 0) + 1)));
          const svZ = new Map(b.svZone.map((z) => [z.id, z]));
          // serviciul celor învoiți sau în concediu lung: trece la înlocuitor (toate pauzele și schimburile); fără înlocuitor, locul rămâne neacoperit
          const svPr = new Map((dn.svPr || []).map((x) => [x.zona_id + "|" + x.pauza + "|" + x.de_angajat, x.preia_angajat]));
          const svRanduri = b.svGrafic.filter((g) => Number(g.zi) === w && svZ.has(g.zona_id)).map((g) => {
            const k = g.zona_id + "|" + g.pauza + "|" + g.angajat_id;
            if (!svPr.has(k)) return g; // și serviciul fără pauză (dimineața / după-amiaza) trece la înlocuitor
            const p = svPr.get(k);
            return p ? { ...g, angajat_id: p, inLocul: g.angajat_id } : { ...g, neacoperit: true };
          });
          // absent toată ziua = lipsește la tot serviciul; cu învoire doar la ore = lipsește doar la pauza de după fiecare oră învoită (ora k ține de la 8:00+(k-1)·60 până la începutul orei k+1)
          const lipsesc = new Set(rez.filter((r) => !r.doarPlan).map((r) => r.id));
          const partOre = new Map(); absent.forEach((r, id) => { if (r.doarPlan) partOre.set(id, new Set(r.plan.map((p) => Number(p.ora)))); });
          const intSchimb = (g) => { const z = svZ.get(g.zona_id); if (g.schimb === "dimineata") return [480, 720]; const arePr = [...svZ.values()].some((x) => x.sediu === z.sediu && x.corp === z.corp && x.tip === "profesori"); return arePr ? [830, (8 + Math.max(z.pauza_max || 6, 6)) * 60] : [720, 960]; };
          const eAbs = (g) => {
            if (lipsesc.has(g.angajat_id)) return true;
            const ore = partOre.get(g.angajat_id); if (!ore) return false;
            if (g.pauza) return ore.has(Number(g.pauza));
            const [a, bb] = intSchimb(g); return [...ore].some((h) => 480 + (h - 1) * 60 < bb && 480 + h * 60 > a);
          };
          const svLipsa = svRanduri.filter((g) => g.neacoperit || eAbs(g));
          const sv = { exista: b.svGrafic.length > 0, zone: svZ, randuri: svRanduri, persoane: new Set(svRanduri.map((g) => g.angajat_id)).size, lipsesc: new Set(svLipsa.map((g) => g.angajat_id)).size, locuriFara: svLipsa.length, absId: lipsesc, eAbs };
          const oreProf = new Map(); b.orar.filter((o) => Number(o.zi) === w && b.nume.has(o.angajat_id)).forEach((o) => oreProf.set(o.angajat_id, (oreProf.get(o.angajat_id) || 0) + 1));
          const absOre = new Set(zilnici.filter((r) => r.ore.length).map((r) => r.id));
          // suplinitor desemnat care nu poate prelua: absent sau învoit la acea oră, are oră proprie la aceeași oră (la altă clasă) sau e desemnat la mai multe clase simultan.
          // Atribuirea rămâne (acoperită), dar apare marcată „de verificat”: directorul poate desemna legal și fără acceptul colegului.
          const coord = new Set(dn.pract.map((p) => p.angajat_id).filter(Boolean)); // coordonatorul de practică face practica cu clasa respectivă toată ziua
          const grupSimultan = new Map();
          rez.forEach((r) => r.ore.forEach((o) => { if (o.status !== "acoperita" || !o.deId) return; const k = o.ora + "|" + o.deId; if (!grupSimultan.has(k)) grupSimultan.set(k, new Set()); grupSimultan.get(k).add(o.clasa); }));
          const conflicte = [];
          rez.forEach((r) => r.ore.forEach((o) => {
            if (o.status !== "acoperita") return;
            const sid = o.deId; let m = "";
            if (!sid) m = "nu este legat de un angajat din platformă, deci nu se poate verifica";
            else if (!b.nume.has(sid)) m = "nu este printre angajații activi ai acestui an, deci nu se poate verifica";
            else if (o.refuzat) m = "a refuzat suplinirea (cererea a fost aprobată de conducere)";
            else if (lipsesc.has(sid)) m = "este și el absent în această zi";
            else if (partOre.has(sid) && partOre.get(sid).has(Number(o.ora))) m = "este învoit la această oră";
            else if (coord.has(sid)) m = "este coordonator de practică în această zi";
            else if (b.orar.some((x) => x.angajat_id === sid && Number(x.zi) === w && Number(x.ora) === Number(o.ora) && x.clasa !== o.clasa && !practica.has(x.clasa))) m = "are oră proprie la aceeași oră";
            else if ((grupSimultan.get(o.ora + "|" + sid) || new Set()).size > 1) m = "este desemnat la mai multe clase în aceeași oră";
            if (m) { o.conflict = m; conflicte.push({ ora: o.ora, clasa: o.clasa, absent: r.nume, supl: o.de, motiv: m }); }
          }));
          const oreAcopOk = [...supl.values()].reduce((t, l) => t + l.filter((x) => !x.ref.conflict).length, 0); // ore acoperite fără conflict
          return { conflicte, erori: [...(b.erori || []), ...(dn.erori || [])], orarZi: b.orar.filter((o) => Number(o.zi) === w), oreProf, absOre, partId, cccIds, absToate: rez, numeSv: b.nume, oreOrar, oreAbsenti, oreAcop: oreAcopOk, prezenti, motive, sv, absenti: zilnici, neacop, supl, profCuOre, practica: [...dn.pract.reduce((m, p) => { const nm = b.nume.get(p.angajat_id) || "", e = m.get(p.clasa); if (!e) m.set(p.clasa, { clasa: p.clasa, coord: nm }); else if (nm && !e.coord.split(", ").includes(nm)) e.coord = e.coord ? e.coord + ", " + nm : nm; return m; }, new Map()).values()].sort((x, y) => ordClasaOrar(x.clasa, y.clasa)) };
        };
        let dataSel = aziD(), rezultat = null, sD = "", cheieDeschisa = "", vedere = "azi", maiDeschis = false; const stGrup = new Map();
        // generație: un răspuns întârziat pentru o zi veche nu mai poate suprascrie ziua aleasă între timp (apăsări rapide pe zile)
        let gen = 0;
        const incarca = async () => {
          const my = ++gen, f = iso(dataSel), w = ziSapt(dataSel) + 1, anId = anPentru(f), b = await baza(anId), dn = await dinamic(anId, f);
          if (my !== gen) return false; // între timp s-a ales altă zi: o desenează cererea mai nouă
          sD = JSON.stringify([f, dn]);
          rezultat = { f, b, dn, calc: calculeaza(f, w, b, dn) };
          return true;
        };
        const zona = el("div", "orm"); corp.replaceChildren(zona);
        // semne pe zilele săptămânii: ! = ore neacoperite sau locuri de serviciu fără supraveghetor; • = absențe acoperite; ? = nu s-a putut verifica
        const cacheSem = new Map();
        const sugCache = new Map(); // f|angajat -> sugestii de suplinitori (cache pe sesiune; se reîncarcă la reîncărcarea paginii)
        const sugPers = (f, aid) => {
          const k = f + "|" + aid, c0 = sugCache.get(k);
          if (c0 && Date.now() - c0.t < 90000) return c0.p;
          const p = (async () => {
            const [a, b] = await Promise.all([db.rpc("sugestii_absenta_detalii", { p_ang: aid, p_de: f, p_pana: f }), db.rpc("suplinitori_ocupati", { p_de: f, p_pana: f, p_ang: aid })]);
            if (a.error) throw a.error;
            const oc = new Set((b.data || []).map((x) => x.data + "|" + x.ora + "|" + x.id));
            return { rows: (a.data || []).filter((x) => !oc.has(x.data + "|" + x.ora + "|" + x.id)), incomplet: !!b.error };
          })();
          sugCache.set(k, { t: Date.now(), p });
          p.then((v) => { if (v.incomplet) sugCache.delete(k); }, () => { sugCache.delete(k); }); // un rezultat incomplet nu se păstrează: la următoarea apăsare se reîncearcă
          return p;
        };
        const rezumat = (cc) => ({ neacop: cc.neacop.length, fara: cc.sv.locuriFara, cf: cc.conflicte.length, abs: cc.absenti.length, err: (cc.erori || []).length > 0 });
        const semZi = async (d) => {
          const f = iso(d), c0 = cacheSem.get(f); if (c0 && Date.now() - c0.t < 90000) return c0.v;
          try {
            const anId = anPentru(f), b = await baza(anId), dn = await dinamic(anId, f);
            const v = rezumat(calculeaza(f, ziSapt(d) + 1, b, dn));
            if (!v.err) cacheSem.set(f, { t: Date.now(), v });
            return v;
          } catch (e) { return null; }
        };
        const punSemn = (bz, v) => {
          const vechi = bz.querySelector(".sem"); if (vechi) vechi.remove();
          let t = "", cls = "", lab = "";
          if (!v || (v.err && !(v.neacop || v.fara || v.cf))) { t = "?"; cls = "nec"; lab = "situația nu s-a putut verifica"; }
          else if (v.neacop || v.fara || v.cf) { t = "!"; cls = "rau"; lab = [v.neacop ? v.neacop + (v.neacop === 1 ? " oră neacoperită" : " ore neacoperite") : "", v.cf ? v.cf + (v.cf === 1 ? " oră cu suplinitor de verificat" : " ore cu suplinitor de verificat") : "", v.fara ? v.fara + (v.fara === 1 ? " loc de serviciu fără supraveghetor" : " locuri de serviciu fără supraveghetor") : "", v.err ? "unele date nu s-au încărcat" : ""].filter(Boolean).join(", "); }
          else if (v.abs) { t = "•"; cls = "abs"; lab = v.abs + (v.abs === 1 ? " absent, orele acoperite" : " absenți, orele acoperite"); }
          if (!t) return;
          const sp = el("span", "sem " + cls, t); sp.title = lab; bz.appendChild(sp);
          bz.setAttribute("aria-label", (bz.getAttribute("aria-label") || "").replace(/ · .*$/, "") + " · " + lab);
        };
        const semneSapt = (lista) => {
          lista.forEach(([bz, d]) => {
            if (iso(d) === iso(dataSel) && rezultat && rezultat.f === iso(d)) { const v = rezumat(rezultat.calc); cacheSem.set(iso(d), { t: Date.now(), v }); punSemn(bz, v); return; }
            semZi(d).then((v) => punSemn(bz, v));
          });
        };
        const deseneaza = () => {
          zona.replaceChildren();
          const azi = aziD(), fSel = iso(dataSel), eAzi = fSel === iso(azi), info = infoZi(dataSel);
          // ---- Navigare: Azi + mesaj + data (săgeți)
          if (vedere === "acum" && !eAzi) vedere = "azi";
          const comut = el("div", "oz-comut");
          [["acum", "Acum"], ["azi", "Azi"]].forEach(([k, t]) => {
            const bt = el("button", "", t); bt.type = "button"; bt.setAttribute("aria-pressed", String(vedere === k));
            bt.addEventListener("click", () => { if (vedere === k) return; vedere = k; cheieDeschisa = ""; if (k === "acum" && !eAzi) seteaza(azi); else deseneaza(); });
            comut.appendChild(bt);
          });
          const randComut = el("div", "oz-rand"); randComut.appendChild(comut);
          if (["administrator", "director", "director_adjunct", "secretariat"].some((r) => euRoluri.includes(r))) {
            const bAbs = el("button", "oz-abs", "＋ Absență"); bAbs.type = "button"; bAbs.setAttribute("aria-label", "Înregistrează o absență");
            bAbs.addEventListener("click", () => ctx.absenta(iso(dataSel))); randComut.appendChild(bAbs);
          }
          zona.appendChild(randComut);
          const bAzi = el("button", "oz-azi", "Astăzi"); bAzi.type = "button"; bAzi.disabled = eAzi;
          bAzi.addEventListener("click", () => seteaza(azi));
          const bPrev = el("button", "oz-sg", "‹"), bNext = el("button", "oz-sg", "›"); bPrev.type = bNext.type = "button";
          bPrev.setAttribute("aria-label", "Ziua precedentă"); bNext.setAttribute("aria-label", "Ziua următoare");
          const inp = document.createElement("input"); inp.type = "date"; inp.value = fSel; inp.className = "oz-data-in"; inp.setAttribute("aria-label", "Alege o zi din an");
          bPrev.addEventListener("click", () => seteaza(adauga(dataSel, -1))); bNext.addEventListener("click", () => seteaza(adauga(dataSel, 1)));
          inp.addEventListener("change", () => { if (inp.value) seteaza(dinIso(inp.value)); });
          const cap = el("div", "oz-cap"); cap.append(bPrev, inp, bNext);
          const sus = el("div", "oz-top"); sus.append(bAzi, el("span", "oz-nav-msg", "Selectează o zi în care vrei să vezi situația școlii"), cap);
          if (vedere === "azi") zona.appendChild(sus);
          // ---- Pastilele săptămânii
          const lu = luSapt(dataSel), zile = el("div", "oz-zile"), semnPending = [];
          for (let k = 0; k < 5; k++) {
            const d = adauga(lu, k), inf = infoZi(d);
            const bz = el("button", "oz-zi" + (iso(d) === iso(azi) ? " azi" : "") + (inf.suspendat ? " sus t-" + inf.tip : "")); bz.type = "button"; bz.setAttribute("aria-pressed", String(iso(d) === fSel));
            bz.setAttribute("aria-label", ZL[k] + " " + d.getDate());
            bz.append(el("b", "", ZL[k]), el("span", "nr", String(d.getDate())));
            if (inf.suspendat) { const pct = el("span", "pct"); pct.appendChild(el("i", "x")); bz.appendChild(pct); }
            else semnPending.push([bz, d]);
            bz.addEventListener("click", () => seteaza(d)); zile.appendChild(bz);
          }
          semneSapt(semnPending);
          const c = rezultat && rezultat.f === fSel ? rezultat.calc : null;
          // ---- Cartea de vizită a zilei
          const hero = el("div", "oz-hero" + (info.suspendat ? " t-" + info.tip : ""));
          hero.appendChild(el("div", "oz-data", textData(dataSel) + (info.modul ? " · " + info.modul : "")));
          if (info.suspendat) hero.append(el("span", "oz-pill", info.sub), el("h2", "oz-h2", info.titlu));
          else if (c) {
            const nec = c.erori.length > 0 && !c.neacop.length; // o sursă nu s-a încărcat: nu afirmăm că totul e în regulă
            const cfv = c.conflicte.length > 0 && !c.neacop.length && !nec, fara = !c.oreOrar && !c.neacop.length && !nec && !cfv;
            const nAbs = c.absenti.filter((r) => r.ore.length).length; // lipsește de la ore: cine nu are ore în ziua aceea nu se numără
            const svf = !c.neacop.length && !nec && !cfv && !fara && c.sv.locuriFara > 0; // orele de curs sunt acoperite, dar serviciul are locuri fără supraveghetor // suplinitor care nu poate prelua / zi fără orar
            hero.append(el("span", "oz-pill" + (c.neacop.length || nec || cfv || fara || svf ? "" : " live"), c.neacop.length ? "Atenție" : nec ? "Situație neconfirmată" : cfv ? "De verificat" : fara ? "Fără orar" : svf ? "Cursuri acoperite" : "Totul acoperit"), el("h2", "oz-h2", c.neacop.length ? oraS(c.neacop.length) + (c.neacop.length === 1 ? " neacoperită" : " neacoperite") : nec ? "Nu s-a putut verifica tot" : cfv ? (c.conflicte.length === 1 ? "O oră cu suplinitor de verificat" : c.conflicte.length + " ore cu suplinitor de verificat") : fara ? "Nu există ore în orar pentru această zi" : (nAbs ? "Toate orele sunt acoperite" : "Toți profesorii cu ore sunt prezenți")));
            if (svf) hero.appendChild(el("div", "oz-meta", "Serviciu pe școală: " + c.sv.locuriFara + (c.sv.locuriFara === 1 ? " loc fără supraveghetor" : " locuri fără supraveghetor")));
            if (c.conflicte.length) c.conflicte.slice(0, 4).forEach((x) => hero.appendChild(el("div", "oz-meta", "Ora " + x.ora + ", clasa " + x.clasa + ": " + x.supl + " " + x.motiv + " (în locul lui " + x.absent + ")")));
            if (c.conflicte.length > 4) hero.appendChild(el("div", "oz-meta", "… și încă " + (c.conflicte.length - 4) + "."));
            if (c.erori.length) hero.appendChild(el("div", "oz-meta", "Unele date nu s-au încărcat: vezi secțiunile marcate și reîncarcă pagina."));
            hero.appendChild(el("div", "oz-meta", nAbs ? nAbs + (nAbs === 1 ? " profesor lipsește" : " profesori lipsesc") + (c.partId.size ? " (" + c.partId.size + (c.partId.size === 1 ? " doar la câteva ore" : " doar la câteva ore") + ")" : "") + " din " + c.profCuOre + " cu ore în această zi" : c.profCuOre + " profesori cu ore în această zi"));
          }
          if (vedere === "azi") zona.append(hero, zile); else if (info.suspendat) zona.appendChild(hero);
          if (info.suspendat || !c) return;
          // ---- Cifre: fiecare se poate apăsa și arată lista din spatele ei
          const sv = c.sv;
          const ET = (r) => r.motive.map((m) => MOTIV[m] || m).join(" · ");
          const estTxt = (r) => (r.estimat || []).map((e) => e.nume + ": " + oraS(e.n) + " de suplinit, fără ore precise").join(" · ");
          const grupe = [], D = {};
          const grup = () => { const g = { st: el("div", "az-stats"), det: el("div", "az-det") }; grupe.push(g); return g; };
          const arataDet = () => {
            grupe.forEach((g) => g.det.replaceChildren());
            Object.values(D).forEach((x) => { x.t.classList.remove("sel"); x.t.setAttribute("aria-expanded", "false"); });
            const x = D[cheieDeschisa]; if (!x) { cheieDeschisa = ""; return; }
            x.t.classList.add("sel"); x.t.setAttribute("aria-expanded", "true"); x.g.det.appendChild(x.bld());
          };
          const comuta = (key) => { if (vedere === "acum") return; cheieDeschisa = cheieDeschisa === key ? "" : key; arataDet(); };
          const tile = (g, key, n, et, cls, bld) => {
            const t = el("button", "az-stat clk " + (cls || "")); t.type = "button"; t.setAttribute("aria-expanded", "false");
            t.append(el("b", "", String(n)), el("span", "", et)); D[key] = { g, t, bld }; t.addEventListener("click", () => comuta(key)); g.st.appendChild(t);
          };
          const chip = (g, box, key, text, bld) => {
            const x = el("span", "oz-cl clk", text); x.tabIndex = 0; x.setAttribute("role", "button");
            D[key] = { g, t: x, bld }; x.addEventListener("click", () => comuta(key)); x.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); comuta(key); } }); box.appendChild(x);
          };
          const card = (titlu, nr, linii, rau) => {
            const k = el("div", "az-card" + (rau ? " az-rau" : "")); const cp = el("div", "az-cap"); cp.append(el("b", "", titlu), el("span", "az-motiv", nr)); k.appendChild(cp);
            if (!linii.length) k.appendChild(el("p", "az-nota", "Nimic de arătat."));
            linii.forEach((l) => k.appendChild(l)); return k;
          };
          const linie = (nm, dr, tag) => { const r = el("div", "az-ora"); r.appendChild(el("b", "", nm)); if (dr) r.appendChild(el("span", "az-disc", dr)); if (tag) r.appendChild(tag); return r; };
          const nPers = (n) => n + (n === 1 ? " persoană" : " persoane");
          const nume = (id) => c.numeSv.get(id) || "?";
          const hm = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
          const startP = (n) => 480 + (n - 1) * 60 + 50;
          const interval = (z, schimb) => {
            if (schimb === "dimineata") return "8:00–12:00";
            const arePr = [...sv.zone.values()].some((x) => x.sediu === z.sediu && x.corp === z.corp && x.tip === "profesori");
            return arePr ? "13:50–" + (8 + Math.max(z.pauza_max || 6, 6)) + ":00" : "12:00–16:00";
          };
          const textRand = (g) => g.pauza ? "pauza " + PAUZE_ET[g.pauza] + " (" + hm(startP(g.pauza)) + ")" : (g.schimb === "dupa_amiaza" ? "după-amiaza" : "dimineața") + " (" + interval(sv.zone.get(g.zona_id), g.schimb) + ")";
          const eLips = (g) => !!g.neacoperit || sv.eAbs(g);
          const tagRand = (l) => {
            if (l.some((g) => g.neacoperit)) return el("span", "az-tag rau", "neacoperit");
            if (l.some((g) => sv.eAbs(g))) return el("span", "az-tag rau", "lipsește");
            const rl = l.filter((g) => g.inLocul), inl = [...new Set(rl.map((g) => nume(g.inLocul)))];
            return inl.length ? el("span", "az-tag ok", "în locul lui " + inl.join(", ") + (rl.length < l.length ? " (pauza " + rl.map((g) => PAUZE_ET[g.pauza]).join(", ") + ")" : "")) : null;
          };
          // câte o linie pe persoană și zonă, cu toate pauzele
          const liniiPers = (rd) => {
            const m = new Map(); rd.forEach((g) => { const k = g.zona_id + "|" + g.angajat_id; if (!m.has(k)) m.set(k, []); m.get(k).push(g); });
            return [...m.values()].sort((x, y) => { const zx = sv.zone.get(x[0].zona_id), zy = sv.zone.get(y[0].zona_id); return (zx.ordine || 0) - (zy.ordine || 0) || zx.id - zy.id || nume(x[0].angajat_id).localeCompare(nume(y[0].angajat_id), "ro"); }).map((l) => {
              const z = sv.zone.get(l[0].zona_id), pz = l.filter((g) => g.pauza).sort((x, y) => x.pauza - y.pauza).map((g) => PAUZE_ET[g.pauza] + " (" + hm(startP(g.pauza)) + ")");
              const parti = []; if (pz.length) parti.push((pz.length === 1 ? "pauza " : "pauzele ") + pz.join(", ")); l.filter((g) => !g.pauza).forEach((g) => parti.push(textRand(g)));
              return linie(nume(l[0].angajat_id), etZonaServ(z) + " · " + parti.join(", "), tagRand(l));
            });
          };
          const liniiLocuri = (rd) => [...rd].sort((x, y) => nume(x.angajat_id).localeCompare(nume(y.angajat_id), "ro") || (x.pauza || 99) - (y.pauza || 99)).map((g) => linie(nume(g.angajat_id), etZonaServ(sv.zone.get(g.zona_id)) + " · " + textRand(g), tagRand([g])));
          const nDistinct = (rd) => new Set(rd.map((g) => g.angajat_id)).size;
          const rdLips = sv.randuri.filter(eLips);
          const rdOra = (o, extra, tag) => { const rd = ora(o, extra); if (tag) rd.appendChild(tag); return rd; };
          // ---- Acum: ce se întâmplă în ora sau pauza de acum (doar pentru ziua de azi)
          let actAcum = null; window.__ozAcum = null;
          if (eAzi && vedere === "acum") {
            const maxOra = Math.max(0, ...c.orarZi.map((o) => Number(o.ora)));
            const infoAcum = () => {
              const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), rel = m - 480;
              if (rel < 0) return { tip: "inainte", m };
              const h = Math.floor(rel / 60) + 1, r = rel % 60;
              if (r < 50 ? h > maxOra : h >= maxOra) return { tip: "dupa", m };
              return r < 50 ? { tip: "ora", h, m, de: 480 + (h - 1) * 60 } : { tip: "pauza", k: h, m, de: 480 + (h - 1) * 60 + 50 };
            };
            const oraTxt = (a, b) => hm(a) + "–" + hm(b);
            // serviciul pe schimb (învățători) este activ în ora de la minutul m?
            const schimbActiv = (g, m) => {
              const z = sv.zone.get(g.zona_id); if (g.pauza) return false;
              if (g.schimb === "dimineata") return m < 720;
              const arePr = [...sv.zone.values()].some((x) => x.sediu === z.sediu && x.corp === z.corp && x.tip === "profesori");
              return m >= (arePr ? 830 : 720) && m < (arePr ? (8 + Math.max(z.pauza_max || 6, 6)) * 60 : 960);
            };
            const practicaSet = new Set(c.practica.map((p) => p.clasa));
            const absOra = new Map(); c.absToate.forEach((r) => r.ore.forEach((o) => absOra.set(r.id + "|" + o.ora + "|" + o.clasa, { r, o })));
            const dateOra = (h) => {
              const rd = c.orarZi.filter((o) => Number(o.ora) === h).sort((x, y) => ordClasaOrar(x.clasa, y.clasa) || String(x.angajat_id).localeCompare(String(y.angajat_id)));
              let acop = 0, neacop = 0, prac = 0, cf = 0;
              const linii = rd.map((o) => {
                const dsc = dm.get(o.disciplina_id), disc = dsc ? dsc.complet : "", tit = nume(o.angajat_id), ab = absOra.get(o.angajat_id + "|" + o.ora + "|" + o.clasa);
                const r = el("div", "az-ora"); r.appendChild(el("span", "oz-clasa mic", o.clasa));
                if (practicaSet.has(o.clasa)) { prac++; r.append(el("b", "", tit), el("span", "az-disc", disc), el("span", "az-tag pr", "clasa este la practică")); }
                else if (ab && ab.o.status === "acoperita") { if (!ab.o.conflict) acop++; r.append(el("b", "", ab.o.de), el("span", "az-disc", disc + " · în locul lui " + tit), el("span", "az-tag ok", "suplinește"), ...(ab.o.conflict ? [el("span", "az-tag rau", "de verificat: " + ab.o.conflict)] : [])); if (ab.o.conflict) cf++; }
                else if (ab && ab.o.status === "clasa") { r.append(el("b", "", tit), el("span", "az-disc", disc), el("span", "az-tag pr", ab.o.de)); }
                else if (ab && ab.o.status === "neacoperita") { neacop++; r.append(el("b", "", tit), el("span", "az-disc", disc), el("span", "az-tag rau", "neacoperită")); }
                else r.append(el("b", "", tit), el("span", "az-disc", disc));
                return r;
              });
              return { rd, linii, acop, neacop, prac, cf };
            };
            // surse care nu s-au încărcat: „Acum” nu afirmă că totul e în regulă
            const avertAcum = (i) => [c.erori.includes("plan") ? "Învoirile aprobate nu s-au încărcat: lista poate fi incompletă." : "", i && i.tip === "pauza" && c.erori.includes("svpr") ? "Cine preia serviciul celor învoiți nu s-a încărcat: serviciul poate fi neactualizat." : ""].filter(Boolean);
            const infoTxt = (i) => {
              if (i.tip === "inainte") return { titlu: "Înainte de ore", sub: "Prima oră începe la 8:00" };
              if (i.tip === "dupa") return { titlu: "Orele s-au încheiat", sub: "Programul de azi s-a terminat" };
              if (i.tip === "ora") {
                const x = dateOra(i.h), n = x.rd.length;
                return { titlu: "Ora " + i.h, sub: oraTxt(i.de, i.de + 50) + " · " + n + (n === 1 ? " oră în desfășurare" : " ore în desfășurare") + (x.neacop ? " · " + x.neacop + (x.neacop === 1 ? " neacoperită" : " neacoperite") : "") + (x.acop ? " · " + x.acop + (x.acop === 1 ? " suplinită" : " suplinite") : "") + (x.cf ? " · " + x.cf + (x.cf === 1 ? " de verificat" : " de verificat") : "") + (c.erori.includes("plan") ? " · neconfirmat" : ""), rau: x.neacop > 0 || x.cf > 0 };
              }
              const rd = sv.randuri.filter((g) => g.pauza === i.k || schimbActiv(g, i.de)), lips = rd.filter(eLips).length;
              return { titlu: "Pauza " + PAUZE_ET[i.k], sub: oraTxt(i.de, i.de + 10) + " · urmează ora " + (i.k + 1) + (sv.exista ? " · " + nDistinct(rd) + " de serviciu" + (lips ? " · " + lips + (lips === 1 ? " lipsește" : " lipsesc") : "") : "") + (avertAcum(i).length ? " · neconfirmat" : ""), rau: lips > 0 };
            };
            const bldAcum = () => {
              const i = infoAcum(), t = infoTxt(i);
              if (i.tip === "inainte" || i.tip === "dupa") return card("Acum", "", [linie(t.titlu, t.sub)]);
              if (i.tip === "ora") {
                const x = dateOra(i.h), k = el("div", "az-wrap");
                avertAcum(i).forEach((t) => k.appendChild(el("p", "az-avert", t)));
                k.appendChild(card("Ora " + i.h + " · " + oraTxt(i.de, i.de + 50), oraS(x.rd.length), x.linii, x.neacop > 0));
                const sch = sv.randuri.filter((g) => schimbActiv(g, i.de));
                if (sch.length) { const sc = liniiPers(sch); k.appendChild(card("De serviciu acum, pe schimb", nPers(nDistinct(sch)), sc)); }
                return k;
              }
              const rd = sv.randuri.filter((g) => g.pauza === i.k || schimbActiv(g, i.de)), k = el("div", "az-wrap");
              avertAcum(i).forEach((t) => k.appendChild(el("p", "az-avert", t)));
              if (!sv.exista) return card("Pauza " + PAUZE_ET[i.k] + " · " + oraTxt(i.de, i.de + 10), "", [linie(c.erori.includes("sv") ? "Serviciul pe școală nu s-a putut încărca." : "Nu este stabilit serviciul pe școală.", "")]);
              SEDII_SERV.forEach((sd) => { const rs = rd.filter((g) => sv.zone.get(g.zona_id).sediu === sd); if (rs.length) k.appendChild(card(sd + " · pauza " + PAUZE_ET[i.k] + " (" + oraTxt(i.de, i.de + 10) + ")", nPers(nDistinct(rs)), liniiPers(rs))); });
              if (!k.children.length) k.appendChild(card("Pauza " + PAUZE_ET[i.k] + " · " + oraTxt(i.de, i.de + 10), "", [linie("Nimeni nu este de serviciu în această pauză.", "")]));
              return k;
            };
            const g0 = grup(); g0.st.classList.add("un");
            const i0 = infoAcum(), t0 = infoTxt(i0);
            cheieDeschisa = i0.tip === "inainte" || i0.tip === "dupa" ? "" : "acum";
            tile(g0, "acum", t0.titlu, t0.sub, "acum" + (t0.rau ? " rau" : ""), bldAcum);
            zona.append(g0.st, g0.det);
            actAcum = () => { const i = infoAcum(), t = infoTxt(i), b = D.acum.t; b.querySelector("b").textContent = t.titlu; b.querySelector("span").textContent = t.sub; b.classList.toggle("rau", !!t.rau); cheieDeschisa = i.tip === "inainte" || i.tip === "dupa" ? "" : "acum"; arataDet(); };
            window.__ozAcum = actAcum;
            arataDet(); return;
          }
          const g1 = grup();
          tile(g1, "lipsesc", c.absenti.length, c.partId.size ? "Lipsesc (" + c.partId.size + " parțial)" : "Lipsesc", c.absenti.length ? "att" : "bun", () => card("Cine lipsește", nPers(c.absenti.length) + (c.partId.size ? ", din care " + c.partId.size + " doar la câteva ore" : ""), c.absenti.map((r) => linie(r.nume, ET(r) + " · " + (c.partId.has(r.id) ? "orele " + c.partId.get(r.id).join(", ") + " din " + (c.oreProf.get(r.id) || 0) : r.ore.length ? oraS(r.ore.length) : "fără ore în această zi") + (estTxt(r) ? " · " + estTxt(r) : "")))));
          tile(g1, "neacop", c.neacop.length, "Ore neacoperite", c.neacop.length ? "rau" : "bun", () => card("Ore neacoperite", oraS(c.neacop.length), c.neacop.map((o) => rdOra(o, el("span", "az-disc", (o.disc ? o.disc + " · " : "") + "ora " + o.ora + " · " + o.nume))), c.neacop.length > 0));
          if (c.conflicte.length) tile(g1, "verif", c.conflicte.length, "Ore cu suplinitor de verificat", "rau", () => card("Ore cu suplinitor de verificat", oraS(c.conflicte.length), c.conflicte.slice().sort((x, y) => x.ora - y.ora || ordClasaOrar(x.clasa, y.clasa)).map((x) => linie("Ora " + x.ora + " · clasa " + x.clasa, x.supl + " (în locul lui " + x.absent + ") " + x.motiv)), true));
          tile(g1, "supl", c.supl.size, "Suplinesc", "", () => card("Cine suplinește", nPers(c.supl.size), [...c.supl].sort((x, y) => x[1][0].nm.localeCompare(y[1][0].nm, "ro")).map(([, l]) => linie(l[0].nm, oraS(l.length) + " · în locul lui " + [...new Set(l.map((o) => o.pentru))].join(", ")))));
          tile(g1, "practica", c.practica.length, "Clase la practică", "", () => card("Clase la practică", String(c.practica.length), c.practica.map((p) => linie(p.clasa, p.coord ? "coordonator: " + p.coord : ""))));
          zona.append(g1.st, g1.det);
          // ---- Orele zilei
          const mai = document.createElement("details"); mai.className = "az-mai";
          const maiSum = document.createElement("summary"); maiSum.textContent = "Mai multe cifre: ore în orar, profesori prezenți, absențe pe motive"; mai.appendChild(maiSum);
          mai.open = maiDeschis || /^(prezenti|oreorar|oreabs|oreacop|m:)/.test(cheieDeschisa);
          mai.addEventListener("toggle", () => { maiDeschis = mai.open; });
          const g2 = grup();
          const prez = [...c.oreProf].filter(([id, n]) => (!c.absOre.has(id) || (c.partId.has(id) && n > c.partId.get(id).length)) && !c.cccIds.has(id)).map(([id, n]) => [c.numeSv.get(id) || "?", n, c.partId.has(id) ? c.partId.get(id).length : 0]).sort((x, y) => x[0].localeCompare(y[0], "ro"));
          tile(g2, "prezenti", c.prezenti, "Profesori prezenți", "", () => card("Profesori prezenți", nPers(prez.length), prez.map(([nm, n, ab]) => linie(nm, oraS(n - ab) + (ab ? " · învoit la " + oraS(ab) : "")))));
          tile(g2, "oreorar", c.oreOrar, "Ore în orar", "", () => card("Ore în orar, pe profesori", oraS(c.oreOrar), [...c.oreProf].map(([id, n]) => [c.numeSv.get(id) || "?", n, id]).sort((x, y) => x[0].localeCompare(y[0], "ro")).map(([nm, n, id]) => linie(nm, oraS(n), c.partId.has(id) ? el("span", "az-tag pr", "învoit la orele " + c.partId.get(id).join(", ")) : c.absOre.has(id) ? el("span", "az-tag rau", "lipsește") : c.cccIds.has(id) ? el("span", "az-tag pr", "creșterea copilului") : null))));
          tile(g2, "oreabs", c.oreAbsenti, "Ore ale celor care lipsesc", c.oreAbsenti ? "att" : "", () => card("Ore ale celor care lipsesc", oraS(c.oreAbsenti), c.absenti.flatMap((r) => r.ore.map((o) => rdOra(o, el("span", "az-disc", (o.disc ? o.disc + " · " : "") + "ora " + o.ora + " · " + r.nume), o.status === "acoperita" ? el("span", "az-tag ok", "suplinește " + o.de) : o.status === "practica" ? el("span", "az-tag pr", "clasa este la practică") : o.status === "clasa" ? el("span", "az-tag pr", o.de) : el("span", "az-tag rau", "neacoperită"))))));
          tile(g2, "oreacop", c.oreAcop, "Ore acoperite prin suplinire", c.oreAcop ? "bun" : "", () => card("Ore acoperite prin suplinire", oraS(c.oreAcop), [...c.supl].flatMap(([, l]) => l.filter((o) => !o.ref.conflict).map((o) => ({ ...o }))).sort((x, y) => x.ora - y.ora || ordClasaOrar(x.clasa, y.clasa)).map((o) => rdOra(o, el("span", "az-disc", "în locul lui " + o.pentru), el("span", "az-tag ok", "suplinește " + o.nm)))));
          mai.append(g2.st);
          if (c.motive.size) {
            const mc = el("div", "oz-clase");
            [...c.motive].sort((x, y) => y[1] - x[1] || (MOTIV[x[0]] || x[0]).localeCompare(MOTIV[y[0]] || y[0], "ro")).forEach(([m, n]) => chip(g2, mc, "m:" + m, (MOTIV[m] || m) + " · " + n, () => card(MOTIV[m] || m, nPers(n), c.absenti.filter((r) => r.motive.includes(m)).map((r) => linie(r.nume, r.ore.length ? oraS(r.ore.length) : "fără ore în această zi")))));
            mai.appendChild(mc);
          }
          mai.appendChild(g2.det); zona.appendChild(mai);
          // ---- Serviciul pe școală (cifre)
          if (c.erori.includes("sv")) { zona.appendChild(el("h3", "az-h", "Serviciul pe școală")); zona.appendChild(el("p", "az-avert", "Graficul de serviciu nu s-a putut încărca, deci serviciul pe școală nu poate fi afișat. Reîncarcă pagina.")); }
          if (sv.exista) {
            zona.appendChild(el("h3", "az-h", "Serviciul pe școală"));
            if (c.erori.includes("svpr")) zona.appendChild(el("p", "az-avert", "Nu s-a putut verifica cine preia serviciul celor învoiți: unele locuri pot apărea neacoperite fără motiv. Reîncarcă pagina."));
            const g3 = grup();
            tile(g3, "svpers", sv.persoane, "De serviciu azi", "", () => card("De serviciu azi", nPers(sv.persoane), liniiPers(sv.randuri)));
            tile(g3, "svlocuri", sv.randuri.length, "Locuri de serviciu (pauze și schimburi)", "", () => card("Locuri de serviciu", String(sv.randuri.length), liniiLocuri(sv.randuri)));
            tile(g3, "svlips", sv.lipsesc, "De serviciu și lipsesc", sv.lipsesc ? "att" : "bun", () => card("De serviciu și lipsesc", nPers(sv.lipsesc), liniiPers(rdLips)));
            tile(g3, "svfara", sv.locuriFara, "Locuri fără supraveghetor", sv.locuriFara ? "rau" : "bun", () => card("Locuri fără supraveghetor", String(sv.locuriFara), liniiLocuri(rdLips), sv.locuriFara > 0));
            zona.appendChild(g3.st);
            const ps = el("div", "oz-clase");
            SEDII_SERV.forEach((sd) => { const rd = sv.randuri.filter((g) => sv.zone.get(g.zona_id).sediu === sd), n = nDistinct(rd); if (n) chip(g3, ps, "s:" + sd, sd + " · " + nPers(n), () => card(sd, nPers(n), liniiPers(rd))); });
            if (ps.children.length) zona.appendChild(ps);
            zona.appendChild(g3.det);
          }
          const ora = (o, extra) => { const rd = el("div", "az-ora"); rd.append(el("span", "t", intervalOra(o.ora).split("–")[0]), el("span", "oz-clasa mic", o.clasa)); if (extra) rd.appendChild(extra); return rd; };
          // ---- Ore neacoperite
          if (c.neacop.length) {
            zona.appendChild(el("h3", "az-h", "Ore neacoperite"));
            const k = el("div", "az-card az-rau");
            const poateSug = ["administrator", "director", "director_adjunct", "secretariat"].some((r) => euRoluri.includes(r));
            c.neacop.forEach((o) => {
              const rd = ora(o); rd.append(el("span", "az-disc", (o.disc ? o.disc + " · " : "") + "ora " + o.ora), el("span", "az-pe", o.nume)); k.appendChild(rd);
              if (!poateSug) return;
              // sugestie de suplinitor (doar citire): colegii liberi la ora respectivă, din aceleași reguli ca în formularul „＋ Absență”
              const bt = el("button", "az-sug-b", "Cine ar putea suplini ›"); bt.type = "button"; const bx = el("div", "az-sug hidden");
              bt.addEventListener("click", async () => {
                if (!bx.classList.contains("hidden")) { bx.classList.add("hidden"); return; }
                bx.classList.remove("hidden"); bx.textContent = "Se caută colegi liberi…";
                try {
                  // coleg care suplinește deja la această oră (după id, prin numele din calculul zilei)
                  const ocupat = (id) => (c.supl.get(id) || []).some((x) => Number(x.ora) === Number(o.ora));
                  const sg = await sugPers(fSel, o.aid);
                  const rows = sg.rows.filter((x) => Number(x.ora) === Number(o.ora) && x.clasa === o.clasa && !ocupat(x.id));
                  bx.replaceChildren();
                  if (sg.incomplet) bx.appendChild(el("p", "az-avert", "Nu s-a putut verifica ce colegi sunt deja aleși în alte cereri: lista poate conține colegi ocupați."));
                  if (!rows.length) { bx.appendChild(document.createTextNode(sg.incomplet ? "Nu pot spune că nu e nimeni liber: verificarea nu s-a încheiat. Închide și redeschide lista ca să reîncerci." : "Niciun coleg liber la această oră, pentru această clasă.")); return; }
                  const rand = (x) => el("div", "az-sug-r", x.nume + " — " + (x.detaliu || (x.tip === "liber" ? "liber" : "")));
                  rows.slice(0, 6).forEach((x) => bx.appendChild(rand(x)));
                  if (rows.length > 6) {
                    const mai = el("button", "az-sug-b", "Arată toți cei " + rows.length + " ›"); mai.type = "button";
                    mai.addEventListener("click", () => { const pa = mai.nextSibling; rows.slice(6).forEach((x) => bx.insertBefore(rand(x), pa)); mai.remove(); });
                    bx.appendChild(mai);
                  }
                  bx.appendChild(el("p", "az-nota", rows.length + (rows.length === 1 ? " coleg" : " colegi") + ". Sugestie, nu o alegere: suplinitorul se înregistrează în pontaj sau la „＋ Absență”."));
                } catch (e) { bx.textContent = "Sugestiile nu s-au putut încărca."; }
              });
              k.append(bt, bx);
            });
            zona.appendChild(k);
          }
          // ---- Cine lipsește
          const avPlan = c.erori.includes("plan") ? el("p", "az-avert", "Învoirile la câteva ore nu s-au putut încărca, deci lista poate fi incompletă. Reîncarcă pagina.") : null;
          if (avPlan && !c.absenti.length) { zona.appendChild(el("h3", "az-h", "Cine lipsește")); zona.appendChild(avPlan); }
          if (c.absenti.length) {
            zona.appendChild(el("h3", "az-h", "Cine lipsește")); if (avPlan) zona.appendChild(avPlan);
            // grupat pe motiv; grupurile în care nimeni nu are ore în ziua aceea sunt închise și compacte
            const grMot = new Map();
            c.absenti.forEach((r) => { const m0 = r.motive[0] || "?"; if (!grMot.has(m0)) grMot.set(m0, []); grMot.get(m0).push(r); });
            [...grMot].map(([m, rs]) => ({ m, rs, cuOre: rs.some((r) => r.ore.length) }))
              .sort((x, y) => (y.cuOre - x.cuOre) || (y.rs.length - x.rs.length) || (MOTIV[x.m] || x.m).localeCompare(MOTIV[y.m] || y.m, "ro"))
              .forEach(({ m, rs, cuOre }) => {
                const gd = document.createElement("details"); gd.className = "az-grup";
                gd.open = stGrup.has(m) ? stGrup.get(m) : cuOre;
                gd.addEventListener("toggle", () => { stGrup.set(m, gd.open); });
                const gs = document.createElement("summary"); gs.append(el("b", "", MOTIV[m] || m), el("span", "az-motiv", nPers(rs.length))); gd.appendChild(gs);
                const faraOre = rs.filter((r) => !r.ore.length);
                rs.filter((r) => r.ore.length).forEach((r) => {
                  const k = el("div", "az-card"); const cp = el("div", "az-cap"); cp.append(el("b", "", r.nume), el("span", "az-motiv", ET(r))); k.appendChild(cp);
                  r.ore.forEach((o) => { const tg = o.status === "acoperita" ? el("span", "az-tag ok", "suplinește " + o.de + (o.conflict ? " · de verificat: " + o.conflict : "")) : o.status === "practica" ? el("span", "az-tag pr", "clasa este la practică") : o.status === "clasa" ? el("span", "az-tag pr", o.de) : el("span", "az-tag rau", "neacoperită"); k.appendChild(ora(o, el("span", "az-disc", (o.disc ? o.disc + " · " : "") + "ora " + o.ora))); k.lastChild.appendChild(tg); });
                  if (estTxt(r)) k.appendChild(el("div", "az-est", estTxt(r)));
                  gd.appendChild(k);
                });
                if (faraOre.length) gd.appendChild(card("Fără ore în această zi", String(faraOre.length), faraOre.map((r) => linie(r.nume, [r.motive.length > 1 ? ET(r) : "", estTxt(r)].filter(Boolean).join(" · ")))));
                zona.appendChild(gd);
              });
          }
          // ---- Suplinitori
          if (c.supl.size) {
            zona.appendChild(el("h3", "az-h", "Cine suplinește"));
            [...c.supl].sort((x, y) => x[1][0].nm.localeCompare(y[1][0].nm, "ro")).forEach(([, l]) => {
              const nm = l[0].nm; const k = el("div", "az-card"); const cp = el("div", "az-cap"); cp.append(el("b", "", nm), el("span", "az-motiv", oraS(l.length))); k.appendChild(cp);
              l.sort((x, y) => x.ora - y.ora).forEach((o) => k.appendChild(ora(o, el("span", "az-disc", "în locul lui " + o.pentru))));
              zona.appendChild(k);
            });
          }
          // ---- Clase la practică
          if (c.practica.length) {
            zona.appendChild(el("h3", "az-h", "Clase la practică"));
            const rc = el("div", "oz-clase");
            c.practica.forEach((p) => rc.appendChild(el("span", "oz-cl", p.clasa + (p.coord ? " · " + p.coord : ""))));
            zona.appendChild(rc);
          }
          if (sv.exista && sv.randuri.length) {
            zona.appendChild(el("h3", "az-h", "Cine este de serviciu"));
            SEDII_SERV.forEach((sd) => {
              const rd = sv.randuri.filter((g) => sv.zone.get(g.zona_id).sediu === sd); if (!rd.length) return;
              zona.appendChild(card(sd, nPers(nDistinct(rd)), liniiPers(rd)));
            });
          }
          arataDet();
          if (!c.absenti.length && !c.practica.length) zona.appendChild(el("p", "oz-mic2", "Nicio absență sau practică în această zi."));
        };
        let sGen = 0; // A→B→A: o eroare întârziată a primei apăsări pe A nu mai afișează mesajul peste a doua
        const seteaza = async (d) => {
          const mineS = ++sGen;
          dataSel = d; cheieDeschisa = "";
          zona.style.opacity = ".55";
          let gata;
          try { gata = await incarca(); } catch (e) { if (mineS !== sGen || iso(dataSel) !== iso(d)) return; msg.textContent = "Situația zilei nu a putut fi încărcată. Apasă din nou pe zi sau reîncarcă pagina."; zona.style.opacity = ""; return; }
          if (!gata) return;
          msg.textContent = ""; zona.style.opacity = ""; deseneaza();
        };
        await seteaza(dataSel);
        const aziVizibil = () => { const a = $("azi"); return !!a && !a.classList.contains("hidden") && document.visibilityState === "visible"; };
        let refGen = 0; // două reîmprospătări în același timp: contează doar ultima pornită
        const reimprospateazaDate = async () => {
          if (!zona.isConnected || zona.offsetParent === null) return;
          const rg = ++refGen;
          try {
            const my = gen, f = iso(dataSel), w = ziSapt(dataSel) + 1, anId = anPentru(f), b = await baza(anId), dn = await dinamic(anId, f);
            if (my !== gen || iso(dataSel) !== f || rg !== refGen) return; // s-a ales altă zi sau a pornit o reîmprospătare mai nouă cât timp se citea
            if (JSON.stringify([f, dn]) !== sD) { sD = JSON.stringify([f, dn]); rezultat = { f, b, dn, calc: calculeaza(f, w, b, dn) }; deseneaza(); }
          } catch (e) { /* la următoarea încercare */ }
        };
        window.__ozRef = reimprospateazaDate;
        // „Acum” se actualizează la 30 de secunde și imediat ce revii în aplicație (telefonul oprește temporizatoarele cât timp aplicația e în fundal);
        // la revenire și din 5 în 5 minute se citesc din nou și datele zilei, iar ecranul se redesenează doar dacă s-a schimbat ceva.
        // Ziua afișată rămâne cea aleasă, dar dacă s-a schimbat data (peste miezul nopții) și se vedea „azi”, se trece pe noua zi.
        window.__aziAcum = () => { try { if (aziVizibil() && window.__ozAcum) window.__ozAcum(); } catch (e) { /* la următoarea încercare */ } };
        window.__aziDate = async () => {
          if (!aziVizibil()) return;
          if (vedere === "acum" && iso(dataSel) !== iso(aziD())) { seteaza(aziD()); return; }
          await reimprospateazaDate(); window.__aziAcum();
        };
        clearInterval(window.__ozIntAzi); window.__ozIntAzi = __interval(window.__aziAcum, 30000);
        clearInterval(window.__ozIntAziDate); window.__ozIntAziDate = __interval(() => window.__aziDate && window.__aziDate(), 300000);
        if (!__aziL) {
          __aziL = true;
          const laRevenire = () => { if (window.__aziDate) window.__aziDate(); };
          __ascult(document, "visibilitychange", () => { if (!document.hidden) laRevenire(); });
          __ascult(window, "focus", laRevenire);
          __ascult(window, "pageshow", laRevenire);
        }
      }
  $("inapoi-cereri").addEventListener("click", arataPrincipal);
  const CONDUCERE_TIPAR = { director: "Director, prof. Cătălin Ionuț BAZILUC", adjunct: "Director adjunct, prof. dr. Ciprian MIHAI" };
  const dataOraPlatforma = (t) => { const p = {}; new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; }); return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute; };
  const ZILE_SAPT = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
  async function tiparesteCerere(id, mesaj) {
        const { data: c, error } = await db.rpc("cerere_date_tipar", { p_id: id });
        if (error || !c) { mesaj((error && error.message) || "Cererea nu a putut fi pregătită pentru tipărire."); return; }
        const rcod = await db.rpc("cerere_cod_semnatura", { p_id: id }); const cod = !rcod.error && typeof rcod.data === "string" && /^[0-9a-f]{12}$/.test(rcod.data) ? rcod.data : null;
        const dinIsoT = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(y, m - 1, z); };
        const ore = (c.ore || []).slice().sort();
        const arePropuneri = ore.some((k) => c.propuneri && c.propuneri[k]);
        const ziTxt = (t) => ZILE_SAPT[dinIsoT(t).getDay()] + " " + fmtData(t);
        const acop = (k) => {
          const o = c.optiuni && c.optiuni[k];
          if (o) return o.tip === "vine" ? "Clasa vine de la ora " + o.ora : "Clasa pleacă acasă de la ora " + o.ora;
          const n = c.propuneri && c.propuneri[k];
          return n ? "Înlocuit de " + n : "—";
        };
        const perioada = c.de_la === c.pana_la ? "în ziua de " + ziTxt(c.de_la) : "în perioada " + fmtData(c.de_la) + " – " + fmtData(c.pana_la);
        const vechi = document.getElementById("tipar-cerere"); if (vechi) vechi.remove();
        const d = el("div", ""); d.id = "tipar-cerere";
        const logo = el("img", "tc-logo"); logo.alt = "Sigla școlii"; logo.src = "logo-scoala.jpg";
        d.appendChild(el("div", "tc-sus")).appendChild(logo);
        d.appendChild(el("p", "tc-nr", c.nr ? "Nr. de înregistrare " + c.nr + " din " + fmtData(c.data_inreg) : "Nr. de înregistrare ……… din ……………"));
        d.appendChild(el("p", "tc-catre", "Către conducerea Liceului Tehnologic „Victor Mihăilescu Craiu” Belcești"));
        d.appendChild(el("h1", "", "Cerere de învoire"));
        const subs = c.adresare === "f" ? "Subsemnata" : c.adresare === "m" ? "Subsemnatul" : "Subsemnatul(a)", angj = c.adresare === "f" ? "angajată" : c.adresare === "m" ? "angajat" : "angajat(ă)";
        d.appendChild(el("p", "tc-text", subs + " " + c.solicitant + (c.functie ? ", în calitate de " + c.functie : "") + ", " + angj + " al Liceului Tehnologic „Victor Mihăilescu Craiu” Belcești, vă rog să-mi aprobați " + (c.tip === "S" ? "învoirea în interes de serviciu " : "învoirea ") + perioada + ", pentru următorul motiv:"));
        d.appendChild(el("p", "tc-motiv", c.motiv));
        if (ore.length) {
          d.appendChild(el("p", "tc-text", "Orele din orarul meu din " + (c.de_la === c.pana_la ? "această zi" : "aceste zile") + " se acoperă astfel:"));
          const t = el("table", "");
          const cgc = document.createElement("colgroup"); (arePropuneri ? [20, 20, 8, 30, 22] : [24, 24, 10, 42]).forEach((w) => { const x = document.createElement("col"); x.style.width = w + "%"; cgc.appendChild(x); }); t.appendChild(cgc);
          const hr = el("tr", ""); ["Ziua", "Ora", "Clasa", "Cum se acoperă ora"].concat(arePropuneri ? ["Semnătura / Acordul înlocuitorului"] : []).forEach((x) => hr.appendChild(el("th", "", x)));
          t.appendChild(el("thead", "")).appendChild(hr);
          const tb = el("tbody", "");
          ore.forEach((k) => {
            const p = k.split("|"), tr = el("tr", "");
            if (/^\d{4}-/.test(k)) [ziTxt(p[0]), p[1] + " (" + intervalOra(Number(p[1])) + ")", p.slice(2).join("|"), acop(k)].forEach((v) => tr.appendChild(el("td", "", v)));
            else { const td = el("td", "", k); td.colSpan = 4; tr.appendChild(td); }
            if (arePropuneri) {
              const ac = c.acord_ore && c.acord_ore[k];
              tr.appendChild(el("td", "", !(c.propuneri && c.propuneri[k]) ? "" : ac === "acceptat" ? "✓ Acord" : ac === "refuzat" ? "A refuzat. Înlocuitor nou (nume și semnătura): ……………………" : ""));
            }
            tb.appendChild(tr);
          });
          t.appendChild(tb); d.appendChild(t);
        } else d.appendChild(el("p", "tc-text", "Învoirea se referă la toate orele din " + (c.de_la === c.pana_la ? "această zi." : "aceste zile.")));
        const dataOraEl = (t) => { const p = {}; new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; }); return "la data " + p.day + "/" + p.month + "/" + p.year + ", ora " + p.hour + ":" + p.minute; };
        const semn = el("div", "tc-semn");
        const st = el("div", "tc-col"); st.append(el("div", "", "Data: " + fmtData(c.data_inreg || new Date().toISOString().slice(0, 10))), el("div", "tc-gol", ""), el("div", "", "Semnătura solicitantului"));
        if (c.semnat_la) st.append(el("div", "tc-es", "✓ Semnat electronic în platformă"), el("div", "tc-es-det", (c.semnat_de ? "de " + c.semnat_de + ", " : "") + dataOraEl(c.semnat_la)));
        else st.append(el("div", "tc-gol", ""));
        const dr = el("div", "tc-col");
        const aprobat = c.stare === "aprobata" && c.decis_la;
        dr.append(el("div", "", "Aprobat,"), el("div", "", c.aprobat_de_adjunct ? CONDUCERE_TIPAR.adjunct : CONDUCERE_TIPAR.director));
        if (aprobat) dr.append(el("div", "tc-es", "✓ Aprobat electronic în platformă"), el("div", "tc-es-det", dataOraEl(c.decis_la)));
        else dr.append(el("div", "tc-gol", ""), el("div", "", "Semnătura: ……………………………"));
        semn.append(st, dr); d.appendChild(semn);
        // Notă la final: temeiul legal, doar la învoirea obișnuită (nu și la interes de serviciu)
        if (c.tip === "I") d.appendChild(el("p", "tc-nota", "Notă: Învoirea se solicită în baza art. 29 alin. (4) din Contractul colectiv de muncă unic la nivel de sector de negociere colectivă învățământ preuniversitar nr. 1104/UPDSPS/09.07.2025 (zile libere plătite pe bază de învoire colegială, pentru situații personale deosebite)."));
        const arataNota = c.semnat_la || aprobat || (c.acord_ore && Object.values(c.acord_ore).includes("acceptat"));
        if (arataNota) d.appendChild(el("p", "tc-nota", "✓ = acțiune făcută în platforma școlii, cu contul personal; ține loc de semnătură pe acest document intern." + (cod ? " Cod de verificare în registrul semnăturilor electronice: " + cod + "." : "")));
        __lab(d);
        const pagina = document.createElement("style"); pagina.id = "tipar-cerere-pagina"; pagina.textContent = "@page { size: A4 portrait; margin: 20mm; }"; document.head.appendChild(pagina);
        document.body.classList.add("tipar-cerere");
        const curata = () => { document.body.classList.remove("tipar-cerere"); const x = document.getElementById("tipar-cerere"); if (x) x.remove(); const y = document.getElementById("tipar-cerere-pagina"); if (y) y.remove(); window.removeEventListener("afterprint", curata); };
        __ascult(window, "afterprint", curata); await new Promise((r) => { if (logo.complete) r(); else { logo.onload = r; logo.onerror = r; setTimeout(r, 3000); } }); window.print(); setTimeout(curata, 1500);
      }
  function deseneazaStatInvoiri(host, modInitial, rows, o) {
        const NZL = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"], WK = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
        const LUNI = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
        const fd = (z) => z.split("-").reverse().join("/");
        const dinIso = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(y, m - 1, z); };
        const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
        const pl = (n, s, p) => n + " " + (n === 1 ? s : p);
        const OPT = { vine: "clasa vine mai târziu", pleaca: "clasa pleacă acasă" };
        const libere = o.libere || new Set(), vac = o.vac || [];
        const nelucrata = (z) => libere.has(z) || vac.some((v) => v.de_la <= z && z <= v.pana_la);
        const nume = new Map(rows.map((x) => [x.angajat_id, x.angajat]));
        let mod = modInitial, persoana = "", deschisa = null;
        // Modulele anului școlar (Modul 1, Modul 2…): perioadele de cursuri dintre vacanțe
        const MODULE = (o.module || []).slice().sort((a, b) => (a.de_la < b.de_la ? -1 : 1));
        const modulDe = (z) => MODULE.find((m) => m.de_la <= z && z <= m.pana_la) || null;
        const etM = (m) => m ? m.denumire + " · " + fd(m.de_la) + " – " + fd(m.pana_la) : "În afara modulelor (vacanțe și zile libere)";
        const expl = (t) => el("p", "si-expl", t);
  
        const radacina = (n, et, sub, ex) => { const d = el("div", "si-radacina"); d.append(el("b", "mare", String(n)), el("span", "si-r-et", et)); if (sub) d.appendChild(el("span", "si-r-sub", sub)); if (ex) d.appendChild(el("span", "si-r-ex", ex)); return d; };
        const bare = (titlu, ex, items) => { // listă simplă cu bare proporționale
          const box = el("div", "si-bare"); box.appendChild(el("h4", "si-h4", titlu)); box.appendChild(expl(ex));
          const mx = Math.max(1, ...items.map((x) => x[1]));
          items.forEach(([et, n]) => { const r = el("div", "si-bara-rand"); const b = el("span", "si-bara"); const i = el("i", ""); i.style.width = Math.round((n / mx) * 100) + "%"; b.appendChild(i); r.append(el("span", "si-bara-et", et), b, el("b", "si-bara-n", String(n))); box.appendChild(r); });
          return box;
        };
  
        const zile = (r, toata) => {
          const zi = new Map(), perechi = new Map();
          r.forEach((x) => {
            let z = zi.get(x.data); if (!z) { z = { ore: [], pers: new Set(), s: false }; zi.set(x.data, z); }
            z.ore.push(x); z.pers.add(x.angajat_id); if (x.tip === "S") z.s = true;
            const pk = x.angajat_id + "|" + x.data; let p = perechi.get(pk); if (!p) { p = { n: 0, tot: x.ore_zi, s: false, data: x.data }; perechi.set(pk, p); }
            p.n++; if (x.tip === "S") p.s = true;
          });
          const per = [...perechi.values()], intregi = per.filter((p) => p.tot > 0 && p.n >= p.tot).length;
          const zileSort = [...zi.keys()].sort();
          // Cea mai lungă perioadă consecutivă de zile lucrătoare (fără zile libere și vacanțe)
          const urm = (z) => { const d = dinIso(z); do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0 || d.getDay() === 6 || nelucrata(iso(d))); return iso(d); };
          let best = [], cur = [];
          zileSort.forEach((z) => { if (cur.length && urm(cur[cur.length - 1]) === z) cur.push(z); else cur = [z]; if (cur.length > best.length) best = cur.slice(); });
          const tile = (n, et, ex, cls) => { const t = el("div", "az-stat " + (cls || "")); t.append(el("b", "", String(n)), el("span", "", et), el("small", "si-tex", ex)); return t; };
          const st = el("div", "az-stats");
          st.appendChild(tile(per.length, toata ? "Zile de învoire, însumate pe persoane" : "Zile de învoire", toata ? "Dacă două persoane s-au învoit în aceeași zi, se numără două zile. O zi cu o singură oră de învoire se numără ca o zi." : "Câte zile diferite au avut cel puțin o oră de învoire aprobată. O zi cu o singură oră se numără ca o zi.", "bun"));
          if (toata) st.appendChild(tile(new Set(r.map((x) => x.angajat_id)).size, "Persoane care s-au învoit", "Câte persoane au avut cel puțin o învoire aprobată în anul școlar."));
          st.append(tile(intregi, "Zile întregi", "Zile în care învoirea a acoperit toate orele din orar."), tile(per.length - intregi, "Zile cu ore alese", "Zile în care învoirea a acoperit doar o parte din orele din orar."));
          const nS = per.filter((p) => p.s).length; if (nS) st.appendChild(tile(nS, "Zile cu interes de serviciu", "Din zilele de mai sus, câte au fost pentru interes de serviciu. Se numără în același total."));
          if (!toata) st.appendChild(tile(best.length, "Cea mai lungă perioadă consecutivă", "Cele mai multe zile de școală la rând cu învoire, fără zilele libere și vacanțe" + (best.length ? ": " + fd(best[0]) + (best.length > 1 ? " – " + fd(best[best.length - 1]) : "") + "." : ".")));
          host.appendChild(st);
          host.appendChild(el("p", "cr-det", "Prima învoire din an: " + fd(zileSort[0]) + " · Ultima învoire: " + fd(zileSort[zileSort.length - 1]) + "."));
          // pe luni și pe zilele săptămânii
          const azi = new Date(); let sy = azi.getMonth() >= 8 ? azi.getFullYear() : azi.getFullYear() - 1;
          if (zileSort.length && dinIso(zileSort[0]) < new Date(sy, 8, 1)) sy = Number(zileSort[0].slice(0, 4)) - (Number(zileSort[0].slice(5, 7)) < 9 ? 1 : 0);
          const luniAn = []; for (let i = 0; i < 12; i++) { const m = (8 + i) % 12; luniAn.push({ m, y: m >= 8 ? sy : sy + 1 }); }
          const peLuna = luniAn.map((l) => [cap(LUNI[l.m]), per.filter((p) => Number(p.data.slice(5, 7)) === l.m + 1 && Number(p.data.slice(0, 4)) === l.y).length]);
          host.appendChild(bare("Zile pe luni", "Câte zile de învoire au fost în fiecare lună a anului școlar, din septembrie până în august.", peLuna));
          if (MODULE.length) host.appendChild(bare("Zile pe module ale anului școlar", "Anul școlar este împărțit în module, adică perioadele de cursuri dintre vacanțe. Arată în ce perioadă au fost cele mai multe zile de învoire.", MODULE.map((m) => [m.denumire + " (" + fd(m.de_la).slice(0, 5) + " – " + fd(m.pana_la).slice(0, 5) + ")", [...zi.keys()].filter((z) => m.de_la <= z && z <= m.pana_la).reduce((t, z) => t + new Set(zi.get(z).ore.map((x) => x.angajat_id)).size, 0)])));
          host.appendChild(bare("Zile pe zilele săptămânii", "În ce zile ale săptămânii s-au făcut cele mai multe învoiri.", NZL.map((n, i) => [n, per.filter((p) => dinIso(p.data).getDay() === i + 1).length])));
          // calendar
          host.appendChild(el("h4", "si-h4", "Calendarul anului școlar"));
          host.appendChild(expl("Fiecare zi de învoire este marcată în luna ei. Apasă pe o zi marcată ca să vezi cererea, orele, clasele și cine a preluat orele. Sunt afișate doar zilele de luni până vineri."));
          const leg = el("div", "si-leg");
          if (toata) leg.appendChild(el("span", "", "Numărul din colț arată câte persoane s-au învoit în ziua respectivă. Apasă pe o zi ca să vezi detaliile."));
          else [["on", "Toată ziua"], ["on part", "Doar anumite ore"], ["on s", "Interes de serviciu, toată ziua"], ["on part s", "Interes de serviciu, anumite ore"], ["lib", "Zi liberă sau vacanță"]].forEach(([c, t]) => { const s = el("span", "si-leg-i"); s.append(el("span", "si-zi si-mic " + c, ""), document.createTextNode(" " + t)); leg.appendChild(s); });
          host.appendChild(leg);
          const luniBox = el("div", "si-luni"); host.appendChild(luniBox);
          luniAn.forEach(({ m, y }) => {
            const blk = el("div", "si-luna"), cp = el("div", "si-luna-cap");
            const nrL = per.filter((p) => Number(p.data.slice(5, 7)) === m + 1 && Number(p.data.slice(0, 4)) === y).length;
            cp.append(el("b", "", cap(LUNI[m]) + " " + y), el("span", "", pl(nrL, "zi", "zile"))); blk.appendChild(cp);
            const gr = el("div", "si-grila"); NZL.forEach((n) => gr.appendChild(el("span", "si-zs", n)));
            const nz = new Date(y, m + 1, 0).getDate();
            for (let d = 1; d <= nz; d++) {
              const dt = new Date(y, m, d), w = dt.getDay(); if (w === 0 || w === 6) continue;
              const z = iso(dt), info = zi.get(z); let c = "si-zi";
              if (nelucrata(z)) c += " lib";
              if (info) { const p0 = perechi.get([...info.pers][0] + "|" + z); c += " on" + (!toata && !(p0.tot > 0 && p0.n >= p0.tot) ? " part" : "") + (info.s ? " s" : ""); }
              const cel = el(info ? "button" : "div", c, String(d)); cel.style.gridColumn = String(w);
              if (info) {
                cel.type = "button"; cel.setAttribute("aria-label", WK[w] + " " + fd(z));
                if (toata) cel.appendChild(el("i", "si-n", String(info.pers.size)));
                cel.addEventListener("click", () => {
                  const acelasi = deschisa && deschisa.z === z; if (deschisa) { deschisa.pan.remove(); deschisa = null; } if (acelasi) return;
                  const pan = el("div", "si-pan"); pan.appendChild(el("b", "", WK[w] + " " + fd(z)));
                  const grupe = new Map(); info.ore.forEach((x) => { if (!grupe.has(x.angajat_id)) grupe.set(x.angajat_id, []); grupe.get(x.angajat_id).push(x); });
                  [...grupe.entries()].sort((a, b) => a[1][0].angajat.localeCompare(b[1][0].angajat, "ro")).forEach(([, ore]) => {
                    if (toata) pan.appendChild(el("p", "si-pan-n", ore[0].angajat));
                    const vazute = new Set(); ore.forEach((x) => { if (o.numere && !vazute.has(x.cerere_id)) { vazute.add(x.cerere_id); const nn = o.numere.get(x.cerere_id); pan.appendChild(el("p", "cr-det", (nn ? "Cererea Nr. " + nn.nr + " din " + fd(nn.data_inreg) : "Cerere fără număr de înregistrare") + (x.tip === "S" ? " · interes de serviciu" : ""))); } });
                    ore.forEach((x) => pan.appendChild(el("div", "si-pan-o", "ora " + x.ora + " (" + intervalOra(x.ora) + ") · " + x.clasa + " · " + (x.disciplina || "modul nestabilit în orar") + " → " + (x.inlocuitor || OPT[x.optiune] || "fără înlocuitor") + (toata && x.tip === "S" ? " · interes de serviciu" : ""))));
                  });
                  blk.appendChild(pan); deschisa = { z, pan };
                });
              }
              gr.appendChild(cel);
            }
            blk.appendChild(gr); luniBox.appendChild(blk);
          });
        };
  
        const ore = (r, toata) => {
          const tot = r.length;
          const grup = (lista, f) => { const m = new Map(); lista.forEach((x) => { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };
          const sorteaza = (m) => [...m.entries()].sort((a, b) => b[1].length - a[1].length || String(a[0]).localeCompare(String(b[0]), "ro", { numeric: true }));
          const rand = (et, lista, copiiFn, ex) => {
            const n = lista.length, d = el(copiiFn && n ? "details" : "div", "si-rand"), h = el(copiiFn && n ? "summary" : "div", "si-rand-h");
            const r1 = el("div", "si-rand-r1"); r1.append(el("span", "si-et", et), el("b", "si-nr", String(n))); h.appendChild(r1);
            if (ex) h.appendChild(el("span", "si-expl", ex));
            const b = el("span", "si-bara"), i = el("i", ""); i.style.width = (n ? Math.max(2, Math.round((n / tot) * 100)) : 0) + "%"; b.appendChild(i); h.appendChild(b); d.appendChild(h);
            if (copiiFn && n) { const c = el("div", "si-copii"); copiiFn(lista).forEach((x) => c.appendChild(x)); d.appendChild(c); }
            return d;
          };
          const OUT = "În afara modulelor (vacanțe și zile libere)";
          const modulCrono = (l) => { const m = new Map(); l.forEach((x) => { const k = etM(modulDe(x.data)); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m.entries()].sort((a, b) => { const ia = MODULE.findIndex((q) => etM(q) === a[0]), ib = MODULE.findIndex((q) => etM(q) === b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }); };
          const peClaseM = (ll) => sorteaza(grup(ll, (x) => x.clasa)).map(([k2, v2]) => rand("Clasa " + k2, v2));
          const peClase = (l) => sorteaza(grup(l, (x) => x.clasa)).map(([k, v]) => rand("Clasa " + k, v, (ll) => modulCrono(ll).map(([k2, v2]) => rand(k2, v2))));
          const peModule = (l) => { const lista = MODULE.map((m) => [etM(m), l.filter((x) => modulDe(x.data) === m)]); const afara = l.filter((x) => !modulDe(x.data)); if (afara.length) lista.push([OUT, afara]); return lista.map(([k, v]) => rand(k, v, peClaseM)); };
          const peDiscipline = (l) => sorteaza(grup(l, (x) => x.disciplina || "Disciplină nestabilită în orar")).map(([k, v]) => rand(k, v, (ll) => sorteaza(grup(ll, (x) => x.clasa)).map(([k2, v2]) => rand("Clasa " + k2, v2))));
          const ramura = (titlu, lista, copii, ex, deschisa0) => {
            const d = el("details", "si-ram"); if (deschisa0) d.open = true;
            const sm = el("summary", ""); sm.append(el("span", "si-ram-t", titlu), el("b", "si-ram-n", String(lista.length))); d.appendChild(sm);
            if (ex) d.appendChild(el("p", "si-ram-sub", ex));
            const c = el("div", "si-ramc"); copii.forEach((x) => c.appendChild(x)); d.appendChild(c); return d;
          };
          const zileDist = new Set(r.map((x) => x.angajat_id + "|" + x.data)).size, clase = new Set(r.map((x) => x.clasa)).size, discipline = new Set(r.map((x) => x.disciplina || "—")).size;
          host.appendChild(radacina(tot, "ore de învoire în anul școlar", pl(zileDist, "zi", "zile") + (toata ? " · " + pl(new Set(r.map((x) => x.angajat_id)).size, "persoană", "persoane") : "") + " · " + pl(clase, "clasă", "clase") + " · " + pl(discipline, "disciplină", "discipline"), "Totalul orelor de curs pentru care a fost aprobată învoirea în anul școlar, ca învoire obișnuită sau pentru interes de serviciu. De la acest total pornesc toate ramurile de mai jos: fiecare ramură împarte aceleași ore într-un alt fel."));
          host.appendChild(el("p", "cr-det", "Apasă pe o ramură sau pe un rând ca să-l desfaci. Numărul din dreapta este numărul de ore."));
          const arb = el("div", "si-arbore"); host.appendChild(arb);
          arb.appendChild(ramura("Ore pe clase", r, peClase(r), "Pentru fiecare clasă, câte ore de curs au fost acoperite de învoiri. Apasă pe o clasă ca să vezi în ce module ale anului școlar au fost orele ei.", true));
          arb.appendChild(ramura("Ore pe module ale anului școlar", r, peModule(r), "Anul școlar este împărțit în module, adică perioadele de cursuri dintre vacanțe (Modul 1, Modul 2…). Se văd toate modulele, chiar și cele fără ore. Apasă pe un modul ca să vezi clasele lui."));
          arb.appendChild(ramura("Ore pe discipline", r, peDiscipline(r), "Aceleași ore, grupate după disciplina predată în ora respectivă, așa cum apare în orar. Apasă pe o disciplină ca să vezi clasele."));
          const cheieInl = (x) => x.inlocuitor ? x.inlocuitor : x.optiune ? cap(OPT[x.optiune] || x.optiune) : "Fără înlocuitor";
          arb.appendChild(ramura("Cine a preluat orele", r, sorteaza(grup(r, cheieInl)).map(([k, v]) => rand(k, v, (ll) => sorteaza(grup(ll, (x) => x.clasa)).map(([k2, v2]) => rand("Clasa " + k2, v2)))), "Cine a ținut orele în locul profesorului: colegii înlocuitori, orele în care clasa a venit mai târziu sau a plecat acasă și orele rămase fără înlocuitor. Apasă pe un rând ca să vezi clasele."));
          const luniOre = [...grup(r, (x) => x.data.slice(0, 7)).entries()].sort((a, b) => a[0].localeCompare(b[0]));
          arb.appendChild(ramura("Când", r, [
            rand("Pe luni", r, () => luniOre.map(([k, v]) => rand(cap(LUNI[Number(k.slice(5)) - 1]) + " " + k.slice(0, 4), v)), "Orele de învoire împărțite pe luni calendaristice."),
            rand("Pe zilele săptămânii", r, () => NZL.map((n, i) => [n, r.filter((x) => dinIso(x.data).getDay() === i + 1)]).filter((x) => x[1].length).map(([n, v]) => rand(n, v)), "În ce zile ale săptămânii cad cele mai multe ore de învoire."),
            rand("Pe ora din zi", r, () => [...grup(r, (x) => x.ora).entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => rand("Ora " + k + " (" + intervalOra(k) + ")", v)), "La ce oră din program au fost orele de învoire. Ora 1 începe la 8:00.")
          ], "Momentul în care au fost orele de învoire. Apasă pe un rând ca să vezi detaliile lui."));
          const tipuri = grup(r, (x) => x.tip === "S" ? "Interes de serviciu" : "Învoire");
          arb.appendChild(ramura("Tipul cererii", r, sorteaza(tipuri).map(([k, v]) => rand(k, v)), "Orele aprobate ca învoire obișnuită și cele aprobate pentru interes de serviciu. Ambele intră în același total, dar sunt arătate separat."));
          if (toata) arb.appendChild(ramura("Ore pe persoane", r, sorteaza(grup(r, (x) => x.angajat)).map(([k, v]) => rand(k, v, (ll) => sorteaza(grup(ll, (x) => x.clasa)).map(([k2, v2]) => rand("Clasa " + k2, v2)))), "Pentru fiecare persoană, câte ore de învoire a avut. Apasă pe un nume ca să vezi clasele ei."));
        };
  
        const desen = () => {
          host.replaceChildren(); deschisa = null;
          const sw = el("div", "si-sw");
          [["zile", "Zile de învoire"], ["ore", "Ore de învoire"]].forEach(([k, t]) => { const b = el("button", k === mod ? "" : "secondary", t); b.type = "button"; b.setAttribute("aria-pressed", String(k === mod)); b.addEventListener("click", () => { mod = k; desen(); }); sw.appendChild(b); });
          host.appendChild(sw);
          if (o.toti) {
            const lab = el("label", "si-lab", "Persoana"), sel = document.createElement("select"); sel.className = "si-sel";
            sel.appendChild(new Option("Toată școala", ""));
            [...nume.entries()].sort((a, b) => a[1].localeCompare(b[1], "ro")).forEach(([id, n]) => sel.appendChild(new Option(n, id)));
            sel.value = persoana; sel.addEventListener("change", () => { persoana = sel.value; desen(); });
            lab.appendChild(sel); host.appendChild(lab);
          }
          const r = persoana ? rows.filter((x) => x.angajat_id === persoana) : rows, toata = !!o.toti && !persoana;
          host.appendChild(el("h3", "az-h", (mod === "zile" ? "Zile de învoire" : "Ore de învoire") + " · " + (o.toti ? (persoana ? nume.get(persoana) : "toată școala") : "anul școlar curent")));
          if (!r.length) { host.appendChild(el("p", "who", "Nu există învoiri aprobate în anul școlar curent.")); return; }
          (mod === "zile" ? zile : ore)(r, toata);
        };
        desen();
      }
  async function deschideCereri(optiuni) {
        memoreazaVedere("cereri");
        __acasaWrap.classList.add("hidden");
        $("cereri").classList.remove("hidden");
        db.rpc("cereri_decizie_vazuta").then(() => actualizeazaClopot()); // deciziile pe cererile mele devin „văzute” la intrarea în modul
        const msg = $("cereri-msg"), corp = $("cereri-corp"); msg.textContent = ""; msg.className = "panel-msg"; corp.replaceChildren(el("p", "who", "Se încarcă…"));
        const fd = (z) => z.split("-").reverse().join("/");
        const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        const dinIso = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(y, m - 1, z); };
        const NZ = ["", "Luni", "Marți", "Miercuri", "Joi", "Vineri"];
        const mesaj = (t, ok) => { msg.textContent = t || ""; msg.className = "panel-msg" + (ok ? " ok" : ""); };
        let filtruCereri = null, FILTRE_CERERI = null; let filtruToate = null, cacheToate = null;
        let ghidaj = false; try { ghidaj = localStorage.getItem("ghidaj_cereri") === "1"; } catch (e) { /* preferința nu se păstrează */ }
        const seteazaGhidaj = (v) => { ghidaj = !!v; try { localStorage.setItem("ghidaj_cereri", v ? "1" : "0"); } catch (e) { /* ignorat */ } };
        // Bifa „Ghidaj pas cu pas”: la cerere nouă apare, la fiecare pas, ce are de ales sau de scris
        const bifaGhidaj = (dupa) => {
          const l = el("label", "cr-ghidaj"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = ghidaj;
          const t = el("span", "cr-ghidaj-t"); t.append(el("b", "", "Ghidaj pas cu pas"), el("small", "", "Bifează dacă vrei să fii ghidat pas cu pas când completezi o cerere nouă: la fiecare pas vezi ce ai de ales sau de scris."));
          l.append(cb, t); cb.addEventListener("change", () => { seteazaGhidaj(cb.checked); if (dupa) dupa(cb.checked); });
          return l;
        };
        let cereri, orar, colegi, cal = { structura: [], libere: [] }, acc = new Map(), pentruMine = [], deDecis = [], lim = new Map(), numere = new Map(), oreInv = [];
        const poateDecide = ["administrator", "director", "director_adjunct"].some((r) => euRoluri.includes(r)), esteDirector = (euRoluri.includes("director") || euRoluri.includes("director_adjunct")), esteAdmin = euRoluri.includes("administrator"), poateInreg = ["administrator", "director", "director_adjunct", "secretariat"].some((r) => euRoluri.includes(r));
        const incarca = async () => {
          const [c, o, g, k, ac, pm, dd, lm, nrr, oi] = await Promise.all([
            db.from("cereri_invoire").select("id, an_id, de_la, pana_la, ore_alese, motiv, inlocuitor_propus, propuneri, optiuni_clasa, stare, nota_decizie, decis_la, creat_la, tip, retragere_ceruta_la, retragere_motiv, retragere_nota").eq("cerut_de", euId).is("stearsa_de_profesor_la", null).order("creat_la", { ascending: false }).limit(100),
            db.rpc("orar_propriu_disc"), db.rpc("colegi_invoire"), db.rpc("orar_calendar"),
            db.rpc("acceptari_cereri_mele"), db.rpc("cereri_pentru_mine"), poateDecide ? db.rpc("cereri_de_decis_v2") : Promise.resolve({ data: [] }), db.rpc("limite_clase_zile"), db.rpc("cereri_numere"), db.rpc("invoiri_ore_detaliat", { p_toti: false })
          ]);
          oreInv = Array.isArray(oi.data) ? oi.data : [];
          numere = new Map((nrr.error ? [] : (nrr.data || [])).map((x) => [x.cerere_id, x]));
          lim = new Map((lm.error ? [] : (lm.data || [])).map((x) => [x.clasa + "|" + x.zi, { p: Number(x.prima), u: Number(x.ultima) }]));
          acc = new Map(); (ac.error ? [] : (ac.data || [])).forEach((x) => { if (!acc.has(x.cerere_id)) acc.set(x.cerere_id, []); acc.get(x.cerere_id).push(x); });
          pentruMine = pm.error ? [] : (pm.data || []); deDecis = dd.error ? [] : (dd.data || []);
          cal = !k.error && k.data && k.data.structura ? k.data : { structura: [], libere: [] };
          if (c.error) throw c.error;
          cereri = c.data || [];
          const rr = o.error ? [] : (o.data || []); const an0 = rr.length ? rr[0].an_id : null; orar = rr.filter((x) => x.an_id === an0);
          colegi = g.error ? [] : (g.data || []);
        };
        try { await incarca(); } catch (e) { corp.replaceChildren(); mesaj("Cererile nu au putut fi încărcate. Încearcă din nou."); return; }
        const numeColeg = new Map(colegi.map((x) => [x.id, x.nume]));
        const ST = { in_asteptare: ["În așteptare", "cr-st att"], aprobata: ["Aprobată", "cr-st ok"], respinsa: ["Respinsă", "cr-st rau"], anulata: ["Retrasă", "cr-st nul"] };
        const zona = el("div", "orm");
        const ETIP = { CM: "Concediu medical", CO: "Concediu de odihnă", S: "Interes de serviciu" }; // învoirea este tipul obișnuit și nu are etichetă
        const etNr = (c) => { const x = numere.get(c.id); return x ? [el("span", "cr-st nul", "Nr. " + x.nr + " din " + fd(x.data_inreg) + (x.anulat ? " (anulat)" : ""))] : []; };
        const etTip = (c) => [...etNr(c), ...(ETIP[c.tip] ? [el("span", "cr-st nul", ETIP[c.tip])] : [])];
        const ACC = { in_asteptare: ["așteaptă răspunsul", "cr-st att"], acceptat: ["a acceptat", "cr-st ok"], refuzat: ["a refuzat", "cr-st rau"] };
        const fOra = (k) => { const p = k.split("|"); return NZ[dinIso(p[0]).getDay()] + " " + fd(p[0]) + " · ora " + p[1] + " (" + intervalOra(Number(p[1])) + ") · " + p.slice(2).join("|"); };
        const listaOre = (ore) => { const d = el("details", "cr-det-ore"); d.appendChild(el("summary", "", ore.length + (ore.length === 1 ? " oră" : " ore"))); const ul = el("div", "cr-ore-lista"); [...ore].sort().forEach((k) => ul.appendChild(el("div", "", /^\d{4}-/.test(k) ? fOra(k) : k))); d.appendChild(ul); return d; };
        const optiuniClasa = (o, dir, faraNota) => {
          const d = el("div", "cr-det-ore"); if (!faraNota) d.appendChild(el("p", "cr-nota", dir ? "Include ore în care clasa vine mai târziu sau pleacă acasă – doar directorul poate soluționa cererea." : "Include ore în care clasa vine mai târziu sau pleacă acasă – cererea este aprobată doar de director."));
          const ul = el("div", "cr-ore-lista");
          Object.keys(o).sort().forEach((k) => { const v = o[k]; ul.appendChild(el("div", "", fOra(k) + " → " + (v.tip === "vine" ? "clasa vine de la ora " : "clasa pleacă acasă de la ora ") + intervalOra(v.ora).split("–")[0])); });
          d.appendChild(ul); return d;
        };
        // După decizie, un înlocuitor care nu a răspuns nu mai „așteaptă”: cererea a mers mai departe fără el.
        const stareInlocuitor = (st, stareCerere) => (st === "in_asteptare" && stareCerere !== "in_asteptare") ? ["nu a răspuns", "cr-st nul"] : ACC[st];
        // Un rând pe oră: ora, clasa, înlocuitorul și răspunsul lui. Întoarce null dacă cererea nu are propuneri pe ore (cereri vechi).
        const randuriInlocuitori = (c, lista) => {
          const prop = c.propuneri || {}, dupaId = new Map((lista || []).map((x) => [x.angajat_id, x]));
          const chei = Object.keys(prop).filter((k) => dupaId.has(prop[k])).sort();
          if (!chei.length) return null;
          return chei.map((k) => { const x = dupaId.get(prop[k]), sd = stareInlocuitor(x.stare, c.stare), r = el("div", "cr-acc"); r.append(el("span", "", fOra(k) + " → " + x.nume), el("span", sd[1], sd[0])); return r; });
        };
        const fDataOra = (t) => !t ? "—" : dataOraPlatforma(t);
        // Se numără ca învoire cererile obișnuite și cele de interes de serviciu (nu și concediile)
        const numaraInvoire = (c) => c.tip === "I" || c.tip === "S";
        // Statistica învoirilor aprobate: calendar pentru zile, hartă mentală pentru ore. toti = toată școala (doar conducerea)
        const deschideStat = async (mod, toti, inapoi) => {
          zona.replaceChildren(el("p", "who", "Se încarcă…")); mesaj("");
          const { data, error } = await db.rpc("invoiri_ore_detaliat", { p_toti: !!toti });
          if (error || !Array.isArray(data)) { mesaj("Statistica nu a putut fi încărcată. Încearcă din nou."); inapoi(); return; }
          const an = data.length ? data.reduce((m, x) => (x.data > m.data ? x : m), data[0]).an_id : null;
          const rows = data.filter((x) => x.an_id === an);
          zona.replaceChildren();
          const b = el("button", "secondary", "← Înapoi la cereri"); b.type = "button"; b.addEventListener("click", () => { mesaj(""); inapoi(); }); zona.appendChild(b);
          const host = el("div", "si"); zona.appendChild(host);
          deseneazaStatInvoiri(host, mod, rows, { toti: !!toti, module: (cal.structura || []).filter((x) => x.tip === "cursuri" && x.an_id === an), numere: toti ? null : numere, libere: new Set((cal.libere || []).map((x) => x.data)), vac: (cal.structura || []).filter((x) => /vacanta/.test(x.tip)) });
          window.scrollTo(0, 0);
        };
        const zileCerere = (c) => { if (c.ore_alese && c.ore_alese.length && /^\d{4}-/.test(c.ore_alese[0])) return new Set(c.ore_alese.map((k) => k.split("|")[0])).size; let n = 0; for (let d = dinIso(c.de_la); iso(d) <= c.pana_la; d.setDate(d.getDate() + 1)) if (d.getDay() >= 1 && d.getDay() <= 5) n++; return n; };
        const ACTIUNI = { creata: "Cerere trimisă", modificata: "Cerere modificată", anulata: "Cerere retrasă", aprobata: "Cerere aprobată", respinsa: "Cerere respinsă", stearsa: "Cerere ștearsă", retragere_ceruta: "Retragere cerută", retragere_aprobata: "Retragere aprobată", retragere_respinsa: "Retragere refuzată", stearsa_de_profesor: "Ștearsă de profesor" };
        const perDet = (d) => (d.de_la === d.pana_la ? fd(d.de_la) : fd(d.de_la) + " – " + fd(d.pana_la)) + ", " + d.ore + (d.ore === 1 ? " oră" : " ore");
        const descIstoric = (x) => { const d = x.detalii || {}; if (x.actiune === "modificata" && d.inainte && d.dupa) return "înainte: " + perDet(d.inainte) + " · după: " + perDet(d.dupa) + (d.inainte.motiv !== d.dupa.motiv ? " · motiv schimbat" : ""); if (x.actiune === "creata" && d.de_la) return perDet(d); if (d.nota) return "nota: " + d.nota; if (x.actiune === "stearsa" && d.angajat) return d.angajat + ", " + perDet(d); return ""; };
        const istoricPanou = (id) => {
          const box = el("div", "cr-istoric"); box.appendChild(el("p", "cr-det", "Se încarcă istoricul…"));
          db.rpc("istoric_cerere", { p_id: id }).then(({ data, error }) => {
            box.replaceChildren(); box.appendChild(el("b", "", "Istoric"));
            if (error || !Array.isArray(data) || !data.length) { box.appendChild(el("p", "cr-det", error ? "Istoricul nu a putut fi încărcat." : "Nu există înregistrări.")); return; }
            data.forEach((x) => { const r = el("div", "cr-ist-rand"); r.append(el("span", "cr-ist-la", fDataOra(x.la)), el("span", "", ACTIUNI[x.actiune] + (x.de_catre ? " · " + x.de_catre : "") + (descIstoric(x) ? " — " + descIstoric(x) : ""))); box.appendChild(r); });
          });
          return box;
        };
        // Începutul primei ore a cererii (ora 1 începe la 8:00): până atunci profesorul retrage direct, după aceea retragerea cere acordul conducerii
        const inceputCerere = (c) => {
          let t = null;
          (c.ore_alese || []).filter((x) => /^\d{4}-\d{2}-\d{2}\|\d{1,2}\|/.test(x)).forEach((x) => { const p = x.split("|"), d = dinIso(p[0]); d.setHours(7 + Number(p[1]), 0, 0, 0); if (t === null || d < t) t = d; });
          if (t === null) { t = dinIso(c.de_la); t.setHours(8, 0, 0, 0); }
          return t;
        };
        const inceputa = (c) => new Date() >= inceputCerere(c);
        const anuntaRetragere = (id) => { try { db.functions.invoke("serviciu-notificari", { body: { actiune: "retrase", cerere_id: id } }).catch(() => {}); } catch (e) { /* înlocuitorii vor vedea schimbarea în orar */ } };
        const reincarca = async (txt, ok) => { try { await incarca(); } catch (e) { /* rămâne lista veche */ } mesaj(txt, ok); desenLista(); actualizeazaClopot(); };
        // Cererile la care sunt propus ca înlocuitor
        const sectiunePentruMine = () => {
          if (!pentruMine.length) return null;
          const sec = el("div", ""); sec.appendChild(el("h3", "az-h", "Cereri de suplinire pentru tine"));
          pentruMine.forEach((c) => {
            const k = el("div", "cr-card" + (c.stare_cerere === "in_asteptare" && c.stare_mea === "in_asteptare" ? " cr-de-raspuns" : "")); const cp = el("div", "cr-cap");
            cp.append(el("b", "", c.solicitant), el("span", ST[c.stare_cerere][1], "Cerere " + ST[c.stare_cerere][0].toLowerCase()));
            k.appendChild(cp);
            k.appendChild(el("p", "cr-det", (c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)) + " · motiv: " + c.motiv));
            k.appendChild(listaOre(c.ore));
            k.appendChild(el("p", "cr-det", "Răspunsul tău: " + (c.stare_mea === "in_asteptare" ? "încă nu ai răspuns" : c.stare_mea === "acceptat" ? "ai acceptat" : "ai refuzat")));
            if (c.stare_cerere === "in_asteptare") {
              const ctl = el("div", "ctl");
              [["Accept suplinirea", true, c.stare_mea === "acceptat", ""], ["Refuz suplinirea", false, c.stare_mea === "refuzat", "secondary"]].forEach(([t, v, deja, cls]) => {
                const b = el("button", cls, t); b.type = "button"; b.disabled = deja;
                b.addEventListener("click", async () => {
                  b.disabled = true; const { error } = await db.rpc("cerere_invoire_raspunde", { p_id: c.cerere_id, p_accepta: v });
                  if (error) { await reincarca(error.message || "Răspunsul nu a putut fi trimis."); return; }
                  await reincarca(v ? "Ai acceptat suplinirea." : "Ai refuzat suplinirea.", true);
                });
                ctl.appendChild(b);
              });
              k.appendChild(ctl);
            }
            sec.appendChild(k);
          });
          return sec;
        };
        // Cererile de aprobat (director și administrator): o cerere soluționată dispare pentru ceilalți
        const sectiuneDeDecis = () => {
          if (!poateDecide) return null;
          const sec = el("div", ""); sec.appendChild(el("h3", "az-h", "Cereri de aprobat" + (deDecis.length ? " (" + deDecis.length + ")" : "")));
          if (!deDecis.length) { sec.appendChild(el("p", "who", "Nu sunt cereri în așteptare.")); return sec; }
          deDecis.forEach((c) => {
            const k = el("div", "cr-card"); const cp = el("div", "cr-cap");
            cp.append(el("b", "", c.solicitant), el("span", "cr-det", c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)), ...etTip(c));
            k.appendChild(cp); k.appendChild(el("p", "cr-motiv", c.motiv));
            if (c.retragere_ceruta_la) {
              cp.appendChild(el("span", "cr-st att", "Retragere cerută"));
              k.appendChild(el("p", "cr-det", (c.ore_alese || []).length + ((c.ore_alese || []).length === 1 ? " oră" : " ore") + " în cererea aprobată"));
              k.appendChild(listaOre(c.ore_alese || []));
              butoaneRetragere(c, k, c.solicitant, reincarca);
              sec.appendChild(k); return;
            }
            const ore = c.ore_alese || [], nrProp = Object.keys(c.propuneri || {}).length, no = Object.keys(c.optiuni_clasa || {}).length;
            k.appendChild(el("p", "cr-det", ore.length + (ore.length === 1 ? " oră" : " ore") + " · cu înlocuitor propus: " + nrProp + (no ? " · clasa vine mai târziu / pleacă acasă: " + no : "") + " · fără înlocuitor: " + (ore.length - nrProp - no)));
            if (no) k.appendChild(optiuniClasa(c.optiuni_clasa, true));
            k.appendChild(listaOre(ore));
            const ac = c.acceptari || [];
            ac.forEach((x) => { const r = el("div", "cr-acc"); r.append(el("span", "", x.nume), el("span", ACC[x.stare][1], ACC[x.stare][0])); k.appendChild(r); });
            const asteapta = ac.some((x) => x.stare !== "acceptat");
            if (asteapta) k.appendChild(el("p", "cr-det", esteDirector ? "Nu toți înlocuitorii au acceptat încă. Ca director poți aproba oricum." : "Poți aproba după ce toți înlocuitorii propuși au acceptat."));
            const ctl = el("div", "ctl");
            const ap = el("button", "", "Aprobă"); ap.type = "button"; ap.disabled = asteapta && !esteDirector;
            const re = el("button", "secondary", "Respinge"); re.type = "button";
            const btd = el("button", "secondary", "🖨 Tipărește cererea"); btd.type = "button"; btd.addEventListener("click", async () => { btd.disabled = true; await tiparesteCerere(c.id, mesaj); btd.disabled = false; });
            ctl.append(ap, re, btd); k.appendChild(ctl);
            const nb = el("div", "cr-nota-box hidden"); const nt = document.createElement("textarea"); nt.rows = 2; nt.maxLength = 500; nt.placeholder = "Motivul respingerii (obligatoriu)";
            const conf = el("button", "secondary", "Confirmă respingerea"); conf.type = "button"; nb.append(nt, conf); k.appendChild(nb);
            const decide = async (aproba, nota) => {
              ap.disabled = true; re.disabled = true; conf.disabled = true;
              const { error } = await db.rpc("cerere_invoire_decide", { p_id: c.id, p_aproba: aproba, p_nota: nota || null });
              if (error) { await reincarca(error.message || "Decizia nu a putut fi salvată."); return; }
              db.functions.invoke("trimite-decizie-email", { body: { cerere_id: c.id } }).catch(() => {});
              if (aproba) db.functions.invoke("serviciu-notificari", { body: { actiune: "preluari", cerere_id: c.id } }).catch(() => {}); // cine preia serviciul pe școală este anunțat
              await reincarca(aproba ? "Cererea a fost aprobată." : "Cererea a fost respinsă.", true);
            };
            ap.addEventListener("click", () => { if (confirm("Aprobi cererea de învoire a lui " + c.solicitant + "?" + (asteapta ? "\n\nNu toți înlocuitorii propuși au acceptat." : ""))) decide(true, null); });
            re.addEventListener("click", () => { nb.classList.toggle("hidden"); nt.focus(); });
            conf.addEventListener("click", () => { if (nt.value.trim().length < 3) return mesaj("Scrie motivul respingerii."); decide(false, nt.value.trim()); });
            sec.appendChild(k);
          });
          return sec;
        };
        // Statistica anului școlar: cereri pe stări, zile și ore de învoire aprobate (fără zile libere și vacanțe)
        const statistica = () => {
          const an = orar.length ? orar[0].an_id : null;
          const lista = cereri.filter((c) => !an || c.an_id === an);
          if (!lista.length) return null;
          const nr = (st) => lista.filter((c) => c.stare === st).length;
          const libere = new Set(cal.libere.map((x) => x.data));
          const vac = cal.structura.filter((x) => /vacanta/.test(x.tip));
          const randuri = oreInv.filter((x) => !an || x.an_id === an);
          const zile = new Set(randuri.map((x) => x.data)).size, ore = randuri.length, ultima = randuri.reduce((m, x) => (x.data > m ? x.data : m), "");
          const sec = el("div", "");
          sec.appendChild(el("h3", "az-h", "Statistică · anul școlar curent"));
          const st = el("div", "az-stats");
          const FILTRE = {
            toate: { et: "Cereri trimise", f: () => true },
            aprobata: { et: "Cereri aprobate", f: (c) => c.stare === "aprobata" },
            in_asteptare: { et: "Cereri în așteptare", f: (c) => c.stare === "in_asteptare" },
            respinsa: { et: "Cereri respinse", f: (c) => c.stare === "respinsa" },
            numarate: { et: "Învoiri aprobate", f: (c) => c.stare === "aprobata" && numaraInvoire(c) }
          };
          const tile = (n, et, cheie, cls, actiune) => {
            const t = el("button", "az-stat " + (cls || "") + (!actiune && filtruCereri === cheie ? " sel" : "")); t.type = "button"; if (!actiune) t.setAttribute("aria-pressed", String(filtruCereri === cheie));
            t.append(el("b", "", String(n)), el("span", "", et));
            if (actiune) { t.addEventListener("click", actiune); return t; }
            t.addEventListener("click", () => { filtruCereri = filtruCereri === cheie ? null : cheie; desenLista(); if (filtruCereri) { const h = document.getElementById("cr-lista-mele"); if (h) h.scrollIntoView({ behavior: "smooth", block: "start" }); } });
            return t;
          };
          st.append(tile(lista.length, "Cereri trimise", "toate"), tile(nr("aprobata"), "Aprobate", "aprobata", "bun"), tile(nr("in_asteptare"), "În așteptare", "in_asteptare", nr("in_asteptare") ? "att" : ""), tile(nr("respinsa"), "Respinse", "respinsa", nr("respinsa") ? "rau" : ""), tile(zile, "Zile de învoire aprobate", "", "", () => deschideStat("zile", false, () => desenLista())), tile(ore, "Ore de învoire aprobate", "", "", () => deschideStat("ore", false, () => desenLista())));
          sec.appendChild(st);
          FILTRE_CERERI = FILTRE;
          if (ultima) sec.appendChild(el("p", "cr-det", "Ultima învoire aprobată se încheie pe " + fd(ultima) + "."));
          return sec;
        };
        // Ghidul pentru depunerea cererilor de învoire, vizibil fiecărui profesor
        const GHID_INTRO = [
          ["p", "Cererea de învoire se depune în platformă, nu pe hârtie. O trimiți din telefon sau de la calculator; colegii care te înlocuiesc o văd, conducerea o aprobă, iar orarul, înlocuirile și pontajul se completează automat."],
          ["p", "Sunt două feluri de cerere:"],
          ["ul", ["Învoire: pentru un motiv personal. Intră în pontaj ca învoire și se numără la zilele și orele tale de învoire.", "Învoire în interes de serviciu: lipsești de la ore pentru o activitate cerută sau recunoscută de școală. Nu apare în pontaj și nu se consideră învoire personală, dar intră în același total din statistică, marcată diferit."]],
          ["p", "Înainte să începi:"],
          ["ul", ["Contul tău trebuie să fie legat de numele tău din lista de angajați, iar orarul tău pentru anul școlar curent trebuie să fie introdus. Dacă pe ecran apare un mesaj că nu ai orar sau că ai contul nelegat, cere administratorului să rezolve.", "Nu poți alege zile din trecut: prima zi posibilă este azi.", "O cerere poate cuprinde cel mult 31 de zile. Pentru o perioadă mai lungă trimiți cereri separate.", "Zilele libere, vacanțele și zilele în care nu ai ore nu se pot alege."]]
        ];
        const GHID = [
          ["Deschizi cererea nouă și alegi zilele", [
            ["ol", ["Din ecranul Cereri de învoire apasă pe „+ Cerere nouă”. Se deschide formularul „Cerere nouă de învoire”.", "La „De la” alegi prima zi, iar la „Până la” ultima zi. Pentru o singură zi alegi aceeași dată la ambele."]],
            ["p", "Dacă zilele alese nu sunt corecte, platforma te anunță înainte să poți merge mai departe."]]],
          ["Preiei numărul de înregistrare", [
            ["p", "Cererea de învoire este un document al școlii și primește un număr din registratură."],
            ["ol", ["Apasă pe „Preia număr de înregistrare”.", "Pe ecran apare „Număr de înregistrare”, cu numărul și data lui. Numărul se trece automat pe cererea tipărită; nu trebuie să-l scrii de mână.", "Fără număr, cererea nu se poate trimite: butonul de trimitere rămâne închis și platforma îți cere să preiei mai întâi numărul."]],
            ["p", "Dacă numărul nu poate fi preluat, apare un mesaj; încearcă din nou."]]],
          ["Alegi tipul cererii și scrii motivul", [
            ["ul", ["Învoire: scrii motivul în câteva cuvinte, în câmpul „Motivul învoirii”. Motivul este obligatoriu.", "Învoire în interes de serviciu: apare o explicație scurtă și o listă de motive din care bifezi unul singur (cerc pedagogic; delegare din partea școlii; curs sau formare; ședință sau întâlnire la inspectoratul școlar; însoțirea elevilor; comisii pentru examene, evaluări sau concursuri; inspecție școlară sau lecție deschisă; probleme ale școlii la o instituție; activitate dintr-un proiect al școlii; Altul). La „Altul” scrii tu motivul."]],
            ["p", "Un singur tip pe cerere. Dacă ai două situații diferite, trimiți două cereri."]]],
          ["Alegi orele și cine te înlocuiește", [
            ["p", "Alegi între două variante:"],
            ["ul", ["„Toate orele din aceste zile”: cererea cuprinde toate orele din orarul tău din zilele alese.", "„O parte dintre ore”: pentru fiecare zi apare o fișă cu orele tale, iar tu bifezi doar orele la care lipsești. Trebuie să bifezi cel puțin o oră."]],
            ["p", "Orele claselor aflate la practică sunt dezactivate: la ele nu e nevoie de suplinire."],
            ["p", "Pentru fiecare oră bifată alegi cum se acoperă ora:"],
            ["ol", ["Înlocuitor propus: platforma îți arată colegii recomandați, cu motivul fiecăruia (au fereastră în acel interval, sunt liberi la acea oră sau sunt liberi pentru că clasa lor este la practică). Dacă niciunul nu se potrivește, apasă pe „Adaugă alt profesor” și alegi orice coleg.", "Clasa vine de la ora…: clasa începe mai târziu, de la ora pe care o alegi.", "Clasa pleacă acasă de la ora…: clasa este lăsată să plece, de la ora pe care o alegi (de obicei ultima oră)."]],
            ["p", "La variantele „clasa vine” și „clasa pleacă acasă” nu e nevoie de înlocuitor, dar cererea o poate aproba numai directorul."],
            ["p", "Ce înseamnă opțiunile din liste:"],
            ["ul", ["„Cu înlocuitor”: ora o ține un coleg, pe care îl alegi din lista de sub oră.", "„Fără propunere”: nu propui niciun coleg pentru ora respectivă; ora rămâne neacoperită.", "„Au fereastră în acest interval”: colegi care nu au oră în intervalul orei tale, deci pot prelua ora.", "„Sunt liberi la această oră”: colegi care nu au nicio oră la momentul respectiv.", "„Liberi – clasa lor este la practică”: colegi a căror clasă este la practică în perioada respectivă, deci nu au de predat.", "„Adaugă alt profesor”: alegi tu un coleg care nu apare în listă; el primește cererea și trebuie să accepte.", "„Clasa vine de la ora…”: clasa nu are cursuri până la ora aleasă, deoarece elevii vin mai târziu.", "„Clasa pleacă acasă de la ora…”: elevii pleacă acasă începând cu ora aleasă."]],
            ["p", "Platforma nu te obligă să alegi un înlocuitor la fiecare oră, dar o oră rămasă fără acoperire este văzută ca atare de conducere și apare în statistică la „Fără înlocuitor”."]]],
          ["Trimiți cererea", [
            ["ol", ["Verifică încă o dată zilele, motivul și orele bifate.", "Apasă pe „Trimite cererea”. Apare mesajul „Cererea a fost trimisă. Directorul a fost anunțat.”", "Cererea apare în lista „Cererile mele”, cu numărul de înregistrare și starea „În așteptare”."]],
            ["p", "La trimitere sunt anunțați, în clopoțel și prin e-mail, conducerea și fiecare coleg propus ca înlocuitor, cu orele lui. Motivul nu apare în e-mail."]]],
          ["Colegii propuși răspund", [
            ["p", "Fiecare coleg propus ca înlocuitor primește notificare și vede cererea în ecranul Cereri de învoire, într-o secțiune cu cererile care așteaptă răspunsul lui. El poate accepta sau refuza."],
            ["p", "Tu vezi răspunsul fiecăruia pe cardul cererii, la fiecare oră: „așteaptă răspunsul”, „a acceptat” sau „a refuzat”. Apasă pe „Vezi detalii” ca să deschizi cardul."],
            ["ul", ["Directorul poate aproba cererea chiar dacă nu au acceptat toți înlocuitorii.", "Administratorul o poate aproba doar după ce au acceptat toți.", "După aprobare, răspunsul înlocuitorului nu mai schimbă nimic: ora i se atribuie oricum, iar dacă nu a răspuns apare „nu a răspuns”."]],
            ["p", "Dacă un coleg refuză înainte de decizie, poți modifica cererea și propune pe altcineva."]]],
          ["Conducerea decide", [
            ["p", "Cererea este aprobată sau respinsă de director, de director adjunct sau de administrator. Nimeni nu decide propria cerere, iar prima decizie rămâne definitivă: cererea dispare pentru ceilalți."],
            ["ul", ["Cererile cu „clasa vine” sau „clasa pleacă acasă” le soluționează doar directorul.", "La respingere, conducerea scrie motivul, iar tu îl vezi pe cardul cererii."]],
            ["p", "Despre decizie ești anunțat în clopoțel și prin e-mail. În „Cererile mele”, starea devine „Aprobată” sau „Respinsă”. După o respingere, dacă mai ai nevoie de învoire, trimiți o cerere nouă."]]],
          ["Ce se întâmplă automat după aprobare", [
            ["p", "Nu mai ai nimic de făcut. După aprobare, platforma face singură:"],
            ["ul", ["anunță fiecare înlocuitor (notificare și e-mail) că a preluat orele lui;", "pune orele în „Azi în școală” și în „Orarul meu” al înlocuitorilor, în ziua respectivă;", "dacă ai serviciu pe școală în acea zi, îl preia colegul care te înlocuiește și este anunțat;", "trece învoirea în pontaj (doar la învoirea obișnuită; învoirea în interes de serviciu nu intră în pontaj, nici pentru tine, nici pentru înlocuitori)."]]]],
          ["Tipărirea cererii și semnătura electronică", [
            ["p", "Pe cardul cererii (după „Vezi detalii”) apasă pe „Tipărește cererea”. Se generează cererea pentru tipărit, cu siglă, număr de înregistrare, tabelul orelor și, la învoirea obișnuită, o notă cu temeiul legal."],
            ["p", "Nu este nevoie de semnătură de mână: acțiunile făcute în platformă, cu contul personal, țin loc de semnătură pe acest document intern. Pe cererea tipărită apar bifele „✓” ale tale (la trimitere), ale înlocuitorilor care au acceptat și ale celui care a aprobat, plus un cod de verificare din registrul semnăturilor electronice."]]],
          ["Dacă te răzgândești: modificare, retragere, ștergere", [
            ["ul", ["„Modifică”: la o cerere în așteptare sau aprobată, dar care nu a început. Cererea modificată revine în așteptare și este trimisă din nou la aprobare, iar înlocuitorii sunt anunțați din nou.", "„Retrage cererea”: la o cerere în așteptare sau aprobată. Până la începutul primei ore a cererii retragerea este directă, cererea devine „Retrasă” și iese din pontaj și din „Azi în școală”. Colegii care primiseră deja notificarea sunt anunțați că nu mai suplinesc.", "„Cere retragerea cererii”: după începerea primei ore, o cerere aprobată nu se mai retrage direct. Trimiți cererea de retragere, cu motiv obligatoriu, iar conducerea o aprobă sau o refuză (cu motiv).", "„Șterge”: cererea dispare din lista ta, dar conducerea o vede în continuare cu eticheta „Ștearsă de profesor”. O cerere activă se retrage întâi, apoi se șterge."]],
            ["p", "Istoricul fiecărei cereri (trimitere, modificări, decizie, retrageri) îl vezi la „Detalii și istoric”."]]],
          ["Statistica învoirilor tale", [
            ["p", "Cartonașele de pe ecranul Cereri de învoire se pot apăsa:"],
            ["ul", ["„Cereri trimise”, „Aprobate”, „În așteptare”, „Respinse”: deschid lista cererilor din categoria respectivă, numerotate și restrânse.", "„Zile de învoire aprobate”: deschide un calendar al anului școlar cu zilele tale de învoire, plus statistici pe luni, pe module ale anului școlar și pe zilele săptămânii.", "„Ore de învoire aprobate”: deschide o hartă mentală cu orele tale pe clase, pe module ale anului școlar, pe discipline, pe înlocuitori și pe momentul din an."]],
            ["p", "Fiecare element are sub el o explicație scurtă."]]]
        ];
        // Rândul „+ Cerere nouă | Ghid”: același în listă și în ghid; în ghid rămâne fixat sus și Ghid apare apăsat
        const randNou = (ghidDeschis) => {
          const rnd = el("div", "cr-dublu" + (ghidDeschis ? " fix" : ""));
          const nou = el("button", "", "+ Cerere nouă"); nou.type = "button"; nou.addEventListener("click", () => desenForm());
          const gh = el("button", "cr-ghid-b" + (ghidDeschis ? " act" : ""), "📖 Ghid"); gh.type = "button"; gh.setAttribute("aria-pressed", String(!!ghidDeschis)); gh.setAttribute("aria-label", "Ghid: cum depui o cerere de învoire");
          gh.addEventListener("click", () => (ghidDeschis ? desenLista() : desenGhid()));
          rnd.append(nou, gh);
          if (ghidDeschis) { const bar = __bar; rnd.style.top = (bar ? Math.round(bar.getBoundingClientRect().height) : 56) + "px"; }
          return rnd;
        };
        const desenGhid = () => {
          zona.replaceChildren(); mesaj("");
          zona.appendChild(randNou(true)); zona.appendChild(bifaGhidaj());
          zona.appendChild(el("h3", "az-h", "Ghid: cum depui o cerere de învoire"));
          const randa = (lista, cont) => lista.forEach(([tip, v]) => {
            if (tip === "p") cont.appendChild(el("p", "gh-p", v));
            else { const l = document.createElement(tip === "ol" ? "ol" : "ul"); l.className = "gh-l"; v.forEach((t) => l.appendChild(el("li", "", t))); cont.appendChild(l); }
          });
          const intro = el("div", "gh-intro"); randa(GHID_INTRO, intro); zona.appendChild(intro);
          const tot = el("button", "secondary", "Strânge toate etapele"); tot.type = "button"; zona.appendChild(tot);
          zona.appendChild(el("h3", "az-h", "Etapele"));
          const lista = el("div", "gh-etape"), toate = [];
          GHID.forEach(([titlu, corp], i) => {
            const d = el("details", "gh-et"), s = el("summary", "gh-et-s"); d.open = true; s.append(el("span", "gh-nr", String(i + 1)), el("span", "gh-et-t", titlu)); d.appendChild(s);
            const c = el("div", "gh-et-c"); randa(corp, c); d.appendChild(c); lista.appendChild(d); toate.push(d);
          });
          zona.appendChild(lista);
          tot.addEventListener("click", () => { const desface = toate.some((d) => !d.open); toate.forEach((d) => { d.open = desface; }); tot.textContent = desface ? "Strânge toate etapele" : "Desfă toate etapele"; });
          const jos = el("button", "secondary", "← Înapoi la cereri"); jos.type = "button"; jos.addEventListener("click", () => desenLista()); zona.appendChild(jos);
          window.scrollTo(0, 0);
        };
        const desenLista = () => {
          zona.replaceChildren();
          zona.appendChild(randNou(false)); zona.appendChild(bifaGhidaj());
          if (poateInreg) { const ab = el("button", "secondary", "＋ Înregistrează absență"); ab.type = "button"; ab.addEventListener("click", () => desenForm(null, true)); zona.appendChild(ab); }
          if (poateDecide) { const tt = el("button", "secondary", esteAdmin ? "← Toate cererile (panou)" : "Toate cererile, pe persoane"); tt.type = "button"; tt.addEventListener("click", () => desenToate()); zona.appendChild(tt); }
          const sd = sectiuneDeDecis(); if (sd) zona.appendChild(sd);
          const sp = sectiunePentruMine(); if (sp) zona.appendChild(sp);
          const stat = statistica(); if (stat) zona.appendChild(stat);
          if (!orar.length) zona.appendChild(el("p", "who", "Contul tău nu este legat încă de numele tău din lista de angajați sau nu ai orar. Cere administratorului să îl lege, ca să poți trimite cereri."));
          const fAct = filtruCereri && FILTRE_CERERI ? FILTRE_CERERI[filtruCereri] : null;
          const hMele = el("h3", "az-h", fAct ? fAct.et : "Cererile mele"); hMele.id = "cr-lista-mele"; zona.appendChild(hMele);
          if (fAct) { const tot = el("button", "secondary", "Închide lista"); tot.type = "button"; tot.addEventListener("click", () => { filtruCereri = null; desenLista(); }); zona.appendChild(tot); }
          if (!cereri.length) zona.appendChild(el("p", "who", "Nu ai trimis nicio cerere."));
          const vizibile = fAct ? cereri.filter(fAct.f) : cereri;
          if (cereri.length && !vizibile.length) zona.appendChild(el("p", "who", "Nicio cerere în această categorie."));
          const construiesteCard = (c) => {
            const k = el("div", "cr-card"); const cp = el("div", "cr-cap");
            cp.append(el("b", "", c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)), ...etTip(c), el("span", ST[c.stare][1], ST[c.stare][0]));
            k.appendChild(cp);
            k.appendChild(el("p", "cr-motiv", c.motiv));
            const det = [c.ore_alese ? c.ore_alese.length + (c.ore_alese.length === 1 ? " oră aleasă" : " ore alese") : "Toate orele", ""].filter(Boolean).join(" · ");
            k.appendChild(el("p", "cr-det", det));
            if (c.optiuni_clasa) k.appendChild(optiuniClasa(c.optiuni_clasa, false, c.stare !== "in_asteptare"));
            const rI = randuriInlocuitori(c, acc.get(c.id));
            if (rI) rI.forEach((r) => k.appendChild(r));
            else (acc.get(c.id) || []).forEach((x) => { const sd = stareInlocuitor(x.stare, c.stare), r = el("div", "cr-acc"); r.append(el("span", "", x.nume), el("span", sd[1], sd[0])); k.appendChild(r); });
            if (c.nota_decizie) k.appendChild(el("p", "cr-nota", "Răspuns: " + c.nota_decizie));
            k.appendChild(el("p", "cr-det", "Trimisă la " + fDataOra(c.creat_la) + " · " + zileCerere(c) + (zileCerere(c) === 1 ? " zi" : " zile")));
            const bara = el("div", "ctl");
            const bd = el("button", "secondary", "Detalii și istoric"); bd.type = "button"; let pd = null;
            bd.addEventListener("click", () => { if (pd) { pd.remove(); pd = null; return; } pd = el("div", "cr-detalii"); if (c.ore_alese && c.ore_alese.length) pd.appendChild(listaOre(c.ore_alese)); pd.appendChild(istoricPanou(c.id)); k.appendChild(pd); });
            bara.appendChild(bd);
            const bt = el("button", "secondary", "🖨 Tipărește cererea"); bt.type = "button"; bt.addEventListener("click", async () => { bt.disabled = true; await tiparesteCerere(c.id, mesaj); bt.disabled = false; }); bara.appendChild(bt);
            if ((c.stare === "in_asteptare" || c.stare === "aprobata") && c.de_la >= iso(new Date())) { const bm = el("button", "secondary", "Modifică"); bm.type = "button"; bm.addEventListener("click", () => { if (c.stare === "aprobata" && !confirm("Cererea este aprobată. După modificare va trebui aprobată din nou. Continui?")) return; desenForm(c); }); bara.appendChild(bm); }
            k.appendChild(bara);
            const aprobata = c.stare === "aprobata", activa = c.stare === "in_asteptare" || aprobata;
            if (c.retragere_ceruta_la) k.appendChild(el("p", "cr-nota", "Ai cerut retragerea cererii (" + fDataOra(c.retragere_ceruta_la) + "). Directorul sau administratorul o va soluționa."));
            else if (aprobata && c.retragere_nota) k.appendChild(el("p", "cr-nota", "Retragerea nu a fost aprobată: " + c.retragere_nota));
            if (activa && !c.retragere_ceruta_la) {
              const directa = !aprobata || !inceputa(c);
              const rb = el("button", "secondary", directa ? "Retrage cererea" : "Cere retragerea cererii"); rb.type = "button";
              const nb = el("div", "cr-nota-box hidden"); const nt = document.createElement("textarea"); nt.rows = 2; nt.maxLength = 500; nt.placeholder = "Motivul retragerii (obligatoriu)";
              const conf = el("button", "secondary", "Trimite cererea de retragere"); conf.type = "button"; nb.append(nt, conf);
              const trimite = async (motivR) => {
                rb.disabled = true; conf.disabled = true;
                const { data: rez, error } = await db.rpc("cerere_invoire_retrage", { p_id: c.id, p_motiv: motivR || null });
                if (error) { rb.disabled = false; conf.disabled = false; mesaj(error.message || "Cererea nu a putut fi retrasă."); return; }
                if (rez === "retrasa" && aprobata) anuntaRetragere(c.id); // înlocuitorii care primiseră anunțul află că nu mai preiau nimic
                await reincarca(rez === "ceruta" ? "Cererea de retragere a fost trimisă. O soluționează directorul sau administratorul." : "Cererea a fost retrasă.", true);
              };
              rb.addEventListener("click", () => {
                if (directa) { if (confirm(aprobata ? "Cererea este aprobată. Retragerea o scoate din pontaj și din „Azi în școală”, iar înlocuitorii vor fi anunțați. Retragi cererea?" : "Retragi această cerere?")) trimite(null); }
                else { nb.classList.toggle("hidden"); nt.focus(); }
              });
              conf.addEventListener("click", () => { if (nt.value.trim().length < 3) return mesaj("Scrie motivul retragerii."); trimite(nt.value.trim()); });
              bara.appendChild(rb); k.appendChild(nb);
            }
            // Ștergerea ascunde cererea din lista ta; conducerea o vede în continuare, marcată „ștearsă de profesor”
            if (c.stare === "anulata" || c.stare === "respinsa" || c.stare === "in_asteptare" || (aprobata && !inceputa(c))) {
              const sb = el("button", "secondary", "Șterge"); sb.type = "button";
              sb.addEventListener("click", async () => {
                if (!confirm("Ștergi cererea? Va dispărea din lista ta, dar administratorul va vedea că a fost ștearsă de tine." + (activa ? "\n\nÎntâi va fi retrasă" + (aprobata ? " (iese din pontaj și din „Azi în școală”, iar înlocuitorii sunt anunțați)." : ".") : ""))) return;
                sb.disabled = true; const { error } = await db.rpc("cerere_invoire_sterge_a_mea", { p_id: c.id });
                if (error) { sb.disabled = false; mesaj(error.message || "Cererea nu a putut fi ștearsă."); return; }
                if (aprobata) anuntaRetragere(c.id);
                await reincarca("Cererea a fost ștearsă.", true);
              });
              bara.appendChild(sb);
            }
            return k;
          };
          {
            // Cererile sunt numerotate și restrânse (data, numărul de înregistrare, starea, „Vezi detalii”), cea mai nouă prima
            const ordonate = vizibile.slice().sort((a, b) => (a.creat_la < b.creat_la ? 1 : a.creat_la > b.creat_la ? -1 : 0));
            ordonate.forEach((c, i) => {
              const grup = el("div", "cr-rand-grup"), rand = el("div", "cr-rand"), x = numere.get(c.id);
              rand.append(el("span", "cr-rand-nr", (ordonate.length - i) + "."), el("span", "cr-rand-data", c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)), el("span", "cr-rand-inr", x ? "Nr. " + x.nr + " din " + fd(x.data_inreg) + (x.anulat ? " (anulat)" : "") : "fără număr de înregistrare"), el("span", ST[c.stare][1], ST[c.stare][0]));
              const bv = el("button", "secondary cr-rand-b", "Vezi detalii"); bv.type = "button"; let card = null;
              bv.addEventListener("click", () => { if (card) { card.remove(); card = null; bv.textContent = "Vezi detalii"; bv.setAttribute("aria-expanded", "false"); return; } card = construiesteCard(c); grup.appendChild(card); bv.textContent = "Ascunde detalii"; bv.setAttribute("aria-expanded", "true"); });
              bv.setAttribute("aria-expanded", "false"); rand.appendChild(bv); grup.appendChild(rand); zona.appendChild(grup);
            });
          }
        };
        // Profesorul a cerut retragerea unei cereri aprobate care a început: o soluționează directorul sau administratorul
        const butoaneRetragere = (c, k, nume, reface) => {
          k.appendChild(el("p", "cr-nota", "Profesorul cere retragerea cererii aprobate" + (c.retragere_ceruta_la ? " (" + fDataOra(c.retragere_ceruta_la) + ")" : "") + ": " + (c.retragere_motiv || "")));
          if (c.optiuni_clasa && !esteDirector) { k.appendChild(el("p", "cr-det", "Include ore cu clasa care vine mai târziu sau pleacă acasă: o soluționează doar directorul.")); return; }
          const ctl = el("div", "ctl");
          const ap = el("button", "", "Aprobă retragerea"); ap.type = "button";
          const re = el("button", "secondary", "Refuză retragerea"); re.type = "button"; ctl.append(ap, re); k.appendChild(ctl);
          const nb = el("div", "cr-nota-box hidden"); const nt = document.createElement("textarea"); nt.rows = 2; nt.maxLength = 500; nt.placeholder = "Motivul refuzului (obligatoriu)";
          const conf = el("button", "secondary", "Confirmă refuzul"); conf.type = "button"; nb.append(nt, conf); k.appendChild(nb);
          const decide = async (aproba, nota) => {
            ap.disabled = true; re.disabled = true; conf.disabled = true;
            const { error } = await db.rpc("cerere_invoire_decide_retragere", { p_id: c.id, p_aproba: aproba, p_nota: nota || null });
            if (error) { await reface(error.message || "Decizia nu a putut fi salvată."); return; }
            if (aproba) anuntaRetragere(c.id);
            await reface(aproba ? "Retragerea a fost aprobată. Cererea a fost anulată și a ieșit din pontaj." : "Retragerea a fost refuzată. Cererea rămâne aprobată.", true);
          };
          ap.addEventListener("click", () => { if (confirm("Aprobi retragerea cererii lui " + nume + "? Cererea iese din pontaj și din „Azi în școală”, iar înlocuitorii sunt anunțați.")) decide(true, null); });
          re.addEventListener("click", () => { nb.classList.toggle("hidden"); nt.focus(); });
          conf.addEventListener("click", () => { if (nt.value.trim().length < 3) return mesaj("Scrie motivul refuzului."); decide(false, nt.value.trim()); });
        };
        const butoaneDecizie = (c, k, reface) => {
          if (!poateDecide) return;
          if (c.stare === "aprobata" && c.retragere_ceruta_la && !c.stearsa_de_profesor_la) return butoaneRetragere(c, k, c.angajat, reface);
          if (c.stare !== "in_asteptare") return;
          if (c.optiuni_clasa && !esteDirector) { k.appendChild(el("p", "cr-det", "Include ore cu clasa care vine mai târziu sau pleacă acasă: o soluționează doar directorul.")); return; }
          const ac = c.acceptari || [], asteapta = ac.some((x) => x.stare !== "acceptat");
          if (asteapta) k.appendChild(el("p", "cr-det", esteDirector ? "Nu toți înlocuitorii au acceptat încă. Ca director poți aproba oricum." : "Se așteaptă acceptul înlocuitorilor propuși."));
          const ctl = el("div", "ctl");
          const ap = el("button", "", "Aprobă"); ap.type = "button"; ap.disabled = asteapta && !esteDirector;
          const re = el("button", "secondary", "Respinge"); re.type = "button"; ctl.append(ap, re); k.appendChild(ctl);
          const nb = el("div", "cr-nota-box hidden"); const nt = document.createElement("textarea"); nt.rows = 2; nt.maxLength = 500; nt.placeholder = "Motivul respingerii (obligatoriu)";
          const conf = el("button", "secondary", "Confirmă respingerea"); conf.type = "button"; nb.append(nt, conf); k.appendChild(nb);
          const decide = async (aproba, nota) => {
            ap.disabled = true; re.disabled = true; conf.disabled = true;
            const { error } = await db.rpc("cerere_invoire_decide", { p_id: c.id, p_aproba: aproba, p_nota: nota || null });
            if (error) { await reface(error.message || "Decizia nu a putut fi salvată."); return; }
            db.functions.invoke("trimite-decizie-email", { body: { cerere_id: c.id } }).catch(() => {});
            if (aproba) db.functions.invoke("serviciu-notificari", { body: { actiune: "preluari", cerere_id: c.id } }).catch(() => {}); // cine preia serviciul pe școală este anunțat
            await reface(aproba ? "Cererea a fost aprobată." : "Cererea a fost respinsă.", true);
          };
          ap.addEventListener("click", () => { if (confirm("Aprobi cererea de învoire a lui " + c.angajat + "?" + (asteapta ? "\n\nNu toți înlocuitorii propuși au acceptat." : ""))) decide(true, null); });
          re.addEventListener("click", () => { nb.classList.toggle("hidden"); nt.focus(); });
          conf.addEventListener("click", () => { if (nt.value.trim().length < 3) return mesaj("Scrie motivul respingerii."); decide(false, nt.value.trim()); });
        };
        const desenToate = async (txt, ok, dinCache) => {
          mesaj("");
          if (!(dinCache && cacheToate)) zona.replaceChildren(el("p", "who", "Se încarcă…"));
          const [{ data, error }, ro] = dinCache && cacheToate ? cacheToate : await Promise.all([db.rpc("cereri_toate"), db.rpc("invoiri_ore_detaliat", { p_toti: true })]);
          cacheToate = [{ data, error }, ro];
          const oreToti = Array.isArray(ro.data) ? ro.data : [];
          if (error || !Array.isArray(data)) { mesaj("Cererile nu au putut fi încărcate."); if (!esteAdmin) desenLista(); else zona.replaceChildren(); return; }
          zona.replaceChildren(); if (txt) mesaj(txt, ok);
          const refa = async (t, o) => { try { await incarca(); } catch (e) { /* rămâne lista veche */ } await desenToate(t, o); actualizeazaClopot(); };
          const bara = el("div", "ctl");
          if (esteAdmin) {
            // Ca la profesori: „Cererile mele” deschide pagina cererilor mele, „+ Cerere nouă” ecranul de cerere nouă
            if (orar.length) {
              const rd = el("div", "cr-dublu");
              const bm = el("button", "secondary", "Cererile mele"); bm.type = "button"; bm.addEventListener("click", () => { mesaj(""); ctx.mele(); }); rd.appendChild(bm);
              const bn = el("button", "", "+ Cerere nouă"); bn.type = "button"; bn.addEventListener("click", () => { mesaj(""); desenLista(); }); rd.appendChild(bn);
              zona.appendChild(rd);
            }
          } else { const b = el("button", "secondary", "← Înapoi la cereri"); b.type = "button"; b.addEventListener("click", () => { mesaj(""); desenLista(); }); bara.appendChild(b); }
          if (poateInreg) { const ab = el("button", esteAdmin ? "" : "secondary", "＋ Înregistrează absență"); ab.type = "button"; ab.addEventListener("click", () => desenForm(null, true)); bara.appendChild(ab); }
          if (bara.children.length) zona.appendChild(bara);
          const nrOre = (c) => (c.ore_alese ? c.ore_alese.length : 0);
          const fara = (c) => (c.ore_alese || []).filter((k) => !(c.propuneri && c.propuneri[k]) && !(c.optiuni_clasa && c.optiuni_clasa[k])).length;
          const apr = data.filter((c) => c.stare === "aprobata"), aprI = apr.filter(numaraInvoire), aprS = apr.filter((c) => c.tip === "S"), nr = (st) => data.filter((c) => c.stare === st).length;
          const cardToate = (c, nume, faraDecizie) => {
              const k = el("div", "cr-card"); const cp = el("div", "cr-cap");
              cp.append(el("b", "", c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)), ...etTip(c), el("span", ST[c.stare][1], ST[c.stare][0]), ...(c.retragere_ceruta_la ? [el("span", "cr-st att", "Retragere cerută")] : []), ...(c.stearsa_de_profesor_la ? [el("span", "cr-st rau", "Ștearsă de profesor")] : []));
              k.appendChild(cp);
              if (c.stearsa_de_profesor_la) k.appendChild(el("p", "cr-nota", "Ștearsă de profesor la " + fDataOra(c.stearsa_de_profesor_la) + ". Rămâne vizibilă aici pentru evidență."));
              const nz = zileCerere(c), no = nrOre(c);
              k.appendChild(el("p", "cr-det", "Trimisă la " + fDataOra(c.creat_la) + " · " + nz + (nz === 1 ? " zi" : " zile") + " · " + no + (no === 1 ? " oră" : " ore") + (c.modificari > 0 ? " · modificată de " + c.modificari + (c.modificari === 1 ? " dată" : " ori") : "")));
              k.appendChild(el("p", "cr-motiv", c.motiv));
              if (c.ore_alese && c.ore_alese.length) k.appendChild(listaOre(c.ore_alese));
              if (c.optiuni_clasa) k.appendChild(optiuniClasa(c.optiuni_clasa, true));
              (c.acceptari || []).forEach((x) => { const sd = stareInlocuitor(x.stare, c.stare), r = el("div", "cr-acc"); r.append(el("span", "", "Înlocuitor: " + x.nume), el("span", sd[1], sd[0])); k.appendChild(r); });
              if (c.decis_de) k.appendChild(el("p", "cr-det", (c.stare === "aprobata" ? "Aprobată" : c.stare === "respinsa" ? "Respinsă" : "Retrasă") + " de " + c.decis_de + (c.decis_la ? " la " + fDataOra(c.decis_la) : "") + (c.nota_decizie ? " · " + c.nota_decizie : "")));
              if (c.stare === "anulata" && c.retragere_motiv) k.appendChild(el("p", "cr-det", "Motivul retragerii: " + c.retragere_motiv));
              if (c.stare === "aprobata" && !c.retragere_ceruta_la && c.retragere_nota) k.appendChild(el("p", "cr-det", "Retragere refuzată: " + c.retragere_nota));
              if (!faraDecizie) butoaneDecizie(c, k, refa);
              const bb = el("div", "ctl");
              const bi = el("button", "secondary", "Istoric"); bi.type = "button"; let pi = null;
              bi.addEventListener("click", () => { if (pi) { pi.remove(); pi = null; return; } pi = istoricPanou(c.id); k.appendChild(pi); });
              bb.appendChild(bi);
              const btp = el("button", "secondary", "🖨 Tipărește cererea"); btp.type = "button"; btp.addEventListener("click", async () => { btp.disabled = true; await tiparesteCerere(c.id, mesaj); btp.disabled = false; }); bb.appendChild(btp);
              if (esteAdmin) { const bs = el("button", "secondary cr-sterge", "Șterge"); bs.type = "button"; bs.addEventListener("click", async () => {
                if (!confirm("Ștergi definitiv cererea lui " + nume + " (" + fd(c.de_la) + (c.de_la === c.pana_la ? "" : " – " + fd(c.pana_la)) + ")?\n\nAcțiunea nu poate fi anulată.")) return;
                bs.disabled = true; const r = await db.rpc("cerere_invoire_sterge", { p_id: c.id });
                if (r.error) { bs.disabled = false; mesaj(r.error.message || "Cererea nu a putut fi ștearsă."); return; }
                await refa("Cererea a fost ștearsă.", true);
              }); bb.appendChild(bs); }
              k.appendChild(bb);
              return k;
          };
          const profesori = new Set(data.map((c) => c.angajat_id));
          // Statistica generală
          zona.appendChild(el("h3", "az-h", "Statistică generală"));
          const st = el("div", "az-stats");
          const nrIn = (c) => (c.propuneri ? Object.keys(c.propuneri).length : 0), nrCl = (c) => (c.optiuni_clasa ? Object.keys(c.optiuni_clasa).length : 0);
          const FILTRE_T = {
            toate: { et: "Cereri trimise", f: () => true },
            in_asteptare: { et: "Cereri în așteptare", f: (c) => c.stare === "in_asteptare" },
            aprobata: { et: "Cereri aprobate", f: (c) => c.stare === "aprobata" },
            respinsa: { et: "Cereri respinse", f: (c) => c.stare === "respinsa" },
            anulata: { et: "Cereri retrase", f: (c) => c.stare === "anulata" },
            stearsa: { et: "Cereri șterse de profesor", f: (c) => !!c.stearsa_de_profesor_la },
            serviciu: { et: "Cereri aprobate în interes de serviciu", f: (c) => c.stare === "aprobata" && c.tip === "S" },
            modificata: { et: "Cereri modificate", f: (c) => c.modificari > 0 }
          };
          const tile = (n, et, cls, act, cheie) => {
            const t = el("button", "az-stat " + (cls || "") + (!act && cheie && filtruToate === cheie ? " sel" : "")); t.type = "button"; if (!act && cheie) t.setAttribute("aria-pressed", String(filtruToate === cheie));
            t.append(el("b", "", String(n)), el("span", "", et));
            if (act) t.addEventListener("click", act);
            else if (cheie) t.addEventListener("click", async () => { filtruToate = filtruToate === cheie ? null : cheie; await desenToate(null, null, true); const h = document.getElementById("cr-lista-toate"); if (h) { const bar = __bar; window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 8, behavior: "smooth" }); } });
            return t;
          };
          const catre = (cheie) => data.filter(FILTRE_T[cheie].f).length;
          st.append(tile(data.length, "Cereri trimise", "", null, "toate"), tile(profesori.size, "Profesori care s-au învoit", "", null, "profesori"), tile(nr("in_asteptare"), "În așteptare", nr("in_asteptare") ? "att" : "", null, "in_asteptare"), tile(apr.length, "Aprobate", "bun", null, "aprobata"), tile(nr("respinsa"), "Respinse", nr("respinsa") ? "rau" : "", null, "respinsa"), tile(nr("anulata"), "Retrase", "", null, "anulata"), tile(catre("stearsa"), "Șterse de profesor", "", null, "stearsa"), tile(aprS.length, "Aprobate în interes de serviciu", "", null, "serviciu"),
            tile(new Set(oreToti.map((x) => x.angajat_id + "|" + x.data)).size, "Zile de învoire aprobate, însumate pe persoane", "", () => deschideStat("zile", true, () => desenToate())), tile(oreToti.length, "Ore de învoire aprobate", "", () => deschideStat("ore", true, () => desenToate())), tile(apr.reduce((t, c) => t + fara(c), 0), "Ore aprobate fără înlocuitor", apr.some((c) => fara(c)) ? "att" : "", null, "fara"),
            tile(apr.reduce((t, c) => t + nrIn(c), 0), "Ore cu înlocuitor propus", "", null, "inlocuitor"), tile(apr.reduce((t, c) => t + nrCl(c), 0), "Ore cu clasa venită mai târziu / plecată acasă", "", null, "clasa"), tile(catre("modificata"), "Cereri modificate", "", null, "modificata"));
          zona.appendChild(st);
          const pePers = new Map(); data.forEach((c) => { if (!pePers.has(c.angajat)) pePers.set(c.angajat, []); pePers.get(c.angajat).push(c); });
          const sortNou = (l) => l.slice().sort((a, b) => (a.creat_la < b.creat_la ? 1 : a.creat_la > b.creat_la ? -1 : 0));
          // Un rând restrâns de cerere; „Vezi detalii” desface cardul întreg
          const randToate = (c, nrOrd, cuNume, cuDecizie) => {
            const grup = el("div", "cr-rand-grup"), rand = el("div", "cr-rand"), x = numere.get(c.id);
            rand.append(el("span", "cr-rand-nr", nrOrd + "."), ...(cuNume ? [el("span", "cr-rand-pers", c.angajat)] : []), el("span", "cr-rand-data", c.de_la === c.pana_la ? fd(c.de_la) : fd(c.de_la) + " – " + fd(c.pana_la)), el("span", "cr-rand-inr", x ? "Nr. " + x.nr + " din " + fd(x.data_inreg) + (x.anulat ? " (anulat)" : "") : "fără număr de înregistrare"), el("span", ST[c.stare][1], ST[c.stare][0]), ...(c.retragere_ceruta_la && !c.stearsa_de_profesor_la ? [el("span", "cr-st att", "Retragere cerută")] : []), ...(c.modificari > 0 ? [el("span", "cr-st", c.modificari === 1 ? "modificată o dată" : "modificată de " + c.modificari + " ori")] : []), ...(c.stearsa_de_profesor_la ? [el("span", "cr-st rau", "Ștearsă de profesor")] : []));
            const bv = el("button", "secondary cr-rand-b", "Vezi detalii"); bv.type = "button"; let card = null;
            bv.addEventListener("click", () => { if (card) { card.remove(); card = null; bv.textContent = "Vezi detalii"; bv.setAttribute("aria-expanded", "false"); return; } card = cardToate(c, c.angajat, cuDecizie); grup.appendChild(card); bv.textContent = "Ascunde detalii"; bv.setAttribute("aria-expanded", "true"); });
            bv.setAttribute("aria-expanded", "false"); rand.appendChild(bv); grup.appendChild(rand);
            if (cuDecizie) { const dz = el("div", "cr-rand-dec"); butoaneDecizie(c, dz, refa); if (dz.children.length) grup.appendChild(dz); }
            return grup;
          };
          const fT = filtruToate && FILTRE_T[filtruToate] ? FILTRE_T[filtruToate] : null;
          if (fT) {
            const vizT = sortNou(data.filter(fT.f));
            const hT = el("h3", "az-h", fT.et + " (" + vizT.length + ")"); hT.id = "cr-lista-toate"; zona.appendChild(hT);
            const inch = el("button", "secondary", "Închide lista"); inch.type = "button"; inch.addEventListener("click", () => { filtruToate = null; desenToate(null, null, true); }); zona.appendChild(inch);
            if (!vizT.length) zona.appendChild(el("p", "who", "Nicio cerere în această categorie."));
            vizT.forEach((c, i) => zona.appendChild(randToate(c, vizT.length - i, true, filtruToate === "in_asteptare" || filtruToate === "aprobata")));
          } else if (filtruToate === "fara" || filtruToate === "inlocuitor" || filtruToate === "clasa") {
            // „fara”: orele aprobate rămase fără înlocuitor și fără altă soluție (clasa vine mai târziu / pleacă acasă); „inlocuitor”: orele cu înlocuitor propus și răspunsul lui
            const cuIn = filtruToate === "inlocuitor", cuCl = filtruToate === "clasa";
            const azi = iso(new Date()), ZSAPT = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
            const detOra = new Map(oreToti.map((x) => [x.cerere_id + "|" + x.data + "|" + x.ora, x]));
            const ore = [];
            apr.forEach((c) => (c.ore_alese || []).forEach((k) => {
              const prop = c.propuneri && c.propuneri[k], opt = c.optiuni_clasa && c.optiuni_clasa[k];
              if (cuCl ? !opt : cuIn ? !prop : (prop || opt)) return;
              const p = k.split("|"), d = detOra.get(c.id + "|" + p[0] + "|" + p[1]), ac = prop ? (c.acceptari || []).find((a) => a.id === prop) : null;
              ore.push({ c, data: p[0], ora: Number(p[1]), clasa: (d && d.clasa) || p[2] || "", disc: (d && d.disciplina) || "", opt: opt ? (opt.tip === "vine" ? "Clasa vine de la ora " + opt.ora : "Clasa pleacă acasă de la ora " + opt.ora) : "", inl: ac ? ac.nume : "", stInl: ac ? stareInlocuitor(ac.stare, c.stare) : null });
            }));
            ore.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.ora - b.ora));
            const viit = ore.filter((x) => x.data >= azi), trec = ore.filter((x) => x.data < azi).reverse();
            const hT = el("h3", "az-h", (cuCl ? "Ore cu clasa venită mai târziu / plecată acasă (" : cuIn ? "Ore cu înlocuitor propus (" : "Ore aprobate fără înlocuitor (") + ore.length + ")"); hT.id = "cr-lista-toate"; zona.appendChild(hT);
            const inch = el("button", "secondary", "Închide lista"); inch.type = "button"; inch.addEventListener("click", () => { filtruToate = null; desenToate(null, null, true); }); zona.appendChild(inch);
            const randOra = (x) => {
              const grup = el("div", "cr-rand-grup"), rand = el("div", "cr-rand");
              rand.append(el("span", "cr-rand-pers", x.c.angajat), el("span", "cr-rand-data", "Ora " + x.ora + (x.clasa ? " · " + x.clasa : "")), ...(x.disc ? [el("span", "cr-rand-inr", x.disc)] : []), ...(cuCl ? [el("span", "cr-rand-inl", x.opt), el("span", "cr-rand-inr", x.c.decis_de ? "Aprobată de " + x.c.decis_de : "")] : []), ...(cuIn ? [el("span", "cr-rand-inl", "Înlocuitor: " + (x.inl || "colegul propus")), ...(x.stInl ? [el("span", x.stInl[1], x.stInl[0])] : [])] : []));
              const bv = el("button", "secondary cr-rand-b", "Vezi cererea"); bv.type = "button"; let card = null;
              bv.addEventListener("click", () => { if (card) { card.remove(); card = null; bv.textContent = "Vezi cererea"; bv.setAttribute("aria-expanded", "false"); return; } card = cardToate(x.c, x.c.angajat); grup.appendChild(card); bv.textContent = "Ascunde cererea"; bv.setAttribute("aria-expanded", "true"); });
              bv.setAttribute("aria-expanded", "false"); rand.appendChild(bv); grup.appendChild(rand); return grup;
            };
            const pePeZi = (lista, gazda) => { let zi = ""; lista.forEach((x) => { if (x.data !== zi) { zi = x.data; gazda.appendChild(el("h4", "cr-zi-t", ZSAPT[new Date(x.data + "T12:00:00").getDay()] + ", " + fd(x.data))); } gazda.appendChild(randOra(x)); }); };
            if (!ore.length) zona.appendChild(el("p", "who", cuCl ? "Nicio oră aprobată nu are clasa venită mai târziu sau plecată acasă." : cuIn ? "Nicio oră aprobată nu are înlocuitor propus." : "Nicio oră aprobată nu a rămas fără înlocuitor."));
            if (ore.length && !viit.length) zona.appendChild(el("p", "who", cuCl ? "Nicio oră viitoare cu clasa venită mai târziu sau plecată acasă." : cuIn ? "Nicio oră viitoare cu înlocuitor propus." : "Nicio oră viitoare fără înlocuitor."));
            pePeZi(viit, zona);
            if (trec.length) { const dt = el("details", "cr-trecute"); dt.appendChild(el("summary", "", "Trecute (" + trec.length + ")")); pePeZi(trec, dt); zona.appendChild(dt); }
          } else if (filtruToate === "profesori") {
            const hT = el("h3", "az-h", "Profesori care s-au învoit (" + pePers.size + ")"); hT.id = "cr-lista-toate"; zona.appendChild(hT);
            const inch = el("button", "secondary", "Închide lista"); inch.type = "button"; inch.addEventListener("click", () => { filtruToate = null; desenToate(null, null, true); }); zona.appendChild(inch);
            if (!pePers.size) zona.appendChild(el("p", "who", "Niciun profesor nu a trimis cereri."));
            [...pePers.keys()].sort((a, b) => a.localeCompare(b, "ro")).forEach((nume, i) => {
              const lista = pePers.get(nume), ap = lista.filter((c) => c.stare === "aprobata"), att = lista.filter((c) => c.stare === "in_asteptare").length;
              const grup = el("div", "cr-rand-grup"), rand = el("div", "cr-rand cr-rand-p");
              rand.append(el("span", "cr-rand-nr", (i + 1) + "."), el("span", "cr-rand-pers", nume), el("span", "cr-rand-inr", lista.length + (lista.length === 1 ? " cerere" : " cereri") + " · aprobate: " + ap.length + " (" + ap.reduce((t, c) => t + zileCerere(c), 0) + " zile, " + ap.reduce((t, c) => t + nrOre(c), 0) + " ore)"), ...(att ? [el("span", "cr-st att", "în așteptare: " + att)] : []));
              const bv = el("button", "secondary cr-rand-b", "Vezi cererile"); bv.type = "button"; let cont = null;
              bv.addEventListener("click", () => {
                if (cont) { cont.remove(); cont = null; bv.textContent = "Vezi cererile"; bv.setAttribute("aria-expanded", "false"); return; }
                cont = el("div", "cr-pers-lista"); const ord = sortNou(lista); ord.forEach((c, k) => cont.appendChild(randToate(c, ord.length - k, false))); grup.appendChild(cont);
                bv.textContent = "Ascunde cererile"; bv.setAttribute("aria-expanded", "true");
              });
              bv.setAttribute("aria-expanded", "false"); rand.appendChild(bv); grup.appendChild(rand); zona.appendChild(grup);
            });
          }
          // Pe luni
          const luni = new Map(); data.forEach((c) => { const l = c.de_la.slice(0, 7); if (!luni.has(l)) luni.set(l, { c: 0, a: 0, z: 0, o: 0 }); const x = luni.get(l); x.c++; if (c.stare === "aprobata" && numaraInvoire(c)) { x.a++; x.z += zileCerere(c); x.o += nrOre(c); } });
          const LUNI = ["", "ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
          zona.appendChild(el("h3", "az-h", "Pe luni"));
          const tb = el("div", "cr-tab");
          [...luni.keys()].sort().reverse().forEach((l) => { const x = luni.get(l), r = el("div", "cr-tab-rand"); r.append(el("b", "", LUNI[Number(l.slice(5))] + " " + l.slice(0, 4)), el("span", "", x.c + " cereri · aprobate: " + x.a + " (" + x.z + " zile, " + x.o + " ore)")); tb.appendChild(r); });
          zona.appendChild(tb);
          // Cei mai mulți
          const clasament = [...pePers.entries()].map(([n, l]) => [n, l.filter((c) => c.stare === "aprobata" && numaraInvoire(c)).reduce((t, c) => t + nrOre(c), 0), l.filter((c) => c.stare === "aprobata" && numaraInvoire(c)).reduce((t, c) => t + zileCerere(c), 0)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
          if (clasament.length) { zona.appendChild(el("h3", "az-h", "Cele mai multe ore de învoire aprobate")); const cl = el("div", "cr-tab"); clasament.forEach(([n, o, z], i) => { const r = el("div", "cr-tab-rand"); r.append(el("b", "", (i + 1) + ". " + n), el("span", "", o + " ore · " + z + " zile")); cl.appendChild(r); }); zona.appendChild(cl); }
          if (!data.length) zona.appendChild(el("p", "who", "Nu a fost trimisă nicio cerere."));
        };
        const desenForm = (ex, pt) => {
          zona.replaceChildren(); mesaj("");
          const azi = iso(new Date());
          const f = el("div", "cr-form");
          // Rândul 1: titlul și perioada pe aceeași linie
          const r1 = el("div", "cr-r1");
          r1.appendChild(el("h3", "az-h", pt ? "Înregistrează absență" : ex ? "Modifică cererea de învoire" : "Cerere nouă de învoire"));
          const dataInit = pt && optiuni && optiuni.data && optiuni.data >= azi ? optiuni.data : azi; // „＋ Absență” din „Azi în școală” preia ziua aleasă (nu din trecut)
          const de = document.createElement("input"); de.type = "date"; de.min = azi; de.value = dataInit; de.setAttribute("aria-label", "De la");
          const pana = document.createElement("input"); pana.type = "date"; pana.min = azi; pana.value = dataInit; pana.setAttribute("aria-label", "Până la");
          const gDe = el("label", "cr-per"), gPana = el("label", "cr-per");
          gDe.append(document.createTextNode("De la "), de); gPana.append(document.createTextNode("Până la "), pana);
          r1.append(gDe, gPana); f.appendChild(r1);
          // Număr de înregistrare: fără el cererea nu se trimite (cererile noi ale profesorului)
          let reg = null, sincReg = () => {}, refreshPasi = () => {};
          if (!pt && !ex) {
            const bx = el("div", "cr-reg"), tx = el("span", "cr-reg-t");
            const bp = el("button", "secondary", "Preia număr de înregistrare"); bp.type = "button";
            sincReg = () => {
              tx.replaceChildren();
              if (reg) { tx.append(el("b", "", "Număr de înregistrare: " + reg.nr), document.createTextNode(" din " + fd(reg.data) + ". Se trece automat pe cererea tipărită; nu trebuie să-l scrii de mână.")); }
              else tx.textContent = "Cererea se poate trimite numai după ce preiei un număr de înregistrare.";
              bp.classList.toggle("hidden", !!reg); ok.disabled = !reg; indiciu.classList.toggle("hidden", !!reg); refreshPasi();
            };
            bp.addEventListener("click", async () => {
              bp.disabled = true; mesaj("");
              const { data, error } = await db.rpc("cerere_preia_numar");
              bp.disabled = false;
              if (error || !data) return mesaj((error && error.message) || "Numărul de înregistrare nu a putut fi preluat. Încearcă din nou.");
              reg = data; sincReg();
            });
            bx.append(tx, bp); f.appendChild(bx);
            db.rpc("cerere_preia_numar", { p_doar_cauta: true }).then(({ data }) => { if (data && !reg) { reg = data; sincReg(); } }); // un număr preluat azi și nefolosit se păstrează
          }
          // Înregistrare de către conducere, în numele unui profesor: alegere profesor și tip
          let incarcaProfesori = () => {};
          if (pt) {
            const rPt = el("div", "cr-r1");
            const sProf = document.createElement("select"); sProf.setAttribute("aria-label", "Profesorul care lipsește"); sProf.add(new Option("Se încarcă profesorii…", ""));
            const sTip = document.createElement("select"); sTip.setAttribute("aria-label", "Tipul absenței");
            [["I", "Învoire"], ["CM", "Concediu medical"], ["CO", "Concediu de odihnă"]].forEach(([v, t]) => sTip.add(new Option(t, v)));
            rPt.append(sProf, sTip); f.appendChild(rPt);
            incarcaProfesori = async () => {
              const { data, error } = await db.rpc("profesori_absenta");
              sProf.replaceChildren(new Option(error ? "Lista nu a putut fi încărcată" : "Alege profesorul", ""));
              (error ? [] : (data || [])).forEach((p) => sProf.add(new Option(p.nume, p.id)));
            };
            sProf.addEventListener("change", async () => {
              angId = sProf.value || null; orarF = []; colegiF = []; alese.clear(); propuneri.clear(); alt.clear(); opt.clear(); sug = null; ocup = new Map();
              if (angId) {
                const [o, g] = await Promise.all([db.rpc("orar_angajat", { p_angajat: angId }), db.rpc("colegi_absenta", { p_angajat: angId })]);
                if (angId !== sProf.value) return;
                orarF = o.error ? [] : (o.data || []); colegiF = g.error ? [] : (g.data || []);
              }
              dupaDate();
            });
            sTip.addEventListener("change", () => {
              tipAbs = sTip.value; cbP.disabled = tipAbs !== "I";
              if (tipAbs !== "I") { cbT.checked = true; cbP.checked = false; toateCheile().forEach((k) => alese.add(k)); }
              deseneazaZile();
            });
          }
          // Tipul cererii (doar profesorul): învoire sau învoire în interes de serviciu, care nu apare în pontaj
          const MOTIVE_S = ["Participare la cerc pedagogic", "Delegare din partea școlii pentru a participa la o activitate", "Participare la un curs sau la o formare", "Participare la o ședință sau la o întâlnire la inspectoratul școlar", "Însoțirea elevilor la o activitate (excursie, vizită, concurs, spectacol)", "Participare în comisii (examene, evaluări, concursuri)", "Participare la o inspecție școlară sau la o lecție deschisă", "Rezolvarea unor probleme ale școlii la o instituție (primărie, bancă, poștă)", "Activitate dintr-un proiect al școlii", "Altul"];
          let tipCerere = !pt && ex && ex.tip === "S" ? "S" : "I";
          const motiv = document.createElement("textarea"); motiv.rows = 2; motiv.maxLength = 500; motiv.placeholder = pt ? "Motivul (nu este obligatoriu)" : "Motivul învoirii";
          const lblMotiv = el("label", "", "Motivul");
          const boxS = el("div", "cr-s hidden");
          const expl = el("p", "cr-expl hidden", "Învoire în interes de serviciu: lipsești de la ore pentru o activitate cerută sau recunoscută de școală. Nu apare în pontaj și nu se consideră învoire personală. Alege motivul care se potrivește; dacă niciunul nu se potrivește, alege „Altul” și scrie-l.");
          const altS = document.createElement("input"); altS.type = "text"; altS.maxLength = 450; altS.placeholder = "Scrie motivul"; altS.className = "hidden"; altS.setAttribute("aria-label", "Alt motiv");
          let motivS = "";
          const arataTip = () => { motiv.classList.toggle("hidden", tipCerere === "S"); lblMotiv.classList.toggle("hidden", tipCerere === "S"); boxS.classList.toggle("hidden", tipCerere !== "S"); expl.classList.toggle("hidden", tipCerere !== "S"); };
          if (!pt) {
            const rT = el("div", "cr-r3");
            const rbI = document.createElement("input"); rbI.type = "radio"; rbI.name = "cr-tip"; rbI.checked = tipCerere === "I";
            const rbS = document.createElement("input"); rbS.type = "radio"; rbS.name = "cr-tip"; rbS.checked = tipCerere === "S";
            const lI = el("label", "cr-bif"); lI.append(rbI, document.createTextNode(" Învoire"));
            const lS = el("label", "cr-bif"); lS.append(rbS, document.createTextNode(" Învoire în interes de serviciu"));
            rT.append(lI, lS); f.appendChild(rT);
            rbI.addEventListener("change", () => { if (rbI.checked) { tipCerere = "I"; arataTip(); } });
            rbS.addEventListener("change", () => { if (rbS.checked) { tipCerere = "S"; arataTip(); } });
            MOTIVE_S.forEach((t) => {
              const l = el("label", "cr-bif"); const rb = document.createElement("input"); rb.type = "radio"; rb.name = "cr-mot"; rb.value = t;
              const preAltul = ex && ex.tip === "S" && !MOTIVE_S.slice(0, -1).includes(ex.motiv) && t === "Altul";
              rb.checked = !!ex && ex.tip === "S" && (ex.motiv === t || preAltul);
              if (rb.checked) { motivS = t; if (t === "Altul") { altS.classList.remove("hidden"); altS.value = ex.motiv.replace(/^Altul:\s*/, ""); } }
              rb.addEventListener("change", () => { if (rb.checked) { motivS = t; altS.classList.toggle("hidden", t !== "Altul"); if (t === "Altul") altS.focus(); } });
              l.append(rb, document.createTextNode(" " + t)); boxS.appendChild(l);
            });
            boxS.appendChild(altS);
          }
          f.append(expl, lblMotiv, motiv, boxS); arataTip();
          // Rândul 3: toate orele / o parte dintre ore (ambele afișează toate orele)
          const r3 = el("div", "cr-r3");
          const cbT = document.createElement("input"); cbT.type = "checkbox"; cbT.checked = true;
          const cbP = document.createElement("input"); cbP.type = "checkbox";
          const lT = el("label", "cr-bif"); lT.append(cbT, document.createTextNode(" Toate orele din aceste zile"));
          const lP = el("label", "cr-bif"); lP.append(cbP, document.createTextNode(" O parte dintre ore"));
          r3.append(lT, lP); f.appendChild(r3);
          const zileBox = el("div", "cr-zile"); f.appendChild(zileBox);
          const struct = (c) => /Mun/i.test(c) ? "Munteni" : /Tan/i.test(c) ? "Tanșa" : "Centru";
          const alese = new Set(), propuneri = new Map(), alt = new Set(), opt = new Map();
          const ora0 = (n) => intervalOra(n).split("–")[0];
          let lectii = [], sug = null, ocup = new Map(), cerereSug = 0, timer = null, depasit = false;
          let orarF = pt ? [] : orar, colegiF = pt ? [] : colegi, angId = null, tipAbs = "I";
          if (ex) { de.value = ex.de_la; pana.value = ex.pana_la; pana.min = ex.de_la; motiv.value = ex.motiv; (ex.ore_alese || []).forEach((k) => alese.add(k)); Object.entries(ex.propuneri || {}).forEach(([k, v]) => propuneri.set(k, v)); Object.entries(ex.optiuni_clasa || {}).forEach(([k, v]) => opt.set(k, v)); cbT.checked = false; cbP.checked = true; }
          const cheie = (z, o) => z + "|" + o.ora + "|" + o.clasa;
          // zilele din perioadă care au ore, fără zile libere, vacanțe și programe speciale
          const calculeaza = () => {
            lectii = []; depasit = false;
            if (!de.value || !pana.value || pana.value < de.value) return;
            if ((dinIso(pana.value) - dinIso(de.value)) / 86400000 > 31) { depasit = true; return; }
            const libere = new Set(cal.libere.map((x) => x.data));
            const spec = cal.structura.filter((x) => x.tip !== "cursuri");
            for (let d = dinIso(de.value); iso(d) <= pana.value; d.setDate(d.getDate() + 1)) {
              const w = d.getDay(), z = iso(d);
              if (w < 1 || w > 5 || libere.has(z) || spec.some((v) => v.de_la <= z && z <= v.pana_la)) continue;
              const dz = orarF.filter((o) => Number(o.zi) === w).sort((x, y) => Number(x.ora) - Number(y.ora));
              if (!dz.length) continue;
              lectii.push({ z, w, ore: dz.map((o) => ({ k: cheie(z, o), ora: Number(o.ora), clasa: o.clasa, disc: o.scurt || "", practica: (cal.practica || []).some((p) => p.clasa === o.clasa && p.de_la <= z && z <= p.pana_la) })) });
            }
          };
          const toateCheile = () => lectii.flatMap((x) => x.ore.filter((o) => !o.practica).map((o) => o.k));
          const sincMod = () => { const t = toateCheile(); if (pt && !t.length) return; const tot = t.length > 0 && t.every((k) => alese.has(k)); cbT.checked = tot; cbP.checked = !tot; };
          const optiune = (sl, titlu, lista, gri) => { if (!lista.length) return; const og = document.createElement("optgroup"); og.label = titlu; lista.forEach((r) => { const g = gri && gri(r.id); const op = new Option(g ? r.nume + " (" + g + ")" : r.detaliu ? r.nume + " — " + r.detaliu : r.nume, r.id); if (g) op.disabled = true; og.appendChild(op); }); sl.appendChild(og); };
          const optiuniPosibile = (x, o) => {
            const L = lim.get(o.clasa + "|" + x.w); if (!L) return [];
            const Lc = new Set(x.ore.filter((q) => q.clasa === o.clasa && !q.practica).map((q) => q.ora));
            const res = []; let R = L.p - 1; while (Lc.has(R + 1)) R++;
            if (o.ora >= L.p && o.ora <= R) for (let X = o.ora + 1; X <= Math.min(R + 1, L.u); X++) res.push({ tip: "vine", ora: X });
            let S = L.u + 1; while (Lc.has(S - 1)) S--;
            if (o.ora <= L.u && o.ora >= S) for (let X = S; X <= o.ora; X++) res.push({ tip: "pleaca", ora: X });
            return res;
          };
          const oreOpt = (v, x, clasa) => { const L = lim.get(clasa + "|" + x.w), r = []; if (!L) return r; if (v.tip === "vine") for (let g = L.p; g < v.ora; g++) r.push(g); else for (let g = v.ora; g <= L.u; g++) r.push(g); return r; };
          const textOpt = (v) => v.tip === "vine" ? "Clasa vine de la ora " + ora0(v.ora) + " (ora " + v.ora + ")" : "Clasa pleacă acasă de la ora " + ora0(v.ora) + " (ora " + v.ora + ")";
          const stergeOpt = (x, o) => { const cur = opt.get(o.k); if (cur) oreOpt(cur, x, o.clasa).forEach((g) => opt.delete(x.z + "|" + g + "|" + o.clasa)); };
          const puneOpt = (x, o, v) => { stergeOpt(x, o); if (v) oreOpt(v, x, o.clasa).forEach((g) => { const kk = x.z + "|" + g + "|" + o.clasa; alese.add(kk); propuneri.delete(kk); alt.delete(kk); opt.set(kk, { ...v }); }); sincMod(); deseneazaZile(); };
          const blocOpt = (x, o) => {
            const pos = optiuniPosibile(x, o), cur = opt.get(o.k);
            if (!pos.length && !cur) return null;
            const sl = document.createElement("select"); sl.setAttribute("aria-label", "Cum se acoperă ora " + o.ora + ", clasa " + o.clasa);
            sl.add(new Option("Cu înlocuitor", ""));
            pos.forEach((v) => sl.add(new Option(textOpt(v), v.tip + ":" + v.ora)));
            if (cur) sl.value = cur.tip + ":" + cur.ora;
            sl.addEventListener("change", () => { if (!sl.value) return puneOpt(x, o, null); const [t, n] = sl.value.split(":"); puneOpt(x, o, { tip: t, ora: Number(n) }); });
            return sl;
          };
          const blocProp = (z, o) => {
            const k = o.k, bloc = el("div", "cr-prop");
            const rec = sug ? sug.filter((r) => r.data === z && Number(r.ora) === o.ora && r.clasa === o.clasa) : [];
            // coleg deja ales de altcineva la aceeași oră: apare gri, nu poate fi ales până nu este debifat acolo
            const gri = (id) => { const x = ocup.get(z + "|" + o.ora + "|" + id); return x ? (!x.de_catre ? "ales deja de alt coleg" : (x.stare === "aprobata" ? "suplinește pe " : "propus pentru suplinire de către ") + x.de_catre) : ""; };
            const sl = document.createElement("select"); sl.setAttribute("aria-label", "Înlocuitor propus pentru ora " + o.ora + ", clasa " + o.clasa);
            sl.add(new Option(sug ? "Fără propunere" : "Se caută colegi liberi…", ""));
            optiune(sl, "Au fereastră în acest interval", rec.filter((r) => r.tip === "fereastra"), gri);
            optiune(sl, "Sunt liberi la această oră", rec.filter((r) => r.tip === "liber"), gri);
            optiune(sl, "Liberi – clasa lor este la practică", rec.filter((r) => r.tip === "practica"), gri);
            if (sug && !rec.length) sl.options[0].text = "Niciun coleg recomandat – adaugă alt profesor";
            const idRec = new Set(rec.map((r) => r.id));
            const cur = propuneri.get(k);
            if (cur && idRec.has(cur)) sl.value = cur;
            bloc.appendChild(sl);
            const ex = document.createElement("select"); ex.setAttribute("aria-label", "Alt profesor pentru ora " + o.ora + ", clasa " + o.clasa);
            ex.add(new Option("Alege alt profesor", ""));
            colegiF.filter((c) => !idRec.has(c.id)).forEach((c) => { const g = gri(c.id); const op = new Option(g ? c.nume + " (" + g + ")" : c.nume, c.id); if (g) op.disabled = true; ex.add(op); });
            if (cur && !idRec.has(cur)) { alt.add(k); ex.value = cur; }
            ex.classList.toggle("hidden", !alt.has(k));
            const btn = el("button", "secondary mic", "Adaugă alt profesor"); btn.type = "button";
            btn.classList.toggle("hidden", alt.has(k));
            btn.addEventListener("click", () => { alt.add(k); ex.classList.remove("hidden"); btn.classList.add("hidden"); ex.focus(); });
            sl.addEventListener("change", () => { if (sl.value) { propuneri.set(k, sl.value); ex.value = ""; } else if (!ex.value) propuneri.delete(k); });
            ex.addEventListener("change", () => { if (ex.value) { propuneri.set(k, ex.value); sl.value = ""; } else if (!sl.value) propuneri.delete(k); });
            bloc.append(btn, ex);
            bloc.appendChild(el("p", "gp-ind", "„Fără propunere” = nu propui niciun coleg, iar ora rămâne neacoperită. Colegii din listă sunt grupați după motiv; „Adaugă alt profesor” te lasă să alegi orice coleg."));
            return bloc;
          };
          const deseneazaZile = () => {
            zileBox.replaceChildren();
            if (depasit) { zileBox.appendChild(el("p", "who", "Perioada este prea lungă. Trimite cereri separate, de cel mult 31 de zile.")); return; }
            if (pt && !angId) { zileBox.appendChild(el("p", "who", "Alege profesorul care lipsește.")); return; }
            if (!lectii.length) { zileBox.appendChild(el("p", "who", pt ? "Profesorul nu are ore în zilele alese (zile libere, vacanță sau fără ore în orar)." : "Nu ai ore în zilele alese (zile libere, vacanță sau fără ore în orar).")); return; }
            lectii.forEach((x) => {
              const card = el("div", "cr-zi");
              const nrz = x.ore.filter((o) => !o.practica && alese.has(o.k)).length;
              const cp = el("div", "cr-zi-cap"); cp.append(el("b", "", NZ[x.w] + " · " + fd(x.z)), el("span", "cr-zi-nr", nrz + " din " + x.ore.filter((o) => !o.practica).length + (nrz === 1 ? " oră aleasă" : " ore alese")));
              card.appendChild(cp);
              x.ore.forEach((o) => {
                const rd = el("div", "cr-ora" + (o.practica ? " cr-prac" : ""));
                const lb = el("label", "n-ora"); const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !o.practica && alese.has(o.k); cb.disabled = o.practica;
                lb.append(cb, document.createTextNode(" ora " + o.ora + " (" + intervalOra(o.ora) + ") · " + o.clasa + " · " + struct(o.clasa)));
                rd.appendChild(lb);
                if (o.practica) rd.appendChild(el("p", "cr-det", "Clasa este la practică – nu este nevoie de suplinire."));
                else if (cb.checked) {
                  const bo = blocOpt(x, o), cur = opt.get(o.k);
                  if (bo) { const w = el("div", "cr-prop"); w.appendChild(el("p", "cr-det", "Cum se acoperă ora")); w.appendChild(bo); w.appendChild(el("p", "gp-ind", "„Cu înlocuitor” = ora o ține un coleg, pe care îl alegi mai jos. „Clasa vine…” sau „Clasa pleacă acasă…” = nu e nevoie de înlocuitor, dar cererea o aprobă doar directorul.")); rd.appendChild(w); }
                  if (cur) rd.appendChild(el("p", "cr-det", textOpt(cur) + ". Nu este nevoie de înlocuitor; cererea o aprobă doar directorul."));
                  else rd.appendChild(blocProp(x.z, o));
                }
                cb.addEventListener("change", () => { if (cb.checked) alese.add(o.k); else { stergeOpt(x, o); alese.delete(o.k); propuneri.delete(o.k); alt.delete(o.k); } sincMod(); deseneazaZile(); });
                card.appendChild(rd);
              });
              zileBox.appendChild(card);
            });
          };
          const incarcaSug = () => {
            clearTimeout(timer); sug = null; ocup = new Map();
            if (!lectii.length) return;
            timer = setTimeout(async () => {
              const nr = ++cerereSug;
              const [{ data, error }, oc] = await Promise.all([
                pt ? db.rpc("sugestii_absenta_detalii", { p_ang: angId, p_de: de.value, p_pana: pana.value }) : db.rpc("sugestii_invoire_detalii", { p_de: de.value, p_pana: pana.value }),
                db.rpc("suplinitori_ocupati", pt ? { p_de: de.value, p_pana: pana.value, p_ang: angId } : { p_de: de.value, p_pana: pana.value }),
              ]);
              if (nr !== cerereSug) return;
              sug = error ? [] : (data || []);
              ocup = new Map(); if (!oc.error) (oc.data || []).forEach((x) => { const k = x.data + "|" + x.ora + "|" + x.id; if (!ocup.has(k)) ocup.set(k, { de_catre: x.de_catre, stare: x.stare }); });
              if (error) mesaj("Sugestiile de înlocuitori nu au putut fi încărcate. Poți alege manual alt profesor.");
              else if (oc.error) mesaj("Nu am putut verifica ce colegi sunt deja aleși de alții la aceeași oră. Verifică înainte să salvezi.");
              deseneazaZile();
            }, 250);
          };
          const dupaDate = () => {
            mesaj(""); calculeaza();
            const valide = new Set(toateCheile());
            [...alese].forEach((k) => { if (!valide.has(k)) { alese.delete(k); propuneri.delete(k); alt.delete(k); } });
            [...opt.keys()].forEach((k) => { if (!valide.has(k)) opt.delete(k); });
            if (cbT.checked) valide.forEach((k) => alese.add(k));
            sincMod(); deseneazaZile(); incarcaSug();
          };
          cbT.addEventListener("change", () => { if (!cbT.checked) { cbT.checked = true; return; } cbP.checked = false; toateCheile().forEach((k) => alese.add(k)); deseneazaZile(); });
          cbP.addEventListener("change", () => { if (!cbP.checked) { cbP.checked = true; return; } cbT.checked = false; alese.clear(); propuneri.clear(); alt.clear(); opt.clear(); deseneazaZile(); });
          de.addEventListener("change", () => { if (pana.value < de.value) pana.value = de.value; pana.min = de.value || azi; dupaDate(); });
          pana.addEventListener("change", dupaDate);
          const ctl = el("div", "ctl");
          const ok = el("button", "", pt ? "Înregistrează absența" : "Trimite cererea"); ok.type = "button";
          const nu = el("button", "secondary", "Renunță"); nu.type = "button"; nu.addEventListener("click", () => { clearTimeout(timer); cerereSug++; mesaj(""); if (pt && esteAdmin) desenToate(); else desenLista(); });
          ctl.append(ok, nu); f.appendChild(ctl);
          const indiciu = el("p", "cr-det hidden", "Butonul „Trimite cererea” se activează după ce preiei numărul de înregistrare (mai sus).");
          f.appendChild(indiciu); zona.appendChild(f); sincReg();
          // Ghidaj pas cu pas: un chenar pe fiecare pas, cu ce are de ales sau de scris; pasul curent este evidențiat
          if (!pt) {
            const lGh = bifaGhidaj((v) => { f.classList.toggle("gp-off", !v); refreshPasi(); }); lGh.classList.add("cr-ghidaj-f"); r1.insertBefore(lGh, gDe);
            f.classList.toggle("gp-off", !ghidaj);
            const alesePosibile = () => toateCheile().filter((k) => alese.has(k));
            const faraAcoperire = () => alesePosibile().filter((k) => !propuneri.has(k) && !opt.has(k)).length;
            const PASI = [
              { id: "zile", inainte: gDe, titlu: "Alege zilele", text: "Mai jos, la „De la” alege prima zi, iar la „Până la” ultima zi. Pentru o singură zi lasă aceeași dată la ambele. Implicit este aleasă ziua de azi. Poți alege cel mult 31 de zile.", gata: () => true, cerut: false },
              ...(!ex ? [{ id: "nr", inainte: f.querySelector(".cr-reg"), titlu: "Preia numărul de înregistrare", text: "Apasă pe „Preia număr de înregistrare”. Fără număr, cererea nu se poate trimite.", gata: () => !!reg, cerut: true }] : []),
              { id: "tip", inainte: f.querySelector(".cr-r3"), titlu: "Alege tipul cererii și scrie motivul", text: "Alege „Învoire” sau „Învoire în interes de serviciu”. La învoire scrie motivul în câteva cuvinte. La interes de serviciu bifează un singur motiv din listă (dacă alegi „Altul”, îl scrii tu).", gata: () => (tipCerere === "S" ? !!motivS && (motivS !== "Altul" || altS.value.trim().length >= 3) : motiv.value.trim().length >= 3), cerut: true },
              { id: "ore", inainte: lT.parentNode, titlu: "Alege orele", text: "„Toate orele din aceste zile” este bifat implicit. Dacă lipsești doar la unele ore, bifează „O parte dintre ore”, apoi bifează mai jos, în fișele zilelor, orele la care lipsești. Trebuie să rămână bifată cel puțin o oră.", gata: () => alesePosibile().length > 0, cerut: true, extra: [["Toate orele din aceste zile", "cererea cuprinde toate orele tale din zilele alese."], ["O parte dintre ore", "bifezi tu, în fișele zilelor de mai jos, doar orele la care lipsești."], ["Clasa este la practică", "ora este dezactivată: clasa nu are curs în acea perioadă, deci nu e nevoie de înlocuitor."]] },
              { id: "inl", inainte: zileBox, titlu: "Alege cine te înlocuiește", text: "La fiecare oră bifată alege un înlocuitor din listă (colegii recomandați) sau apasă pe „Adaugă alt profesor”. Dacă ora se poate acoperi altfel, alege „Clasa vine de la ora…” sau „Clasa pleacă acasă de la ora…”; atunci cererea o aprobă doar directorul. Nu este obligatoriu, dar o oră fără înlocuitor rămâne neacoperită.", gata: () => alesePosibile().length > 0 && faraAcoperire() === 0, cerut: false, extra: [["Cu înlocuitor", "ora o ține un coleg; îl alegi din lista de sub fiecare oră."], ["Fără propunere", "nu propui niciun coleg pentru ora respectivă; ora rămâne neacoperită."], ["Au fereastră în acest interval", "colegi care nu au oră în intervalul orei tale, deci pot prelua ora."], ["Sunt liberi la această oră", "colegi care nu au nicio oră la momentul respectiv."], ["Liberi – clasa lor este la practică", "colegi a căror clasă este la practică în perioada respectivă, deci nu au de predat."], ["Adaugă alt profesor", "alegi tu un coleg care nu apare în listă; el primește cererea și trebuie să accepte."], ["Clasa vine de la ora…", "clasa nu are cursuri până la ora aleasă (elevii vin mai târziu); nu e nevoie de înlocuitor, iar cererea o aprobă doar directorul."], ["Clasa pleacă acasă de la ora…", "elevii pleacă acasă începând cu ora aleasă; nu e nevoie de înlocuitor, iar cererea o aprobă doar directorul."]], stare: () => (alesePosibile().length && faraAcoperire() ? faraAcoperire() + (faraAcoperire() === 1 ? " oră fără înlocuitor" : " ore fără înlocuitor") : "") },
              { id: "trimite", inainte: ctl, titlu: "Trimite cererea", text: "Verifică zilele, motivul și orele. Apoi apasă pe „Trimite cererea”.", gata: () => false, cerut: false }
            ];
            PASI.forEach((p, i) => {
              const b = el("div", "gp-pas"), cp = el("div", "gp-cap");
              p.st = el("span", "gp-st"); cp.append(el("span", "gp-nr", "Pasul " + (i + 1) + " din " + PASI.length), el("b", "gp-t", p.titlu), p.st);
              const pp = el("p", "gp-p"); pp.append(el("b", "", "Ce ai de făcut: "), document.createTextNode(p.text)); b.append(cp, pp);
              if (p.extra) { const lg = el("div", "gp-leg"); lg.appendChild(el("p", "gp-leg-t", "Ce înseamnă:")); p.extra.forEach(([t, m]) => { const r = el("p", "gp-leg-r"); r.append(el("b", "", "„" + t + "”"), document.createTextNode(" — " + m)); lg.appendChild(r); }); b.appendChild(lg); } p.b = b; p.inainte.parentNode.insertBefore(b, p.inainte);
            });
            refreshPasi = () => {
              const cerute = PASI.filter((p) => p.cerut), primulNefacut = cerute.find((p) => !p.gata());
              const curent = primulNefacut ? primulNefacut.id : (faraAcoperire() > 0 && alesePosibile().length ? "inl" : "trimite");
              PASI.forEach((p) => {
                const gata = p.id === "trimite" ? false : p.gata(), acum = p.id === curent;
                p.b.classList.toggle("gp-gata", gata && !acum); p.b.classList.toggle("gp-acum", acum);
                p.st.textContent = acum ? "Acum" : gata ? "✓ Făcut" : ((p.stare && p.stare()) || "");
              });
            };
            f.addEventListener("input", () => setTimeout(refreshPasi, 0)); f.addEventListener("change", () => setTimeout(refreshPasi, 0)); f.addEventListener("click", () => setTimeout(refreshPasi, 0));
            new MutationObserver(() => refreshPasi()).observe(zileBox, { childList: true, subtree: true });
            refreshPasi();
          }
          ok.addEventListener("click", async () => {
            if (!pt && !ex && !reg) return mesaj("Preia mai întâi numărul de înregistrare.");
            if (!de.value || !pana.value || pana.value < de.value) return mesaj("Alege corect zilele.");
            if (pt && !angId) return mesaj("Alege profesorul care lipsește.");
            let motivFinal = motiv.value.trim();
            if (!pt && tipCerere === "S") {
              if (!motivS) return mesaj("Alege motivul învoirii în interes de serviciu.");
              if (motivS === "Altul") { if (altS.value.trim().length < 3) return mesaj("Scrie motivul („Altul”)."); motivFinal = "Altul: " + altS.value.trim(); } else motivFinal = motivS;
            } else if (!pt && motivFinal.length < 3) return mesaj("Scrie motivul învoirii.");
            const ore = toateCheile().filter((k) => alese.has(k));
            if (!ore.length) return mesaj("Bifează cel puțin o oră.");
            const prop = {}; ore.forEach((k) => { if (propuneri.has(k) && !opt.has(k)) prop[k] = propuneri.get(k); });
            ok.disabled = true;
            const op = {}; ore.forEach((k) => { if (opt.has(k)) op[k] = opt.get(k); });
            const parametri = { p_de: de.value, p_pana: pana.value, p_ore: ore, p_motiv: motivFinal, p_propuneri: Object.keys(prop).length ? prop : null, p_optiuni: Object.keys(op).length ? op : null };
            if (pt) {
              const { data: idAbs, error: eAbs } = await db.rpc("absenta_inregistreaza", { p_angajat: angId, p_tip: tipAbs, p_de: parametri.p_de, p_pana: parametri.p_pana, p_ore: ore, p_motiv: motiv.value.trim() || null, p_propuneri: parametri.p_propuneri, p_optiuni: parametri.p_optiuni });
              ok.disabled = false;
              if (eAbs) return mesaj(eAbs.message || "Absența nu a putut fi înregistrată.");
              if (typeof idAbs === "string") db.functions.invoke("serviciu-notificari", { body: { actiune: "preluari", cerere_id: idAbs } }).catch(() => {}); // cine preia serviciul pe școală este anunțat
              try { await incarca(); } catch (e) { /* lista se reîncarcă la următoarea deschidere */ }
              const txt = "Absența a fost înregistrată. Apare în pontaj și în „Azi în școală”."; actualizeazaClopot();
              if (esteAdmin) return desenToate(txt, true);
              mesaj(txt, true); return desenLista();
            }
            if (ex) parametri.p_id = ex.id; else parametri.p_registru = reg.id;
            parametri.p_tip = tipCerere;
            const { data: idNou, error } = await db.rpc(ex ? "cerere_invoire_modifica_v2" : "cerere_invoire_trimite_v4", parametri);
            ok.disabled = false;
            if (error) {
              if (!ex && /nu mai este valabil/.test(error.message || "")) reg = null; // numărul a fost anulat sau folosit: trebuie preluat altul
              sincReg(); return mesaj(error.message || "Cererea nu a putut fi trimisă.");
            }
            if (typeof idNou === "string" || ex) { const idMail = ex ? ex.id : idNou; try { db.functions.invoke("trimite-cerere-email", { body: { cerere_id: idMail } }).catch(() => {}); } catch (e) { /* fără e-mail */ } } // directorul primește și e-mail; clopoțelul funcționează oricum
            try { await incarca(); } catch (e) { /* lista se reîncarcă la următoarea deschidere */ }
            mesaj(ex ? "Cererea a fost modificată și trimisă din nou la aprobare." : "Cererea a fost trimisă. Directorul a fost anunțat.", true); desenLista(); actualizeazaClopot();
          });
          dupaDate();
          incarcaProfesori();
        };
        corp.replaceChildren(zona);
        if (optiuni && optiuni.absenta && poateInreg) desenForm(null, true); else if (esteAdmin) desenToate(); else desenLista();
      }
  const LOCURI = ["Centru", "Tansa", "Munteni"];
  const NUME_LOC = { Centru: "Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești și Grădinița cu program normal Belcești", Munteni: "Școala Gimnazială „Victor Iamandi” Munteni", Tansa: "Școala Primară Tansa" };
  const SEMNATURI = [["Întocmit,", "", "prof. dr. Ciprian MIHAI"], ["Avizat,", "Secretar-șef,", "Elena GHERASIM"], ["Aprobat,", "Director,", "prof. Cătălin - Ionuț BAZILUC"]];
  const CATEGORII = {
        Centru: ["Directori", "Educatoare", "Învățători", "Profesori", "Profesori discipline tehnice / ingineri", "Didactic auxiliar", "Nedidactic"],
        Tansa: ["Educatoare", "Învățători", "Profesori", "Didactic auxiliar", "Nedidactic"],
        Munteni: ["Educatoare", "Învățători", "Profesori", "Didactic auxiliar", "Nedidactic"]
      };
  let aniScolari = [], anId = null, angajati = [], tabP = "angajati";
  const poateModificaAng = () => ["administrator", "director", "director_adjunct", "secretariat"].some((r) => euRoluri.includes(r));
  const poateAni = () => ["administrator", "director", "director_adjunct"].some((r) => euRoluri.includes(r));
  const anCurent = () => aniScolari.find((x) => x.id === anId) || null;
  const poateEdita = () => poateModificaAng() && anCurent() && !anCurent().inchis;
  const colator = new Intl.Collator("ro");
  // La omonime (același nume, persoane diferite) lista arată și codul intern; altfel numele rămâne neschimbat. Necesită persoana_id și persoane(cod) în interogare.
  const eticheteOmonime = (l) => { const n = new Map(); l.forEach((x) => n.set(x.nume, (n.get(x.nume) || 0) + 1)); l.forEach((x) => { const cod = x.persoane && x.persoane.cod; x.eticheta = x.nume + (n.get(x.nume) > 1 && cod ? " · " + cod : ""); x.etichetaCod = x.nume + (cod ? " · " + cod : ""); }); return l; };
  const ZILE = ["lu", "ma", "mi", "jo", "vi"], ETZ = ["Lu", "Ma", "Mi", "Jo", "Vi"], NUME_ZILE = ["luni", "marti", "miercuri", "joi", "vineri"];
  const oreDin = (n) => ZILE.map((z) => n["ore_" + z]);
  const arePrograma = (n) => oreDin(n).some((v) => v !== null && v !== undefined);
  const programText = (n) => oreDin(n).map((v) => (v === null || v === undefined ? "-" : v)).join("·");
  function mesajPontaj(text, ok) {
        $("pontaj-msg").textContent = text || "";
        $("pontaj-msg").className = "panel-msg" + (ok ? " ok" : "");
      }
  function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
      }
  const anulScolarZilei = () => { const d = new Date(); const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; return y + "–" + (y + 1); };
  let modPropriu = false, inchiseMele = [], modAdmin = false;
  async function deschideAdministrare() {
        if (!poatePontaj()) return;
        memoreazaVedere("administrare");
        arataPrincipal(true);
        return deschidePontaj(true);
      }
  async function deschidePontaj(admin) {
        modAdmin = admin === true;
        modPropriu = !modAdmin && !poatePontaj() && euRoluri.includes("profesor");
        __acasaWrap.classList.add("hidden");
        $("pontaj").classList.remove("hidden");
        $("pontaj").classList.toggle("mod-propriu", modPropriu);
        $("pontaj").classList.toggle("mod-admin", modAdmin);
        $("info-profesor").classList.toggle("hidden", !modPropriu);
        document.querySelector("#pontaj .hello").textContent = modAdmin ? "Administrare" : modPropriu ? "Pontajul meu" : "Pontaj";
        mesajPontaj("");
        $("ang-form-loc").replaceChildren();
        $("an-nou-form").classList.add("hidden");
        $("an-actiuni").classList.toggle("hidden", !poateAni());
        $("administrare").classList.toggle("hidden", !modAdmin);
        $("pont-principal").classList.toggle("hidden", modAdmin);
        $("btn-pco").classList.toggle("hidden", modPropriu); $("btn-co-pag").classList.toggle("hidden", modPropriu);
        $("plata-ora").classList.add("hidden");
        await incarcaAni();
      }
  async function incarcaAniPropriu(alege) {
        const { data, error } = await db.rpc("pontaj_inchise_mele");
        if (error) return mesajPontaj("Nu s-au putut încărca pontajele. Încearcă din nou.");
        inchiseMele = (data || []).map((x) => ({ an_id: x.an_id, denumire: x.denumire, luna: String(x.luna).slice(0, 10) }));
        const ani = new Map(); inchiseMele.forEach((x) => ani.set(x.an_id, { id: x.an_id, denumire: x.denumire, inchis: false }));
        aniScolari = [...ani.values()].sort((a, b) => b.denumire.localeCompare(a.denumire));
        const sel = $("an-select"); sel.replaceChildren();
        if (!aniScolari.length) {
          anId = null; foaie = null; $("luna-select").replaceChildren(); $("luna-info").textContent = ""; $("luna-stare").replaceChildren(); $("luna-tiparit").replaceChildren(); $("luna-modificari").replaceChildren(); $("foaie-numar").textContent = "";
          $("foaie").replaceChildren(el("p", "who", "Nu există încă pontaje închise.")); return;
        }
        anId = (aniScolari.find((x) => x.id === (alege || anId)) || aniScolari[0]).id;
        aniScolari.forEach((x) => sel.add(new Option(x.denumire, x.id)));
        sel.value = anId;
        incarcaFoaie();
      }
  async function incarcaAni(alege) {
        if (modPropriu) return incarcaAniPropriu(alege);
        const { data, error } = await db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false });
        if (error) return mesajPontaj("Nu s-au putut încărca anii școlari. Încearcă din nou.");
        aniScolari = data;
        let salvat = ""; try { salvat = localStorage.getItem("anPontaj") || ""; } catch (e) {}
        const pref = alege || anId || salvat;
        anId = (aniScolari.find((x) => x.id === pref) || aniScolari.find((x) => x.denumire === anulScolarZilei()) || aniScolari[0] || {}).id || null;
        const sel = $("an-select"); sel.replaceChildren();
        aniScolari.forEach((x) => sel.add(new Option(x.denumire + (x.inchis ? " · închis" : ""), x.id)));
        if (anId) sel.value = anId;
        actualizeazaAn();
        incarcaTab();
        incarcaFoaie();
      }
  function actualizeazaAn() {
        const a = anCurent();
        $("an-inchis").classList.toggle("hidden", !(a && a.inchis));
        $("an-inchide").textContent = a && a.inchis ? "Redeschide anul" : "Închide anul";
        $("an-inchide").classList.toggle("hidden", !a);
        $("an-nou-copie-et").textContent = "Copiază lista de angajați din " + (a ? a.denumire : "anul curent");
        $("ang-adauga").classList.toggle("hidden", !(tabP === "angajati" && poateEdita()));
        $("ang-excel").classList.toggle("hidden", !(tabP === "angajati" && a));
        $("ang-sablon").classList.toggle("hidden", !poateEdita());
        $("ang-import").classList.toggle("hidden", !poateEdita());
        if (tabP !== "angajati") $("ang-previzualizare").replaceChildren();
        if (tabP !== "angajati") { $("ang-tipar-alege").classList.add("hidden"); $("ang-tipar-alege").replaceChildren(); }
      }
  function incarcaTab() {
        $("ang-form-loc").replaceChildren();
        actualizeazaAn();
        $("ang-filtre").classList.toggle("hidden", tabP === "istoric" || tabP === "diriginti");
        if (tabP === "istoric") return incarcaIstoricPontaj();
        if (tabP === "diriginti") return incarcaDiriginti();
        return incarcaAngajati();
      }
  async function incarcaDiriginti() {
        const lista = $("ang-lista"); lista.replaceChildren(); $("ang-numar").textContent = "";
        if (!anId) return;
        lista.appendChild(el("p", "who", "Se încarcă…"));
        const anCer = anId, poate = poateEdita();
        const [orar, rd, ra] = await Promise.all([
          orarAn({ id: anCer }),
          db.from("diriginti").select("id, clasa, angajat_id").eq("an_id", anCer),
          db.from("angajati").select("id, nume, persoana_id, persoane(cod)").eq("an_id", anCer).is("sters_la", null).order("nume")
        ]);
        if (tabP !== "diriginti" || anCer !== anId) return;
        lista.replaceChildren();
        if (!orar || rd.error || ra.error) return mesajPontaj("Datele nu au putut fi încărcate. Încearcă din nou.");
        const dirDe = new Map((rd.data || []).map((x) => [x.clasa, x]));
        // Fiecare persoană apare o singură dată (aceeași persoană poate avea mai multe fișe), în ordine alfabetică.
        const peNume = new Map();
        (ra.data || []).forEach((x) => { const k = x.persoana_id || ("nume:" + x.nume.trim().toLowerCase()); if (!peNume.has(k)) peNume.set(k, { nume: x.nume, cod: x.persoane && x.persoane.cod, ids: [] }); peNume.get(k).ids.push(x.id); });
        const persoane = [...peNume.values()].sort((p, q) => colator.compare(p.nume, q.nume));
        const nrNumeD = new Map(); persoane.forEach((pe) => nrNumeD.set(pe.nume, (nrNumeD.get(pe.nume) || 0) + 1));
        persoane.forEach((pe) => { pe.eticheta = pe.nume + (nrNumeD.get(pe.nume) > 1 && pe.cod ? " · " + pe.cod : ""); });
        const persDe = new Map(); persoane.forEach((pe) => pe.ids.forEach((i) => persDe.set(i, pe)));
        const ore = new Map();
        orar.forEach((r) => { const m = ore.get(r.clasa) || ore.set(r.clasa, new Map()).get(r.clasa); m.set(r.angajat_id, (m.get(r.angajat_id) || 0) + 1); });
        const clase = [...ore.keys()].sort((p, q) => p.localeCompare(q, "ro", { numeric: true }));
        if (!clase.length) return lista.appendChild(el("p", "who", "Nu există orar încărcat pentru acest an școlar, deci nu se știe ce clase sunt."));
        const numar = () => { $("ang-numar").textContent = dirDe.size + " din " + clase.length + " clase au diriginte"; };
        numar();
        lista.appendChild(el("p", "who", "Alege pentru fiecare clasă profesorul diriginte. În listă, mai întâi cei care au ore la clasa respectivă, apoi ceilalți angajați, fiecare grup în ordine alfabetică."));
        clase.forEach((cl, ix) => {
          const r = el("div", "ang-rand citire dir" + (ix % 2 ? " par" : "")); r.appendChild(el("div", "ang-nume", "Clasa " + cl));
          const sel = document.createElement("select"); sel.disabled = !poate; sel.setAttribute("aria-label", "Diriginte clasa " + cl);
          sel.add(new Option("— fără diriginte —", ""));
          const oreCl = ore.get(cl);
          const valoare = (pe) => pe.ids.slice().sort((a, b) => (oreCl.get(b) || 0) - (oreCl.get(a) || 0))[0];
          const gr1 = document.createElement("optgroup"); gr1.label = "Au ore la clasă";
          const gr2 = document.createElement("optgroup"); gr2.label = "Alți angajați";
          persoane.forEach((pe) => (pe.ids.some((i) => oreCl.has(i)) ? gr1 : gr2).appendChild(new Option(pe.eticheta, valoare(pe))));
          if (gr1.children.length) sel.appendChild(gr1); sel.appendChild(gr2);
          const setVal = () => { const c = dirDe.get(cl), pc = c && persDe.get(c.angajat_id); sel.value = pc ? valoare(pc) : ""; r.classList.toggle("are", !!pc); };
          setVal();
          sel.addEventListener("change", async () => {
            sel.disabled = true;
            let eroare = null;
            if (!sel.value) { const x = await db.from("diriginti").delete().eq("an_id", anCer).eq("clasa", cl); eroare = x.error; if (!eroare) dirDe.delete(cl); }
            else { const x = await db.from("diriginti").upsert({ an_id: anCer, clasa: cl, angajat_id: sel.value }, { onConflict: "an_id,clasa" }).select("id, clasa, angajat_id").single(); eroare = x.error; if (!eroare) dirDe.set(cl, x.data || { clasa: cl, angajat_id: sel.value }); }
            sel.disabled = !poate;
            if (eroare) { setVal(); return mesajPontaj("Nu am putut salva. Încearcă din nou."); }
            setVal(); r.classList.add("salvat"); setTimeout(() => r.classList.remove("salvat"), 1500);
            mesajPontaj("Salvat: clasa " + cl + ".", true); numar();
          });
          r.appendChild(sel); lista.appendChild(r);
        });
      }
  async function incarcaAngajati() {
        if (!anId) { $("ang-lista").replaceChildren(); $("ang-numar").textContent = ""; return; }
        const { data, error } = await db.from("angajati")
          .select("id, nume, sex, sters_la, persoana_id, persoane(cod), norme(id, loc, categorie, functie, ordine, doar_pco, angajat_de_la, angajat_pana_la, ore_lu, ore_ma, ore_mi, ore_jo, ore_vi)").eq("an_id", anId).order("nume");
        if (error) return mesajPontaj("Nu s-a putut încărca lista. Încearcă din nou.");
        angajati = data.sort((a, b) => colator.compare(a.nume, b.nume));
        deseneazaAngajati();
      }
  function deseneazaAngajati() {
        if (tabP === "istoric") return;
        const q = $("ang-cauta").value.trim().toLowerCase();
        const loc = $("ang-loc").value;
        const sterse = tabP === "sterse";
        const lista = $("ang-lista"); lista.replaceChildren();
        const vizibili = angajati.filter((a) => !!a.sters_la === sterse && (!q || a.nume.toLowerCase().includes(q)) &&
          (!loc || (a.norme || []).some((n) => n.loc === loc)));
        const faraProg = sterse ? 0 : vizibili.reduce((t, a) => t + (a.norme || []).filter((n) => (!loc || n.loc === loc) && !arePrograma(n) && !n.doar_pco).length, 0);
        $("ang-numar").textContent = vizibili.length + (vizibili.length === 1 ? " persoană" : " persoane") + (sterse ? " în Șterși" : "") + (faraProg ? " · " + faraProg + (faraProg === 1 ? " normă fără program" : " norme fără program") : "");
        if (sterse) { vizibili.forEach((a) => lista.appendChild(randSters(a))); return; }
        LOCURI.filter((l) => !loc || l === loc).forEach((l) => {
          const dinLoc = vizibili.filter((a) => (a.norme || []).some((n) => n.loc === l));
          if (!dinLoc.length) return;
          const sec = el("section", "bloc-loc l-" + l);
          const cap = el("div", "grup-loc"); cap.append(el("span", "", l), el("span", "nr-loc", dinLoc.length + (dinLoc.length === 1 ? " persoană" : " persoane")));
          sec.appendChild(cap);
          const cats = CATEGORII[l].slice();
          dinLoc.forEach((a) => a.norme.forEach((n) => { if (n.loc === l && !cats.includes(n.categorie)) cats.push(n.categorie); }));
          cats.forEach((c) => {
            const pers = dinLoc.filter((a) => a.norme.some((n) => n.loc === l && n.categorie === c));
            if (!pers.length) return;
            const ch = el("div", "grup-cat"); ch.append(el("span", "", c), el("span", "", String(pers.length)));
            sec.appendChild(ch);
            pers.forEach((a) => {
              const n = a.norme.find((x) => x.loc === l && x.categorie === c);
              const r = el("div", "ang-rand");
              const st = el("span", "ang-st"); st.appendChild(el("span", "ang-nume", a.nume));
              if (poateEdita()) st.appendChild(bifaSex(a));
              r.append(st);
              const alt = a.norme.filter((x) => x !== n && x.loc !== l).map((x) => x.loc);
              const zl = (t) => t.slice(8, 10) + "/" + t.slice(5, 7) + "/" + t.slice(0, 4);
              const per = n.angajat_de_la || n.angajat_pana_la ? (n.angajat_de_la ? "din " + zl(n.angajat_de_la) : "") + (n.angajat_de_la && n.angajat_pana_la ? " " : "") + (n.angajat_pana_la ? "până la " + zl(n.angajat_pana_la) : "") : "";
              const info = [n.functie, alt.length ? "și la " + [...new Set(alt)].join(", ") : "", per].filter(Boolean).join(" · ");
              const dr = el("span", "ang-dr");
              if (info) dr.append(el("span", "ang-info", info));
              dr.append(n.doar_pco ? el("span", "ang-prog", "doar plata cu ora" + (arePrograma(n) ? " · " + programText(n) : "")) : el("span", arePrograma(n) ? "ang-prog" : "ang-prog lipsa", arePrograma(n) ? programText(n) : "fără program"));
              r.append(dr);
              if (poateEdita()) {
                r.tabIndex = 0; r.setAttribute("role", "button");
                r.addEventListener("click", () => formAngajat(a));
                r.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); formAngajat(a); } });
              } else r.classList.add("citire");
              sec.appendChild(r);
            });
          });
          lista.appendChild(sec);
        });
      }
  function bifaSex(a) {
        const g = el("span", "ang-mf"); g.title = "Bărbat sau femeie";
        const cutii = {};
        [["m", "M"], ["f", "F"]].forEach(([v, t]) => {
          const et = document.createElement("label");
          const cb = document.createElement("input"); cb.type = "checkbox"; cb.value = v; cb.checked = a.sex === v;
          cb.setAttribute("aria-label", v === "m" ? "Bărbat" : "Femeie");
          cb.addEventListener("change", async () => {
            const nou = cb.checked ? v : null;
            Object.values(cutii).forEach((o) => { if (o !== cb) o.checked = false; });
            Object.values(cutii).forEach((o) => (o.disabled = true));
            const { error } = await db.from("angajati").update({ sex: nou }).eq("id", a.id);
            if (error) { mesajPontaj("Nu s-a putut salva. Încearcă din nou."); Object.values(cutii).forEach((o) => { o.checked = o.value === a.sex; o.disabled = false; }); return; }
            a.sex = nou; deseneazaAngajati();
          });
          et.append(cb, document.createTextNode(t)); g.appendChild(et); cutii[v] = cb;
        });
        ["click", "keydown"].forEach((ev) => g.addEventListener(ev, (e) => e.stopPropagation()));
        return g;
      }
  function randSters(a) {
        const r = el("div", "user");
        const top = el("div", "top"); top.append(el("div", "nm", a.nume)); r.appendChild(top);
        (a.norme || []).slice().sort((x, y) => x.ordine - y.ordine).forEach((n) => {
          const d = el("div", "norma");
          d.append(el("b", "", n.loc), document.createTextNode(" · " + n.categorie + (n.functie ? " · " + n.functie : "")));
          r.appendChild(d);
        });
        if (poateEdita()) {
          const ctl = el("div", "ctl");
          const re = el("button", "", "Restaurează"); re.type = "button";
          re.addEventListener("click", async () => {
            re.disabled = true;
            const { error } = await db.from("angajati").update({ sters_la: null }).eq("id", a.id);
            mesajPontaj(error ? "Restaurarea nu a reușit." : "Restaurat: " + a.nume, !error);
            incarcaAngajati();
          });
          ctl.appendChild(re);
          if (euRoluri.includes("administrator")) {
            const def = el("button", "off", "Șterge definitiv"); def.type = "button";
            let armat = false, timer = null;
            def.addEventListener("click", async () => {
              if (!armat) {
                armat = true; def.textContent = "Sigur? Nu se mai poate anula";
                timer = setTimeout(() => { armat = false; def.textContent = "Șterge definitiv"; }, 5000);
                return;
              }
              clearTimeout(timer); def.disabled = re.disabled = true;
              const { error } = await db.from("angajati").delete().eq("id", a.id);
              mesajPontaj(error ? "Ștergerea definitivă nu a reușit." : "Șters definitiv: " + a.nume, !error);
              incarcaAngajati();
            });
            ctl.appendChild(def);
          }
          r.appendChild(ctl);
        }
        return r;
      }
  async function incarcaIstoricPontaj() {
        const lista = $("ang-lista"); lista.replaceChildren(); $("ang-numar").textContent = "";
        if (!anId) return;
        const { data, error } = await db.from("istoric_pontaj").select("id, la, cine_nume, angajat_nume, actiune, detalii")
          .eq("an_id", anId).order("la", { ascending: false }).limit(150);
        if (error) return mesajPontaj("Nu s-a putut încărca istoricul. Încearcă din nou.");
        const admin = euRoluri.includes("administrator");
        if (!data.length) { lista.appendChild(el("p", "who", "Nu există nicio înregistrare.")); return; }
        if (admin) {
          const gol = el("button", "off golire", "Șterge tot istoricul acestui an"); gol.type = "button";
          let armat = false, timer = null;
          gol.addEventListener("click", async () => {
            if (!armat) {
              armat = true; gol.textContent = "Sigur? Se șterge tot istoricul";
              timer = setTimeout(() => { armat = false; gol.textContent = "Șterge tot istoricul acestui an"; }, 5000);
              return;
            }
            clearTimeout(timer); gol.disabled = true;
            const ids = data.map((x) => x.id);
            let eroare = false;
            for (const id of ids) { const { error: e } = await db.rpc("sterge_istoric_pontaj", { p_id: id }); if (e) { eroare = true; break; } }
            mesajPontaj(eroare ? "Ștergerea nu a reușit." : "Istoricul a fost șters.", !eroare);
            incarcaIstoricPontaj();
          });
          lista.appendChild(gol);
        }
        data.forEach((h) => {
          const r = el("div", "user");
          const top = el("div", "top");
          top.append(el("div", "nm", h.actiune + ": " + (h.angajat_nume || "—")), el("span", "badge", dataRo(h.la)));
          const sub = el("div", "sub", "De către: " + (h.cine_nume || "sistem") + (h.detalii ? " · " + h.detalii : ""));
          r.append(top, sub);
          if (admin) {
            const x = el("button", "sterge-rand", "Șterge"); x.type = "button";
            x.addEventListener("click", async () => {
              x.disabled = true;
              const { error: e } = await db.rpc("sterge_istoric_pontaj", { p_id: h.id });
              if (e) mesajPontaj("Ștergerea nu a reușit."); else r.remove();
            });
            r.appendChild(x);
          }
          lista.appendChild(r);
        });
      }
  function formAngajat(a) {
        const zona = $("ang-form-loc"); zona.replaceChildren();
        const f = el("div", "ang-form");
        f.appendChild(el("h3", "", a ? "Modifică angajatul" : "Adaugă angajat"));
        const lab = el("label", "", "Nume și prenume"); lab.setAttribute("for", "ang-nume");
        const nume = el("input"); nume.id = "ang-nume"; nume.maxLength = 100; nume.value = a ? a.nume : ""; nume.autocomplete = "off";
        f.append(lab, nume);
        let persSel = ""; // id-ul persoanei existente alese (gol = persoană nouă)
        if (!a) {
          const labP = el("label", "", "Persoana"); labP.setAttribute("for", "ang-pers");
          const selP = el("select"); selP.id = "ang-pers";
          const oNou = el("option", "", "Persoană nouă"); oNou.value = ""; selP.appendChild(oNou);
          selP.addEventListener("change", () => {
            persSel = selP.value;
            if (persSel) { nume.value = selP.options[selP.selectedIndex].dataset.nume; nume.disabled = true; } else { nume.disabled = false; }
          });
          f.insertBefore(labP, lab); f.insertBefore(selP, lab);
          (async () => { // persoanele care nu au nicio fișă în acest an (cele din „Șterși” se restaurează de acolo)
            const [pe, ac] = await Promise.all([db.from("persoane").select("id, nume, cod"), db.from("angajati").select("persoana_id").eq("an_id", anId)]);
            if (pe.error || ac.error) return;
            const ocupate = new Set((ac.data || []).map((x) => x.persoana_id));
            const nrNume = new Map(); (pe.data || []).forEach((x) => nrNume.set(x.nume, (nrNume.get(x.nume) || 0) + 1));
    (pe.data || []).filter((x) => !ocupate.has(x.id)).sort((x, y) => x.nume.localeCompare(y.nume, "ro")).forEach((x) => { const o = el("option", "", x.nume + (nrNume.get(x.nume) > 1 ? " · " + x.cod : "")); o.value = x.id; o.dataset.nume = x.nume; selP.appendChild(o); }); // codul intern apare doar la omonime
          })();
        }
        f.appendChild(el("label", "", "Norme (loc · categorie · funcția, dacă e cazul)"));
        const norme = el("div"); f.appendChild(norme);
        const stare = [];
  
        function adaugaNorma(n) {
          const s = Object.assign({ loc: LOCURI.includes($("ang-loc").value) ? $("ang-loc").value : "Centru", categorie: "", functie: "", ore: [null, null, null, null, null] }, n || {});
          stare.push(s);
          const box = el("div", "nr");
          const loc = el("select"); LOCURI.forEach((l) => loc.add(new Option(l, l))); loc.value = s.loc;
          const cat = el("select");
          const functie = el("input"); functie.placeholder = "Funcția"; functie.maxLength = 60; functie.value = s.functie || "";
          function umple() {
            cat.replaceChildren(); cat.add(new Option("Categoria", ""));
            (CATEGORII[loc.value] || []).forEach((c) => cat.add(new Option(c, c)));
            if (s.categorie && !(CATEGORII[loc.value] || []).includes(s.categorie)) cat.add(new Option(s.categorie, s.categorie));
            cat.value = s.categorie;
          }
          umple();
          loc.addEventListener("change", () => { s.loc = loc.value; if (!(CATEGORII[loc.value] || []).includes(s.categorie)) s.categorie = ""; umple(); });
          cat.addEventListener("change", () => { s.categorie = cat.value; });
          functie.addEventListener("input", () => { s.functie = functie.value; });
          const scoate = el("button", "off x", "✕"); scoate.type = "button"; scoate.setAttribute("aria-label", "Scoate norma");
          scoate.addEventListener("click", () => { s.elim = true; box.remove(); });
          const doar = el("label", "doar"); const doarCb = document.createElement("input"); doarCb.type = "checkbox"; doarCb.checked = !!s.doar_pco;
          doar.append(doarCb, document.createTextNode(" Doar plata cu ora (în foaie: total ore și zile lucrate după orar; plata cu ora, DT și PIP după formula pe zilele lucrătoare din lună)"));
          const per = el("div", "perioada");
          per.appendChild(el("span", "prog-et", "Angajat în perioada"));
          const dl = el("input"); dl.type = "date"; dl.value = s.angajat_de_la || ""; dl.setAttribute("aria-label", "Angajat de la");
          const dp = el("input"); dp.type = "date"; dp.value = s.angajat_pana_la || ""; dp.setAttribute("aria-label", "Angajat până la");
          dl.addEventListener("input", () => { s.angajat_de_la = dl.value || null; }); dp.addEventListener("input", () => { s.angajat_pana_la = dp.value || null; });
          per.append(el("span", "", "de la"), dl, el("span", "", "până la"), dp, el("span", "perioada-nota", "(gol = tot anul)"));
          const prog = el("div", "prog");
                  doarCb.addEventListener("change", () => { s.doar_pco = doarCb.checked; });
          prog.appendChild(el("span", "prog-et", "Program (ore)"));
          s.ore.forEach((v, zi) => {
            const w = el("label", "zi"); w.appendChild(el("span", "", ETZ[zi]));
            const inp = el("input"); inp.type = "number"; inp.min = "0"; inp.max = "24"; inp.step = "1"; inp.inputMode = "numeric";
            inp.value = v === null || v === undefined ? "" : v; inp.setAttribute("aria-label", NUME_ZILE[zi]);
            inp.addEventListener("input", () => { s.ore[zi] = inp.value === "" ? null : Number(inp.value); });
            w.appendChild(inp); prog.appendChild(w);
          });
          const opt = el("button", "mic", "5×8"); opt.type = "button"; opt.title = "8 ore, luni–vineri";
          opt.addEventListener("click", () => { s.ore = [8, 8, 8, 8, 8]; prog.querySelectorAll("input").forEach((i) => { i.value = 8; }); });
          prog.appendChild(opt);
          box.append(loc, cat, functie, scoate, doar, per, prog);
          norme.appendChild(box);
        }
        (a ? (a.norme || []).slice().sort((x, y) => x.ordine - y.ordine) : [{}]).forEach((n) => adaugaNorma(n.id ? { id: n.id, loc: n.loc, categorie: n.categorie, functie: n.functie || "", doar_pco: !!n.doar_pco, angajat_de_la: n.angajat_de_la || null, angajat_pana_la: n.angajat_pana_la || null, ore: oreDin(n).map((v) => (v === undefined ? null : v)) } : {}));
  
        const plus = el("button", "secondary", "+ Încă o normă"); plus.type = "button";
        plus.addEventListener("click", () => adaugaNorma());
        f.appendChild(plus);
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); f.appendChild(msg);
        const ctl = el("div", "ctl");
        const salv = el("button", "", "Salvează"); salv.type = "button";
        const anul = el("button", "secondary", "Renunță"); anul.type = "button";
        anul.addEventListener("click", () => zona.replaceChildren());
        salv.addEventListener("click", async () => {
          msg.className = "panel-msg"; msg.textContent = "";
          const n = nume.value.trim().replace(/\s+/g, " ");
          const active = stare.filter((s) => !s.elim);
          if (n.length < 3) { msg.textContent = "Scrie numele și prenumele."; return; }
          if (!active.length || active.some((s) => !s.categorie)) { msg.textContent = "Fiecare normă are nevoie de loc și categorie."; return; }
          if (active.some((s) => s.ore.some((v) => v !== null && (!Number.isInteger(v) || v < 0 || v > 24)))) { msg.textContent = "Orele din program sunt numere întregi între 0 și 24."; return; }
          if (active.some((s) => s.angajat_de_la && s.angajat_pana_la && s.angajat_pana_la < s.angajat_de_la)) { msg.textContent = "La perioada de angajare, data de sfârșit nu poate fi înaintea datei de început."; return; }
          salv.disabled = true;
          try {
            let id = a && a.id;
            if (a) {
              if (n !== a.nume) { const { error } = await db.from("angajati").update({ nume: n }).eq("id", id); if (error) throw error; }
            } else {
              const { data, error } = await db.rpc("angajat_creeaza", { p_nume: n, p_an: anId, p_persoana: persSel || null });
              if (error) throw error;
              id = data;
            }
            const scoase = stare.filter((s) => s.elim && s.id).map((s) => s.id);
            if (scoase.length) { const { error } = await db.from("norme").delete().in("id", scoase); if (error) throw error; }
            for (let i = 0; i < active.length; i++) {
              const s = active[i];
              const ore = s.ore.some((v) => v !== null) ? s.ore.map((v) => (v === null ? 0 : v)) : [null, null, null, null, null];
              const rand = { loc: s.loc, categorie: s.categorie, functie: (s.functie || "").trim() || null, ordine: i + 1, doar_pco: !!s.doar_pco, angajat_de_la: s.angajat_de_la || null, angajat_pana_la: s.angajat_pana_la || null };
              ZILE.forEach((z, zi) => { rand["ore_" + z] = ore[zi]; });
              const { error } = s.id ? await db.from("norme").update(rand).eq("id", s.id) : await db.from("norme").insert(Object.assign({ angajat_id: id }, rand));
              if (error) throw error;
            }
            zona.replaceChildren();
            mesajPontaj("Salvat: " + n, true);
            incarcaAngajati();
          } catch (e) {
            salv.disabled = false;
            msg.textContent = e && e.message && /^(Există|Persoana|Nu ai|Scrie|Anul)/.test(e.message) ? e.message : e && /norme_unica_pe_perioada/.test(e.message || "") ? "Există deja o normă cu același loc, aceeași categorie și aceeași perioadă. Șterge-o pe una dintre ele sau schimbă perioada." : "Nu s-a putut salva. Încearcă din nou.";
          }
        });
        ctl.append(salv, anul);
        if (a) {
          const sterge = el("button", "off", "Șterge angajatul"); sterge.type = "button";
          sterge.addEventListener("click", async () => {
            sterge.disabled = salv.disabled = true;
            const { error } = await db.from("angajati").update({ sters_la: new Date().toISOString() }).eq("id", a.id);
            if (error) { sterge.disabled = salv.disabled = false; msg.textContent = "Ștergerea nu a reușit."; return; }
            zona.replaceChildren();
            mesajPontaj(a.nume + " a fost mutat în „Șterși”. Îl poți restaura oricând.", true);
            incarcaAngajati();
          });
          ctl.appendChild(sterge);
        }
        f.appendChild(ctl);
        zona.appendChild(f);
        f.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  $("an-select").addEventListener("change", () => {
        anId = $("an-select").value;
        if (modPropriu) { incarcaFoaie(); return; }
        try { localStorage.setItem("anPontaj", anId); } catch (e) {}
        mesajPontaj("");
        actualizeazaAn(); incarcaTab();
        if (!$("plata-ora").classList.contains("hidden")) incarcaPCO();
        incarcaFoaie();
      });
  $("an-nou").addEventListener("click", () => {
        const f = $("an-nou-form"); f.classList.toggle("hidden");
        const a = anCurent();
        if (a) { const y = parseInt(a.denumire.slice(0, 4), 10) + 1; $("an-nou-nume").value = y + "–" + (y + 1); }
      });
  $("an-nou-renunta").addEventListener("click", () => $("an-nou-form").classList.add("hidden"));
  $("an-nou-salveaza").addEventListener("click", async () => {
        $("an-nou-salveaza").disabled = true;
        const { data, error } = await db.rpc("creeaza_an_scolar", {
          p_denumire: $("an-nou-nume").value,
          p_copiaza_din: $("an-nou-copie").checked && anId ? anId : null
        });
        $("an-nou-salveaza").disabled = false;
        if (error) {
          const m = error.message || "";
          return mesajPontaj(/^(Doar|Scrie|Acest)/.test(m) ? m : "Anul școlar nu a putut fi creat.");
        }
        $("an-nou-form").classList.add("hidden");
        mesajPontaj("Anul școlar a fost creat.", true);
        try { localStorage.setItem("anPontaj", data); } catch (e) {}
        incarcaAni(data);
      });
  let armatAn = false, timerAn = null;
  $("an-inchide").addEventListener("click", async () => {
        const a = anCurent(); if (!a) return;
        if (!a.inchis && !armatAn) {
          armatAn = true; $("an-inchide").textContent = "Sigur? Apasă din nou";
          timerAn = setTimeout(() => { armatAn = false; actualizeazaAn(); }, 10000);
          try {
            const y1 = Number(a.denumire.slice(0, 4)); const azi = iso(new Date()).slice(0, 7) + "-01";
            const { data: lr } = await db.from("pontaj_luni").select("luna, stare").eq("an_id", a.id);
            const inchise = new Set((lr || []).filter((x) => x.stare === "inchis").map((x) => x.luna));
            const neinchise = [];
            for (let k = 0; k < 12; k++) { const m = (8 + k) % 12, an = y1 + (8 + k >= 12 ? 1 : 0); const t = an + "-" + String(m + 1).padStart(2, "0") + "-01"; if (t <= azi && !inchise.has(t)) neinchise.push(numeLuna(t)); }
            mesajPontaj(neinchise.length
              ? "Atenție: aceste luni nu sunt închise: " + neinchise.join(", ") + ". După închiderea anului nu le mai poți închide, deci nu vor avea copie salvată a foii. Apasă din nou pe „Sigur?” ca să închizi anul, sau închide lunile mai întâi."
              : "Toate lunile până acum sunt închise. Apasă din nou pe „Sigur?” ca să închizi anul.");
          } catch (e) { /* mesajul de avertizare e doar informativ */ }
          return;
        }
        clearTimeout(timerAn); armatAn = false;
        const { error } = await db.from("ani_scolari").update({ inchis: !a.inchis }).eq("id", a.id);
        mesajPontaj(error ? "Modificarea nu a reușit." : (a.inchis ? "Anul a fost redeschis." : "Anul a fost închis."), !error);
        incarcaAni(a.id);
      });
  $("tab-pontaj").addEventListener("click", (ev) => {
        const b = ev.target.closest("button[data-v]"); if (!b) return;
        tabP = b.dataset.v;
        $("tab-pontaj").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        mesajPontaj("");
        incarcaTab();
      });
  const TIP_ZI = { legala: "Sărbătoare legală", men: "Liber MEN", alta: "Altă zi liberă" };
  const iso = (d) => d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  const dinIso = (t) => { const [y, m, z] = t.split("-").map(Number); return new Date(Date.UTC(y, m - 1, z)); };
  const dataLunga = (t) => dinIso(t).toLocaleDateString("ro-RO", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  async function incarcaCalendar() {
        const lista = $("str-lista"); lista.replaceChildren(); $("str-numar").textContent = "";
        const a = anStr(); if (!a) return;
        const [y1, y2] = a.denumire.split("–").map(Number);
        const { data, error } = await db.from("zile_libere").select("data, motiv, tip")
          .gte("data", y1 + "-09-01").lte("data", y2 + "-08-31").order("data");
        if (error) return mesajStr("Nu s-a putut încărca calendarul. Încearcă din nou.");
        const poate = poateModificaAng() && !a.inchis;
        if (poate) {
          const adauga = el("button", "", "+ Adaugă zi liberă"); adauga.type = "button";
          adauga.addEventListener("click", () => formZiLibera(y1, y2));
          lista.appendChild(adauga);
        }
        const luni = (t) => { const d = dinIso(t); const dow = d.getUTCDay(); return dow === 0 || dow === 6; };
        const lucr = data.filter((x) => !luni(x.data)).length;
        $("str-numar").textContent = data.length + " zile libere · " + lucr + " cad în zile lucrătoare · " + a.denumire;
        if (!data.length) lista.appendChild(el("p", "who", "Nu există zile libere pentru acest an școlar."));
        data.forEach((z) => {
          const r = el("div", "ang-rand citire");
          const st = el("div", "");
          st.appendChild(el("strong", "", dataLunga(z.data)));
          st.appendChild(el("div", "who", z.motiv + " · " + (TIP_ZI[z.tip] || z.tip) + (luni(z.data) ? " · weekend" : "")));
          r.appendChild(st);
          if (poate) {
            const sterge = el("button", "mic off", "Șterge"); sterge.type = "button";
            let armat = false, timer = null;
            sterge.addEventListener("click", async () => {
              if (!armat) { armat = true; sterge.textContent = "Sigur?"; timer = setTimeout(() => { armat = false; sterge.textContent = "Șterge"; }, 4000); return; }
              clearTimeout(timer); sterge.disabled = true;
              const { error: e } = await db.from("zile_libere").delete().eq("data", z.data);
              mesajStr(e ? "Ziua nu a putut fi ștearsă." : "Ziua liberă a fost ștearsă.", !e);
              incarcaCalendar();
            });
            r.appendChild(sterge);
          }
          lista.appendChild(r);
        });
      }
  const TIP_PER = { cursuri: "Cursuri (modul)", vacanta: "Vacanță", vacanta_mobila: "Vacanța mobilă", scoala_altfel: "Săptămâna „Școala Altfel”", saptamana_verde: "Săptămâna Verde", zi_fara_cursuri: "Zi fără cursuri", alta: "Altă perioadă" };
  const dataPer = (t) => dinIso(t).toLocaleDateString("ro-RO", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  const zileLucrPer = (p) => { let n = 0; for (let d = dinIso(p.de_la); iso(d) <= p.pana_la; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) n++; } return n; };
  const mesajStr = (text, ok) => { $("str-msg").textContent = text || ""; $("str-msg").className = "panel-msg" + (ok ? " ok" : ""); };
  async function incarcaStructuraModul() {
        mesajStr("");
        $("str-form-loc").replaceChildren();
        const { data, error } = await db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false });
        if (error || !data.length) return mesajStr("Anii școlari nu au putut fi încărcați.");
        const sel = $("str-an"); const vechi = sel.value; sel.replaceChildren();
        data.forEach((x) => sel.add(new Option(x.denumire + (x.inchis ? " · închis" : ""), x.id)));
        sel.value = data.some((x) => x.id === vechi) ? vechi : (data.find((x) => x.denumire === anulScolarZilei()) || data[0]).id;
        sel._ani = data;
        desenezStructura();
      }
  function desenezStructura() {
        const sel = $("str-an"); const a = (sel._ani || []).find((x) => x.id === sel.value); if (!a) return;
        $("str-form-loc").replaceChildren();
        $("str-lista").replaceChildren();
        const poate = poateModificaAng() && !a.inchis;
        if (tabS === "libere") return incarcaCalendar();
        if (tabS === "practica") return incarcaPracticaClase(a, poate);
        if (tabS === "orar") return incarcaOrar(a);
        const CFG = {
          structura: {},
          altfel: { filtru: (p) => p.tip === "scoala_altfel", buton: "+ Adaugă Școala Altfel", preset: { tip: "scoala_altfel", den: "Școala Altfel", pc: true }, gol: "Nu ai introdus încă săptămâna „Școala Altfel”." },
          verde: { filtru: (p) => p.tip === "saptamana_verde", buton: "+ Adaugă Săptămâna Verde", preset: { tip: "saptamana_verde", den: "Săptămâna Verde", pc: true }, gol: "Nu ai introdus încă Săptămâna Verde." }
        };
        incarcaStructura($("str-lista"), a, poate, CFG[tabS]);
      }
  const dataScurtaPr = (t) => Number(t.slice(8, 10)) + " " + LUNI_RO[Number(t.slice(5, 7)) - 1] + (t.slice(0, 4) !== "" ? " " + t.slice(0, 4) : "");
  async function angajatiAn(a) {
        return eticheteOmonime(await toate(() => db.from("angajati").select("id, nume, persoana_id, persoane(cod)").eq("an_id", a.id).is("sters_la", null).order("nume")));
      }
  async function incarcaPracticaClase(a, poate) {
        const lista = $("str-lista"); lista.replaceChildren();
        let rows, ang, structAn = [], libereAn = [];
        try {
          [rows, ang, structAn, libereAn] = await Promise.all([
            toate(() => db.from("practica_clase").select("id, clasa, angajat_id, de_la, pana_la").eq("an_id", a.id).is("sters_la", null).order("clasa").order("de_la").order("id")),
            angajatiAn(a),
            toate(() => db.from("structura_an").select("tip, denumire, de_la, pana_la").eq("an_id", a.id).is("sters_la", null).order("de_la")).catch(() => []),
            toate(() => db.from("zile_libere").select("data, motiv").order("data")).catch(() => [])
          ]);
        } catch (e) { return mesajStr("Practica comasată nu a putut fi încărcată."); }
        let vedere = "lista";
        const nume = new Map(ang.map((x) => [x.id, x.eticheta || x.nume]));
        const ordClasa = (c) => { const m = /^(\d+)(.*)$/.exec(c); return m ? [Number(m[1]), m[2]] : [99, c]; };
        const clase = [...new Set(rows.map((r) => r.clasa))].sort((x, y) => { const p = ordClasa(x), q = ordClasa(y); return p[0] - q[0] || p[1].localeCompare(q[1]); });
        const filtru = document.createElement("select"); filtru.setAttribute("aria-label", "Clasa");
        filtru.add(new Option("Toate clasele", "")); clase.forEach((c) => filtru.add(new Option("Clasa " + c, c)));
        const bara = el("div", "ang-filtre"); bara.appendChild(filtru); lista.appendChild(bara);
        const ved = el("div", "pr-vedere"); ved.setAttribute("role", "group"); ved.setAttribute("aria-label", "Cum vezi practica");
        [["lista", "Listă"], ["sapt", "Calendar pe săptămâni"], ["clase", "Pe clase, tot anul"]].forEach(([k, t]) => {
          const bt = el("button", "", t); bt.type = "button"; bt.dataset.v = k; bt.setAttribute("aria-pressed", String(k === vedere));
          bt.addEventListener("click", () => { vedere = k; ved.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === vedere))); deseneaza(); });
          ved.appendChild(bt);
        });
        lista.appendChild(ved);
        let butonAdauga = null;
        if (poate) {
          const b = el("button", "", "+ Adaugă perioadă de practică comasată"); b.type = "button"; butonAdauga = b;
          b.addEventListener("click", () => formPractica(a, null, rows, ang, () => incarcaPracticaClase(a, poate)));
          lista.appendChild(b);
        }
        const zona = el("div", ""); lista.appendChild(zona);
        const deseneaza = () => {
          zona.replaceChildren();
          if (butonAdauga) butonAdauga.style.display = vedere === "lista" ? "" : "none";
          if (vedere !== "lista") return deseneazaCalendarPractica(zona, a, rows.filter((r) => !filtru.value || r.clasa === filtru.value), nume, structAn, libereAn, vedere);
          const sel = rows.filter((r) => !filtru.value || r.clasa === filtru.value).sort((x, y) => { const p = ordClasa(x.clasa), q = ordClasa(y.clasa); return p[0] - q[0] || p[1].localeCompare(q[1]) || (x.de_la < y.de_la ? -1 : 1); });
          $("str-numar").textContent = sel.length + (sel.length === 1 ? " perioadă" : " perioade") + " · " + clase.length + " clase · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "");
          if (!sel.length) zona.appendChild(el("p", "who", "Nu ai introdus încă nicio perioadă de practică comasată."));
          let ultima = null;
          sel.forEach((p) => {
            if (p.clasa !== ultima) { ultima = p.clasa; const cap = el("div", "grup-clasa"); cap.append(el("strong", "", "Clasa " + p.clasa), el("span", "who", " · profesor de practică: " + (nume.get(p.angajat_id) || "—"))); zona.appendChild(cap); }
            const r = el("div", "ang-rand citire per-alta");
            const st = el("div", "");
            st.appendChild(el("strong", "", p.de_la === p.pana_la ? dataScurtaPr(p.de_la) : dataScurtaPr(p.de_la) + " – " + dataScurtaPr(p.pana_la)));
            const zl = zileLucrPer(p); st.appendChild(el("div", "who", zl + (zl === 1 ? " zi lucrătoare" : " zile lucrătoare")));
            r.appendChild(st);
            if (poate) {
              const ed = el("button", "mic", "Modifică"); ed.type = "button";
              ed.addEventListener("click", () => formPractica(a, p, rows, ang, () => incarcaPracticaClase(a, poate)));
              const sterge = el("button", "mic off", "Șterge"); sterge.type = "button";
              let armat = false, timer = null;
              sterge.addEventListener("click", async () => {
                if (!armat) { armat = true; sterge.textContent = "Sigur?"; timer = setTimeout(() => { armat = false; sterge.textContent = "Șterge"; }, 4000); return; }
                clearTimeout(timer); sterge.disabled = true;
                const { error } = await db.from("practica_clase").update({ sters_la: new Date().toISOString() }).eq("id", p.id);
                mesajStr(error ? "Perioada nu a putut fi ștearsă." : "Perioada a fost ștearsă.", !error);
                incarcaPracticaClase(a, poate);
              });
              r.append(ed, sterge);
            }
            zona.appendChild(r);
          });
        };
        filtru.addEventListener("change", deseneaza); deseneaza();
      }
  const LUNI_SCURT = ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sept.", "oct.", "nov.", "dec."], ZI_SCURT = ["lu", "ma", "mi", "jo", "vi"];
  const ordClasaPr = (c) => { const m = /^(\d+)(.*)$/.exec(c); return m ? [Number(m[1]), m[2]] : [99, c]; };
  const cmpClasaPr = (x, y) => { const p = ordClasaPr(x), q = ordClasaPr(y); return p[0] - q[0] || p[1].localeCompare(q[1], "ro", { numeric: true }); };
  function saptamaniPractica(structAn, libereAn, rows, nume) {
        const ZI = 86400000, U = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10));
        const dinU = (u) => { const d = new Date(u); return d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate()); };
        const capete = [...structAn.flatMap((x) => [x.de_la, x.pana_la]), ...rows.flatMap((r) => [r.de_la, r.pana_la])].filter(Boolean).sort();
        if (!capete.length) return [];
        const luniU = (u) => u - ((new Date(u).getUTCDay() + 6) % 7) * ZI;
        const sapt = []; let nr = 0;
        for (let u = luniU(U(capete[0])); u <= U(capete[capete.length - 1]); u += 7 * ZI) {
          const zile = [0, 1, 2, 3, 4].map((k) => dinU(u + k * ZI));
          const st = zile.map((z) => {
            const lib = libereAn.find((l) => l.data === z); if (lib) return { t: "liber", n: lib.motiv || "Zi liberă" };
            const vac = structAn.find((x) => /vacanta/.test(x.tip) && x.de_la <= z && z <= x.pana_la); if (vac) return { t: "vacanta", n: vac.denumire };
            const alt = structAn.find((x) => (x.tip === "scoala_altfel" || x.tip === "saptamana_verde") && x.de_la <= z && z <= x.pana_la); if (alt) return { t: "alt", n: alt.denumire };
            if (!structAn.some((x) => x.de_la <= z && z <= x.pana_la)) return { t: "afara", n: "" };
            return { t: "zi", n: "" };
          });
          const lucr = [0, 1, 2, 3, 4].filter((k) => !["liber", "vacanta", "afara"].includes(st[k].t));
          const motivFara = (st.find((x) => x.t === "vacanta") || st.find((x) => x.t === "liber") || { n: "" }).n;
          const alt = (st.find((x) => x.t === "alt") || {}).n || "";
          const pe = new Map();
          rows.forEach((r) => {
            const zl = lucr.filter((k) => r.de_la <= zile[k] && zile[k] <= r.pana_la); if (!zl.length) return;
            const c = pe.get(r.clasa) || { clasa: r.clasa, zile: new Set(), prof: new Set() }; zl.forEach((k) => c.zile.add(k)); const n = nume.get(r.angajat_id); if (n) c.prof.add(n); pe.set(r.clasa, c);
          });
          const dt = new Date(U(zile[3]));
          sapt.push({ de: zile[0], pana: zile[4], zile, lucr, nr: lucr.length ? ++nr : 0, fara: lucr.length ? "" : motivFara, alt, an: dt.getUTCFullYear(), luna: dt.getUTCMonth(), pr: [...pe.values()].map((c) => ({ clasa: c.clasa, zile: [...c.zile].sort(), prof: [...c.prof] })).sort((x, y) => cmpClasaPr(x.clasa, y.clasa)) });
        }
        return sapt;
      }
  const dataZLA = (t) => t.slice(8, 10) + "/" + t.slice(5, 7) + "/" + t.slice(0, 4);
  const zileScrise = (zl) => zl.length === 1 ? ZI_SCURT[zl[0]] : zl.every((k, i) => !i || k === zl[i - 1] + 1) ? ZI_SCURT[zl[0]] + "–" + ZI_SCURT[zl[zl.length - 1]] : zl.map((k) => ZI_SCURT[k]).join(", ");
  function tabelSaptPractica(sapt) {
        const t = el("table", "pr-tab"); const th = el("tr");
        ["Săptămâna", "De la", "Până la", "Clase la practică", "Profesori de practică"].forEach((x) => th.appendChild(el("th", "", x)));
        t.appendChild(el("thead")).appendChild(th);
        const tb = el("tbody");
        sapt.forEach((w) => {
          const r = el("tr", w.fara ? "pr-vac" : w.pr.length ? "pr-on" : "");
          r.appendChild(el("td", "pr-nr", w.nr ? "S" + w.nr : "–")); r.appendChild(el("td", "pr-per", dataZLA(w.de))); r.appendChild(el("td", "pr-per", dataZLA(w.pana)));
          if (!w.lucr.length) { const c = el("td", "pr-fara", (w.fara || "Fără cursuri")); c.colSpan = 2; r.appendChild(c); }
          else {
            const cl = el("td", "pr-cl");
            if (w.alt) cl.appendChild(el("span", "pr-alt", w.alt));
            w.pr.forEach((c) => { const ch = el("span", "pr-chip", c.clasa); if (c.zile.length < w.lucr.length) ch.appendChild(el("small", "", " " + zileScrise(c.zile))); cl.appendChild(ch); });
            if (!w.pr.length && !w.alt) cl.appendChild(el("span", "pr-gol", "—"));
            r.appendChild(cl);
            const pf = [...new Set(w.pr.flatMap((c) => c.prof))]; r.appendChild(el("td", "pr-pf", pf.join(", ")));
          }
          tb.appendChild(r);
        });
        t.appendChild(tb); return t;
      }
  function tabelClasePractica(sapt, rows, nume) {
        const clase = [...new Set(rows.map((r) => r.clasa))].sort(cmpClasaPr);
        const t = el("table", "pr-mat"); const h2 = el("tr");
        h2.appendChild(el("th", "pr-cl-th", "Clasa"));
        sapt.forEach((w) => { const c = el("th", "pr-zi-th" + (w.fara ? " pr-vac" : ""), w.nr ? "S" + w.nr : ""); c.title = dataZLA(w.de) + " – " + dataZLA(w.pana); h2.appendChild(c); });
        h2.appendChild(el("th", "pr-tot-th", "Zile"));
        const th = el("thead"); th.appendChild(h2); t.appendChild(th);
        const tb = el("tbody");
        clase.forEach((cl) => {
          const r = el("tr"); const prof = [...new Set(rows.filter((x) => x.clasa === cl).map((x) => nume.get(x.angajat_id)).filter(Boolean))];
          const c0 = el("th", "pr-cl-th"); c0.appendChild(el("b", "", cl)); if (prof.length) c0.appendChild(el("small", "", prof.join(", "))); r.appendChild(c0);
          let total = 0;
          sapt.forEach((w) => {
            const e = w.pr.find((x) => x.clasa === cl), td = el("td", w.fara ? "pr-vac" : e ? "pr-on" + (e.zile.length < w.lucr.length ? " pr-part" : "") : w.alt ? "pr-altc" : "");
            if (e) { total += e.zile.length; td.title = cl + " · " + dataZLA(w.de) + " – " + dataZLA(w.pana) + " · " + e.zile.length + (e.zile.length === 1 ? " zi" : " zile") + (e.zile.length < w.lucr.length ? " (" + zileScrise(e.zile) + ")" : ""); if (e.zile.length < w.lucr.length) td.textContent = String(e.zile.length); }
            r.appendChild(td);
          });
          r.appendChild(el("td", "pr-tot", String(total))); tb.appendChild(r);
        });
        t.appendChild(tb); return t;
      }
  function deseneazaCalendarPractica(zona, a, rows, nume, structAn, libereAn, mod) {
        const sapt = saptamaniPractica(structAn, libereAn, rows, nume), clase = new Set(rows.map((r) => r.clasa));
        const cuPr = sapt.filter((w) => w.pr.length).length;
        $("str-numar").textContent = cuPr + (cuPr === 1 ? " săptămână" : " săptămâni") + " cu practică · " + clase.size + " clase · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "");
        if (!rows.length || !sapt.length) { zona.appendChild(el("p", "who", "Nu ai introdus încă nicio perioadă de practică comasată.")); return; }
        const titlu = "Practică comasată · anul școlar " + a.denumire;
        const tip = el("button", "pr-tipar", "🖨 Tipărește"); tip.type = "button";
        tip.addEventListener("click", () => tiparestePractica(titlu, mod === "sapt" ? tabelSaptPractica(sapt) : tabelClasePractica(sapt, rows, nume), mod));
        zona.appendChild(tip);
        const leg = el("p", "who pr-leg", mod === "sapt" ? "S1, S2, S3… sunt săptămânile de școală, cu data de început și de sfârșit. Dacă o clasă are practică doar câteva zile din săptămână, sunt scrise zilele (lu, ma, mi…)." : "Fiecare coloană este o săptămână (S1, S2, S3…). Ține degetul sau mouse-ul pe o săptămână ca să vezi de când până când. Căsuța plină înseamnă practică toată săptămâna, cifra înseamnă câte zile a ținut practica. Pe telefon derulezi în lateral.");
        zona.appendChild(leg);
        const sc = el("div", "pr-scroll"); sc.appendChild(mod === "sapt" ? tabelSaptPractica(sapt) : tabelClasePractica(sapt, rows, nume)); zona.appendChild(sc);
      }
  function tiparestePractica(titlu, tabel, mod) {
        const vechi = $("tipar-practica"); if (vechi) vechi.remove();
        const st = document.createElement("style"); st.id = "tipar-practica-stil"; st.textContent = "@page { size: A4 landscape; margin: 10mm; }"; document.head.appendChild(st);
        const c = el("div", ""); c.id = "tipar-practica"; c.appendChild(el("h2", "", titlu)); c.appendChild(el("p", "", "Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești")); c.appendChild(tabel);
        __lab(c); document.body.classList.add("tipar-practica"); if (mod) document.body.dataset.prMod = mod;
        const curata = () => { document.body.classList.remove("tipar-practica"); const x = $("tipar-practica"); if (x) x.remove(); const y = $("tipar-practica-stil"); if (y) y.remove(); window.removeEventListener("afterprint", curata); };
        __ascult(window, "afterprint", curata); window.print(); setTimeout(() => { if (!window.matchMedia("print").matches) curata(); }, 1500);
      }
  function formPractica(a, p, rows, ang, dupa) {
        const [y1, y2] = a.denumire.split("–").map(Number);
        const zona = $("str-form-loc"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", p ? "Modifică perioada de practică comasată" : "Adaugă perioadă de practică comasată"));
        const camp = (et, input) => { const l = el("label", "", et); box.appendChild(l); box.appendChild(input); return input; };
        const toateCb = document.createElement("input"); toateCb.type = "checkbox";
        let lt = null;
        if (!p) {
          lt = el("label", "rand-grup"); lt.append(toateCb, document.createTextNode(" Pentru toate clasele (fiecare cu profesorul ei de practică), de ex. Școala Altfel sau Săptămâna Verde"));
          box.appendChild(lt);
        }
        const clasa = camp("Clasa (ex. 10D)", document.createElement("input")); clasa.maxLength = 30; clasa.autocomplete = "off"; clasa.setAttribute("list", "lista-clase");
        const dl = document.createElement("datalist"); dl.id = "lista-clase"; [...new Set(rows.map((r) => r.clasa))].forEach((c) => dl.appendChild(new Option(c))); box.appendChild(dl);
        const prof = camp("Profesor de practică", document.createElement("select"));
        prof.add(new Option("— alege —", "")); ang.forEach((x) => prof.add(new Option(x.etichetaCod || x.eticheta || x.nume, x.id)));
        const min = y1 + "-09-01", max = y2 + "-08-31";
        const de = camp("De la", document.createElement("input")); de.type = "date"; de.min = min; de.max = max;
        const pana = camp("Până la (inclusiv)", document.createElement("input")); pana.type = "date"; pana.min = min; pana.max = max;
        if (p) { clasa.value = p.clasa; prof.value = p.angajat_id; de.value = p.de_la; pana.value = p.pana_la; }
        if (lt) toateCb.addEventListener("change", () => { clasa.disabled = prof.disabled = toateCb.checked; });
        const ctl = el("div", "ctl");
        const ok = el("button", "", p ? "Salvează" : "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          if (!de.value || !pana.value) return mesajStr("Alege ambele date.");
          if (pana.value < de.value) return mesajStr("„Până la” nu poate fi înaintea datei de început.");
          let batch;
          if (toateCb.checked) {
            const pe = new Map(); rows.forEach((r) => pe.set(r.clasa, r.angajat_id));
            if (!pe.size) return mesajStr("Nu există încă nicio clasă cu profesor de practică.");
            batch = [...pe].map(([c, ang_id]) => ({ an_id: a.id, clasa: c, angajat_id: ang_id, de_la: de.value, pana_la: pana.value }));
          } else {
            const c = clasa.value.trim().replace(/\s+/g, "").toUpperCase();
            if (!c || !prof.value) return mesajStr("Scrie clasa și alege profesorul.");
            batch = [{ an_id: a.id, clasa: c, angajat_id: prof.value, de_la: de.value, pana_la: pana.value }];
          }
          ok.disabled = true;
          const { error } = p ? await db.from("practica_clase").update({ clasa: batch[0].clasa, angajat_id: batch[0].angajat_id, de_la: batch[0].de_la, pana_la: batch[0].pana_la }).eq("id", p.id)
            : await db.from("practica_clase").insert(batch);
          ok.disabled = false;
          if (error) return mesajStr("Perioada nu a putut fi salvată. Încearcă din nou.");
          zona.replaceChildren();
          mesajStr(p ? "Perioada a fost modificată." : batch.length === 1 ? "Perioada a fost adăugată." : batch.length + " perioade au fost adăugate.", true);
          dupa();
        });
        ctl.append(ok, nu); box.appendChild(ctl); zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  async function incarcaOrar(a) {
        const lista = $("str-lista"); lista.replaceChildren();
        let ang, rows;
        try {
          [ang, rows] = await Promise.all([angajatiAn(a), toate(() => db.from("orar_profesori").select("angajat_id, zi, ora, clasa").eq("an_id", a.id).order("angajat_id").order("zi").order("ora"))]);
        } catch (e) { return mesajStr("Orarul nu a putut fi încărcat."); }
        const pe = new Map(); rows.forEach((r) => { if (!pe.has(r.angajat_id)) pe.set(r.angajat_id, []); pe.get(r.angajat_id).push(r); });
        const cu = ang.filter((x) => pe.has(x.id));
        $("str-numar").textContent = cu.length + " profesori cu orar · " + rows.length + " ore pe săptămână · " + a.denumire;
        const bara = el("div", "ang-filtre");
        const sel = document.createElement("select"); sel.setAttribute("aria-label", "Profesor");
        sel.add(new Option("Alege profesorul", "")); cu.forEach((x) => sel.add(new Option((x.etichetaCod || x.eticheta || x.nume) + " (" + pe.get(x.id).length + " ore)", x.id)));
        bara.appendChild(sel); lista.appendChild(bara);
        const zona = el("div", ""); lista.appendChild(zona);
        const deseneaza = () => {
          zona.replaceChildren();
          if (!sel.value) return zona.appendChild(el("p", "who", "Alege un profesor ca să vezi orarul lui pe clase."));
          const ore = pe.get(sel.value) || [];
          const ZL = ["Luni", "Marți", "Miercuri", "Joi", "Vineri"];
          const { de: deS, max } = limiteOrar(ore);
          const t = el("table", "orar-t"); const th = el("tr"); th.appendChild(el("th", "", ""));
          for (let h = deS; h <= max; h++) th.appendChild(el("th", "", String(h)));
          t.appendChild(el("thead")).appendChild(th);
          const tb = el("tbody");
          ZL.forEach((zn, i) => { const tr = el("tr"); tr.appendChild(el("th", "", zn)); for (let h = deS; h <= max; h++) { const r = ore.find((x) => x.zi === i + 1 && x.ora === h); tr.appendChild(el("td", r ? "plin" : "", r ? r.clasa : "")); } tb.appendChild(tr); });
          t.appendChild(tb);
          const sc = el("div", "foaie-scroll"); sc.appendChild(t); zona.appendChild(sc);
          const nrc = new Map(); ore.forEach((r) => nrc.set(r.clasa, (nrc.get(r.clasa) || 0) + 1));
          zona.appendChild(el("p", "who", "Ore pe clase: " + [...nrc].sort((x, y) => x[0].localeCompare(y[0], "ro", { numeric: true })).map(([c, n]) => c + " – " + n).join(" · ")));
        };
        sel.addEventListener("change", deseneaza); deseneaza();
      }
  let tabS = "structura";
  const anStr = () => { const sel = $("str-an"); return (sel._ani || []).find((x) => x.id === sel.value) || null; };
  $("tab-str").addEventListener("click", (ev) => {
        const b = ev.target.closest("button[data-v]"); if (!b) return;
        tabS = b.dataset.v;
        $("tab-str").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        mesajStr(""); desenezStructura();
      });
  let vedereStr = "lista";
  function vedereStructura(sec, a, poate, cfg) {
        const ved = el("div", "pr-vedere"); ved.setAttribute("role", "group"); ved.setAttribute("aria-label", "Cum vezi structura anului");
        [["lista", "Listă"], ["sapt", "Calendar pe săptămâni"]].forEach(([k, t]) => {
          const bt = el("button", "", t); bt.type = "button"; bt.setAttribute("aria-pressed", String(k === vedereStr));
          bt.addEventListener("click", () => { if (vedereStr === k) return; vedereStr = k; incarcaStructura(sec, a, poate, cfg); });
          ved.appendChild(bt);
        });
        return ved;
      }
  function tabelStructuraAn(sapt, structAn, libereAn) {
        const t = el("table", "pr-tab"); const th = el("tr");
        ["Săptămâna", "De la", "Până la", "Perioada", "Ce are săptămâna", "Zile de școală"].forEach((x) => th.appendChild(el("th", "", x)));
        t.appendChild(el("thead")).appendChild(th);
        const tb = el("tbody");
        sapt.forEach((w) => {
          const acopera = (x) => w.zile.map((z, k) => (x.de_la <= z && z <= x.pana_la ? k : -1)).filter((k) => k >= 0);
          const arataZile = (ks) => ks.length === 5 ? "" : " (" + zileScrise(ks) + ")";
          const perioade = [...new Set(structAn.filter((x) => (x.tip === "cursuri" || x.tip === "alta") && acopera(x).length).map((x) => x.denumire))];
          const evenim = [];
          structAn.filter((x) => ["vacanta", "vacanta_mobila", "scoala_altfel", "saptamana_verde", "zi_fara_cursuri"].includes(x.tip)).forEach((x) => { const ks = acopera(x); if (ks.length) evenim.push(x.denumire + arataZile(ks)); });
          const lib = new Map(); libereAn.forEach((l) => { const k = w.zile.indexOf(l.data); if (k >= 0) { const m = l.motiv || "Zi liberă"; lib.set(m, [...(lib.get(m) || []), k]); } });
          lib.forEach((ks, m) => evenim.push(m + " (" + zileScrise(ks) + ")"));
          const special = !!w.alt;
          const r = el("tr", !w.lucr.length ? "pr-vac" : special ? "pr-on" : "");
          r.appendChild(el("td", "pr-nr", w.nr ? "S" + w.nr : "–")); r.appendChild(el("td", "pr-per", dataZLA(w.de))); r.appendChild(el("td", "pr-per", dataZLA(w.pana)));
          r.appendChild(el("td", "", perioade.join(", ") || "—"));
          const ce = el("td", "pr-cl"); if (evenim.length) evenim.forEach((x) => ce.appendChild(el("span", "pr-alt", x))); else ce.appendChild(el("span", "pr-gol", w.lucr.length ? "—" : "Nu e în nicio perioadă introdusă")); r.appendChild(ce);
          r.appendChild(el("td", "pr-per", String(w.lucr.length)));
          tb.appendChild(r);
        });
        t.appendChild(tb); return t;
      }
  async function incarcaStructura(sec, a, poate, cfg) {
        cfg = cfg || {};
        sec.replaceChildren();
        if (!cfg.filtru && vedereStr === "sapt") {
          let sa = [], li = [];
          try {
            [sa, li] = await Promise.all([
              toate(() => db.from("structura_an").select("tip, denumire, de_la, pana_la").eq("an_id", a.id).is("sters_la", null).order("de_la")),
              toate(() => db.from("zile_libere").select("data, motiv").order("data")).catch(() => [])
            ]);
          } catch (e) { sec.appendChild(el("p", "who", "Structura anului școlar nu a putut fi încărcată.")); return; }
          sec.appendChild(vedereStructura(sec, a, poate, cfg));
          const sapt = saptamaniPractica(sa, li, [], new Map());
          $("str-numar").textContent = sapt.filter((w) => w.nr).length + " săptămâni de școală · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "");
          if (!sapt.length) { sec.appendChild(el("p", "who", "Nu ai introdus încă nicio perioadă pentru acest an școlar.")); return; }
          const tip = el("button", "pr-tipar", "🖨 Tipărește"); tip.type = "button";
          tip.addEventListener("click", () => tiparestePractica("Structura anului școlar " + a.denumire, tabelStructuraAn(sapt, sa, li), "sapt"));
          sec.appendChild(tip);
          sec.appendChild(el("p", "who pr-leg", "S1, S2, S3… sunt săptămânile de școală (luni–vineri), cu data de început și de sfârșit. Vacanțele nu primesc număr."));
          const sc = el("div", "pr-scroll"); sc.appendChild(tabelStructuraAn(sapt, sa, li)); sec.appendChild(sc);
          return;
        }
        if (!cfg.filtru) sec.appendChild(vedereStructura(sec, a, poate, cfg));
        let { data, error } = await db.from("structura_an").select("id, tip, denumire, de_la, pana_la, practica_comasata")
          .eq("an_id", a.id).is("sters_la", null).order("de_la");
        if (error) { sec.appendChild(el("p", "who", "Structura anului școlar nu a putut fi încărcată.")); return; }
        data = cfg.filtru ? data.filter(cfg.filtru) : data;
        if (poate) {
          const b = el("button", "", cfg.buton || "+ Adaugă perioadă"); b.type = "button";
          b.addEventListener("click", () => formStructura(a, null, () => incarcaStructura(sec, a, poate, cfg), cfg.preset));
          sec.appendChild(b);
        }
        const nrp = data.filter((p) => p.practica_comasata).length;
        $("str-numar").textContent = data.length + (data.length === 1 ? " perioadă" : " perioade") + (cfg.filtru ? "" : " · " + nrp + " cu practică comasată") + " · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "");
        if (!data.length) sec.appendChild(el("p", "who", cfg.gol || "Nu ai introdus încă nicio perioadă pentru acest an școlar."));
        data.forEach((p) => {
          const r = el("div", "ang-rand citire per-" + p.tip);
          const st = el("div", "");
          st.appendChild(el("strong", "", p.denumire));
          const interval = p.de_la === p.pana_la ? dataPer(p.de_la) : dataPer(p.de_la) + " – " + dataPer(p.pana_la);
          st.appendChild(el("div", "who", (TIP_PER[p.tip] || p.tip) + " · " + interval + (zileLucrPer(p) ? " · " + zileLucrPer(p) + (zileLucrPer(p) === 1 ? " zi lucrătoare" : " zile lucrătoare") : "")));
          if (p.practica_comasata) st.appendChild(el("span", "eticheta-pc", "Practică comasată"));
          r.appendChild(st);
          if (poate) {
            const ed = el("button", "mic", "Modifică"); ed.type = "button";
            ed.addEventListener("click", () => formStructura(a, p, () => incarcaStructura(sec, a, poate, cfg), cfg.preset));
            const sterge = el("button", "mic off", "Șterge"); sterge.type = "button";
            let armat = false, timer = null;
            sterge.addEventListener("click", async () => {
              if (!armat) { armat = true; sterge.textContent = "Sigur?"; timer = setTimeout(() => { armat = false; sterge.textContent = "Șterge"; }, 4000); return; }
              clearTimeout(timer); sterge.disabled = true;
              const { error: e } = await db.from("structura_an").update({ sters_la: new Date().toISOString() }).eq("id", p.id);
              mesajStr(e ? "Perioada nu a putut fi ștearsă." : "Perioada a fost ștearsă.", !e);
              incarcaStructura(sec, a, poate, cfg);
            });
            r.append(ed, sterge);
          }
          sec.appendChild(r);
        });
      }
  function formStructura(a, p, dupa, preset) {
        const [y1, y2] = a.denumire.split("–").map(Number);
        const zona = $("str-form-loc"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", p ? "Modifică perioada" : "Adaugă perioadă"));
        const camp = (et, input) => { const l = el("label", "", et); box.appendChild(l); box.appendChild(input); return input; };
        const tip = camp("Tip", document.createElement("select"));
        Object.keys(TIP_PER).forEach((k) => tip.add(new Option(TIP_PER[k], k)));
        const den = camp("Denumire (ex. Modulul 1, Vacanța de iarnă)", document.createElement("input")); den.maxLength = 100; den.autocomplete = "off";
        const min = y1 + "-09-01", max = y2 + "-08-31";
        const de = camp("De la", document.createElement("input")); de.type = "date"; de.min = min; de.max = max;
        const pana = camp("Până la (inclusiv)", document.createElement("input")); pana.type = "date"; pana.min = min; pana.max = max;
        const lc = el("label", "rand-grup");
        const pc = document.createElement("input"); pc.type = "checkbox";
        lc.append(pc, document.createTextNode(" Elevii de liceu și școală profesională fac practică comasată în această perioadă"));
        box.appendChild(lc);
        if (p) { tip.value = p.tip; den.value = p.denumire; de.value = p.de_la; pana.value = p.pana_la; pc.checked = p.practica_comasata; }
        else if (preset) { tip.value = preset.tip; den.value = preset.den || ""; pc.checked = !!preset.pc; }
        if (!p) tip.addEventListener("change", () => { if (!den.value) den.value = TIP_PER[tip.value].replace(" (modul)", ""); if (tip.value === "scoala_altfel" || tip.value === "saptamana_verde") pc.checked = true; });
        const ctl = el("div", "ctl");
        const ok = el("button", "", p ? "Salvează" : "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          const nume = den.value.trim();
          if (!nume || !de.value || !pana.value) return mesajStr("Completează denumirea și ambele date.");
          if (pana.value < de.value) return mesajStr("„Până la” nu poate fi înaintea datei de început.");
          const rand = { tip: tip.value, denumire: nume, de_la: de.value, pana_la: pana.value, practica_comasata: pc.checked };
          ok.disabled = true;
          const { error } = p ? await db.from("structura_an").update(rand).eq("id", p.id)
            : await db.from("structura_an").insert({ ...rand, an_id: a.id });
          ok.disabled = false;
          if (error) return mesajStr("Perioada nu a putut fi salvată. Încearcă din nou.");
          zona.replaceChildren();
          mesajStr(p ? "Perioada a fost modificată." : "Perioada a fost adăugată.", true);
          dupa();
        });
        ctl.append(ok, nu); box.appendChild(ctl);
        zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  function formZiLibera(y1, y2) {
        const zona = $("str-form-loc"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", "Adaugă zi liberă"));
        const camp = (et, input) => { const l = el("label", "", et); box.appendChild(l); box.appendChild(input); return input; };
        const min = y1 + "-09-01", max = y2 + "-08-31";
        const de = camp("Data (sau prima zi, dacă sunt mai multe)", document.createElement("input")); de.type = "date"; de.min = min; de.max = max;
        const pana = camp("Până la (opțional, pentru mai multe zile la rând)", document.createElement("input")); pana.type = "date"; pana.min = min; pana.max = max;
        const motiv = camp("Motiv (ex. Zi liberă stabilită de minister)", document.createElement("input")); motiv.maxLength = 80; motiv.autocomplete = "off";
        const tip = camp("Tip", document.createElement("select"));
        [["men", "Liber MEN"], ["legala", "Sărbătoare legală"], ["alta", "Altă zi liberă"]].forEach(([v, t]) => tip.add(new Option(t, v)));
        box.appendChild(el("p", "who", "Se adaugă doar zilele de luni până vineri; weekendurile sunt oricum libere."));
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          const m = motiv.value.trim();
          if (!de.value || !m) return mesajStr("Alege data și scrie motivul.");
          const sfarsit = pana.value || de.value;
          if (sfarsit < de.value) return mesajStr("„Până la” nu poate fi înaintea datei de început.");
          const rows = [];
          for (let d = dinIso(de.value); iso(d) <= sfarsit && rows.length < 120; d.setUTCDate(d.getUTCDate() + 1)) {
            const dow = d.getUTCDay();
            if (dow !== 0 && dow !== 6) rows.push({ data: iso(d), motiv: m, tip: tip.value });
          }
          if (!rows.length) return mesajStr("Intervalul ales cade doar în weekend.");
          ok.disabled = true;
          const { error } = await db.from("zile_libere").upsert(rows, { onConflict: "data" });
          ok.disabled = false;
          if (error) return mesajStr("Zilele nu au putut fi adăugate. Încearcă din nou.");
          zona.replaceChildren();
          mesajStr(rows.length === 1 ? "Ziua liberă a fost adăugată." : rows.length + " zile libere au fost adăugate.", true);
          incarcaCalendar();
        });
        ctl.append(ok, nu); box.appendChild(ctl);
        zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  const COD_ZIUA = ["CO", "CM", "BP", "AM", "M", "PRM", "PRB", "I", "O", "N", "L", "PCO"];
  const COD_ABSENTA = ["CO", "CM", "BP", "AM", "M", "CCC", "I", "O", "N"];
  const LIT_ZI = ["D", "L", "M", "M", "J", "V", "S"];
  let lunaSel = null, foaie = null;
  const poatePontaj = () => ["administrator", "director", "director_adjunct", "secretariat", "contabilitate"].some((r) => euRoluri.includes(r));
  const foaieDeschisa = () => !!(foaie && poatePontaj() && anCurent() && !anCurent().inchis && foaie.stare !== "inchis");
  const numeLuna = (t) => LUNI_RO[Number(t.slice(5, 7)) - 1] + " " + t.slice(0, 4);
  const luniaPlatii = (t) => { const m = Number(t.slice(5, 7)), y = Number(t.slice(0, 4)); return m === 12 ? LUNI_RO[0] + " " + (y + 1) : LUNI_RO[m] + " " + y; };
  function luniAn(a) {
        const y1 = Number(a.denumire.slice(0, 4)), l = [];
        for (let k = 0; k < 12; k++) { const m = (8 + k) % 12, an = y1 + (8 + k >= 12 ? 1 : 0); l.push(an + "-" + String(m + 1).padStart(2, "0") + "-01"); }
        return l;
      }
  async function toate(fabrica) {
        const out = [];
        for (let de = 0; ; de += 1000) {
          const { data, error } = await fabrica().range(de, de + 999);
          if (error) throw error;
          out.push(...data);
          if (data.length < 1000) break;
        }
        return out;
      }
  function pregatesteLuni() {
        const a = anCurent(); if (!a) return;
        const luni = modPropriu ? inchiseMele.filter((x) => x.an_id === anId).map((x) => x.luna).sort() : luniAn(a);
        const sel = $("luna-select"); sel.replaceChildren();
        luni.forEach((t) => sel.add(new Option(numeLuna(t), t)));
        let salvat = ""; try { salvat = localStorage.getItem("lunaPontaj") || ""; } catch (e) {}
        const azi = iso(new Date()).slice(0, 7) + "-01";
        lunaSel = luni.includes(lunaSel) ? lunaSel : luni.includes(salvat) ? salvat : luni.includes(azi) ? azi : modPropriu ? luni[luni.length - 1] : luni[0];
        sel.value = lunaSel;
      }
  async function incarcaFoaie() {
        if (modAdmin) return;
        const cont = $("foaie");
        if (!anId || !anCurent()) { cont.replaceChildren(); return; }
        pregatesteLuni();
        const start = lunaSel;
        const y = Number(start.slice(0, 4)), m = Number(start.slice(5, 7));
        const nz = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const sfarsit = start.slice(0, 8) + String(nz).padStart(2, "0");
        $("luna-info").textContent = "Luna " + numeLuna(start) + " · se plătește în " + luniaPlatii(start) + (m === 8 ? " (în anul școlar următor)" : "");
        cont.replaceChildren(el("p", "who", "Se încarcă…"));
        const cerere = ++cerereFoaie;
        try {
          let D, r0, snap, stareLuna, pr = null;
          if (modPropriu) {
            const { data: rp, error: e0 } = await db.rpc("pontaj_propriu", { p_an: anId, p_luna: start });
            if (e0) throw e0;
            if (cerere !== cerereFoaie) return;
            if (!rp || !rp.gasit) { cont.replaceChildren(el("p", "who", rp ? "Nu figurezi în lista de angajați a acestei luni." : "Pontajul acestei luni nu este închis.")); return; }
            pr = rp; snap = true; stareLuna = "inchis"; r0 = { nr_inregistrare: rp.nr_inregistrare, data_inregistrare: rp.data_inregistrare };
            D = { ang: rp.ang, manual: rp.manual, libere: rp.libere, inloc: rp.inloc, pco: rp.pco, faraPco: !!rp.faraPco, orar: rp.orar, pract: rp.pract, vac: rp.vac, ccc: rp.ccc, fp: rp.fp };
          } else {
          const [ang, manual, libere, tabele, luniRand, inloc, orarRows, practRows, vacRows, cccRows, fpRows] = await Promise.all([
            toate(() => db.from("angajati").select("id, nume, persoana_id, persoane(cod), norme(id, loc, categorie, functie, ordine, doar_pco, angajat_de_la, angajat_pana_la, ore_lu, ore_ma, ore_mi, ore_jo, ore_vi)").eq("an_id", anId).is("sters_la", null).order("nume")),
            toate(() => db.from("pontaj_manual").select("norma_id, zi, valoare, ore_n").gte("zi", start).lte("zi", sfarsit).order("norma_id").order("zi")),
            toate(() => db.from("zile_libere").select("data, motiv, tip").gte("data", start).lte("data", sfarsit).order("data")),
            db.from("pco_tabele").select("id, valabil_de").eq("an_id", anId).lte("valabil_de", start).order("valabil_de", { ascending: false }).limit(1),
            db.from("pontaj_luni").select("stare, instantaneu, nr_inregistrare, data_inregistrare").eq("an_id", anId).eq("luna", start).limit(1),
            toate(() => db.from("pontaj_inlocuiri").select("id, norma_id, tip, de_la, pana_la, inlocuitor_angajat_id, inlocuitor_nume, ore, ore_clase, partial").is("sters_la", null).lte("de_la", sfarsit).gte("pana_la", start).order("de_la").order("id")),
            toate(() => db.from("orar_profesori").select("angajat_id, zi, ora, clasa").eq("an_id", anId).order("angajat_id").order("zi").order("ora")),
            toate(() => db.from("practica_clase").select("clasa, angajat_id, de_la, pana_la").eq("an_id", anId).is("sters_la", null).lte("de_la", sfarsit).gte("pana_la", start).order("clasa").order("de_la").order("id")),
            toate(() => db.from("structura_an").select("tip, denumire, de_la, pana_la").eq("an_id", anId).is("sters_la", null).in("tip", ["vacanta", "vacanta_mobila"]).lte("de_la", sfarsit).gte("pana_la", start).order("de_la").order("id")),
            toate(() => db.from("concedii_lungi").select("angajat_id, tip, de_la, pana_la, inlocuitor_angajat_id, toate_orele, clase").eq("an_id", anId).is("sters_la", null).lte("de_la", sfarsit).gte("pana_la", start).order("de_la").order("id")),
            toate(() => db.from("pontaj_fara_pco").select("norma_id, zi").gte("zi", start).lte("zi", sfarsit).order("norma_id").order("zi"))
          ]);
          if (tabele.error || luniRand.error) throw (tabele.error || luniRand.error);
          eticheteOmonime(ang);
          const tab = tabele.data && tabele.data[0];
          const pcoVal = tab ? await toate(() => db.from("pco_valori").select("angajat_id, loc, pco, dt, pip").eq("tabel_id", tab.id).order("angajat_id")) : [];
          if (cerere !== cerereFoaie) return;
          r0 = luniRand.data && luniRand.data[0];
          snap = r0 && r0.stare === "inchis" && r0.instantaneu && r0.instantaneu.ang ? r0.instantaneu : null;
          D = snap ? { ang: snap.ang, manual: snap.manual || [], libere: snap.libere || [], inloc: snap.inloc || [], pco: snap.pco || [], faraPco: !!snap.faraPco, orar: snap.orar || [], pract: snap.pract || [], vac: snap.vac || [], ccc: snap.ccc || [], fp: snap.fp || [] } : { ang, manual, libere, inloc, pco: pcoVal, faraPco: !tab, orar: orarRows, pract: practRows, vac: vacRows, ccc: cccRows, fp: fpRows };
          stareLuna = (luniRand.data && luniRand.data[0] && luniRand.data[0].stare) || "in_lucru";
          }
          foaie = {
            start, nz, ang: D.ang, deLaInstantaneu: !!snap,
            manual: new Map(D.manual.map((x) => [x.norma_id + "|" + x.zi, x.valoare])),
            fp: new Set(D.fp.map((x) => x.norma_id + "|" + x.zi)),
            oreN: new Map(D.manual.filter((x) => x.ore_n).map((x) => [x.norma_id + "|" + x.zi, x.ore_n])),
            libere: new Map(D.libere.map((x) => [x.data, x])),
            inloc: D.inloc,
            pco: new Map(D.pco.map((v) => [v.angajat_id + "|" + v.loc, v])),
            stare: stareLuna, propriuId: pr ? pr.propriu_id : null,
            faraPco: D.faraPco, orar: D.orar, pract: D.pract, vacRanduri: D.vac, ccc: D.ccc
          };
          foaie.ajust = calculeazaAjustari(D, start, sfarsit);
          $("inreg-nr").value = (r0 && r0.nr_inregistrare) || ""; $("inreg-data").value = (r0 && r0.data_inregistrare) || "";
          const poateInreg = poatePontaj() && anCurent() && !anCurent().inchis; $("inreg-nr").disabled = !poateInreg; $("inreg-data").disabled = !poateInreg;
          foaie.vac = new Map(); foaie.vacPerioade = [];
          D.vac.forEach((v) => {
            const de = v.de_la < start ? start : v.de_la, pana = v.pana_la > sfarsit ? sfarsit : v.pana_la; let n = 0;
            for (let d = dinIso(de); iso(d) <= pana; d.setUTCDate(d.getUTCDate() + 1)) {
              const w = d.getUTCDay(), z = iso(d);
              if (w !== 0 && w !== 6 && !foaie.libere.has(z)) { foaie.vac.set(z, v.denumire); n++; }
            }
            foaie.vacPerioade.push({ nume: v.denumire, de, pana, n });
          });
          foaie.absente = new Map();
          D.inloc.forEach((q) => {
            if (q.partial) return;
            for (let d = dinIso(q.de_la < start ? start : q.de_la); iso(d) <= q.pana_la && iso(d) <= sfarsit; d.setUTCDate(d.getUTCDate() + 1)) {
              const w = d.getUTCDay(), z = iso(d);
              if (w !== 0 && w !== 6 && !foaie.libere.has(z)) {
                const pers = D.ang.find((p) => (p.norme || []).some((n) => n.id === q.norma_id));
                (pers ? pers.norme : [{ id: q.norma_id }]).forEach((n) => foaie.absente.set(n.id + "|" + z, q.tip));
              }
            }
          });
          (D.ccc || []).forEach((cc) => {
            const pers = D.ang.find((p) => p.id === cc.angajat_id); if (!pers) return;
            for (let d = dinIso(cc.de_la < start ? start : cc.de_la); iso(d) <= cc.pana_la && iso(d) <= sfarsit; d.setUTCDate(d.getUTCDate() + 1)) {
              const w = d.getUTCDay(), z = iso(d);
              if (w !== 0 && w !== 6 && !foaie.libere.has(z)) (pers.norme || []).forEach((n) => foaie.absente.set(n.id + "|" + z, cc.tip));
            }
          });
          deseneazaFoaia();
          if (!modPropriu) incarcaCCC();
        } catch (e) {
          if (cerere === cerereFoaie) cont.replaceChildren(el("p", "who", "Nu s-a putut încărca foaia. Încearcă din nou."));
        }
      }
  let cerereFoaie = 0;
  const ETICHETA_STARE = { in_lucru: "În lucru", predat: "Predat", inchis: "Închis" };
  function deseneazaStare() {
        const z = $("luna-stare"); z.replaceChildren();
        if (!foaie || !anCurent()) return;
        const st = foaie.stare;
        const badge = el("span", "stare-eticheta st-" + st, "Stare: " + ETICHETA_STARE[st]); z.appendChild(badge);
        const buton = (text, fn, clasa) => { const b = el("button", clasa || "", text); b.type = "button"; b.addEventListener("click", fn); z.appendChild(b); };
        if (st === "inchis") {
          z.appendChild(el("span", "who", "Foaia este salvată așa cum a fost la închidere și nu se mai modifică."));
          if (poateAni() && !anCurent().inchis) buton("Redeschide luna", () => confirmaStare("in_lucru"), "b-portocaliu");
          return;
        }
        if (!poatePontaj()) return;
        if (st === "in_lucru") buton("Marchează ca predat", () => seteazaStare("predat"), "b-verde");
        else buton("Înapoi în lucru", () => seteazaStare("in_lucru"), "b-portocaliu");
        if (poateAni() && !anCurent().inchis) buton("Închide luna", () => confirmaStare("inchis"), "b-rosu");
      }
  async function seteazaStare(stare, instantaneu) {
        const rand = { an_id: anId, luna: lunaSel, stare, instantaneu: instantaneu || null };
        const { error } = await db.from("pontaj_luni").upsert(rand, { onConflict: "an_id,luna" });
        if (error) { mesajPontaj("Starea lunii nu a putut fi schimbată.", false); return false; }
        mesajPontaj("Luna este acum: " + ETICHETA_STARE[stare].toLowerCase() + ".", true);
        await incarcaFoaie(); return true;
      }
  function instantaneuFoaie() {
        return { versiune: 1, fp: [...foaie.fp].map((k) => ({ norma_id: k.split("|")[0], zi: k.split("|")[1] })), ang: foaie.ang, manual: [...foaie.manual].map(([k, v]) => ({ norma_id: k.split("|")[0], zi: k.split("|")[1], valoare: v, ore_n: foaie.oreN.get(k) || null })), libere: [...foaie.libere.values()], inloc: foaie.inloc, pco: [...foaie.pco.values()], faraPco: foaie.faraPco, orar: foaie.orar, pract: foaie.pract, vac: foaie.vacRanduri, ccc: foaie.ccc, salvat_la: new Date().toISOString() };
      }
  function confirmaStare(stare) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        const inchide = stare === "inchis";
        cutie.appendChild(el("h3", "", inchide ? "Închizi luna " + numeLuna(foaie.start) + "?" : "Redeschizi luna " + numeLuna(foaie.start) + "?"));
        cutie.appendChild(el("p", "who", inchide
          ? "Foaia se salvează exact așa cum arată acum (angajați, program, zile libere, plata cu ora, concedii). După închidere nu se mai poate modifica, iar schimbările de program sau de zile libere de mai târziu nu o afectează."
          : "Luna redevine „în lucru”, iar foaia salvată la închidere se șterge. Foaia se recalculează din datele curente."));
        const ctl = el("div", "ctl");
        const ok = el("button", "", inchide ? "Da, închide luna" : "Da, redeschide"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const inst = inchide ? instantaneuFoaie() : null;
          const bun = await seteazaStare(stare, inst);
          if (bun) zona.classList.add("hidden"); else ok.disabled = false;
        });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  const ORE_PRACTICA = 6, MAX_ZI = 12;
  function calculeazaAjustari(D, start, sfarsit) {
        const aj = new Map();
        if (!D.pract.length && !(D.ccc || []).length) return aj;
        const tinta = new Map();
        D.ang.forEach((p) => {
          const nn = (p.norme || []).slice().sort((x, y) => x.ordine - y.ordine);
          const t = nn.find((n) => n.loc === "Centru") || nn[0];
          if (t) tinta.set(p.id, t.id);
        });
        const orarPe = new Map();
        D.orar.forEach((r) => { const k = r.angajat_id + "|" + r.zi; if (!orarPe.has(k)) orarPe.set(k, []); orarPe.get(k).push(r.clasa); });
        const adauga = (nid, z, v, tip, clasa, ce) => { const k = nid + "|" + z; const c = aj.get(k) || { minus: 0, plus: 0, dm: [], dp: [] }; c[tip] += v; (tip === "minus" ? c.dm : c.dp).push({ clasa, v, ce }); aj.set(k, c); };
        D.pract.forEach((pr) => {
          for (let d = dinIso(pr.de_la < start ? start : pr.de_la); iso(d) <= pr.pana_la && iso(d) <= sfarsit; d.setUTCDate(d.getUTCDate() + 1)) {
            const w = d.getUTCDay(); if (w === 0 || w === 6) continue;
            const z = iso(d);
            if (D.libere.some((x) => x.data === z)) continue;
            D.ang.forEach((p) => {
              const t = tinta.get(p.id); if (!t) return;
              if ((p.norme || []).some((n) => n.categorie === "Directori")) return; // directorii rămân cu 8 ore pe zi
              const nr = (orarPe.get(p.id + "|" + w) || []).filter((c) => c === pr.clasa).length;
              if (nr) adauga(t, z, nr, "minus", pr.clasa);
            });
            const tp = tinta.get(pr.angajat_id); if (tp) adauga(tp, z, ORE_PRACTICA, "plus", pr.clasa);
          }
        });
        // Concediu pentru creșterea copilului: înlocuitorul preia toate orele sau doar orele claselor alese.
        (D.ccc || []).forEach((cc) => {
          const dest = cc.inlocuitor_angajat_id && tinta.get(cc.inlocuitor_angajat_id);
          const sursa = D.ang.find((p) => p.id === cc.angajat_id);
          if (!dest || !sursa) return;
          for (let d = dinIso(cc.de_la < start ? start : cc.de_la); iso(d) <= cc.pana_la && iso(d) <= sfarsit; d.setUTCDate(d.getUTCDate() + 1)) {
            const w = d.getUTCDay(); if (w === 0 || w === 6) continue;
            const z = iso(d);
            if (D.libere.some((x) => x.data === z)) continue;
            const inPr = (c) => D.pract.some((pr) => pr.clasa === c && pr.de_la <= z && pr.pana_la >= z); // orele claselor aflate în practică dispar
            const orar = orarPe.get(sursa.id + "|" + w) || [];
            const ore = cc.toate_orele
              ? Math.max(0, (sursa.norme || []).reduce((t, n) => t + (Number(n["ore_" + ZILE[w - 1]]) || 0), 0) - orar.filter(inPr).length)
              : orar.filter((c) => (cc.clase || []).includes(c) && !inPr(c)).length;
            if (ore) adauga(dest, z, ore, "plus", null, "preluate de la " + sursa.nume);
          }
        });
        aj.forEach((c) => { if (c.plus > MAX_ZI) { c.plus = MAX_ZI; c.plafon = true; } });
        return aj;
      }
  function valoareAutomata(n, t) {
        const dow = dinIso(t).getUTCDay();
        if (dow === 0 || dow === 6) return null;
        const lib = foaie.libere.get(t);
        if (lib) return "L";
        const v = n["ore_" + ZILE[dow - 1]];
        const aj = foaie.ajust && foaie.ajust.get(n.id + "|" + t);
        if (aj) { const baza = v === null || v === undefined ? 0 : Number(v); const nou = Math.max(0, baza - aj.minus) + aj.plus; return String(nou); }
        return v === null || v === undefined ? null : String(v);
      }
  const inAfara = (n, t) => !!((n.angajat_de_la && t < n.angajat_de_la) || (n.angajat_pana_la && t > n.angajat_pana_la));
  const arataValoare = (n, t) => {
        if (inAfara(n, t)) return { v: null, man: false, out: true };
        const mv = foaie.manual.get(n.id + "|" + t); if (mv !== undefined) return { v: mv, man: true };
        const ab = foaie.absente && foaie.absente.get(n.id + "|" + t); if (ab) return { v: ab, man: false };
        return { v: valoareAutomata(n, t), man: false, aj: foaie.ajust && foaie.ajust.get(n.id + "|" + t) };
      };
  const COD_NUME = { CO: "Concediu de odihnă", CM: "Concediu medical", BP: "Boală profesională", AM: "Accident de muncă", M: "Maternitate", CCC: "Concediu pentru creșterea copilului", PRM: "Program redus maternitate", PRB: "Program redus boală", I: "Învoiri", O: "Obligații cetățenești", N: "Absențe nemotivate", L: "Zi liberă (sărbătoare legală, liber stabilit de minister sau altă zi liberă)", PCO: "Plata cu ora" };
  const CATEGORII_PE_FUNCTII = ["Directori", "Didactic auxiliar", "Nedidactic"];
  function textVacante() {
        const p = foaie.vacPerioade || []; if (!p.length) return "";
        const zi = (t) => Number(t.slice(8, 10)), luna = (t) => LUNI_RO[Number(t.slice(5, 7)) - 1];
        const total = p.reduce((t, x) => t + x.n, 0);
        return "Vacanță școlară în această lună (zilele cu fundal bej): " + p.map((x) => (x.de === x.pana ? zi(x.de) + " " + luna(x.de) : zi(x.de) + " " + luna(x.de) + " – " + zi(x.pana) + " " + luna(x.pana)) + " – " + x.nume + " (" + x.n + (x.n === 1 ? " zi lucrătoare)" : " zile lucrătoare)")).join("; ") + (p.length > 1 ? ". În total: " + total + " zile lucrătoare de vacanță școlară." : ".");
      }
  function textLibere() {
        const lis = [...foaie.libere.values()].filter((x) => { const w = dinIso(x.data).getUTCDay(); return w !== 0 && w !== 6; }).sort((p, q) => (p.data < q.data ? -1 : 1));
        return lis.length ? "Zile libere în această lună: " + lis.map((x) => Number(x.data.slice(8, 10)) + " " + LUNI_RO[Number(x.data.slice(5, 7)) - 1] + " – " + x.motiv).join("; ") + "." : "";
      }
  function deseneazaFoaia() {
        const cont = $("foaie");
        const poz = [...cont.querySelectorAll(".foaie-scroll")].map((x) => [x.scrollLeft, x.scrollTop]);
        cont.replaceChildren();
        const { start, nz } = foaie;
        const zile = []; for (let d = 1; d <= nz; d++) { const t = start.slice(0, 8) + String(d).padStart(2, "0"); zile.push({ d, t, dow: dinIso(t).getUTCDay() }); }
        const randuri = [];
        foaie.ang.filter((p) => !foaie.propriuId || p.id === foaie.propriuId).forEach((p) => (p.norme || []).forEach((n) => randuri.push({ p, n })));
        const primar = new Map();
        randuri.forEach((r) => { const k = r.p.id + "|" + r.n.loc; const c = primar.get(k); if (!c || r.n.ordine < c.ordine) primar.set(k, r.n); });
        const edit = foaieDeschisa();
        // Coloanele de la sfârșit: [titlu, cheie, mereu vizibilă]
        const COL = [["Total ore lucrate", "total", true], ["Zile lucrate", "lucr", true], ["Plata cu ora", "pco", false], ["DT", "dt", false], ["PIP", "pip", false],
          ["Concediu de odihnă", "CO", false], ["Concediu medical", "CM", false], ["Boală profesională", "BP", false], ["Accident de muncă", "AM", false], ["Maternitate", "M", false], ["Concediu creștere copil", "CCC", false],
          ["Învoiri", "I", false], ["Ore învoite", "oreI", false], ["Obligații cetățenești", "O", false], ["Absențe nemotivate", "N", false], ["Ore nemotivate", "oreNem", false], ["Total zile nelucrate", "nelucr", false]];
        let nrRanduri = 0;
        randuri.forEach((r) => {
            let total = 0, lucr = 0, lucrPco = 0, cuOra = 0, oreI = 0, oreNem = 0; const cod = {}; const celule = [];
            zile.forEach((z) => {
              const { v, man, aj, out } = arataValoare(r.n, z.t);
              const lib = foaie.libere.has(z.t); const sapt = z.dow !== 0 && z.dow !== 6;
              const auto = Number(valoareAutomata(r.n, z.t)) || 0;
              const oreN = foaie.oreN.get(r.n.id + "|" + z.t) || "";
              const esteInv = (o) => /(^|,)!/.test(o || "");
              const taiat = !!(man && v && ((/^\d+$/.test(v) && Number(v) < auto) || v === "N"));
              const fp = foaie.fp.has(r.n.id + "|" + z.t);
              celule.push({ z, v, man, lib, sapt, aj, out, taiat, auto, oreN, fp });
              if (taiat && esteInv(oreN) && /^\d+$/.test(v)) oreI += Math.max(0, auto - Number(v));
              if (taiat && !esteInv(oreN)) oreNem += v === "N" ? auto : /^\d+$/.test(v) ? Math.max(0, auto - Number(v)) : 0; // ore tăiate: absențe nemotivate (la câteva ore sau pe toată ziua)
              if (v && /^\d+$/.test(v)) { total += Number(v); if (Number(v) > 0) cuOra++; }
              if (v && COD_ABSENTA.includes(v)) cod[v] = (cod[v] || 0) + 1;
              if (sapt && !lib && !out && !(taiat && v === "0") && !(v && COD_ABSENTA.includes(v))) { lucr++; if (!fp) lucrPco++; }
            });
            const pc = primar.get(r.p.id + "|" + r.n.loc) === r.n ? foaie.pco.get(r.p.id + "|" + r.n.loc) : null;
            const luna = (x) => (pc && +x ? String(Math.round(Number((+x * lucrPco * 0.2).toFixed(6)))) : "");
            const doarP = !!r.n.doar_pco;
            const val = { oreI: oreI || "", oreNem: oreNem || "", total: total || "", lucr: doarP ? cuOra : lucr, pco: doarP ? (total || "") : (pc ? luna(pc.pco) : ""), dt: pc ? luna(pc.dt) : "", pip: pc ? luna(pc.pip) : "" };
            // Doar plata cu ora: Total ore lucrate = suma orelor din foaie; Zile lucrate = zilele cu cel puțin o oră; DT și PIP = ore pe săptămână × (0,2 × zile lucrătoare din lună); Plata cu ora = rotunjit(DT + PIP).
            if (doarP) {
              const dtR = pc && +pc.dt ? +pc.dt * lucrPco * 0.2 : 0, pipR = pc && +pc.pip ? +pc.pip * lucrPco * 0.2 : 0;
              val.dt = Math.round(Number(dtR.toFixed(6))) || ""; val.pip = Math.round(Number(pipR.toFixed(6))) || "";
              val.pco = Math.round(Number((dtR + pipR).toFixed(6))) || "";
            } else if (pc) {
              // Ceilalți: Plata cu ora cuprinde DT și PIP (pco din tabel = orele fără DT/PIP).
              const t3 = (+val.pco || 0) + (+val.dt || 0) + (+val.pip || 0);
              val.pco = t3 || "";
            }
            COD_ABSENTA.forEach((c) => { val[c] = cod[c] || ""; });
            val.nelucr = COD_ABSENTA.reduce((t, c) => t + (cod[c] || 0), 0) || "";
            r.celule = celule; r.val = val;
          });
        // Pontaj general: o singură linie pe persoană, cu orele din toate structurile adunate.
        const dupaP = new Map();
        randuri.forEach((r) => { if (!dupaP.has(r.p.id)) dupaP.set(r.p.id, []); dupaP.get(r.p.id).push(r); });
        const general = [...dupaP.values()].map((rs) => {
          const celule = rs[0].celule.map((c0, i) => {
            const toate = rs.map((r) => r.celule[i]);
            const coduri = toate.map((x) => x.v).filter((x) => x && !/^\d+$/.test(x));
            const nums = toate.map((x) => x.v).filter((x) => x && /^\d+$/.test(x));
            const v = coduri.length ? (coduri.find((x) => x !== "L") || coduri[0]) : nums.length ? String(nums.reduce((t, x) => t + Number(x), 0)) : null;
            return { z: c0.z, v, man: toate.some((x) => x.man), lib: c0.lib, sapt: c0.sapt, out: toate.every((x) => x.out), taiat: toate.some((x) => x.taiat), fp: toate.some((x) => x.fp), oreN: toate.map((x) => x.oreN).filter(Boolean).join(","), auto: toate.reduce((t, x) => t + (x.auto || 0), 0), aj: (toate.find((x) => x.aj && !x.man) || {}).aj };
          });
          const val = {}; let total = 0, lucr = 0, oreI = 0, oreNem = 0; const cod = {};
          celule.forEach((c) => {
            if (c.taiat && /(^|,)!/.test(c.oreN || "") && c.v && /^\d+$/.test(c.v)) oreI += Math.max(0, c.auto - Number(c.v));
            if (c.taiat && !/(^|,)!/.test(c.oreN || "")) oreNem += c.v === "N" ? c.auto : c.v && /^\d+$/.test(c.v) ? Math.max(0, c.auto - Number(c.v)) : 0;
            if (c.v && /^\d+$/.test(c.v)) total += Number(c.v);
            if (c.v && COD_ABSENTA.includes(c.v)) cod[c.v] = (cod[c.v] || 0) + 1;
            if (c.sapt && !c.lib && !c.out && !(c.taiat && c.v === "0") && !(c.v && COD_ABSENTA.includes(c.v))) lucr++;
          });
          const suma = (k) => rs.reduce((t, r) => t + (+r.val[k] || 0), 0) || "";
          val.oreI = oreI || ""; val.oreNem = oreNem || ""; val.total = total || ""; val.lucr = rs.some((r) => r.n.doar_pco) ? Math.max(...rs.map((r) => +r.val.lucr || 0)) : lucr;
          val.pco = suma("pco"); val.dt = suma("dt"); val.pip = suma("pip");
          COD_ABSENTA.forEach((c) => { val[c] = cod[c] || ""; });
          val.nelucr = COD_ABSENTA.reduce((t, c) => t + (cod[c] || 0), 0) || "";
          return { p: rs[0].p, n: rs[0].n, celule, val };
        }).sort((x, y) => colator.compare(x.p.nume, y.p.nume));
        const sectiuni = LOCURI.map((l) => ({ loc: l, rows: randuri.filter((r) => r.n.loc === l), general: false }));
        if (!foaie.propriuId) sectiuni.push({ loc: "Pontaj general", rows: general, general: true });
        sectiuni.forEach(({ loc, rows: dinLoc, general: esteGeneral }) => {
          if (!dinLoc.length) return;
          const vizibile = COL.filter(([, k, mereu]) => mereu || randuri.some((r) => r.val[k] !== "" && r.val[k] !== undefined));
          const editS = edit && !esteGeneral;
          const sec = el("section", "bloc-loc l-" + (esteGeneral ? "General" : loc));
          sec.dataset.foaie = loc;
          const ant = el("div", "antet-tipar");
          const sus = el("div", "ant-sus");
          const logo = el("img", "ant-logo"); logo.src = "logo-scoala.jpg"; logo.alt = "Sigla școlii";
          const scoala = el("div", "ant-scoala"); scoala.append(el("div", "ant-nume", "Liceul Tehnologic „Victor Mihăilescu Craiu”"), el("small", "", "Comuna Belcești, județul Iași"));
          const stanga = el("div", "ant-stanga"); stanga.append(logo, scoala);
          const inreg = el("div", "ant-inreg"); inreg.append(document.createTextNode("Nr. înregistrare: "), el("span", "ant-nr", "…………"), document.createTextNode(" din "), el("span", "ant-data", "……………"));
          sus.append(stanga, inreg);
          ant.append(sus, el("div", "ant-titlu", "FOAIE COLECTIVĂ DE PREZENȚĂ"), el("div", "ant-sub", "Luna " + numeLuna(start)), el("div", "ant-libere", textLibere()), el("div", "ant-libere ant-vacante", textVacante()));
          sec.appendChild(ant);
          sec.appendChild(el("div", "grup-loc", esteGeneral ? "Pontaj general" : NUME_LOC[loc]));
          const sc = el("div", "foaie-scroll");
          const tb = el("table", "foaie-t");
          const th = el("thead"); const hr = el("tr");
          hr.appendChild(el("th", "nr", "Nr. crt."));
          hr.appendChild(el("th", "nm", "Nume și prenume"));
          zile.forEach((z) => {
            const c = el("th", "zi-cap" + (z.dow === 0 || z.dow === 6 ? " we" : ""));
            c.appendChild(el("div", "", String(z.d))); c.appendChild(el("div", "lz", LIT_ZI[z.dow]));
            const lz = foaie.libere.get(z.t); if (lz) { c.title = lz.motiv; c.classList.add("lib"); }
            else if (foaie.vac.has(z.t)) { c.title = foaie.vac.get(z.t) + " (vacanță școlară)"; c.classList.add("vac"); }
            if (editS && poateModificaAng() && z.dow !== 0 && z.dow !== 6) { c.classList.add("clicabil"); c.title = (lz ? lz.motiv + " – " : "") + "apasă pentru a seta zi liberă"; c.addEventListener("click", () => deschideZiLibera(z.t)); }
            hr.appendChild(c);
          });
          vizibile.forEach(([titlu]) => { const c = el("th", "tot-cap"); c.appendChild(el("span", "vt", titlu)); hr.appendChild(c); });
          th.appendChild(hr); tb.appendChild(th);
          const body = el("tbody");
          let nr = 0;
          const latime = 2 + zile.length + vizibile.length;
          const antet = (text, cls) => { const cr = el("tr", cls); const c = el("td", "titlu intreg", text); c.colSpan = latime; cr.append(c); body.appendChild(cr); };
          const deseneazaRand = (r, ix) => {
            nr++; if (!esteGeneral) nrRanduri++;
            const tr = el("tr", ix % 2 ? "z2" : "");
            tr.appendChild(el("td", "nr", String(nr)));
            tr.appendChild(el("td", "nm", r.p.nume));
            r.celule.forEach(({ z, v, man, lib, sapt, aj, out, taiat, auto, fp, oreN }) => {
              const td = el("td", "zi" + (!sapt ? " we" : "") + (lib && sapt && !out ? " lib" : "") + (out && sapt ? " afara" : "") + (taiat ? (/(^|,)!/.test(oreN || "") ? " inv" : " taiat") : v === "I" ? " inv" : "") + (fp ? " fp" : "") + (sapt && !lib && !out && foaie.vac.has(z.t) ? " vac" : "") + (man ? " man" : "") + (aj && !man ? " ajust" : "") + (v && !/^\d+$/.test(v) ? " cod" : "") + (v === "CCC" ? " ccc" : ""), v || "");
              if (v && /^\d+$/.test(v) && +v > MAX_ZI) { td.classList.add("depasit"); td.title = "Atenție: peste " + MAX_ZI + " ore într-o zi"; }
              if (aj && !man) td.title = "Ore ajustate" + (aj.minus ? " · − " + aj.minus + " ore de predare" : "") + (aj.plus ? " · + " + aj.plus + " ore adăugate" : "");
              if (v && COD_NUME[v]) td.title = COD_NUME[v];
              if (fp) td.title = (td.title ? td.title + " · " : "") + "Nu se numără la plata cu ora (PCO, DT, PIP)";
              if (taiat) {
                const nI = auto - Number(v), orePl = nI === 1 ? " oră" : " ore";
                if (v === "N") td.title = "Absență nemotivată pe toată ziua";
                else if (/(^|,)!/.test(oreN || "")) td.title = "Învoire aprobată: " + nI + orePl + " (" + oreN.replace(/(^|,)!/g, "$1").split(",").filter(Boolean).map((x) => { const [o, c] = x.split(":"); return "ora " + o + ", clasa " + c; }).join("; ") + "). Au rămas " + v + " din " + auto + " ore.";
                else td.title = "Absență nemotivată la " + nI + orePl + " (era " + auto + " în program)";
              }
              const lz = foaie.libere.get(z.t); if (lz && sapt) td.title = lz.motiv;
              if (editS) td.addEventListener("click", () => deschideEditor(r, z.t));
              else td.style.cursor = "default";
              tr.appendChild(td);
            });
            vizibile.forEach(([, k]) => tr.appendChild(el("td", "tot", String(r.val[k]))));
            body.appendChild(tr);
          };
          if (esteGeneral) dinLoc.forEach((r, ix) => deseneazaRand(r, ix));
          else {
            const categorii = [...new Set([...(CATEGORII[loc] || []), ...dinLoc.map((r) => r.n.categorie)])];
            categorii.forEach((cat) => {
              const grup = dinLoc.filter((r) => r.n.categorie === cat).sort((a, b) => colator.compare(a.p.nume, b.p.nume) || a.n.ordine - b.n.ordine);
              if (!grup.length) return;
              antet(cat, "cat");
              const peFunctii = CATEGORII_PE_FUNCTII.includes(cat) && grup.some((r) => r.n.functie);
              const functii = peFunctii ? [...new Set(grup.map((r) => r.n.functie || ""))].sort((a, b) => colator.compare(a, b)) : [null];
              functii.forEach((fn) => {
                const subgrup = fn === null ? grup : grup.filter((r) => (r.n.functie || "") === fn);
                if (fn) antet(fn, "sub");
                subgrup.forEach((r, ix) => deseneazaRand(r, ix));
              });
            });
          }
          tb.appendChild(body); sc.appendChild(tb); sec.appendChild(sc);
          { // coloana numelor: exact cât cel mai lung nume (pentru tipar)
            const cv = document.createElement("canvas").getContext("2d");
            cv.font = "700 " + (6.5 * 96 / 72) + "px " + getComputedStyle(document.body).fontFamily;
            const px = Math.max(...dinLoc.map((r) => cv.measureText(r.p.nume).width), cv.measureText("Nume și prenume").width);
            tb.style.setProperty("--nm-w", (px * 25.4 / 96 + 3.2).toFixed(1) + "mm"); tb.style.setProperty("--nm-px", Math.ceil(px * 1.58 + 20) + "px");
          }
          if (!esteGeneral) sectiuniInlocuiri(sec, loc, zile, vizibile.length, edit, randuri);
          const ultimul = [...sec.querySelectorAll("table.foaie-t")].pop();
          if (ultimul) [...ultimul.querySelectorAll("tbody tr")].slice(-2).forEach((t) => t.classList.add("tine-cu-semn"));
          const sem = el("div", "semnaturi-tipar");
          SEMNATURI.forEach(([t, f, nume]) => { const d = el("div", ""); d.appendChild(el("div", "sem-t", t)); d.appendChild(el("div", "sem-t", f || "\u00a0")); d.appendChild(el("div", "sem-nume", nume)); sem.appendChild(d); });
          sec.appendChild(sem);
          cont.appendChild(sec);
        });
        sectiunePractica(cont, randuri);
        $("foaie-libere").textContent = textLibere();
        $("foaie-vacante").textContent = textVacante();
        $("inloc-btns").classList.toggle("hidden", !(edit && poateModificaAng()));
        deseneazaStare(); arataTipariri(); arataModificari();
        $("foaie-numar").textContent = nrRanduri + (nrRanduri === 1 ? " rând" : " rânduri") + (foaie.stare === "inchis" ? " · luna este închisă" : "") + (foaie.faraPco ? " · nu există tabel de plata cu ora valabil în această lună" : "") + (!edit && foaie.stare !== "inchis" && poatePontaj() ? " · anul școlar este închis" : "");
        [...cont.querySelectorAll(".foaie-scroll")].forEach((x, i) => { if (poz[i]) { x.scrollLeft = poz[i][0]; x.scrollTop = poz[i][1]; } });
      }
  const ZI_SC = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
  function sectiunePractica(cont0, randuri) {
        const cccLuna = foaie.ccc || [];
        const taieri = new Map();
        randuri.forEach((r) => r.celule.forEach((c) => { if (c.taiat) { const a = taieri.get(r.p.id) || { p: r.p, zile: [] }; a.zile.push({ z: c.z.t, auto: c.auto, v: c.v, oreN: c.oreN }); taieri.set(r.p.id, a); } }));
        const normeDupa = new Map(randuri.map((r) => [r.n.id, r]));
        const dd = (t) => Number(t.slice(8, 10)) + " " + LUNI_RO[Number(t.slice(5, 7)) - 1];
        const nume = new Map(foaie.ang.map((p) => [p.id, p.eticheta || p.nume]));
        const start = foaie.start, sf = start.slice(0, 8) + String(foaie.nz).padStart(2, "0");
        const perioade = (foaie.pract || []).filter((x) => x.pana_la >= start && x.de_la <= sf).sort((a, b) => (a.de_la < b.de_la ? -1 : 1));
        const pe = new Map();
        foaie.ajust.forEach((c, k) => { const [nid, z] = k.split("|"); const r = normeDupa.get(nid); if (!r) return; const a = pe.get(r.p.id) || { p: r.p, n: r.n, zile: [] }; a.zile.push({ z, c }); pe.set(r.p.id, a); });
        // Concedii medicale și învoiri (cu înlocuitori), plus alte modificări manuale
        const urm = (z) => { const d = dinIso(z); do { d.setUTCDate(d.getUTCDate() + 1); } while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || foaie.libere.has(iso(d))); return iso(d); };
        const perDe = (a, b) => (a === b ? dd(a) : dd(a) + " – " + dd(b));
        const zileLuc = []; for (let d = dinIso(start); iso(d) <= sf; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6 && !foaie.libere.has(iso(d))) zileLuc.push(iso(d)); }
        const NUME_TIP = { CM: "concediu medical", I: "învoire" };
        const grupe = new Map();
        (foaie.inloc || []).forEach((q) => {
          const r = normeDupa.get(q.norma_id); if (!r || q.pana_la < start || q.de_la > sf) return;
          const k = q.norma_id + "|" + q.tip + "|" + q.de_la + "|" + q.pana_la;
          const g = grupe.get(k) || { r, tip: q.tip, de: q.de_la < start ? start : q.de_la, pana: q.pana_la > sf ? sf : q.pana_la, qs: [] }; g.qs.push(q); grupe.set(k, g);
        });
        const persN = new Map(foaie.ang.map((p) => [p.id, p.eticheta || p.nume]));
        const blocInloc = [...grupe.values()].sort((x, y) => (x.r.p.nume || "").localeCompare(y.r.p.nume || "", "ro") || (x.de < y.de ? -1 : 1)).map((g) => {
          const d = el("div", "det-pers"); d.appendChild(el("b", "", g.r.p.nume + " – " + NUME_TIP[g.tip] + ", " + perDe(g.de, g.pana)));
          const orarAbs = (foaie.orar || []).filter((o) => o.angajat_id === g.r.p.id);
          const acop = new Set(); let modClase = false;
          g.qs.forEach((q) => {
            const inl = q.inlocuitor_nume || persN.get(q.inlocuitor_angajat_id) || "—";
            const zl = zileLuc.filter((z) => z >= g.de && z <= g.pana && q.ore && q.ore[z]);
            const tot = zl.reduce((t, z) => t + Number(q.ore[z]), 0);
            let txt;
            if (q.ore_clase) {
              modClase = true;
              txt = zl.filter((z) => q.ore_clase[z]).map((z) => { q.ore_clase[z].forEach((x) => acop.add(dinIso(z).getUTCDay() + "|" + x.split(":")[0] + "|" + x.split(":").slice(1).join(":") + "|" + z)); return ZI_SC[dinIso(z).getUTCDay()] + " " + dd(z) + ": " + q.ore_clase[z].map((x) => "ora " + x.split(":")[0] + " – clasa " + x.split(":").slice(1).join(":")).join(", "); }).join("; ");
            } else txt = zl.map((z) => dd(z) + ": " + q.ore[z] + (Number(q.ore[z]) === 1 ? " oră" : " ore")).join("; ");
            d.appendChild(el("div", "det-zi", "Înlocuitor " + inl + " – " + tot + (tot === 1 ? " oră" : " ore") + (txt ? " (" + txt + ")" : "") + "."));
          });
          if (modClase) {
            const nea = [];
            zileLuc.filter((z) => z >= g.de && z <= g.pana).forEach((z) => { const w = dinIso(z).getUTCDay(); orarAbs.filter((o) => Number(o.zi) === w).sort((a, b) => a.ora - b.ora).forEach((o) => { if (!acop.has(w + "|" + o.ora + "|" + o.clasa + "|" + z)) nea.push(ZI_SC[w] + " " + dd(z) + ": ora " + o.ora + " – clasa " + o.clasa); }); });
            d.appendChild(el("div", "det-zi", nea.length ? "Ore neacoperite (nu se pontează nimănui): " + nea.join("; ") + "." : "Toate orele au fost acoperite."));
          }
          return d;
        });
        // alte modificări manuale: coduri (CO, BP, O etc.) și ore schimbate manual
        const codM = new Map(), oreM = new Map();
        randuri.forEach((r) => r.celule.forEach((c) => {
          if (!c.man || !c.v || c.out || c.v === "N") return;
          if (!/^\d+$/.test(c.v)) { const k = r.p.id + "|" + c.v; const a = codM.get(k) || { p: r.p, cod: c.v, zile: new Set() }; a.zile.add(c.z.t); codM.set(k, a); }
          else if (!c.taiat && Number(c.v) !== c.auto) { const a = oreM.get(r.p.id) || { p: r.p, zile: [] }; if (!a.zile.some((x) => x.z === c.z.t)) a.zile.push({ z: c.z.t, auto: c.auto, v: c.v }); oreM.set(r.p.id, a); }
        }));
        const blocCod = [...codM.values()].sort((x, y) => (x.p.nume || "").localeCompare(y.p.nume || "", "ro")).map((a) => {
          const zl = [...a.zile].sort(); const runs = []; zl.forEach((z) => { const u = runs[runs.length - 1]; if (u && (urm(u[1]) === z || (dinIso(z) - dinIso(u[1])) === 86400000)) u[1] = z; else runs.push([z, z]); });
          return a.p.nume + " – " + (COD_NUME[a.cod] || a.cod).toLowerCase() + " (" + a.cod + "): " + runs.map((x) => perDe(x[0], x[1])).join("; ") + ".";
        });
        // zile scoase din calculul plății cu ora, grupate pe aceeași perioadă
        const fpPers = new Map();
        randuri.forEach((r) => r.celule.forEach((c) => { if (c.fp) { const a = fpPers.get(r.p.id) || { p: r.p, zile: new Set() }; a.zile.add(c.z.t); fpPers.set(r.p.id, a); } }));
        const fpGrupe = new Map();
        [...fpPers.values()].forEach((a) => {
          const zl = [...a.zile].sort(); const runs = []; zl.forEach((z) => { const u = runs[runs.length - 1]; if (u && (urm(u[1]) === z || (dinIso(z) - dinIso(u[1])) === 86400000)) u[1] = z; else runs.push([z, z]); });
          const cheie = runs.map((x) => perDe(x[0], x[1])).join("; "); const g = fpGrupe.get(cheie) || []; g.push(a.p.nume); fpGrupe.set(cheie, g);
        });
        const blocFp = [...fpGrupe.entries()].map(([per, nume]) => nume.sort((a, b) => a.localeCompare(b, "ro")).join(", ") + " – " + per + ".");
        if (!pe.size && !cccLuna.length && !taieri.size && !blocInloc.length && !blocCod.length && !oreM.size && !blocFp.length) return;
        const sec = el("section", "bloc-loc anexa");
        const cont = el("div", "det-practica");
        cont.appendChild(el("div", "anexa-titlu", "Anexa 1"));
        const lista = el("div", "det-corp");
        if (perioade.length) {
          const pr = el("p", "det-p");
          pr.appendChild(el("b", "", "Clase în practică comasată în această lună: "));
          pr.appendChild(document.createTextNode(perioade.map((x) => { const a = x.de_la < start ? start : x.de_la, b = x.pana_la > sf ? sf : x.pana_la; return x.clasa + " (profesor de practică: " + (nume.get(x.angajat_id) || "—") + ", " + (a === b ? dd(a) : dd(a) + " – " + dd(b)) + ")"; }).join("; ") + "."));
          lista.appendChild(pr);
        }
        if (cccLuna.length) {
          const pc = el("p", "det-p");
          pc.appendChild(el("b", "", "Concediu pentru creșterea copilului: "));
          pc.appendChild(document.createTextNode(cccLuna.map((x) => (nume.get(x.angajat_id) || "—") + ", din " + dd(x.de_la) + " " + x.de_la.slice(0, 4) + " până la " + dd(x.pana_la) + " " + x.pana_la.slice(0, 4) + (x.inlocuitor_angajat_id ? " (înlocuitor: " + (nume.get(x.inlocuitor_angajat_id) || "—") + ", " + (x.toate_orele ? "toate orele" : "orele claselor " + (x.clase || []).join(", ")) + ")" : " (fără înlocuitor)")).join("; ") + "."));
          lista.appendChild(pc);
        }
        [...pe.values()].sort((x, y) => (x.p.nume || "").localeCompare(y.p.nume || "", "ro")).forEach((a) => {
          const d = el("div", "det-pers"); d.appendChild(el("b", "", a.p.nume));
          a.zile.sort((x, y) => (x.z < y.z ? -1 : 1)).forEach(({ z, c }) => {
            const w = dinIso(z).getUTCDay(); const baza = a.n["ore_" + ZILE[w - 1]]; const b = baza === null || baza === undefined ? 0 : Number(baza);
            const fin = Math.max(0, b - c.minus) + c.plus;
            const parti = [];
            if (c.minus) parti.push("scăzute " + c.minus + " (" + c.dm.map((x) => x.clasa + (x.v > 1 ? " × " + x.v : "")).join(", ") + ")");
            if (c.plus) parti.push("adăugate " + c.plus + " (" + c.dp.map((x) => x.ce || "practică " + x.clasa).join(", ") + (c.plafon ? ", limitat la 12 pe zi" : "") + ")");
            d.appendChild(el("div", "det-zi", ZI_SC[w] + " " + dd(z) + ": " + b + " → " + fin + " ore – " + parti.join("; ")));
          });
          lista.appendChild(d);
        });
        [false, true].forEach((faInv) => {
          const sel = [...taieri.values()].map((a) => ({ p: a.p, zile: a.zile.filter((q) => /(^|,)!/.test(q.oreN || "") === faInv) })).filter((a) => a.zile.length);
          if (!sel.length) return;
          const ct = el("p", "det-p"); ct.appendChild(el("b", "", faInv ? "Învoiri aprobate la câteva ore (orele de mai jos nu se numără):" : "Absențe nemotivate (orele și zilele de mai jos nu se numără):")); lista.appendChild(ct);
          sel.sort((x, y) => (x.p.nume || "").localeCompare(y.p.nume || "", "ro")).forEach((a) => {
            const d = el("div", "det-pers"); d.appendChild(el("b", "", a.p.nume));
            a.zile.sort((x, y) => (x.z < y.z ? -1 : 1)).forEach(({ z, auto, v, oreN }) => {
              const w = dinIso(z).getUTCDay();
              const orarZi = (foaie.orar || []).filter((o) => o.angajat_id === a.p.id && o.zi === w).sort((x, y) => x.ora - y.ora);
              const txtOra = (o) => "ora " + o.ora + " – clasa " + o.clasa;
              let t;
              if (v === "N") {
                t = "absență nemotivată pe toată ziua – nu a fost prezent(ă) la programul școlar; ziua nu se numără" + (orarZi.length ? " (" + orarZi.map(txtOra).join("; ") + ")" : "");
              } else {
                const inv = /(^|,)!/.test(oreN || "");
                const lips = (oreN || "").replace(/(^|,)!/g, "$1").split(",").filter(Boolean).map((x) => { const [o, c] = x.split(":"); return "ora " + o + " – clasa " + c; });
                const k = auto - Number(v);
                t = inv ? "învoire aprobată la " + (lips.length || k) + ((lips.length || k) === 1 ? " oră" : " ore") + (lips.length ? ": " + lips.join("; ") : "") + "; orele nu se numără (" + auto + " → " + v + " ore)" : "absență nemotivată la " + (lips.length || k) + ((lips.length || k) === 1 ? " oră" : " ore") + (lips.length ? ": " + lips.join("; ") : "") + "; orele nu se numără (" + auto + " → " + v + " ore)";
              }
              d.appendChild(el("div", "det-zi", ZI_SC[w] + " " + dd(z) + ": " + t + "."));
            });
            lista.appendChild(d);
          });
        });
        if (blocInloc.length) {
          const ci = el("p", "det-p"); ci.appendChild(el("b", "", "Concedii medicale și învoiri, cu înlocuitorii lor:")); lista.appendChild(ci);
          blocInloc.forEach((d) => lista.appendChild(d));
        }
        if (blocFp.length) {
          const cf = el("p", "det-p"); cf.appendChild(el("b", "", "Zile care nu se numără la plata cu ora (PCO, DT, PIP):")); lista.appendChild(cf);
          blocFp.forEach((t) => lista.appendChild(el("div", "det-zi", t)));
        }
        if (blocCod.length || oreM.size) {
          const cm = el("p", "det-p"); cm.appendChild(el("b", "", "Alte modificări făcute manual în foaie:")); lista.appendChild(cm);
          blocCod.forEach((t) => lista.appendChild(el("div", "det-zi", t)));
          [...oreM.values()].sort((x, y) => (x.p.nume || "").localeCompare(y.p.nume || "", "ro")).forEach((a) => {
            a.zile.sort((x, y) => (x.z < y.z ? -1 : 1));
            lista.appendChild(el("div", "det-zi", a.p.nume + " – ore modificate manual: " + a.zile.map((x) => ZI_SC[dinIso(x.z).getUTCDay()] + " " + dd(x.z) + ": " + x.auto + " → " + x.v + " ore").join("; ") + "."));
          });
        }
        cont.appendChild(lista); sec.appendChild(cont); cont0.appendChild(sec);
      }
  const TIP_INLOC = { CM: "Concedii medicale", I: "Învoiri" };
  function sectiuniInlocuiri(sec, loc, zile, nrTot, edit, randuri) {
        const normeDupa = new Map(randuri.map((r) => [r.n.id, r]));
        const persoane = new Map(foaie.ang.map((p) => [p.id, p]));
        ["CM", "I"].forEach((tip) => {
          const lista = foaie.inloc.filter((q) => q.tip === tip && normeDupa.get(q.norma_id) && normeDupa.get(q.norma_id).n.loc === loc);
          if (!lista.length) return;
          sec.appendChild(el("div", "sub-inloc", TIP_INLOC[tip]));
          const sc = el("div", "foaie-scroll"); const tb = el("table", "foaie-t");
          const th = el("thead"); const hr = el("tr");
          hr.appendChild(el("th", "nr", "Nr. crt.")); hr.appendChild(el("th", "nm", "Înlocuitor (Cel înlocuit)"));
          zile.forEach((z) => {
            const c = el("th", "zi-cap" + (z.dow === 0 || z.dow === 6 ? " we" : ""));
            c.appendChild(el("div", "", String(z.d))); c.appendChild(el("div", "lz", LIT_ZI[z.dow])); hr.appendChild(c);
          });
          const ct = el("th", "tot-cap"); ct.appendChild(el("span", "vt", "Total ore lucrate")); hr.appendChild(ct);
          for (let k = 1; k < nrTot - 1; k++) hr.appendChild(el("th", "tot-cap"));
          if (nrTot > 1) { const cs = el("th", "tot-cap"); cs.appendChild(el("span", "vt sterge-et", edit && poateModificaAng() ? "Șterge" : "")); hr.appendChild(cs); }
          th.appendChild(hr); tb.appendChild(th);
          const body = el("tbody"); let nr = 0;
          lista.forEach((q) => {
            const r = normeDupa.get(q.norma_id);
            const inl = q.inlocuitor_nume || (persoane.get(q.inlocuitor_angajat_id) || {}).nume || "—";
            const tr = el("tr"); nr++;
            tr.appendChild(el("td", "nr", String(nr)));
            tr.appendChild(el("td", "nm inl", inl + " (" + r.p.nume + ")"));
            let total = 0;
            zile.forEach((z) => {
              const sapt = z.dow !== 0 && z.dow !== 6; const lib = foaie.libere.has(z.t);
              const o = q.ore && q.ore[z.t];
              const td = el("td", "zi" + (!sapt ? " we" : lib ? " lib" : foaie.vac.has(z.t) ? " vac" : ""), o !== undefined && o !== null ? String(o) : "");
              if (o) total += Number(o);
              if (q.ore_clase && q.ore_clase[z.t]) td.title = q.ore_clase[z.t].map((x) => "ora " + x.split(":")[0] + " – clasa " + x.split(":").slice(1).join(":")).join("; ");
              if (edit && poateModificaAng() && sapt && z.t >= q.de_la && z.t <= q.pana_la) td.addEventListener("click", () => deschideOreInlocuire(q, z.t, inl, r.p.nume));
              tr.appendChild(td);
            });
            tr.appendChild(el("td", "tot", total ? String(total) : ""));
            for (let k = 1; k < nrTot - 1; k++) tr.appendChild(el("td", "tot"));
            if (nrTot > 1) {
              const cs = el("td", "tot");
              if (edit && poateModificaAng()) {
                const b = el("button", "stergeinloc", "✕"); b.type = "button"; b.title = "Șterge"; b.setAttribute("aria-label", "Șterge " + TIP_INLOC[tip].toLowerCase() + " pentru " + r.p.nume);
                b.addEventListener("click", () => confirmaStergereInlocuire(q, inl, r.p.nume));
                cs.appendChild(b);
              }
              tr.appendChild(cs);
            }
            body.appendChild(tr);
          });
          tb.appendChild(body); sc.appendChild(tb); sec.appendChild(sc);
        });
      }
  function confirmaStergereInlocuire(q, inl, absent) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", "Ștergi " + (q.tip === "CM" ? "concediul medical" : "învoirea") + "?"));
        cutie.appendChild(el("div", "who", absent + " · înlocuitor: " + inl + " · " + dataScurta(q.de_la) + " – " + dataScurta(q.pana_la)));
        cutie.appendChild(el("p", "who", "Zilele celui absent revin la programul normal, iar orele înlocuitorului dispar din foaie."));
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); cutie.appendChild(msg);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Da, șterge"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const { error } = await db.from("pontaj_inlocuiri").update({ sters_la: new Date().toISOString() }).eq("id", q.id);
          if (error) { ok.disabled = false; msg.textContent = "Nu s-a putut șterge. Încearcă din nou."; return; }
          zona.classList.add("hidden"); mesajPontaj("A fost șters.", true); incarcaFoaie();
        });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  function deschideOreInlocuire(q, t, inl, absent) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", inl + " (" + absent + ")"));
        cutie.appendChild(el("div", "who", TIP_INLOC[q.tip] + " · " + dataLunga(t)));
        cutie.appendChild(el("label", "", (q.ore_clase && q.ore_clase[t] ? "Ore în această zi (modificarea șterge clasele alese pentru această zi)" : "Ore în această zi (lasă gol dacă nu a lucrat)")));
        const inp = document.createElement("input"); inp.inputMode = "numeric"; inp.maxLength = 2; inp.autocomplete = "off"; inp.value = q.ore && q.ore[t] ? q.ore[t] : "";
        cutie.appendChild(inp);
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); cutie.appendChild(msg);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează"); ok.type = "button";
        const sterge = el("button", "secondary", "Șterge toată înlocuirea"); sterge.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          const v = inp.value.trim();
          if (v && !(/^\d{1,2}$/.test(v) && Number(v) <= 24)) { msg.textContent = "Scrie un număr între 0 și 24."; return; }
          const ore = Object.assign({}, q.ore || {}); if (v) ore[t] = Number(v); else delete ore[t];
          ok.disabled = true; const upd = { ore }; if (q.ore_clase && q.ore_clase[t]) { const oc = Object.assign({}, q.ore_clase); delete oc[t]; upd.ore_clase = Object.keys(oc).length ? oc : null; }
          const { error } = await db.from("pontaj_inlocuiri").update(upd).eq("id", q.id); ok.disabled = false;
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zona.classList.add("hidden"); incarcaFoaie();
        });
        let armat = false;
        sterge.addEventListener("click", async () => {
          if (!armat) { armat = true; sterge.textContent = "Sigur? Apasă încă o dată"; return; }
          sterge.disabled = true;
          const { error } = await db.from("pontaj_inlocuiri").update({ sters_la: new Date().toISOString() }).eq("id", q.id);
          if (error) { sterge.disabled = false; msg.textContent = "Nu s-a putut șterge. Încearcă din nou."; return; }
          zona.classList.add("hidden"); mesajPontaj("Înlocuirea a fost ștearsă.", true); incarcaFoaie();
        });
        ctl.append(ok, sterge, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  function deschideInlocuire(tip) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", tip === "CM" ? "Adaugă concediu medical" : "Adaugă învoire"));
        cutie.appendChild(el("div", "who", "Luna " + numeLuna(foaie.start)));
        const camp = (et, nod) => { cutie.appendChild(el("label", "", et)); cutie.appendChild(nod); return nod; };
        const norme = []; foaie.ang.forEach((p) => { const ns = (p.norme || []).slice().sort((a, b) => a.ordine - b.ordine); if (ns.length) norme.push({ p, n: ns[0] }); });
        norme.sort((a, b) => a.p.nume.localeCompare(b.p.nume, "ro"));
        const cine = camp("Cine lipsește", document.createElement("select"));
        cine.add(new Option("Alege…", ""));
        norme.forEach((r) => cine.add(new Option(r.p.nume, r.n.id)));
        const de = camp("De la", document.createElement("input")); de.type = "date"; de.min = foaie.start; de.max = foaie.start.slice(0, 8) + String(foaie.nz).padStart(2, "0"); de.value = de.min;
        const pana = camp("Până la (în aceeași lună; dacă merge mai departe, adaugi separat luna următoare)", document.createElement("input")); pana.type = "date"; pana.min = de.min; pana.max = de.max; pana.value = de.min;
        const pers = foaie.ang.slice().sort((a, b) => a.nume.localeCompare(b.nume, "ro"));
        const NZ = ["", "Luni", "Marți", "Miercuri", "Joi", "Vineri"];
        cutie.appendChild(el("label", "", "Înlocuitori (poți adăuga mai mulți; fiecare ține orele bifate)"));
        const lista = el("div", "inloc-lista"); cutie.appendChild(lista);
        const info = el("div", "who"); 
        const randuriInl = [];
        let confirmat = false, ok = null;
        const normaAleasa = () => norme.find((x) => x.n.id === cine.value);
        // orele din orar ale celui absent, pe zilele lucrătoare din perioada aleasă
        const orePosibile = () => {
          const r = normaAleasa(); if (!r || !de.value || !pana.value || pana.value < de.value) return [];
          const zile = new Set();
          for (let d = dinIso(de.value); iso(d) <= pana.value; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6 && !foaie.libere.has(iso(d))) zile.add(w); }
          return (foaie.orar || []).filter((o) => o.angajat_id === r.p.id && zile.has(Number(o.zi))).map((o) => ({ w: Number(o.zi), ora: Number(o.ora), clasa: o.clasa, k: o.zi + "|" + o.ora + "|" + o.clasa })).sort((a, b) => a.w - b.w || a.ora - b.ora);
        };
        const reface = () => {
          const ore = orePosibile(); const modClase = ore.length > 0;
          const luate = new Set(); randuriInl.forEach((rd) => rd.alese.forEach((k) => luate.add(k)));
          randuriInl.forEach((rd) => {
            rd.oo.classList.toggle("hidden", modClase);
            rd.box.replaceChildren(); rd.box.classList.toggle("hidden", !modClase);
            if (!modClase) return;
            const sus = el("div", "cl-sus"); const bt = el("button", "secondary", "Bifează tot ce nu a luat altul"); bt.type = "button";
            bt.addEventListener("click", () => { const alt = new Set(); randuriInl.forEach((x) => { if (x !== rd) x.alese.forEach((k) => alt.add(k)); }); ore.forEach((o) => { if (!alt.has(o.k)) rd.alese.add(o.k); }); confirmat = false; if (ok) ok.textContent = "Adaugă"; reface(); });
            sus.appendChild(bt); rd.box.appendChild(sus);
            [1, 2, 3, 4, 5].forEach((w) => {
              const dz = ore.filter((o) => o.w === w); if (!dz.length) return;
              const lin = el("div", "cl-zi"); lin.appendChild(el("b", "", NZ[w] + ": "));
              dz.forEach((o) => {
                const l = el("label", "n-ora"); const c = document.createElement("input"); c.type = "checkbox"; c.checked = rd.alese.has(o.k);
                c.disabled = !c.checked && luate.has(o.k) ;
                c.addEventListener("change", () => { if (c.checked) rd.alese.add(o.k); else rd.alese.delete(o.k); confirmat = false; if (ok) ok.textContent = "Adaugă"; reface(); });
                l.append(c, document.createTextNode(" ora " + o.ora + " – " + o.clasa)); lin.appendChild(l);
              });
              rd.box.appendChild(lin);
            });
          });
          const ne = ore.filter((o) => !luate.has(o.k)).length;
          info.textContent = modClase ? (ne ? "Ore neacoperite (nu se pontează nimănui): " + ne + " din " + ore.length + " pe săptămână." : "Toate orele sunt acoperite.") : "";
        };
        const adaugaInl = () => {
          const bloc = el("div", "inloc-bloc"); const w = el("div", "inloc-rand");
          const sel = document.createElement("select"); sel.add(new Option("Alege…", ""));
          pers.forEach((p) => sel.add(new Option(p.etichetaCod || p.eticheta || p.nume, "a:" + p.id)));
          sel.add(new Option("Altă persoană (nu este angajat în listă)", "x"));
          const nm = document.createElement("input"); nm.maxLength = 80; nm.autocomplete = "off"; nm.placeholder = "Nume și prenume"; nm.className = "nm-x hidden";
          const oo = document.createElement("input"); oo.inputMode = "numeric"; oo.maxLength = 2; oo.autocomplete = "off"; oo.placeholder = "Ore pe zi";
          const sb = el("button", "secondary", "✕"); sb.type = "button"; sb.title = "Scoate înlocuitorul"; sb.setAttribute("aria-label", "Scoate înlocuitorul");
          const box = el("div", "cl-box hidden");
          const rd = { bloc, sel, nm, oo, box, alese: new Set() };
          sel.addEventListener("change", () => { const x = sel.value === "x"; nm.classList.toggle("hidden", !x); if (x) nm.focus(); confirmat = false; if (ok) ok.textContent = "Adaugă"; });
          sb.addEventListener("click", () => { if (randuriInl.length < 2) return; randuriInl.splice(randuriInl.indexOf(rd), 1); bloc.remove(); reface(); });
          w.append(sel, nm, oo, sb); bloc.append(w, box); lista.appendChild(bloc); randuriInl.push(rd); reface();
        };
        adaugaInl();
        const maiUnul = el("button", "secondary", "+ Adaugă încă un înlocuitor"); maiUnul.type = "button"; maiUnul.addEventListener("click", adaugaInl); cutie.appendChild(maiUnul);
        cutie.appendChild(info);
        [cine, de, pana].forEach((x) => x.addEventListener("change", () => { randuriInl.forEach((rd) => rd.alese.clear()); confirmat = false; if (ok) ok.textContent = "Adaugă"; reface(); }));
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); cutie.appendChild(msg);
        const ctl = el("div", "ctl");
        ok = el("button", "", "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          const r = norme.find((x) => x.n.id === cine.value);
          if (!r) { msg.textContent = "Alege cine lipsește."; return; }
          if (!de.value || !pana.value || pana.value < de.value || de.value < de.min || pana.value > de.max) { msg.textContent = "Alege zilele în cadrul lunii afișate."; return; }
          const zileLuc = [];
          for (let d = dinIso(de.value); iso(d) <= pana.value; d.setUTCDate(d.getUTCDate() + 1)) {
            const w = d.getUTCDay(), z = iso(d); if (w === 0 || w === 6 || foaie.libere.has(z)) continue;
            zileLuc.push({ z, w, prog: (r.p.norme || []).reduce((tt, n) => tt + (Number(n["ore_" + ZILE[w - 1]]) || 0), 0) });
          }
          const modClase = orePosibile().length > 0;
          const inlocuitori = [], vazuti = new Set();
          for (const rd of randuriInl) {
            if (!rd.sel.value) { msg.textContent = "Alege înlocuitorul sau scoate rândul gol."; return; }
            let id = null, nm = null;
            if (rd.sel.value === "x") { nm = rd.nm.value.trim(); if (nm.length < 2) { msg.textContent = "Scrie numele înlocuitorului."; return; } }
            else id = rd.sel.value.slice(2);
            const cheie = id || nm.toLowerCase();
            if (vazuti.has(cheie)) { msg.textContent = "Același înlocuitor apare de două ori."; return; }
            vazuti.add(cheie);
            const fix = rd.oo.value.trim();
            if (!modClase && fix && !(/^\d{1,2}$/.test(fix) && Number(fix) >= 1 && Number(fix) <= 24)) { msg.textContent = "Orele pe zi: un număr între 1 și 24."; return; }
            if (modClase && !rd.alese.size) { msg.textContent = "Bifează cel puțin o oră pentru fiecare înlocuitor."; return; }
            inlocuitori.push({ id, nm, fix: !modClase && fix ? Number(fix) : null, alese: [...rd.alese] });
          }
          const multi = inlocuitori.length > 1;
          if (!modClase && multi && inlocuitori.slice(0, -1).some((x) => x.fix === null)) { msg.textContent = "Când sunt mai mulți înlocuitori, scrie orele pe zi la fiecare, în afară de ultimul."; return; }
          const randuriNoi = inlocuitori.map((x, ix) => {
            const oreZi = {}, oreClase = {};
            zileLuc.forEach(({ z, w, prog }) => {
              if (modClase) {
                const l = x.alese.filter((k) => Number(k.split("|")[0]) === w).sort((a, b) => Number(a.split("|")[1]) - Number(b.split("|")[1]));
                if (l.length) { oreZi[z] = l.length; oreClase[z] = l.map((k) => k.split("|")[1] + ":" + k.split("|").slice(2).join("|")); }
                return;
              }
              const ocupat = inlocuitori.slice(0, ix).reduce((tt, y) => tt + (y.fix || 0), 0);
              const o = x.fix !== null ? x.fix : multi ? Math.max(0, prog - ocupat) : prog;
              if (o) oreZi[z] = o;
            });
            return { norma_id: r.n.id, tip, de_la: de.value, pana_la: pana.value, inlocuitor_angajat_id: x.id, inlocuitor_nume: x.nm, ore: oreZi, ore_clase: modClase ? oreClase : null };
          });
          if (randuriNoi.some((x) => !Object.keys(x.ore).length)) { msg.textContent = "Cel înlocuit nu are ore în program în aceste zile sau un înlocuitor ar rămâne fără ore. Alege orele sau scrie tu orele pe zi."; return; }
          // Verificare: înlocuitorul are deja altă oră în același interval?
          if (modClase && !confirmat) {
            const ZN = ["", "luni", "marți", "miercuri", "joi", "vineri"];
            const probleme = [];
            inlocuitori.forEach((x) => {
              if (!x.id) return;
              const nume = (foaie.ang.find((p) => p.id === x.id) || {}).nume || "—";
              const vazut = new Set();
              x.alese.forEach((k) => {
                const [w, ora] = k.split("|"); const clasa = k.split("|").slice(2).join("|");
                const al = (foaie.orar || []).find((o) => o.angajat_id === x.id && Number(o.zi) === Number(w) && Number(o.ora) === Number(ora));
                if (al) { const kk = nume + w + ora; if (!vazut.has(kk)) { vazut.add(kk); probleme.push(nume + " are deja ora " + ora + " " + ZN[w] + " (clasa " + al.clasa + "), la care ar intra la clasa " + clasa + "."); } }
              });
              zileLuc.forEach(({ z, w }) => {
                const nou = (randuriNoi[inlocuitori.indexOf(x)].ore_clase || {})[z] || [];
                (foaie.inloc || []).filter((q) => q.inlocuitor_angajat_id === x.id && q.ore_clase && q.ore_clase[z]).forEach((q) => q.ore_clase[z].forEach((oc) => {
                  if (nou.some((n2) => n2.split(":")[0] === oc.split(":")[0])) { const kk = nume + "inl" + z + oc.split(":")[0]; if (!vazut.has(kk)) { vazut.add(kk); probleme.push(nume + " înlocuiește deja pe altcineva la ora " + oc.split(":")[0] + " în " + dataScurta(z) + "."); } }
                }));
              });
            });
            if (probleme.length) {
              confirmat = true; ok.textContent = "Adaugă oricum";
              msg.replaceChildren(el("b", "", "Atenție: suprapunere de ore"), ...probleme.map((p) => el("div", "", "• " + p)), el("div", "", "Apasă „Adaugă oricum” ca să continui sau schimbă orele."));
              return;
            }
          }
          ok.disabled = true;
          const { error } = await db.from("pontaj_inlocuiri").insert(randuriNoi);
          ok.disabled = false;
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zona.classList.add("hidden"); mesajPontaj(tip === "CM" ? "Concediul medical a fost adăugat." : "Învoirea a fost adăugată.", true); incarcaFoaie();
        });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  function sfarsitAn() { const an = anCurent(); const m = an && an.denumire.match(/(\d{4})\D*$/); return m ? m[1] + "-08-31" : ""; }
  function deschideCCC() {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", "Adaugă concediu pentru creșterea copilului"));
        const camp = (et, nod) => { cutie.appendChild(el("label", "", et)); cutie.appendChild(nod); return nod; };
        const pers = foaie.ang.slice().sort((a, b) => a.nume.localeCompare(b.nume, "ro"));
        const cine = camp("Cine intră în concediu", document.createElement("select"));
        cine.add(new Option("Alege…", "")); pers.forEach((p) => cine.add(new Option(p.etichetaCod || p.eticheta || p.nume, p.id)));
        const de = camp("De la data", document.createElement("input")); de.type = "date"; de.value = foaie.start;
        const pana = camp("Până la data (gol = până la sfârșitul anului școlar)", document.createElement("input")); pana.type = "date";
        const inl = camp("Înlocuitor", document.createElement("select"));
        const refa = () => { inl.replaceChildren(); inl.add(new Option("Fără înlocuitor", "")); pers.filter((p) => p.id !== cine.value).forEach((p) => inl.add(new Option(p.etichetaCod || p.eticheta || p.nume, p.id))); };
        refa();
        const cb = el("label", "ccc-bifa"); const toate = document.createElement("input"); toate.type = "checkbox"; toate.checked = true;
        cb.append(toate, document.createTextNode(" Înlocuitorul preia toate orele"));
        cutie.appendChild(cb);
        const clase = el("div", "ccc-clase hidden"); cutie.appendChild(clase);
        const nota = el("div", "who", "Programul înlocuitorului din fișa lui se adaugă peste orele preluate. Pentru un angajat nou, lasă-i programul gol.");
        cutie.appendChild(nota);
        const claseAle = (id) => [...new Set(foaie.orar.filter((r) => r.angajat_id === id).map((r) => r.clasa))].sort((a, b) => a.localeCompare(b, "ro", { numeric: true }));
        const alese = new Set();
        const arataClase = () => {
          clase.replaceChildren(); alese.clear();
          const lista = claseAle(cine.value);
          if (toate.checked || !lista.length) { clase.classList.add("hidden"); return; }
          clase.classList.remove("hidden"); clase.appendChild(el("div", "who", "Clasele preluate de înlocuitor"));
          lista.forEach((c) => { const l = el("label", "ccc-cl"); const i = document.createElement("input"); i.type = "checkbox"; i.addEventListener("change", () => { if (i.checked) alese.add(c); else alese.delete(c); }); l.append(i, document.createTextNode(" " + c)); clase.appendChild(l); });
        };
        cine.addEventListener("change", () => { refa(); arataClase(); });
        toate.addEventListener("change", () => {
          if (!toate.checked && !claseAle(cine.value).length) { toate.checked = true; msg.textContent = "Nu există orar pentru această persoană, așa că se preiau toate orele."; return; }
          msg.textContent = ""; arataClase();
        });
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); cutie.appendChild(msg);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          if (!cine.value) { msg.textContent = "Alege cine intră în concediu."; return; }
          const sf = pana.value || sfarsitAn();
          if (!de.value || !sf || sf < de.value) { msg.textContent = "Alege corect datele: sfârșitul nu poate fi înaintea începutului."; return; }
          if (inl.value && !toate.checked && !alese.size) { msg.textContent = "Bifează cel puțin o clasă sau lasă „toate orele”."; return; }
          ok.disabled = true;
          const { error } = await db.from("concedii_lungi").insert({ an_id: anId, angajat_id: cine.value, tip: "CCC", de_la: de.value, pana_la: sf, inlocuitor_angajat_id: inl.value || null, toate_orele: !inl.value || toate.checked, clase: inl.value && !toate.checked ? [...alese] : [] });
          ok.disabled = false;
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zona.classList.add("hidden"); mesajPontaj("Concediul pentru creșterea copilului a fost adăugat.", true); incarcaFoaie();
        });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  $("btn-ccc").addEventListener("click", () => { if (foaie) deschideCCC(); });
  $("btn-co-toti").addEventListener("click", () => { if (!foaie) return; const azi0 = iso(new Date()); deschideGrup(azi0 >= foaie.start && azi0.slice(0, 7) === foaie.start.slice(0, 7) ? azi0 : foaie.start); });
  async function incarcaCCC() {
        const det = $("ccc-lista");
        if (!anId || !poatePontaj()) { det.classList.add("hidden"); return; }
        const { data, error } = await db.from("concedii_lungi").select("id, angajat_id, de_la, pana_la, inlocuitor_angajat_id, toate_orele, clase").eq("an_id", anId).is("sters_la", null).order("de_la");
        if (error || !data || !data.length) { det.classList.add("hidden"); return; }
        const nume = new Map((foaie ? foaie.ang : []).map((p) => [p.id, p.eticheta || p.nume]));
        const dt = (t) => t.slice(8, 10) + "/" + t.slice(5, 7) + "/" + t.slice(0, 4);
        $("ccc-titlu").textContent = "Concedii pentru creșterea copilului (" + data.length + ")";
        const corp = $("ccc-corp"); corp.replaceChildren();
        const poateSterge = poateModificaAng() && anCurent() && !anCurent().inchis;
        data.forEach((x) => {
          const r = el("div", "ccc-rand");
          r.appendChild(el("span", "", (nume.get(x.angajat_id) || "—") + " · de la " + dt(x.de_la) + " până la " + dt(x.pana_la) + " · " + (x.inlocuitor_angajat_id ? "înlocuitor: " + (nume.get(x.inlocuitor_angajat_id) || "—") + " (" + (x.toate_orele ? "toate orele" : "clasele " + (x.clase || []).join(", ")) + ")" : "fără înlocuitor")));
          if (poateSterge) {
            const b = el("button", "secondary", "Șterge"); b.type = "button";
            b.addEventListener("click", async () => {
              b.disabled = true;
              const { error: e } = await db.from("concedii_lungi").update({ sters_la: new Date().toISOString() }).eq("id", x.id);
              if (e) { b.disabled = false; mesajPontaj("Nu s-a putut șterge. Încearcă din nou.", false); return; }
              mesajPontaj("Concediul a fost șters.", true); incarcaFoaie();
            });
            r.appendChild(b);
          }
          corp.appendChild(r);
        });
        det.classList.remove("hidden");
      }
  function numeFisierLuna() { return "pontaj-" + foaie.start.slice(0, 7); }
  let antetVal = { nr: "", data: "" };
  function cereAntet(dupa) {
        antetVal = { nr: $("inreg-nr").value.trim(), data: $("inreg-data").value };
        const mergi = async () => { if (!await inainteDeTiparire(dupa === "pdf" ? "pdf" : "excel")) return; if (dupa === "pdf") tipareste(); else exportaExcel(); };
        if (antetVal.nr) return mergi();
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", "Nu ai trecut numărul de înregistrare"));
        cutie.appendChild(el("div", "who", "Îl poți completa sus, lângă lună. Dacă continui fără el, pe foaie rămâne loc de scris de mână."));
        const ctl = el("div", "ctl");
        const ok = el("button", "", dupa === "pdf" ? "Continuă fără număr" : "Descarcă fără număr"); ok.type = "button";
        const nu = el("button", "secondary", "Completez numărul"); nu.type = "button";
        const inchide = () => zona.classList.add("hidden");
        nu.addEventListener("click", () => { inchide(); $("inreg-nr").focus(); });
        zona.addEventListener("click", (e) => { if (e.target === zona) inchide(); }, { once: true });
        ok.addEventListener("click", () => { inchide(); mergi(); });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden"); ok.focus();
      }
  async function salveazaInregistrare() {
        if (!foaie || !anId) return;
        const nr = $("inreg-nr").value.trim(), data = $("inreg-data").value;
        const { error } = await db.from("pontaj_luni").upsert({ an_id: anId, luna: lunaSel, nr_inregistrare: nr || null, data_inregistrare: data || null }, { onConflict: "an_id,luna" });
        mesajPontaj(error ? "Numărul de înregistrare nu a putut fi salvat." : "Numărul de înregistrare a fost salvat.", !error);
      }
  $("inreg-nr").addEventListener("change", salveazaInregistrare);
  $("inreg-data").addEventListener("change", salveazaInregistrare);
  const inchidePrinTiparire = () => !!foaie && (euRoluri.includes("secretariat") || euRoluri.includes("contabilitate")) && !euRoluri.includes("administrator") && !(euRoluri.includes("director") || euRoluri.includes("director_adjunct")) && foaie.stare !== "inchis" && !(anCurent() && anCurent().inchis);
  const dataOra = (t) => { const d = new Date(t); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + p2(d.getHours()) + ":" + p2(d.getMinutes()); };
  async function arataModificari() {
        const z = $("luna-modificari"); if (!z) return;
        const an = anId, luna = lunaSel; z.replaceChildren();
        if (!an || !luna || modAdmin || modPropriu || !foaie || foaie.stare !== "inchis" || !poatePontaj()) return;
        const { data, error } = await db.rpc("pontaj_modificari_luna", { p_an: an, p_luna: luna });
        if (an !== anId || luna !== lunaSel) return;
        z.replaceChildren();
        if (error || !data || !data.length) return;
        const n = data.length;
        z.appendChild(el("b", "", "⚠ Luna este închisă, dar " + (n === 1 ? "a apărut o modificare" : "au apărut " + n + " modificări") + " după închidere."));
        z.appendChild(el("div", "who", "Foaia de mai jos este copia fixată la închidere și nu le conține. Modificările sunt deja trecute în pontaj; ca să apară și în foaie, redeschide luna și închide-o din nou (la redeschidere, această notificare dispare)."));
        const det = document.createElement("details"); det.open = true; det.appendChild(el("summary", "", "Lista modificărilor"));
        const nume = { I: "învoire", CO: "concediu de odihnă", CM: "concediu medical" };
        data.forEach((r) => {
          const zi = r.zi.slice(8, 10) + "/" + r.zi.slice(5, 7) + "/" + r.zi.slice(0, 4);
          det.appendChild(el("div", "t-rand", (r.angajat || "Angajat necunoscut") + " · " + zi + " · " + (r.actiune === "retrasa" ? "retras: " : "adăugat: ") + (nume[r.tip] || "absență") + " · trecut în pontaj la " + dataOra(r.creat_la)));
        });
        z.appendChild(det);
      }
  async function arataTipariri() {
        const z = $("luna-tiparit"); if (!z) return;
        const an = anId, luna = lunaSel; if (!an || !luna || modAdmin) { z.replaceChildren(); return; }
        const { data, error } = await db.from("pontaj_tipariri").select("tip, nume, creat_la, inchisa_prin_tiparire").eq("an_id", an).eq("luna", luna).order("creat_la", { ascending: false }).limit(30);
        if (an !== anId || luna !== lunaSel) return;
        z.replaceChildren();
        if (error || !data || !data.length) return;
        const txt = (r) => (r.tip === "excel" ? "Exportat în Excel" : "Tipărit") + " de " + (r.nume || "cont necunoscut") + " · " + dataOra(r.creat_la) + (r.inchisa_prin_tiparire ? " · a închis luna" : "");
        const rand = el("div", "t-rand"); const b = el("b", "", "🖨 " + txt(data[0])); rand.appendChild(b); z.appendChild(rand);
        if (data.length > 1) {
          const det = document.createElement("details"); det.appendChild(el("summary", "", "Toate tipăririle acestei luni (" + data.length + ")"));
          data.forEach((r) => det.appendChild(el("div", "t-rand", txt(r)))); z.appendChild(det);
        }
      }
  function confirmaTiparireInchide(tip) {
        return new Promise((rezolva) => {
          const zona = $("cel-editor"); zona.replaceChildren();
          const cutie = el("div", "cutie");
          cutie.appendChild(el("h3", "", (tip === "pdf" ? "Tipărești" : "Exporți") + " foaia pentru " + numeLuna(foaie.start) + "?"));
          cutie.appendChild(el("div", "who", "După " + (tip === "pdf" ? "tipărire" : "export") + " luna se închide: foaia se salvează așa cum arată acum și nu se mai poate modifica. Doar administratorul sau directorul poate redeschide luna. Se înregistrează cine a tipărit și când."));
          const ctl = el("div", "ctl");
          const ok = el("button", "", tip === "pdf" ? "Tipărește și închide luna" : "Exportă și închide luna"); ok.type = "button";
          const nu = el("button", "secondary", "Renunț"); nu.type = "button";
          const gata = (v) => { zona.classList.add("hidden"); rezolva(v); };
          nu.addEventListener("click", () => gata(false)); ok.addEventListener("click", () => gata(true));
          zona.addEventListener("click", (e) => { if (e.target === zona) gata(false); }, { once: true });
          ctl.append(ok, nu); cutie.appendChild(ctl); zona.appendChild(cutie); zona.classList.remove("hidden"); ok.focus();
        });
      }
  async function inainteDeTiparire(tip) {
        if (!foaie) return false;
        let inchisa = false;
        if (inchidePrinTiparire()) {
          if (!await confirmaTiparireInchide(tip)) return false;
          if (!await seteazaStare("inchis", instantaneuFoaie())) return false;
          inchisa = true;
        }
        if (!foaie) return false;
        const { error } = await db.from("pontaj_tipariri").insert({ an_id: anId, luna: lunaSel, tip, nume: euNume, inchisa_prin_tiparire: inchisa });
        if (error) mesajPontaj("Tipărirea nu a putut fi înregistrată în evidență.", false);
        arataTipariri();
        return true;
      }
  function tipareste() {
        const dataTxt = antetVal.data ? antetVal.data.slice(8, 10) + "/" + antetVal.data.slice(5, 7) + "/" + antetVal.data.slice(0, 4) : "……………";
        document.querySelectorAll("#foaie .ant-nr").forEach((x) => { x.textContent = antetVal.nr || "…………"; });
        document.querySelectorAll("#foaie .ant-data").forEach((x) => { x.textContent = dataTxt; });
        const t0 = document.title; document.title = numeFisierLuna();
        window.print(); setTimeout(() => { document.title = t0; }, 1000);
      }
  $("btn-pdf").addEventListener("click", () => { if (foaie) cereAntet("pdf"); });
  $("btn-xls").addEventListener("click", () => { if (foaie) cereAntet("xls"); });
  async function exportaExcel() {
  
        if (!foaie) return;
        const buton = $("btn-xls"); buton.disabled = true;
        try {
          const X = await incarcaXLSX(); const wb = X.utils.book_new();
          const valoare = (t) => { const v = t.trim(); return /^\d+$/.test(v) ? Number(v) : v; };
          document.querySelectorAll("#foaie section.bloc-loc").forEach((sec) => {
            if (sec.classList.contains("anexa")) {
              const linii = [["Anexa 1"], [], ...[...sec.querySelectorAll(".det-p, .det-pers b, .det-zi")].map((x) => [x.textContent.trim()])];
              const wa = X.utils.aoa_to_sheet(linii); wa["!cols"] = [{ wch: 130 }]; X.utils.book_append_sheet(wb, wa, "Anexa 1"); return;
            }
            const loc = sec.dataset.foaie || sec.querySelector(".grup-loc").textContent.trim();
            const dtx = antetVal.data ? antetVal.data.slice(8, 10) + "/" + antetVal.data.slice(5, 7) + "/" + antetVal.data.slice(0, 4) : "";
            const aoa = [["Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești"], ["Nr. înregistrare: " + (antetVal.nr || "………") + " din " + (dtx || "………")], ["FOAIE COLECTIVĂ DE PREZENȚĂ · luna " + numeLuna(foaie.start)], [sec.querySelector(".grup-loc").textContent.trim()], [textLibere()], [textVacante()], []];
            let latime = 0; const imbin = [];
            [...sec.children].forEach((c) => {
              if (c.classList.contains("sub-inloc")) { aoa.push([]); aoa.push([c.textContent.trim()]); return; }
              const tb = c.querySelector && c.querySelector("table"); if (!tb) return;
              tb.querySelectorAll("tr").forEach((tr) => {
                const rand = [];
                tr.querySelectorAll("th,td").forEach((td) => {
                  if (td.classList.contains("zi-cap")) rand.push(td.children[0].textContent.trim() + " " + td.children[1].textContent.trim());
                  else rand.push(td.querySelector("button") ? "" : valoare(td.textContent));
                  for (let k = 1; k < (td.colSpan || 1); k++) rand.push("");
                });
                if (tr.classList.contains("cat") || tr.classList.contains("sub")) { const r = aoa.length; imbin.push({ s: { r, c: 0 }, e: { r, c: Math.max(rand.length - 1, 1) } }); }
                latime = Math.max(latime, rand.length); aoa.push(rand);
              });
            });
            const ws = X.utils.aoa_to_sheet(aoa);
            const lungNume = aoa.reduce((m, r) => (typeof r[1] === "string" && r.length > 5 ? Math.max(m, r[1].length) : m), 12);
            ws["!cols"] = [{ wch: 8 }, { wch: Math.min(Math.max(lungNume + 2, 18), 60) }].concat(Array.from({ length: Math.max(latime - 2, 0) }, () => ({ wch: 6 })));
            ws["!merges"] = imbin;
            const sem = (i) => { const r = []; r[1] = SEMNATURI[0][i]; r[12] = SEMNATURI[1][i]; r[24] = SEMNATURI[2][i]; return Array.from(r, (x) => x || ""); };
            X.utils.sheet_add_aoa(ws, [[], [], sem(0), sem(1), [], sem(2)], { origin: -1 });
            X.utils.book_append_sheet(wb, ws, loc.slice(0, 31));
          });
          X.writeFile(wb, numeFisierLuna() + ".xlsx");
        } catch (e) { mesajPontaj("Exportul Excel nu a reușit. Încearcă din nou.", false); }
        buton.disabled = false;
      }
  $("btn-cm").addEventListener("click", () => { if (foaie) deschideInlocuire("CM"); });
  $("btn-inv").addEventListener("click", () => { if (foaie) deschideInlocuire("I"); });
  function deschideZiLibera(t) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        const cur = foaie.libere.get(t);
        cutie.appendChild(el("h3", "", dataLunga(t)));
        cutie.appendChild(el("div", "who", cur ? "Zi liberă: " + cur.motiv + " · " + (TIP_ZI[cur.tip] || cur.tip) : "Zi lucrătoare"));
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert");
        const ctl = el("div", "ctl");
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        const gata = async (error, text) => {
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zona.classList.add("hidden"); mesajPontaj(text, true); incarcaFoaie();
        };
        if (cur) {
          cutie.appendChild(el("p", "who", "Dacă o scoți din zilele libere, ziua devine lucrătoare și se recalculează orele și zilele lucrate."));
          const ok = el("button", "", "Scoate din zilele libere"); ok.type = "button";
          ok.addEventListener("click", async () => { ok.disabled = true; const { error } = await db.from("zile_libere").delete().eq("data", t); ok.disabled = false; gata(error, "Ziua nu mai este liberă."); });
          ctl.append(ok, nu);
        } else {
          const l1 = el("label", "", "Motiv (ex. Zi liberă stabilită de minister)"); cutie.appendChild(l1);
          const motiv = document.createElement("input"); motiv.maxLength = 80; motiv.autocomplete = "off"; cutie.appendChild(motiv);
          const l2 = el("label", "", "Tip"); cutie.appendChild(l2);
          const tip = document.createElement("select");
          [["men", "Liber stabilit de minister"], ["legala", "Sărbătoare legală"], ["alta", "Altă zi liberă"]].forEach(([v, x]) => tip.add(new Option(x, v)));
          cutie.appendChild(tip);
          const ok = el("button", "", "Setează ca zi liberă"); ok.type = "button";
          ok.addEventListener("click", async () => {
            const m = motiv.value.trim(); if (!m) { msg.textContent = "Scrie motivul."; return; }
            ok.disabled = true; const { error } = await db.from("zile_libere").upsert([{ data: t, motiv: m, tip: tip.value }], { onConflict: "data" }); ok.disabled = false;
            gata(error, "Ziua a fost setată ca zi liberă.");
          });
          ctl.append(ok, nu);
        }
        const zonaP = el("div", "zona-pco");
        zonaP.appendChild(el("div", "who", "Plata cu ora (PCO, DT, PIP) – pentru toți angajații, de la această zi până la:"));
        const panaP = document.createElement("select");
        { const d0 = Number(t.slice(8, 10)); for (let d = d0; d <= foaie.nz; d++) { const z = foaie.start.slice(0, 8) + String(d).padStart(2, "0"); panaP.add(new Option(d === d0 ? "Doar această zi" : dataLunga(z), z)); } }
        zonaP.appendChild(panaP);
        const toateNormele = () => foaie.ang.flatMap((p) => (p.norme || []).filter((n) => foaie.pco.has(p.id + "|" + n.loc)).map((n) => n.id));
        const zileP = () => { const out = []; for (let d = dinIso(t); iso(d) <= panaP.value; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(), z = iso(d); if (w !== 0 && w !== 6 && !foaie.libere.has(z)) out.push(z); } return out; };
        const nrScosi = () => toateNormele().filter((id) => foaie.fp.has(id + "|" + t)).length;
        const perechP = el("div", "pco-alege");
        const bDaP = el("button", "pco-da", "✓ Se numără"); bDaP.type = "button";
        const bNuP = el("button", "pco-nu", "✕ Nu se numără"); bNuP.type = "button";
        const stareP = el("div", "who");
        const arataStareP = () => { const n = nrScosi(), tot = toateNormele().length; bDaP.classList.toggle("activ", n === 0); bNuP.classList.toggle("activ", n > 0); stareP.textContent = n === 0 ? "" : n === tot ? "Acum: niciun angajat nu se numără în această zi." : "Acum: " + n + " din " + tot + " angajați nu se numără în această zi."; };
        const setezaTotiP = async (adauga) => {
          const ids = toateNormele(), zile = zileP();
          if (!ids.length || !zile.length) { msg.textContent = "Nu sunt angajați cu plata cu ora în zilele alese."; return; }
          bDaP.disabled = bNuP.disabled = true; let error = null;
          if (adauga) {
            const rows = ids.flatMap((id) => zile.map((z) => ({ norma_id: id, zi: z })));
            for (let i = 0; i < rows.length && !error; i += 500) ({ error } = await db.from("pontaj_fara_pco").upsert(rows.slice(i, i + 500), { onConflict: "norma_id,zi" }));
          } else {
            for (let i = 0; i < ids.length && !error; i += 100) ({ error } = await db.from("pontaj_fara_pco").delete().in("norma_id", ids.slice(i, i + 100)).in("zi", zile));
          }
          bDaP.disabled = bNuP.disabled = false;
          gata(error, adauga ? "Zilele alese nu se numără la plata cu ora, pentru toți." : "Zilele alese se numără la plata cu ora, pentru toți.");
        };
        bDaP.addEventListener("click", () => setezaTotiP(false)); bNuP.addEventListener("click", () => setezaTotiP(true));
        perechP.append(bDaP, bNuP); zonaP.append(perechP, stareP); arataStareP();
        cutie.appendChild(zonaP);
        const grup = el("button", "secondary", "Setează concediu pentru mai mulți angajați"); grup.type = "button";
        grup.addEventListener("click", () => deschideGrup(t));
        ctl.appendChild(grup);
        const nrMan = [...foaie.manual.keys()].filter((k) => k.endsWith("|" + t)).length;
        if (nrMan) {
          const sterg = el("button", "secondary", "Șterge toate codurile puse manual în această zi (" + nrMan + ")"); sterg.type = "button";
          let armat = false;
          sterg.addEventListener("click", async () => {
            if (!armat) { armat = true; sterg.textContent = "Sigur? Apasă încă o dată"; return; }
            sterg.disabled = true;
            const ids = [...foaie.manual.keys()].filter((k) => k.endsWith("|" + t)).map((k) => k.split("|")[0]);
            for (let i = 0; i < ids.length; i += 100) {
              const { error } = await db.from("pontaj_manual").delete().in("norma_id", ids.slice(i, i + 100)).eq("zi", t);
              if (error) { sterg.disabled = false; msg.textContent = "Nu s-a putut șterge tot. Încearcă din nou."; incarcaFoaie(); return; }
            }
            zona.classList.add("hidden"); mesajPontaj("Codurile din această zi au fost șterse.", true); incarcaFoaie();
          });
          ctl.appendChild(sterg);
        }
        cutie.appendChild(msg); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  function deschideGrup(t) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie lat");
        cutie.appendChild(el("h3", "", "Concediu pentru mai mulți angajați"));
        cutie.appendChild(el("div", "who", "Alegi zilele, apoi debifezi pe cei care nu sunt în concediu. Dacă nimeni nu are încă codul, sunt bifate toate cadrele didactice. Apoi apeși „Salvează”."));
        const l1 = el("label", "", "Cod"); cutie.appendChild(l1);
        const cod = document.createElement("select");
        COD_ZIUA.filter((c) => c !== "PCO").forEach((c) => cod.add(new Option(c + " · " + COD_NUME[c], c)));
        cutie.appendChild(cod);
        cutie.appendChild(el("label", "", "De la"));
        const deLa = document.createElement("select");
        for (let d = 1; d <= foaie.nz; d++) { const z = foaie.start.slice(0, 8) + String(d).padStart(2, "0"); deLa.add(new Option(dataLunga(z), z)); }
        deLa.value = t;
        cutie.appendChild(deLa);
        cutie.appendChild(el("label", "", "Până la (se sar weekendurile și zilele libere; doar în luna afișată)"));
        const pana = document.createElement("select");
        const refaPana = () => { const v = pana.value; pana.replaceChildren(); const d0 = Number(deLa.value.slice(8, 10)); for (let d = d0; d <= foaie.nz; d++) { const z = foaie.start.slice(0, 8) + String(d).padStart(2, "0"); pana.add(new Option(d === d0 ? "Doar această zi" : dataLunga(z), z)); } if (v && v >= deLa.value) pana.value = v; };
        refaPana();
        cutie.appendChild(pana);
        // persoane și grupe
        const grupaDe = (n) => (CATEGORII_PE_FUNCTII.includes(n.categorie) && n.functie) ? n.functie : n.categorie;
        const pers = foaie.ang.map((p) => ({ p, ns: (p.norme || []).filter((n) => !n.doar_pco) })).filter((x) => x.ns.length);
        pers.forEach((x) => { x.grupe = new Set(x.ns.map(grupaDe)); x.cb = null; });
        pers.sort((a, b) => a.p.nume.localeCompare(b.p.nume, "ro"));
        const toateGrupele = [...new Set(pers.flatMap((x) => [...x.grupe]))].sort((a, b) => a.localeCompare(b, "ro"));
        cutie.appendChild(el("label", "", "Categorii de personal"));
        const chips = el("div", "coduri"); cutie.appendChild(chips);
        const lista = el("div", "lista-grup"); cutie.appendChild(lista);
        const numar = el("div", "who"); cutie.appendChild(numar);
        const actualizeaza = () => { numar.textContent = pers.filter((x) => x.cb.checked).length + " bifați din " + pers.length; };
        const DIDACTICE = ["Profesori", "Învățători", "Educatoare", "Profesori discipline tehnice / ingineri"];
        const esteDidactic = (x) => x.ns.some((n) => DIDACTICE.includes(n.categorie));
        const enCCC = (x) => (foaie.ccc || []).some((c) => c.angajat_id === x.p.id && c.de_la <= pana.value && c.pana_la >= deLa.value);
        const poateBifa = (x) => !enCCC(x) || x.confirmat;
        const areCod = (x) => x.ns.some((n) => foaie.manual.get(n.id + "|" + deLa.value) === cod.value);
        const recalculeaza = () => {
          pers.forEach((x) => { x.init = areCod(x); });
          const nimeni = !pers.some((x) => x.init);
          pers.forEach((x) => { x.cb.checked = (nimeni ? esteDidactic(x) : x.init) && poateBifa(x); x.et.textContent = x.init ? "· are " + cod.value : enCCC(x) ? "· în concediu de creștere a copilului" : ""; });
          actualizeaza();
        };
        cod.addEventListener("change", recalculeaza);
        deLa.addEventListener("change", () => { refaPana(); recalculeaza(); });
        pana.addEventListener("change", () => { pers.forEach((q) => { if (!poateBifa(q)) q.cb.checked = false; if (!q.init) q.et.textContent = enCCC(q) ? "· în concediu de creștere a copilului" : ""; }); actualizeaza(); });
        const chipDe = (nume, fn) => { const b = el("button", "secondary", nume); b.type = "button"; b.addEventListener("click", fn); chips.appendChild(b); };
        toateGrupele.forEach((g) => chipDe(g, () => {
          const membri = pers.filter((x) => x.grupe.has(g)); const toti = membri.filter(poateBifa).every((x) => x.cb.checked);
          membri.forEach((x) => { x.cb.checked = !toti && poateBifa(x); }); actualizeaza();
        }));
        chipDe("Cadre didactice", () => { const membri = pers.filter(esteDidactic); const toti = membri.every((x) => x.cb.checked); membri.forEach((x) => { x.cb.checked = !toti && poateBifa(x); }); actualizeaza(); });
        chipDe("Toți", () => { const toti = pers.filter(poateBifa).every((x) => x.cb.checked); pers.forEach((x) => { x.cb.checked = !toti && poateBifa(x); }); actualizeaza(); });
        pers.forEach((x) => {
          const lb = el("label", "rand-grup"); const cb = document.createElement("input"); cb.type = "checkbox"; x.cb = cb;
          cb.addEventListener("change", () => {
            if (cb.checked && !poateBifa(x)) {
              if (confirm(x.p.nume + " este în concediu pentru creșterea copilului în perioada aleasă.\n\nLe pui totuși concediul de odihnă?")) x.confirmat = true; else cb.checked = false;
            }
            actualizeaza();
          });
          lb.appendChild(cb); lb.appendChild(el("span", "", x.p.nume + " · " + [...new Set(x.ns.map((n) => n.loc))].join(", ") + " · " + [...x.grupe].join(", ")));
          x.et = el("strong", "", ""); lb.appendChild(x.et);
          lista.appendChild(lb);
        });
        recalculeaza();
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert"); cutie.appendChild(msg);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          const alesi = pers.filter((x) => x.cb.checked);
          const scosi = pers.filter((x) => x.init && !x.cb.checked);
          if (!alesi.length && !scosi.length) { msg.textContent = "Nu ai schimbat nimic."; return; }
          const zile = [];
          for (let d = dinIso(deLa.value); iso(d) <= pana.value; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(), z = iso(d); if (w !== 0 && w !== 6 && !foaie.libere.has(z)) zile.push(z); }
          if (!zile.length) { msg.textContent = "Intervalul ales nu are zile lucrătoare."; return; }
          ok.disabled = true;
          const idsScosi = scosi.flatMap((x) => x.ns.map((n) => n.id));
          for (let i = 0; i < idsScosi.length; i += 100) {
            const { error } = await db.from("pontaj_manual").delete().in("norma_id", idsScosi.slice(i, i + 100)).in("zi", zile).eq("valoare", cod.value);
            if (error) { ok.disabled = false; msg.textContent = "Nu s-a putut șterge tot. Încearcă din nou."; incarcaFoaie(); return; }
          }
          const rows = [];
          alesi.forEach((x) => x.ns.forEach((n) => zile.forEach((z) => { if (!(foaie.absente && foaie.absente.has(n.id + "|" + z)) || (x.confirmat && foaie.absente.get(n.id + "|" + z) === "CCC")) rows.push({ norma_id: n.id, zi: z, valoare: cod.value, ore_n: null }); })));
          for (let i = 0; i < rows.length; i += 500) {
            const { error } = await db.from("pontaj_manual").upsert(rows.slice(i, i + 500), { onConflict: "norma_id,zi" });
            if (error) { ok.disabled = false; msg.textContent = "Nu s-a putut salva tot. Încearcă din nou."; incarcaFoaie(); return; }
          }
          zona.classList.add("hidden"); mesajPontaj(cod.value + ": " + alesi.length + " bifați" + (scosi.length ? ", " + scosi.length + " scoși" : "") + ".", true); incarcaFoaie();
        });
        ctl.append(ok, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
      }
  async function scoateZileDinInlocuiri(p, zile) {
        const nid = new Set((p.norme || []).map((n) => n.id));
        const scoase = new Set(zile);
        const qs = (foaie.inloc || []).filter((q) => nid.has(q.norma_id) && zile.some((z) => z >= q.de_la && z <= q.pana_la));
        for (const q of qs) {
          const segmente = []; let cur = null;
          for (let d = dinIso(q.de_la); iso(d) <= q.pana_la; d.setUTCDate(d.getUTCDate() + 1)) {
            const z = iso(d);
            if (scoase.has(z)) { cur = null; continue; }
            if (!cur) { cur = { de: z, pana: z }; segmente.push(cur); } else cur.pana = z;
          }
          const lucr = (sg) => { for (let d = dinIso(sg.de); iso(d) <= sg.pana; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) return true; } return false; };
          const buni = segmente.filter(lucr);
          const filtrat = (obj, sg) => { if (!obj) return obj; const o = {}; Object.keys(obj).forEach((z) => { if (z >= sg.de && z <= sg.pana) o[z] = obj[z]; }); return o; };
          if (!buni.length) { const { error } = await db.from("pontaj_inlocuiri").update({ sters_la: new Date().toISOString() }).eq("id", q.id); if (error) return error; continue; }
          const primul = buni[0];
          const { error } = await db.from("pontaj_inlocuiri").update({ de_la: primul.de, pana_la: primul.pana, ore: filtrat(q.ore, primul), ore_clase: q.ore_clase ? filtrat(q.ore_clase, primul) : null }).eq("id", q.id);
          if (error) return error;
          for (const sg of buni.slice(1)) {
            const { error: e3 } = await db.from("pontaj_inlocuiri").insert({ norma_id: q.norma_id, tip: q.tip, de_la: sg.de, pana_la: sg.pana, inlocuitor_angajat_id: q.inlocuitor_angajat_id, inlocuitor_nume: q.inlocuitor_nume, ore: filtrat(q.ore, sg), ore_clase: q.ore_clase ? filtrat(q.ore_clase, sg) : null, partial: !!q.partial });
            if (e3) return e3;
          }
        }
        return null;
      }
  function deschideEditor(r, t) {
        const zona = $("cel-editor"); zona.replaceChildren();
        const cutie = el("div", "cutie");
        cutie.appendChild(el("h3", "", r.p.nume + " · " + r.n.loc));
        cutie.appendChild(el("div", "who", dataLunga(t) + (r.n.functie ? " · " + r.n.functie : "")));
        const cur = arataValoare(r.n, t);
        cutie.appendChild(el("label", "", "Ore (număr întreg) sau cod"));
        const inp = document.createElement("input"); inp.maxLength = 4; inp.autocomplete = "off"; inp.value = cur.v || ""; inp.placeholder = "ex. 4 sau CO";
        cutie.appendChild(inp);
        const wZi = dinIso(t).getUTCDay();
        const orarZi = (foaie.orar || []).filter((o) => o.angajat_id === r.p.id && Number(o.zi) === wZi).sort((x, y) => x.ora - y.ora);
        const autoZi = Number(valoareAutomata(r.n, t)) || 0;
        const oreBrut = (foaie.oreN.get(r.n.id + "|" + t) || "").split(",").filter(Boolean);
        const invSalv = oreBrut.filter((x) => x.startsWith("!")).map((x) => x.replace(/^!/, ""));
        const oreSalv = oreBrut.filter((x) => !x.startsWith("!"));
        if (invSalv.length) {
          const ci = el("div", "who", "Învoire aprobată din cererea de învoire: " + invSalv.map((x) => { const [o, c] = x.split(":"); return "ora " + o + ", clasa " + c; }).join("; ") + ". Au rămas " + cur.v + " din " + autoZi + " ore. Pentru a o schimba, modifică sau șterge cererea din modulul Cereri de învoire.");
          cutie.appendChild(ci);
        }
        const zonaN = el("div", "zona-n hidden");
        zonaN.appendChild(el("div", "who", "Absență nemotivată – alege cât a lipsit:"));
        const rb = (val, txt) => { const l = el("label", "n-opt"); const i = document.createElement("input"); i.type = "radio"; i.name = "n-fel"; i.value = val; l.append(i, document.createTextNode(" " + txt)); zonaN.appendChild(l); return i; };
        const rbZi = rb("zi", "Toată ziua (nu a fost prezent/ă la programul școlar)");
        const rbOre = orarZi.length ? rb("ore", "Doar la anumite ore (bifează clasele)") : null;
        const bife = el("div", "n-bife hidden");
        const cbs = orarZi.map((o) => { const l = el("label", "n-ora"); const c = document.createElement("input"); c.type = "checkbox"; c.value = o.ora + ":" + o.clasa; c.checked = oreSalv.includes(c.value); l.append(c, document.createTextNode(" ora " + o.ora + " – clasa " + o.clasa)); bife.appendChild(l); return c; });
        zonaN.appendChild(bife); cutie.appendChild(zonaN);
        (oreSalv.length && rbOre ? rbOre : rbZi).checked = true;
        const pana = document.createElement("select");
        const arataN = () => {
          const esteN = inp.value.trim().toUpperCase() === "N";
          zonaN.classList.toggle("hidden", !esteN);
          const partial = !!(esteN && rbOre && rbOre.checked);
          bife.classList.toggle("hidden", !partial);
          if (partial) { pana.value = t; pana.disabled = true; } else pana.disabled = false;
        };
        inp.addEventListener("input", arataN); zonaN.addEventListener("change", arataN);
        if (oreSalv.length) inp.value = "N";
        const cod = el("div", "coduri");
        COD_ZIUA.forEach((c) => { const b = el("button", "secondary", c + " · " + COD_NUME[c]); b.type = "button"; b.addEventListener("click", () => { inp.value = c; arataN(); }); cod.appendChild(b); });
        cutie.appendChild(cod);
        cutie.appendChild(el("label", "", "Aplică și la zilele următoare, până la (se sar weekendurile și zilele libere)"));
        const d0 = Number(t.slice(8, 10));
        for (let d = d0; d <= foaie.nz; d++) { const z = foaie.start.slice(0, 8) + String(d).padStart(2, "0"); pana.add(new Option(d === d0 ? "Doar această zi" : dataLunga(z), z)); }
        cutie.appendChild(pana);
        const msg = el("div", "panel-msg"); msg.setAttribute("role", "alert");
        const zonaP = el("div", "zona-pco");
        zonaP.appendChild(el("div", "who", "Plata cu ora (PCO, DT, PIP) – se aplică imediat zilelor alese mai sus"));
        const perech = el("div", "pco-alege");
        const bDa = el("button", "pco-da", "✓ Se numără"); bDa.type = "button";
        const bNu = el("button", "pco-nu", "✕ Nu se numără"); bNu.type = "button";
        const arataStare = () => { const scos = foaie.fp.has(r.n.id + "|" + t); bDa.classList.toggle("activ", !scos); bNu.classList.toggle("activ", scos); };
        const seteaza = async (adauga) => {
          if (foaie.fp.has(r.n.id + "|" + t) === adauga && lista().every((z) => foaie.fp.has(r.n.id + "|" + z) === adauga)) return;
          const zile = lista(); bDa.disabled = bNu.disabled = true;
          const { error } = adauga
            ? await db.from("pontaj_fara_pco").upsert(zile.map((z) => ({ norma_id: r.n.id, zi: z })), { onConflict: "norma_id,zi" })
            : await db.from("pontaj_fara_pco").delete().eq("norma_id", r.n.id).in("zi", zile);
          bDa.disabled = bNu.disabled = false;
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zile.forEach((z) => { if (adauga) foaie.fp.add(r.n.id + "|" + z); else foaie.fp.delete(r.n.id + "|" + z); });
          arataStare(); deseneazaFoaia();
        };
        bDa.addEventListener("click", () => seteaza(false)); bNu.addEventListener("click", () => seteaza(true));
        perech.append(bDa, bNu); zonaP.appendChild(perech); arataStare();
        cutie.appendChild(zonaP); cutie.appendChild(msg);
        const lista = () => {
          const sf = pana.value || t; const out = [];
          for (let d = dinIso(t); iso(d) <= sf; d.setUTCDate(d.getUTCDate() + 1)) {
            const z = iso(d), w = d.getUTCDay();
            if (z === t || (w !== 0 && w !== 6 && !foaie.libere.has(z))) out.push(z);
          }
          return out;
        };
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează"); ok.type = "button";
        const auto = el("button", "secondary", "Șterge codul (revine la automat; scoate ziua și din concediul medical sau învoire)"); auto.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.classList.add("hidden"));
        zona.addEventListener("click", (e) => { if (e.target === zona) zona.classList.add("hidden"); }, { once: true });
        ok.addEventListener("click", async () => {
          const v = inp.value.trim().toUpperCase();
          if (!(/^\d{1,2}$/.test(v) && Number(v) <= 24) && !COD_ZIUA.includes(v)) { msg.textContent = "Scrie un număr între 0 și 24 sau unul dintre coduri."; return; }
          let val = v, oreN = null, zile = lista();
          if (v === "N" && rbOre && rbOre.checked) {
            const alese = cbs.filter((c) => c.checked).map((c) => c.value);
            if (!alese.length) { msg.textContent = "Bifează cel puțin o oră sau alege „Toată ziua”."; return; }
            if (alese.length >= orarZi.length || alese.length >= autoZi) val = "N";
            else { val = String(Math.max(0, autoZi - alese.length)); oreN = alese.join(","); }
            zile = [t];
          }
          ok.disabled = true;
          const { error } = await db.from("pontaj_manual").upsert(zile.map((z) => ({ norma_id: r.n.id, zi: z, valoare: val, ore_n: oreN })), { onConflict: "norma_id,zi" });
          ok.disabled = false;
          if (error) { msg.textContent = "Nu s-a putut salva. Încearcă din nou."; return; }
          zile.forEach((z) => { foaie.manual.set(r.n.id + "|" + z, val); if (oreN) foaie.oreN.set(r.n.id + "|" + z, oreN); else foaie.oreN.delete(r.n.id + "|" + z); });
          zona.classList.add("hidden"); deseneazaFoaia();
        });
        auto.addEventListener("click", async () => {
          const zile = lista(); auto.disabled = true;
          const { error } = await db.from("pontaj_manual").delete().eq("norma_id", r.n.id).in("zi", zile);
          if (error) { auto.disabled = false; msg.textContent = "Nu s-a putut reveni la automat. Încearcă din nou."; return; }
          const e2 = await scoateZileDinInlocuiri(r.p, zile);
          auto.disabled = false;
          if (e2) { msg.textContent = "Codul a fost șters, dar concediul medical sau învoirea nu s-a putut modifica. Încearcă din nou."; incarcaFoaie(); return; }
          zile.forEach((z) => { foaie.manual.delete(r.n.id + "|" + z); foaie.oreN.delete(r.n.id + "|" + z); });
          zona.classList.add("hidden"); incarcaFoaie();
        });
        ctl.append(ok, auto, nu); cutie.appendChild(ctl);
        zona.appendChild(cutie); zona.classList.remove("hidden");
        inp.focus(); arataN();
      }
  $("luna-select").addEventListener("change", () => { lunaSel = $("luna-select").value; try { localStorage.setItem("lunaPontaj", lunaSel); } catch (e) {} incarcaFoaie(); });
  const muta = (pas) => { const o = $("luna-select").options; const i = $("luna-select").selectedIndex + pas; if (i >= 0 && i < o.length) { $("luna-select").selectedIndex = i; $("luna-select").dispatchEvent(new Event("change")); } };
  $("luna-prev").addEventListener("click", () => muta(-1));
  $("luna-next").addEventListener("click", () => muta(1));
  let pcoTabele = [], pcoTabelId = null, pcoPersoane = [], pcoValori = {};
  const LUNI_RO = ["ianuarie","februarie","martie","aprilie","mai","iunie","iulie","august","septembrie","octombrie","noiembrie","decembrie"];
  const dataScurta = (t) => t.slice(8, 10) + "/" + t.slice(5, 7) + "/" + t.slice(0, 4);
  const lunaLunga = (t) => "1 " + LUNI_RO[Number(t.slice(5, 7)) - 1] + " " + t.slice(0, 4);
  const DISC_TEHNICE = "Profesori discipline tehnice / ingineri";
  const pcoUltim = () => pcoTabele.length ? pcoTabele[pcoTabele.length - 1] : null;
  const pcoEditabil = () => poateEdita() && pcoTabelId && pcoUltim() && pcoUltim().id === pcoTabelId;
  $("btn-co-pag").addEventListener("click", () => { location.hash = "#/m/concediu"; });
  $("btn-pco").addEventListener("click", () => {
        $("pont-principal").classList.add("hidden");
        $("btn-pco").classList.add("hidden"); $("btn-co-pag").classList.add("hidden");
        $("plata-ora").classList.remove("hidden");
        mesajPontaj("");
        incarcaPCO();
      });
  $("inapoi-pco").addEventListener("click", () => {
        $("plata-ora").classList.add("hidden");
        $("btn-pco").classList.remove("hidden"); $("btn-co-pag").classList.remove("hidden");
        $("pont-principal").classList.remove("hidden");
        $("pco-form-loc").replaceChildren();
        mesajPontaj("");
        incarcaFoaie();
      });
  async function incarcaPCO(alege) {
        $("pco-form-loc").replaceChildren();
        $("pco-lista").replaceChildren(); $("pco-numar").textContent = "";
        if (!anId) return;
        const [t, p] = await Promise.all([
          db.from("pco_tabele").select("id, valabil_de").eq("an_id", anId).order("valabil_de"),
          db.from("angajati").select("id, nume, persoana_id, persoane(cod), norme(loc, categorie, ordine)").eq("an_id", anId).is("sters_la", null).order("nume")
        ]);
        if (t.error || p.error) return mesajPontaj("Nu s-au putut încărca datele. Încearcă din nou.");
        pcoTabele = t.data;
        pcoPersoane = eticheteOmonime(p.data.sort((a, b) => colator.compare(a.nume, b.nume)));
        const azi = iso(new Date());
        const inVigoare = [...pcoTabele].reverse().find((x) => x.valabil_de <= azi);
        pcoTabelId = (pcoTabele.find((x) => x.id === alege) || pcoTabele.find((x) => x.id === pcoTabelId) || inVigoare || pcoTabele[0] || {}).id || null;
        const sel = $("pco-tabel"); sel.replaceChildren();
        pcoTabele.forEach((x) => sel.add(new Option("Valabil de la " + dataScurta(x.valabil_de) + (inVigoare && inVigoare.id === x.id ? " · în vigoare" : x.valabil_de > azi ? " · viitor" : " · istoric"), x.id)));
        if (pcoTabelId) sel.value = pcoTabelId;
        sel.classList.toggle("hidden", !pcoTabele.length);
        $("pco-nou").classList.toggle("hidden", !poateEdita());
        await incarcaValoriPCO();
      }
  async function incarcaValoriPCO() {
        pcoValori = {};
        if (pcoTabelId) {
          const { data, error } = await db.from("pco_valori").select("angajat_id, loc, pco, dt, pip").eq("tabel_id", pcoTabelId);
          if (error) return mesajPontaj("Nu s-au putut încărca valorile. Încearcă din nou.");
          data.forEach((v) => { pcoValori[v.angajat_id + "|" + v.loc] = v; });
        }
        const info = $("pco-info");
        const ult = pcoTabelId && pcoUltim() && pcoUltim().id === pcoTabelId;
        info.classList.toggle("hidden", !pcoTabelId || ult);
        if (pcoTabelId && !ult) info.textContent = "Tabel vechi: se poate doar consulta. Se folosește pentru lunile dinaintea următorului tabel.";
        $("pco-sterge").classList.toggle("hidden", !(pcoEditabil()));
        if (!pcoTabele.length) {
          $("pco-lista").appendChild(el("p", "who", "Nu există niciun tabel pentru acest an școlar." + (poateEdita() ? " Creează primul tabel, de la 1 septembrie." : "")));
          return;
        }
        deseneazaPCO();
      }
  const areVal = (v) => v && (+v.pco || +v.dt || +v.pip);
  function deseneazaPCO() {
        const lista = $("pco-lista"); lista.replaceChildren();
        const q = nrm($("pco-cauta").value);
        const edit = pcoEditabil();
        const numara = () => Object.values(pcoValori).filter(areVal).length;
        const rezumat = () => numara() + " locuri cu plata cu ora în acest tabel · total lunar = ore pe săptămână × zile lucrate × 0,2 (se calculează în foaia lunară)";
        $("pco-numar").textContent = rezumat();
        pcoPersoane.filter((p) => !q || nrm(p.nume).includes(q)).forEach((p) => {
          const locuri = LOCURI.filter((l) => (p.norme || []).some((n) => n.loc === l));
          locuri.forEach((loc) => {
            const k = p.id + "|" + loc;
            const v = pcoValori[k] || { pco: 0, dt: 0, pip: 0 };
            const tehnic = (p.norme || []).some((n) => n.loc === loc && n.categorie === DISC_TEHNICE);
            const r = el("div", "pco-rand" + (areVal(v) ? " activ" : ""));
            const st = el("div", "");
            st.appendChild(el("div", "pn", p.eticheta || p.nume));
            st.appendChild(el("div", "pl", loc));
            r.appendChild(st);
            const vb = el("div", "pco-val");
            const campuri = [["pco", "PCO"]]; if (tehnic) campuri.push(["dt", "DT"], ["pip", "PIP"]);
            const inputs = {};
            campuri.forEach(([c, et]) => {
              const l = el("label", "", et);
              const i = document.createElement("input");
              i.type = "number"; i.step = "0.01"; i.min = "0"; i.max = "60"; i.inputMode = "decimal";
              i.value = +v[c] ? String(+v[c]) : ""; i.disabled = !edit; i.placeholder = "0";
              inputs[c] = i; l.appendChild(i); vb.appendChild(l);
            });
            r.appendChild(vb);
            const salveaza = async () => {
              const n = (c) => { const x = inputs[c] ? Number(String(inputs[c].value).replace(",", ".")) : 0; return Number.isFinite(x) ? x : NaN; };
              const nou = { pco: n("pco"), dt: n("dt"), pip: n("pip") };
              if ([nou.pco, nou.dt, nou.pip].some((x) => isNaN(x) || x < 0 || x > 60)) return mesajPontaj("Scrie un număr între 0 și 60.");
              const vechi = pcoValori[k] || { pco: 0, dt: 0, pip: 0 };
              if (+vechi.pco === nou.pco && +vechi.dt === nou.dt && +vechi.pip === nou.pip) return;
              const { error } = await db.from("pco_valori").upsert({ tabel_id: pcoTabelId, angajat_id: p.id, loc, ...nou }, { onConflict: "tabel_id,angajat_id,loc" });
              if (error) return mesajPontaj("Nu s-a putut salva. Încearcă din nou.");
              pcoValori[k] = { angajat_id: p.id, loc, ...nou };
              r.classList.toggle("activ", !!areVal(nou));
              mesajPontaj("Salvat: " + p.nume + " · " + loc, true);
              $("pco-numar").textContent = rezumat();
            };
            Object.values(inputs).forEach((i) => i.addEventListener("change", salveaza));
            lista.appendChild(r);
          });
        });
      }
  $("pco-tabel").addEventListener("change", () => { pcoTabelId = $("pco-tabel").value; mesajPontaj(""); $("pco-form-loc").replaceChildren(); incarcaValoriPCO(); });
  $("pco-cauta").addEventListener("input", () => { if (pcoTabele.length) deseneazaPCO(); });
  $("pco-nou").addEventListener("click", () => {
        const a = anCurent(); if (!a) return;
        const y1 = Number(a.denumire.slice(0, 4));
        const zona = $("pco-form-loc"); zona.replaceChildren();
        const ult = pcoUltim();
        const opt = [];
        for (let k = 0; k < 12; k++) {
          const m = ((8 + k) % 12), an = y1 + (8 + k >= 12 ? 1 : 0);
          const t = an + "-" + String(m + 1).padStart(2, "0") + "-01";
          if (!ult || t > ult.valabil_de) opt.push(t);
        }
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", ult ? "Tabel nou de la…" : "Primul tabel al anului"));
        if (!opt.length) { box.appendChild(el("p", "who", "Nu mai există luni după ultimul tabel în acest an școlar.")); }
        const sel = document.createElement("select");
        opt.forEach((t) => sel.add(new Option(lunaLunga(t), t)));
        if (opt.length) {
          box.appendChild(el("label", "", "Valabil de la"));
          box.appendChild(sel);
          box.appendChild(el("p", "who", ult ? "Pornește de la o copie a tabelului actual; modifici doar ce s-a schimbat. Tabelul de până acum rămâne neschimbat și se folosește pentru lunile de dinainte." : "Tabelul se aplică de la această lună până apare un tabel nou."));
        }
        const ctl = el("div", "ctl");
        if (opt.length) {
          const ok = el("button", "", "Creează"); ok.type = "button";
          ok.addEventListener("click", async () => {
            ok.disabled = true;
            const { data, error } = await db.rpc("creeaza_tabel_pco", { p_an: anId, p_data: sel.value });
            ok.disabled = false;
            if (error) return mesajPontaj("Tabelul nu a putut fi creat. Verifică data și încearcă din nou.");
            mesajPontaj("Tabelul nou a fost creat.", true);
            incarcaPCO(data);
          });
          ctl.appendChild(ok);
        }
        const nu = el("button", "secondary", opt.length ? "Renunță" : "Închide"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ctl.appendChild(nu); box.appendChild(ctl);
        zona.appendChild(box);
      });
  (() => {
        const b = $("pco-sterge"); let armat = false, timer = null;
        b.addEventListener("click", async () => {
          if (!armat) { armat = true; b.textContent = "Sigur? Se șterge tabelul"; timer = setTimeout(() => { armat = false; b.textContent = "Șterge tabelul"; }, 5000); return; }
          clearTimeout(timer); armat = false; b.textContent = "Șterge tabelul"; b.disabled = true;
          const { error } = await db.from("pco_tabele").delete().eq("id", pcoTabelId);
          b.disabled = false;
          mesajPontaj(error ? "Tabelul nu a putut fi șters." : "Tabelul a fost șters.", !error);
          pcoTabelId = null; incarcaPCO();
        });
      })();
  const nrm = (t) => String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  let xlsxPromise = null;
  function incarcaXLSX() {
        if (window.XLSX) return Promise.resolve(window.XLSX);
        if (!xlsxPromise) xlsxPromise = new Promise((ok, nu) => {
          const sc = document.createElement("script");
          sc.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
          sc.onload = () => ok(window.XLSX); sc.onerror = () => { xlsxPromise = null; nu(new Error("xlsx")); };
          document.head.appendChild(sc);
        });
        return xlsxPromise;
      }
  function persoaneCat(l, c) { return angajati.filter((p) => !p.sters_la && (p.norme || []).some((n) => n.loc === l && n.categorie === c)); }
  function catiLoc(l) { const c = CATEGORII[l].slice(); angajati.forEach((p) => { if (!p.sters_la) (p.norme || []).forEach((n) => { if (n.loc === l && !c.includes(n.categorie)) c.push(n.categorie); }); }); return c.filter((x) => persoaneCat(l, x).length); }
  function tiparesteAngajati(alese) {
        const a = anCurent(); const vechi = document.getElementById("tipar-angajati"); if (vechi) vechi.remove();
        const cont = el("div", ""); cont.id = "tipar-angajati";
        const azi = new Date(), z2 = (n) => String(n).padStart(2, "0");
        cont.appendChild(el("p", "ta-scoala", "LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI"));
        cont.appendChild(el("h1", "", "Lista angajaților"));
        cont.appendChild(el("p", "ta-sub", (a ? "Anul școlar " + a.denumire + " · " : "") + "tipărită la " + z2(azi.getDate()) + "/" + z2(azi.getMonth() + 1) + "/" + azi.getFullYear()));
        const unici = new Set();
        LOCURI.forEach((l) => {
          const cats = catiLoc(l).filter((c) => alese.has(l + "|" + c)); if (!cats.length) return;
          cont.appendChild(el("h2", "", NUME_LOC[l]));
          cats.forEach((c) => {
            const pers = persoaneCat(l, c);
            cont.appendChild(el("h3", "", c + " (" + pers.length + ")"));
            const t = document.createElement("table"), th = document.createElement("thead"), hr = document.createElement("tr");
            [["Nr. crt.", "ta-c"], ["Nume și prenume", ""], ["Funcție", ""]].forEach(([x, k]) => hr.appendChild(el("th", k, x))); th.appendChild(hr); t.appendChild(th);
            const tb = document.createElement("tbody");
            pers.forEach((p, i) => {
              unici.add(p.id);
              const n = p.norme.find((x) => x.loc === l && x.categorie === c), alt = [...new Set(p.norme.filter((x) => x.loc !== l).map((x) => x.loc))];
              const r = document.createElement("tr"); r.append(el("td", "ta-c", String(i + 1)), el("td", "", p.nume), el("td", "", [n && n.functie, alt.length ? "și la " + alt.join(", ") : ""].filter(Boolean).join(" · "))); tb.appendChild(r);
            });
            t.appendChild(tb); cont.appendChild(t);
          });
        });
        cont.appendChild(el("p", "ta-total", "Total: " + unici.size + (unici.size === 1 ? " persoană" : " persoane")));
        __lab(cont); document.body.classList.add("tipar-angajati");
        const pag = document.createElement("style"); pag.id = "tipar-angajati-pagina"; pag.textContent = "@page { size: A4 portrait; margin: 15mm; }"; document.head.appendChild(pag);
        const curata = () => { document.body.classList.remove("tipar-angajati"); const c = document.getElementById("tipar-angajati"); if (c) c.remove(); const pg = document.getElementById("tipar-angajati-pagina"); if (pg) pg.remove(); window.removeEventListener("afterprint", curata); };
        __ascult(window, "afterprint", curata);
        const t0 = document.title; document.title = "Lista angajaților" + (a ? " " + a.denumire.replace("–", "-") : "");
        window.print(); setTimeout(() => { document.title = t0; }, 1000); setTimeout(curata, 1500);
      }
  $("ang-tipar").addEventListener("click", () => {
        const cutie = $("ang-tipar-alege");
        if (!cutie.classList.contains("hidden")) { cutie.classList.add("hidden"); cutie.replaceChildren(); return; }
        cutie.replaceChildren(); cutie.classList.remove("hidden");
        cutie.append(el("h3", "", "Ce tipărești?"), el("p", "who", "Bifează categoriile care să apară pe listă."));
        const bife = [], filtruLoc = $("ang-loc").value, rez = el("p", "who");
        const alese = () => new Set(bife.filter((x) => x.i.checked).map((x) => x.k));
        const actualizeaza = () => { const n = alese(), u = new Set(); LOCURI.forEach((l) => catiLoc(l).forEach((c) => { if (n.has(l + "|" + c)) persoaneCat(l, c).forEach((p) => u.add(p.id)); })); rez.textContent = u.size + (u.size === 1 ? " persoană" : " persoane") + " pe listă"; ok.disabled = !n.size; };
        LOCURI.forEach((l) => {
          const cats = catiLoc(l); if (!cats.length) return;
          const g = el("div", "ta-loc"), lbl = el("label", "ta-loc-et"), il = document.createElement("input"); il.type = "checkbox"; il.checked = !filtruLoc || filtruLoc === l;
          lbl.append(il, document.createTextNode(l)); g.appendChild(lbl);
          const dinLoc = [];
          cats.forEach((c) => {
            const lc = el("label", "ta-cat"), ic = document.createElement("input"); ic.type = "checkbox"; ic.checked = il.checked;
            lc.append(ic, document.createTextNode(c), el("span", "ta-nr", String(persoaneCat(l, c).length)));
            g.appendChild(lc); const o = { i: ic, k: l + "|" + c }; bife.push(o); dinLoc.push(ic);
            ic.addEventListener("change", () => { il.checked = dinLoc.every((x) => x.checked); actualizeaza(); });
          });
          il.addEventListener("change", () => { dinLoc.forEach((x) => { x.checked = il.checked; }); actualizeaza(); });
          cutie.appendChild(g);
        });
        if (!bife.length) { cutie.appendChild(el("p", "who", "Nu există angajați de tipărit în acest an școlar.")); return; }
        const ctl = el("div", "ta-ctl"), ok = el("button", "", "🖨 Tipărește"), nu = el("button", "secondary", "Renunță"); ok.type = "button"; nu.type = "button";
        ok.addEventListener("click", () => tiparesteAngajati(alese()));
        nu.addEventListener("click", () => { cutie.classList.add("hidden"); cutie.replaceChildren(); });
        ctl.append(ok, nu); cutie.append(rez, ctl); actualizeaza();
      });
  $("ang-export").addEventListener("click", async () => {
        const a = anCurent(); if (!a) return;
        try {
          const X = await incarcaXLSX();
          const randuri = [["Nume și prenume", "Loc", "Categorie", "Funcție (opțional)", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Doar plata cu ora (Da / Nu)", "Cod persoană (opțional)"]];
          angajati.filter((p) => !p.sters_la).forEach((p) => (p.norme || []).slice().sort((x, y) => x.ordine - y.ordine)
            .forEach((n) => randuri.push([p.nume, n.loc, n.categorie, n.functie || ""].concat(oreDin(n).map((v) => (v === null || v === undefined ? "" : v)), [n.doar_pco ? "Da" : "", (p.persoane && p.persoane.cod) || ""]))));
          const ws = X.utils.aoa_to_sheet(randuri);
          ws["!cols"] = [{ wch: 34 }, { wch: 14 }, { wch: 40 }, { wch: 26 }, { wch: 9 }, { wch: 9 }, { wch: 11 }, { wch: 9 }, { wch: 9 }, { wch: 18 }, { wch: 20 }];
          const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, "Angajați");
          X.writeFile(wb, "angajati-" + a.denumire.replace("–", "-") + ".xlsx");
        } catch (e) { mesajPontaj("Nu s-a putut crea fișierul Excel. Verifică conexiunea la internet."); }
      });
  $("ang-import").addEventListener("click", () => { $("ang-fisier").value = ""; $("ang-fisier").click(); });
  $("ang-fisier").addEventListener("change", async () => {
        const f = $("ang-fisier").files[0]; if (!f) return;
        mesajPontaj("");
        try {
          const X = await incarcaXLSX();
          const wb = X.read(await f.arrayBuffer(), { type: "array" });
          const ws = wb.Sheets["Angajați"] || wb.Sheets[wb.SheetNames.find((n) => nrm(n) !== "instructiuni" && nrm(n) !== "liste") || wb.SheetNames[0]];
          const { data: per, error: ePer } = await db.from("persoane").select("nume");
        if (ePer) { mesajPontaj("Nu s-a putut verifica lista de persoane. Încearcă din nou."); return; }
        previzualizeaza(X.utils.sheet_to_json(ws, { header: 1, defval: "" }), new Set((per || []).map((x) => nrm(x.nume))));
        } catch (e) { mesajPontaj("Fișierul nu a putut fi citit. Folosește șablonul (.xlsx)."); }
      });
  function previzualizeaza(randuri, persoaneExistente) {
        const zona = $("ang-previzualizare"); zona.replaceChildren();
        const h = randuri.findIndex((r) => r.some((c) => nrm(c).startsWith("nume")));
        if (h < 0) return mesajPontaj("Nu găsesc coloanele din șablon (Nume și prenume, Loc, Categorie). Folosește șablonul.");
        const idx = (test) => randuri[h].findIndex((c) => test(nrm(c)));
        const cn = idx((t) => t.startsWith("nume")), cl = idx((t) => t === "loc"), cc = idx((t) => t.startsWith("categor")), cf = idx((t) => t.startsWith("functi")), cd = idx((t) => t.startsWith("doar")), cp = idx((t) => t.startsWith("cod"));
        if (cn < 0 || cl < 0 || cc < 0) return mesajPontaj("Lipsesc coloane din fișier. Folosește șablonul.");
        const cz = NUME_ZILE.map((z) => idx((t) => t === z));
  
        const dupaNume = new Map();
        angajati.forEach((p) => { const k = nrm(p.nume); if (!dupaNume.has(k)) dupaNume.set(k, []); dupaNume.get(k).push(p); });
        const probleme = [], sarite = [], noi = new Map(), peExistenti = [], programNou = [];
        for (let i = h + 1; i < randuri.length; i++) {
          const r = randuri[i], nr = i + 1;
          const nume = String(r[cn] || "").trim().replace(/\s+/g, " ");
          const locT = String(r[cl] || "").trim(), catT = String(r[cc] || "").trim(), functie = cf >= 0 ? String(r[cf] || "").trim() : "";
          if (!nume && !locT && !catT && !functie) continue;
          const loc = LOCURI.find((l) => nrm(l) === nrm(locT));
          const cat = loc ? CATEGORII[loc].find((c) => nrm(c) === nrm(catT)) : null;
          if (nume.length < 3 || nume.length > 100) { probleme.push("Rândul " + nr + ": numele lipsește sau e prea scurt."); continue; }
          if (!loc) { probleme.push("Rândul " + nr + " (" + nume + "): locul „" + locT + "” nu e Centru, Tansa sau Munteni."); continue; }
          if (!cat) { probleme.push("Rândul " + nr + " (" + nume + "): categoria „" + catT + "” nu există la " + loc + "."); continue; }
          if (functie.length > 60) { probleme.push("Rândul " + nr + " (" + nume + "): funcția e prea lungă."); continue; }
          const doarT = cd >= 0 ? nrm(r[cd]) : "";
          if (doarT !== "" && doarT !== "da" && doarT !== "nu") { probleme.push("Rândul " + nr + " (" + nume + "): la „Doar plata cu ora” scrie Da sau Nu (sau lasă gol)."); continue; }
          const doar = doarT === "da";
          const brute = cz.map((c) => (c < 0 ? "" : String(r[c] == null ? "" : r[c]).trim()));
          const proasta = brute.findIndex((v) => v !== "" && !(/^\d+$/.test(v) && Number(v) <= 24));
          if (proasta >= 0) { probleme.push("Rândul " + nr + " (" + nume + "): orele de " + NUME_ZILE[proasta] + " trebuie să fie un număr întreg între 0 și 24."); continue; }
          const ore = brute.some((v) => v !== "") ? brute.map((v) => (v === "" ? 0 : Number(v))) : [null, null, null, null, null];
          const k = nrm(nume); let gasiti = dupaNume.get(k) || [];
          const codT = cp >= 0 ? String(r[cp] == null ? "" : r[cp]).trim().toUpperCase() : "";
          if (codT) { // cu cod de persoană, rândul se potrivește după cod (și numele trebuie să corespundă), nu doar după nume
            if (!/^P-\d{4,}$/.test(codT)) { probleme.push("Rândul " + nr + " (" + nume + "): codul persoanei „" + codT + "” nu are forma P-0001."); continue; }
            const dupaCod = angajati.filter((p) => p.persoane && p.persoane.cod === codT);
            if (!dupaCod.length) { probleme.push("Rândul " + nr + " (" + nume + "): codul „" + codT + "” nu corespunde niciunui angajat din acest an."); continue; }
            if (nrm(dupaCod[0].nume) !== k) { probleme.push("Rândul " + nr + " (" + nume + "): codul „" + codT + "” aparține altei persoane decât numele din rând."); continue; }
            gasiti = dupaCod;
          }
          const activi = gasiti.filter((p) => !p.sters_la);
          if (activi.length > 1) { probleme.push("Rândul " + nr + " (" + nume + "): numele corespunde la mai mulți angajați activi; importul după nume nu poate alege, rândul nu se importă."); continue; }
          if (!codT && activi.length === 1) { probleme.push("Rândul " + nr + " (" + nume + "): angajatul există deja" + (activi[0].persoane && activi[0].persoane.cod ? " (" + activi[0].persoane.cod + ")" : "") + ". Ca să-l actualizezi, completează codul în coloana „Cod persoană” (o ai în fișierul exportat din platformă); fără cod, rândul nu se importă."); continue; }
          const activ = activi[0];
          if (activ) {
            const ex = (activ.norme || []).find((n) => n.loc === loc && n.categorie === cat);
            if (ex) {
              if (ore[0] !== null && !arePrograma(ex) && !programNou.some((x) => x.n === ex)) { programNou.push({ p: activ, n: ex, ore }); continue; }
              sarite.push(nume + " · " + loc + " · " + cat + (arePrograma(ex) ? " (există deja, cu program)" : " (există deja)")); continue;
            }
            if (peExistenti.some((x) => x.p === activ && x.loc === loc && x.categorie === cat)) { sarite.push(nume + " · " + loc + " · " + cat + " (dublură în fișier)"); continue; }
            peExistenti.push({ p: activ, loc, categorie: cat, functie: functie || null, ore, doar });
          } else if (gasiti.length) {
            sarite.push(nume + " (este în „Șterși”: restaureaz-o de acolo)"); continue;
          } else {
            if (persoaneExistente && persoaneExistente.has(k)) { probleme.push("Rândul " + nr + " (" + nume + "): există deja o persoană cu acest nume (din alt an). Adaug-o din „Adaugă angajat”, alegând persoana existentă."); continue; }
            const n = noi.get(k) || { nume, norme: [] };
            if (n.norme.some((x) => x.loc === loc && x.categorie === cat)) { sarite.push(nume + " · " + loc + " · " + cat + " (dublură în fișier)"); continue; }
            n.norme.push({ loc, categorie: cat, functie: functie || null, ore, doar }); noi.set(k, n);
          }
        }
        const noiArr = [...noi.values()];
        const nNormeNoi = noiArr.reduce((t, x) => t + x.norme.length, 0) + peExistenti.length;
        const box = el("div", "previz");
        box.appendChild(el("h3", "", "Previzualizare import"));
        box.appendChild(el("p", "", noiArr.length + " angajați noi · " + nNormeNoi + " norme noi · " + programNou.length + " programe completate · " + sarite.length + " sărite · " + probleme.length + " cu probleme"));
        const detalii = (titlu, lista, cls) => {
          if (!lista.length) return;
          const d = el("details", cls || ""); d.open = cls === "prob";
          d.appendChild(el("summary", "", titlu + " (" + lista.length + ")"));
          const ul = el("ul"); lista.forEach((t) => ul.appendChild(el("li", "", t))); d.appendChild(ul); box.appendChild(d);
        };
        detalii("Probleme (nu se importă)", probleme, "prob");
        detalii("Angajați noi", noiArr.map((x) => x.nume + " · " + x.norme.map((n) => n.loc + " " + n.categorie + (n.doar ? " (doar plata cu ora)" : "")).join(", ")));
        const cdp = (p) => (p && p.persoane && p.persoane.cod ? " (" + p.persoane.cod + ")" : "");
        detalii("Norme noi pentru angajați existenți", peExistenti.map((x) => x.p.nume + cdp(x.p) + " · " + x.loc + " · " + x.categorie));
        detalii("Program completat pentru norme existente", programNou.map((x) => x.p.nume + cdp(x.p) + " · " + x.n.loc + " · " + x.n.categorie + " · " + x.ore.join("·")));
        detalii("Sărite", sarite);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Confirmă importul"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        if (!noiArr.length && !peExistenti.length && !programNou.length) { ok.disabled = true; box.appendChild(el("p", "who", "Nu e nimic de importat.")); }
        ok.addEventListener("click", async () => {
          ok.disabled = true; nu.disabled = true;
          let eRpc = null;
          try {
            const ordinePe = (p) => (p.norme || []).reduce((m, n) => Math.max(m, n.ordine || 0), 0);
            const normeDeAdaugat = [];
            const cuOre = (o) => ({ ore_lu: o[0], ore_ma: o[1], ore_mi: o[2], ore_jo: o[3], ore_vi: o[4] });
            peExistenti.forEach((x, i) => normeDeAdaugat.push(Object.assign({ angajat_id: x.p.id, loc: x.loc, categorie: x.categorie, functie: x.functie, ordine: ordinePe(x.p) + 1 + i, doar_pco: !!x.doar }, cuOre(x.ore))));
            // angajații noi se creează într-o singură operație controlată din baza de date (totul sau nimic); dacă e respinsă, nu s-a schimbat nimic
            if (noiArr.length) {
              const r = await db.rpc("angajati_import_creeaza", { p_an: anId, p_noi: noiArr.map((x) => ({ nume: x.nume, norme: x.norme.map((n) => ({ loc: n.loc, categorie: n.categorie, functie: n.functie, ore: n.ore && n.ore[0] !== null ? n.ore : null, doar: !!n.doar })) })) });
              if (r.error) { eRpc = r.error.message || ""; throw r.error; }
            }
            for (const x of programNou) { const { error } = await db.from("norme").update(cuOre(x.ore)).eq("id", x.n.id); if (error) throw error; }
            for (let i = 0; i < normeDeAdaugat.length; i += 100) {
              const { error } = await db.from("norme").insert(normeDeAdaugat.slice(i, i + 100)); if (error) throw error;
            }
            zona.replaceChildren();
            mesajPontaj("Import terminat: " + noiArr.length + " angajați noi, " + (normeDeAdaugat.length + noiArr.reduce((t, x) => t + x.norme.length, 0)) + " norme adăugate și " + programNou.length + " programe completate.", true);
            incarcaAngajati();
          } catch (e) {
            ok.disabled = false; nu.disabled = false;
            if (eRpc === null) zona.replaceChildren(); // import parțial: previzualizarea veche nu mai e valabilă, se reia din fișier (se calculează din nou față de datele salvate, fără dubluri)
            mesajPontaj(eRpc !== null ? (/^(Nu ai|Anul|Există|Numele|Angajatul|Prea|Date|Nu există)/.test(eRpc) ? "Importul nu s-a făcut, nu s-a salvat nimic. " + eRpc : "Importul nu s-a făcut, nu s-a salvat nimic. Încearcă din nou.") : "Importul nu a reușit complet. Verifică în listă ce s-a adăugat, apoi încarcă din nou fișierul: previzualizarea se face din nou și nu dublează ce există deja.");
            incarcaAngajati();
          }
        });
        ctl.append(ok, nu); box.appendChild(ctl);
        zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  $("ang-adauga").addEventListener("click", () => formAngajat(null));
  $("ang-cauta").addEventListener("input", deseneazaAngajati);
  $("ang-loc").addEventListener("change", deseneazaAngajati);
  let tabAltfel = "scoala_altfel";
  const mesajAlt = (text, ok) => { $("altfel-msg").textContent = text || ""; $("altfel-msg").className = "panel-msg" + (ok ? " ok" : ""); };
  const ZILE_RO = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
  const ziRo = (z) => ZILE_RO[new Date(z + "T00:00:00Z").getUTCDay()] + ", " + z.split("-").reverse().join("/");
  const oraScurta = (t) => (t || "").slice(0, 5);
  $("inapoi-altfel").addEventListener("click", arataPrincipal);
  $("altfel-tab").addEventListener("click", (ev) => {
        const b = ev.target.closest("button[data-v]"); if (!b) return;
        tabAltfel = b.dataset.v;
        $("altfel-tab").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        mesajAlt(""); desenezAltfel();
      });
  $("altfel-an").addEventListener("change", desenezAltfel);
  async function deschideAltfel(opt) {
        memoreazaVedere("altfel");
        if (opt && opt.tab) { tabAltfel = opt.tab; $("altfel-tab").classList.add("hidden"); } // intrare separată (Școala Altfel sau Săptămâna Verde): fără comutator de file
        __acasaWrap.classList.add("hidden");
        $("altfel").classList.remove("hidden");
        mesajAlt(""); $("altfel-form").replaceChildren(); $("altfel-lista").replaceChildren(el("p", "who", "Se încarcă…"));
        let data, error, perProf = null;
        if (poateModificaAng()) ({ data, error } = await db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false }));
        else {
          const r = await db.rpc("altfel_perioade"); error = r.error; perProf = r.data || [];
          const vazuti = new Map(); perProf.forEach((x) => { if (!vazuti.has(x.an_id)) vazuti.set(x.an_id, { id: x.an_id, denumire: x.an, inchis: x.an_inchis }); });
          data = [...vazuti.values()];
        }
        if (error || !data.length) { $("altfel-lista").replaceChildren(); return mesajAlt(error ? "Anii școlari nu au putut fi încărcați." : "Administratorul nu a stabilit încă perioadele pentru Școala Altfel și Săptămâna Verde."); }
        const sel = $("altfel-an"); const vechi = sel.value; sel.replaceChildren(); sel._per = perProf;
        data.forEach((x) => sel.add(new Option(x.denumire + (x.inchis ? " · închis" : ""), x.id)));
        sel.value = data.some((x) => x.id === vechi) ? vechi : (data.find((x) => x.denumire === anulScolarZilei()) || data[0]).id;
        sel._ani = data;
        desenezAltfel();
      }
  async function desenezAltfel() {
        const sel = $("altfel-an"); const a = (sel._ani || []).find((x) => x.id === sel.value); if (!a) return;
        const lista = $("altfel-lista"), antet = $("altfel-antet"); $("altfel-form").replaceChildren();
        lista.replaceChildren(el("p", "who", "Se încarcă…")); antet.replaceChildren();
        if (!poateModificaAng()) return desenezAltfelProfesor(a);
        const poate = poateModificaAng() && !a.inchis;
        const numeTab = tabAltfel === "scoala_altfel" ? "Școala Altfel" : "Săptămâna Verde";
        const tabSelectat = tabAltfel;
        const [rp, ra] = await Promise.all([
          db.from("structura_an").select("id, denumire, de_la, pana_la").eq("an_id", a.id).eq("tip", tabSelectat).is("sters_la", null).order("de_la").limit(1),
          db.from("activitati_speciale").select("id, data, de_la, pana_la, ora_de, ora_pana, clasa, titlu, descriere, obiective, responsabil_id, locul, stare, perioada_id").eq("an_id", a.id).is("sters_la", null).order("data").order("de_la", { nullsFirst: false }).order("ora_de", { nullsFirst: false })
        ]);
        if (tabSelectat !== tabAltfel || sel.value !== a.id) return; // între timp s-a schimbat fila sau anul
        lista.replaceChildren();
        if (rp.error || ra.error) return mesajAlt("Datele nu au putut fi încărcate. Încearcă din nou.");
        const per = (rp.data || [])[0] || null;
        if (!per) {
          antet.appendChild(el("p", "who", "Perioada pentru „" + numeTab + "” nu este introdusă în Structura anului școlar pentru " + a.denumire + ". Adaug-o acolo (fila „" + numeTab + "”), apoi revino aici."));
          antet.appendChild(ghidAltfel(numeTab, null, new Map(), []));
          return;
        }
        const interval = per.de_la === per.pana_la ? fmtData(per.de_la) : fmtData(per.de_la) + " – " + fmtData(per.pana_la);
        antet.appendChild(el("p", "who", numeTab + " · " + interval + " · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "")));
        const rez = (ra.data || []).filter((x) => x.perioada_id === per.id);
        const [rz, ri, rs, claseA] = await Promise.all([
          db.from("program_zile_altfel").select("data, sediu, nivel, de_la, pana_la").eq("perioada_id", per.id),
          db.from("program_implicit_altfel").select("sediu, nivel, de_la, pana_la").eq("perioada_id", per.id),
          db.from("clase_dupa_amiaza").select("clasa").eq("an_id", a.id),
          claseAn(a)
        ]);
        const ctx = progCtx(rz.data || [], ri.data || [], rs.data || []);
        antet.appendChild(ghidAltfel(numeTab, per, ctx, rez));
        antet.appendChild(panouProgram(a, per, ctx, poate, () => desenezAltfel(), claseA));
        const { data: angs0 } = await db.from("angajati").select("id, nume, persoana_id, persoane(cod)").eq("an_id", a.id).is("sters_la", null).order("nume");
        const angs = angs0 ? eticheteOmonime(angs0) : angs0;
        const nume = new Map((angs || []).map((x) => [x.id, x.eticheta || x.nume]));
        const reincarca = () => desenezAltfel();
        if (poate) {
          const b = el("button", "", "+ Adaugă activitate"); b.type = "button";
          b.addEventListener("click", () => formAltfel(a, per, null, angs || [], reincarca));
          lista.appendChild(b);
          const bo = el("button", "secondary", "Preia orarul normal"); bo.type = "button";
          bo.addEventListener("click", () => formPreiaOrar(a, per, angs || [], rez, reincarca));
          lista.appendChild(bo);
        }
        const nrc = rez.filter((x) => x.stare === "completat").length;
        lista.appendChild(el("p", "who", rez.length + (rez.length === 1 ? " activitate" : " activități") + (rez.length ? " · " + nrc + (nrc === 1 ? " completată, " : " completate, ") + (rez.length - nrc) + " de completat" : "")));
        if (!rez.length) lista.appendChild(el("p", "who", "Nu ai introdus încă nicio activitate pentru " + numeTab + "."));
        let ziCrt = "";
        rez.forEach((x) => {
          if (x.data !== ziCrt) { ziCrt = x.data; lista.appendChild(el("h3", "", ziRo(x.data))); }
          const r = el("div", "ang-rand citire per-" + tabSelectat);
          const st = el("div", "");
          st.appendChild(el("strong", "", x.titlu || "(titlu de completat)"));
          const ora = oraTxt(x);
          st.appendChild(el("div", "who", ora + " · " + x.clasa + (progClasa(ctx, x.data, x.clasa) ? " · " + progClasa(ctx, x.data, x.clasa) : "") + (x.responsabil_id && nume.get(x.responsabil_id) ? " · " + nume.get(x.responsabil_id) : "") + (x.locul ? " · " + x.locul : "")));
          if (x.descriere) st.appendChild(el("div", "who", x.descriere));
          if (x.obiective) st.appendChild(el("div", "who", "Obiective: " + x.obiective));
          st.appendChild(el("span", "eticheta-pc", x.stare === "completat" ? "Completat" : "De completat"));
          r.appendChild(st);
          if (poate) {
            const ed = el("button", "mic", "Modifică"); ed.type = "button";
            ed.addEventListener("click", () => formAltfel(a, per, x, angs || [], reincarca));
            const sterge = el("button", "mic off", "Șterge"); sterge.type = "button";
            let armat = false, timer = null;
            sterge.addEventListener("click", async () => {
              if (!armat) { armat = true; sterge.textContent = "Sigur?"; timer = setTimeout(() => { armat = false; sterge.textContent = "Șterge"; }, 4000); return; }
              clearTimeout(timer); sterge.disabled = true;
              const { error } = await db.from("activitati_speciale").update({ sters_la: new Date().toISOString() }).eq("id", x.id);
              if (error) { mesajAlt("Activitatea nu a putut fi ștearsă."); sterge.disabled = false; return; }
              await reincarca(); mesajAlt("Activitatea a fost ștearsă.", true);
            });
            r.append(ed, sterge);
          }
          lista.appendChild(r);
        });
      }
  const erAltfel = (e) => (e && e.code === "P0001" && e.message ? e.message : "Operația nu a putut fi făcută. Încearcă din nou.");
  async function desenezAltfelProfesor(a) {
        const sel = $("altfel-an"), lista = $("altfel-lista"), antet = $("altfel-antet");
        const numeTab = tabAltfel === "scoala_altfel" ? "Școala Altfel" : "Săptămâna Verde";
        const tabSelectat = tabAltfel;
        const per = (sel._per || []).find((r) => r.an_id === a.id && r.tip === tabSelectat);
        if (!per) { lista.replaceChildren(); antet.appendChild(el("p", "who", "Perioada pentru „" + numeTab + "” nu a fost încă stabilită pentru " + a.denumire + ".")); return; }
        const [rm, ro, rpz] = await Promise.all([db.rpc("altfel_ale_mele"), db.rpc("orar_propriu"), db.rpc("altfel_program_complet")]);
        const rpr = rpz.data || [];
        const ctx = progCtx(rpr.filter((r) => r.kind === "zi" && r.perioada_id === per.id), rpr.filter((r) => r.kind === "implicit" && r.perioada_id === per.id), rpr.filter((r) => r.kind === "schimb" && r.an_id === a.id));
        if (tabSelectat !== tabAltfel || sel.value !== a.id) return;
        lista.replaceChildren();
        if (rm.error) return mesajAlt("Activitățile nu au putut fi încărcate. Încearcă din nou.");
        const clase = [...new Set((ro.data || []).filter((r) => r.an_id === a.id).map((r) => r.clasa))].sort((p, q) => p.localeCompare(q, "ro", { numeric: true }));
        const mele = (rm.data || []).filter((x) => x.an_id === a.id && x.perioada_id === per.id);
        const interval = per.de_la === per.pana_la ? fmtData(per.de_la) : fmtData(per.de_la) + " – " + fmtData(per.pana_la);
        antet.appendChild(el("p", "who", numeTab + " · " + interval + " · " + a.denumire + (a.inchis ? " · an închis, doar consultare" : "")));
        const reincarca = () => desenezAltfel();
        if (!a.inchis) {
          if (clase.length) {
            const b = el("button", "", "+ Adaugă o activitate a mea"); b.type = "button";
            b.addEventListener("click", () => formAltfelProfesor(a, per, null, clase, reincarca));
            lista.appendChild(b);
          } else lista.appendChild(el("p", "who", "Nu ai clase în orar, așa că nu poți adăuga activități proprii."));
        }
        const nrc = mele.filter((x) => x.stare === "completat").length;
        lista.appendChild(el("p", "who", mele.length + (mele.length === 1 ? " activitate" : " activități") + (mele.length ? " · " + nrc + (nrc === 1 ? " completată, " : " completate, ") + (mele.length - nrc) + " de completat" : "")));
        if (!mele.length) lista.appendChild(el("p", "who", "Nu ai activități la " + numeTab + " în acest an școlar."));
        let ziCrt = "";
        mele.forEach((x) => {
          if (x.data !== ziCrt) { ziCrt = x.data; lista.appendChild(el("h3", "", ziRo(x.data))); }
          const r = el("div", "ang-rand citire per-" + tabSelectat);
          const st = el("div", "");
          st.appendChild(el("strong", "", x.titlu || "(titlu de completat)"));
          const ora = oraTxt(x);
          st.appendChild(el("div", "who", ora + " · " + x.clasa + (progClasa(ctx, x.data, x.clasa) ? " · " + progClasa(ctx, x.data, x.clasa) : "") + (x.locul ? " · " + x.locul : "")));
          if (x.descriere) st.appendChild(el("div", "who", x.descriere));
          if (x.obiective) st.appendChild(el("div", "who", "Obiective: " + x.obiective));
          st.appendChild(el("span", "eticheta-pc", x.stare === "completat" ? "Completat" : "De completat"));
          r.appendChild(st);
          if (!a.inchis) {
            const ed = el("button", "mic", x.stare === "completat" ? "Modifică" : "Completează"); ed.type = "button";
            ed.addEventListener("click", () => formAltfelProfesor(a, per, x, clase, reincarca));
            r.appendChild(ed);
            if (x.proprie) {
              const sterge = el("button", "mic off", "Șterge"); sterge.type = "button";
              let armat = false, timer = null;
              sterge.addEventListener("click", async () => {
                if (!armat) { armat = true; sterge.textContent = "Sigur?"; timer = setTimeout(() => { armat = false; sterge.textContent = "Șterge"; }, 4000); return; }
                clearTimeout(timer); sterge.disabled = true;
                const { error } = await db.rpc("altfel_sterge_a_mea", { p_id: x.id });
                if (error) { mesajAlt(erAltfel(error)); sterge.disabled = false; return; }
                await reincarca(); mesajAlt("Activitatea a fost ștearsă.", true);
              });
              r.appendChild(sterge);
            }
          }
          lista.appendChild(r);
        });
      }
  function formAltfelProfesor(a, per, x, clase, dupa) {
        const zona = $("altfel-form"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", x ? "Completează activitatea" : "Adaugă activitate"));
        const camp = (et, input) => { const l = el("label", "", et); box.appendChild(l); box.appendChild(input); return input; };
        let zi, de, pana, cl;
        if (x) box.appendChild(el("p", "who", ziRo(x.data) + " · " + x.clasa + (x.de_la || x.ora_de ? " · " + oraTxt(x) : "")));
        else {
          zi = camp("Ziua", selectZi(per));
          de = camp("De la ora", selectOra("De la")); pana = camp("Până la ora", selectOra("Până la"));
          cl = camp("Clasa", document.createElement("select"));
          clase.forEach((c) => cl.add(new Option(c, c)));
        }
        const titlu = camp("Titlul activității", document.createElement("input")); titlu.maxLength = 150; titlu.autocomplete = "off";
        const descr = camp("Descriere", document.createElement("textarea")); descr.rows = 3; descr.maxLength = 1000;
        const obi = camp("Obiective", document.createElement("textarea")); obi.rows = 3; obi.maxLength = 1000;
        const loc = camp("Locul (sală, curte, în afara școlii)", document.createElement("input")); loc.maxLength = 100; loc.autocomplete = "off";
        if (x) { titlu.value = x.titlu || ""; descr.value = x.descriere || ""; obi.value = x.obiective || ""; loc.value = x.locul || ""; }
        const ctl = el("div", "ctl");
        const ok = el("button", "", x ? "Salvează" : "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          if (!titlu.value.trim()) return mesajAlt("Scrie titlul activității.");
          if (!x) {
            if (!zi.value) return mesajAlt("Alege ziua.");
            if (zi.value < per.de_la || zi.value > per.pana_la) return mesajAlt("Ziua trebuie să fie în perioada " + fmtData(per.de_la) + " – " + fmtData(per.pana_la) + ".");
            if (de.value && pana.value && pana.value <= de.value) return mesajAlt("Ora de sfârșit trebuie să fie după ora de început.");
          }
          ok.disabled = true;
          const { error } = x
            ? await db.rpc("altfel_completeaza", { p_id: x.id, p_titlu: titlu.value, p_descriere: descr.value, p_obiective: obi.value, p_locul: loc.value })
            : await db.rpc("altfel_adauga", { p_perioada: per.id, p_data: zi.value, p_de: de.value || null, p_pana: pana.value || null, p_clasa: cl.value, p_titlu: titlu.value, p_descriere: descr.value, p_obiective: obi.value, p_locul: loc.value });
          ok.disabled = false;
          if (error) return mesajAlt(erAltfel(error));
          zona.replaceChildren();
          await dupa(); mesajAlt(x ? "Activitatea a fost salvată." : "Activitatea a fost adăugată.", true);
        });
        ctl.append(ok, nu); box.appendChild(ctl);
        zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  function selectOra(eticheta) {
        const w = el("span", "ora-sel");
        const h = document.createElement("select"), m = document.createElement("select");
        h.setAttribute("aria-label", eticheta + ", ora"); m.setAttribute("aria-label", eticheta + ", minutele");
        h.add(new Option("ora", "")); for (let i = 8; i <= 17; i++) h.add(new Option(p2(i), p2(i)));
        m.add(new Option("min", "")); for (let i = 0; i < 60; i += 5) m.add(new Option(p2(i), p2(i)));
        w.append(h, el("span", "ora-sep", ":"), m);
        h.addEventListener("change", () => { if (h.value && !m.value) m.value = "00"; if (!h.value) m.value = ""; });
        Object.defineProperty(w, "value", {
          get() { return h.value ? h.value + ":" + (m.value || "00") : ""; },
          set(v) {
            if (!v) { h.value = ""; m.value = ""; return; }
            const [hh, mm] = String(v).slice(0, 5).split(":");
            if (![...h.options].some((o) => o.value === hh)) h.add(new Option(hh, hh));
            if (![...m.options].some((o) => o.value === mm)) m.add(new Option(mm, mm));
            h.value = hh; m.value = mm;
          }
        });
        Object.defineProperty(w, "disabled", { get() { return h.disabled; }, set(b) { h.disabled = m.disabled = !!b; } });
        return w;
      }
  function selectZi(per) {
        const sl = document.createElement("select");
        sl.add(new Option("Alege ziua", ""));
        for (let d = new Date(per.de_la + "T00:00:00Z"); d.toISOString().slice(0, 10) <= per.pana_la; d.setUTCDate(d.getUTCDate() + 1)) { const z = d.toISOString().slice(0, 10); sl.add(new Option(ziRo(z), z)); }
        return sl;
      }
  function ghidAltfel(numeTab, per, ctx, rez) {
        const toate = rez.length > 0 && rez.every((x) => x.stare === "completat");
        const pasi = [
          ["Stabilește perioada", "În „Structura anului școlar”, la fila „" + numeTab + "”, adaugă săptămâna (prima și ultima zi). Fără perioadă nu se poate face nimic mai departe.", per ? "gata" : "de făcut"],
          ["Verifică programul", "Mai jos, la „Programul implicit”, sunt propuse: primar dimineața 08:00–12:00, primar după-amiaza 12:00–16:00, gimnaziu 08:00–14:00 (poți schimba orele și le salvezi). La „Clasele de primar cu program după-amiaza” bifezi clasele care învață după-amiaza. Dacă o zi are alt program (de exemplu începe la 11:00), îl stabilești la „Excepții pe zile”.", per && (ctx.implicit.size || ctx.zile.size) ? "gata" : "de verificat"],
          ["Adaugă activitățile comune", "Apasă „+ Adaugă activitate”: alegi ziua, orele, clasa („Toate clasele” pentru o activitate comună), responsabilul și locul. Titlul poate rămâne gol, îl completează responsabilul.", rez.length ? "gata" : "de făcut"],
          ["Preia orarul normal (dacă ai zile cu orar normal)", "Apasă „Preia orarul normal”, bifează zilele și clasele care țin orarul obișnuit, verifică previzualizarea și confirmă. Fiecare profesor primește câte o activitate pentru orele lui.", rez.some((x) => x.ora_de != null) ? "gata" : "opțional"],
          ["Profesorii completează", "Fiecare profesor vede la „Activitățile tale” ce are de făcut: completează titlul, descrierea și obiectivele și își poate adăuga și activități proprii. Progresul îl urmărești în numărătoarea „completate / de completat” de mai jos.", toate ? "gata" : "de făcut"],
          ["Verifică și corectează", "Deschide activitățile necompletate sau neclare și apasă „Modifică” pentru a le corecta. Trimiterea unei notificări către profesor urmează să fie adăugată.", "urmează"],
          ["După săptămână: raportul", "Fiecare responsabil va completa raportul activității lui, iar tu vei vedea un raport centralizat (pe ecran, ca document și ca tabel Excel). Această parte urmează să fie adăugată.", "urmează"]
        ];
        const det = document.createElement("details"); det.className = "alt-ghid";
        det.open = !per || rez.length === 0;
        det.appendChild(el("summary", "who", "📋 Cum organizezi " + numeTab + " – pași de urmat"));
        const ol = document.createElement("ol");
        pasi.forEach(([t, d, st]) => {
          const li = document.createElement("li");
          const cap = el("div", "alt-pas"); cap.appendChild(el("strong", "", t));
          cap.appendChild(el("span", "alt-chip " + (st === "gata" ? "gata" : st === "de făcut" || st === "de verificat" ? "defacut" : "alt"), st === "gata" ? "✓ făcut" : st));
          li.append(cap, el("div", "who", d)); ol.appendChild(li);
        });
        det.appendChild(ol);
        det.appendChild(el("p", "who", "Anul școlar următor: repeți aceiași pași. Perioada și programul zilelor se stabilesc din nou pentru noul an."));
        return det;
      }
  const GRUPE_PROGRAM = [["Centru", "Grădiniță"], ["Centru", "Primar dimineața"], ["Centru", "Primar după-amiaza"], ["Centru", "Gimnaziu"], ["Centru", "Liceu"], ["Munteni", "Grădiniță"], ["Munteni", "Primar dimineața"], ["Munteni", "Primar după-amiaza"], ["Munteni", "Gimnaziu"], ["Tansa", "Grădiniță"], ["Tansa", "Primar dimineața"], ["Tansa", "Primar după-amiaza"]];
  const PROGRAM_PROPUS = { "Primar dimineața": ["08:00", "12:00"], "Primar după-amiaza": ["12:00", "16:00"], "Gimnaziu": ["08:00", "14:00"] };
  const cheieProg = (z, s, n) => z + "|" + s + "|" + n;
  const cheieImp = (s, n) => s + "|" + n;
  const grupaBaza = (c) => {
        if (!c || /^toate/i.test(c)) return null;
        const sediu = /Mun/.test(c) ? "Munteni" : /Tan/.test(c) ? "Tansa" : "Centru";
        let nivel = null;
        if (/CP/.test(c)) nivel = "Primar"; else { const m = c.match(/\d+/); const n = m ? +m[0] : 0; nivel = n >= 1 && n <= 4 ? "Primar" : n >= 5 && n <= 8 ? "Gimnaziu" : n >= 9 && n <= 12 ? "Liceu" : null; }
        return nivel ? [sediu, nivel] : null;
      };
  const grupaClasei = (c, schimb) => { const g = grupaBaza(c); if (!g) return null; return g[1] === "Primar" ? [g[0], schimb && schimb.has(c) ? "Primar după-amiaza" : "Primar dimineața"] : g; };
  const progCtx = (zile, implicit, schimb) => ({ zile: new Map(zile.map((r) => [cheieProg(r.data, r.sediu, r.nivel), r])), implicit: new Map(implicit.map((r) => [cheieImp(r.sediu, r.nivel), r])), schimb: new Set(schimb.map((r) => r.clasa)) });
  const progImplicit = (ctx, s, n) => { if (ctx.implicit.size) { const r = ctx.implicit.get(cheieImp(s, n)); return r ? [oraScurta(r.de_la), oraScurta(r.pana_la)] : null; } return PROGRAM_PROPUS[n] || null; };
  const progEfectiv = (ctx, z, s, n) => { const r = ctx.zile.get(cheieProg(z, s, n)); return r ? [oraScurta(r.de_la), oraScurta(r.pana_la)] : progImplicit(ctx, s, n); };
  const progClasa = (ctx, z, clasa) => { const g = grupaClasei(clasa, ctx.schimb); const r = g && progEfectiv(ctx, z, g[0], g[1]); return r ? "program " + r[0] + "–" + r[1] : ""; };
  async function claseAn(a) {
        const orar = [];
        for (let pg = 0; pg < 20; pg++) {
          const { data: bucata } = await db.from("orar_profesori").select("clasa").eq("an_id", a.id).range(pg * 1000, pg * 1000 + 999);
          if (!bucata || !bucata.length) break;
          orar.push(...bucata); if (bucata.length < 1000) break;
        }
        return [...new Set(orar.map((r) => r.clasa).filter(Boolean))].sort((p, q) => p.localeCompare(q, "ro", { numeric: true }));
      }
  function panouProgram(a, per, ctx, poate, dupa, clase) {
        const tot = el("div", "");
        const timp = (et) => { const i = selectOra(et); i.disabled = !poate; return i; };
        const sectiune = (titlu, explicatie) => { const d = document.createElement("details"); d.appendChild(el("summary", "who", titlu)); const b = el("div", "ang-form"); d.appendChild(b); if (explicatie) b.appendChild(el("p", "who", explicatie)); tot.appendChild(d); return b; };
        const termina = async (err, mesaj) => { if (err) return mesajAlt("Datele nu au putut fi salvate. Încearcă din nou."); await dupa(); mesajAlt(mesaj, true); };
        // 1. Programul implicit
        {
          const b = sectiune("Programul implicit al săptămânii" + (ctx.implicit.size ? "" : " · valori propuse, nesalvate încă"), "Valabil în toate zilele, pe structuri și niveluri. Primar dimineața 08:00–12:00, primar după-amiaza 12:00–16:00, gimnaziu 08:00–14:00 sunt valorile propuse; le poți schimba. Gol = fără program stabilit.");
          const inp = new Map(); let sediuAnt = "";
          GRUPE_PROGRAM.forEach(([s, n]) => {
            if (s !== sediuAnt) { const h = el("strong", "", s); h.style.display = "block"; h.style.marginTop = "10px"; h.style.fontSize = "1.05em"; b.appendChild(h); sediuAnt = s; }
            b.appendChild(el("div", "who", n));
            const rand = el("div", "alt-prog"); const de = timp("De la, " + s + " " + n), pana = timp("Până la, " + s + " " + n);
            const v = progImplicit(ctx, s, n); if (v) { de.value = v[0]; pana.value = v[1]; }
            rand.append(de, pana); b.appendChild(rand); inp.set(cheieImp(s, n), [de, pana]);
          });
          if (poate) {
            const ok = el("button", "", "Salvează programul implicit"); ok.type = "button";
            ok.addEventListener("click", async () => {
              const ups = [], gol = [];
              for (const [s, n] of GRUPE_PROGRAM) {
                const k = cheieImp(s, n), [de, pana] = inp.get(k);
                if (!de.value && !pana.value) { if (ctx.implicit.has(k)) gol.push([s, n]); continue; }
                if (!de.value || !pana.value) return mesajAlt(s + " " + n + ": completează ambele ore sau lasă-le goale.");
                if (pana.value <= de.value) return mesajAlt(s + " " + n + ": ora de sfârșit trebuie să fie după ora de început.");
                ups.push({ an_id: a.id, perioada_id: per.id, sediu: s, nivel: n, de_la: de.value, pana_la: pana.value });
              }
              ok.disabled = true; let err = null;
              if (ups.length) err = (await db.from("program_implicit_altfel").upsert(ups, { onConflict: "perioada_id,sediu,nivel" })).error;
              for (const [s, n] of gol) { if (err) break; err = (await db.from("program_implicit_altfel").delete().eq("perioada_id", per.id).eq("sediu", s).eq("nivel", n)).error; }
              ok.disabled = false; termina(err, "Programul implicit a fost salvat.");
            });
            b.appendChild(ok);
          }
        }
        // 2. Clasele de după-amiază
        {
          const primare = clase.filter((c) => { const g = grupaBaza(c); return g && g[1] === "Primar"; });
          const b = sectiune("Clasele de primar care au program după-amiaza" + (ctx.schimb.size ? " · " + ctx.schimb.size : ""), "Bifează clasele care învață după-amiaza în acest an școlar. Restul claselor de primar sunt considerate de dimineață.");
          const cb = new Map(); const g = el("div", "rand-grup");
          primare.forEach((c) => { const l = el("label", "rand-grup"); const i = document.createElement("input"); i.type = "checkbox"; i.checked = ctx.schimb.has(c); i.disabled = !poate; l.append(i, document.createTextNode(" " + c)); g.appendChild(l); cb.set(c, i); });
          b.appendChild(g);
          if (!primare.length) b.appendChild(el("p", "who", "Nu există clase de primar în orarul acestui an."));
          if (poate && primare.length) {
            const ok = el("button", "", "Salvează clasele de după-amiază"); ok.type = "button";
            ok.addEventListener("click", async () => {
              const noi = primare.filter((c) => cb.get(c).checked && !ctx.schimb.has(c)), scoase = primare.filter((c) => !cb.get(c).checked && ctx.schimb.has(c));
              ok.disabled = true; let err = null;
              if (noi.length) err = (await db.from("clase_dupa_amiaza").insert(noi.map((c) => ({ an_id: a.id, clasa: c })))).error;
              if (!err && scoase.length) err = (await db.from("clase_dupa_amiaza").delete().eq("an_id", a.id).in("clasa", scoase)).error;
              ok.disabled = false; termina(err, "Clasele de după-amiază au fost salvate.");
            });
            b.appendChild(ok);
          }
        }
        // 3. Excepții pe zile
        {
          const b = sectiune("Excepții pe zile" + (ctx.zile.size ? " · " + ctx.zile.size : ""), "Dacă într-o zi programul este altul decât cel implicit (de exemplu începe la 11:00), stabilește-l aici. Gol = programul implicit.");
          const zile = [];
          for (let d = new Date(per.de_la + "T00:00:00Z"); d.toISOString().slice(0, 10) <= per.pana_la; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) zile.push(d.toISOString().slice(0, 10)); }
          if (!zile.length) { b.appendChild(el("p", "who", "Perioada nu conține zile lucrătoare.")); }
          const inputuri = new Map();
          zile.forEach((z) => {
            const zd = document.createElement("details"); zd.className = "alt-zi";
            const nrZi = GRUPE_PROGRAM.filter(([s, n]) => ctx.zile.has(cheieProg(z, s, n))).length;
            zd.appendChild(el("summary", "", ziRo(z) + (nrZi ? " · " + nrZi + (nrZi === 1 ? " excepție" : " excepții") : "")));
            const rows = []; let sediuAnt = "";
            if (poate) {
              zd.appendChild(el("div", "who", "Toate structurile și nivelurile"));
              const rt = el("div", "alt-prog"); const dt = timp("De la, toate"), pt = timp("Până la, toate"); rt.append(dt, pt); zd.appendChild(rt);
              const ap = el("button", "secondary", "Aplică la toate"); ap.type = "button";
              ap.addEventListener("click", () => rows.forEach(([d2, p2]) => { d2.value = dt.value; p2.value = pt.value; }));
              zd.appendChild(ap);
            }
            GRUPE_PROGRAM.forEach(([s, n]) => {
              const imp = progImplicit(ctx, s, n);
              if (s !== sediuAnt) { const h = el("strong", "", s); h.style.display = "block"; h.style.marginTop = "10px"; h.style.fontSize = "1.05em"; zd.appendChild(h); sediuAnt = s; }
              zd.appendChild(el("div", "who", n + (imp ? " (implicit " + imp[0] + "–" + imp[1] + ")" : "")));
              const rand = el("div", "alt-prog");
              const de = timp("De la, " + s + " " + n + ", " + ziRo(z)), pana = timp("Până la, " + s + " " + n + ", " + ziRo(z));
              const r = ctx.zile.get(cheieProg(z, s, n)); if (r) { de.value = oraScurta(r.de_la); pana.value = oraScurta(r.pana_la); }
              rand.append(de, pana); zd.appendChild(rand); inputuri.set(cheieProg(z, s, n), [de, pana]); rows.push([de, pana]);
            });
            b.appendChild(zd);
          });
          if (poate && zile.length) {
            const ok = el("button", "", "Salvează excepțiile pe zile"); ok.type = "button";
            ok.addEventListener("click", async () => {
              const ups = [], gol = [];
              for (const z of zile) for (const [s, n] of GRUPE_PROGRAM) {
                const k = cheieProg(z, s, n), [de, pana] = inputuri.get(k);
                if (!de.value && !pana.value) { if (ctx.zile.has(k)) gol.push({ z, s, n }); continue; }
                if (!de.value || !pana.value) return mesajAlt(ziRo(z) + ", " + s + " " + n + ": completează ambele ore sau lasă-le goale.");
                if (pana.value <= de.value) return mesajAlt(ziRo(z) + ", " + s + " " + n + ": ora de sfârșit trebuie să fie după ora de început.");
                ups.push({ an_id: a.id, perioada_id: per.id, data: z, sediu: s, nivel: n, de_la: de.value, pana_la: pana.value });
              }
              ok.disabled = true; let err = null;
              if (ups.length) err = (await db.from("program_zile_altfel").upsert(ups, { onConflict: "perioada_id,data,sediu,nivel" })).error;
              for (const g of gol) { if (err) break; err = (await db.from("program_zile_altfel").delete().eq("perioada_id", per.id).eq("data", g.z).eq("sediu", g.s).eq("nivel", g.n)).error; }
              ok.disabled = false; termina(err, "Excepțiile pe zile au fost salvate.");
            });
            b.appendChild(ok);
          }
        }
        return tot;
      }
  const oraTxt = (x) => (x.de_la ? oraScurta(x.de_la) + (x.pana_la ? "–" + oraScurta(x.pana_la) : "") : x.ora_de ? (x.ora_pana && x.ora_pana !== x.ora_de ? "Orele " + x.ora_de + "–" + x.ora_pana : "Ora " + x.ora_de) : "Ora nestabilită");
  async function formPreiaOrar(a, per, angs, existente, dupa) {
        const zona = $("altfel-form"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", "Preia orarul normal"));
        box.appendChild(el("p", "who", "Se citește orarul profesorilor și se pregătește câte o activitate pentru fiecare profesor și clasă, cu orele consecutive unite. Nu se salvează nimic până nu confirmi."));
        zona.appendChild(box);
        box.appendChild(el("p", "who", "Se încarcă orarul…"));
        const orar = [];
        for (let pg = 0; pg < 20; pg++) {
          const { data: bucata, error } = await db.from("orar_profesori").select("angajat_id, zi, ora, clasa").eq("an_id", a.id).range(pg * 1000, pg * 1000 + 999);
          if (error) { box.replaceChildren(el("p", "who", "Orarul nu a putut fi încărcat. Încearcă din nou.")); return; }
          if (!bucata || !bucata.length) break;
          orar.push(...bucata);
          if (bucata.length < 1000) break;
        }
        box.replaceChildren(el("h3", "", "Preia orarul normal"));
        if (!orar.length) { box.appendChild(el("p", "who", "Nu există orar introdus pentru " + a.denumire + ".")); return; }
        const nume = new Map(angs.map((x) => [x.id, x.eticheta || x.nume]));
        const iso = (d) => d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate());
        const zileData = { 1: [], 2: [], 3: [], 4: [], 5: [] };
        for (let d = new Date(per.de_la + "T00:00:00Z"); iso(d) <= per.pana_la; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (zileData[w]) zileData[w].push(iso(d)); }
        const ZN = { 1: "Luni", 2: "Marți", 3: "Miercuri", 4: "Joi", 5: "Vineri" };
        const camp = (et) => { const l = el("label", "", et); box.appendChild(l); };
        camp("Zilele cu orar normal");
        const zr = el("div", "rand-grup"); box.appendChild(zr);
        const zilaCb = {};
        [1, 2, 3, 4, 5].filter((w) => zileData[w].length).forEach((w) => {
          const l = el("label", "rand-grup"); const c = document.createElement("input"); c.type = "checkbox"; c.checked = false;
          l.append(c, document.createTextNode(" " + ZN[w] + " (" + zileData[w].map((z) => z.slice(8, 10) + "/" + z.slice(5, 7)).join(", ") + ")")); zr.appendChild(l); zilaCb[w] = c;
        });
        camp("Clasele care participă");
        const orePeClasa = new Map(); orar.forEach((r) => orePeClasa.set(r.clasa, (orePeClasa.get(r.clasa) || 0) + 1));
        const clase = [...orePeClasa.keys()].sort((p, q) => p.localeCompare(q, "ro", { numeric: true }));
        const ctlSel = el("div", "ctl");
        const bPG = el("button", "secondary", "Doar primar și gimnaziu"); bPG.type = "button";
        const bT = el("button", "secondary", "Toate"); bT.type = "button";
        const bN = el("button", "secondary", "Niciuna"); bN.type = "button";
        ctlSel.append(bPG, bT, bN); box.appendChild(ctlSel);
        const cr = el("div", "rand-grup"); box.appendChild(cr);
        const claseCb = {};
        clase.forEach((c) => {
          const l = el("label", "rand-grup"); const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = false;
          l.append(cb, document.createTextNode(" " + c + " (" + orePeClasa.get(c) + (orePeClasa.get(c) === 1 ? " oră" : " ore") + ")")); cr.appendChild(l); claseCb[c] = cb;
        });
        const prev = el("div", ""); box.appendChild(prev);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Creează activitățile"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        const cheie = (x) => [x.data, x.responsabil_id, x.clasa, x.ora_de].join("|");
        const deja = new Set(existente.filter((x) => x.ora_de != null).map(cheie));
        let noi = [];
        const calculeaza = () => {
          const grupuri = new Map();
          orar.forEach((r) => { if (!zilaCb[r.zi] || !zilaCb[r.zi].checked || !claseCb[r.clasa] || !claseCb[r.clasa].checked) return; const k = r.angajat_id + "|" + r.zi + "|" + r.clasa; (grupuri.get(k) || grupuri.set(k, []).get(k)).push(r); });
          noi = []; let sarite = 0;
          grupuri.forEach((rs) => {
            rs.sort((p, q) => p.ora - q.ora);
            const blocuri = []; rs.forEach((r) => { const u = blocuri[blocuri.length - 1]; if (u && r.ora === u.pana + 1) u.pana = r.ora; else if (!u || r.ora !== u.pana) blocuri.push({ de: r.ora, pana: r.ora }); });
            blocuri.forEach((bl) => zileData[rs[0].zi].forEach((z) => {
              const rand = { data: z, responsabil_id: rs[0].angajat_id, clasa: rs[0].clasa, ora_de: bl.de, ora_pana: bl.pana };
              if (deja.has(cheie(rand))) sarite++; else noi.push(rand);
            }));
          });
          prev.replaceChildren();
          const pePerZi = new Map(); noi.forEach((x) => pePerZi.set(x.data, (pePerZi.get(x.data) || 0) + 1));
          const pePr = new Map(); noi.forEach((x) => pePr.set(x.responsabil_id, (pePr.get(x.responsabil_id) || 0) + 1));
          if (!noi.length && !sarite) { prev.appendChild(el("p", "who", "Bifează zilele și clasele care urmează orarul normal.")); ok.disabled = true; ok.textContent = "Creează activitățile"; return; }
          prev.appendChild(el("p", "who", "Previzualizare: se vor crea " + noi.length + (noi.length === 1 ? " activitate" : " activități") + ", pentru " + pePr.size + (pePr.size === 1 ? " profesor" : " profesori") + (sarite ? " · " + sarite + " există deja și sunt sărite" : "") + "."));
          [...pePerZi.keys()].sort().forEach((z) => prev.appendChild(el("div", "who", ziRo(z) + ": " + pePerZi.get(z))));
          if (pePr.size) {
            const det = document.createElement("details"); det.appendChild(el("summary", "who", "Cine primește activități"));
            [...pePr.entries()].sort((p, q) => (nume.get(p[0]) || "").localeCompare(nume.get(q[0]) || "", "ro")).forEach(([id, n]) => det.appendChild(el("div", "who", (nume.get(id) || "Angajat necunoscut") + " — " + n)));
            prev.appendChild(det);
          }
          ok.disabled = !noi.length; ok.textContent = noi.length ? "Creează " + noi.length + (noi.length === 1 ? " activitate" : " activități") : "Nimic de creat";
        };
        box.addEventListener("change", calculeaza);
        bPG.addEventListener("click", () => { clase.forEach((c) => { claseCb[c].checked = !/^(9|1[0-2])/.test(c); }); calculeaza(); });
        bT.addEventListener("click", () => { clase.forEach((c) => { claseCb[c].checked = true; }); calculeaza(); });
        bN.addEventListener("click", () => { clase.forEach((c) => { claseCb[c].checked = false; }); calculeaza(); });
        calculeaza();
        ok.addEventListener("click", async () => {
          if (!noi.length) return;
          ok.disabled = true; nu.disabled = true;
          const randuri = noi.map((x) => ({ ...x, an_id: a.id, perioada_id: per.id, stare: "de_completat" }));
          let eroare = null;
          for (let i = 0; i < randuri.length && !eroare; i += 300) { const r = await db.from("activitati_speciale").insert(randuri.slice(i, i + 300)); eroare = r.error; }
          if (eroare) { ok.disabled = false; nu.disabled = false; return mesajAlt(eroare.code === "23505" ? "Unele activități există deja. Reîncarcă ecranul și încearcă din nou." : "Activitățile nu au putut fi create. Încearcă din nou; dacă s-au creat parțial, reîncarcă ecranul."); }
          zona.replaceChildren();
          await dupa(); mesajAlt(randuri.length + (randuri.length === 1 ? " activitate a fost creată" : " activități au fost create") + " din orarul normal.", true);
        });
      }
  async function formAltfel(a, per, x, angs, dupa) {
        const zona = $("altfel-form"); zona.replaceChildren();
        const box = el("div", "ang-form");
        box.appendChild(el("h3", "", x ? "Modifică activitatea" : "Adaugă activitate"));
        const camp = (et, input) => { const l = el("label", "", et); box.appendChild(l); box.appendChild(input); return input; };
        const zi = camp("Ziua", selectZi(per));
        const de = camp("De la ora", selectOra("De la")); const pana = camp("Până la ora", selectOra("Până la"));
        const cl = camp("Clasa", document.createElement("select"));
        cl.add(new Option("Toate clasele (activitate comună)", "Toate clasele"));
        const orar = [];
        for (let pg = 0; pg < 10; pg++) {
          const { data: bucata } = await db.from("orar_profesori").select("clasa").eq("an_id", a.id).range(pg * 1000, pg * 1000 + 999);
          if (!bucata || !bucata.length) break;
          orar.push(...bucata);
          if (bucata.length < 1000) break;
        }
        const clase = [...new Set(orar.map((r) => r.clasa).filter(Boolean))].sort((p, q) => p.localeCompare(q, "ro", { numeric: true }));
        clase.forEach((c) => cl.add(new Option(c, c)));
        if (x && ![...cl.options].some((o) => o.value === x.clasa)) cl.add(new Option(x.clasa, x.clasa));
        const titlu = camp("Titlul activității (poate fi completat și de profesor)", document.createElement("input")); titlu.maxLength = 150; titlu.autocomplete = "off";
        const descr = camp("Descriere", document.createElement("textarea")); descr.rows = 3; descr.maxLength = 1000;
        const obi = camp("Obiective", document.createElement("textarea")); obi.rows = 3; obi.maxLength = 1000;
        const resp = camp("Responsabil", document.createElement("select"));
        resp.add(new Option("— nealocat —", ""));
        angs.forEach((p) => resp.add(new Option(p.etichetaCod || p.eticheta || p.nume, p.id)));
        const loc = camp("Locul (sală, curte, în afara școlii)", document.createElement("input")); loc.maxLength = 100; loc.autocomplete = "off";
        if (x) { zi.value = x.data; de.value = oraScurta(x.de_la); pana.value = oraScurta(x.pana_la); cl.value = x.clasa; titlu.value = x.titlu || ""; descr.value = x.descriere || ""; obi.value = x.obiective || ""; resp.value = x.responsabil_id || ""; loc.value = x.locul || ""; }
        const ctl = el("div", "ctl");
        const ok = el("button", "", x ? "Salvează" : "Adaugă"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          if (!zi.value) return mesajAlt("Alege ziua.");
          if (zi.value < per.de_la || zi.value > per.pana_la) return mesajAlt("Ziua trebuie să fie în perioada " + fmtData(per.de_la) + " – " + fmtData(per.pana_la) + ".");
          if (de.value && pana.value && pana.value <= de.value) return mesajAlt("Ora de sfârșit trebuie să fie după ora de început.");
          const t = titlu.value.trim(), d = descr.value.trim(), o = obi.value.trim();
          const rand = {
            data: zi.value, de_la: de.value || null, pana_la: pana.value || null, clasa: cl.value,
            titlu: t || null, descriere: d || null, obiective: o || null,
            responsabil_id: resp.value || null, locul: loc.value.trim() || null,
            stare: t && d && o ? "completat" : "de_completat"
          };
          ok.disabled = true;
          const { error } = x ? await db.from("activitati_speciale").update(rand).eq("id", x.id)
            : await db.from("activitati_speciale").insert({ ...rand, an_id: a.id, perioada_id: per.id });
          ok.disabled = false;
          if (error) return mesajAlt("Activitatea nu a putut fi salvată. Încearcă din nou.");
          zona.replaceChildren();
          await dupa(); mesajAlt(x ? "Activitatea a fost modificată." : "Activitatea a fost adăugată.", true);
        });
        ctl.append(ok, nu); box.appendChild(ctl);
        zona.replaceChildren();
        zona.appendChild(box);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
  const mesajServ = (text, ok) => { $("serviciu-msg").textContent = text || ""; $("serviciu-msg").className = "panel-msg" + (ok ? " ok" : ""); };
  let tabServ = "grafic", adminServ = false;
  function potrivesteModServ() {
        $("serviciu-tab").querySelectorAll("button").forEach((b) => {
          const adm = b.dataset.v === "zone" || b.dataset.v === "scutiri" || b.dataset.v === "generare";
          b.classList.toggle("hidden", adm !== adminServ);
          b.setAttribute("aria-selected", b.dataset.v === tabServ ? "true" : "false");
        });
        $("serviciu-admin").textContent = adminServ ? "← Înapoi la graficul de serviciu" : "⚙ Administrare serviciu pe școală";
      }
  const SEDII_SERV = ["Centru", "Munteni", "Tansa"];
  const TIP_ZONA = { profesori: "Profesori care au ore la clasele zonei", invatatori: "Învățători, pe zile întregi", fix: "Persoane stabilite (de exemplu sala de sport)" };
  const textNr = (tip, nr, dupa, pauzeMax = 5) => tip === "invatatori" ? nr + " dimineața, " + (dupa || 0) + " după-amiaza" : nr + (nr === 1 ? " supraveghetor" : " supraveghetori") + " la fiecare pauză" + (dupa > nr ? ", " + dupa + " între 12:00 și 14:00" : "") + (pauzeMax > 5 ? ", pauzele până la " + PAUZE_ET[pauzeMax] : "");
  const PROPUNERE_ZONE = [
        { sediu: "Centru", corp: "Corp A", grupa: "Corp A + Corp B", den: "Parter", tip: "profesori", nr: 2, clase: ["5B", "6A", "6B", "7A", "8B"] },
        { sediu: "Centru", corp: "Corp A", grupa: "Corp A + Corp B", den: "Etaj 1", tip: "profesori", nr: 1, clase: ["5A", "7B", "8A"] },
        { sediu: "Centru", corp: "Corp B", grupa: "Corp A + Corp B", den: "Parter", tip: "profesori", nr: 1, clase: ["9C", "10C", "11C"] },
        { sediu: "Centru", corp: "Corp B", grupa: "Corp A + Corp B", den: "Etaj 2", tip: "profesori", nr: 1, clase: ["9D", "10B", "11B"] },
        { sediu: "Centru", corp: "Corp Spiru Haret", grupa: "Corp Spiru Haret", den: "Corp Spiru Haret", tip: "profesori", nr: 1, clase: ["9A", "10A", "11A", "12A"] },
        { sediu: "Centru", corp: "Corp ateliere", grupa: "Corp ateliere", den: "Corp ateliere", tip: "profesori", nr: 1, clase: ["10D", "11D"] },
        { sediu: "Centru", corp: "Sala de sport", grupa: "Sala de sport", den: "Sala de sport", tip: "fix", nr: 1, clase: [] },
        { sediu: "Centru", corp: "Corp învățători", grupa: "Corp învățători", den: "Corp învățători", tip: "invatatori", nr: 2, dupa: 1, clase: ["CPBel", "2ABel", "4ABel", "4BBel", "1ABel", "3ABel"] },
        { sediu: "Munteni", corp: "Munteni", grupa: "Munteni", den: "Munteni", tip: "profesori", nr: 1, dupa: 2, pauzeMax: 5, clase: ["Mun5C", "Mun6C", "Mun8C"] },
        { sediu: "Munteni", corp: "Munteni", grupa: "Munteni", den: "Învățători", tip: "invatatori", nr: 1, dupa: 1, pauzeMax: 8, clase: ["MunCP", "Mun2B", "Mun4C"] },
        { sediu: "Tansa", corp: "Tansa", grupa: "Tansa", den: "Tansa", tip: "invatatori", nr: 1, dupa: 1, clase: ["CPTan", "2TanC", "Tan2C", "4TanD", "Tan4D"] }
      ];
  $("inapoi-serviciu").addEventListener("click", arataPrincipal);
  $("serviciu-tab").addEventListener("click", (ev) => {
        const b = ev.target.closest("button[data-v]"); if (!b) return;
        tabServ = b.dataset.v;
        $("serviciu-tab").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        mesajServ(""); desenezServiciu();
      });
  $("serviciu-an").addEventListener("change", desenezServiciu);
  $("serviciu-admin").addEventListener("click", () => { adminServ = !adminServ; tabServ = adminServ ? "zone" : "grafic"; potrivesteModServ(); mesajServ(""); desenezServiciu(); });
  async function deschideServiciu() {
        if (!poateModificaAng()) return;
        memoreazaVedere("serviciu");
        __acasaWrap.classList.add("hidden");
        $("serviciu").classList.remove("hidden");
        adminServ = false; tabServ = "grafic"; potrivesteModServ();
        mesajServ(""); $("serviciu-form").replaceChildren(); $("serviciu-lista").replaceChildren(el("p", "who", "Se încarcă…"));
        const { data, error } = await db.from("ani_scolari").select("id, denumire, inchis").order("denumire", { ascending: false });
        if (error || !data || !data.length) { $("serviciu-lista").replaceChildren(); return mesajServ("Anii școlari nu au putut fi încărcați."); }
        const sel = $("serviciu-an"); const vechi = sel.value; sel.replaceChildren(); sel._ani = data;
        data.forEach((x) => sel.add(new Option(x.denumire + (x.inchis ? " · închis" : ""), x.id)));
        sel.value = data.some((x) => x.id === vechi) ? vechi : (data.find((x) => x.denumire === anulScolarZilei()) || data[0]).id;
        desenezServiciu();
      }
  async function desenezServiciu() {
        const sel = $("serviciu-an"); const a = (sel._ani || []).find((x) => x.id === sel.value); if (!a) return;
        const lista = $("serviciu-lista"), antet = $("serviciu-antet"); $("serviciu-form").replaceChildren();
        lista.replaceChildren(el("p", "who", "Se încarcă…")); antet.replaceChildren();
        const tabCurent = tabServ;
        const [rz, rc, rs, ra, claseA, rp, rg, rdir] = await Promise.all([
          db.from("serviciu_zone").select("id, sediu, corp, grupa_corp, denumire, tip, nr_supraveghetori, nr_dupa_amiaza, ordine, zile, pauza_max").eq("an_id", a.id).order("sediu").order("ordine").order("corp").order("denumire"),
          db.from("serviciu_zona_clase").select("id, zona_id, clasa").eq("an_id", a.id),
          db.from("serviciu_scutiti").select("id, angajat_id, motiv").eq("an_id", a.id),
          db.from("angajati").select("id, nume, functie, persoana_id, persoane(cod)").eq("an_id", a.id).is("sters_la", null).order("nume"),
          claseAn(a),
          db.from("serviciu_persoane").select("id, zona_id, angajat_id, tip, zi, pana_la").eq("an_id", a.id),
          db.from("serviciu_grafic").select("id, zona_id, zi, pauza, schimb, angajat_id, manual, nota").eq("an_id", a.id),
          db.from("diriginti").select("clasa, angajat_id").eq("an_id", a.id)
        ]);
        if (tabCurent !== tabServ || sel.value !== a.id) return;
        lista.replaceChildren();
        if (rz.error || rc.error || rs.error || ra.error || rp.error || rg.error || rdir.error) return mesajServ("Datele nu au putut fi încărcate. Încearcă din nou.");
        const poate = poateModificaAng() && !a.inchis;
        const ctx = { a, poate, zone: rz.data || [], clase: rc.data || [], scutiti: rs.data || [], angs: eticheteOmonime(ra.data || []), claseA, persoane: rp.data || [], grafic: rg.data || [], diriginti: rdir.data || [] };
        antet.appendChild(ghidServiciu(ctx));
        if (a.inchis) antet.appendChild(el("p", "who", "An școlar închis: doar consultare."));
        if (tabServ === "zone") desenezZone(ctx); else if (tabServ === "scutiri") desenezScutiri(ctx); else if (tabServ === "generare") desenezGenerare(ctx); else if (tabServ === "profesori") desenezPeProfesori(ctx); else if (tabServ === "raport") desenezRaport(ctx, tabCurent); else desenezGrafic(ctx);
      }
  function ghidServiciu(c) {
        const det = document.createElement("details"); det.className = "alt-ghid";
        det.open = !c.zone.length;
        det.appendChild(el("summary", "who", "📋 Cum se stabilește serviciul pe școală – pași de urmat"));
        const ol = document.createElement("ol");
        const pas = (titlu, text, stare) => {
          const li = document.createElement("li"); const cap = el("div", "alt-pas"); cap.appendChild(el("strong", "", titlu));
          cap.appendChild(el("span", "alt-chip " + (stare === "gata" ? "gata" : stare === "defacut" ? "defacut" : ""), stare === "gata" ? "✓ făcut" : stare === "defacut" ? "de făcut" : "urmează"));
          li.append(cap, el("div", "who", text)); ol.appendChild(li);
        };
        const faraZona = c.claseA.filter((x) => !c.clase.some((y) => y.clasa === x));
        pas("Zonele și clasele lor", "La „Administrare serviciu pe școală”, fila „Zone și clase”, definești pentru fiecare structură corpurile și zonele (parter, etaj), cine le supraveghează și clasele din fiecare zonă. Corpurile legate între ele primesc aceeași grupă.", c.zone.length ? (faraZona.length ? "defacut" : "gata") : "defacut");
        pas("Scutirile", "La „Administrare serviciu pe școală”, fila „Scutiri”, treci persoanele care nu fac serviciu (de exemplu conducerea sau cadrele cu foarte puține ore).", c.scutiti.length ? "gata" : "defacut");
        const arePers = c.zone.some((z) => z.tip === "fix") ? c.persoane.some((p) => p.tip === "pool") : true;
        pas("Persoanele stabilite", "La „Administrare serviciu pe școală”, fila „Zone și clase”, la zona sălii de sport apasă „Persoane” și adaugă profesorii care pot face serviciu acolo; la zonele cu profesori poți adăuga persoane cu prioritate (de exemplu cei de la ateliere); la zonele cu învățători poți adăuga în rotația de dimineață alte persoane (de exemplu educatoarea, cu ora până la care stă).", arePers ? "gata" : "defacut");
        pas("Graficul pe pauze", "La „Administrare serviciu pe școală”, fila „Generare grafic”, apeși „Generează graficul”: platforma îl propune din orar, pe pauzele 1–2, 2–3, 3–4, 4–5, 5–6, cu serviciul împărțit echitabil: fiecare profesor primește între 4 și 8 pauze, proporțional cu orele din orar, de preferat 2–3 pauze la rând în aceeași zonă. Sala de sport are o persoană pe zi sau pe intervalele 8–11 și 11–14. Verifici previzualizarea, completezi locurile rămase goale (doar pe pauza respectivă) și salvezi. Dirigintele clasei (trecut la Administrare → Diriginți) are prioritate la zona clasei lui. Căsuțele schimbate de tine se păstrează la o nouă generare.", c.grafic.length ? "gata" : "defacut");
        pas("Profesorii își văd serviciul", "Fiecare va vedea în „Orarul meu” când și unde este de serviciu.", "urmeaza");
        det.appendChild(ol); return det;
      }
  function desenezZone(c) {
        const lista = $("serviciu-lista");
        const clasePeZona = new Map(); c.clase.forEach((x) => (clasePeZona.get(x.zona_id) || clasePeZona.set(x.zona_id, []).get(x.zona_id)).push(x.clasa));
        const ord = (p, q) => p.localeCompare(q, "ro", { numeric: true });
        if (c.poate) {
          const ctl = el("div", "ctl");
          const add = el("button", "", "+ Adaugă zonă"); add.type = "button"; add.addEventListener("click", () => formZona(c, null));
          ctl.appendChild(add);
          if (!c.zone.length) { const pr = el("button", "secondary", "Propune zonele"); pr.type = "button"; pr.addEventListener("click", () => previzualizeazaZone(c)); ctl.appendChild(pr); }
          lista.appendChild(ctl);
        }
        if (!c.zone.length) lista.appendChild(el("p", "who", "Nu ai introdus încă nicio zonă pentru " + c.a.denumire + "."));
        SEDII_SERV.forEach((s) => {
          const zs = c.zone.filter((z) => z.sediu === s); if (!zs.length) return;
          lista.appendChild(el("h3", "grup-clasa", s));
          zs.forEach((z) => {
            const r = el("div", "ang-rand citire"); const st = el("div", "");
            st.appendChild(el("div", "ang-nume", z.corp + (z.denumire && z.denumire !== z.corp ? " · " + z.denumire : "")));
            const cl = (clasePeZona.get(z.id) || []).sort(ord);
            const nr = textNr(z.tip, z.nr_supraveghetori, z.nr_dupa_amiaza, pauzeZona(z));
            st.appendChild(el("div", "ang-info", TIP_ZONA[z.tip] + " · " + nr));
            st.appendChild(el("div", "ang-info", "Clase: " + (cl.length ? cl.join(", ") : "—")));
            if (z.grupa_corp !== z.corp) st.appendChild(el("div", "ang-info", "Legat cu: " + z.grupa_corp));
            const pz = c.persoane.filter((p) => p.zona_id === z.id && (p.tip === "pool" || p.tip === "rotatie_dimineata" || p.tip === "zi_fixa" || p.tip === "prioritar" || p.tip === "doar_aici" || p.tip === "exclus" || p.tip === "cu_insotitor" || p.tip === "insotitor" || p.tip === "peste_maxim"));
            const numeP = (p) => ((c.angs.find((x) => x.id === p.angajat_id) || {}).nume || "?");
            if (z.tip === "profesori") {
              [["prioritar", "Cu prioritate"], ["cu_insotitor", "Cu prioritate, cu încă un profesor alături"], ["insotitor", "Cu prioritate, profesor în plus alături de ceilalți"], ["peste_maxim", "Poate depăși 8 pauze"], ["doar_aici", "Doar aici"], ["exclus", "Nu face aici"]].forEach(([tp, et]) => { const l = pz.filter((p) => p.tip === tp); if (l.length) st.appendChild(el("div", "ang-info", et + ": " + l.map(numeP).join(", "))); });
            } else if (pz.length) st.appendChild(el("div", "ang-info", "Persoane: " + pz.map((p) => numeP(p) + (p.zi ? " (" + ZILE_SC[p.zi].toLowerCase() + (p.pana_la ? ", până la " + p.pana_la : "") + ")" : p.pana_la ? " (până la " + p.pana_la + ")" : "")).join(", ")));
            else if (z.tip === "fix") st.appendChild(el("div", "ang-info", "Persoane: niciuna încă – apasă „Persoane”"));
            r.appendChild(st);
            if (c.poate) {
              const ac = el("div", "ctl");
              const m = el("button", "mic secondary", "Modifică"); m.type = "button"; m.addEventListener("click", () => formZona(c, z));
              const pe = el("button", "mic secondary", "Persoane"); pe.type = "button"; pe.addEventListener("click", () => formPersoane(c, z));
              const d = el("button", "mic secondary", "Șterge"); d.type = "button"; d.addEventListener("click", async () => {
                if (!confirm("Ștergi zona „" + z.corp + " · " + z.denumire + "”?")) return;
                const { error } = await db.from("serviciu_zone").delete().eq("id", z.id);
                if (error) return mesajServ("Zona nu a putut fi ștearsă."); mesajServ("Zona a fost ștearsă.", true); desenezServiciu();
              });
              ac.append(m, pe); ac.appendChild(d); r.appendChild(ac);
            }
            lista.appendChild(r);
          });
        });
        const fara = c.claseA.filter((x) => !c.clase.some((y) => y.clasa === x));
        if (c.zone.length) lista.appendChild(el("p", "who", fara.length ? "Clase din orar care nu sunt încă în nicio zonă: " + fara.join(", ") + "." : "Toate clasele din orar sunt într-o zonă."));
      }
  function formZona(c, z) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", z ? "Modifică zona" : "Adaugă zonă"));
        const camp = (et, nod) => { box.appendChild(el("label", "", et)); box.appendChild(nod); return nod; };
        const sSed = document.createElement("select"); SEDII_SERV.forEach((s) => sSed.add(new Option(s, s))); camp("Structura", sSed);
        const iCorp = document.createElement("input"); iCorp.maxLength = 80; iCorp.placeholder = "De exemplu Corp A"; camp("Corpul de clădire", iCorp);
        const iGrupa = document.createElement("input"); iGrupa.maxLength = 80; iGrupa.placeholder = "Același text pentru corpurile legate între ele"; camp("Corpuri legate (grupa)", iGrupa);
        const iDen = document.createElement("input"); iDen.maxLength = 80; iDen.placeholder = "De exemplu Parter"; camp("Zona (etaj sau parte din corp)", iDen);
        const sTip = document.createElement("select"); Object.keys(TIP_ZONA).forEach((k) => sTip.add(new Option(TIP_ZONA[k], k))); camp("Cine face serviciu", sTip);
        const iNr = document.createElement("input"); iNr.type = "number"; iNr.min = "0"; iNr.max = "10"; iNr.value = "1";
        const lNr = el("label", "", "Câți supraveghetori la fiecare pauză"); box.append(lNr, iNr);
        const iDupa = document.createElement("input"); iDupa.type = "number"; iDupa.min = "0"; iDupa.max = "10"; iDupa.value = "0";
        const lDupa = el("label", "", "Câți învățători după-amiaza"); box.append(lDupa, iDupa);
        const potrivesteTip = () => { const inv = sTip.value === "invatatori", prof = sTip.value === "profesori"; lNr.textContent = inv ? "Câți învățători dimineața" : "Câți supraveghetori la fiecare pauză"; lDupa.textContent = inv ? "Câți învățători după-amiaza" : "Câți supraveghetori între 12:00 și 14:00 (zero = la fel ca la celelalte pauze)"; lDupa.classList.toggle("hidden", !(inv || prof)); iDupa.classList.toggle("hidden", !(inv || prof)); zileBox.classList.toggle("hidden", !inv); pauzeBox.classList.toggle("hidden", !(prof || inv)); lPauze.textContent = inv ? "Învățătorul de după-amiază face serviciu până la pauza (în tabelul comun cu profesorii din același corp, de la ora 13:50)" : "Până la ce pauză se face serviciu în fiecare zi"; };
        sTip.addEventListener("change", potrivesteTip);
        const pauzeBox = el("div", ""); box.appendChild(pauzeBox); const lPauze = el("label", "", "Până la ce pauză se face serviciu în fiecare zi"); pauzeBox.appendChild(lPauze);
        const sPauze = document.createElement("select"); for (let k = 5; k <= 8; k++) sPauze.add(new Option("Pauza " + PAUZE_ET[k] + (k === 5 ? " (până pe la ora 13:00)" : k === 8 ? " (până la ora 16:00)" : ""), String(k))); pauzeBox.appendChild(sPauze);
        const zileBox = el("div", ""); box.appendChild(zileBox); zileBox.appendChild(el("label", "", "Zilele în care fac serviciu învățătorii de dimineață (cel de după-amiază face serviciu în toate zilele)"));
        const zileCb = el("div", "rand-grup"); zileBox.appendChild(zileCb); const zk = {};
        const zileCur = z && z.zile ? new Set(String(z.zile).split(",").map(Number)) : new Set([1, 2, 3, 4, 5]);
        for (let zi = 1; zi <= 5; zi++) { const l = el("label", "rand-grup"); const k = document.createElement("input"); k.type = "checkbox"; k.checked = zileCur.has(zi); l.append(k, document.createTextNode(" " + ZILE_SC[zi])); zileCb.appendChild(l); zk[zi] = k; }
        box.appendChild(el("label", "", "Clasele din această zonă"));
        const cr = el("div", "rand-grup"); box.appendChild(cr);
        const luate = new Map(); const zonaDe = new Map(c.zone.map((x) => [x.id, x]));
        c.clase.forEach((x) => { if (!z || x.zona_id !== z.id) { const zz = zonaDe.get(x.zona_id); luate.set(x.clasa, zz ? zz.corp + " · " + zz.denumire : "altă zonă"); } });
        const cb = {};
        const mele = new Set(c.clase.filter((x) => z && x.zona_id === z.id).map((x) => x.clasa));
        c.claseA.forEach((cl) => {
          const l = el("label", "rand-grup"); const k = document.createElement("input"); k.type = "checkbox"; k.checked = mele.has(cl); k.disabled = luate.has(cl);
          l.append(k, document.createTextNode(" " + cl + (luate.has(cl) ? " (în " + luate.get(cl) + ")" : ""))); cr.appendChild(l); cb[cl] = k;
        });
        if (z) { sSed.value = z.sediu; iCorp.value = z.corp; iGrupa.value = z.grupa_corp; iDen.value = z.denumire; sTip.value = z.tip; iNr.value = z.nr_supraveghetori; iDupa.value = z.nr_dupa_amiaza; sPauze.value = String(z.pauza_max || 5); }
        potrivesteTip();
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          const corp = iCorp.value.trim(), den = iDen.value.trim() || corp, grupa = iGrupa.value.trim() || corp;
          if (!corp) return mesajServ("Scrie corpul de clădire.");
          const nr = Math.max(0, Math.min(10, parseInt(iNr.value, 10) || 0)), dupa = (sTip.value === "invatatori" || sTip.value === "profesori") ? Math.max(0, Math.min(10, parseInt(iDupa.value, 10) || 0)) : 0;
          ok.disabled = true;
          const rand = { an_id: c.a.id, sediu: sSed.value, corp, grupa_corp: grupa, denumire: den, tip: sTip.value, nr_supraveghetori: nr, nr_dupa_amiaza: dupa, zile: null, pauza_max: (sTip.value === "profesori" || sTip.value === "invatatori") ? parseInt(sPauze.value, 10) || 5 : 5 };
          if (sTip.value === "invatatori") { const zl = [1, 2, 3, 4, 5].filter((zi) => zk[zi].checked); if (!zl.length) { ok.disabled = false; return mesajServ("Alege cel puțin o zi."); } rand.zile = zl.length === 5 ? null : zl.join(","); }
          let id = z && z.id;
          if (z) { const { error } = await db.from("serviciu_zone").update(rand).eq("id", z.id); if (error) { ok.disabled = false; return mesajServ(error.code === "23505" ? "Există deja o zonă cu aceeași structură, același corp și aceeași denumire." : "Zona nu a putut fi salvată."); } }
          else { const { data, error } = await db.from("serviciu_zone").insert(rand).select("id").single(); if (error) { ok.disabled = false; return mesajServ(error.code === "23505" ? "Există deja o zonă cu aceeași structură, același corp și aceeași denumire." : "Zona nu a putut fi salvată."); } id = data.id; }
          const alese = Object.keys(cb).filter((k) => cb[k].checked && !cb[k].disabled);
          const { error: e1 } = await db.from("serviciu_zona_clase").delete().eq("zona_id", id);
          if (e1) { ok.disabled = false; return mesajServ("Clasele zonei nu au putut fi actualizate."); }
          if (alese.length) { const { error: e2 } = await db.from("serviciu_zona_clase").insert(alese.map((k) => ({ an_id: c.a.id, zona_id: id, clasa: k }))); if (e2) { ok.disabled = false; return mesajServ("Clasele zonei nu au putut fi salvate."); } }
          zona.replaceChildren(); mesajServ("Zona a fost salvată.", true); desenezServiciu();
        });
        box.scrollIntoView({ block: "nearest" });
      }
  function previzualizeazaZone(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Propunere de zone"));
        box.appendChild(el("p", "who", "Verifică lista. Nu se salvează nimic până nu confirmi. Clasele care nu există în orarul anului sunt trecute separat și nu se adaugă."));
        const existente = new Set(c.claseA);
        let nrZ = 0, nrC = 0; const lipsa = [];
        const bune = PROPUNERE_ZONE.map((p) => ({ ...p, clase: p.clase.filter((x) => { if (existente.has(x)) return true; lipsa.push(x); return false; }) }));
        SEDII_SERV.forEach((s) => {
          const zs = bune.filter((p) => p.sediu === s); if (!zs.length) return;
          box.appendChild(el("h3", "grup-clasa", s));
          zs.forEach((p) => {
            nrZ++; nrC += p.clase.length;
            const nr = textNr(p.tip, p.nr, p.dupa, p.pauzeMax || 5);
            box.appendChild(el("div", "who", p.corp + (p.den !== p.corp ? " · " + p.den : "") + " — " + TIP_ZONA[p.tip] + " — " + nr + (p.clase.length ? " — clase: " + p.clase.join(", ") : "")));
          });
        });
        if (lipsa.length) box.appendChild(el("p", "who", "Neexistente în orar (nu se adaugă): " + [...new Set(lipsa)].join(", ") + "."));
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează zonele (" + nrZ + ")"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const rows = bune.map((p, i) => ({ an_id: c.a.id, sediu: p.sediu, corp: p.corp, grupa_corp: p.grupa, denumire: p.den, tip: p.tip, nr_supraveghetori: p.nr, nr_dupa_amiaza: p.dupa || 0, zile: p.zile || null, pauza_max: p.pauzeMax || 5, ordine: i }));
          const { data, error } = await db.from("serviciu_zone").insert(rows).select("id, sediu, corp, denumire");
          if (error) { ok.disabled = false; return mesajServ("Zonele nu au putut fi salvate."); }
          const cheie = (x) => x.sediu + "|" + x.corp + "|" + x.denumire; const idDe = new Map(data.map((x) => [cheie(x), x.id]));
          const cl = []; bune.forEach((p) => p.clase.forEach((k) => cl.push({ an_id: c.a.id, zona_id: idDe.get(cheie({ sediu: p.sediu, corp: p.corp, denumire: p.den })), clasa: k })));
          if (cl.length) { const { error: e2 } = await db.from("serviciu_zona_clase").insert(cl); if (e2) { ok.disabled = false; return mesajServ("Clasele zonelor nu au putut fi salvate. Verifică lista și încearcă din nou."); } }
          zona.replaceChildren(); mesajServ("Au fost salvate " + nrZ + " zone, cu " + nrC + " clase.", true); desenezServiciu();
        });
      }
  function desenezScutiri(c) {
        const lista = $("serviciu-lista");
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        if (c.poate) {
          const ctl = el("div", "ctl");
          const add = el("button", "", "+ Adaugă scutire"); add.type = "button"; add.addEventListener("click", () => formScutire(c));
          const pr = el("button", "secondary", "Propune scutirile"); pr.type = "button"; pr.addEventListener("click", () => previzualizeazaScutiri(c));
          ctl.append(add, pr); lista.appendChild(ctl);
        }
        if (!c.scutiti.length) lista.appendChild(el("p", "who", "Nu ai trecut încă nicio persoană scutită de serviciu."));
        [...c.scutiti].sort((p, q) => (nume.get(p.angajat_id) || "").localeCompare(nume.get(q.angajat_id) || "", "ro")).forEach((s) => {
          const r = el("div", "ang-rand citire"); const st = el("div", "");
          st.appendChild(el("div", "ang-nume", nume.get(s.angajat_id) || "Angajat necunoscut"));
          if (s.motiv) st.appendChild(el("div", "ang-info", s.motiv));
          r.appendChild(st);
          if (c.poate) {
            const d = el("button", "mic secondary", "Șterge"); d.type = "button";
            d.addEventListener("click", async () => { const { error } = await db.from("serviciu_scutiti").delete().eq("id", s.id); if (error) return mesajServ("Scutirea nu a putut fi ștearsă."); mesajServ("Scutirea a fost ștearsă.", true); desenezServiciu(); });
            r.appendChild(el("div", "ctl")).appendChild(d);
          }
          lista.appendChild(r);
        });
      }
  function formScutire(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Adaugă scutire"));
        const deja = new Set(c.scutiti.map((x) => x.angajat_id));
        box.appendChild(el("label", "", "Persoana"));
        const sp = document.createElement("select"); sp.add(new Option("Alege…", ""));
        c.angs.filter((x) => !deja.has(x.id)).forEach((x) => sp.add(new Option(x.etichetaCod || x.eticheta || x.nume, x.id))); box.appendChild(sp);
        box.appendChild(el("label", "", "Motivul (opțional)"));
        const im = document.createElement("input"); im.maxLength = 200; im.placeholder = "De exemplu conducerea școlii"; box.appendChild(im);
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          if (!sp.value) return mesajServ("Alege persoana.");
          ok.disabled = true;
          const { error } = await db.from("serviciu_scutiti").insert({ an_id: c.a.id, angajat_id: sp.value, motiv: im.value.trim() || null });
          if (error) { ok.disabled = false; return mesajServ("Scutirea nu a putut fi salvată."); }
          zona.replaceChildren(); mesajServ("Scutirea a fost salvată.", true); desenezServiciu();
        });
      }
  async function previzualizeazaScutiri(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Propunere de scutiri"));
        box.appendChild(el("p", "who", "Se propun persoanele cu rol de director și cele cu cel mult 4 ore pe săptămână în orar. Nu se salvează nimic până nu confirmi."));
        box.appendChild(el("p", "who", "Se calculează…"));
        const ore = new Map();
        for (let pg = 0; pg < 20; pg++) {
          const { data, error } = await db.from("orar_profesori").select("angajat_id").eq("an_id", c.a.id).range(pg * 1000, pg * 1000 + 999);
          if (error) { box.replaceChildren(el("p", "who", "Orarul nu a putut fi încărcat.")); return; }
          if (!data || !data.length) break;
          data.forEach((r) => ore.set(r.angajat_id, (ore.get(r.angajat_id) || 0) + 1));
          if (data.length < 1000) break;
        }
        const dir = new Set();
        const { data: pf } = await db.from("profiluri").select("persoana_id, roluri").overlaps("roluri", ["director", "director_adjunct"]).is("sters_la", null);
        (pf || []).forEach((x) => x.persoana_id && dir.add(x.persoana_id));
        const deja = new Set(c.scutiti.map((x) => x.angajat_id));
        const prop = c.angs.filter((x) => !deja.has(x.id) && (dir.has(x.persoana_id) || (ore.get(x.id) || 0) <= 4 && ore.has(x.id)))
          .map((x) => ({ ...x, motiv: dir.has(x.persoana_id) ? "Conducerea școlii" : "Foarte puține ore în orar (" + ore.get(x.id) + ")" }));
        box.replaceChildren(el("h3", "", "Propunere de scutiri"));
        if (!prop.length) { box.appendChild(el("p", "who", "Nu am găsit persoane de propus.")); return; }
        prop.forEach((x) => box.appendChild(el("div", "who", x.nume + " — " + x.motiv)));
        const ctl = el("div", "ctl");
        const ok = el("button", "", "Salvează scutirile (" + prop.length + ")"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          const { error } = await db.from("serviciu_scutiti").insert(prop.map((x) => ({ an_id: c.a.id, angajat_id: x.id, motiv: x.motiv })));
          if (error) { ok.disabled = false; return mesajServ("Scutirile nu au putut fi salvate."); }
          zona.replaceChildren(); mesajServ("Au fost salvate " + prop.length + " scutiri.", true); desenezServiciu();
        });
      }
  const ZILE_SC = ["", "Luni", "Marți", "Miercuri", "Joi", "Vineri"];
  const PAUZE_ET = ["", "1–2", "2–3", "3–4", "4–5", "5–6", "6–7", "7–8", "8–9"];
  async function orarAn(a) {
        const orar = [];
        for (let pg = 0; pg < 20; pg++) {
          const { data, error } = await db.from("orar_profesori").select("angajat_id, zi, ora, clasa").eq("an_id", a.id).range(pg * 1000, pg * 1000 + 999);
          if (error) return null;
          if (!data || !data.length) break;
          orar.push(...data); if (data.length < 1000) break;
        }
        return orar;
      }
  const PAUZA_12 = 4, PAUZA_INV_DUPA = 6;
  const zileZona = (z) => (z.zile ? new Set(String(z.zile).split(",").map(Number)) : new Set([1, 2, 3, 4, 5]));
  const pauzeZona = (z) => z.pauza_max || 5;
  const zonaInvDe = (zone, z) => zone.find((x) => x.tip === "invatatori" && x.sediu === z.sediu && x.corp === z.corp);
  const perecheCorp = (zone, z) => {
        const grup = zone.filter((x) => x.sediu === z.sediu && x.corp === z.corp), p = grup.filter((x) => x.tip === "profesori"), i = grup.filter((x) => x.tip === "invatatori");
        return p.length === 1 && i.length === 1 ? { prof: p[0], inv: i[0] } : null;
      };
  const finInvDupa = (z) => Math.max(pauzeZona(z), PAUZA_INV_DUPA);
  const nrLaZona = (zone, z, zi, k) => {
        if (k > pauzeZona(z)) return 0;
        let n = z.nr_supraveghetori;
        // După ora 12:00, și în zilele fără învățători în clădire, zona are „nr_dupa_amiaza” supraveghetori.
        if (z.tip === "profesori" && z.nr_dupa_amiaza > n) { const lz = zonaInvDe(zone, z); if (k > PAUZA_12 || (lz && !zileZona(lz).has(zi))) n = z.nr_dupa_amiaza; }
        return n;
      };
  const orarMem = new Map();
  async function orarAnMem(a) {
        const m = orarMem.get(a.id); if (m && Date.now() - m.t < 120000) return m.orar;
        const orar = await orarAn(a); if (orar && orar.length) orarMem.set(a.id, { t: Date.now(), orar }); return orar;
      }
  function candidatiCelula(c, orar, z, zi, pauza) {
        return genereazaNucleu({ zone: c.zone, clase: c.clase, orar, scutiti: c.scutiti, persoane: c.persoane, angs: c.angs, fixe: c.grafic, diriginti: c.diriginti }, { cerere: { z, zi, k: pauza || 0 } }).cerere;
      }
  const MIN_PAUZE = 4, MAX_PAUZE = 8, PLAFON_ZI = 3, PREF_INS = 30;
  function genereazaGrafic(d) {
        const fixe = d.fixe || [];
        const nrZ = new Map(d.zone.map((z) => [z.id, z.nr_supraveghetori]));
        const extra = new Map();
        const cnt = new Map(); fixe.filter((r) => r.pauza).forEach((r) => { const k = r.zona_id + "|" + r.zi + "|" + r.pauza; cnt.set(k, (cnt.get(k) || 0) + 1); });
        cnt.forEach((n, k) => { const nr = nrZ.get(k.split("|")[0]); if (nr !== undefined && n > nr) extra.set(k, n - nr); });
        const cuIns = new Map(), prefIns = new Map();
        d.persoane.forEach((p) => {
          if (p.tip === "cu_insotitor") (cuIns.get(p.zona_id) || cuIns.set(p.zona_id, new Set()).get(p.zona_id)).add(p.angajat_id);
          if (p.tip === "insotitor") (prefIns.get(p.zona_id) || prefIns.set(p.zona_id, new Set()).get(p.zona_id)).add(p.angajat_id);
        });
        const r1 = genereazaNucleu(d, { extra, auto: [], fara: new Set(), pref: prefIns });
        if (!cuIns.size) return r1;
        const mom = new Map(extra), auto = [], pastreaza = new Set();
        const noteaza = (x, manual) => {
          const t = cuIns.get(x.zona_id); if (!x.pauza || !t || !t.has(x.angajat_id)) return;
          const k = x.zona_id + "|" + x.zi + "|" + x.pauza;
          pastreaza.add(k + "|" + x.angajat_id);
          if (!manual) auto.push({ zona_id: x.zona_id, zi: x.zi, pauza: x.pauza, angajat_id: x.angajat_id });
          if (!mom.has(k)) mom.set(k, 1);
        };
        fixe.forEach((x) => noteaza(x, true));
        r1.out.forEach((x) => noteaza(x, false));
        if (!auto.length && ![...pastreaza].length) return r1;
        const fara = new Set(); cuIns.forEach((st) => st.forEach((t) => fara.add(t)));
        const r2 = genereazaNucleu(d, { extra: mom, auto, fara, pastreaza, pref: prefIns });
        return r2;
      }
  function genereazaNucleu(d, opt) {
        const nume = new Map(d.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const numeDe = (t) => nume.get(t) || "";
        const scutiti = new Set(d.scutiti.map((x) => x.angajat_id));
        const fixe = d.fixe || [];
        const extraMom = opt.extra || new Map(), pastreaza = opt.pastreaza || new Set();
        const dirDe = new Map((d.diriginti || []).map((x) => [x.clasa, x.angajat_id]));
        // Persoane cu prioritate la o zonă (de exemplu cei de la ateliere): ora lor contează oriunde în sediu.
        const prioZ = new Map();
        d.persoane.filter((p) => (p.tip === "prioritar" || p.tip === "doar_aici" || p.tip === "cu_insotitor" || p.tip === "insotitor") && !scutiti.has(p.angajat_id)).forEach((p) => (prioZ.get(p.zona_id) || prioZ.set(p.zona_id, new Set()).get(p.zona_id)).add(p.angajat_id));
        // „Doar aici”: persoana face serviciu numai în zona respectivă (cu prioritate). „Nu face aici”: persoana nu intră în zona respectivă.
        const doarAici = new Map(), exclusZ = new Map();
        d.persoane.filter((p) => p.tip === "doar_aici").forEach((p) => (doarAici.get(p.angajat_id) || doarAici.set(p.angajat_id, new Set()).get(p.angajat_id)).add(p.zona_id));
        d.persoane.filter((p) => p.tip === "exclus").forEach((p) => (exclusZ.get(p.zona_id) || exclusZ.set(p.zona_id, new Set()).get(p.zona_id)).add(p.angajat_id));
        // „Poate depăși 8 pauze”: persoana nu are limita superioară (de exemplu cei de la ateliere).
        const peste = new Set(d.persoane.filter((p) => p.tip === "peste_maxim").map((p) => p.angajat_id));
        const maxDe = (t) => (peste.has(t) ? 99 : MAX_PAUZE);
        const permis = (t, z) => !(exclusZ.get(z.id) && exclusZ.get(z.id).has(t)) && !(doarAici.has(t) && !doarAici.get(t).has(z.id));
        const zoneCl = new Map(d.zone.map((z) => [z.id, new Set()]));
        d.clase.forEach((x) => zoneCl.has(x.zona_id) && zoneCl.get(x.zona_id).add(x.clasa));
        const grup = (z) => z.sediu + "|" + z.grupa_corp;
        const classAt = new Map(), orePeClasa = new Map(), ore = new Map();
        d.orar.forEach((r) => {
          if (!classAt.has(r.angajat_id)) classAt.set(r.angajat_id, {});
          const m = classAt.get(r.angajat_id); (m[r.zi] || (m[r.zi] = new Map())).set(r.ora, r.clasa);
          ore.set(r.angajat_id, (ore.get(r.angajat_id) || 0) + 1);
          if (!orePeClasa.has(r.clasa)) orePeClasa.set(r.clasa, new Map());
          const c = orePeClasa.get(r.clasa); const v = c.get(r.angajat_id) || { n: 0, min: 99 }; v.n++; v.min = Math.min(v.min, r.ora); c.set(r.angajat_id, v);
        });
        const key = (t, zi, k) => t + "|" + zi + "|" + k;
        const cl = (t, zi, o) => { const m = classAt.get(t); return m && m[zi] ? m[zi].get(o) : undefined; };
        const claseGrup = new Map();
        d.zone.filter((z) => z.tip === "profesori").forEach((z) => { const g = grup(z); const s = claseGrup.get(g) || new Set(); zoneCl.get(z.id).forEach((c) => s.add(c)); claseGrup.set(g, s); });
        // Dacă profesorii și învățătorii au un singur corp (ca la Munteni), clasele învățătorilor aparțin aceleiași clădiri:
        // un profesor care predă la clasele mici din clădire este considerat prezent în clădire și face serviciu împreună cu ceilalți.
        const clasePrimare = (z) => { const s = new Set(); d.zone.filter((x) => x.tip === "invatatori" && x.sediu === z.sediu && x.corp === z.corp).forEach((x) => zoneCl.get(x.id).forEach((c) => s.add(c))); return s; };
        d.zone.filter((z) => z.tip === "invatatori" && claseGrup.has(grup(z))).forEach((z) => zoneCl.get(z.id).forEach((c) => claseGrup.get(grup(z)).add(c)));
        const claseSediu = new Map();
        d.zone.forEach((z) => { const s = claseSediu.get(z.sediu) || new Set(); zoneCl.get(z.id).forEach((c) => s.add(c)); claseSediu.set(z.sediu, s); });
        const claseDe = (z) => (z.tip === "fix" ? claseSediu.get(z.sediu) : claseGrup.get(grup(z)));
        const oreGrup = (t, g) => { let n = 0; claseGrup.get(g).forEach((c) => { const v = orePeClasa.get(c) && orePeClasa.get(c).get(t); if (v) n += v.n; }); return n; };
        // Afinitatea: ce parte din orele unui profesor (în zonele cu profesori) se află în clădirea respectivă.
        // Serviciul se dă cu prioritate celor care predau în principal acolo (Munteni, Spiru Haret etc.).
        const afinC = new Map();
        const afin = (t, g) => {
          const k = t + "|" + g; if (afinC.has(k)) return afinC.get(k);
          let tot = 0; claseGrup.forEach((_, gg) => (tot += oreGrup(t, gg)));
          const v = tot ? oreGrup(t, g) / tot : 0; afinC.set(k, v); return v;
        };
        // Ore ale persoanei la clasele chiar din zona respectivă (nu doar din corpul legat).
        const clZonaExt = (z) => { const s = new Set(zoneCl.get(z.id)); if (z.tip === "profesori") clasePrimare(z).forEach((c) => s.add(c)); return s; };
        const oreZona = (t, z) => { let n = 0; clZonaExt(z).forEach((c) => { const v = orePeClasa.get(c) && orePeClasa.get(c).get(t); if (v) n += v.n; }); return n; };
        const faraZona = (t, z) => (oreZona(t, z) ? 0 : 1);
        // Potrivirea unei persoane cu o zonă: bonus pentru cei cu prioritate, penalizare pentru ceilalți când zona are persoane prioritare.
        const pot = (t, z, wa, wz) => {
          const pr = prioZ.get(z.id);
          if (pr && pr.has(t)) return -25;
          return wa * (1 - afin(t, grup(z))) + wz * faraZona(t, z) + (pr && pr.size ? 14 * Math.min(1, pr.size * MAX_PAUZE / (25 * z.nr_supraveghetori)) : 0);
        };
        // Dirigintele unei clase din zonă are prioritate la zona clasei lui.
        const dirZona = (t, z) => { let da = 0; zoneCl.get(z.id).forEach((c) => { if (dirDe.get(c) === t) da = 1; }); return da; };
        // Cât de potrivită este o persoană la o pauză: 0 = are oră înainte și după în zonă, 3 = fereastră între ore în zonă.
        const tier = (t, s) => {
          const pr = prioZ.get(s.z.id), priT = !!(pr && pr.has(t));
          const cg = priT ? claseSediu.get(s.z.sediu) : claseDe(s.z), cz = clZonaExt(s.z), fix = s.z.tip === "fix" || priT;
          const a = cl(t, s.zi, s.k), b = cl(t, s.zi, s.k + 1), ia = !!(a && cg.has(a)), ib = !!(b && cg.has(b));
          if (ia && ib) return (fix || cz.has(a) || cz.has(b)) ? 0 : 1;
          if (ia || ib) return 2;
          if (!a && !b) {
            const m = classAt.get(t) && classAt.get(t)[s.zi]; let inainte = false, dupa = false;
            if (m) m.forEach((c, o) => { if (cg.has(c)) { if (o < s.k) inainte = true; if (o > s.k + 1) dupa = true; } });
            if (inainte && dupa) return 3;
          }
          return -1;
        };
        // Persoanele din grupul sălii de sport fac serviciu doar acolo.
        const poolZ = new Map(d.zone.filter((z) => z.tip === "fix").map((z) => [z.id, new Set(d.persoane.filter((p) => p.zona_id === z.id && p.tip === "pool").map((p) => p.angajat_id))]));
        const salaPool = new Set(); poolZ.forEach((st) => st.forEach((t) => salaPool.add(t)));
        // Învățătorii titulari ai claselor din zonele cu învățători.
        const invat = new Set();
        d.zone.filter((z) => z.tip === "invatatori").forEach((z) => zoneCl.get(z.id).forEach((c) => {
          const m = orePeClasa.get(c); if (!m) return; let best = null; m.forEach((v, t) => { if (!best || v.n > best.v.n) best = { t, v }; }); if (best) invat.add(best.t);
        }));
        // Titularii claselor din zona de învățători a clădirii fac serviciu pe zile, nu pe pauze, în aceeași clădire.
        const titInv = (z) => { const r = new Set(); d.zone.filter((x) => x.tip === "invatatori" && x.sediu === z.sediu && x.corp === z.corp).forEach((x) => zoneCl.get(x.id).forEach((c) => { const m = orePeClasa.get(c); if (!m) return; let best = null; m.forEach((v, t) => { if (!best || v.n > best.v.n) best = { t, v }; }); if (best) r.add(best.t); })); return r; };
        const titInvZ = new Map(d.zone.filter((z) => z.tip === "profesori").map((z) => [z.id, titInv(z)]));
        // Cerere de disponibilitate: cine ar putea fi pus la o căsuță, conform acelorași criterii ca la generare (nu scrie nimic).
        if (opt.cerere) {
          const { z, zi, k } = opt.cerere; const s0 = { z, zi, k };
          const incar = new Map(), ocup = new Set();
          fixe.filter((r) => r.pauza).forEach((r) => { incar.set(r.angajat_id, (incar.get(r.angajat_id) || 0) + 1); if (r.zi === zi && r.pauza === k) ocup.add(r.angajat_id); });
          const poolS = poolZ.get(z.id) || new Set(), tit = new Set();
          if (z.tip === "invatatori") zoneCl.get(z.id).forEach((c) => { const m = orePeClasa.get(c); if (!m) return; let best = null; m.forEach((v, t) => { if (!best || v.n > best.v.n) best = { t, v }; }); if (best) tit.add(best.t); });
          const ET = ["are ore în zonă înainte și după pauză", "are ore în clădire înainte și după pauză", "are oră în zonă înainte sau după pauză", "are fereastră între ore, în clădire"];
          const lista = [];
          d.angs.forEach((x) => {
            const t = x.id; if (!classAt.has(t) && !(z.tip === "invatatori" && tit.has(t))) return;
            let tr = -1, motiv = "", et = "";
            if (z.tip === "invatatori") { if (tit.has(t)) { tr = 0; et = "învățător al unei clase din zonă"; } else motiv = "nu este învățător la clasele zonei"; }
            else if (z.tip === "fix") { if (poolS.has(t)) { tr = 0; et = "face parte din grupul zonei"; } else motiv = "nu face parte din grupul zonei"; }
            else {
              tr = tier(t, s0); if (tr >= 0) et = ET[tr]; else motiv = "nu are ore potrivite în jurul acestei pauze";
              if (salaPool.has(t)) { tr = -1; motiv = "face serviciu doar la sala de sport"; }
              else if (titInvZ.get(z.id) && titInvZ.get(z.id).has(t)) { tr = -1; motiv = "este învățător în această clădire (face serviciu pe zile)"; }
            }
            if (exclusZ.get(z.id) && exclusZ.get(z.id).has(t)) { tr = -1; motiv = "nu face serviciu în această zonă"; }
            else if (doarAici.has(t) && !doarAici.get(t).has(z.id)) { tr = -1; motiv = "face serviciu doar în altă zonă"; }
            if (scutiti.has(t)) { tr = -1; motiv = "scutit de serviciu"; }
            lista.push({ t, nume: numeDe(t), tr, et, motiv, incar: incar.get(t) || 0, max: maxDe(t), ocupat: ocup.has(t), scutit: scutiti.has(t) });
          });
          return { cerere: lista };
        }
        // Locurile: câte unul pe pauză și pe supraveghetor, în zonele cu profesori și în zonele fixe.
        // O zonă cu profesori poate avea mai multe pauze pe zi („pauza_max”) și mai mulți supraveghetori între 12:00 și 14:00 („nr_dupa_amiaza”).
        const nrLa = (z, zi, k) => nrLaZona(d.zone, z, zi, k);
        const sloturi = [];
        d.zone.filter((z) => z.tip === "profesori" || z.tip === "fix").forEach((z) => { for (let zi = 1; zi <= 5; zi++) for (let k = 1; k <= pauzeZona(z); k++) { const ex = extraMom.get(z.id + "|" + zi + "|" + k) || 0; const nl = nrLa(z, zi, k); for (let i = 0; i < nl + (z.tip === "profesori" ? ex : 0); i++) sloturi.push({ z, zi, k, lay: i, cand: new Map(), who: null, locked: false, extra: i >= nl, pref: opt.pref && opt.pref.get(z.id) }); } });
        sloturi.forEach((s) => {
          const ids = s.z.tip === "fix" ? [...poolZ.get(s.z.id)].filter((t) => classAt.has(t)) : [...new Set([...classAt.keys()].filter((t) => !scutiti.has(t) && !salaPool.has(t) && oreGrup(t, grup(s.z)) > 0).concat([...(prioZ.get(s.z.id) || [])].filter((t) => classAt.has(t) && !salaPool.has(t))))].filter((t) => permis(t, s.z) && !(titInvZ.has(s.z.id) && titInvZ.get(s.z.id).has(t)));
          ids.forEach((t) => { const tr = tier(t, s); if (tr >= 0 && !(opt.fara && opt.fara.has(t) && !pastreaza.has(s.z.id + "|" + s.zi + "|" + s.k + "|" + t))) s.cand.set(t, tr); });
          s.candArr = [...s.cand.keys()];
        });
        const slotsOf = new Map();
        sloturi.filter((s) => s.z.tip === "profesori").forEach((s) => s.cand.forEach((tr, t) => (slotsOf.get(t) || slotsOf.set(t, []).get(t)).push(s)));
        const elig = [...slotsOf.keys()];
        // Starea curentă
        const load = new Map(), dayL = new Map(), at = new Map(), mine = new Map(), blk = new Set();
        const inc = (m, k, v = 1) => m.set(k, (m.get(k) || 0) + v);
        const incarcare = (t) => load.get(t) || 0;
        const ziL = (t, zi) => dayL.get(t + "|" + zi) || 0;
        const ocupat = (t, zi, k) => at.has(key(t, zi, k)) || blk.has(key(t, zi, k));
        const put = (s, t) => { s.who = t; at.set(key(t, s.zi, s.k), s); inc(load, t); inc(dayL, t + "|" + s.zi); (mine.get(t) || mine.set(t, new Set()).get(t)).add(s); };
        const take = (s) => { const t = s.who; s.who = null; at.delete(key(t, s.zi, s.k)); inc(load, t, -1); inc(dayL, t + "|" + s.zi, -1); mine.get(t).delete(s); return t; };
        // Căsuțele modificate manual rămân cum sunt.
        fixe.filter((r) => r.pauza).forEach((r) => {
          if (ocupat(r.angajat_id, r.zi, r.pauza)) return;
          const s = sloturi.find((x) => x.z.id === r.zona_id && x.zi === r.zi && x.k === r.pauza && !x.who);
          if (s) { s.locked = true; put(s, r.angajat_id); } else blk.add(key(r.angajat_id, r.zi, r.pauza));
        });
        (opt.auto || []).forEach((r) => {
          if (ocupat(r.angajat_id, r.zi, r.pauza)) return;
          const s = sloturi.find((x) => x.z.id === r.zona_id && x.zi === r.zi && x.k === r.pauza && !x.who);
          if (s) { s.locked = true; s.auto = true; put(s, r.angajat_id); }
        });
        // 1) Sala de sport (zone fixe): zi întreagă cu o persoană, altfel pe intervalele 8–11 și 11–14, altfel pe pauze.
        const ultimaZi = new Map();
        d.zone.filter((z) => z.tip === "fix").forEach((z) => {
          const pool = [...poolZ.get(z.id)];
          for (let zi = 1; zi <= 5; zi++) for (let lay = 0; lay < z.nr_supraveghetori; lay++) {
            const sl = [0].concat([1, 2, 3, 4, 5].map((k) => sloturi.find((s) => s.z.id === z.id && s.zi === zi && s.k === k && s.lay === lay)));
            const alege = (K) => pool.filter((t) => K.every((k) => sl[k].cand.has(t) && !ocupat(t, zi, k)))
              .sort((p, q) => incarcare(p) - incarcare(q) || (ultimaZi.get(p) || 0) - (ultimaZi.get(q) || 0) || numeDe(p).localeCompare(numeDe(q), "ro"))[0];
            const da = (K, t) => { K.forEach((k) => put(sl[k], t)); ultimaZi.set(t, zi); };
            const libere = [1, 2, 3, 4, 5].filter((k) => !sl[k].who);
            if (!libere.length) continue;
            const toata = alege(libere);
            if (toata) { da(libere, toata); continue; }
            [[1, 2, 3], [4, 5]].forEach((I) => {
              const K = I.filter((k) => !sl[k].who); if (!K.length) return;
              const t = alege(K);
              if (t) return da(K, t);
              K.forEach((k) => { const u = alege([k]); if (u) da([k], u); });
            });
          }
          // Echilibrare: persoanele din grupul sălii ajung la același număr de pauze (diferență de cel mult 1, adică egal când totalul e par).
          // Se mută o pauză de la cel cu mai multe la cel cu mai puține, doar unde cel din urmă poate, de preferat lângă pauzele lui.
          const slSala = sloturi.filter((s) => s.z.id === z.id);
          for (let it = 0; it < 200 && pool.length > 1; it++) {
            const ord = pool.slice().sort((p, q) => incarcare(q) - incarcare(p) || numeDe(p).localeCompare(numeDe(q), "ro"));
            const mult = ord[0], putin = ord[ord.length - 1];
            if (incarcare(mult) - incarcare(putin) <= 1) break;
            let best = null, bs = -1e9;
            slSala.filter((s) => s.who === mult && !s.locked && s.cand.has(putin) && !ocupat(putin, s.zi, s.k)).forEach((s) => {
              const vecin = (k) => { const x = slSala.find((y) => y.zi === s.zi && y.k === k && y.lay === s.lay); return x && x.who; };
              let sc = 0;
              if (vecin(s.k - 1) === putin || vecin(s.k + 1) === putin) sc += 10;
              if (vecin(s.k - 1) !== mult || vecin(s.k + 1) !== mult) sc += 5;
              if (sc > bs) { bs = sc; best = s; }
            });
            if (!best) break;
            take(best); put(best, putin);
          }
        });
        // 2) Zone cu profesori: ținte proporționale cu orele, între 4 și 8 pauze.
        const profSloturi = sloturi.filter((s) => s.z.tip === "profesori");
        const tinta = new Map();
        {
          const w = (t) => Math.max(1, ore.get(t) || 1);
          // Mai multe persoane „doar aici” într-o singură zonă își împart zona în mod egal (cel mult MAX_PAUZE fiecare); cele trecute în mai multe zone (de exemplu Corp A și Corp B) sunt doar limitate la ele, cu încărcare proporțională cu orele.
          const egale = new Map();
          d.zone.filter((z) => z.tip === "profesori").forEach((z) => {
            const g = elig.filter((t) => doarAici.has(t) && doarAici.get(t).size === 1 && doarAici.get(t).has(z.id)); if (g.length < 2) return;
            const v = Math.min(MAX_PAUZE, 5 * 5 * z.nr_supraveghetori / g.length); g.forEach((t) => egale.set(t, v));
          });
          // Persoanele cu prioritate la o zonă care pot depăși 8 pauze acoperă zona împreună: locurile rămase se împart egal între ele
          // (cele cu loc însoțit deja stabilit își păstrează locurile).
          d.zone.filter((z) => z.tip === "profesori").forEach((z) => {
            const pr = prioZ.get(z.id); if (!pr) return;
            const g = elig.filter((t) => peste.has(t) && pr.has(t) && !egale.has(t));
            const fixate = g.filter((t) => opt.fara && opt.fara.has(t)), mobile = g.filter((t) => !fixate.includes(t));
            if (mobile.length < 2) return;
            fixate.forEach((t) => egale.set(t, incarcare(t)));
            const libereZ = profSloturi.filter((s) => s.z.id === z.id && !s.locked).length;
            mobile.forEach((t) => egale.set(t, libereZ / mobile.length));
          });
          let libere = elig.filter((t) => !egale.has(t)), ramas = profSloturi.length - [...egale.values()].reduce((a, v) => a + v, 0);
          while (libere.length) {
            const sw = libere.reduce((a, t) => a + w(t), 0), v = new Map(libere.map((t) => [t, ramas * w(t) / sw]));
            const jos = libere.filter((t) => v.get(t) < MIN_PAUZE), sus = libere.filter((t) => v.get(t) > maxDe(t));
            if (!jos.length && !sus.length) { libere.forEach((t) => tinta.set(t, v.get(t))); break; }
            const fixT = jos.length ? jos : sus, val = jos.length ? MIN_PAUZE : MAX_PAUZE;
            fixT.forEach((t) => { tinta.set(t, val); ramas -= val; });
            libere = libere.filter((t) => !fixT.includes(t));
          }
          egale.forEach((v, t) => tinta.set(t, v));
          elig.forEach((t) => { const pos = new Set(slotsOf.get(t).map((s) => s.zi + "|" + s.k)).size; if (tinta.get(t) > pos) tinta.set(t, pos); });
        }
        const tintaDe = (t) => tinta.has(t) ? tinta.get(t) : MIN_PAUZE + 1;
        // Prima umplere (locurile cu cei mai puțini candidați întâi), apoi îmbunătățire prin căutare.
        const umple = (s) => {
          let best = null, bs = 1e9;
          s.cand.forEach((tr, t) => {
            if (ocupat(t, s.zi, s.k) || ziL(t, s.zi) >= PLAFON_ZI || incarcare(t) >= maxDe(t)) return;
            const sc = tr * 3 + 10 * incarcare(t) / Math.max(1, tintaDe(t)) + pot(t, s.z, 20, 14) - 10 * dirZona(t, s.z) + (s.extra && s.pref && !s.pref.has(t) ? PREF_INS : 0);
            if (sc < bs || (sc === bs && numeDe(t).localeCompare(numeDe(best), "ro") < 0)) { bs = sc; best = t; }
          });
          if (best) { put(s, best); return true; }
          return false;
        };
        const umple2 = (s) => {
          for (const x of s.candArr) {
            const s2 = at.get(key(x, s.zi, s.k)); if (!s2 || s2.locked || s2.z.tip !== "profesori") continue;
            for (const y of s2.candArr) {
              if (y === x || ocupat(y, s.zi, s.k) || ziL(y, s.zi) >= PLAFON_ZI || incarcare(y) >= maxDe(y)) continue;
              take(s2); put(s, x); put(s2, y); return true;
            }
          }
          return false;
        };
        const completeaza = () => profSloturi.filter((s) => !s.who).forEach((s) => { if (!umple(s)) umple2(s); });
        profSloturi.slice().sort((p, q) => p.cand.size - q.cand.size).forEach((s) => { if (!s.who) umple(s); });
        completeaza();
        // Costul unei persoane: abaterea de la țintă, blocuri scurte, zile multe, potrivire slabă la pauze.
        const TC = [0, 0.5, 1.5, 3], RUN = [0, 6, 1, 0, 50], AFIN = 18, FZONA = 14, DIRB = 10;
        const cost = (t) => {
          const L = mine.get(t), n = L ? L.size : 0, T = tintaDe(t);
          let c = 6 * (n - T) * (n - T);
          if (n < MIN_PAUZE) c += 150 * (MIN_PAUZE - n);
          if (n > maxDe(t)) c += 1000 * (n - maxDe(t));
          if (!n) return c;
          const zile = new Map(); L.forEach((s) => (zile.get(s.zi) || zile.set(s.zi, []).get(s.zi)).push(s));
          zile.forEach((arr) => {
            arr.sort((a, b) => a.k - b.k);
            let blocuri = 0, len = 0, prev = null;
            arr.forEach((s) => {
              const tr = s.cand.get(t); c += TC[tr === undefined ? 3 : tr] + pot(t, s.z, AFIN, FZONA) - DIRB * dirZona(t, s.z) + (s.extra && s.pref && !s.pref.has(t) ? PREF_INS : 0);
              if (prev && s.k === prev.k + 1) { len++; if (s.z.id !== prev.z.id) c += grup(s.z) === grup(prev.z) ? 1 : 4; }
              else { if (prev) c += RUN[Math.min(len, 4)]; blocuri++; len = 1; }
              prev = s;
            });
            c += RUN[Math.min(len, 4)] + 3 * (blocuri - 1) + 1.5;
          });
          return c;
        };
        let seed = 20260101;
        const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        const mobile = profSloturi.filter((s) => !s.locked && s.candArr.length);
        const cur = new Map(elig.map((t) => [t, cost(t)]));
        const costP = (t) => (cur.has(t) ? cur.get(t) : cost(t));
        let total = 0; elig.forEach((t) => (total += cur.get(t))); total += 500 * profSloturi.filter((s) => !s.who).length;
        const muta = (lista) => { lista.forEach(([s]) => { if (s.who) take(s); }); lista.forEach(([s, w]) => { if (w) put(s, w); }); };
        let bestTotal = total, bestState = mobile.map((s) => s.who);
        const ITER = mobile.length ? 70000 : 0;
        for (let it = 0; it < ITER; it++) {
          const Temp = 4 * Math.pow(0.1 / 4, it / ITER);
          const s = mobile[(rnd() * mobile.length) | 0], p = s.who;
          const x = s.candArr[(rnd() * s.candArr.length) | 0]; if (x === p) continue;
          let lista = null, rev = null, afectati = null;
          const r = rnd();
          if (r < 0.7) {
            const s2 = at.get(key(x, s.zi, s.k));
            if (!s2) {
              if (blk.has(key(x, s.zi, s.k)) || incarcare(x) >= maxDe(x) || ziL(x, s.zi) >= PLAFON_ZI) continue;
              lista = [[s, x]]; rev = [[s, p]]; afectati = p ? [p, x] : [x];
            } else {
              if (s2.locked || s2.z.tip !== "profesori" || !p || !s2.cand.has(p)) continue;
              lista = [[s, x], [s2, p]]; rev = [[s, p], [s2, x]]; afectati = [p, x];
            }
          } else {
            const s2 = mobile[(rnd() * mobile.length) | 0], q = s2.who;
            if (s2 === s || !p || !q || p === q || !s2.cand.has(p) || !s.cand.has(q)) continue;
            const mismoMoment = s2.zi === s.zi && s2.k === s.k;
            if (!mismoMoment && (ocupat(p, s2.zi, s2.k) || ocupat(q, s.zi, s.k))) continue;
            const dp = ziL(p, s2.zi) + 1 - (s2.zi === s.zi ? 1 : 0), dq = ziL(q, s.zi) + 1 - (s2.zi === s.zi ? 1 : 0);
            if (dp > PLAFON_ZI || dq > PLAFON_ZI) continue;
            lista = [[s, q], [s2, p]]; rev = [[s, p], [s2, q]]; afectati = [p, q];
          }
          const inainte = afectati.reduce((a, t) => a + costP(t), 0);
          muta(lista);
          const noi = afectati.map((t) => cost(t));
          const dupa = noi.reduce((a, v) => a + v, 0);
          const delta = dupa - inainte - (p ? 0 : 500);
          if (delta <= 0 || rnd() < Math.exp(-delta / Temp)) {
            afectati.forEach((t, i) => { if (cur.has(t)) cur.set(t, noi[i]); });
            total += delta;
            if (total < bestTotal - 1e-9) { bestTotal = total; bestState = mobile.map((m) => m.who); }
          } else muta(rev);
        }
        if (ITER) {
          const dorit = mobile.map((m, i) => [m, bestState[i]]);
          muta(dorit);
        }
        completeaza();
        // Echilibrare finală: cine are mai puține pauze decât ținta ia pauze de la cei care au mult peste țintă, doar unde îi poate înlocui
        // (are ore potrivite la acea pauză, nu are alt serviciu atunci, nu depășește limita lui). Se alege schimbul cel mai ieftin.
        {
          const dev = (t) => incarcare(t) - tintaDe(t);
          for (let it = 0; it < 400; it++) {
            const jos = elig.filter((t) => incarcare(t) < maxDe(t) && dev(t) < -0.4).sort((p, q) => dev(p) - dev(q));
            if (!jos.length) break;
            let best = null;
            jos.forEach((pe) => {
              profSloturi.forEach((sl) => {
                const q = sl.who; if (!q || q === pe || sl.locked || !sl.cand.has(pe)) return;
                if (incarcare(q) <= MIN_PAUZE) return;
                if (!(dev(q) >= 0.4 && dev(q) - dev(pe) >= 1.5) && incarcare(q) - incarcare(pe) < 3) return;
                if (ocupat(pe, sl.zi, sl.k) || ziL(pe, sl.zi) >= PLAFON_ZI) return;
                const inainte = cost(pe) + cost(q);
                take(sl); put(sl, pe);
                const delta = cost(pe) + cost(q) - inainte;
                take(sl); put(sl, q);
                const scor = delta - 25 * (dev(q) - dev(pe)) - 10 * (incarcare(q) - incarcare(pe));
                if (!best || scor < best.scor) best = { sl, pe, q, delta, scor };
              });
            });
            if (!best || best.delta > 70) break;
            take(best.sl); put(best.sl, best.pe);
          }
        }
        // 3) Rezultatul pe pauze și locurile rămase goale (doar pe pauza respectivă).
        const out = [], lipsa = [];
        const dist = (t, zi, k, cg) => {
          const a = cl(t, zi, k), b = cl(t, zi, k + 1);
          if ((a && !cg.has(a)) || (b && !cg.has(b))) return Infinity;
          const m = classAt.get(t) && classAt.get(t)[zi]; if (!m) return Infinity;
          let best = Infinity; m.forEach((c, o) => { if (cg.has(c)) best = Math.min(best, o <= k ? k - o : o - (k + 1)); });
          return best;
        };
        const sugestii = (s) => {
          const cg = claseDe(s.z), pl = poolZ.get(s.z.id);
          if (s.z.tip === "fix") return [...pl].filter((t) => classAt.has(t) && !ocupat(t, s.zi, s.k));
          return [...classAt.keys()].filter((t) => !scutiti.has(t) && !invat.has(t) && !ocupat(t, s.zi, s.k) && (s.z.tip === "fix" || !salaPool.has(t)))
            .map((t) => ({ t, dd: dist(t, s.zi, s.k, cg) })).filter((x) => x.dd < Infinity)
            .sort((p, q) => (pl && pl.has(q.t) ? 1 : 0) - (pl && pl.has(p.t) ? 1 : 0) || p.dd - q.dd || incarcare(p.t) - incarcare(q.t) || numeDe(p.t).localeCompare(numeDe(q.t), "ro"))
            .slice(0, 6).map((x) => x.t);
        };
        sloturi.sort((p, q) => p.z.id.localeCompare(q.z.id) || p.zi - q.zi || p.k - q.k);
        sloturi.forEach((s) => {
          if (s.who) { if (!s.locked || s.auto) out.push({ zona_id: s.z.id, zi: s.zi, pauza: s.k, schimb: null, angajat_id: s.who, nota: null }); }
          else lipsa.push({ z: s.z, zi: s.zi, k: s.k, schimb: null, sugestii: sugestii(s) });
        });
        const sub = elig.filter((t) => incarcare(t) < MIN_PAUZE).map((t) => ({ t, n: incarcare(t), posibile: new Set(slotsOf.get(t).map((s) => s.zi + "|" + s.k)).size }))
          .sort((p, q) => p.n - q.n || numeDe(p.t).localeCompare(numeDe(q.t), "ro"));
        const deasupra = elig.filter((t) => incarcare(t) > maxDe(t)).map((t) => ({ t, n: incarcare(t) })).sort((p, q) => q.n - p.n);
        const capac = [];
        SEDII_SERV.forEach((sd) => {
          const sl = profSloturi.filter((s) => s.z.sediu === sd); if (!sl.length) return;
          const ps = new Set(); sl.forEach((s) => s.cand.forEach((tr, t) => { if (afin(t, grup(s.z)) >= 0.5) ps.add(t); }));
          capac.push({ sediu: sd, locuri: sl.length, persoane: ps.size });
        });
        // 4) Zone cu învățători: pe zile întregi, din învățătorii claselor zonei, pe schimburi.
        const zileInv = new Map();
        d.zone.filter((z) => z.tip === "invatatori").forEach((z) => {
          const poolD = new Map(), poolA = new Map();
          zoneCl.get(z.id).forEach((c) => {
            const m = orePeClasa.get(c); if (!m) return;
            let best = null; m.forEach((v, t) => { if (!best || v.n > best.v.n) best = { t, v }; });
            if (!best || scutiti.has(best.t)) return;
            (best.v.min <= 3 ? poolD : poolA).set(best.t, null);
          });
          d.persoane.filter((p) => p.zona_id === z.id && p.tip === "rotatie_dimineata" && !scutiti.has(p.angajat_id)).forEach((p) => poolD.set(p.angajat_id, null));
          const ziFixa = d.persoane.filter((p) => p.zona_id === z.id && p.tip === "zi_fixa" && p.zi && !scutiti.has(p.angajat_id));
          [["dimineata", poolD, z.nr_supraveghetori], ["dupa_amiaza", poolA, z.nr_dupa_amiaza]].forEach(([schimb, pool, nr]) => {
            const ids = [...pool.keys()]; const cnt = new Map(ids.map((t) => [t, 0])), ultima = new Map(ids.map((t) => [t, 0]));
            const perechi = new Map(); const pk = (a, b) => (a < b ? a + "|" + b : b + "|" + a);
            const zileOk = zileZona(z);
            for (let zi = 1; zi <= 5; zi++) {
              // Zilele alese se referă la învățătorii de dimineață; cel de după-amiază face serviciu în toate zilele.
              if (schimb === "dimineata" && !zileOk.has(zi)) continue;
              const manual = fixe.filter((r) => r.zona_id === z.id && r.zi === zi && r.schimb === schimb);
              manual.forEach((r) => { if (cnt.has(r.angajat_id)) { cnt.set(r.angajat_id, cnt.get(r.angajat_id) + 1); ultima.set(r.angajat_id, zi); } inc(zileInv, r.angajat_id); });
              const luati = new Set(manual.map((r) => r.angajat_id));
              // Persoane stabilite pe o anumită zi (de exemplu educatoarea vinerea): iau un loc în ziua respectivă, dimineața.
              const zf = schimb === "dimineata" ? ziFixa.filter((p) => p.zi === zi && !luati.has(p.angajat_id)) : [];
              zf.forEach((p) => { out.push({ zona_id: z.id, zi, pauza: null, schimb, angajat_id: p.angajat_id, nota: null }); luati.add(p.angajat_id); inc(zileInv, p.angajat_id); if (cnt.has(p.angajat_id)) { cnt.set(p.angajat_id, cnt.get(p.angajat_id) + 1); ultima.set(p.angajat_id, zi); } });
              const alesi = [...luati];
              // Rotație egală: întâi cei cu cele mai puține zile, apoi cei care au stat de mult; perechile se schimbă de la o zi la alta.
              for (let i = 0; i < nr - manual.length - zf.length; i++) {
                const t = ids.filter((x) => !luati.has(x)).sort((p, q) => cnt.get(p) - cnt.get(q) || alesi.reduce((a, b) => a + (perechi.get(pk(p, b)) || 0), 0) - alesi.reduce((a, b) => a + (perechi.get(pk(q, b)) || 0), 0) || ultima.get(p) - ultima.get(q) || numeDe(p).localeCompare(numeDe(q), "ro"))[0];
                if (!t) { lipsa.push({ z, zi, k: null, schimb, sugestii: [] }); continue; }
                out.push({ zona_id: z.id, zi, pauza: null, schimb, angajat_id: t, nota: pool.get(t) });
                alesi.forEach((b) => perechi.set(pk(t, b), (perechi.get(pk(t, b)) || 0) + 1));
                alesi.push(t); luati.add(t);
                cnt.set(t, cnt.get(t) + 1); ultima.set(t, zi); inc(zileInv, t);
              }
            }
          });
        });
        return { out, lipsa, load, zileInv, nume, sub, deasupra, capac, tinta, minim: MIN_PAUZE, maxim: MAX_PAUZE };
      }
  function formPersoane(c, z) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Persoane stabilite · " + z.corp + (z.denumire !== z.corp ? " · " + z.denumire : "")));
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const optiuni = (sel, gol) => { sel.add(new Option(gol, "")); c.angs.forEach((x) => sel.add(new Option(x.etichetaCod || x.eticheta || x.nume, x.id))); };
        const salveaza = async (rows, mesaj) => {
          const { error } = await db.from("serviciu_persoane").insert(rows);
          if (error) return mesajServ(error.code === "23505" ? "Persoana este deja trecută." : "Nu am putut salva.");
          mesajServ(mesaj, true); desenezServiciu();
        };
        if (z.tip === "fix" || z.tip === "profesori") {
          const tipP = z.tip === "fix" ? "pool" : "prioritar";
          box.appendChild(el("p", "who", z.tip === "fix"
            ? "Adaugă persoanele care pot face serviciu aici (de exemplu profesorii de educație fizică). Platforma le pune pe pauze, în funcție de orarul lor: la fiecare pauză este de serviciu cineva care are oră în acel moment."
            : "Adaugă persoanele care fac serviciu aici cu prioritate, chiar dacă orarul nu le arată la clasele zonei (de exemplu cei de la ateliere). Platforma le pune primii, pe pauzele din apropierea orelor lor; ceilalți profesori sunt folosiți doar când este nevoie. Poți alege și „Doar în această zonă” (persoana nu face serviciu în altă parte, iar mai multe astfel de persoane își împart zona egal) sau „Nu face serviciu în această zonă”."));
          const ETICHETE = { peste_maxim: "Poate depăși 8 pauze", prioritar: "Cu prioritate", cu_insotitor: "Cu prioritate, cu încă un profesor alături", insotitor: "Cu prioritate, profesor în plus alături de ceilalți", doar_aici: "Doar aici", exclus: "Nu face aici" };
          const existente = c.persoane.filter((p) => p.zona_id === z.id && (z.tip === "fix" ? p.tip === tipP : p.tip in ETICHETE));
          if (!existente.length) box.appendChild(el("p", "who", "Nu ai adăugat încă nicio persoană."));
          existente.forEach((p) => {
            const r = el("div", "ang-rand citire"); r.appendChild(el("div", "ang-nume", (nume.get(p.angajat_id) || "Angajat necunoscut") + (z.tip !== "fix" ? " · " + ETICHETE[p.tip] : "")));
            const d = el("button", "mic secondary", "Scoate"); d.type = "button";
            d.addEventListener("click", async () => { const { error } = await db.from("serviciu_persoane").delete().eq("id", p.id); if (error) return mesajServ("Nu am putut scoate."); mesajServ("Persoana a fost scoasă.", true); desenezServiciu(); });
            r.appendChild(el("div", "ctl")).appendChild(d); box.appendChild(r);
          });
          box.appendChild(el("label", "", "Adaugă persoana"));
          const s = document.createElement("select"); optiuni(s, "Alege…"); box.appendChild(s);
          let selTip = null;
          if (z.tip === "profesori") {
            box.appendChild(el("label", "", "Cum face serviciu aici"));
            selTip = document.createElement("select");
            selTip.add(new Option("Cu prioritate la această zonă (poate face și în altă parte)", "prioritar"));
            {
              selTip.add(new Option("Cu prioritate; la pauzele lui mai vine încă un profesor alături", "cu_insotitor"));
              selTip.add(new Option("Cu prioritate; vine ca profesor în plus alături de cei cu „încă un profesor alături”", "insotitor"));
              selTip.add(new Option("Poate depăși 8 pauze (nu are limita de 8 pauze pe săptămână)", "peste_maxim"));
            }
            selTip.add(new Option("Doar în această zonă (cu prioritate; mai multe persoane trecute doar în această zonă își împart zona egal)", "doar_aici"));
            selTip.add(new Option("Nu face serviciu în această zonă", "exclus"));
            box.appendChild(selTip);
          }
          const ctl = el("div", "ctl"); const ok = el("button", "", "Adaugă"); ok.type = "button"; const nu = el("button", "secondary", "Închide"); nu.type = "button";
          ctl.append(ok, nu); box.appendChild(ctl); nu.addEventListener("click", () => zona.replaceChildren());
          ok.addEventListener("click", () => { if (!s.value) return mesajServ("Alege persoana."); ok.disabled = true; salveaza([{ an_id: c.a.id, zona_id: z.id, angajat_id: s.value, tip: selTip ? selTip.value : tipP }], "Persoana a fost adăugată."); });
        } else {
          box.appendChild(el("p", "who", "Învățătorii claselor zonei intră automat în rotație, pe schimbul lor. Aici adaugi alte persoane care fac serviciu dimineața (de exemplu educatoarea): în rotație sau într-o anumită zi a săptămânii, cu ora până la care stau."));
          const existente = c.persoane.filter((p) => p.zona_id === z.id && (p.tip === "rotatie_dimineata" || p.tip === "zi_fixa"));
          existente.forEach((p) => {
            const r = el("div", "ang-rand citire"); r.appendChild(el("div", "ang-nume", (nume.get(p.angajat_id) || "Angajat necunoscut") + (p.zi ? " · " + ZILE_SC[p.zi].toLowerCase() : " · în rotație") + (p.pana_la ? " · până la " + p.pana_la : "")));
            const d = el("button", "mic secondary", "Scoate"); d.type = "button";
            d.addEventListener("click", async () => { const { error } = await db.from("serviciu_persoane").delete().eq("id", p.id); if (error) return mesajServ("Nu am putut scoate."); mesajServ("Persoana a fost scoasă.", true); desenezServiciu(); });
            r.appendChild(el("div", "ctl")).appendChild(d); box.appendChild(r);
          });
          box.appendChild(el("label", "", "Adaugă persoana"));
          const s = document.createElement("select"); optiuni(s, "Alege…"); box.appendChild(s);
          box.appendChild(el("label", "", "În ce zi"));
          const selZi = document.createElement("select"); selZi.add(new Option("În rotație, în toate zilele", ""));
          [1, 2, 3, 4, 5].forEach((n) => selZi.add(new Option("Doar " + ZILE_SC[n].toLowerCase(), String(n)))); box.appendChild(selZi);
          box.appendChild(el("label", "", "Stă de serviciu până la ora (opțional)"));
          const ora = document.createElement("select"); ora.add(new Option("Toată dimineața", ""));
          ["09:00", "10:00", "11:00", "12:00", "13:00"].forEach((h) => ora.add(new Option(h, h))); box.appendChild(ora);
          const ctl = el("div", "ctl"); const ok = el("button", "", "Adaugă"); ok.type = "button"; const nu = el("button", "secondary", "Închide"); nu.type = "button";
          ctl.append(ok, nu); box.appendChild(ctl); nu.addEventListener("click", () => zona.replaceChildren());
          ok.addEventListener("click", () => { if (!s.value) return mesajServ("Alege persoana."); ok.disabled = true; salveaza([{ an_id: c.a.id, zona_id: z.id, angajat_id: s.value, tip: selZi.value ? "zi_fixa" : "rotatie_dimineata", zi: selZi.value ? parseInt(selZi.value, 10) : null, pana_la: ora.value || null }], "Persoana a fost adăugată."); });
        }
        box.scrollIntoView({ block: "nearest" });
      }
  function celulaGrafic(c, z, zi, pauza, schimb) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const rows = c.grafic.filter((g) => g.zona_id === z.id && g.zi === zi && (g.pauza || null) === pauza && (g.schimb || null) === schimb);
        return { rows, nume };
      }
  const ORA0 = 8 * 60;
  const hhmm = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
  const intervalPauza = (k) => { const a = ORA0 + (k - 1) * 60 + 50; return [a, a + 10]; };
  const textPauza = (k) => { const [a, b] = intervalPauza(k); return hhmm(a) + "–" + hhmm(b); };
  const INTERVAL_SCHIMB = { dimineata: "8:00–12:00", dupa_amiaza: "12:00–16:00" };
  const hueDe = (id) => { let h = 7; String(id).split("").forEach((ch) => { h = (h * 31 + ch.charCodeAt(0)) % 360; }); return h; };
  const etZonaScurt = (z) => (z.sediu !== "Centru" && z.corp !== z.sediu ? z.sediu + " · " : "") + z.corp + (z.denumire !== z.corp ? " · " + z.denumire : "");
  const corpInchise = new Set();
  let filtruSediuServ = "", cautaServ = "";
  function pauzaUrmatoare() {
        const d = new Date(), zi = d.getDay(); if (zi < 1 || zi > 5) return null;
        const m = d.getHours() * 60 + d.getMinutes();
        for (let k = 1; k <= 8; k++) { const [a, b] = intervalPauza(k); if (m <= b) return { zi, k, acum: m >= a }; }
        return null;
      }
  function ordCelula(rows, lastPos, nume) {
        const n = rows.length, out = new Array(n).fill(null), rest = [];
        rows.forEach((r) => { const p = lastPos.get(r.angajat_id); if (p !== undefined && p < n && !out[p]) out[p] = r; else rest.push(r); });
        rest.sort((a, b) => (nume.get(a.angajat_id) || "").localeCompare(nume.get(b.angajat_id) || "", "ro"));
        for (let i = 0; i < n; i++) if (!out[i]) out[i] = rest.shift();
        out.forEach((r, i) => lastPos.set(r.angajat_id, i));
        return out;
      }
  function evidentiaza(pred) {
        const rad = $("serviciu-lista"); rad.classList.toggle("gr-dim", !!pred);
        rad.querySelectorAll(".pers").forEach((p) => p.classList.toggle("ev", !!pred && pred(p.dataset.id, p.dataset.nume)));
      }
  const reaplicaCautare = () => { const q = normServ(cautaServ.trim()); evidentiaza(q ? (id, n) => normServ(n).includes(q) : null); };
  const normServ = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function chipPersoana(c, r, nume, interactiv) {
        const n = nume.get(r.angajat_id) || "?";
        const s = el("span", "pers", n + (r.nota ? " (" + r.nota + ")" : "")); s.dataset.id = r.angajat_id; s.dataset.nume = n; s.style.setProperty("--h", String(hueDe(r.angajat_id)));
        if (interactiv) {
          s.tabIndex = 0; s.title = "Apasă ca să vezi serviciul acestei persoane";
          s.addEventListener("click", (ev) => { ev.stopPropagation(); arataPersoana(c, r.angajat_id); });
          s.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.stopPropagation(); arataPersoana(c, r.angajat_id); } });
          s.addEventListener("mouseenter", () => evidentiaza((id) => id === r.angajat_id));
          s.addEventListener("mouseleave", reaplicaCautare);
        }
        return s;
      }
  function intervalSchimbZ(zone, z, schimb) {
        const pr = z.tip === "invatatori" ? perecheCorp(zone, z) : null;
        if (pr && schimb === "dupa_amiaza") return hhmm(intervalPauza(PAUZA_INV_DUPA)[0]) + "–" + hhmm(intervalPauza(finInvDupa(z))[1]);
        return INTERVAL_SCHIMB[schimb || "dimineata"];
      }
  function unitatiCorp(toate, zone) {
        const u = [];
        zone.forEach((z) => {
          const pr = perecheCorp(toate, z);
          if (z.tip === "invatatori" && pr && zone.includes(pr.prof)) return;
          u.push({ z, inv: z.tip === "profesori" && pr && zone.includes(pr.inv) ? pr.inv : null });
        });
        return u;
      }
  function tabelZona(c, z, nume, interactiv, inv) {
        const w = el("div", "gr-w"); const t = document.createElement("table"); t.className = "gr-t"; w.appendChild(t);
        const nrK = inv ? Math.max(pauzeZona(z), finInvDupa(inv)) : pauzeZona(z);
        const cap = z.tip === "invatatori"
          ? [["Dimineața", INTERVAL_SCHIMB.dimineata, null, "dimineata"], ["După-amiaza", INTERVAL_SCHIMB.dupa_amiaza, null, "dupa_amiaza"]]
          : Array.from({ length: nrK }, (_, i) => i + 1).map((k) => ["Pauza " + PAUZE_ET[k], textPauza(k), k, null]);
        const ur = interactiv ? pauzaUrmatoare() : null, azi = new Date().getDay();
        const thead = document.createElement("thead"); const tr0 = document.createElement("tr"); tr0.appendChild(document.createElement("th"));
        cap.forEach((x) => {
          const th = document.createElement("th"); th.appendChild(document.createTextNode(x[0])); th.appendChild(el("small", "", x[1])); tr0.appendChild(th);
          if (interactiv && x[2]) { th.classList.add("clk"); th.tabIndex = 0; th.title = "Apasă ca să vezi toată școala la pauza " + PAUZE_ET[x[2]]; th.addEventListener("click", () => arataPauzaScoala(c, x[2])); th.addEventListener("keydown", (ev) => { if (ev.key === "Enter") arataPauzaScoala(c, x[2]); }); }
        });
        thead.appendChild(tr0); t.appendChild(thead);
        const tb = document.createElement("tbody");
        for (let zi = 1; zi <= 5; zi++) {
          const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = ZILE_SC[zi];
          if (interactiv) { th.classList.add("clk"); th.tabIndex = 0; th.title = "Apasă ca să vezi toată școala în ziua de " + ZILE_SC[zi].toLowerCase(); th.addEventListener("click", () => arataZiScoala(c, zi)); th.addEventListener("keydown", (ev) => { if (ev.key === "Enter") arataZiScoala(c, zi); }); }
          if (interactiv && zi === azi) { tr.classList.add("azi"); th.appendChild(el("small", "", "azi")); }
          tr.appendChild(th);
          const lastPos = new Map();
          cap.forEach((x) => {
            const td = document.createElement("td");
            if (ur && ur.zi === zi && x[2] === ur.k) td.classList.add("acum");
            if (!inv) {
              const { rows } = celulaGrafic(c, z, zi, x[2], x[3]);
              ordCelula(rows, lastPos, nume).forEach((r) => td.appendChild(chipPersoana(c, r, nume, interactiv)));
              if (!rows.length) td.classList.add("gol"); if (rows.some((r) => r.manual)) td.classList.add("man");
              if (interactiv && c.poate) { td.classList.add("click"); td.title = "Apasă pe căsuță ca să schimbi persoana"; td.addEventListener("click", () => formCelula(c, z, zi, x[2], x[3])); }
            } else {
              // Tabel comun: profesorii la pauzele zonei lor, învățătorul de dimineață până la 12:00, cel de după-amiază de la 13:50.
              const k = x[2], parti = [];
              if (k <= pauzeZona(z)) parti.push({ zz: z, p: k, s: null, i: false });
              if (k <= PAUZA_12) parti.push({ zz: inv, p: null, s: "dimineata", i: true });
              else if (k >= PAUZA_INV_DUPA && k <= finInvDupa(inv)) parti.push({ zz: inv, p: null, s: "dupa_amiaza", i: true });
              td.classList.add("mx");
              const eEdu = (id) => (c.angs.find((x) => x.id === id) || {}).functie === "educatoare";
              parti.forEach((pt) => {
                const cs = el("div", "cs" + (pt.i ? " inv" : "")); const { rows } = celulaGrafic(c, pt.zz, zi, pt.p, pt.s);
                ordCelula(rows, lastPos, nume).forEach((r) => { const ch = chipPersoana(c, r, nume, interactiv); if (pt.i) { const ed = eEdu(r.angajat_id); ch.classList.add("inv"); ch.title = (ed ? "Educatoare" : "Învățător") + (interactiv ? " · apasă ca să vezi serviciul acestei persoane" : ""); } cs.appendChild(ch); });
                if (pt.i && rows.length && rows.every((r) => eEdu(r.angajat_id))) cs.classList.add("edu");
                if (!rows.length) cs.classList.add("gol"); if (rows.some((r) => r.manual)) cs.classList.add("man");
                if (interactiv && c.poate) { cs.classList.add("click"); cs.title = pt.i ? "Apasă pe căsuță ca să schimbi învățătorul" : "Apasă pe căsuță ca să schimbi persoana"; cs.addEventListener("click", () => formCelula(c, pt.zz, zi, pt.p, pt.s)); }
                td.appendChild(cs);
              });
            }
            tr.appendChild(td);
          });
          tb.appendChild(tr);
        }
        t.appendChild(tb); return w;
      }
  function inchideTiparServ() { const f = $("tipar-serviciu-fond"); if (f) f.remove(); document.body.classList.remove("tipar-serv", "ts-deschis"); document.removeEventListener("keydown", escTiparServ); }
  const escTiparServ = (ev) => { if (ev.key === "Escape") inchideTiparServ(); };
  function deschideTiparServPagini(c, titluDoc, pagini) {
        inchideTiparServ();
        const fond = el("div", ""); fond.id = "tipar-serviciu-fond"; fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titluDoc);
        fond.addEventListener("click", (ev) => { if (ev.target === fond) inchideTiparServ(); });
        const bara = el("div", "ts-bara"); const bP = el("button", "", "🖨 Tipărește"); bP.type = "button"; const bX = el("button", "secondary", "✕ Închide"); bX.type = "button";
        bara.append(bP, bX); if (pagini.length > 1) bara.appendChild(el("span", "ts-nr", pagini.length + " pagini")); fond.appendChild(bara);
        pagini.forEach((p) => {
          const pag = el("section", "ts-pag");
          const cp = el("div", "po-cap"); const lg = el("img", "po-logo"); lg.src = "logo-sigla.png"; lg.alt = "";
          const sc = el("p", "po-scoala"); sc.append(el("span", "l1", "LICEUL TEHNOLOGIC"), el("span", "l2", "VICTOR MIHĂILESCU CRAIU"), el("span", "l3", "BELCEȘTI"));
          cp.append(lg, sc); pag.appendChild(cp);
          pag.appendChild(el("p", "po-titlu", "PROGRAM DE SERVICIU PE ȘCOALĂ"));
          pag.appendChild(el("p", "po-nume", p.titlu));
          pag.appendChild(el("p", "po-sub", p.sub + (p.sub ? " · " : "") + "anul școlar " + c.a.denumire));
          p.noduri.forEach((n) => pag.appendChild(n));
          fond.appendChild(pag);
        });
        __lab(fond); document.body.classList.add("ts-deschis");
        bX.addEventListener("click", inchideTiparServ);
        bP.addEventListener("click", () => { document.body.classList.add("tipar-serv"); const gata = () => { document.body.classList.remove("tipar-serv"); window.removeEventListener("afterprint", gata); }; __ascult(window, "afterprint", gata); window.print(); setTimeout(gata, 1500); });
        __ascult(document, "keydown", escTiparServ); bP.focus();
      }
  function deschideTiparServ(c, titlu, sub, noduri) { deschideTiparServPagini(c, titlu, [{ titlu, sub, noduri }]); }
  function paginaCorp(c, sediu, corp, zone) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const noduri = unitatiCorp(c.zone, zone).map((u) => { const s = el("div", "ts-zona"); if (u.z.denumire !== u.z.corp) s.appendChild(el("p", "ts-zet", u.z.denumire)); s.appendChild(tabelZona(c, u.z, nume, false, u.inv)); return s; });
        return { titlu: corp.toUpperCase(), sub: sediu !== corp ? sediu : "", noduri };
      }
  function tiparesteCorp(c, sediu, corp, zone) { const p = paginaCorp(c, sediu, corp, zone); deschideTiparServ(c, p.titlu, p.sub, p.noduri); }
  function corpuriSediu(c, sediu) {
        const corpuri = []; c.zone.filter((z) => z.sediu === sediu).forEach((z) => { let g = corpuri.find((x) => x.corp === z.corp); if (!g) { g = { corp: z.corp, zone: [] }; corpuri.push(g); } g.zone.push(z); });
        return corpuri;
      }
  const etZonaServ = (z) => [z.corp && z.corp !== "Corp unic" ? z.corp : "", z.denumire].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
  const zoneOrdServ = (c) => SEDII_SERV.map((sd) => ({ sd, zone: c.zone.filter((z) => z.sediu === sd) })).filter((g) => g.zone.length);
  const inceputDupaServ = (c, z) => (perecheCorp(c.zone, z) ? PAUZA_INV_DUPA : PAUZA_12 + 1);
  function persoaneLaServ(c, z, zi, k) {
        if (k > pauzeZona(z)) return null;
        if (z.tip === "invatatori") {
          const schimb = k <= PAUZA_12 ? "dimineata" : (k >= inceputDupaServ(c, z) ? "dupa_amiaza" : null);
          return schimb ? c.grafic.filter((g) => g.zona_id === z.id && g.zi === zi && !g.pauza && g.schimb === schimb) : [];
        }
        return c.grafic.filter((g) => g.zona_id === z.id && g.zi === zi && g.pauza === k);
      }
  function celulaScoala(c, rows, nume, td) {
        if (rows === null) { td.classList.add("nu"); return td; }
        ordCelula(rows, new Map(), nume).forEach((r) => td.appendChild(chipPersoana(c, r, nume, false)));
        return td;
      }
  function paginaZiScoala(c, zi) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const N = Math.max(5, ...c.zone.map((z) => pauzeZona(z)));
        const w = el("div", "gr-w"); const t = el("table", "gr-t sc"); w.appendChild(t);
        const tr0 = el("tr"); tr0.appendChild(el("th", "", "Zona"));
        for (let k = 1; k <= N; k++) { const th = el("th", "", "Pauza " + PAUZE_ET[k]); th.appendChild(el("small", "", textPauza(k))); tr0.appendChild(th); }
        t.appendChild(el("thead")).appendChild(tr0);
        const tb = el("tbody");
        zoneOrdServ(c).forEach((g) => {
          const sr = el("tr", "sd"); const sh = el("th", "", g.sd); sh.colSpan = N + 1; sr.appendChild(sh); tb.appendChild(sr);
          g.zone.forEach((z) => {
            const tr = el("tr"); tr.appendChild(el("th", "", etZonaServ(z)));
            if (z.tip === "invatatori") {
              const mx = Math.min(pauzeZona(z), N), ini = inceputDupaServ(c, z);
              const gruparea = (de, pana, schimb) => { if (de > pana) return; const td = el("td", ""); td.colSpan = pana - de + 1; celulaScoala(c, c.grafic.filter((x) => x.zona_id === z.id && x.zi === zi && !x.pauza && x.schimb === schimb), nume, td); tr.appendChild(td); };
              gruparea(1, Math.min(PAUZA_12, mx), "dimineata");
              for (let k = PAUZA_12 + 1; k < Math.min(ini, N + 1); k++) tr.appendChild(el("td", "nu"));
              gruparea(Math.max(ini, PAUZA_12 + 1), mx, "dupa_amiaza");
              for (let k = Math.max(mx + 1, 1); k <= N; k++) tr.appendChild(el("td", "nu"));
            } else {
              for (let k = 1; k <= N; k++) tr.appendChild(celulaScoala(c, persoaneLaServ(c, z, zi, k), nume, el("td", "")));
            }
            tb.appendChild(tr);
          });
        });
        t.appendChild(tb);
        const nod = el("div", "ts-zona"); nod.appendChild(w);
        return { titlu: ZILE_SC[zi].toUpperCase(), sub: "toată școala · toate pauzele", noduri: [nod] };
      }
  function arataZiScoala(c, zi) { const p = paginaZiScoala(c, zi); deschideTiparServ(c, p.titlu, p.sub, p.noduri); }
  function arataPauzaScoala(c, k) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const w = el("div", "gr-w"); const t = el("table", "gr-t sc"); w.appendChild(t);
        const tr0 = el("tr"); tr0.appendChild(el("th", "", "Zona"));
        for (let zi = 1; zi <= 5; zi++) tr0.appendChild(el("th", "", ZILE_SC[zi]));
        t.appendChild(el("thead")).appendChild(tr0);
        const tb = el("tbody");
        zoneOrdServ(c).forEach((g) => {
          const sr = el("tr", "sd"); const sh = el("th", "", g.sd); sh.colSpan = 6; sr.appendChild(sh); tb.appendChild(sr);
          g.zone.forEach((z) => {
            const tr = el("tr"); tr.appendChild(el("th", "", etZonaServ(z)));
            for (let zi = 1; zi <= 5; zi++) tr.appendChild(celulaScoala(c, persoaneLaServ(c, z, zi, k), nume, el("td", "")));
            tb.appendChild(tr);
          });
        });
        t.appendChild(tb);
        const nod = el("div", "ts-zona"); nod.appendChild(w);
        deschideTiparServ(c, "PAUZA " + PAUZE_ET[k], textPauza(k) + " · toată școala · toate zilele", [nod]);
      }
  function paginaPersoana(c, id) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume])), zonaDe = new Map(c.zone.map((z) => [z.id, z]));
        const rows = c.grafic.filter((g) => g.angajat_id === id && zonaDe.has(g.zona_id));
        const pz = rows.filter((g) => g.pauza), sch = rows.filter((g) => !g.pauza);
        const noduri = []; const pl = (n, o, m) => n + " " + (n === 1 ? o : m);
        if (!rows.length) { noduri.push(el("p", "ts-nota", "Nu are serviciu în graficul curent.")); return { titlu: (nume.get(id) || "Persoană necunoscută").toUpperCase(), sub: "", noduri }; }
        const zile = new Set(rows.map((g) => g.zi)), locuri = new Map();
        rows.forEach((g) => { const k = etZonaScurt(zonaDe.get(g.zona_id)); locuri.set(k, (locuri.get(k) || 0) + 1); });
        const sumar = el("div", "ts-sumar");
        [[String(pz.length), pz.length === 1 ? "pauză" : "pauze"], [String(zile.size), zile.size === 1 ? "zi cu serviciu" : "zile cu serviciu"], [[...locuri.keys()].length === 1 ? [...locuri.keys()][0] : String(locuri.size), [...locuri.keys()].length === 1 ? "locul" : "locuri"]].forEach(([v, t]) => { const d = el("div", ""); d.append(el("b", "", v), document.createTextNode(" " + t)); sumar.appendChild(d); });
        noduri.push(sumar);
        const maxK = Math.max(5, ...pz.map((g) => g.pauza));
        const w = el("div", "gr-w"); const t = document.createElement("table"); t.className = "gr-t pers-t"; w.appendChild(t);
        const thead = document.createElement("thead"); const tr0 = document.createElement("tr"); tr0.appendChild(document.createElement("th"));
        for (let k = 1; k <= maxK; k++) { const th = document.createElement("th"); th.appendChild(document.createTextNode("Pauza " + PAUZE_ET[k])); th.appendChild(el("small", "", textPauza(k))); tr0.appendChild(th); }
        if (sch.length) { const th = document.createElement("th"); th.appendChild(document.createTextNode("Pe zi întreagă")); tr0.appendChild(th); }
        thead.appendChild(tr0); t.appendChild(thead);
        const tb = document.createElement("tbody");
        for (let zi = 1; zi <= 5; zi++) {
          const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = ZILE_SC[zi]; tr.appendChild(th);
          for (let k = 1; k <= maxK; k++) {
            const td = document.createElement("td"); const g = pz.filter((x) => x.zi === zi && x.pauza === k);
            if (g.length) { td.classList.add("are"); td.textContent = g.map((x) => etZonaScurt(zonaDe.get(x.zona_id)) + (x.nota ? " (" + x.nota + ")" : "")).join("\n"); } else td.classList.add("gol-p");
            tr.appendChild(td);
          }
          if (sch.length) {
            const td = document.createElement("td"); const g = sch.filter((x) => x.zi === zi);
            if (g.length) { td.classList.add("are"); td.textContent = g.map((x) => (x.schimb === "dimineata" ? "Dimineața " : "După-amiaza ") + intervalSchimbZ(c.zone, zonaDe.get(x.zona_id), x.schimb || "dimineata") + "\n" + etZonaScurt(zonaDe.get(x.zona_id)) + (x.nota ? " (" + x.nota + ")" : "")).join("\n"); } else td.classList.add("gol-p");
            tr.appendChild(td);
          }
          tb.appendChild(tr);
        }
        t.appendChild(tb); noduri.push(w);
        return { titlu: (nume.get(id) || "Persoană necunoscută").toUpperCase(), sub: "serviciul persoanei", noduri };
      }
  function arataPersoana(c, id) { const p = paginaPersoana(c, id); deschideTiparServ(c, p.titlu, p.sub, p.noduri); }
  const faLinkPersoana = (n, c, id) => { n.classList.add("lnk-pers"); n.tabIndex = 0; n.title = "Apasă ca să vezi serviciul acestei persoane"; n.addEventListener("click", () => arataPersoana(c, id)); n.addEventListener("keydown", (ev) => { if (ev.key === "Enter") arataPersoana(c, id); }); };
  async function tiparesteOrareServ(c, ce) {
        const [rows, disc] = await Promise.all([toate(() => db.from("orar_profesori").select("angajat_id, zi, ora, clasa, disciplina_id").eq("an_id", c.a.id).order("angajat_id").order("zi").order("ora")), toate(() => db.from("discipline").select("id, scurt, complet").order("id"))]);
        const dm = new Map(disc.map((x) => [x.id, x])), zn = new Map(c.zone.map((z) => [z.id, z])), nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const pe = new Map(); rows.forEach((r) => { if (!pe.has(r.angajat_id)) pe.set(r.angajat_id, []); pe.get(r.angajat_id).push(r); });
        const svDe = (id) => c.grafic.filter((g) => g.angajat_id === id && zn.has(g.zona_id)).map((g) => { const z = zn.get(g.zona_id); return { angajat_id: g.angajat_id, zi: g.zi, pauza: g.pauza, schimb: g.schimb, nota: g.nota, zona: z.denumire, sediu: z.sediu, corp: z.corp, ore_interval: g.schimb ? intervalSchimbZ(c.zone, z, g.schimb) : "" }; });
        const cuSv = new Set(c.grafic.filter((g) => zn.has(g.zona_id)).map((g) => g.angajat_id));
        let ids = Array.isArray(ce) ? ce : c.angs.filter((x) => (ce === "toti" ? pe.has(x.id) : cuSv.has(x.id))).map((x) => x.id);
        ids = ids.filter((id) => nume.has(id)).sort((x, y) => nume.get(x).localeCompare(nume.get(y), "ro"));
        const pagina = (id) => {
          const ore = pe.get(id) || [], sv = svDe(id);
          if (!ore.length) return { titlu: "Serviciul pe școală", sub: nume.get(id), sv, mod: "sv" };
          const { de, max } = limiteOrar(ore);
          const leg = ore.map((r) => { const d = dm.get(r.disciplina_id); return d ? [d.scurt, d.complet] : null; }).filter(Boolean);
          return { titlu: "Orarul profesorului", sub: nume.get(id), mod: "cu", sv, de, max, leg, celula: (z, h) => ore.filter((r) => r.zi === z && r.ora === h).map((r) => { const d = dm.get(r.disciplina_id); return d ? [d.scurt, r.clasa] : r.clasa; }) };
        };
        if (!ids.length) return false;
        tiparesteOrar(ids.map(pagina), c.a.denumire);
        return true;
      }
  function barTiparServ(c) {
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume])), zid = new Set(c.zone.map((z) => z.id));
        const cuServ = [...new Set(c.grafic.filter((g) => zid.has(g.zona_id)).map((g) => g.angajat_id))].filter((id) => nume.has(id)).sort((x, y) => nume.get(x).localeCompare(nume.get(y), "ro"));
        const sedii = SEDII_SERV.filter((s) => c.zone.some((z) => z.sediu === s));
        const det = document.createElement("details"); det.className = "ts-meniu";
        det.appendChild(el("summary", "", "🖨 Tipărește"));
        const corp = el("div", "ts-meniu-corp");
        const mkSel = (et, opt) => { const l = el("label", "ts-sel"); l.appendChild(el("span", "", et)); const s = document.createElement("select"); s.setAttribute("aria-label", et); opt.forEach(([v, t]) => s.add(new Option(t, v))); l.appendChild(s); corp.appendChild(l); return s; };
        const selCe = mkSel("Ce tipărești", [["graf", "Graficul de serviciu"], ["pers", "Serviciul pe persoane"], ["orar", "Orarul profesorilor, cu serviciul"]]);
        const selPt = mkSel("Pentru", []);
        const umple = () => {
          const ce = selCe.value; selPt.replaceChildren();
          const adauga = (v, t) => selPt.add(new Option(t, v));
          if (ce === "graf") { adauga("zile", "Toată școala, pe zile (5 pagini)"); adauga("corpuri", "Toată școala, pe corpuri"); sedii.forEach((s) => adauga("sediu:" + s, "Numai " + s + ", pe corpuri")); }
          else if (ce === "pers") { adauga("toti", "Toate persoanele cu serviciu (" + cuServ.length + " pagini)"); cuServ.forEach((id) => adauga("p:" + id, nume.get(id))); }
          else { adauga("toti-sv", "Toți profesorii cu serviciu (" + cuServ.length + ")"); adauga("toti", "Toți profesorii, cu orarul"); cuServ.forEach((id) => adauga("p:" + id, nume.get(id))); }
        };
        selCe.addEventListener("change", umple); umple();
        const b = el("button", "", "Previzualizează și tipărește"); b.type = "button"; corp.appendChild(b);
        const msg = el("p", "who ts-msg", ""); msg.setAttribute("role", "status");
        b.addEventListener("click", async () => {
          const ce = selCe.value, pt = selPt.value; msg.textContent = "";
          try {
            if (ce === "graf") {
              const pagini = [];
              if (pt === "zile") for (let zi = 1; zi <= 5; zi++) pagini.push(paginaZiScoala(c, zi));
              else sedii.filter((s) => pt === "corpuri" || pt === "sediu:" + s).forEach((s) => corpuriSediu(c, s).forEach((g) => pagini.push(paginaCorp(c, s, g.corp, g.zone))));
              if (!pagini.length) return (msg.textContent = "Nu există nimic de tipărit.");
              deschideTiparServPagini(c, "Graficul de serviciu", pagini);
            } else if (ce === "pers") {
              const ids = pt === "toti" ? cuServ : [pt.slice(2)];
              if (!ids.length) return (msg.textContent = "Nimeni nu are serviciu în graficul curent.");
              deschideTiparServPagini(c, "Serviciul pe persoane", ids.map((id) => paginaPersoana(c, id)));
            } else {
              b.disabled = true; msg.textContent = "Se pregătește orarul…";
              const ok = await tiparesteOrareServ(c, pt.startsWith("p:") ? [pt.slice(2)] : pt);
              msg.textContent = ok ? "" : "Nu există nimic de tipărit.";
            }
          } catch (e) { msg.textContent = "Nu s-a putut pregăti tipărirea. Încearcă din nou."; } finally { b.disabled = false; }
        });
        corp.appendChild(msg); det.appendChild(corp);
        return det;
      }
  function bannerAzi(c, nume) {
        const ur = pauzaUrmatoare(); if (!ur) return null;
        const zonaPauza = c.zone.filter((z) => z.tip !== "invatatori" && ur.k <= pauzeZona(z));
        const linii = [];
        zonaPauza.forEach((z) => { const rows = c.grafic.filter((g) => g.zona_id === z.id && g.zi === ur.zi && g.pauza === ur.k); if (rows.length) linii.push([etZonaScurt(z), ordCelula(rows, new Map(), nume)]); });
        const dim = new Date().getHours() < 12 ? "dimineata" : "dupa_amiaza";
        c.zone.filter((z) => z.tip === "invatatori").forEach((z) => {
          let sch = dim;
          if (perecheCorp(c.zone, z)) sch = ur.k <= PAUZA_12 ? "dimineata" : ur.k >= PAUZA_INV_DUPA && ur.k <= finInvDupa(z) ? "dupa_amiaza" : null;
          if (!sch) return;
          const rows = c.grafic.filter((g) => g.zona_id === z.id && g.zi === ur.zi && g.schimb === sch); if (rows.length) linii.push([etZonaScurt(z) + " · " + intervalSchimbZ(c.zone, z, sch), ordCelula(rows, new Map(), nume)]);
        });
        if (!linii.length) return null;
        const b = el("div", "azi-bara");
        b.appendChild(el("div", "azi-titlu", "📍 Azi, " + ZILE_SC[ur.zi] + " · " + (ur.acum ? "pauza în curs " : "următoarea pauză ") + PAUZE_ET[ur.k] + " (" + textPauza(ur.k) + ")"));
        linii.forEach(([et, rows]) => { const l = el("div", "azi-linie"); l.appendChild(el("span", "azi-zona", et)); rows.forEach((r) => l.appendChild(chipPersoana(c, r, nume, true))); b.appendChild(l); });
        return b;
      }
  function desenezGenerare(c) {
        const lista = $("serviciu-lista");
        if (!c.zone.length) return lista.appendChild(el("p", "who", "Mai întâi definește zonele, în fila „Zone și clase”."));
        const nrManual = c.grafic.filter((g) => g.manual).length;
        lista.appendChild(el("h3", "", "Graficul pe pauze"));
        lista.appendChild(el("p", "who", c.grafic.length
          ? "Graficul pentru " + c.a.denumire + " este generat: " + c.grafic.length + " de rânduri" + (nrManual ? ", din care " + nrManual + " completate sau modificate manual (se păstrează la o nouă generare)" : "") + ". Colegii îl văd în „Orarul meu” și primesc notificări după el."
          : "Graficul nu a fost încă generat pentru " + c.a.denumire + "."));
        if (!c.poate) return lista.appendChild(el("p", "who", "Aici doar consulți: anul școlar este închis."));
        const ctl = el("div", "ctl");
        // Cu un grafic existent, regenerarea este o acțiune rară și grea: cere confirmare, iar înainte de înlocuire se face o copie de siguranță.
        const g = el("button", c.grafic.length ? "secondary" : "", c.grafic.length ? "Generează din nou…" : "Generează graficul"); g.type = "button";
        g.addEventListener("click", () => (c.grafic.length ? confirmaGenerareServ(c) : previzualizeazaGrafic(c)));
        const v = el("button", "secondary", "Versiuni anterioare"); v.type = "button"; v.addEventListener("click", () => arataVersiuniServ(c));
        ctl.append(g, v); lista.appendChild(ctl);
      }
  function desenezGrafic(c) {
        const lista = $("serviciu-lista");
        const nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        if (!c.zone.length) return lista.appendChild(el("p", "who", "Mai întâi definește zonele, la „Administrare serviciu pe școală”, fila „Zone și clase”."));
        if (!c.grafic.length) return lista.appendChild(el("p", "who", "Graficul nu a fost încă generat pentru " + c.a.denumire + (c.poate ? ". Se generează din „Administrare serviciu pe școală”, fila „Generare grafic”." : ".")));
        const azi = bannerAzi(c, nume); if (azi) lista.appendChild(azi);
        lista.appendChild(barTiparServ(c));
        // Filtre: sediul și căutarea unei persoane (evidențiază toate căsuțele ei)
        const bara = el("div", "filtre");
        const sedii = SEDII_SERV.filter((s) => c.zone.some((z) => z.sediu === s));
        [["", "Toate"]].concat(sedii.map((s) => [s, s])).forEach(([v, et]) => {
          const b = el("button", "chip", et); b.type = "button"; b.setAttribute("aria-pressed", filtruSediuServ === v ? "true" : "false");
          b.addEventListener("click", () => { filtruSediuServ = v; bara.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false")); lista.querySelectorAll("[data-sediu]").forEach((n) => { n.hidden = !!v && n.dataset.sediu !== v; }); });
          bara.appendChild(b);
        });
        const cauta = document.createElement("input"); cauta.type = "search"; cauta.className = "cauta-pers"; cauta.placeholder = "Caută o persoană în grafic"; cauta.setAttribute("aria-label", "Caută o persoană în grafic"); cauta.value = cautaServ;
        cauta.addEventListener("input", () => { cautaServ = cauta.value; reaplicaCautare(); });
        bara.appendChild(cauta); lista.appendChild(bara);
        lista.appendChild(el("p", "who", c.poate ? "Apasă pe un nume ca să vezi serviciul persoanei sau pe restul căsuței ca să o schimbi. Apasă pe numele unui corp ca să-i tipărești orarul complet, iar pe o zi sau pe o pauză ca să vezi toată școala." : "Apasă pe un nume ca să vezi serviciul persoanei sau pe numele unui corp ca să-i tipărești orarul complet, iar pe o zi sau pe o pauză ca să vezi toată școala."));
        SEDII_SERV.forEach((s) => {
          const zs = c.zone.filter((z) => z.sediu === s); if (!zs.length) return;
          const corpuri = []; zs.forEach((z) => { let g = corpuri.find((x) => x.corp === z.corp); if (!g) { g = { corp: z.corp, zone: [] }; corpuri.push(g); } g.zone.push(z); });
          const sec = el("section", "sediu"); sec.dataset.sediu = s; sec.hidden = !!filtruSediuServ && filtruSediuServ !== s;
          const faraTitluSediu = corpuri.length === 1 && corpuri[0].corp === s;
          if (!faraTitluSediu) sec.appendChild(el("h3", "sediu-et", s));
          corpuri.forEach((g, i) => {
            const cs = el("div", "corp"); cs.style.setProperty("--i", String(i));
            const cheie = s + "|" + g.corp, inchis = corpInchise.has(cheie);
            const cap = el("div", "corp-cap");
            const tg = el("button", "corp-tg", inchis ? "▸" : "▾"); tg.type = "button"; tg.title = "Restrânge sau extinde"; tg.setAttribute("aria-expanded", inchis ? "false" : "true");
            const ti = el("button", "corp-titlu", g.corp); ti.type = "button"; ti.title = "Apasă ca să tipărești orarul complet al corpului"; ti.appendChild(el("span", "corp-print", "🖨 Tipărește"));
            ti.addEventListener("click", () => tiparesteCorp(c, s, g.corp, g.zone));
            cap.append(tg, ti); cs.appendChild(cap);
            const corp = el("div", "corp-corp"); corp.hidden = inchis;
            unitatiCorp(c.zone, g.zone).forEach((u) => { if (u.z.denumire !== u.z.corp) corp.appendChild(el("div", "zona-et", u.z.denumire)); corp.appendChild(tabelZona(c, u.z, nume, true, u.inv)); });
            cs.appendChild(corp);
            tg.addEventListener("click", () => { const h = !corp.hidden; corp.hidden = h; tg.textContent = h ? "▸" : "▾"; tg.setAttribute("aria-expanded", h ? "false" : "true"); if (h) corpInchise.add(cheie); else corpInchise.delete(cheie); });
            sec.appendChild(cs);
          });
          lista.appendChild(sec);
        });
        reaplicaCautare();
      }
  function desenezPeProfesori(c) {
        const lista = $("serviciu-lista");
        if (!c.zone.length) return lista.appendChild(el("p", "who", "Mai întâi definește zonele, la „Administrare serviciu pe școală”, fila „Zone și clase”."));
        if (!c.grafic.length) return lista.appendChild(el("p", "who", "Graficul nu a fost încă generat pentru " + c.a.denumire + "."));
        lista.appendChild(barTiparServ(c));
        const zonaDe = new Map(c.zone.map((z) => [z.id, z])), nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
        const etZona = (z) => [z.sediu !== "Centru" ? z.sediu : "", z.corp !== "Corp unic" ? z.corp : "", z.denumire].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
        const per = new Map();
        c.grafic.forEach((g) => { if (!zonaDe.has(g.zona_id)) return; (per.get(g.angajat_id) || per.set(g.angajat_id, []).get(g.angajat_id)).push(g); });
        const persoane = [...per.keys()].sort((p, q) => (nume.get(p) || "?").localeCompare(nume.get(q) || "?", "ro"));
        lista.appendChild(el("p", "who", persoane.length + " persoane au serviciu. Aici doar consulți graficul; îl modifici din „Grafic pe zone”."));
        const cauta = document.createElement("input"); cauta.type = "search"; cauta.className = "pf-cauta"; cauta.placeholder = "Caută profesor"; cauta.setAttribute("aria-label", "Caută profesor"); lista.appendChild(cauta);
        const w = el("div", "gr-w"); const t = document.createElement("table"); t.className = "gr-t pf";
        const thead = document.createElement("thead"); const tr0 = document.createElement("tr");
        ["Profesor", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Total"].forEach((x) => { const th = document.createElement("th"); th.textContent = x; tr0.appendChild(th); });
        thead.appendChild(tr0); t.appendChild(thead);
        const tb = document.createElement("tbody"); const randuri = [];
        persoane.forEach((id) => {
          const rows = per.get(id); const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = nume.get(id) || "Angajat necunoscut"; faLinkPersoana(th, c, id); tr.appendChild(th);
          for (let zi = 1; zi <= 5; zi++) {
            const td = document.createElement("td"); const grupe = new Map();
            rows.filter((g) => g.zi === zi).forEach((g) => { const gr = grupe.get(g.zona_id) || grupe.set(g.zona_id, { pauze: [], sch: [], note: [] }).get(g.zona_id); if (g.pauza) gr.pauze.push(g.pauza); if (g.schimb) gr.sch.push(g.schimb); if (g.nota) gr.note.push(g.nota); });
            td.textContent = [...grupe.entries()].map(([zid, gr]) => {
              const p = [...new Set(gr.pauze)].sort((a, b) => a - b).map((n) => PAUZE_ET[n]);
              const parti = []; if (p.length) parti.push((p.length === 1 ? "pauza " : "pauzele ") + p.join(", "));
              [...new Set(gr.sch)].forEach((sc) => parti.push(sc === "dimineata" ? "dimineața" : "după-amiaza"));
              return etZona(zonaDe.get(zid)) + ": " + parti.join(", ") + (gr.note.length ? " (" + [...new Set(gr.note)].join("; ") + ")" : "");
            }).join("\n");
            tr.appendChild(td);
          }
          const np = rows.filter((g) => g.pauza).length, nz = new Set(rows.filter((g) => !g.pauza).map((g) => g.zi)).size;
          const tot = document.createElement("td"); tot.className = "tot"; tot.textContent = [np ? np + (np === 1 ? " pauză" : " pauze") : "", nz ? nz + (nz === 1 ? " zi" : " zile") : ""].filter(Boolean).join("\n"); tr.appendChild(tot);
          tb.appendChild(tr); randuri.push([tr, (nume.get(id) || "").toLowerCase()]);
        });
        t.appendChild(tb); w.appendChild(t); lista.appendChild(w);
        const norm = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        cauta.addEventListener("input", () => { const q = norm(cauta.value.trim()); randuri.forEach(([tr, n]) => { tr.style.display = !q || norm(n).includes(q) ? "" : "none"; }); });
      }
  function desenezRaport(c, tabCurent) {
        const lista = $("serviciu-lista");
        if (!c.zone.length) return lista.appendChild(el("p", "who", "Mai întâi definește zonele, la „Administrare serviciu pe școală”, fila „Zone și clase”."));
        if (!c.grafic.length) return lista.appendChild(el("p", "who", "Graficul nu a fost încă generat pentru " + c.a.denumire + "."));
        lista.appendChild(el("p", "who", "Se citește orarul…"));
        orarAnMem(c.a).then((orar) => {
          if (tabServ !== tabCurent || $("serviciu-an").value !== c.a.id) return;
          lista.replaceChildren();
          const ore = new Map(); (orar || []).forEach((r) => ore.set(r.angajat_id, (ore.get(r.angajat_id) || 0) + 1));
          const zonaDe = new Map(c.zone.map((z) => [z.id, z])), nume = new Map(c.angs.map((x) => [x.id, x.eticheta || x.nume]));
          const etZona = (z) => [z.sediu !== "Centru" ? z.sediu : "", z.corp !== "Corp unic" ? z.corp : "", z.denumire].filter(Boolean).filter((v, i, a) => v !== a[i - 1]).join(" · ");
          const scutiti = new Set(c.scutiti.map((x) => x.angajat_id)), peste = new Set(c.persoane.filter((p) => p.tip === "peste_maxim").map((p) => p.angajat_id));
          const rows = c.grafic.filter((g) => zonaDe.has(g.zona_id));
          const per = new Map(); rows.forEach((g) => (per.get(g.angajat_id) || per.set(g.angajat_id, []).get(g.angajat_id)).push(g));
          const pl = (n, o, m) => n + " " + (n === 1 ? o : m);
          const date = [...per.keys()].map((id) => {
            const L = per.get(id), pz = L.filter((g) => g.pauza), zileI = new Set(L.filter((g) => !g.pauza).map((g) => g.zi));
            const zilePauze = new Set(pz.map((g) => g.zi)), zile = [...new Set([...zilePauze, ...zileI])].sort((a, b) => a - b);
            let bloc = 0; zilePauze.forEach((zi) => { const ks = [...new Set(pz.filter((g) => g.zi === zi).map((g) => g.pauza))].sort((a, b) => a - b); let len = 1; for (let i = 1; i <= ks.length; i++) { if (i < ks.length && ks[i] === ks[i - 1] + 1) len++; else { bloc = Math.max(bloc, len); len = 1; } } });
            const loc = new Map(); L.forEach((g) => { const z = zonaDe.get(g.zona_id), k = etZona(z); const v = loc.get(k) || { p: 0, z: new Set() }; if (g.pauza) v.p++; else v.z.add(g.zi); loc.set(k, v); });
            const locuri = [...loc.entries()].sort((p, q) => q[1].p - p[1].p).map(([k, v]) => k + ": " + [v.p ? pl(v.p, "pauză", "pauze") : "", v.z.size ? pl(v.z.size, "zi", "zile") : ""].filter(Boolean).join(", "));
            const obs = []; const n = pz.length;
            if (n && n < MIN_PAUZE) obs.push("sub " + MIN_PAUZE + " pauze"); const nFix = pz.filter((g) => zonaDe.get(g.zona_id).tip === "fix").length, nAlt = n - nFix;
            if (nFix) obs.push("sala de sport: " + pl(nFix, "pauză", "pauze")); if (nAlt > MAX_PAUZE) obs.push(peste.has(id) ? "peste " + MAX_PAUZE + " pauze (permis)" : "peste " + MAX_PAUZE + " pauze");
            const man = L.filter((g) => g.manual).length; if (man) obs.push(pl(man, "căsuță completată manual", "căsuțe completate manual"));
            return { id, nume: nume.get(id) || "Angajat necunoscut", ore: ore.get(id) || 0, n, nz: zileI.size, zile: zile.map((zi) => ZILE_SC[zi]).join(", "), locuri, bloc, obs, sub: n && n < MIN_PAUZE, deasupra: nAlt > MAX_PAUZE && !peste.has(id), nAlt };
          }).sort((p, q) => p.nume.localeCompare(q.nume, "ro"));
          // Acoperirea zonelor
          const zoneRap = c.zone.map((z) => {
            let total = 0; const zg = rows.filter((g) => g.zona_id === z.id);
            if (z.tip === "invatatori") { total = [...zileZona(z)].length * z.nr_supraveghetori + 5 * z.nr_dupa_amiaza; }
            else for (let zi = 1; zi <= 5; zi++) for (let k = 1; k <= pauzeZona(z); k++) total += nrLaZona(c.zone, z, zi, k);
            const umplute = Math.min(total, zg.length);
            return { z, total, umplute, gol: Math.max(0, total - zg.length), persoane: new Set(zg.map((g) => g.angajat_id)).size };
          });
          const pauzeTot = date.reduce((t, x) => t + x.n, 0), cuPauze = date.filter((x) => x.n);
          const medie = cuPauze.length ? pauzeTot / cuPauze.length : 0, mn = cuPauze.length ? Math.min(...cuPauze.map((x) => x.n)) : 0, mx = cuPauze.length ? Math.max(...cuPauze.map((x) => x.n)) : 0;
          const fmt = (v) => (Math.round(v * 10) / 10).toString().replace(".", ",");
          const gol = zoneRap.reduce((t, x) => t + x.gol, 0);
          const radacina = el("div", ""); radacina.id = "raport-tipar";
          radacina.appendChild(el("h3", "", "Raport serviciu pe școală · " + c.a.denumire));
          const sumar = el("div", "rap-sumar"); radacina.appendChild(sumar);
          [[date.length, "persoane cu serviciu"], [pauzeTot, "pauze de serviciu în total"], [cuPauze.length ? fmt(medie) : "–", "pauze în medie pe persoană"], [cuPauze.length ? mn + "–" + mx : "–", "cel mai puțin – cel mai mult"], [gol, gol === 1 ? "loc neacoperit" : "locuri neacoperite"]].forEach(([v, t]) => { const d = el("div", ""); d.append(el("b", "", String(v)), document.createTextNode(t)); sumar.appendChild(d); });
          const sub = date.filter((x) => x.sub), peste8 = date.filter((x) => x.deasupra);
          radacina.appendChild(el("p", "who", sub.length ? "Sub " + MIN_PAUZE + " pauze (" + sub.length + "): " + sub.map((x) => x.nume + " (" + x.n + ")").join(", ") + "." : "Nimeni nu are sub " + MIN_PAUZE + " pauze."));
          radacina.appendChild(el("p", "who", peste8.length ? "Peste " + MAX_PAUZE + " pauze, fără permisiune specială (" + peste8.length + "): " + peste8.map((x) => x.nume + " (" + x.nAlt + ")").join(", ") + "." : "Nimeni nu are peste " + MAX_PAUZE + " pauze, în afara celor care au această permisiune."));
          const fara = c.angs.filter((x) => ore.has(x.id) && !per.has(x.id) && !scutiti.has(x.id)).map((x) => x.nume);
          if (fara.length) radacina.appendChild(el("p", "who", "Au ore în orar, dar nu au serviciu și nu sunt scutiți (" + fara.length + "): " + fara.join(", ") + "."));
          radacina.appendChild(el("h3", "", "Acoperirea zonelor"));
          const w1 = el("div", "gr-w"); const t1 = document.createElement("table"); t1.className = "gr-t"; w1.appendChild(t1);
          const h1 = document.createElement("thead"); const r1 = document.createElement("tr"); ["Zona", "Locuri", "Completate", "Libere", "Persoane diferite"].forEach((x) => { const th = document.createElement("th"); th.textContent = x; r1.appendChild(th); }); h1.appendChild(r1); t1.appendChild(h1);
          const b1 = document.createElement("tbody");
          zoneRap.forEach((x) => { const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = (x.z.sediu === "Centru" ? "Centru · " : "") + etZona(x.z); tr.appendChild(th); [x.total, x.umplute, x.gol, x.persoane].forEach((v, i) => { const td = document.createElement("td"); td.textContent = String(v); if (i === 2 && v) td.className = "gol"; tr.appendChild(td); }); b1.appendChild(tr); });
          t1.appendChild(b1); radacina.appendChild(w1);
          radacina.appendChild(el("h3", "", "Pe fiecare persoană"));
          const w2 = el("div", "gr-w"); const t2 = document.createElement("table"); t2.className = "gr-t rap"; w2.appendChild(t2);
          const h2 = document.createElement("thead"); const r2 = document.createElement("tr"); ["Nr. crt.", "Persoana", "Ore în orar", "Pauze de serviciu", "Zile cu serviciu", "Unde face serviciu", "Cel mai lung bloc", "Observații"].forEach((x) => { const th = document.createElement("th"); th.textContent = x; r2.appendChild(th); }); h2.appendChild(r2); t2.appendChild(h2);
          const b2 = document.createElement("tbody");
          const antetCsv = ["Nr. crt.", "Persoana", "Ore în orar", "Pauze de serviciu", "Zile cu serviciu pe întreaga zi", "Zile cu serviciu", "Unde face serviciu", "Cel mai lung bloc de pauze", "Observații"];
          const csv = [antetCsv];
          date.forEach((x, i) => {
            const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = x.eticheta || x.nume; faLinkPersoana(th, c, x.id);
            const cel = (t, cl) => { const td = document.createElement("td"); td.textContent = t; if (cl) td.className = cl; return td; };
            tr.appendChild(cel(String(i + 1), "n")); tr.appendChild(th); tr.appendChild(cel(String(x.ore), "n"));
            tr.appendChild(cel([x.n ? String(x.n) : "", x.nz ? pl(x.nz, "zi", "zile") + " întregi" : ""].filter(Boolean).join("\n") || "0", "n"));
            tr.appendChild(cel(x.zile)); tr.appendChild(cel(x.locuri.join("\n")));
            tr.appendChild(cel(x.bloc ? pl(x.bloc, "pauză", "pauze") : "–", "n")); tr.appendChild(cel(x.obs.join("; "), x.sub || x.deasupra ? "rap-obs" : ""));
            b2.appendChild(tr);
            csv.push([i + 1, x.nume, x.ore, x.n, x.nz, x.zile, x.locuri.join(" | "), x.bloc || "", x.obs.join("; ")]);
          });
          t2.appendChild(b2); radacina.appendChild(w2);
          lista.appendChild(radacina);
          const ctl = el("div", "ctl");
          const bC = el("button", "secondary", "⬇ Descarcă tabelul (CSV, se deschide în Excel)"); bC.type = "button";
          const bP = el("button", "secondary", "🖨 Tipărește raportul"); bP.type = "button";
          ctl.append(bC, bP); lista.insertBefore(ctl, radacina);
          bC.addEventListener("click", () => {
            const cmp = (v) => { const t = String(v).replace(/"/g, '""'); return /[;"\n]/.test(t) ? '"' + t + '"' : t; };
            const text = "\ufeff" + csv.map((r) => r.map(cmp).join(";")).join("\r\n");
            const blob = new Blob([text], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = "raport-serviciu-pe-scoala-" + c.a.denumire.replace(/[^0-9A-Za-z]+/g, "-") + ".csv";
            __lab(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
          });
          bP.addEventListener("click", () => { document.body.classList.add("tipar-raport"); const sfarsit = () => { document.body.classList.remove("tipar-raport"); window.removeEventListener("afterprint", sfarsit); }; __ascult(window, "afterprint", sfarsit); window.print(); });
        });
      }
  function formCelula(c, z, zi, pauza, schimb) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", z.corp + (z.denumire !== z.corp ? " · " + z.denumire : "") + " · " + ZILE_SC[zi] + " · " + (pauza ? "pauza " + PAUZE_ET[pauza] + " (" + textPauza(pauza) + ")" : schimb === "dimineata" ? "dimineața (" + intervalSchimbZ(c.zone, z, "dimineata") + ")" : "după-amiaza (" + intervalSchimbZ(c.zone, z, "dupa_amiaza") + ")")));
        const { rows, nume } = celulaGrafic(c, z, zi, pauza, schimb);
        if (!rows.length) box.appendChild(el("p", "who", "Nimeni de serviciu."));
        rows.forEach((r) => {
          const rd = el("div", "ang-rand citire"); rd.appendChild(el("div", "ang-nume", (nume.get(r.angajat_id) || "?") + (r.nota ? " (" + r.nota + ")" : "")));
          const d = el("button", "mic secondary", "Scoate"); d.type = "button";
          d.addEventListener("click", async () => { const { error } = await db.from("serviciu_grafic").delete().eq("id", r.id); if (error) return mesajServ("Nu am putut scoate."); mesajServ("Persoana a fost scoasă.", true); desenezServiciu(); });
          rd.appendChild(el("div", "ctl")).appendChild(d); box.appendChild(rd);
        });
        box.appendChild(el("label", "", pauza || z.tip === "fix" ? "Adaugă persoana (doar cei disponibili conform criteriilor)" : "Adaugă persoana"));
        const s = document.createElement("select"); s.add(new Option("Se calculează disponibilitatea…", "")); box.appendChild(s);
        const info = el("p", "who", ""); box.appendChild(info);
        const aici = new Set(rows.map((r) => r.angajat_id));
        (async () => {
          const orar = await orarAnMem(c.a);
          s.replaceChildren(new Option("Alege…", ""));
          if (!orar || !orar.length) { c.angs.forEach((x) => { if (!aici.has(x.id)) s.add(new Option(x.etichetaCod || x.eticheta || x.nume, x.id)); }); info.textContent = "Orarul nu a putut fi citit, de aceea sunt afișate toate persoanele."; return; }
          const lista = candidatiCelula(c, orar, z, zi, pauza).filter((x) => !aici.has(x.t));
          const buni = lista.filter((x) => x.tr >= 0 && !x.ocupat).sort((p, q) => p.tr - q.tr || p.incar - q.incar || p.nume.localeCompare(q.nume, "ro"));
          const alti = lista.filter((x) => x.tr < 0 && !x.ocupat).sort((p, q) => p.nume.localeCompare(q.nume, "ro"));
          const ocupati = lista.filter((x) => x.ocupat).length;
          const grup = (eticheta, arr, text) => { if (!arr.length) return; const g = document.createElement("optgroup"); g.label = eticheta; arr.forEach((x) => g.appendChild(new Option(x.nume + " — " + text(x), x.t))); s.appendChild(g); };
          const pl = (n) => n + (n === 1 ? " pauză" : " pauze");
          grup(z.tip === "invatatori" ? "Învățători ai claselor din zonă (" + buni.length + ")" : "Disponibili conform criteriilor (" + buni.length + ")", buni, (x) => x.et + (pauza && x.incar >= x.max ? "; are deja " + pl(x.incar) + ", peste limită" : pauza ? "; are acum " + pl(x.incar) : ""));
          grup("Alte persoane (nu respectă criteriile)", alti, (x) => x.motiv);
          info.textContent = (buni.length ? "" : "Nu este nimeni disponibil conform criteriilor; poți alege din lista „Alte persoane”. ") + (pauza ? "La alegerea manuală se poate depăși limita de pauze. " : "") + (ocupati ? ocupati + (ocupati === 1 ? " persoană nu apare, pentru că are deja serviciu la aceeași pauză în altă zonă." : " persoane nu apar, pentru că au deja serviciu la aceeași pauză în altă zonă.") : "");
        })();
        const ctl = el("div", "ctl"); const ok = el("button", "", "Adaugă"); ok.type = "button"; const nu = el("button", "secondary", "Închide"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl); nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          if (!s.value) return mesajServ("Alege persoana."); ok.disabled = true;
          const { error } = await db.from("serviciu_grafic").insert({ an_id: c.a.id, zona_id: z.id, zi, pauza: pauza || null, schimb: schimb || null, angajat_id: s.value, manual: true });
          if (error) { ok.disabled = false; return mesajServ(error.code === "23505" ? "Persoana este deja trecută aici." : "Nu am putut adăuga."); }
          mesajServ("Persoana a fost adăugată.", true); desenezServiciu();
        });
        box.scrollIntoView({ block: "nearest" });
      }
  async function copieGraficServ(an, motiv) {
        try {
          const rows = await toate(() => db.from("serviciu_grafic").select("zona_id, zi, pauza, schimb, angajat_id, manual, nota").eq("an_id", an.id).order("id"));
          if (!rows.length) return true;
          const { error } = await db.from("serviciu_grafic_copii").insert({ an_id: an.id, motiv, randuri: rows, nr_randuri: rows.length });
          return !error;
        } catch (e) { return false; }
      }
  function confirmaGenerareServ(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Generezi din nou graficul?"));
        box.appendChild(el("p", "who", "Graficul curent va fi înlocuit cu unul nou, calculat din orar. Serviciul se poate schimba pentru mulți colegi, care îl văd în „Orarul meu” și primesc notificări după el."));
        box.appendChild(el("p", "who", "Căsuțele completate sau modificate manual se păstrează. Înainte de înlocuire se salvează o copie a graficului de acum, la „Versiuni anterioare”, de unde poți reveni. Se arată întâi o previzualizare; nu se schimbă nimic până nu confirmi încă o dată."));
        const lab = el("label", "ccc-bifa"); const cb = document.createElement("input"); cb.type = "checkbox"; lab.append(cb, document.createTextNode(" Înțeleg că graficul curent va fi înlocuit"));
        box.appendChild(lab);
        const ctl = el("div", "ctl"); const ok = el("button", "", "Calculează graficul nou"); ok.type = "button"; ok.disabled = true;
        const nu = el("button", "secondary", "Renunță"); nu.type = "button"; ctl.append(ok, nu); box.appendChild(ctl);
        cb.addEventListener("change", () => { ok.disabled = !cb.checked; });
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", () => previzualizeazaGrafic(c));
        box.scrollIntoView({ block: "nearest" });
      }
  async function arataVersiuniServ(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Versiuni anterioare ale graficului"));
        const info = el("p", "who", "Se încarcă…"); box.appendChild(info);
        const inchide = el("button", "secondary", "Închide"); inchide.type = "button"; inchide.addEventListener("click", () => zona.replaceChildren());
        const { data, error } = await db.from("serviciu_grafic_copii").select("id, creat_la, motiv, nr_randuri").eq("an_id", c.a.id).order("creat_la", { ascending: false }).order("id", { ascending: false }).limit(15);
        if (error) { info.textContent = "Versiunile nu au putut fi încărcate."; box.appendChild(inchide); return; }
        info.textContent = data.length ? "Înainte de fiecare înlocuire a graficului se salvează automat o copie (ultimele 15). Restaurarea înlocuiește graficul de acum, care se salvează și el ca versiune." : "Nu există încă versiuni anterioare. Se salvează automat câte una înainte de fiecare înlocuire a graficului.";
        const fmt = (t) => dataOraPlatforma(t);
        data.forEach((v) => {
          const rd = el("div", "ver-rand"); box.appendChild(rd);
          const arata = () => {
            rd.replaceChildren(el("span", "", fmt(v.creat_la) + " · " + (v.motiv || "copie") + (v.nr_randuri ? " · " + v.nr_randuri + " rânduri" : "")));
            if (c.poate) { const b = el("button", "secondary", "Restaurează"); b.type = "button"; b.addEventListener("click", intreaba); rd.appendChild(b); }
          };
          const intreaba = () => {
            rd.replaceChildren(el("span", "", "Graficul de acum va fi înlocuit cu versiunea din " + fmt(v.creat_la) + ". Confirmi?"));
            const da = el("button", "", "Da, restaurează"), nu = el("button", "secondary", "Nu"); da.type = nu.type = "button";
            nu.addEventListener("click", arata);
            da.addEventListener("click", async () => {
              da.disabled = nu.disabled = true;
              const { data: n, error: e } = await db.rpc("restaureaza_grafic_serviciu", { p_copie: v.id });
              if (e) { da.disabled = nu.disabled = false; return mesajServ("Graficul nu a putut fi restaurat. Încearcă din nou."); }
              zona.replaceChildren(); mesajServ("Graficul a fost restaurat (" + n + " rânduri).", true); desenezServiciu();
            });
            rd.append(da, nu);
          };
          arata();
        });
        box.appendChild(inchide);
        box.scrollIntoView({ block: "nearest" });
      }
  async function previzualizeazaGrafic(c) {
        const zona = $("serviciu-form"); zona.replaceChildren();
        const box = el("div", "ang-form"); zona.appendChild(box);
        box.appendChild(el("h3", "", "Graficul propus"));
        box.appendChild(el("p", "who", "Se citește orarul și se calculează…"));
        const orar = await orarAn(c.a);
        if (!orar || !orar.length) { box.replaceChildren(el("h3", "", "Graficul propus"), el("p", "who", orar ? "Nu există orar pentru " + c.a.denumire + "." : "Orarul nu a putut fi încărcat.")); return; }
        const r = genereazaGrafic({ zone: c.zone, clase: c.clase, orar, scutiti: c.scutiti, persoane: c.persoane, angs: c.angs, fixe: c.grafic.filter((g) => g.manual), diriginti: c.diriginti });
        const nume = r.nume;
        box.replaceChildren(el("h3", "", "Graficul propus"));
        box.appendChild(el("p", "who", "Previzualizare: " + r.out.length + " rânduri noi" + (r.lipsa.length ? ", " + r.lipsa.length + " locuri rămase neacoperite" : ", toate locurile sunt acoperite") + ". Nu se salvează nimic până nu confirmi."));
        if (c.grafic.length) {
          const cheie = (g) => [g.zona_id, g.zi, g.pauza || "", g.schimb || "", g.angajat_id].join("|");
          const vechi = new Set(c.grafic.map(cheie)), nou = new Set(c.grafic.filter((g) => g.manual).concat(r.out).map(cheie)), schimbati = new Set();
          vechi.forEach((k) => { if (!nou.has(k)) schimbati.add(k.split("|")[4]); }); nou.forEach((k) => { if (!vechi.has(k)) schimbati.add(k.split("|")[4]); });
          const total = new Set(c.grafic.map((g) => g.angajat_id).concat(r.out.map((g) => g.angajat_id))).size;
          box.appendChild(el("p", "who", schimbati.size ? "⚠️ Față de graficul actual, serviciul se schimbă pentru " + schimbati.size + " din " + total + (total === 1 ? " persoană." : " persoane.") : "Graficul nou este identic cu cel de acum."));
        }
        const sedFix = c.zone.filter((z) => z.tip === "fix" && !c.persoane.some((p) => p.zona_id === z.id && p.tip === "pool"));
        sedFix.forEach((z) => box.appendChild(el("p", "who", "⚠️ Pentru " + z.corp + (z.denumire !== z.corp ? " · " + z.denumire : "") + " nu ai adăugat persoanele care pot face serviciu (butonul „Persoane” de la fila „Zone și clase”). Până atunci toate pauzele de acolo rămân de completat.")));
        (r.sub.length ? r.capac : []).filter((x) => x.persoane && x.locuri / x.persoane < r.minim).forEach((x) => box.appendChild(el("p", "who", "⚠️ " + x.sediu + ": sunt " + x.locuri + " locuri la pauze pentru " + x.persoane + " persoane care predau în principal acolo (în medie " + (Math.round(x.locuri / x.persoane * 10) / 10).toString().replace(".", ",") + " pauze). Pentru " + r.minim + " pauze fiecăruia ar fi nevoie de " + x.persoane * r.minim + " locuri.")));
        if (r.sub.length) {
          box.appendChild(el("h3", "", "Persoane cu mai puțin de " + r.minim + " pauze (" + r.sub.length + ")"));
          r.sub.forEach((x) => box.appendChild(el("div", "who", (nume.get(x.t) || "?") + " — " + x.n + (x.n === 1 ? " pauză" : " pauze") + (x.posibile < r.minim ? " (orarul lui se potrivește cu doar " + x.posibile + " pauze din zone)" : " (locurile potrivite sunt necesare și altora care au tot puține)"))));
          box.appendChild(el("p", "who", "Cum poți rezolva: (1) crești numărul de supraveghetori la o zonă din clădirea respectivă, la „Administrare serviciu pe școală”, fila „Zone și clase”; (2) treci persoana la „Scutiri”, dacă nu trebuie să facă serviciu; (3) după salvare, completezi manual din căsuțele graficului."));
        }
        if (r.deasupra.length) {
          box.appendChild(el("h3", "", "Persoane cu mai mult de " + r.maxim + " pauze (" + r.deasupra.length + ")"));
          r.deasupra.forEach((x) => box.appendChild(el("div", "who", (nume.get(x.t) || "?") + " — " + x.n + " pauze (din cauza căsuțelor completate manual)")));
        }
        const det = document.createElement("details"); det.appendChild(el("summary", "who", "Încărcarea fiecărei persoane"));
        const toti = new Set([...r.load.keys(), ...r.zileInv.keys()]);
        [...toti].sort((p, q) => ((r.load.get(q) || 0) + (r.zileInv.get(q) || 0)) - ((r.load.get(p) || 0) + (r.zileInv.get(p) || 0)) || (nume.get(p) || "").localeCompare(nume.get(q) || "", "ro")).forEach((t) => {
          const parti = []; if (r.load.get(t)) parti.push(r.load.get(t) + " pauze"); if (r.zileInv.get(t)) parti.push(r.zileInv.get(t) + (r.zileInv.get(t) === 1 ? " zi" : " zile"));
          det.appendChild(el("div", "who", (nume.get(t) || "?") + " — " + parti.join(", ")));
        });
        box.appendChild(det);
        const alese = new Map();
        if (r.lipsa.length) {
          box.appendChild(el("h3", "", "Locuri fără supraveghetor"));
          box.appendChild(el("p", "who", "Fiecare loc este doar pentru pauza arătată, nu pentru toată ziua. Îți propun persoane care au oră în apropiere în acea clădire, cu încărcarea lor. Poți alege acum sau poți lăsa gol și completa mai târziu."));
          r.lipsa.forEach((l, i) => {
            const et = l.z.corp + (l.z.denumire !== l.z.corp ? " · " + l.z.denumire : "") + " · " + ZILE_SC[l.zi] + " · " + (l.k ? "pauza " + PAUZE_ET[l.k] : l.schimb === "dimineata" ? "dimineața" : l.schimb === "dupa_amiaza" ? "după-amiaza" : "toată ziua");
            box.appendChild(el("label", "", et));
            const s = document.createElement("select"); s.add(new Option(l.sugestii.length ? "— lasă gol —" : "— nicio persoană disponibilă —", ""));
            l.sugestii.forEach((t) => s.add(new Option((nume.get(t) || "?") + " · " + (r.load.get(t) || 0) + " pauze", t)));
            s.addEventListener("change", () => alese.set(i, s.value)); box.appendChild(s);
          });
        }
        const ctl = el("div", "ctl");
        const ok = el("button", "", c.grafic.length ? "Înlocuiește graficul" : "Salvează graficul"); ok.type = "button";
        const nu = el("button", "secondary", "Renunță"); nu.type = "button";
        ctl.append(ok, nu); box.appendChild(ctl);
        nu.addEventListener("click", () => zona.replaceChildren());
        ok.addEventListener("click", async () => {
          ok.disabled = true;
          if (c.grafic.length && !(await copieGraficServ(c.a, "înainte de înlocuire"))) { ok.disabled = false; return mesajServ("Copia de siguranță nu a putut fi făcută, așa că graficul nu a fost schimbat. Încearcă din nou."); }
          const extra = []; alese.forEach((t, i) => { if (t) { const l = r.lipsa[i]; extra.push({ zona_id: l.z.id, zi: l.zi, pauza: l.k || (l.z.tip === "fix" ? 1 : null), schimb: l.schimb || null, angajat_id: t, nota: null, manual: true }); } });
          const { error: e1 } = await db.from("serviciu_grafic").delete().eq("an_id", c.a.id).eq("manual", false);
          if (e1) { ok.disabled = false; return mesajServ("Graficul vechi nu a putut fi șters."); }
          const rows = r.out.map((x) => ({ ...x, an_id: c.a.id, manual: false })).concat(extra.map((x) => ({ ...x, an_id: c.a.id })));
          for (let i = 0; i < rows.length; i += 300) {
            const { error } = await db.from("serviciu_grafic").insert(rows.slice(i, i + 300));
            if (error) { ok.disabled = false; return mesajServ("Graficul nu a putut fi salvat complet. Generează din nou."); }
          }
          zona.replaceChildren(); mesajServ("Graficul a fost salvat (" + rows.length + " rânduri)." + (c.grafic.length ? " Versiunea anterioară se păstrează la „Versiuni anterioare”." : ""), true); desenezServiciu();
        });
      }
  $("inapoi-pontaj").addEventListener("click", arataPrincipal);
  $("inapoi-admin").addEventListener("click", () => {
        $("ang-form-loc").replaceChildren();
        mesajPontaj("");
        arataPrincipal();
      });
  $("inapoi-str").addEventListener("click", arataPrincipal);
  $("str-an").addEventListener("change", desenezStructura);
  return {
    intra: {
      azi: () => deschideAzi(), orar: () => deschideOrar(), pontaj: () => deschidePontaj(), administrare: () => deschideAdministrare(),
      structura: () => incarcaStructuraModul(), altfel: (o) => deschideAltfel(o), serviciu: () => deschideServiciu(), cereri: (o) => deschideCereri(o)
    },
    curata: () => { __curat.splice(0).forEach((f) => { try { f(); } catch (_) { /* nimic */ } }); }
  };
}
