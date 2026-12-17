// [전체]의 나머지: 업데이트 소식 · 광고 · 음악 · 미니게임(무한의 계단 · 에임 연습 · 룰렛)
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { dko, useStore } from '@/lib/store'
import { BLOG, BLOG_V40, type BlogPost } from '@/lib/blog'
import { HEROES, MAPS } from '@/lib/dko'
import { Avatar, Btn, Dot, Img, Seg, cx, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'
import PageHead from '../pages/PageHead'

/* ═══ 업데이트 소식 ═══ */
const POSTS: BlogPost[] = [BLOG_V40, ...(BLOG as BlogPost[])]
export function NewsPage({ id }: { id?: string }) {
  const sc = useRef<HTMLDivElement>(null)
  const nav = useNav()
  const [cat, setCat] = useState<'all' | 'UPDATE' | 'DKO'>('all')
  const p = id ? POSTS.find(x => x.id === id) : null
  if (p) return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title={p.ver ? 'v' + p.ver : '소식'} at={120} />
      <article className="px-5 pt-[calc(var(--sat)+66px)]">
        <span className="flex items-center gap-2 text-[12px] font-bold"><span className="rounded-[7px] bg-accsoft px-1.5 py-0.5 font-black text-acctx">{p.cat === 'UPDATE' ? '업데이트' : 'DKO'}</span><span className="text-tx3">{p.date}</span></span>
        <h1 className="mt-3 text-[25px] font-black leading-tight tracking-[-0.02em] text-tx">{p.title}</h1>
        {p.sum && <p className="mt-2 text-[15px] leading-relaxed text-tx2">{p.sum}</p>}
        <div className="mt-6 flex flex-col gap-3">{(p.body || []).map((b: any, i: number) => b[0] === 'h' ? <h2 key={i} className="mt-3 text-[18px] font-extrabold text-tx">{b[1]}</h2> : b[0] === 'ul' ? <ul key={i} className="flex flex-col gap-2">{(b[1] || []).map((x: string, j: number) => <li key={j} className="flex gap-2.5 text-[14.5px] leading-relaxed text-tx"><i className="mt-[9px] size-1.5 shrink-0 rounded-[2px] bg-acc" />{x}</li>)}</ul> : <p key={i} className="text-[15px] leading-[1.7] text-tx">{b[1]}</p>)}</div>
      </article>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
  const L = POSTS.filter(x => cat === 'all' || x.cat === cat)
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="소식" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <h1 className="text-[28px] font-black tracking-[-0.02em] text-tx">DKO 소식</h1>
        <p className="mt-1 text-[13.5px] text-tx2">업데이트 기록과 DKO 이야기 · {POSTS.length}개</p>
        <div className="mt-4"><Seg value={cat} onChange={setCat} options={[{ value: 'all', label: '전체' }, { value: 'UPDATE', label: '업데이트' }, { value: 'DKO', label: 'DKO 이야기' }]} /></div>
        <button type="button" onClick={() => nav.push({ k: 'blog', id: L[0].id })} className="news-hero rise press-soft mt-4 block w-full overflow-hidden rounded-hero p-5 text-left">
          <span className="relative flex items-center gap-2"><span className="rounded-[7px] bg-white/20 px-1.5 py-0.5 text-[11px] font-black text-white">NEW</span><small className="text-[12px] font-bold text-white/75">{L[0].date}{L[0].ver ? ' · v' + L[0].ver : ''}</small></span>
          <b className="relative mt-2 block text-[22px] font-black leading-tight text-white">{L[0].title}</b>
          {L[0].sum && <p className="relative mt-1.5 line-clamp-2 text-[13.5px] text-white/80">{L[0].sum}</p>}
        </button>
        <div className="card mt-3 overflow-hidden rounded-card">{L.slice(1, 60).map(x => (
          <button key={x.id} type="button" onClick={() => nav.push({ k: 'blog', id: x.id })} className="press-soft flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0">
            <span className="grid h-10 w-12 shrink-0 place-items-center rounded-[11px] bg-fill text-[12px] font-black tabular-nums text-acctx">{x.ver ? 'v' + x.ver.split('.').slice(0, 2).join('.') : 'DKO'}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{x.title}</b><small className="block truncate text-[12px] text-tx2">{x.date} · {x.sum || ''}</small></span>
          </button>))}</div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

/* ═══ 광고 ═══ */
const AD_COLS = [['#FF8A3D', '#C93800'], ['#4AA8F2', '#1D5FC0'], ['#A98BFF', '#5A36C8'], ['#3DDC97', '#0E7A4E'], ['#FF5C6E', '#A8172E'], ['#FFC233', '#C98A00'], ['#3A3F4A', '#0E1016']]
const AD_ST: Record<string, [string, string]> = { pending: ['심사 중', '#FFB020'], live: ['게재 중', '#2EBD6B'], rejected: ['거절 · 환불됨', '#FF5468'], ended: ['기간 끝', '#8E95A6'], cancel: ['취소 · 환불됨', '#8E95A6'] }
export function AdCard({ ad }: { ad: any }) {
  return (
    <div className="ad-card relative overflow-hidden rounded-card p-4 text-white" style={{ '--a1': ad.c1, '--a2': ad.c2 } as CSSProperties}>
      <span className="relative flex items-center gap-1.5 text-[10.5px] font-black tracking-[0.12em] text-white/75">AD · {ad.by}</span>
      <b className="relative mt-1.5 block text-[18px] font-black leading-snug">{ad.t}</b>
      {ad.body && <p className="relative mt-1 text-[13px] leading-relaxed text-white/85">{ad.body}</p>}
      {ad.img && <Img src={ad.img} className="relative mt-3 aspect-[16/9] w-full rounded-[12px] object-cover" />}
      <span className="relative mt-3 inline-flex h-8 items-center rounded-[10px] bg-white px-3 text-[12.5px] font-black text-[#111]">{ad.cta || '자세히 보기'}</span>
    </div>
  )
}
export function AdsPage() {
  const sc = useRef<HTMLDivElement>(null)
  const me: any = useStore(s => s.me), adreq = useStore(s => s.adreq), P = useStore(s => s.adsprog), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin)
  const [t, setT] = useState(''), [body, setBody] = useState(''), [cta, setCta] = useState('자세히 보기'), [ci, setCi] = useState(0)
  const ad = { by: (me && me.nick) || '', t: t.trim() || '광고 제목', body: body.trim(), cta: cta.trim() || '자세히 보기', link: '', c1: AD_COLS[ci][0], c2: AD_COLS[ci][1], img: '' }
  const mine = adreq.filter(r => r.uid === uid), wait = adreq.filter(r => r.status === 'pending')
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="광고" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <h1 className="text-[26px] font-black text-tx">크루에게 알리기</h1>
        <p className="mt-1 text-[13.5px] text-tx2">{P.price.toLocaleString()} D-ot · {P.days}일 동안 커뮤니티 피드에 보여요. 거절되면 전액 돌려 드려요.</p>
        <div className="mt-4"><AdCard ad={ad} /></div>
        <div className="card mt-3 flex flex-col gap-2.5 rounded-card p-4">
          <input value={t} onChange={e => setT(e.target.value.slice(0, 40))} placeholder="제목 (40자)" className="h-11 rounded-[12px] bg-fill px-3.5 text-[15px] font-bold text-tx outline-none ring-1 ring-line focus:ring-acc" />
          <textarea value={body} onChange={e => setBody(e.target.value.slice(0, 120))} rows={2} placeholder="한두 줄 설명 (120자)" className="resize-none rounded-[12px] bg-fill p-3.5 text-[14px] text-tx outline-none ring-1 ring-line focus:ring-acc" />
          <input value={cta} onChange={e => setCta(e.target.value.slice(0, 10))} placeholder="버튼 글자" className="h-10 rounded-[12px] bg-fill px-3.5 text-[14px] text-tx outline-none ring-1 ring-line focus:ring-acc" />
          <div className="flex gap-2">{AD_COLS.map((c, i) => <button key={i} type="button" aria-label={'색 ' + (i + 1)} onClick={() => setCi(i)} className={cx('press size-9 rounded-[11px]', ci === i && 'ring-2 ring-tx ring-offset-2 ring-offset-[var(--c-card)]')} style={{ background: `linear-gradient(150deg, ${c[0]}, ${c[1]})` }} />)}</div>
          <Btn v="acc" className="mt-1 w-full" disabled={!t.trim() || !P.on} onClick={async () => { if (await dko.requestAd(ad)) { setT(''); setBody('') } }}><Dot size={15} />{P.price.toLocaleString()}으로 신청하기</Btn>
        </div>
        {isAdmin && wait.length > 0 && <section className="mt-6"><h2 className="mb-2 text-[17px] font-extrabold text-tx">심사할 광고 {wait.length}</h2><div className="flex flex-col gap-2.5">{wait.map(r => <div key={r.id}><AdCard ad={r.ad} /><div className="mt-2 flex gap-2"><Btn v="fill" size="md" className="flex-1 !rounded-[12px]" onClick={() => dko.judgeAd(r, false)}>거절 · 환불</Btn><Btn v="acc" size="md" className="flex-1 !rounded-[12px]" onClick={() => dko.judgeAd(r, true)}>승인</Btn></div></div>)}</div></section>}
        {mine.length > 0 && <section className="mt-6"><h2 className="mb-2 text-[17px] font-extrabold text-tx">내 광고</h2><div className="card overflow-hidden rounded-card">{mine.map(r => { const st = r.status === 'live' && r.end < Date.now() ? 'ended' : r.status, S = AD_ST[st] || ['', '']; return (
          <div key={r.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0"><span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-bold text-tx">{r.ad && r.ad.t}</b><small className="text-[12px] font-bold" style={{ color: S[1] }}>{S[0]}</small></span>{r.status === 'pending' && <button type="button" onClick={() => dko.cancelAd(r)} className="press text-[12.5px] font-bold text-tx3">취소</button>}</div>) })}</div></section>}
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

/* ═══ 음악: 크루 플레이리스트 ═══ */
let AUD: HTMLAudioElement | null = null
export function MusicPage() {
  const sc = useRef<HTMLDivElement>(null)
  const members = useStore(s => s.members), me: any = useStore(s => s.me), uid = useStore(s => s.uid)
  const [cur, setCur] = useState<string | null>(null), [busy, setBusy] = useState(false), [, tick] = useState(0)
  const L = useMemo(() => { const out: any[] = []; Object.values(members).forEach((m: any) => { if (m.banned) return; (Array.isArray(m.songs) ? m.songs : []).forEach((s: any) => { if (s && s.u) out.push({ ...s, uid: m.id, by: m.nick }) }) }); return out.sort((a, b) => (b.at || 0) - (a.at || 0)) }, [members])
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 500); return () => clearInterval(t) }, [])
  const play = (s: any) => {
    if (!AUD) AUD = new Audio()
    if (cur === s.id) { if (AUD.paused) AUD.play(); else AUD.pause(); return }
    AUD.src = s.u; AUD.play().catch(() => {}); setCur(s.id); vib(6)
    AUD.onended = () => { const i = L.findIndex(x => x.id === s.id); const n = L[(i + 1) % L.length]; if (n && n.id !== s.id) play(n) }
  }
  const mine = (me && Array.isArray(me.songs) ? me.songs : []) as any[]
  const playing = L.find(x => x.id === cur)
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title="음악" />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">
        <div className="music-hero relative overflow-hidden rounded-hero p-5"><span aria-hidden className="ph-glow" />
          <small className="relative text-[11.5px] font-black tracking-[0.14em] text-white/70">크루 플레이리스트 · {L.length}곡</small>
          <b className="relative mt-1 block truncate text-[22px] font-black text-white">{playing ? playing.t : '같이 듣는 노래'}</b>
          <small className="relative text-[12.5px] text-white/70">{playing ? playing.by + ' 님이 올린 노래' : '크루가 한 명당 3곡까지 올려요'}</small>
          {playing && AUD && <div className="relative mt-3 h-1.5 overflow-hidden rounded-[3px] bg-white/20"><i className="block h-full rounded-[3px] bg-white transition-[width] duration-500" style={{ width: (AUD.duration ? AUD.currentTime / AUD.duration * 100 : 0) + '%' }} /></div>}
        </div>
        <div className="mt-3 flex gap-2"><Btn v="acc" className="flex-1 !rounded-[14px]" disabled={busy || mine.length >= 3} icon={<Ic n="plus" s={16} />} onClick={async () => { const [f] = await pickFile('audio/*'); if (!f) return; setBusy(true); await dko.addSong(f); setBusy(false) }}>{busy ? '올리는 중…' : '내 노래 올리기 (' + mine.length + '/3)'}</Btn></div>
        <div className="mt-4 flex flex-col gap-1.5">{L.length ? L.map((s, i) => { const on = cur === s.id, playingNow = on && AUD && !AUD.paused; return (
          <div key={s.id + s.uid} className={cx('song-row rise flex items-center gap-3 rounded-btn p-2.5', on && 'on')} style={{ '--d': Math.min(i, 10) * 25 + 'ms' } as CSSProperties}>
            <button type="button" aria-label={playingNow ? '멈추기' : '재생'} onClick={() => play(s)} className={cx('press grid size-11 shrink-0 place-items-center rounded-[13px]', on ? 'bg-acc text-white' : 'bg-fill text-tx')}><Ic n={playingNow ? 'pause' : 'play'} s={18} fill /></button>
            <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{s.t}</b><small className="flex items-center gap-1.5 text-[12px] text-tx2"><Avatar uid={s.uid} size={16} />{s.by} · {Math.floor((s.d || 0) / 60)}:{String((s.d || 0) % 60).padStart(2, '0')}</small></span>
            {s.uid === uid && <button type="button" aria-label="노래 빼기" onClick={() => dko.delSong(s.id)} className="press grid size-9 place-items-center rounded-[10px] text-tx3"><Ic n="trash" s={16} /></button>}
          </div>) }) : <p className="card rounded-card px-5 py-8 text-center text-[13.5px] text-tx2">아직 올라온 노래가 없어요. 첫 곡을 올려 보세요!</p>}</div>
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

/* ═══ 미니게임 ═══ */
export function GamePage({ g }: { g: 'stairs' | 'aim' | 'roulette' }) {
  const sc = useRef<HTMLDivElement>(null)
  return (
    <div ref={sc} className="pg dko-page h-full overflow-y-auto">
      <PageHead scroller={sc} title={g === 'stairs' ? '무한의 계단' : g === 'aim' ? '에임 연습' : '룰렛 · 주사위'} />
      <div className="px-5 pt-[calc(var(--sat)+66px)]">{g === 'stairs' ? <Stairs /> : g === 'aim' ? <Aim /> : <Roulette />}</div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}
function Board({ k }: { k: 'aim' | 'stairs' }) {
  const members = useStore(s => s.members), me: any = useStore(s => s.me)
  const L = Object.values(members).map((m: any) => ({ m, b: (m[k] || {}).best || 0 })).filter(x => x.b > 0).sort((a, b) => b.b - a.b).slice(0, 8)
  return (
    <div className="card mt-4 rounded-card p-4"><b className="flex items-center justify-between text-[15px] font-extrabold text-tx">크루 순위<small className="text-[12px] font-bold text-tx2">내 최고 {((me && me[k]) || {}).best || 0}</small></b>
      {L.length ? L.map((x, i) => <div key={x.m.id} className="mt-2.5 flex items-center gap-2.5 text-[13.5px]"><b className={cx('w-5 text-center', i < 3 ? 'text-acctx' : 'text-tx3')}>{i + 1}</b><Avatar m={x.m} size={26} /><span className="flex-1 truncate font-bold text-tx">{x.m.nick}</span><b className="tabular-nums text-tx">{x.b.toLocaleString()}</b></div>) : <p className="mt-2 text-[13px] text-tx2">첫 기록을 남겨 보세요!</p>}
      <p className="mt-3 text-[11.5px] text-tx3">하루 첫 판 +15 BP · 최고 기록 갱신 +10 D-ot</p>
    </div>
  )
}
/** 무한의 계단: 왼쪽 · 오른쪽을 맞게 눌러 한 칸씩. 시간이 줄어들어요 */
function Stairs() {
  const [st, setSt] = useState<'ready' | 'play' | 'over'>('ready')
  const [steps, setSteps] = useState<number[]>([]), [i, setI] = useState(0), [t, setT] = useState(1)
  const raf = useRef(0), last = useRef(0)
  const gen = (n: number, from = 0) => { const L: number[] = []; let x = from; for (let k = 0; k < n; k++) { x += Math.random() < .5 ? -1 : 1; L.push(x) } return L }
  const start = () => { setSteps(gen(400)); setI(0); setT(1); setSt('play'); last.current = performance.now(); vib(8) }
  useEffect(() => {
    if (st !== 'play') return
    const loop = (now: number) => { const dt = (now - last.current) / 1000; last.current = now; setT(v => { const nv = v - dt * (0.16 + Math.min(.5, i * .004)); if (nv <= 0) { setSt('over'); return 0 } return nv }); raf.current = requestAnimationFrame(loop) }
    raf.current = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf.current)
  }, [st, i])
  useEffect(() => { if (st === 'over') { vib([20, 40, 20]); dko.finishGame('stairs', i) } }, [st])
  const go = (d: -1 | 1) => { if (st !== 'play') return; const prev = i ? steps[i - 1] : 0; if (steps[i] - prev === d) { setI(n => n + 1); setT(v => Math.min(1, v + .07)); vib(4) } else setSt('over') }
  const cx0 = i ? steps[i - 1] : 0
  return (
    <div>
      <div className="game-box relative h-[360px] overflow-hidden rounded-hero">
        <div className="absolute inset-x-0 top-3 z-10 mx-4 h-2 overflow-hidden rounded-[4px] bg-white/15"><i className="block h-full rounded-[4px] bg-[#F4D6B0]" style={{ width: t * 100 + '%' }} /></div>
        <b className="absolute right-4 top-7 z-10 text-[40px] font-black tabular-nums text-white">{i}</b>
        {steps.slice(Math.max(0, i - 4), i + 9).map((x, k) => { const idx = Math.max(0, i - 4) + k, dy = idx - i; return <i key={idx} className={cx('absolute h-3.5 w-14 rounded-[5px] transition-all duration-150', idx < i ? 'bg-white/25' : 'bg-[#D97706]')} style={{ left: `calc(50% + ${(x - cx0) * 56 - 28}px)`, bottom: 70 + dy * 34 }} /> })}
        <span className="absolute bottom-[86px] left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-[11px] bg-white text-[18px]">🦊</span>
        {st !== 'play' && <div className="absolute inset-0 z-20 grid place-items-center bg-black/45 backdrop-blur-[2px]"><div className="text-center"><b className="block text-[22px] font-black text-white">{st === 'over' ? i + '칸 올라갔어요' : '무한의 계단'}</b><p className="mt-1 text-[13px] text-white/75">다음 계단이 있는 쪽을 눌러요</p><Btn v="white" className="mt-4" onClick={start}>{st === 'over' ? '다시 하기' : '시작'}</Btn></div></div>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5"><button type="button" onPointerDown={() => go(-1)} className="game-btn press h-20 rounded-hero text-[17px] font-black text-tx"><Ic n="chevL" s={26} w={3} /></button><button type="button" onPointerDown={() => go(1)} className="game-btn press h-20 rounded-hero text-[17px] font-black text-tx"><Ic n="chevR" s={26} w={3} /></button></div>
      <Board k="stairs" />
    </div>
  )
}
/** 에임 연습: 30초 동안 나타나는 과녁을 맞혀요 (작고 빠를수록 점수 ↑) */
function Aim() {
  const [st, setSt] = useState<'ready' | 'play' | 'over'>('ready')
  const [sc, setSc] = useState(0), [hit, setHit] = useState(0), [miss, setMiss] = useState(0), [left, setLeft] = useState(30)
  const [tg, setTg] = useState({ x: 50, y: 50, r: 26, at: 0 })
  const box = useRef<HTMLDivElement>(null)
  const next = (n: number) => setTg({ x: 10 + Math.random() * 80, y: 12 + Math.random() * 76, r: Math.max(14, 28 - n * .4), at: performance.now() })
  useEffect(() => { if (st !== 'play') return; const t = setInterval(() => setLeft(v => { if (v <= 1) { setSt('over'); return 0 } return v - 1 }), 1000); return () => clearInterval(t) }, [st])
  useEffect(() => { if (st === 'over') dko.finishGame('aim', sc) }, [st])
  const start = () => { setSc(0); setHit(0); setMiss(0); setLeft(30); next(0); setSt('play') }
  const shoot = (e: React.PointerEvent) => {
    if (st !== 'play') return; const b = box.current!.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * 100, py = (e.clientY - b.top) / b.height * 100
    const dx = (px - tg.x) * b.width / 100, dy = (py - tg.y) * b.height / 100, d = Math.hypot(dx, dy)
    if (d <= tg.r) { const ms = performance.now() - tg.at; setSc(v => v + Math.round(100 + Math.max(0, 900 - ms) / 6 + (tg.r - d) * 3)); setHit(h => { next(h + 1); return h + 1 }); vib(6) } else { setMiss(m => m + 1); setSc(v => Math.max(0, v - 20)) }
  }
  return (
    <div>
      <div ref={box} onPointerDown={shoot} className="game-box relative h-[380px] touch-none select-none overflow-hidden rounded-hero">
        <div className="absolute inset-x-4 top-3 z-10 flex items-center justify-between text-white"><b className="text-[28px] font-black tabular-nums">{sc.toLocaleString()}</b><span className="text-[13px] font-bold text-white/80">{left}초 · {hit + miss ? Math.round(hit / (hit + miss) * 100) : 0}%</span></div>
        {st === 'play' && <span key={tg.at} className="aim-tg absolute" style={{ left: tg.x + '%', top: tg.y + '%', width: tg.r * 2, height: tg.r * 2, marginLeft: -tg.r, marginTop: -tg.r }} />}
        {st !== 'play' && <div className="absolute inset-0 z-20 grid place-items-center bg-black/45 backdrop-blur-[2px]"><div className="text-center"><b className="block text-[22px] font-black text-white">{st === 'over' ? sc.toLocaleString() + '점' : '에임 연습'}</b><p className="mt-1 text-[13px] text-white/75">{st === 'over' ? '명중 ' + hit + ' · 빗나감 ' + miss : '30초 · 빨리, 가운데를 맞힐수록 점수가 커요'}</p><Btn v="white" className="mt-4" onClick={start}>{st === 'over' ? '다시 하기' : '시작'}</Btn></div></div>}
      </div>
      <Board k="aim" />
    </div>
  )
}
/** 룰렛: 맵 · 영웅 · 벌칙 · 직접 적기 */
function Roulette() {
  const [k, setK] = useState<'map' | 'hero' | 'own'>('map'), [own, setOwn] = useState('라면 사기\n노래 한 곡\n내전 탱커 하기')
  const [res, setRes] = useState<string | null>(null), [spin, setSpin] = useState(false), [rot, setRot] = useState(0)
  const L = k === 'map' ? MAPS : k === 'hero' ? HEROES : own.split('\n').map(x => x.trim()).filter(Boolean)
  const go = () => { if (spin || !L.length) return; const i = Math.floor(Math.random() * L.length); setSpin(true); setRes(null); setRot(r => r + 1440 + Math.random() * 360); vib(10); setTimeout(() => { setRes(L[i]); setSpin(false); vib([10, 40, 20]) }, 1900) }
  return (
    <div>
      <Seg value={k} onChange={(v: any) => { setK(v); setRes(null) }} options={[{ value: 'map', label: '맵' }, { value: 'hero', label: '영웅' }, { value: 'own', label: '직접 적기' }]} />
      {k === 'own' && <textarea value={own} onChange={e => setOwn(e.target.value.slice(0, 400))} rows={4} placeholder="한 줄에 하나씩" className="mt-3 w-full resize-none rounded-[14px] bg-fill p-3.5 text-[14px] text-tx outline-none ring-1 ring-line focus:ring-acc" />}
      <div className="mt-5 grid place-items-center">
        <span className="roul relative grid size-[230px] place-items-center rounded-full" style={{ transform: `rotate(${rot}deg)`, transition: spin ? 'transform 1.9s cubic-bezier(.15,.85,.2,1)' : 'none' }}>
          {Array.from({ length: 12 }).map((_, i) => <i key={i} className="absolute left-1/2 top-2 h-[107px] w-[2px] origin-bottom -translate-x-1/2 bg-white/15" style={{ transform: `rotate(${i * 30}deg)` }} />)}
        </span>
        <span className="pointer-events-none absolute grid size-[230px] place-items-center"><span className="grid size-[120px] place-items-center rounded-[34px] bg-[var(--c-card)] px-2 text-center shadow-xl ring-1 ring-line"><b key={res || 'q'} className={cx('text-[17px] font-black leading-tight text-tx', res && 'drop-reveal')}>{res || (spin ? '…' : '?')}</b></span></span>
      </div>
      <Btn v="acc" className="mt-6 w-full" disabled={spin || !L.length} onClick={go}>{spin ? '돌아가는 중…' : '돌리기 · ' + L.length + '개 중 하나'}</Btn>
    </div>
  )
}
