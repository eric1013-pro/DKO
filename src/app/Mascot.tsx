// E3 친구: 빈 화면에 나오는 작은 캐릭터. 둥근 사각 몸 · 화면 얼굴 · 깜빡이는 눈 · 3 모양 안테나.
// 손에 든 물건(kind)으로 무엇이 비었는지 알려 줘요. 색은 세계(STORE 파랑 · SPACE 분홍)를 따라가요.
import { Ic } from './icons'

const PROP: Record<string, string> = { chat: 'chat', star: 'star', box: 'box', map: 'road', search: 'search', idea: 'idea', camera: 'camera', chart: 'chart', lock: 'lock', inbox: 'inbox', team: 'users', test: 'flask', game: 'game', grid: 'grid', building: 'building', sparkle: 'sparkle', info: 'info', news: 'image' }
/** 아이콘 이름 → 캐릭터가 들 물건 */
export const propOf = (icon?: string) => (icon && PROP[icon]) || (icon && icon) || 'sparkle'

export function Mascot({ kind = 'sparkle', size = 120, mood = 'calm' }: { kind?: string; size?: number; mood?: 'calm' | 'happy' | 'sleepy' }) {
  const prop = PROP[kind] || kind
  return (
    <span className="mascot relative inline-block" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 120 120" width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id="m-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c-acctx)" /><stop offset="1" stopColor="var(--c-acc)" /></linearGradient>
          <linearGradient id="m-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1630" /><stop offset="1" stopColor="#050B1C" /></linearGradient>
        </defs>
        <ellipse className="m-shadow" cx="60" cy="108" rx="26" ry="4.5" fill="var(--c-tx)" opacity=".12" />
        <g className="m-float">
          {/* 안테나: E3의 3 */}
          <path d="M55 22h8.5a4 4 0 0 1 0 8H60m0 0h4a4 4 0 0 1 0 8h-9" fill="none" stroke="var(--c-acctx)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" className="m-ant" />
          <rect x="58" y="36" width="4" height="8" rx="2" fill="var(--c-acctx)" opacity=".7" />
          {/* 몸 */}
          <rect x="24" y="42" width="72" height="58" rx="22" fill="url(#m-body)" />
          <rect x="24" y="42" width="72" height="58" rx="22" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.2" />
          <path d="M34 48h52" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
          {/* 얼굴 화면 */}
          <rect x="33" y="53" width="54" height="34" rx="13" fill="url(#m-face)" />
          <g className={mood === 'sleepy' ? '' : 'm-eyes'}>
            {mood === 'sleepy'
              ? <><path d="M44 70q4.5 3 9 0M67 70q4.5 3 9 0" fill="none" stroke="var(--c-cy)" strokeWidth="3" strokeLinecap="round" /></>
              : <><rect x="45" y="62" width="8" height="12" rx="4" fill="var(--c-cy)" /><rect x="67" y="62" width="8" height="12" rx="4" fill="var(--c-cy)" /></>}
          </g>
          {mood === 'happy' ? <path d="M54 79q6 4.5 12 0" fill="none" stroke="var(--c-cy)" strokeWidth="2.6" strokeLinecap="round" />
            : <rect x="56" y="78" width="8" height="2.6" rx="1.3" fill="var(--c-cy)" opacity=".75" />}
          <rect x="37" y="64" width="4" height="3" rx="1.5" fill="#FF8FB8" opacity=".5" /><rect x="79" y="64" width="4" height="3" rx="1.5" fill="#FF8FB8" opacity=".5" />
          {/* 팔 */}
          <rect x="15" y="66" width="12" height="9" rx="4.5" fill="var(--c-acc)" className="m-arm-l" />
          <rect x="93" y="62" width="12" height="9" rx="4.5" fill="var(--c-acc)" className="m-arm-r" />
        </g>
      </svg>
      {/* 든 물건: 둥근 사각 배지 */}
      <span className="m-prop absolute grid place-items-center rounded-[11px] text-acctx" style={{ right: size * -0.02, top: size * 0.3, width: size * 0.3, height: size * 0.3, background: 'var(--c-card)', boxShadow: '0 8px 18px -8px rgba(0,0,0,.45), inset 0 0 0 1px var(--c-line)' }}>
        <Ic n={prop} s={Math.round(size * 0.17)} />
      </span>
    </span>
  )
}
