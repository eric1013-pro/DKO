// DKO 채팅: 메인 채팅 + 내가 들어간 방. 예전 DKO와 같은 messages 문서를 그대로 읽고 써요.
//  - 같은 사람이 5분 안에 이어 보낸 말은 한 덩어리로 묶고, 날짜가 바뀌면 구분선을 넣어요
//  - 말풍선을 누르면 그 자리에서 메뉴가 자라나와요: 반응 6개 · 답장 · 복사 · (내 것 · 운영진) 지우기
//  - 맨 아래에 있으면 새 말이 오면 따라 내려가고, 위를 보고 있으면 '새 메시지' 칩만 떠요
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { dko, toast, useStore } from '@/lib/store'
import { POS, REACTS, TIER, dayLabel, dayStart, hhmm, isOnline, type Msg, type Room } from '@/lib/dko'
import { Avatar, Btn, IBtn, Img, cx, vib } from '../kit'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Ic } from '../icons'
import { usePageBack } from '../nav'
import Head from '../shared/Head'
import { ShareCard } from './common'

export default function Chat() {
  const msgs = useStore(s => s.msgs), rooms = useStore(s => s.rooms), uid = useStore(s => s.uid), members = useStore(s => s.members)
  const [room, setRoom] = useState<string>(() => sessionStorage.getItem('dko-room') || 'all')
  useEffect(() => { try { sessionStorage.setItem('dko-room', room) } catch { } }, [room])
  const mine = rooms.filter(r => (r.members || []).includes(uid || ''))
  const online = Object.values(members).filter(m => isOnline(m as any)).length
  const R = room === 'all' ? null : mine.find(r => 'rm:' + r.id === room)
  return (
    <div className="flex h-full flex-col">
      <Head title="채팅" sub={online ? <span className="text-ok">● {online}명 접속 중</span> : undefined} />
      <RoomChips room={room} setRoom={setRoom} rooms={mine} />
      <MegaBar msgs={msgs} />
      <Thread key={room} room={R ? room : 'all'} all={msgs} name={R ? R.name : 'DKO 메인 채팅'} />
    </div>
  )
}

/** 확성기: 60초 동안 채팅 맨 위에 걸려요 */
function MegaBar({ msgs }: { msgs: Msg[] }) {
  const [, tick] = useState(0)
  const act = [...msgs].reverse().find(m => (m as any).mega && (m as any).megaUntil > Date.now())
  useEffect(() => { if (!act) return; const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t) }, [act && act.id])
  if (!act) return null
  const left = Math.max(0, Math.ceil(((act as any).megaUntil - Date.now()) / 1000))
  return (
    <div className="swap-in mx-4 mb-2 flex shrink-0 items-center gap-2.5 overflow-hidden rounded-btn px-3 py-2.5 text-white mega-bar">
      <Ic n="megaphone" s={18} fill className="shrink-0" />
      <span className="min-w-0 flex-1"><b className="block text-[11px] font-black opacity-80">{act.nick} 님의 확성기</b><span className="block truncate text-[14.5px] font-extrabold">{act.text}</span></span>
      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-black/20 text-[13px] font-black tabular-nums">{left}</span>
    </div>
  )
}

/** 방 고르기: 메인 + 내 방 + 새 방 (유리 렌즈 없이 가벼운 칩: 대화가 주인공이라) */
function RoomChips({ room, setRoom, rooms }: { room: string; setRoom: (r: string) => void; rooms: Room[] }) {
  const newM = useMorph()
  const L = [{ id: 'all', name: '메인', ic: 'flame' }, ...rooms.map(r => ({ id: 'rm:' + r.id, name: r.name, ic: 'chat' }))]
  return (
    <div className="no-bar -mt-1 flex shrink-0 gap-2 overflow-x-auto overflow-y-hidden px-5 pb-2.5">
      {L.map(r => {
        const on = r.id === room
        return (
          <button key={r.id} type="button" onClick={() => { if (!on) { setRoom(r.id); vib(5) } }} className={cx('room-chip press flex h-9 shrink-0 items-center gap-1.5 rounded-ctl px-3 text-[13.5px] font-bold transition-colors duration-300', on ? 'on text-[var(--c-lenstx)]' : 'text-tx2')}>
            <Ic n={r.ic} s={15} fill={on} />{r.name}
          </button>
        )
      })}
      <button ref={newM.ref} type="button" aria-label="새 방 만들기" onClick={() => newM.open()} className="room-chip press grid size-9 shrink-0 place-items-center rounded-ctl text-tx2"><Ic n="plus" s={17} w={2.4} /></button>
      <Morph m={newM} place="center" width={400} label="새 방 만들기"><NewRoom onMade={id => setRoom('rm:' + id)} /></Morph>
    </div>
  )
}

