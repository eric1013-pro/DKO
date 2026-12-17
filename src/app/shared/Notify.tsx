// 알림 센터: 새 컬렉션 없이, 이미 있는 데이터(작품 · 스튜디오 · 글)에서 '나에게 온 일'을 모아 보여 줘요.
//  답글 · 내 작품의 피드백/리뷰 · 팀 채팅 · 팔로우한 스튜디오 소식 · 테스트 빌드 · 테스터 모집 · 새 팔로워 · 구매 · 오리지널 심사 결과 (+ 운영진: 심사 신청)
//  + THRE3RIC 알림(notifs, kind 't3'): 교환 상품 도착 · 충전 승인 · 반려 · 지급 (+ 운영진: 대기 중인 교환·충전 요청)
//  읽음은 이 기기에 '마지막으로 본 때'로 기억해요.
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { getState, useStore } from '@/lib/store'
import { canEdit, recruiting, roadPub, type Studio } from '@/lib/core'
import { ago } from '@/lib/core'
import { AppIcon, Btn, Coin, Seg, StudioLogo, cx, nickOf, vib } from '../kit'
import { Ic } from '../icons'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Mascot } from '../Mascot'
import { useNav, type Nav } from '../nav'

type N = { id: string; at: number; ic: string; c: string; t: string; s?: string; kind: 'mine' | 'crew'; go?: (nav: Nav) => void; art?: any }
const DAY = 86400000
const seenKey = () => 'e3-nseen-' + (getState().uid || '')
const getSeen = () => { try { return +(localStorage.getItem(seenKey()) || 0) } catch { return 0 } }

