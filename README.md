# Moa Frontend

모아(Moa)의 React Native CLI 모바일 앱입니다.

## 기술

- React Native 0.86 / React 19 / TypeScript
- React Navigation
- lucide-react-native / react-native-svg
- Jest / React Native Testing Library

## 실행

```powershell
npm ci
npm run start
npm run android
```

iOS 빌드는 macOS와 Xcode가 필요합니다.

## 현재 구현 범위

- 개발용 카카오 로그인 진입 화면
- 최초 개인/친구 테마 선택
- 개인 피드와 친구 그룹 피드
- 감정 기록 작성 및 태그 입력
- 개인 감정 통계 기초 화면
- 그룹 선택·생성·초대 코드 참여 UI

현재 데이터는 프로토타입 검증을 위한 인메모리 목 데이터입니다. 실제 카카오
로그인, 이미지 업로드, 서버 API 연동은 백엔드 계약과 함께 연결합니다.
