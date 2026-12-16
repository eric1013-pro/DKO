// 쌓인 페이지의 위 막대: 뒤로(유리 버튼) · 내려가면 나타나는 제목 · 오른쪽 동작
import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { usePageBack } from '../nav'
import { IBtn } from '../kit'

export default function PageHead({ title, scroller, right, at = 120 }: { title?: ReactNode; scroller: RefObject<HTMLElement | null>; right?: ReactNode; at?: number }) {
  const back = usePageBack()
  const [sc, setSc] = useState(false)
  useEffect(() => { const el = scroller.current; if (!el) return; const f = () => setSc(el.scrollTop > at); f(); el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f) }, [scroller, at])
  return (
    <div className={'phead pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-3 pb-2 pt-[calc(var(--sat)+8px)]' + (sc ? ' sc' : '')}>
      <span aria-hidden className="phead-bg absolute inset-0" />
      <span className="pointer-events-auto relative"><IBtn n="chevL" label="뒤로" onClick={back} s={21} /></span>
      <b className="phead-t relative min-w-0 flex-1 truncate text-center text-[16px] font-extrabold text-tx">{title}</b>
      <span className="pointer-events-auto relative flex min-w-10 items-center justify-end gap-2">{right}</span>
    </div>
  )
}
