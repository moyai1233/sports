<!doctype html>
<html lang="ko">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sports</title>
    <link rel="stylesheet" href="./sports.css">
    <link rel="stylesheet" href="./api/css-file/index.css">
    <script src="./api/js-file/team-preferences.js" defer></script>
    <script src="./api/js-file/index.js" defer></script>
</head>

<body class="sports-home">
    <header class="home-header">
        <?php $menuPrefix = './';
        $currentPage = 'index.php';
        require __DIR__ . '/menu.php'; ?>
        <a class="ui-button ui-button--secondary home-signup" href="./auth/auth/register.php">회원가입</a>
    </header>
    <div class="home-dashboard">
        <div class="search-box">
            <span aria-hidden="true">🔍</span>
            <input type="search" id="global-search" placeholder="검색 (팀명, 날짜)" aria-label="팀명 또는 날짜 검색">
        </div>

        <div class="layout">
            <aside class="panel" aria-label="즐겨찾기 및 나의 팀">
                <div class="side-section">
                    <div class="side-title">
                        <span id="fav-filter-btn" style="cursor:pointer;">★ 마이페이지 (즐겨찾기)</span>
                        <span class="side-sub" id="fav-count">0</span>
                    </div>
                    <ul class="side-list" id="fav-list">
                        <li class="side-item" style="color:var(--muted); cursor:default;">즐겨찾기 팀이 없습니다.</li>
                    </ul>
                </div>

                <div class="side-section">
                    <div class="side-title">
                        <span>League</span>
                        <button type="button" id="reset-team-select" class="toggle-hide-btn">전체</button>
                    </div>
                    <ul class="side-list" id="league-team-list"></ul>
                </div>

                <div class="side-section">
                    <div class="side-title">
                        <span>나의 팀</span>
                        <span class="side-sub">+ 팀 추가</span>
                    </div>
                    <ul class="side-list" id="my-team-list"></ul>
                    <div class="add-team-box">
                        <select id="add-team-select" aria-label="나의 팀 추가 선택">
                            <option value="">팀 선택</option>
                        </select>
                        <button type="button" id="add-team-btn" class="btn-sm primary">+</button>
                    </div>
                </div>
            </aside>

            <main class="center-stack">
                <section class="panel" aria-label="날짜 및 정렬 제어">
                    <div class="date-bar">
                        <div class="date-nav-group">
                            <button type="button" id="prev-day" class="icon-btn" aria-label="이전 날짜">&lt;</button>
                            <div class="date-current" id="current-date-label">전체 경기</div>
                            <button type="button" id="next-day" class="icon-btn" aria-label="다음 날짜">&gt;</button>
                        </div>
                        <div class="date-actions">
                            <button type="button" id="today-btn" class="btn-sm">시즌시작</button>
                            <input type="date" id="calendar-picker" aria-label="캘린더 날짜 선택" />
                            <button type="button" id="all-dates-btn" class="btn-sm">전체날짜</button>
                        </div>
                    </div>

                    <div class="sort-tabs">
                        <div class="tab-group" role="tablist" aria-label="정렬 기준">
                            <button type="button" class="tab-btn active" data-mode="default">기본</button>
                            <button type="button" class="tab-btn" data-mode="season">시즌순</button>
                            <button type="button" class="tab-btn" data-mode="popular">인기순</button>
                        </div>
                        <span class="side-sub" id="match-summary-text">0경기</span>
                    </div>
                </section>

                <section class="match-group" aria-label="지난경기">
                    <div class="group-header">
                        <div class="group-left">
                            <span>지난경기</span>
                            <span class="group-count" id="ft-count">(0)</span>
                        </div>
                        <button type="button" class="toggle-hide-btn" data-target="ft-body">숨기기</button>
                    </div>
                    <div class="group-body" id="ft-body"></div>
                </section>
            </main>

            <aside class="panel right-panel" aria-label="Premier League 순위">
                <div class="league-head">
                    <div class="league-top-dots">
                        <span>● ● ● ● ●</span>
                        <span>2024-25</span>
                    </div>
                    <div class="league-title-row">
                        <div>
                            <div class="league-title">Premier League</div>
                            <div class="league-sub">잉글랜드</div>
                        </div>
                        <a href="./api/html-file/standings.html" class="btn-sm">전체보기</a>
                    </div>
                </div>

                <table class="rank-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th class="t-col">팀</th>
                            <th>경기</th>
                            <th>득실</th>
                            <th>승점</th>
                        </tr>
                    </thead>
                    <tbody id="right-standings-body"></tbody>
                </table>
            </aside>
        </div>
    </div>
</body>

</html>
