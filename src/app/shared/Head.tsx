// 탭 위 큰 제목 + 내 계정(프로필 사진 버튼 → 그 자리에서 메뉴로 늘어나요)
import { type ReactNode } from 'react'
import { logout, setTheme, useStore, type Theme } from '@/lib/store'
import { inDko } from '@/lib/bridge'
import { Avatar, Btn, Coin, Dot, Pt, Seg, cx } from '../kit'
import { rwOf, tcOf } from '@/lib/core'
import { TcChip } from './Wallet'
import { Bell } from './Notify'
import { Morph, MenuHead, MenuItem, MenuSep, useMorph } from '../morph'
import { Ic } from '../icons'
import { useNav } from '../nav'

export default function Head({ title, sub, right, className = '' }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; className?: string }) {
  const world = useStore(s => s.world)
  // 제목 줄 하나: 큰 제목 오른쪽에 작은 부제(스튜디오 이름 등)를 붙여서 맨 위가 내려오지 않게
  return (
    <header className={cx('relative z-10 flex items-center justify-between gap-3 px-5 pb-3 pt-[calc(var(--sat)+14px)]', className)}>
      <div className="head-in flex min-w-0 items-center gap-2.5">
        {world !== 'dko' && <DkoHome />}
        <h1 className="shrink-0 text-[32px] font-black leading-[1.15] tracking-[-0.035em] text-tx">{title}</h1>
        {sub && <p className="min-w-0 self-end truncate pb-1.5 text-[12px] font-extrabold uppercase tracking-[0.05em] text-tx3">{sub}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">{right}{world === 'store' && !right && <TcChip />}<Bell /><Account /></div>
    </header>
  )
}

/** STORE · SPACE에서 DKO로 바로 돌아가는 버튼 */
function DkoHome() {
  const nav = useNav()
  return <button type="button" aria-label="DKO로" onClick={() => { navigator.vibrate?.(8); nav.goDko() }} className="dko-home press grid size-10 shrink-0 place-items-center overflow-hidden rounded-[12px]"><img src="./icon-192.png" alt="" className="size-full object-cover" draggable={false} /></button>
}

const THEMES: { value: Theme; label: ReactNode }[] = [{ value: 'dark', label: <><Ic n="moon" s={14} />다크</> }, { value: 'light', label: <><Ic n="sun" s={14} />라이트</> }, { value: 'system', label: <><Ic n="auto" s={14} />자동</> }]

export function Account() {
  const me = useStore(s => s.me), mode = useStore(s => s.mode), world = useStore(s => s.world), theme = useStore(s => s.theme), isAdmin = useStore(s => s.isAdmin), works = useStore(s => s.works)
  const nOg = isAdmin ? works.filter(w => w.orig && w.ogSt === 'wait').length : 0
  const nOrd = useStore(s => s.isAdmin ? s.orders.filter(o => o.status === 'pending').length : 0)
  const nav = useNav()
  const m = useMorph()
  const nick = (me && me.nick) || '크루'
  return (
    <>
      <Btn v="navy" size="lg" square label="내 계정" mref={m.ref} className="!h-11 !w-11 !p-[4px]" onClick={() => m.open()} icon={<Avatar m={me} size={36} />} />
      <Morph m={m} place="anchor" width={280} dim={false} label="내 계정">
        <MenuHead>
          <div className="flex items-center gap-3"><Avatar m={me} size={46} />
            <div className="min-w-0"><b className="block truncate text-[17px] font-black text-tx">{nick}</b>
              <span className="flex items-center gap-2.5 text-[13px] font-bold text-tx2"><span className="flex items-center gap-1"><Coin size={14} />{tcOf(me).toLocaleString()}</span><span className="flex items-center gap-1"><Dot size={14} />{((me && me.coins) || 0).toLocaleString()}</span><span className="flex items-center gap-1"><Pt size={14} />{rwOf(me).pts.toLocaleString()}</span></span></div></div>
          {mode === 'demo' && <p className="mt-2 rounded-ctl bg-fill px-2.5 py-1.5 text-[11.5px] font-semibold text-tx2">예시 데이터로 둘러보는 중이에요</p>}
        </MenuHead>
        <div className="mi-row px-1.5 pb-1.5" style={{ ['--i' as string]: 0 }}><Seg size="sm" value={theme} onChange={setTheme} options={THEMES} /></div>
        <MenuSep />
        <MenuItem i={1} icon="user" onSelect={() => nav.push({ k: 'me' } as any)}>내 프로필 · 담은 앱</MenuItem>
        <MenuItem i={2} icon="wallet" onSelect={() => nav.push({ k: 'wallet' } as any)}>THRE3RIC WALLET</MenuItem>
        <MenuItem i={3} icon="gift" onSelect={() => nav.push({ k: 'reward' } as any)}>TRICK REWARD</MenuItem>
        <MenuItem i={4} icon="info" onSelect={() => nav.push({ k: 'help' })}>도움말</MenuItem>
        {isAdmin && <><MenuSep />
          <MenuItem i={5} icon="sliders" right={nOrd ? <span className="rounded-[6px] bg-acc px-1.5 text-[11px] font-black text-white">{nOrd}</span> : undefined} onSelect={() => nav.push({ k: 't3admin' } as any)}>THRE3RIC 관리</MenuItem>
          <MenuItem i={6} icon="ribbon" right={nOg ? <span className="rounded-[6px] bg-[#F5C04A] px-1.5 text-[11px] font-black text-[#3A2400]">{nOg}</span> : undefined} onSelect={() => nav.push({ k: 'review' })}>오리지널 심사</MenuItem></>}
        {mode !== 'demo' && !inDko() && <><MenuSep /><MenuItem i={7} icon="logout" danger onSelect={() => logout()}>로그아웃</MenuItem></>}
      </Morph>
    </>
  )
}
