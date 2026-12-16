// DKO 상점: 내 재화(THRE3RIC COIN · D-ot · D-iamond) · PREMIUM PASS · D-rop · 이모티콘 · TRICK REWARD
// 예전 DKO의 상점 물건(패스 · 드롭 · 이모티콘 · 확성기)은 차례로 옮기는 중이에요. 결제 · 지갑은 THRE3RIC WALLET 하나로 모았어요.
import type { CSSProperties } from 'react'
import { useStore } from '@/lib/store'
import { tcOf } from '@/lib/core'
import { Coin, Dot, cx, vib } from '../kit'
import { Ic } from '../icons'
import { rectOf, useNav } from '../nav'
import Head from '../shared/Head'

export default function Shop() {
  const me = useStore(s => s.me)
  const nav = useNav()
  const dot = +((me && me.coins) || 0), dia = +((me && me.dia) || 0)
  const prem = !!(me && me.pass && me.pass.premium)
  return (
    <div>
      <Head title="상점" />
      <div className="px-5">
        <button type="button" onClick={e => nav.push({ k: 'wallet', fr: rectOf(e.currentTarget) })} className="shop-wallet rise press-soft relative w-full overflow-hidden rounded-hero p-5 text-left">
          <span aria-hidden className="sw-glow" />
          <span className="relative flex items-center justify-between"><small className="text-[11.5px] font-black tracking-[0.14em] text-white/70">THRE3RIC WALLET</small><Ic n="chevR" s={18} className="text-white/70" /></span>
          <span className="relative mt-3 grid grid-cols-3 gap-2">
            {([[<Coin size={18} />, 'COIN', tcOf(me)], [<Dot size={18} />, 'D-ot', dot], [<DiaGem size={18} />, 'D-iamond', dia]] as const).map(([g, l, v], i) => (
              <span key={i} className="rounded-[14px] bg-white/10 px-3 py-2.5"><small className="flex items-center gap-1 whitespace-nowrap text-[10.5px] font-extrabold text-white/70">{g}{l}</small><b className="mt-0.5 block text-[19px] font-black tabular-nums text-white">{(v as number).toLocaleString()}</b></span>))}
          </span>
        </button>
      </div>

      <div className="mt-4 px-5">
        <button type="button" onClick={() => nav.push({ k: 'soon', t: 'DKO PREMIUM PASS', ic: 'crown', d: '시즌 한정 움직이는 이모티콘 · 금빛 이름 · 보상 20단계' })} className="pass-card rise press-soft relative w-full overflow-hidden rounded-hero p-5 text-left" style={{ '--d': '60ms' } as CSSProperties}>
          <span aria-hidden className="pass-shine" />
          <span className="relative flex items-center gap-2"><Ic n="crown" s={18} fill className="text-[#3A2400]" /><small className="text-[11.5px] font-black tracking-[0.14em] text-[#3A2400]/80">DKO PREMIUM PASS</small>{prem && <span className="rounded-[7px] bg-[#3A2400] px-1.5 py-0.5 text-[10.5px] font-black text-[#F4D6B0]">보유 중</span>}</span>
          <b className="relative mt-2 block text-[24px] font-black leading-tight tracking-[-0.02em] text-[#2A1A00]">이번 시즌 보상을<br />두 배로</b>
          <span className="relative mt-3 flex items-center gap-2 text-[13px] font-bold text-[#3A2400]/80">움직이는 이모티콘 · 금빛 이름 · 20단계 보상</span>
        </button>
      </div>

      <section className="mt-8 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-tx">둘러보기</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <Tile ic="gift" c="#F2A33A" t="D-rop" s="열어 보는 럭키 드롭" onClick={() => nav.push({ k: 'soon', t: 'D-rop', ic: 'gift', d: '럭키 드롭 · 서버 추첨으로 공정하게' })} />
          <Tile ic="smile" c="#5BC0DE" t="이모티콘" s="채팅에서 쓰는 이모티콘" onClick={() => nav.push({ k: 'soon', t: '이모티콘', ic: 'smile', d: '채팅 · 댓글에서 쓰는 이모티콘 묶음' })} />
          <Tile ic="megaphone" c="#F0607E" t="확성기" s="채팅 위 60초 고정" onClick={() => nav.push({ k: 'soon', t: '확성기', ic: 'megaphone', d: '채팅 맨 위에 60초 동안 고정돼요' })} />
          <Tile ic="sparkle" c="#A98BFF" t="TRICK REWARD" s="포인트로 기프티콘 교환" onClick={() => nav.push({ k: 'reward' })} />
        </div>
      </section>
    </div>
  )
}

function Tile({ ic, c, t, s, onClick }: { ic: string; c: string; t: string; s: string; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { vib(5); onClick() }} className={cx('tool-card rise press card relative overflow-hidden rounded-card p-3.5 text-left')}>
      <span className="grid size-10 place-items-center rounded-[13px]" style={{ background: 'color-mix(in oklab, ' + c + ' 18%, transparent)', color: c }}><Ic n={ic} s={21} fill /></span>
      <b className="mt-3 block text-[15px] font-extrabold text-tx">{t}</b><small className="block text-[12px] leading-snug text-tx2">{s}</small>
    </button>
  )
}

/** D-iamond: 사파이어 · 시안 다면체 보석 */
export function DiaGem({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <defs><linearGradient id="dia-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9BE7FF" /><stop offset=".55" stopColor="#3A8DFF" /><stop offset="1" stopColor="#1B3FA8" /></linearGradient></defs>
      <path d="M6.5 3.5h11l4 5.5L12 21 2.5 9z" fill="url(#dia-g)" />
      <path d="M2.5 9h19M8.5 3.5 7 9l5 12 5-12-1.5-5.5" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}
