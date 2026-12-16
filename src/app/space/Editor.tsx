// 작품 올리기 · 고치기
//  ① 올리기: HTML 파일(끌어다 놓기 · 고르기) / 코드 붙여넣기 / 사이트 연결 — 파일을 읽으면 제목 · 설명을 알아서 채우고, 열리지 않을 위험(따로 있는 파일 참조)을 미리 알려 줘요
//  ② 꾸미기: 아이콘(직접 그린 그림 · 사진 편집) · 두 가지 색(사진에서 자동으로 뽑아 제안) · 스크린샷
//  ③ 소개: 이름 · 설명 · 분류 · 태그 · 가격(THRE3RIC COIN) · 오리지널 · 리믹스
//  ④ 공개: 확인 목록 · 미리 실행 · (고칠 땐) 업데이트 노트 · 밀어서 공개
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { act, bytesOf, space, ST_MAX, toast, useStore, type Draft } from '@/lib/store'
import { ST_CAT, bytes, catL, price, type Work } from '@/lib/core'
import { GLY_KEYS } from '@/lib/sandbox'
import { AppIcon, Btn, Coin, OgChip, FIELD, Gly, Img, Seg, SheetHead, SlideConfirm, StudioLogo, Switch, cx, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { GlassLens } from '@/components/liquid-glass'
import { APP_URL } from '@/lib/bridge'
import { Morph, useMorph, useMorphClose } from '../morph'
import { editPhoto } from '../PhotoEditor'
import { useNav } from '../nav'
import PageHead from '../pages/PageHead'
import { useCur } from './common'

const STEPS = ['올리기', '꾸미기', '소개', '공개']
const PAL: [string, string][] = [['#EC4899', '#1F2937'], ['#22D3EE', '#164E63'], ['#5BAFF9', '#0A1F44'], ['#B9DEFF', '#1579E6'], ['#FF8A3D', '#3A1206'], ['#9B6BFF', '#2E1065'], ['#34D399', '#064E3B'], ['#FFC233', '#78350F'], ['#F1F5F9', '#334155'], ['#64748B', '#121212']]
const PRICES = [0, 5, 10, 30, 50, 100]
const SAMPLE = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>10초 탭 챌린지</title><style>
body{margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#334155,#121212);color:#F1F5F9;font:700 18px system-ui;touch-action:manipulation;overflow:hidden}
#b{width:150px;height:150px;border-radius:40px;border:0;background:linear-gradient(160deg,#F472B6,#BE185D);color:#fff;font:900 46px system-ui;box-shadow:0 10px 0 #831843,0 20px 40px #0008;transition:transform .08s}
#b:active{transform:translateY(8px);box-shadow:0 2px 0 #831843}p{opacity:.7;font-size:14px;text-align:center}
</style></head><body><div style="text-align:center"><h2 id="s">0</h2><button id="b">E3</button><p>10초 안에 몇 번 누를 수 있나요?<br>최고 기록은 저장돼요</p></div>
<script>let n=0,t=null,best=+localStorage.getItem('best')||0;const s=document.getElementById('s'),b=document.getElementById('b');b.onclick=()=>{if(!t){t=setTimeout(()=>{b.disabled=true;best=Math.max(best,n);localStorage.setItem('best',best);s.textContent=n+'번 · 최고 '+best;},10000)}if(b.disabled)return;n++;s.textContent=n}<\/script></body></html>`

const blank = (studio: string): Draft => ({ studio, title: '', desc: '', cat: 'game', tags: [], kind: 'code', url: '', code: '', cover: { e: '🎮', c: PAL[0] }, price: 0, remix: true, shots: [], note: '' })
const DKEY = 'e3-draft-new'
const okUrl = (u: string) => /^https:\/\/[^\s/]+\.[^\s]+/i.test(u)

/** HTML 살펴보기: 제목 · 설명 · 스크립트 · 따로 있는 파일 참조 */
export function inspect(code: string) {
  const t = (code.match(/<title[^>]*>([^<]{1,80})<\/title>/i) || [])[1]
  const d = (code.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,300})/i) || [])[1]
  const scripts = (code.match(/<script\b/gi) || []).length
  const rel = [...code.matchAll(/(?:src|href)=["'](?!https?:|data:|#|mailto:|javascript:|\/\/)([^"']+\.(?:js|css|png|jpe?g|gif|svg|webp|mp3|wav|json|glb|gltf))["']/gi)].map(m => m[1])
  const html = /<html|<body|<!doctype/i.test(code)
  const cdn = (code.match(/(?:src|href)=["']https?:\/\//gi) || []).length
  return { title: t ? t.trim() : '', desc: d ? d.trim() : '', scripts, rel: [...new Set(rel)].slice(0, 6), html, cdn, lines: code.split('\n').length }
}

export default function Editor({ id, step: step0 }: { id?: string; step?: number }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const { S } = useCur()
  const old = id ? works.find(w => w.id === id) : undefined
  const [d, setD] = useState<Draft>(() => {
    if (old) return { studio: old.studio, title: old.title, desc: old.desc || '', cat: old.cat || 'game', tags: old.tags || [], kind: old.kind, url: old.url || '', code: null, cover: { e: (old.cover && old.cover.e) || '🎮', c: ((old.cover && old.cover.c) || PAL[0]) as [string, string], img: (old.cover && old.cover.img) || null }, price: price(old), remix: old.remix !== false, shots: old.shots || [], note: '', orig: !!old.orig, og: old.og || null }
    try { const x = JSON.parse(localStorage.getItem(DKEY) || 'null'); if (x && S && x.studio === S.id) return { ...blank(S.id), ...x } } catch { }
    return blank(S ? S.id : '')
  })
  const [step, setStep] = useState(step0 || 0)
  const [done, setDone] = useState<string | null>(null)
  const delM = useMorph()
  const sc = useRef<HTMLDivElement>(null)
  const up = (p: Partial<Draft>) => setD(x => ({ ...x, ...p }))
  useEffect(() => { if (id) return; const t = setTimeout(() => { try { const c = d.code && d.code.length > 2e6 ? '' : d.code; localStorage.setItem(DKEY, JSON.stringify({ ...d, code: c })) } catch { } }, 400); return () => clearTimeout(t) }, [d, id])
  useEffect(() => { sc.current && sc.current.scrollTo({ top: 0, behavior: 'smooth' }) }, [step])
  if (!S) return null
  const size = d.code != null ? bytesOf(d.code || '') : (old && old.size) || 0
  const okSrc = d.kind === 'link' ? okUrl(d.url) : (d.code == null ? !!old : (d.code || '').trim().length >= 20 && size <= ST_MAX)
  const checks: [string, boolean, number][] = [[d.kind === 'link' ? '사이트 주소' : 'HTML 코드', okSrc, 0], ['아이콘 · 색', !!(d.cover.e || d.cover.img), 1], ['작품 이름', d.title.trim().length > 0, 2], ['소개 한 줄', d.desc.trim().length > 0, 2]]
  const ready = checks[0][1] && checks[2][1]
  const draftWork = { id: id || 'draft', studio: S.id, title: d.title || '이름 없는 작품', kind: d.kind, url: d.url, cover: d.cover, desc: d.desc, cat: d.cat } as Work
  const preview = async () => {
    if (d.kind === 'code') { let code = d.code; if (code == null && id) code = await act.code(id); if (!code || code.trim().length < 20) { toast('코드를 먼저 넣어 주세요.', 'err'); return } nav.preview({ ...draftWork, _code: code }) }
    else if (okSrc) nav.preview(draftWork); else toast('https:// 로 시작하는 주소를 넣어 주세요.', 'err')
  }
  const publish = async () => { const r = await space.workSave({ ...d, studio: S.id }, id); if (!r) throw new Error('fail'); if (!id) try { localStorage.removeItem(DKEY) } catch { } setTimeout(() => setDone(r), 650) }
  if (done) return <Done id={done} edit={!!id} title={d.title} />
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={id ? '작품 고치기' : '새 작품'} at={10} />
      <div className="px-5 pt-[calc(var(--sat)+64px)]">
        {/* 고치는 대로 바뀌는 미리보기 카드 */}
        <div className="rim relative overflow-hidden rounded-hero p-4" style={{ background: `linear-gradient(135deg, ${d.cover.c[1]}, color-mix(in oklab, ${d.cover.c[1]} 35%, #0B0C0F) 90%)` }}>
          <span aria-hidden className="absolute -right-12 -top-16 size-44 rounded-full opacity-60 blur-xl transition-colors duration-500" style={{ background: d.cover.c[0] }} />
          <div className="relative flex items-center gap-3.5">
            <span key={d.cover.e + d.cover.c.join() + (d.cover.img ? 1 : 0)} className="ed-pop"><AppIcon w={draftWork} size={68} /></span>
            <span className="min-w-0 flex-1"><small className="flex items-center gap-1 text-[11.5px] font-bold text-white/60"><StudioLogo S={S} size={16} />{S.name} · {catL(d.cat)}</small>
              <b className="block truncate text-[20px] font-black text-white">{d.title || '이름 없는 작품'}</b>
              <span className="line-clamp-1 text-[12.5px] text-white/65">{d.desc.split('\n')[0] || '소개 한 줄이 여기 보여요'}</span></span>
            <span className="flex shrink-0 items-center gap-1 rounded-ctl bg-white px-3 py-1.5 text-[12.5px] font-extrabold text-[#121212]">{d.price ? <><Coin size={13} />{d.price}</> : '받기'}</span>
          </div>
        </div>
        <Stepper step={step} setStep={setStep} done={[checks[0][1], checks[1][1], checks[2][1] && checks[3][1], false]} />
      </div>

      <div key={step} className="swap-in px-5 pt-4">
        {step === 0 && <StepSource d={d} up={up} old={old} size={size} onPreview={preview} />}
        {step === 1 && <StepLook d={d} up={up} />}
        {step === 2 && <StepInfo d={d} up={up} old={old} />}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Card t="공개 전에 확인해요">
              <div className="flex flex-col gap-1">{checks.map(([t, ok, s]) => (
                <button key={t} type="button" onClick={() => setStep(s)} className="press-soft flex items-center gap-2.5 rounded-btn px-1 py-1.5 text-left">
                  <span className={cx('grid size-6 place-items-center rounded-[8px]', ok ? 'bg-ok/20 text-ok' : 'bg-warn/20 text-warn')}><Ic n={ok ? 'check' : 'info'} s={14} w={2.6} /></span>
                  <span className="flex-1 text-[14.5px] font-semibold text-tx">{t}</span>{!ok && <span className="flex items-center text-[12px] font-bold text-warn">채우기<Ic n="chevR" s={13} w={2.4} /></span>}
                </button>))}</div>
            </Card>
            <Card t="미리 실행해 보기" sub="크루가 열었을 때와 똑같은 상자에서 돌아가요 · 실행 수에는 안 들어가요">
              <Btn v="navy" className="w-full" disabled={!okSrc} icon={<Ic n="play" s={17} fill />} onClick={preview}>미리 실행</Btn>
            </Card>
            {id && <Card t="업데이트 노트" sub="적으면 버전이 올라가고 STORE '새로운 소식'에 나와요 (안 적으면 조용히 고쳐요)">
              <input value={d.note || ''} onChange={e => up({ note: e.target.value.slice(0, 200) })} placeholder={'v' + ((+(old?.ver || 1)) + 1) + ' · 예: 새 스테이지 3개 추가'} className={FIELD + ' h-12 text-[15.5px]'} />
            </Card>}
            <SlideConfirm disabled={!ready} busyLabel={id ? '업데이트하는 중' : '올리는 중'} okLabel={id ? '업데이트했어요' : '공개했어요'} onConfirm={async () => { if (!ready) { setStep(checks[0][1] ? 2 : 0); throw new Error('not ready') } await publish() }}>{ready ? (id ? '밀어서 업데이트' : '밀어서 STORE에 공개') : '빈칸을 먼저 채워 주세요'}</SlideConfirm>
            {id && <button ref={delM.ref} type="button" onClick={() => delM.open()} className="btn btn-fill mt-2 text-bad"><Ic n="trash" s={16} />이 작품 내리기</button>}
          </div>
        )}
      </div>

      {step < 3 && <div className="sticky bottom-0 z-10 mt-6 flex gap-2.5 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pb-[calc(var(--sab)+14px)] pt-6">
        {step > 0 && <Btn v="navy" square label="이전" onClick={() => setStep(step - 1)} icon={<Ic n="chevL" s={19} w={2.4} />} />}
        <Btn v="acc" className="flex-1" onClick={() => setStep(step + 1)}>다음 · {STEPS[step + 1]}<Ic n="chevR" s={17} w={2.4} /></Btn>
      </div>}
      {step === 3 && <div className="h-[calc(var(--sab)+60px)]" />}

      <Morph m={delM} place="center" width={380} label="작품 내리기"><Del title={old ? old.title : ''} onYes={async () => { await space.workDel(id!); nav.pop() }} /></Morph>
    </div>
  )
}
function Del({ title, onYes }: { title: string; onYes: () => Promise<void> }) {
  const close = useMorphClose()
  return (<div><SheetHead title={'"' + title + '"을(를) 내릴까요?'} sub="STORE에서 사라지고 리뷰 · 피드백도 함께 지워져요. 되돌릴 수 없어요." />
    <div className="grid grid-cols-2 gap-2.5"><button type="button" onClick={close} className="btn btn-fill">그대로 둘게요</button><button type="button" onClick={() => { close(); setTimeout(onYes, 320) }} className="btn btn-bad">내리기</button></div></div>)
}

