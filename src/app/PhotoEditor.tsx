// 사진 편집기 — 프로필 사진 · 소식 사진 · 채팅 사진 · 스튜디오 로고에 같이 써요
//  자르기(비율 · 돌리기 · 뒤집기 · 손가락으로 옮기고 두 손가락으로 키우기) · 필터 8가지 · 조정(밝기 · 대비 · 채도 · 온도 · 바램 · 비네트) · 글자 얹기
//  미리 보기와 저장 결과가 똑같도록 같은 픽셀 계산을 써요. 저장은 JPEG (크기를 알아서 줄여요)
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '@/lib/store'
import { Ic } from './icons'
import { cx, vib } from './kit'

export type PhotoOpts = { aspect?: number | null; round?: boolean; max?: number; title?: string; text?: boolean }
export type PhotoOut = { url: string; w: number; h: number }
type Adj = { b: number; c: number; s: number; t: number; f: number; v: number }
type Txt = { t: string; x: number; y: number; size: number; color: string; bg: boolean }
const ZERO: Adj = { b: 0, c: 0, s: 0, t: 0, f: 0, v: 0 }
const PRESETS: [string, Partial<Adj>][] = [['원본', {}], ['선명', { c: 20, s: 25, b: 3 }], ['따뜻', { t: 35, s: 10, b: 4 }], ['차갑게', { t: -35, c: 8 }], ['흑백', { s: -100, c: 18 }], ['빈티지', { f: 40, t: 22, s: -25, c: -10, v: 35 }], ['네온', { s: 60, c: 28, t: -15, v: 20 }], ['영화', { c: 22, s: -15, t: -10, f: 15, v: 45 }]]
const ADJ: [keyof Adj, string, string][] = [['b', '밝기', 'sun'], ['c', '대비', 'adjust'], ['s', '채도', 'palette'], ['t', '온도', 'flame'], ['f', '바램', 'layers'], ['v', '비네트', 'dot']]
const ASPECTS: [string, number | null][] = [['원본', null], ['1:1', 1], ['4:5', 0.8], ['4:3', 4 / 3], ['16:9', 16 / 9]]
const TCOL = ['#FFFFFF', '#0A0A0A', '#FFD36B', '#FF5C8A', '#5BAFF9', '#34D399']

/** 픽셀 계산 (미리 보기 · 저장 둘 다) */
function fx(img: ImageData, a: Adj) {
  const d = img.data, W = img.width, H = img.height
  const bm = 1 + a.b / 100 * 0.55, cf = 1 + a.c / 100 * 0.85, sf = 1 + a.s / 100, tt = a.t * 0.32, fd = a.f / 100, vg = a.v / 100 * 0.75
  const cx0 = W / 2, cy0 = H / 2, md = Math.hypot(cx0, cy0)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4
    let r = d[i] * bm, g = d[i + 1] * bm, b = d[i + 2] * bm
    r = (r - 128) * cf + 128; g = (g - 128) * cf + 128; b = (b - 128) * cf + 128
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
    r = l + (r - l) * sf; g = l + (g - l) * sf; b = l + (b - l) * sf
    r += tt; b -= tt; g += tt * 0.12
    if (fd) { r = r * (1 - fd * 0.35) + 60 * fd; g = g * (1 - fd * 0.35) + 56 * fd; b = b * (1 - fd * 0.35) + 52 * fd }
    if (vg) { const k = Math.hypot(x - cx0, y - cy0) / md; const m = 1 - vg * Math.max(0, Math.min(1, (k - 0.45) / 0.55)) ** 1.6; r *= m; g *= m; b *= m }
    d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b
  }
  return img
}
const isZero = (a: Adj) => !a.b && !a.c && !a.s && !a.t && !a.f && !a.v

/* ── 바깥에서 부르는 길: editPhoto(file, opts) → 결과 또는 null ── */
let opener: ((f: File, o: PhotoOpts, res: (r: PhotoOut | null) => void) => void) | null = null
export function editPhoto(file: File, o: PhotoOpts = {}): Promise<PhotoOut | null> {
  return new Promise(res => { if (!opener) { res(null); return } opener(file, o, res) })
}

