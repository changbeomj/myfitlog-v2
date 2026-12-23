# MyFitLog v2

Wger Workout Open API 기반 운동 종목 탐색, 선택형 3·4분할 루틴 관리, 휴식 타이머, 식단(단백질·칼로리) 간편 기록 및 부위별 볼륨 시각화를 한곳에서 제공하는 순수 React 웹 애플리케이션입니다.

- **배포 주소:** https://myfitlog-rho.vercel.app
- **GitHub 저장소:** https://github.com/changbeomj/myfitlog.git
- **과목 / 제출:** 대학교 스크립트 프로그래밍(리액트) 기말 프로젝트 (컴퓨터공학과 20231291 진창범)

## 주요 기능

1. **멀티 뷰 해시 라우팅 (`window.location.hash`)**
   - `홈(대시보드)` → `종목 탐색(검색 결과)` → `종목 상세 정보` → `등록 완료 피드백` 4단계 탐색 흐름 + `내 루틴` / `식단·단백질` / `설정`
   - 추가 라우터 패키지 없이 브라우저 뒤로가기·앞으로가기 및 새로고침(404 방지) 지원
2. **외부 Open API 운동 탐색 및 2단계 한국어 로컬라이징**
   - `Wger Workout Open API` (`/api/v2/exerciseinfo/?limit=60`) 비동기 연동 (`AbortController` + 재시도 버튼)
   - `EXERCISE_NAME_MAP` 도메인 사전 우선 적용 + 미등록 항목 자동 번역 `localStorage` 캐싱
   - 한국어·영어 양방향 검색, 부위 필터, 즐겨찾기 필터 및 종목 상세 정보(주동근·보조근·장비·추천 세트/휴식 태그)
3. **선택형 3분할 / 4분할 루틴 CRUD 및 휴식 타이머**
   - `3분할 (상체 / 하체 / 전신·코어)` 및 `4분할 (상체 A / 하체 A / 상체 B / 하체 B)` 자유 전환 (기존 v1 데이터 완벽 호환)
   - 직접 등록·수정 모달(인라인 유효성 검사, 요일 이동 지원), 완료 토글, 인라인 삭제 확인
   - `Date.now()` 기반 드리프트 없는 카운트다운 휴식 타이머 (30/60/90/120초 프리셋)
4. **간편 식단·단백질 기록 및 목표 달성률 대시보드**
   - 고단백 간편식/외식 프리셋 원클릭 추가 + 직접 입력 등록·수정·삭제(CRUD)
   - 일자별 단백질(g)·칼로리(kcal) 합계 및 목표 대비 달성률 게이지
5. **부위별 총 볼륨 SVG 시각화 및 데이터 백업**
   - 순수 SVG 반응형 막대 차트로 선택 요일 및 분할 전체의 부위별 운동 볼륨(kg) 비교
   - JSON 백업 내보내기·불러오기(구조 검증 포함), 번역 캐시 초기화, 전체 데이터 초기화

## 기술 스택

- **Frontend:** React 19 (`19.3.1`), JavaScript (ES6+), Pure CSS3 (반응형 Grid/Flexbox), Inline SVG Chart
- **Build & Lint:** Vite 8 (`8.3.6`), ESLint 10
- **API & Storage:** Fetch API (`Wger Workout Open API`), Browser `localStorage` (예외 안전 래퍼)
- **Deploy:** GitHub, Vercel

*(외부 라이브러리 충돌 없이 순수 React API만으로 멀티 뷰 라우팅·커스텀 훅·상태 관리·시각화를 구현했습니다. 별도의 `.env` 환경변수나 API 키는 필요하지 않습니다.)*

## 폴더 구조

```text
myfitlog/
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── App.css
    ├── hooks/
    │   ├── useExercises.js      # Wger API 비동기 조회·정제·로컬라이징 커스텀 훅
    │   └── useHashRoute.js      # 해시 기반 멀티 뷰 라우팅 커스텀 훅
    ├── utils/
    │   ├── constants.js         # 분할 모드, 저장 키, 기본 목표, 식단 프리셋 상수
    │   ├── storage.js           # try/catch 기반 안전한 localStorage 헬퍼
    │   └── translations.js      # 부위·장비·근육·운동명 사전 및 2단계 번역 파이프라인
    └── components/
        ├── AppNav.jsx           # 데스크톱 상단 / 모바일 하단 반응형 내비게이션
        ├── HomeView.jsx         # 홈 대시보드 (빠른 검색, KPI 카드, 추천 종목, 차트)
        ├── VolumeChart.jsx      # 부위별 총 운동 볼륨 SVG 가로 막대 차트
        ├── ExerciseExplorer.jsx # 운동 종목 검색·부위/즐겨찾기 필터·카드 목록
        ├── ExerciseDetail.jsx   # 종목 상세 정보 및 루틴 추가 설정 화면
        ├── AddedCompleteView.jsx# 루틴 등록 완료 피드백 화면
        ├── RoutineBoard.jsx     # 3·4분할 전환, 요일 탭, 휴식 타이머, 루틴 CRUD
        ├── RestTimer.jsx        # 드리프트 방지 카운트다운 휴식 타이머
        ├── RoutineModal.jsx     # 직접 등록·수정 모달 (인라인 유효성 검사)
        ├── NutritionView.jsx    # 식단·단백질 프리셋 및 기록 CRUD
        ├── SettingsView.jsx     # 분할 모드, 일일 목표, JSON 백업/복원, 캐시 관리
        └── Toast.jsx            # 비차단 알림 토스트
```

## 로컬 실행 및 빌드 방법

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev

# 3. 코드 린트 점검
npm run lint

# 4. 프로덕션 빌드
npm run build
```

## v1 → v2 주요 개선 사항

- 단일 화면 → 7개 뷰 해시 라우팅 및 반응형(PC 상단 / 모바일 하단) 내비게이션 확장
- `localStorage` 파싱·저장 시 `try/catch` 예외 방어 추가 (`src/utils/storage.js`)
- `RoutineModal` 부위 상수 불일치(`종아리`, `기타` 누락) 및 `alert()` → 인라인 검증 오류 개선
- `RestTimer` 상태 업데이터 내부 `setIsRunning` 사이드 이펙트 제거 및 `Date.now()` 기반 정확도 개선
- `ExerciseExplorer` `AbortController` 클린업, 재시도 버튼, 즐겨찾기, 종목 상세 뷰 추가
- 3분할 / 4분할 선택 전환, 식단·단백질 CRUD, SVG 볼륨 차트, JSON 백업/복원 기능 신규 구현
- 중복 `.modal-backdrop` CSS 제거 및 빈 폴더(`src/util/`) 정리
- `useHashRoute` 잘못된 URL 퍼센트 인코딩(`URIError`) 예외 처리 추가
- `ExerciseDetail` 직접 새로고침(`F5`) 시 API 응답 완료 후 권장 세트·횟수 정확히 동기화 (`key` 기반 폼 초기화)
- `storage.js` 백업 내보내기(`exportBackupData`)·검증(`validateBackupData`)·v1 `day` 정규화(`normalizeDayLabel`) 모듈화 및 `FileReader` 오류 처리 추가
- `RoutineModal` `Escape` 키 닫기 지원 및 수정 시 요일 이동 안내 개선
- `VolumeChart` 수치 라벨 영역 확장(`116px`) 및 `HomeView`·`NutritionView` 100% 초과 달성률 정확 표시
