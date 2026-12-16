// SPACE 콜라보: 같이 만드는 사람들의 자리 — 대화(아이디어 · 사진 · 반응 · 답장) / 아이디어 보드(투표 → 로드맵) / 멤버(역할 · 초대)
//  역할 나눔: [작품] 올리고 고치기 · [로드맵] 계획과 테스트 · [콜라보] 사람과 대화 · [분석] 숫자와 피드백
// 채팅은 공동 스튜디오(2명 이상)가 되면 열려요. 피드백과 통계는 [분석] 탭으로 옮겼어요.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { act, space, useStore } from '@/lib/store'
import { ago, hhmm, roadOf, type Comment, type Studio } from '@/lib/core'
import { Avatar, Btn, FIELD, Img, cx, nickOf, pickFile, vib } from '../kit'
import { Mascot } from '../Mascot'
import { Ic } from '../icons'
import { editPhoto } from '../PhotoEditor'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { NoStudio, StudioSwitch, useCur } from './common'
import { Seg } from '../kit'

/** 반응: 직접 그린 아이콘 + 색 (예전 이모지 키 그대로라 DKO 데이터와 맞아요) */
const RX: [string, string, string][] = [['up', 'thumb', '#5BAFF9'], ['love', 'heart', '#FF6B9A'], ['fire', 'flame', '#FF9F43'], ['lol', 'smile', '#FFD36B'], ['wow', 'sparkle', '#B794FF']]
const rxOf = (k: string) => RX.find(r => r[0] === k) || RX[0]

export default function Team() {
  const { S } = useCur()
  const cms = useStore(s => s.cms)
  const [v, setV] = useState<'chat' | 'idea' | 'crew'>('chat')
  useEffect(() => { const f = (e: Event) => { const d = (e as CustomEvent).detail; setV(d === 'crew' ? 'crew' : d === 'idea' ? 'idea' : 'chat') }; window.addEventListener('e3-team', f); return () => window.removeEventListener('e3-team', f) }, [])
  if (!S) return <><Head title="콜라보" /><NoStudio what="팀 채팅" /></>
  const team = [S.by, ...(S.members || [])].filter((x, i, a) => x && a.indexOf(x) === i)
  const coop = team.length >= 2
  const nMsg = cms.filter(c => c.w === 'team:' + S.id).length, nIdea = cms.filter(c => c.w === 'team:' + S.id && c.idea).length
  return (
    <>
      <Head title="콜라보" sub={coop ? S.name + ' · ' + team.length + '명이 함께' : S.name} right={<StudioSwitch S={S} />} />
      <div className="px-5"><Seg value={v} onChange={setV} options={[{ value: 'chat', label: <><Ic n={coop ? 'chat' : 'lock'} s={15} />대화</>, n: coop ? nMsg || undefined : undefined }, { value: 'idea', label: <><Ic n="idea" s={15} />아이디어</>, n: nIdea || undefined }, { value: 'crew', label: <><Ic n="users" s={15} />멤버</>, n: team.length }]} /></div>
      <div key={v} className="swap-in">{v === 'crew' ? <Crew S={S} /> : v === 'idea' ? <Ideas S={S} go={() => setV('chat')} /> : coop ? <Chat S={S} /> : <CoopGate S={S} onInvite={() => setV('crew')} />}</div>
    </>
  )
}

