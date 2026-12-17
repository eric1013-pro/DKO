// DKO 상점: 지갑 · PREMIUM PASS(시즌 20단계) · D-ROP(다섯 번 두드려 등급 올리기) · 확성기 · D-iamond(충전 · D-ot으로 바꾸기)
// 모두 예전 DKO와 같은 회원 칸을 써서, 예전 앱에서 받은 보상 · 산 것이 그대로 이어져요.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { dko, useStore } from '@/lib/store'
import { tcOf } from '@/lib/core'
import { BP_PER_TIER, DIA_PACKS, DOT_X, DROP_KINDS, DROP_R, DROP_TAPS, MEGA_PRICE, PASS_PRICE, PASS_TIERS, PASS_TRACK, bpOf, dropCnt, dropTotal, passOf, rwIc, rwText, tierOf, type Rw } from '@/lib/shop'
import { Avatar, Btn, Coin, Dot, IBtn, Seg, SlideConfirm, cx, vib } from '../kit'
import { PX_HEROES, avatarOf, heroAv, pfpSrc } from '@/lib/pixel'
import { Ic } from '../icons'
import { rectOf, useNav, usePageBack } from '../nav'
import { BankCard } from '../shared/Wallet'
import { bankReady } from '@/config/bank'
import Head from '../shared/Head'
import PageHead from '../pages/PageHead'

const won = (n: number) => '₩' + n.toLocaleString('ko-KR')

