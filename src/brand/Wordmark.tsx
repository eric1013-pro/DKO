// THRE3RIC 워드마크 · E3 마크
// 트릭이님의 THRE3RIC STUDIO 로고(크롬 글자 + 파랗게 빛나는 E3)의 글자 모양을 따라 직접 그린 벡터예요.
// 글자마다 <g>라서 인트로에서 한 글자씩 움직일 수 있어요.
import { useId, type CSSProperties } from 'react'

type Glyph = { w: number; d: string[]; evenodd?: boolean }
const STEM = 'M0 0H18V100H0Z'
export const GLYPHS: Record<string, Glyph> = {
  T: { w: 88, d: ['M0 0H88V18H0Z', 'M35 22H53V100H35Z'] },
  H: { w: 88, d: [STEM, 'M70 0H88V100H70Z', 'M22 41H66V59H22Z'] },
  R: { w: 90, d: [STEM, 'M22 0H80L88 8V48L80 56H22V38H70V18H22Z', 'M44 60H64L90 100H70Z'] },
  E: { w: 84, d: [STEM, 'M22 0H84L79 18H22Z', 'M22 41H76L72 59H22Z', 'M22 82H79L84 100H22Z'] },
  I: { w: 18, d: [STEM] },
  C: { w: 86, d: ['M10 0H86V18H18V82H86V100H10L0 90V10Z'] },
  S: { w: 88, d: ['M8 0H88V18H18V41H80L88 49V92L80 100H0V82H70V59H8L0 51V8Z'] },
  O: { w: 88, d: ['M10 0H78L88 10V90L78 100H10L0 90V10Z M18 18V82H70V18Z'], evenodd: true },
  P: { w: 88, d: [STEM, 'M22 0H80L88 8V52L80 60H22V42H70V18H22Z'] },
  A: { w: 88, d: ['M10 0H78L88 10V100H70V60H18V100H0V10Z M18 18V42H70V18Z'], evenodd: true },
  U: { w: 88, d: ['M0 0H18V82H70V0H88V90L78 100H10L0 90Z'] },
}
// E3: E와 거울에 비친 E(=3)
export const E3: Glyph = {
  w: 196,
  d: [
    'M0 8L8 0H18V100H8L0 92Z', 'M24 0H90L84 18H24Z', 'M24 41H84L80 59H24Z', 'M24 82H84L90 100H24Z',
    'M172 0H106L112 18H172Z', 'M172 41H112L116 59H172Z', 'M172 82H112L106 100H172Z', 'M196 8L188 0H178V100H188L196 92Z',
  ],
}

export type Accent = { hi: string; mid: string; lo: string; deep: string; glow: string }
export const STORE_ACCENT: Accent = { hi: '#EAF6FF', mid: '#B9DEFF', lo: '#5BAFF9', deep: '#1579E6', glow: '#5BAFF9' }
export const SPACE_ACCENT: Accent = { hi: '#FFE4F2', mid: '#F9A8D4', lo: '#EC4899', deep: '#9D174D', glow: '#EC4899' }

const GAP = 14
const SPACE = 46

