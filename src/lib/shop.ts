// DKO 상점 규칙 — 예전 DKO와 같은 값 · 같은 회원 칸(coins · dia · bp · mega · drops · dropsK · dropPity · pass · owned)
import { PX_HEROES, SKINS } from './pixel'

export const PASS_PRICE = 3000, BP_PER_TIER = 100, PASS_TIERS = 20, MEGA_PRICE = 30, MEGA_SECS = 60
/** 시즌: config/season 문서가 있으면 그걸 써요 (없으면 시즌 1) */
export type Season = { id: string; name: string; title: string; end: number }
export const SEASON0: Season = { id: 'S1', name: 'SEASON 1', title: '창단 시즌', end: new Date(2026, 10, 30, 23, 59, 59).getTime() }

export type Rw = { t: 'coin' | 'mega' | 'stk' | 'name' | 'title' | 'soon' | 'skin' | 'drop' | 'bp' | 'hero'; n?: number; id?: string; v?: string; bonus?: number; myth?: number }
const R = { coin: (n: number): Rw => ({ t: 'coin', n }), mega: (n: number): Rw => ({ t: 'mega', n }), stk: (id: string): Rw => ({ t: 'stk', id }), name: (): Rw => ({ t: 'name' }), title: (v: string): Rw => ({ t: 'title', v }), skin: (id: string): Rw => ({ t: 'skin', id }), drop: (n: number): Rw => ({ t: 'drop', n }) }
export const PASS_TRACK: ({ f: Rw | null; p: Rw | null } | null)[] = [null,
  { f: R.coin(20), p: R.name() }, { f: R.skin('face.wink'), p: R.coin(40) }, { f: R.coin(20), p: R.stk('best') }, { f: R.drop(1), p: R.skin('deco.halo') }, { f: R.mega(1), p: R.skin('body.armor') },
  { f: R.coin(20), p: R.drop(2) }, { f: R.coin(20), p: R.stk('ult') }, { f: R.skin('head.cat'), p: R.skin('face.heart') }, { f: R.coin(20), p: R.skin('color.orange') }, { f: R.mega(1), p: R.title('시즌 1 개척자') },
  { f: null, p: R.skin('legs.hover') }, { f: R.coin(30), p: R.stk('shot') }, { f: R.skin('body.suit'), p: R.skin('color.purple') }, { f: R.coin(30), p: R.skin('head.knight') }, { f: R.mega(1), p: R.skin('color.gold') },
  { f: R.drop(1), p: R.skin('deco.crown') }, { f: R.coin(30), p: R.stk('congrats') }, { f: null, p: R.skin('deco.aura') }, { f: R.coin(40), p: R.drop(2) }, { f: R.coin(60), p: R.skin('deco.wings') },
]
export const passOf = (m: any, S: Season) => { const p = m && m.pass; return p && p.s === S.id ? { premium: !!p.premium, f: (p.f || []) as number[], p: (p.p || []) as number[] } : { premium: false, f: [] as number[], p: [] as number[] } }
export const bpOf = (m: any) => (m && m.bp) || 0
export const tierOf = (m: any) => Math.min(PASS_TIERS, Math.floor(bpOf(m) / BP_PER_TIER))
const STK_N: Record<string, string> = { best: '최고야', ult: '궁극기 준비', shot: '헤드샷', congrats: '축하해' }
export const rwText = (r: Rw | null) => !r ? '' : r.t === 'drop' ? 'D-ROP ' + r.n + '개' : r.t === 'coin' ? (r.n || 0).toLocaleString() + ' D-ot' : r.t === 'mega' ? '확성기 ' + r.n + '개' : r.t === 'bp' ? 'BP ' + r.n : r.t === 'stk' ? '이모티콘 "' + (STK_N[r.id!] || r.id) + '"' : r.t === 'skin' ? '스킨 "' + ((SKINS as any)[r.id!]?.n || r.id) + '"' : r.t === 'hero' ? '캐릭터 "' + ((PX_HEROES as any[]).find(h => h.id === r.id)?.n || r.id) + '"' : r.t === 'name' ? '금빛 프리미엄 이름' : r.t === 'title' ? '칭호 "' + r.v + '"' : (r.v || '') + ' (출시 예정)'
export const rwIc = (r: Rw | null) => !r ? 'lock' : ({ coin: 'coin', mega: 'megaphone', stk: 'smile', name: 'crown', title: 'ribbon', soon: 'sparkle', skin: 'user', drop: 'gift', bp: 'bolt', hero: 'user' } as any)[r.t] || 'gift'
/** 보상을 회원 칸 변경으로 */
export function applyRw(patch: any, cur: any, r: Rw) {
  const g = (k: string, d = 0) => patch[k] != null ? patch[k] : (cur[k] || d)
  if (r.t === 'coin') patch.coins = g('coins') + (r.n || 0)
  if (r.t === 'mega') patch.mega = g('mega') + (r.n || 0)
  if (r.t === 'bp') patch.bp = g('bp') + (r.n || 0)
  if (r.t === 'drop') patch.drops = g('drops') + (r.n || 0)
  if (r.t === 'title') patch.title = r.v
  if (r.t === 'stk' || r.t === 'skin' || r.t === 'hero') { const o = { ...(patch.owned || cur.owned || {}) }; o[r.t === 'stk' ? r.id! : r.t + ':' + r.id] = true; patch.owned = o }
  if (r.bonus) patch.coins = g('coins') + r.bonus
}

