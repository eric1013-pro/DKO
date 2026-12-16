// E3 공용 부품 — STORE · SPACE가 똑같이 써요 (색은 세계 · 테마 변수에서)
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { GLY } from '@/lib/sandbox'
import { avg, isOrig, nStars, price, owns, fnum, type Member, type Studio, type Work } from '@/lib/core'
import { getImg, useStore } from '@/lib/store'
import { Ic } from './icons'
import { Mascot } from './Mascot'
import { Morph, useMorph, useMorphClose } from './morph'
import { GlassButton, GlassCard, GlassLayer, GlassLens, GlassSlideToConfirm } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { pfpAv, pfpSrc } from '@/lib/pixel'
import { Switch as GSwitch } from '@/components/liquid-glass/controls/Switch'

export const cx = (...a: (string | false | null | undefined | 0)[]) => a.filter(Boolean).join(' ')
export const vib = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { } }

/* ── 유리 버튼 (Liquid Glass 키트의 WebGL 유리를 그대로 · 다듬어서) ──
   acc: 강조색 유리 · navy: 짙은 유리(아이콘 버튼) · glass: 맑은 유리(뒤를 굴절) · white · bad
   soft · fill: 목록 안의 가벼운 버튼(유리 없이) — 화면에 유리가 너무 많으면 느려져요
   유리가 그려지기 전(또는 WebGL이 없는 기기)엔 같은 색의 CSS 모양이 그대로 보여요 */
export type BtnV = 'acc' | 'navy' | 'glass' | 'white' | 'bad' | 'soft' | 'fill'
const TINT: Record<string, string> = { acc: 'bg-acc !text-white', navy: 'bg-[var(--c-navy)] !text-tx', white: 'bg-white !text-[#0A1F44]', bad: 'bg-[#E11D48] !text-white' }
const RAD: Record<string, string> = { sm: 'rounded-ctl', md: 'rounded-[12px]', lg: 'rounded-btn' }
const SQ: Record<string, string> = { sm: '!w-8 !px-0', md: '!w-10 !px-0', lg: '!w-12 !px-0' }
export function Btn({ v = 'acc', size = 'lg', icon, children, className = '', wrap = '', mref, square, pull = false, onClick, disabled, label, type = 'button', ...rest }: {
  v?: BtnV; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode; children?: ReactNode; className?: string; wrap?: string; mref?: any; square?: boolean; pull?: boolean
  onClick?: (e: any) => any; disabled?: boolean; label?: string; type?: 'button' | 'submit'; [k: string]: any
}) {
  let el: ReactNode
  // 정사각 버튼: 너비를 따로 준 경우(!w-11 등)엔 기본 너비를 빼서 높이 = 너비가 되게
  const sq = square && (/(^|\s)!w-/.test(className) ? '!px-0 !gap-0 aspect-square' : SQ[size] + ' !gap-0 aspect-square')
  if (v === 'soft' || v === 'fill') {
    el = <button type={type} aria-label={label} disabled={disabled} onClick={onClick} className={cx('btn', size !== 'lg' && size, v === 'soft' ? 'btn-soft' : 'btn-fill', sq, className)} {...rest}>{icon}{children}</button>
  } else {
    el = <GlassButton material={v === 'glass' ? 'clear' : 'tinted'} size={size} pull={pull} icon={icon} iconPosition="start" aria-label={label} disabled={disabled} type={type} onClick={onClick}
      className={cx(RAD[size], 'font-extrabold', v === 'glass' ? 'g-clear' : TINT[v], sq, size === 'lg' && 'text-[15px]', className)} {...rest}>{children ?? ''}</GlassButton>
  }
  return mref ? <span ref={mref} data-mw="" className={cx('inline-flex', wrap)}>{el}</span> : el
}
/** 아이콘 하나짜리 유리 버튼 (머리 · 막대) */
export function IBtn({ n, label, onClick, v = 'navy', size = 'md', mref, className = '', s }: { n: string; label: string; onClick?: (e: any) => any; v?: BtnV; size?: 'sm' | 'md' | 'lg'; mref?: any; className?: string; s?: number }) {
  return <Btn v={v} size={size} square label={label} mref={mref} onClick={onClick} className={className} icon={<Ic n={n} s={s || (size === 'sm' ? 16 : 20)} w={2.1} />} />
}
/** 유리 카드 (뒤의 색면을 굴절해요) */
export function GCard({ children, className = '', tint = 0.42, blur = 4, style }: { children: ReactNode; className?: string; tint?: number; blur?: number; style?: CSSProperties }) {
  return <GlassCard tint={tint} blur={blur} className={cx('g-card', className)} style={style}>{children}</GlassCard>
}

