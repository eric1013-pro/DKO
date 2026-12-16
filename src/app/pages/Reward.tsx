// TRICK REWARD: 작품을 하며 모은 TRICK 포인트로 상품을 받아요.
//  [상점] 로고 배너 · 포인트 · 플레이→교환→사용 안내 · 분류(유리 렌즈) · 상품 카드 · 교환 창(밀어서 교환)
//  [보관함] 교환한 상품: 확인 중 · 도착(쿠폰 번호 · 사진) · 반려(포인트 돌려받음)
// 상품 · 가격 · 재고 · 배너 · 적립률은 운영진이 'THRE3RIC 관리'에서 정해요 (config/t3).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { act, useStore } from '@/lib/store'
import { ago, rwOf, type Order, type RwItem } from '@/lib/core'
import { GlassLens } from '@/components/liquid-glass'
import { Btn, FIELD, Img, Pt, SheetHead, SlideConfirm, cx, vib } from '../kit'
import { Ic } from '../icons'
import { Mascot } from '../Mascot'
import { Morph, useMorph, useMorphClose } from '../morph'
import { useNav } from '../nav'
import PageHead from './PageHead'
import { Count } from '../space/Stats'

export function RewardLogo({ size = 1 }: { size?: number }) {
  return (
    <div className="rw-logo relative inline-flex flex-col items-center leading-none" style={{ fontSize: 34 * size }}>
      <span className="rw-crown absolute" style={{ right: '-0.42em', top: '-0.5em' }}><Crown s={30 * size} /></span>
      <b className="rw-t1">TRICK</b>
      <b className="rw-t2">REWARD</b>
    </div>
  )
}
function Crown({ s = 28 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 32 32" aria-hidden><defs><linearGradient id="crg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE58A" /><stop offset="1" stopColor="#F5A524" /></linearGradient></defs><path d="M4 12l6 5 6-9 6 9 6-5-2.4 13H6.4z" fill="url(#crg)" stroke="#8A4B00" strokeWidth="1.2" strokeLinejoin="round" /><rect x="6.4" y="23" width="19.2" height="3.6" rx="1.8" fill="#F5A524" stroke="#8A4B00" strokeWidth="1.2" /><circle cx="4" cy="11" r="2" fill="#FFE58A" /><circle cx="16" cy="7" r="2" fill="#FFE58A" /><circle cx="28" cy="11" r="2" fill="#FFE58A" /><path d="M14 17.5l2-2.5 2 2.5-2 2.5z" fill="#FF6B8A" /></svg>
}
/** 반짝이 · 떠다니는 포인트 코인 · 구름 (배너 장식, 모두 직접 그림) */
function Sky({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={cx('rw-sky relative overflow-hidden', className)}>
      <span aria-hidden className="rw-cloud" style={{ left: '-8%', bottom: '-12%', width: '46%' }} /><span aria-hidden className="rw-cloud" style={{ right: '-10%', bottom: '-16%', width: '52%', animationDelay: '-4s' }} />
      {[[8, 22, 14, 0], [84, 16, 12, 1.2], [70, 64, 10, 2.1], [20, 70, 9, .6], [52, 10, 8, 1.8]].map(([x, y, s, d], i) => <i key={i} aria-hidden className="rw-spark" style={{ left: x + '%', top: y + '%', width: s, height: s, animationDelay: d + 's' }} />)}
      <span aria-hidden className="rw-float absolute" style={{ left: '7%', top: '30%' }}><Pt size={34} /></span>
      <span aria-hidden className="rw-float absolute" style={{ right: '8%', top: '56%', animationDelay: '-1.6s' }}><Pt size={26} /></span>
      <span aria-hidden className="rw-float absolute" style={{ right: '7%', top: '14%', animationDelay: '-2.4s' }}><GiftBox s={44} /></span>
      <span aria-hidden className="rw-float absolute" style={{ left: '10%', top: '62%', animationDelay: '-3s' }}><Ticket s={36} /></span>
      <div className="relative">{children}</div>
    </div>
  )
}
export function GiftBox({ s = 40 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden><rect x="6" y="15" width="28" height="20" rx="4" fill="#EAF6FF" /><rect x="4" y="10" width="32" height="8" rx="3" fill="#FFFFFF" /><rect x="17.5" y="10" width="5" height="25" fill="#3D7BFF" /><path d="M20 10c-3-6-10-6-9-2 .8 3 9 2 9 2zM20 10c3-6 10-6 9-2-.8 3-9 2-9 2z" fill="#3D7BFF" /><rect x="6" y="18" width="28" height="2" fill="#B9DEFF" /></svg>
}
function Ticket({ s = 36 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden transform="rotate(-16)"><path d="M5 12a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v4a4 4 0 0 0 0 8v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a4 4 0 0 0 0-8z" fill="#B9DEFF" /><path d="M20 15l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#3D7BFF" /></svg>
}

export default function Reward({ tab = 'shop' }: { tab?: 'shop' | 'box' }) {
  const cfg = useStore(s => s.cfg), me = useStore(s => s.me), orders = useStore(s => s.orders), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState<'shop' | 'box'>(tab)
  const [cat, setCat] = useState('all')
  const box = orders.filter(o => o.kind === 't3rw' && o.uid === uid)
  const nNew = box.filter(o => o.status === 'done' && (o.doneAt || 0) > Date.now() - 3 * 86400000).length
  const items = cfg.rw.items.filter(x => x.on !== false).sort((a, b) => (a.ord || 0) - (b.ord || 0))
  const L = cat === 'all' ? items : items.filter(x => x.cat === cat)
  const pts = rwOf(me).pts
  return (
    <div ref={sc} className="pg rw-page h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="TRICK REWARD" at={150} right={isAdmin ? <Btn v="navy" size="sm" icon={<Ic n="sliders" s={14} />} onClick={() => nav.push({ k: 't3admin' } as any)}>관리</Btn> : undefined} />
      <Sky className="rw-hero pb-6 pt-[calc(var(--sat)+70px)]">
        <div className="flex flex-col items-center"><RewardLogo /><span className="rw-tag mt-3">PLAY <i /> <em>EARN</em> <i /> <em>REDEEM</em></span></div>
      </Sky>
      <div className="relative -mt-4 px-4">
        <div className="rw-bar flex items-center gap-2 rounded-[22px] p-2">
          <span className="flex min-w-0 flex-1 items-center gap-2 pl-1.5"><Pt size={30} /><span className="min-w-0"><small className="block text-[11px] font-extrabold text-white/70">TRICK 포인트</small><b className="block text-[22px] font-black leading-none tabular-nums text-white"><Count n={pts} /></b></span></span>
          <button type="button" onClick={() => { setV('box'); vib(5) }} className="press relative flex h-11 items-center gap-1.5 rounded-[14px] bg-white/12 px-3 text-[13px] font-extrabold text-white ring-1 ring-white/20"><GiftBox s={22} />보관함{nNew > 0 && <b className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-[6px] bg-[#FF3B5C] px-1 text-[10.5px] text-white">{nNew}</b>}</button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-[16px] bg-fill p-1">
          {(['shop', 'box'] as const).map(k => <button key={k} type="button" onClick={() => { setV(k); vib(4) }} className={cx('press h-10 rounded-[12px] text-[14px] font-extrabold transition-colors duration-300', v === k ? 'bg-acc text-white' : 'text-tx2')}>{k === 'shop' ? '상점' : '보관함' + (box.length ? ' ' + box.length : '')}</button>)}
        </div>
      </div>
      <div key={v} className="swap-in">{v === 'shop' ? <>
        <Steps />
        <div className="mx-4 mt-5 rw-banner relative overflow-hidden rounded-[22px] px-4 py-3.5">
          <span className="absolute left-3 top-1/2 -translate-y-1/2"><Crown s={34} /></span>
          <div className="pl-11"><b className="block text-[17px] font-black italic text-white">{cfg.rw.banner.t}</b><small className="text-[12px] font-bold text-white/85">{cfg.rw.banner.s}</small></div>
          <span className="rw-float absolute -right-1 -top-1 opacity-90"><Pt size={40} /></span>
        </div>
        <Cats cat={cat} setCat={setCat} />
        {!cfg.rw.open ? <p className="mx-4 mt-6 rounded-[20px] bg-fill py-10 text-center text-[14px] text-tx2">상점 준비 중이에요. 곧 열려요!</p>
          : L.length ? <div className="mt-3 grid grid-cols-2 gap-3 px-4">{L.map((x, i) => <ItemCard key={x.id} x={x} i={i} pts={pts} />)}</div>
          : <div className="mt-2"><Mascot kind="gift" size={96} /><p className="text-center text-[14px] text-tx2">{isAdmin ? '관리에서 첫 상품을 올려 주세요' : '이 분류에는 아직 상품이 없어요'}</p></div>}
        <div className="mt-6 flex items-end gap-2 px-4">
          <Mascot kind="sparkle" size={86} mood="happy" />
          <p className="rw-bubble relative mb-6 rounded-[18px] px-3.5 py-2.5 text-[13.5px] font-extrabold leading-snug text-[#0A1F44]">다양한 상품을<br /><span className="text-[#1D5BFF]">지금 바로</span> 만나 보세요!</p>
        </div>
      </> : <Box L={box} />}</div>
      <div className="h-[calc(var(--sab)+110px)]" />
    </div>
  )
}

/** 1. 게임 플레이 → 2. 포인트 교환 → 3. 현실에서 사용 */
function Steps() {
  const S: [string, ReactNode, string][] = [['게임 플레이!', <span className="relative"><Mascot kind="trophy" size={64} mood="happy" /><span className="absolute -right-1 -top-1"><Crown s={22} /></span></span>, '작품을 하고 업적을 달성하면 TRICK 포인트!'], ['포인트 교환!', <span className="relative h-[60px] w-[66px]"><span className="absolute left-0 top-3"><Pt size={40} /></span><span className="absolute left-4 top-1"><Pt size={40} /></span><span className="absolute left-7 top-5"><Pt size={40} /></span></span>, '모은 포인트로 원하는 상품을 골라요'], ['현실에서 사용!', <span className="relative"><GiftBox s={58} /></span>, '원하는 상품을 실제로 받아요']]
  return (
    <div className="mt-5 px-4">
      <div className="rw-steps grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-1">
        {S.map(([t, art, d], i) => (
          <div key={i} className="contents">
            {i > 0 && <span className="rw-arrow self-center"><Ic n="chevR" s={16} w={3} /><Ic n="chevR" s={16} w={3} className="-ml-2.5" /></span>}
            <div className="rw-step rise flex flex-col items-center rounded-[18px] p-2 text-center" style={{ '--d': i * 90 + 'ms' } as CSSProperties}>
              <span className="rounded-[9px] bg-[#0A1F44] px-2 py-0.5 text-[10.5px] font-black text-white">{i + 1}. {t}</span>
              <span className="grid h-[70px] place-items-center">{art}</span>
              <small className="text-[10.5px] font-bold leading-snug text-[#0A1F44]">{d}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Cats({ cat, setCat }: { cat: string; setCat: (v: string) => void }) {
  const cats = useStore(s => s.cfg.rw.cats)
  const L = [{ id: 'all', l: '전체 상품', ic: 'bag' }, ...cats]
  return (
    <div className="no-bar mt-4 overflow-x-auto px-4 pb-1">
      <div role="tablist" aria-label="상품 분류" data-glass-host="" className="relative isolate flex w-max gap-1.5">
        <GlassLens value={cat} />
        {L.map(c => { const on = c.id === cat; return (
          <button key={c.id} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { setCat(c.id); vib(5) } }} className={cx('relative flex h-11 shrink-0 items-center gap-2 rounded-[14px] pl-2 pr-3.5 text-[13.5px] font-extrabold outline-none transition-colors duration-300', on ? 'text-white [[data-glass-traveling]_&]:text-tx' : 'bg-navy text-tx2 ring-1 ring-line')}>
            {on && <span data-glass-highlight="" className="absolute inset-0 rounded-[14px] bg-acc transition-opacity duration-150 [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 grid size-7 place-items-center rounded-[9px]" style={{ background: on ? 'rgba(255,255,255,.2)' : 'var(--c-fill)' }}><Ic n={c.ic} s={16} /></span><span className="relative z-20">{c.l}</span>
          </button>) })}
      </div>
    </div>
  )
}

/** 상품 그림: 운영진이 올린 사진, 없으면 분류에 맞는 그림 */
export function ItemArt({ x, h = 120 }: { x: Pick<RwItem, 'img' | 'cat' | 'name'>; h?: number }) {
  const cats = useStore(s => s.cfg.rw.cats)
  const ic = (cats.find(c => c.id === x.cat) || { ic: 'gift' }).ic
  if (x.img) return <span className="block w-full overflow-hidden" style={{ height: h }}><Img src={x.img} className="size-full object-cover" /></span>
  return (
    <span className="rw-art relative grid w-full place-items-center overflow-hidden" style={{ height: h }}>
      <span aria-hidden className="absolute inset-0 rw-rays" />
      <span className="relative grid place-items-center rounded-[22px] bg-white/90 text-[#1D5BFF] shadow-[0_10px_24px_-10px_rgba(10,31,68,.6)]" style={{ width: h * 0.56, height: h * 0.56 }}><Ic n={ic} s={Math.round(h * 0.3)} fill /></span>
    </span>
  )
}

function ItemCard({ x, i, pts }: { x: RwItem; i: number; pts: number }) {
  const m = useMorph()
  const out = x.stock != null && x.stock <= 0
  return (
    <>
      <div ref={m.ref as any} className={cx('rw-card rise overflow-hidden rounded-[22px]', out && 'opacity-60')} style={{ '--d': Math.min(i, 8) * 45 + 'ms' } as CSSProperties}>
        <b className="block truncate px-3 pb-1.5 pt-2.5 text-center text-[13.5px] font-black text-white">{x.name}</b>
        <div className="relative mx-1.5 overflow-hidden rounded-[16px]"><ItemArt x={x} h={112} />
          {x.tag === 'limit' && <span className="rw-burst absolute right-1.5 top-1.5">한정<br />수량!</span>}
          {x.tag === 'new' && <span className="absolute left-1.5 top-1.5 rounded-[7px] bg-[#22D3EE] px-1.5 py-0.5 text-[10px] font-black text-[#062030]">NEW</span>}
          {x.tag === 'hot' && <span className="absolute left-1.5 top-1.5 rounded-[7px] bg-[#FF7A45] px-1.5 py-0.5 text-[10px] font-black text-white">인기</span>}
          {x.stock != null && <span className="absolute bottom-1.5 left-1.5 rounded-[7px] bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white">{out ? '품절' : x.stock + '개 남음'}</span>}
        </div>
        <div className="px-2.5 pb-2.5 pt-2">
          <b className="flex items-center justify-center gap-1.5 text-[17px] font-black tabular-nums text-white"><Pt size={20} />{x.pts.toLocaleString()}</b>
          <Btn v="acc" size="md" className="mt-1.5 w-full" disabled={out} onClick={() => { vib(6); m.open() }}>{out ? '품절' : pts >= x.pts ? '교환하기' : '포인트 모으기'}<Ic n="chevR" s={14} w={2.6} /></Btn>
        </div>
      </div>
      <Morph m={m} place="center" width={380} label={x.name}><Redeem x={x} /></Morph>
    </>
  )
}

function Redeem({ x }: { x: RwItem }) {
  const me = useStore(s => s.me)
  const close = useMorphClose()
  const nav = useNav()
  const pts = rwOf(me).pts, short = pts < x.pts
  const [memo, setMemo] = useState(''), [done, setDone] = useState(false)
  if (done) return (
    <div className="flex flex-col items-center py-2 text-center">
      <span className="rw-pop relative"><span className="rw-rays-ring" /><GiftBox s={86} /></span>
      <b className="mt-3 text-[20px] font-black text-tx">교환 신청 완료!</b>
      <p className="mt-1 text-[13.5px] leading-relaxed text-tx2">운영진이 확인하고 보관함으로 보내 드려요.<br />도착하면 알림으로 알려 드려요.</p>
      <Btn v="acc" className="mt-4 w-full" onClick={close}>확인</Btn>
    </div>
  )
  return (
    <div>
      <div className="-mx-1 -mt-1 overflow-hidden rounded-[18px]"><ItemArt x={x} h={150} /></div>
      <SheetHead title={x.name} sub={x.desc || 'TRICK 포인트로 교환해요'} />
      {x.how && <p className="-mt-1 mb-3 rounded-[12px] bg-fill px-3 py-2 text-[12.5px] leading-relaxed text-tx2"><b className="text-tx">사용 방법</b> · {x.how}</p>}
      <div className="flex items-center justify-between rounded-[14px] bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 TRICK 포인트</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Pt size={16} />{pts.toLocaleString()} → {Math.max(0, pts - x.pts).toLocaleString()}</b></div>
      {short ? <>
        <p className="mt-3 text-center text-[13.5px] font-bold text-tx2">{(x.pts - pts).toLocaleString()}P 더 모으면 받을 수 있어요</p>
        <Btn v="soft" className="mt-2 w-full" icon={<Ic n="game" s={16} />} onClick={() => { close(); setTimeout(() => { nav.goStore(); nav.setTab('games') }, 380) }}>게임 하러 가기</Btn>
      </> : <>
        <input value={memo} onChange={e => setMemo(e.target.value.slice(0, 120))} placeholder="받는 데 필요한 메모 (선택)" className={FIELD + ' mt-3 h-11 text-[14px]'} />
        <div className="mt-3"><SlideConfirm okLabel="교환 신청 완료" busyLabel="교환하는 중" onConfirm={async () => { const ok = await act.redeem(x, memo); if (ok) { vib([8, 30, 12]); setTimeout(() => setDone(true), 500) } }}>{'밀어서 ' + x.pts.toLocaleString() + 'P 교환'}</SlideConfirm></div>
      </>}
      <Btn v="fill" size="md" className="mt-3 w-full" onClick={close}>닫기</Btn>
    </div>
  )
}

function Box({ L }: { L: Order[] }) {
  if (!L.length) return <div className="mt-6"><Mascot kind="gift" size={100} mood="sleepy" /><p className="mt-1 text-center text-[15px] font-bold text-tx">보관함이 비어 있어요</p><p className="text-center text-[13px] text-tx2">상점에서 교환한 상품이 여기 와요</p></div>
  return <div className="mt-4 flex flex-col gap-3 px-4">{L.map((o, i) => <BoxRow key={o.id} o={o} i={i} />)}</div>
}
function BoxRow({ o, i }: { o: Order; i: number }) {
  const [open, setOpen] = useState(o.status === 'done' && i === 0)
  const [busy, setBusy] = useState(false), [copied, setCopied] = useState(false)
  const st = o.status === 'done' ? ['도착', 'bg-ok text-[#04130A]'] : o.status === 'reject' ? ['반려 · 포인트 돌려받음', 'bg-bad/15 text-bad'] : ['보내는 중', 'bg-[#F5C04A] text-[#3A2400]']
  const it = o.item || { id: '', name: '상품', pts: o.pts || 0 }
  return (
    <div className="card rise overflow-hidden rounded-[22px]" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 p-3 text-left">
        <span className="w-14 shrink-0 overflow-hidden rounded-[14px]"><ItemArt x={{ img: it.img, cat: it.cat || 'gift', name: it.name }} h={56} /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-extrabold text-tx">{it.name}</b><small className="flex items-center gap-1 text-[12px] text-tx2"><Pt size={12} />{(o.pts || 0).toLocaleString()} · {ago(o.createdAt)}</small></span>
        <span className={cx('rounded-[8px] px-2 py-1 text-[11px] font-black', st[1])}>{st[0]}</span>
      </button>
      {open && o.status === 'done' && o.gift && <div className="swap-in border-t border-line p-3.5">
        {o.gift.code && <div className="flex items-center gap-2 rounded-[14px] bg-fill p-3"><b className="min-w-0 flex-1 break-all font-mono text-[18px] font-black tracking-[0.06em] text-tx">{o.gift.code}</b><Btn v={copied ? 'soft' : 'acc'} size="sm" icon={<Ic n={copied ? 'check' : 'copy'} s={14} />} onClick={() => { navigator.clipboard?.writeText(o.gift!.code || '').catch(() => {}); setCopied(true); vib(6) }}>{copied ? '복사함' : '복사'}</Btn></div>}
        {o.gift.img && <div className="mt-2 overflow-hidden rounded-[14px] bg-white"><Img src={o.gift.img} className="w-full object-contain" /></div>}
        {o.gift.note && <p className="mt-2 text-[13px] leading-relaxed text-tx2">{o.gift.note}</p>}
      </div>}
      {o.status === 'reject' && o.why && <p className="border-t border-line px-3.5 py-2.5 text-[12.5px] text-tx2">{o.why}</p>}
      {o.status === 'pending' && <div className="flex items-center justify-between border-t border-line px-3.5 py-2"><small className="text-[12px] text-tx3">운영진이 확인하고 있어요 · {o.code}</small><button type="button" disabled={busy} onClick={async () => { setBusy(true); await act.cancelOrder(o); setBusy(false) }} className="press text-[12.5px] font-bold text-tx2">취소하고 돌려받기</button></div>}
    </div>
  )
}

/** 획득 팝업 (전역): window.dispatchEvent(new CustomEvent('e3-reward', { detail: { n, why } })) */
export function RewardPop() {
  const [q, setQ] = useState<{ n: number; why: string; id: number } | null>(null)
  const [out, setOut] = useState(false)
  useEffect(() => { const f = (e: Event) => { const d = (e as CustomEvent).detail || {}; setOut(false); setQ({ n: +d.n || 0, why: String(d.why || '보상 획득!'), id: Date.now() }); vib([10, 40, 14]) }; window.addEventListener('e3-reward', f); return () => window.removeEventListener('e3-reward', f) }, [])
  if (!q) return null
  const close = () => { setOut(true); setTimeout(() => setQ(null), 320) }
  return (
    <div className={cx('rwp-dim fixed inset-0 z-[90] grid place-items-center px-8', out && 'out')} onClick={close}>
      <div key={q.id} className={cx('rwp-card relative w-full max-w-[330px] overflow-hidden rounded-[28px]', out && 'out')} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3"><b className="flex items-center gap-1.5 text-[14px] font-black italic text-white"><Pt size={20} />TRICK <span className="text-[#7FD3FF]">REWARD</span></b><button type="button" aria-label="닫기" onClick={close} className="press grid size-8 place-items-center rounded-[10px] text-white"><Ic n="x" s={18} w={2.6} /></button></div>
        <Sky className="rwp-sky px-5 pb-5 pt-4 text-center">
          <span className="relative inline-block"><span className="absolute -top-6 left-1/2 -translate-x-1/2"><Crown s={34} /></span><b className="rwp-title">{q.why}</b></span>
          <p className="mt-1 text-[14px] font-black text-[#0A1F44]">TRICK 리워드를 획득했어요!</p>
          <div className="relative mx-auto my-4 grid size-36 place-items-center"><span className="rwp-rays" /><span className="rwp-coin"><Pt size={104} /></span></div>
          <p className="text-[16px] font-black text-[#0A1F44]">TRICK 포인트 <span className="text-[#1D5BFF]">+ {q.n.toLocaleString()}P</span></p>
        </Sky>
        <div className="p-4"><Btn v="acc" className="w-full" onClick={close}>확인</Btn></div>
      </div>
    </div>
  )
}
