<?php

function transferPositions(): array
{
    return ['Attack' => '공격수', 'Midfield' => '미드필더', 'Defender' => '수비수', 'Goalkeeper' => '골키퍼'];
}

function searchTransferDatabase(array $filters, bool $applyFilters): array
{
    // player_id로 이적 기록과 선수 정보를 연결합니다.
    // LEFT JOIN은 선수 정보가 없는 이적 기록도 결과에 남깁니다.
    // TIMESTAMPDIFF는 이적일까지 지난 만 나이를 구합니다.
    // 생년월일이 없거나 이적일보다 늦으면 CASE의 결과는 NULL입니다.
    $sql = 'SELECT t.*, p.position,
                   CASE WHEN p.birth_date <= t.transfer_date
                        THEN TIMESTAMPDIFF(YEAR, p.birth_date, t.transfer_date) END AS age
            FROM transfer_fee_records AS t
            LEFT JOIN transfer_fee_players AS p ON p.player_id = t.player_id';
    $conditions = []; // WHERE에 들어갈 조건식입니다.
    $params = []; // 각 조건식의 물음표(?)에 순서대로 넣을 입력값입니다.
    // 사용자 입력은 SQL에 붙이지 않고 준비된 쿼리의 값으로 전달합니다.
    $rules = [
        // 이름에 검색어가 포함되는지 확인합니다. LOWER는 대소문자 차이를 없앱니다.
        'player_name' => 'LOCATE(LOWER(?), LOWER(player_name)) > 0',
        // 이전 구단과 새 구단을 각각 비교합니다.
        'from_club_name' => 'from_club_name = ?',
        'to_club_name' => 'to_club_name = ?',
        // 이적일에서 연도만 꺼냅니다. 시작·종료 연도도 결과에 포함됩니다.
        'start_year' => 'YEAR(transfer_date) >= ?',
        'end_year' => 'YEAR(transfer_date) <= ?',
        // 이적료 범위는 유로 단위입니다. NULL인 금액은 범위 비교에 포함되지 않습니다.
        'min_fee' => 'transfer_fee >= ?',
        'max_fee' => 'transfer_fee <= ?',
        // 선수 테이블의 포지션과 JOIN으로 계산한 만 나이를 비교합니다.
        'position' => 'position = ?',
        'min_age' => 'age >= ?',
        'max_age' => 'age <= ?',
    ];
    foreach ($rules as $key => $condition) {
        // 빈 필드는 건너뜁니다. '0'은 유효한 입력값이므로 조건에 추가합니다.
        if ($filters[$key] !== '') {
            $conditions[] = $condition;
            $params[] = $filters[$key];
        }
    }
    if (!$applyFilters) {
        // 검색 전이거나 검증에 실패했으면 항상 거짓인 조건으로 결과를 비웁니다.
        $conditions[] = '1 = 0';
    }
    $top = $applyFilters ? (int) $filters['top'] : 0;
    if ($top > 0) {
        // 상위 순위에는 금액이 기록된 이적만 넣습니다. 0유로도 해당합니다.
        $conditions[] = 'transfer_fee IS NOT NULL';
    }
    // 안쪽 쿼리의 age를 바깥쪽 WHERE에서 일반 열처럼 사용합니다.
    $query = 'SELECT * FROM (' . $sql . ') AS transfers';
    if ($conditions !== []) {
        $query .= ' WHERE ' . implode(' AND ', $conditions);
    }
    // Top은 이적료순, 일반 검색은 최신 이적일순입니다. 동점이나 같은 날짜는 id로 정렬합니다.
    $query .= $top > 0 ? ' ORDER BY transfer_fee DESC, id LIMIT ' . $top : ' ORDER BY transfer_date DESC, id';

    try {
        // 로그인 기능과 같은 002 연결 설정을 사용합니다.
        require __DIR__ . '/../../auth/db.php';
        // 쿼리를 실행하고, 각 행을 열 이름으로 접근할 수 있는 배열로 가져옵니다.
        $matches = $conn->execute_query($query, $params)->fetch_all(MYSQLI_ASSOC);
    } catch (mysqli_sql_exception $error) {
        // DB 오류의 상세 내용은 서버 로그에 남기고 페이지에는 실패 상태만 전달합니다.
        error_log('Transfer fee query failed: ' . $error->getMessage());
        return ['opened' => false, 'matches' => []];
    }

    $positions = transferPositions();
    foreach ($matches as &$record) {
        $record['position'] = $positions[$record['position']] ?? '정보 없음';
        $record['transfer_age'] = $record['age'] === null ? '정보 없음' : $record['age'] . '세';
        // 화면에서 미공개 금액과 실제 0유로를 구분합니다.
        $record['transfer_fee'] = $record['transfer_fee'] ?? '';
    }
    unset($record);
    return ['opened' => true, 'matches' => $matches];
}
