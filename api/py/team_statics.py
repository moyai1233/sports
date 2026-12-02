
import requests
import json
import time

url = "https://v3.football.api-sports.io/teams/statistics"

headers = {
    "x-apisports-key": "YOUR_NEW_API_KEY"
}

# 1. standings.json 불러오기
with open("standings.json", "r", encoding="utf-8") as file:
    standings = json.load(file)

all_stats = []

# 2. 팀별 반복문
for team in standings:

    team_name = team.get("team_name", "알 수 없는 팀")

    try:
        # 팀 ID 추출
        team_id = int(
            team["logo"].split("/")[-1].replace(".png", "")
        )

        # 3. API 요청 파라미터
        params = {
            "league": 39,
            "season": 2024,
            "team": team_id
        }

        # 4. API 요청
        response = requests.get(
            url,
            headers=headers,
            params=params,
            timeout=15
        )

        # 요청 제한 대비 대기
        time.sleep(6)

        # HTTP 상태 확인
        if response.status_code != 200:
            print(team_name, "요청 실패:", response.status_code)
            continue

        # JSON 데이터 변환
        data = response.json()

        # API 오류 확인
        if data.get("errors"):
            print(team_name, "API 오류:", data["errors"])
            continue

        # 응답 데이터 가져오기
        team_stats = data.get("response")

        # 응답이 리스트인 경우 처리
        if isinstance(team_stats, list):
            if len(team_stats) == 0:
                print(team_name, "통계 데이터 없음")
                continue

            team_stats = team_stats[0]

        # 응답 형식 확인
        if not isinstance(team_stats, dict):
            print(team_name, "응답 형식 오류:", team_stats)
            continue

        # 5. 필요한 통계 추출
        table = {
            "team_id": team_stats["team"]["id"],
            "team_name": team_stats["team"]["name"],
            "team_logo": team_stats["team"]["logo"],
            "played": team_stats["fixtures"]["played"]["total"],
            "wins": team_stats["fixtures"]["wins"]["total"],
            "draws": team_stats["fixtures"]["draws"]["total"],
            "losses": team_stats["fixtures"]["loses"]["total"],
            "goals_for": team_stats["goals"]["for"]["total"]["total"],
            "goals_against": team_stats["goals"]["against"]["total"]["total"],
            "goals_average": team_stats["goals"]["for"]["average"]["total"],
            "conceded_average": team_stats["goals"]["against"]["average"]["total"],
            "clean_sheet": team_stats["clean_sheet"]["total"],
            "failed_to_score": team_stats["failed_to_score"]["total"],
            "form": team_stats["form"]
        }

        all_stats.append(table)

        print(team_name, "완료")

    except requests.exceptions.RequestException as e:
        print(team_name, "요청 중 오류:", e)
        continue

    except (ValueError, KeyError, TypeError) as e:
        print(team_name, "데이터 처리 오류:", e)
        continue


# 6. JSON 파일 저장
with open("team_stats.json", "w", encoding="utf-8") as file:
    json.dump(
        all_stats,
        file,
        ensure_ascii=False,
        indent=4
    )

print("--------------------------")
print("전체 팀 통계 저장 완료!")
print("전체 팀:", len(standings))
print("저장된 팀:", len(all_stats))
print("실패한 팀:", len(standings) - len(all_stats))
