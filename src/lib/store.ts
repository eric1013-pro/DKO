// 앱 전체 상태 · 동작 — STORE(보는 쪽)와 SPACE(만드는 쪽)가 같은 상태를 나눠 써요
// DKO와 같은 Firebase 문서를 같은 방식으로 고쳐요 (새 컬렉션 없이 DKO 규칙 안에서만 움직여요)
//  - 소식: workcm (w = 'news:스튜디오ID')  · 팀 채팅: workcm (w = 'team:스튜디오ID')
//  - 사진: workcode 'img_…' 문서에 넣고, 글에는 'wc:img_…'만 적어요 (목록이 가벼워요)
import { useSyncExternalStore } from 'react'
import type { Backend } from './backend'
import { createFirebase, createDemo } from './backend'
import { day, price, tcOf, rwOf, cfgOf, OFF_STUDIO, OFF_WORKS, type T3Cfg, type Order, type RwItem, type TcPack, type TcLog, type Comment, type Member, type Road, type Studio, type Work } from './core'
import { demoSeed, DEMO_ME } from './demo'
import { msgNow, seeMsg, type CPost, type Msg, type Room } from './dko'
import { PRED_BP, PRED_PT, duelPeriod, mLocked } from './play'
import { FIN, ammBuy, ammFor, ammSell, finAct, finMe, finStock, finVip, pushHist } from './fin'
import { isOnline } from './dko'
import { MEGA_SECS, PASS_PRICE, PASS_TRACK, SEASON0, applyRw, dropCnt, passOf, rollDrop, tierOf, DROP_KINDS, DROP_PITY, DROP_TAPS, type Season, type Rw } from './shop'

export type World = 'dko' | 'store' | 'space'
export type Theme = 'system' | 'dark' | 'light'
export type State = {
  boot: 'loading' | 'out' | 'in'
  mode: 'firebase' | 'demo' | null
  uid: string | null
  me: Member | null
  isAdmin: boolean
  works: Work[]
  studios: Studio[]
  cms: Comment[]
  members: Record<string, Member>
  toast: { id: number; t: string; kind?: 'ok' | 'err' | 'gold' } | null
  stReady: boolean
  world: World
  theme: Theme
  sid: string | null
  /** THRE3RIC 설정(config/t3) · 내 주문(운영진은 모든 THRE3RIC 주문) · 나에게 온 DKO 알림 */
  cfg: T3Cfg
  orders: Order[]
  notifs: { id: string; to: string; kind?: string; title: string; body?: string; createdAt: number; by?: string }[]
  /** DKO: 채팅(최근 300) · 방 · 커뮤니티 글(최근 200) · 채널 */
  msgs: Msg[]
  rooms: Room[]
  cposts: CPost[]
  channels: any[]
  parties: any[]
  events: any[]
  dOrders: any[]
  season: Season
  duels: any[]
  esm: any[]
  fin: any[]
  fincoins: any[]
  finnews: any[]
  adreq: any[]
  adsprog: any
  dkoReady: boolean
}
// 시작 세계: 처음엔 언제나 DKO. ?store · #/app/ · #/t3pay 는 STORE, ?space · #/space/… 는 SPACE로 열어요
const startWorld = (): World => { try { const p = location.pathname, q = location.search, h = location.hash; if (/[?&]store\b/.test(q) || h.startsWith('#/app/') || h.startsWith('#/t3pay')) return 'store'; if (/\/space(\/|$)/.test(p) || /[?&]space\b/.test(q) || /^#\/space\//.test(h)) return 'space'; return 'dko' } catch { return 'dko' } }
const ls = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
let S: State = { boot: 'loading', mode: null, uid: null, me: null, isAdmin: false, works: [], studios: [], cms: [], members: {}, toast: null, stReady: false, cfg: cfgOf(null), orders: [], notifs: [], msgs: [], rooms: [], cposts: [], channels: [], parties: [], events: [], dOrders: [], season: SEASON0, duels: [], esm: [], fin: [], fincoins: [], finnews: [], adreq: [], adsprog: { price: 500, days: 7, on: true }, dkoReady: false, world: startWorld(), theme: (ls('e3-theme') as Theme) || 'dark', sid: ls('e3-sid') }
const L = new Set<() => void>()
const set = (p: Partial<State>) => { S = { ...S, ...p }; L.forEach(f => f()) }
export const getState = () => S
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore(f => { L.add(f); return () => L.delete(f) }, () => sel(S)) }

let B: Backend | null = null
let offs: (() => void)[] = []
/** 실제 서비스 주소가 아니면(미리보기 · 아티팩트) 예시 데이터로 움직여요 */
const PROD = ['eric1013-pro.github.io', 'overwatche3-6508d.web.app', 'overwatche3-6508d.firebaseapp.com']
export const isDemo = () => /[?&]demo\b/.test(location.search) || location.hash.includes('demo') || !PROD.includes(location.hostname)

/* ── 테마 ── */
const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: light)') : null
export function applyTheme(t = S.theme) {
  const light = t === 'light' || (t === 'system' && !!mq && mq.matches)
  const R = document.documentElement
  R.dataset.theme = light ? 'light' : 'dark'; R.style.colorScheme = light ? 'light' : 'dark'; R.classList.toggle('dark', !light)
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', light ? (S.world === 'space' ? '#F3F4F7' : S.world === 'dko' ? '#F6F1E9' : '#EDF4FC') : (S.world === 'space' ? '#0B0C0F' : S.world === 'dko' ? '#0B132B' : '#020814'))
}
mq && mq.addEventListener?.('change', () => S.theme === 'system' && applyTheme())
export function setTheme(t: Theme) { try { localStorage.setItem('e3-theme', t) } catch { } set({ theme: t }); applyTheme(t) }
export function setWorld(w: World) { if (w === S.world) return; set({ world: w }); applyTheme(); navigator.vibrate?.(8) }
export function setSid(id: string) { try { localStorage.setItem('e3-sid', id) } catch { } set({ sid: id }) }

export async function boot() {
  applyTheme()
  try { B = isDemo() ? createDemo(demoSeed, DEMO_ME) : await createFirebase() }
  catch { B = createDemo(demoSeed, DEMO_ME) }
  set({ mode: B.mode })
  const m = await B.restore()
  if (m) start(m); else set({ boot: 'out' })
}
function start(m: Member) {
  offs.forEach(f => f()); offs = []
  set({ boot: 'in', uid: m.id, me: m, isAdmin: m.auth === 'admin' })
  offs.push(B!.sub('works', r => set({ works: [...OFF_WORKS, ...r.filter((x: Work) => !OFF_WORKS.some(o => o.id === x.id))] })))
  offs.push(B!.sub('studios', r => set({ studios: [OFF_STUDIO, ...r.filter((x: Studio) => x.id !== OFF_STUDIO.id)], stReady: true })))
  offs.push(B!.sub('workcm', r => set({ cms: r })))
  offs.push(B!.sub('members', r => { const o: Record<string, Member> = {}; r.forEach(x => (o[x.id] = x)); set({ members: o }) }))
  offs.push(B!.subDoc('members', m.id, x => x && set({ me: x })))
  offs.push(B!.subDoc('config', 't3', x => set({ cfg: cfgOf(x) })))
  const ord = (r: Order[]) => { const by = (a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0); set({ orders: r.filter(o => o.kind === 't3rw' || o.kind === 't3tc').sort(by), dOrders: r.filter((o: any) => o.kind === 'pass' || o.kind === 'dia' || o.kind === 'coin').sort(by) }) }
  offs.push(m.auth === 'admin' ? B!.sub('orders', ord) : B!.subWhere('orders', 'uid', m.id, ord))
  // DKO
  offs.push(B!.subRecent('messages', 'createdAt', 300, r => { r.forEach((x: Msg) => seeMsg(x.createdAt)); set({ msgs: r, dkoReady: true }) }))
  offs.push(B!.sub('rooms', r => set({ rooms: r })))
  offs.push(B!.subRecent('cposts', 'createdAt', 200, r => set({ cposts: r.reverse() })))
  offs.push(B!.sub('channels', r => set({ channels: r })))
  offs.push(B!.subRecent('parties', 'createdAt', 40, r => set({ parties: r.reverse() })))
  offs.push(B!.subRecent('events', 'createdAt', 60, r => set({ events: r })))
  offs.push(B!.subRecent('duels', 'createdAt', 300, r => set({ duels: r.reverse() })))
  offs.push(B!.subRecent('esmatches', 'createdAt', 80, r => set({ esm: r })))
  offs.push(B!.sub('fin', r => set({ fin: r })))
  offs.push(B!.sub('fincoins', r => set({ fincoins: r })))
  offs.push(B!.subRecent('finnews', 't', 40, r => set({ finnews: r.reverse() })))
  offs.push(B!.sub('adreq', r => set({ adreq: r.sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)) })))
  offs.push(B!.subDoc('config', 'adsprog', d => set({ adsprog: { price: 500, days: 7, on: true, ...(d || {}) } })))
  offs.push(B!.subDoc('config', 'season', d => set({ season: d && d.id && d.end ? { id: d.id, name: d.name || d.id, title: d.title || '', end: +d.end } : SEASON0 })))
  // 알림: 나에게 온 것 + 크루 모두에게(*) — THRE3RIC(t3) · DKO(match · mention · event · order …) 모두
  { let mine: any[] = [], all: any[] = []; const put = () => set({ notifs: [...mine, ...all].sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 60) })
    offs.push(B!.subWhere('notifs', 'to', m.id, r => { mine = r; put() }))
    offs.push(B!.subWhere('notifs', 'to', '*', r => { all = r.filter((n: any) => Date.now() - (n.createdAt || 0) < 14 * 86400000); put() })) }
}
export async function login(id: string, pw: string) { const m = await B!.login(id, pw); start(m) }
export async function signup(f: { nick: string; pw: string; pos: string; tier: string; div: number }) { const m = await B!.signup(f); start(m) }
export async function logout() { offs.forEach(f => f()); offs = []; await B!.logout(); set({ boot: 'out', uid: null, me: null, works: [], studios: [], cms: [], stReady: false }) }