/** 큰 카드용 '진짜 탭'만 받기: 손가락이 8px 넘게 움직이면(스크롤) 누름 · 열기를 하지 않아요. 누름 효과는 손을 멈춘 뒤 90ms 지나야 보여요 */
export function tapOnly(go: (e: { currentTarget: EventTarget | null }) => void) {
  let x = 0, y = 0, moved = false, t: any = 0
  return {
    onPointerDown: (e: any) => { x = e.clientX; y = e.clientY; moved = false; const el = e.currentTarget as HTMLElement; clearTimeout(t); t = setTimeout(() => { if (!moved) el.classList.add('is-press') }, 90) },
    onPointerMove: (e: any) => { if (!moved && Math.hypot(e.clientX - x, e.clientY - y) > 8) { moved = true; clearTimeout(t); (e.currentTarget as HTMLElement).classList.remove('is-press') } },
    onPointerUp: (e: any) => { clearTimeout(t); (e.currentTarget as HTMLElement).classList.remove('is-press') },
    onPointerCancel: (e: any) => { moved = true; clearTimeout(t); (e.currentTarget as HTMLElement).classList.remove('is-press') },
    onClick: (e: any) => { if (moved) return; if ((e.target as HTMLElement).closest('button:not([role=button]), a')) return; go(e) },
  }
}

/** 작품 표지 글리프: DKO와 같은 그림 (모르는 이모지는 그대로) */
export function Gly({ e, className = '' }: { e?: string; className?: string }) {
  const g = e && (GLY as Record<string, string>)[e]
  if (!g) return <span className={className} style={{ fontSize: '1em', lineHeight: 1 }}>{e || '🎮'}</span>
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true" width="1em" height="1em" dangerouslySetInnerHTML={{ __html: g }} />
}

/** 'wc:img_…' 같은 보관 사진도 알아서 불러와요 */
export function Img({ src, alt = '', className = '', style, onLoad, onError }: { src?: string | null; alt?: string; className?: string; style?: CSSProperties; onLoad?: () => void; onError?: () => void }) {
  const [u, setU] = useState<string | null>(src && !src.startsWith('wc:') ? src : null)
  useEffect(() => { let on = true; if (!src) { setU(null); return } if (!src.startsWith('wc:')) { setU(src); return } setU(null); getImg(src).then(x => on && setU(x)); return () => { on = false } }, [src])
  if (!u) return <span className={cx('skel block', className)} style={style} />
  return <img src={u} alt={alt} draggable={false} className={cx('fade', className)} style={style} onLoad={onLoad} onError={onError} />
}

/** 앱 아이콘: 표지 색 두 개 + 위쪽 빛 + 1px 가장자리 */
export function AppIcon({ w, size = 60, className = '' }: { w?: Partial<Work>; size?: number; className?: string }) {
  const C = (w && w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  const r = Math.round(size * 0.24)
  const [bad, setBad] = useState<string | null>(null)
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden', className)} style={{ width: size, height: size, borderRadius: r, background: C[1], boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12), 0 6px 16px -10px rgba(0,0,0,.5)' }}>
      <span className="absolute" style={{ left: '-30%', top: '-55%', width: '120%', height: '110%', borderRadius: '50%', background: C[0], opacity: 0.92 }} />
      {w && w.cover && w.cover.img && bad !== w.cover.img
        ? <Img src={w.cover.img} className="relative size-full object-cover" onError={() => setBad(w.cover!.img!)} />
        : <span className="relative grid place-items-center text-white" style={{ fontSize: size * 0.5, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.3))' }}><Gly e={w && w.cover && w.cover.e} /></span>}
      <span className="pointer-events-none absolute inset-0" style={{ borderRadius: r, background: 'linear-gradient(180deg,rgba(255,255,255,.22),transparent 40%)' }} />
      {isOrig(w) && size >= 26 && <OrigSash size={size} />}
    </span>
  )
}

