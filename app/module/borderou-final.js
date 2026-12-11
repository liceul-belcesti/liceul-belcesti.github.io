// Borderoul final pe disciplină: elevii pe clase, nota fiecărui evaluator, nota finală și semnăturile evaluatorilor.
// Tabel aerisit: fără linii între elevi, doar spațiu; cu previzualizare, tipărire și Excel. Doar conducerea, după aprobarea rezultatelor.
import { db, h, fmtData } from "../core.js?v=20261209zh";
import { previzualizeazaDoc, esc, nz } from "./stat-fise.js?v=20261209zh";

const ro = (x, y) => x.localeCompare(y, "ro", { numeric: true });
const TIP = { en: "Evaluarea Națională", bac: "Bacalaureat" };

const CSS_BF = ".cap{display:flex;align-items:center;gap:12px;margin-bottom:6px}h1{font-size:17px;text-align:center;margin:10px 0 4px;letter-spacing:.06em}.meta{margin:0 0 8px;text-align:center;line-height:1.4}" +
  "table.bf{border-collapse:separate;border-spacing:0;width:100%;margin-top:8px;font-size:11.5px}.bf th,.bf td{border:0;padding:5px 7px;text-align:left}" +
  ".bf thead th{border-top:1.5px solid #000;border-bottom:1.5px solid #000;font-size:10.5px}.bf th.n,.bf td.n{text-align:center}.bf td.nr{width:28px;color:#333}" +
  ".bf tr.cl td{padding-top:14px;padding-bottom:3px;font-weight:700;font-size:12px;border-bottom:1px solid #000}.bf td.fin{font-weight:700;font-size:13px}" +
  ".bf thead{display:table-header-group}.bf tr{page-break-inside:avoid}.bf tr.cl{page-break-after:avoid}" +
  ".rez{margin:10px 0 0;font-size:11px}.nota-jos{font-size:10.5px;margin:4px 0 0}" +
  ".semne{display:flex;flex-wrap:wrap;gap:28px;margin-top:34px;page-break-inside:avoid}.semne>div{flex:1 1 220px;line-height:1.7}.semne b{font-size:12px}.data{margin-top:22px}";

function pregateste(d) {
  const rand = (d.randuri || []).slice().sort((a, b) => ro(a.clasa || "", b.clasa || "") || ro(a.nume || "", b.nume || ""));
  const are3 = rand.some((r) => r.note && r.note[2] !== null && r.note[2] !== undefined);
  const clase = [...new Set(rand.map((r) => r.clasa))];
  const prezent = (r) => r.stare === "incarcat";
  const nota = (v) => (v === null || v === undefined ? "—" : nz(v));
  const celule = (r) => [r.note[0], r.note[1]].concat(are3 ? [r.note[2]] : []).map((v) => (prezent(r) ? nota(v) : "—")).concat([prezent(r) ? (r.nota_finala === null || r.nota_finala === undefined ? "—" : nz(r.nota_finala) + (r.depasire ? "*" : "")) : "absent"]);
  const ev = d.evaluatori || [];
  const treilea = [...new Set(rand.map((r) => r.evaluatori && r.evaluatori[2]).filter(Boolean))];
  const semne = d.grup
    ? ev.map((e) => "<div>Profesor evaluator: <b>" + esc(e.nume) + "</b><br>Semnătura: ____________________</div>").join("")
    : ev.map((e) => "<div>Profesor evaluator " + e.nr + ": <b>" + esc(e.nume) + "</b><br>Semnătura: ____________________</div>").join("") +
      (are3 && treilea.length ? "<div>Al treilea evaluator: <b>" + esc(treilea.join(", ")) + "</b><br>Semnătura: ____________________</div>" : "");
  return { rand, are3, clase, celule, semne, prezent: rand.filter(prezent).length, absent: rand.filter((r) => !prezent(r)).length, fara: rand.filter((r) => prezent(r) && (r.nota_finala === null || r.nota_finala === undefined)).length, depasiri: rand.some((r) => r.depasire) };
}

