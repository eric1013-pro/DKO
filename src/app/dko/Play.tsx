// DKO 플레이: 같이 할 사람 찾기(파티) · 다가오는 내전 일정 · 팀 짜기 · e스포츠/예측/1대1(옮기는 중)
import { useMemo, useState, type CSSProperties } from 'react'
import { dko, useStore } from '@/lib/store'
import { POS, TIER } from '@/lib/dko'
import { Avatar, Btn, Seg, cx, vib } from '../kit'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Ic } from '../icons'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { PosTag, TierTag } from './common'

const MODES = ['경쟁전', '빠른 대전', '내전 연습', '아케이드']
const live = (p: any) => Date.now() - (p.createdAt || 0) < 6 * 3600000

export default function Play() {
  const parties = useStore(s => s.parties), events = useStore(s => s.events)
  const nav = useNav()
  const newM = useMorph(), teamM = useMorph()
  const P = parties.filter(live)
  const E = useMemo(() => events.filter(e => e.start && (e.end || e.start + 7200000) > Date.now()).sort((a, b) => a.start - b.start), [events])
  const next = E[0]
  return (
    <div>
      <Head title="플레이" />
      <div className="px-5">{next ? <NextEvent ev={next} /> : <div className="play-hero rise relative overflow-hidden rounded-hero p-5"><b className="relative block text-[19px] font-black text-white">오늘은 누구랑 할까요?</b><p className="relative mt-1 text-[13.5px] text-white/75">파티를 열면 크루에게 바로 보여요.</p></div>}</div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between px-5"><h2 className="text-[20px] font-extrabold text-tx">지금 모집 중 <small className="text-[14px] font-bold text-tx3">{P.length}</small></h2>
          <Btn v="acc" size="md" mref={newM.ref} className="act-btn !h-[38px] !rounded-[12px] !px-3.5 !text-[13.5px]" icon={<Ic n="plus" s={17} w={2.5} />} onClick={() => newM.open()}>파티 열기</Btn></div>
        <div className="flex flex-col gap-2.5 px-4">{P.length ? P.map((p, i) => <PartyCard key={p.id} p={p} i={i} />) : <p className="card rounded-card px-5 py-7 text-center text-[13.5px] text-tx2">지금 열린 파티가 없어요. 먼저 열어 보세요!</p>}</div>
      </section>

      {E.length > 1 && <section className="mt-8 px-5"><h2 className="mb-3 text-[20px] font-extrabold text-tx">다가오는 일정</h2><div className="flex flex-col gap-2">{E.slice(1, 6).map(e => <EventRow key={e.id} ev={e} />)}</div></section>}

      <section className="mt-8 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-tx">놀거리</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <Tool mref={teamM.ref} ic="users" c="#5BC0DE" t="팀 짜기" s="티어 · 포지션 맞춰 공평하게" onClick={() => teamM.open()} />
          <Tool ic="swords" c="#F2694B" t="1대1 진검승부" s="2주 기록 · 도전장" onClick={() => nav.push({ k: 'soon', t: '1대1 진검승부', ic: 'swords', d: '2주 단위 기록 · 전체 순위 · 도전장' })} />
          <Tool ic="trophy" c="#F4C04A" t="e스포츠" s="OWCS 규칙 밴픽 대회" onClick={() => nav.push({ k: 'soon', t: 'e스포츠', ic: 'trophy', d: 'OWCS 규칙 밴픽 대회 · 경기 일정' })} />
          <Tool ic="target" c="#A98BFF" t="경기 예측" s="맞히면 D-ot 보상" onClick={() => nav.push({ k: 'soon', t: '경기 예측', ic: 'target', d: '경기 결과를 맞히면 D-ot을 받아요' })} />
        </div>
      </section>
      <Morph m={newM} place="center" width={420} label="파티 열기"><NewParty /></Morph>
      <Morph m={teamM} place="center" width={440} label="팀 짜기"><TeamMaker /></Morph>
    </div>
  )
}

