
import requests
import json

# 1. API 요청
url = "https://v3.football.api-sports.io/standings"

headers = {
    "x-apisports-key": "d4886da2e500ffd92f198ce1783ec217"
}

params = {
    "league": 39,
    "season": 2024
}

response = requests.get(
    url,
    headers=headers,
    params=params
)

data = response.json()

# 2. 데이터 추출
standings = data["response"][0]["league"]["standings"][0]

table = []

for team in standings:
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
        "form": team["form"]
    })

# 3. JSON 파일 생성
with open("standings.json", "w", encoding="utf-8") as file:
    json.dump(table, file, ensure_ascii=False, indent=4)
