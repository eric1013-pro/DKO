// THRE3RIC WALLET: 재화 셋을 한곳에서 — THRE3RIC COIN(가장 위) · DKO D-ot · TRICK 포인트
//  - THRE3RIC COIN: 입금 충전 요청(운영진 확인) · D-ot으로 바꾸기(한쪽으로만)
//  - D-ot: THRE3RIC COIN에서 바꿔 받아요 (D-ot으로 THRE3RIC COIN을 살 수는 없어요)
//  - TRICK 포인트: 작품을 하며 쌓여요 → TRICK REWARD 상점에서 상품으로
// 위에 큰 카드 하나, 아래 작은 카드 둘. 작은 카드를 누르면 그 카드가 위로 올라와요.
import { useRef, useState, type ReactNode } from 'react'
import { act, toast, useStore } from '@/lib/store'
import { BANK, bankReady } from '@/config/bank'
import { ago, day, dotOf, rwOf, tcOf, tierOf, won, type Order, type TcPack, type Work } from '@/lib/core'
import { Btn, Coin, Dot, FIELD, Pt, SheetHead, SlideConfirm, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useMorphClose } from '../morph'
import { rectOf, useNav } from '../nav'
import PageHead from '../pages/PageHead'
import { Count } from '../space/Stats'

export type WTab = 'tc' | 'dot' | 'pt'

/** 머리의 지갑 칩: 누르면 그 자리에서 THRE3RIC WALLET이 펼쳐져요 */
export function TcChip() {
  const me = useStore(s => s.me)
  const nav = useNav()
  return (
    <Btn v="navy" size="lg" label="THRE3RIC WALLET" className="!h-11 gap-1.5 !pl-2.5 !pr-3 text-[14px] font-black" onClick={(e: any) => { vib(5); nav.push({ k: 'wallet', fr: rectOf(e.currentTarget) } as any) }} icon={<Coin size={20} />}><Count n={tcOf(me)} /></Btn>
  )
}

const CARD: Record<WTab, { l: string; s: string; bg: string; ink: string; glyph: (n: number) => ReactNode }> = {
  tc: { l: 'THRE3RIC COIN', s: '가장 위 재화 · 모든 THRE3RIC 작품에서', bg: 'linear-gradient(135deg,#1F8BFF 0%,#0D3E7C 52%,#071A3A 100%)', ink: '#B9DEFF', glyph: n => <Coin size={n} /> },
  dot: { l: 'DKO D-ot', s: 'DKO에서 쓰는 재화', bg: 'linear-gradient(135deg,#FFB547 0%,#E0631A 50%,#5A2108 100%)', ink: '#FFE3B8', glyph: n => <Dot size={n} /> },
  pt: { l: 'TRICK 포인트', s: '작품을 하며 쌓여요 · 상품으로 교환', bg: 'linear-gradient(135deg,#7FB8FF 0%,#3D63F0 48%,#16207A 100%)', ink: '#D6E6FF', glyph: n => <Pt size={n} /> },
}

export default function WalletPage({ tab = 'tc' }: { tab?: WTab }) {
  const me = useStore(s => s.me)
  const sc = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<WTab>(tab)
  const val = (k: WTab) => k === 'tc' ? tcOf(me) : k === 'dot' ? dotOf(me) : rwOf(me).pts
  const others = (['tc', 'dot', 'pt'] as WTab[]).filter(k => k !== sel)
  return (
    <div ref={sc} className="pg wallet-bg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="THRE3RIC WALLET" at={70} />
      <div className="px-5 pt-[calc(var(--sat)+60px)]">
        <p className="text-[11.5px] font-black tracking-[0.22em] text-tx3">THRE3RIC</p>
        <h1 className="-mt-0.5 text-[30px] font-black tracking-[-0.03em] text-tx">WALLET</h1>
        <BigCard key={sel} k={sel} n={val(sel)} />
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {others.map(k => (
            <button key={k} type="button" onClick={() => { setSel(k); vib(6) }} className="w-mini press relative h-[78px] overflow-hidden rounded-[22px] p-3 text-left" style={{ background: CARD[k].bg }}>
              <span className="absolute -right-3 -top-3 opacity-25">{CARD[k].glyph(64)}</span>
              <small className="relative block text-[11px] font-black tracking-[0.06em]" style={{ color: CARD[k].ink }}>{CARD[k].l}</small>
              <b className="relative mt-1 flex items-center gap-1.5 text-[20px] font-black tabular-nums text-white">{CARD[k].glyph(18)}<Count n={val(k)} /></b>
            </button>
          ))}
        </div>
        <div key={'p' + sel} className="swap-in mt-5">{sel === 'tc' ? <TcPanel /> : sel === 'dot' ? <DotPanel go={() => setSel('tc')} /> : <PtPanel />}</div>
      </div>
      <div className="h-[calc(var(--sab)+110px)]" />
    </div>
  )
}

