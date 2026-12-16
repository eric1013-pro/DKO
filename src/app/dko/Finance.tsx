// DKO 금융: 주식(TRK · 자동 시장) · 크루 코인(만들기 · 사고팔기 · 하루 발행) · 은행(예금 · 만기 이자) · 소식
import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { dko, useStore } from '@/lib/store'
import { FIN, FIN_TIER, ammBuy, ammFor, ammSell, coinPx, finMe, finStock, fnum, histChg } from '@/lib/fin'
import { Btn, Dot, Seg, cx, vib } from '../kit'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Ic } from '../icons'
import PageHead from '../pages/PageHead'

/** 가격 그래프 (지난 기록 120개) */
function Spark({ h, w = 300, ht = 70, up }: { h: { t: number; p: number }[]; w?: number; ht?: number; up: boolean }) {
  if (!h || h.length < 2) return <svg width="100%" height={ht} viewBox={`0 0 ${w} ${ht}`}><path d={`M0 ${ht / 2}H${w}`} stroke="var(--c-line)" strokeWidth="2" /></svg>
  const ps = h.map(x => x.p), lo = Math.min(...ps), hi = Math.max(...ps), k = hi - lo || 1
  const pts = h.map((x, i) => [i / (h.length - 1) * w, ht - 6 - (x.p - lo) / k * (ht - 12)])
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')
  const c = up ? '#4FD19C' : '#F0607E'
  return (
    <svg width="100%" height={ht} viewBox={`0 0 ${w} ${ht}`} preserveAspectRatio="none" className="overflow-visible">
      <defs><linearGradient id={'sp' + (up ? 'u' : 'd')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".28" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
      <path d={d + `L${w} ${ht}L0 ${ht}Z`} fill={'url(#sp' + (up ? 'u' : 'd') + ')'} />
      <path d={d} fill="none" stroke={c} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
const Pct = ({ v }: { v: number }) => <span className={cx('text-[13px] font-extrabold tabular-nums', v >= 0 ? 'text-[#4FD19C]' : 'text-[#F0607E]')}>{v >= 0 ? '▲' : '▼'} {Math.abs(v * 100).toFixed(1)}%</span>

export default function FinancePage() {
  const fin = useStore(s => s.fin), coins = useStore(s => s.fincoins), news = useStore(s => s.finnews), me: any = useStore(s => s.me)
  useStore(s => s.cposts); useStore(s => s.msgs)
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState<'stock' | 'coin' | 'bank'>('stock')
  const St = finStock(fin), act = dko.finAct(), px = St.pool.r / St.pool.s * act, F = finMe(me)
  const net = (me && me.coins || 0) + F.sh * px + Object.entries(F.coins).reduce((a, [id, h]) => { const k = coins.find(x => x.id === id); return a + (k ? (+h.n || 0) * coinPx(k) : 0) }, 0) + F.dep.reduce((a, d) => a + d.amt, 0)
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="금융" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="fin-hero relative overflow-hidden rounded-hero p-5"><span aria-hidden className="sw-glow" />
          <small className="relative text-[11.5px] font-black tracking-[0.14em] text-white/70">내 총자산</small>
          <b className="relative mt-1 flex items-center gap-2 text-[30px] font-black tabular-nums text-white"><Dot size={26} />{Math.round(net).toLocaleString()}</b>
          <small className="relative text-[12.5px] font-bold text-white/70">D-ot {(me && me.coins || 0).toLocaleString()} · TRK {F.sh.toLocaleString()}주 · 예금 {F.dep.length}개</small>
          <div className="relative mt-3 flex items-center gap-2 text-[12px] font-bold text-white/80"><Ic n="bolt" s={14} fill className="text-[#F4D6B0]" />앱 활성도 ×{act.toFixed(2)} · 크루가 활발할수록 TRK가 올라요</div>
        </div>
        {news.length > 0 && <div className="no-bar mt-3 flex gap-2 overflow-x-auto">{news.slice(0, 8).map(n => <span key={n.id} className="shrink-0 rounded-[10px] bg-fill px-3 py-1.5 text-[12px] font-bold text-tx2">{n.x}</span>)}</div>}
        <div className="mt-5"><Seg value={v} onChange={setV} options={[{ value: 'stock', label: <><Ic n="chart" s={14} />주식</> }, { value: 'coin', label: <><Ic n="coin" s={14} />코인</> }, { value: 'bank', label: <><Ic n="bank" s={14} />은행</> }]} /></div>
        <div key={v} className="swap-in mt-4">{v === 'stock' ? <Stock px={px} /> : v === 'coin' ? <Coins /> : <Bank />}</div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

function Stock({ px }: { px: number }) {
  const fin = useStore(s => s.fin), me: any = useStore(s => s.me), members = useStore(s => s.members)
  const St = finStock(fin), F = finMe(me), chg = histChg(St.hist)
  const [n, setN] = useState(1)
  const act = dko.finAct()
  const cost = Math.ceil(ammBuy(St.pool, n) * act * (1 + FIN.FEE)), get = Math.floor(ammSell(St.pool, Math.min(n, F.sh || n)) * act * (1 - FIN.FEE))
  const fr = F.sh / Math.max(1, St.issued), tier = F.sh > 0 ? FIN_TIER.find(t => fr >= t[0]) : null
  const top = useMemo(() => Object.values(members).map((m: any) => ({ m, sh: finMe(m).sh })).filter(x => x.sh > 0).sort((a, b) => b.sh - a.sh).slice(0, 5), [members])
  return (
    <div>
      <div className="card rounded-card p-4">
        <div className="flex items-start justify-between"><span><small className="text-[12px] font-bold text-tx2">THRE3RIC · TRK</small><b className="flex items-center gap-1.5 text-[26px] font-black tabular-nums text-tx"><Dot size={22} />{px.toFixed(1)}</b></span><Pct v={chg} /></div>
        <div className="mt-2"><Spark h={St.hist} up={chg >= 0} /></div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">{[['발행', fnum(St.issued)], ['풀', fnum(St.pool.s)], ['내 주식', F.sh.toLocaleString()]].map(([l, x]) => <span key={l} className="rounded-[12px] bg-fill py-2"><small className="block text-[11px] font-bold text-tx3">{l}</small><b className="text-[15px] font-black tabular-nums text-tx">{x}</b></span>)}</div>
        {tier && <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-bold" style={{ color: tier[2] }}><Ic n="crown" s={14} fill />{tier[1]} · 지분 {(fr * 100).toFixed(2)}% · 평단 {F.sh ? (F.cost / F.sh).toFixed(1) : 0}</p>}
      </div>
      <div className="card mt-3 rounded-card p-4">
        <div className="flex items-center justify-between"><b className="text-[14.5px] font-extrabold text-tx">수량</b><span className="flex items-center gap-1.5">{[1, 10, 50].map(k => <button key={k} type="button" onClick={() => setN(k)} className={cx('press h-8 rounded-[9px] px-2.5 text-[12.5px] font-black', n === k ? 'bg-acc text-white' : 'bg-fill text-tx2')}>{k}주</button>)}</span></div>
        <input type="range" min={1} max={200} value={n} onChange={e => setN(+e.target.value)} className="mt-3 w-full accent-[var(--c-acc)]" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn v="acc" className="!rounded-[14px]" onClick={() => dko.trade('buy', n)}>{n}주 사기 · {cost.toLocaleString()}</Btn>
          <Btn v="fill" className="!rounded-[14px]" disabled={F.sh < 1} onClick={() => dko.trade('sell', Math.min(n, F.sh))}>{Math.min(n, F.sh || n)}주 팔기 · {get.toLocaleString()}</Btn>
        </div>
        <p className="mt-2 text-[11.5px] text-tx3">수수료 1% · 살수록 오르고 팔수록 내려가요</p>
      </div>
      {top.length > 0 && <div className="card mt-3 rounded-card p-4"><b className="text-[14.5px] font-extrabold text-tx">주요 주주</b>{top.map((x, i) => <div key={x.m.id} className="mt-2.5 flex items-center gap-2 text-[13.5px]"><b className="w-5 text-tx3">{i + 1}</b><span className="flex-1 truncate font-bold text-tx">{x.m.nick}</span><span className="tabular-nums text-tx2">{x.sh.toLocaleString()}주</span></div>)}</div>}
    </div>
  )
}

function Coins() {
  const coins = useStore(s => s.fincoins), me: any = useStore(s => s.me), uid = useStore(s => s.uid)
  const newM = useMorph()
  const F = finMe(me)
  const L = [...coins].sort((a, b) => coinPx(b) * (b.supply || 0) - coinPx(a) * (a.supply || 0))
  return (
    <div>
      <Btn v="acc" mref={newM.ref} className="w-full !rounded-[14px]" icon={<Ic n="plus" s={16} />} onClick={() => newM.open()}>내 코인 만들기 · {FIN.COIN_FEE} D-ot</Btn>
      <div className="mt-3 flex flex-col gap-2">{L.length ? L.map(k => <CoinRow key={k.id} k={k} held={(F.coins[k.id] || { n: 0 }).n} mine={k.by === uid} />) : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">아직 상장된 코인이 없어요. 첫 코인을 만들어 보세요!</p>}</div>
      <Morph m={newM} place="center" width={420} label="코인 만들기"><NewCoin /></Morph>
    </div>
  )
}
function CoinRow({ k, held, mine }: { k: any; held: number; mine: boolean }) {
  const [open, setOpen] = useState(false), [amt, setAmt] = useState(100)
  const px = coinPx(k), chg = histChg(k.hist)
  return (
    <div className="card overflow-hidden rounded-card">
      <button type="button" onClick={() => { setOpen(o => !o); vib(4) }} className="press-soft flex w-full items-center gap-3 p-3.5 text-left">
        <span className="coin-logo grid size-11 shrink-0 place-items-center rounded-[13px] text-[12px] font-black text-white" style={{ '--h': [...k.sym].reduce((a: number, c: string) => a + c.charCodeAt(0), 0) % 360 } as CSSProperties}>{k.sym}</span>
        <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-extrabold text-tx">{k.name}</b><small className="text-[12px] text-tx2">{k.nick} · {k.type === 'btc' ? '발행량 고정' : '하루 발행형'}{held ? ' · 보유 ' + fnum(held) : ''}</small></span>
        <span className="text-right"><b className="block text-[14px] font-black tabular-nums text-tx">{px < 1 ? px.toFixed(4) : px.toFixed(2)}</b><Pct v={chg} /></span>
      </button>
      {open && <div className="swap-in border-t border-line p-3.5">
        <Spark h={k.hist || []} up={chg >= 0} ht={56} />
        {k.perk && <p className="mt-2 text-[12.5px] text-tx2">혜택: {k.perk}</p>}
        <div className="mt-3 flex items-center gap-2"><input type="number" inputMode="numeric" value={amt} onChange={e => setAmt(Math.max(0, +e.target.value || 0))} className="h-10 w-24 rounded-[11px] bg-fill px-3 text-[15px] font-black tabular-nums text-tx outline-none" /><small className="text-[12px] text-tx2">D-ot으로 약 {fnum(ammFor(k.pool, amt))}개</small></div>
        <div className="mt-2.5 grid grid-cols-2 gap-2"><Btn v="acc" size="md" className="!rounded-[12px]" onClick={() => dko.coinTrade(k.id, 'buy', amt)}>{amt} D-ot어치 사기</Btn><Btn v="fill" size="md" className="!rounded-[12px]" disabled={!held} onClick={() => dko.coinTrade(k.id, 'sell', held)}>모두 팔기</Btn></div>
        {mine && k.type === 'doge' && <Btn v="soft" size="md" className="mt-2 w-full !rounded-[12px]" onClick={() => dko.coinMint(k.id)}>오늘 발행분 받기 (2%)</Btn>}
      </div>}
    </div>
  )
}
function NewCoin() {
  const close = useMorphClose()
  const [sym, setSym] = useState(''), [name, setName] = useState(''), [type, setType] = useState<'btc' | 'doge'>('doge'), [perk, setPerk] = useState('')
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">내 코인 만들기</b>
      <p className="mt-1 text-[12.5px] text-tx2">발행 수수료 {FIN.COIN_FEE} D-ot이 시장의 첫 가격이 돼요. 한 사람당 2개까지.</p>
      <input value={sym} onChange={e => setSym(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} placeholder="기호 (영문 2~5자, 예: YGN)" className="mt-4 h-12 w-full rounded-[12px] bg-fill px-3.5 font-mono text-[16px] font-black tracking-[0.1em] text-tx outline-none ring-1 ring-line focus:ring-acc" />
      <input value={name} onChange={e => setName(e.target.value.slice(0, 16))} placeholder="이름 (예: 야건 코인)" className="mt-2 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[15px] text-tx outline-none ring-1 ring-line focus:ring-acc" />
      <div className="mt-3"><Seg size="sm" value={type} onChange={setType} options={[{ value: 'doge', label: '하루 발행형' }, { value: 'btc', label: '발행량 고정' }]} /></div>
      <input value={perk} onChange={e => setPerk(e.target.value.slice(0, 60))} placeholder="보유자 혜택 (선택, 예: 내전 우선 참가)" className="mt-2 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[14px] text-tx outline-none ring-1 ring-line focus:ring-acc" />
      <Btn v="acc" className="mt-5 w-full" disabled={sym.length < 2} onClick={async () => { if (await dko.coinNew({ sym, name, type, perk })) close() }}>{sym || '코인'} 상장하기</Btn>
    </div>
  )
}
function Bank() {
  const me: any = useStore(s => s.me)
  const F = finMe(me)
  const [amt, setAmt] = useState(100), [plan, setPlan] = useState(1)
  return (
    <div>
      <div className="card rounded-card p-4">
        <b className="text-[15px] font-extrabold text-tx">D-ot 예금</b>
        <p className="mt-1 text-[12.5px] text-tx2">맡겨 두면 만기에 이자가 붙어요. 중간에 찾으면 원금만 돌려받아요. 동시에 {FIN.DEP_MAX}개까지.</p>
        <div className="mt-3"><Seg value={String(plan)} onChange={(v: string) => setPlan(+v)} options={FIN.DEP.map((d, i) => ({ value: String(i), label: d.n + ' · ' + Math.round(d.r * 100) + '%' }))} /></div>
        <div className="mt-3 flex items-center gap-2"><input type="number" inputMode="numeric" value={amt} onChange={e => setAmt(Math.max(0, +e.target.value || 0))} className="h-11 flex-1 rounded-[12px] bg-fill px-3.5 text-[17px] font-black tabular-nums text-tx outline-none" /><Btn v="acc" className="!h-11 !rounded-[12px]" onClick={() => dko.deposit(amt, plan)}>맡기기</Btn></div>
        <p className="mt-2 text-[12px] text-tx3">만기에 {Math.floor(amt * (1 + FIN.DEP[plan].r)).toLocaleString()} D-ot을 받아요</p>
      </div>
      <div className="mt-3 flex flex-col gap-2">{F.dep.map(d => { const due = d.at + d.d * 86400000, ready = Date.now() >= due, pct = Math.min(1, (Date.now() - d.at) / (d.d * 86400000)); return (
        <div key={d.id} className="card rounded-card p-3.5">
          <div className="flex items-center justify-between"><b className="flex items-center gap-1.5 text-[16px] font-black tabular-nums text-tx"><Dot size={16} />{d.amt.toLocaleString()}</b><small className="text-[12px] font-bold text-tx2">{d.d}일 · 이자 {Math.round(d.r * 100)}%</small></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-[3px] bg-fill"><i className="block h-full rounded-[3px] bg-acc" style={{ width: pct * 100 + '%' }} /></div>
          <div className="mt-2.5 flex items-center justify-between"><small className="text-[12px] text-tx2">{ready ? '만기! 이자까지 받을 수 있어요' : Math.ceil((due - Date.now()) / 86400000) + '일 남음'}</small><Btn v={ready ? 'acc' : 'fill'} size="sm" className="!h-8 !rounded-[10px]" onClick={() => dko.withdraw(d.id)}>{ready ? Math.floor(d.amt * (1 + d.r)).toLocaleString() + ' 받기' : '중도 해지'}</Btn></div>
        </div>) })}</div>
    </div>
  )
}
