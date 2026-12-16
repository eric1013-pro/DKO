// DKO와 같은 규칙 · 계산 (DKO 앱의 st99.js / store.js와 같은 문서를 같은 방식으로 읽어요)
export type Work = {
  id: string; studio: string; title: string; desc?: string; cat?: string; tags?: string[]; kind: 'code' | 'link'; url?: string
  cover?: { e?: string; c?: [string, string]; img?: string | null }; shots?: string[]; price?: number; likes?: Record<string, number>
  stars?: Record<string, number>; plays?: number; pd?: Record<string, number>; ph?: Record<string, number>; pc?: Record<string, number>; ver?: number; notes?: { v: number; t: string; at: number }[]; createdAt?: number
  updatedAt?: number; pick?: boolean; sales?: Record<string, { at: number; p: number }>; by?: string; remix?: boolean; parts?: number; size?: number
  /** 공식 앱: 저장소(GitHub Pages) 주소로 여는 앱 · 하위 문서(같은 저장소 안의 다른 페이지) */
  off?: boolean; repo?: string; subs?: Sub[]
  /** 가격(트릭 코인) · 오리지널(기획부터 공개까지 공들인 작품) · 게임 안 결제 합계 */
  pt?: number; orig?: boolean; og?: { since?: string; note?: string } | null; tcRev?: number
  /** 오리지널 심사: 신청(wait) → 운영진 승인(ok) · 반려(no). 승인돼야 금빛 띠가 붙어요 */
  ogSt?: 'wait' | 'ok' | 'no' | null; ogWhy?: string; ogBy?: string; ogAt?: number
  [k: string]: any
}
export type Sub = { id: string; t: string; d?: string; path: string; ic?: string; old?: boolean }
export type Phase = 'alpha' | 'beta' | 'rc'
export type Road = {
  id: string; t: string; d?: string; st: 'plan' | 'doing' | 'test' | 'done'; ph?: Phase | null; due?: string; p?: number; w?: string | null; pub?: boolean
  fans?: Record<string, number>; at?: number; up?: number; doneAt?: number; who?: string[]; ck?: { t: string; ok: boolean }[]; from?: string | null; by?: string
  /** 테스터 모집: 모집 중 · 정원(0 = 제한 없음) · 참여한 크루 · 테스트 빌드(코드는 workcode 'tb_계획ID') */
  rec?: boolean; cap?: number; ts?: Record<string, number>; tb?: { kind: 'code' | 'link'; url?: string; size?: number; parts?: number; v: number; at: number; note?: string } | null
}
export type Studio = {
  id: string; name: string; emoji?: string; logo?: string | null; col?: [string, string]; bio?: string; members?: string[]; site?: string
  by?: string; followers?: Record<string, number>; verified?: boolean; createdAt?: number; at?: number; road?: Road[]; roles?: Record<string, string>
  [k: string]: any
}
/** workcm 한 줄: 리뷰 · 피드백 · 답글 · (w가 'news:스튜디오') 소식 · (w가 'team:스튜디오') 팀 채팅 */
export type Comment = { id: string; w: string; uid: string; t: string; at: number; re?: string; fb?: string; st?: string; ups?: Record<string, any>; img?: string | null; iw?: number; ih?: number; ti?: string; idea?: boolean; lk?: string | null; bt?: Phase | null; rd?: string; [k: string]: any }
export type Member = { pos?: string; tier?: string; div?: number; dia?: number; lastSeen?: number; stealth?: boolean; pass?: any; bio?: string; crewRank?: string; mostHeroes?: string[]; loginId?: string; pfp?: string; bp?: number; mega?: number; joinedAt?: number; id: string; uid?: string; nick?: string; coins?: number; tc?: number; tcLog?: TcLog[]; rw?: { pts: number; all: number }; rwLog?: TcLog[]; rwDay?: { d: number; n: number; by: Record<string, number> }; owned?: Record<string, boolean>; stApps?: string[]; auth?: string; banned?: boolean; banUntil?: number; e3pic?: string | null; [k: string]: any }

