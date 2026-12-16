// 실행기: 위에 얇은 머리(닫기 · 앱 이름 · 사이트로 · 메뉴), 아래는 앱이 화면을 다 써요.
// 코드 앱은 다른 출처 상자(sandbox)에서, 링크 앱은 그 사이트를 그대로 안에 띄워요 (DKO 실행기와 같은 방식).
// SPACE의 미리 실행(_code: 아직 안 올린 코드)도 같은 상자에서 돌아요. 미리 실행은 실행 수에 안 들어가요.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { act, getState, toast, useStore } from '@/lib/store'
import { stWrap, lsSave } from '@/lib/sandbox'
import { PHASE, rwOf, tcOf, tierOf, type Phase, type Work } from '@/lib/core'
import { AppIcon, Btn, IBtn, cx, vib } from '../kit'
import { PaySheet } from '../shared/Wallet'
import { Ic } from '../icons'
import { Morph, MenuButton, MenuItem, MenuSep, grow, useMorph } from '../morph'
import { useNav, type Fr } from '../nav'
import { shareUrl, Write } from './AppPage'
import ShareSheet from './ShareSheet'

const isWeb = (u?: string) => !!u && /^https?:\/\//i.test(u)

export default function Player({ w, onClose, fr }: { w: Work & { _code?: string }; onClose: () => void; fr?: Fr }) {
  const nav = useNav()
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const T = (w as any)._test as { rid: string; sid: string; ph?: Phase | null; v?: number; w?: string | null } | undefined
  const draft = w._code != null || w.id === 'draft' || !!T
  const [code, setCode] = useState<string | null>(w.kind === 'code' ? (w._code != null ? w._code : null) : '')
  const [k, setK] = useState(0), [ld, setLd] = useState(true), [slow, setSlow] = useState(false), [out, setOut] = useState(false), [fs, setFs] = useState(false)
  const ifr = useRef<HTMLIFrameElement>(null), box = useRef<HTMLDivElement>(null)
  const fbM = useMorph(), payM = useMorph(), shareM = useMorph()
  // 작품 안 결제 다리: 게임이 parent.postMessage({ t3pay: { id, n, item } }) 를 보내면 확인 창을 띄우고, 결과를 { t3payDone: id, ok, bal } 로 돌려줘요.
  // 잔액만 물어보면({ t3bal: id }) { t3balIs: id, bal } 로 알려 줘요.
  const [req, setReq] = useState<{ id: string; n: number; item: string } | null>(null)
  const reply = (m: any) => { try { ifr.current?.contentWindow?.postMessage(m, '*') } catch { } }
  useEffect(() => {
    const f = (e: MessageEvent) => {
      if (!ifr.current || e.source !== ifr.current.contentWindow || !e.data || typeof e.data !== 'object') return
      const d = e.data
      if (d.t3bal != null) reply({ t3balIs: d.t3bal, bal: tcOf(getState().me), rw: rwOf(getState().me).pts })
      // 누가 하는지(닉네임 · 등급만, 계정 정보는 안 줘요)
      if (d.t3me != null) { const m = getState().me; reply({ t3meIs: d.t3me, nick: (m && m.nick) || '크루', tier: tierOf(rwOf(m).all).cur.l, inE3: true }) }
      // 리워드 적립: 한도 안에서만 쌓이고, 받은 양을 돌려줘요 (미리 실행 · 테스트에서는 안 쌓여요)
      if (d.t3reward && typeof d.t3reward === 'object') {
        const id = d.t3reward.id
        if (draft) { reply({ t3rewardDone: id, ok: false, got: 0, why: 'preview' }); return }
        act.reward(w, +d.t3reward.n || 0, String(d.t3reward.why || '')).then(got => { reply({ t3rewardDone: id, ok: got > 0, got, pts: rwOf(getState().me).pts, why: got ? '' : 'limit' }); if (got) window.dispatchEvent(new CustomEvent('e3-reward', { detail: { n: got, why: String(d.t3reward.why || w.title).slice(0, 24) } })) })
      }
      if (d.t3pay && typeof d.t3pay === 'object') {
        const n = Math.round(+d.t3pay.n || 0)
        if (draft || n <= 0 || n > 10000) { reply({ t3payDone: d.t3pay.id, ok: false, why: draft ? 'preview' : 'amount' }); return }
        setReq({ id: String(d.t3pay.id || Date.now()), n, item: String(d.t3pay.item || '아이템').slice(0, 40) }); vib(8); setTimeout(() => payM.open(), 30)
      }
    }
    window.addEventListener('message', f); return () => window.removeEventListener('message', f)
  }, [draft])
  // 아이콘(또는 누른 자리)에서 실행기가 커져 나와요
  useLayoutEffect(() => { if (fr && box.current) grow(box.current, fr, false) }, [])
  useEffect(() => {
    if (w.kind === 'code' && w._code == null) act.code(w.id).then(x => setCode(x || '<p style="color:#fff;font:16px system-ui;padding:20px">코드를 불러오지 못했어요.</p>'))
    if (!draft) act.play(w)
    document.documentElement.classList.add('playing'); return () => document.documentElement.classList.remove('playing')
  }, [])
  useEffect(() => { const f = (e: MessageEvent) => { if (!ifr.current || e.source !== ifr.current.contentWindow || !e.data || !e.data.__dkoLs) return; if (!draft) lsSave(w.id, e.data.d) }; window.addEventListener('message', f); return () => window.removeEventListener('message', f) }, [w.id])
  // 링크 앱이 오래 걸리면(그 사이트가 안에 띄우는 걸 막았을 수 있어요) 바로 가는 길을 보여 줘요
  useEffect(() => { setLd(true); setSlow(false); const a = setTimeout(() => setSlow(true), 3500), b = setTimeout(() => setLd(false), 9000); return () => { clearTimeout(a); clearTimeout(b) } }, [k, code])
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setFs(false) }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f) }, [])
  const doc = useMemo(() => (code == null || w.kind !== 'code') ? null : stWrap(code, draft ? 'draft' : w.id), [code, k])
  const close = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); if (fr && box.current && !fs) { box.current.classList.add('shrinking'); grow(box.current, fr, true).then(onClose) } else { setOut(true); setTimeout(onClose, 380) } }
  const web = w.kind !== 'code' && isWeb(w.url)
  const site = () => { if (w.url) window.open(w.url, '_blank', 'noopener') }
  // 전체 화면: 기기가 지원하면 진짜 전체 화면, 아니면 머리 막대를 접어요
  const full = async () => { setFs(true); try { await box.current?.requestFullscreen?.({ navigationUI: 'hide' } as any) } catch { } }
  const exitFull = () => { setFs(false); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) }
  const reload = () => { setK(x => x + 1); toast('새로고침했어요') }
  return (
    <div ref={box} data-glass-scope="" className={cx('player fixed inset-0 z-[70] flex flex-col bg-bg', fr && 'from-card', out && 'out', fs && 'fs')} role="dialog" aria-label={w.title + ' 실행'}>
      <header className="pl-head relative z-10 flex items-center gap-2.5 bg-bg px-3 pb-2 pt-[calc(var(--sat)+8px)]">
        <IBtn n="chevD" label="닫기" onClick={close} />
        <span ref={payM.ref} data-mw="" className="inline-grid rounded-[10px]"><AppIcon w={w} size={34} /></span>
        <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[15px] font-extrabold text-tx">{w.title}</b>
          <small className="flex items-center gap-1.5 truncate text-[11.5px] font-semibold text-tx2">{T ? <><i className="rounded-[4px] px-1 py-px text-[10px] font-black not-italic text-[#1A1030]" style={{ background: T.ph ? PHASE[T.ph].c : '#C4A6FF' }}>{T.ph ? PHASE[T.ph].l : '테스트'}</i>테스트 버전{T.v ? ' v' + T.v : ''} · 실행 수에 안 들어가요</> : draft ? '미리 실행 · 아직 공개 전' : ((S && S.name) || 'E3 STORE') + ' · ' + (web ? new URL(w.url!).host : '실행 중')}</small></span>
        <IBtn n="expand" label="전체 화면" onClick={full} />
        <span ref={fbM.ref} className="inline-flex rounded-[12px]">
          <MenuButton label="앱 메뉴">
            {!draft || T ? <MenuItem i={0} icon="flag" onSelect={() => fbM.open()}>{T ? '테스트 피드백 보내기' : '피드백 · 버그 알리기'}</MenuItem> : null}
            <MenuItem i={1} icon="refresh" onSelect={reload}>새로고침</MenuItem>
            {web && <MenuItem i={2} icon="external" onSelect={site}>사이트에서 열기</MenuItem>}
            {!draft && <><MenuSep />
              <MenuItem i={3} icon="info" onSelect={() => { close(); setTimeout(() => nav.openApp(w), 400) }}>앱 정보 · 리뷰</MenuItem>
              <MenuItem i={4} icon="share" onSelect={() => setTimeout(() => shareM.open(), 200)}>공유하기</MenuItem></>}
          </MenuButton>
        </span>
      </header>
      <div className="pl-body relative flex-1 overflow-hidden">
        {w.kind === 'code'
          ? (doc != null && <iframe key={k} ref={ifr} title={w.title} srcDoc={doc} onLoad={() => setLd(false)} sandbox="allow-scripts allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay" className="absolute inset-0 size-full border-0 bg-white" />)
          : <iframe key={k} ref={ifr} title={w.title} src={w.url} onLoad={() => setLd(false)} sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay; clipboard-write" className="absolute inset-0 size-full border-0 bg-white" />}
        {ld && <div className="absolute inset-0 grid place-items-center bg-bg">
          <div className="flex flex-col items-center gap-4">
            <AppIcon w={w} size={84} className="loading-pop" />
            <span className="text-[14px] font-semibold text-tx2">{w.title} 여는 중</span>
            <span className="pl-bar h-1 w-28 overflow-hidden rounded-[3px] bg-fill"><i className="block h-full w-1/3 rounded-tag bg-acc" /></span>
            {web && slow && <button type="button" onClick={site} className="btn sm btn-soft rise mt-2"><Ic n="external" s={15} />안 열리면 사이트로 바로 가기</button>}
          </div>
        </div>}
      </div>
      {req && <Morph m={payM} place="center" width={380} label="THRE3RIC COIN 결제"><PaySheet w={w} item={req.item} n={req.n} onResult={ok => { reply({ t3payDone: req.id, ok, bal: tcOf(getState().me) }); if (ok) toast(req.item + ' · ' + req.n + ' COIN 결제했어요', 'ok') }} /></Morph>}
      {(!draft || T) && <Morph m={fbM} place="anchor" width={360} align="end" label="피드백">{T ? <Write w={{ id: T.w || 'test:' + T.sid, studio: T.sid, title: w.title, kind: 'code' } as Work} kind="fb" test={{ bt: T.ph, rd: T.rid, v: T.v }} /> : <Write w={w.url && w.off ? { ...w, url: undefined } as Work : w} kind="fb" />}</Morph>}
      {fs && <span className="swap-in absolute right-3 top-[calc(var(--sat)+8px)] z-20"><IBtn n="shrink" label="전체 화면 나가기" size="sm" onClick={exitFull} /></span>}
      {!draft && <ShareSheet m={shareM} url={shareUrl(w)} head={<AppIcon w={w} size={48} />} it={{ k: 'work', lab: 'E3 STORE', t: w.title, s: [S && S.name, (w.desc || '').split('\n')[0]].filter(Boolean).join(' · ').slice(0, 80), text: shareUrl(w), link: { work: w.id } }} />}
    </div>
  )
}
