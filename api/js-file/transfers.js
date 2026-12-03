let allPlayers = [];

const teamFilterEl = document.getElementById("team-filter");
const posFilterEl = document.getElementById("pos-filter");
const sortFilterEl = document.getElementById("sort-filter");
const detailSearchEl = document.getElementById("detail-search");
const quickSearchEl = document.getElementById("quick-search");
const resetBtnEl = document.getElementById("reset-btn");
const gridEl = document.getElementById("players-grid");
const countEl = document.getElementById("result-count");
const filterTextEl = document.getElementById("active-filter-text");

async function loadSquads() {
  try {
    const res = await fetch("../json/squads_2024.json");
    if (!res.ok) throw new Error("squads_2024.json을 불러오지 못했습니다.");
    const data = await res.json();

    const teamSet = new Set();
    const list = [];

    (Array.isArray(data) ? data : []).forEach((teamBlock) => {
      const teamName = teamBlock.team_name || teamBlock.team?.name || "Unknown Team";
      teamSet.add(teamName);

      (teamBlock.players || []).forEach((entry) => {
        const p = entry.player || entry;
        const stat = (entry.statistics && entry.statistics[0]) || {};
        const goals = Number(stat.goals?.total ?? 0);
        const assists = Number(stat.goals?.assists ?? 0);
        const apps = Number(stat.games?.appearences ?? 0);

        list.push({
          teamName,
          name: p.name || "이름 없음",
          age: p.age ?? "-",
          nationality: p.nationality || "-",
          photo: p.photo || "",
          position: stat.games?.position || p.position || "-",
          goals,
          assists,
          ga: goals + assists,
          apps
        });
      });
    });

    allPlayers = list;

    [...teamSet].sort().forEach((tName) => {
      const opt = document.createElement("option");
      opt.value = tName;
      opt.textContent = tName;
      teamFilterEl.appendChild(opt);
    });

    renderPlayers();
  } catch (err) {
    console.error(err);
    countEl.textContent = "총 0명";
    gridEl.innerHTML = `
      <div class="empty-msg">
        squads_2024.json 파일을 불러오지 못했습니다. Live Server로 열었는지와 파일 위치를 확인해 주세요.
      </div>
    `;
  }
}

function sortPlayers(list, sortKey) {
  return [...list].sort((a, b) => {
    if (sortKey === "goals") return b.goals - a.goals || b.assists - a.assists || b.apps - a.apps;
    if (sortKey === "assists") return b.assists - a.assists || b.goals - a.goals || b.apps - a.apps;
    if (sortKey === "apps") return b.apps - a.apps || b.ga - a.ga;
    return b.ga - a.ga || b.goals - a.goals || b.apps - a.apps;
  });
}

function renderPlayers() {
  const teamVal = teamFilterEl.value;
  const posVal = posFilterEl.value;
  const sortVal = sortFilterEl.value;
  const keyword = (detailSearchEl.value || quickSearchEl.value || "").trim().toLowerCase();

  const filtered = allPlayers.filter((p) => {
    const matchTeam = teamVal === "ALL" || p.teamName === teamVal;
    const matchPos = posVal === "ALL" || p.position.toLowerCase().includes(posVal.toLowerCase());
    const matchKw =
      !keyword ||
      p.name.toLowerCase().includes(keyword) ||
      p.nationality.toLowerCase().includes(keyword) ||
      p.teamName.toLowerCase().includes(keyword);
    return matchTeam && matchPos && matchKw;
  });

  const sorted = sortPlayers(filtered, sortVal);
  countEl.textContent = `총 ${sorted.length}명`;

  const activeParts = [];
  if (teamVal !== "ALL") activeParts.push(`팀: ${teamVal}`);
  if (posVal !== "ALL") activeParts.push(`포지션: ${posVal}`);
  if (keyword) activeParts.push(`검색: "${keyword}"`);
  filterTextEl.textContent = activeParts.length ? `적용된 필터 · ${activeParts.join(" / ")}` : "전체 스쿼드 표시 중";

  if (!sorted.length) {
    gridEl.innerHTML = `<div class="empty-msg">조건에 맞는 선수가 없습니다.</div>`;
    return;
  }

  gridEl.innerHTML = sorted.slice(0, 80).map((p) => `
    <article class="player-card">
      <img
        class="player-photo"
        src="${p.photo}"
        alt="${p.name}"
        loading="lazy"
        onerror="this.style.display='none'"
      />
      <div class="player-info">
        <div class="player-top">
          <div class="player-name" title="${p.name}">${p.name}</div>
          <span class="pos-badge">${p.position}</span>
        </div>
        <div class="player-sub" title="${p.teamName} · ${p.nationality} · ${p.age}세">
          ${p.teamName} · ${p.nationality} · ${p.age}세
        </div>
        <div class="player-stats">
          <span>${p.goals}골 ${p.assists}도움</span>
          <span class="muted-stat">출장 ${p.apps}경기</span>
        </div>
      </div>
    </article>
  `).join("");
}

detailSearchEl.addEventListener("input", () => {
  quickSearchEl.value = detailSearchEl.value;
  renderPlayers();
});

quickSearchEl.addEventListener("input", () => {
  detailSearchEl.value = quickSearchEl.value;
  renderPlayers();
});

teamFilterEl.addEventListener("change", renderPlayers);
posFilterEl.addEventListener("change", renderPlayers);
sortFilterEl.addEventListener("change", renderPlayers);

resetBtnEl.addEventListener("click", () => {
  teamFilterEl.value = "ALL";
  posFilterEl.value = "ALL";
  sortFilterEl.value = "attack";
  detailSearchEl.value = "";
  quickSearchEl.value = "";
  renderPlayers();
});

loadSquads();
