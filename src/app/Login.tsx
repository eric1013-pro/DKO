// 들어오기: DKO 계정 하나로 DKO · E3 STORE · SPACE를 모두 써요. 로그인 / 가입을 유리 렌즈로 바꿔요.
//  가입은 예전 DKO와 같은 계정 · 회원 문서를 만들어요 (아이디 = 오버워치 닉네임, 가볍게 쓰는 비밀번호)
import { useState } from 'react'
import { E3Mark, SPACE_ACCENT, Wordmark } from '@/brand/Wordmark'
import { login, signup, useStore } from '@/lib/store'
import { POS, POSES, TIERS } from '@/lib/dko'
import { FIELD, Seg, cx, vib } from './kit'
import { Ic } from './icons'

export default function Login() {
  const world = useStore(s => s.world)
  const dko = world === 'dko'
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [id, setId] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState('')
  const [pos, setPos] = useState('올라운더'), [tier, setTier] = useState('골드'), [div, setDiv] = useState(3)
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const up = mode === 'up'
  const ok = id.trim() && pw && (!up || (pw === pw2 && pw.length >= 4))
  const go = async () => {
    if (busy || !ok) return; setErr(''); setBusy(true)
    try { if (up) await signup({ nick: id, pw, pos, tier, div }); else await login(id, pw); vib([8, 30, 12]) }
    catch (e: any) { setErr((e && e.message) || '들어가지 못했어요.'); vib([20, 40, 20]) }
    setBusy(false)
  }
  return (
    <div data-w={world} className={cx('fixed inset-0 overflow-y-auto', world === 'space' ? 'space-sky' : dko ? 'dko-login' : 'deep-sky')}>
      {dko && <div aria-hidden className="dko-sky"><i /><b /></div>}
      <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-7 px-6 py-[calc(var(--sat)+40px)]">
        <div className="rise flex flex-col items-center gap-4">
          {dko ? <>
            <img src="./icon-512.png" alt="DKO" width={112} height={112} className="dko-logo rounded-[30px]" draggable={false} />
            <b className="text-[26px] font-black tracking-[0.16em] text-tx">DKO</b>
            <p className="-mt-2 text-center text-[14px] leading-relaxed text-tx2">대가리 깨져도 오버워치 · 크루가 같이 노는 곳</p>
          </> : <>
            <E3Mark size={120} accent={world === 'space' ? SPACE_ACCENT : undefined} />
            <Wordmark height={20} word={world === 'space' ? 'SPACE' : 'STORE'} accent={world === 'space' ? SPACE_ACCENT : undefined} />
          </>}
        </div>
        <form onSubmit={e => { e.preventDefault(); go() }} className="glass rise flex flex-col gap-3 rounded-hero p-5" style={{ ['--d' as string]: '100ms' }}>
          <Seg value={mode} onChange={(v: 'in' | 'up') => { setMode(v); setErr('') }} options={[{ value: 'in', label: <><Ic n="lock" s={15} />로그인</> }, { value: 'up', label: <><Ic n="plus" s={15} w={2.4} />처음이에요</> }]} />
          <p className="text-[13px] leading-relaxed text-tx2">{up ? '아이디는 오버워치 닉네임으로 해 주세요. 비밀번호는 가볍게 4자 이상이면 돼요.' : 'DKO 아이디(오버워치 닉네임)와 비밀번호로 들어와요. STORE · SPACE도 같은 계정이에요.'}</p>
          <input value={id} onChange={e => setId(e.target.value.slice(0, 16))} autoComplete="username" placeholder={up ? '오버워치 닉네임' : '아이디'} className={FIELD + ' h-12'} />
          <input value={pw} onChange={e => setPw(e.target.value)} type="password" autoComplete={up ? 'new-password' : 'current-password'} placeholder="비밀번호" className={FIELD + ' h-12'} />
          {up && <div key="up" className="swap-in flex flex-col gap-3">
            <input value={pw2} onChange={e => setPw2(e.target.value)} type="password" autoComplete="new-password" placeholder="비밀번호 한 번 더" className={cx(FIELD, 'h-12', pw2 && pw2 !== pw && '!ring-bad')} />
            <div><p className="mb-2 text-[12.5px] font-bold text-tx2">주 포지션</p>
              <div className="grid grid-cols-4 gap-1.5">{POSES.map(p => { const on = pos === p; return (
                <button key={p} type="button" onClick={() => { setPos(p); vib(4) }} className={cx('press flex h-[58px] flex-col items-center justify-center gap-1 rounded-[14px] text-[12px] font-bold ring-1 transition-colors', on ? 'bg-accsoft text-tx ring-acc' : 'bg-fill text-tx2 ring-line')}>
                  <Ic n={POS[p].ic} s={19} fill={on} style={{ color: POS[p].c }} />{p}</button>) })}</div></div>
            <div><p className="mb-2 text-[12.5px] font-bold text-tx2">경쟁전 티어</p>
              <div className="no-bar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">{TIERS.map(([n, c]) => { const on = tier === n; return (
                <button key={n} type="button" onClick={() => { setTier(n); vib(4) }} className={cx('press flex h-9 shrink-0 items-center gap-1.5 rounded-[11px] px-2.5 text-[12.5px] font-bold ring-1 transition-colors', on ? 'bg-accsoft text-tx ring-acc' : 'bg-fill text-tx2 ring-line')}><i className="size-2.5 rounded-[3px]" style={{ background: c }} />{n}</button>) })}</div>
              <div className="mt-2"><Seg size="sm" value={String(div)} onChange={(v: string) => setDiv(+v)} options={[1, 2, 3, 4, 5].map(n => ({ value: String(n), label: n + '단계' }))} /></div></div>
          </div>}
          {err && <p className="swap-in text-[13px] font-semibold text-bad" role="alert">{err}</p>}
          <button type="submit" className="btn btn-acc mt-1 w-full" disabled={busy || !ok}>{busy ? '확인하는 중…' : up ? 'DKO 크루 되기' : '들어가기'}</button>
        </form>
        <p className="rise text-center text-[11.5px] font-bold tracking-[0.12em] text-tx3" style={{ ['--d' as string]: '180ms' }}>THRE3RIC STUDIO</p>
      </div>
    </div>
  )
}
