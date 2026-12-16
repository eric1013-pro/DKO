// 로그인: DKO와 같은 아이디 · 비밀번호 (STORE와 SPACE가 같은 계정)
import { useState } from 'react'
import { E3Mark, SPACE_ACCENT, Wordmark } from '@/brand/Wordmark'
import { login, useStore } from '@/lib/store'
import { FIELD, cx } from './kit'
import { Ic } from './icons'

export default function Login() {
  const world = useStore(s => s.world)
  const [id, setId] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const go = async () => { if (busy) return; setErr(''); setBusy(true); try { await login(id, pw) } catch (e: any) { setErr((e && e.message) || '로그인하지 못했어요.') } setBusy(false) }
  return (
    <div data-w={world} className={cx('fixed inset-0 overflow-y-auto', world === 'space' ? 'space-sky' : 'deep-sky')}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute -left-24 top-[12%] h-56 w-56 rounded-full bg-acc opacity-25 blur-3xl" />
        <span className="absolute -right-16 top-[48%] h-64 w-64 rounded-full bg-cy opacity-15 blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-8 px-6 py-[calc(var(--sat)+40px)]">
        <div className="rise flex flex-col items-center gap-4">
          <E3Mark size={120} accent={world === 'space' ? SPACE_ACCENT : undefined} />
          <Wordmark height={20} word={world === 'space' ? 'SPACE' : 'STORE'} accent={world === 'space' ? SPACE_ACCENT : undefined} />
          <p className="text-center text-[14px] leading-relaxed text-tx2">크루가 만든 앱과 게임을 열고, 직접 만들어 올리는 곳</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); go() }} className="glass rise flex flex-col gap-3 rounded-hero p-5" style={{ ['--d' as string]: '100ms' }}>
          <p className="flex items-center gap-2 text-[16px] font-black text-tx"><Ic n="lock" s={18} className="text-acctx" />DKO 계정으로 로그인</p>
          <p className="-mt-1 text-[13px] leading-relaxed text-tx2">DKO 앱과 같은 아이디(오버워치 닉네임)와 비밀번호예요. D-ot, 산 앱, 스튜디오가 그대로 이어져요.</p>
          <input value={id} onChange={e => setId(e.target.value)} autoComplete="username" placeholder="아이디" className={FIELD + ' h-12'} />
          <input value={pw} onChange={e => setPw(e.target.value)} type="password" autoComplete="current-password" placeholder="비밀번호" className={FIELD + ' h-12'} />
          {err && <p className="text-[13px] font-semibold text-bad" role="alert">{err}</p>}
          <button type="submit" className="btn btn-acc mt-1 w-full" disabled={busy || !id || !pw}>{busy ? '확인하는 중…' : '로그인'}</button>
        </form>
        <p className="rise text-center text-[12px] text-tx3" style={{ ['--d' as string]: '180ms' }}>계정이 없다면 DKO 앱에서 먼저 가입해 주세요.</p>
      </div>
    </div>
  )
}
