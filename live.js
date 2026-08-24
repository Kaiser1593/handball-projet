// Classement en direct de la Ligue des Champions EHF, via le proxy Cloudflare
// Worker (voir /worker). Remplace PROXY_BASE par ton URL une fois le worker
// déployé (ex: https://handball-world-proxy.<ton-sous-domaine>.workers.dev).
const PROXY_BASE = "https://handball-world-proxy.example.workers.dev";
const COMPETITION = "EHF Champions League";
const SEASON = "2025";

async function loadLiveStandings() {
  const el = document.getElementById("live-standings");
  if (!el) return;

  try {
    const res = await fetch(
      `${PROXY_BASE}/standings?competition=${encodeURIComponent(COMPETITION)}&season=${SEASON}`
    );
    if (!res.ok) throw new Error(`Réponse ${res.status}`);
    const data = await res.json();
    renderStandings(el, data);
  } catch (err) {
    el.innerHTML =
      '<p style="color: var(--muted);">Classement en direct momentanément indisponible. Voici en attendant le classement de la dernière journée jouée, ci-dessous.</p>';
    console.error("live-standings:", err);
  }
}

function renderStandings(el, data) {
  const groups = Array.isArray(data) ? data : data?.groups || data?.data || [];

  if (!groups.length) {
    el.innerHTML = '<p style="color: var(--muted);">Aucune donnée de classement disponible pour le moment.</p>';
    return;
  }

  el.innerHTML = groups
    .map((group) => {
      const rows = group.standings || group.teams || group.table || [];
      const rowsHtml = rows
        .map((row) => {
          const name = row.team?.name || row.name || "—";
          const played = row.played ?? row.gamesPlayed ?? row.matchesPlayed ?? "-";
          const points = row.points ?? row.pts ?? "-";
          return `<tr><td>${name}</td><td style="text-align:center;">${played}</td><td style="text-align:center;">${points}</td></tr>`;
        })
        .join("");

      return `
        <div style="margin-bottom: 1.5rem;">
          <h4>${group.name || group.group || "Classement"}</h4>
          <table style="width:100%; border-collapse: collapse; margin-top: 0.5rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border);">
                <th style="text-align:left; padding: 0.4rem 0;">Équipe</th>
                <th style="text-align:center; padding: 0.4rem 0;">J</th>
                <th style="text-align:center; padding: 0.4rem 0;">Pts</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", loadLiveStandings);