export function useNotifs(): N[] {
  const works = useStore(s => s.works), studios = useStore(s => s.studios), cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), me = useStore(s => s.me), isAdmin = useStore(s => s.isAdmin)
  const t3 = useStore(s => s.notifs), orders = useStore(s => s.orders)
  return useMemo(() => {
    if (!uid) return []
    const since = Date.now() - 21 * DAY
    const nick = (u: string) => nickOf(members, u, me)
    const mine = studios.filter(S => !S.off && canEdit(uid, false, S))
    const mineIds = new Set(mine.map(S => S.id))
    const myWorks = works.filter(w => mineIds.has(w.studio))
    const myW = new Set(myWorks.map(w => w.id))
    const L: N[] = []
    const byId = new Map(cms.map(c => [c.id, c]))
    for (const c of cms) {
      if (c.at < since || c.uid === uid) continue
      const p = c.re ? byId.get(c.re) : null
      if (p && p.uid === uid) { const w = works.find(x => x.id === p.w); L.push({ id: 'r' + c.id, at: c.at, ic: 'reply', c: '#5BAFF9', kind: 'mine', t: nick(c.uid) + '님이 내 글에 답했어요', s: c.t, art: w, go: n => w && n.openApp(w) }); continue }
      if (!c.re && myW.has(c.w)) { const w = works.find(x => x.id === c.w)!; const fb = c.fb; L.push({ id: 'f' + c.id, at: c.at, ic: fb === 'bug' ? 'flag' : fb === 'idea' ? 'idea' : fb === 'love' ? 'heart' : 'star', c: fb === 'bug' ? '#FF8A9A' : fb ? '#FFC46B' : '#22D3EE', kind: 'mine', t: (c.bt ? '테스트 ' : '') + (fb ? '새 피드백' : '새 리뷰') + ' · ' + w.title, s: nick(c.uid) + ' · ' + c.t, art: w, go: n => { n.goSpace('stats'); setTimeout(() => window.dispatchEvent(new CustomEvent('e3-stats', { detail: 'fb' })), 80) } }); continue }
      if (c.w.startsWith('test:') && mineIds.has(c.w.slice(5))) { L.push({ id: 'f' + c.id, at: c.at, ic: 'flask', c: '#C4A6FF', kind: 'mine', t: '테스트 피드백이 왔어요', s: nick(c.uid) + ' · ' + c.t, go: n => n.goSpace('stats') }); continue }
      if (c.w.startsWith('news:')) { const S = studios.find(x => 'news:' + x.id === c.w); if (S && (S.followers || {})[uid]) L.push({ id: 'n' + c.id, at: c.at, ic: 'image', c: '#B794FF', kind: 'crew', t: S.name + ' 새 소식', s: c.ti || c.t, art: S, go: n => n.openDev(S, { sec: 'news' }) }) }
    }
    // 팀 채팅: 스튜디오마다 하나로 묶어요
    for (const S of mine) {
      const M = cms.filter(c => c.w === 'team:' + S.id && c.uid !== uid && c.at > since)
      if (M.length) { const last = M.reduce((a, b) => (b.at > a.at ? b : a)); L.push({ id: 'team' + S.id + last.id, at: last.at, ic: 'chat', c: '#34D399', kind: 'mine', t: S.name + ' 팀 채팅', s: nick(last.uid) + ': ' + (last.img ? '사진' : last.t), art: S, go: n => n.goSpace('team') }) }
      for (const [u, t] of Object.entries(S.followers || {})) if (+t > since && u !== uid) L.push({ id: 'fo' + S.id + u, at: +t, ic: 'users', c: '#5BAFF9', kind: 'mine', t: nick(u) + '님이 ' + S.name + '을(를) 팔로우해요', art: S, go: n => n.openDev(S) })
    }
    for (const w of myWorks) {
      for (const [u, x] of Object.entries(w.sales || {})) if (+(x as any).at > since && u !== uid) L.push({ id: 'b' + w.id + u, at: +(x as any).at, ic: 'tc', c: '#5BAFF9', kind: 'mine', t: nick(u) + '님이 ' + w.title + '을(를) 샀어요', s: '+' + ((x as any).c === 'tc' ? (x as any).p + ' TC' : Math.ceil((x as any).p / 10) + ' TC'), art: w, go: n => n.openApp(w) })
      if (w.orig && (w.ogSt === 'ok' || w.ogSt === 'no') && (w.ogAt || 0) > since) L.push({ id: 'og' + w.id + w.ogSt, at: w.ogAt!, ic: 'ribbon', c: w.ogSt === 'ok' ? '#F5C04A' : '#FF8A9A', kind: 'mine', t: w.ogSt === 'ok' ? w.title + ' · 오리지널로 승인됐어요' : w.title + ' · 오리지널 심사가 반려됐어요', s: w.ogSt === 'no' ? w.ogWhy : '아이콘에 금빛 띠가 붙었어요', art: w, go: n => w.ogSt === 'ok' ? n.openApp(w) : n.edit(w.id, 2) })
    }
    // 테스트: 내가 참여한 계획의 새 빌드 · 팔로우한 스튜디오의 모집 시작
    for (const S of studios) for (const x of roadPub(S)) {
      if ((x.ts || {})[uid] && x.tb && x.tb.at > since) L.push({ id: 'tb' + x.id + x.tb.v, at: x.tb.at, ic: 'flask', c: '#C4A6FF', kind: 'crew', t: '테스트 v' + x.tb.v + '이(가) 올라왔어요', s: S.name + ' · ' + x.t + (x.tb.note ? ' · ' + x.tb.note : ''), art: S, go: n => n.openDev(S, { sec: 'road' }) })
      else if (recruiting(x) && (S.followers || {})[uid] && !(x.ts || {})[uid] && (x.up || x.at || 0) > since) L.push({ id: 'rc' + x.id, at: x.up || x.at || 0, ic: 'flask', c: '#F0A6FF', kind: 'crew', t: S.name + ' 테스터 모집', s: x.t, art: S, go: n => n.openDev(S, { sec: 'road' }) })
    }
    // THRE3RIC: 리워드 교환 · 코인 충전 결과
    for (const x of t3) if (x.createdAt > since && x.kind !== 't3') { const K: Record<string, [string, string]> = { match: ['swords', '#F0607E'], mention: ['chat', '#5BC0DE'], event: ['calendar', '#F2A33A'], order: ['bag', '#4FD19C'], system: ['bell', '#A7B6CC'] }; const k = K[x.kind || ''] || ['bell', '#A7B6CC']; L.push({ id: 'dk' + x.id, at: x.createdAt, ic: k[0], c: k[1], kind: x.to === '*' ? 'crew' : 'mine', t: x.title, s: x.body || '', go: n => { const l: any = (x as any).link || {}; if (l.post) n.push({ k: 'post', id: l.post } as any); else if (x.kind === 'match') n.push({ k: 'duel' } as any); else n.goDko(l.tab === 'play' ? 'play' : l.tab === 'chat' ? 'chat' : undefined) } }) }
    for (const x of t3) if (x.createdAt > since && x.kind === 't3') { const rw = /교환|상품|리워드|포인트/.test(x.title); L.push({ id: 't3' + x.id, at: x.createdAt, ic: rw ? 'gift' : 'wallet', c: rw ? '#5BAFF9' : '#F5C04A', kind: 'mine', t: x.title, s: x.body, go: n => n.push(rw ? { k: 'reward', tab: 'box' } : { k: 'wallet' } as any) }) }
    if (isAdmin) for (const o of orders) if (o.status === 'pending' && o.uid !== uid) L.push({ id: 'ord' + o.id, at: o.createdAt, ic: o.kind === 't3rw' ? 'gift' : 'wallet', c: '#5BAFF9', kind: 'crew', t: (o.kind === 't3rw' ? '교환 요청 · ' + (o.item ? o.item.name : '') : '코인 충전 요청 · ' + (o.tc || 0) + ' COIN'), s: (o.nick || '') + (o.depositor ? ' · 입금자 ' + o.depositor : ''), go: n => n.push({ k: 't3admin', tab: 'orders' } as any) })
    if (isAdmin) for (const w of works) if (w.orig && w.ogSt === 'wait') L.push({ id: 'ogq' + w.id, at: w.ogAt || w.updatedAt || 0, ic: 'ribbon', c: '#F5C04A', kind: 'crew', t: '오리지널 심사 신청 · ' + w.title, s: '운영진 확인이 필요해요', art: w, go: n => n.push({ k: 'review' }) })
    return L.sort((a, b) => b.at - a.at).slice(0, 60)
  }, [works, studios, cms, uid, members, me, isAdmin, t3, orders])
}

