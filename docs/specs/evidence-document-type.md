# 증빙 서류 종류 선택·교사용 서류 모아보기 (UI 선행)

이슈: #131 · 서버: team-incube/GSMC-Server-V4#337

## 목표

- 학생이 증빙 파일을 새로 첨부할 때, 그 파일이 어떤 서류인지(성적표, 봉사 확인서 등) 함께 고른다.
- 교사가 `/documents`에서 학생들이 제출한 증빙 서류를 학년·반·카테고리·서류 종류로 걸러 보고 내려받는다.
- 서버 API(#337)가 아직 없으므로 이번 작업은 **UI까지만** 만든다. 서버 연동 지점은 `shortcut:` 주석으로 표시해 둔다.

### 범위 밖

- 서버 API 연동. 서류 종류 전송, 모아보기 실제 조회, 표시용 파일 이름 수신이 해당한다. #337이 끝나면 별도 작업으로 한다.
- 심사 요청 화면과 학생 상세 화면에서 원본 파일 이름을 표시용 이름(`카테고리_서류종류_학번`)으로 바꾸는 일(#131 할 일 2번). 서버 응답 필드가 생겨야 바꿀 수 있다.
- 모아보기 일괄 다운로드(zip 등). 서버 스펙에 없다.
- Figma 디자인. 시안이 없으므로 기존 화면 패턴을 따른다.

## 결정 사항

| 결정 | 기각한 대안 | 이유 |
|---|---|---|
| 기존 화면 패턴을 따른다. 학생 쪽은 모달 폼의 `FileField` 아래에 드롭다운을 두고, 교사 쪽은 `students` 페이지의 필터 바와 테이블 구조를 쓴다. | 새 디자인을 그린다. | 디자인이 없다. 기존 톤과 맞추면 리뷰가 쉽고, 나중에 시안이 나와도 바꿀 범위가 작다. |
| ~~카테고리별 서류 종류 선택지는 client 상수로 두고~~ → **서버 `documentTypeOptions`에서 받아오고**(`@repo/lib`의 `useDocumentTypeOptionsQuery`), 학생 목록 끝에 "직접 입력"을 붙인다. | 임시 상수를 계속 둔다. | 서버 #337이 선택지를 정의했다. 처음에는 서버가 정하기 전이라 임시 상수로 두었다(아래 표). |
| 첫 번째 선택지를 기본값으로 선택해 둔다. | 선택하지 않은 상태로 시작해 학생이 직접 고르게 한다. | 선택지가 하나뿐인 카테고리가 많아 매번 고르게 하면 입력 부담만 는다. |
| 서류 종류는 새 파일을 첨부했을 때만 보이고, 반드시 정해야 한다. 직접 입력을 골랐다면 빈 값으로 낼 수 없다. | 언제나 보인다. 또는 선택 사항으로 둔다. | 서류 종류는 파일의 속성이다. 파일을 바꾸지 않는 수정에서는 물을 이유가 없다. 비어 있으면 표시용 이름을 만들 수 없다. |
| client의 `AwardTypeSelect`를 옵션 목록을 받는 범용 `Select`로 바꿔 대회 종류와 서류 종류에 함께 쓴다. | 비슷한 드롭다운을 하나 더 만든다. 또는 `@repo/ui`로 옮긴다. | 같은 동작의 드롭다운이 두 벌이 되면 키보드·포털 처리가 갈라진다. 당시 admin은 칩 필터를 써서 옮기지 않았다. #156에서 admin 필터도 드롭다운이 되어 `Select`를 `@repo/ui`로 옮겼다. |
| 모아보기는 admin `/documents` 라우트에 만들고, 헤더 메뉴의 "순위" 뒤에 "서류"를 넣는다. | 메인(심사 요청) 화면 안에 섹션으로 넣는다. | 교사 피드백은 "다운로드 영역 추가"다. 하지만 필터와 페이지네이션이 있는 목록이라 독립된 페이지가 낫다. |
| 테이블 열은 파일 이름(`카테고리_서류종류_학번`), 학생(학번·이름), 카테고리, 서류 종류, 내려받기 버튼이다. 페이지네이션을 둔다. | 학생별로 묶어 접고 편다. | 서버 #337 스펙은 파일 단위 목록과 페이지네이션이다. |
| 학년·반 필터는 `features/student-filter`의 `StudentFilterBar`를 `showSort={false}`로 재사용하고, 카테고리·서류 종류 필터를 더한다. 필터 상태는 `useState`로 둔다. | 필터 바를 새로 만든다. 또는 필터를 URL 쿼리에 둔다. | 학생 페이지와 심사 요청 페이지가 이미 이 필터 바와 `useState` 방식을 쓴다. 일관성을 지킨다. |
| API가 없는 동안 `entities`에 목업 데이터를 돌려주는 fetch 함수를 두고, 화면은 TanStack Query로 그 함수를 부른다. | 빈 상태만 보여 준다. | 목업이 있어야 테이블·필터·페이지네이션을 실제로 확인할 수 있다. 서버가 나오면 fetch 함수 안쪽만 바꾸면 된다. |

### 서류 종류 선택지 (임시, 서버 연동으로 대체됨)

> 아래 표는 서버 연동 전 임시 상수였고 지금은 코드에 없다. 선택지는 서버가 정하며, 화면 항목은 `apiTypes` 첫 값(공인점수는 TOEIC)으로 물어 받는다. 서버 TOEIC_ACADEMY는 서류 종류가 달라 공인점수 화면에는 반영되지 않는다.

| 카테고리 | 선택지 |
|---|---|
| 독서활동 (`READING`) | 완주증명서 |
| 봉사활동 (`VOLUNTEER`) | 봉사 확인서 |
| 직업기초능력평가 (`JOB_SKILL`) | 성적 확인서 |
| 자격증 (`LICENSE`) | 자격증 사본, 합격 확인서 |
| TOPCIT (`TOPCIT`) | 성적 확인서 |
| 공인점수 (`LANGUAGE_SCORE`) | 성적표 |
| 수상경력 (`AWARD`) | 수상 증명서, 상장 사본 |
| 뉴로우스쿨 (`NEWROW_SCHOOL`) | 참여 확인서 |
| 외부활동 (`EXTERNAL_ACTIVITY`) | 공문, 참여 확인서 |

모든 목록 끝에 "직접 입력"이 붙는다. 교사 화면 필터에서 쓰려면 admin도 이 목록이 필요하므로 `@repo/lib`의 `certification.ts`에 둔다. 두 앱이 함께 쓰는 코드는 `packages/`에 둔다는 규칙을 따른다.

## 제약

- 색은 `theme.css` 토큰만 쓴다. 다크 모드는 토큰으로 처리한다.
- FSD 방향은 `app → views → features → entities → shared`이다. 같은 레이어의 다른 슬라이스는 가져오지 않는다.
- 앱끼리 서로 import하지 않는다. 공유 코드는 `@repo/*`로만 가져온다.
- 드롭다운의 기존 접근성 동작을 유지한다. combobox·listbox 역할, 키보드 조작, Esc를 누르면 목록만 닫히는 처리, 모달 안에서 포털로 띄우는 처리가 해당한다.
- 서버와 아직 맞추지 않은 값은 모두 `shortcut:` 주석으로 표시한다. 서류 종류 필드명, 선택지, 모아보기 응답 모양이 해당한다.
- Next.js 16 라우트를 추가하기 전에 `node_modules/next/dist/docs/`의 해당 가이드를 확인한다.

## 남은 질문

- **서류 종류를 서버에 보내는 시점과 필드명**: 업로드 확정 때 보낼지, 점수·증빙에 연결할 때 보낼지 아직 모른다. #337에서 정해지면 `uploadFile` 또는 `addScoreWithFile`·`patchMyScore` 중 맞는 곳에 연결한다. 이번에는 폼 상태와 mutation 변수까지만 전달한다.
- ~~**선택지 목록 확정**~~ → 해결: 서버가 선택지를 내려주어 상수를 지우고 응답을 쓴다. 공인점수의 TOEIC_ACADEMY 처리는 남아 있다(#131 참고).
- **모아보기 응답 모양과 페이지 크기**: #337 쿼리가 나오면 목업 타입을 실제 응답에 맞춘다.
- **교사 권한**: 서버는 "교사 이상"으로 제한할 예정이다. admin 앱은 이미 교사 전용이라 화면에서 따로 막지 않는다.

## 구현 순서

1. `packages/lib/src/certification.ts`에 카테고리별 서류 종류 선택지 상수를 추가하고 export한다.
2. `apps/client/src/features/submit-score/ui/AwardTypeSelect.tsx`를 옵션 목록·레이블·placeholder를 받는 `Select.tsx`로 일반화한다. 기존 대회 종류 사용처(`MultiEntryForm`)를 옮긴다.
3. `apps/client/src/features/submit-score/ui/DocumentTypeField.tsx`를 만든다. 카테고리에 맞는 `Select`와, "직접 입력"을 고르면 나오는 `Input`으로 구성한다.
4. 제출 폼 7개(`MultiEntryForm`, `NewrrowSchoolForm`, `ReadingForm`, `NcsForm`, `LanguageScoreForm`, `TopcitForm`, `VolunteerForm`)에 파일 첨부 시 `DocumentTypeField`를 붙인다. 서류 종류가 비면 제출을 막는다. 값은 `ScoreEntry`와 mutation 변수로 넘긴다.
5. 수정 폼 7개(`EditEntryForm`, `EditLanguageScoreForm`, `EditNcsForm`, `EditNewrrowSchoolForm`, `EditReadingForm`, `EditTopcitForm`, `EditVolunteerForm`)도 새 파일을 골랐을 때만 같은 방식으로 붙인다.
6. `apps/admin/src/entities/document/`에 모아보기 타입, 목업 fetch 함수, 쿼리 키·훅을 만든다.
7. `new-page` 스킬로 `apps/admin/src/app/(main)/documents/page.tsx`와 `views/documents`를 만든다. 구성은 필터 바, 카테고리·서류 종류 필터, 테이블, 페이지네이션, 로딩·빈 상태·오류 상태다.
8. `packages/ui/src/header/Header.tsx`의 admin 메뉴에서 "순위" 뒤에 `{ label: "서류", href: "/documents" }`를 추가한다.
9. 두 앱 모두 lint와 `tsc --noEmit`을 통과시킨다. `packages/`가 바뀌므로 두 앱 다 확인한다. dev 서버에서 학생 제출·수정 흐름과 `/documents` 화면을 확인한다.
