const FALLBACK_STANDINGS = [
  { rank: 1, logo: "https://media.api-sports.io/football/teams/40.png", team_name: "Liverpool", played: 38, goals_diff: 45, points: 84 },
  { rank: 2, logo: "https://media.api-sports.io/football/teams/42.png", team_name: "Arsenal", played: 38, goals_diff: 35, points: 74 },
  { rank: 3, logo: "https://media.api-sports.io/football/teams/50.png", team_name: "Manchester City", played: 38, goals_diff: 28, points: 71 },
  { rank: 4, logo: "https://media.api-sports.io/football/teams/49.png", team_name: "Chelsea", played: 38, goals_diff: 21, points: 69 },
  { rank: 5, logo: "https://media.api-sports.io/football/teams/34.png", team_name: "Newcastle", played: 38, goals_diff: 21, points: 66 },
  { rank: 6, logo: "https://media.api-sports.io/football/teams/66.png", team_name: "Aston Villa", played: 38, goals_diff: 7, points: 66 }
];

const POPULAR_TEAMS = new Set([
  "Liverpool", "Arsenal", "Manchester City", "Chelsea",
  "Manchester United", "Tottenham", "Newcastle", "Aston Villa"
]);

let allFixtures = [];
let allStandings = [];
let selectedDate = "";
let selectedTeam = "";
let onlyFavorites = false;
let sortMode = "default";

const { favorites: favoritesKey, myTeams: myTeamsKey } = teamPreferences.keys;
let favorites = teamPreferences.read(favoritesKey);
let myTeams = teamPreferences.read(myTeamsKey);

function refreshTeamPreferences() {
  favorites = teamPreferences.read(favoritesKey);
  myTeams = teamPreferences.read(myTeamsKey);
  renderSidebar();
  renderFinishedMatches();
}

// 다른 탭에서 삭제하거나 뒤로 돌아왔을 때 목록을 다시 읽습니다.
window.addEventListener("storage", (event) => {
  if (event.storageArea === localStorage && [null, favoritesKey, myTeamsKey].includes(event.key)) {
    refreshTeamPreferences();
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshTeamPreferences();
});

function getUniqueTeams() {
  const map = new Map();
  allStandings.forEach((t) => {
    if (t.team_name) map.set(t.team_name, t.logo || "");
  });
  allFixtures.forEach((m) => {
    if (m.home_team && !map.has(m.home_team)) map.set(m.home_team, m.home_logo || "");
    if (m.away_team && !map.has(m.away_team)) map.set(m.away_team, m.away_logo || "");
  });
  return Array.from(map.entries()).map(([name, logo]) => ({ name, logo }));
}

function toggleFavorite(teamName, event) {
  if (event) event.stopPropagation();
  if (favorites.includes(teamName)) {
    favorites = favorites.filter((t) => t !== teamName);
  } else {
    favorites.push(teamName);
  }
  teamPreferences.save(favoritesKey, favorites);
  renderSidebar();
  renderFinishedMatches();
}

function renderSidebar() {
  const teams = getUniqueTeams();
  const teamLogoMap = new Map(teams.map((t) => [t.name, t.logo]));

  document.getElementById("fav-count").textContent = String(favorites.length);
  const favListEl = document.getElementById("fav-list");
  if (!favorites.length) {
    favListEl.innerHTML = `<li class="side-item" style="color:var(--muted); cursor:default;">별(★)을 눌러 팀을 추가하세요.</li>`;
  } else {
    favListEl.innerHTML = favorites.map((name) => {
      const active = selectedTeam === name ? "active" : "";
      const logo = teamLogoMap.get(name) || "";
      return `
        <li class="side-item ${active}" data-team="${name}">
          <div class="side-item-left">
            ${logo ? `<img src="${logo}" alt="${name}" loading="lazy" />` : ""}
            <span>${name}</span>
          </div>
          <button type="button" class="fav-btn active" title="즐겨찾기 해제">★</button>
        </li>
      `;
    }).join("");
  }

  const leagueListEl = document.getElementById("league-team-list");
  leagueListEl.innerHTML = teams.map((t) => {
    const isFav = favorites.includes(t.name);
    const isSel = selectedTeam === t.name ? "active" : "";
    return `
      <li class="side-item ${isSel}" data-team="${t.name}">
        <div class="side-item-left">
          ${t.logo ? `<img src="${t.logo}" alt="${t.name}" loading="lazy" />` : ""}
          <span>${t.name}</span>
        </div>
        <button type="button" class="fav-btn ${isFav ? "active" : ""}" title="즐겨찾기">${isFav ? "★" : "☆"}</button>
      </li>
    `;
  }).join("");

  const myListEl = document.getElementById("my-team-list");
  if (!myTeams.length) {
    myListEl.innerHTML = `<li class="side-item" style="color:var(--muted); cursor:default;">등록된 나의 팀이 없습니다.</li>`;
  } else {
    myListEl.innerHTML = myTeams.map((name) => {
      const logo = teamLogoMap.get(name) || "";
      const isSel = selectedTeam === name ? "active" : "";
      return `
        <li class="side-item ${isSel}" data-team="${name}">
          <div class="side-item-left">
            ${logo ? `<img src="${logo}" alt="${name}" loading="lazy" />` : ""}
            <span>${name}</span>
          </div>
          <button type="button" class="fav-btn" data-remove-my="${name}" title="삭제">✕</button>
        </li>
      `;
    }).join("");
  }

  const selectEl = document.getElementById("add-team-select");
  const currentVal = selectEl.value;
  selectEl.innerHTML = `<option value="">팀 선택</option>` + teams
    .filter((t) => !myTeams.includes(t.name))
    .map((t) => `<option value="${t.name}">${t.name}</option>`)
    .join("");
  selectEl.value = currentVal;

  document.querySelectorAll(".side-item[data-team]").forEach((el) => {
    el.addEventListener("click", () => {
      const tName = el.getAttribute("data-team");
      selectedTeam = selectedTeam === tName ? "" : tName;
      onlyFavorites = false;
      renderSidebar();
      renderFinishedMatches();
    });
  });

  document.querySelectorAll(".side-item .fav-btn[title]").forEach((btn) => {
    if (btn.hasAttribute("data-remove-my")) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const rem = btn.getAttribute("data-remove-my");
        myTeams = myTeams.filter((x) => x !== rem);
        if (selectedTeam === rem) selectedTeam = "";
        teamPreferences.save(myTeamsKey, myTeams);
        renderSidebar();
        renderFinishedMatches();
      });
    } else {
      btn.addEventListener("click", (e) => {
        const tName = btn.closest(".side-item").getAttribute("data-team");
        toggleFavorite(tName, e);
      });
    }
  });
}

