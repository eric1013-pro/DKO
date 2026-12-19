# AGENTS.md — DKO v40 작업 안내 (Codex용)

이 파일은 이 저장소에서 일하는 AI 코딩 에이전트를 위한 안내예요. 작업 전에 끝까지 읽어 주세요.
**모든 설명·커밋 메시지·화면 문구는 한국어(존댓말, 짧고 쉬운 말)로 써 주세요.**

---

## 1. 이 앱이 뭔가요

**DKO(대깨옵들의 모임)** 는 오버워치 크루 커뮤니티 모바일 웹앱이에요. v40은 처음부터 다시 짠 새 버전이고,
같은 크루가 쓰는 **E3 STORE(작품 둘러보기 스토어)** 와 **E3 SPACE(작품 만들고 올리는 스튜디오)** 를 앱 하나에 품고 있어요.

| 세계 | 들어가는 곳 | 하는 일 |
|---|---|---|
| DKO (시작 화면) | 하단 독 5칸: 채팅 · 커뮤니티 · 플레이 · 상점 · 전체 | 크루 채팅, 커뮤니티 글, 내전·파티, 1대1 진검승부, e스포츠 예측, 패스·D-ROP·확성기·D-iamond, 금융(주식 TRK·코인·은행), 광고, 음악, 미니게임, 업데이트 소식 |
| E3 STORE | DKO [전체] → E3 STORE 카드 | 크루 작품(게임·앱) 둘러보기, 검색, 구매(THRE3RIC 트릭 코인), 리뷰, 지갑 |
| E3 SPACE | DKO [전체] → E3 SPACE 카드 | 내 작품 등록·편집, 로드맵, 소식, 통계, 팀 |

- STORE · SPACE 상단에는 DKO로 돌아가는 홈 버튼이 있고, 왼쪽 끝에서 밀면 SPACE → STORE → DKO로 돌아가요.
- DKO 독은 **5칸이 한 막대**예요(떨어진 옆 버튼 없음). STORE · SPACE는 탭 바 옆에 별도 버튼이 있어요.

## 2. 지금 상태와 무엇을 해 주면 되나요

**지금까지:** v40 브랜치에 기능은 다 들어가 있고, 예시 데이터(데모 모드)로 화면 확인까지 끝났어요. 실제 계정으로는 아직 써 보지 않았어요.

**부탁할 일: STORE · SPACE를 포함해 앱 전체를 더 다듬고 개선하기.** 우선순위 순서예요.

1. **E3 STORE · E3 SPACE 개선**
   - DKO 쪽(새로 만든 화면)과 디자인·움직임·간격을 완전히 통일해 주세요. STORE/SPACE는 먼저 만들어져서 결이 조금 달라요.
   - 화면마다 빈 상태(작품 0개, 리뷰 0개 등), 불러오는 중, 오류 상태를 빠짐없이 다듬어 주세요.
   - SPACE의 작품 등록·편집(`src/app/space/Editor.tsx`, `StudioEdit.tsx`) 흐름을 더 짧고 쉽게.
2. **운영 화면 새로 만들기** (지금은 예전 DKO 운영 화면에서만 가능)
   - 패스 · D-iamond 입금 주문 승인/거절 (`orders` 컬렉션, kind `pass`·`dia`). 승인하면 회원 문서에 반영하고 알림 보내기.
   - 시즌 설정 (`config/season` 문서: 시즌 이름 · 끝나는 날 · 보상 표). 지금 시즌 1이 11/30에 끝나서 패스가 "다음 시즌 준비 중"으로 떠요.
   - 운영진만 보이게: 크루장/운영진 판별은 회원 문서의 기존 필드를 그대로 써 주세요(`src/lib/core.ts`, `T3Admin.tsx` 참고).
3. **예전 DKO에서 아직 안 옮긴 기능** (참고: `reference/old-dko/index.html`)
   - 채널 가입·멤버 관리, 스티커 가게, 퀘스트·평판, 예전 크루 관리 도구.
4. **전체 품질**
   - 번들 크기 줄이기(화면별 지연 로딩), 처음 뜨는 속도, 긴 목록 스크롤 성능.
   - 접근성(버튼 이름, 포커스, 글자 대비), 라이트 모드 점검.
   - 타입 오류 0개 유지, 안 쓰는 코드 정리.