/** 글자 하나하나를 그려요. `word`는 THRE3RIC 뒤에 붙는 말 (STORE · SPACE). */
export function Wordmark({ word = 'STORE', accent = STORE_ACCENT, height = 28, className = '', style, animate = false, showWord = true }: {
  word?: string; accent?: Accent; height?: number; className?: string; style?: CSSProperties; animate?: boolean; showWord?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const letters: { g: Glyph; x: number; e3?: boolean; i: number; part: 'brand' | 'word' }[] = []
  let x = 0, i = 0
  for (const ch of ['T', 'H', 'R', 'E3', 'R', 'I', 'C']) {
    const g = ch === 'E3' ? E3 : GLYPHS[ch]
    letters.push({ g, x, e3: ch === 'E3', i: i++, part: 'brand' }); x += g.w + GAP
  }
  if (showWord) {
    x += SPACE - GAP
    for (const ch of word.split('')) { const g = GLYPHS[ch]; if (!g) continue; letters.push({ g, x, i: i++, part: 'word' }); x += g.w + GAP }
  }
  const W = x - GAP
  const pad = 14
  return (
    <svg className={'wm ' + (animate ? 'wm-anim ' : '') + className} style={style} height={height} viewBox={`${-pad} ${-pad} ${W + pad * 2} ${100 + pad * 2}`} role="img" aria-label={'THRE3RIC' + (showWord ? ' ' + word : '')}>
      <defs>
        <linearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".36" stopColor="#D3DCE8" /><stop offset=".49" stopColor="#62728B" />
          <stop offset=".56" stopColor="#A3B1C5" /><stop offset=".8" stopColor="#EAF0F6" /><stop offset="1" stopColor="#8E9CB2" />
        </linearGradient>
        <linearGradient id={id + 'e'} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={accent.hi} /><stop offset=".42" stopColor={accent.mid} /><stop offset=".72" stopColor={accent.lo} /><stop offset="1" stopColor={accent.deep} />
        </linearGradient>
        <filter id={id + 'g'} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feFlood floodColor={accent.glow} floodOpacity=".85" /><feComposite in2="b" operator="in" result="gl" />
          <feMerge><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {letters.map(({ g, x, e3, i, part }) => (
        <g key={i} className={'wm-l wm-' + part + (e3 ? ' wm-e3' : '')} style={{ ['--i' as string]: i, transformOrigin: `${x + g.w / 2}px 50px` } as CSSProperties}>
          <g transform={`translate(${x} 0)`} filter={e3 ? `url(#${id}g)` : undefined}>
            {g.d.map((d, k) => <path key={k} d={d} fill={`url(#${id}${e3 ? 'e' : 'c'})`} fillRule={g.evenodd ? 'evenodd' : undefined} />)}
          </g>
        </g>
      ))}
    </svg>
  )
}

/** E3 한 덩어리 (앱 아이콘 · 로딩 표시). */
export function E3Mark({ size = 40, accent = STORE_ACCENT, glow = true, className = '' }: { size?: number; accent?: Accent; glow?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={className} width={size} height={size * 0.6} viewBox="-16 -16 228 132" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'e'} x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={accent.hi} /><stop offset=".42" stopColor={accent.mid} /><stop offset=".72" stopColor={accent.lo} /><stop offset="1" stopColor={accent.deep} />
        </linearGradient>
        <filter id={id + 'g'} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="7" result="b" /><feFlood floodColor={accent.glow} floodOpacity=".9" /><feComposite in2="b" operator="in" result="gl" />
          <feMerge><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={glow ? `url(#${id}g)` : undefined}>{E3.d.map((d, k) => <path key={k} d={d} fill={`url(#${id}e)`} />)}</g>
    </svg>
  )
}

/** 앱 아이콘: 깊은 남색 판 위에 빛나는 E3, 아래에 진열대 한 줄 (STORE) */
export function StoreAppIcon({ size = 64, radius = 0.235 }: { size?: number; radius?: number }) {
  return (
    <span className="relative inline-grid place-items-center overflow-hidden" style={{ width: size, height: size, borderRadius: size * radius, background: 'linear-gradient(160deg,#0D3E7C 0%,#0A1F44 45%,#020814 100%)', boxShadow: 'inset 0 1px 0 rgba(193,232,255,.35), inset 0 0 0 1px rgba(193,232,255,.12)' }}>
      <span className="absolute inset-0" style={{ background: 'radial-gradient(70% 50% at 50% 38%, rgba(125,160,202,.45), transparent 70%)' }} />
      <E3Mark size={size * 0.62} />
      <span className="absolute rounded-full" style={{ left: '24%', right: '24%', bottom: '19%', height: Math.max(2, size * 0.045), background: 'linear-gradient(90deg,transparent,#C1E8FF,transparent)', opacity: 0.85 }} />
    </span>
  )
}

/** SPACE 앱 아이콘: 먹색 판 위에 핑크 E3, 아래에 시안 궤도 한 줄 */
export function SpaceAppIcon({ size = 64, radius = 0.235 }: { size?: number; radius?: number }) {
  return (
    <span className="relative inline-grid place-items-center overflow-hidden" style={{ width: size, height: size, borderRadius: size * radius, background: 'linear-gradient(160deg,#334155 0%,#1F2937 42%,#121212 100%)', boxShadow: 'inset 0 1px 0 rgba(241,245,249,.25), inset 0 0 0 1px rgba(241,245,249,.08)' }}>
      <span className="absolute inset-0" style={{ background: 'radial-gradient(70% 50% at 50% 38%, rgba(236,72,153,.38), transparent 70%)' }} />
      <E3Mark size={size * 0.62} accent={SPACE_ACCENT} />
      <span className="absolute rounded-full" style={{ left: '22%', right: '22%', bottom: '19%', height: Math.max(2, size * 0.045), background: 'linear-gradient(90deg,transparent,#22D3EE,transparent)', opacity: 0.95 }} />
    </span>
  )
}