/** 오리지널 띠: 아이콘 왼쪽 위 모서리를 비스듬히 살짝 덮어요 (큰 아이콘에는 글자까지) */
function OrigSash({ size }: { size: number }) {
  const h = Math.max(6, Math.round(size * 0.15)), len = size * 0.92, txt = size >= 50
  return (
    <span aria-label="오리지널" className="orig-sash pointer-events-none absolute grid place-items-center overflow-hidden"
      style={{ width: len, height: h, left: -len * 0.5 + size * 0.2, top: size * 0.2 - h / 2, transform: 'rotate(-45deg)', transformOrigin: '50% 50%' } as CSSProperties}>
      {txt && <b className="relative font-black tracking-[0.14em] text-[#3A2400]" style={{ fontSize: Math.max(5.5, size * 0.088), lineHeight: 1 }}>ORIGINAL</b>}
    </span>
  )
}
/** 오리지널 심사 상태 칩: 심사 중 · 오리지널 · 반려 */
export function OgChip({ w, className = '' }: { w: Partial<Work>; className?: string }) {
  if (!w.orig) return null
  const st = w.ogSt || 'wait'
  if (st === 'ok') return <OrigTag className={cx('!h-5 !text-[10px]', className)} />
  const [l, c, ic] = st === 'no' ? ['오리지널 반려', '#FF8A9A', 'x'] : ['오리지널 심사 중', '#F5C04A', 'clock']
  return <span className={cx('inline-flex h-5 shrink-0 items-center gap-1 rounded-tag px-1.5 text-[10px] font-black', className)} style={{ color: c, background: c + '22', boxShadow: `inset 0 0 0 1px ${c}44` }}><Ic n={ic} s={11} w={2.4} />{l}</span>
}
export function OrigTag({ className = '' }: { className?: string }) {
  return <span className={cx('orig-tag inline-flex h-[22px] items-center gap-1 rounded-tag px-1.5 text-[11px] font-black tracking-[0.04em] text-[#3A2400]', className)}><Ic n="ribbon" s={12} fill w={2.2} />ORIGINAL</span>
}

export function StudioLogo({ S, size = 44 }: { S?: Partial<Studio>; size?: number }) {
  const C = (S && S.col) || ['#5BAFF9', '#0A1F44']
  const [bad, setBad] = useState<string | null>(null)
  const r = Math.round(size * 0.3)
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden text-white" style={{ width: size, height: size, borderRadius: r, background: C[1], fontSize: size * 0.5, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.14)' }}>
      <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: C[0], opacity: 0.6 }} />
      {S && S.logo && bad !== S.logo ? <Img src={S.logo} className="relative size-full object-cover" onError={() => setBad(S.logo!)} /> : <span className="relative"><Gly e={(S && S.emoji) || '🎮'} /></span>}
    </span>
  )
}

const AV_COL = ['#1579E6', '#EC4899', '#22D3EE', '#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#0D3E7C']
/** 크루 얼굴: 프로필 사진이 있으면 사진, 없으면 닉네임 첫 글자 */
export function Avatar({ m, uid, size = 36, ring }: { m?: Partial<Member> | null; uid?: string; size?: number; ring?: boolean }) {
  const members = useStore(s => s.members), me = useStore(s => s.me)
  const M0: any = m || (uid ? (me && me.id === uid ? me : members[uid]) : null) || {}
  // 글 · 메시지엔 {id, nick}만 있어서, 회원 문서가 있으면 그쪽(사진 · 픽셀 캐릭터)을 써요
  const M: any = (M0.id && !M0.pfp && !M0.e3pic && ((me && me.id === M0.id) ? me : members[M0.id])) || M0
  const nick = M.nick || '크루'
  let px: string | null = null
  if (!M.e3pic && M.pfp && M.pfp !== 'letter') { try { const a = pfpAv(M); if (a) px = pfpSrc(a) } catch { px = null } }
  const c = AV_COL[[...String(M.id || nick)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV_COL.length]
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden font-black text-white', ring && 'ring-2 ring-bg')} style={{ width: size, height: size, borderRadius: Math.round(size * 0.38), background: `linear-gradient(160deg, ${c}, color-mix(in oklab, ${c} 55%, black))`, fontSize: size * 0.42 }}>
      {M.e3pic ? <img src={M.e3pic} alt="" className="size-full object-cover" draggable={false} /> : px ? <img src={px} alt="" className="av-px size-full" draggable={false} /> : nick.slice(0, 1)}
    </span>
  )
}
export const nickOf = (members: Record<string, Member>, uid: string, me?: Member | null) => (me && me.id === uid ? me.nick : (members[uid] || {}).nick) || '크루원'

