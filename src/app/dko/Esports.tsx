// e스포츠: OWCS 경기 일정 · 결과 예측(이긴 팀 + 스코어) · 적중 보상 받기 · 응원 팀. 운영진은 경기 등록 · 결과 확정.
import { useRef, useState, type CSSProperties } from 'react'
import { dko, useStore } from '@/lib/store'
import { ES_REG, OWCS_TEAMS, PRED_PT, TEAM, mLocked, type Team } from '@/lib/play'
import { Btn, Seg, cx, vib } from '../kit'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Ic } from '../icons'
import PageHead from '../pages/PageHead'

function Logo({ t, s = 44 }: { t?: Team; s?: number }) {
  if (!t) return <span className="grid shrink-0 place-items-center rounded-[13px] bg-fill text-tx3" style={{ width: s, height: s }}>?</span>
  return <span className="grid shrink-0 place-items-center rounded-[13px] font-black text-white" style={{ width: s, height: s, fontSize: s * (t.s.length > 3 ? .26 : .32), background: `linear-gradient(150deg, ${t.c[0]}, ${t.c[1]})`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.25)' }}>{t.s}</span>
}
const when = (t: number) => new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' })

export default function EsportsPage() {
  const esm = useStore(s => s.esm), me: any = useStore(s => s.me), isAdmin = useStore(s => s.isAdmin)
  const sc = useRef<HTMLDivElement>(null)
  const addM = useMorph(), teamM = useMorph()
  const [v, setV] = useState<'up' | 'done'>('up')
  const up = esm.filter(x => x.status === 'open').sort((a, b) => a.at - b.at), done = esm.filter(x => x.status === 'done').sort((a, b) => b.doneAt - a.doneAt)
  const my = TEAM[me && me.team]
  const hit = done.filter(x => { const P = ((me && me.pred) || {})[x.id]; return P && P.w === x.winner }).length
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="e스포츠" right={isAdmin ? <Btn v="acc" size="sm" mref={addM.ref} className="!h-9 !rounded-[10px]" icon={<Ic n="plus" s={15} />} onClick={() => addM.open()}>경기</Btn> : undefined} />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="es-hero relative overflow-hidden rounded-hero p-5" style={{ '--t1': my ? my.c[0] : '#5B8CFF', '--t2': my ? my.c[1] : '#1C2541' } as CSSProperties}>
          <span aria-hidden className="ph-glow" />
          <small className="relative text-[11.5px] font-black tracking-[0.14em] text-white/70">OWCS · 경기 예측</small>
          <div className="relative mt-2 flex items-center gap-3"><Logo t={my} s={52} /><span className="min-w-0 flex-1"><b className="block text-[20px] font-black text-white">{my ? my.n + ' 응원 중' : '응원 팀을 골라 보세요'}</b><small className="text-[12.5px] text-white/75">적중 {hit}회 · 예측 점수 {((me && me.ep) || 0).toLocaleString()}점</small></span></div>
          <Btn v="glass" size="md" mref={teamM.ref} className="relative mt-4 !h-10 !rounded-[12px] !text-white" onClick={() => teamM.open()}>{my ? '응원 팀 바꾸기' : '응원 팀 고르기'}</Btn>
        </div>
        <p className="mt-3 px-1 text-[12px] leading-relaxed text-tx3">이긴 팀을 맞히면 {PRED_PT.win}점 · 스코어까지 맞히면 +{PRED_PT.exact}점 · BP +{PRED_PT.bp}. 경기가 시작되면 마감돼요.</p>
        <div className="mt-5"><Seg value={v} onChange={setV} options={[{ value: 'up', label: '다가오는 경기', n: up.length || undefined }, { value: 'done', label: '결과' }]} /></div>
        <div key={v} className="swap-in mt-3 flex flex-col gap-2.5">
          {(v === 'up' ? up : done).length ? (v === 'up' ? up : done).map(x => <Match key={x.id} x={x} />) : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">{v === 'up' ? '예정된 경기가 없어요.' : '아직 끝난 경기가 없어요.'}</p>}
        </div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
      <Morph m={addM} place="center" width={420} label="경기 등록"><AddMatch /></Morph>
      <Morph m={teamM} place="center" width={440} label="응원 팀"><PickTeam /></Morph>
    </div>
  )
}

function Match({ x }: { x: any }) {
  const me: any = useStore(s => s.me), isAdmin = useStore(s => s.isAdmin)
  const A = TEAM[x.a], B = TEAM[x.b], P = ((me && me.pred) || {})[x.id], lock = mLocked(x), got = ((me && me.predGot) || {})[x.id]
  const [sc, setSc] = useState(P && P.s || ''), [ra, setRa] = useState(''), [rb, setRb] = useState('')
  const bo = x.bo || 5, win = Math.ceil(bo / 2)
  const scores = Array.from({ length: win }, (_, i) => win + ':' + i)
  const side = (k: 'a' | 'b', t?: Team) => {
    const on = P && P.w === k, won = x.status === 'done' && x.winner === k
    return (
      <button type="button" disabled={lock} onClick={() => { dko.predictEs(x, k, sc); vib(8) }} className={cx('press flex flex-1 flex-col items-center gap-1.5 rounded-[16px] p-3 ring-1 transition-colors', on ? 'bg-accsoft ring-acc' : 'bg-fill ring-line', won && 'ring-2 ring-ok')}>
        <Logo t={t} /><b className="max-w-full truncate text-[13px] font-extrabold text-tx">{t ? t.s : '?'}</b>{x.status === 'done' && <b className={cx('text-[22px] font-black tabular-nums', won ? 'text-ok' : 'text-tx3')}>{k === 'a' ? x.sa : x.sb}</b>}
      </button>)
  }
  return (
    <div className="card rounded-card p-3.5">
      <div className="mb-2.5 flex items-center justify-between text-[11.5px] font-bold"><span className="text-tx2">{x.stage || 'OWCS'} · BO{bo}</span><span className={lock && x.status === 'open' ? 'text-[#F0607E]' : 'text-tx3'}>{x.status === 'done' ? '종료' : lock ? '● 진행 중 · 마감' : when(x.at)}</span></div>
      <div className="flex items-center gap-2">{side('a', A)}<b className="text-[13px] font-black text-tx3">VS</b>{side('b', B)}</div>
      {x.status === 'open' && P && !lock && <div className="mt-2.5 flex flex-wrap items-center gap-1.5"><small className="mr-1 text-[11.5px] font-bold text-tx2">스코어도 맞혀 볼까요?</small>{scores.map(s => <button key={s} type="button" onClick={() => { setSc(s); dko.predictEs(x, P.w, s) }} className={cx('press h-7 rounded-[8px] px-2 text-[12px] font-black tabular-nums', P.s === s ? 'bg-acc text-white' : 'bg-fill text-tx2')}>{s}</button>)}</div>}
      {x.status === 'done' && P && (P.w === x.winner ? (got ? <p className="mt-2.5 text-center text-[12.5px] font-bold text-ok">적중 보상을 받았어요</p> : <Btn v="acc" size="md" className="mt-2.5 w-full !rounded-[12px]" onClick={() => dko.claimEs(x)}>적중! 보상 받기</Btn>) : <p className="mt-2.5 text-center text-[12.5px] font-bold text-tx3">아쉽게 빗나갔어요</p>)}
      {isAdmin && x.status === 'open' && lock && <div className="mt-3 flex items-center gap-2 border-t border-line pt-3"><small className="text-[12px] font-bold text-tx2">결과</small><input inputMode="numeric" value={ra} onChange={e => setRa(e.target.value.replace(/\D/g, ''))} className="h-9 w-12 rounded-[10px] bg-fill text-center font-black text-tx outline-none" /><b className="text-tx3">:</b><input inputMode="numeric" value={rb} onChange={e => setRb(e.target.value.replace(/\D/g, ''))} className="h-9 w-12 rounded-[10px] bg-fill text-center font-black text-tx outline-none" /><Btn v="acc" size="sm" className="ml-auto !h-9 !rounded-[10px]" disabled={ra === '' || rb === ''} onClick={() => dko.setResult(x, +ra, +rb)}>확정</Btn></div>}
    </div>
  )
}

function PickTeam() {
  const close = useMorphClose(), me: any = useStore(s => s.me)
  const [r, setR] = useState('asia')
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">응원 팀</b>
      <div className="no-bar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1">{ES_REG.map(([k, l]) => <button key={k} type="button" onClick={() => setR(k)} className={cx('press h-8 shrink-0 rounded-[9px] px-2.5 text-[12.5px] font-bold', r === k ? 'bg-acc text-white' : 'bg-fill text-tx2')}>{l}</button>)}</div>
      <div className="mt-3 grid grid-cols-3 gap-2">{OWCS_TEAMS.filter(t => r === 'wf' ? t.wf : t.r === r).map(t => (
        <button key={t.id} type="button" onClick={async () => { await dko.pickTeam(t.id); close() }} className={cx('press flex flex-col items-center gap-1.5 rounded-[14px] p-2.5 ring-1', me && me.team === t.id ? 'bg-accsoft ring-acc' : 'bg-fill ring-line')}><Logo t={t} s={40} /><small className="w-full truncate text-center text-[11px] font-bold text-tx">{t.n}</small></button>))}</div>
    </div>
  )
}
function AddMatch() {
  const close = useMorphClose()
  const [a, setA] = useState('zeta'), [b, setB] = useState('cr'), [stage, setStage] = useState('OWCS ASIA'), [bo, setBo] = useState('5'), [at, setAt] = useState('')
  const sel = (v: string, f: (x: string) => void) => <select value={v} onChange={e => f(e.target.value)} className="h-11 w-full rounded-[12px] bg-fill px-3 text-[14px] text-tx outline-none ring-1 ring-line">{OWCS_TEAMS.map(t => <option key={t.id} value={t.id}>{t.n}</option>)}</select>
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">경기 등록</b>
      <div className="mt-4 grid grid-cols-2 gap-2">{sel(a, setA)}{sel(b, setB)}</div>
      <input value={stage} onChange={e => setStage(e.target.value.slice(0, 30))} placeholder="스테이지" className="mt-2 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[14px] text-tx outline-none ring-1 ring-line" />
      <div className="mt-2"><Seg size="sm" value={bo} onChange={setBo} options={['3', '5', '7'].map(n => ({ value: n, label: 'BO' + n }))} /></div>
      <input type="datetime-local" value={at} onChange={e => setAt(e.target.value)} className="mt-2 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[14px] text-tx outline-none ring-1 ring-line" />
      <Btn v="acc" className="mt-5 w-full" disabled={a === b || !at} onClick={async () => { await dko.addMatch({ a, b, stage, bo: +bo, at: new Date(at).getTime() }); close() }}>등록</Btn>
    </div>
  )
}
