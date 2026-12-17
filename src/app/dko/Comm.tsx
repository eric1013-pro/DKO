// DKO 커뮤니티: 채널별 글(cposts) · 추천/비추천 · 댓글(ccomments). 예전 DKO와 같은 문서를 그대로 써요.
//  위: 채널 고르기(유리 렌즈) · 정렬(인기/최신) / 글 카드: 채널 · 말머리 · 제목 · 본문 2줄 · 사진 · 공유 카드 · 추천 · 댓글 수
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { dko, toast, useStore } from '@/lib/store'
import { voteSum, type CComment, type CPost } from '@/lib/dko'
import { Avatar, Btn, IBtn, Img, Sort, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useNav, usePageBack, rectOf } from '../nav'
import { GlassLens } from '@/components/liquid-glass'
import Head from '../shared/Head'
import PageHead from '../pages/PageHead'
import { ShareCard, ago } from './common'
import { AdCard } from './Extra'

/** 채널: 예전 DKO의 기본 채널 (공식 블로그형 채널은 [전체]의 소식에서 봐요) */
export const CHS: { id: string; n: string; ic: string; c: string; flairs?: string[] }[] = [
  { id: 'free', n: '자유 수다', ic: 'chat', c: '#5BC0DE', flairs: ['잡담', '질문', '후기'] },
  { id: 'clip', n: '하이라이트', ic: 'play', c: '#F2694B', flairs: ['팟지', '매드무비', '리플레이'] },
  { id: 'tips', n: '공략 · 팁', ic: 'idea', c: '#4FD19C', flairs: ['탱커', '딜러', '힐러', '조합', '맵'] },
  { id: 'meme', n: '짤 · 밈', ic: 'smile', c: '#F4C04A', flairs: ['짤', '밈'] },
  { id: 'stock', n: '주식 토론방', ic: 'chart', c: '#F0607E', flairs: ['종목 토론', '시황', '수익 인증', '질문'] },
  { id: 'ideas', n: '기능 요청', ic: 'idea', c: '#A98BFF' },
]
const chOf = (id: string) => CHS.find(c => c.id === id) || { id, n: id, ic: 'hash', c: '#6A7F9C' }
const hot = (p: CPost) => { const age = (Date.now() - p.createdAt) / 3600000; return (voteSum(p.votes) * 2 + (p.nc || 0) + 1) / Math.pow(age + 2, 1.35) }

export default function Comm() {
  const posts = useStore(s => s.cposts), adreq = useStore(s => s.adreq)
  const ads = adreq.filter(r => r.status === 'live' && (r.start || 0) <= Date.now() && (r.end || 0) > Date.now() && r.ad)
  const nav = useNav()
  const [ch, setCh] = useState<string>(() => sessionStorage.getItem('dko-ch') || 'all')
  const [sort, setSort] = useState<'hot' | 'new'>('hot')
  useEffect(() => { try { sessionStorage.setItem('dko-ch', ch) } catch { } }, [ch])
  const L = useMemo(() => { const x = posts.filter(p => ch === 'all' ? CHS.some(c => c.id === p.ch) : p.ch === ch); return sort === 'new' ? x : [...x].sort((a, b) => hot(b) - hot(a)) }, [posts, ch, sort])
  return (
    <div>
      <Head title="커뮤니티" />
      <ChTabs value={ch} onChange={setCh} />
      <div className="mb-2 mt-1 flex items-center justify-between px-5">
        <Sort label="정렬" value={sort} onChange={setSort} options={[{ value: 'hot', label: '지금 인기', icon: 'flame' }, { value: 'new', label: '최신순', icon: 'clock' }]} />
        <Btn v="acc" size="md" className="act-btn !h-[38px] !rounded-[12px] !px-3.5 !text-[13.5px]" icon={<Ic n="edit" s={16} />} onClick={() => nav.push({ k: 'write', ch: ch === 'all' ? 'free' : ch })}>글쓰기</Btn>
      </div>
      <div className="flex flex-col gap-2.5 px-4">
        {L.length ? L.map((p, i) => <PostCard key={p.id} p={p} i={i} />).flatMap((el, i) => (i + 1) % 6 === 0 && ads[Math.floor(i / 6) % Math.max(1, ads.length)] ? [el, <AdCard key={'ad' + i} ad={ads[Math.floor(i / 6) % ads.length].ad} />] : [el]) : <div className="card mt-2 flex flex-col items-center rounded-card px-6 py-10 text-center"><span className="grid size-14 place-items-center rounded-[18px] bg-accsoft text-acctx"><Ic n="edit" s={26} /></span><b className="mt-3 text-[16px] text-tx">아직 글이 없어요</b><p className="mt-1 text-[13px] text-tx2">첫 글을 남겨 보세요.</p></div>}
      </div>
    </div>
  )
}

function ChTabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const L = [{ id: 'all', n: '전체', ic: 'grid', c: '#F4D6B0' }, ...CHS]
  return (
    <div ref={row} className="cat-row no-bar -mt-1 overflow-x-auto overflow-y-hidden px-5 pb-3 pt-1">
      <div role="tablist" aria-label="채널" data-glass-host="" className="cat-track relative isolate flex w-max gap-2 py-[3px]">
        <GlassLens value={value} />
        {L.map(c => { const on = c.id === value; return (
          <button key={c.id} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { onChange(c.id); vib(5) } }} className={cx('cat-chip relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-btn pl-1.5 pr-3.5 text-[13.5px] font-bold outline-none transition-colors duration-300', on ? 'on text-[var(--c-lenstx)] [[data-glass-traveling]_&]:text-tx' : 'text-tx')}>
            {on && <span data-glass-highlight="" className="absolute inset-0 rounded-btn bg-[var(--c-lenshl)] transition-opacity duration-150 [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 grid size-[28px] place-items-center rounded-[9px]" style={{ background: 'color-mix(in oklab, ' + c.c + ' 18%, transparent)', color: c.c }}><Ic n={c.ic} s={15} fill={on} /></span>
            <span className="relative z-20">{c.n}</span>
          </button>) })}
      </div>
    </div>
  )
}

function Vote({ p, row }: { p: CPost; row?: boolean }) {
  const uid = useStore(s => s.uid)
  const my = (p.votes || {})[uid || ''] || 0, n = voteSum(p.votes)
  return (
    <span className={cx('vote flex items-center rounded-ctl', row ? 'h-9' : 'h-8', my > 0 ? 'up' : my < 0 ? 'dn' : '')} onClick={e => e.stopPropagation()}>
      <button type="button" aria-label="추천" onClick={() => dko.vote(p, 1)} className="press grid h-full w-8 place-items-center"><Ic n="up2" s={15} fill={my > 0} /></button>
      <b className="min-w-5 text-center text-[13px] font-extrabold tabular-nums">{n}</b>
      <button type="button" aria-label="비추천" onClick={() => dko.vote(p, -1)} className="press grid h-full w-8 place-items-center"><Ic n="down2" s={15} fill={my < 0} /></button>
    </span>
  )
}