export function Stars({ v, size = 12, className = '' }: { v: number; size?: number; className?: string }) {
  return <span className={cx('inline-flex items-center gap-[1px]', className)} aria-label={'별점 ' + v.toFixed(1)}>{[1, 2, 3, 4, 5].map(i => <Ic key={i} n="star" s={size} w={2} fill={i <= Math.round(v)} className={i <= Math.round(v) ? 'text-gold' : 'text-tx3'} />)}</span>
}

export function SectionHead({ t, sub, onMore, more = '모두 보기', className = '' }: { t: ReactNode; sub?: ReactNode; onMore?: () => void; more?: string; className?: string }) {
  return (
    <div className={cx('mb-3 flex items-end justify-between gap-3 px-5', className)}>
      <div className="min-w-0"><h2 className="text-[22px] font-extrabold tracking-[-0.025em] text-tx">{t}</h2>{sub && <p className="mt-0.5 text-[13px] text-tx2">{sub}</p>}</div>
      {onMore && <button type="button" onClick={onMore} className="press flex shrink-0 items-center gap-0.5 text-[14.5px] font-bold text-acctx">{more}<Ic n="chevR" s={16} w={2.2} /></button>}
    </div>
  )
}

export function Empty({ icon, t, sub, children, mood, size = 112 }: { icon?: string; t: string; sub?: string; children?: ReactNode; mood?: 'calm' | 'happy' | 'sleepy'; size?: number }) {
  return (
    <div className="flex flex-col items-center px-8 py-10 text-center">
      <div className="mb-3"><Mascot kind={icon} size={size} mood={mood} /></div>
      <b className="text-[17px] font-bold text-tx">{t}</b>
      {sub && <p className="mt-1.5 text-[14px] leading-relaxed text-tx2">{sub}</p>}
      {children}
    </div>
  )
}

/** THRE3RIC COIN: 둥근 사각 코인 · 빙하 파랑 · 가운데 3 (E3의 대칭) */
export function Coin({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cx('shrink-0', className)}>
      <defs><linearGradient id="tcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B9DEFF" /><stop offset=".55" stopColor="#5BAFF9" /><stop offset="1" stopColor="#1579E6" /></linearGradient></defs>
      <rect x="2" y="2" width="20" height="20" rx="7" fill="url(#tcg)" /><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="6.4" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".9" />
      <rect x="5" y="5" width="14" height="14" rx="4.6" fill="#0A1F44" opacity=".22" />
      <path d="M9.4 7.6h3.9a2.1 2.1 0 0 1 0 4.2h-2.5m0 0h2.7a2.2 2.2 0 0 1 0 4.4H9.4" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
export const tcL = (n: number) => n.toLocaleString() + ' TC'

/** TRICK 포인트: 짙은 파랑 둥근 사각 · 흰 T · 반짝임 (TRICK REWARD) */
export function Pt({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cx('shrink-0', className)}>
      <defs><linearGradient id="ptg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7FC2FF" /><stop offset=".5" stopColor="#3D7BFF" /><stop offset="1" stopColor="#1D3FD8" /></linearGradient></defs>
      <rect x="2" y="2" width="20" height="20" rx="7" fill="url(#ptg)" /><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="6.4" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".9" />
      <path d="M7.6 7.6h8.8M12 7.6v9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /><path d="M17.4 13.2l.55 1.25 1.25.55-1.25.55-.55 1.25-.55-1.25-1.25-.55 1.25-.55z" fill="#fff" />
    </svg>
  )
}
export const ptL = (n: number) => n.toLocaleString() + 'P'

/** D-ot 동전 (DKO 무료 재화) */
export function Dot({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs><linearGradient id="dotg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="1" stopColor="#F5A524" /></linearGradient></defs>
      <rect x="2" y="2" width="20" height="20" rx="7" fill="url(#dotg)" /><rect x="4.5" y="4.5" width="15" height="15" rx="5" fill="#C77A0A" opacity=".35" />
      <path d="M9 8h3.2a4 4 0 0 1 0 8H9z" fill="#FFF6D8" /><rect x="15.4" y="14.2" width="2.4" height="2.4" rx=".8" fill="#7A4A05" />
    </svg>
  )
}