/* ── 단계 표시: 고른 단계 뒤로 알이 미끄러져요 ── */
function Stepper({ step, setStep, done }: { step: number; setStep: (n: number) => void; done: boolean[] }) {
  // 유리 렌즈(GlassLens)가 고른 단계로 미끄러지며 글자를 비춰요
  return (
    <div role="tablist" aria-label="단계" data-glass-host="" className="ed-steps relative isolate mt-4 grid grid-cols-4 gap-1 rounded-btn bg-fill p-1 ring-1 ring-line">
      <GlassLens value={String(step)} />
      {STEPS.map((t, i) => {
        const on = i === step
        return (
          <button key={t} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { setStep(i); vib(5) } }} className={cx('relative flex h-10 items-center justify-center gap-1 rounded-ctl text-[13.5px] font-extrabold outline-none transition-colors duration-300', on ? 'text-tx [[data-glass-traveling]_&]:text-tx3' : 'text-tx3')}>
            {on && <span data-glass-highlight="" className="seg-hl absolute inset-0 rounded-ctl [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 flex items-center gap-1">{done[i] && !on ? <Ic n="check" s={13} w={3} className="text-ok" /> : <span className={cx('grid size-[17px] place-items-center rounded-[6px] text-[10.5px] font-black', on ? 'bg-acc text-white' : 'bg-fill')}>{i + 1}</span>}{t}</span>
          </button>
        )
      })}
    </div>
  )
}