function PostCard({ p, i }: { p: CPost; i: number }) {
  const nav = useNav(), members = useStore(s => s.members)
  const C = chOf(p.ch), img = (p.imgs && p.imgs[0]) || p.img
  return (
    <article role="button" tabIndex={0} onClick={e => nav.push({ k: 'post', id: p.id, fr: rectOf(e.currentTarget as HTMLElement) })} className="post-card rise press-soft card cursor-pointer rounded-card p-4" style={{ '--d': Math.min(i, 8) * 35 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2 text-[12px]">
        <span className="flex items-center gap-1 rounded-[7px] px-1.5 py-0.5 font-extrabold" style={{ background: 'color-mix(in oklab, ' + C.c + ' 16%, transparent)', color: C.c }}><Ic n={C.ic} s={12} fill />{C.n}</span>
        {(p as any).flair && <span className="rounded-[7px] bg-fill px-1.5 py-0.5 font-bold text-tx2">{(p as any).flair}</span>}
        <span className="flex-1" /><span className="text-tx3">{ago(p.createdAt)}</span>
      </div>
      <h3 className="mt-2 text-[16.5px] font-extrabold leading-snug text-tx">{p.title}</h3>
      {p.body && <p className="mt-1 line-clamp-2 whitespace-pre-line text-[13.5px] leading-relaxed text-tx2">{p.body}</p>}
      {img && <Img src={img} className="mt-3 aspect-[16/9] w-full rounded-[14px] object-cover" />}
      {p.shr && <div className="mt-3"><ShareCard s={p.shr} /></div>}
      <div className="mt-3 flex items-center gap-2">
        <Avatar m={members[p.uid] || { id: p.uid, nick: p.nick }} size={22} /><span className="truncate text-[12.5px] font-bold text-tx2">{p.nick || '크루원'}</span>
        <span className="flex-1" />
        <span className="flex items-center gap-1 text-[12.5px] font-bold text-tx2"><Ic n="comment" s={15} />{p.nc || 0}</span>
        <Vote p={p} />
      </div>
    </article>
  )
}

/** 글 하나 + 댓글 */
export function PostPage({ id }: { id: string }) {
  const posts = useStore(s => s.cposts), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), members = useStore(s => s.members)
  const back = usePageBack()
  const sc = useRef<HTMLDivElement>(null)
  const p = posts.find(x => x.id === id)
  const [cms, setCms] = useState<CComment[] | null>(null)
  const [t, setT] = useState(''), [re, setRe] = useState<CComment | null>(null)
  const load = () => dko.comments(id).then(setCms)
  useEffect(() => { load() }, [id])
  if (!p) return <div className="pg h-full overflow-y-auto bg-bg"><PageHead scroller={sc} title="글" /><p className="pt-[calc(var(--sat)+90px)] text-center text-tx2">지워졌거나 찾을 수 없는 글이에요.</p></div>
  const C = chOf(p.ch), imgs = p.imgs || (p.img ? [p.img] : [])
  const send = async () => { const v = t.trim(); if (!v) return; setT(''); const ok = await dko.comment(p, v, re ? re.id : undefined); if (ok) { setRe(null); load(); vib(8) } else setT(v) }
  const top = (cms || []).filter(c => !c.parent), kids = (pid: string) => (cms || []).filter(c => c.parent === pid)
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={C.n} right={(p.uid === uid || isAdmin) ? <IBtn n="trash" label="글 지우기" onClick={async () => { if (confirm('이 글을 지울까요?') && await dko.delPost(p)) back() }} /> : undefined} />
      <article className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="flex items-center gap-2.5"><Avatar m={members[p.uid] || { id: p.uid, nick: p.nick }} size={38} /><span className="min-w-0 flex-1"><b className="block text-[14.5px] font-extrabold text-tx">{p.nick || '크루원'}</b><small className="text-[12px] text-tx3">{C.n}{(p as any).flair ? ' · ' + (p as any).flair : ''} · {ago(p.createdAt)}</small></span></div>
        <h1 className="mt-4 text-[22px] font-black leading-snug tracking-[-0.02em] text-tx">{p.title}</h1>
        {p.body && <p className="mt-3 whitespace-pre-wrap break-words text-[15.5px] leading-[1.65] text-tx">{p.body}</p>}
        {imgs.map((s, i) => <Img key={i} src={s} className="mt-4 w-full rounded-[18px] object-cover" />)}
        {p.shr && <div className="mt-4"><ShareCard s={p.shr} /></div>}
        <div className="mt-5 flex items-center gap-2"><Vote p={p} row /><span className="flex items-center gap-1 text-[13px] font-bold text-tx2"><Ic n="comment" s={16} />댓글 {cms ? cms.length : p.nc || 0}</span>
          <span className="flex-1" /><IBtn n="link" label="링크 복사" size="sm" onClick={() => { navigator.clipboard?.writeText(location.origin + location.pathname + '#/post/' + p.id).then(() => toast('링크를 복사했어요', 'ok')) }} /></div>
      </article>
      <i className="mx-5 my-5 block h-px bg-line" />
      <section className="px-5">
        {cms === null ? [0, 1].map(i => <div key={i} className="skel mb-3 h-14 rounded-btn" />) : top.length ? top.map(c => (
          <div key={c.id} className="mb-4">
            <Cm c={c} onRe={() => setRe(c)} />
            {kids(c.id).map(k => <div key={k.id} className="ml-9 mt-3 border-l-2 border-line pl-3"><Cm c={k} /></div>)}
          </div>
        )) : <p className="py-6 text-center text-[13.5px] text-tx2">첫 댓글을 남겨 보세요.</p>}
      </section>
      <div className="h-[calc(var(--sab)+170px)]" />
      <div className="pointer-events-none fixed inset-x-0 z-20 px-3" style={{ bottom: 'calc(var(--sab) + 82px)' }}>
        <div className="pointer-events-auto mx-auto max-w-[480px]">
          {re && <div className="swap-in mb-1.5 flex items-center gap-2 rounded-btn bg-[var(--c-sheet)] px-3 py-2 text-[12.5px] text-tx2 backdrop-blur-xl"><Ic n="reply" s={14} className="text-acctx" /><span className="min-w-0 flex-1 truncate"><b className="text-tx">{re.nick}</b>에게 답글</span><button type="button" aria-label="답글 취소" onClick={() => setRe(null)} className="press grid size-6 place-items-center rounded-[7px] bg-fill"><Ic n="x" s={13} w={2.6} /></button></div>}
          <div className="comp-bar rim flex items-end gap-2 rounded-[22px] p-1.5">
            <textarea value={t} rows={1} onChange={e => setT(e.target.value.slice(0, 1000))} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent as any).isComposing) { e.preventDefault(); send() } }} placeholder="댓글 달기" className="min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-tx outline-none placeholder:text-tx3" />
            <button type="button" aria-label="댓글 보내기" disabled={!t.trim()} onClick={send} className={cx('send-btn grid size-10 shrink-0 place-items-center rounded-[16px] transition-all duration-300', t.trim() ? 'on text-white' : 'text-tx3')}><Ic n="send" s={19} fill={!!t.trim()} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