export function corpBorderouFinal(d) {
  const x = pregateste(d), nc = 4 + (x.are3 ? 3 : 2);
  const cap = "<div class=\"cap\"><img src=\"" + esc(location.origin + "/logo-scoala.jpg") + "\" alt=\"\" style=\"height:52px\"><div><b>LICEUL TEHNOLOGIC „VICTOR MIHĂILESCU CRAIU” BELCEȘTI</b></div></div>";
  const titlu = "Simulare " + (TIP[d.proba.tip] || "") + " · " + d.proba.disciplina + " · " + fmtData(d.proba.data);
  let t = "<table class=\"bf\"><thead><tr><th class=\"n\">Nr.</th><th>Elev</th><th class=\"n\">Nr. lucrare</th><th class=\"n\">Nota evaluator 1</th><th class=\"n\">Nota evaluator 2</th>" + (x.are3 ? "<th class=\"n\">Nota evaluator 3</th>" : "") + "<th class=\"n\">Nota finală</th></tr></thead><tbody>";
  x.clase.forEach((c) => {
    const l = x.rand.filter((r) => r.clasa === c);
    t += "<tr class=\"cl\"><td colspan=\"" + nc + "\">Clasa " + esc(c) + " · " + l.length + (l.length === 1 ? " elev" : " elevi") + "</td></tr>";
    l.forEach((r, i) => { const v = x.celule(r); t += "<tr><td class=\"n nr\">" + (i + 1) + "</td><td>" + esc(r.nume) + "</td><td class=\"n\">" + esc(r.nr_lucrare || "") + "</td>" + v.map((q, j) => "<td class=\"n" + (j === v.length - 1 ? " fin" : "") + "\">" + esc(q) + "</td>").join("") + "</tr>"; });
  });
  t += "</tbody></table>";
  return cap + "<h1>BORDEROU FINAL</h1><p class=\"meta\">" + esc(titlu) + "</p>" + t +
    "<p class=\"rez\">Elevi: <b>" + x.rand.length + "</b> · prezenți: <b>" + x.prezent + "</b> · absenți sau fără lucrare: <b>" + x.absent + "</b></p>" +
    (x.fara ? "<p class=\"nota-jos\">" + x.fara + (x.fara === 1 ? " lucrare nu are" : " lucrări nu au") + " încă nota finală (—).</p>" : "") +
    (x.depasiri ? "<p class=\"nota-jos\">* Nota finală este media acceptată de conducere (diferența dintre evaluatori a depășit limita).</p>" : "") +
    "<div class=\"semne\">" + x.semne + "</div><div class=\"data\">Data: ____ / ____ / ________</div>";
}

async function incarcaXlsx() {
  if (window.XLSX) return window.XLSX;
  await new Promise((ok, nu) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"; s.onload = ok; s.onerror = () => nu(new Error("XLSX")); document.head.append(s); });
  return window.XLSX;
}
async function excel(d) {
  const x = pregateste(d), X = await incarcaXlsx();
  const cap = ["Nr.", "Elev", "Clasa", "Nr. lucrare", "Nota evaluator 1", "Nota evaluator 2"].concat(x.are3 ? ["Nota evaluator 3"] : []).concat(["Nota finală"]);
  const num = (v) => (v === null || v === undefined ? "" : Number(v));
  const randuri = []; let k = 0;
  x.clase.forEach((c) => x.rand.filter((r) => r.clasa === c).forEach((r) => { k++; randuri.push([k, r.nume, r.clasa, r.nr_lucrare || "", r.stare === "incarcat" ? num(r.note[0]) : "", r.stare === "incarcat" ? num(r.note[1]) : ""].concat(x.are3 ? [r.stare === "incarcat" ? num(r.note[2]) : ""] : []).concat([r.stare === "incarcat" ? num(r.nota_finala) : "absent"])); }));
  const sem = (d.evaluatori || []).map((e) => [d.grup ? "Profesor evaluator: " + e.nume : "Profesor evaluator " + e.nr + ": " + e.nume, "", "Semnătura: ____________________"]);
  const foaie = X.utils.aoa_to_sheet([["BORDEROU FINAL"], ["Simulare " + (TIP[d.proba.tip] || "") + " · " + d.proba.disciplina + " · " + fmtData(d.proba.data)], []].concat([cap], randuri, [[], ["Elevi: " + x.rand.length + " · prezenți: " + x.prezent + " · absenți sau fără lucrare: " + x.absent], []], sem, [[], ["Data: ____ / ____ / ________"]]));
  foaie["!cols"] = [{ wch: 5 }, { wch: 34 }, { wch: 8 }, { wch: 12 }, { wch: 16 }, { wch: 16 }].concat(x.are3 ? [{ wch: 16 }] : []).concat([{ wch: 12 }]);
  const carte = X.utils.book_new(); X.utils.book_append_sheet(carte, foaie, "Borderou final");
  X.writeFile(carte, "borderou-final-" + (d.proba.tip === "bac" ? "bacalaureat" : "evaluarea-nationala") + "-" + String(d.proba.disciplina).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-") + ".xlsx");
}

// p = proba; eroare(e, text) afișează mesajul în pagină
export async function deschideBorderouFinal(p, eroare) {
  const { data: d, error } = await db.rpc("examen_borderou_final", { p_proba: p.id });
  if (error || !d) { eroare(error, "Borderoul final nu a putut fi încărcat."); return; }
  previzualizeazaDoc("Borderou final · " + d.proba.disciplina, corpBorderouFinal(d), CSS_BF, () => [
    h("button", { class: "btn neutru mic", type: "button", text: "Descarcă în Excel", onclick: () => excel(d).catch(() => eroare(null, "Exportul în Excel nu a putut porni. Verifică conexiunea la internet.")) })]);
}