function Card({ t, sub, children, right }: { t: string; sub?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="card rise rounded-card p-4">
      <div className="mb-3 flex items-start justify-between gap-2"><div><h3 className="text-[16px] font-extrabold text-tx">{t}</h3>{sub && <p className="mt-0.5 text-[12.5px] leading-snug text-tx2">{sub}</p>}</div>{right}</div>
      {children}
    </section>
  )
}

/* ── ① 올리기 ── */
type Src = 'file' | 'paste' | 'link'
function StepSource({ d, up, old, size, onPreview }: { d: Draft; up: (p: Partial<Draft>) => void; old?: Work; size: number; onPreview: () => void }) {
  const [src, setSrc] = useState<Src>(d.kind === 'link' ? 'link' : d.file ? 'file' : d.code ? 'paste' : 'file')
  const [busy, setBusy] = useState(false), [over, setOver] = useState(false), [showCode, setShowCode] = useState(false)
  const info = useMemo(() => d.code ? inspect(d.code) : null, [d.code])
  const pct = Math.min(100, size / ST_MAX * 100)
  const load = async (f?: File | null) => {
    if (!f) return
    if (f.size > ST_MAX) { toast('파일이 너무 커요 (최대 15MB)', 'err'); return }
    if (!/\.(html?|txt)$/i.test(f.name) && !/html|text/.test(f.type)) { toast('HTML 파일(.html)을 골라 주세요', 'err'); return }
    setBusy(true); const t = await f.text(); setBusy(false)
    const I = inspect(t)
    up({ code: t, kind: 'code', file: f.name, title: d.title || I.title || f.name.replace(/\.(html?|txt)$/i, '').slice(0, 40), desc: d.desc || I.desc })
    vib([6, 24, 10]); toast(f.name + ' 읽었어요' + (I.title && !d.title ? ' · 제목도 채웠어요' : ''), 'ok')
  }
  const paste = async () => { try { const t = await navigator.clipboard.readText(); if (t) { const I = inspect(t); up({ code: t, kind: 'code', file: '', title: d.title || I.title, desc: d.desc || I.desc }) } } catch { toast('붙여넣기를 허용해 주세요 · 아래 칸에 직접 붙여 넣어도 돼요', 'err') } }
  const host = okUrl(d.url) ? (() => { try { return new URL(d.url).hostname } catch { return '' } })() : ''
  const OPTS: [Src, string, string, string][] = [['file', 'HTML 파일', '끌어다 놓기 · 고르기', 'file'], ['paste', '코드', '붙여넣기 · 직접 쓰기', 'code'], ['link', '사이트', '이미 있는 주소', 'globe']]
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {OPTS.map(([k, t, s, ic]) => (
          <button key={k} type="button" onClick={() => { setSrc(k); up({ kind: k === 'link' ? 'link' : 'code' }); vib(5) }} className={cx('press relative flex flex-col items-start gap-1.5 overflow-hidden rounded-card p-3 text-left transition-shadow', src === k ? 'card rim-acc' : 'card')}>
            <span className={cx('grid size-10 place-items-center rounded-btn transition-colors duration-300', src === k ? 'btn-acc text-white' : 'bg-fill text-tx2')}><Ic n={ic} s={20} /></span>
            <b className="text-[14.5px] font-extrabold text-tx">{t}</b><small className="-mt-1 text-[11px] leading-tight text-tx2">{s}</small>
            {src === k && <Ic n="check" s={15} w={3} className="ed-pop absolute right-2.5 top-2.5 text-acctx" />}
          </button>
        ))}
      </div>
      {src !== 'link' && d.code == null && old ? (
        <Card t="지금 올라가 있는 코드" sub={'v' + (old.ver || 1) + ' · ' + (bytes(old.size) || '크기 모름') + ' · 그대로 두면 코드는 안 바뀌어요'}>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onPreview} className="btn md btn-fill"><Ic n="play" s={15} fill />미리 실행</button>
            <button type="button" onClick={async () => { const c = await act.code(old.id); up({ code: c || '' }); setSrc('paste') }} className="btn md btn-soft"><Ic n="code" s={15} />코드 바꾸기</button>
          </div>
        </Card>
      ) : src === 'file' ? (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={async () => { const [f] = await pickFile('.html,.htm,text/html'); load(f) }}
            onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); load(e.dataTransfer.files && e.dataTransfer.files[0]) }}
            className={cx('press-soft card relative flex flex-col items-center gap-2 rounded-hero border-2 border-dashed border-line px-5 py-8 text-center transition-colors', over && 'drop-on')}>
            <span className="grid size-14 place-items-center rounded-card bg-accsoft text-acctx">{busy ? <Ic n="refresh" s={26} className="spin" /> : <Ic n="upload" s={26} />}</span>
            <b className="text-[16px] font-extrabold text-tx">{d.file ? '다른 파일 고르기' : 'HTML 파일 고르기'}</b>
            <small className="text-[12.5px] leading-relaxed text-tx2">스타일 · 스크립트가 다 들어 있는 한 파일 (최대 15MB)<br />컴퓨터에서는 여기로 끌어다 놓아도 돼요</small>
          </button>
          {d.code && info && <FileCard name={d.file || '붙여 넣은 코드'} size={size} pct={pct} info={info} onPreview={onPreview} onCode={() => setShowCode(s => !s)} />}
          {showCode && d.code != null && <textarea value={d.code} onChange={e => up({ code: e.target.value })} spellCheck={false} className={FIELD + ' h-56 resize-y p-3.5 font-mono text-[12px] leading-[1.55]'} />}
        </div>
      ) : src === 'paste' ? (
        <Card t="코드" sub="HTML 한 파일(스타일 · 스크립트 포함)을 넣어요. 저장 기록은 기기마다 따로 돼요."
          right={<span className="flex gap-1.5"><button type="button" aria-label="붙여넣기" onClick={paste} className="ibtn sm bg-fill text-tx"><Ic n="paste" s={16} /></button><button type="button" aria-label="예시 코드" onClick={() => up({ code: SAMPLE, title: d.title || '10초 탭 챌린지', file: '' })} className="ibtn sm bg-fill text-tx"><Ic n="sparkle" s={16} /></button></span>}>
          <textarea value={d.code || ''} onChange={e => up({ code: e.target.value })} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder={'<!doctype html>\n<html> … </html>'} className={FIELD + ' h-56 resize-y p-3.5 font-mono text-[12px] leading-[1.55]'} />
          {d.code && info && <div className="mt-3"><FileCard name="붙여 넣은 코드" size={size} pct={pct} info={info} onPreview={onPreview} /></div>}
        </Card>
      ) : (
        <Card t="사이트 주소" sub="https:// 로 시작하는 주소. 앱 안에서 열리고, 안에 띄우는 걸 막은 사이트는 바로 가기 버튼이 나와요.">
          <div className="relative">
            <input value={d.url} onChange={e => up({ url: e.target.value.trim() })} inputMode="url" autoCapitalize="off" placeholder="https://" className={FIELD + ' h-12 pr-11 text-[15.5px]'} />
            {d.url && <span className={cx('ed-pop absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-[8px]', okUrl(d.url) ? 'bg-ok/20 text-ok' : 'bg-bad/20 text-bad')}><Ic n={okUrl(d.url) ? 'check' : 'x'} s={14} w={3} /></span>}
          </div>
          {d.url && !/^https:/i.test(d.url) && <p className="mt-2 text-[12.5px] font-semibold text-warn">http:// 주소는 앱 안에서 막혀요. https:// 주소를 써 주세요.</p>}
          {host && <div className="swap-in mt-3 flex items-center gap-3 rounded-btn bg-fill p-3">
            <img src={'https://www.google.com/s2/favicons?sz=64&domain=' + host} alt="" className="size-9 rounded-[10px] bg-white/80 p-1" onError={e => { (e.target as HTMLImageElement).style.visibility = 'hidden' }} />
            <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] text-tx">{host}</b><small className="block truncate text-[12px] text-tx2">{d.url}</small></span>
          </div>}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" disabled={!okUrl(d.url)} onClick={() => window.open(d.url, '_blank', 'noopener')} className="btn md btn-fill"><Ic n="external" s={15} />새 창</button>
            <button type="button" disabled={!okUrl(d.url)} onClick={onPreview} className="btn md btn-soft"><Ic n="play" s={15} fill />앱 안에서</button>
          </div>
        </Card>
      )}
    </div>
  )
}
function FileCard({ name, size, pct, info, onPreview, onCode }: { name: string; size: number; pct: number; info: ReturnType<typeof inspect>; onPreview: () => void; onCode?: () => void }) {
  const rows: [boolean, string][] = [[info.html, info.html ? 'HTML 구조가 있어요' : 'HTML 구조(<html>)가 안 보여요'], [true, '스크립트 ' + info.scripts + '개' + (info.cdn ? ' · 인터넷 파일 ' + info.cdn + '개' : '')], [!info.rel.length, info.rel.length ? '따로 있는 파일을 불러와요: ' + info.rel.join(', ') + ' → 한 파일 안에 넣어야 열려요' : '따로 있는 파일 없이 한 파일로 돌아가요']]
  return (
    <div className="card swap-in rounded-card p-3.5">
      <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-btn bg-accsoft text-acctx"><Ic n="file" s={22} /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-bold text-tx">{name}</b><small className="text-[12px] tabular-nums text-tx2">{info.lines}줄 · {bytes(size) || '0KB'}{info.title ? ' · "' + info.title + '"' : ''}</small></span></div>
      <span className="mt-3 block h-1.5 overflow-hidden rounded-[3px] bg-fill"><span className="block h-full rounded-[3px] transition-[width] duration-500" style={{ width: Math.max(pct, size ? 2 : 0) + '%', background: pct > 90 ? '#FB7185' : 'linear-gradient(90deg, var(--c-acc), var(--c-cy))' }} /></span>
      <small className="mt-1 block text-right text-[11px] font-bold text-tx3">{bytes(size)} / 15MB</small>
      <div className="mt-1 flex flex-col gap-1.5">{rows.map(([ok, t], i) => <p key={i} className="flex items-start gap-2 text-[12.5px] leading-snug text-tx2"><Ic n={ok ? 'check' : 'info'} s={14} w={2.4} className={cx('mt-px shrink-0', ok ? 'text-ok' : 'text-warn')} />{t}</p>)}</div>
      <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={onPreview} className="btn md btn-soft"><Ic n="play" s={15} fill />미리 실행</button>{onCode ? <button type="button" onClick={onCode} className="btn md btn-fill"><Ic n="code" s={15} />코드 보기</button> : <span />}</div>
    </div>
  )
}

