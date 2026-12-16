// 도움말: 주제(유리 렌즈 칸) → 질문 타일(유리 아코디언). 타일은 눌러 열면 옆 타일이 비켜나며 통통 열려요.
// GlassAccordion(tiles)을 E3 모양으로: 세계 색 유리 · 밑줄 없는 제목 · 직접 그린 아이콘 · 곡률 22.
import { useRef, useState, type ReactNode } from 'react'
import { useStore } from '@/lib/store'
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from '@/components/liquid-glass/glass-accordion'
import { Btn, Coin, OrigTag, Seg } from '../kit'
import { Ic } from '../icons'
import { Mascot } from '../Mascot'
import { useNav } from '../nav'
import PageHead from './PageHead'

type QA = { id: string; q: string; a: ReactNode; ic: string }
const TOPICS: { value: string; label: ReactNode; title: string; items: QA[] }[] = [
  { value: 'start', label: <><Ic n="compass" s={14} />처음</>, title: 'E3 둘러보기', items: [
    { id: 's1', ic: 'bag', q: 'E3 STORE와 SPACE는 뭐가 달라요?', a: <>STORE는 크루가 만든 앱 · 게임을 찾고 여는 곳, SPACE는 내 스튜디오에서 작품을 올리고 키우는 곳이에요. 처음엔 언제나 STORE로 열려요. SPACE에서는 [작품] 올리고 고치기 · [로드맵] 계획과 테스트 · [콜라보] 같이 만드는 사람과 대화 · [분석] 숫자와 피드백으로 역할이 나뉘어요.</> },
    { id: 's2', ic: 'orbit', q: '[스페이스] 버튼은 어디 있어요?', a: <>STORE 탭 바 오른쪽 둥근 사각 버튼이에요. 누르면 화면이 밀리며 SPACE로 가요. 돌아올 땐 같은 자리의 [스토어] 버튼을 누르거나 왼쪽 끝을 오른쪽으로 밀어요. 내 프로필 · 담은 앱은 오른쪽 위 프로필 사진 → [내 프로필]에 있어요.</> },
    { id: 's3', ic: 'chevD', q: '내리면 탭 바가 작아져요', a: <>화면을 넓게 쓰려고 지금 탭만 남겨요. 조금만 올리거나 작은 탭 바를 누르면 다시 펴져요.</> },
    { id: 's4', ic: 'moon', q: '라이트 모드로 바꾸고 싶어요', a: <>오른쪽 위 내 프로필 버튼 → 화면 모드에서 다크 · 라이트 · 자동을 골라요. STORE와 SPACE가 같이 바뀌어요.</> },
  ] },
  { value: 'coin', label: <><Coin size={14} />코인</>, title: 'THRE3RIC 트릭 코인', items: [
    { id: 'c1', ic: 'tc', q: 'THRE3RIC COIN은 뭐예요?', a: <>THRE3RIC의 모든 작품에서 같이 쓰는 가장 위 재화예요. 유료 앱을 사거나, 게임 안에서 아이템을 살 때 써요. DKO의 D-ot으로 바꿀 수도 있어요(한쪽으로만).</> },
    { id: 'c2', ic: 'wallet', q: '어떻게 충전해요?', a: <>오른쪽 위 코인 버튼 → THRE3RIC WALLET → [충전하기]에서 묶음을 고르고 입금자명을 적은 뒤 밀어서 요청해요. 안내된 계좌로 입금하면 운영진이 확인하고 넣어 드리고, 알림으로 알려 드려요. D-ot으로는 THRE3RIC COIN을 살 수 없어요.</> },
    { id: 'c3', ic: 'game', q: '게임 안에서 결제하면 어떻게 돼요?', a: <>게임이 결제를 요청하면 확인 창이 떠요. 아이템 이름과 값을 보고 밀어서 결제하면 돼요. 미리 실행과 테스트 버전에서는 결제가 막혀 있어요.</> },
    { id: 'c4', ic: 'history', q: '쓴 기록은 어디서 봐요?', a: <>WALLET 아래 '최근 기록'에 충전 · 구매 · 게임 결제 · D-ot 바꾸기가 최근 30개까지 남아요. 충전 요청은 '요청 → 입금 확인 → 지급' 단계로 보여요.</> },
  ] },
  { value: 'make', label: <><Ic n="upload" s={14} />만들기</>, title: '작품 올리기', items: [
    { id: 'm1', ic: 'file', q: '어떤 작품을 올릴 수 있어요?', a: <>HTML 파일 하나로 된 게임 · 앱, 붙여 넣은 코드, 또는 https:// 사이트 주소예요. 따로 있는 파일(./game.js 같은)을 부르면 올리기 전에 알려 줘요.</> },
    { id: 'm2', ic: 'palette', q: '표지 색은 어떻게 정해요?', a: <>아이콘 사진이나 스크린샷을 올리면 대표 색 두 개를 뽑아 먼저 입혀 줘요. 마음에 안 들면 다른 쌍을 누르거나 직접 골라요.</> },
    { id: 'm3', ic: 'ribbon', q: '오리지널은 언제 붙여요?', a: <><OrigTag className="mb-2" /><br />기획부터 공개까지 오래 공들인 작품에 붙여요. 아이콘 모서리에 금빛 띠가 생기고, 앱 화면에 기획 시작 → 공개까지의 '제작 이야기'가 나와요.</> },
    { id: 'm4', ic: 'code', q: '내 게임에서 코인 · 리워드를 쓰려면요?', a: <>작품 HTML에 THRE3RIC SDK 한 줄을 넣어요.<pre className="mt-2 overflow-x-auto rounded-[10px] bg-fill p-2.5 text-[11.5px] leading-relaxed text-tx">{'<script src="https://eric1013-pro.github.io/thre3ric-space-/t3.js"></script>\n\nawait T3.pay(5, \'부스터 x3\')      // 밀어서 결제\nawait T3.reward(10, \'3분 기록\')   // 리워드 적립\nawait T3.me()                     // 닉네임 · 등급'}</pre>E3 밖에서 연 페이지는 <code className="rounded-[5px] bg-fill px-1 text-[12.5px]">T3.work = '작품 ID'</code>를 적으면 결제 창이 따로 열려요.</> },
    { id: 'm5', ic: 'sparkle', q: 'TRICK 포인트는 어떻게 쌓여요?', a: <>남의 작품을 하루에 처음 열면 +10P, 작품이 주는 업적 보상은 작품 하나에서 하루 300P, 모두 합쳐 하루 1,000P까지 쌓여요(운영진이 바꿀 수 있어요). 내 스튜디오 작품에서는 쌓이지 않아요. 모은 포인트는 TRICK REWARD 상점에서 기프트카드 · 쿠폰 같은 상품으로 바꿔요.</> },
  ] },
  { value: 'team', label: <><Ic n="users" s={14} />팀</>, title: '팀 · 테스트 · 분석', items: [
    { id: 't1', ic: 'chat', q: '콜라보 대화가 잠겨 있어요', a: <>크루를 한 명 이상 초대해 공동 스튜디오가 되면 열려요. [콜라보] → [멤버]에서 닉네임으로 찾아 초대해요. 대화에서 전구를 켜고 보낸 글은 [아이디어] 보드에 모여 로드맵으로 옮길 수 있어요.</> },
    { id: 't2', ic: 'flask', q: '테스터는 어떻게 모아요?', a: <>로드맵 계획을 '테스트'로 두고 [테스터 모집]을 켜요. 정원을 정하고 HTML 파일이나 주소로 테스트 빌드를 올리면, 참여한 크루가 STORE에서 바로 열어요.</> },
    { id: 't3', ic: 'chart', q: '통계의 숫자는 어떻게 세요?', a: <>한 사람은 하루(한국 시간)에 한 번만 세요. '다시 찾은 크루'는 이틀 이상 연 사람이에요. 테스트 버전과 미리 실행은 세지 않아요.</> },
    { id: 't4', ic: 'inbox', q: '테스트 피드백은 어디로 가요?', a: <>[분석] → [피드백]에 알파 · 베타 표시와 함께 모여요. '테스트에서'로 골라 보면 테스트에서 온 것만 보여요.</> },
  ] },
]

export default function Help({ topic = 'start' }: { topic?: string }) {
  const world = useStore(s => s.world), theme = useStore(s => s.theme)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState(TOPICS.some(t => t.value === topic) ? topic : 'start')
  const T = TOPICS.find(t => t.value === v)!
  const light = theme === 'light' || (theme === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches)
  const tint = light ? '#FFFFFF' : world === 'space' ? '#263244' : '#0F2A55'
  return (
    <div ref={sc} className="pg help-bg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="도움말" at={90} />
      <div className="px-5 pt-[calc(var(--sat)+64px)]">
        <div className="flex items-center gap-4">
          <Mascot kind="info" size={84} mood="happy" />
          <div><h1 className="text-[30px] font-black tracking-[-0.03em] text-tx">도움말</h1><p className="text-[13.5px] leading-relaxed text-tx2">궁금한 걸 눌러 보세요.<br />옆 질문이 비켜나며 답이 열려요.</p></div>
        </div>
        <Seg className="mt-5" value={v} onChange={setV} options={TOPICS.map(t => ({ value: t.value, label: t.label }))} />
        <h2 className="mt-6 mb-3 text-[19px] font-extrabold text-tx">{T.title}</h2>
        <div key={v} className="swap-in">
          <GlassAccordion variant="tiles" tint={light ? 0.55 : 0.62} blur={12} optics={{ tintColor: tint, borderColor: light ? '#0A1F44' : '#B9DEFF', borderAlpha: light ? 0.1 : 0.22 }} className="help-acc">
            {T.items.map(x => (
              <GlassAccordionItem key={x.id} value={x.id} className="help-tile">
                <GlassAccordionTrigger className="!items-center !gap-3 !py-3.5 !text-[15px] !font-bold text-tx hover:!no-underline">
                  <span className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-accsoft text-acctx">{x.ic === 'tc' ? <Coin size={18} /> : <Ic n={x.ic} s={18} />}</span>{x.q}</span>
                </GlassAccordionTrigger>
                <GlassAccordionContent className="!pl-12 !text-[14px] !leading-[1.7] !text-tx2">{x.a}</GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </div>
        <div className="card rise mt-6 flex items-center gap-3 rounded-card p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-accsoft text-acctx"><Ic n="chat" s={20} /></span>
          <span className="min-w-0 flex-1"><b className="block text-[15px] font-extrabold text-tx">찾는 답이 없나요?</b><small className="text-[12.5px] text-tx2">DKO 공식 앱에 피드백을 남겨 주세요</small></span>
          <Btn v="acc" size="sm" onClick={() => nav.openApp({ id: 'dko' } as any)}>남기기</Btn>
        </div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}