/** 혼자인 스튜디오: 크루를 초대해 공동 스튜디오가 되면 채팅이 열려요 */
function CoopGate({ S, onInvite }: { S: Studio; onInvite: () => void }) {
  return (
    <div className="rise mx-5 mt-4 overflow-hidden rounded-hero card p-6 text-center">
      <Mascot kind="lock" size={104} />
      <b className="mt-3 block text-[19px] font-black tracking-[-0.02em] text-tx">공동 스튜디오를 만들어요</b>
      <p className="mt-1.5 text-[14px] leading-relaxed text-tx2">크루를 한 명 이상 초대하면 팀 채팅이 열려요.<br />아이디어 카드 · 사진 · 반응으로 같이 만들어요.</p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-left">{[['chat', '팀 채팅'], ['idea', '아이디어 → 로드맵'], ['users', '역할 나누기']].map(([ic, l], i) => (
        <span key={l} className="rise rounded-btn bg-fill p-2.5" style={{ '--d': 120 + i * 50 + 'ms' } as CSSProperties}><Ic n={ic} s={18} className="text-acctx" /><small className="mt-1 block text-[11.5px] font-bold leading-tight text-tx">{l}</small></span>))}</div>
      <Btn v="acc" className="mt-5 w-full" wrap="w-full" icon={<Ic n="plus" s={18} w={2.4} />} onClick={onInvite}>{S.name}에 크루 초대하기</Btn>
    </div>
  )
}

/* ── 아이디어 보드: 대화에서 '아이디어'로 보낸 카드만 모아 표(공감) 순으로 · 로드맵에 올렸는지 한눈에 ── */
function Ideas({ S, go }: { S: Studio; go: () => void }) {
  const cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), me = useStore(s => s.me)
  const nav = useNav()
  const roadFrom = new Set(roadOf(S).map(r => r.from).filter(Boolean))
  const [f, setF] = useState<'open' | 'road'>('open')
  const all = cms.filter(c => c.w === 'team:' + S.id && c.idea)
  const L = all.filter(c => f === 'road' ? roadFrom.has(c.id) : !roadFrom.has(c.id)).sort((a, b) => Object.keys(b.ups || {}).length - Object.keys(a.ups || {}).length || b.at - a.at)
  return (
    <div className="px-5 pt-4">
      <div className="idea-hero rise relative overflow-hidden rounded-[22px] p-4">
        <span aria-hidden className="lg-blob" style={{ ['--a' as string]: '#FFC46B' }} />
        <div className="relative flex items-center gap-3"><span className="grid size-11 place-items-center rounded-[14px] bg-[#FFC46B]/20 text-[#FFC46B]"><Ic n="idea" s={22} fill /></span>
          <span className="min-w-0 flex-1"><b className="block text-[16px] font-black text-tx">아이디어 보드</b><small className="block text-[12.5px] leading-snug text-tx2">대화에서 전구를 켜고 보낸 글이 모여요. 공감이 많은 것부터 로드맵으로 옮겨요.</small></span></div>
        <div className="relative mt-3 grid grid-cols-3 gap-2 text-center">{[['모인 아이디어', all.length], ['로드맵으로', all.filter(c => roadFrom.has(c.id)).length], ['내가 낸 것', all.filter(c => c.uid === uid).length]].map(([l, n]) => <span key={l as string} className="rounded-[12px] bg-bg/40 py-2"><b className="block text-[18px] font-black tabular-nums text-tx">{n}</b><small className="text-[11px] font-bold text-tx2">{l}</small></span>)}</div>
      </div>
      <div className="mt-3"><Seg size="sm" value={f} onChange={setF} options={[{ value: 'open', label: '아직 고민 중' }, { value: 'road', label: '로드맵에 올림' }]} /></div>
      <div className="mt-3 flex flex-col gap-2">
        {L.length ? L.map((c, i) => { const n = Object.keys(c.ups || {}).length, mine = !!(c.ups || {})[uid || ''], on = roadFrom.has(c.id); return (
          <div key={c.id} className="card rise flex items-start gap-3 rounded-[18px] p-3.5" style={{ '--d': Math.min(i, 8) * 35 + 'ms' } as CSSProperties}>
            <button type="button" aria-pressed={mine} aria-label="공감" onClick={() => { act.up(c); vib(5) }} className={cx('press flex w-11 shrink-0 flex-col items-center rounded-[12px] py-1.5 transition-colors', mine ? 'bg-[#FFC46B]/20 text-[#FFC46B]' : 'bg-fill text-tx2')}><Ic n="arrowUp" s={16} w={2.6} /><b className="text-[14px] font-black tabular-nums">{n}</b></button>
            <span className="min-w-0 flex-1"><span className="block text-[14.5px] leading-snug text-tx">{c.t}</span><small className="mt-1 block text-[11.5px] text-tx3">{nickOf(members, c.uid, me)} · {ago(c.at)}</small>
              {on ? <button type="button" onClick={() => nav.setSTab('road')} className="press mt-2 inline-flex h-8 items-center gap-1.5 rounded-ctl bg-ok/12 px-3 text-[12.5px] font-bold text-ok"><Ic n="check" s={13} w={2.8} />로드맵에 있어요<Ic n="chevR" s={13} /></button>
                : <button type="button" onClick={() => { space.ideaToRoad(S.id, c); vib([6, 24, 10]) }} className="press mt-2 inline-flex h-8 items-center gap-1.5 rounded-ctl bg-accsoft px-3 text-[12.5px] font-bold text-acctx"><Ic n="road" s={14} />로드맵으로 옮기기</button>}</span>
          </div>) })
          : <div className="card flex flex-col items-center rounded-[22px] p-6 text-center"><Mascot kind="chat" size={84} mood="happy" /><b className="mt-2 text-[15.5px] text-tx">{f === 'open' ? '고민 중인 아이디어가 없어요' : '아직 로드맵에 올린 아이디어가 없어요'}</b><p className="mt-1 text-[13px] text-tx2">대화 입력창 왼쪽 전구를 켜고 보내면 여기에 모여요.</p><Btn v="soft" size="md" className="mt-3" icon={<Ic n="chat" s={15} />} onClick={go}>대화로 가기</Btn></div>}
      </div>
    </div>
  )
}