function NewRoom({ onMade }: { onMade: (id: string) => void }) {
  const close = useMorphClose()
  const members = useStore(s => s.members), uid = useStore(s => s.uid)
  const [name, setName] = useState(''), [desc, setDesc] = useState(''), [pick, setPick] = useState<string[]>([])
  const L = Object.values(members).filter(m => m.id !== uid && m.nick).slice(0, 60)
  return (
    <div>
      <b className="block text-[19px] font-black text-tx">새 방 만들기</b>
      <p className="mt-1 text-[13px] text-tx2">초대한 크루만 보는 방이에요. 내전 조율 · 스터디에 좋아요.</p>
      <input value={name} onChange={e => setName(e.target.value.slice(0, 24))} placeholder="방 이름" className="mt-4 h-12 w-full rounded-btn bg-fill px-4 text-[16px] font-bold text-tx outline-none ring-1 ring-line focus:ring-2 focus:ring-acc" />
      <input value={desc} onChange={e => setDesc(e.target.value.slice(0, 80))} placeholder="한 줄 소개 (선택)" className="mt-2 h-11 w-full rounded-btn bg-fill px-4 text-[14.5px] text-tx outline-none ring-1 ring-line focus:ring-2 focus:ring-acc" />
      <p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">초대할 크루 {pick.length ? pick.length + '명' : ''}</p>
      <div className="no-bar flex max-h-[180px] flex-wrap gap-1.5 overflow-y-auto">
        {L.map(m => { const on = pick.includes(m.id); return (
          <button key={m.id} type="button" onClick={() => { setPick(p => on ? p.filter(x => x !== m.id) : [...p, m.id]); vib(4) }} className={cx('press flex h-9 items-center gap-1.5 rounded-ctl pl-1 pr-2.5 text-[13px] font-bold ring-1 transition-colors', on ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}>
            <Avatar m={m} size={26} />{m.nick}{on && <Ic n="check" s={13} w={3} />}
          </button>) })}
      </div>
      <Btn v="acc" className="mt-5 w-full" disabled={!name.trim()} onClick={async () => { const id = await dko.createRoom(name, desc, pick); if (id) { close(); onMade(id); toast('"' + name.trim() + '" 방을 만들었어요', 'ok') } }}>방 만들기</Btn>
    </div>
  )
}

/** 대화 줄기 + 입력창 */
function Thread({ room, all, name }: { room: string; all: Msg[]; name: string }) {
  const uid = useStore(s => s.uid)
  const sc = useRef<HTMLDivElement>(null)
  const [older, setOlder] = useState<Msg[]>([])
  const [reply, setReply] = useState<Msg | null>(null)
  const [atEnd, setAtEnd] = useState(true), [fresh, setFresh] = useState(0)
  useEffect(() => { if (room !== 'all') dko.roomMsgs(room).then(setOlder) }, [room])
  const L = useMemo(() => {
    const m = new Map<string, Msg>(); for (const x of older) m.set(x.id, x); for (const x of all) if (x.room === room || (room === 'all' && !x.room)) m.set(x.id, x)
    return [...m.values()].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).slice(-400)
  }, [all, older, room])
  const last = L[L.length - 1]
  // 처음엔 맨 아래, 새 말: 맨 아래 근처면 따라 내려가요
  useLayoutEffect(() => { const el = sc.current; if (el) el.scrollTop = el.scrollHeight }, [])
  const prevLast = useRef(last && last.id)
  useEffect(() => {
    const el = sc.current; if (!el || !last || last.id === prevLast.current) return
    prevLast.current = last.id
    if (atEnd || last.uid === uid) requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }))
    else setFresh(n => n + 1)
  }, [last && last.id])
  const onScroll = () => { const el = sc.current; if (!el) return; const e = el.scrollHeight - el.scrollTop - el.clientHeight < 80; if (e !== atEnd) setAtEnd(e); if (e && fresh) setFresh(0) }
  const toEnd = () => { const el = sc.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); setFresh(0) }
  return (
    <>
      <div ref={sc} onScroll={onScroll} className="chat-sc no-bar relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-[calc(var(--sab)+150px)] pt-1">
        {L.length ? <Lines L={L} onReply={setReply} /> : <EmptyRoom name={name} />}
      </div>
      {fresh > 0 && <button type="button" onClick={toEnd} className="new-pill swap-in absolute inset-x-0 mx-auto flex h-9 w-max items-center gap-1.5 rounded-ctl px-3.5 text-[13px] font-extrabold text-white" style={{ bottom: 'calc(var(--sab) + 152px)' }}><Ic n="arrowDown" s={14} w={2.6} />새 메시지 {fresh}</button>}
      <Composer room={room} reply={reply} clearReply={() => setReply(null)} name={name} />
    </>
  )
}

