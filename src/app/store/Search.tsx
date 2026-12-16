// 검색: 앱 · 게임 · 스튜디오 · 태그를 한 칸에서 (치는 대로 바로) · 최근 · 태그 · 둘러보기
import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { useStore } from '@/lib/store'
import { isGame, pick, rank } from '@/lib/core'
import { AppRow, SectionHead, StudioLogo, cx } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { FilterChips, FilterMenu, applyF, loadF, saveF, useFilterData, type F } from '../shared/Filter'
import { sortBy } from './Browse'

type Recent = { l: string; v: string; layer: string }
const getRq = (): Recent[] => { try { return JSON.parse(localStorage.getItem('t3-rq') || '[]') } catch { return [] } }
const BROWSE: [string, string, string, string, string][] = [['apps', '앱 인기 순위', 'grid', '#1579E6', '#0A1F44'], ['games', '게임 인기 순위', 'game', '#5BAFF9', '#0D3E7C'], ['new', '새로 나온', 'sparkle', '#B9DEFF', '#1579E6'], ['pick', '크루 픽', 'badge', '#1579E6', '#020814'], ['tool', '도구', 'wrench', '#5BAFF9', '#0A1F44'], ['art', '아트', 'palette', '#F9A8D4', '#0D3E7C'], ['web', '웹사이트', 'globe', '#4FD6C8', '#0A1F44'], ['lab', '실험', 'flask', '#8BE36B', '#0D3E7C']]
const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '')