function Cm({ c, onRe }: { c: CComment; onRe?: () => void }) {
  const members = useStore(s => s.members)
  return (
    <div className="flex gap-2.5">
      <Avatar m={members[c.uid] || { id: c.uid, nick: c.nick }} size={28} />
      <div className="min-w-0 flex-1">
        <span className="flex items-center gap-2"><b className="text-[13px] font-extrabold text-tx">{c.nick || '크루원'}</b><small className="text-[11.5px] text-tx3">{ago(c.createdAt)}</small></span>
        {c.text && <p className="mt-0.5 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-tx">{c.text}</p>}
        {c.img && <Img src={c.img} className="mt-2 max-h-56 rounded-[14px] object-cover" />}
        {onRe && <button type="button" onClick={onRe} className="press mt-1 text-[12px] font-bold text-tx3">답글</button>}
      </div>
    </div>
  )
}

/** 글쓰기 */
export function WritePage({ ch: ch0, shr }: { ch?: string; shr?: any }) {
  const back = usePageBack()
  const sc = useRef<HTMLDivElement>(null)
  const [ch, setCh] = useState(ch0 || 'free'), [flair, setFlair] = useState<string>(''), [title, setTitle] = useState(shr ? String(shr.t || '') : ''), [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const C = chOf(ch)
  const go = async () => { if (busy) return; setBusy(true); const id = await dko.post({ ch, title, body, shr, flair: flair || undefined }); setBusy(false); if (id) { toast('글을 올렸어요', 'ok'); vib([6, 30, 10]); back() } }
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="글쓰기" right={<Btn v="acc" size="md" className="!h-10 !rounded-[12px]" disabled={!title.trim() || busy} onClick={go}>{busy ? '올리는 중' : '올리기'}</Btn>} />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <p className="mb-2 text-[12.5px] font-bold text-tx2">채널</p>
        <div className="flex flex-wrap gap-1.5">{CHS.map(c => <button key={c.id} type="button" onClick={() => { setCh(c.id); setFlair(''); vib(4) }} className={cx('press flex h-9 items-center gap-1.5 rounded-ctl px-3 text-[13px] font-bold ring-1 transition-colors', ch === c.id ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}><Ic n={c.ic} s={14} />{c.n}</button>)}</div>
        {C.flairs && <><p className="mb-2 mt-4 text-[12.5px] font-bold text-tx2">말머리</p><div className="flex flex-wrap gap-1.5">{C.flairs.map(f => <button key={f} type="button" onClick={() => { setFlair(flair === f ? '' : f); vib(4) }} className={cx('press h-8 rounded-[9px] px-2.5 text-[12.5px] font-bold ring-1', flair === f ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx2 ring-line')}>{f}</button>)}</div></>}
        <input value={title} onChange={e => setTitle(e.target.value.slice(0, 80))} placeholder="제목" className="mt-5 h-13 w-full border-b border-line bg-transparent pb-2 text-[21px] font-black text-tx outline-none placeholder:text-tx3" />
        <textarea value={body} onChange={e => setBody(e.target.value.slice(0, 3000))} rows={10} placeholder="크루에게 하고 싶은 이야기" className="mt-4 w-full resize-none bg-transparent text-[15.5px] leading-[1.65] text-tx outline-none placeholder:text-tx3" />
        {shr && <div className="mt-2"><ShareCard s={shr} /></div>}
      </div>
    </div>
  )
}
