// DKO v40 뼈대: 세 세계가 겹겹이 있고, 아래 탭 바 하나를 같이 써요. 처음엔 언제나 DKO.
//  DKO(채팅 · 커뮤니티 · 플레이 · 상점 + [전체]) → [전체]의 E3 STORE · SPACE 카드로 들어가면 오른쪽에서 밀려 들어와요.
//  - STORE 탭 바 옆 [스페이스] → SPACE, SPACE 옆 [스토어] → STORE (E3 그대로)
//  - STORE · SPACE 첫 화면에서 왼쪽 끝을 오른쪽으로 밀면 한 칸 뒤로(SPACE → STORE → DKO), 머리의 DKO 버튼은 바로 DKO로.
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getState, setSid, setWorld, useStore, type World } from '@/lib/store'
import { owns, type Work } from '@/lib/core'
import { listenDko, reportHash } from '@/lib/bridge'
import { NavCtx, PageBack, rectOf, type DkoTab, type Fr, type Nav, type Page, type SpaceTab, type StoreTab } from './nav'
import { useEdgeSwipe } from './swipe'
import { Ic } from './icons'
import { Toasts, cx, vib } from './kit'
import { RewardPop } from './pages/Reward'
import { GlassLens } from '@/components/liquid-glass'
import Discover from './store/Discover'
import Browse from './store/Browse'
import Search from './store/Search'
import AppPage from './pages/AppPage'
import StudioPage from './pages/StudioPage'
import ListPage from './pages/ListPage'
import Help from './pages/Help'
import Review from './pages/Review'
import PayWindow from './pages/PayWindow'
import WalletPage from './shared/Wallet'
import Reward from './pages/Reward'
import T3Admin from './pages/T3Admin'
import Player from './pages/Player'
import MePage from './space/Home'
import Works from './space/Works'
import Roadmap from './space/Roadmap'
import Team from './space/Team'
import Stats from './space/Stats'
import Editor from './space/Editor'
import NewsEditor from './space/NewsEditor'
import StudioEdit from './space/StudioEdit'
import { PhotoHost } from './PhotoEditor'
import { grow } from './morph'
import Chat, { RoomPage } from './dko/Chat'
import Comm, { PostPage, WritePage } from './dko/Comm'
import Play from './dko/Play'
import Shop, { ClosetPage, PassPage, DiaPage } from './dko/Shop'
import All, { SoonPage } from './dko/All'
import DuelPage from './dko/Duel'
import EsportsPage from './dko/Esports'
import FinancePage from './dko/Finance'
import { AdsPage, GamePage, MusicPage, NewsPage } from './dko/Extra'

const DKO_TABS: DkoTab[] = ['chat', 'comm', 'play', 'shop', 'all']
const STORE_TABS: StoreTab[] = ['today', 'apps', 'games', 'search']
const SPACE_TABS: SpaceTab[] = ['works', 'road', 'team', 'stats']

