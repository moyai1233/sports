const savedTeamLists = [
  [teamPreferences.keys.favorites, "saved-favorites", "favorites-empty"],
  [teamPreferences.keys.myTeams, "saved-my-teams", "my-teams-empty"],
];
const savedTeamsStatus = document.getElementById("saved-teams-status");

function renderSavedTeams() {
  for (const [key, listId, emptyId] of savedTeamLists) {
    const teams = teamPreferences.read(key);
    const list = document.getElementById(listId);
    list.replaceChildren();
    document.getElementById(emptyId).hidden = teams.length > 0;

    for (const team of teams) {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = team;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ui-button ui-button--secondary";
      remove.textContent = "삭제";
      remove.setAttribute("aria-label", `${team} 삭제`);
      remove.addEventListener("click", () => {
        // 다른 탭에서 목록을 바꿨을 수 있으므로 삭제 직전에 다시 읽습니다.
        const latest = teamPreferences.read(key);
        try {
          teamPreferences.save(key, latest.filter((name) => name !== team));
          renderSavedTeams();
          const nextButton = list.querySelector("button");
          if (nextButton) nextButton.focus();
          savedTeamsStatus.textContent = `${team}을(를) 목록에서 삭제했습니다.`;
        } catch {
          savedTeamsStatus.textContent = "팀 목록을 저장하지 못했습니다.";
        }
      });
      row.append(name, remove);
      list.append(row);
    }
  }
}

window.addEventListener("storage", (event) => {
  if (event.storageArea === localStorage && (event.key === null || savedTeamLists.some(([key]) => key === event.key))) {
    renderSavedTeams();
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) renderSavedTeams();
});
renderSavedTeams();
