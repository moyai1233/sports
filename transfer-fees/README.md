# 이적료 데이터 설정

이적료 검색은 MySQL의 `sports_db`에 있는 `transfer_fee_records`와 `transfer_fee_players`를 조회합니다. 접속 설정은 `auth/db.php`를 사용합니다.

MySQL 서버를 실행한 뒤 프로젝트 루트에서 다음 명령으로 초기 데이터를 한 번 가져옵니다. `root`는 가져오기 권한이 있는 MySQL 계정으로 바꿀 수 있습니다.

```sh
mysql -u root -p < transfer-fees/sql/transfer-fees.sql
```

이후 PHP 8.2 이상과 `mysqli`가 활성화된 PHP 서버에서 `/transfer-fees/transfer-fees.php`를 열어 검색합니다.
