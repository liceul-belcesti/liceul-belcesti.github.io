import { createClient } from "jsr:@supabase/supabase-js@2";

const ORIGINI = ["https://liceul-belcesti.org", "https://www.liceul-belcesti.org", "https://liceul-belcesti.github.io"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINI.includes(o) ? o : ORIGINI[0],
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};
const MODEL_CLAUDE = "claude-sonnet-5-5";
const MODEL_OPENAI_IMPLICIT = "gpt-6.2-sol"; // se poate schimba din secretul OPENAI_MODEL, fără republicare
const MAX_PDF_B64 = 14_000_000; // ~10 MB
const MAX_TEXT = 200_000;
// Prețuri în dolari pe milion de tokeni (intrare, ieșire), pentru estimarea consumului
const PRET_CLAUDE: [number, number] = [2, 10];
const PRET_OPENAI_IMPLICIT: [number, number] = [2, 10];
const MESAJ_CREDIT = "Creditul API s-a terminat. Încarcă credit la platform.claude.com, Billing, apoi apasă „Am încărcat credit”.";

const GHID = `Transformi un barem de evaluare și notare (Evaluarea Națională sau Bacalaureat, România) în structura folosită de platforma școlii pentru borderoul de notare. Răspunzi DOAR cu structura cerută.

Structura:
- subiecte: lista subiectelor în ordinea din barem (de exemplu „Subiectul I”, „Subiectul al II-lea”, „Subiectul al III-lea”; dacă un subiect are părți notate separat în borderou, o parte = un subiect, de exemplu „Subiectul I, partea A”).
- itemi: fiecare item este o coloană a borderoului, adică o cerință pentru care evaluatorul trece un punctaj separat. „nume” = numărul itemului așa cum apare în barem (de exemplu „1”, „2”, „6.1”, „1.a”, „Opinia”), scurt, fără prescurtări inventate.
- puncte: punctajul maxim al itemului (număr, cu zecimale doar dacă baremul le are).
- tip: „grila” pentru itemii cu un singur răspuns corect dintre variante (a, b, c, d), notați cu tot punctajul sau 0; „rezolvare” pentru restul (inclusiv itemii cu punctaj parțial).
- raspuns: pentru „grila”, litera răspunsului corect, mică (a, b, c sau d); altfel șir gol. Dacă răspunsul corect nu reiese clar din barem, lasă șirul gol și notează în observații.
- oficiu: punctele din oficiu (de obicei 10).
Reguli:
- Respectă exact punctajele din barem; nu inventa itemi și nu uni itemi pe care baremul îi notează separat. Dacă baremul împarte un item în pași punctați separat (de exemplu 1 punct pe pas), fiecare pas poate fi un item („1.a.1”, „1.a.2”), numai dacă baremul îi punctează separat.
- Suma punctelor tuturor itemilor plus oficiul trebuie să fie 100. Dacă nu ajunge la 100, spune în observații unde ai dubii.
- La observații pune, scurt, în limba română, tot ce trebuie verificat de om (răspunsuri lipsă, puncte neclare, pagini ilizibile). Fără observații, lista rămâne goală.
- Nu folosi prescurtări în numele subiectelor.`;

const SCHEMA: any = {
  type: "object",
  properties: {
    oficiu: { type: "number" },
    subiecte: {
      type: "array",
      items: {
        type: "object",
        properties: {
          nume: { type: "string" },
          itemi: {
            type: "array",
            items: {
              type: "object",
              properties: {
                nume: { type: "string" },
                puncte: { type: "number" },
                tip: { type: "string", enum: ["rezolvare", "grila"] },
                raspuns: { type: "string" },
              },
              required: ["nume", "puncte", "tip", "raspuns"],
            },
          },
        },
        required: ["nume", "itemi"],
      },
    },
    observatii: { type: "array", items: { type: "string" } },
  },
  required: ["oficiu", "subiecte", "observatii"],
};
// Varianta strictă (OpenAI): fără proprietăți în plus, toate câmpurile obligatorii
const stricta = (n: any): any => {
  if (Array.isArray(n)) return n.map(stricta);
  if (n && typeof n === "object") {
    const o: any = {};
    for (const k of Object.keys(n)) o[k] = stricta(n[k]);
    if (o.type === "object") o.additionalProperties = false;
    return o;
  }
  return n;
};
const SCHEMA_STRICTA = stricta(SCHEMA);

