// Tipărirea cererii către consiliul de administrație și a referatului către director (decontarea navetei).
// Alb-negru, A4. Numărul din Registrul contabilitate se ia la prima tipărire (în baza de date) și e același pe ambele.
import { db, h, azi, fmtData, LUNI } from "../core.js?v=20261225j";

const BUCKET = "date-personale";
const SCOALA = "Liceul Tehnologic „Victor Mihăilescu Craiu” Belcești";
const lei = (n) => (Math.round(Number(n) * 100) / 100).toFixed(2).replace(".", ",");
const punct = "………………";

function incarcaImagini(urls) {
  return Promise.all(urls.map((u) => new Promise((ok) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; i.className = "tn-poza";
  }))).then((l) => l.filter(Boolean));
}

async function poze(uid, cod) {
  const ls = await db.storage.from(BUCKET).list(uid + "/" + cod, { limit: 20, sortBy: { column: "name", order: "asc" } });
  const cai = (ls.data || []).filter((f) => f.name).map((f) => uid + "/" + cod + "/" + f.name);
  if (!cai.length) return [];
  const sg = await db.storage.from(BUCKET).createSignedUrls(cai, 600);
  return incarcaImagini((sg.data || []).filter((x) => x.signedUrl).map((x) => x.signedUrl));
}

function functii(d) {
  const u = [...new Set((d.locuri || []).map((l) => l.functie).filter(Boolean))];
  return u.length ? u.join(" și ") : punct;
}

function antet(d) {
  return h("div", { class: "tn-nr", text: "Nr. " + d.nr + " din " + fmtData(d.data) + " (Registrul contabilitate)" });
}

function cerere(d) {
  const luna = new Date(d.luna + "T00:00:00");
  const lunaTxt = LUNI[luna.getMonth()], anul = luna.getFullYear();
  const sub = d.sex === "f" ? "Subsemnata" : d.sex === "m" ? "Subsemnatul" : "Subsemnatul(a)";
  const ang = d.sex === "f" ? "angajată" : d.sex === "m" ? "angajat" : "angajat(ă)";
  const loc = (d.locuri || []).map((l) => l.zile + " zile/săptămână la structura " + l.loc).join(", ");
  const masina = d.mod_transport !== "comun";
  const caseta = (x, bifat) => h("div", { class: "tn-caseta" }, h("span", { class: "tn-chenar", text: bifat ? "✕" : "" }), " " + x);
  const lista = [];
  if (d.mod_transport === "comun") lista.push("copie act de identitate", "copie abonament + bon fiscal în original; bilete de călătorie");
  else {
    lista.push("copie act de identitate");
    lista.push(d.masina_a_cui === "alta" ? "copie a certificatului de înmatriculare al autoturismului și contract de comodat (autoturismul este înmatriculat pe o altă persoană)"
      : d.masina_a_cui === "familie" ? "copie a certificatului de înmatriculare al autoturismului (înmatriculat pe o persoană din familie)"
      : "copie a certificatului de înmatriculare al autoturismului");
    lista.push("bon/bonuri combustibil cu CUI 17130374 / la valoarea abonamentului tren");
  }
  const titluVar = d.mod_transport === "comun" ? "Se circulă cu mijloc de transport în comun:"
    : d.mod_transport === "auto_preferat" ? "Există mijloc de transport în comun, dar prefer să circul cu autoturismul (se solicită contravaloarea abonamentului):"
    : "Nu există mijloc de transport în comun și navetez cu autoturismul (se solicită 7,5 litri combustibil la 100 km parcurși):";
  return h("div", { class: "tn-pagina" },
    h("div", { class: "tn-dreapta" }, h("div", { text: "Aprobat în consiliul de administrație" }), h("div", { text: "din data de ……………………" })),
    antet(d),
    h("div", { class: "tn-dreapta tn-catre", text: "Domnului Director al " + SCOALA }),
    h("p", { class: "tn-salut", text: "Domnule Director," }),
    h("p", { class: "tn-text", text: sub + " " + d.nume + ", posesor al actului de identitate seria " + d.ci_serie + ", nr. " + d.ci_numar + ", CNP " + d.cnp + ", " + ang + " al " + SCOALA + ", pe funcția de " + functii(d) + ", menționez că îmi desfășor activitatea " + loc + ", și solicit spre aprobare în consiliul de administrație al " + SCOALA + " suma cheltuielilor pentru navetă pe luna " + lunaTxt + ", anul " + anul + ", în cuantum de " + lei(d.suma) + " lei, reprezentând contravaloarea:" }),
    caseta("abonament", false), caseta("bilete de călătorie", false),
    caseta("combustibil calculat în limita a 7,5 litri la 100 km parcurși / la valoarea abonamentului tren", masina),
    h("p", { class: "tn-text", text: "Anexez următoarele documente doveditoare. " + titluVar }),
    h("ul", { class: "tn-lista" }, ...lista.map((x) => h("li", { text: x }))),
    h("div", { class: "tn-semn" }, h("div", { text: "Data: " + fmtData(azi()) }), h("div", { text: "Semnătura: ……………………………" })),
    h("p", { class: "tn-gdpr", text: "Am luat la cunoștință că informațiile din cererea depusă și din actele anexate la aceasta vor fi prelucrate de instituție în scopul și pentru îndeplinirea atribuțiilor legale ale instituției, cu respectarea prevederilor Regulamentului (UE) 2016/679 privind protecția persoanelor fizice în ceea ce privește prelucrarea datelor cu caracter personal și libera circulație a acestor date." }));
}

