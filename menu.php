<?php
$menuPrefix = $menuPrefix ?? './';
$currentPage = $currentPage ?? '';
$menuItems = [
    'transfer-fees/transfer-fees.php' => '이적료 비교',
    'api/html-file/fixtures.html' => '경기 일정',
    'api/html-file/standings.html' => '순위표',
    'api/html-file/team_stats.html' => '팀 통계',
    'api/html-file/transfers.html' => '스쿼드·이적',
    'my-page/my-page.php' => '마이페이지',
];
?>
<nav class="site-nav" aria-label="주 메뉴">
    <a class="site-home" href="<?= $menuPrefix ?>index.php" <?= $currentPage === 'index.php' ? ' aria-current="page"' : '' ?>>
        <img src="<?= $menuPrefix ?>sportslogo.png" width="80" height="60" alt="4-3-3 홈">
    </a>
    <?php foreach ($menuItems as $path => $label): ?>
        <a href="<?= $menuPrefix . $path ?>" <?= $currentPage === $path ? ' aria-current="page"' : '' ?>><?= $label ?></a>
    <?php endforeach; ?>
</nav>
