import json
import time
import requests

API_KEY = "YOUR_API_KEY"
BASE_URL = "https://v3.football.api-sports.io"
HEADERS = {"x-apisports-key": API_KEY}
LEAGUE_ID = 39
SEASON = 2024


def fetch_standings():
    url = f"{BASE_URL}/standings"
    res = requests.get(url, headers=HEADERS, params={"league": LEAGUE_ID, "season": SEASON}, timeout=20)
    data = res.json()
    raw_list = data["response"][0]["league"]["standings"][0]

    table = []
    for team in raw_list:
        table.append({
            "rank": team["rank"],
            "logo": team["team"]["logo"],
            "team_name": team["team"]["name"],
            "played": team["all"]["played"],
            "win": team["all"]["win"],
            "draw": team["all"]["draw"],
            "lose": team["all"]["lose"],
            "goals_for": team["all"]["goals"]["for"],
            "goals_against": team["all"]["goals"]["against"],
            "goals_diff": team["goalsDiff"],
            "points": team["points"],
            "form": team["form"],
        })

    with open("standings.json", "w", encoding="utf-8") as f:
        json.dump(table, f, ensure_ascii=False, indent=4)
    print(f"standings.json 저장 완료 ({len(table)}팀)")
    return table


def fetch_fixtures():
    url = f"{BASE_URL}/fixtures"
    res = requests.get(
        url,
        headers=HEADERS,
        params={"league": LEAGUE_ID, "season": SEASON, "timezone": "Asia/Seoul"},
        timeout=20,
    )
    data = res.json()
    fixtures = data.get("response", [])

    table = []
    for match in fixtures:
        table.append({
            "fixture_id": match["fixture"]["id"],
            "date": match["fixture"]["date"][:10],
            "time": match["fixture"]["date"][11:16],
            "home_team": match["teams"]["home"]["name"],
            "home_logo": match["teams"]["home"]["logo"],
            "home_goals": match["goals"]["home"],
            "away_goals": match["goals"]["away"],
            "away_logo": match["teams"]["away"]["logo"],
            "away_team": match["teams"]["away"]["name"],
            "status": match["fixture"]["status"]["short"],
        })

    table.sort(key=lambda m: (m["date"], m["time"]))
    with open("fixtures.json", "w", encoding="utf-8") as f:
        json.dump(table, f, ensure_ascii=False, indent=4)
    print(f"fixtures.json 저장 완료 ({len(table)}경기)")


def fetch_squads(standings):
    url = f"{BASE_URL}/players"
    try:
        with open("squads_2024.json", "r", encoding="utf-8") as f:
            all_squads = json.load(f)
    except FileNotFoundError:
        all_squads = []

    saved_ids = {item["team_id"] for item in all_squads}

    for team in standings:
        team_name = team["team_name"]
        team_id = int(team["logo"].split("/")[-1].replace(".png", ""))
        if team_id in saved_ids:
            print(f"{team_name} 이미 수집됨")
            continue

        page = 1
        team_players = []
        while True:
            res = requests.get(
                url,
                headers=HEADERS,
                params={"team": team_id, "league": LEAGUE_ID, "season": SEASON, "page": page},
                timeout=30,
            )
            data = res.json()
            players = data.get("response", [])
            if not players:
                break

            team_players.extend(players)
            paging = data.get("paging", {})
            if paging.get("current", page) >= paging.get("total", page):
                break
            page += 1
            time.sleep(7)

        if team_players:
            all_squads.append({
                "team_id": team_id,
                "team_name": team_name,
                "season": SEASON,
                "players": team_players,
            })
            saved_ids.add(team_id)
            with open("squads_2024.json", "w", encoding="utf-8") as f:
                json.dump(all_squads, f, ensure_ascii=False, indent=4)
            print(f"{team_name} 스쿼드 저장 완료 ({len(team_players)}명)")

        time.sleep(7)


def fetch_team_stats(standings):
    url = f"{BASE_URL}/teams/statistics"
    all_stats = []

    for team in standings:
        team_name = team["team_name"]
        team_id = int(team["logo"].split("/")[-1].replace(".png", ""))
        res = requests.get(
            url,
            headers=HEADERS,
            params={"league": LEAGUE_ID, "season": SEASON, "team": team_id},
            timeout=20,
        )
        time.sleep(6)
        data = res.json()
        stats = data.get("response")
        if isinstance(stats, list):
            stats = stats[0] if stats else None
        if not isinstance(stats, dict):
            continue

        all_stats.append({
            "team_id": stats["team"]["id"],
            "team_name": stats["team"]["name"],
            "team_logo": stats["team"]["logo"],
            "played": stats["fixtures"]["played"]["total"],
            "wins": stats["fixtures"]["wins"]["total"],
            "draws": stats["fixtures"]["draws"]["total"],
            "losses": stats["fixtures"]["loses"]["total"],
            "goals_for": stats["goals"]["for"]["total"]["total"],
            "goals_against": stats["goals"]["against"]["total"]["total"],
            "goals_average": stats["goals"]["for"]["average"]["total"],
            "conceded_average": stats["goals"]["against"]["average"]["total"],
            "clean_sheet": stats["clean_sheet"]["total"],
            "failed_to_score": stats["failed_to_score"]["total"],
            "form": stats["form"],
        })
        print(f"{team_name} 팀 통계 완료")

    with open("team_stats.json", "w", encoding="utf-8") as f:
        json.dump(all_stats, f, ensure_ascii=False, indent=4)
    print(f"team_stats.json 저장 완료 ({len(all_stats)}팀)")


if __name__ == "__main__":
    standings_data = fetch_standings()
    fetch_fixtures()
    fetch_squads(standings_data)
    fetch_team_stats(standings_data)