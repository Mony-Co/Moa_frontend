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

## 카카오 로그인과 로컬 백엔드 연결

1. 백엔드의 `.env`에 카카오 개발자 콘솔의 숫자 `KAKAO_APP_ID`를 설정하고 백엔드를 실행합니다. 이 값은 네이티브 앱 키와 다릅니다. 백엔드의 카카오 로그인 API와 JWT 설정은 [백엔드 README](../Moa-backend/README.md#카카오-로그인-api)를 참고하세요.
2. [카카오 개발자 콘솔의 네이티브 앱 키 설정](https://developers.kakao.com/docs/ko/android/getting-started)에 앱의 Android 패키지 이름 `com.moa.app`과 사용 중인 서명 키 해시를 등록합니다. 프론트엔드 루트에서 `Copy-Item .env.example .env`를 실행한 뒤 `.env`의 `KAKAO_NATIVE_APP_KEY`에 네이티브 앱 키를 입력하고 `npm run android`로 다시 빌드합니다. `.env`는 Git에서 제외됩니다. Android 빌드는 Gradle 속성, 환경 변수, `.env` 순서로 키를 찾습니다.
3. Android 에뮬레이터에서 개발 빌드는 `http://10.0.2.2:8080/api/v1`로 백엔드를 호출합니다. 백엔드가 같은 PC의 8080 포트에서 실행 중이어야 합니다. 실기기 또는 다른 호스트에서는 [API 주소 설정](src/config/api.ts)을 접속 가능한 주소로 바꿔야 합니다.
4. iOS에서는 Xcode 빌드 설정의 `KAKAO_NATIVE_APP_KEY`에 같은 네이티브 앱 키를 지정하고, 카카오 개발자 콘솔에 iOS 번들 ID를 등록합니다. 앱의 URL 스킴은 `kakao${NATIVE_APP_KEY}` 형식으로 설정되어 있습니다. [카카오 iOS 설정 안내](https://developers.kakao.com/docs/ko/ios/getting-started)를 참고하세요.

앱은 카카오 SDK의 액세스 토큰을 `POST /api/v1/auth/kakao`로 보내고, 받은 Moa JWT를 기기 보안 저장소에 저장합니다. 재실행할 때 `GET /api/v1/auth/me`로 세션을 확인합니다. 네이티브 앱 키나 백엔드 `KAKAO_APP_ID`가 비어 있으면 실제 로그인을 완료할 수 없습니다. 앱 키와 JWT를 문서·소스·로그에 남기지 마세요.

## 현재 구현 범위

- 카카오 SDK 로그인, 백엔드 토큰 교환 및 세션 복원
- 최초 개인/친구 테마 선택
- 개인 피드의 최근 7일 기본 조회와 로컬 백엔드 API 연동
- 친구 그룹 피드
- 감정 기록 작성과 태그 입력
- 개인 감정 통계 기초 화면
- 그룹 선택·생성·초대 코드 참여 UI

개인 피드는 로컬 백엔드의 개발용 API를 통해 조회합니다. 백엔드를 실행하지 않았거나 연결할 수 없으면 재시도 화면을 표시합니다. 친구 그룹 피드와 나머지 기능은 아직 프로토타입 검증용 메모리 모의 데이터입니다.
