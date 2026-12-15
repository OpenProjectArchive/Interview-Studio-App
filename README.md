# Interview Studio — 앱 버전

안드로이드·iOS 앱입니다. 저장소가 둘로 나뉘어 있고, 질문만 한 곳에서 옵니다.

| | 저장소 | 스택 |
|---|---|---|
| 웹 | [Interview-Studio-Web](https://github.com/OpenProjectArchive/Interview-Studio-Web) | React + TypeScript, GitHub Pages |
| 앱 | [Interview-Studio-App](https://github.com/OpenProjectArchive/Interview-Studio-App) | Expo(React Native) + expo-router |

코드는 공유하지 않습니다. 디자인 언어와 질문 은행만 같습니다.

## 질문은 어디서 오는가

웹 저장소가 빌드할 때마다 `questions.json`을 함께 배포합니다.

```
https://openprojectarchive.github.io/Interview-Studio-Web/questions.json
```

앱은 이 파일을 받아서 기기에 캐시하고, 같은 파일을 번들에도 넣어 둡니다.
그래서

- 질문을 추가하거나 고치려면 **웹 저장소에만 푸시하면 됩니다.** 스토어 심사를 거치지 않습니다.
- 네트워크가 없어도 번들에 들어 있는 질문으로 훈련이 됩니다.

번들 폴백을 최신으로 맞추려면:

```
npm run bank
```

## 개발

```
npm install
npm run typecheck
npm start          # Expo Go 또는 개발 빌드
npm run android
npm run ios        # iOS 시뮬레이터는 macOS가 필요합니다
```

## 기기에서 확인하기

여기까지의 확인은 전부 `expo start --web`, 즉 브라우저 렌더러에서 한 것입니다.
알림 권한 흐름, `Switch`와 `Alert`의 생김새, 노치와 하단 바, 안드로이드 글꼴 굵기,
302개 목록 스크롤은 기기에서만 알 수 있습니다.

### 1. Expo Go — 계정도 빌드도 없이 지금

```
npm start
```

QR을 Expo Go로 찍으면 바로 뜹니다. 화면 배치, 글꼴, 스크롤, 바텀시트, **매일 복습 알림**까지
여기서 볼 수 있습니다. 로컬 알림은 Expo Go에서도 동작합니다
(SDK 53부터 Expo Go에서 빠진 것은 안드로이드 *푸시* 알림이고, 이 앱은 푸시를 쓰지 않습니다).

다만 `app.json`의 config plugin은 Expo Go에 적용되지 않습니다.
알림 아이콘과 기본 채널은 아래 개발 빌드에서 확인하세요.

### 2. 개발 빌드 — 실제로 나갈 모양

```
npx eas login
npx eas init          # app.json에 extra.eas.projectId 를 넣습니다
npm run dev:android   # APK. 안드로이드는 계정만 있으면 바로 설치됩니다
npm run dev:ios       # 애플 개발자 계정($99/년) 필요
```

안드로이드가 훨씬 빠릅니다. APK를 내려받아 바로 설치하면 되고,
구글 플레이 등록이나 심사를 거치지 않습니다. iOS는 기기에 올리는 것부터 유료 계정이 필요합니다.

### 3. 배포용

```
npm run build:android   # preview: 내부 배포용 APK
npm run build:ios       # preview: 시뮬레이터용
npx eas build --profile production --platform android   # AAB
```

### 아직 비어 있는 것

- `extra.eas.projectId` — `eas init`이 본인 계정으로 넣습니다
- 앱 이름으로 쓸 스토어 스크린샷, 개인정보처리방침 URL, 지원 URL
  (데이터를 수집하지 않으므로 처리방침은 한 장이면 됩니다)

## 화면

```
홈      지금 뭘 해야 하는지만 — 복습 N개 / 안 본 N개 / 훈련 시작 / 다음 질문 미리보기
오늘    훈련. 채점 바가 화면 아래에 고정되어 한 손으로 끝까지 간다
질문    302문항. 유형별로 묶고, 누르면 상세 시트가 올라온다
기록    연속, 유형별 숙련도, 약한 질문
```

설정은 탭이 아니라 홈 오른쪽 위에서 모달로 엽니다. 탭을 넷으로 유지하려고 그렇게 했습니다.
첫 실행에는 트랙과 분야를 한 번 묻습니다 — 기본값으로 밀어 넣으면 남의 분야 질문부터 풀게 됩니다.

훈련 화면에서 신경 쓴 것:

- 채점 네 칸이 하단에 고정. 스크롤해서 찾게 두면 훈련이 끊깁니다
- 힌트는 본문을 밀어내지 않고 바텀시트로 올라옵니다
- **되돌리기** — 잘못 누른 채점 하나가 복습 일정을 몇 주 흔듭니다
- 건너뛰기, 진행 바, 채점할 때 햅틱
- 메모를 쓸 때 키보드가 입력칸을 가리지 않습니다

질문 은행에서 신경 쓴 것:

- 유형별 섹션에 고정 헤더. 훈련에서 질문이 나오는 순서와 같게 묶습니다
- 행 오른쪽에 상태 한 조각 — `안 봄` / `오늘` / `12일 뒤` / `모아둠`
- 누르면 상세 시트. 목록 안에서 펼치면 아래 행들이 밀려나 보던 자리를 잃습니다
- 시트에서 **이 질문부터 훈련**(`/drill?qid=...`) — 그 질문을 오늘 큐 맨 앞에 끼웁니다

## 웹 버전과 다른 점

앱에 **있는** 것

- 복습 알림(`expo-notifications`) — 간격 반복은 돌아오게 만드는 것이 전부입니다
- 질문 읽어 주기(`expo-speech`) — 기기 음성이라 네트워크도 요금도 없습니다
- 오프라인 훈련
- 홈 화면 아이콘 배지에 오늘 복습할 개수

앱에 **없는** 것

- AI 답변 피드백, 공고 분석 — 웹 버전은 Claude 아티팩트 런타임에서 돌아갑니다.
  앱에는 그 런타임이 없으므로 백엔드를 두기 전까지는 넣지 않습니다.

## 데이터

답변 메모와 복습 일정은 `AsyncStorage`로 **기기에만** 저장되고 어디로도 전송되지 않습니다.
서버가 없고 계정도 없습니다.

## 디자인

웹 버전의 토큰을 `src/constants/theme.ts` 하나로 옮겼습니다.
흰색과 검정 두 벌, 강조는 색이 아니라 굵기와 테두리로 합니다.
레이아웃은 복제하지 않았습니다 — 폰에는 사이드바가 없고, 좌측 레일 대신 하단 탭을 씁니다.

글꼴은 웹과 같은 Pretendard를 `assets/fonts`에 넣어 씁니다(Regular·Medium·SemiBold, 7.8MB).
안드로이드는 한 패밀리 안에서 굵기를 찾아 주지 않으므로 `fontWeight`가 아니라
`fontFamily: FONT.semi`처럼 굵기별 이름을 직접 지정합니다. 라이선스는 OFL-1.1이고
`assets/fonts/Pretendard-OFL.txt`로 함께 넣었습니다.

## 아이콘

마크는 말풍선 둘입니다 — 묻는 쪽과 답하는 쪽. 면접은 혼잣말이 아닙니다.

그림판 파일이 아니라 [scripts/make-icons.mjs](scripts/make-icons.mjs) 하나가 전부를 그립니다.
0~1 좌표계에 도형을 정의해 두고 필요한 크기로 찍어냅니다.

```
npm run icons
```

| 파일 | 쓰임 |
|---|---|
| `icon.png` 1024 | iOS·기본. 투명을 쓸 수 없어 검정 바탕에 흰 마크 |
| `android-icon-foreground.png` 512 | 적응형 아이콘 앞면. 원형으로 깎여도 남도록 0.55 크기 |
| `android-icon-monochrome.png` 512 | 안드로이드 13+ 테마 아이콘 |
| `notification-icon.png` 96 | 알림. 알파만 쓰이고 24dp까지 줄어들어 말풍선 하나만 |
| `splash-icon.png` / `-dark.png` 256 | 스플래시. 밝은 바탕엔 검정, 어두운 바탕엔 흰색 |
| `favicon.png` 64 | 웹 |

## 라이선스

MIT. 웹 버전은 AGPL-3.0이지만 앱 쪽만 따로 정했습니다.
GPL 계열은 App Store 약관과 충돌한다는 논쟁이 오래됐고, 코드를 받아 가는 쪽에서
문제가 됩니다. 저작권자는 양쪽이 같습니다.
