// SPACE 분석: 통계(오늘 · 7일 · 다시 찾은 크루 · 평균 별점 · 팔로워, 14일 막대, 작품별 추이, 테스터) / 피드백(답글 · 반영 완료 · 테스트 표시)
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { space, useStore } from '@/lib/store'
import { PHASE, ago, avg, dayLabel, fnum, nStars, nTesters, returning, roadOf, series, sumSeries, type Comment, type Phase, type Road, type Studio, type Work } from '@/lib/core'
import { AppIcon, Avatar, Empty, FIELD, Seg, Select, Sort, cx, nickOf, vib } from '../kit'
import { Ic } from '../icons'
import { GlassLens } from '@/components/liquid-glass'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { NoStudio, StudioSwitch, useCur } from './common'

export default function Stats() {
  const { S } = useCur()
  const cms = useStore(s => s.cms), works = useStore(s => s.works), uid = useStore(s => s.uid)
  const [v, setV] = useState<'stat' | 'fb'>('stat')
  useEffect(() => { const f = (e: Event) => setV((e as CustomEvent).detail); window.addEventListener('e3-stats', f); return () => window.removeEventListener('e3-stats', f) }, [])
  if (!S) return <><Head title="분석" /><NoStudio what="통계와 피드백" /></>
  const ids = new Set([...works.filter(w => w.studio === S.id).map(w => w.id), 'test:' + S.id])
  const nOpen = cms.filter(c => ids.has(c.w) && c.fb && c.st !== 'done' && c.uid !== uid).length
  return (
    <>
      <Head title="분석" sub={S.name} right={<StudioSwitch S={S} />} />
      <div className="px-5"><Seg value={v} onChange={setV} options={[{ value: 'stat', label: <><Ic n="chart" s={15} />통계</> }, { value: 'fb', label: <><Ic n="inbox" s={15} />피드백</>, n: nOpen || undefined }]} /></div>
      <div key={v} className="swap-in">{v === 'stat' ? <Numbers S={S} /> : <Feedback S={S} />}</div>
    </>
  )
}

/** 숫자가 0에서 올라가요 (처음 보일 때 한 번) */
export function Count({ n, d = 0, className = '' }: { n: number; d?: number; className?: string }) {
  const [x, setX] = useState(0); const from = useRef(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setX(n); return }
    const a = from.current, t0 = performance.now(), D = 700; let r = 0
    const f = (t: number) => { const k = Math.min(1, (t - t0) / D); const e = 1 - Math.pow(1 - k, 3); setX(a + (n - a) * e); if (k < 1) r = requestAnimationFrame(f); else from.current = n }
    r = requestAnimationFrame(f); return () => cancelAnimationFrame(r)
  }, [n])
  return <span className={cx('tabular-nums', className)}>{d ? x.toFixed(d) : fnum(Math.round(x))}</span>
}