/* ── D-ROP: 다섯 번 두드릴 때마다 등급이 오를 수 있어요. 10번 연속 꽝이면 레전더리 보장 ── */
export const DROP_R = [{ k: 'rare', n: '레어', e: 'RARE', c: ['#8CD2FF', '#2F7FE0'] }, { k: 'epic', n: '에픽', e: 'EPIC', c: ['#D2B2FF', '#7A44E8'] }, { k: 'leg', n: '레전더리', e: 'LEGENDARY', c: ['#FFC27A', '#E84800'] }, { k: 'ult', n: '얼티밋', e: 'ULTIMATE', c: ['#FF8FA3', '#C8143E'] }, { k: 'myth', n: '신화', e: 'MYTHIC', c: ['#FFF08A', '#E0308F'] }]
export const DROP_UP = [.42, .28, .14, .07], DROP_TAPS = 5, DROP_PITY = 10
export const DROP_KINDS: Record<string, { n: string; sub: string; c: string[]; ic: string; coin?: number; bp?: number; minR?: number; up?: number }> = {
  normal: { n: 'D-ROP', sub: '기본 드롭', c: ['#FF8A3D', '#C93800'], ic: 'gift' },
  xmas: { n: '크리스마스 D-ROP', sub: '연말 한정 · D-ot 1.3배 · BP +30', c: ['#E8283F', '#13804A'], ic: 'gift', coin: 1.3, bp: 30 },
  gold: { n: '골드 D-ROP', sub: '에픽부터 시작해요', c: ['#FFD54A', '#C47A00'], ic: 'crown', minR: 1 },
  star: { n: '별빛 D-ROP', sub: '등급이 오를 확률이 조금 더 높아요', c: ['#9D8CFF', '#3A2BA8'], ic: 'star', up: .04 },
}
export const dropCnt = (m: any, k: string) => k === 'normal' ? (m && m.drops) || 0 : ((m && m.dropsK) || {})[k] || 0
export const dropTotal = (m: any) => Object.keys(DROP_KINDS).reduce((s, k) => s + dropCnt(m, k), 0)
const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const pick = <T,>(L: T[]) => L[Math.floor(Math.random() * L.length)]
export function rollDrop(me: any, kind: string) {
  const K = DROP_KINDS[kind] || DROP_KINDS.normal
  let r = K.minR || 0; const path = [r]
  for (let i = 0; i < DROP_TAPS; i++) { if (r < 4 && Math.random() < DROP_UP[r] + (K.up || 0)) r++; path.push(r) }
  if ((me.dropPity || 0) + 1 >= DROP_PITY && r < 2) { r = 2; path[DROP_TAPS] = 2; if (path[DROP_TAPS - 1] < 1) path[DROP_TAPS - 1] = 1 }
  const owned = (me && me.owned) || {}
  const heroes = (PX_HEROES as any[]).filter(h => !h.hidden && h.price && !owned['hero:' + h.id])
  const skins = Object.keys(SKINS).filter(k => (SKINS as any)[k].price && !owned['skin:' + k])
  const T: (() => Rw)[][] = [
    [() => ({ t: 'coin', n: rint(7, 18) }), () => ({ t: 'bp', n: 40 }), () => ({ t: 'mega', n: 1 })],
    [() => ({ t: 'coin', n: rint(28, 42) }), () => ({ t: 'bp', n: 100 }), () => ({ t: 'mega', n: 3 })],
    [() => ({ t: 'coin', n: rint(70, 105) }), () => skins.length ? { t: 'skin', id: pick(skins) } : { t: 'coin', n: 84 }],
    [() => heroes.length ? { t: 'hero', id: pick(heroes).id } : { t: 'coin', n: 210 }, () => ({ t: 'coin', n: 210 })],
    [() => heroes.length ? { t: 'hero', id: pick(heroes).id, myth: 1, bonus: 210 } : { t: 'coin', n: 560, myth: 1 }],
  ]
  const rw = pick(T[r])(); if (K.coin && rw.t === 'coin') rw.n = Math.round((rw.n || 0) * K.coin)
  return { path, r, rw }
}
/** D-iamond → D-ot 바꾸기 표 */
export const DOT_X = [{ d: 10, n: 100, tag: '' }, { d: 30, n: 330, tag: '+10%' }, { d: 100, n: 1200, tag: '+20%' }, { d: 300, n: 3900, tag: '+30% BEST' }]
export const DIA_PACKS = [{ id: 'd10', dia: 10, bonus: 0, price: 1000, name: 'D-iamond 한 조각' }, { id: 'd33', dia: 30, bonus: 3, price: 3000, name: 'D-iamond 한 줌', tag: '+10%' }, { id: 'd120', dia: 100, bonus: 20, price: 10000, name: 'D-iamond 상자', tag: '+20% BEST' }]
