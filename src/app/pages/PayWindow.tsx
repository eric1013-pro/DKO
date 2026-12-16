// E3 밖에서 연 작품의 결제 창 (t3.js의 T3.pay가 작은 새 창으로 열어요)
// 주소: #/t3pay?w=작품ID&n=값&item=이름&id=요청ID&o=요청한 페이지 출처
// 누가 요청했는지(출처)를 크게 보여 주고, 크루가 밀어서 결제해야만 돈이 나가요. 결과는 요청한 창에만 보내요.
import { useState } from 'react'
import { act, getState, useStore } from '@/lib/store'
import { tcOf } from '@/lib/core'
import { AppIcon, Btn, Coin, SlideConfirm, cx } from '../kit'
import { Ic } from '../icons'
import { ChargeFlow } from '../shared/Wallet'

const ALLOW = /^https:\/\/([a-z0-9-]+\.github\.io|overwatche3-6508d\.(web\.app|firebaseapp\.com))$/i

export default function PayWindow() {
  const works = useStore(s => s.works), me = useStore(s => s.me)
  const P = new URLSearchParams(location.hash.split('?')[1] || '')
  const n = Math.max(0, Math.min(10000, Math.round(+(P.get('n') || 0)))), item = (P.get('item') || '아이템').slice(0, 40), rid = P.get('id') || '', o = P.get('o') || ''
  const w = works.find(x => x.id === P.get('w'))
  const okOrigin = ALLOW.test(o)
  const [st, setSt] = useState<'ask' | 'done' | 'no'>('ask'), [charge, setCharge] = useState(false)
  const tc = tcOf(me), short = tc < n
  const send = (ok: boolean) => { try { if (window.opener && okOrigin) window.opener.postMessage({ t3payDone: rid, ok, bal: tcOf(getState().me) }, o) } catch { } }
  const finish = (ok: boolean) => { setSt(ok ? 'done' : 'no'); send(ok); setTimeout(() => window.close(), ok ? 1200 : 300) }
  const bad = !w || !n || !okOrigin
  return (
    <div data-w="store" className="fixed inset-0 overflow-y-auto bg-bg px-5 pb-10 pt-[calc(var(--sat)+28px)]">
      <div className="mx-auto max-w-[420px]">
        <p className="flex items-center gap-2 text-[12px] font-extrabold tracking-[0.1em] text-tx2"><Coin size={18} />THRE3RIC COIN 결제</p>
        {bad ? (
          <div className="card mt-5 rounded-card p-5 text-center"><Ic n="info" s={30} className="mx-auto text-bad" /><b className="mt-2 block text-[17px] text-tx">결제할 수 없는 요청이에요</b><p className="mt-1 text-[13.5px] text-tx2">{!okOrigin ? '알 수 없는 페이지에서 온 요청이에요.' : !w ? 'E3 STORE에 없는 작품이에요.' : '금액이 올바르지 않아요.'}</p><Btn v="fill" className="mt-4 w-full" onClick={() => finish(false)}>닫기</Btn></div>
        ) : (
          <div className="card rise mt-5 rounded-card p-5">
            <div className="flex items-center gap-3"><AppIcon w={w} size={56} /><span className="min-w-0"><b className="block truncate text-[18px] font-black text-tx">{item}</b><small className="text-[12.5px] text-tx2">{w!.title}</small></span></div>
            <p className="mt-3 rounded-[12px] bg-fill px-3 py-2 text-[12px] font-semibold text-tx2"><Ic n="globe" s={13} className="mr-1 inline" />요청한 곳 · <b className="text-tx">{o.replace(/^https:\/\//, '')}</b></p>
            <div className="mt-3 flex items-center justify-between rounded-[14px] bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 THRE3RIC COIN</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Coin size={16} />{tc.toLocaleString()} → {Math.max(0, tc - n).toLocaleString()}</b></div>
            <div className="mt-4">
              {st === 'done' ? <p className="swap-in flex items-center justify-center gap-2 py-3 text-[15px] font-black text-ok"><Ic n="check" s={18} w={2.8} />결제했어요 · 창이 닫혀요</p>
                : short ? (charge ? <ChargeFlow /> : <Btn v="soft" className="w-full" icon={<Coin size={16} />} onClick={() => setCharge(true)}>{n - tc} TC 모자라요 · 충전 요청</Btn>)
                : <SlideConfirm okLabel="결제 완료" busyLabel="결제하는 중" onConfirm={async () => { const ok = await act.pay(w!, n, item); finish(!!ok) }}>{'밀어서 ' + n + ' TC 결제'}</SlideConfirm>}
            </div>
            {st === 'ask' && <Btn v="fill" size="md" className="mt-3 w-full" onClick={() => finish(false)}>취소</Btn>}
          </div>
        )}
      </div>
    </div>
  )
}