const DAYS = 14
function Numbers({ S }: { S: Studio }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms)
  const nav = useNav()
  const W = works.filter(w => w.studio === S.id)
  const [pick, setPick] = useState<string>('all')
  if (!W.length) return <Empty icon="chart" t="아직 셀 작품이 없어요" sub="작품을 올리면 하루하루 몇 명이 열었는지 여기서 봐요."><button type="button" onClick={() => nav.edit()} className="btn btn-acc mt-5"><Ic n="plus" s={18} w={2.4} />작품 올리기</button></Empty>
  const sel = pick === 'all' ? W : W.filter(w => w.id === pick)
  const ser = sumSeries(sel, DAYS)
  const today = ser[DAYS - 1], wk = ser.slice(-7).reduce((a, b) => a + b, 0), prevWk = ser.slice(0, 7).reduce((a, b) => a + b, 0)
  const ret = sel.reduce((a, w) => a + returning(w), 0)
  const rated = sel.filter(w => nStars(w)); const star = rated.length ? rated.reduce((a, w) => a + avg(w) * nStars(w), 0) / rated.reduce((a, w) => a + nStars(w), 0) : 0
  const F = Object.values(S.followers || {}) as number[]; const fol7 = F.filter(t => Date.now() - t < 7 * 86400000).length
  const delta = prevWk ? Math.round((wk - prevWk) / prevWk * 100) : 0
  const max = Math.max(1, ...ser)
  const ids = new Set(sel.map(w => w.id))
  const fbN = cms.filter(c => ids.has(c.w) && c.fb).length, fbOpen = cms.filter(c => ids.has(c.w) && c.fb && c.st !== 'done').length
  const tests = roadOf(S).filter(x => x.st === 'test')
  return (
    <div className="mt-4 px-5">
      {W.length > 1 && <div className="no-bar -mx-5 mb-3 overflow-x-auto px-5"><div role="tablist" aria-label="작품 고르기" data-glass-host="" className="relative isolate flex w-max gap-1 rounded-btn bg-fill p-1 ring-1 ring-line">
        <GlassLens value={pick} />
        {[{ id: 'all', title: '전체' } as Work, ...W].map(w => { const on = pick === w.id; return (
          <button key={w.id} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { setPick(w.id); vib(5) } }} className={cx('relative flex h-9 shrink-0 items-center gap-1.5 rounded-ctl pl-1.5 pr-3 text-[13px] font-bold outline-none transition-colors duration-300', on ? 'text-tx [[data-glass-traveling]_&]:text-tx3' : 'text-tx3', w.id === 'all' && 'pl-3')}>
            {on && <span data-glass-highlight="" className="seg-hl absolute inset-0 rounded-ctl [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 flex items-center gap-1.5">{w.id !== 'all' && <AppIcon w={w} size={24} />}{w.title}</span></button>) })}</div></div>}
      <div className="grid grid-cols-2 gap-2.5">
        {[{ l: '오늘 연 크루', n: today, ic: 'play', s: '한 사람 하루 한 번' }, { l: '최근 7일', n: wk, ic: 'calendar', s: prevWk ? (delta >= 0 ? '+' : '') + delta + '% · 지난주보다' : '지난주 기록 없음', up: delta >= 0 }, { l: '다시 찾은 크루', n: ret, ic: 'refresh', s: '이틀 이상 연 사람' }, { l: '평균 별점', n: star, d: 1, ic: 'star', s: rated.length ? '평가 ' + rated.reduce((a, w) => a + nStars(w), 0) + '개' : '아직 평가 없음' }].map((k, i) => (
          <div key={k.l} className="card rise rounded-card p-3.5" style={{ '--d': i * 45 + 'ms' } as CSSProperties}>
            <span className="flex items-center gap-1.5 text-[12px] font-bold text-tx2"><Ic n={k.ic} s={13} className="text-acctx" />{k.l}</span>
            <b className="mt-1.5 block text-[28px] font-black leading-none tracking-[-0.03em] text-tx"><Count n={k.n} d={k.d} /></b>
            <small className={cx('mt-1 block truncate text-[11.5px] font-semibold', k.up === false ? 'text-bad' : k.up ? 'text-ok' : 'text-tx3')}>{k.s}</small>
          </div>))}
      </div>
      {/* 14일 막대 */}
      <div className="card rise mt-3 rounded-card p-4" style={{ '--d': '180ms' } as CSSProperties}>
        <div className="flex items-end justify-between"><b className="text-[15px] font-extrabold text-tx">날마다 연 크루</b><small className="text-[12px] font-semibold text-tx3">최근 {DAYS}일</small></div>
        <div className="mt-4 flex h-[120px] items-end gap-[5px]" key={pick}>
          {ser.map((v, i) => (
            <span key={i} className="group relative flex h-full flex-1 flex-col justify-end">
              <span className={cx('bar-grow block w-full rounded-[4px]', i === DAYS - 1 ? 'bg-acc' : 'bg-acc/35')} style={{ height: Math.max(3, v / max * 100) + '%', animationDelay: i * 28 + 'ms' }} />
              {(i === DAYS - 1 || v === max) && <small className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10.5px] font-black tabular-nums text-tx">{v}</small>}
            </span>))}
        </div>
        <div className="mt-1.5 flex justify-between text-[10.5px] font-semibold text-tx3"><span>{dayLabel(DAYS - 1)}</span><span>{dayLabel(7)}</span><span>오늘</span></div>
      </div>
      {/* 작품별 */}
      {pick === 'all' && W.length > 1 && <div className="card rise mt-3 rounded-card p-2" style={{ '--d': '240ms' } as CSSProperties}>
        {[...W].sort((a, b) => series(b, 7).reduce((x, y) => x + y, 0) - series(a, 7).reduce((x, y) => x + y, 0)).map(w => { const s = series(w, DAYS); const t7 = s.slice(-7).reduce((a, b) => a + b, 0); return (
          <button key={w.id} type="button" onClick={() => setPick(w.id)} className="press-soft flex w-full items-center gap-3 rounded-btn p-2 text-left">
            <AppIcon w={w} size={38} /><span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{w.title}</b><small className="text-[12px] text-tx2">7일 {fnum(t7)}명 · 누적 {fnum(w.plays || 0)}회</small></span>
            <Spark v={s} />
          </button>) })}
      </div>}
      {/* 팔로워 · 피드백 · 테스터 */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {[{ l: '팔로워', n: F.length, s: fol7 ? '+' + fol7 + ' · 7일' : '이번 주 그대로', ic: 'users' }, { l: '피드백', n: fbN, s: fbOpen ? '열림 ' + fbOpen : '모두 처리', ic: 'inbox', go: () => window.dispatchEvent(new CustomEvent('e3-stats', { detail: 'fb' })) }, { l: '테스터', n: tests.reduce((a, x) => a + nTesters(x), 0), s: tests.filter(x => x.rec).length ? '모집 ' + tests.filter(x => x.rec).length + '개' : '모집 없음', ic: 'flask', go: () => nav.setSTab('road') }].map((k, i) => (
          <button key={k.l} type="button" disabled={!k.go} onClick={k.go} className="card rise press-soft rounded-card p-3 text-left" style={{ '--d': 300 + i * 40 + 'ms' } as CSSProperties}>
            <Ic n={k.ic} s={16} className="text-acctx" /><b className="mt-1.5 block text-[22px] font-black leading-none text-tx"><Count n={k.n} /></b><small className="mt-1 block truncate text-[11px] font-semibold text-tx2">{k.l} · {k.s}</small>
          </button>))}
      </div>
      {tests.length > 0 && <div className="card rise mt-3 rounded-card p-4" style={{ '--d': '420ms' } as CSSProperties}>
        <b className="text-[15px] font-extrabold text-tx">테스트 중</b>
        {tests.map(x => { const c = x.ph ? PHASE[x.ph].c : '#C4A6FF'; const n = cms.filter(m => m.rd === x.id).length; return (
          <div key={x.id} className="mt-3 flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-[11px] font-black text-[#1A1030]" style={{ background: c }}>{x.ph ? PHASE[x.ph].l.slice(0, 2) : '테'}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-bold text-tx">{x.t}</b><small className="text-[12px] text-tx2">테스터 {nTesters(x)}{x.cap ? '/' + x.cap : ''}명 · 피드백 {n}개{x.tb ? ' · 빌드 v' + x.tb.v : ' · 빌드 없음'}</small></span>
            <span className="flex -space-x-1.5">{Object.keys(x.ts || {}).slice(0, 3).map(u => <Avatar key={u} uid={u} size={22} ring />)}</span>
          </div>) })}
      </div>}
    </div>
  )
}