/** [받기] [열기] [30 TC] 알약 */
export function GetPill({ w, onRun, className = '', from }: { w: Work; onRun: (w: Work, o?: { from?: HTMLElement | null }) => void; className?: string; from?: () => HTMLElement | null }) {
  const me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), studios = useStore(s => s.studios)
  const own = owns(me, uid, isAdmin, w, studios.find(x => x.id === w.studio))
  return (
    <button type="button" onClick={e => { e.stopPropagation(); vib(6); onRun(w, { from: from ? from() : null }) }} className={cx('press h-[32px] shrink-0 rounded-ctl px-4 text-[14px] font-extrabold', own ? 'bg-accsoft text-acctx' : 'btn-acc text-white', className)}>
      {own ? '열기' : <span className="flex items-center gap-1"><Coin size={14} />{price(w)}</span>}
    </button>
  )
}

export function AppRow({ w, onOpen, onRun, rank, sub, i = 0 }: { w: Work; onOpen: (w: Work) => void; onRun: (w: Work, o?: { from?: HTMLElement | null }) => void; rank?: number; sub?: string; i?: number }) {
  const studios = useStore(s => s.studios)
  const ic = useRef<HTMLSpanElement>(null)
  const S = studios.find(x => x.id === w.studio)
  const n = nStars(w)
  return (
    <div className="rise flex items-center gap-3 px-5" style={{ '--d': Math.min(i, 10) * 35 + 'ms' } as CSSProperties}>
      <button type="button" onClick={() => onOpen(w)} className="press-soft flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
        {rank != null && <span className={cx('w-5 shrink-0 text-center text-[17px] font-black', rank <= 3 ? 'text-acctx' : 'text-tx3')}>{rank}</span>}
        <span ref={ic} className="inline-grid shrink-0 rounded-[14px]"><AppIcon w={w} size={58} /></span>
        <span className="min-w-0 flex-1 border-b border-line pb-2.5 pt-0.5">
          <b className="block truncate text-[16px] font-bold text-tx">{w.title}</b>
          <span className="block truncate text-[13px] text-tx2">{sub || (w.desc || '').split('\n')[0]}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-tx3">
            <span className="truncate">{S ? S.name : '스튜디오'}</span>
            {n > 0 && <><span className="opacity-50">·</span><Ic n="star" s={10} fill className="text-gold" />{avg(w).toFixed(1)}</>}
            {(w.plays || 0) > 0 && <><span className="opacity-50">·</span>{fnum(w.plays || 0)}회</>}
          </span>
        </span>
      </button>
      <GetPill w={w} onRun={onRun} from={() => ic.current} />
    </div>
  )
}

/** 지울 때 접히며 사라지는 카드 (arch: 보관함으로 빨려 들어가요) */
export function Leaving({ gone, arch, children, className = '' }: { gone: boolean; arch?: boolean; children: ReactNode; className?: string }) {
  return <div className={cx('lv-wrap', gone && 'gone', gone && arch && 'arch', className)}><div className="lv-in">{children}</div></div>
}

/** 고르기 칸: 고른 칸으로 유리 렌즈가 미끄러지며 지나가는 글자를 비춰요 (키트의 GlassLens) */
export function Seg<T extends string>({ value, onChange, options, className = '', size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; n?: number }[]; className?: string; size?: 'sm' | 'md' }) {
  const h = size === 'sm' ? 'h-8 text-[13px]' : 'h-10 text-[14px]'
  return (
    <div role="tablist" data-glass-host="" className={cx('relative isolate flex rounded-btn bg-fill p-1 ring-1 ring-line', className)}>
      <GlassLens value={value} />
      {options.map(o => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { onChange(o.value); vib(5) } }}
            className={cx('relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-ctl px-3 font-extrabold outline-none transition-colors duration-300', h, on ? 'text-tx [[data-glass-traveling]_&]:text-tx3' : 'text-tx3')}>
            {on && <span data-glass-highlight="" className="seg-hl absolute inset-0 rounded-ctl [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 flex items-center gap-1.5">{o.label}{o.n != null && <small className={cx('rounded-tag px-1.5 text-[11px] font-black tabular-nums', on ? 'bg-accsoft text-acctx' : 'bg-fill')}>{o.n}</small>}</span>
          </button>
        )
      })}
    </div>
  )
}