function EmptyRoom({ name }: { name: string }) {
  return <div className="flex h-full flex-col items-center justify-center pb-10 text-center"><span className="grid size-16 place-items-center rounded-[20px] bg-accsoft text-acctx"><Ic n="chat" s={30} /></span><b className="mt-3 text-[16px] text-tx">{name}</b><p className="mt-1 text-[13px] text-tx2">첫 마디를 남겨 보세요.</p></div>
}

/** 묶음 · 날짜 줄 */
function Lines({ L, onReply }: { L: Msg[]; onReply: (m: Msg) => void }) {
  const uid = useStore(s => s.uid)
  const out: ReactNode[] = []
  let prev: Msg | null = null
  L.forEach((m, i) => {
    if (!prev || dayStart(prev.createdAt) !== dayStart(m.createdAt)) out.push(<div key={'d' + m.id} className="my-4 flex items-center justify-center"><span className="day-pill rounded-ctl px-3 py-1 text-[11.5px] font-bold text-tx2">{dayLabel(m.createdAt)}</span></div>)
    const next = L[i + 1]
    const head = !prev || prev.uid !== m.uid || !!prev.sys || m.createdAt - prev.createdAt > 5 * 60000 || dayStart(prev.createdAt) !== dayStart(m.createdAt)
    const tail = !next || next.uid !== m.uid || !!next.sys || next.createdAt - m.createdAt > 5 * 60000
    out.push(m.sys ? <SysLine key={m.id} m={m} /> : <Line key={m.id} m={m} mine={m.uid === uid} head={head} tail={tail} onReply={onReply} />)
    prev = m
  })
  return <>{out}</>
}

const SYS_IC: Record<string, string> = { mvp: 'crown', update: 'rocket', bg: 'sparkle', join: 'user', duel: 'swords', party: 'users' }
function SysLine({ m }: { m: Msg }) {
  return (
    <div className="msg-in my-2.5 flex justify-center px-6">
      <span className="sys-pill flex max-w-full items-start gap-2 rounded-btn px-3.5 py-2 text-left">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-accsoft text-acctx"><Ic n={SYS_IC[m.sys!] || 'bell'} s={14} fill /></span>
        <span className="min-w-0"><b className="block text-[13px] font-extrabold text-tx">{m.text}</b>{m.body && <small className="block text-[11.5px] text-tx2">{m.body}</small>}</span>
      </span>
    </div>
  )
}