/** 머리의 종: 안 읽은 알림 수 · 누르면 그 자리에서 알림 센터가 열려요 */
export function Bell() {
  const L = useNotifs()
  const m = useMorph()
  const [seen, setSeen] = useState(getSeen)
  const n = L.filter(x => x.at > seen).length
  useEffect(() => { const f = () => setSeen(getSeen()); window.addEventListener('e3-nseen', f); return () => window.removeEventListener('e3-nseen', f) }, [])
  return (
    <>
      <span ref={m.ref} data-mw="" className="relative inline-flex">
        <Btn v="navy" size="lg" square label={n ? '알림 ' + n + '개' : '알림'} className="!h-11 !w-11" onClick={() => { vib(5); m.open() }} icon={<span key={n} className={cx('grid place-items-center', n > 0 && 'bell-ring')}><Ic n="bell" s={21} fill={n > 0} /></span>} />
        {n > 0 && <span key={'b' + n} className="ed-pop pointer-events-none absolute -right-1 -top-1 z-10 grid h-[18px] min-w-[18px] place-items-center rounded-[6px] bg-[#FF3B5C] px-1 text-[10.5px] font-black tabular-nums text-white ring-2 ring-[var(--c-bg)]">{n > 99 ? '99+' : n}</span>}
      </span>
      <Morph m={m} place="anchor" width={350} dim={false} label="알림 센터"><Center L={L} seen0={seen} /></Morph>
    </>
  )
}