Deno.serve(async (req: Request) => {
  const CORS = cors(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
  try {
    const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!, srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const cheieOpenai = Deno.env.get("OPENAI_API_KEY"), cheieClaude = Deno.env.get("ANTHROPIC_API_KEY");
    const modelOpenai = Deno.env.get("OPENAI_MODEL") || MODEL_OPENAI_IMPLICIT;

    const auth = req.headers.get("Authorization") ?? "";
    const user = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: u } = await user.auth.getUser();
    if (!u || !u.user) return json({ eroare: "Nu ești autentificat." }, 401);

    const admin = createClient(url, srv);
    const { data: p } = await admin.from("profiluri").select("roluri, activ").eq("id", u.user.id).is("sters_la", null).maybeSingle();
    const ok = p && p.activ && Array.isArray(p.roluri) && p.roluri.some((r: string) => ["administrator", "director", "director_adjunct"].includes(r));
    if (!ok) return json({ eroare: "Importul baremului este disponibil doar conducerii." }, 403);
    if (!cheieOpenai && !cheieClaude) return json({ eroare: "Importul nu este încă configurat: lipsește cheia ANTHROPIC_API_KEY (sau OPENAI_API_KEY) din Supabase." }, 503);

    const body = await req.json().catch(() => ({}));
    const disciplina = typeof body.disciplina === "string" ? body.disciplina.slice(0, 80) : "";
    const probaTip = body.tip === "bac" ? "Bacalaureat" : body.tip === "en" ? "Evaluarea Națională" : "";
    const clasa = typeof body.clasa === "string" ? body.clasa.slice(0, 20) : "";
    const probaId = typeof body.proba === "string" && /^[0-9a-f-]{36}$/i.test(body.proba) ? body.proba : null;
    const context = "Proba: " + [probaTip, disciplina, clasa ? "clasa " + clasa : ""].filter(Boolean).join(", ") + ".";

    let pdf = "", text = "";
    if (typeof body.pdf === "string" && body.pdf) {
      if (body.pdf.length > MAX_PDF_B64) return json({ eroare: "Fișierul este prea mare (maximum aproximativ 10 MB)." }, 413);
      pdf = body.pdf;
    } else if (typeof body.text === "string" && body.text.trim()) {
      text = body.text.slice(0, MAX_TEXT);
    } else return json({ eroare: "Nu am primit conținutul fișierului." }, 400);
    const cerere = context + (pdf ? " Baremul este în fișierul PDF atașat." : " Baremul este mai jos (extras dintr-un fișier Word sau Excel; celulele de tabel sunt separate prin „ | ”).\n\n" + text + "\n") + " Construiește structura baremului.";

    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 130000);
    let brut: any = null;
    let consum: { model: string; tin: number; tout: number; pret: [number, number] } | null = null;
    try {
      if (cheieOpenai) {
        const continut: any[] = [];
        if (pdf) continut.push({ type: "input_file", filename: "barem.pdf", file_data: "data:application/pdf;base64," + pdf });
        continut.push({ type: "input_text", text: cerere });
        const r = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { "Authorization": "Bearer " + cheieOpenai, "content-type": "application/json" },
          body: JSON.stringify({
            model: modelOpenai, instructions: GHID, max_output_tokens: 32000,
            input: [{ role: "user", content: continut }],
            text: { format: { type: "json_schema", name: "barem", strict: true, schema: SCHEMA_STRICTA } },
          }),
          signal: ctrl.signal,
        });
        if (!r.ok) {
          const e = await r.json().catch(() => null);
          const m = e && e.error && e.error.message ? String(e.error.message).slice(0, 200) : "";
          const cod = e && e.error && e.error.code ? String(e.error.code) : "";
          if (r.status === 401) return json({ eroare: "Cheia OpenAI configurată nu este validă." }, 502);
          if (cod === "insufficient_quota") { await admin.rpc("ai_credit_epuizat", { p_proba: probaId }); return json({ eroare: "Creditul din contul OpenAI s-a terminat sau nu e activat.", credit_epuizat: true }, 502); }
          if (r.status === 429) return json({ eroare: "Serviciul este aglomerat. Încearcă peste un minut." }, 502);
          if (r.status === 404 || cod === "model_not_found") return json({ eroare: "Modelul „" + modelOpenai + "” nu este disponibil în contul OpenAI. Pune în Supabase, la Secrets, OPENAI_MODEL cu un model disponibil." }, 502);
          return json({ eroare: "OpenAI a refuzat cererea" + (m ? ": " + m : ".") }, 502);
        }
        const j = await r.json().catch(() => null);
        if (j && j.usage) consum = { model: modelOpenai, tin: Number(j.usage.input_tokens) || 0, tout: Number(j.usage.output_tokens) || 0, pret: [Number(Deno.env.get("OPENAI_PRET_IN")) || PRET_OPENAI_IMPLICIT[0], Number(Deno.env.get("OPENAI_PRET_OUT")) || PRET_OPENAI_IMPLICIT[1]] };
        const mesaj = j && Array.isArray(j.output) ? j.output.find((o: any) => o.type === "message") : null;
        const parte = mesaj && Array.isArray(mesaj.content) ? mesaj.content.find((c: any) => c.type === "output_text") : null;
        if (parte && parte.text) { try { brut = JSON.parse(parte.text); } catch (_e) { brut = null; } }
        if (j && j.status === "incomplete") return json({ eroare: "Baremul este prea lung pentru o singură citire. Încearcă un fișier cu mai puține pagini." }, 502);
      } else {
        const continut: any[] = pdf
          ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf } }, { type: "text", text: cerere }]
          : [{ type: "text", text: cerere }];
        const r = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "x-api-key": cheieClaude!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
          body: JSON.stringify({
            model: MODEL_CLAUDE, max_tokens: 16000, system: GHID,
            tools: [{ name: "barem", description: "Structura baremului pentru borderoul de notare.", input_schema: SCHEMA }],
            tool_choice: { type: "tool", name: "barem" },
            messages: [{ role: "user", content: continut }],
          }),
          signal: ctrl.signal,
        });
        if (!r.ok) {
          const e = await r.json().catch(() => null);
          const m = e && e.error && e.error.message ? String(e.error.message) : "";
          if (/credit balance/i.test(m)) { await admin.rpc("ai_credit_epuizat", { p_proba: probaId }); return json({ eroare: MESAJ_CREDIT, credit_epuizat: true }, 502); }
          return json({ eroare: r.status === 401 ? "Cheia configurată nu este validă." : r.status === 429 ? "Serviciul este aglomerat sau limita contului a fost atinsă." : "Serviciul nu a putut citi fișierul. Încearcă din nou." }, 502);
        }
        const j = await r.json().catch(() => null);
        if (j && j.usage) consum = { model: MODEL_CLAUDE, tin: Number(j.usage.input_tokens) || 0, tout: Number(j.usage.output_tokens) || 0, pret: PRET_CLAUDE };
        const bloc = j && Array.isArray(j.content) ? j.content.find((c: any) => c.type === "tool_use" && c.name === "barem") : null;
        brut = bloc && bloc.input;
      }
    } catch (_e) {
      return json({ eroare: "Serviciul nu a răspuns la timp. Încearcă din nou sau cu un fișier mai mic." }, 502);
    } finally { clearTimeout(t); }
    // Consumul se înregistrează chiar dacă structura nu a putut fi extrasă (tokenii s-au folosit oricum)
    let credit: any = null, costUsd = 0;
    if (consum) {
      costUsd = (consum.tin * consum.pret[0] + consum.tout * consum.pret[1]) / 1_000_000;
      const { data: cr } = await admin.rpc("ai_consum_inregistreaza", { p_functie: "barem-importa", p_model: consum.model, p_in: consum.tin, p_out: consum.tout, p_cost: costUsd, p_user: u.user.id, p_proba: probaId });
      credit = cr || null;
    }
    if (!brut || !Array.isArray(brut.subiecte)) return json({ eroare: "Nu am putut extrage structura din fișier." }, 502);

    // Curățare: valori valide, în limitele platformei
    const nr = (x: unknown) => { const v = Number(x); return isFinite(v) && v >= 0 && v <= 100 ? Math.round(v * 100) / 100 : 0; };
    const subiecte = brut.subiecte.slice(0, 10).map((s: any, i: number) => ({
      nume: String(s && s.nume || "Subiectul " + (i + 1)).trim().slice(0, 60) || "Subiectul " + (i + 1),
      itemi: (Array.isArray(s && s.itemi) ? s.itemi : []).slice(0, 150).map((x: any, k: number) => {
        const grila = x && x.tip === "grila";
        const lit = String(x && x.raspuns || "").trim().toLowerCase().slice(0, 3);
        return { nume: String(x && x.nume || k + 1).trim().slice(0, 60) || String(k + 1), puncte: nr(x && x.puncte), tip: grila ? "grila" : "rezolvare", raspuns: grila && /^[a-z]{1,3}$/.test(lit) ? lit : "" };
      }),
    })).filter((s: any) => s.itemi.length);
    if (!subiecte.length) return json({ eroare: "Nu am găsit itemi în fișier." }, 502);
    const oficiu = nr(brut.oficiu);
    const total = subiecte.reduce((a: number, s: any) => a + s.itemi.reduce((b: number, x: any) => b + x.puncte, 0), 0) + oficiu;
    const observatii = (Array.isArray(brut.observatii) ? brut.observatii : []).map((x: unknown) => String(x).slice(0, 300)).slice(0, 12);
    return json({ barem: { oficiu, subiecte }, total: Math.round(total * 100) / 100, observatii, cost_usd: Math.round(costUsd * 10000) / 10000, credit });
  } catch (_e) {
    return json({ eroare: "Eroare neașteptată." }, 500);
  }
});
