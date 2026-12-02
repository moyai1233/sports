import requests
import json


# 1. API 요청 주소
url = "https://v3.football.api-sports.io/fixtures?league=39&season=2024"

# 2. API 인증 키
headers = {
    "x-apisports-key": "d4886da2e500ffd92f198ce1783ec217"
}

# 3. 요청 조건
params = {
    "league": 39,
    "season": 2024,
    "timezone": "Asia/Seoul"
}

# 4. API 데이터 가져오기
response = requests.get(url, headers=headers, params=params)
data = response.json()

# 5. 경기 목록 추출
fixtures = data["response"]

# 6. 필요한 데이터만 추출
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
        "status": match["fixture"]["status"]["short"]
    })

# 7. 날짜와 시간순으로 정렬
table.sort(key=lambda match: (match["date"], match["time"]))

# 8. JSON 파일 저장
with open("fixtures.json", "w", encoding="utf-8") as file:
    json.dump(table, file, ensure_ascii=False, indent=4)

print("저장 완료:", len(table), "경기")