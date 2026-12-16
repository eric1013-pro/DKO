// DKO 플레이 규칙 — 1대1 진검승부(duels) · e스포츠 예측(esmatches) · 예전 DKO와 같은 값
export type Team = { id: string; n: string; s: string; c: string[]; r: string; wf?: number }
export const OWCS_TEAMS: Team[] = [
  {id:'zeta',n:'ZETA DIVISION',s:'ZETA',c:['#3A3F4A','#0B0D12'],r:'asia'},{id:'cr',n:'Crazy Raccoon',s:'CR',c:['#FF4D6D','#8A0A22'],r:'asia'},{id:'t1',n:'T1',s:'T1',c:['#E4002B','#5A0010'],r:'asia',wf:1},
  {id:'rzg',n:'RØDE ZANSIDE GAMING',s:'RZG',c:['#2FB46E','#0A4A2A'],r:'asia'},{id:'o2',n:'O2 Blast',s:'O2',c:['#4AA8F2','#0D3A7A'],r:'asia'},{id:'falcons',n:'Team Falcons',s:'FLC',c:['#1ED17E','#0A5A36'],r:'asia'},
  {id:'cheese',n:'Cheeseburger',s:'CHZ',c:['#FFC233','#A86A00'],r:'asia'},{id:'superbad',n:'SuperBad',s:'SB',c:['#A98BFF','#3A1E9A'],r:'asia'},{id:'poker',n:'POKER FACE',s:'PF',c:['#E6ECF4','#6A7486'],r:'asia'},
  {id:'g1234',n:'1234',s:'1234',c:['#FF8A3D','#8A2A00'],r:'emea',wf:1},{id:'ag',n:'All Gamers',s:'AG',c:['#FF5A5A','#7A0A0A'],r:'cn',wf:1},{id:'dal',n:'Dallas Fuel',s:'DAL',c:['#2F7FE0','#0A2A6A'],r:'na',wf:1},
  {id:'ssg',n:'Spacestation Gaming',s:'SSG',c:['#C8CDD6','#3A3F4A'],r:'na',wf:1},{id:'tl',n:'Team Liquid',s:'TL',c:['#5A8AE0','#0A1E4A'],r:'na',wf:1},{id:'peps',n:'Team Peps',s:'PEPS',c:['#FFB13D','#7A4A00'],r:'emea',wf:1},
  {id:'tm',n:'Twisted Minds',s:'TM',c:['#B98CFF','#3A1A7A'],r:'emea',wf:1},{id:'wbg',n:'Weibo Gaming',s:'WBG',c:['#FF7A2E','#6A1A00'],r:'cn',wf:1}
];
export const TEAM: Record<string, Team> = Object.fromEntries(OWCS_TEAMS.map(t => [t.id, t]))
export const ES_REG: [string, string][] = [['asia', 'OWCS ASIA'], ['na', 'NA'], ['emea', 'EMEA'], ['cn', 'CHINA'], ['wf', '월드 파이널']]
export const PRED_PT = { win: 100, exact: 50, bp: 30 }
export const PRED_BP = [5, 30]
export const mLocked = (x: any) => x.status !== 'open' || Date.now() >= (x.at || 0)

export const DUEL_EPOCH = new Date(2026, 10, 2).getTime(), DUEL_SPAN = 14 * 86400000
export const DUEL_RULES = ['50점 데스매치', 'FT3', 'FT5', 'FT7']
export const duelPeriod = (ts: number) => Math.floor((ts - DUEL_EPOCH) / DUEL_SPAN)
export const periodRange = (p: number) => [DUEL_EPOCH + p * DUEL_SPAN, DUEL_EPOCH + (p + 1) * DUEL_SPAN - 1]
const md = (ts: number) => { const d = new Date(ts); return (d.getMonth() + 1) + '.' + String(d.getDate()).padStart(2, '0') }
export const periodLabel = (p: number) => { const [a, b] = periodRange(p); return md(a) + ' – ' + md(b) }
export const duelFinal = (d: any) => !!d && d.sa != null && d.status === 'done'
/** 2주 시즌 순위: 엘로(1000에서 시작, 점수 차가 클수록 크게 움직여요) */
export function duelStandings(duels: any[], period: number | null) {
  const list = duels.filter(d => duelFinal(d) && (period == null || (d.period != null ? d.period : duelPeriod(d.playedAt || d.recAt || d.createdAt)) === period)).sort((a, b) => (a.playedAt || a.recAt || 0) - (b.playedAt || b.recAt || 0))
  const P: Record<string, any> = {}
  const get = (id: string, nk: string, pos: string) => P[id] || (P[id] = { uid: id, nick: nk, pos, r: 1000, w: 0, l: 0, d: 0, n: 0, streak: 0, best: 0 })
  for (const d of list) {
    const A = get(d.a, d.aNick, d.aPos), B = get(d.b, d.bNick, d.bPos)
    const ea = 1 / (1 + Math.pow(10, (B.r - A.r) / 400)), sa = d.win === 'draw' ? .5 : d.win === d.a ? 1 : 0
    const K = 24 + Math.min(16, Math.abs((d.sa || 0) - (d.sb || 0)) * 4)
    A.r += K * (sa - ea); B.r += K * ((1 - sa) - (1 - ea)); A.n++; B.n++
    if (sa === 1) { A.w++; B.l++; A.streak = Math.max(0, A.streak) + 1; B.streak = Math.min(0, B.streak) - 1 } else if (sa === 0) { B.w++; A.l++; B.streak = Math.max(0, B.streak) + 1; A.streak = Math.min(0, A.streak) - 1 } else { A.d++; B.d++ }
    A.best = Math.max(A.best, A.streak); B.best = Math.max(B.best, B.streak)
  }
  return Object.values(P).map(x => ({ ...x, r: Math.round(x.r) })).sort((a, b) => b.r - a.r || b.w - a.w)
}