export const ST_CAT: [string, string][] = [['all', '전체'], ['game', '게임'], ['tool', '도구'], ['art', '아트'], ['web', '웹사이트'], ['lab', '실험']]
export const catL = (k?: string) => (ST_CAT.find(x => x[0] === k) || ST_CAT[1])[1]
export const isGame = (w: Work) => w.cat === 'game'
export const avg = (w: Work) => { const S = Object.values(w.stars || {}); return S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0 }
export const nStars = (w: Work) => Object.keys(w.stars || {}).length
export const nLikes = (w: Work) => Object.keys(w.likes || {}).length
/** 함께 연 크루 수 (한 사람은 하루 한 번만 세요) */
export const nPlayers = (w: Work) => Object.keys(w.pd || {}).length
export const score = (w: Work) => { const L = nLikes(w), P = +(w.plays || 0), S = Object.values(w.stars || {}); const sa = S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0; const age = (Date.now() - (w.createdAt || 0)) / 86400000; return (L * 3 + P * 0.5 + nPlayers(w) * 2 + sa * S.length * 2 + (w.pick ? 40 : 0)) / Math.pow(age + 2, 0.6) }
export const rank = (L: Work[]) => [...L].sort((a, b) => score(b) - score(a))
/** 한국 시간 기준 날짜 번호 (자정에 바뀌어요) */
export const day = (t = Date.now()) => Math.floor((t + 9 * 3600000) / 86400000)
/** 날마다 연 크루 수 (최근 n일, 오래된 날부터) */
export const series = (w: Work, n = 14) => { const d = day(); return Array.from({ length: n }, (_, i) => +((w.ph || {})['d' + (d - n + 1 + i)] || 0)) }
export const sumSeries = (L: Work[], n = 14) => L.reduce((a, w) => series(w, n).map((v, i) => v + a[i]), Array(n).fill(0) as number[])
/** 이틀 이상 다시 찾은 크루 */
export const returning = (w: Work) => Object.values(w.pc || {}).filter(c => +c >= 2).length
export const dayLabel = (offset: number) => { const t = new Date(Date.now() - offset * 86400000); return (t.getMonth() + 1) + '/' + t.getDate() }
export const pick = <T,>(L: T[], n: number, seed = day()) => { const A = [...L]; let s = seed + 7; for (let i = A.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [A[i], A[j]] = [A[j], A[i]] } return A.slice(0, n) }
const hash = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296 }
/** 가격은 THRE3RIC COIN(TC). 예전 작품(D-ot 가격만 있는 것)은 10 D-ot = 1 TC로 읽어요 */
export const TC_RATE = 10
export const price = (w?: Work) => !w ? 0 : w.pt != null ? Math.max(0, +w.pt || 0) : Math.ceil(Math.max(0, +(w.price || 0)) / TC_RATE)
/** 승인된 오리지널만 띠 · 제작 이야기 · 오리지널 줄에 나와요 */
export const isOrig = (w?: Partial<Work> | null) => !!w && !!w.orig && w.ogSt === 'ok'
export const ogWait = (w?: Partial<Work> | null) => !!w && !!w.orig && w.ogSt === 'wait'
export const tcOf = (m?: Member | null) => Math.max(0, Math.floor(+((m && m.tc) || 0)))
export const dotOf = (m?: Member | null) => Math.max(0, Math.floor(+((m && m.coins) || 0)))
export type TcLog = { at: number; n: number; t: string; w?: string }
/* ══════════ THRE3RIC WALLET ══════════
   재화 셋을 한 지갑에서 봐요 (모두 회원 문서 members/{uid} 안, DKO 규칙 그대로):
   ① THRE3RIC COIN (tc) — 가장 위 재화. 입금 충전 요청 → 운영진 승인, 또는 운영진 지급. D-ot으로 바꿀 수 있어요(반대는 안 돼요).
   ② DKO D-ot (coins) — DKO 재화. THRE3RIC COIN에서 바꿔 받아요.
   ③ TRICK 포인트 (rw.pts) — 작품을 하며 쌓여요. TRICK REWARD 상점에서 상품으로 바꿔요.
   설정(상품 · 가격 · 충전 묶음 · 배경)은 config/t3 한 문서 — DKO 규칙상 운영진만 고쳐요.
   주문(상품 교환 · 충전 요청)은 orders — 본인과 운영진만 읽어요(기프티콘 번호가 다른 크루에게 안 보여요). */