/** 고르기: 유리 알약(은은한 색 테두리) → 누르면 그 자리에서 목록으로 늘어나요 */
export function Select<T extends string>({ value, onChange, options, className = '', label, wide }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: string }[]; className?: string; label?: string; wide?: boolean }) {
  const m = useMorph()
  const cur = options.find(o => o.value === value) || options[0]
  return (
    <>
      <span ref={m.ref} data-mw="" className={cx('rim-acc relative inline-flex rounded-[12px]', wide && 'w-full')}>
        <GlassButton material="clear" size="md" pull={false} aria-haspopup="listbox" aria-label={label} onClick={() => m.open()} className={cx('g-clear rounded-[12px] !gap-2 !pl-3.5 !pr-2.5 !text-[14px] font-bold', wide && 'w-full !justify-between')}>
          {cur && cur.icon && <Ic n={cur.icon} s={16} className="text-acctx" />}<span className="truncate">{cur ? cur.label : ''}</span><Ic n="chevD" s={15} w={2.3} className="text-acctx" />
        </GlassButton>
      </span>
      <Morph m={m} place="anchor" width={Math.max(200, wide ? 300 : 220)} dim={false} label={label}>
        <SelectList options={options} value={value} onPick={v => onChange(v as T)} />
      </Morph>
    </>
  )
}
/** 정렬 고르기: Liquid Glass 키트의 GlassSelect. 버튼 · 목록 모두 트릭 곡률(버튼 12 · 목록 18 · 칸 12)이고,
 *  목록은 버튼과 같은 너비로 자라나와서 버튼 너비를 가장 긴 이름에 맞춰 둬요 (글자가 세로로 꺾이지 않게) */
export function Sort<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: string }[]; label?: string }) {
  const longest = Math.max(...options.map(o => [...o.label].reduce((n, ch) => n + (/[가-힣]/.test(ch) ? 14 : ch === ' ' ? 4.5 : 8.5), 0)))
  const w = Math.round(longest + 62)
  return (
    <GlassSelect label={<span className="sr-only">{label || '정렬'}</span>} value={value} onValueChange={v => { if (v) { vib(5); onChange(v as T) } }} className="!w-auto !gap-0"
      triggerStyle={{ width: w }}
      triggerClassName="flex h-[38px] cursor-pointer items-center justify-between gap-2 rounded-[12px] border border-line bg-card/70 pl-3.5 pr-3 text-[13.5px] font-bold whitespace-nowrap text-tx outline-none select-none focus-visible:ring-2 focus-visible:ring-acc data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-[#0A1F44]"
      contentClassName="rounded-[18px] p-1.5 text-[14px] text-tx outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-[#0A1F44]"
      itemClassName="relative flex h-10 cursor-pointer items-center whitespace-nowrap rounded-[12px] px-3 font-semibold outline-none select-none data-[highlighted]:bg-white/10 data-[selected]:font-extrabold data-[selected]:text-acctx"
      options={options.map(o => ({ value: o.value, label: <span className="flex items-center gap-2 whitespace-nowrap">{o.icon && <Ic n={o.icon} s={15} className="shrink-0" />}{o.label}</span> }))} />
  )
}
function SelectList({ options, value, onPick }: { options: { value: string; label: string; icon?: string }[]; value: string; onPick: (v: string) => void }) {
  const close = useMorphClose()
  return <div role="listbox">{options.map((o, i) => (
    <button key={o.value} type="button" role="option" aria-selected={o.value === value} tabIndex={-1} style={{ ['--i' as string]: i }} onClick={() => { vib(5); close(); setTimeout(() => onPick(o.value), 120) }}
      className={cx('mi-row flex h-11 w-full items-center gap-3 rounded-btn px-3 text-left text-[15px] font-semibold outline-none hover:bg-fill focus-visible:bg-fill', o.value === value ? 'text-acctx' : 'text-tx')}>
      {o.icon && <Ic n={o.icon} s={18} />}<span className="flex-1 truncate">{o.label}</span>{o.value === value && <Ic n="check" s={17} w={2.4} className="ok-pop" />}
    </button>))}</div>
}

