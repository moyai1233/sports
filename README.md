# Sports

## PHP 실행

터미널에서 `sports` 폴더로 이동한 뒤 PHP 내장 서버를 실행합니다. `php -v`로 PHP가 설치되어 있는지 확인할 수 있습니다.

```sh
php -S localhost:8000
```

브라우저에서 [메인 화면](http://localhost:8000/index.php)을 열면 메뉴에서 이적료 비교, 경기 일정, 마이페이지로 이동할 수 있습니다. 서버를 종료하려면 터미널에서 `Ctrl+C`를 누릅니다.

## UI 디자인 템플릿

[UI 디자인 템플릿](./design-template.html)을 브라우저에서 열면 제목(`h1`~`h3`), 본문(`p`), 폼, 버튼, 카드, 데이터 표, 상태 배지와 알림을 확인할 수 있습니다. 다른 화면에 적용할 때는 템플릿의 마크업과 `sports.css`의 클래스를 참고하세요.

## MySQL 관리 화면 열기 (phpMyAdmin)

macOS에서 Homebrew로 설치한 phpMyAdmin을 사용하는 방법입니다. MySQL 서버가 꺼져 있다면 `brew services start mysql`로 시작합니다. PHP 사이트 서버와 별도의 터미널에서 다음 명령을 실행합니다.

```sh
php -S 127.0.0.1:8080 -t "$(brew --prefix)/share/phpmyadmin"
```

[phpMyAdmin](http://127.0.0.1:8080/)을 열고 로컬 MySQL 계정으로 로그인합니다. 왼쪽에서 `002`를 선택하면 회원과 이적료 테이블을 확인할 수 있습니다. 관리 화면 서버를 종료하려면 해당 터미널에서 `Ctrl+C`를 누릅니다.

## MySQL 초기 데이터 가져오기

`sports` 폴더에서 아래 명령을 실행합니다. SQL 파일이 `002`를 생성하고 필요한 테이블을 준비합니다. `root`는 사용 중인 MySQL 계정으로 바꿀 수 있습니다.

```sh
mysql -u root -p < auth/auth/users.sql
mysql -u root -p < transfer-fees/sql/transfer-fees.sql
```

이적료 SQL은 처음 설정할 때 한 번 가져옵니다. phpMyAdmin에서 같은 작업을 하려면 **가져오기** 탭에서 위 SQL 파일을 하나씩 선택해 실행합니다.
