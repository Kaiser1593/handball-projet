// Proxy Cloudflare Worker pour Handball World.
// Cache les réponses de l'API Highlightly (handball) pour économiser le quota
// gratuit (100 requêtes/jour) et ne jamais exposer la clé API au navigateur.

const HIGHLIGHTLY_BASE = "https://handball.highlightly.net";
const STANDINGS_CACHE_SECONDS = 900; // 15 minutes
const LEAGUE_ID_CACHE_SECONDS = 86400; // 24h : l'id d'une compétition ne change pas

const ALLOWED_ORIGINS = new Set([
  "https://kaiser1593.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);

function corsHeaders(origin) {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://kaiser1593.github.io";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

async function highlightlyFetch(env, path, params) {
  const url = new URL(HIGHLIGHTLY_BASE + path);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  }
  const res = await fetch(url.toString(), {
    headers: { "x-rapidapi-key": env.HIGHLIGHTLY_API_KEY },
  });
  if (!res.ok) {
    throw new Error(`Highlightly ${path} -> ${res.status}`);
  }
  return res.json();
}

async function resolveLeagueId(env, leagueName) {
  const cache = caches.default;
  const cacheKey = new Request(`https://cache.internal/league/${encodeURIComponent(leagueName)}`);
  const cached = await cache.match(cacheKey);
  if (cached) {
    const { id } = await cached.json();
    return id;
  }

  const data = await highlightlyFetch(env, "/leagues", { leagueName });
  const list = Array.isArray(data) ? data : data?.data ?? data?.leagues ?? [];
  const found = list[0];
  if (!found?.id) throw new Error(`Compétition introuvable : ${leagueName}`);

  await cache.put(
    cacheKey,
    new Response(JSON.stringify({ id: found.id }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `max-age=${LEAGUE_ID_CACHE_SECONDS}`,
      },
    })
  );
  return found.id;
}

async function handleStandings(request, env) {
  const url = new URL(request.url);
  const competition = url.searchParams.get("competition") || "EHF Champions League";
  const season = url.searchParams.get("season") || String(new Date().getFullYear());
  const origin = request.headers.get("Origin");

  const cache = caches.default;
  const cacheKey = new Request(url.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const leagueId = await resolveLeagueId(env, competition);
  const data = await highlightlyFetch(env, "/standings", { leagueId, season });

  const response = new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": `max-age=${STANDINGS_CACHE_SECONDS}`,
      ...corsHeaders(origin),
    },
  });
  await cache.put(cacheKey, response.clone());
  return response;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders(origin) });
    }

    try {
      if (url.pathname === "/standings") {
        return await handleStandings(request, env);
      }
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err.message || err) }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
      });
    }
  },
};
