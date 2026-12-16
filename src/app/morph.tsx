// 변하는 창 (Morph) — 누른 버튼이 그대로 늘어나 창 · 메뉴 · 시트가 되고, 닫으면 다시 그 버튼으로 줄어들어요.
// 보내 준 영상(사파리 ⋯ 메뉴)처럼: 버튼 모양에서 시작 → 스프링으로 살짝 넘쳤다 자리 잡고 → 안의 내용은 흐림에서 또렷하게.
//  place: 'center'(가운데 카드) · 'sheet'(아래에 뜬 시트) · 'anchor'(버튼 자리에서 펼쳐지는 메뉴)
import type { Fr } from './nav'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '@/lib/store'
import { Ic } from './icons'
import { GlassButton } from '@/components/liquid-glass'

const SPRING = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)')
  ? 'linear(0, .012 1.1%, .049 2.3%, .197 5%, .405 8%, .617 11.3%, .788 14.6%, .905 17.8%, .981 21%, 1.026 24.4%, 1.046 27.6%, 1.05 30.6%, 1.043 34.4%, 1.026 39.4%, 1.008 45.6%, .998 53%, .996 61.4%, 1 80%, 1)'
  : 'cubic-bezier(.2,1.2,.3,1)'
const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export type MorphSt = { from: DOMRect | null; el: HTMLElement | null; r: number } | null
export type Place = 'center' | 'sheet' | 'anchor'

/** 창 하나의 열림 상태. ref를 트리거 버튼에 달고 open()을 부르면 그 버튼에서 자라 나와요. */
export function useMorph() {
  const ref = useRef<HTMLElement | null>(null)
  const [st, setSt] = useState<MorphSt>(null)
  const open = useCallback((el?: HTMLElement | null) => {
    const e = el || ref.current
    // 유리 버튼은 감싼 span(data-mw) 안에 있어요: 모양은 안쪽 버튼에서 읽어요
    const t = e && e.hasAttribute('data-mw') && e.firstElementChild ? e.firstElementChild as HTMLElement : e
    let r = 14
    if (t) { const cs = getComputedStyle(t); r = parseFloat(cs.borderTopLeftRadius) || 0; r = Math.min(r, t.offsetHeight / 2) }
    setSt({ from: e ? e.getBoundingClientRect() : null, el: e || null, r })
    navigator.vibrate?.(6)
  }, [])
  const close = useCallback(() => setSt(null), [])
  return { ref: ref as any, open, close, isOpen: !!st, st }
}
export type MorphCtl = ReturnType<typeof useMorph>

const CloseCtx = createContext<() => void>(() => {})
export const useMorphClose = () => useContext(CloseCtx)

