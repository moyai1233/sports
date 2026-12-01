
import requests
import json
import time

# API 설정
url = "https://v3.football.api-sports.io/players"

headers = {
    "x-apisports-key": "d4886da2e500ffd92f198ce1783ec217"
}

# EPL 2024-25 시즌
league_id = 39
season = 2024

# 팀 순위 데이터 불러오기
with open("standings.json", "r", encoding="utf-8") as file:
    standings = json.load(file)

# 기존 수집 데이터 불러오기
try:
    with open("squads_2024.json", "r", encoding="utf-8") as file:
        all_squads = json.load(file)
except FileNotFoundError:
    all_squads = []

# 이미 수집한 팀 ID
saved_team_ids = {
    team["team_id"] for team in all_squads
}

for index, team in enumerate(standings):

    team_name = team["team_name"]

    try:
        # 팀 ID 추출
        team_id = int(
            team["logo"].split("/")[-1].replace(".png", "")
        )

        if team_id in saved_team_ids:
            print(team_name, "이미 수집 완료")
            continue

        print("\n수집 중:", team_name)
        print("팀 ID:", team_id)

        page = 1
        team_players = []

        while True:

            params = {
                "team": team_id,
                "league": league_id,
                "season": season,
                "page": page
            }

            response = requests.get(
                url,
                headers=headers,
                params=params,
                timeout=30
            )

            if response.status_code != 200:
                print("요청 실패:", response.status_code)
                print(response.text)
                break

            data = response.json()

            if data.get("errors"):
                print("API 오류:", data["errors"])
                break

            players = data.get("response", [])
            paging = data.get("paging", {})

            if not players:
                break

            # 선수 데이터 저장
            team_players.extend(players)

            current_page = paging.get("current", page)
            total_pages = paging.get("total", current_page)

            print(
                "페이지:", current_page,
                "/", total_pages,
                "| 선수:", len(players)
            )

            if current_page >= total_pages:
                break

            page += 1
            time.sleep(7)

        # 데이터가 정상적으로 수집된 경우 저장
        if team_players:

            team_data = {
                "team_id": team_id,
                "team_name": team_name,
                "season": season,
                "players": team_players
            }

            all_squads.append(team_data)
            saved_team_ids.add(team_id)

            with open("squads_2024.json", "w", encoding="utf-8") as file:
                json.dump(
                    all_squads,
                    file,
                    ensure_ascii=False,
                    indent=4
                )

            print(
                team_name,
                "저장 완료:",
                len(team_players),
                "명"
            )

        else:
            print(team_name, "선수 데이터 없음 또는 수집 실패")

    except requests.exceptions.RequestException as e:
        print(team_name, "요청 오류:", e)

    except (ValueError, KeyError, TypeError) as e:
        print(team_name, "데이터 처리 오류:", e)

    except Exception as e:
        print(team_name, "예상하지 못한 오류:", e)

    if index < len(standings) - 1:
        time.sleep(7)


print("\n==========================")
print("2024-25 시즌 선수 수집 종료")
print("전체 팀:", len(standings))
print("저장된 팀:", len(all_squads))
print("==========================")
