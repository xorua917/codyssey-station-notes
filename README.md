# 역노트 · Station Notes

철도역에 다녀온 날의 노선과 풍경을 승차권 모양의 카드에 기록하는 React SPA입니다. 처음 방문하면 정동진·군산·서울역의 합성 견본 세 장을 볼 수 있습니다. 로그인하면 내 기록장을 열어 방문 기록을 작성하고 다시 찾아볼 수 있습니다.

[배포된 역노트 열기](https://xorua917.github.io/codyssey-station-notes/) · [방문 기록 목록](https://xorua917.github.io/codyssey-station-notes/#/notes)

![정동진·군산·서울역 견본이 표시된 역노트 홈](docs/screenshots/home-desktop.webp)

## 실행 방법

Node.js 22.12 이상과 npm이 필요합니다. 배포 워크플로는 Node.js 24를 사용합니다.

1. Supabase 프로젝트를 만들고 SQL Editor에서 [초기 마이그레이션](supabase/migrations/202612170001_station_notes.sql)을 한 번 실행합니다. 테이블, 행 접근 정책, 읽기 전용 견본 세 건이 함께 생성됩니다.
2. 프로젝트 루트에 `.env.example`을 복사해 `.env.local`을 만듭니다. macOS·Linux는 `cp .env.example .env.local`, PowerShell은 `Copy-Item .env.example .env.local`을 사용합니다. Supabase의 **Connect**에서 Project URL과 publishable key를 가져와 아래 두 변수에 넣습니다.
3. 터미널에서 다음 명령을 실행하고 Vite가 표시한 로컬 주소를 엽니다.

```sh
npm ci
npm run dev
```

| 환경변수 | 사용처 |
| --- | --- |
| `VITE_SUPABASE_URL` | 해당 프로젝트의 HTTPS API 주소 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | 브라우저에서 사용할 공개 키. 데이터 접근 권한은 DB의 RLS 정책이 검사합니다. |
| `VITE_ENABLE_GUEST` | 기본값 `false`. Supabase Auth에서 Anonymous Sign-Ins를 켰을 때 `true`로 설정하면 게스트 로그인 버튼도 표시합니다. |

`.env`와 `.env.local`은 Git에서 제외됩니다. 서버 전용 키와 DB 비밀번호는 브라우저에 제공할 수 없습니다. 배포 전에 설정 검사기가 공개 키 형식을 확인합니다. [Supabase React 연결 가이드](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs)

이메일 가입을 사용하려면 Supabase **Authentication → URL Configuration**의 Site URL과 허용된 redirect URL에 서비스 주소를 등록합니다. 이메일 확인이 켜져 있으면 가입 폼에 안내가 표시됩니다. 가입한 브라우저에서 확인 링크를 열거나 이메일 확인 후 다시 로그인합니다. 게스트는 로그아웃하면 같은 기록장을 복구할 수 없다는 안내를 계정 화면에서 볼 수 있습니다. [Supabase 익명 로그인](https://supabase.com/docs/guides/auth/auth-anonymous)

## 사용해 보기

| 주소 | 할 수 있는 일 |
| --- | --- |
| `#/` | 최근 방문 기록 또는 공개 견본을 보고 기록 쓰기로 이동 |
| `#/notes` | 방문일순 목록에서 역 이름·노선·메모를 검색하고 노선으로 필터링 |
| `#/notes/:id` | 기록 한 건의 방문일·노선·메모를 읽고 내 기록을 수정하거나 삭제 |
| `#/notes/new` | 역 이름, 노선, 방문일, 메모를 입력하고 승차권 미리보기 확인 |
| `#/notes/:id/edit` | 기존 값을 불러와 수정 |
| `#/login` | 이메일 가입·로그인, 설정된 프로젝트의 게스트 로그인 |
| `#/profile` | 로그인한 계정 확인과 로그아웃 |
| 그 밖의 주소 | 페이지를 찾을 수 없다는 안내와 목록 이동 링크 |

`HashRouter`를 사용해 정적 호스팅에서도 상세 페이지 주소를 복사하거나 새로고침할 수 있습니다. 별도 URL 재작성 설정이 필요하지 않습니다.

1. **기록 목록**에서 공개 견본을 선택해 상세를 봅니다. **기록 쓰기**를 누르면 로그인 후 작성 화면으로 돌아옵니다.
2. 방문 기록을 입력하고 **기록 저장**을 누릅니다. 상세 화면을 새로고침해 저장한 값이 유지되는지 확인합니다.
3. **기록 수정**에서 메모를 고치고 목록에서 역 이름을 검색합니다. 삭제는 상세에서 취소하거나 한 번 더 확인할 수 있습니다.

## 보너스 과제

| 항목 | 앱에서 확인하는 방법 |
| --- | --- |
| R-016 전역 상태 | 로그인하면 헤더의 로그인 링크가 내 계정으로 바뀝니다. 작성 후에는 이동한 상세 화면에서도 저장 알림이 보입니다. |
| R-017 렌더링 최적화 | 목록의 원격 데이터가 그대로인 동안 노선 선택지를 재사용하고, 검색어·노선이 바뀔 때만 필터 결과를 다시 계산합니다. 그대로 남은 카드는 같은 기록 객체를 전달받습니다. |
| R-018 인증과 보호 경로 | 로그아웃한 상태에서 `#/notes/new` 또는 `#/profile`을 열면 로그인 화면으로 이동합니다. 로그인 후 처음 요청한 화면으로 돌아옵니다. |

## React 구조와 데이터 흐름

React 19, React Router 7, Vite 8, Supabase JavaScript SDK 2, PostgreSQL, 순수 CSS를 사용합니다.

| 위치 | 책임과 선택 이유 |
| --- | --- |
| [pages](src/pages) | URL별 화면 조합과 페이지 이동을 정합니다. `Record`는 주소의 ID를 읽고 상세·수정에 같은 조회를 사용합니다. |
| [components](src/components) | `Action`의 목적지·버튼 상태, `PageTitle`의 제목, `Field`의 오류, `LineTag`의 노선, `Brand`의 링크 여부, `NoteGrid`의 기록 목록, `NoteCard`의 단일 기록, `NoteForm`의 원본 여부처럼 props로 표현을 바꿉니다. `StatusPanel`과 `AsyncContent`는 조회 상태를 공통으로 표현합니다. |
| [hooks/useNotes.js](src/hooks/useNotes.js) | `useNotes`와 `useNote`가 목록·상세 데이터, 로딩·오류·재시도를 소유합니다. 쿼리 대상이나 재시도 횟수가 바뀌면 다시 불러옵니다. |
| [hooks/session.jsx](src/hooks/session.jsx) | 헤더·보호 화면에서 함께 사용하는 로그인 상태와 저장 후 페이지를 이동해도 보여야 하는 알림을 Context에 둡니다. |
| [lib](src/lib) | Supabase 연결, 테이블 조회·변경, 폼 규칙을 분리해 같은 데이터 규칙을 등록·수정에서 공유합니다. |

**이벤트가 렌더링을 바꾸는 세 가지 예**는 다음과 같습니다.

| 이벤트 | 상태 소유자와 변경 | 사용자에게 보이는 결과 |
| --- | --- | --- |
| 역 이름 입력 | `NoteForm`이 `draft.station`을 갱신하고 자식에게 새 props를 전달 | 같은 입력이 승차권 미리보기에 즉시 나타납니다. 빈 값은 필드 아래에 표시되고 제출하면 첫 오류로 포커스가 갑니다. |
| 검색어·노선 변경 | `FilteredList`가 `query`와 `line`을 보유하고 `useMemo`로 현재 데이터에서 교집합을 계산 | 추가 네트워크 요청 없이 결과 건수와 카드가 함께 바뀝니다. 결과가 없으면 필터를 초기화할 수 있습니다. |
| 저장 클릭 | `NoteForm`이 `pending`을 켜고 요청합니다. 성공하면 알림 Context를 갱신하고 상세 주소로 이동합니다. | 저장 중에는 버튼과 입력이 잠깁니다. 실패하면 폼과 입력값을 보존하고, 성공하면 원격 DB에서 읽은 상세가 열립니다. |

`props`는 부모가 내려준 현재 값입니다. 필드 자체가 원본을 고치면 미리보기와 값이 갈라질 수 있어 입력을 받는 `onChange`도 부모가 전달합니다. 반면 노선 필터는 목록에서만 쓰이므로 페이지 안에, 여러 페이지에서 공유하는 세션만 Context에 보관합니다. 카드에는 `React.memo`를 적용해 같은 기록 객체를 받는 카드의 반복 렌더링을 줄입니다.

조회 효과는 최초 마운트와 `key`, 조회 함수, 재시도 횟수 변경 뒤 실행됩니다. 목록의 키에는 회원 ID, 상세에는 회원 ID와 기록 ID가 들어갑니다. 라우트나 계정이 바뀌면 정리 함수가 기존 요청을 중단해 이전 응답이 새 화면에 나타나는 것을 막습니다. 조회 중에는 스피너, 실패하면 재시도, 빈 목록이면 첫 기록 쓰기, 성공하면 카드가 표시됩니다. 상세에서 읽을 수 없는 ID는 별도 안내로 연결합니다.

## 저장과 접근 범위

앱은 Supabase Data API의 단일 테이블 `public.station_notes`를 읽고 씁니다. 역 이름·노선·방문일·메모가 내용이고 UUID·소유자·생성 시각·버전은 식별과 동시 수정을 관리합니다. 저장 성공 후 상세에 진입할 때 ID로 다시 조회하므로 새로고침이나 다른 기기에서도 이메일 계정의 기록을 불러올 수 있습니다.

견본 세 건은 소유자가 비어 있습니다. 일반 사용자는 자신의 ID로 생성되는 기록만 쓸 수 있습니다. RLS가 요청의 회원 ID를 검사하고, 쓰기 가능한 열에서도 소유자를 제외해 작성자를 바꿀 수 없습니다. 수정·삭제 요청은 읽을 때의 버전을 조건에 포함하므로 두 창에서 같은 기록을 편집해도 먼저 저장한 내용이 조용히 덮어써지는 일을 막습니다. 등록 요청을 다시 보낼 때는 같은 UUID를 사용합니다. [마이그레이션 SQL](supabase/migrations/202612170001_station_notes.sql) · [Supabase 행 수준 보안](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 테스트 및 배포

```sh
npm test
npm run build
npm run preview
```

[브라우저와 DB 검증 기록](docs/verification.md)에서 테스트 조건과 화면을 볼 수 있습니다.

GitHub에서 **Settings → Pages → Source**를 **GitHub Actions**로 설정합니다. **Settings → Secrets and variables → Actions**에서 위 URL과 publishable key를 같은 이름의 repository secrets로 등록합니다. 게스트 기능을 쓰는 경우에만 `VITE_ENABLE_GUEST=true`를 repository variable에 추가합니다. [배포 워크플로](.github/workflows/pages.yml)가 `main`에서 테스트와 설정 검사를 통과한 빌드를 올립니다. [GitHub Pages 배포 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