/** 유리 스위치 (Liquid Glass 키트의 Switch: 누르거나 끌면 손잡이가 투명 렌즈로 부풀어 트랙을 굴절해요) */
export function Switch({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; sub?: ReactNode }) {
  const set = (v: boolean) => { if (v !== checked) { onChange(v); vib(6) } }
  return (
    <div className="flex w-full items-center gap-3 text-left">
      {(label || sub) && <span role="presentation" onClick={() => set(!checked)} className="min-w-0 flex-1 cursor-pointer"><b className="block text-[15px] font-bold text-tx">{label}</b>{sub && <small className="block text-[12.5px] leading-snug text-tx2">{sub}</small>}</span>}
      <span className="g-switch inline-flex shrink-0"><GSwitch checked={checked} onChange={set} label="" size="md" color="#2F8CF0" /></span>
    </div>
  )
}

export function Range({ value, onChange, min = 0, max = 100, step = 1, label, show }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: ReactNode; show?: ReactNode }) {
  const p = ((value - min) / (max - min)) * 100
  return (
    <label className="block">
      {(label || show != null) && <span className="mb-1 flex items-center justify-between text-[13px] font-bold text-tx2"><span>{label}</span><b className="tabular-nums text-tx">{show}</b></span>}
      <input type="range" className="rng" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} style={{ ['--p' as string]: p + '%' }} />
    </label>
  )
}

/** 입력 칸 (모든 화면 같은 모양) */
export const FIELD = 'w-full rounded-btn bg-fill px-4 text-[16px] text-tx outline-none ring-1 ring-line transition-shadow placeholder:text-tx3 focus:ring-2 focus:ring-acctx/60'

/** 밀어서 확인 (유리 손잡이) */
/** 밀어서 확인 (Liquid Glass 키트의 GlassSlideToConfirm: 유리 손잡이가 끌리며 늘어나고, 끝에서 체크로 바뀌어요). 결제 · 공유 · 공개 · 교환이 모두 이걸 써요 */
export function SlideConfirm({ children, onConfirm, okLabel = '완료', busyLabel = '처리하는 중', disabled, tone = 'acc' }: { children: ReactNode; onConfirm: () => Promise<void>; okLabel?: string; busyLabel?: string; disabled?: boolean; tone?: 'acc' | 'gold' | 'ok' }) {
  return (
    <div className={cx('g-slide', 'g-slide-' + tone)}>
      <GlassSlideToConfirm size="lg" hint={!disabled} disabled={disabled} resetAfter={0} pendingLabel={busyLabel} successLabel={okLabel} errorLabel="다시 밀어 주세요"
        fillClassName={tone === 'gold' ? 'bg-[#F5C04A] text-[#3A2400]' : tone === 'ok' ? 'bg-[#2FBF71] text-white' : 'bg-[#2F8CF0] text-white'}
        onConfirm={async () => { vib(10); await onConfirm(); vib([10, 40, 16]) }} onConfirmError={() => vib([20, 40, 20])}>
        {typeof children === 'string' ? children : String(children ?? '밀어서 확인')}
      </GlassSlideToConfirm>
    </div>
  )
}

/** 창 머리: 제목 · 설명 · 닫기 */
export function SheetHead({ title, sub, icon, right }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; right?: ReactNode }) {
  const close = useMorphClose()
  return (
    <div className="mb-4 flex items-start gap-3">
      {icon}
      <div className="min-w-0 flex-1 pt-0.5"><h2 className="text-[20px] font-black leading-tight tracking-[-0.02em] text-tx">{title}</h2>{sub && <p className="mt-1 text-[13.5px] leading-snug text-tx2">{sub}</p>}</div>
      {right}
      <button type="button" aria-label="닫기" onClick={close} className="ibtn sm bg-fill text-tx2"><Ic n="x" s={17} w={2.2} /></button>
    </div>
  )
}

