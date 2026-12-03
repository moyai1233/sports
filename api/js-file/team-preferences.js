// 홈과 마이페이지에서 같은 브라우저 저장소 키를 사용합니다.
const teamPreferences = {
  keys: { favorites: "epl_fav_teams", myTeams: "epl_my_teams" },

  read(key) {
    try {
      const teams = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(teams) ? teams.filter((team) => typeof team === "string") : [];
    } catch {
      return [];
    }
  },

  save(key, teams) {
    localStorage.setItem(key, JSON.stringify(teams));
  },
};