let tid = 0
export const toast = (t: string, kind?: 'ok' | 'err' | 'gold') => { const id = ++tid; set({ toast: { id, t, kind } }); setTimeout(() => { if (S.toast && S.toast.id === id) set({ toast: null }) }, 2700) }
const now = () => Date.now()
const logAdd = (m: Member, e: TcLog) => [e, ...((m.tcLog || []) as TcLog[])].slice(0, 30)
const meMut = async (fn: (m: Member) => Partial<Member> | null) => { const m = S.me; if (!m) return false; const p = fn(m); if (!p) return false; set({ me: { ...m, ...p } }); try { await B!.update('members', m.id, p); return true } catch { toast('저장하지 못했어요. 연결을 확인해 주세요.', 'err'); return false } }

/* ── 사진 보관 (workcode 'img_…') ── */
const imgCache = new Map<string, Promise<string>>()
export async function putImg(dataUrl: string): Promise<string> {
  const id = 'img_' + now().toString(36) + Math.random().toString(36).slice(2, 7)
  await B!.set('workcode', id, { by: S.uid, n: 1, code: dataUrl, img: 1, at: now() })
  imgCache.set(id, Promise.resolve(dataUrl))
  return 'wc:' + id
}
export function getImg(ref: string): Promise<string> {
  if (!ref.startsWith('wc:')) return Promise.resolve(ref)
  const id = ref.slice(3)
  if (!imgCache.has(id)) imgCache.set(id, B!.get('workcode', id).then(d => (d && d.code) || '', () => { imgCache.delete(id); return '' }))
  return imgCache.get(id)!
}
const dropImg = (ref?: string | null) => { if (ref && ref.startsWith('wc:')) B!.remove('workcode', ref.slice(3)).catch(() => {}) }

/* ══════════ 보는 쪽 (STORE) ══════════ */
export const act = {
  async like(w: Work) { if (w.off) return; const L = { ...(w.likes || {}) }; if (L[S.uid!]) delete L[S.uid!]; else L[S.uid!] = now(); await B!.update('works', w.id, { likes: L }).catch(() => toast('반영하지 못했어요.', 'err')) },
  async star(w: Work, n: number) { if (w.off) return; await B!.update('works', w.id, { stars: { ...(w.stars || {}), [S.uid!]: n } }).catch(() => {}) },
  /** 실행 집계: 한 사람은 하루(한국 시간)에 한 번만 세요 */
  async play(w: Work) {
    if (w.off) return
    const d = day(), k = 'e3-pd-' + w.id
    const cur = S.works.find(x => x.id === w.id) || w
    if ((cur.pd || {})[S.uid!] === d) return
    try { if (localStorage.getItem(k) === String(d)) return; localStorage.setItem(k, String(d)) } catch { }
    await B!.bump('works', w.id, { plays: 1, ['ph.d' + d]: 1, ['pc.' + S.uid]: 1 }, { ['pd.' + S.uid]: d }).catch(() => {})
    // 하루 첫 실행: 리워드 2 (남의 작품만)
    act.reward(w, S.cfg.rw.rate.first, '오늘 첫 실행').then(g => { if (g) toast('+' + g + 'P TRICK 포인트 · ' + w.title, 'ok') }).catch(() => {})
  },
  async code(id: string): Promise<string> { try { const d = await B!.get('workcode', id); if (!d) return ''; const n = +d.n || 1; if (n <= 1) return d.code || ''; const P = await Promise.all(Array.from({ length: n - 1 }, (_, i) => B!.get('workcode', id + '_p' + (i + 1)).catch(() => null))); return (d.code || '') + P.map(x => (x && x.code) || '').join('') } catch { return '' } },
  async comment(w: Work | { id: string }, t: string, x: { re?: string; fb?: string; bt?: string | null; rd?: string } = {}) { t = String(t || '').trim().slice(0, 300); if (!t) return false; try { await B!.add('workcm', { w: w.id, uid: S.uid, t, at: now(), ...(x.re ? { re: x.re } : {}), ...(x.fb ? { fb: x.fb, st: 'open', ups: {} } : {}), ...(x.bt ? { bt: x.bt, rd: x.rd || null } : {}) }); return true } catch { toast('올리지 못했어요.', 'err'); return false } },
  /** 리뷰 고치기: DKO 규칙상 남의 작품 글은 고칠 수 없어서, 새로 올리고 예전 것을 지워요 */
  async editComment(old: Comment, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; try { const { id, ...rest } = old; await B!.add('workcm', { ...rest, t, at: now(), ed: now() }); await B!.remove('workcm', id); return true } catch { toast('고치지 못했어요.', 'err'); return false } },
  /** DKO 밖에서 열었을 때: DKO 메인 채팅에 공유 카드를 직접 보내요 (DKO와 같은 모양) */
  async shareChat(it: { k: string; lab: string; t: string; s?: string; link: any }, note: string, room = 'all') {
    const m = S.me || {} as any; const n = String(note || '').trim().slice(0, 200)
    try { await B!.add('messages', { uid: S.uid, nick: m.nick || '크루', pos: m.pos || null, tier: m.tier || null, div: m.div || 3, admin: false, room, text: (n ? n + ' · ' : '') + '[' + (it.lab || '공유') + '] ' + (it.t || ''), shr: { k: it.k, lab: it.lab, t: String(it.t || '').slice(0, 60), s: String(it.s || '').slice(0, 90), link: it.link || null }, ...(n ? { note: n } : {}), createdAt: Date.now() }); return true } catch { toast('보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'err'); return false }
  },
  /** DKO 커뮤니티(자유 게시판)에 글로 공유: DKO가 shr 카드를 그대로 그려요 */
  async shareCommunity(it: { k: string; lab: string; t: string; s?: string; link: any }, title: string, body: string) {
    const m = S.me || {} as any
    try { await B!.add('cposts', { ch: 'free', title: String(title || it.t || '').trim().slice(0, 60) || it.t, body: String(body || '').trim().slice(0, 2000), shr: { k: it.k, lab: it.lab, t: String(it.t || '').slice(0, 60), s: String(it.s || '').slice(0, 90), link: it.link || null }, uid: S.uid, nick: m.nick || '크루', votes: {}, nc: 0, createdAt: Date.now() }); return true }
    catch { toast('커뮤니티에 올리지 못했어요.', 'err'); return false }
  },
  async uncomment(id: string) { const c = S.cms.find(x => x.id === id); await B!.remove('workcm', id).catch(() => toast('지우지 못했어요.', 'err')); if (c) dropImg(c.img) },
  /** 공감 · 반응 (ups 칸만 고쳐요 → DKO 규칙에서 누구나 가능) */
  async up(x: Comment, v: any = 1) { if (x.uid === S.uid && v === 1) return; const U = { ...(x.ups || {}) }; if (U[S.uid!] === v || (v === 1 && U[S.uid!])) delete U[S.uid!]; else U[S.uid!] = v; await B!.update('workcm', x.id, { ups: U }).catch(() => {}) },
  async toggleApp(id: string, on?: boolean) { let was = false; const ok = await meMut(m => { const L = Array.isArray(m.stApps) ? m.stApps : []; was = L.includes(id); const want = on == null ? !was : on; if (want === was) return null; return { stApps: want ? [id, ...L].slice(0, 24) : L.filter(x => x !== id) } }); if (ok && on == null) toast(was ? '내 앱에서 뺐어요' : '내 앱에 담았어요 · DKO에서도 바로 열려요', 'ok'); return ok },
  /** 앱 사기: THRE3RIC COIN으로 결제해요 */
  async buy(w: Work) { const p = price(w); if (!p) return true; let had = false; const ok = await meMut(m => { if ((m.owned || {})['app:' + w.id]) { had = true; return null } if (tcOf(m) < p) return null; return { tc: tcOf(m) - p, tcLog: logAdd(m, { at: now(), n: -p, t: w.title, w: w.id }), owned: { ...(m.owned || {}), ['app:' + w.id]: true } } }); if (had) return true; if (!ok) { toast('THRE3RIC COIN이 모자라요. WALLET에서 충전해 주세요.', 'err'); throw new Error('coins') } try { await B!.update('works', w.id, { sales: { ...(w.sales || {}), [S.uid!]: { at: now(), p, c: 'tc' } } }) } catch { } return true },
  /** THRE3RIC COIN → DKO D-ot (한쪽으로만 · 비율은 설정) */
  async toDot(n: number) {
    n = Math.max(1, Math.floor(+n || 0)); const r = S.cfg.tc.dotRate || 10
    const ok = await meMut(m => tcOf(m) < n ? null : { tc: tcOf(m) - n, coins: (m.coins || 0) + n * r, tcLog: logAdd(m, { at: now(), n: -n, t: 'D-ot ' + (n * r).toLocaleString() + '개로 바꿈' }) })
    if (ok) toast('D-ot ' + (n * r).toLocaleString() + '개를 받았어요', 'ok'); else toast('THRE3RIC COIN이 모자라요.', 'err'); return ok
  },
  /** THRE3RIC COIN 충전 요청: 입금하면 운영진이 확인하고 넣어 줘요 (DKO 구매 요청과 같은 자리 · 본인과 운영진만 봐요) */
  async chargeReq(p: TcPack, depositor: string) {
    const m = S.me; if (!m) return null
    const code = 'T' + Math.random().toString(36).slice(2, 7).toUpperCase()
    try { await B!.add('orders', { uid: S.uid, nick: m.nick || '크루', kind: 't3tc', status: 'pending', tc: p.tc + (p.bonus || 0), won: p.won, depositor: String(depositor || m.nick || '').slice(0, 20), code, coins: 0, createdAt: now() }); return code }
    catch { toast('요청하지 못했어요. 잠시 뒤 다시 해 주세요.', 'err'); return null }
  },
  /** TRICK REWARD 상품 교환: 포인트를 먼저 빼고 주문을 남겨요 (실패하면 돌려줘요) */
  async redeem(it: RwItem, memo: string) {
    const m = S.me; if (!m) return false
    if (it.stock != null && it.stock <= 0) { toast('품절이에요.', 'err'); return false }
    const ok = await meMut(x => { const r = rwOf(x); if (r.pts < it.pts) return null; return { rw: { pts: r.pts - it.pts, all: r.all }, rwLog: [{ at: now(), n: -it.pts, t: it.name + ' 교환' }, ...((x.rwLog || []) as TcLog[])].slice(0, 30) } })
    if (!ok) { toast('TRICK 포인트가 모자라요.', 'err'); return false }
    try { await B!.add('orders', { uid: S.uid, nick: m.nick || '크루', kind: 't3rw', status: 'pending', item: { id: it.id, name: it.name, pts: it.pts, img: it.img || null, cat: it.cat }, pts: it.pts, memo: String(memo || '').slice(0, 120), coins: 0, code: 'R' + Math.random().toString(36).slice(2, 7).toUpperCase(), createdAt: now() }); return true }
    catch { await meMut(x => { const r = rwOf(x); return { rw: { pts: r.pts + it.pts, all: r.all } } }); toast('교환하지 못했어요. 포인트는 돌려 드렸어요.', 'err'); return false }
  },
  /** 기다리는 주문 취소 (교환이면 포인트를 돌려받아요) */
  async cancelOrder(o: Order) {
    if (o.status !== 'pending' || o.uid !== S.uid) return false
    try { await B!.remove('orders', o.id) } catch { toast('취소하지 못했어요.', 'err'); return false }
    if (o.kind === 't3rw' && o.pts) await meMut(x => { const r = rwOf(x); return { rw: { pts: r.pts + o.pts!, all: r.all }, rwLog: [{ at: now(), n: o.pts!, t: ((o.item && o.item.name) || '교환') + ' 취소 · 돌려받음' }, ...((x.rwLog || []) as TcLog[])].slice(0, 30) } })
    toast('취소했어요.', 'ok'); return true
  },
  /** THRE3RIC 리워드 적립: 작품이 보낸 요청(업적 · 기록) 또는 하루 첫 실행. 한도 안에서만 쌓여요. 받은 만큼을 돌려줘요 */
  async reward(w: Work | { id: string; title?: string; studio?: string; by?: string }, n: number, why: string): Promise<number> {
    if (!S.me || !S.uid) return 0
    const St = S.studios.find(x => x.id === (w as any).studio)
    if ((w as any).by === S.uid || (St && (St.by === S.uid || (St.members || []).includes(S.uid)))) return 0
    const d = day(); let got = 0
    await meMut(m => {
      const D = m.rwDay && m.rwDay.d === d ? m.rwDay : { d, n: 0, by: {} as Record<string, number> }
      const R = S.cfg.rw.rate; const room = Math.min(R.day - D.n, R.work - (D.by[w.id] || 0))
      got = Math.max(0, Math.min(room, Math.round(+n || 0))); if (!got) return null
      const r = rwOf(m)
      return { rw: { pts: r.pts + got, all: r.all + got }, rwDay: { d, n: D.n + got, by: { ...D.by, [w.id]: (D.by[w.id] || 0) + got } }, rwLog: [{ at: now(), n: got, t: ((w as any).title || '작품') + ' · ' + String(why || '적립').slice(0, 30), w: w.id }, ...((m.rwLog || []) as TcLog[])].slice(0, 30) }
    })
    return got
  },
  /** 작품 안 결제 (게임이 보낸 요청 · 확인 창에서 밀어서 결제) */
  async pay(w: Work, n: number, item: string) {
    n = Math.max(1, Math.min(10000, Math.round(+n || 0)))
    const ok = await meMut(m => tcOf(m) < n ? null : { tc: tcOf(m) - n, tcLog: logAdd(m, { at: now(), n: -n, t: w.title + ' · ' + String(item || '아이템').slice(0, 30), w: w.id }) })
    if (ok && !w.off && !String(w.id).startsWith('test-')) B!.bump('works', w.id, { tcRev: n }, {}).catch(() => {})
    return ok
  },
  async follow(s: Studio) { if (s.off) return; const f = { ...(s.followers || {}) }; const on = !!f[S.uid!]; if (on) delete f[S.uid!]; else f[S.uid!] = now(); await B!.update('studios', s.id, { followers: f }).catch(() => {}); toast(on ? '팔로우를 풀었어요' : s.name + ' 팔로우 · 새 소식을 받아요', 'ok') },
  async fan(s: Studio, id: string) { const cur = S.studios.find(x => x.id === s.id) || s; const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.fans || {}) }; if (f[S.uid!]) delete f[S.uid!]; else f[S.uid!] = now(); return { ...y, fans: f } }); await B!.update('studios', s.id, { road }).catch(() => {}) },
  /** 테스터 참여 · 빠지기 (모집 중인 계획) */
  async joinTest(s: Studio, id: string) {
    const cur = S.studios.find(x => x.id === s.id) || s; let joined = false, full = false
    const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.ts || {}) }; if (f[S.uid!]) delete f[S.uid!]; else { if (y.cap && Object.keys(f).length >= y.cap) { full = true; return y } f[S.uid!] = now(); joined = true } return { ...y, ts: f } })
    if (full) { toast('정원이 다 찼어요', 'err'); return false }
    try { await B!.update('studios', s.id, { road }); toast(joined ? '테스터가 됐어요! 테스트 버전을 열 수 있어요' : '테스트에서 빠졌어요', 'ok'); return true } catch { toast('반영하지 못했어요.', 'err'); return false }
  },
  /** 테스트 빌드 코드 (workcode 'tb_계획ID') */
  async testCode(rid: string) { return act.code('tb_' + rid) },
  /** 프로필 사진 (내 DKO 회원 문서의 e3pic · 작은 JPEG) */
  async setPic(dataUrl: string | null) { const ok = await meMut(() => ({ e3pic: dataUrl })); if (ok) toast(dataUrl ? '프로필 사진을 바꿨어요' : '프로필 사진을 뺐어요', 'ok'); return ok },
}
export const studioOf = (w?: Work) => w ? S.studios.find(x => x.id === w.studio) : undefined