큰 방향을 바꾸거나 기능을 빼야 할 것 같으면, 하지 말고 먼저 이유와 함께 물어봐 주세요.

## 3. 절대 지켜야 하는 것

### 데이터 호환 (가장 중요)
- **예전 DKO(main 브랜치, `index.html` 한 파일)가 지금도 같은 Firebase로 운영 중이에요.**
  Firebase 프로젝트 `overwatche3-6508d`, 경로 `artifacts/dko-overwatch-crew/public/data/` 아래 컬렉션을 두 앱이 같이 써요.
- 그래서 **문서 모양(필드 이름·타입)을 바꾸거나 지우면 안 돼요.** 새 필드를 더하는 건 괜찮아요.
  어떤 컬렉션을 쓰는지는 `src/lib/store.ts`(구독·동작)와 `reference/old-dko/index.html`을 보고 맞춰 주세요.
- 가입은 `accounts/{encodeURIComponent(아이디)}` 문서 + 회원 문서를 같이 만들어요(`emailOf/padPw/accountKey` 규칙 유지).
- **Firebase 규칙(`firebase/`)과 서버 함수(`functions/`)는 고치더라도 배포하지 마세요.** main에 올라가면 자동 배포되는데, 운영 중인 예전 앱이 깨질 수 있어요. 바꿨다면 무엇을 왜 바꿨는지 꼭 적어 주세요.

### 브랜치 · 배포
- 작업은 **`v40` 브랜치**(또는 v40에서 새로 딴 브랜치)에서만 해 주세요.
- **`main`은 건드리지 마세요.** v40이 완성되면 주인이 직접 main과 교체해요. `e3-store` 브랜치도 그대로 두세요.
- v40에 올리면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해서 `preview-v40` 브랜치로 올려요.
  미리보기: https://raw.githack.com/eric1013-pro/DKO/preview-v40/index.html
- E3 운영본은 다른 저장소(`eric1013-pro/thre3ric-space-`)에 있어요. 이 저장소에서는 거기에 올리지 마세요.

### 패키지
- 새 패키지는 꼭 필요할 때만, 아주 유명한 것만 써 주세요. 작은 기능은 직접 짜는 걸 좋아해요.
- `src/components/liquid-glass/`는 외부 키트(bilalgursen/liquid-glass, MIT)를 소스째 가져와 많이 고친 버전이에요. npm으로 바꾸지 말고 이 폴더를 고쳐서 써 주세요.

### 비워 둔 설정
- `src/config/bank.ts`(입금 계좌)는 일부러 비워 뒀어요. 채우지 마세요.

## 4. 디자인 규칙 (주인의 취향)

- **절제된 고급스러운 움직임.** 과하게 튀거나 오래 걸리는 효과 금지.
- **금지:** 누를 때 회색 물결(ripple), 반짝이는 빛 지나가기(light sweep·flash).
- **모양:** 알약(완전 둥근 캡슐) 말고 **둥근 사각형("트릭 곡률")**. 기존 `rounded-[…]` 값과 맞춰 주세요.
- **유리 효과:** 탭 바·선택 상자·스위치·세그먼트 등은 liquid-glass 키트(`GlassSelect`, `GlassTabs`, `GlassLens`, `Switch` 등)를 써요. 같은 역할의 버튼은 같은 컴포넌트로 통일.
- **DKO 색:** 네이비·스카이·샌드·앰버 — `#0B132B` `#1C2541` `#3A506B` `#5BC0DE` `#F4D6B0` `#D97706`.
  `src/styles.css`의 `[data-w=dko]` 토큰을 쓰고 색을 직접 박지 마세요. STORE · SPACE는 각자 토큰(`data-w=store|space`)이 있어요.
- 모바일 화면이 기준이에요(폭 360~430px). 아이폰 안전 영역(노치·홈 막대) 지켜 주세요.
- 화면 문구는 짧고 쉬운 한국어, 존댓말("~해요"). 영어·전문 용어는 꼭 필요할 때만.

## 5. 코드 구조