export default function Shop() {
  const me: any = useStore(s => s.me), season = useStore(s => s.season)
  const nav = useNav()
  const [drop, setDrop] = useState<string | null>(null)
  const P = passOf(me, season), T = tierOf(me), bp = bpOf(me)
  const ended = Date.now() > season.end
  const nd = dropTotal(me)
  return (
    <div>
      <Head title="상점" />
      <div className="px-5">
        <button type="button" onClick={e => nav.push({ k: 'wallet', fr: rectOf(e.currentTarget) })} className="shop-wallet rise press-soft relative w-full overflow-hidden rounded-hero p-5 text-left">
          <span aria-hidden className="sw-glow" />
          <span className="relative flex items-center justify-between"><small className="text-[11.5px] font-black tracking-[0.14em] text-white/70">THRE3RIC WALLET</small><Ic n="chevR" s={18} className="text-white/70" /></span>
          <span className="relative mt-3 grid grid-cols-3 gap-2">
            {([[<Coin size={18} />, 'COIN', tcOf(me)], [<Dot size={18} />, 'D-ot', +(me && me.coins || 0)], [<DiaGem size={18} />, 'D-iamond', +(me && me.dia || 0)]] as const).map(([g, l, v], i) => (
              <span key={i} className="rounded-[14px] bg-white/10 px-3 py-2.5"><small className="flex items-center gap-1 whitespace-nowrap text-[10.5px] font-extrabold text-white/70">{g}{l}</small><b className="mt-0.5 block text-[19px] font-black tabular-nums text-white">{(v as number).toLocaleString()}</b></span>))}
          </span>
        </button>
      </div>

      {/* PREMIUM PASS */}
      <div className="mt-4 px-5">
        <button type="button" onClick={() => nav.push({ k: 'pass' })} className="pass-card rise press-soft relative w-full overflow-hidden rounded-hero p-5 text-left" style={{ '--d': '60ms' } as CSSProperties}>
          <span aria-hidden className="pass-shine" />
          <span className="relative flex items-center gap-2"><Ic n="crown" s={18} fill className="text-[#3A2400]" /><small className="text-[11.5px] font-black tracking-[0.14em] text-[#3A2400]/80">DKO PREMIUM PASS · {season.name}</small>{P.premium && <span className="rounded-[7px] bg-[#3A2400] px-1.5 py-0.5 text-[10.5px] font-black text-[#F4D6B0]">ACTIVE</span>}</span>
          <b className="relative mt-2 block text-[24px] font-black leading-tight tracking-[-0.02em] text-[#2A1A00]">{ended ? '다음 시즌을 준비하고 있어요' : T + '단계 · ' + (PASS_TIERS - T ? '다음까지 ' + (BP_PER_TIER - bp % BP_PER_TIER) + ' BP' : '모두 달성!')}</b>
          <span className="relative mt-3 block h-2 overflow-hidden rounded-[4px] bg-[#3A2400]/20"><i className="block h-full rounded-[4px] bg-[#3A2400] transition-[width] duration-700" style={{ width: Math.min(100, T / PASS_TIERS * 100) + '%' }} /></span>
          <span className="relative mt-2.5 flex items-center gap-2 text-[12.5px] font-bold text-[#3A2400]/80">{season.title} · 움직이는 이모티콘 · 금빛 이름 · 20단계 보상</span>
        </button>
      </div>

      {/* D-ROP */}
      <section className="mt-8 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[20px] font-extrabold text-tx">D-ROP <small className="text-[14px] font-bold text-tx3">{nd}개</small></h2><small className="text-[12px] font-bold text-tx3">10번 안에 레전더리 보장</small></div>
        <div className="no-bar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
          {Object.entries(DROP_KINDS).map(([k, K], i) => { const n = dropCnt(me, k); return (
            <button key={k} type="button" disabled={!n} onClick={() => { vib(10); setDrop(k) }} className={cx('drop-card rise press-soft relative w-[156px] shrink-0 overflow-hidden rounded-card p-3.5 text-left', !n && 'off')} style={{ '--k1': K.c[0], '--k2': K.c[1], '--d': i * 40 + 'ms' } as CSSProperties}>
              <span className="relative block"><Capsule r={-1} k1={K.c[0]} k2={K.c[1]} s={54} /></span>
              <b className="relative mt-2 block truncate text-[14px] font-black text-white">{K.n}</b>
              <small className="relative block truncate text-[11px] font-semibold text-white/70">{K.sub}</small>
              <span className="relative mt-2 inline-flex h-7 items-center rounded-[9px] bg-white/18 px-2.5 text-[12px] font-black text-white">{n ? n + '개 열기' : '없어요'}</span>
            </button>) })}
        </div>
      </section>

      {/* 확성기 · D-iamond */}
      <section className="mt-8 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-tx">아이템</h2>
        <div className="card overflow-hidden rounded-card">
          <Item ic="megaphone" c="#F0607E" t="확성기" s={'채팅 맨 위 60초 고정 · 가진 것 ' + ((me && me.mega) || 0) + '개'}>
            <Btn v="fill" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.buyMega(1, MEGA_PRICE)}><Dot size={13} />{MEGA_PRICE}</Btn>
            <Btn v="acc" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.buyMega(5, MEGA_PRICE * 5 - 20)}>×5 <Dot size={13} />{MEGA_PRICE * 5 - 20}</Btn>
          </Item>
          <Item ic="gem" c="#5BA8FF" t="D-iamond" s="충전 · D-ot으로 바꾸기" onClick={() => nav.push({ k: 'dia' })}><Ic n="chevR" s={17} className="text-tx3" /></Item>
          <Item ic="sparkle" c="#A98BFF" t="TRICK REWARD" s="포인트로 기프티콘 교환" onClick={() => nav.push({ k: 'reward' })}><Ic n="chevR" s={17} className="text-tx3" /></Item>
          <Item ic="user" c="#5BC0DE" t="캐릭터 · 프로필 꾸미기" s="픽셀 캐릭터 데려오기 · 프로필 사진" onClick={() => nav.push({ k: 'closet' })}><Ic n="chevR" s={17} className="text-tx3" /></Item>
        </div>
      </section>
      {drop && createPortal(<DropOpen kind={drop} onClose={again => { const k = drop; setDrop(null); if (again) setTimeout(() => setDrop(k), 250) }} />, document.body)}
    </div>
  )
}

function Item({ ic, c, t, s, onClick, children }: { ic: string; c: string; t: string; s: string; onClick?: () => void; children?: any }) {
  const Tag: any = onClick ? 'button' : 'div'
  return (
    <Tag {...(onClick ? { type: 'button', onClick: () => { vib(5); onClick() } } : {})} className={cx('flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0', onClick && 'press-soft')}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: 'color-mix(in oklab, ' + c + ' 17%, transparent)', color: c }}><Ic n={ic} s={20} fill /></span>
      <span className="min-w-0 flex-1"><b className="block text-[15px] font-bold text-tx">{t}</b><small className="block truncate text-[12.5px] text-tx2">{s}</small></span>
      <span className="flex shrink-0 items-center gap-1.5">{children}</span>
    </Tag>
  )
}

