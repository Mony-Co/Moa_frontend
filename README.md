# Moa Frontend

모아(Moa) React Native CLI 클라이언트입니다.

## 기술

- React Native 0.86 / React 19 / TypeScript
- React Native Web / Vite (개발용 브라우저 미리보기)
- React Navigation
- lucide-react-native / react-native-svg
- Jest / React Native Testing Library

## 실행

```powershell
npm ci
npm run start
npm run android
```

### 브라우저 미리보기

```powershell
npm run web
```

명령을 실행한 뒤 표시되는 로컬 주소를 Antigravity 또는 일반 브라우저에서 열면 됩니다. 코드를 저장할 때마다 화면이 자동으로 갱신됩니다.

`npm run web`은 UI와 일반 흐름을 확인하기 위한 개발용 미리보기입니다. 카카오 로그인, 파일·카메라 접근, Android 권한처럼 기기 기능은 Android 환경에서 별도로 확인해야 합니다.

```powershell
npm run web:build
```

위 명령은 브라우저용 배포 번들을 생성합니다.

iOS 빌드는 macOS와 Xcode가 필요합니다.

## 현재 구현 범위

- 개발용 카카오 로그인 진입 화면
- 최초 개인/친구 테마 선택
- 개인 피드와 친구 그룹 피드
- 감정 기록 작성과 태그 입력
- 개인 감정 통계 기초 화면
- 그룹 선택·생성·초대 코드 참여 UI

현재 데이터는 프로토타입 검증을 위한 메모리 모의 데이터입니다. 실제 카카오 로그인, 이미지 업로드, 서버 API 연동은 백엔드 계약에 맞춰 연결합니다.
