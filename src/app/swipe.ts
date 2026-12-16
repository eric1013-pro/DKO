// 왼쪽 가장자리에서 오른쪽으로 밀어 뒤로 가기 (iOS 느낌)
// 터치 이벤트로 직접 받아서, 세로 스크롤 · 가로 레일과 다투지 않아요:
//  - 가장자리 28px 안에서 시작했을 때만
//  - 처음 10px 움직임이 가로 쪽이 더 클 때만 잡고, 그때부터는 화면이 손가락을 그대로 따라와요
//  - 놓을 때 화면 폭의 30%를 넘었거나 빠르게 튕겼으면 닫혀요
import { useEffect, type RefObject } from 'react'

export function useEdgeSwipe(ref: RefObject<HTMLElement | null>, onBack: () => void, opts: { enabled?: boolean; under?: () => HTMLElement | null; move?: (x: number, anim: boolean) => void } = {}) {
  const on = opts.enabled !== false
  useEffect(() => {
    const el = ref.current
    if (!el || !on) return
    let st: { x: number; y: number; t: number; lock: 0 | 1 | -1 } | null = null
    let lastX = 0, lastT = 0, vx = 0
    const W = () => el.getBoundingClientRect().width || window.innerWidth
    const set = (x: number, anim: boolean) => {
      if (opts.move) { opts.move(x, anim); return }
      el.style.transition = anim ? 'transform .34s cubic-bezier(.32,.72,0,1)' : 'none'
      el.style.transform = x ? `translate3d(${x}px,0,0)` : ''
      const u = opts.under && opts.under()
      if (u) { u.style.transition = el.style.transition; const k = Math.min(1, x / W()); u.style.transform = x ? `translate3d(${-22 * (1 - k)}%,0,0)` : ''; u.style.filter = x ? `brightness(${0.6 + 0.4 * k})` : '' }
    }
    const ts = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      const t = e.touches[0]
      if (t.clientX > 28) return
      st = { x: t.clientX, y: t.clientY, t: performance.now(), lock: 0 }; lastX = t.clientX; lastT = st.t; vx = 0
    }
    const tm = (e: TouchEvent) => {
      if (!st) return
      const t = e.touches[0]
      const dx = t.clientX - st.x, dy = t.clientY - st.y
      if (st.lock === 0) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
        st.lock = dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : -1
        if (st.lock === -1) { st = null; return }
      }
      if (e.cancelable) e.preventDefault()
      const now = performance.now(); vx = (t.clientX - lastX) / Math.max(1, now - lastT); lastX = t.clientX; lastT = now
      set(Math.max(0, dx), false)
    }
    const te = () => {
      if (!st) return
      const s = st; st = null
      if (s.lock !== 1) return
      const dx = lastX - s.x
      if (dx > W() * 0.3 || (vx > 0.55 && dx > 40)) {
        set(W(), true); navigator.vibrate?.(5)
        if (opts.move) { onBack(); return }
        setTimeout(() => { const u = opts.under && opts.under(); if (u) { u.style.transform = ''; u.style.filter = ''; u.style.transition = '' } onBack() }, 300)
      }
      else set(0, true)
    }
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te)
    el.addEventListener('touchcancel', te)
    return () => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te) }
  }, [ref, onBack, on])
}