function Line({ m, mine, head, tail, onReply }: { m: Msg; mine: boolean; head: boolean; tail: boolean; onReply: (m: Msg) => void }) {
  const members = useStore(s => s.members)
  const menu = useMorph()
  const P = POS[m.pos || '올라운더'] || POS['올라운더'], T = TIER[m.tier || '']
  const groups = Object.entries(m.reacts || {}).reduce((g, [u, e]) => { if (e) (g[e] = g[e] || []).push(u); return g }, {} as Record<string, string[]>)
  const uid = useStore(s => s.uid)
  return (
    <div className={cx('msg-in flex gap-2', mine ? 'flex-row-reverse' : '', head ? 'mt-3' : 'mt-[3px]')}>
      {!mine && <span className="w-9 shrink-0">{head && <Avatar m={members[m.uid] || { id: m.uid, nick: m.nick }} size={36} />}</span>}
      <div className={cx('flex min-w-0 max-w-[78%] flex-col', mine ? 'items-end' : 'items-start')}>
        {head && !mine && <span className="mb-1 flex items-center gap-1.5 pl-0.5"><b className="text-[12.5px] font-extrabold text-tx">{m.nick || '크루원'}</b>
          <span className="pos-tag" style={{ '--pc': P.c } as CSSProperties}>{P.short}</span>{T && <i className="block size-1.5 rounded-[2px]" style={{ background: T.c }} title={m.tier} />}{m.admin && <span className="text-[10.5px] font-black text-acctx">운영</span>}</span>}
        {m.replyTo && !m.deleted && <span className={cx('reply-q mb-1 max-w-full truncate rounded-ctl px-2.5 py-1 text-[11.5px] text-tx2', mine && 'self-end')}><b className="font-bold">{m.replyTo.nick}</b> · {m.replyTo.text}</span>}
        <div className={cx('flex items-end gap-1.5', mine && 'flex-row-reverse')}>
          <button ref={menu.ref} type="button" onClick={() => { vib(5); menu.open() }} className={cx('bubble press-soft text-left', mine ? 'me' : 'them', head && 'head', tail && 'tail', m.img && !m.text?.replace('[사진]', '') && 'pic')}>
            {m.deleted ? <i className="text-[13.5px] text-tx3">지운 메시지예요</i> : <>
              {m.img && <Img src={m.img} className="bub-img block max-h-[300px] w-full object-cover" style={m.w && m.h ? { aspectRatio: m.w + '/' + m.h } : undefined} />}
              {m.sticker && <span className="block text-[13px] text-tx2">{m.text}</span>}
              {m.text && m.text !== '[사진]' && !m.sticker && <span className="block whitespace-pre-wrap break-words text-[15px] leading-[1.45]">{m.text}</span>}
              {m.shr && <span className="mt-1.5 block"><ShareCard s={m.shr} small /></span>}
            </>}
          </button>
          {tail && <small className="mb-0.5 shrink-0 text-[10.5px] tabular-nums text-tx3">{hhmm(m.createdAt)}</small>}
        </div>
        {Object.keys(groups).length > 0 && <span className={cx('mt-1 flex flex-wrap gap-1', mine && 'justify-end')}>{Object.entries(groups).map(([e, us]) => (
          <button key={e} type="button" onClick={() => dko.react(m, e)} className={cx('rx-chip press flex h-6 items-center gap-1 rounded-[8px] px-1.5 text-[12px] font-bold', us.includes(uid || '') ? 'on text-acctx' : 'text-tx2')}><span className="text-[13px] leading-none">{e}</span>{us.length}</button>))}</span>}
      </div>
      <Morph m={menu} place="anchor" width={260} label="메시지 메뉴"><MsgMenu m={m} mine={mine} onReply={() => onReply(m)} /></Morph>
    </div>
  )
}

function MsgMenu({ m, mine, onReply }: { m: Msg; mine: boolean; onReply: () => void }) {
  const close = useMorphClose(), isAdmin = useStore(s => s.isAdmin), uid = useStore(s => s.uid)
  const my = (m.reacts || {})[uid || '']
  const act = (f: () => void) => () => { close(); setTimeout(f, 120) }
  return (
    <div>
      <div className="grid grid-cols-6 gap-1 pb-2">{REACTS.map((e, i) => (
        <button key={e} type="button" onClick={act(() => dko.react(m, e))} className={cx('mi-row press grid h-10 place-items-center rounded-[11px] text-[20px]', my === e ? 'bg-accsoft' : 'hover:bg-fill')} style={{ '--d': i * 25 + 'ms' } as CSSProperties}>{e}</button>))}</div>
      <i className="mi-row mx-1 mb-1 block h-px bg-line" />
      {!m.deleted && <Row ic="reply" t="답장" onClick={act(onReply)} />}
      {!m.deleted && m.text && <Row ic="copy" t="복사" onClick={act(() => navigator.clipboard?.writeText(m.text || '').then(() => toast('복사했어요', 'ok')))} />}
      {(mine || isAdmin) && !m.deleted && <Row ic="trash" t="지우기" bad onClick={act(() => dko.unsend(m))} />}
    </div>
  )
}
function Row({ ic, t, onClick, bad }: { ic: string; t: string; onClick: () => void; bad?: boolean }) {
  return <button type="button" onClick={onClick} className={cx('mi-row press flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[15px] font-semibold hover:bg-fill', bad ? 'text-bad' : 'text-tx')}><Ic n={ic} s={18} />{t}</button>
}

