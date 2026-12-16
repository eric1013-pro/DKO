// DKO 전체: 모든 기능으로 가는 곳. 맨 위 E3 STORE · E3 SPACE 카드로 들어가면 그 세계가 오른쪽에서 밀려 들어와요.
//  크루(접속 중 먼저) · 놀거리(미니게임 · 음악) · 금융(주식 · 은행 · 코인 시장) · 소식 · 설정 · 운영
import { useMemo, type CSSProperties } from 'react'
import { useStore } from '@/lib/store'
import { isOnline } from '@/lib/dko'
import { Avatar, IBtn, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useNav, usePageBack } from '../nav'
import { StoreAppIcon, SpaceAppIcon } from '@/brand/Wordmark'
import Head from '../shared/Head'
import { PosTag, TierTag } from './common'

export default function All() {
  const members = useStore(s => s.members), isAdmin = useStore(s => s.isAdmin), works = useStore(s => s.works)
  const nav = useNav()
  const crew = useMemo(() => Object.values(members).filter(m => m.nick && !(m as any).banned).sort((a, b) => (+isOnline(b) - +isOnline(a)) || ((b.lastSeen || 0) - (a.lastSeen || 0))), [members])
  const on = crew.filter(m => isOnline(m)).length
  const soon = (t: string, ic: string, d: string) => () => nav.push({ k: 'soon', t, ic, d })
  return (
    <div>
      <Head title="전체" />
      <div className="grid grid-cols-2 gap-2.5 px-5">
        <World kind="store" n={works.length} onClick={() => nav.goStore()} />
        <World kind="space" onClick={() => nav.goSpace()} />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between px-5"><h2 className="text-[20px] font-extrabold text-tx">크루 <small className="text-[14px] font-bold text-tx3">{crew.length}명</small></h2><small className="text-[12.5px] font-bold text-ok">● {on}명 접속 중</small></div>
        <div className="no-bar flex gap-3 overflow-x-auto px-5 pb-1">
          {crew.slice(0, 30).map((m, i) => (
            <div key={m.id} className="rise flex w-[64px] shrink-0 flex-col items-center" style={{ '--d': Math.min(i, 10) * 30 + 'ms' } as CSSProperties}>
              <span className="relative"><Avatar m={m} size={56} />{isOnline(m) && <i className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-[5px] bg-ok ring-[3px] ring-bg" />}</span>
              <b className="mt-1.5 w-full truncate text-center text-[12px] font-bold text-tx">{m.nick}</b>
              <span className="mt-0.5 flex items-center gap-1"><PosTag pos={m.pos} /></span>
            </div>
          ))}
        </div>
      </section>

      <Group t="놀거리" items={[
        { ic: 'stairs', c: '#FF7A9A', t: '무한의 계단', s: '기록 인증 · 랭킹', go: soon('무한의 계단', 'stairs', '한 칸씩 올라가는 리듬 게임 · 주간 랭킹') },
        { ic: 'target', c: '#5BC0DE', t: '에임 연습', s: '반응 속도 · 트래킹', go: soon('에임 연습', 'target', '반응 속도와 트래킹 연습') },
        { ic: 'dice', c: '#F4C04A', t: '룰렛 · 주사위', s: '내전 맵 · 벌칙 정하기', go: soon('룰렛 · 주사위', 'dice', '맵 · 영웅 · 벌칙을 공평하게 정해요') },
        { ic: 'music', c: '#A98BFF', t: '음악', s: '크루 플레이리스트', go: soon('음악', 'music', '같이 듣는 크루 플레이리스트') },
      ]} />
      <Group t="금융" items={[
        { ic: 'chart', c: '#F0607E', t: '주식', s: '국내 · 미국 모의 투자', go: soon('주식', 'chart', '모의 투자 · 수익 랭킹') },
        { ic: 'bank', c: '#4FD19C', t: '은행 · 대출', s: 'D-ot 예금 · 이자', go: soon('은행 · 대출', 'bank', 'D-ot 예금 · 이자 · 대출') },
        { ic: 'coin', c: '#F2A33A', t: '코인 시장', s: '크루가 만든 코인', go: soon('코인 시장', 'coin', '크루가 만든 코인을 사고팔아요') },
        { ic: 'megaphone', c: '#5B8CFF', t: '광고', s: '배너로 홍보하기', go: soon('광고', 'megaphone', '내 작품 · 이벤트를 배너로 알려요') },
      ]} />
      <Group t="DKO" items={[
        { ic: 'rocket', c: '#F2A33A', t: '업데이트 소식', s: 'DKO 새 버전 이야기', go: soon('업데이트 소식', 'rocket', '업데이트 내역 · 운영진 공지') },
        { ic: 'user', c: '#5BC0DE', t: '내 프로필', s: '사진 · 포지션 · 티어', go: () => nav.push({ k: 'me' }) },
        { ic: 'info', c: '#A7B6CC', t: '도움말', s: 'DKO · STORE · SPACE', go: () => nav.push({ k: 'help' }) },
        ...(isAdmin ? [{ ic: 'shield', c: '#F0607E', t: '운영', s: 'THRE3RIC 관리 · 심사', go: () => nav.push({ k: 't3admin' }) }] : []),
      ]} />
      <p className="mt-10 text-center text-[11.5px] font-bold tracking-[0.12em] text-tx3">DKO v40 · THRE3RIC STUDIO</p>
    </div>
  )
}

function World({ kind, n, onClick }: { kind: 'store' | 'space'; n?: number; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { vib(8); onClick() }} className={cx('world-card rise press-soft relative overflow-hidden rounded-card p-4 text-left', kind)}>
      <span aria-hidden className="wc-glow" />
      <span className="relative block">{kind === 'store' ? <StoreAppIcon size={46} /> : <SpaceAppIcon size={46} />}</span>
      <b className="relative mt-3 block text-[17px] font-black tracking-[-0.01em] text-white">E3 {kind === 'store' ? 'STORE' : 'SPACE'}</b>
      <small className="relative block text-[12px] font-semibold text-white/70">{kind === 'store' ? (n ? n + '개 작품 둘러보기' : '크루 작품 둘러보기') : '내 작품 만들고 올리기'}</small>
    </button>
  )
}

