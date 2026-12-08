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
const MODEL = "claude-sonnet-5-5";
const MAX_PDF_B64 = 14_000_000; // ~10 MB
const MAX_TEXT = 200_000;

const GHID = `Transformi un barem de evaluare și notare (Evaluarea Națională sau Bacalaureat, România) în structura folosită de platforma școlii pentru borderoul de notare. Răspunzi DOAR prin instrumentul „barem”.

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

const SCHEMA = {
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

Deno.serve(async (req: Request) => {
  const CORS = cors(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
  try {
    const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!, srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const cheie = Deno.env.get("ANTHROPIC_API_KEY");

    const auth = req.headers.get("Authorization") ?? "";
    const user = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: u } = await user.auth.getUser();
    if (!u || !u.user) return json({ eroare: "Nu ești autentificat." }, 401);

    const admin = createClient(url, srv);
    const { data: p } = await admin.from("profiluri").select("roluri, activ").eq("id", u.user.id).is("sters_la", null).maybeSingle();
    const ok = p && p.activ && Array.isArray(p.roluri) && p.roluri.some((r: string) => ["administrator", "director", "director_adjunct"].includes(r));
    if (!ok) return json({ eroare: "Importul baremului este disponibil doar conducerii." }, 403);
    if (!cheie) return json({ eroare: "Importul nu este încă configurat: lipsește cheia ANTHROPIC_API_KEY din Supabase." }, 503);

    const body = await req.json().catch(() => ({}));
    const disciplina = typeof body.disciplina === "string" ? body.disciplina.slice(0, 80) : "";
    const probaTip = body.tip === "bac" ? "Bacalaureat" : body.tip === "en" ? "Evaluarea Națională" : "";
    const clasa = typeof body.clasa === "string" ? body.clasa.slice(0, 20) : "";
    const context = "Proba: " + [probaTip, disciplina, clasa ? "clasa " + clasa : ""].filter(Boolean).join(", ") + ".";

    let continut: any[];
    if (typeof body.pdf === "string" && body.pdf) {
      if (body.pdf.length > MAX_PDF_B64) return json({ eroare: "Fișierul este prea mare (maximum aproximativ 10 MB)." }, 413);
      continut = [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data: body.pdf } },
        { type: "text", text: context + " Baremul este în fișierul PDF atașat. Construiește structura baremului." },
      ];
    } else if (typeof body.text === "string" && body.text.trim()) {
      continut = [{ type: "text", text: context + " Baremul este mai jos (extras dintr-un fișier Word sau Excel; celulele de tabel sunt separate prin „ | ”).\n\n" + body.text.slice(0, MAX_TEXT) + "\n\nConstruiește structura baremului." }];
    } else return json({ eroare: "Nu am primit conținutul fișierului." }, 400);

    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 130000);
    let r: Response;
    try {
      r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": cheie, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({
          model: MODEL, max_tokens: 16000, system: GHID,
          tools: [{ name: "barem", description: "Structura baremului pentru borderoul de notare.", input_schema: SCHEMA }],
          tool_choice: { type: "tool", name: "barem" },
          messages: [{ role: "user", content: continut }],
        }),
        signal: ctrl.signal,
      });
    } catch (_e) {
      return json({ eroare: "Serviciul nu a răspuns la timp. Încearcă din nou sau cu un fișier mai mic." }, 502);
    } finally { clearTimeout(t); }
    if (!r.ok) return json({ eroare: r.status === 401 ? "Cheia configurată nu este validă." : r.status === 429 ? "Serviciul este aglomerat sau limita contului a fost atinsă." : "Serviciul nu a putut citi fișierul. Încearcă din nou." }, 502);
    const j = await r.json().catch(() => null);
    const bloc = j && Array.isArray(j.content) ? j.content.find((c: any) => c.type === "tool_use" && c.name === "barem") : null;
    const brut = bloc && bloc.input;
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
    return json({ barem: { oficiu, subiecte }, total: Math.round(total * 100) / 100, observatii });
  } catch (_e) {
    return json({ eroare: "Eroare neașteptată." }, 500);
  }
});
