# Disk Cleanup Manager — Frontend

디스크 정리 작업을 관리하는 웹 UI입니다.
백엔드 API와 연동하여 디스크 사용 현황 확인, 정리 설정, 작업 실행 및 진행 상태 모니터링 기능을 제공합니다.

## 기술 스택

| 라이브러리 | 용도 |
|---|---|
| React 18 | UI 프레임워크 |
| TypeScript | 타입 안전성 |
| Vite | 빌드 도구 및 개발 서버 |
| Ant Design 5 | UI 컴포넌트 |
| TanStack Query (React Query) | 서버 상태 관리 |
| Zustand | 클라이언트 상태 관리 |
| Axios | HTTP 클라이언트 |

## 프로젝트 구조

```
src/
├── api/
│   └── index.ts          # Axios 기반 API 클라이언트
├── components/
│   ├── ConfirmModal.tsx   # 정리 시작 전 확인 모달
│   ├── ProgressModal.tsx  # 작업 진행 상태 모달
│   └── PathTagInput.tsx   # 경로/이메일 태그 입력 컴포넌트
├── hooks/
│   └── useTaskProgress.ts # 작업 진행 상태 폴링 훅
├── pages/
│   ├── DashboardPage.tsx  # 디스크 선택 및 정리 실행 페이지
│   └── SettingsPage.tsx   # 디스크별 설정 페이지
├── store/
│   └── appStore.ts        # Zustand 전역 상태
├── types/
│   └── index.ts           # TypeScript 타입 정의
├── App.tsx                # 루트 컴포넌트 (레이아웃, 모달 제어)
└── main.tsx               # 앱 진입점
```

## 주요 기능

- **Dashboard**: 등록된 디스크 목록 조회, 용량/사용률 확인, 파일 정리 실행
- **환경설정**: 디스크별 이메일 수신자(To/CC), 알람 임계값(%), 포함/제외 경로 설정
- **정리 진행**: 작업 생성 후 실시간 진행률 표시 (폴링 방식), 취소 지원

## 시작하기

### 사전 요구사항

- Node.js 18+
- 백엔드 서버가 `http://localhost:8000` 에서 실행 중이어야 합니다.

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (http://localhost:5173)
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과물 미리보기
npm run preview
```

### 개발 서버 프록시

Vite 개발 서버는 `/api` 경로를 `http://localhost:8000` 으로 프록시합니다.
프로덕션 배포 시에는 Nginx 등의 리버스 프록시 설정이 필요합니다.

## API 연동

| 메서드 | 엔드포인트 | 설명 |
|---|---|---|
| GET | `/api/disks` | 디스크 목록 조회 |
| GET | `/api/disks/:id` | 디스크 상세 조회 |
| PUT | `/api/disks/:id` | 디스크 설정 수정 |
| POST | `/api/tasks` | 정리 작업 생성 |
| GET | `/api/tasks/:id` | 작업 상태 조회 |
| PUT | `/api/tasks/:id/cancel` | 작업 취소 |