function parseStore(): Page[] { const m = location.hash.match(/^#\/(app|studio)\/([\w-]+)/); return m ? [m[1] === 'app' ? { k: 'app', id: m[2] } : { k: 'dev', id: m[2] }] : [] }
function parseSpace(): { sid?: string; page?: Page } {
  const h = location.hash
  let m = h.match(/^#\/space\/(new|news|work\/([\w-]+))/)
  if (m) return { page: m[1] === 'new' ? { k: 'edit' } : m[1] === 'news' ? { k: 'news' } : { k: 'edit', id: m[2] } }
  // DKO의 /space/ 창이 보내는 옛 주소: #/studio/ID[/new|/work/WID|/live]
  m = h.match(/^#\/studio\/([\w-]+)(?:\/(new|work)(?:\/([\w-]+))?)?/)
  if (m && getState().world === 'space') return { sid: m[1], page: m[2] === 'new' ? { k: 'edit' } : m[2] === 'work' && m[3] ? { k: 'edit', id: m[3] } : undefined }
  return {}
}

/** E3 밖 작품의 결제 창(#/t3pay)은 앱 대신 결제 화면만 띄워요 */
export default function Root() {
  const [pay] = useState(() => location.hash.startsWith('#/t3pay'))
  return pay ? <><PayWindow /><div data-w="store" className="contents"><Toasts /></div></> : <Main />
}

function Main() {
  const world = useStore(s => s.world)
  const sp0 = useRef(parseSpace())
  const [dtab, setDTabS] = useState<DkoTab>(() => { const v = sessionStorage.getItem('dko-tab') as DkoTab; return DKO_TABS.includes(v) ? v : 'chat' })
  const [dStack, setDStack] = useState<Page[]>([])
  const [tab, setTabS] = useState<StoreTab>(() => (sessionStorage.getItem('e3-tab') as StoreTab) || 'today')
  const [stab, setSTabS] = useState<SpaceTab>(() => { const v = sessionStorage.getItem('e3-stab') as SpaceTab; return SPACE_TABS.includes(v) ? v : 'works' })
  const [sStack, setSStack] = useState<Page[]>(() => getState().world === 'store' ? parseStore() : [])
  const [pStack, setPStack] = useState<Page[]>(() => sp0.current.page ? [sp0.current.page] : [])
  const [player, setPlayer] = useState<{ w: Work & { _code?: string }; fr?: Fr } | null>(null)
  const scrollers = useRef<Record<string, HTMLElement | null>>({})
  const dkoEl = useRef<HTMLDivElement>(null), storeEl = useRef<HTMLDivElement>(null), spaceEl = useRef<HTMLDivElement>(null)
  useEffect(() => { listenDko(); if (sp0.current.sid) setSid(sp0.current.sid) }, [])
  useEffect(() => { try { sessionStorage.setItem('e3-tab', tab); sessionStorage.setItem('e3-stab', stab); sessionStorage.setItem('dko-tab', dtab) } catch { } }, [tab, stab, dtab])

  const stack = world === 'dko' ? dStack : world === 'store' ? sStack : pStack
  const setStack = world === 'dko' ? setDStack : world === 'store' ? setSStack : setPStack
  // 주소: STORE #/app/ID · #/studio/ID — SPACE #/space[/new|/news|/work/ID]
  useEffect(() => {
    const top = stack[stack.length - 1]
    let h = ''
    if (world === 'dko') h = ''
    else if (world === 'store') h = top ? (top.k === 'app' ? '#/app/' + top.id : top.k === 'dev' ? '#/studio/' + top.id : '') : ''
    else h = '#/space' + (top ? (top.k === 'edit' ? (top.id ? '/work/' + top.id : '/new') : top.k === 'news' ? '/news' : '') : '')
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h)
    reportHash(h)
    document.documentElement.classList.toggle('in-page', world === 'space' && !!top && (top.k === 'edit' || top.k === 'news' || top.k === 'studio'))
  }, [stack, world])
  useEffect(() => {
    const f = () => { if (getState().world === 'store') { const p = parseStore(); if (p.length) setSStack(p) } else { const p = parseSpace(); if (p.sid) setSid(p.sid); if (p.page) setPStack([p.page]) } }
    const g = (e: Event) => { const h = (e as CustomEvent).detail as string; history.replaceState(null, '', location.pathname + location.search + h); f() }
    window.addEventListener('hashchange', f); window.addEventListener('e3-go', g)
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('e3-go', g) }
  }, [])

  const nav: Nav = useMemo(() => ({
    tab, stab, dtab, stack,
    setDTab: t => { if (getState().world !== 'dko') setWorld('dko'); if (t === dtab) { scrollers.current['d-' + t]?.scrollTo({ top: 0, behavior: 'smooth' }); setDStack([]); return } setDStack([]); setDTabS(t) },
    goDko: t => { if (t) setDTabS(t); setWorld('dko') },
    setTab: t => { if (getState().world !== 'store') setWorld('store'); if (t === tab) { scrollers.current['s-' + t]?.scrollTo({ top: 0, behavior: 'smooth' }); setSStack([]); return } setSStack([]); setTabS(t) },
    setSTab: t => { if (getState().world !== 'space') setWorld('space'); if (t === stab) { scrollers.current['p-' + t]?.scrollTo({ top: 0, behavior: 'smooth' }); setPStack([]); return } setPStack([]); setSTabS(t) },
    push: p => setStack(s => [...s, p]),
    pop: () => setStack(s => s.slice(0, -1)),
    openApp: (w, o) => { const other = getState().world !== 'store'; if (other) setWorld('store'); setSStack(s => [...s, { k: 'app', id: w.id, buy: o && o.buy, fr: other ? undefined : rectOf(o && o.from) }]) },
    openDev: (S, o) => { const id = typeof S === 'string' ? S : S.id; const other = getState().world !== 'store'; if (other) setWorld('store'); setSStack(s => [...s, { k: 'dev', id, sec: o && o.sec, fr: other ? undefined : rectOf(o && o.from) }]) },
    // 공식 앱(DKO)은 E3 안에 겹쳐 열면 오류가 잦아서 새 창으로 열어요
    run: (w, o) => { if (w.off && w.url) { window.open(w.url, '_blank', 'noopener'); return } const st = getState(); const S = st.studios.find(x => x.id === w.studio); if (owns(st.me, st.uid, st.isAdmin, w, S)) { recent(w.id); setPlayer({ w, fr: rectOf(o && o.from) }) } else setSStack(s => [...s, { k: 'app', id: w.id, buy: true }]) },
    preview: (w, o) => setPlayer({ w, fr: rectOf(o && o.from) }),
    list: (title, L, rank) => setSStack(s => [...s, { k: 'list', title, ids: L.map(w => w.id), rank }]),
    edit: (id, step) => { if (getState().world !== 'space') setWorld('space'); setPStack(s => [...s, { k: 'edit', id, step }]) },
    goSpace: t => { if (t) setSTabS(t); setPStack([]); setWorld('space') },
    goStore: () => setWorld('store'),
  }), [tab, stab, dtab, stack, world])

  // 첫 화면에서 왼쪽 끝을 밀면 한 칸 뒤 세계로: SPACE → STORE, STORE → DKO (손가락을 따라와요)
  const mover = (top: () => HTMLDivElement | null, under: () => HTMLDivElement | null) => (x: number, anim: boolean) => {
    const sp = top(), st = under(); if (!sp || !st) return
    const W = window.innerWidth, k = Math.min(1, x / W)
    for (const e of [sp, st]) e.style.transition = anim ? 'transform .42s var(--swift), filter .42s var(--swift), border-radius .42s' : 'none'
    if (x === 0 && anim) { sp.style.transform = ''; st.style.transform = ''; st.style.filter = ''; st.style.borderRadius = ''; setTimeout(clearInline, 460); return }
    sp.style.transform = `translate3d(${x}px,0,0)`
    st.style.transform = `translate3d(${-28 * (1 - k)}%,0,0) scale(${0.96 + 0.04 * k})`; st.style.filter = `brightness(${0.55 + 0.45 * k})`; st.style.borderRadius = 32 * (1 - k) + 'px'
  }
  const clearInline = () => { for (const e of [dkoEl.current, spaceEl.current, storeEl.current]) if (e) { e.style.transition = ''; e.style.transform = ''; e.style.filter = ''; e.style.borderRadius = '' } }
  useEdgeSwipe(spaceEl, () => { setWorld('store'); setTimeout(clearInline, 480) }, { enabled: world === 'space' && pStack.length === 0 && !player, move: mover(() => spaceEl.current, () => storeEl.current) })
  useEdgeSwipe(storeEl, () => { setWorld('dko'); setTimeout(clearInline, 480) }, { enabled: world === 'store' && sStack.length === 0 && !player, move: mover(() => storeEl.current, () => dkoEl.current) })

  return (
    <NavCtx.Provider value={nav}>
      <div className="fixed inset-0 overflow-hidden bg-[#0B132B]">
        <div ref={dkoEl} data-w="dko" className={cx('world z-[1]', world !== 'dko' && 'off-l')} aria-hidden={world !== 'dko'}>
          <div aria-hidden className="dko-sky"><i /><b /></div>
          {DKO_TABS.map(k => (
            <section key={k} data-glass-scope="" ref={el => { scrollers.current['d-' + k] = el }} className={cx('tab-scroll absolute inset-0 overscroll-contain', k === 'chat' ? 'overflow-hidden' : 'overflow-y-auto', k === dtab && 'on')} hidden={k !== dtab}>
              {k === 'chat' ? <Chat /> : <>{k === 'comm' ? <Comm /> : k === 'play' ? <Play /> : k === 'shop' ? <Shop /> : <All />}<div className="h-[calc(var(--sab)+120px)]" /></>}
            </section>
          ))}
          <Stack pages={dStack} onBack={() => setDStack(s => s.slice(0, -1))} world="dko" />
        </div>
        <div ref={storeEl} data-w="store" className={cx('world z-[2]', world === 'dko' ? 'off-r' : world === 'space' && 'off-l')} aria-hidden={world !== 'store'}>
          {STORE_TABS.map(k => (
            <section key={k} data-glass-scope="" ref={el => { scrollers.current['s-' + k] = el }} className={cx('tab-scroll absolute inset-0 overflow-y-auto overscroll-contain', k === tab && 'on', k === 'today' ? 'deep-sky' : 'bg-bg')} hidden={k !== tab}>
              {k === 'today' ? <Discover /> : k === 'apps' ? <Browse kind="app" /> : k === 'games' ? <Browse kind="game" /> : <Search />}
              <div className="h-[calc(var(--sab)+120px)]" />
            </section>
          ))}
          <Stack pages={sStack} onBack={() => setSStack(s => s.slice(0, -1))} world="store" />
        </div>
        <div ref={spaceEl} data-w="space" className={cx('world z-[3]', world !== 'space' && 'off-r')} aria-hidden={world !== 'space'}>
          <div aria-hidden className="world-cosmos space-sky"><i /><i /><b /><b /></div>
          {SPACE_TABS.map(k => (
            <section key={k} data-glass-scope="" ref={el => { scrollers.current['p-' + k] = el }} className={cx('tab-scroll space-sky absolute inset-0 overflow-y-auto overscroll-contain', k === stab && 'on')} hidden={k !== stab}>
              {k === 'works' ? <Works /> : k === 'road' ? <Roadmap /> : k === 'team' ? <Team /> : <Stats />}
              <div className="h-[calc(var(--sab)+120px)]" />
            </section>
          ))}
          <Stack pages={pStack} onBack={() => setPStack(s => s.slice(0, -1))} world="space" />
        </div>
        <TabBar world={world} tab={tab} stab={stab} dtab={dtab} />
        <div data-w={world} className="contents"><RewardPop /></div>
        {player && <div data-w={world} className="contents"><Player w={player.w} fr={player.fr} onClose={() => setPlayer(null)} /></div>}
        <div data-w={world} className="contents"><Toasts /></div>
        <PhotoHost />
      </div>
    </NavCtx.Provider>
  )
}

function recent(id: string) { try { const L = JSON.parse(localStorage.getItem('t3-recent') || '[]').filter((x: string) => x !== id); localStorage.setItem('t3-recent', JSON.stringify([id, ...L].slice(0, 12))) } catch { } }

function Stack({ pages, onBack, world }: { pages: Page[]; onBack: () => void; world: World }) {
  return <>{pages.map((p, i) => (
    <PageFrame key={i + p.k + ((p as any).id || '')} depth={pages.length - 1 - i} onBack={onBack} world={world} fr={(p as any).fr}>
      {p.k === 'app' ? <AppPage id={p.id} buy={p.buy} /> : p.k === 'dev' ? <StudioPage id={p.id} sec={p.sec} /> : p.k === 'list' ? <ListPage title={p.title} ids={p.ids} rank={p.rank} />
        : p.k === 'edit' ? <Editor id={p.id} step={p.step} /> : p.k === 'news' ? <NewsEditor /> : p.k === 'help' ? <Help topic={p.topic} /> : p.k === 'review' ? <Review /> : p.k === 'wallet' ? <WalletPage tab={p.tab} /> : p.k === 'reward' ? <Reward tab={p.tab} /> : p.k === 't3admin' ? <T3Admin tab={p.tab} /> : p.k === 'me' ? <MePage /> : p.k === 'post' ? <PostPage id={p.id} /> : p.k === 'write' ? <WritePage ch={p.ch} shr={p.shr} /> : p.k === 'room' ? <RoomPage id={p.id} /> : p.k === 'soon' ? <SoonPage t={p.t} ic={p.ic} d={p.d} /> : p.k === 'pass' ? <PassPage /> : p.k === 'duel' ? <DuelPage /> : p.k === 'es' ? <EsportsPage /> : p.k === 'fin' ? <FinancePage /> : p.k === 'blog' ? <NewsPage key={p.id || 'list'} id={p.id} /> : p.k === 'ads' ? <AdsPage /> : p.k === 'music' ? <MusicPage /> : p.k === 'game' ? <GamePage g={p.g} /> : p.k === 'dia' ? <DiaPage /> : p.k === 'closet' ? <ClosetPage /> : <StudioEdit fresh={p.fresh} />}
    </PageFrame>
  ))}</>
}

/** 쌓이는 페이지: 오른쪽에서 밀려 들어오고, 왼쪽 가장자리에서 밀면 손가락을 따라오며 닫혀요.
 *  카드에서 열면(fr) 그 카드 자리에서 화면 전체로 커지고, 닫을 때 다시 카드 자리로 줄어들어요 (앱스토어 투데이). */
function PageFrame({ children, depth, onBack, world, fr }: { children: ReactNode; depth: number; onBack: () => void; world: World; fr?: Fr }) {
  const R = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  useLayoutEffect(() => { const el = R.current; if (fr && el) grow(el, fr, false) }, [])
  const back = () => {
    if (leaving) return; setLeaving(true)
    const el = R.current
    if (fr && el && el.scrollHeight >= 0) { const sc = el.querySelector<HTMLElement>('.pg, .overflow-y-auto'); if (sc && sc.scrollTop > 8) sc.scrollTo({ top: 0, behavior: 'smooth' }); grow(el, fr, true).then(onBack) } else setTimeout(onBack, 300)
  }
  useEdgeSwipe(R, onBack, { enabled: depth === 0, under: () => { const all = R.current?.parentElement?.querySelectorAll<HTMLElement>(':scope > [data-page]'); return all && all.length > 1 ? all[all.length - 2] : R.current?.parentElement?.querySelector<HTMLElement>('.tab-scroll.on') || null } })
  return (
    <div ref={R} data-page="" data-glass-scope="" className={cx('page absolute inset-0 z-30', fr && 'from-card', leaving && (fr ? 'card-leave' : 'leave'), depth > 0 && 'under', world === 'space' ? 'space-sky' : world === 'dko' ? 'dko-page' : '')}>
      <PageBack.Provider value={back}>{children}</PageBack.Provider>
    </div>
  )
}
/* ── 탭 바 ──
   유리 렌즈(Liquid Glass 키트의 GlassLens)가 고른 칸으로 미끄러지며 아이콘을 비춰요. 곡률: 막대 28 · 칸 23 · 옆 버튼 28.
   옆의 둥근 사각 버튼은 다른 세계로 가는 문: STORE에서는 [스페이스], SPACE에서는 [스토어]. 곡률은 막대와 같은 28.
   세계가 바뀌면 칸들이 제자리로 미끄러져요(FLIP).
   내리면 막대가 지금 탭 하나만 남기고 줄어들고, 올리거나 막대를 누르면 다시 펴져요 (iOS 26). */
type TI = { k: string; l: string; ic: string; on: boolean; go: () => void }
function TabBar({ world, tab, stab, dtab }: { world: World; tab: StoreTab; stab: SpaceTab; dtab: DkoTab }) {
  const nav = useContext(NavCtx)
  const items: TI[] = world === 'dko'
    ? [{ k: 'chat', l: '채팅', ic: 'chat', on: dtab === 'chat', go: () => nav.setDTab('chat') }, { k: 'comm', l: '커뮤니티', ic: 'users', on: dtab === 'comm', go: () => nav.setDTab('comm') }, { k: 'play', l: '플레이', ic: 'swords', on: dtab === 'play', go: () => nav.setDTab('play') }, { k: 'shop', l: '상점', ic: 'bag', on: dtab === 'shop', go: () => nav.setDTab('shop') }, { k: 'all', l: '전체', ic: 'grid', on: dtab === 'all', go: () => nav.setDTab('all') }]
    : world === 'store'
    ? [{ k: 'today', l: '탐색', ic: 'compass', on: tab === 'today', go: () => nav.setTab('today') }, { k: 'apps', l: '앱', ic: 'grid', on: tab === 'apps', go: () => nav.setTab('apps') }, { k: 'games', l: '게임', ic: 'game', on: tab === 'games', go: () => nav.setTab('games') }, { k: 'search', l: '검색', ic: 'search', on: tab === 'search', go: () => nav.setTab('search') }]
    : [{ k: 'works', l: '작품', ic: 'box', on: stab === 'works', go: () => nav.setSTab('works') }, { k: 'road', l: '로드맵', ic: 'road', on: stab === 'road', go: () => nav.setSTab('road') }, { k: 'team', l: '콜라보', ic: 'collab', on: stab === 'team', go: () => nav.setSTab('team') }, { k: 'stats', l: '분석', ic: 'chart', on: stab === 'stats', go: () => nav.setSTab('stats') }]
  // DKO는 다섯 칸이 한 막대에 (옆 버튼 없음). STORE · SPACE는 옆 버튼으로 서로 오가요
  const side: TI | null = world === 'dko' ? null : world === 'store' ? { k: 'space', l: '스페이스', ic: 'orbit', on: false, go: () => nav.goSpace() } : { k: 'store', l: '스토어', ic: 'bag', on: false, go: () => nav.goStore() }
  const cur = world === 'dko' ? dtab : world === 'store' ? tab : stab
  const wrap = useRef<HTMLElement>(null)
  const rects = useRef<Record<string, DOMRect>>({}), lastWorld = useRef(world)
  const [mini, setMini] = useState(false)
  // 스크롤: 아래로 충분히 내리면 줄고, 조금만 올려도 펴져요 (어느 화면이든 캡처 단계에서 받아요)
  useEffect(() => {
    const last = new WeakMap<EventTarget, number>(); let acc = 0
    const f = (e: Event) => {
      const t = e.target as HTMLElement; if (!t || !(t instanceof HTMLElement) || !t.matches('.tab-scroll, .pg') || t.closest('[role=dialog],[role=menu]')) return
      const y = t.scrollTop, p0 = last.get(t); last.set(t, y); const p = p0 == null ? (y < 900 ? 0 : y) : p0
      const d = y - p
      if (y < 60) { acc = 0; setMini(false); return }
      if ((d > 0) !== (acc > 0)) acc = 0
      acc += d
      if (acc > 36) setMini(true); else if (acc < -18) setMini(false)
    }
    document.addEventListener('scroll', f, { capture: true, passive: true })
    return () => document.removeEventListener('scroll', f, { capture: true } as any)
  }, [])
  useEffect(() => setMini(false), [world, cur])
  // 줄어들 때 첫 프레임부터 움직이도록 지금 막대 너비를 max-width 시작값으로 잡아 둬요
  useLayoutEffect(() => {
    const W = wrap.current; if (!W) return
    const f = () => { const row = W.firstElementChild as HTMLElement | null; if (row) W.style.setProperty('--tbw', Math.max(120, row.clientWidth - (getState().world === 'dko' ? 0 : 72)) + 'px') }
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [world])
  useLayoutEffect(() => {
    const W = wrap.current; if (!W) return
    const els = [...W.querySelectorAll<HTMLElement>('[data-k]')]
    if (lastWorld.current !== world) for (const el of els) {
      const o = rects.current[el.dataset.k!]; if (!o) continue
      const n = el.getBoundingClientRect(); const dx = o.left - n.left, sx = o.width / Math.max(1, n.width)
      if (Math.abs(dx) > 2) el.animate([{ transform: `translateX(${dx}px) scaleX(${sx})`, transformOrigin: 'left center' }, { transform: 'none', transformOrigin: 'left center' }], { duration: 640, easing: 'cubic-bezier(.3,1.18,.4,1)' })
    }
    rects.current = {}; for (const el of els) rects.current[el.dataset.k!] = el.getBoundingClientRect()
    lastWorld.current = world
  })
  const tap = (it: TI) => { vib(5); if (mini) { setMini(false); if (it.on) return } it.go() }
  return (
    <nav ref={wrap} data-w={world} data-glass-scope="" className={cx('tabbar tbn pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(var(--sab)+8px)]', mini && 'is-mini')}>
      <div className="mx-auto flex w-full max-w-[480px] items-end justify-between gap-2">
      <div key={world} role="tablist" aria-label={world === 'dko' ? 'DKO' : world === 'store' ? 'E3 STORE' : 'E3 SPACE'} data-glass-host="" onClick={() => mini && setMini(false)}
        className={cx('tb rim pointer-events-auto relative isolate flex min-w-0 flex-1 rounded-hero p-[5px]', mini && 'mini')}>
        <GlassLens value={world + ':' + cur} />
        {items.map((it, i) => (
          <button key={world + it.k} data-k={it.k} type="button" role="tab" aria-selected={it.on} aria-label={it.l} onClick={e => { e.stopPropagation(); tap(it) }}
            className={cx('tb-i relative flex h-[54px] cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[23px] outline-none', it.on ? 'text-[var(--c-lenstx)] [[data-glass-traveling]_&]:text-tx2' : 'text-tx2', 'tb-new')} style={{ ['--d' as string]: i * 40 + 'ms' }}>
            {it.on && <span data-glass-highlight="" className="absolute inset-0 rounded-[23px] bg-[var(--c-lenshl)] transition-opacity duration-150 [[data-glass-moving]_&]:opacity-0" />}
            <span className="tb-ic relative z-20 flex"><Ic n={it.ic} s={23} fill={it.on} className={it.on ? 'ti on' : 'ti'} /></span>
            <span className="tb-l relative z-20 text-[10.5px] font-bold tracking-[-0.01em]">{it.l}</span>
          </button>
        ))}
      </div>
      {side && <button key={'side-' + side.k} data-k={side.k} type="button" aria-label={side.l} onClick={() => { vib(8); side.go() }}
        aria-pressed={side.on} className={cx('tb tb-side rim pointer-events-auto relative grid shrink-0 place-items-center rounded-hero', side.on ? 'is-on text-[var(--c-lenstx)]' : 'text-tx', mini && 'mini')}>
        <span className="tb-ic flex flex-col items-center gap-[3px]"><Ic n={side.ic} s={23} fill={side.on} /><span className="tb-l text-[10.5px] font-bold">{side.l}</span></span>
      </button>}
      </div>
    </nav>
  )
}
