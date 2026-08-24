# 프론트엔드 기능 구조

프론트엔드는 백엔드의 DDD 계층을 그대로 복제하지 않고, 사용자 기능을 경계로
나누는 **feature-first 구조**를 사용한다. 화면은 조합과 이벤트 연결만 담당하고,
기능 규칙과 비동기 상태는 해당 기능의 `hooks/`, API 변환은 `api/`, 순수 계산은
`model/`, 기능 전용 UI는 `components/`에 둔다.

```text
src/
  features/
    personal-feed/
      api/          # 개인 기록 API 요청/응답 변환
      components/   # 개인 피드에서만 쓰는 UI
      hooks/        # 조회·삭제·대표 감정 상태 전환
      model/        # 날짜 범위, 기능 전용 타입과 순수 규칙
  components/       # PostCard 등 여러 기능에서 재사용하는 UI
  state/            # 앱 전역 세션·탭·선택 그룹 상태
  screens/          # 기능을 조합하는 화면 진입점
  services/         # 이전 import 경로 호환용 어댑터 (점진적으로 제거)
```

## 배치 기준

- 한 기능에서만 쓰는 코드라면 `features/<feature>/`에 둔다.
- 두 개 이상 기능에서 쓰고 도메인 의미가 없는 UI만 `components/`에 둔다.
- 서버 DTO와 화면 모델의 변환은 화면이나 전역 상태에 두지 않는다.
- 화면 파일은 대략 250줄을 넘기기 전에 화면 전용 컴포넌트와 훅으로 나눈다.
- API 계약을 변경하지 않는 구조 변경은 기존 `screens/`와 `services/`의 호환
  진입점을 유지한 채 단계적으로 진행한다.