function Group({ t, items }: { t: string; items: { ic: string; c: string; t: string; s: string; go: () => void }[] }) {
  return (
    <section className="mt-8 px-5">
      <h2 className="mb-3 text-[20px] font-extrabold text-tx">{t}</h2>
      <div className="card overflow-hidden rounded-card">
        {items.map((x, i) => (
          <button key={x.t} type="button" onClick={() => { vib(5); x.go() }} className={cx('press-soft flex w-full items-center gap-3 px-4 py-3 text-left', i && 'border-t border-line')}>
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: 'color-mix(in oklab, ' + x.c + ' 17%, transparent)', color: x.c }}><Ic n={x.ic} s={20} fill /></span>
            <span className="min-w-0 flex-1"><b className="block text-[15px] font-bold text-tx">{x.t}</b><small className="block truncate text-[12.5px] text-tx2">{x.s}</small></span>
            <Ic n="chevR" s={17} className="text-tx3" />
          </button>
        ))}
      </div>
    </section>
  )
}

/** 아직 새 DKO로 옮기는 중인 기능 */
export function SoonPage({ t, ic = 'sparkle', d }: { t: string; ic?: string; d?: string }) {
  const back = usePageBack()
  return (
    <div className="dko-page flex h-full flex-col">
      <div className="flex items-center px-3 pt-[calc(var(--sat)+8px)]"><IBtn n="chevL" label="뒤로" onClick={back} /></div>
      <div className="flex flex-1 flex-col items-center justify-center px-8 pb-24 text-center">
        <span className="soon-ic grid size-20 place-items-center rounded-[26px] text-acctx"><Ic n={ic} s={38} fill /></span>
        <b className="mt-5 text-[22px] font-black tracking-[-0.02em] text-tx">{t}</b>
        {d && <p className="mt-1.5 text-[14px] leading-relaxed text-tx2">{d}</p>}
        <span className="mt-5 rounded-ctl bg-accsoft px-3 py-1.5 text-[12.5px] font-extrabold text-acctx">새 DKO로 옮기는 중이에요</span>
        <p className="mt-3 text-[12px] text-tx3">지금은 예전 DKO에서 그대로 쓸 수 있어요.</p>
      </div>
    </div>
  )
}