export type RwItem = { id: string; name: string; cat: string; pts: number; img?: string | null; stock?: number | null; tag?: 'limit' | 'new' | 'hot' | null; desc?: string; how?: string; on?: boolean; ord?: number }
export type RwCat = { id: string; l: string; ic: string }
export type TcPack = { tc: number; won: number; bonus?: number }
export type T3Cfg = {
  rw: { open: boolean; banner: { t: string; s: string }; cats: RwCat[]; items: RwItem[]; rate: { first: number; work: number; day: number } }
  tc: { packs: TcPack[]; bank: string; dotRate: number }
  look: { today: 'aurora' | 'mesh' | 'waves' | 'stars' | 'photo'; todayImg?: string | null }
}
export const T3_DEFAULT: T3Cfg = {
  rw: { open: true, banner: { t: 'TRICK REWARD 상점 오픈!', s: '게임을 플레이하고, 다양한 리워드를 교환하세요!' },
    cats: [{ id: 'food', l: '푸드 & 음료', ic: 'cup' }, { id: 'card', l: '기프트카드', ic: 'ticket' }, { id: 'game', l: '게임 쿠폰', ic: 'game' }, { id: 'voucher', l: '상품권', ic: 'gift' }],
    items: [], rate: { first: 10, work: 300, day: 1000 } },
  tc: { packs: [{ tc: 100, won: 1000 }, { tc: 550, won: 5000, bonus: 50 }, { tc: 1150, won: 10000, bonus: 150 }, { tc: 3600, won: 30000, bonus: 600 }], bank: '', dotRate: 10 },
  look: { today: 'aurora', todayImg: null },
}
/** 저장된 설정 위에 기본값을 깔아요 (칸이 빠져 있어도 안전하게) */
export function cfgOf(x?: Partial<T3Cfg> | null): T3Cfg {
  const D = T3_DEFAULT, r: any = (x && x.rw) || {}, t: any = (x && x.tc) || {}, l: any = (x && x.look) || {}
  return { rw: { ...D.rw, ...r, banner: { ...D.rw.banner, ...(r.banner || {}) }, cats: Array.isArray(r.cats) && r.cats.length ? r.cats : D.rw.cats, items: Array.isArray(r.items) ? r.items : [], rate: { ...D.rw.rate, ...(r.rate || {}) } },
    tc: { ...D.tc, ...t, packs: Array.isArray(t.packs) && t.packs.length ? t.packs : D.tc.packs }, look: { ...D.look, ...l } }
}
export type Order = { id: string; uid: string; nick?: string; kind: 't3rw' | 't3tc'; status: 'pending' | 'done' | 'reject'; createdAt: number; code?: string
  item?: { id: string; name: string; pts: number; img?: string | null; cat?: string }; pts?: number; memo?: string
  tc?: number; won?: number; depositor?: string; coins?: number
  gift?: { code?: string; img?: string | null; note?: string } | null; doneAt?: number; by?: string; why?: string }
/* TRICK 포인트 (rw): { pts 지금 쓸 수 있는 · all 지금까지 모은 }, rwLog 최근 30건, rwDay { d 오늘 · n 오늘 합 · by 작품별 }.
   적립 한도는 config의 rate(하루 첫 실행 · 작품 하나 하루 · 모두 합쳐 하루). 자기 스튜디오 작품에서는 쌓이지 않아요. */
