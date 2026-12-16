// 스튜디오 소식 카드 (SPACE에서 사진 · 글로 올린 것) — STORE 발견 · 스튜디오 페이지에 나와요
import { useState, type CSSProperties } from 'react'
import { act, useStore } from '@/lib/store'
import { ago, type Comment, type Studio } from '@/lib/core'
import { AppIcon, Img, StudioLogo, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'

export const newsOf = (cms: Comment[], sid?: string) => cms.filter(c => c.w.startsWith('news:') && (!sid || c.w === 'news:' + sid)).sort((a, b) => b.at - a.at)

export function NewsCard({ n, S, i = 0, compact = false, onDelete }: { n: Comment; S?: Studio; i?: number; compact?: boolean; onDelete?: () => void }) {
  const works = useStore(s => s.works), uid = useStore(s => s.uid)
  const nav = useNav()
  const [more, setMore] = useState(false)
  const [pop, setPop] = useState(0)
  const W = n.lk ? works.find(w => w.id === n.lk) : undefined
  const on = !!(n.ups || {})[uid || '']
  const likes = Object.keys(n.ups || {}).length
  const body = n.t && n.t !== n.ti ? n.t : ''
  return (
    <article className={cx('card rise overflow-hidden rounded-card', compact && 'w-[290px] shrink-0 snap-start')} style={{ '--d': Math.min(i, 8) * 50 + 'ms' } as CSSProperties}>
      {S && <button type="button" onClick={() => nav.openDev(S, { sec: 'news' })} className="press-soft flex w-full items-center gap-2.5 px-4 pb-3 pt-3.5 text-left">
        <StudioLogo S={S} size={30} /><span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-extrabold text-tx">{S.name}</b><small className="text-[12px] text-tx3">{ago(n.at)} · 소식</small></span>
        {onDelete && <span role="button" tabIndex={0} aria-label="소식 지우기" onClick={e => { e.stopPropagation(); onDelete() }} className="ibtn sm bg-fill text-bad"><Ic n="trash" s={16} /></span>}
      </button>}
      {n.img && <div className="relative overflow-hidden bg-fill" style={{ aspectRatio: (n.iw && n.ih ? n.iw / n.ih : 16 / 10) + '', maxHeight: compact ? 170 : 420 }}><Img src={n.img} className="absolute inset-0 size-full object-cover" /></div>}
      <div className="px-4 pb-3.5 pt-3">
        {n.ti && <h3 className={cx('font-black leading-snug tracking-[-0.02em] text-tx', compact ? 'line-clamp-1 text-[16px]' : 'text-[18px]')}>{n.ti}</h3>}
        {body && <p className={cx('mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-tx2', (compact || !more) && 'line-clamp-3')} onClick={() => setMore(true)}>{body}</p>}
        <div className="mt-3 flex items-center gap-2">
          {W ? <button type="button" onClick={() => nav.openApp(W)} className="press flex min-w-0 items-center gap-2 rounded-ctl bg-fill py-1 pl-1 pr-3 text-[12.5px] font-bold text-tx"><AppIcon w={W} size={22} /><span className="truncate">{W.title}</span></button> : <span className="flex-1" />}
          <span className="flex-1" />
          <button type="button" aria-pressed={on} onClick={() => { act.up(n, 1); if (!on) { setPop(Date.now()); vib([6, 24, 8]) } }} className={cx('press flex h-8 items-center gap-1.5 rounded-ctl px-3 text-[13px] font-bold', on ? 'bg-[#FF5C8A]/15 text-[#FF7AA2]' : 'bg-fill text-tx2')}>
            <span key={pop} className={cx('relative grid place-items-center', pop && 'hb-pop')}><Ic n="heart" s={15} fill={on} w={2.1} /></span>{likes > 0 && <b className="tabular-nums">{likes}</b>}
          </button>
        </div>
      </div>
    </article>
  )
}