/** 입력창: 탭 바 바로 위에 떠 있는 유리 막대 */
function Composer({ room, reply, clearReply, name }: { room: string; reply: Msg | null; clearReply: () => void; name: string }) {
  const [t, setT] = useState(''), [mega, setMega] = useState(false)
  const nMega = useStore(s => +((s.me as any)?.mega || 0))
  const ta = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (reply) ta.current?.focus() }, [reply])
  const send = async () => {
    const v = t.trim(); if (!v) return
    setT(''); vib(6)
    if (mega) { const ok = await dko.useMega(v); if (!ok) setT(v); else setMega(false); return }
    const ok = await dko.send(room, v, reply ? { replyTo: { id: reply.id, nick: reply.nick, text: (reply.text || '').slice(0, 60) } } : {})
    if (!ok) setT(v); else clearReply()
  }
  return (
    <div className="composer pointer-events-none absolute inset-x-0 z-20 px-3" style={{ bottom: 'calc(var(--sab) + 82px)' }}>
      <div className="pointer-events-auto mx-auto max-w-[480px]">
        {reply && <div className="swap-in mb-1.5 flex items-center gap-2 rounded-btn bg-[var(--c-sheet)] px-3 py-2 text-[12.5px] text-tx2 backdrop-blur-xl"><Ic n="reply" s={14} className="text-acctx" /><span className="min-w-0 flex-1 truncate"><b className="text-tx">{reply.nick}</b>에게 답장 · {reply.text}</span><button type="button" aria-label="답장 취소" onClick={clearReply} className="press grid size-6 place-items-center rounded-[7px] bg-fill"><Ic n="x" s={13} w={2.6} /></button></div>}
        <div className={cx('comp-bar rim flex items-end gap-2 rounded-[22px] p-1.5', mega && 'mega')}>
          {nMega > 0 && room === 'all' && <button type="button" aria-label="확성기" aria-pressed={mega} onClick={() => { setMega(v => !v); vib(6) }} className={cx('relative grid size-10 shrink-0 place-items-center rounded-[16px] transition-colors', mega ? 'bg-[#F0607E] text-white' : 'text-tx2')}><Ic n="megaphone" s={19} fill={mega} /><small className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-[5px] bg-[#F0607E] text-[9.5px] font-black text-white">{nMega}</small></button>}
          <textarea ref={ta} value={t} rows={1} onChange={e => { setT(e.target.value.slice(0, 300)); const el = e.target; el.style.height = 'auto'; el.style.height = Math.min(120, el.scrollHeight) + 'px' }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent as any).isComposing) { e.preventDefault(); send() } }}
            placeholder={mega ? '확성기로 외치기 (60자)' : name + '에 보내기'} className="min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15.5px] leading-snug text-tx outline-none placeholder:text-tx3" />
          <button type="button" aria-label="보내기" disabled={!t.trim()} onClick={send} className={cx('send-btn grid size-10 shrink-0 place-items-center rounded-[16px] transition-all duration-300', t.trim() ? 'on text-white' : 'text-tx3')}><Ic n="send" s={19} fill={!!t.trim()} /></button>
        </div>
      </div>
    </div>
  )
}

/** 방 페이지 (알림 · 공유 링크에서 바로 열 때) */
export function RoomPage({ id }: { id: string }) {
  const rooms = useStore(s => s.rooms), msgs = useStore(s => s.msgs)
  const back = usePageBack()
  const R = rooms.find(r => r.id === id)
  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="flex items-center gap-2 px-3 pb-2 pt-[calc(var(--sat)+8px)]"><IBtn n="chevL" label="뒤로" onClick={back} /><b className="flex-1 truncate text-center text-[16px] font-extrabold text-tx">{R ? R.name : '방'}</b><span className="w-10" /></div>
      <Thread room={'rm:' + id} all={msgs} name={R ? R.name : '방'} />
    </div>
  )
}