export function PhotoHost() {
  const [job, setJob] = useState<{ f: File; o: PhotoOpts; res: (r: PhotoOut | null) => void } | null>(null)
  useEffect(() => { opener = (f, o, res) => setJob({ f, o, res }); return () => { opener = null } }, [])
  if (!job) return null
  return <Editor key={job.f.name + job.f.size + job.f.lastModified} file={job.f} o={job.o} done={r => { job.res(r); setJob(null) }} />
}

function Editor({ file, o, done }: { file: File; o: PhotoOpts; done: (r: PhotoOut | null) => void }) {
  const world = useStore(s => s.world)
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null)   // 돌리기 · 뒤집기까지 적용한 원본
  const [base, setBase] = useState<HTMLImageElement | null>(null)
  const [rot, setRot] = useState(0), [flip, setFlip] = useState(false)
  const [asp, setAsp] = useState<number | null>(o.aspect !== undefined ? o.aspect : null)
  const [adj, setAdj] = useState<Adj>(ZERO), [preset, setPreset] = useState('원본')
  const [tool, setTool] = useState<'crop' | 'filter' | 'adj' | 'text'>('crop')
  const [txt, setTxt] = useState<Txt | null>(null)
  const [view, setView] = useState({ s: 1, x: 0, y: 0 })
  const [out, setOut] = useState(false), [busy, setBusy] = useState(false), [drag, setDrag] = useState(false)
  const area = useRef<HTMLDivElement>(null), pv = useRef<HTMLCanvasElement>(null)
  const [box, setBox] = useState({ w: 300, h: 300 })
  const [thumbs, setThumbs] = useState<Record<string, string>>({})

  // 사진 읽기
  useEffect(() => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => setBase(im); im.onerror = () => done(null); im.src = u; return () => URL.revokeObjectURL(u) }, [])
  // 돌리기 · 뒤집기 → 작업용 원본 (긴 변 2048 이하)
  useEffect(() => {
    if (!base) return
    const k = Math.min(1, 2048 / Math.max(base.naturalWidth, base.naturalHeight))
    const w0 = Math.round(base.naturalWidth * k), h0 = Math.round(base.naturalHeight * k)
    const sw = rot % 180 ? h0 : w0, sh = rot % 180 ? w0 : h0
    const c = document.createElement('canvas'); c.width = sw; c.height = sh
    const x = c.getContext('2d')!; x.translate(sw / 2, sh / 2); x.rotate(rot * Math.PI / 180); if (flip) x.scale(-1, 1); x.drawImage(base, -w0 / 2, -h0 / 2, w0, h0)
    setSrc(c); setView({ s: 1, x: 0, y: 0 })
  }, [base, rot, flip])
  // 자르는 틀 크기
  const ratio = asp || (src ? src.width / src.height : 1)
  useLayoutEffect(() => {
    const f = () => { const a = area.current; if (!a) return; const W = a.clientWidth - 32, H = a.clientHeight - 32; let w = W, h = W / ratio; if (h > H) { h = H; w = H * ratio } setBox({ w: Math.round(w), h: Math.round(h) }) }
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [ratio, src])
  // 미리 보기 (필터 적용) — 너무 자주 안 그리게 한 프레임에 한 번
  useEffect(() => {
    if (!src || !pv.current) return
    const id = requestAnimationFrame(() => {
      const k = Math.min(1, 1000 / Math.max(src.width, src.height)); const c = pv.current!; c.width = Math.round(src.width * k); c.height = Math.round(src.height * k)
      const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(src, 0, 0, c.width, c.height)
      if (!isZero(adj)) x.putImageData(fx(x.getImageData(0, 0, c.width, c.height), adj), 0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [src, adj])
  // 필터 견본
  useEffect(() => {
    if (!src) return
    const s = document.createElement('canvas'); const k = 120 / Math.min(src.width, src.height); s.width = Math.round(src.width * k); s.height = Math.round(src.height * k)
    const L: Record<string, string> = {}
    for (const [n, p] of PRESETS) { const x = s.getContext('2d', { willReadFrequently: true })!; x.drawImage(src, 0, 0, s.width, s.height); const a = { ...ZERO, ...p }; if (!isZero(a)) x.putImageData(fx(x.getImageData(0, 0, s.width, s.height), a), 0, 0); L[n] = s.toDataURL('image/jpeg', .7) }
    setThumbs(L)
  }, [src])

  // 틀 안에서의 사진 크기 · 위치 (틀을 항상 덮어요)
  const fit = src ? Math.max(box.w / src.width, box.h / src.height) : 1
  const dw = src ? src.width * fit * view.s : 0, dh = src ? src.height * fit * view.s : 0
  const clamp = (v: typeof view) => { const w = src!.width * fit * v.s, h = src!.height * fit * v.s; const mx = Math.max(0, (w - box.w) / 2), my = Math.max(0, (h - box.h) / 2); return { s: v.s, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) } }
  const pts = useRef(new Map<number, { x: number; y: number }>()), g0 = useRef<{ v: typeof view; d: number; mx: number; my: number } | null>(null)
  const down = (e: React.PointerEvent) => { if (!src) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const P = [...pts.current.values()]; g0.current = { v: view, d: P.length > 1 ? Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) : 0, mx: P.reduce((a, p) => a + p.x, 0) / P.length, my: P.reduce((a, p) => a + p.y, 0) / P.length }; setDrag(true) }
  const move = (e: React.PointerEvent) => {
    if (!pts.current.has(e.pointerId) || !g0.current) return
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const P = [...pts.current.values()], g = g0.current
    const mx = P.reduce((a, p) => a + p.x, 0) / P.length, my = P.reduce((a, p) => a + p.y, 0) / P.length
    const s = P.length > 1 && g.d ? Math.max(1, Math.min(5, g.v.s * Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) / g.d)) : g.v.s
    setView(clamp({ s, x: g.v.x + (mx - g.mx), y: g.v.y + (my - g.my) }))
  }
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); const P = [...pts.current.values()]; if (P.length) g0.current = { v: view, d: P.length > 1 ? Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) : 0, mx: P[0].x, my: P[0].y }; else { g0.current = null; setDrag(false) } }
  const wheel = (e: React.WheelEvent) => { if (!src) return; setView(v => clamp({ ...v, s: Math.max(1, Math.min(5, v.s * (e.deltaY < 0 ? 1.08 : 0.93))) })) }

  // 글자 끌기
  const tdrag = useRef<{ x: number; y: number; t: Txt } | null>(null)
  const close = (r: PhotoOut | null) => { setOut(true); setTimeout(() => done(r), 280) }
  const save = async () => {
    if (!src || busy) return; setBusy(true)
    await new Promise(r => setTimeout(r, 30))
    const sc = fit * view.s
    const cw = box.w / sc, ch = box.h / sc
    const sx = (src.width - cw) / 2 - view.x / sc, sy = (src.height - ch) / 2 - view.y / sc
    const max = o.max || 1280
    const k = Math.min(1, max / Math.max(cw, ch))
    const W = Math.max(1, Math.round(cw * k)), H = Math.max(1, Math.round(ch * k))
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const x = c.getContext('2d', { willReadFrequently: true })!
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'
    x.drawImage(src, sx, sy, cw, ch, 0, 0, W, H)
    if (!isZero(adj)) x.putImageData(fx(x.getImageData(0, 0, W, H), adj), 0, 0)
    if (txt && txt.t.trim()) {
      const fs = txt.size * W; x.font = `800 ${fs}px "Pretendard Variable", Pretendard, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'
      const lines = txt.t.split('\n'); const lh = fs * 1.2; const tw = Math.max(...lines.map(l => x.measureText(l).width))
      const cx0 = txt.x * W, cy0 = txt.y * H
      if (txt.bg) { const pw = tw + fs * .9, ph = lh * lines.length + fs * .5; x.fillStyle = txt.color === '#FFFFFF' ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)'; const r = Math.min(ph / 2, fs * .6); x.beginPath(); (x as any).roundRect ? (x as any).roundRect(cx0 - pw / 2, cy0 - ph / 2, pw, ph, r) : x.rect(cx0 - pw / 2, cy0 - ph / 2, pw, ph); x.fill() }
      else { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = fs * .25 }
      x.fillStyle = txt.color; lines.forEach((l, i) => x.fillText(l, cx0, cy0 + (i - (lines.length - 1) / 2) * lh)); x.shadowBlur = 0
    }
    let q = 0.86, url = c.toDataURL('image/jpeg', q)
    while (url.length > 700000 && q > 0.45) { q -= 0.1; url = c.toDataURL('image/jpeg', q) }
    vib([8, 30, 12]); setBusy(false); close({ url, w: W, h: H })
  }
  const setA = (k: keyof Adj, v: number) => { setAdj(a => ({ ...a, [k]: v })); setPreset('') }
  const TOOLS: ['crop' | 'filter' | 'adj' | 'text', string, string][] = [['crop', '자르기', 'crop'], ['filter', '필터', 'wand'], ['adj', '조정', 'sliders'], ...(o.text !== false ? [['text', '글자', 'text'] as ['text', string, string]] : [])]
  return createPortal(
    <div data-w={world} className={cx('fixed inset-0 z-[92] flex flex-col bg-[#07080B] text-white', out ? 'pe-out' : 'pe-in')} style={{ ['--c-fill' as string]: 'rgba(255,255,255,.08)', ['--c-tx' as string]: '#fff' }}>
      <header className="flex items-center gap-2 px-3 pb-2 pt-[calc(var(--sat)+10px)]">
        <button type="button" onClick={() => close(null)} className="btn sm bg-white/10 text-white">취소</button>
        <b className="flex-1 text-center text-[16px] font-extrabold">{o.title || '사진 편집'}</b>
        <button type="button" onClick={save} disabled={!src || busy} className="btn sm btn-acc">{busy ? <Ic n="refresh" s={15} className="spin" /> : <Ic n="check" s={16} w={2.6} />}완료</button>
      </header>
      <div ref={area} className="relative grid flex-1 place-items-center overflow-hidden" onWheel={wheel}>
        <div className="relative touch-none overflow-hidden" style={{ width: box.w, height: box.h, borderRadius: o.round ? '50%' : 14, boxShadow: '0 0 0 9999px rgba(7,8,11,.72), 0 0 0 1px rgba(255,255,255,.35)' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {!src && <div className="skel absolute inset-0" />}
          <canvas ref={pv} className="pointer-events-none absolute left-1/2 top-1/2 max-w-none" style={{ width: dw, height: dh, transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px))` }} />
          {drag && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)', backgroundSize: `${box.w / 3}px ${box.h / 3}px`, backgroundPosition: '-1px -1px' }} />}
          {txt && txt.t.trim() && (
            <div className="absolute cursor-move touch-none select-none whitespace-pre text-center font-[800] leading-[1.2]" style={{ left: txt.x * box.w, top: txt.y * box.h, transform: 'translate(-50%,-50%)', fontSize: txt.size * box.w, color: txt.color, padding: txt.bg ? `${txt.size * box.w * .25}px ${txt.size * box.w * .45}px` : 0, borderRadius: txt.size * box.w * .6, background: txt.bg ? (txt.color === '#FFFFFF' ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)') : 'transparent', textShadow: txt.bg ? 'none' : '0 2px 10px rgba(0,0,0,.45)' }}
              onPointerDown={e => { e.stopPropagation(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); tdrag.current = { x: e.clientX, y: e.clientY, t: txt } }}
              onPointerMove={e => { const d = tdrag.current; if (!d) return; e.stopPropagation(); setTxt({ ...d.t, x: Math.max(.05, Math.min(.95, d.t.x + (e.clientX - d.x) / box.w)), y: Math.max(.05, Math.min(.95, d.t.y + (e.clientY - d.y) / box.h)) }) }}
              onPointerUp={() => { tdrag.current = null }}>{txt.t}</div>
          )}
        </div>
        <p className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[11.5px] font-semibold text-white/45">{tool === 'text' ? '글자를 끌어서 옮겨요' : '끌어서 옮기고 두 손가락으로 키워요'}</p>
      </div>
      {/* 도구 판 */}
      <div className="min-h-[148px] px-4 pt-3">
        {tool === 'crop' && <div key="c" className="swap-in">
          {o.aspect === undefined && <div className="no-bar flex gap-2 overflow-x-auto pb-3">{ASPECTS.map(([l, a]) => <button key={l} type="button" onClick={() => { setAsp(a); setView({ s: 1, x: 0, y: 0 }); vib(5) }} className={cx('press h-9 shrink-0 rounded-ctl px-3.5 text-[13.5px] font-bold', asp === a ? 'bg-white text-black' : 'bg-white/10 text-white')}>{l}</button>)}</div>}
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { setRot(r => (r + 90) % 360); vib(6) }} className="btn sm bg-white/10 text-white"><Ic n="rotate" s={16} />돌리기</button>
            <button type="button" onClick={() => { setFlip(f => !f); vib(6) }} className="btn sm bg-white/10 text-white"><Ic n="flip" s={16} />뒤집기</button>
            <label className="flex flex-1 items-center gap-2 pl-2"><Ic n="search" s={15} className="text-white/60" /><input type="range" className="rng" min={1} max={5} step={0.01} value={view.s} onChange={e => src && setView(v => clamp({ ...v, s: +e.target.value }))} style={{ ['--p' as string]: (view.s - 1) / 4 * 100 + '%' }} /></label>
          </div>
        </div>}
        {tool === 'filter' && <div key="f" className="no-bar swap-in flex gap-2.5 overflow-x-auto pb-2">{PRESETS.map(([n, p]) => (
          <button key={n} type="button" onClick={() => { setAdj({ ...ZERO, ...p }); setPreset(n); vib(5) }} className="press flex w-[68px] shrink-0 flex-col items-center gap-1.5">
            <span className={cx('block size-[64px] overflow-hidden rounded-[16px] ring-2 transition-shadow', preset === n ? 'ring-acc' : 'ring-transparent')}>{thumbs[n] ? <img src={thumbs[n]} alt="" className="size-full object-cover" /> : <span className="skel block size-full" />}</span>
            <span className={cx('text-[12px] font-bold', preset === n ? 'text-white' : 'text-white/60')}>{n}</span>
          </button>))}</div>}
        {tool === 'adj' && <div key="a" className="swap-in grid grid-cols-2 gap-x-4 gap-y-1">{ADJ.map(([k, l, ic]) => {
          const min = k === 'f' || k === 'v' ? 0 : -100
          return <label key={k} className="block"><span className="flex items-center justify-between text-[12px] font-bold text-white/70"><span className="flex items-center gap-1"><Ic n={ic} s={13} />{l}</span><b className="tabular-nums text-white">{adj[k]}</b></span>
            <input type="range" className="rng" min={min} max={100} value={adj[k]} onChange={e => setA(k, +e.target.value)} onDoubleClick={() => setA(k, 0)} style={{ ['--p' as string]: (adj[k] - min) / (100 - min) * 100 + '%' }} /></label>
        })}</div>}
        {tool === 'text' && <div key="t" className="swap-in">
          <div className="flex gap-2"><textarea value={txt ? txt.t : ''} rows={1} onChange={e => setTxt(t => ({ ...(t || { x: .5, y: .82, size: .08, color: '#FFFFFF', bg: true }), t: e.target.value.slice(0, 60) }))} placeholder="사진에 얹을 글자" className="h-11 min-w-0 flex-1 resize-none rounded-btn bg-white/10 px-3.5 py-2.5 text-[15px] text-white outline-none placeholder:text-white/40" />
            {txt && <button type="button" onClick={() => setTxt(null)} className="ibtn bg-white/10 text-white" aria-label="글자 빼기"><Ic n="trash" s={17} /></button>}</div>
          <div className="mt-2.5 flex items-center gap-2">
            {TCOL.map(c => <button key={c} type="button" aria-label={'색 ' + c} onClick={() => setTxt(t => t ? { ...t, color: c } : t)} className={cx('size-8 rounded-full ring-2 ring-offset-2 ring-offset-[#07080B] transition-shadow', txt && txt.color === c ? 'ring-white' : 'ring-transparent')} style={{ background: c }} />)}
            <button type="button" onClick={() => setTxt(t => t ? { ...t, bg: !t.bg } : t)} className={cx('btn sm ml-auto', txt && txt.bg ? 'bg-white text-black' : 'bg-white/10 text-white')}>배경</button>
          </div>
          <input type="range" className="rng mt-1" min={0.04} max={0.16} step={0.002} value={txt ? txt.size : .08} onChange={e => setTxt(t => t ? { ...t, size: +e.target.value } : t)} style={{ ['--p' as string]: ((txt ? txt.size : .08) - .04) / .12 * 100 + '%' }} />
        </div>}
      </div>
      <nav className="flex gap-1 px-4 pb-[calc(var(--sab)+12px)] pt-2">{TOOLS.map(([k, l, ic]) => (
        <button key={k} type="button" onClick={() => { setTool(k); vib(5) }} className={cx('press flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-btn text-[11.5px] font-bold transition-colors', tool === k ? 'bg-white/12 text-white' : 'text-white/50')}><Ic n={ic} s={21} />{l}</button>))}</nav>
    </div>, document.body)
}