```
src/
  main.tsx, styles.css          앱 시작 · 전체 스타일과 색 토큰
  app/
    App.tsx, Root.tsx           세 세계 전환, 탭 바, 화면 쌓기(스택), 가장자리 밀기
    nav.tsx                     화면 이름(Page) 목록과 이동 함수
    Login.tsx, Intro.tsx        로그인 · 가입 · 첫 화면
    kit.tsx, icons.tsx, morph.tsx, swipe.ts   공용 부품 · 아이콘 · 움직임
    dko/                        DKO 화면 (Chat, Comm, Play, Shop, All, Duel, Esports, Finance, Extra, common)
    store/                      E3 STORE 화면 (Discover, Browse, Search)
    space/                      E3 SPACE 화면 (Home, Works, Editor, StudioEdit, Roadmap, NewsEditor, Stats, Team)
    pages/                      공용 상세 화면 (작품 페이지, 리뷰, 결제 창, 리워드, 운영 T3Admin 등)
    shared/                     상단 머리, 알림 센터, 지갑, 소식, 필터
  lib/
    backend.ts                  Firebase/데모 공통 인터페이스 (sub, subRecent, add, update, bump, upload …)
    store.ts                    전역 상태 · 구독 · 모든 동작(dko 객체) · 데모 판별
    core.ts                     회원(Member) 타입과 공통 도우미
    dko.ts, play.ts, shop.ts, fin.ts   DKO 상수·규칙 (포지션·영웅, 1대1 Elo, 패스·D-ROP, 금융 AMM)
    pixel.ts                    예전 DKO 픽셀 캐릭터 그리기 (원본 그대로, @ts-nocheck)
    blog.ts                     업데이트 소식 글 (원본 그대로, @ts-nocheck)
    demo.ts                     데모용 예시 데이터
  components/liquid-glass/      글래스 UI 키트 (고친 버전)
  config/bank.ts                입금 계좌 (비워 둠)
docs/THRE3RIC-ECONOMY.md        트릭 코인(TC)·리워드(P) 공통 경제 설명
firebase/, functions/           규칙 · 서버 함수 (배포 금지, 위 3번)
public/t3.js                    다른 작품이 쓰는 THRE3RIC SDK
```

- 상태는 `useStore(selector)`로 읽고, 바꾸는 건 `store.ts`의 `dko.*` 동작을 통해서만 해 주세요.
- 회원 정보 변경은 `meMut(fn)`(내 상태 + 회원 문서 같이 반영)을 써요.

## 6. 실행 · 확인

```bash
npm install
npm run dev        # 로컬 실행
npm run build      # 빌드 (올리기 전에 꼭 통과)
npx tsc --noEmit -p tsconfig.json   # 타입 확인 (liquid-glass 폴더의 기존 경고는 무시해도 돼요)
```

- **데모 모드:** 운영 주소(`eric1013-pro.github.io`, `overwatche3-6508d.web.app/.firebaseapp.com`)가 아니면 자동으로 예시 데이터로 돌아요.
  로컬·미리보기 주소에서는 실제 데이터를 건드리지 않으니 마음껏 눌러 봐도 돼요. 운영 주소에서 `?demo`를 붙여도 데모가 돼요.
- 화면을 바꿨으면 폭 390px 모바일 크기로 다크·라이트 둘 다 직접 보고 확인해 주세요.
- 새 데이터 동작을 만들면 `demo.ts`에도 예시를 넣어서 데모에서 눌러 볼 수 있게 해 주세요.

## 7. 커밋

- 기능 단위로 작게 나눠서, 한국어로 무엇이 바뀌었는지 쓰기. 예: `상점: 패스 주문 승인 화면 추가`
- 끝나면 바꾼 것 · 확인한 방법 · 남은 문제를 한국어로 짧게 정리해 주세요.

## 8. 참고 자료

- **예전 DKO 최종본(v31.4)** — `index.html` 한 파일(약 3만 2천 줄)에 모든 기능·데이터 모양이 있어요. 데이터 필드를 확인할 때 기준이에요.
  - 압축 묶음으로 받았다면: `reference/old-dko/`
  - GitHub에서 작업한다면: 같은 저장소 `main` 브랜치 (`git show origin/main:index.html`)
- **Liquid Glass 예제** — 주인이 만든 데모·DKO 글래스 예제·탭 바 예제. 디자인·움직임 기준이에요.
  - 압축 묶음으로 받았다면: `reference/liquid-glass/` (빌드본은 그 폴더에서 `python -m http.server`로 열기)
  - GitHub에서는 키트 원본이 `src/components/liquid-glass/`에 있어요.
- `reference/`는 참고용이에요. 빌드에 넣거나 고치지 마세요.
