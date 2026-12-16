// 로드맵 카드 (SPACE에서 올린 개발 계획) · 기대돼요 · 테스트 단계(알파 → 베타 → 출시 후보)
import { type CSSProperties } from 'react'
import { act, useStore } from '@/lib/store'
import { PHASE, dueL, nTesters, recruiting, roadFans, stColor, stLabel, testFull, type Phase, type Road, type Studio, type Work } from '@/lib/core'
import { AppIcon, Avatar, StudioLogo, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'
import { useState } from 'react'

export function StatusTag({ x }: { x: Road }) {
  const c = stColor(x)
  return <span className="inline-flex h-6 items-center gap-1 rounded-tag px-2 text-[12px] font-extrabold" style={{ color: c, background: c + '22', boxShadow: `inset 0 0 0 1px ${c}44` }}>{x.st === 'doing' && <i className="live-dot size-1.5 rounded-[2px]" style={{ background: c }} />}{stLabel(x)}</span>
}

/** 테스트 단계 표시: 알파 · 베타 · 출시 후보 세 칸 */
export function PhaseSteps({ ph, onPick }: { ph?: Phase | null; onPick?: (p: Phase) => void }) {
  const L: Phase[] = ['alpha', 'beta', 'rc']
  const at = ph ? L.indexOf(ph) : -1
  return (
    <div className="flex items-center gap-1.5">
      {L.map((p, i) => (
        <button key={p} type="button" disabled={!onPick} onClick={() => { onPick && onPick(p); vib(6) }}
          className={cx('flex h-8 flex-1 items-center justify-center gap-1 rounded-ctl text-[12.5px] font-extrabold transition-colors duration-300', !onPick && 'cursor-default')}
          style={i <= at ? { background: PHASE[p].c + (i === at ? '' : '55'), color: i === at ? '#1A1030' : '#fff' } : { background: 'var(--c-fill)', color: 'var(--c-tx3)' }}>
          {i < at && <Ic n="check" s={13} w={2.8} />}{PHASE[p].l}
        </button>
      ))}
    </div>
  )
}

export function FanBtn({ S, x, className = '' }: { S: Studio; x: Road; className?: string }) {
  const uid = useStore(s => s.uid)
  const on = !!(x.fans || {})[uid || '']
  const n = roadFans(x)
  return (
    <button type="button" aria-pressed={on} onClick={e => { e.stopPropagation(); act.fan(S, x.id); if (!on) vib([6, 18, 8]) }}
      className={cx('press inline-flex h-8 items-center gap-1.5 rounded-ctl px-3 text-[13px] font-bold', on ? 'btn-acc text-white' : 'bg-accsoft text-acctx', className)}>
      <Ic n="heart" s={14} fill={on} w={2.1} />{x.st === 'done' ? '좋아요' : '기대돼요'}{n > 0 && <b className="font-black tabular-nums">{n}</b>}
    </button>
  )
}

export function RoadCard({ S, x, i = 0, showStudio = false, compact = false }: { S: Studio; x: Road; i?: number; showStudio?: boolean; compact?: boolean }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const W = x.w ? works.find(w => w.id === x.w) : undefined
  const c = stColor(x)
  const p = x.st === 'done' ? 100 : +(x.p || 0)
  const ck = x.ck || []
  const meId = useStore(s => s.uid)
  return (
    <div className={cx('card rise relative overflow-hidden rounded-card p-4', compact && 'w-[264px] shrink-0 snap-start')} style={{ '--d': Math.min(i, 10) * 45 + 'ms' } as CSSProperties}>
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full opacity-20 blur-xl" style={{ background: c }} />
      {showStudio && <button type="button" onClick={() => nav.openDev(S, { sec: 'road' })} className="press relative mb-2.5 flex items-center gap-2 text-[12.5px] font-bold text-tx2"><StudioLogo S={S} size={22} />{S.name}</button>}
      <div className="relative flex items-center gap-2"><StatusTag x={x} /><span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-tx2"><Ic n="calendar" s={13} />{dueL(x.due)}</span></div>
      <b className={cx('relative mt-2 block font-extrabold leading-snug text-tx', compact ? 'line-clamp-2 min-h-[2.6em] text-[16px]' : 'text-[17px]')}>{x.t}</b>
      {x.d && !compact && <p className="relative mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed text-tx2">{x.d}</p>}
      {x.st === 'test' && !compact && <div className="relative mt-3"><PhaseSteps ph={x.ph} /></div>}
      <div className="relative mt-3 flex items-center gap-2.5">
        <span className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-fill"><span className="bar block h-full rounded-[3px]" style={{ width: p + '%', background: c }} /></span>
        <span className="w-9 text-right text-[12px] font-bold tabular-nums text-tx2">{p}%</span>
      </div>
      {(recruiting(x) || (x.st === 'test' && !!(x.ts || {})[meId || ''])) && <TestBar S={S} x={x} W={W} compact={compact} />}
      {!compact && ck.length > 0 && <p className="relative mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-tx2"><Ic n="check" s={13} w={2.4} className="text-ok" />할 일 {ck.filter(c => c.ok).length}/{ck.length}</p>}
      <div className="relative mt-3 flex items-center justify-between gap-2">
        {W && !compact ? <button type="button" onClick={() => nav.openApp(W)} className="press flex min-w-0 items-center gap-2 rounded-ctl bg-fill py-1 pl-1 pr-3 text-[13px] font-bold text-tx"><AppIcon w={W} size={24} /><span className="truncate">{W.title}</span></button>
          : (x.who || []).length > 0 ? <span className="flex -space-x-1.5">{(x.who || []).slice(0, 4).map(u => <Avatar key={u} uid={u} size={24} ring />)}</span> : <span />}
        <FanBtn S={S} x={x} />
      </div>
    </div>
  )
}

/** 테스터 모집: 참여 · 빠지기 · 테스트 버전 열기 (테스트 빌드는 만든 쪽이 로드맵에서 올려요) */
export function TestBar({ S, x, W, compact }: { S: Studio; x: Road; W?: Work; compact?: boolean }) {
  const uid = useStore(s => s.uid)
  const nav = useNav()
  const [busy, setBusy] = useState(false)
  const me = !!(x.ts || {})[uid || ''], n = nTesters(x), full = testFull(x) && !me
  const c = x.ph ? PHASE[x.ph].c : '#C4A6FF'
  const open = async (el: HTMLElement) => {
    const tb = x.tb; if (!tb) return
    const base = { id: 'test-' + x.id, studio: S.id, title: (W ? W.title : x.t), cover: W ? W.cover : { e: '🧪', c: [c, '#1A1030'] as [string, string] }, kind: tb.kind, url: tb.url, _test: { rid: x.id, sid: S.id, ph: x.ph || null, v: tb.v, w: x.w || null } } as any
    if (tb.kind === 'code') { setBusy(true); const code = await act.testCode(x.id); setBusy(false); nav.preview({ ...base, _code: code || '<p style="font:16px system-ui;padding:20px">테스트 버전을 불러오지 못했어요.</p>' }, { from: el }) }
    else nav.preview(base, { from: el })
  }
  return (
    <div className="tb-box relative mt-3 flex items-center gap-2.5 rounded-btn p-2 pl-3" style={{ background: c + '1A', boxShadow: `inset 0 0 0 1px ${c}38` }}>
      <span className="grid size-8 shrink-0 place-items-center rounded-[10px]" style={{ background: c + '2E', color: c }}><Ic n="flask" s={17} /></span>
      <span className="min-w-0 flex-1 leading-tight">
        <b className="block truncate text-[13px] font-extrabold text-tx">{me ? (x.tb ? '테스트 v' + x.tb.v + ' 준비됐어요' : '테스터예요 · 빌드 준비 중') : full ? '모집 마감' : '테스터 모집 중'}</b>
        <small className="block truncate text-[11.5px] font-semibold text-tx2">테스터 {n}{x.cap ? '/' + x.cap : ''}명{x.tb && x.tb.note && !compact ? ' · ' + x.tb.note : ''}</small>
      </span>
      {me && x.tb ? <button type="button" disabled={busy} onClick={e => { e.stopPropagation(); vib(8); open(e.currentTarget) }} className="press h-8 shrink-0 rounded-ctl px-3 text-[13px] font-extrabold text-[#1A1030]" style={{ background: c }}>{busy ? '여는 중' : '테스트 열기'}</button>
        : !full && <button type="button" disabled={busy} onClick={async e => { e.stopPropagation(); vib([6, 20, 8]); setBusy(true); await act.joinTest(S, x.id); setBusy(false) }} className={cx('press h-8 shrink-0 rounded-ctl px-3 text-[13px] font-extrabold', me ? 'bg-fill text-tx2' : 'text-[#1A1030]')} style={me ? undefined : { background: c }}>{me ? '빠지기' : '참여하기'}</button>}
    </div>
  )
}