export default function Search() {
  const works = useStore(s => s.works), studios = useStore(s => s.studios)
  const nav = useNav()
  const [q, setQ] = useState(''), [focus, setFocus] = useState(false)
  const [rq, setRq] = useState<Recent[]>(getRq)
  const [f, setF0] = useState<F>(() => loadF('search')), [so, setSo] = useState('rec')
  const setF = (x: F) => { setF0(x); saveF('search', x) }
  const fd = useFilterData()
  const inp = useRef<HTMLInputElement>(null)
  const remember = (r: Recent) => { const L = [r, ...getRq().filter(x => !(x.v === r.v && x.layer === r.layer))].slice(0, 8); try { localStorage.setItem('t3-rq', JSON.stringify(L)) } catch { } setRq(L) }
  const tags = Object.entries(works.flatMap(w => w.tags || []).reduce((m: Record<string, number>, t) => ((m[t] = (m[t] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(x => x[0])
  const byTag = (t: string) => works.filter(w => (w.tags || []).includes(t))
  const res = useMemo(() => {
    const k = norm(q); if (!k) return null
    const hit = (s?: string) => !!s && norm(s).includes(k)
    const W = sortBy(applyF(works.filter(w => hit(w.title) || hit(w.desc) || (w.tags || []).some(hit)), f, fd.studios, fd.uid), so)
    return { apps: W.filter(w => !isGame(w)), games: W.filter(isGame), studios: studios.filter(S => hit(S.name) || hit(S.bio)), tags: tags.filter(hit) }
  }, [q, works, studios, f, so])
  const open = (layer: string, v: string) => {
    if (layer === 'app') { const w = works.find(x => x.id === v); if (w) { remember({ l: w.title, v, layer }); nav.openApp(w) } }
    else if (layer === 'studio') { const S = studios.find(x => x.id === v); if (S) { remember({ l: S.name, v, layer }); nav.openDev(S) } }
    else if (layer === 'tag') { remember({ l: '#' + v, v, layer }); nav.list('#' + v, byTag(v)) }
  }
  const browse = (k: string, l: string) => {
    const R = rank(works)
    if (k === 'apps') nav.list(l, R.filter(w => !isGame(w)), true); else if (k === 'games') nav.list(l, R.filter(isGame), true)
    else if (k === 'new') nav.list(l, [...works].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))); else if (k === 'pick') nav.list(l, works.filter(w => w.pick)); else nav.list(l, R.filter(w => w.cat === k))
  }
  const n = res ? res.apps.length + res.games.length + res.studios.length + res.tags.length : 0
  return (
    <>
      <Head title="검색" />
      <div className="relative z-20 px-5 pb-3">
        <label className={cx('glass flex h-12 items-center gap-2.5 rounded-btn px-4 transition-shadow', focus && 'rim-acc')}>
          <Ic n="search" s={19} w={2.1} className="text-tx2" />
          <input ref={inp} value={q} onChange={e => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} enterKeyHint="search" placeholder="앱, 게임, 스튜디오, 태그" className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-tx outline-none placeholder:text-tx3" />
          {q && <button type="button" aria-label="지우기" onClick={() => { setQ(''); inp.current?.focus() }} className="grid size-6 place-items-center rounded-[7px] bg-tx3/40 text-bg"><Ic n="x" s={13} w={2.8} /></button>}
        </label>
      </div>
      {res ? (
        <div key="r" className="swap-in">
          <div className="flex items-center justify-between gap-3 px-5 pb-2"><p className="text-[13px] font-bold text-tx2">결과 {n}개</p><FilterMenu f={f} setF={setF} so={so} setSo={setSo} /></div>
          <div className="px-5"><FilterChips f={f} setF={setF} /></div>
          {!n && <div className="px-5 py-14 text-center"><Ic n="search" s={36} className="mx-auto text-tx3" /><b className="mt-3 block text-[17px] text-tx">"{q}"에 맞는 작품이 없어요</b><p className="mt-1 text-[14px] text-tx2">다른 말이나 태그로 찾아보세요.</p></div>}
          {res.studios.length > 0 && <Group t="스튜디오">{res.studios.map(S => (
            <button key={S.id} type="button" onClick={() => open('studio', S.id)} className="press-soft flex w-full items-center gap-3 px-5 py-2 text-left"><StudioLogo S={S} size={46} /><span className="min-w-0 flex-1"><b className="block truncate text-[15.5px] font-bold text-tx">{S.name}</b><small className="block truncate text-[12.5px] text-tx2">{S.bio || '작품 ' + works.filter(w => w.studio === S.id).length + '개'}</small></span><Ic n="chevR" s={18} className="text-tx3" /></button>))}</Group>}
          {res.games.length > 0 && <Group t="게임">{res.games.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={() => open('app', w.id)} onRun={nav.run} />)}</Group>}
          {res.apps.length > 0 && <Group t="앱">{res.apps.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={() => open('app', w.id)} onRun={nav.run} />)}</Group>}
          {res.tags.length > 0 && <Group t="태그"><div className="flex flex-wrap gap-2 px-5">{res.tags.map(t => <button key={t} type="button" onClick={() => open('tag', t)} className="press h-9 rounded-ctl bg-accsoft px-3 text-[14px] font-bold text-acctx">#{t} <small className="opacity-70">{byTag(t).length}</small></button>)}</div></Group>}
        </div>
      ) : (
        <div key="b" className="swap-in">
          {rq.length > 0 && (
            <section className="mt-4">
              <div className="mb-3 flex items-end justify-between px-5"><h2 className="text-[20px] font-extrabold text-tx">최근 검색</h2><button type="button" onClick={() => { localStorage.removeItem('t3-rq'); setRq([]) }} className="press text-[14px] font-bold text-acctx">지우기</button></div>
              <div className="flex flex-wrap gap-2 px-5">{rq.map(r => (
                <span key={r.layer + r.v} className="card rise inline-flex h-9 items-center gap-1.5 rounded-ctl pl-3 pr-1.5 text-[14px] font-semibold text-tx">
                  <button type="button" onClick={() => open(r.layer, r.v)} className="press flex items-center gap-1.5"><Ic n="history" s={14} className="text-tx3" />{r.l}</button>
                  <button type="button" aria-label="지우기" onClick={() => { const L = getRq().filter(x => !(x.v === r.v && x.layer === r.layer)); localStorage.setItem('t3-rq', JSON.stringify(L)); setRq(L) }} className="press grid size-6 place-items-center rounded-tag text-tx3"><Ic n="x" s={13} /></button>
                </span>))}</div>
            </section>
          )}
          {tags.length > 0 && <section className="mt-8"><SectionHead t="많이 쓰는 태그" /><div className="flex flex-wrap gap-2 px-5">{tags.slice(0, 12).map((t, i) => <button key={t} type="button" onClick={() => open('tag', t)} className="rise press h-9 rounded-ctl bg-accsoft px-3 text-[14px] font-bold text-acctx" style={{ '--d': i * 25 + 'ms' } as CSSProperties}>#{t}</button>)}</div></section>}
          <section className="mt-8">
            <SectionHead t="둘러보기" />
            <div className="grid grid-cols-2 gap-3 px-5">{BROWSE.map(([k, l, ic, a, b], i) => (
              <button key={k} type="button" onClick={() => browse(k, l)} className="rise press rim live-grad relative h-[96px] overflow-hidden rounded-card p-3.5 text-left" style={{ '--a': a, '--b': b, '--d': i * 30 + 'ms', '--lg': -i * 2.3 + 's' } as CSSProperties}>
                <span aria-hidden className="lg-blob" /><span aria-hidden className="lg-blob lg-b2" />
                <Ic n={ic} s={24} className="relative text-white/90" />
                <b className="absolute bottom-3 left-3.5 text-[16px] font-extrabold text-white">{l}</b>
              </button>))}</div>
          </section>
          <section className="mt-9"><SectionHead t="이런 건 어때요" />{pick(rank(works).slice(0, 10), 3).map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>
        </div>
      )}
    </>
  )
}
function Group({ t, children }: { t: string; children: React.ReactNode }) { return <section className="mt-5"><h3 className="mb-1 px-5 text-[13px] font-extrabold uppercase tracking-[0.08em] text-tx3">{t}</h3>{children}</section> }