/* ══════════ 만드는 쪽 (SPACE) ══════════ */
export const ST_MAX = 15 * 1024 * 1024
const ST_CH = 280000 // 큰 코드는 28만 자씩 나눠 저장 (문서 하나 1MB 제한)
export const bytesOf = (s: string) => { try { return new Blob([s || '']).size } catch { return (s || '').length } }
async function putCode(id: string, by: string, code: string, oldN = 0) {
  const n = Math.max(1, Math.ceil(code.length / ST_CH))
  await B!.set('workcode', id, { by, n, code: code.slice(0, ST_CH) })
  for (let i = 1; i < n; i++) await B!.set('workcode', id + '_p' + i, { by, part: i, code: code.slice(i * ST_CH, (i + 1) * ST_CH) })
  for (let i = n; i < oldN; i++) B!.remove('workcode', id + '_p' + i).catch(() => {})
  return n
}
export type Draft = { studio: string; title: string; desc: string; cat: string; tags: string[]; kind: 'code' | 'link'; url: string; code?: string | null; file?: string; cover: { e: string; c: [string, string]; img?: string | null }; price: number; remix: boolean; shots: string[]; note?: string; orig?: boolean; og?: { since?: string; note?: string } | null }
export const RD_OK = ['plan', 'doing', 'test', 'done']
const rid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
const curS = (id: string) => S.studios.find(x => x.id === id)

