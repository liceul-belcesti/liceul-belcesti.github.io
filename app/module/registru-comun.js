// Ajutoare comune pentru Registratură și Documente
import { db, h } from "../core.js?v=20261209zh";

export const DIR_REG = { intrare: "Intrare", iesire: "Ieșire" };
export const faraDiacritice = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const marime = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round((n || 0) / 1024)) + " KB");

// Data și ora în fusul României: zz/ll/aaaa, oo:mm (cu secunde dacă se cere)
export function dataOra(t, cuSecunde) {
  const p = {};
  new Intl.DateTimeFormat("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return p.day + "/" + p.month + "/" + p.year + ", " + p.hour + ":" + p.minute + (cuSecunde ? ":" + p.second : "");
}

// Un rând „Etichetă: valoare”; nimic dacă valoarea lipsește
export function linie(et, val) {
  if (val === null || val === undefined || val === "") return null;
  return h("p", { class: "rg-linie" }, h("b", { text: et + ": " }), String(val));
}

export async function descarcaFisier(f) {
  const { data, error } = await db.storage.from("registru").download(f.cale);
  if (error || !data) return false;
  const url = URL.createObjectURL(data);
  const a = h("a", { href: url, download: f.nume });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

export function butoaneFisiere(fis, laEroare) {
  return h("div", { class: "rg-fis" }, (fis || []).map((f) => {
    const b = h("button", { class: "btn neutru mic", type: "button", text: "📎 " + f.nume + " (" + marime(f.marime) + ")" });
    b.addEventListener("click", async () => { b.disabled = true; const ok = await descarcaFisier(f); b.disabled = false; if (!ok) laEroare("Fișierul nu a putut fi descărcat."); });
    return b;
  }));
}

// Descarcă un CSV (separator „;”, cu BOM ca să se deschidă corect în Excel)
export function descarcaCsv(nume, randuri) {
  const cmp = (v) => { const t = String(v).replace(/"/g, '""'); return /[;"\n]/.test(t) ? '"' + t + '"' : t; };
  const blob = new Blob(["﻿" + randuri.map((r) => r.map(cmp).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: nume });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
