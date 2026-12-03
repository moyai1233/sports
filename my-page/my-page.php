<?php
session_start();

// 로그인 처리에서 저장한 세션으로 본인 정보만 표시합니다.
$loggedIn = isset($_SESSION['user_id']);
$nicknameUpdated = $loggedIn && !empty($_SESSION['nickname_updated']);
unset($_SESSION['nickname_updated']);
?>
<!doctype html>
<html lang="ko">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>마이페이지</title>
    <link rel="stylesheet" href="../sports.css">
    <link rel="stylesheet" href="../auth/auth/css/auth.css">
    <script src="../api/js-file/team-preferences.js" defer></script>
    <script src="./my-teams.js" defer></script>
    <style>
        .saved-team-list { padding: 0; list-style: none; }
        .saved-team-list li {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.75rem;
            padding: 0.5rem 0;
            border-bottom: 1px solid var(--background);
        }
    </style>
</head>
<body>
    <?php $menuPrefix = '../'; $currentPage = 'my-page/my-page.php'; require __DIR__ . '/../menu.php'; ?>
    <main class="page">
        <h1>마이페이지</h1>
        <section class="ui-card auth-card" aria-labelledby="account-title">
            <h2 id="account-title">내 계정</h2>
            <?php if ($loggedIn): ?>
                <?php if ($nicknameUpdated): ?>
                    <p class="ui-notice ui-notice--success" role="status">닉네임이 변경되었습니다.</p>
                <?php endif; ?>
                <dl>
                    <dt>닉네임</dt>
                    <dd><?= htmlspecialchars($_SESSION['nickname'] ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></dd>
                    <dt>아이디</dt>
                    <dd><?= htmlspecialchars($_SESSION['user_id'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></dd>
                </dl>
                <div class="ui-actions">
                    <a class="ui-button" href="../auth/auth/nickname_edit.php">닉네임 변경</a>
                    <a class="ui-button ui-button--secondary" href="../auth/auth/logout.php">로그아웃</a>
                </div>
            <?php else: ?>
                <p>로그인하면 내 계정 정보를 확인할 수 있어요.</p>
                <div class="ui-actions">
                    <a class="ui-button" href="../auth/auth/login.php">로그인</a>
                    <a class="ui-button ui-button--secondary" href="../auth/auth/register.php">회원가입</a>
                </div>
            <?php endif; ?>
        </section>
        <section aria-labelledby="saved-teams-title">
            <h2 id="saved-teams-title">관심 팀</h2>
            <p>이 브라우저에서 홈에 추가한 팀을 관리할 수 있어요.</p>
            <div class="ui-grid">
                <section class="ui-card" aria-labelledby="favorites-title">
                    <h3 id="favorites-title">즐겨찾기</h3>
                    <p id="favorites-empty">즐겨찾기 팀이 없습니다.</p>
                    <ul class="saved-team-list" id="saved-favorites" aria-labelledby="favorites-title"></ul>
                </section>
                <section class="ui-card" aria-labelledby="my-teams-title">
                    <h3 id="my-teams-title">나의 팀</h3>
                    <p id="my-teams-empty">추가한 팀이 없습니다.</p>
                    <ul class="saved-team-list" id="saved-my-teams" aria-labelledby="my-teams-title"></ul>
                </section>
            </div>
            <p id="saved-teams-status" role="status"></p>
        </section>
    </main>
</body>
</html>