/** 작은 추이 선 (최근 14일) */
function Spark({ v }: { v: number[] }) {
  const m = Math.max(1, ...v), W = 72, H = 26
  const pts = v.map((y, i) => [i / (v.length - 1) * W, H - 2 - y / m * (H - 4)])
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')
  const up = v.slice(-7).reduce((a, b) => a + b, 0) >= v.slice(0, 7).reduce((a, b) => a + b, 0)
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="shrink-0 overflow-visible"><path d={d + `L${W} ${H}L0 ${H}Z`} fill={up ? 'var(--c-acc)' : 'var(--c-tx3)'} opacity=".12" /><path d={d} fill="none" stroke={up ? 'var(--c-acctx)' : 'var(--c-tx3)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="spark-draw" /></svg>
}

/* ── 피드백 ── */
const T: Record<string, [string, string, string]> = { idea: ['제안', '#FFC46B', 'idea'], bug: ['버그', '#FF8A9A', 'flag'], love: ['칭찬', '#F9A8D4', 'heart'], rv: ['리뷰', '#22D3EE', 'star'] }
const VIEW = [{ value: 'open', label: '처리할 것', icon: 'inbox' }, { value: 'all', label: '전체', icon: 'layers' }, { value: 'test', label: '테스트에서', icon: 'flask' }, { value: 'bug', label: '버그', icon: 'flag' }, { value: 'idea', label: '제안', icon: 'idea' }, { value: 'love', label: '칭찬', icon: 'heart' }, { value: 'rv', label: '리뷰', icon: 'star' }, { value: 'done', label: '반영 완료', icon: 'check' }]
export function Feedback({ S }: { S: Studio }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid)
  const [v, setV] = useState('open')
  const W = works.filter(w => w.studio === S.id); const ids = new Set([...W.map(w => w.id), 'test:' + S.id])
  const all = cms.filter(c => ids.has(c.w) && !c.re)
  const kind = (c: Comment) => c.fb || 'rv'
  const L = all.filter(c => v === 'all' ? true : v === 'open' ? (c.fb ? c.st !== 'done' : !cms.some(r => r.re === c.id && r.uid === uid)) && c.uid !== uid : v === 'done' ? c.st === 'done' : v === 'test' ? !!c.bt : kind(c) === v)
    .sort((a, b) => Object.keys(b.ups || {}).length - Object.keys(a.ups || {}).length || b.at - a.at)
  const n = (k: string) => all.filter(c => kind(c) === k).length
  return (
    <div className="mt-4">
      <div className="no-bar flex gap-2 overflow-x-auto px-5">{(['bug', 'idea', 'love', 'rv'] as const).map((k, i) => (
        <button key={k} type="button" onClick={() => setV(k)} className={cx('press rise flex shrink-0 items-center gap-2.5 rounded-card px-3.5 py-3 text-left transition-shadow', v === k ? 'card rim-acc' : 'card')} style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
          <span className="grid size-9 place-items-center rounded-ctl" style={{ color: T[k][1], background: T[k][1] + '22' }}><Ic n={T[k][2]} s={18} /></span>
          <span><b className="block text-[19px] font-black leading-none tabular-nums text-tx">{n(k)}</b><small className="text-[12px] font-bold text-tx2">{T[k][0]}</small></span>
        </button>))}</div>
      <div className="mt-4 flex items-center justify-between px-5"><span className="text-[14px] font-bold text-tx2">{L.length}개</span><Sort label="피드백 보기" value={v} onChange={setV} options={VIEW} /></div>
      <div className="mt-3 flex flex-col gap-2.5 px-5">
        {L.map((c, i) => <FbItem key={c.id} c={c} i={i} rd={c.rd ? roadOf(S).find(r => r.id === c.rd) : undefined} w={W.find(x => x.id === c.w)!} replies={cms.filter(r => r.re === c.id).sort((a, b) => a.at - b.at)} star={(W.find(x => x.id === c.w)?.stars || {})[c.uid]} />)}
        {!L.length && <Empty icon={v === 'open' ? 'inbox' : 'chat'} mood={v === 'open' ? 'happy' : 'calm'} t={v === 'open' ? '처리할 피드백이 없어요' : '여기엔 아직 없어요'} sub={v === 'open' ? '깔끔해요! 새 피드백이 오면 여기에 모여요.' : undefined} />}
      </div>
    </div>
  )
}
function FbItem({ c, w, replies, star, i, rd }: { c: Comment; w: any; replies: Comment[]; star?: number; i: number; rd?: Road }) {
  const members = useStore(s => s.members), me = useStore(s => s.me)
  const [open, setOpen] = useState(false), [t, setT] = useState(''), [busy, setBusy] = useState(false)
  const k = c.fb || 'rv', done = c.st === 'done'
  return (
    <div className={cx('card rise rounded-card p-3.5 transition-opacity', done && 'opacity-75')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2">
        <Avatar uid={c.uid} size={28} />
        <span className="flex items-center gap-1 rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: T[k][1], background: T[k][1] + '22' }}><Ic n={T[k][2]} s={11} w={2.4} />{T[k][0]}</span>
        {c.bt && PHASE[c.bt as Phase] && <span className="rounded-tag px-1.5 py-0.5 text-[10.5px] font-black text-[#1A1030]" style={{ background: PHASE[c.bt as Phase].c }}>{PHASE[c.bt as Phase].l}</span>}
        {star ? <span className="flex items-center gap-0.5 text-[11.5px] font-bold text-gold"><Ic n="star" s={11} fill />{star}</span> : null}
        <small className="min-w-0 flex-1 truncate text-[12px] text-tx3">{nickOf(members, c.uid, me)} · {ago(c.at)}</small>
        {Object.keys(c.ups || {}).length > 0 && <small className="flex items-center gap-0.5 text-[11.5px] font-bold text-acctx"><Ic n="arrowUp" s={11} w={2.6} />{Object.keys(c.ups || {}).length}</small>}
      </div>
      <p className={cx('mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed', done ? 'text-tx3 line-through' : 'text-tx')}>{c.t}</p>
      {w ? <span className="mt-2 flex items-center gap-2"><AppIcon w={w} size={20} /><small className="truncate text-[12px] font-semibold text-tx2">{w.title}{rd ? ' · ' + rd.t : ''}</small></span>
        : rd ? <span className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-tx2"><Ic n="flask" s={13} />{rd.t}</span> : null}
      {replies.map(r => <p key={r.id} className="mt-2 flex gap-1.5 rounded-btn bg-fill px-3 py-2 text-[13.5px] leading-snug text-tx"><Ic n="reply" s={14} className="mt-0.5 shrink-0 -scale-x-100 text-acctx" /><span><b className="mr-1 text-[12px] text-acctx">{nickOf(members, r.uid, me)}</b>{r.t}</span></p>)}
      {open && <form onSubmit={async e => { e.preventDefault(); if (busy) return; setBusy(true); const ok = await space.reply(c, t); setBusy(false); if (ok) { setT(''); setOpen(false) } }} className="swap-in mt-2.5 flex gap-2">
        <input autoFocus value={t} onChange={e => setT(e.target.value.slice(0, 300))} placeholder="고마워요! 다음 버전에 넣을게요" className={FIELD + ' h-11 text-[15px]'} />
        <button type="submit" disabled={!t.trim() || busy} aria-label="보내기" className="ibtn btn-acc !size-11 text-white disabled:opacity-40"><Ic n="send" s={17} fill /></button>
      </form>}
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={() => setOpen(o => !o)} className="btn sm btn-fill"><Ic n="reply" s={14} />답글</button>
        {c.fb && <button type="button" onClick={() => { space.fbDone(c, !done); vib(done ? 6 : [6, 24, 10]) }} className={cx('btn sm', done ? 'btn-fill' : 'bg-ok/15 text-ok')}>{done ? <><Ic n="refresh" s={14} />다시 열기</> : <><Ic n="check" s={14} w={2.6} />반영 완료</>}</button>}
      </div>
    </div>
  )
}