function formatScore(match) {
  if (
    match.home_goals === null ||
    match.home_goals === undefined ||
    match.away_goals === null ||
    match.away_goals === undefined
  ) {
    return "vs";
  }
  return `${match.home_goals} - ${match.away_goals}`;
}

function renderFinishedMatches() {
  const q = document.getElementById("global-search").value.trim().toLowerCase();
  document.getElementById("current-date-label").textContent = selectedDate || "전체 경기";
  document.getElementById("calendar-picker").value = selectedDate;

  let filtered = allFixtures.filter((m) => {
    const matchDate = !selectedDate || m.date === selectedDate;
    const matchTeam = !selectedTeam || m.home_team === selectedTeam || m.away_team === selectedTeam;
    const matchFav = !onlyFavorites || favorites.includes(m.home_team) || favorites.includes(m.away_team);
    const matchSearch =
      !q ||
      (m.home_team || "").toLowerCase().includes(q) ||
      (m.away_team || "").toLowerCase().includes(q) ||
      (m.date || "").includes(q);
    return matchDate && matchTeam && matchFav && matchSearch;
  });

  if (sortMode === "season") {
    filtered = [...filtered].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  } else if (sortMode === "popular") {
    filtered = [...filtered].sort((a, b) => {
      const scoreA = (POPULAR_TEAMS.has(a.home_team) ? 1 : 0) + (POPULAR_TEAMS.has(a.away_team) ? 1 : 0);
      const scoreB = (POPULAR_TEAMS.has(b.home_team) ? 1 : 0) + (POPULAR_TEAMS.has(b.away_team) ? 1 : 0);
      return scoreB - scoreA;
    });
  }

  const container = document.getElementById("ft-body");
  const countEl = document.getElementById("ft-count");
  countEl.textContent = `(${filtered.length})`;

  const filterInfo = [
    selectedTeam ? `팀: ${selectedTeam}` : "",
    onlyFavorites ? "즐겨찾기" : "",
    sortMode !== "default" ? `정렬: ${sortMode}` : ""
  ].filter(Boolean).join(" · ");

  document.getElementById("match-summary-text").textContent =
    `총 ${filtered.length}경기${filterInfo ? ` (${filterInfo})` : ""}`;

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-msg">표시할 지난경기가 없습니다.</div>`;
    return;
  }

  const visibleRows = selectedDate || selectedTeam || onlyFavorites || q ? filtered : filtered.slice(0, 30);

  container.innerHTML = visibleRows.map((m) => `
    <div class="match-row">
      <div><span class="state-tag">종료</span></div>
      <div class="team-side home">
        <span title="${m.home_team}">${m.home_team}</span>
        ${m.home_logo ? `<img src="${m.home_logo}" alt="${m.home_team}" loading="lazy" />` : ""}
      </div>
      <div class="score-center">${formatScore(m)}</div>
      <div class="team-side away">
        ${m.away_logo ? `<img src="${m.away_logo}" alt="${m.away_team}" loading="lazy" />` : ""}
        <span title="${m.away_team}">${m.away_team}</span>
      </div>
      <div class="time-right">${m.date ? m.date.slice(5) : ""} ${m.time || ""}</div>
    </div>
  `).join("");
}

