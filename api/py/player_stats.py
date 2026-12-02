
import requests
import json
import time

# API 설정
url = "https://v3.football.api-sports.io/players"

headers = {
    "x-apisports-key": "bfcf3ca65720d76c5cc0dec4002c0e4b"
}

# EPL 2024-25 시즌
params = {
    "league": 39,
    "season": 2024,
    "page": 1
}

all_players = []
all_pages = []

try:
    while True:

        print("\n요청 페이지:", params["page"])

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

        # API 오류 확인
        if data.get("errors"):
            print("API 오류:", data["errors"])
            break

        players = data.get("response", [])
        paging = data.get("paging", {})

        if not players:
            print("선수 데이터가 없습니다.")
            break

        # 전체 응답 원본 저장
        all_pages.append(data)

        # 선수 데이터 누적
        all_players.extend(players)

        # 현재 페이지 및 전체 페이지 확인
        current_page = paging.get("current", params["page"])
        total_pages = paging.get("total", current_page)

        print("현재 페이지:", current_page)
        print("전체 페이지:", total_pages)
        print("이번 페이지 선수:", len(players))
        print("누적 선수:", len(all_players))

        # 중간 저장
        result = {
            "league_id": 39,
            "season": 2024,
            "total_players": len(all_players),
            "paging": paging,
            "players": all_players,
            "raw_pages": all_pages
        }

        with open("player_stats.json", "w", encoding="utf-8") as file:
            json.dump(
                result,
                file,
                ensure_ascii=False,
                indent=4
            )

        # 마지막 페이지 확인
        if current_page >= total_pages:
            print("\n모든 페이지 수집 완료")
            break

        # 다음 페이지
        params["page"] += 1

        # 다음 요청 전 대기
        time.sleep(7)

except requests.exceptions.RequestException as e:
    print("요청 오류:", e)

except Exception as e:
    print("예상하지 못한 오류:", e)


print("\n==========================")
print("선수 통계 수집 종료")
print("누적 선수:", len(all_players))
print("수집 페이지:", len(all_pages))
print("==========================")
