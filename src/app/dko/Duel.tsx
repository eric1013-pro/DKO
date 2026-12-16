// 1대1 진검승부: 2주 시즌 순위(엘로) · 도전장 · 결과 등록 · 상대 확인 · 승부 예측
import { useMemo, useRef, useState } from 'react'
import { dko, useStore } from '@/lib/store'
import { DUEL_RULES, duelPeriod, duelStandings, periodLabel, PRED_BP } from '@/lib/play'
import { HEROES, MAPS } from '@/lib/dko'
import { Avatar, Btn, Seg, cx, vib } from '../kit'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Ic } from '../icons'
import PageHead from '../pages/PageHead'
import { PosTag } from './common'

export default function DuelPage() {
  const duels = useStore(s => s.duels), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin)
  const sc = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(duelPeriod(Date.now()))
  const [v, setV] = useState<'rank' | 'mine' | 'all'>('rank')
  const chM = useMorph(), recM = useMorph()
  const S = useMemo(() => duelStandings(duels, p), [duels, p])
  const mine = duels.filter(d => (d.a === uid || d.b === uid) && !['cancel', 'declined'].includes(d.status))
  const todo = mine.filter(d => (d.type === 'ch' && d.status === 'open' && d.b === uid) || (d.status === 'pending' && d.by !== uid) || (d.type === 'ch' && d.status === 'accepted' && d.sa == null))
  const live = duels.filter(d => d.type === 'ch' && (d.status === 'open' || d.status === 'accepted') && d.sa == null)
  const cur = duelPeriod(Date.now())
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="1대1 진검승부" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="duel-hero relative overflow-hidden rounded-hero p-5"><span aria-hidden className="ph-glow" />
          <small className="relative text-[11.5px] font-black tracking-[0.14em] text-white/70">2주 시즌 · {periodLabel(cur)}</small>
          <b className="relative mt-1 block text-[24px] font-black leading-tight text-white">누가 진짜 1대1 장인일까요</b>
          <p className="relative mt-1 text-[12.5px] text-white/70">오버워치 1대1 방에서 겨루고 결과를 등록해요. 상대가 확인하면 순위에 들어가요.</p>
          <div className="relative mt-4 flex gap-2"><Btn v="white" size="md" mref={chM.ref} className="flex-1 !rounded-[12px]" icon={<Ic n="swords" s={16} />} onClick={() => chM.open()}>도전장 보내기</Btn><Btn v="glass" size="md" mref={recM.ref} className="flex-1 !rounded-[12px] !text-white" onClick={() => recM.open()}>결과 등록</Btn></div>
        </div>

        {todo.length > 0 && <section className="mt-5"><h2 className="mb-2 text-[16px] font-extrabold text-tx">나에게 온 것 <small className="text-acctx">{todo.length}</small></h2><div className="flex flex-col gap-2">{todo.map(d => <TodoRow key={d.id} d={d} />)}</div></section>}

        <div className="mt-6"><Seg value={v} onChange={setV} options={[{ value: 'rank', label: <><Ic n="trophy" s={14} />순위</> }, { value: 'mine', label: '내 경기' }, { value: 'all', label: <><Ic n="target" s={14} />예측</>, n: live.length || undefined }]} /></div>
        <div key={v} className="swap-in mt-3">
          {v === 'rank' ? <>
            <div className="mb-3 flex items-center justify-between"><button type="button" aria-label="이전 시즌" onClick={() => setP(p - 1)} className="press grid size-9 place-items-center rounded-[11px] bg-fill text-tx2"><Ic n="chevL" s={17} /></button><b className="text-[14px] font-extrabold text-tx">{periodLabel(p)}{p === cur ? ' · 진행 중' : ''}</b><button type="button" aria-label="다음 시즌" disabled={p >= cur} onClick={() => setP(p + 1)} className="press grid size-9 place-items-center rounded-[11px] bg-fill text-tx2 disabled:opacity-30"><Ic n="chevR" s={17} /></button></div>
            {S.length ? <div className="card overflow-hidden rounded-card">{S.map((x, i) => (
              <div key={x.uid} className={cx('flex items-center gap-3 border-b border-line px-3.5 py-3 last:border-0', x.uid === uid && 'bg-accsoft')}>
                <b className={cx('w-6 text-center text-[16px] font-black tabular-nums', i < 3 ? 'text-acctx' : 'text-tx3')}>{i + 1}</b>
                <Avatar uid={x.uid} m={{ id: x.uid, nick: x.nick }} size={34} />
                <span className="min-w-0 flex-1"><b className="flex items-center gap-1.5 truncate text-[14.5px] font-bold text-tx">{x.nick}<PosTag pos={x.pos} /></b><small className="text-[12px] text-tx2">{x.w}승 {x.l}패{x.d ? ' ' + x.d + '무' : ''}{x.streak >= 3 ? ' · 🔥' + x.streak + '연승' : ''}</small></span>
                <b className="text-[16px] font-black tabular-nums text-tx">{x.r}</b>
              </div>))}</div> : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">이번 시즌 확정된 경기가 아직 없어요.</p>}
          </> : v === 'mine' ? <div className="flex flex-col gap-2">{mine.length ? mine.slice(0, 30).map(d => <DuelRow key={d.id} d={d} />) : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">아직 경기가 없어요.</p>}</div>
            : <div className="flex flex-col gap-2">{live.length ? live.map(d => <PredRow key={d.id} d={d} />) : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">예측할 경기가 없어요. 도전장이 오가면 여기에 떠요.</p>}
              <p className="mt-1 text-center text-[12px] text-tx3">예측하면 +{PRED_BP[0]} BP, 맞히면 +{PRED_BP[1]} BP</p></div>}
        </div>
        {isAdmin && duels.some(d => d.status === 'disputed') && <p className="mt-4 rounded-[12px] bg-[#F0607E]/12 px-3 py-2.5 text-[12.5px] font-bold text-[#F0607E]">이의가 있는 경기가 {duels.filter(d => d.status === 'disputed').length}개 있어요 (내 경기 탭에서 확인)</p>}
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
      <Morph m={chM} place="center" width={420} label="도전장"><Challenge /></Morph>
      <Morph m={recM} place="center" width={420} label="결과 등록"><Record /></Morph>
    </div>
  )
}

const stLabel: Record<string, [string, string]> = { open: ['수락 대기', 'text-[#F5C04A]'], accepted: ['경기 전', 'text-acctx'], pending: ['확인 대기', 'text-[#F5C04A]'], done: ['확정', 'text-ok'], disputed: ['이의 있음', 'text-bad'] }
function DuelRow({ d }: { d: any }) {
  const uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin)
  const me = d.a === uid, St = stLabel[d.status] || ['', '']
  const res = d.sa != null ? (d.win === 'draw' ? '무' : d.win === uid ? '승' : '패') : null
  return (
    <div className="card flex items-center gap-3 rounded-btn p-3">
      <span className={cx('grid size-10 shrink-0 place-items-center rounded-[12px] text-[15px] font-black', res === '승' ? 'bg-ok/15 text-ok' : res === '패' ? 'bg-bad/12 text-bad' : 'bg-fill text-tx2')}>{res || <Ic n="swords" s={18} />}</span>
      <span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-bold text-tx">{d.aNick} vs {d.bNick}</b><small className="text-[12px] text-tx2">{d.rule || '1대1'}{d.sa != null ? ' · ' + (me ? d.sa + ' : ' + d.sb : d.sb + ' : ' + d.sa) : ''}{d.map ? ' · ' + d.map : ''}</small></span>
      <small className={cx('text-[11.5px] font-black', St[1])}>{St[0]}</small>
      {(d.status === 'open' || d.status === 'accepted') && (me || isAdmin) && <button type="button" onClick={() => dko.cancelDuel(d)} className="press text-[12px] font-bold text-tx3">취소</button>}
      {d.status === 'disputed' && isAdmin && <span className="flex gap-1"><button type="button" onClick={() => dko.confirm(d, true)} className="press rounded-[8px] bg-ok/15 px-2 py-1 text-[11.5px] font-black text-ok">확정</button></span>}
    </div>
  )
}
function TodoRow({ d }: { d: any }) {
  const uid = useStore(s => s.uid)
  const recM = useMorph()
  const kind = d.type === 'ch' && d.status === 'open' ? 'ch' : d.status === 'pending' ? 'conf' : 'rec'
  return (
    <div className="todo-row rise flex items-center gap-3 rounded-btn p-3">
      <Avatar uid={d.a === uid ? d.b : d.a} m={{ id: d.a === uid ? d.b : d.a, nick: d.a === uid ? d.bNick : d.aNick }} size={38} />
      <span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-extrabold text-tx">{kind === 'ch' ? d.aNick + ' 님의 도전장' : kind === 'conf' ? '결과 확인: ' + (d.a === uid ? d.sa + ' : ' + d.sb : d.sb + ' : ' + d.sa) : (d.a === uid ? d.bNick : d.aNick) + ' 님과 경기'}</b><small className="truncate text-[12px] text-tx2">{d.rule}{d.msg ? ' · “' + d.msg + '”' : ''}</small></span>
      {kind === 'ch' ? <span className="flex gap-1.5"><Btn v="fill" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.respond(d, false)}>거절</Btn><Btn v="acc" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.respond(d, true)}>수락</Btn></span>
        : kind === 'conf' ? <span className="flex gap-1.5"><Btn v="fill" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.confirm(d, false)}>이의</Btn><Btn v="acc" size="sm" className="!h-9 !rounded-[10px]" onClick={() => dko.confirm(d, true)}>맞아요</Btn></span>
          : <Btn v="acc" size="sm" mref={recM.ref} className="!h-9 !rounded-[10px]" onClick={() => recM.open()}>결과</Btn>}
      <Morph m={recM} place="center" width={420} label="결과 등록"><Record d={d} /></Morph>
    </div>
  )
}
function PredRow({ d }: { d: any }) {
  const uid = useStore(s => s.uid)
  const my = (d.preds || {})[uid || ''], n = Object.values(d.preds || {}), na = n.filter(x => x === 'a').length, nb = n.length - na
  const self = d.a === uid || d.b === uid
  const side = (k: 'a' | 'b', nick: string, cnt: number) => (
    <button type="button" disabled={!!my || self} onClick={() => dko.predictDuel(d, k)} className={cx('press flex flex-1 flex-col items-center gap-1 rounded-[14px] p-3 ring-1 transition-colors', my === k ? 'bg-accsoft ring-acc' : 'bg-fill ring-line', (my || self) && my !== k && 'opacity-60')}>
      <Avatar uid={k === 'a' ? d.a : d.b} m={{ id: k === 'a' ? d.a : d.b, nick }} size={36} /><b className="max-w-full truncate text-[13px] font-extrabold text-tx">{nick}</b><small className="text-[11px] font-bold text-tx3">{n.length ? Math.round(cnt / n.length * 100) : 0}%</small>
    </button>)
  return (
    <div className="card rounded-card p-3.5">
      <small className="mb-2 block text-center text-[11.5px] font-bold text-tx3">{d.rule}{d.at ? ' · ' + new Date(d.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}{self ? ' · 내 경기' : ''}</small>
      <div className="flex items-center gap-2">{side('a', d.aNick, na)}<b className="text-[13px] font-black text-tx3">VS</b>{side('b', d.bNick, nb)}</div>
    </div>
  )
}

function Challenge() {
  const close = useMorphClose(), members = useStore(s => s.members), uid = useStore(s => s.uid)
  const [to, setTo] = useState<any>(null), [rule, setRule] = useState(DUEL_RULES[0]), [msg, setMsg] = useState('')
  const L = Object.values(members).filter(m => m.id !== uid && m.nick)
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">도전장 보내기</b>
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">상대</p>
      <div className="no-bar flex max-h-[170px] flex-wrap gap-1.5 overflow-y-auto">{L.map(m => <button key={m.id} type="button" onClick={() => { setTo(m); vib(4) }} className={cx('press flex h-10 items-center gap-1.5 rounded-[11px] pl-1 pr-2.5 text-[13px] font-bold ring-1', to && to.id === m.id ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}><Avatar m={m} size={30} />{m.nick}</button>)}</div>
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">규칙</p>
      <Seg size="sm" value={rule} onChange={setRule} options={DUEL_RULES.map(r => ({ value: r, label: r.replace('50점 데스매치', '50점 DM') }))} />
      <input value={msg} onChange={e => setMsg(e.target.value.slice(0, 40))} placeholder="한마디 (선택)" className="mt-3 h-11 w-full rounded-[12px] bg-fill px-3.5 text-[14.5px] text-tx outline-none ring-1 ring-line focus:ring-acc" />
      <Btn v="acc" className="mt-5 w-full" disabled={!to} onClick={async () => { if (await dko.challenge(to, { rule, msg })) close() }}>{to ? to.nick + ' 님에게 도전' : '상대를 골라 주세요'}</Btn>
    </div>
  )
}
function Record({ d }: { d?: any }) {
  const close = useMorphClose(), members = useStore(s => s.members), uid = useStore(s => s.uid)
  const [to, setTo] = useState<any>(null), [my, setMy] = useState(''), [op, setOp] = useState(''), [map, setMap] = useState(''), [hero, setHero] = useState(''), [ohero, setOhero] = useState('')
  const L = Object.values(members).filter(m => m.id !== uid && m.nick)
  const ready = (d || to) && my !== '' && op !== ''
  const opNick = d ? (d.a === uid ? d.bNick : d.aNick) : to && to.nick
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">결과 등록</b>
      <p className="mt-1 text-[12.5px] text-tx2">상대가 확인하면 순위에 들어가요.</p>
      {!d && <><p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">상대</p><div className="no-bar flex max-h-[130px] flex-wrap gap-1.5 overflow-y-auto">{L.map(m => <button key={m.id} type="button" onClick={() => setTo(m)} className={cx('press flex h-9 items-center gap-1.5 rounded-[10px] pl-1 pr-2.5 text-[12.5px] font-bold ring-1', to && to.id === m.id ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}><Avatar m={m} size={26} />{m.nick}</button>)}</div></>}
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <label className="flex flex-col items-center rounded-[14px] bg-fill p-2.5"><small className="text-[11.5px] font-bold text-tx2">나</small><input inputMode="numeric" value={my} onChange={e => setMy(e.target.value.replace(/\D/g, '').slice(0, 3))} className="w-full bg-transparent text-center text-[28px] font-black tabular-nums text-tx outline-none" placeholder="0" /></label>
        <b className="text-tx3">:</b>
        <label className="flex flex-col items-center rounded-[14px] bg-fill p-2.5"><small className="max-w-full truncate text-[11.5px] font-bold text-tx2">{opNick || '상대'}</small><input inputMode="numeric" value={op} onChange={e => setOp(e.target.value.replace(/\D/g, '').slice(0, 3))} className="w-full bg-transparent text-center text-[28px] font-black tabular-nums text-tx outline-none" placeholder="0" /></label>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <select value={hero} onChange={e => setHero(e.target.value)} className="h-11 rounded-[12px] bg-fill px-3 text-[13.5px] text-tx outline-none ring-1 ring-line"><option value="">내 영웅</option>{HEROES.map(h => <option key={h}>{h}</option>)}</select>
        <select value={ohero} onChange={e => setOhero(e.target.value)} className="h-11 rounded-[12px] bg-fill px-3 text-[13.5px] text-tx outline-none ring-1 ring-line"><option value="">상대 영웅</option>{HEROES.map(h => <option key={h}>{h}</option>)}</select>
      </div>
      <select value={map} onChange={e => setMap(e.target.value)} className="mt-2 h-11 w-full rounded-[12px] bg-fill px-3 text-[13.5px] text-tx outline-none ring-1 ring-line"><option value="">맵 (선택)</option>{MAPS.map(h => <option key={h}>{h}</option>)}</select>
      <Btn v="acc" className="mt-5 w-full" disabled={!ready} onClick={async () => { if (await dko.record({ my: +my, op: +op, map, myHero: hero, opHero: ohero, to, rule: d ? d.rule : '' }, d)) close() }}>등록하기</Btn>
    </div>
  )
}