export function Morph({ m, place = 'center', width = 380, children, label, dim = true, pad = true, align }: {
  m: MorphCtl; place?: Place; width?: number; children: ReactNode; label?: string; dim?: boolean; pad?: boolean; align?: 'start' | 'end'
}) {
  const world = useStore(s => s.world)
  const [live, setLive] = useState<MorphSt>(null)
  const [phase, setPhase] = useState<'in' | 'out' | null>(null)
  const shell = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), dimEl = useRef<HTMLDivElement>(null)
  const geo = useRef<{ w: number; h: number; left: number; top: number; R: number; up: boolean; end: boolean }>()
  useEffect(() => { if (m.st) { setLive(m.st); setPhase('in') } else if (live) setPhase('out') }, [m.st])

  const target = () => {
    const vw = window.innerWidth, vh = window.innerHeight
    const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0
    const sab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0
    const f = live && live.from
    const W = place === 'anchor' ? Math.min(width, vw - 20) : place === 'sheet' ? Math.min(width, vw - 16) : Math.min(width, vw - 24)
    if (inner.current) inner.current.style.width = W + 'px'
    const ch = inner.current ? inner.current.scrollHeight : 300
    if (place === 'anchor' && f) {
      const w = Math.min(width, vw - 20)
      const end = align ? align === 'end' : f.left + f.width / 2 > vw / 2
      const left = Math.max(10, Math.min(vw - w - 10, end ? f.right - w : f.left))
      const below = vh - f.top - 16 - sab, above = f.bottom - 16 - sat
      const up = below < Math.min(ch, 320) && above > below
      const h = Math.min(ch, up ? above : below)
      return { w, h, left, top: up ? f.bottom - h : f.top, R: 22, up, end }
    }
    if (place === 'sheet') {
      const w = Math.min(width, vw - 16); const h = Math.min(ch, vh - sat - 24)
      return { w, h, left: (vw - w) / 2, top: vh - h - Math.max(8, sab), R: 28, up: true, end: false }
    }
    const w = Math.min(width, vw - 24); const h = Math.min(ch, vh - sat - sab - 40)
    return { w, h, left: (vw - w) / 2, top: Math.max(sat + 20, (vh - h) / 2 - 12), R: 28, up: false, end: false }
  }
  const apply = (g: NonNullable<typeof geo.current>) => {
    const s = shell.current, i = inner.current; if (!s || !i) return
    Object.assign(s.style, { left: g.left + 'px', top: g.top + 'px', width: g.w + 'px', height: g.h + 'px', borderRadius: g.R + 'px' })
    i.style.width = g.w + 'px'; i.style.maxHeight = g.h + 'px'
  }

  useLayoutEffect(() => {
    if (phase !== 'in' || !shell.current || !inner.current) return
    const g = target(); geo.current = g; apply(g)
    const s = shell.current, i = inner.current, f = live && live.from
    if (live && live.el && place !== 'anchor') live.el.style.opacity = '0'
    if (live && live.el && place === 'anchor') live.el.style.opacity = '0'
    if (reduce()) return
    const a = f ? { left: f.left + 'px', top: f.top + 'px', width: f.width + 'px', height: f.height + 'px', borderRadius: (live!.r) + 'px', opacity: 1 } : { left: g.left + g.w * .06 + 'px', top: g.top + g.h * .06 + 'px', width: g.w * .88 + 'px', height: g.h * .88 + 'px', borderRadius: g.R + 'px', opacity: 0 }
    s.animate([a, { left: g.left + 'px', top: g.top + 'px', width: g.w + 'px', height: g.h + 'px', borderRadius: g.R + 'px', opacity: 1 }], { duration: 560, easing: SPRING })
    i.animate([{ opacity: 0, filter: 'blur(10px)', transform: 'scale(.94)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 380, delay: 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
    dimEl.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
    const first = i.querySelector<HTMLElement>('[data-autofocus],input,textarea,[role=menuitem],[role=option]')
    setTimeout(() => first && first.focus({ preventScroll: true }), 80)
  }, [phase])

  // 안의 내용 높이가 바뀌면 창도 부드럽게 따라가요
  useEffect(() => {
    if (phase !== 'in' || !inner.current || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { const g = target(); const o = geo.current; if (!o || Math.abs(o.h - g.h) < 2) return; geo.current = g; const s = shell.current!; s.style.transition = 'height .42s var(--swift), top .42s var(--swift)'; apply(g); setTimeout(() => { s.style.transition = '' }, 450) })
    ro.observe(inner.current.firstElementChild || inner.current)
    return () => ro.disconnect()
  }, [phase])

  useEffect(() => {
    if (phase !== 'out') return
    const s = shell.current, i = inner.current, g = geo.current
    const done = () => { if (live && live.el) live.el.style.opacity = ''; setPhase(null); setLive(null) }
    if (!s || !i || !g || reduce()) { done(); return }
    const el = live && live.el && live.el.isConnected ? live.el : null
    const f = el ? el.getBoundingClientRect() : live && live.from
    const vis = f && f.bottom > 0 && f.top < window.innerHeight
    i.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' })
    dimEl.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-in', fill: 'forwards' })
    const to = f && vis ? { left: f.left + 'px', top: f.top + 'px', width: f.width + 'px', height: f.height + 'px', borderRadius: live!.r + 'px', opacity: 1 } : { left: g.left + g.w * .08 + 'px', top: g.top + g.h * .08 + 'px', width: g.w * .84 + 'px', height: g.h * .84 + 'px', borderRadius: g.R + 'px', opacity: 0 }
    const a = s.animate([{ left: g.left + 'px', top: g.top + 'px', width: g.w + 'px', height: g.h + 'px', borderRadius: g.R + 'px', opacity: 1 }, to], { duration: f && vis ? 400 : 260, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' })
    if (f && vis) s.animate([{ opacity: 1 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: 400, fill: 'forwards' })
    a.finished.then(done, done)
  }, [phase])

  useEffect(() => {
    if (!phase) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); m.close() }
      if (place === 'anchor' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault(); const L = [...(inner.current?.querySelectorAll<HTMLElement>('[role=menuitem],[role=option]') || [])]; const ix = L.indexOf(document.activeElement as HTMLElement)
        L[(ix + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length]?.focus()
      }
    }
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k)
  }, [phase])
  useEffect(() => () => { if (live && live.el) live.el.style.opacity = '' }, [])

  if (!phase || !live) return null
  const g = geo.current
  const anchorSide = place === 'anchor' && g ? (g.up ? { bottom: 0 } : { top: 0 }) : { top: 0 }
  return createPortal(
    <div data-w={world} className="fixed inset-0 z-[80]" style={{ pointerEvents: phase === 'out' ? 'none' : 'auto' }}>
      <div ref={dimEl} className={'mo-dim' + (dim ? '' : ' clear')} onPointerDown={e => { if (e.target === e.currentTarget) m.close() }} />
      <div ref={shell} data-glass-scope="" role={place === 'anchor' ? 'menu' : 'dialog'} aria-modal={place !== 'anchor'} aria-label={label} className="mo-shell" style={{ left: -999, top: -999, width: width, height: 10 }}>
        <div ref={inner} className={'mo-in overflow-y-auto overscroll-contain no-bar' + (pad ? (place === 'anchor' ? ' p-1.5' : ' p-5') : '')} style={{ ...anchorSide, ...(place === 'anchor' && g && g.end ? { right: 0, left: 'auto' } : {}) }}>
          <div><CloseCtx.Provider value={m.close}>{children}</CloseCtx.Provider></div>
        </div>
      </div>
    </div>, document.body)
}

/* ── 메뉴 ── */
export function MenuItem({ icon, children, onSelect, danger, i = 0, right, keep }: { icon?: string; children: ReactNode; onSelect?: () => void; danger?: boolean; i?: number; right?: ReactNode; keep?: boolean }) {
  const close = useMorphClose()
  return (
    <button type="button" role="menuitem" tabIndex={-1} style={{ ['--i' as string]: i }}
      onClick={() => { navigator.vibrate?.(5); if (!keep) close(); if (onSelect) setTimeout(onSelect, keep ? 0 : 150) }}
      className={'mi-row flex h-11 w-full items-center gap-3 rounded-btn px-3 text-left text-[15px] font-semibold outline-none transition-colors hover:bg-fill focus-visible:bg-fill active:bg-fill ' + (danger ? 'text-bad' : 'text-tx')}>
      {icon && <Ic n={icon} s={19} className="opacity-90" />}<span className="min-w-0 flex-1 truncate">{children}</span>{right}
    </button>
  )
}
export const MenuSep = () => <i aria-hidden className="mi-row mx-3 my-1 block h-px bg-line" />
export function MenuHead({ children }: { children: ReactNode }) { return <div className="mi-row px-3 pb-2 pt-2.5">{children}</div> }

/** 메뉴 버튼 + 메뉴를 한 번에 */
export function MenuButton({ label, icon, children, width = 250, className = '', btn }: { label: string; icon?: ReactNode; children: ReactNode; width?: number; className?: string; btn?: string }) {
  const m = useMorph()
  return (
    <>
      <span ref={m.ref} data-mw="" className={'inline-flex ' + (btn || '')}><GlassButton material="tinted" size="md" pull={false} aria-label={label} aria-haspopup="menu" aria-expanded={m.isOpen} onClick={() => m.open()} className={'!w-10 !px-0 rounded-[12px] bg-[var(--c-navy)] !text-tx ' + className} icon={icon || <Ic n="more" s={20} />} iconPosition="start">{''}</GlassButton></span>
      <Morph m={m} place="anchor" width={width} dim={false} label={label}>{children}</Morph>
    </>
  )
}

const CARD_SPRING = 'linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.9%, 0.938 16.7%, 1.017 19.4%, 1.043 22.7%, 1.035 26.4%, 1.008 33.8%, 0.996 41.6%, 1)'
/** 카드 자리(fr) ↔ 화면 전체: 잘라 보이는 영역(clip-path)과 곡률이 같이 움직여요 */
export function grow(el: HTMLElement, fr: Fr, back: boolean): Promise<void> {
  if (!el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()
  const W = innerWidth, H = innerHeight
  const a = `inset(${fr.y}px ${Math.max(0, W - fr.x - fr.w)}px ${Math.max(0, H - fr.y - fr.h)}px ${fr.x}px round ${fr.r}px)`, z = 'inset(0px 0px 0px 0px round 0px)'
  const k = back ? [{ clipPath: z, opacity: 1 }, { clipPath: a, opacity: 1, offset: 0.7 }, { clipPath: a, opacity: 0 }] : [{ clipPath: a, opacity: 0.5 }, { clipPath: z, opacity: 1 }]
  const anim = el.animate(k, { duration: back ? 420 : 620, easing: back ? 'cubic-bezier(.4,0,.2,1)' : CARD_SPRING, fill: back ? 'forwards' : 'none' })
  const kids = el.firstElementChild as HTMLElement | null
  if (kids && kids.animate) kids.animate(back ? [{ transform: 'none' }, { transform: `translateY(${(fr.y - 40) * 0.25}px) scale(.94)` }] : [{ transform: `translateY(${(fr.y - 40) * 0.25}px) scale(.94)` }, { transform: 'none' }], { duration: back ? 420 : 620, easing: back ? 'cubic-bezier(.4,0,.2,1)' : CARD_SPRING, fill: back ? 'forwards' : 'none' })
  return anim.finished.then(() => {}, () => {})
}

