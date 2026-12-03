<?php
session_start();

// 세션 데이터와 쿠키 모두 삭제
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 3600, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}
session_destroy();

header('Location: ../../my-page/my-page.php');
exit;
