// DKO 금융 — 예전 DKO와 같은 규칙 · 같은 문서: fin/trk(주식 TRK) · fincoins(크루 코인) · finnews(소식) · 회원 fin 칸(sh · cost · coins · dep · vip)
// 가격은 자동 시장(AMM): 풀에 든 주식(s)과 D-ot(r)으로 정해지고, 살수록 오르고 팔수록 내려가요. 앱 활성도(최근 글 · 채팅 · 접속)가 TRK 가격을 조금 끌어올려요.
export const FIN = { SH: 10000, DEV0: 1500, PS: 8500, PR: 85000, FEE: .01, COIN_FEE: 300, DEP: [{ d: 7, r: .02, n: '7일 예금' }, { d: 30, r: .1, n: '30일 예금' }], DEP_MAX: 3, DEP_MIN: 50, BIG: 500 }
export const FIN_TIER: [number, string, string][] = [[.05, '사외이사', '#FFD54A'], [.01, '주요 주주', '#7CC8FF'], [0, '개미 주주', '#9AA6BC']]
export type Pool = { s: number; r: number }
export const finStock = (fin: any[]) => { const d = (fin || []).find(x => x.id === 'trk'); const D = { pool: { s: FIN.PS, r: FIN.PR }, issued: FIN.SH, devSh: FIN.DEV0, hist: [] as { t: number; p: number }[] }; if (!d) return { ...D, _new: 1 }; return { ...D, ...d, pool: { ...D.pool, ...(d.pool || {}) } } }
export const finMe = (m: any) => { const f = (m && m.fin) || {}; return { sh: +f.sh || 0, cost: +f.cost || 0, coins: (f.coins || {}) as Record<string, { n: number; cost: number }>, dep: (Array.isArray(f.dep) ? f.dep : []) as { id: string; amt: number; d: number; r: number; at: number }[], vip: +f.vip || 0 } }
export const finVip = (m: any) => finMe(m).vip > Date.now()
export const ammBuy = (P: Pool, n: number) => n >= P.s ? Infinity : P.r * P.s / (P.s - n) - P.r
export const ammSell = (P: Pool, n: number) => P.r - P.r * P.s / (P.s + n)
export const ammFor = (P: Pool, x: number) => Math.floor(P.s - P.r * P.s / (P.r + x))
export const coinPx = (k: any) => k && k.pool && k.pool.s > 0 ? k.pool.r / k.pool.s : 0
/** 앱 활성도 배수 (0.8 ~ 1.6) */
export function finAct(cposts: any[], msgs: any[], online: number) {
  const now = Date.now(), W = 7 * 86400000
  const posts = cposts.filter(p => (p.createdAt || 0) > now - W).length, m = msgs.filter(x => (x.createdAt || 0) > now - W).length
  return Math.max(.8, Math.min(1.6, .88 + Math.min(.18, posts * .006) + Math.min(.14, m * .0007) + Math.min(.1, online * .02)))
}
export const fnum = (n: number, d?: number) => { n = +n || 0; if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + 'M'; if (Math.abs(n) >= 1e4) return (n / 1e3).toFixed(1) + 'K'; return d != null ? n.toFixed(d) : Math.round(n).toLocaleString() }
export const histChg = (h: { t: number; p: number }[] | undefined) => { if (!h || h.length < 2) return 0; const cur = h[h.length - 1].p; const old = [...h].reverse().find(x => x.t <= Date.now() - 86400000) || h[0]; return old.p ? cur / old.p - 1 : 0 }
export const pushHist = (h: { t: number; p: number }[] | undefined, p: number) => { const L = (h || []).slice(-119), now = Date.now(); if (L.length > 1 && now - L[L.length - 1].t < 5 * 60000) L[L.length - 1] = { t: L[L.length - 1].t, p }; else L.push({ t: now, p }); return L }
