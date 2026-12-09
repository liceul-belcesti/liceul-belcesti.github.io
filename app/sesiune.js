// Sesiune expirată: dacă serverul răspunde 401 la o cerere de date, încercăm o dată să reînnoim sesiunea și repetăm cererea; dacă nu merge, trimitem utilizatorul la autentificare cu un mesaj clar.
let reinnoire = null;
export async function fetchCuReinnoire(url, optiuni, ctx) {
  const r = await fetch(url, optiuni);
  if (r.status !== 401 || !String(url).includes("/rest/v1/") || !ctx.conectat()) return r;
  if (!reinnoire) {
    reinnoire = (async () => {
      try { const { data, error } = await ctx.db().auth.refreshSession(); return !error && data && data.session ? data.session.access_token : null; } catch (_) { return null; }
    })();
    setTimeout(() => { reinnoire = null; }, 3000);
  }
  const token = await reinnoire;
  if (token) {
    const antete = new Headers(optiuni && optiuni.headers);
    antete.set("Authorization", "Bearer " + token);
    return fetch(url, Object.assign({}, optiuni, { headers: antete }));
  }
  ctx.expirat();
  return r;
}
