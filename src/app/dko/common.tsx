// DKO 화면들이 같이 쓰는 조각
import type { CSSProperties } from 'react'
import { useStore } from '@/lib/store'
import { POS, TIER, type Share } from '@/lib/dko'
import { AppIcon, cx } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'

/** 공유 카드 (DKO ShareCard29와 같은 내용): 작품이면 누르면 STORE 앱 화면으로 */
export function ShareCard({ s, small }: { s: Share; small?: boolean }) {
  const works = useStore(st => st.works)
  const nav = useNav()
  const w = s.link && s.link.work ? works.find(x => x.id === s.link.work) : null
  const go = (e: any) => { e.stopPropagation(); if (w) nav.openApp(w) }
  return (
    <span role={w ? 'button' : undefined} onClick={w ? go : undefined} className={cx('shr-card flex items-center gap-2.5 rounded-[14px] p-2 text-left', w && 'cursor-pointer', small ? 'max-w-[240px]' : '')}>
      {w ? <AppIcon w={w} size={small ? 38 : 46} /> : <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-accsoft text-acctx"><Ic n="link" s={18} /></span>}
      <span className="min-w-0 flex-1"><small className="block text-[10px] font-black uppercase tracking-[0.1em] text-acctx">{s.lab || '공유'}</small><b className="block truncate text-[13.5px] font-extrabold text-tx">{s.t}</b>{s.s && <small className="block truncate text-[11.5px] text-tx2">{s.s}</small>}</span>
    </span>
  )
}

/** 포지션 · 티어 작은 표 */
export function PosTag({ pos }: { pos?: string }) {
  const P = POS[pos || '올라운더'] || POS['올라운더']
  return <span className="pos-tag" style={{ '--pc': P.c } as CSSProperties}>{P.short}</span>
}
export function TierTag({ tier, div }: { tier?: string; div?: number }) {
  const T = TIER[tier || '']; if (!T) return null
  return <span className="tier-tag" style={{ '--tc': T.c } as CSSProperties}>{tier}{div ? ' ' + div : ''}</span>
}

export const ago = (t: number) => { const s = (Date.now() - t) / 1000; if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전'; if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전'; const d = new Date(t); return (d.getMonth() + 1) + '.' + d.getDate() }