/** 별점: 눌러도 되고 쓸어도 돼요. 별이 차례로 차오르고, 한 줄 말이 바뀌어요. */
const WORD = ['', '별로예요', '아쉬워요', '괜찮아요', '좋아요', '최고예요']
export function StarRate({ value, onRate, size = 30 }: { value: number; onRate: (n: number) => void; size?: number }) {
  const [hover, setHover] = useState(0), [said, setSaid] = useState(0)
  const box = useRef<HTMLDivElement>(null), drag = useRef(false)
  const at = (x: number) => { const b = box.current!.getBoundingClientRect(); return Math.max(1, Math.min(5, Math.ceil((x - b.left) / (b.width / 5)))) }
  const pick = (n: number) => {
    setHover(0); setSaid(n); onRate(n); vib(n >= 4 ? [6, 30, 10] : 8)
    const L = box.current?.querySelectorAll<HTMLElement>('.st-i') || []
    L.forEach((el, i) => { if (i < n && el.animate) el.animate([{ transform: 'scale(.55) rotate(-20deg)' }, { transform: 'scale(1.28) rotate(6deg)', offset: .55 }, { transform: 'none' }], { duration: 480, delay: i * 55, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }) })
    box.current?.querySelectorAll<HTMLElement>('.st-ring')[n - 1]?.animate?.([{ opacity: .9, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 600, delay: 200, easing: 'cubic-bezier(.16,1,.3,1)' })
  }
  const shown = hover || value
  return (
    <div className="flex items-center gap-2.5" onClick={e => e.stopPropagation()}>
      <div ref={box} role="radiogroup" aria-label="별점" className="flex shrink-0 touch-none select-none"
        onPointerDown={e => { e.stopPropagation(); drag.current = true; setHover(at(e.clientX)) }}
        onPointerMove={e => { if (!drag.current) return; const n = at(e.clientX); if (n !== hover) { setHover(n); vib(3) } }}
        onPointerUp={e => { e.stopPropagation(); if (!drag.current) return; drag.current = false; pick(at(e.clientX)) }}
        onPointerCancel={() => { drag.current = false; setHover(0) }}>
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} role="radio" aria-checked={value === n} aria-label={n + '점'} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n) } }}
            className="relative grid shrink-0 place-items-center outline-none" style={{ width: size + 6, height: size + 6 }}>
            <span className="st-i grid place-items-center"><Ic n="star" s={size} w={1.6} fill={n <= shown} className={cx('transition-[color,transform] duration-200', n <= shown ? 'text-gold' : 'text-tx3', hover && n <= hover && 'scale-110')} /></span>
            <i aria-hidden className="st-ring" />
          </span>
        ))}
      </div>
      <span key={shown + ':' + said} className="st-word w-[4.6em] shrink-0 text-[14px] font-bold text-gold">{WORD[shown] || ''}</span>
    </div>
  )
}

export function UpVote({ on, n, disabled, onClick }: { on: boolean; n: number; disabled?: boolean; onClick: () => void }) {
  const [k, setK] = useState(0)
  return (
    <button type="button" aria-pressed={on} aria-label={'공감 ' + n} disabled={disabled} onClick={() => { if (!on) setK(Date.now()); vib(on ? 4 : 8); onClick() }}
      className={cx('press flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-btn py-1.5 text-[12px] font-black disabled:opacity-50', on ? 'btn-acc text-white' : 'bg-fill text-acctx')}>
      <Ic key={k} n="arrowUp" s={14} w={2.6} className={k ? 'uv-fly' : ''} />
      <span className="relative h-[16px] overflow-hidden tabular-nums"><span key={n} className="uv-n block">{n}</span></span>
    </button>
  )
}

/** 사진 고르기 (숨은 file input) */
export function pickFile(accept = 'image/*', multiple = false): Promise<File[]> {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => res([...(i.files || [])]); i.click() })
}

export function Toasts() {
  const t = useStore(s => s.toast)
  if (!t) return null
  return (
    <div key={t.id} role="status" className="toast pointer-events-none fixed inset-x-0 top-[calc(var(--sat)+10px)] z-[95] flex justify-center px-6">
      <div className={cx('glass flex max-w-[440px] items-center gap-2 rounded-btn px-4 py-3 text-[14px] font-bold', t.kind === 'err' ? 'text-bad' : 'text-tx')}>
        <Ic n={t.kind === 'err' ? 'info' : 'check'} s={17} w={2.3} className={t.kind === 'err' ? 'text-bad' : 'text-ok'} />{t.t}
      </div>
    </div>
  )
}