function BigCard({ k, n }: { k: WTab; n: number }) {
  const me = useStore(s => s.me)
  const C = CARD[k]
  const T = tierOf(rwOf(me).all)
  return (
    <div className="w-big relative mt-4 h-[200px] overflow-hidden rounded-[28px] p-5" style={{ background: C.bg }}>
      <span aria-hidden className="w-drift absolute inset-0" />
      <span aria-hidden className="absolute -right-8 -top-10 rotate-[14deg] opacity-[.22]">{C.glyph(190)}</span>
      <span aria-hidden className="absolute -bottom-16 -left-10 size-44 rounded-[48px] border border-white/15" />
      <div className="relative flex items-center justify-between"><span className="text-[12.5px] font-black tracking-[0.14em]" style={{ color: C.ink }}>{C.l}</span>{k === 'pt' && <span className="rounded-[8px] px-2 py-0.5 text-[11px] font-black text-[#14161C]" style={{ background: T.cur.c }}>{T.cur.l}</span>}{k === 'tc' && <span className="rounded-[8px] bg-white/15 px-2 py-0.5 text-[10.5px] font-black text-white">TOP</span>}</div>
      <b className="relative mt-5 flex items-center gap-2.5 text-[44px] font-black leading-none tracking-[-0.04em] text-white">{C.glyph(40)}<Count n={n} />{k === 'pt' && <small className="text-[18px] font-extrabold text-white/70">P</small>}</b>
      <p className="relative mt-3 text-[12.5px] font-semibold" style={{ color: C.ink }}>{C.s}</p>
      {k === 'pt' && T.next && <div className="relative mt-2 h-[5px] overflow-hidden rounded-[3px] bg-white/15"><i className="bar block h-full rounded-[3px]" style={{ width: Math.round(T.k * 100) + '%', background: T.cur.c }} /></div>}
    </div>
  )
}