function renderRightStandings() {
  const tbody = document.getElementById("right-standings-body");
  const rows = allStandings.length ? allStandings : FALLBACK_STANDINGS;

  tbody.innerHTML = rows.map((r, i) => {
    const diff = Number(r.goals_diff ?? 0);
    const diffStr = diff > 0 ? `+${diff}` : `${diff}`;
    return `
      <tr>
        <td><strong>${r.rank ?? i + 1}</strong></td>
        <td class="t-col">
          <div class="r-team" title="${r.team_name}">
            ${r.logo ? `<img src="${r.logo}" alt="${r.team_name}" loading="lazy" />` : ""}
            <span>${r.team_name}</span>
          </div>
        </td>
        <td>${r.played ?? 0}</td>
        <td>${diffStr}</td>
        <td class="r-pts">${r.points ?? 0}</td>
      </tr>
    `;
  }).join("");
}

function shiftDate(deltaDays) {
  const baseStr = selectedDate || (allFixtures[0]?.date) || "2024-08-17";
  const [y, m, d] = baseStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  selectedDate = dt.toISOString().slice(0, 10);
  renderFinishedMatches();
}

document.getElementById("prev-day").addEventListener("click", () => shiftDate(-1));
document.getElementById("next-day").addEventListener("click", () => shiftDate(1));
document.getElementById("today-btn").addEventListener("click", () => {
  selectedDate = allFixtures[0]?.date || "2024-08-17";
  renderFinishedMatches();
});
document.getElementById("calendar-picker").addEventListener("change", (e) => {
  selectedDate = e.target.value;
  renderFinishedMatches();
});
document.getElementById("all-dates-btn").addEventListener("click", () => {
  selectedDate = "";
  renderFinishedMatches();
});

document.getElementById("global-search").addEventListener("input", renderFinishedMatches);

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    sortMode = btn.getAttribute("data-mode");
    renderFinishedMatches();
  });
});

document.querySelectorAll(".toggle-hide-btn[data-target]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const bodyEl = document.getElementById(targetId);
    const isHidden = bodyEl.classList.toggle("hidden");
    btn.textContent = isHidden ? "펼치기" : "숨기기";
  });
});

document.getElementById("fav-filter-btn").addEventListener("click", () => {
  onlyFavorites = !onlyFavorites;
  selectedTeam = "";
  renderSidebar();
  renderFinishedMatches();
});

document.getElementById("reset-team-select").addEventListener("click", () => {
  selectedTeam = "";
  onlyFavorites = false;
  renderSidebar();
  renderFinishedMatches();
});

document.getElementById("add-team-btn").addEventListener("click", () => {
  const val = document.getElementById("add-team-select").value;
  if (!val || myTeams.includes(val)) return;
  myTeams.push(val);
  teamPreferences.save(myTeamsKey, myTeams);
  renderSidebar();
});

const authArea = document.getElementById("auth-area");
function renderAuth(userId) {
  if (userId) {
    authArea.innerHTML = `
      <span style="font-size:12px; font-weight:700; color:var(--accent);">${userId}님</span>
      <button type="button" id="logout-btn" class="btn-sm">로그아웃</button>
    `;
    document.getElementById("logout-btn").addEventListener("click", () => {
      localStorage.removeItem("epl_user_id");
      renderAuth("");
    });
  } else {
    authArea.innerHTML = `
      <input type="text" id="login-id" placeholder="아이디" aria-label="아이디" />
      <input type="password" id="login-pw" placeholder="비밀번호" aria-label="비밀번호" />
      <button type="button" id="login-btn" class="btn-sm primary">로그인</button>
    `;
    document.getElementById("login-btn").addEventListener("click", () => {
      const idVal = document.getElementById("login-id").value.trim();
      if (!idVal) return;
      localStorage.setItem("epl_user_id", idVal);
      renderAuth(idVal);
    });
  }
}
// PHP 홈은 자체 회원가입 링크를 사용하므로 이 영역이 있을 때만 초기화합니다.
if (authArea) {
  renderAuth(localStorage.getItem("epl_user_id") || "");
}

async function initMain() {
  try {
    const [fixRes, standRes] = await Promise.all([
      // fetch 상대 경로는 JS 파일이 아니라 홈 페이지(index.php)의 위치를 기준으로 합니다.
      fetch("./api/json/fixtures.json"),
      fetch("./api/json/standings.json")
    ]);
    if (fixRes.ok) {
      const fData = await fixRes.json();
      allFixtures = Array.isArray(fData) ? fData : [];
    }
    if (standRes.ok) {
      const sData = await standRes.json();
      allStandings = Array.isArray(sData) ? sData : FALLBACK_STANDINGS;
    } else {
      allStandings = FALLBACK_STANDINGS;
    }
  } catch (err) {
    console.error("데이터 로드 오류:", err);
    allStandings = FALLBACK_STANDINGS;
  }

  renderSidebar();
  renderRightStandings();
  renderFinishedMatches();
}

initMain();
