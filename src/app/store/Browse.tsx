// 앱 · 게임 탭: 분류 칩(가로로 밀어 보기) · 대표 작품 · 인기 순위 · 전체(고르기)
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useStore } from '@/lib/store'
import { avg, catL, isGame, nStars, rank, type Work } from '@/lib/core'
import { AppIcon, AppRow, Empty, GetPill, Gly, Select, SectionHead, cx, vib } from '../kit'
import { Ic } from '../icons'
import { GlassLens } from '@/components/liquid-glass'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { FilterChips, FilterMenu, applyF, loadF, saveF, useFilterData, type F } from '../shared/Filter'

type Chip = { value: string; label: string; icon: string; c: string }
const APP_CATS: Chip[] = [{ value: 'all', label: '전체', icon: 'grid', c: '#B9DEFF' }, { value: 'tool', label: '도구', icon: 'wrench', c: '#5BAFF9' }, { value: 'art', label: '아트', icon: 'palette', c: '#FF8FC0' }, { value: 'web', label: '웹사이트', icon: 'globe', c: '#4FD6C8' }, { value: 'lab', label: '실험', icon: 'flask', c: '#8BE36B' }]
const GAME_CATS: Chip[] = [{ value: 'all', label: '전체', icon: 'game', c: '#B9DEFF' }, { value: 'hot', label: '인기', icon: 'flame', c: '#FF8A4C' }, { value: 'new', label: '새로 나온', icon: 'sparkle', c: '#FFD36B' }, { value: 'pick', label: '크루 픽', icon: 'badge', c: '#5BAFF9' }, { value: 'free', label: '무료', icon: 'gift', c: '#8BE36B' }]
const GENRE: Record<string, [string, string]> = { 레이싱: ['flag', '#E8EEF6'], 에임: ['spark', '#FF6B6B'], 연습: ['spark', '#FF6B6B'], 음악: ['music', '#7EE08A'], 멀티: ['users', '#6FC3FF'], 파티: ['users', '#6FC3FF'], 내전: ['trophy', '#FF7A7A'], 아케이드: ['rocket', '#FFE066'], 액션: ['flame', '#FF9B5A'], 아트: ['brush', '#FF8FC0'], 실험: ['flask', '#8BE36B'] }
const tagChips = (L: Work[], skip: string[]): Chip[] => {
  const n: Record<string, number> = {}
  L.forEach(w => (w.tags || []).forEach(t => { if (!skip.includes(t)) n[t] = (n[t] || 0) + 1 }))
  return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 8).map(t => ({ value: '#' + t, label: t, icon: GENRE[t] ? GENRE[t][0] : 'hash', c: GENRE[t] ? GENRE[t][1] : '#9CC0E6' }))
}