export const space = {
  async studioSave(o: Partial<Studio>, id?: string) {
    const name = String(o.name || '').trim().slice(0, 24)
    if (name.length < 2) { toast('스튜디오 이름을 2자 이상 적어 주세요.', 'err'); return null }
    if (S.studios.some(x => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) { toast('같은 이름의 스튜디오가 있어요.', 'err'); return null }
    const d: any = { name, emoji: o.emoji || '🎮', logo: o.logo || null, col: o.col || ['#EC4899', '#1F2937'], bio: String(o.bio || '').slice(0, 300), members: [...new Set([...(id ? [] : [S.uid!]), ...(o.members || [])])].slice(0, 12), site: String(o.site || '').slice(0, 200), roles: o.roles || {}, at: now() }
    try {
      if (id) { await B!.update('studios', id, d); toast('스튜디오를 저장했어요', 'ok'); return id }
      const nid = await B!.add('studios', { ...d, by: S.uid, followers: {}, createdAt: now(), verified: false, road: [] }); setSid(nid); toast('스튜디오를 열었어요!', 'ok'); return nid
    } catch { toast('저장하지 못했어요.', 'err'); return null }
  },
  async team(sid: string, members: string[], roles?: Record<string, string>) { try { await B!.update('studios', sid, { members: members.slice(0, 12), ...(roles ? { roles } : {}) }); return true } catch { toast('저장하지 못했어요.', 'err'); return false } },
  async workSave(W: Draft, id?: string) {
    const title = String(W.title || '').trim().slice(0, 40)
    if (!title) { toast('작품 이름을 적어 주세요.', 'err'); return null }
    if (!W.studio) { toast('올릴 스튜디오를 골라 주세요.', 'err'); return null }
    let url = ''
    if (W.kind === 'link') { url = String(W.url || '').trim(); if (!/^https:\/\//i.test(url)) { toast('링크는 https:// 로 시작해야 해요.', 'err'); return null } }
    const code = W.kind === 'code' ? String(W.code || '') : ''
    if (W.kind === 'code' && W.code != null) { if (code.trim().length < 20) { toast('코드를 넣어 주세요.', 'err'); return null } if (bytesOf(code) > ST_MAX) { toast('코드가 너무 커요 (최대 15MB).', 'err'); return null } }
    const old = id ? S.works.find(x => x.id === id) : undefined
    const o: any = { studio: W.studio, title, desc: String(W.desc || '').slice(0, 2000), cat: W.cat || 'game', tags: (W.tags || []).slice(0, 6), kind: W.kind, url, cover: W.cover, remix: W.remix !== false, pt: Math.max(0, Math.min(500, Math.round(+W.price || 0))), price: Math.max(0, Math.min(500, Math.round(+W.price || 0))) * 10, orig: !!W.orig, og: W.orig ? { since: String((W.og && W.og.since) || '').slice(0, 7), note: String((W.og && W.og.note) || '').slice(0, 400) } : null, updatedAt: now() }
    // 스크린샷 최대 6장: 새 사진은 따로(workcode) 담고 작품 문서엔 짧은 참조만 남겨요 (문서 1MB 한도)
    try { o.shots = await Promise.all((W.shots || []).filter(x => typeof x === 'string' && (x.startsWith('wc:') || (x.startsWith('data:image/') && x.length < 260000))).slice(0, 6).map(x => x.startsWith('data:') ? putImg(x) : x)) } catch { toast('스크린샷을 올리지 못했어요.', 'err'); return null }
    if (W.kind === 'code' && W.code != null) o.size = bytesOf(code); else if (old) o.size = old.size || 0; else o.size = 0
    // 오리지널 심사: 새로 신청하거나 반려된 뒤 다시 신청하면 '심사 중', 이미 승인된 건 그대로, 끄면 지워요
    if (!W.orig) Object.assign(o, { ogSt: null, ogWhy: '' })
    else if (!(old && old.orig && (old.ogSt === 'ok' || old.ogSt === 'wait'))) Object.assign(o, { ogSt: 'wait', ogWhy: '', ogAt: now() })
    try {
      if (id && old) {
        const ver = (+(old.ver || 1)) + (W.note ? 1 : 0)
        await B!.update('works', id, { ...o, ver, notes: W.note ? [{ v: ver, t: String(W.note).slice(0, 200), at: now() }, ...(old.notes || [])].slice(0, 20) : (old.notes || []) })
        if (W.kind === 'code' && W.code != null) { const n = await putCode(id, old.by || S.uid!, code, old.parts || 1); await B!.update('works', id, { parts: n }).catch(() => {}) }
        toast(W.note ? 'v' + ver + '로 업데이트했어요' : '작품을 고쳤어요', 'ok'); return id
      }
      const nid = await B!.add('works', { ...o, by: S.uid, likes: {}, stars: {}, plays: 0, pd: {}, ver: 1, notes: [{ v: 1, t: W.note || '첫 공개', at: now() }], createdAt: now(), pick: false, from: null })
      if (W.kind === 'code') { const n = await putCode(nid, S.uid!, code, 0); await B!.update('works', nid, { parts: n }).catch(() => {}) }
      toast('작품을 올렸어요! 크루가 STORE에서 바로 열 수 있어요', 'ok'); return nid
    } catch { toast('올리지 못했어요. 연결을 확인해 주세요.', 'err'); return null }
  },
  async workDel(id: string) {
    const w = S.works.find(x => x.id === id); if (!w) return
    await B!.remove('works', id).catch(() => {}); B!.remove('workcode', id).catch(() => {})
    for (let i = 1; i < (w.parts || 1); i++) B!.remove('workcode', id + '_p' + i).catch(() => {})
    S.cms.filter(x => x.w === id).forEach(x => B!.remove('workcm', x.id).catch(() => {}))
    toast('작품을 내렸어요', 'ok')
  },
  /* 로드맵 */
  async rdSave(sid: string, x: Partial<Road>, quiet = false) {
    const St = curS(sid); if (!St) return null
    const t = String(x.t || '').trim().slice(0, 60); if (!t) { toast('계획 이름을 적어 주세요.', 'err'); return null }
    const L: Road[] = Array.isArray(St.road) ? St.road : []; const old = L.find(y => y.id === x.id); const n = now()
    const st = RD_OK.includes(x.st as string) ? x.st! : 'plan'
    const it: any = { id: x.id || rid(), t, d: String(x.d || '').slice(0, 600), st, ph: st === 'test' ? (x.ph || 'alpha') : null, due: x.due || '', p: Math.max(0, Math.min(100, Math.round(+(x.p || 0)))), w: x.w || null, pub: x.pub !== false, fans: (old && old.fans) || {}, at: (old && old.at) || n, up: n, by: (old && old.by) || S.uid, who: (x.who || []).slice(0, 12), ck: (x.ck || []).filter(c => c && String(c.t).trim()).slice(0, 20).map(c => ({ t: String(c.t).slice(0, 80), ok: !!c.ok })), from: x.from || (old && old.from) || null,
      rec: st === 'test' && !!x.rec, cap: Math.max(0, Math.min(99, +(x.cap || 0))), ts: (old && old.ts) || {}, tb: x.tb !== undefined ? x.tb : (old && old.tb) || null }
    if (st === 'done') { it.p = 100; it.doneAt = (old && old.doneAt) || n } else delete it.doneAt
    const road = old ? L.map(y => y.id === it.id ? it : y) : [...L, it]
    try { await B!.update('studios', sid, { road }) } catch { toast('저장하지 못했어요.', 'err'); return null }
    if (!quiet) toast(st === 'done' && (!old || old.st !== 'done') ? '완료! 보관함으로 옮겼어요' : old ? '로드맵을 고쳤어요' : '로드맵에 올렸어요', 'ok')
    return it.id as string
  },
  async rdDel(sid: string, id: string) { const St = curS(sid); if (!St) return; await B!.update('studios', sid, { road: (St.road || []).filter((y: Road) => y.id !== id) }).catch(() => {}); toast('로드맵에서 지웠어요') },
  async rdMove(sid: string, id: string, dir: number) { const St = curS(sid); if (!St) return; const L = [...(St.road || [])]; const i = L.findIndex((y: Road) => y.id === id), j = i + dir; if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; await B!.update('studios', sid, { road: L }).catch(() => {}) },
  /** 테스트 빌드 올리기: 코드는 workcode 'tb_계획ID'에, 계획에는 정보만 */
  async testBuild(sid: string, x: Road, o: { kind: 'code' | 'link'; code?: string; url?: string; note?: string }) {
    try {
      let tb: any
      if (o.kind === 'code') { const code = String(o.code || ''); if (code.trim().length < 20) { toast('코드를 넣어 주세요.', 'err'); return false } if (bytesOf(code) > ST_MAX) { toast('코드가 너무 커요 (최대 15MB).', 'err'); return false } const parts = await putCode('tb_' + x.id, S.uid!, code, (x.tb && x.tb.parts) || 0); tb = { kind: 'code', size: bytesOf(code), parts, v: ((x.tb && x.tb.v) || 0) + 1, at: now(), note: String(o.note || '').slice(0, 120) } }
      else { const url = String(o.url || '').trim(); if (!/^https:\/\//i.test(url)) { toast('https:// 주소를 넣어 주세요.', 'err'); return false } tb = { kind: 'link', url, v: ((x.tb && x.tb.v) || 0) + 1, at: now(), note: String(o.note || '').slice(0, 120) } }
      const id = await space.rdSave(sid, { ...x, tb }, true); if (id) toast('테스트 빌드 v' + tb.v + '을(를) 올렸어요 · 테스터가 바로 열 수 있어요', 'ok'); return !!id
    } catch { toast('올리지 못했어요.', 'err'); return false }
  },
  /* 피드백 */
  /** 오리지널 심사 (운영진): 승인 · 반려(사유) */
  async ogReview(w: Work, ok: boolean, why = '') { if (!S.isAdmin) { toast('운영진만 심사할 수 있어요.', 'err'); return false } try { await B!.update('works', w.id, { ogSt: ok ? 'ok' : 'no', ogWhy: ok ? '' : String(why).slice(0, 200), ogBy: S.uid, ogAt: now() }); toast(ok ? w.title + ' · 오리지널로 승인했어요' : '반려했어요 · 만든 사람에게 사유가 보여요', 'ok'); return true } catch { toast('저장하지 못했어요.', 'err'); return false } },
  async fbDone(x: Comment, done: boolean) { try { await B!.update('workcm', x.id, { st: done ? 'done' : 'open' }); toast(done ? '반영 완료로 표시했어요' : '다시 열었어요', 'ok') } catch { toast('바꾸지 못했어요.', 'err') } },
  async reply(x: Comment, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.add('workcm', { w: x.w, uid: S.uid, t, at: now(), re: x.id }); toast('답글을 남겼어요', 'ok'); return true },
  /* 소식 (사진 · 글) */
  async newsPost(sid: string, o: { ti: string; t: string; img?: string | null; iw?: number; ih?: number; lk?: string | null }) {
    const ti = String(o.ti || '').trim().slice(0, 60), t = String(o.t || '').trim().slice(0, 1200)
    if (!ti && !t && !o.img) { toast('제목이나 내용을 적어 주세요.', 'err'); return false }
    try { const img = o.img ? (o.img.startsWith('data:') ? await putImg(o.img) : o.img) : null; await B!.add('workcm', { w: 'news:' + sid, uid: S.uid, ti, t: t || ti, img, iw: o.iw || null, ih: o.ih || null, lk: o.lk || null, at: now(), ups: {} }); toast('소식을 올렸어요 · STORE에 바로 나와요', 'ok'); return true }
    catch { toast('올리지 못했어요. 사진이 너무 크면 줄여서 다시 해 주세요.', 'err'); return false }
  },
  /* 팀 채팅 · 아이디어 */
  async say(sid: string, o: { t?: string; img?: string | null; iw?: number; ih?: number; idea?: boolean; re?: string | null }) {
    const t = String(o.t || '').trim().slice(0, 600); if (!t && !o.img) return false
    try { const img = o.img ? await putImg(o.img) : null; await B!.add('workcm', { w: 'team:' + sid, uid: S.uid, t: t || '[사진]', img, iw: o.iw || null, ih: o.ih || null, idea: !!o.idea, ...(o.re ? { rq: o.re } : {}), at: now(), ups: {} }); return true }
    catch { toast('보내지 못했어요.', 'err'); return false }
  },
  /** 아이디어 → 로드맵 계획으로 */
  async ideaToRoad(sid: string, x: Comment) { const id = await space.rdSave(sid, { t: x.t.slice(0, 60), d: '팀 채팅 아이디어에서 왔어요', st: 'plan', p: 0, pub: false, from: x.id }, true); if (id) toast('로드맵 계획으로 올렸어요 (비공개)', 'ok'); return id },
}

/* ══════════ 운영진 (THRE3RIC 설정 · 주문 처리 · 지급) ══════════
   config/t3는 DKO 규칙상 운영진만 고쳐요. 다른 크루의 회원 문서도 운영진만 고칠 수 있어요. */
const notify = (to: string, title: string, body = '') => B!.add('notifs', { to, kind: 't3', title, body, link: null, by: S.uid, createdAt: now() }).catch(() => {})
export const admin = {
  async saveCfg(patch: (c: T3Cfg) => T3Cfg) {
    if (!S.isAdmin) { toast('운영진만 바꿀 수 있어요.', 'err'); return false }
    const next = patch(S.cfg); set({ cfg: next })
    try { await B!.set('config', 't3', JSON.parse(JSON.stringify(next))); return true } catch { toast('저장하지 못했어요.', 'err'); return false }
  },
  /** 충전 요청 승인: 입금 확인 → 그 크루에게 THRE3RIC COIN */
  async approveTc(o: Order) {
    const t = S.members[o.uid]; if (!t) { toast('회원을 찾지 못했어요.', 'err'); return false }
    try {
      await B!.update('members', o.uid, { tc: tcOf(t) + (o.tc || 0), tcLog: [{ at: now(), n: o.tc || 0, t: '충전 · ' + (o.won || 0).toLocaleString() + '원' }, ...((t.tcLog || []) as TcLog[])].slice(0, 30) })
      await B!.update('orders', o.id, { status: 'done', doneAt: now(), by: (S.me && S.me.nick) || '운영진' })
      notify(o.uid, 'THRE3RIC COIN ' + (o.tc || 0).toLocaleString() + ' 충전 완료', '입금이 확인됐어요 · 주문번호 ' + (o.code || '')); toast((o.nick || '크루') + ' 님에게 넣었어요', 'ok'); return true
    } catch { toast('처리하지 못했어요.', 'err'); return false }
  },
  /** 교환 보내기: 쿠폰 번호 · 사진 · 안내를 주문에 적어요 (본인과 운영진만 봐요) · 재고 하나 줄이기 */
  async sendGift(o: Order, gift: { code?: string; img?: string | null; note?: string }) {
    try {
      await B!.update('orders', o.id, { status: 'done', doneAt: now(), by: (S.me && S.me.nick) || '운영진', gift: { code: String(gift.code || '').slice(0, 120), img: gift.img || null, note: String(gift.note || '').slice(0, 300) } })
      const id = o.item && o.item.id
      if (id) await admin.saveCfg(c => ({ ...c, rw: { ...c.rw, items: c.rw.items.map(x => x.id === id && x.stock != null ? { ...x, stock: Math.max(0, x.stock - 1) } : x) } }))
      notify(o.uid, '🎁 ' + ((o.item && o.item.name) || '상품') + ' 도착', 'TRICK REWARD 보관함에서 확인해요'); toast('보냈어요', 'ok'); return true
    } catch { toast('처리하지 못했어요.', 'err'); return false }
  },
  /** 거절 · 반려 (교환이면 포인트를 돌려줘요) */
  async reject(o: Order, why: string) {
    try {
      if (o.kind === 't3rw' && o.pts) { const t = S.members[o.uid]; if (t) { const r = rwOf(t); await B!.update('members', o.uid, { rw: { pts: r.pts + o.pts, all: r.all }, rwLog: [{ at: now(), n: o.pts, t: ((o.item && o.item.name) || '교환') + ' 반려 · 돌려받음' }, ...((t.rwLog || []) as TcLog[])].slice(0, 30) }) } }
      await B!.update('orders', o.id, { status: 'reject', doneAt: now(), by: (S.me && S.me.nick) || '운영진', why: String(why || '').slice(0, 200) })
      notify(o.uid, o.kind === 't3rw' ? ((o.item && o.item.name) || '교환') + ' 교환이 반려됐어요' : '충전 요청이 거절됐어요', (why || '') + (o.kind === 't3rw' ? ' · 포인트는 돌려 드렸어요' : '')); toast('처리했어요', 'ok'); return true
    } catch { toast('처리하지 못했어요.', 'err'); return false }
  },
  /** 지급: THRE3RIC COIN 또는 TRICK 포인트 (이벤트 · 보상) */
  async grant(uid: string, kind: 'tc' | 'pts', n: number, why: string) {
    const t = S.members[uid]; n = Math.round(+n || 0); if (!t || !n) return false
    try {
      if (kind === 'tc') await B!.update('members', uid, { tc: Math.max(0, tcOf(t) + n), tcLog: [{ at: now(), n, t: why || '운영진 지급' }, ...((t.tcLog || []) as TcLog[])].slice(0, 30) })
      else { const r = rwOf(t); await B!.update('members', uid, { rw: { pts: Math.max(0, r.pts + n), all: r.all + Math.max(0, n) }, rwLog: [{ at: now(), n, t: why || '운영진 지급' }, ...((t.rwLog || []) as TcLog[])].slice(0, 30) }) }
      notify(uid, (kind === 'tc' ? 'THRE3RIC COIN ' : 'TRICK 포인트 ') + (n > 0 ? '+' : '') + n.toLocaleString(), why || '운영진이 보냈어요'); toast('보냈어요', 'ok'); return true
    } catch { toast('보내지 못했어요.', 'err'); return false }
  },
}

/* ═══ DKO 동작 — 예전 DKO와 같은 문서 모양으로 써요 ═══ */
const vib = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { } }
const notifyD = (to: string, kind: string, title: string, body = '') => { B!.add('notifs', { to, kind, title, body, link: { tab: 'play' }, by: S.uid, createdAt: Date.now() }).catch(() => {}) }
const rwLabel = (r: Rw) => r.t === 'coin' ? (r.n || 0) + ' D-ot' : r.t === 'drop' ? 'D-ROP ' + r.n + '개' : r.t === 'mega' ? '확성기 ' + r.n + '개' : '보상'
const stamp = () => { const m = S.me || ({} as Member); return { uid: S.uid, nick: m.nick || '크루원', pos: (m as any).pos || '올라운더', tier: (m as any).tier || '골드', div: (m as any).div || 3, admin: S.isAdmin } }
export const dko = {
  /** 채팅 보내기 (room: 'all' | 'rm:방ID') */
  async send(room: string, text: string, x: { replyTo?: Msg['replyTo']; img?: string; w?: number; h?: number; shr?: any } = {}) {
    text = String(text || '').trim().slice(0, 300); if (!text && !x.img) return false
    try { await B!.add('messages', { ...stamp(), room, text: text || (x.img ? '[사진]' : ''), ...(x.replyTo ? { replyTo: x.replyTo } : {}), ...(x.img ? { img: x.img, w: x.w || 0, h: x.h || 0 } : {}), ...(x.shr ? { shr: x.shr } : {}), createdAt: msgNow() }); return true }
    catch { toast('보내지 못했어요. 연결을 확인해 주세요.', 'err'); return false }
  },
  /** 반응: 같은 걸 다시 누르면 지워요 */
  async react(m: Msg, e: string) { const cur = (m.reacts || {})[S.uid || '']; try { await B!.update('messages', m.id, { ['reacts.' + S.uid]: cur === e ? null : e }) } catch { toast('반응을 남기지 못했어요.', 'err') } },
  async unsend(m: Msg) { try { await B!.update('messages', m.id, { deleted: true, text: '', sticker: null, poll: null, reacts: {} }); toast('메시지를 지웠어요') } catch { toast('지우지 못했어요.', 'err') } },
  async roomMsgs(room: string) { try { return ((await B!.listWhere('messages', 'room', room, 500)) as Msg[]).sort((a, b) => a.createdAt - b.createdAt) } catch { return [] } },
  async createRoom(name: string, desc: string, invite: string[]) { try { return await B!.add('rooms', { name: name.trim().slice(0, 24), desc: desc.trim().slice(0, 80), by: S.uid, byNick: (S.me || {} as any).nick, members: [S.uid, ...invite.filter(x => x && x !== S.uid)], createdAt: Date.now() }) } catch { toast('방을 만들지 못했어요.', 'err'); return null } },
  /** 커뮤니티 */
  async post(d: { ch: string; title: string; body: string; img?: string; shr?: any; flair?: string }) {
    const t = d.title.trim().slice(0, 80), b = d.body.trim().slice(0, 3000); if (!t) { toast('제목을 적어 주세요.', 'err'); return null }
    try { return await B!.add('cposts', { ch: d.ch, title: t, body: b, ...(d.img ? { imgs: [d.img] } : {}), ...(d.shr ? { shr: d.shr } : {}), ...(d.flair ? { flair: d.flair } : {}), uid: S.uid, nick: (S.me || {} as any).nick, votes: {}, nc: 0, createdAt: Date.now() }) } catch { toast('글을 올리지 못했어요.', 'err'); return null }
  },
  async vote(p: CPost, v: 1 | -1) { const cur = (p.votes || {})[S.uid || ''] || 0; navigator.vibrate?.(6); try { await B!.update('cposts', p.id, { ['votes.' + S.uid]: cur === v ? null : v }) } catch { toast('추천하지 못했어요.', 'err') } },
  async comments(post: string) { try { return (await B!.listWhere('ccomments', 'post', post, 400)).sort((a: any, b: any) => a.createdAt - b.createdAt) } catch { return [] } },
  async comment(p: CPost, text: string, parent?: string) {
    text = String(text || '').trim().slice(0, 1000); if (!text) return false
    try { await B!.add('ccomments', { post: p.id, ch: p.ch, uid: S.uid, nick: (S.me || {} as any).nick, text, ...(parent ? { parent } : {}), votes: {}, createdAt: Date.now() }); await B!.inc('cposts', p.id, 'nc', 1).catch(() => {}); return true } catch { toast('댓글을 달지 못했어요.', 'err'); return false }
  },
  /** 파티 (parties): 참가자 목록에 내 도장을 넣고 빼요 */
  async openParty(f: { title: string; mode: string; maxMembers: number; roles: Record<string, number>; lo?: string; hi?: string }) {
    try { return await B!.add('parties', { ...f, title: f.title.trim().slice(0, 40), any: false, uid: S.uid, hostNick: (S.me || {} as any).nick, participants: [stamp()], createdAt: Date.now() }) } catch { toast('파티를 열지 못했어요.', 'err'); return null }
  },
  async joinParty(p: any, on: boolean) {
    const L = (p.participants || []).filter((x: any) => x.uid !== S.uid)
    if (on && L.length >= (p.maxMembers || 5)) { toast('파티가 가득 찼어요.', 'err'); return }
    try { await B!.update('parties', p.id, { participants: on ? [...L, stamp()] : L }); vib(on ? [6, 24, 10] : 6) } catch { toast('처리하지 못했어요.', 'err') }
  },
  async closeParty(p: any) { try { await B!.remove('parties', p.id); toast('파티를 닫았어요') } catch { toast('닫지 못했어요.', 'err') } },
  async attend(ev: any, on: boolean) { const L = (ev.attendees || []).filter((x: any) => x.uid !== S.uid); try { await B!.update('events', ev.id, { attendees: on ? [...L, stamp()] : L }); vib(on ? [6, 24, 10] : 6) } catch { toast('처리하지 못했어요.', 'err') } },
  /* ── 1대1 진검승부 ── */
  async challenge(o: any, f: { rule: string; msg: string; at?: number }) {
    const m: any = S.me || {}
    try { await B!.add('duels', { type: 'ch', a: S.uid, aNick: m.nick, aPos: m.pos, b: o.id, bNick: o.nick, bPos: o.pos, rule: f.rule, heroRule: '', msg: f.msg || '', at: f.at || 0, status: 'open', preds: {}, createdAt: Date.now() }); notifyD(o.id, 'match', m.nick + ' 님이 1대1 도전장을 보냈어요', f.rule + (f.msg ? ' · ' + f.msg : '')); toast('도전장을 보냈어요!', 'ok'); return true } catch { toast('보내지 못했어요.', 'err'); return false }
  },
  async respond(d: any, yes: boolean) { try { await B!.update('duels', d.id, { status: yes ? 'accepted' : 'declined', respAt: Date.now() }); notifyD(d.a, 'match', d.bNick + (yes ? ' 님이 도전을 받아들였어요' : ' 님이 도전을 거절했어요'), yes ? '경기 후 결과를 등록해 주세요' : ''); toast(yes ? '도전을 받아들였어요. 1대1 방에서 만나요!' : '거절했어요', 'ok') } catch { toast('처리하지 못했어요.', 'err') } },
  async record(f: { my: number; op: number; map?: string; myHero?: string; opHero?: string; to?: any; rule?: string }, d?: any) {
    const m: any = S.me || {}, uid = S.uid!, o = d ? null : f.to
    const mineA = d ? d.a === uid : true, sa = mineA ? +f.my : +f.op, sb = mineA ? +f.op : +f.my, A = d ? d.a : uid, Bb = d ? d.b : o.id
    const patch = { sa, sb, win: sa === sb ? 'draw' : (sa > sb ? A : Bb), heroA: mineA ? f.myHero || '' : f.opHero || '', heroB: mineA ? f.opHero || '' : f.myHero || '', map: f.map || '', memo: '', by: uid, recAt: Date.now(), playedAt: Date.now(), status: 'pending', period: duelPeriod(Date.now()) }
    try { if (d) await B!.update('duels', d.id, patch); else await B!.add('duels', { type: 'rec', a: uid, aNick: m.nick, aPos: m.pos, b: o.id, bNick: o.nick, bPos: o.pos, rule: f.rule || '', preds: {}, createdAt: Date.now(), ...patch })
      notifyD(d ? (d.a === uid ? d.b : d.a) : o.id, 'match', m.nick + ' 님이 1대1 결과를 등록했어요', sa + ' : ' + sb + ' · 확인해 주세요'); toast('결과를 등록했어요. 상대가 확인하면 순위에 들어가요.', 'ok'); return true } catch { toast('등록하지 못했어요.', 'err'); return false }
  },
  async confirm(d: any, yes: boolean) { try { await B!.update('duels', d.id, { status: yes ? 'done' : 'disputed', confAt: Date.now(), confBy: S.uid }); toast(yes ? '결과를 확인했어요' : '이의를 남겼어요. 운영진이 확인할게요.', 'ok') } catch { toast('처리하지 못했어요.', 'err') } },
  async cancelDuel(d: any) { try { await B!.update('duels', d.id, { status: 'cancel' }); toast('취소했어요') } catch { toast('취소하지 못했어요.', 'err') } },
  /** 1대1 승부 예측 (duels.preds) */
  async predictDuel(d: any, side: 'a' | 'b') { if (d.preds && d.preds[S.uid || '']) return; try { await B!.update('duels', d.id, { ['preds.' + S.uid]: side }); await meMut((cur: any) => ({ bp: (cur.bp || 0) + PRED_BP[0] })); vib(10); toast('예측했어요 · +' + PRED_BP[0] + ' BP · 맞히면 +' + PRED_BP[1] + ' BP', 'ok') } catch { toast('예측하지 못했어요.', 'err') } },
  /* ── e스포츠 예측 (esmatches · 회원 pred 칸) ── */
  async predictEs(x: any, w: 'a' | 'b', sc?: string) { if (mLocked(x)) { toast('경기가 시작돼서 예측이 마감됐어요.', 'err'); return } vib(10); await meMut((cur: any) => ({ pred: { ...(cur.pred || {}), [x.id]: { w, s: sc || '', at: Date.now() } } })) },
  async claimEs(x: any) {
    const cur: any = S.me; const P = ((cur && cur.pred) || {})[x.id]; if (!P || x.status !== 'done' || P.w !== x.winner || (cur.predGot || {})[x.id]) return
    const exact = P.s && P.s === (x.winner === 'a' ? x.sa + ':' + x.sb : x.sb + ':' + x.sa), pt = PRED_PT.win + (exact ? PRED_PT.exact : 0)
    const ok = await meMut((c2: any) => ({ predGot: { ...(c2.predGot || {}), [x.id]: 1 }, ep: (c2.ep || 0) + pt, bp: (c2.bp || 0) + PRED_PT.bp }))
    if (ok) { vib([10, 40, 20]); toast('예측 적중! +' + pt + '점 · BP +' + PRED_PT.bp, 'gold') }
  },
  async pickTeam(id: string) { await meMut(() => ({ team: id, teamAt: Date.now() })); toast('응원을 시작했어요!', 'ok') },
  async addMatch(d: { a: string; b: string; stage: string; bo: number; at: number }) { try { await B!.add('esmatches', { ...d, status: 'open', preds: {}, by: S.uid, createdAt: Date.now() }); toast('경기를 등록했어요', 'ok') } catch { toast('등록하지 못했어요.', 'err') } },
  async setResult(x: any, sa: number, sb: number) { if (sa === sb) { toast('비길 수 없어요.', 'err'); return } try { await B!.update('esmatches', x.id, { status: 'done', sa, sb, winner: sa > sb ? 'a' : 'b', doneAt: Date.now() }); toast('결과를 확정했어요', 'ok') } catch { toast('처리하지 못했어요.', 'err') } },
  /* ── 금융: 주식 TRK · 크루 코인 · 예금 ── */
  finAct() { return finAct(S.cposts, S.msgs, Object.values(S.members).filter(m => isOnline(m as any)).length) },
  async trade(side: 'buy' | 'sell', n: number) {
    n = Math.floor(n); if (!(n > 0)) return false
    if (!S.fin.some(x => x.id === 'trk')) { try { await B!.set('fin', 'trk', { pool: { s: FIN.PS, r: FIN.PR }, issued: FIN.SH, devSh: FIN.DEV0, hist: [{ t: Date.now(), p: FIN.PR / FIN.PS }] }) } catch { } }
    const St = finStock(S.fin), act = dko.finAct(), m: any = S.me, F = finMe(m), fee = finVip(m) ? 0 : FIN.FEE, nick = m.nick
    if (side === 'buy') {
      const raw = ammBuy(St.pool, n); if (!isFinite(raw)) { toast('풀에 남은 주식보다 많이 살 수 없어요.', 'err'); return false }
      const cost = Math.ceil(raw * act * (1 + fee)); if ((m.coins || 0) < cost) { toast('D-ot이 모자라요.', 'err'); return false }
      const ok = await meMut((cur: any) => { const f = finMe(cur); return { coins: (cur.coins || 0) - cost, fin: { ...(cur.fin || {}), sh: f.sh + n, cost: f.cost + cost, since: f.sh > 0 ? ((cur.fin || {}).since || Date.now()) : Date.now() } } }); if (!ok) return false
      const P = { s: St.pool.s - n, r: St.pool.r + raw }
      await B!.bump('fin', 'trk', { 'pool.s': -n, 'pool.r': raw, cash: Math.max(0, cost - raw) }, { hist: pushHist(St.hist, P.r / P.s) }).catch(() => {})
      if (cost >= FIN.BIG) B!.add('finnews', { t: Date.now(), x: '📈 ' + nick + ' 님이 TRK ' + n.toLocaleString() + '주 대량 매수 (' + cost.toLocaleString() + ' D-ot)', kind: 'big', by: S.uid }).catch(() => {})
      vib([8, 30, 12]); toast('TRK ' + n + '주를 샀어요 · ' + cost.toLocaleString() + ' D-ot', 'ok'); return true
    }
    if (n > F.sh) { toast('가진 주식보다 많이 팔 수 없어요.', 'err'); return false }
    const raw = ammSell(St.pool, n), get = Math.floor(raw * act * (1 - fee))
    const ok = await meMut((cur: any) => { const f = finMe(cur), left = f.sh - n; return { coins: (cur.coins || 0) + get, fin: { ...(cur.fin || {}), sh: left, cost: left > 0 ? Math.round(f.cost * left / f.sh) : 0 } } }); if (!ok) return false
    const P = { s: St.pool.s + n, r: St.pool.r - raw }
    await B!.bump('fin', 'trk', { 'pool.s': n, 'pool.r': -raw, cash: Math.max(0, raw * act - get) }, { hist: pushHist(St.hist, P.r / P.s) }).catch(() => {})
    vib([8, 30, 12]); toast('TRK ' + n + '주를 팔았어요 · +' + get.toLocaleString() + ' D-ot', 'ok'); return true
  },
  async coinNew(f: { sym: string; name: string; type: 'btc' | 'doge'; perk?: string }) {
    const m: any = S.me; if ((m.coins || 0) < FIN.COIN_FEE) { toast('발행 수수료 ' + FIN.COIN_FEE + ' D-ot이 필요해요.', 'err'); return null }
    const sym = String(f.sym || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (sym.length < 2) { toast('기호는 영문 · 숫자 2~5자예요.', 'err'); return null }
    if (S.fincoins.some(k => k.sym === sym) || sym === 'TRK') { toast('이미 있는 기호예요.', 'err'); return null }
    if (S.fincoins.filter(k => k.by === S.uid).length >= 2) { toast('한 사람당 코인은 2개까지 만들 수 있어요.', 'err'); return null }
    const btc = f.type === 'btc', sup = btc ? 21000 : 1000000, mine = Math.round(sup * (btc ? .1 : .05)), now = Date.now()
    const doc = { sym, name: String(f.name || sym).slice(0, 16), by: S.uid, nick: m.nick, type: btc ? 'btc' : 'doge', cap: btc ? sup : 0, supply: sup, pool: { s: sup - mine, r: FIN.COIN_FEE }, perk: String(f.perk || '').slice(0, 60), perkN: 0, createdAt: now, lastMint: now, hist: [{ t: now, p: FIN.COIN_FEE / (sup - mine) }] }
    if (!await meMut((cur: any) => ({ coins: (cur.coins || 0) - FIN.COIN_FEE }))) return null
    try { const id = await B!.add('fincoins', doc); await meMut((cur: any) => ({ fin: { ...(cur.fin || {}), coins: { ...finMe(cur).coins, [id]: { n: mine, cost: 0 } } } })); B!.add('finnews', { t: now, x: '🪙 새 코인 상장 · ' + doc.name + ' (' + sym + ')', kind: 'list', by: S.uid }).catch(() => {}); toast(sym + ' 코인을 발행했어요!', 'gold'); return id } catch { toast('발행하지 못했어요.', 'err'); return null }
  },
  async coinTrade(id: string, side: 'buy' | 'sell', amt: number) {
    const k = S.fincoins.find(x => x.id === id); if (!k) return false; const m: any = S.me, F = finMe(m), fee = finVip(m) ? 0 : FIN.FEE; amt = Math.floor(amt); if (!(amt > 0)) return false
    if (side === 'buy') {
      const n = ammFor(k.pool, Math.floor(amt / (1 + fee))); if (n < 1) { toast('금액이 너무 적어요.', 'err'); return false } if ((m.coins || 0) < amt) { toast('D-ot이 모자라요.', 'err'); return false }
      const raw = ammBuy(k.pool, n), pay = Math.ceil(raw * (1 + fee))
      if (!await meMut((cur: any) => { const f = finMe(cur), h = f.coins[id] || { n: 0, cost: 0 }; return { coins: (cur.coins || 0) - pay, fin: { ...(cur.fin || {}), coins: { ...f.coins, [id]: { n: (+h.n || 0) + n, cost: (+h.cost || 0) + pay } } } } })) return false
      await B!.bump('fincoins', id, { 'pool.s': -n, 'pool.r': raw }, { hist: pushHist(k.hist, (k.pool.r + raw) / (k.pool.s - n)) }).catch(() => {}); vib([8, 30, 12]); toast(k.sym + ' ' + n.toLocaleString() + '개를 샀어요', 'ok'); return true
    }
    const h = F.coins[id] || { n: 0 }; if (amt > (+h.n || 0)) { toast('가진 수량보다 많이 팔 수 없어요.', 'err'); return false }
    const raw = ammSell(k.pool, amt), get = Math.floor(raw * (1 - fee))
    if (!await meMut((cur: any) => { const f = finMe(cur), hh = f.coins[id] || { n: 0, cost: 0 }, left = (+hh.n || 0) - amt, C = { ...f.coins }; if (left > 0) C[id] = { n: left, cost: Math.round((+hh.cost || 0) * left / (+hh.n || 1)) }; else delete C[id]; return { coins: (cur.coins || 0) + get, fin: { ...(cur.fin || {}), coins: C } } })) return false
    await B!.bump('fincoins', id, { 'pool.s': amt, 'pool.r': -raw }, { hist: pushHist(k.hist, (k.pool.r - raw) / (k.pool.s + amt)) }).catch(() => {}); vib([8, 30, 12]); toast(k.sym + ' ' + amt.toLocaleString() + '개를 팔았어요 · +' + get + ' D-ot', 'ok'); return true
  },
  async coinMint(id: string) {
    const k = S.fincoins.find(x => x.id === id); if (!k || k.by !== S.uid || k.type !== 'doge') return; if (Date.now() - (k.lastMint || 0) < 20 * 3600000) { toast('하루에 한 번 발행할 수 있어요.', 'err'); return }
    const n = Math.round((k.supply || 1e6) * .02); await B!.update('fincoins', id, { supply: (k.supply || 0) + n, lastMint: Date.now() }); await meMut((cur: any) => { const f = finMe(cur), h = f.coins[id] || { n: 0, cost: 0 }; return { fin: { ...(cur.fin || {}), coins: { ...f.coins, [id]: { n: (+h.n || 0) + n, cost: +h.cost || 0 } } } } }); toast('오늘 발행분 ' + n.toLocaleString() + ' ' + k.sym + '를 받았어요', 'ok')
  },
  async deposit(amt: number, plan: number) {
    const P = FIN.DEP[plan], m: any = S.me, F = finMe(m); amt = Math.floor(amt)
    if (!P || amt < FIN.DEP_MIN) { toast('최소 ' + FIN.DEP_MIN + ' D-ot부터 맡길 수 있어요.', 'err'); return } if (F.dep.length >= FIN.DEP_MAX) { toast('예금은 동시에 ' + FIN.DEP_MAX + '개까지예요.', 'err'); return } if ((m.coins || 0) < amt) { toast('D-ot이 모자라요.', 'err'); return }
    if (await meMut((cur: any) => { const f = finMe(cur); return { coins: (cur.coins || 0) - amt, fin: { ...(cur.fin || {}), dep: [...f.dep, { id: Date.now().toString(36), amt, d: P.d, r: P.r, at: Date.now() }] } } })) { vib([8, 30, 12]); toast(P.n + ' ' + amt.toLocaleString() + ' D-ot을 맡겼어요', 'ok') }
  },
  async withdraw(id: string) {
    const d = finMe(S.me).dep.find(x => x.id === id); if (!d) return; const due = d.at + d.d * 86400000, got = Date.now() >= due ? Math.floor(d.amt * (1 + d.r)) : d.amt
    if (await meMut((cur: any) => { const f = finMe(cur); return { coins: (cur.coins || 0) + got, fin: { ...(cur.fin || {}), dep: f.dep.filter(x => x.id !== id) } } })) toast(Date.now() >= due ? '만기! 이자까지 ' + got.toLocaleString() + ' D-ot을 받았어요' : '중도 해지 · 원금 ' + got.toLocaleString() + ' D-ot을 돌려받았어요', 'ok')
  },
  /* ── 광고 (adreq): D-ot을 내고 신청 → 운영진 승인 → 기간 동안 커뮤니티 피드에 ── */
  async requestAd(ad: any) {
    const P = S.adsprog; if (!P.on) { toast('지금은 광고 신청을 받지 않아요.', 'err'); return false }
    if (!await meMut((cur: any) => (cur.coins || 0) < P.price ? null : { coins: (cur.coins || 0) - P.price })) { toast('D-ot이 모자라요.', 'err'); return false }
    try { await B!.add('adreq', { uid: S.uid, nick: (S.me as any).nick, ad, price: P.price, days: P.days, status: 'pending', createdAt: Date.now() }); toast('광고 승인 요청을 보냈어요. 승인되면 알려 드려요.', 'ok'); return true } catch { await meMut((cur: any) => ({ coins: (cur.coins || 0) + P.price })); toast('신청하지 못했어요.', 'err'); return false }
  },
  async cancelAd(r: any) { if (r.uid !== S.uid || r.status !== 'pending') return; try { await B!.update('adreq', r.id, { status: 'cancel', doneAt: Date.now() }); await meMut((cur: any) => ({ coins: (cur.coins || 0) + (r.price || 0) })); toast('신청을 취소하고 D-ot을 돌려받았어요', 'ok') } catch { toast('취소하지 못했어요.', 'err') } },
  async judgeAd(r: any, yes: boolean) {
    if (!S.isAdmin) return; const s0 = Date.now()
    try { if (yes) await B!.update('adreq', r.id, { status: 'live', start: s0, end: s0 + (r.days || 7) * 86400000, by: (S.me as any).nick })
      else { await B!.update('adreq', r.id, { status: 'rejected', doneAt: s0 }); const t: any = S.members[r.uid]; if (t) await B!.update('members', r.uid, { coins: (t.coins || 0) + (r.price || 0) }) }
      notifyD(r.uid, 'order', yes ? '📣 광고가 승인됐어요!' : '광고가 거절됐어요 · D-ot은 돌려 드렸어요', (r.ad && r.ad.t) || ''); toast('처리했어요', 'ok') } catch { toast('처리하지 못했어요.', 'err') }
  },
  /* ── 음악: 내 노래 3곡까지 (회원 songs 칸 · 파일은 Storage music/) ── */
  async addSong(f: File) {
    const cur: any = S.me || {}; const L = Array.isArray(cur.songs) ? cur.songs : []
    if (L.length >= 3) { toast('노래는 3곡까지 올릴 수 있어요.', 'err'); return false }
    if (f.type && !/^audio\//.test(f.type)) { toast('음악 파일(MP3 · M4A)만 올릴 수 있어요.', 'err'); return false }
    const mb = f.size / 1048576; if (mb > 12) { toast('노래는 12MB까지예요.', 'err'); return false }
    if (!B!.upload) { toast('예시 모드에서는 올릴 수 없어요.', 'err'); return false }
    const d = await new Promise<number>(res => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => res(a.duration || 0); a.onerror = () => res(-1); a.src = URL.createObjectURL(f) })
    if (d < 0) { toast('재생할 수 없는 파일이에요.', 'err'); return false }
    const id = 's' + Date.now().toString(36)
    try { const u = await B!.upload('music/' + S.uid + '/' + id + '.' + ((f.name || '').split('.').pop() || 'mp3').slice(0, 5), f)
      const t = String(f.name || '내 노래').replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim().slice(0, 40) || '내 노래'
      await meMut((c0: any) => ({ songs: [...(Array.isArray(c0.songs) ? c0.songs : []), { id, t, u, d: Math.round(d), at: Date.now(), mb: +mb.toFixed(1) }] })); toast('"' + t + '"을(를) 올렸어요', 'ok'); return true } catch { toast('노래를 올리지 못했어요.', 'err'); return false }
  },
  async delSong(id: string) { await meMut((c0: any) => ({ songs: (Array.isArray(c0.songs) ? c0.songs : []).filter((x: any) => x.id !== id) })) },
  /* ── 미니게임 기록 (회원 aim · stairs 칸) ── */
  async finishGame(k: 'aim' | 'stairs', score: number) {
    const day = new Date().toDateString(); let first = false, best = false
    await meMut((m: any) => { const a = m[k] || {}; first = a.day !== day; best = score > (a.best || 0); const p: any = { [k]: { best: Math.max(a.best || 0, score), day, plays: (a.plays || 0) + 1, last: score } }; if (first) p.bp = (m.bp || 0) + 15; if (best && score > 0) p.coins = (m.coins || 0) + 10; return p })
    if (first || best) toast((best && score > 0 ? '최고 기록 갱신! ' : '오늘의 첫 판 ') + [first ? '+15 BP' : '', best && score > 0 ? '+10 D-ot' : ''].filter(Boolean).join(' · '), 'gold')
  },
  /* ── 꾸미기: 픽셀 캐릭터 사기 · 프로필 사진 고르기 (예전 DKO와 같은 owned['hero:…'] · pfp 칸) ── */
  async buyHero(h: { id: string; n: string; price: number }) {
    const ok = await meMut((cur: any) => (cur.owned || {})['hero:' + h.id] || (cur.coins || 0) < h.price ? null : { coins: (cur.coins || 0) - h.price, owned: { ...(cur.owned || {}), ['hero:' + h.id]: true } })
    if (ok) { vib([10, 40, 16]); toast(h.n + '을(를) 데려왔어요!', 'gold') } else toast('D-ot이 모자라요.', 'err'); return ok
  },
  async setPfp(v: string) { await meMut(() => ({ pfp: v } as any)); vib(8); toast('프로필 사진을 바꿨어요', 'ok') },
  /* ── 상점 ── */
  async claim(t: number, lane: 'f' | 'p') {
    const SS = S.season; let got: Rw | null = null
    const ok = await meMut((cur: any) => { const P = passOf(cur, SS), x = PASS_TRACK[t], r = x && x[lane]; if (!r || t > tierOf(cur) || P[lane].includes(t) || (lane === 'p' && !P.premium)) return null
      got = r; const patch: any = { pass: { s: SS.id, premium: P.premium, f: lane === 'f' ? [...P.f, t] : P.f, p: lane === 'p' ? [...P.p, t] : P.p } }; applyRw(patch, cur, r); return patch })
    if (ok && got) { vib([10, 40, 16]); toast(rwLabel(got) + ' 받았어요!', 'gold') }
  },
  async claimAll() {
    const SS = S.season; let n = 0
    const ok = await meMut((cur: any) => { const P = passOf(cur, SS), T = tierOf(cur), f = [...P.f], p = [...P.p], patch: any = {}
      for (let t = 1; t <= T; t++) { const x = PASS_TRACK[t]!; if (x.f && !f.includes(t)) { f.push(t); applyRw(patch, cur, x.f); n++ } if (P.premium && x.p && !p.includes(t)) { p.push(t); applyRw(patch, cur, x.p); n++ } }
      if (!n) return null; patch.pass = { s: SS.id, premium: P.premium, f, p }; return patch })
    if (ok && n) { vib([10, 40, 16]); toast('보상 ' + n + '개를 모두 받았어요!', 'gold') }
  },
  /** D-ROP 열기: 결과를 먼저 정하고(화면은 바로), 저장은 뒤에서 */
  async openDrop(kind: string) {
    const me: any = S.me; if (!me || !(dropCnt(me, kind) > 0)) { toast('열 수 있는 드롭이 없어요.', 'err'); return null }
    const res = rollDrop(me, kind), K = DROP_KINDS[kind] || DROP_KINDS.normal
    const ok = await meMut((cur: any) => { if (!(dropCnt(cur, kind) > 0)) return null; const r = res.path[DROP_TAPS]
      const patch: any = kind === 'normal' ? { drops: cur.drops - 1 } : { dropsK: { ...(cur.dropsK || {}), [kind]: dropCnt(cur, kind) - 1 } }
      patch.dropPity = r >= 2 ? 0 : (cur.dropPity || 0) + 1; applyRw(patch, cur, res.rw); if (K.bp) patch.bp = (patch.bp != null ? patch.bp : cur.bp || 0) + K.bp
      patch.stat = { ...(cur.stat || {}), drops: ((cur.stat || {}).drops || 0) + 1 }; return patch })
    return ok ? res : null
  },
  async buyMega(n: number, price: number) {
    const ok = await meMut((cur: any) => (cur.coins || 0) < price ? null : { coins: (cur.coins || 0) - price, mega: (cur.mega || 0) + n })
    if (ok) { vib([8, 30, 12]); toast('확성기 ' + n + '개를 샀어요', 'ok') } else toast('D-ot이 모자라요.', 'err'); return ok
  },
  async useMega(text: string) {
    text = text.trim().slice(0, 60); if (!text) return false
    const ok = await meMut((cur: any) => (cur.mega || 0) < 1 ? null : { mega: (cur.mega || 0) - 1 })
    if (!ok) { toast('확성기가 없어요. 상점에서 살 수 있어요.', 'err'); return false }
    try { await B!.add('messages', { ...stamp(), room: 'all', text, mega: true, megaUntil: Date.now() + MEGA_SECS * 1000, createdAt: msgNow() }); toast('확성기를 외쳤어요! 60초 동안 걸려 있어요.', 'gold'); return true } catch { toast('보내지 못했어요.', 'err'); return false }
  },
  async diaToDot(d: number, n: number) {
    const ok = await meMut((cur: any) => (cur.dia || 0) < d ? null : { dia: (cur.dia || 0) - d, coins: (cur.coins || 0) + n })
    if (ok) { vib([10, 40, 10]); toast('D-iamond ' + d + '개 → D-ot ' + n.toLocaleString() + '개로 바꿨어요', 'ok') } else toast('D-iamond가 모자라요.', 'err'); return ok
  },
  /** 현금 결제 요청 (입금 → 운영진 확인): PREMIUM PASS · D-iamond 묶음 — 예전 DKO 주문과 같은 모양 */
  async order(kind: 'pass' | 'dia', dep: string, pack?: { id: string; dia: number; bonus?: number; price: number; name: string }) {
    const m: any = S.me || {}; const code = 'DKO-' + Math.random().toString(36).slice(2, 6).toUpperCase()
    if (S.dOrders.some(o => o.uid === S.uid && o.kind === kind && o.status === 'pending')) { toast('이미 확인을 기다리는 요청이 있어요.', 'err'); return null }
    try { await B!.add('orders', { uid: S.uid, nick: m.nick, depositor: dep || m.nick, code, kind, coins: 0, dia: pack ? pack.dia + (pack.bonus || 0) : 0, packId: pack ? pack.id : null, packName: pack ? pack.name : null, price: pack ? pack.price : PASS_PRICE, status: 'pending', createdAt: Date.now() }); return code } catch { toast('요청을 보내지 못했어요.', 'err'); return null }
  },
  async delPost(p: CPost) { try { await B!.remove('cposts', p.id); toast('글을 지웠어요'); return true } catch { toast('지우지 못했어요.', 'err'); return false } },
}