/** D-ROP 캡슐 (등급 색으로 빛나요) */
function Capsule({ r, k1, k2, s = 60 }: { r: number; k1?: string; k2?: string; s?: number }) {
  const c = r >= 0 ? DROP_R[r].c : [k1 || '#FF8A3D', k2 || '#C93800']
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden className="drop-cap">
      <defs><linearGradient id={'cap' + c[0].slice(1)} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs>
      <rect x="8" y="10" width="48" height="46" rx="14" fill={'url(#cap' + c[0].slice(1) + ')'} />
      <rect x="8" y="28" width="48" height="8" fill="#000" opacity=".18" />
      <rect x="25" y="22" width="14" height="20" rx="5" fill="#fff" opacity=".92" />
      <path d="M16 16h18" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** 드롭 열기: 다섯 번 두드리면 등급이 오를 수 있고, 마지막에 보상이 열려요 */
function DropOpen({ kind, onClose }: { kind: string; onClose: (again: boolean) => void }) {
  const me: any = useStore(s => s.me)
  const [res, setRes] = useState<{ path: number[]; r: number; rw: Rw } | null>(null)
  const [tap, setTap] = useState(0), [shake, setShake] = useState(0)
  const busy = useRef(false)
  useEffect(() => { if (busy.current) return; busy.current = true; dko.openDrop(kind).then(r => { if (!r) onClose(false); else setRes(r) }) }, [])
  const K = DROP_KINDS[kind]
  if (!res) return <div data-w="dko" className="drop-ov fixed inset-0 z-[80] grid place-items-center"><span className="spin size-8 rounded-[10px] border-[3px] border-white/30 border-t-white" /></div>
  const done = tap >= DROP_TAPS, cur = res.path[Math.min(tap, DROP_TAPS)], R = DROP_R[cur]
  const hit = () => { if (done) return; const up = res.path[tap + 1] > res.path[tap]; setTap(t => t + 1); setShake(n => n + 1); vib(up ? [10, 30, 20] : 12) }
  return (
    <div data-w="dko" className="drop-ov fixed inset-0 z-[80] flex flex-col items-center justify-center px-8" style={{ '--r1': R.c[0], '--r2': R.c[1] } as CSSProperties} onClick={hit}>
      <span aria-hidden className={cx('drop-rays', done && 'on')} />
      <small className="relative text-[12px] font-black tracking-[0.2em] text-white/70">{K.n}</small>
      <b key={R.k} className="drop-rank relative mt-2 text-[30px] font-black tracking-[0.08em] text-white">{R.e}</b>
      <span key={'s' + shake} className={cx('relative mt-6', !done && 'drop-shake')}>{done ? <span className="drop-reveal grid size-[150px] place-items-center rounded-[40px] bg-white/12 text-white ring-1 ring-white/25"><Ic n={rwIc(res.rw)} s={64} fill /></span> : <Capsule r={cur} s={150} />}</span>
      {done ? <>
        <b className="drop-reveal relative mt-6 text-center text-[22px] font-black text-white">{rwText(res.rw)}</b>
        {res.rw.bonus ? <small className="relative mt-1 text-[13px] font-bold text-white/80">+ {res.rw.bonus} D-ot 보너스</small> : null}
        <div className="relative mt-8 flex w-full max-w-[320px] gap-2" onClick={e => e.stopPropagation()}>
          <Btn v="glass" className="flex-1 !text-white" onClick={() => onClose(false)}>닫기</Btn>
          {dropCnt(me, kind) > 0 && <Btn v="white" className="flex-1" onClick={() => onClose(true)}>하나 더 ({dropCnt(me, kind)})</Btn>}
        </div>
      </> : <p className="relative mt-7 text-[14px] font-bold text-white/80">두드려서 열기 · {DROP_TAPS - tap}번 남았어요</p>}
    </div>
  )
}

/** PREMIUM PASS: 20단계 무료 · 프리미엄 두 줄 */
export function PassPage() {
  const me: any = useStore(s => s.me), season = useStore(s => s.season), orders = useStore(s => s.dOrders), uid = useStore(s => s.uid)
  const sc = useRef<HTMLDivElement>(null)
  const [dep, setDep] = useState((me && me.nick) || '')
  const P = passOf(me, season), T = tierOf(me)
  const pend = orders.some(o => o.uid === uid && o.kind === 'pass' && o.status === 'pending')
  const can = (t: number, l: 'f' | 'p') => { const x = PASS_TRACK[t]; const r = x && x[l]; return !!r && t <= T && !P[l].includes(t) && (l === 'f' || P.premium) }
  const nCan = PASS_TRACK.reduce((n, _, t) => n + (t && can(t, 'f') ? 1 : 0) + (t && can(t, 'p') ? 1 : 0), 0)
  useEffect(() => { const el = sc.current?.querySelector('[data-cur]'); el && el.scrollIntoView({ block: 'center' }) }, [])
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="PREMIUM PASS" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="pass-card relative overflow-hidden rounded-hero p-5"><span aria-hidden className="pass-shine" />
          <small className="relative text-[11.5px] font-black tracking-[0.14em] text-[#3A2400]/80">{season.name} · {season.title}</small>
          <b className="relative mt-1 block text-[26px] font-black text-[#2A1A00]">{T}<small className="text-[15px]">/{PASS_TIERS} 단계</small></b>
          <small className="relative block text-[12.5px] font-bold text-[#3A2400]/75">BP {bpOf(me).toLocaleString()} · 내전 · 출석 · 퀘스트로 쌓여요 · {new Date(season.end).getMonth() + 1}/{new Date(season.end).getDate()}까지</small>
          {nCan > 0 && <Btn v="navy" size="md" className="relative mt-3 !h-10 !rounded-[12px]" onClick={() => dko.claimAll()}>받을 보상 {nCan}개 모두 받기</Btn>}
        </div>
        {!P.premium && <div className="card mt-3 rounded-card p-4">
          <b className="flex items-center gap-2 text-[15px] font-extrabold text-tx"><Ic n="crown" s={17} fill className="text-[#F2A33A]" />프리미엄 잠금 해제 · {won(PASS_PRICE)}</b>
          <p className="mt-1 text-[12.5px] leading-relaxed text-tx2">프리미엄 줄 보상 20개 · 금빛 이름 · 시즌 한정 움직이는 이모티콘. 입금하면 운영진이 확인하고 열어 드려요.</p>
          {pend ? <p className="mt-3 rounded-[12px] bg-accsoft px-3 py-2.5 text-[13px] font-bold text-acctx">입금 확인을 기다리고 있어요</p> : bankReady() ? <>
            <BankCard compact />
            <input value={dep} onChange={e => setDep(e.target.value.slice(0, 20))} placeholder="입금자명" className="mt-2.5 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[15px] font-bold text-tx outline-none ring-1 ring-line focus:ring-acc" />
            <div className="mt-3"><SlideConfirm tone="gold" okLabel="요청했어요" busyLabel="보내는 중" onConfirm={async () => { if (!await dko.order('pass', dep.trim())) throw new Error('x') }}>{'밀어서 ' + won(PASS_PRICE) + ' 입금 요청'}</SlideConfirm></div>
          </> : <p className="mt-3 text-[12.5px] font-bold text-tx3">입금 계좌가 등록되면 열려요.</p>}
        </div>}
        <div className="mt-5 grid grid-cols-[44px_1fr_1fr] gap-x-2 px-1 pb-2 text-[11.5px] font-black tracking-[0.06em] text-tx3"><span /><span>무료</span><span className="text-[#F2A33A]">프리미엄</span></div>
        <div className="flex flex-col gap-2">
          {PASS_TRACK.map((x, t) => !x ? null : (
            <div key={t} {...(t === Math.max(1, T) ? { 'data-cur': '' } : {})} className={cx('grid grid-cols-[44px_1fr_1fr] items-stretch gap-2', t > T && 'opacity-70')}>
              <span className={cx('grid place-items-center rounded-[12px] text-[15px] font-black tabular-nums', t <= T ? 'bg-acc text-white' : 'bg-fill text-tx3')}>{t}</span>
              {(['f', 'p'] as const).map(l => { const r = x[l], got = P[l].includes(t), ok = can(t, l), lock = l === 'p' && !P.premium; return (
                <button key={l} type="button" disabled={!ok} onClick={() => dko.claim(t, l)} className={cx('pass-cell press relative flex min-h-[58px] items-center gap-2 rounded-[14px] px-2.5 text-left', l === 'p' ? 'prem' : '', ok && 'can', got && 'got')}>
                  {r ? <><span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-bg/40"><Ic n={rwIc(r)} s={16} fill /></span><small className="min-w-0 flex-1 text-[11.5px] font-bold leading-snug text-tx">{rwText(r)}</small></> : <small className="text-[11.5px] text-tx3">—</small>}
                  {got ? <Ic n="check" s={15} w={3} className="shrink-0 text-ok" /> : lock && r ? <Ic n="lock" s={13} className="shrink-0 text-tx3" /> : null}
                </button>) })}
            </div>))}
        </div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

/** D-iamond: 현금 충전 요청 · D-ot으로 바꾸기 */
export function DiaPage() {
  const me: any = useStore(s => s.me), orders = useStore(s => s.dOrders), uid = useStore(s => s.uid)
  const back = usePageBack()
  const sc = useRef<HTMLDivElement>(null)
  const [pk, setPk] = useState(1), [dep, setDep] = useState((me && me.nick) || '')
  const dia = +(me && me.dia || 0)
  const pend = orders.filter(o => o.uid === uid && o.kind === 'dia' && o.status === 'pending')
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="D-iamond" right={<IBtn n="x" label="닫기" onClick={back} />} />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="dia-hero relative overflow-hidden rounded-hero p-5 text-white"><span aria-hidden className="sw-glow" /><span className="relative flex items-center gap-3"><DiaGem size={44} /><span><small className="block text-[11.5px] font-black tracking-[0.12em] text-white/70">내 D-iamond</small><b className="text-[30px] font-black tabular-nums">{dia.toLocaleString()}</b></span></span></div>
        <h2 className="mb-3 mt-7 text-[19px] font-extrabold text-tx">D-ot으로 바꾸기</h2>
        <div className="grid grid-cols-2 gap-2">{DOT_X.map(x => { const ok = dia >= x.d; return (
          <button key={x.d} type="button" disabled={!ok} onClick={() => dko.diaToDot(x.d, x.n)} className={cx('card press relative rounded-btn p-3 text-left', !ok && 'opacity-50')}>
            <span className="flex items-center gap-1 text-[13px] font-bold text-tx2"><DiaGem size={15} />{x.d} →</span>
            <b className="mt-1 flex items-center gap-1 text-[18px] font-black tabular-nums text-tx"><Dot size={17} />{x.n.toLocaleString()}</b>
            {x.tag && <span className="absolute right-2.5 top-2.5 rounded-[7px] bg-accsoft px-1.5 py-0.5 text-[10.5px] font-black text-acctx">{x.tag}</span>}
          </button>) })}</div>
        <h2 className="mb-3 mt-8 text-[19px] font-extrabold text-tx">충전하기</h2>
        {pend.length ? <p className="rounded-[14px] bg-accsoft px-3.5 py-3 text-[13px] font-bold text-acctx">{pend[0].packName} · 입금 확인을 기다리고 있어요 ({pend[0].code})</p> : <>
          <div className="grid grid-cols-3 gap-2">{DIA_PACKS.map((p, i) => (
            <button key={p.id} type="button" onClick={() => { setPk(i); vib(4) }} className={cx('press flex flex-col items-start rounded-[16px] p-3 ring-1', pk === i ? 'bg-accsoft ring-2 ring-acc' : 'bg-fill ring-line')}>
              <DiaGem size={22} /><b className="mt-2 text-[17px] font-black tabular-nums text-tx">{p.dia + p.bonus}</b><small className="text-[11px] font-bold text-tx3">{p.tag || 'D-iamond'}</small><span className="mt-1.5 text-[13px] font-extrabold text-tx">{won(p.price)}</span>
            </button>))}</div>
          {bankReady() ? <>
            <BankCard compact />
            <input value={dep} onChange={e => setDep(e.target.value.slice(0, 20))} placeholder="입금자명" className="mt-2.5 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[15px] font-bold text-tx outline-none ring-1 ring-line focus:ring-acc" />
            <div className="mt-3"><SlideConfirm key={pk} okLabel="요청했어요" busyLabel="보내는 중" onConfirm={async () => { if (!await dko.order('dia', dep.trim(), DIA_PACKS[pk])) throw new Error('x') }}>{'밀어서 ' + won(DIA_PACKS[pk].price) + ' 충전 요청'}</SlideConfirm></div>
          </> : <p className="mt-3 text-[12.5px] font-bold text-tx3">입금 계좌가 등록되면 충전할 수 있어요.</p>}
        </>}
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

/** D-iamond: 사파이어 · 시안 다면체 보석 */
export function DiaGem({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <defs><linearGradient id="dia-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9BE7FF" /><stop offset=".55" stopColor="#3A8DFF" /><stop offset="1" stopColor="#1B3FA8" /></linearGradient></defs>
      <path d="M6.5 3.5h11l4 5.5L12 21 2.5 9z" fill="url(#dia-g)" />
      <path d="M2.5 9h19M8.5 3.5 7 9l5 12 5-12-1.5-5.5" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}

/** 꾸미기: 픽셀 캐릭터 (예전 DKO와 같은 캐릭터 · 값) */
export function ClosetPage() {
  const me: any = useStore(s => s.me)
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState(0)
  const own = (id: string) => id === 'robot' || !!(me && me.owned && me.owned['hero:' + id]) || (me && me.auth === 'admin')
  const cur = String((me && me.pfp) || 'letter')
  const Opt = ({ val, label, src }: { val: string; label: string; src?: string | null }) => (
    <button type="button" onClick={() => dko.setPfp(val)} className={cx('press flex flex-col items-center gap-1.5 rounded-[16px] p-2.5 ring-1', cur === val ? 'bg-accsoft ring-2 ring-acc' : 'bg-fill ring-line')}>
      <span className="grid size-14 place-items-center overflow-hidden rounded-[16px] bg-[linear-gradient(160deg,#3A506B,#1C2541)] text-[20px] font-black text-white">{src ? <img src={src} alt="" className="av-px size-full" /> : (me && me.nick || '?').slice(0, 1)}</span>
      <small className="text-[11.5px] font-bold text-tx">{label}</small>
    </button>)
  const src = (a: any) => { try { return pfpSrc(a) } catch { return null } }
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="꾸미기" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="closet-hero relative grid place-items-center overflow-hidden rounded-hero py-7"><span aria-hidden className="ph-glow" />
          <span className="relative"><Avatar m={me} size={112} /></span>
          <b className="relative mt-3 text-[18px] font-black text-white">{me && me.nick}</b>
          <small className="relative text-[12.5px] text-white/70">프로필 사진을 고르면 채팅 · 커뮤니티 어디서나 보여요</small>
        </div>
        <h2 className="mb-3 mt-7 text-[18px] font-extrabold text-tx">프로필 사진</h2>
        <div className="grid grid-cols-4 gap-2"><Opt val="letter" label="글자" /><Opt val="avatar" label="내 캐릭터" src={src(avatarOf(me || {}))} /></div>
        <div className="mb-3 mt-7 flex items-end justify-between"><h2 className="text-[18px] font-extrabold text-tx">픽셀 캐릭터</h2><Seg size="sm" value={String(v)} onChange={(x: string) => setV(+x)} options={['시그니처', '섀도우', '골드'].map((l, i) => ({ value: String(i), label: l }))} /></div>
        <div className="grid grid-cols-3 gap-2">{(PX_HEROES as any[]).filter(h => !h.hidden).map(h => { const o = own(h.id), val = 'hero:' + h.id + ':' + v, canV = v === 0 || (me && me.owned && me.owned['var:' + h.id + ':' + v]) || (me && me.auth === 'admin'); return (
          <div key={h.id} className={cx('card flex flex-col items-center rounded-[16px] p-2.5', cur === val && 'ring-2 ring-acc')}>
            <span className="grid size-16 place-items-center overflow-hidden rounded-[16px] bg-[linear-gradient(160deg,#3A506B,#1C2541)]">{src(heroAv(h.id, v)) && <img src={src(heroAv(h.id, v))!} alt="" className="av-px size-full" />}</span>
            <b className="mt-1.5 text-[13px] font-extrabold text-tx">{h.n}</b><small className="truncate text-[10.5px] text-tx3">{h.t}</small>
            {o ? <button type="button" disabled={!canV} onClick={() => dko.setPfp(val)} className={cx('press mt-2 h-8 w-full rounded-[10px] text-[12px] font-black', cur === val ? 'bg-acc text-white' : 'bg-fill text-tx2', !canV && 'opacity-40')}>{cur === val ? '사용 중' : canV ? '쓰기' : '에디션 없음'}</button>
              : <button type="button" onClick={() => dko.buyHero(h)} className="press mt-2 flex h-8 w-full items-center justify-center gap-1 rounded-[10px] bg-accsoft text-[12px] font-black text-acctx"><Dot size={12} />{h.price}</button>}
          </div>) })}</div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}