function Tool({ ic, c, t, s, onClick, mref }: { ic: string; c: string; t: string; s: string; onClick: () => void; mref?: any }) {
  return (
    <button ref={mref} type="button" onClick={() => { vib(5); onClick() }} className="tool-card rise press card relative overflow-hidden rounded-card p-3.5 text-left" style={{ '--tc': c } as CSSProperties}>
      <span className="grid size-10 place-items-center rounded-[13px]" style={{ background: 'color-mix(in oklab, ' + c + ' 18%, transparent)', color: c }}><Ic n={ic} s={21} fill /></span>
      <b className="mt-3 block text-[15px] font-extrabold text-tx">{t}</b><small className="block text-[12px] leading-snug text-tx2">{s}</small>
    </button>
  )
}

const when = (t: number) => { const d = new Date(t), now = new Date(); const day = d.toDateString() === now.toDateString() ? '오늘' : new Date(Date.now() + 86400000).toDateString() === d.toDateString() ? '내일' : (d.getMonth() + 1) + '/' + d.getDate(); const h = d.getHours(); return day + ' ' + (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + (d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : '시') }
const left = (t: number) => { const m = Math.round((t - Date.now()) / 60000); if (m <= 0) return 'LIVE'; if (m < 60) return m + '분 뒤'; const h = Math.floor(m / 60); return h < 24 ? h + '시간 뒤' : Math.floor(h / 24) + '일 뒤' }

function NextEvent({ ev }: { ev: any }) {
  const uid = useStore(s => s.uid)
  const A = ev.attendees || [], on = A.some((x: any) => x.uid === uid), max = ev.maxAttendees || 10, isLive = Date.now() >= ev.start
  return (
    <div className="play-hero rise relative overflow-hidden rounded-hero p-5">
      <span aria-hidden className="ph-glow" />
      <div className="relative flex items-center gap-2"><span className={cx('rounded-[8px] px-2 py-0.5 text-[11px] font-black', isLive ? 'bg-[#F0607E] text-white' : 'bg-white/18 text-white')}>{isLive ? '● LIVE' : left(ev.start)}</span><small className="text-[12px] font-bold text-white/70">{ev.type || '일정'} · {when(ev.start)}</small></div>
      <b className="relative mt-2 block text-[22px] font-black leading-tight tracking-[-0.02em] text-white">{ev.title}</b>
      <div className="relative mt-4 flex items-center gap-3">
        <span className="flex -space-x-2">{A.slice(0, 6).map((a: any) => <Avatar key={a.uid} uid={a.uid} m={{ id: a.uid, nick: a.nick }} size={30} ring />)}</span>
        <small className="flex-1 text-[12.5px] font-bold text-white/80">{A.length}/{max}명 참가</small>
        <Btn v={on ? 'glass' : 'white'} size="md" className={cx('!h-10 !rounded-[12px]', on && '!text-white')} onClick={() => dko.attend(ev, !on)}>{on ? '참가 취소' : '참가하기'}</Btn>
      </div>
      <div className="relative mt-3 h-1.5 overflow-hidden rounded-[3px] bg-white/15"><i className="block h-full rounded-[3px] bg-[#F4D6B0] transition-[width] duration-700" style={{ width: Math.min(100, A.length / max * 100) + '%' }} /></div>
    </div>
  )
}
function EventRow({ ev }: { ev: any }) {
  const uid = useStore(s => s.uid)
  const A = ev.attendees || [], on = A.some((x: any) => x.uid === uid)
  return (
    <div className="card flex items-center gap-3 rounded-btn p-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-accsoft text-acctx"><Ic n="calendar" s={20} /></span>
      <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{ev.title}</b><small className="text-[12px] text-tx2">{when(ev.start)} · {A.length}/{ev.maxAttendees || 10}명</small></span>
      <button type="button" onClick={() => dko.attend(ev, !on)} className={cx('press h-8 rounded-[10px] px-3 text-[12.5px] font-extrabold', on ? 'bg-fill text-tx2' : 'bg-accsoft text-acctx')}>{on ? '참가 중' : '참가'}</button>
    </div>
  )
}

function PartyCard({ p, i }: { p: any; i: number }) {
  const uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin)
  const L = p.participants || [], max = p.maxMembers || 5, inP = L.some((x: any) => x.uid === uid), host = p.uid === uid
  const need = Object.entries(p.roles || {}).filter(([, n]) => +(n as number) > 0) as [string, number][]
  return (
    <div className="party-card rise card rounded-card p-4" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2"><span className="rounded-[7px] bg-accsoft px-1.5 py-0.5 text-[11.5px] font-extrabold text-acctx">{p.mode || '경쟁전'}</span>{p.lo && <small className="text-[12px] font-bold text-tx2">{p.lo === p.hi || !p.hi ? p.lo : p.lo + ' ~ ' + p.hi}</small>}<span className="flex-1" /><small className="text-[12px] font-bold tabular-nums text-tx3">{L.length}/{max}</small></div>
      <b className="mt-2 block text-[16px] font-extrabold text-tx">{p.title || '같이 해요'}</b>
      <div className="mt-3 flex items-center gap-1.5">
        {Array.from({ length: max }).map((_, k) => { const a = L[k]; return a ? <span key={k} className="slot on" title={a.nick}><Avatar m={{ id: a.uid, nick: a.nick }} size={34} /></span> : <span key={k} className="slot grid size-[34px] place-items-center rounded-[11px] text-tx3"><Ic n="plus" s={14} /></span> })}
      </div>
      {need.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5">{need.map(([r, n]) => <span key={r} className="flex items-center gap-1 rounded-[8px] bg-fill px-2 py-1 text-[11.5px] font-bold text-tx2"><i className="size-1.5 rounded-[2px]" style={{ background: POS[r].c }} />{r} {n}명 구해요</span>)}</div>}
      <div className="mt-3 flex gap-2">
        {host || isAdmin ? <Btn v="fill" size="md" className="flex-1 !rounded-[12px]" onClick={() => dko.closeParty(p)}>파티 닫기</Btn> : null}
        {!host && <Btn v={inP ? 'fill' : 'acc'} size="md" className="flex-1 !rounded-[12px]" disabled={!inP && L.length >= max} onClick={() => dko.joinParty(p, !inP)}>{inP ? '나가기' : L.length >= max ? '가득 찼어요' : '참가하기'}</Btn>}
      </div>
    </div>
  )
}

function NewParty() {
  const close = useMorphClose(), me = useStore(s => s.me)
  const [title, setTitle] = useState(''), [mode, setMode] = useState('경쟁전'), [max, setMax] = useState(5)
  const [roles, setRoles] = useState<Record<string, number>>({ 탱커: 0, 딜러: 1, 힐러: 1 })
  const add = (r: string, d: number) => setRoles(o => ({ ...o, [r]: Math.max(0, Math.min(max - 1, (o[r] || 0) + d)) }))
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">파티 열기</b>
      <p className="mt-1 text-[13px] text-tx2">크루 모두에게 바로 보여요. 6시간 뒤 자동으로 내려가요.</p>
      <input value={title} onChange={e => setTitle(e.target.value.slice(0, 40))} placeholder="예: 다이아 경쟁전 같이 가요" className="mt-4 h-12 w-full rounded-btn bg-fill px-4 text-[15.5px] font-bold text-tx outline-none ring-1 ring-line focus:ring-2 focus:ring-acc" />
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">모드</p>
      <div className="flex flex-wrap gap-1.5">{MODES.map(m => <button key={m} type="button" onClick={() => { setMode(m); vib(4) }} className={cx('press h-9 rounded-[10px] px-3 text-[13px] font-bold ring-1', mode === m ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}>{m}</button>)}</div>
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">인원 {max}명</p>
      <Seg size="sm" value={String(max)} onChange={(v: string) => setMax(+v)} options={[2, 3, 4, 5, 6].map(n => ({ value: String(n), label: n + '명' }))} />
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">구하는 포지션</p>
      <div className="grid grid-cols-3 gap-2">{['탱커', '딜러', '힐러'].map(r => (
        <div key={r} className="flex flex-col items-center rounded-btn bg-fill py-2.5"><span className="flex items-center gap-1 text-[12.5px] font-bold" style={{ color: POS[r].c }}><Ic n={POS[r].ic} s={14} fill />{r}</span>
          <span className="mt-1.5 flex items-center gap-2"><button type="button" aria-label={r + ' 줄이기'} onClick={() => add(r, -1)} className="press grid size-7 place-items-center rounded-[8px] bg-bg/50 text-tx2"><Ic n="minus" s={14} /></button><b className="w-4 text-center text-[16px] font-black tabular-nums text-tx">{roles[r] || 0}</b><button type="button" aria-label={r + ' 늘리기'} onClick={() => add(r, 1)} className="press grid size-7 place-items-center rounded-[8px] bg-bg/50 text-tx2"><Ic n="plus" s={14} /></button></span></div>))}</div>
      <Btn v="acc" className="mt-5 w-full" disabled={!title.trim()} onClick={async () => { const id = await dko.openParty({ title, mode, maxMembers: max, roles, lo: me?.tier, hi: me?.tier }); if (id) close() }}>파티 열기</Btn>
    </div>
  )
}

/** 팀 짜기: 고른 크루를 티어 점수로 번갈아 나눠 두 팀 합이 비슷하게 (뱀 순서) */
function TeamMaker() {
  const members = useStore(s => s.members)
  const L = Object.values(members).filter(m => m.nick).slice(0, 40)
  const [pick, setPick] = useState<string[]>([])
  const [teams, setTeams] = useState<[any[], any[]] | null>(null)
  const sc = (m: any) => (TIER[m.tier || '골드'] || { s: 3 }).s * 10 + (6 - (m.div || 3))
  const make = () => {
    const P = pick.map(id => members[id]).filter(Boolean).sort((a, b) => sc(b) - sc(a))
    const A: any[] = [], B: any[] = []
    P.forEach((m, i) => ((i % 4 === 0 || i % 4 === 3) ? A : B).push(m))
    setTeams([A, B]); vib([8, 30, 12])
  }
  const sum = (T: any[]) => T.reduce((a, m) => a + sc(m), 0)
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">팀 짜기</b>
      <p className="mt-1 text-[13px] text-tx2">같이 할 크루를 고르면 티어를 맞춰 두 팀으로 나눠요.</p>
      {!teams ? <>
        <div className="no-bar mt-4 flex max-h-[260px] flex-wrap gap-1.5 overflow-y-auto">{L.map(m => { const on = pick.includes(m.id); return (
          <button key={m.id} type="button" onClick={() => { setPick(p => on ? p.filter(x => x !== m.id) : [...p, m.id]); vib(4) }} className={cx('press flex h-10 items-center gap-1.5 rounded-[11px] pl-1 pr-2.5 text-[13px] font-bold ring-1 transition-colors', on ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}><Avatar m={m} size={30} />{m.nick}<TierTag tier={m.tier} /></button>) })}</div>
        <Btn v="acc" className="mt-5 w-full" disabled={pick.length < 2} onClick={make}>{pick.length}명으로 팀 나누기</Btn>
      </> : <>
        <div className="mt-4 grid grid-cols-2 gap-2.5">{teams.map((T, k) => (
          <div key={k} className={cx('team-col rounded-btn p-3', k ? 'b' : 'a')}><b className="flex items-center justify-between text-[14px] font-black text-tx">{k ? 'B팀' : 'A팀'}<small className="text-[11.5px] font-bold text-tx2">합 {sum(T)}</small></b>
            <div className="mt-2 flex flex-col gap-1.5">{T.map((m, i) => <span key={m.id} className="swap-in flex items-center gap-1.5 text-[13px] font-bold text-tx" style={{ animationDelay: i * 60 + 'ms' }}><Avatar m={m} size={24} /><span className="min-w-0 flex-1 truncate">{m.nick}</span><PosTag pos={m.pos} /></span>)}</div></div>))}</div>
        <div className="mt-4 grid grid-cols-2 gap-2"><Btn v="fill" onClick={() => setTeams(null)}>다시 고르기</Btn><Btn v="acc" onClick={make}>섞기</Btn></div>
      </>}
    </div>
  )
}
