// 인트로 · E3 (약 1.7초 · 누르면 건너뛰기)
//  1. 화면 가운데 대칭축에 빛이 한 줄 서요
//  2. 그 축에서 E와 거울 E(=3)가 양쪽으로 똑같이, 막대 하나씩 펼쳐져요 (위 · 가운데 · 아래 순서)
//  3. 다 짜이면 축이 한 번 밝게 빛나고 표면을 빛이 훑어요
//  4. 화면이 대칭축을 따라 문처럼 좌우로 갈라지며 앱이 드러나요 — 따로 뜨는 글자 화면 없이 바로
import { useEffect, useRef, useState } from 'react'
import { E3, SPACE_ACCENT, STORE_ACCENT } from '@/brand/Wordmark'
import { getState } from '@/lib/store'

const K = [0, 1, 2, 3] // 막대 순서: 기둥 → 위 → 가운데 → 아래

export default function Intro({ onDone }: { onDone: () => void }) {
  const [go, setGo] = useState(false), [out, setOut] = useState(false)
  const done = useRef(false)
  const A = getState().world === 'space' ? SPACE_ACCENT : STORE_ACCENT
  const finish = () => { if (done.current) return; done.current = true; setOut(true); setTimeout(onDone, 760) }
  useEffect(() => { let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setGo(true)) }); return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2) } }, [])
  useEffect(() => { if (!go) return; const t = setTimeout(finish, 1650); return () => clearTimeout(t) }, [go])
  const half = (side: 'l' | 'r') => {
    const P = side === 'l' ? E3.d.slice(0, 4) : E3.d.slice(4)
    const id = 'ix' + side
    return (
      <div className={'ix-half ' + side}>
        <svg viewBox="-16 -16 228 132" className="overflow-visible" style={{ filter: `drop-shadow(0 0 5px ${A.glow}) drop-shadow(0 0 14px ${A.glow}99)` }}>
          <defs>
            <linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={A.hi} /><stop offset=".45" stopColor={A.mid} /><stop offset=".75" stopColor={A.lo} /><stop offset="1" stopColor={A.deep} /></linearGradient>
            <linearGradient id={id + 's'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <clipPath id={id + 'c'}>{P.map((d, k) => <path key={k} d={d} />)}</clipPath>
          </defs>
          <g>{P.map((d, k) => <path key={k} d={d} fill={`url(#${id}f)`} className="ix-p" style={{ ['--k' as string]: side === 'l' ? K[k] : [1, 2, 3, 0][k] }} />)}</g>
          <g clipPath={`url(#${id}c)`}><g transform="skewX(-18)"><rect className="ix-shine" x="-40" y="-20" width="40" height="140" fill={`url(#${id}s)`} /></g></g>
        </svg>
      </div>
    )
  }
  return (
    <div className={'ix' + (go ? ' go' : '') + (out ? ' out' : '')} onClick={finish} role="presentation" aria-hidden="true">
      {half('l')}{half('r')}
      <span className="ix-glow pointer-events-none" style={{ background: `radial-gradient(60% 40% at 50% 46%, ${A.glow}44, transparent 70%)` }} />
      <span className="ix-axis pointer-events-none" style={{ background: `linear-gradient(180deg, transparent, ${A.mid} 30%, #fff 50%, ${A.mid} 70%, transparent)`, boxShadow: `0 0 18px ${A.glow}, 0 0 2px #fff` }} />
      <p className="ix-word pointer-events-none">THRE3RIC</p>
    </div>
  )
}