/* ── ② 꾸미기 ── */
const shrink = (f: File, max: number, q = 0.82) => new Promise<string>((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', q)) }; img.onerror = rej; img.src = URL.createObjectURL(f) })
function StepLook({ d, up }: { d: Draft; up: (p: Partial<Draft>) => void }) {
  const [sug, setSug] = useState<[string, string][]>([])
  const setCover = (p: Partial<Draft['cover']>) => up({ cover: { ...d.cover, ...p } })
  // 사진에서 대표 색 두 개를 뽑아 표지 색으로 먼저 제안해요 (아직 기본 색이면 바로 입혀요)
  const suggest = async (url: string) => { const L = await pickColors(url).catch(() => []); if (!L.length) return; setSug(L); const isDef = d.cover.c[0] === PAL[0][0] && d.cover.c[1] === PAL[0][1]; if (isDef) setCover({ c: L[0] }) }
  const iconPhoto = async () => { const [f] = await pickFile('image/*'); if (!f) return; const r = await editPhoto(f, { aspect: 1, max: 256, title: '아이콘 사진', text: false }); if (r) { setCover({ img: r.url }); suggest(r.url) } }
  const addShots = async () => { const F = (await pickFile('image/*', true)).slice(0, 6 - d.shots.length); if (!F.length) return; if (F.length === 1) { const r = await editPhoto(F[0], { max: 720, title: '스크린샷' }); if (r && r.url.length < 260000) { up({ shots: [...d.shots, r.url].slice(0, 6) }); if (!d.cover.img) suggest(r.url) } return } const L = await Promise.all(F.map(f => shrink(f, 720, 0.72).catch(() => ''))); const ok = L.filter(x => x && x.length < 260000); up({ shots: [...d.shots, ...ok].slice(0, 6) }); if (ok[0] && !d.cover.img) suggest(ok[0]) }
  const keys = [...(d.cover.e && !GLY_KEYS.includes(d.cover.e) ? [d.cover.e] : []), ...GLY_KEYS]
  return (
    <div className="flex flex-col gap-4">
      <Card t="아이콘 그림" sub="직접 그린 그림 중에서 골라요 · 사진도 돼요">
        <div className="grid grid-cols-7 gap-1.5">{keys.map((e, i) => (
          <button key={e} type="button" aria-label={'그림 ' + (i + 1)} onClick={() => { setCover({ e, img: null }); vib(4) }} className={cx('press gly-cell grid aspect-square place-items-center rounded-ctl text-[22px] transition-colors duration-200', d.cover.e === e && !d.cover.img ? 'bg-acc text-white' : 'bg-fill text-tx')} style={{ ['--d' as string]: Math.min(i, 30) * 12 + 'ms' }}><Gly e={e} /></button>))}</div>
        <div className="mt-3 flex gap-2">
          <Btn v="fill" size="md" className="flex-1" icon={<Ic n="camera" s={16} />} onClick={iconPhoto}>사진으로 아이콘 (편집)</Btn>
          {d.cover.img && <Btn v="fill" size="md" className="!text-bad" icon={<Ic n="x" s={15} />} onClick={() => setCover({ img: null })}>빼기</Btn>}
        </div>
      </Card>
      {sug.length > 0 && <div className="swap-in card flex items-center gap-3 rounded-card p-3.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accsoft text-acctx"><Ic n="palette" s={18} /></span>
        <span className="min-w-0 flex-1"><b className="block text-[14px] font-extrabold text-tx">사진에서 뽑은 색</b><small className="text-[12px] text-tx2">눌러서 표지 색으로 써요</small></span>
        {sug.map((c, i) => { const on = c[0] === d.cover.c[0] && c[1] === d.cover.c[1]; return <button key={i} type="button" aria-label={'뽑은 색 ' + (i + 1)} onClick={() => { setCover({ c }); vib(5) }} className={cx('press ed-pop relative size-11 overflow-hidden rounded-[12px]', on && 'ring-2 ring-tx ring-offset-2 ring-offset-bg')} style={{ background: c[1], animationDelay: i * 60 + 'ms' }}><span className="absolute -left-1/4 -top-1/2 h-[110%] w-[120%] rounded-[40%]" style={{ background: c[0] }} /></button> })}
      </div>}
      <Card t="색" sub="위는 밝은 빛, 아래는 바탕이에요">
        <div className="grid grid-cols-5 gap-2">{PAL.map(c => { const on = c[0] === d.cover.c[0] && c[1] === d.cover.c[1]; return (
          <button key={c.join()} type="button" aria-label={'색 ' + c.join(' ')} onClick={() => setCover({ c })} className={cx('press relative aspect-square overflow-hidden rounded-btn', on && 'ring-2 ring-tx ring-offset-2 ring-offset-bg')} style={{ background: c[1] }}>
            <span className="absolute -left-1/4 -top-1/2 h-[110%] w-[120%] rounded-[40%]" style={{ background: c[0] }} />{on && <Ic n="check" s={16} w={3} className="ed-pop absolute inset-0 m-auto text-white drop-shadow" />}
          </button>) })}</div>
        <div className="mt-3 flex items-center gap-4 text-[13px] font-semibold text-tx2">{([0, 1] as const).map(i => <label key={i} className="flex items-center gap-2">{i ? '바탕' : '빛'}<input type="color" value={d.cover.c[i]} onChange={e => { const c = [...d.cover.c] as [string, string]; c[i] = e.target.value; setCover({ c }) }} className="h-8 w-10 cursor-pointer rounded-ctl border-0 bg-transparent p-0" /></label>)}</div>
      </Card>
      <Card t="스크린샷" sub="최대 6장 · 하나씩 고르면 편집기로 다듬을 수 있어요" right={<span className="text-[12px] font-bold text-tx2">{d.shots.length}/6</span>}>
        <div className="no-bar -mx-1 flex gap-2 overflow-x-auto px-1">
          {d.shots.map((s, i) => (
            <span key={i} className="rise relative h-36 w-[84px] shrink-0 overflow-hidden rounded-btn ring-1 ring-line"><Img src={s} alt={'스크린샷 ' + (i + 1)} className="size-full object-cover" />
              <button type="button" aria-label="빼기" onClick={() => up({ shots: d.shots.filter((_, j) => j !== i) })} className="press absolute right-1 top-1 grid size-6 place-items-center rounded-[8px] bg-black/60 text-white"><Ic n="x" s={13} /></button></span>))}
          {d.shots.length < 6 && <button type="button" onClick={addShots} className="press grid h-36 w-[84px] shrink-0 place-items-center rounded-btn border border-dashed border-line text-tx2"><Ic n="plus" s={22} /></button>}
        </div>
      </Card>
    </div>
  )
}

/* ── ③ 소개 ── */
function StepInfo({ d, up, old }: { d: Draft; up: (p: Partial<Draft>) => void; old?: Work }) {
  const [tag, setTag] = useState('')
  const addTag = () => { const t = tag.replace(/^#/, '').trim().slice(0, 12); if (t && !d.tags.includes(t) && d.tags.length < 6) up({ tags: [...d.tags, t] }); setTag('') }
  return (
    <div className="flex flex-col gap-4">
      <Card t="이름"><div className="relative"><input value={d.title} onChange={e => up({ title: e.target.value.slice(0, 40) })} placeholder="예: 에임 연습장" className={FIELD + ' h-12 pr-14 text-[17px] font-bold'} /><small className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold tabular-nums text-tx3">{d.title.length}/40</small></div></Card>
      <Card t="소개" sub="첫 줄은 목록에 한 줄 소개로 나와요"><textarea value={d.desc} onChange={e => up({ desc: e.target.value.slice(0, 2000) })} rows={5} placeholder={'반응 속도와 트래킹을 연습해요.\n\n· 30초 모드\n· 최고 기록 저장'} className={FIELD + ' resize-none p-3.5 text-[15px] leading-relaxed'} /></Card>
      <Card t="분류"><div className="flex flex-wrap gap-2">{ST_CAT.filter(c => c[0] !== 'all').map(([k, l]) => <Btn key={k} v={d.cat === k ? 'acc' : 'glass'} size="md" onClick={() => { up({ cat: k }); vib(4) }} className={d.cat === k ? '' : '!text-tx'}>{l}</Btn>)}</div></Card>
      <Card t="태그" sub="최대 6개 · STORE 분류 칩과 검색에 쓰여요">
        <div className="flex flex-wrap gap-1.5">{d.tags.map(t => <button key={t} type="button" onClick={() => up({ tags: d.tags.filter(x => x !== t) })} className="ed-pop press flex h-8 items-center gap-1 rounded-ctl bg-accsoft px-2.5 text-[13px] font-bold text-acctx">#{t}<Ic n="x" s={12} /></button>)}</div>
        {d.tags.length < 6 && <form onSubmit={e => { e.preventDefault(); addTag() }} className="mt-2 flex gap-2"><input value={tag} onChange={e => setTag(e.target.value)} placeholder="#레이싱" enterKeyHint="done" className={FIELD + ' h-11 text-[15px]'} /><button type="submit" className="btn md btn-fill">추가</button></form>}
      </Card>
      <Card t="가격" sub="THRE3RIC COIN · THRE3RIC 작품 어디서나 쓰는 코인이에요">
        <Seg value={d.price ? 'paid' : 'free'} onChange={(v: string) => { up({ price: v === 'free' ? 0 : d.price || 10 }); vib(5) }} options={[{ value: 'free', label: <><Ic n="gift" s={15} />무료</> }, { value: 'paid', label: <><Coin size={15} />유료 앱</> }]} />
        {d.price > 0 && <div className="swap-in mt-3">
          <div className="grid grid-cols-5 gap-1.5">{PRICES.filter(Boolean).map(p => <button key={p} type="button" onClick={() => { up({ price: p }); vib(4) }} className={cx('press flex h-[52px] flex-col items-center justify-center rounded-[13px] ring-1 transition-colors duration-200', d.price === p ? 'bg-accsoft text-acctx ring-acc' : 'bg-fill text-tx ring-line')}><b className="flex items-center gap-1 text-[15px] font-black"><Coin size={13} />{p}</b><small className="text-[10px] font-bold opacity-60">약 {(p * 10).toLocaleString()}원</small></button>)}</div>
          <label className="mt-2.5 flex items-center gap-2 rounded-[13px] bg-fill px-3 ring-1 ring-line focus-within:ring-acc"><span className="text-[12.5px] font-bold text-tx2">직접 적기</span><input type="number" inputMode="numeric" min={1} max={500} value={d.price || ''} onChange={e => up({ price: Math.max(0, Math.min(500, Math.round(+e.target.value || 0))) })} className="h-11 min-w-0 flex-1 bg-transparent text-right text-[16px] font-black tabular-nums text-tx outline-none" /><span className="text-[12.5px] font-bold text-tx3">COIN</span></label>
          <div className="mt-3 flex items-center gap-3 rounded-[14px] bg-fill px-3 py-2.5"><span className="text-[12px] font-bold text-tx2">STORE에서</span><span className="flex-1" /><span className="btn-acc flex h-8 items-center gap-1 rounded-ctl px-3.5 text-[13.5px] font-extrabold text-white"><Coin size={13} />{d.price}</span><Ic n="arrowR" s={14} className="text-tx3" /><span className="flex h-8 items-center rounded-ctl bg-accsoft px-3.5 text-[13.5px] font-extrabold text-acctx">열기</span></div>
          <p className="mt-2 text-[12px] leading-relaxed text-tx3">크루가 밀어서 결제하면 바로 열려요. 판매 기록은 [분석]에 모여요. 나와 스튜디오 멤버는 무료로 열려요.</p>
        </div>}
        <details className="ed-more mt-3 rounded-[14px] bg-fill px-3.5 py-2.5"><summary className="cursor-pointer text-[13px] font-bold text-tx2">게임 안에서 아이템 팔기 (THRE3RIC SDK)</summary>
          <pre className="mt-2 overflow-x-auto rounded-[10px] bg-bg/60 p-2.5 text-[11.5px] leading-relaxed text-tx2">{'<script src="' + APP_URL + 't3.js"></script>\nconst r = await T3.pay(5, \'부스터 x3\')\nif (r.ok) giveBooster()\nawait T3.reward(10, \'3분 기록 달성\') // TRICK 포인트'}</pre>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-tx3">E3 안에서는 결제 창이 뜨고, E3 밖에서는 작은 결제 창이 열려요. 크루가 밀어야만 결제돼요.</p>
        </details>
      </Card>
      <Card t="오리지널" sub="기획부터 공개까지 공들여 만든 작품에 붙여요 · 운영진 심사 뒤에 띠가 붙어요" right={old && old.orig ? <OgChip w={old} /> : undefined}>
        {old && old.orig && old.ogSt === 'no' && old.ogWhy && <p className="mb-3 rounded-[12px] bg-[#FF8A9A]/12 px-3 py-2 text-[12.5px] leading-relaxed text-[#FF8A9A]"><b>반려 사유</b> · {old.ogWhy}<br /><span className="text-tx2">제작 이야기를 보완해서 저장하면 다시 심사해요.</span></p>}
        <Switch label="오리지널로 신청해요 · 승인되면 아이콘에 금빛 띠가 붙어요" checked={!!d.orig} onChange={v => { up({ orig: v, og: d.og || { since: '', note: '' } }); if (v) vib([6, 24, 8]) }} />
        {d.orig && <div className="swap-in mt-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-3"><span className="relative grid place-items-center"><AppIcon w={{ cover: d.cover, orig: true, ogSt: 'ok' } as Work} size={56} /></span><p className="text-[12.5px] leading-relaxed text-tx2">승인되면 STORE에서 이렇게 보여요. 앱 화면에는 '제작 이야기' 카드가 나와요. 기획 시작과 이야기를 자세히 쓸수록 심사가 빨라요.</p></div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-tx2">기획 시작<input type="month" value={(d.og && d.og.since) || ''} onChange={e => up({ og: { ...(d.og || {}), since: e.target.value } })} className={FIELD + ' h-10 !w-40 px-3 text-[14.5px]'} /></label>
          <textarea value={(d.og && d.og.note) || ''} onChange={e => up({ og: { ...(d.og || {}), note: e.target.value.slice(0, 400) } })} rows={3} placeholder="어떻게 시작했고, 무엇을 공들였나요? (제작 이야기)" className={FIELD + ' resize-none p-3.5 text-[14.5px] leading-relaxed'} />
        </div>}
      </Card>
      <Card t="리믹스 허용"><Switch label="다른 크루가 이 작품을 바탕으로 새로 만들 수 있어요" checked={d.remix} onChange={v => up({ remix: v })} /></Card>
    </div>
  )
}

/* ── 다 올렸어요 ── */
function Done({ id, edit, title }: { id: string; edit: boolean; title: string }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const w = works.find(x => x.id === id)
  return (
    <div className="grid h-full place-items-center overflow-y-auto px-6 py-[calc(var(--sat)+40px)]">
      <div className="flex w-full max-w-[400px] flex-col items-center text-center">
        <span className="ed-done relative"><span className="ed-ring" />{w ? <AppIcon w={w} size={112} /> : <span className="btn-acc grid size-28 place-items-center rounded-[28px] text-white"><Ic n="check" s={50} /></span>}</span>
        <h1 className="rise mt-7 text-[28px] font-black tracking-[-0.03em] text-tx" style={{ '--d': '200ms' } as CSSProperties}>{edit ? '업데이트했어요' : '공개했어요!'}</h1>
        <p className="rise mt-2 text-[15px] leading-relaxed text-tx2" style={{ '--d': '280ms' } as CSSProperties}>"{title}"이(가) E3 STORE에 {edit ? '새 모습으로 바뀌었어요' : '올라갔어요'}.<br />크루가 바로 열 수 있어요.</p>
        <div className="rise mt-7 flex w-full flex-col gap-2.5" style={{ '--d': '360ms' } as CSSProperties}>
          {w && <button type="button" onClick={() => { nav.pop(); setTimeout(() => nav.openApp(w), 350) }} className="btn btn-acc"><Ic n="bag" s={17} />STORE에서 보기</button>}
          <Btn v="navy" className="w-full" icon={<Ic n="camera" s={17} />} onClick={() => { nav.pop(); setTimeout(() => nav.push({ k: 'news' }), 350) }}>소식으로 알리기</Btn>
          <Btn v="navy" className="w-full" icon={<Ic n="road" s={17} />} onClick={() => { nav.pop(); nav.setSTab('road') }}>다음 계획을 로드맵에</Btn>
          <button type="button" onClick={() => nav.pop()} className="btn btn-fill">닫기</button>
        </div>
      </div>
    </div>
  )
}

/** 사진의 대표 색: 작게 줄여서 색 묶음으로 세고, 가장 또렷한 색(빛) + 그 색으로 만든 어두운 바탕 두 쌍을 골라요 */
function pickColors(url: string): Promise<[string, string][]> {
  return new Promise((res, rej) => {
    const img = new Image(); img.crossOrigin = 'anonymous'
    img.onload = () => {
      const N = 40, c = document.createElement('canvas'); c.width = N; c.height = N
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return rej()
      g.drawImage(img, 0, 0, N, N); const D = g.getImageData(0, 0, N, N).data
      const B = new Map<number, { n: number; r: number; g: number; b: number }>()
      for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 128) continue; const k = (D[i] >> 4) << 8 | (D[i + 1] >> 4) << 4 | (D[i + 2] >> 4); const o = B.get(k) || { n: 0, r: 0, g: 0, b: 0 }; o.n++; o.r += D[i]; o.g += D[i + 1]; o.b += D[i + 2]; B.set(k, o) }
      const L = [...B.values()].map(o => { const r = o.r / o.n, gg = o.g / o.n, b = o.b / o.n; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); const sat = mx ? (mx - mn) / mx : 0, v = mx / 255; return { r, g: gg, b, n: o.n, sat, v, score: o.n * (0.25 + sat) * (v > 0.25 ? 1 : 0.2) } }).sort((a, b) => b.score - a.score)
      if (!L.length) return res([])
      const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase()
      const lift = (o: any) => { const k = o.v < 0.55 ? 0.55 / Math.max(0.05, o.v) : 1; return hex(o.r * k, o.g * k, o.b * k) }
      const dark = (o: any) => { const k = 0.22 / Math.max(0.05, o.v); return hex(o.r * k + 4, o.g * k + 6, o.b * k + 14) }
      const far = (a: any, b: any) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > 90
      const a = L[0], b = L.find(x => far(x, a)) || L[1] || a
      const byCount = [...L].sort((x, y) => y.n - x.n)[0]
      res([[lift(a), dark(byCount === a ? b : byCount)], [lift(b), dark(a)]])
    }
    img.onerror = rej; img.src = url
  })
}