/* ── THRE3RIC COIN: 충전 요청 · D-ot으로 바꾸기 · 기록 ── */
function TcPanel() {
  const me = useStore(s => s.me), orders = useStore(s => s.orders), uid = useStore(s => s.uid), rate = useStore(s => s.cfg.tc.dotRate)
  const [v, setV] = useState<'none' | 'charge' | 'dot'>('none')
  const mine = orders.filter(o => o.kind === 't3tc' && o.uid === uid)
  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <Tile on={v === 'charge'} ic={<Ic n="plus" s={20} w={2.4} />} t="충전하기" s="입금 → 확인 → 지급" onClick={() => setV(v === 'charge' ? 'none' : 'charge')} />
        <Tile on={v === 'dot'} ic={<Dot size={20} />} t="D-ot으로 바꾸기" s={'1 COIN = ' + rate + ' D-ot'} onClick={() => setV(v === 'dot' ? 'none' : 'dot')} />
      </div>
      {v === 'charge' && <div className="swap-in mt-3"><ChargeFlow /></div>}
      {v === 'dot' && <div className="swap-in mt-3"><ToDot /></div>}
      {mine.length > 0 && <Section t="충전 요청">{mine.slice(0, 6).map(o => <ChargeRow key={o.id} o={o} />)}</Section>}
      <History L={(me && me.tcLog) || []} glyph={<Coin size={14} />} />
    </>
  )
}
function Tile({ on, ic, t, s, onClick }: { on: boolean; ic: ReactNode; t: string; s: string; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { vib(5); onClick() }} className={cx('press card flex items-center gap-3 rounded-[20px] p-3.5 text-left transition-shadow duration-300', on && 'ring-2 ring-acc')}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-accsoft text-acctx">{ic}</span>
      <span className="min-w-0"><b className="block text-[14.5px] font-extrabold text-tx">{t}</b><small className="block truncate text-[11.5px] text-tx2">{s}</small></span>
    </button>
  )
}
/** 충전: ① 묶음 고르기 → ② 입금자명 · 계좌 확인 → 밀어서 요청 → ③ 입금 안내(영수증) → 운영진 확인 → 알림과 함께 지급 */
export function ChargeFlow() {
  const cfg = useStore(s => s.cfg), me = useStore(s => s.me)
  const P = cfg.tc.packs
  const [i, setI] = useState(Math.min(1, P.length - 1)), [dep, setDep] = useState((me && me.nick) || ''), [done, setDone] = useState<{ code: string; p: TcPack; dep: string } | null>(null)
  const p = P[Math.max(0, Math.min(i, P.length - 1))]
  const ready = bankReady()
  if (!P.length) return <div className="card rounded-[22px] p-4 text-[13.5px] text-tx2">지금은 충전 묶음이 없어요. 운영진이 곧 열어 둘 거예요.</div>
  if (done) return <Receipt code={done.code} p={done.p} dep={done.dep} />
  const unit = (q: TcPack) => q.won / (q.tc + (q.bonus || 0))
  const base = unit(P[0])
  return (
    <div className="card overflow-hidden rounded-[24px]">
      <div className="p-3.5">
        <Step n={1} t="충전할 묶음" />
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {P.map((q, k) => {
            const on = k === i, save = base > 0 ? Math.round((1 - unit(q) / base) * 100) : 0
            return (
              <button key={k} type="button" onClick={() => { setI(k); vib(4) }} className={cx('tc-pack press relative flex flex-col items-start overflow-hidden rounded-[18px] p-3 text-left ring-1', on ? 'on ring-2 ring-acc' : 'bg-fill ring-line')}>
                {on && <span aria-hidden className="tc-pack-glow" />}
                <span className="relative flex w-full items-center justify-between">
                  <Coin size={22} />
                  {save > 0 ? <span className="rounded-[7px] bg-acc px-1.5 py-px text-[10px] font-black text-white">{save}% 더</span> : k === Math.min(1, P.length - 1) && P.length > 2 ? <span className="rounded-[7px] bg-[#F5C04A] px-1.5 py-px text-[10px] font-black text-[#3A2400]">인기</span> : null}
                </span>
                <b className="relative mt-2 text-[20px] font-black tabular-nums leading-none text-tx">{(q.tc + (q.bonus || 0)).toLocaleString()}</b>
                <small className="relative mt-1 text-[11px] font-bold text-tx3">{q.bonus ? q.tc.toLocaleString() + ' + 덤 ' + q.bonus.toLocaleString() : 'THRE3RIC COIN'}</small>
                <span className="relative mt-2 text-[14px] font-extrabold text-tx">{won(q.won)}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="border-t border-line bg-fill/40 p-3.5">
        <Step n={2} t="입금 정보" />
        <label className="mt-2.5 flex items-center gap-2 rounded-[14px] bg-bg/40 px-3 ring-1 ring-line focus-within:ring-acc">
          <span className="shrink-0 text-[12.5px] font-bold text-tx2">입금자명</span>
          <input value={dep} onChange={e => setDep(e.target.value.slice(0, 20))} placeholder="통장에 찍힐 이름" className="h-11 min-w-0 flex-1 bg-transparent text-right text-[15px] font-bold text-tx outline-none placeholder:text-tx3" />
        </label>
        {ready ? <BankCard compact /> : (
          <div className="mt-2.5 flex items-start gap-2.5 rounded-[14px] bg-[#F5C04A]/12 px-3 py-2.5 text-[12.5px] leading-relaxed text-[#E8B23A]"><Ic n="info" s={16} className="mt-0.5 shrink-0" /><span><b className="block text-[13px]">입금 계좌 준비 중이에요</b>운영진이 계좌를 등록하면 바로 충전 요청을 할 수 있어요.</span></div>
        )}
        <div className="mt-3 flex items-center justify-between px-1 text-[13px]"><span className="font-bold text-tx2">받는 코인</span><b className="flex items-center gap-1.5 text-[16px] font-black tabular-nums text-tx"><Coin size={17} />{(p.tc + (p.bonus || 0)).toLocaleString()}<span className="text-[12.5px] font-bold text-tx3"> · {won(p.won)}</span></b></div>
        <div className="mt-3">
          {ready && dep.trim()
            ? <SlideConfirm key={i + dep} okLabel="요청했어요" busyLabel="보내는 중" onConfirm={async () => { const code = await act.chargeReq(p, dep.trim()); if (!code) throw new Error('fail'); vib([6, 24, 10]); setTimeout(() => setDone({ code, p, dep: dep.trim() }), 520) }}>{'밀어서 ' + won(p.won) + ' 충전 요청'}</SlideConfirm>
            : <div className="grid h-14 place-items-center rounded-[18px] bg-fill text-[13.5px] font-bold text-tx3">{ready ? '입금자명을 적어 주세요' : '입금 계좌가 등록되면 열려요'}</div>}
        </div>
        <p className="mt-2.5 px-1 text-[11.5px] leading-relaxed text-tx3">요청 → 입금 → 운영진 확인 → 지급 순서예요. 확인되면 알림이 와요. D-ot으로는 THRE3RIC COIN을 살 수 없어요.</p>
      </div>
    </div>
  )
}
function Step({ n, t }: { n: number; t: string }) {
  return <p className="flex items-center gap-2 text-[13px] font-extrabold text-tx"><span className="grid size-[22px] place-items-center rounded-[7px] bg-acc text-[11.5px] font-black text-white">{n}</span>{t}</p>
}
const copy = (t: string, what: string) => { navigator.clipboard?.writeText(t).then(() => toast(what + '를 복사했어요', 'ok')).catch(() => {}); vib(6) }
/** 입금 계좌 카드 (src/config/bank.ts) */
export function BankCard({ compact }: { compact?: boolean }) {
  return (
    <div className={cx('bank-card relative mt-2.5 overflow-hidden rounded-[18px] p-3.5 text-white', compact && 'py-3')}>
      <span aria-hidden className="bank-shine" />
      <div className="relative flex items-center justify-between"><small className="text-[11px] font-black tracking-[0.12em] text-white/70">입금 계좌</small><span className="text-[12px] font-extrabold text-white/85">{BANK.bank}</span></div>
      <div className="relative mt-1.5 flex items-center justify-between gap-2">
        <b className="font-mono text-[19px] font-black tracking-[0.02em] tabular-nums">{BANK.account}</b>
        <button type="button" onClick={() => copy(BANK.account.replace(/[^0-9]/g, ''), '계좌 번호')} className="press flex h-8 items-center gap-1 rounded-[10px] bg-white/18 px-2.5 text-[12px] font-extrabold"><Ic n="copy" s={13} />복사</button>
      </div>
      {BANK.holder && <small className="relative text-[12px] font-bold text-white/75">예금주 {BANK.holder}</small>}
      {BANK.note && !compact && <p className="relative mt-1.5 text-[11.5px] text-white/70">{BANK.note}</p>}
    </div>
  )
}
/** 요청 뒤 영수증: 금액 · 계좌 · 입금자명 · 주문번호 + 진행 단계 */
function Receipt({ code, p, dep }: { code: string; p: TcPack; dep: string }) {
  return (
    <div className="card swap-in overflow-hidden rounded-[24px]">
      <div className="rcpt-top relative p-4 text-center">
        <span className="ok-pop mx-auto grid size-12 place-items-center rounded-[16px] bg-ok/15 text-ok"><Ic n="check" s={24} w={2.8} /></span>
        <b className="mt-2 block text-[17px] font-black text-tx">충전 요청을 보냈어요</b>
        <p className="mt-0.5 text-[12.5px] text-tx2">아래 계좌로 입금하면 운영진이 확인하고 넣어 드려요</p>
        <b className="mt-3 flex items-center justify-center gap-2 text-[30px] font-black tabular-nums tracking-[-0.03em] text-tx">{won(p.won)}</b>
        <button type="button" onClick={() => copy(String(p.won), '금액')} className="press mx-auto mt-1 flex items-center gap-1 text-[12px] font-bold text-acctx"><Ic n="copy" s={12} />금액 복사</button>
      </div>
      <div className="rcpt-cut" aria-hidden />
      <div className="p-4 pt-2">
        <BankCard />
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-[13.5px]">
          <dt className="text-tx2">입금자명</dt><dd className="text-right font-bold text-tx">{dep}</dd>
          <dt className="text-tx2">받을 코인</dt><dd className="flex items-center justify-end gap-1 font-bold text-tx"><Coin size={14} />{(p.tc + (p.bonus || 0)).toLocaleString()}</dd>
          <dt className="text-tx2">주문번호</dt><dd className="text-right font-mono font-bold text-tx">{code}</dd>
        </dl>
        <Track st="pending" />
      </div>
    </div>
  )
}
/** 진행 단계: 요청 → 입금 확인 → 지급 */
function Track({ st }: { st: Order['status'] }) {
  const k = st === 'done' ? 2 : st === 'reject' ? -1 : 0
  const L = ['요청', '입금 확인', '지급']
  if (k < 0) return null
  return (
    <div className="mt-4 flex items-center gap-1.5">{L.map((l, i) => (
      <span key={l} className="flex flex-1 flex-col items-center gap-1">
        <i className={cx('block h-[5px] w-full rounded-[3px]', i <= k ? 'bg-acc' : i === k + 1 ? 'trk-wait' : 'bg-fill')} />
        <small className={cx('text-[11px] font-bold', i <= k ? 'text-acctx' : 'text-tx3')}>{l}</small>
      </span>))}</div>
  )
}
function ChargeRow({ o }: { o: Order }) {
  const [busy, setBusy] = useState(false)
  const st = o.status === 'done' ? ['넣었어요', 'text-ok bg-ok/12'] : o.status === 'reject' ? ['거절됐어요', 'text-bad bg-bad/12'] : ['입금 확인 중', 'text-[#F5C04A] bg-[#F5C04A]/14']
  return (
    <div className="border-b border-line py-3 last:border-0">
      <div className="flex items-center gap-3">
        <Coin size={28} />
        <span className="min-w-0 flex-1"><b className="block text-[14px] font-bold text-tx">{(o.tc || 0).toLocaleString()} COIN · {won(o.won || 0)}</b><small className="text-[11.5px] text-tx3">{o.code} · {o.depositor ? '입금자 ' + o.depositor + ' · ' : ''}{ago(o.createdAt)}{o.why ? ' · ' + o.why : ''}</small></span>
        <span className={cx('rounded-[8px] px-2 py-0.5 text-[11px] font-black', st[1])}>{st[0]}</span>
        {o.status === 'pending' && <button type="button" disabled={busy} onClick={async () => { setBusy(true); await act.cancelOrder(o); setBusy(false) }} className="press text-[12px] font-bold text-tx3">취소</button>}
      </div>
      {o.status === 'pending' && <div className="-mt-1 pl-10"><Track st={o.status} /></div>}
    </div>
  )
}
/** THRE3RIC COIN → D-ot */
function ToDot() {
  const me = useStore(s => s.me), r = useStore(s => s.cfg.tc.dotRate) || 10
  const have = tcOf(me)
  const [n, setN] = useState(Math.min(10, have))
  const set = (x: number) => { setN(Math.max(0, Math.min(have, Math.round(x)))); vib(3) }
  return (
    <div className="card rounded-[22px] p-4">
      <div className="flex items-center justify-between gap-3">
        <button type="button" aria-label="줄이기" onClick={() => set(n - 10)} className="press grid size-11 place-items-center rounded-[14px] bg-fill text-tx"><Ic n="minus" s={18} w={2.6} /></button>
        <span className="text-center"><b className="flex items-center justify-center gap-1.5 text-[30px] font-black tabular-nums text-tx"><Coin size={26} />{n.toLocaleString()}</b><small className="flex items-center justify-center gap-1 text-[13px] font-bold text-tx2"><Ic n="arrowDown" s={13} />D-ot <Dot size={14} />{(n * r).toLocaleString()}</small></span>
        <button type="button" aria-label="늘리기" onClick={() => set(n + 10)} className="press grid size-11 place-items-center rounded-[14px] bg-fill text-tx"><Ic n="plus" s={18} w={2.6} /></button>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">{[10, 50, 100].map(x => <button key={x} type="button" onClick={() => set(x)} className="press h-9 rounded-[11px] bg-fill text-[13px] font-bold text-tx2">{x}</button>)}<button type="button" onClick={() => set(have)} className="press h-9 rounded-[11px] bg-fill text-[13px] font-bold text-tx2">전부</button></div>
      <div className="mt-3">{n > 0 ? <SlideConfirm okLabel="바꿨어요" busyLabel="바꾸는 중" onConfirm={async () => { await act.toDot(n) }}>{'밀어서 D-ot ' + (n * r).toLocaleString() + '개로'}</SlideConfirm> : <p className="py-2 text-center text-[13px] text-tx3">바꿀 THRE3RIC COIN이 없어요</p>}</div>
      <p className="mt-2 text-[11.5px] text-tx3">한쪽으로만 바뀌어요. D-ot은 THRE3RIC COIN으로 되돌릴 수 없어요.</p>
    </div>
  )
}

function DotPanel({ go }: { go: () => void }) {
  const me = useStore(s => s.me), r = useStore(s => s.cfg.tc.dotRate) || 10
  const L = ((me && me.tcLog) || []).filter(x => /D-ot/.test(x.t))
  return (
    <>
      <div className="card rounded-[22px] p-4 text-[13.5px] leading-relaxed text-tx2">
        <b className="block text-[15px] text-tx">DKO의 재화예요</b>
        THRE3RIC COIN 1개를 D-ot {r}개로 바꿔 받아요. D-ot은 DKO 앱에서 써요.
        <Btn v="acc" size="md" className="mt-3 w-full" icon={<Coin size={16} />} onClick={go}>THRE3RIC COIN에서 바꾸기</Btn>
      </div>
      {L.length > 0 && <Section t="바꾼 기록">{L.slice(0, 10).map((x, i) => <LogRow key={i} x={{ ...x, n: Math.abs(x.n) * r }} glyph={<Dot size={14} />} plus />)}</Section>}
    </>
  )
}

function PtPanel() {
  const me = useStore(s => s.me), rate = useStore(s => s.cfg.rw.rate)
  const nav = useNav()
  const T = tierOf(rwOf(me).all)
  const d = me && me.rwDay && me.rwDay.d === day() ? me.rwDay.n : 0
  return (
    <>
      <button type="button" onClick={e => nav.push({ k: 'reward', fr: rectOf(e.currentTarget) } as any)} className="rw-entry press relative w-full overflow-hidden rounded-[22px] p-4 text-left">
        <span className="relative block text-[11px] font-black tracking-[0.18em] text-white/75">PLAY · EARN · REDEEM</span>
        <b className="relative mt-0.5 block text-[22px] font-black italic tracking-[-0.02em] text-white">TRICK REWARD 상점</b>
        <small className="relative text-[12.5px] font-semibold text-white/80">모은 포인트로 상품을 받아요</small>
        <Ic n="chevR" s={22} w={2.6} className="absolute right-4 top-1/2 -translate-y-1/2 text-white" />
      </button>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <div className="card rounded-[20px] p-3.5"><small className="text-[11.5px] font-bold text-tx2">오늘 모은 포인트</small><b className="mt-1 block text-[20px] font-black tabular-nums text-tx">{d.toLocaleString()}<small className="text-[12px] text-tx3"> / {rate.day.toLocaleString()}</small></b></div>
        <div className="card rounded-[20px] p-3.5"><small className="text-[11.5px] font-bold text-tx2">지금까지 · {T.cur.l}</small><b className="mt-1 block text-[20px] font-black tabular-nums text-tx">{rwOf(me).all.toLocaleString()}</b>{T.next && <small className="text-[11px] text-tx3">{T.next.l}까지 {(T.next.at - rwOf(me).all).toLocaleString()}P</small>}</div>
      </div>
      <p className="mt-2 px-1 text-[12px] leading-relaxed text-tx3">남의 작품을 하루 처음 열면 +{rate.first}P, 작품이 주는 업적 보상은 작품 하나에서 하루 {rate.work.toLocaleString()}P까지 쌓여요.</p>
      <History L={(me && me.rwLog) || []} glyph={<Pt size={14} />} />
    </>
  )
}

function Section({ t, children }: { t: string; children: ReactNode }) {
  return <section className="mt-5"><h3 className="mb-1.5 px-1 text-[13px] font-extrabold text-tx2">{t}</h3><div className="card rounded-[20px] px-3.5">{children}</div></section>
}
function History({ L, glyph }: { L: { at: number; n: number; t: string }[]; glyph: ReactNode }) {
  if (!L.length) return null
  return <Section t="최근 기록">{L.slice(0, 14).map((x, i) => <LogRow key={i} x={x} glyph={glyph} />)}</Section>
}
function LogRow({ x, glyph, plus }: { x: { at: number; n: number; t: string }; glyph: ReactNode; plus?: boolean }) {
  const up = plus || x.n > 0
  return (
    <div className="flex items-center gap-2.5 border-b border-line py-2.5 last:border-0">
      <span className={cx('grid size-8 shrink-0 place-items-center rounded-[10px]', up ? 'bg-ok/12 text-ok' : 'bg-accsoft text-acctx')}>{up ? <Ic n="plus" s={14} w={2.6} /> : <Ic n="bag" s={14} />}</span>
      <span className="min-w-0 flex-1"><b className="block truncate text-[13.5px] font-bold text-tx">{x.t}</b><small className="text-[11px] text-tx3">{ago(x.at)}</small></span>
      <b className={cx('flex items-center gap-1 text-[14px] font-black tabular-nums', up ? 'text-ok' : 'text-tx')}>{glyph}{up ? '+' : ''}{(plus ? Math.abs(x.n) : x.n).toLocaleString()}</b>
    </div>
  )
}

/** 코인이 모자랄 때: 지갑에서 충전 요청하러 가기 (창 안에서) */
export function ShortTc({ need }: { need: number }) {
  const me = useStore(s => s.me)
  const nav = useNav(), close = useMorphClose()
  const n = need - tcOf(me)
  return <Btn v="soft" className="w-full" icon={<Coin size={16} />} onClick={() => { close(); setTimeout(() => nav.push({ k: 'wallet', tab: 'tc' } as any), 380) }}>{n.toLocaleString()} COIN 모자라요 · 충전하러 가기</Btn>
}

/** 게임 안 결제 확인: 게임이 보낸 요청(아이템 · 값)을 보여 주고, 밀어서 결제해요 */
export function PaySheet({ w, item, n, onResult }: { w: Work; item: string; n: number; onResult: (ok: boolean) => void }) {
  const me = useStore(s => s.me)
  const close = useMorphClose()
  const tc = tcOf(me), short = tc < n
  return (
    <div>
      <SheetHead title={item || '아이템'} sub={w.title + '에서 THRE3RIC COIN 결제를 요청했어요.'} icon={<span className="grid size-[52px] place-items-center rounded-[16px] bg-accsoft"><Coin size={32} /></span>} />
      <div className="flex items-center justify-between rounded-[14px] bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 THRE3RIC COIN</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Coin size={16} />{tc.toLocaleString()} → {Math.max(0, tc - n).toLocaleString()}</b></div>
      <div className="mt-4">{short ? <ShortTc need={n} /> : <SlideConfirm okLabel="결제 완료" busyLabel="결제하는 중" onConfirm={async () => { const ok = await act.pay(w, n, item); onResult(!!ok); if (ok) setTimeout(close, 650) }}>{'밀어서 ' + n + ' COIN 결제'}</SlideConfirm>}</div>
      <Btn v="fill" size="md" className="mt-3 w-full" onClick={() => { onResult(false); close() }}>취소</Btn>
    </div>
  )
}