/* ── 채팅 ── */
function Chat({ S }: { S: Studio }) {
  const cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), me = useStore(s => s.me)
  const L = useMemo(() => cms.filter(c => c.w === 'team:' + S.id).sort((a, b) => a.at - b.at), [cms, S.id])
  const roadFrom = new Set(roadOf(S).map(r => r.from).filter(Boolean))
  const [t, setT] = useState(''), [idea, setIdea] = useState(false), [re, setRe] = useState<Comment | null>(null), [open, setOpen] = useState<string | null>(null), [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null), born = useRef(Date.now()), first = useRef(true)
  const nav = useNav()
  useLayoutEffect(() => { if (nav.stab !== 'team') return; end.current?.scrollIntoView({ behavior: first.current ? 'auto' : 'smooth', block: 'end' }); first.current = false }, [L.length, nav.stab])
  const send = async () => { if (busy || !t.trim()) return; setBusy(true); const ok = await space.say(S.id, { t, idea, re: re && re.id }); setBusy(false); if (ok) { setT(''); setIdea(false); setRe(null); vib(6) } }
  const photo = async () => { const [f] = await pickFile('image/*'); if (!f) return; const r = await editPhoto(f, { max: 1280, title: '팀에 보낼 사진' }); if (!r) return; setBusy(true); await space.say(S.id, { img: r.url, iw: r.w, ih: r.h, t: t.trim() || '', re: re && re.id }); setBusy(false); setT(''); setRe(null) }
  let lastDay = ''
  return (
    <div className="relative mt-4">
      <div className="flex min-h-[46vh] flex-col gap-1 px-4 pb-4">
        {!L.length && <div className="mx-1 mt-4 flex flex-col items-center rounded-hero card p-6 text-center"><Mascot kind="chat" size={96} mood="happy" /><b className="mt-3 text-[17px] text-tx">팀과 아이디어를 나눠요</b><p className="mt-1.5 text-[13.5px] leading-relaxed text-tx2">전구 버튼을 켜고 보내면 아이디어 카드가 돼요.<br />좋은 아이디어는 바로 로드맵 계획으로 올릴 수 있어요.</p></div>}
        {L.map((c, i) => {
          const mine = c.uid === uid, prev = L[i - 1], next = L[i + 1]
          const d = new Date(c.at).toDateString(); const sep = d !== lastDay; lastDay = d
          const head = sep || !prev || prev.uid !== c.uid || c.at - prev.at > 300000
          const tail = !next || next.uid !== c.uid || next.at - c.at > 300000
          const rq = c.rq ? L.find(x => x.id === c.rq) : null
          const rx = Object.entries(c.ups || {}).reduce((m: Record<string, string[]>, [u, k]) => { if (typeof k === 'string') (m[k] = m[k] || []).push(u); return m }, {})
          const votes = Object.values(c.ups || {}).filter(k => k === 'up').length
          return (
            <div key={c.id}>
              {sep && <p className="my-3 text-center text-[11.5px] font-bold text-tx3"><span className="rounded-[8px] bg-fill px-3 py-1">{new Date(c.at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</span></p>}
              <div className={cx('flex items-end gap-2', mine ? 'flex-row-reverse' : '', head ? 'mt-2' : '')}>
                {!mine && <span className="w-8 shrink-0">{tail && <Avatar uid={c.uid} size={32} />}</span>}
                <div className={cx('flex max-w-[78%] flex-col', mine ? 'items-end' : 'items-start')}>
                  {head && !mine && <small className="mb-1 ml-1 text-[11.5px] font-bold text-tx2">{nickOf(members, c.uid, me)}</small>}
                  <button type="button" onClick={() => setOpen(open === c.id ? null : c.id)} className={cx('bub-in text-left', c.at > born.current && '')} style={{ ['--o' as string]: mine ? 'right' : 'left' }}>
                    {c.idea ? (
                      <span className={cx('block overflow-hidden rounded-[20px] p-3.5', mine ? 'bg-accsoft ring-1 ring-acctx/30' : 'card')}>
                        <span className="flex items-center gap-1.5 text-[11.5px] font-black text-gold"><Ic n="idea" s={14} fill />아이디어{votes > 0 && <span className="ml-1 flex items-center gap-0.5 rounded-tag bg-gold/15 px-1.5 text-gold"><Ic n="thumb" s={11} fill />{votes}</span>}</span>
                        <span className="mt-1.5 block whitespace-pre-wrap text-[15px] font-semibold leading-snug text-tx">{c.t}</span>
                        {roadFrom.has(c.id) ? <span className="mt-2.5 flex items-center gap-1 text-[12px] font-bold text-ok"><Ic n="check" s={13} w={2.6} />로드맵에 올라갔어요</span>
                          : <span role="button" tabIndex={0} onClick={e => { e.stopPropagation(); space.ideaToRoad(S.id, c); vib([6, 24, 10]) }} className="press mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-ctl bg-fill px-3 text-[12.5px] font-bold text-acctx"><Ic n="road" s={14} />로드맵에 올리기</span>}
                      </span>
                    ) : (
                      <span className={cx('block overflow-hidden', c.img ? 'rounded-[20px]' : 'px-3.5 py-2.5', mine ? 'btn-acc text-white' : 'card text-tx', !c.img && (mine ? (tail ? 'rounded-[20px] rounded-br-[6px]' : 'rounded-[20px]') : (tail ? 'rounded-[20px] rounded-bl-[6px]' : 'rounded-[20px]')))}>
                        {rq && <span className={cx('mb-1.5 block border-l-2 pl-2 text-[12px] leading-snug', mine ? 'border-white/60 text-white/80' : 'border-acctx text-tx2', c.img && 'mx-3 mt-2.5')}><b>{nickOf(members, rq.uid, me)}</b> · {rq.img ? '사진' : rq.t.slice(0, 40)}</span>}
                        {c.img && <Img src={c.img} className="block w-[240px] max-w-full object-cover" style={{ aspectRatio: (c.iw && c.ih ? c.iw / c.ih : 4 / 3) + '' }} />}
                        {c.t && c.t !== '[사진]' && <span className={cx('block whitespace-pre-wrap text-[15px] leading-snug', c.img && 'px-3.5 py-2.5')}>{c.t}</span>}
                      </span>
                    )}
                  </button>
                  {Object.keys(rx).length > 0 && <span className={cx('-mt-1.5 flex gap-1', mine ? 'mr-2' : 'ml-2')}>{Object.entries(rx).map(([k, us]) => <span key={k} className={cx('rx-chip glass flex h-6 items-center gap-0.5 rounded-[8px] px-1.5 text-[12px] font-bold', us.includes(uid || '') ? 'text-tx' : 'text-tx2')}><Ic n={rxOf(k)[1]} s={13} fill style={{ color: rxOf(k)[2] }} />{us.length > 1 && us.length}</span>)}</span>}
                  {open === c.id && (
                    <span className={cx('rx-bar mt-1.5 flex items-center gap-1 rounded-[14px] p-1 glass', mine ? 'flex-row-reverse' : '')}>
                      {RX.map(([k, ic, col], j) => <button key={k} type="button" aria-label={'반응 ' + ic} onClick={() => { act.up(c, k); setOpen(null); vib(6) }} className={cx('rx-b press grid size-9 place-items-center rounded-[10px]', (c.ups || {})[uid || ''] === k && 'bg-accsoft')} style={{ color: col, ['--d' as string]: j * 30 + 'ms' }}><Ic n={ic} s={20} fill /></button>)}
                      <i className="mx-0.5 h-5 w-px bg-line" />
                      <button type="button" aria-label="답장" onClick={() => { setRe(c); setOpen(null) }} className="press grid size-9 place-items-center rounded-[10px] text-tx2"><Ic n="reply" s={18} /></button>
                      {mine && <button type="button" aria-label="지우기" onClick={() => { act.uncomment(c.id); setOpen(null) }} className="press grid size-9 place-items-center rounded-[10px] text-bad"><Ic n="trash" s={17} /></button>}
                    </span>
                  )}
                  {tail && <small className={cx('mt-0.5 text-[10.5px] text-tx3', mine ? 'mr-1' : 'ml-1')}>{hhmm(c.at)}</small>}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={end} />
      </div>
      {/* 입력 줄 */}
      <div className="sticky bottom-[calc(var(--sab)+82px)] z-10 px-3">
        <div className="glass rounded-[22px] p-1.5">
          {re && <div className="swap-in mb-1 flex items-center gap-2 rounded-[16px] bg-fill px-3 py-2 text-[12.5px] text-tx2"><Ic n="reply" s={14} className="text-acctx" /><span className="min-w-0 flex-1 truncate"><b className="text-tx">{nickOf(members, re.uid, me)}</b>에게 답장 · {re.img ? '사진' : re.t}</span><button type="button" aria-label="답장 취소" onClick={() => setRe(null)}><Ic n="x" s={15} /></button></div>}
          <form onSubmit={e => { e.preventDefault(); send() }} className="flex items-end gap-1.5">
            <button type="button" aria-label="사진 보내기" onClick={photo} className="ibtn bg-fill text-tx2"><Ic n="image" s={20} /></button>
            <button type="button" aria-pressed={idea} aria-label="아이디어로 보내기" onClick={() => { setIdea(!idea); vib(5) }} className={cx('ibtn transition-colors', idea ? 'bg-gold/20 text-gold' : 'bg-fill text-tx2')}><Ic n="idea" s={20} fill={idea} /></button>
            <textarea value={t} onChange={e => setT(e.target.value.slice(0, 600))} rows={1} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} placeholder={idea ? '아이디어를 적어요' : '팀에게 메시지'} className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15.5px] leading-snug text-tx outline-none placeholder:text-tx3" />
            <button type="submit" aria-label="보내기" disabled={!t.trim() || busy} className="ibtn btn-acc text-white disabled:opacity-40">{busy ? <Ic n="refresh" s={18} className="spin" /> : <Ic n="send" s={18} fill />}</button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── 멤버 ── */
function Crew({ S }: { S: Studio }) {
  const members = useStore(s => s.members), uid = useStore(s => s.uid), me = useStore(s => s.me), cms = useStore(s => s.cms)
  const nav = useNav()
  const owner = S.by === uid
  const team = [S.by, ...(S.members || [])].filter((x, i, a) => x && a.indexOf(x) === i) as string[]
  const [q, setQ] = useState(''), [roleEd, setRoleEd] = useState<string | null>(null), [role, setRole] = useState('')
  const found = q.trim() ? Object.values(members).filter(m => m.nick && String(m.nick).toLowerCase().includes(q.trim().toLowerCase()) && !team.includes(m.id)).slice(0, 5) : []
  const msgs = (u: string) => cms.filter(c => c.w === 'team:' + S.id && c.uid === u).length
  const add = async (id: string) => { if (await space.team(S.id, [...(S.members || []), id])) { setQ(''); vib([6, 24, 10]) } }
  const remove = (id: string) => space.team(S.id, (S.members || []).filter(x => x !== id))
  const saveRole = async (id: string) => { await space.team(S.id, S.members || [], { ...(S.roles || {}), [id]: role.trim().slice(0, 16) }); setRoleEd(null) }
  return (
    <div className="mt-4 px-5">
      <div className="flex flex-col gap-2">{team.map((u, i) => (
        <div key={u} className="card rise flex items-center gap-3 rounded-card p-3" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
          <Avatar uid={u} size={46} />
          <span className="min-w-0 flex-1">
            <b className="flex items-center gap-1.5 truncate text-[15.5px] font-bold text-tx">{nickOf(members, u, me)}{u === uid && <em className="rounded-tag bg-fill px-1.5 text-[10.5px] font-black not-italic text-tx2">나</em>}</b>
            {roleEd === u ? <form onSubmit={e => { e.preventDefault(); saveRole(u) }} className="mt-1 flex gap-1.5"><input autoFocus value={role} onChange={e => setRole(e.target.value)} placeholder="예: 디자인 · 사운드" className={FIELD + ' h-9 px-3 text-[14px]'} /><button type="submit" className="btn sm btn-acc !h-9">저장</button></form>
              : <small className="flex items-center gap-1 text-[12.5px] text-tx2">{(S.roles || {})[u] || (u === S.by ? '만든 사람' : '멤버')} · 메시지 {msgs(u)}{owner && <button type="button" onClick={() => { setRoleEd(u); setRole((S.roles || {})[u] || '') }} className="ml-1 text-acctx"><Ic n="edit" s={13} /></button>}</small>}
          </span>
          {u === S.by ? <span className="rounded-tag bg-accsoft px-2 py-1 text-[11px] font-black text-acctx">리더</span> : (owner || u === uid) && <button type="button" onClick={() => remove(u)} className="btn sm btn-fill text-bad">{u === uid ? '나가기' : '빼기'}</button>}
        </div>))}</div>
      <div className="card mt-4 rounded-card p-4">
        <b className="block text-[15px] font-extrabold text-tx">크루 초대</b>
        <p className="mt-0.5 text-[12.5px] text-tx2">최대 12명 · 같이 작품을 올리고, 로드맵을 고치고, 소식을 써요</p>
        <label className="relative mt-3 block"><Ic n="search" s={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tx3" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="닉네임으로 찾기" className={FIELD + ' h-11 pl-10 text-[15px]'} /></label>
        {found.map(m => <button key={m.id} type="button" onClick={() => add(m.id)} className="press-soft swap-in mt-1 flex w-full items-center gap-3 rounded-btn px-2 py-2 text-left"><Avatar m={m} size={32} /><b className="flex-1 text-[14.5px] text-tx">{m.nick}</b><span className="btn sm btn-soft !h-8"><Ic n="plus" s={14} w={2.4} />초대</span></button>)}
        {q.trim() && !found.length && <p className="mt-2 text-[13px] text-tx3">찾는 크루가 없어요</p>}
      </div>
      <Btn v="navy" className="mt-3 w-full" wrap="w-full" icon={<Ic n="sliders" s={18} />} onClick={() => nav.push({ k: 'studio' })}>스튜디오 꾸미기 · 설정</Btn>
    </div>
  )
}