function Center({ L, seen0: s0 }: { L: N[]; seen0: number }) {
  const [seen0] = useState(s0)
  const nav = useNav()
  const close = useMorphClose()
  const [v, setV] = useState<'all' | 'mine' | 'crew'>('all')
  // 연 순간을 읽은 때로 기억해요 (지금 보이는 '새 알림' 표시는 닫을 때까지 그대로)
  useEffect(() => { const t = setTimeout(() => { try { localStorage.setItem(seenKey(), String(Date.now())) } catch { } window.dispatchEvent(new Event('e3-nseen')) }, 900); return () => clearTimeout(t) }, [])
  const S = L.filter(x => v === 'all' || x.kind === v)
  const fresh = S.filter(x => x.at > seen0), old = S.filter(x => x.at <= seen0)
  const go = (x: N) => { vib(6); close(); if (x.go) setTimeout(() => x.go!(nav), 360) }
  const Row = (x: N, i: number) => (
    <button key={x.id} type="button" onClick={() => go(x)} className="nt-row press-soft rise relative flex w-full items-start gap-3 rounded-[14px] px-2.5 py-2.5 text-left" style={{ '--d': Math.min(i, 12) * 28 + 'ms' } as CSSProperties}>
      <span className="relative shrink-0">
        {x.art && x.art.studio ? <AppIcon w={x.art} size={40} /> : x.art && x.art.name ? <StudioLogo S={x.art as Studio} size={40} /> : <span className="grid size-10 place-items-center rounded-[12px]" style={{ background: x.c + '22', color: x.c }}>{x.ic === 'tc' ? <Coin size={20} /> : <Ic n={x.ic} s={20} />}</span>}
        {x.art && <span className="absolute -bottom-1 -right-1 grid size-[20px] place-items-center rounded-[7px] ring-2 ring-[var(--c-card)]" style={{ background: x.c, color: '#10131A' }}>{x.ic === 'tc' ? <Coin size={13} /> : <Ic n={x.ic} s={12} w={2.4} />}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[14px] font-bold leading-snug text-tx">{x.t}</b>
        {x.s && <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug text-tx2">{x.s}</span>}
        <small className="mt-0.5 block text-[11px] font-semibold text-tx3">{ago(x.at)}</small>
      </span>
      {x.at > seen0 && <i className="mt-1.5 size-2 shrink-0 rounded-[3px] bg-acc" />}
    </button>
  )
  return (
    <div className="flex max-h-[min(70vh,560px)] flex-col">
      <div className="flex items-center justify-between px-2 pb-2 pt-1"><b className="text-[18px] font-black text-tx">알림</b><span className="text-[12px] font-bold text-tx3">최근 3주</span></div>
      <div className="px-1 pb-2"><Seg size="sm" value={v} onChange={setV} options={[{ value: 'all', label: '전체', n: L.length || undefined }, { value: 'mine', label: '내 작품 · 팀' }, { value: 'crew', label: '크루 소식' }]} /></div>
      <div key={v} className="swap-in -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {fresh.length > 0 && <><p className="px-2 pb-1 pt-1 text-[11.5px] font-extrabold text-acctx">새 알림 {fresh.length}</p>{fresh.map(Row)}</>}
        {old.length > 0 && <><p className="px-2 pb-1 pt-2 text-[11.5px] font-extrabold text-tx3">이전</p>{old.map((x, i) => Row(x, i + fresh.length))}</>}
        {!S.length && <div className="flex flex-col items-center py-8 text-center"><Mascot kind="sparkle" size={88} mood="sleepy" /><b className="mt-2 text-[15px] text-tx">조용한 하루예요</b><small className="mt-1 text-[12.5px] text-tx2">답글 · 피드백 · 테스트 소식이 오면 여기 모여요</small></div>}
      </div>
    </div>
  )
}