function referat(d) {
  const luna = new Date(d.luna + "T00:00:00");
  const sub = d.sex === "f" ? "Subsemnata" : d.sex === "m" ? "Subsemnatul" : "Subsemnatul(a)";
  const bonuri = d.bonuri || [];
  const jumatate = Math.max(5, Math.ceil(bonuri.length / 2));
  const celula = (i) => { const b = bonuri[i]; return [h("td", { text: b ? String(i + 1) + "." : "" }), h("td", { text: b ? b.serie || "" : "" }), h("td", { class: "tn-dr", text: b ? lei(b.valoare) : "" })]; };
  const randuri = [];
  for (let i = 0; i < jumatate; i++) randuri.push(h("tr", null, ...celula(i), ...celula(i + jumatate)));
  return h("div", { class: "tn-pagina" },
    antet(d),
    h("h1", { text: "Referat" }),
    h("p", { class: "tn-text", text: sub + " " + d.nume + ", având funcția de " + functii(d) + ", la " + SCOALA + ", în temeiul " + (d.temei || punct) + ", solicit decontarea contravalorii călătoriilor din localitatea de reședință " + d.localitate + " la locul de muncă, comuna Belcești, și de la locul de muncă în localitatea de reședință, pentru luna " + LUNI[luna.getMonth()] + ", număr de zile " + d.zile + ", anul " + luna.getFullYear() + ", conform pontajului zilnic efectuat de conducerea unității de învățământ, hotărârii consiliului de administrație al unității de învățământ și hotărârii consiliului local Belcești." }),
    h("p", { class: "tn-text", text: "Anexez prezentei bonurile fiscale / abonamentul / biletele de călătorie:" }),
    h("table", { class: "tn-tabel" },
      h("thead", null, h("tr", null, ...["Nr. crt.", "Seria / numărul", "Valoare (lei)", "Nr. crt.", "Seria / numărul", "Valoare (lei)"].map((t) => h("th", { text: t })))),
      h("tbody", null, ...randuri)),
    h("p", { class: "tn-total" }, "Total: ", h("b", { text: lei(d.suma) + " lei" })),
    h("div", { class: "tn-semn" }, h("div", { text: "Data: " + fmtData(azi()) }), h("div", { text: "Semnătura: ……………………………" })));
}

async function anexe(uid, d) {
  const tipuri = [["buletin", "Copie act de identitate"]];
  if (d.mod_transport !== "comun") tipuri.push(["masina", "Copie certificat de înmatriculare"]);
  if (d.mod_transport !== "comun" && d.masina_a_cui === "alta") tipuri.push(["comodat", "Contract de comodat"]);
  const pagini = [];
  for (const [cod, titlu] of tipuri) {
    const ims = await poze(uid, cod);
    if (!ims.length) { pagini.push(h("div", { class: "tn-pagina tn-anexa" }, antet(d), h("h2", { text: "Anexă: " + titlu }), h("p", { class: "tn-text", text: "Documentul nu a fost încărcat în platformă; se atașează manual." }))); continue; }
    pagini.push(h("div", { class: "tn-pagina tn-anexa" }, antet(d), h("h2", { text: "Anexă: " + titlu }), h("div", { class: "tn-poze" }, ...ims)));
  }
  return pagini;
}

// tip: "cerere" sau "referat". Întoarce un mesaj de eroare (text) sau null dacă s-a deschis tipărirea.
export async function tipareste(luna, tip) {
  const { data: d, error } = await db.rpc("naveta_documente", { p_luna: luna });
  if (error || !d) return (error && error.message && error.message.length < 200) ? error.message : "Documentul nu a putut fi pregătit. Încearcă din nou.";
  const uid = (await db.auth.getUser()).data.user.id;
  const vechi = document.getElementById("tipar-naveta"); if (vechi) vechi.remove();
  const doc = h("div", { id: "tipar-naveta" });
  if (tip === "cerere") doc.append(cerere(d));
  else { doc.append(referat(d)); for (const p of await anexe(uid, d)) doc.append(p); }
  document.body.append(doc);
  const pagina = document.createElement("style"); pagina.id = "tipar-naveta-pagina"; pagina.textContent = "@page { size: A4 portrait; margin: 18mm; }"; document.head.append(pagina);
  document.body.classList.add("tipar-naveta");
  const curata = () => { document.body.classList.remove("tipar-naveta"); const x = document.getElementById("tipar-naveta"); if (x) x.remove(); const y = document.getElementById("tipar-naveta-pagina"); if (y) y.remove(); window.removeEventListener("afterprint", curata); };
  window.addEventListener("afterprint", curata);
  window.print();
  setTimeout(() => { if (document.body.classList.contains("tipar-naveta") && !window.matchMedia("print").matches) curata(); }, 60000);
  return null;
}