function Chips({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: Chip[] }) {
  // 분류: 유리 렌즈(GlassLens)가 고른 칸으로 미끄러지며 지나가는 칩들을 비춰요. 바깥은 옆으로 밀리고, 안쪽 줄이 렌즈의 집이에요.
  const row = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const r = row.current; if (!r) return
    const el = r.querySelector<HTMLElement>('[aria-selected=true]'); if (!el) return
    const sl = r.scrollLeft, vw = r.clientWidth, x = el.offsetLeft, w = el.offsetWidth
    if (x < sl + 24 || x + w > sl + vw - 24) r.scrollTo({ left: x - vw / 2 + w / 2, behavior: 'smooth' })
  }, [value])
  return (
    <div ref={row} className="cat-row no-bar -mt-1 overflow-x-auto overflow-y-hidden overscroll-x-contain px-5 pb-3 pt-2">
      <div role="tablist" aria-label="분류" data-glass-host="" className="cat-track relative isolate flex w-max gap-2 py-[3px]">
        <GlassLens value={value} />
        {options.map((o, i) => {
          const on = o.value === value
          return (
            <button key={o.value} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { onChange(o.value); vib(5) } }}
              className={cx('cat-chip rise relative flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-btn pl-1.5 pr-4 text-[14.5px] font-bold outline-none transition-colors duration-300', on ? 'on text-[#06224A] [[data-glass-traveling]_&]:text-tx' : 'text-tx')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
              {on && <span data-glass-highlight="" className="absolute inset-0 rounded-btn bg-[#CFE7FF] transition-opacity duration-150 [[data-glass-moving]_&]:opacity-0" />}
              <span className="relative z-20 grid size-[30px] place-items-center rounded-[10px] transition-colors duration-300" style={{ background: on ? 'rgba(5,38,89,.92)' : 'color-mix(in oklab, ' + o.c + ' 16%, transparent)', color: o.c }}><Ic n={o.icon} s={16} w={2.1} /></span>
              <span className="relative z-20">{o.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
export const SORTS: { value: string; label: string; icon: string }[] = [{ value: 'rec', label: '추천순', icon: 'sparkle' }, { value: 'hot', label: '많이 연 순', icon: 'flame' }, { value: 'new', label: '최신순', icon: 'clock' }, { value: 'star', label: '평점순', icon: 'star' }, { value: 'name', label: '이름순', icon: 'text' }]
export function sortBy(L: Work[], k: string | null) {
  const A = [...L]
  if (k === 'hot') return A.sort((a, b) => (+(b.plays || 0)) - (+(a.plays || 0)))
  if (k === 'new') return A.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  if (k === 'star') return A.sort((a, b) => avg(b) - avg(a) || nStars(b) - nStars(a))
  if (k === 'name') return A.sort((a, b) => String(a.title).localeCompare(String(b.title), 'ko'))
  return rank(A)
}

export default function Browse({ kind }: { kind: 'app' | 'game' }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const [cat, setCat] = useState('all')
  const [so, setSo] = useState<string>(() => localStorage.getItem('t3-sort') || 'rec')
  const [f, setF0] = useState<F>(() => loadF(kind))
  const setF = (x: F) => { setF0(x); saveF(kind, x) }
  const { studios, uid } = useFilterData()
  const base = works.filter(w => (kind === 'game' ? isGame(w) : !isGame(w)))
  const fixed = kind === 'game' ? GAME_CATS : APP_CATS
  const chips = [...fixed, ...tagChips(base, fixed.map(x => x.label))]
  let L = base
  if (cat.startsWith('#')) L = base.filter(w => (w.tags || []).includes(cat.slice(1)))
  else if (kind === 'app' && cat !== 'all') L = base.filter(w => w.cat === cat)
  if (kind === 'game') { if (cat === 'pick') L = base.filter(w => w.pick); if (cat === 'free') L = base.filter(w => !w.price); if (cat === 'new') L = [...base].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) }
  const R = rank(L), feat = R[0]
  const all = sortBy(applyF(L, f, studios, uid), cat === 'new' ? 'new' : so)
  const name = kind === 'game' ? '게임' : '앱'
  return (
    <>
      <Head title={name} />
      <Chips value={cat} onChange={setCat} options={chips} />
      <div key={cat} className="cat-in">
        {!L.length ? <Empty icon={kind === 'game' ? 'game' : 'grid'} t={'이 분류에는 아직 ' + name + '이 없어요'} sub="SPACE에서 올리면 바로 나와요." /> : (
          <>
            {feat && <Feature w={feat} label={cat === 'all' ? '지금 가장 많이 여는 ' + name : (cat.startsWith('#') ? cat.slice(1) : chips.find(c => c.value === cat)?.label || catL(feat.cat)) + ' 1위'} />}
            {R.length > 3 && <section className="mt-9"><SectionHead t={name + ' 인기 순위'} onMore={() => nav.list(name + ' 인기 순위', R, true)} />{R.slice(0, 5).map((w, i) => <AppRow key={w.id} w={w} i={i} rank={i + 1} onOpen={nav.openApp} onRun={nav.run} />)}</section>}
            <section className="mt-9">
              <div className="mb-2 flex items-center justify-between gap-3 px-5">
                <h2 className="text-[22px] font-extrabold tracking-[-0.025em] text-tx">모든 {name} <small className="ml-1 text-[14px] font-bold text-tx3">{all.length}</small></h2>
                <FilterMenu f={f} setF={setF} so={so} setSo={v => { setSo(v); try { localStorage.setItem('t3-sort', v) } catch { } }} />
              </div>
              <div className="px-5"><FilterChips f={f} setF={setF} /></div>
              <div key={JSON.stringify(f) + so}>{all.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</div>
              {!all.length && <Empty icon="search" t="조건에 맞는 작품이 없어요" sub="필터를 하나씩 꺼 보세요." />}
            </section>
          </>
        )}
      </div>
    </>
  )
}

function Feature({ w, label }: { w: Work; label: string }) {
  const nav = useNav()
  const C = (w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  return (
    <div className="rise mt-5 px-5" style={{ '--d': '40ms' } as CSSProperties}>
      <p className="mb-2 text-[12.5px] font-extrabold uppercase tracking-[0.1em] text-tx2">{label}</p>
      <div role="button" tabIndex={0} onClick={e => nav.openApp(w, { from: e.currentTarget })} className="press-soft rim relative h-[230px] cursor-pointer overflow-hidden rounded-hero" style={{ background: `linear-gradient(160deg, ${C[0]} -30%, ${C[1]} 65%)` }}>
        <span aria-hidden className="absolute -left-20 -top-24 size-[300px] rounded-full opacity-70" style={{ background: `radial-gradient(circle, ${C[0]}, transparent 70%)` }} />
        <span aria-hidden className="hero-gly absolute right-8 top-6 text-[96px] text-white drop-shadow-[0_16px_24px_rgba(0,0,0,.35)]"><Gly e={w.cover && w.cover.e} /></span>
        <div className="glass absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-card p-3" style={{ background: 'rgba(2,8,20,.42)' }}>
          <AppIcon w={w} size={46} />
          <span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-extrabold text-white">{w.title}</b><span className="block truncate text-[13px] text-white/70">{(w.desc || '').split('\n')[0]}</span></span>
          <GetPill w={w} onRun={nav.run} className="!bg-white !text-[#0A1F44]" />
        </div>
      </div>
    </div>
  )
}
