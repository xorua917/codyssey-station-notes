# 역노트 검증 기록

## 공개 배포본

[역노트 열기](https://xorua917.github.io/codyssey-station-notes/) · [배포 화면 캡처 · 데스크톱](screenshots/home-desktop.webp) · [모바일](screenshots/home-mobile.webp) · [최초로 성공한 배포 실행](https://github.com/xorua917/codyssey-station-notes/actions/runs/50036569317/attempts/2)

| 실행 환경 | 확인한 순서와 결과 |
| --- | --- |
| 배포 웹사이트 · 새 브라우저 세션 | 홈과 목록에서 정동진역·군산역·서울역 3건 조회 → 영동선으로 필터링해 정동진역 1건 확인 → 상세에서 해당 ID 조회 HTTP 200. 로그아웃 상태의 작성·계정 주소는 로그인 화면으로 연결됐습니다. |
| 서울 리전 Supabase · SQL Editor | 새 UUID로 `검증역` 등록 1행 → `수정검증역`으로 수정 1행 → 같은 행 삭제 1행 → 같은 UUID 재조회 0행. 한 트랜잭션에서 끝내 공개 견본 3건을 보존했습니다. |

## 실행한 검사

설치 후 `npm test`는 입력·검색 단위 테스트를, `npm run test:db`는 메모리 안의 PostgreSQL에서 행 접근 정책을 검사합니다. 브라우저 검사는 `npx playwright install chromium`을 한 번 실행한 뒤 `npm run test:ui`로 재현할 수 있습니다. 이미 Edge가 설치된 Windows에서는 PowerShell에서 `$env:BROWSER_CHANNEL = "msedge"`를 지정할 수도 있습니다. 테스트가 자체 Vite 서버와 격리된 HTTP 응답을 사용하므로 실제 계정이나 배포 데이터가 필요하지 않습니다.

| 검사 환경 | 실행과 관찰 |
| --- | --- |
| Node.js 내장 테스트 | `npm test` 6개 통과. 공백 제거, 필수값, 윤일과 잘못된 날짜, 한글·이모지 길이 경계, 검색·노선 교집합, 공개용 설정 판별을 확인했습니다. |
| 독립 PostgreSQL 엔진 | PGlite에 Auth의 회원 식별 함수와 두 역할을 준비하고 제출용 SQL을 그대로 실행했습니다. 비로그인 조회는 견본 3행, 비로그인 쓰기는 권한 오류였습니다. 작성자 본인은 1행을 등록·수정·삭제했습니다. 다른 계정의 조회·수정·삭제와 이전 버전으로 한 수정은 대상 0행이었습니다. |
| 데스크톱·모바일 브라우저 | Edge에서 1280×900과 390×844로 같은 홈을 열었습니다. 이미지가 정상 표시됐고 모바일에서 가로 넘침이 없었습니다. |
| 브라우저 HTTP 모의 응답 | 실제 SDK가 요청하는 Auth·Data API 경로의 응답을 제어했습니다. 조회 실패 시 재시도가 나타났고, 재시도 중 로딩 표시를 거쳐 카드 세 장이 복구됐습니다. 저장 응답을 지연하면 제출 버튼과 필드가 잠겼고, 저장 실패 후 입력값을 유지한 채 다시 저장할 수 있었습니다. |
| 브라우저 사용자 흐름 | 작성 URL에서 로그인 후 원래 폼으로 복귀, 빈 필드 포커스, 실시간 미리보기, 등록 후 상세 새로고침, 수정 후 목록 반영, 삭제 취소와 확정, 빈 목록과 없는 상세, 로그아웃, 잘못된 주소 안내를 확인했습니다. 이 실행의 JavaScript 오류는 0건이었습니다. |

브라우저 오류·지연 검사는 동일한 상황을 재현하기 위해 격리한 HTTP 응답을 사용했습니다. 위 공개 배포본 검사는 배포된 페이지에서 실제 Supabase를 호출했습니다.

## 작성 화면 · 로컬 브라우저 테스트

![역 이름과 방문 메모를 입력한 뒤 오른쪽 승차권에 같은 값이 표시된 작성 화면](screenshots/form-preview.webp)

## 배포본에서 다시 확인하는 순서

1. 홈에서 공개 견본을 열고 상세 주소를 새로고침합니다.
2. 로그인한 뒤 새 방문 기록을 만들고 상세 주소를 복사합니다. 이때 저장한 원격 행의 ID가 URL에 표시됩니다.
3. 새 탭에서 같은 주소를 열고 메모를 고칩니다. 목록 검색으로 수정한 문구를 찾습니다.
4. 상세에서 삭제를 한 번 취소한 뒤 확정합니다. 이전 상세 주소를 다시 열어 없는 기록 안내를 확인합니다.

<details>
<summary>승강장 이미지 제작 정보</summary>

홈의 승강장 이미지는 이 프로젝트에 사용할 목적으로 생성한 이미지입니다. 특정 역의 실제 촬영 장소를 나타내지 않습니다. 원본을 1400×933 WebP로 변환했습니다.

생성에 사용한 문구

> Photorealistic-natural. Wide landscape editorial photograph for a Korean railway travel journal. Quiet small Korean passenger railway station platform in clear early morning light, seen lengthwise from the platform. A classic deep teal and muted cream passenger train with warm red-orange detail waits along the right, weathered pale concrete canopy receding overhead, yellow tactile paving running in perspective, distant low blue-green wooded hills. Slight 35 mm film grain, warm sunlit concrete with cool green shadow, beautifully composed, authentic rail infrastructure, quiet and grounded. Landscape 3:2, usable central crop, no prominent signs, no readable text, no logos, no overlay, no border.

</details>