export const RW_TIERS: { k: string; l: string; at: number; c: string }[] = [{ k: 'b', l: '브론즈', at: 0, c: '#D9A27A' }, { k: 's', l: '실버', at: 3000, c: '#C9D6E6' }, { k: 'g', l: '골드', at: 10000, c: '#F5C04A' }, { k: 'p', l: '플래티넘', at: 30000, c: '#8FE3D6' }, { k: 'd', l: '다이아', at: 80000, c: '#9ED3FF' }]
export const rwOf = (m?: Member | null) => ({ pts: Math.max(0, Math.floor(+((m && m.rw && m.rw.pts) || 0))), all: Math.max(0, Math.floor(+((m && m.rw && m.rw.all) || 0))) })
export const tierOf = (all: number) => { let i = 0; RW_TIERS.forEach((t, j) => { if (all >= t.at) i = j }); const cur = RW_TIERS[i], next = RW_TIERS[i + 1]; return { cur, next, k: next ? (all - cur.at) / (next.at - cur.at) : 1 } }
export const won = (n: number) => n.toLocaleString() + '원'
export const canEdit = (uid: string | null, isAdmin: boolean, S?: Studio) => !!S && (S.by === uid || (S.members || []).includes(uid || '') || isAdmin)
export const owns = (me: Member | null, uid: string | null, isAdmin: boolean, w: Work, S?: Studio) => {
  if (!price(w)) return true; if (!me) return false; if (w.by === uid || isAdmin) return true; if (S && canEdit(uid, isAdmin, S)) return true
  return !!(me.owned || {})['app:' + w.id] || !!(w.sales || {})[uid || '']
}
export const fnum = (n: number) => n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '만' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + '천' : String(n)
export const ago = (t?: number) => { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전'; if (s < 86400 * 30) return Math.floor(s / 86400) + '일 전'; const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일' }
export const hhmm = (t: number) => { const d = new Date(t); const h = d.getHours(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') }
export const bytes = (n?: number) => !n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'

/* ── 스튜디오 알고리즘: 오늘 뜨는 스튜디오 ──
   최근 활동(작품 업데이트 · 소식 · 로드맵) + 팔로워 + 작품 반응을 모으고, 날마다 다른 순서가 되게 살짝 섞어요.
   내가 아직 팔로우하지 않은 곳에 조금 더 기회를 줘요. */
export function studioScore(S: Studio, works: Work[], news: Comment[], uid: string | null) {
  if (S.off) return 0
  const W = works.filter(w => w.studio === S.id)
  if (!W.length && !(S.bio || '').trim()) return 0
  const now = Date.now(), D = 86400000
  const fresh = (t?: number) => t ? Math.max(0, 1 - (now - t) / (14 * D)) : 0
  const act = W.reduce((a, w) => a + fresh(w.updatedAt || w.createdAt) * 6, 0) + news.filter(n => n.w === 'news:' + S.id).reduce((a, n) => a + fresh(n.at) * 5, 0) + (S.road || []).reduce((a, r) => a + fresh(r.up || r.at) * 2, 0)
  const love = W.reduce((a, w) => a + nLikes(w) * 1.5 + nPlayers(w) + avg(w) * nStars(w) * 0.6, 0)
  const fol = Object.keys(S.followers || {}).length
  const base = act + Math.sqrt(love) * 3 + fol * 1.4 + (S.verified ? 4 : 0) + W.length * 1.2
  const fresh2 = uid && !(S.followers || {})[uid] ? 1.25 : 1
  return (base + 2) * fresh2 * (0.7 + 0.6 * hash(S.id + ':' + day()))
}

/* ── 로드맵 ── 계획 → 진행 중 → 테스트(알파 · 베타 · 출시 후보) → 완료(보관함) */
export const RD_ST: Record<string, { l: string; c: string }> = { plan: { l: '계획', c: '#9DB4FF' }, doing: { l: '진행 중', c: '#5BAFF9' }, test: { l: '테스트', c: '#C4A6FF' }, done: { l: '완료', c: '#34D399' } }
export const PHASE: Record<Phase, { l: string; s: string; c: string }> = { alpha: { l: '알파', s: '내부 테스트', c: '#C4A6FF' }, beta: { l: '베타', s: '크루 테스트', c: '#F0A6FF' }, rc: { l: '출시 후보', s: '마지막 점검', c: '#FFB4D6' } }
export const stLabel = (x: Road) => x.st === 'test' && x.ph ? PHASE[x.ph].l + ' 테스트' : (RD_ST[x.st] || RD_ST.plan).l
export const stColor = (x: Road) => x.st === 'test' && x.ph ? PHASE[x.ph].c : (RD_ST[x.st] || RD_ST.plan).c
export const roadOf = (S?: Studio) => Array.isArray(S && S.road) ? S!.road! : []
export const roadPub = (S?: Studio) => roadOf(S).filter(x => x.pub !== false)
export const roadFans = (x: Road) => Object.keys(x.fans || {}).length
export const nTesters = (x: Road) => Object.keys(x.ts || {}).length
export const recruiting = (x: Road) => x.st === 'test' && !!x.rec && x.pub !== false
export const testFull = (x: Road) => !!x.cap && nTesters(x) >= x.cap
export const roadProg = (L: Road[]) => L.length ? Math.round(L.reduce((a, x) => a + (x.st === 'done' ? 100 : +(x.p || 0)), 0) / L.length) : 0
export const dueL = (v?: string) => { if (!v) return '시기 미정'; const [y, m] = String(v).split('-').map(Number); const d = new Date(); return (y !== d.getFullYear() ? y + '년 ' : '') + m + '월' }

/* ── 로그인: DKO와 같은 계정 ── */
const ADMINS = [{ id: 'LKH', alias: ['lkh', '야건'] }, { id: 'Thre3ric', alias: ['thre3ric', 'threr3ic', '트릭이'] }]
export const normKey = (s: string) => (s || '').normalize('NFC').trim().toLowerCase()
export const accountKey = (s: string) => { const a = ADMINS.find(a => a.alias.includes(normKey(s))); return a ? normKey(a.id) : normKey(s) }
function b32(str: string) { const A = 'abcdefghijklmnopqrstuvwxyz234567'; const bs = new TextEncoder().encode(str); let bits = 0, val = 0, out = ''; for (const b of bs) { val = ((val << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { out += A[(val >>> (bits - 5)) & 31]; bits -= 5 } } if (bits > 0) out += A[(val << (5 - bits)) & 31]; return out }
export const emailOf = (key: string) => 'u' + b32(key) + '@dko-crew.app'
export const padPw = (pw: string) => 'dko:' + pw + ':crew'
export const isBanned = (m?: Member | null) => !!(m && m.banned && (!m.banUntil || Date.now() < m.banUntil))

/* ══════════ 공식 앱 (저장소 주소 기반) ══════════
   Firestore에 문서를 만들지 않고 앱 안에 고정해서 보여줘요. 주소는 GitHub Pages(저장소 이름 = 경로)에서 나와요.
   하위 문서 = 같은 저장소 안의 다른 폴더 페이지 (DKO의 store/ · space/는 예전 버전으로 그대로 남겨 둬요) */
export const GH = 'https://eric1013-pro.github.io/'
export const OFF_STUDIO: Studio = { id: 'dko', name: 'DKO', emoji: '🎮', logo: GH + 'dko/icon-192.png', col: ['#F99E1A', '#1B1F2E'], bio: '오버워치 크루 대깨옵들의 모임 공식 앱. 광장 · 채팅 · 내전 팀 짜기가 한곳에 있어요.', members: [], by: '', followers: {}, verified: true, off: true, site: GH + 'dko/', createdAt: Date.UTC(2025, 8, 1), road: [] }
export const OFF_WORKS: Work[] = [{
  id: 'dko', studio: 'dko', title: 'DKO 대깨옵', cat: 'web', kind: 'link', off: true, repo: 'eric1013-pro/dko', url: GH + 'dko/',
  desc: '크루 광장 · 전체 채팅 · 1대1~6대6 내전 팀 배정.\nE3 STORE에서 공유한 앱과 게임도 DKO 채팅으로 바로 보내요.',
  tags: ['공식', '크루', '커뮤니티'], cover: { e: '🎮', c: ['#F99E1A', '#1B1F2E'], img: GH + 'dko/icon-192.png' }, shots: [GH + 'dko/preview.png'],
  price: 0, likes: {}, stars: {}, plays: 0, pd: {}, ver: 31, notes: [{ v: 31, t: 'E3 STORE · SPACE와 연결', at: Date.UTC(2026, 11, 5) }], createdAt: Date.UTC(2025, 8, 1), updatedAt: Date.UTC(2026, 11, 5), pick: true, by: '', remix: false,
  subs: [
    { id: 'main', t: 'DKO 메인', d: '광장 · 채팅 · 내전', path: '', ic: 'home' },
    { id: 'store', t: 'DKO STORE', d: '예전 스토어 · 그대로 남겨 둔 버전', path: 'store/', ic: 'bag', old: true },
    { id: 'studio', t: 'DKO STUDIO', d: '예전 스튜디오 · 그대로 남겨 둔 버전', path: 'space/', ic: 'box', old: true },
  ],
}]
export const subUrl = (w: Work, s: Sub) => (w.url || '').replace(/\/?$/, '/') + s.path

/* 스튜디오 색 입히기: 대표 색으로 강조색 · 글자색 · 옅은 바탕을 만들고, 흰 글자가 읽히게 밝기를 맞춰요 */
export const lum = (hex: string) => { const m = /^#?([\da-f]{6})$/i.exec(hex || ''); if (!m) return 0.5; const n = parseInt(m[1], 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
export function studioVars(col: [string, string] | undefined, light: boolean): Record<string, string> {
  if (!col) return {}
  const a = col[0], L = lum(a)
  const acc = L > 0.32 ? `color-mix(in oklab, ${a} ${Math.round(100 - (L - 0.32) * 90)}%, black)` : L < 0.06 ? `color-mix(in oklab, ${a} 70%, white)` : a
  const tx = light ? (L > 0.25 ? `color-mix(in oklab, ${a} 55%, black)` : a) : (L < 0.35 ? `color-mix(in oklab, ${a} 62%, white)` : a)
  return { '--c-acc': acc, '--c-acctx': tx, '--c-accsoft': `color-mix(in oklab, ${a} ${light ? 14 : 20}%, transparent)` }
}
