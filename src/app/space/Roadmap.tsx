// SPACE 로드맵: 계획 → 진행 중 → 테스트(알파 → 베타 → 출시 후보) → 완료
// 완료를 누르면 카드가 보관함으로 빨려 들어가요. 담당자 · 할 일 목록으로 팀이 나눠 맡아요.
import { useEffect, useState, type CSSProperties } from 'react'
import { act, space, toast, useStore } from '@/lib/store'
import { PHASE, RD_ST, ago, bytes, dueL, nTesters, roadFans, roadOf, roadProg, stColor, type Phase, type Road, type Studio } from '@/lib/core'
import { AppIcon, Avatar, Btn, Empty, FIELD, GCard, Leaving, Range, Seg, Select, SheetHead, Switch, cx, nickOf, pickFile, vib } from '../kit'
import { useNav } from '../nav'
import { Ic } from '../icons'
import { Morph, useMorph, useMorphClose } from '../morph'
import { PhaseSteps, StatusTag } from '../shared/Road'
import Head from '../shared/Head'
import { Count } from './Stats'
import { NoStudio, StudioSwitch, useCur } from './common'

const NEXT: Record<string, [Partial<Road>, string]> = { plan: [{ st: 'doing' }, '시작하기'], doing: [{ st: 'test', ph: 'alpha' }, '알파 테스트로'], alpha: [{ st: 'test', ph: 'beta' }, '베타로'], beta: [{ st: 'test', ph: 'rc' }, '출시 후보로'], rc: [{ st: 'done' }, '완료'] }

export default function Roadmap() {
  const { S } = useCur()
  const [v, setV] = useState<'open' | 'arch'>('open')
  const [ed, setEd] = useState<Partial<Road> | null>(null)
  const [gone, setGone] = useState<Record<string, 1>>({})
  const m = useMorph()
  useEffect(() => { const f = () => { setEd({ st: 'plan', p: 0, pub: true }); setTimeout(() => m.open(), 30) }; window.addEventListener('e3-road-add', f); return () => window.removeEventListener('e3-road-add', f) }, [])
  if (!S) return <><Head title="로드맵" /><NoStudio what="로드맵 만들기" /></>
  const L = roadOf(S)
  const open = L.filter(x => x.st !== 'done'), done = L.filter(x => x.st === 'done').sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))
  const edit = (x: Partial<Road>, el?: HTMLElement | null) => { setEd(x); m.open(el) }
  const advance = async (x: Road) => {
    const key = x.st === 'test' ? (x.ph || 'alpha') : x.st; const n = NEXT[key]; if (!n) return
    vib(n[0].st === 'done' ? [10, 40, 18] : 8)
    if (n[0].st === 'done') { setGone(g => ({ ...g, [x.id]: 1 })); await new Promise(r => setTimeout(r, 480)) }
    await space.rdSave(S.id, { ...x, ...n[0] }, n[0].st !== 'done')
    setGone(g => { const o = { ...g }; delete o[x.id]; return o })
  }
  const groups: [string, string, Road[]][] = [['doing', '진행 중', open.filter(x => x.st === 'doing')], ['test', '테스트', open.filter(x => x.st === 'test').sort((a, b) => ['alpha', 'beta', 'rc'].indexOf(b.ph || 'alpha') - ['alpha', 'beta', 'rc'].indexOf(a.ph || 'alpha'))], ['plan', '계획', open.filter(x => x.st === 'plan')]]
  return (
    <>
      <Head title="로드맵" sub={S.name} right={<StudioSwitch S={S} />} />
      <div className="px-5">
        <GCard className="rise rounded-hero p-5">
          <div className="flex items-end justify-between"><div><small className="text-[12px] font-bold text-tx2">전체 진행률</small><b className="block text-[38px] font-black leading-none tracking-[-0.03em] tabular-nums text-tx"><Count n={roadProg(L)} /><small className="text-[18px]">%</small></b></div>
            <span className="text-right text-[12.5px] font-semibold leading-relaxed text-tx2">진행 {open.length} · 완료 {done.length}<br />기대하는 크루 {L.reduce((n, x) => n + roadFans(x), 0)}</span></div>
          <div className="mt-3 flex h-2.5 gap-[2px] overflow-hidden rounded-[5px] bg-fill">{(['done', 'test', 'doing', 'plan'] as const).map(st => { const n = L.filter(x => x.st === st).length; return n ? <span key={st} className="bar h-full" style={{ width: n / L.length * 100 + '%', background: RD_ST[st].c, opacity: st === 'plan' ? .45 : 1 }} /> : null })}</div>
          <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-bold text-tx2">{(['plan', 'doing', 'test', 'done'] as const).map(st => <span key={st} className="flex items-center gap-1"><i className="size-2 rounded-[3px]" style={{ background: RD_ST[st].c }} />{RD_ST[st].l} {L.filter(x => x.st === st).length}</span>)}</div>
        </GCard>
        <Btn v="acc" mref={m.ref} wrap="mt-3 w-full" className="w-full" icon={<Ic n="plus" s={18} w={2.4} />} onClick={() => edit({ st: 'plan', p: 0, pub: true })}>계획 추가</Btn>
        <Seg className="mt-5" value={v} onChange={setV} options={[{ value: 'open', label: <><Ic n="road" s={15} />진행</>, n: open.length }, { value: 'arch', label: <><Ic n="archive" s={15} />보관함</>, n: done.length }]} />
      </div>
      {v === 'open' ? (
        <div key="o" className="swap-in">
          {groups.map(([st, l, G]) => G.length > 0 && (
            <section key={st} className="mt-7 px-5">
              <h2 className="mb-2.5 flex items-center gap-2 text-[17px] font-extrabold text-tx"><i className="size-2.5 rounded-[3px]" style={{ background: RD_ST[st].c }} />{l}<small className="text-[13px] font-bold text-tx3">{G.length}</small></h2>
              <div className="flex flex-col gap-2.5">{G.map((x, i) => <Leaving key={x.id} gone={!!gone[x.id]} arch><Card S={S} x={x} i={i} onEdit={el => edit(x, el)} onNext={() => advance(x)} /></Leaving>)}</div>
            </section>
          ))}
          {!open.length && <Empty icon="map" t="진행 중인 계획이 없어요" sub="다음에 만들 것을 적어 두면 크루가 '기대돼요'를 눌러요." />}
        </div>
      ) : (
        <div key="a" className="swap-in mt-5 flex flex-col gap-2.5 px-5">
          {done.map((x, i) => (
            <div key={x.id} className="card rise flex items-center gap-3 rounded-card p-3.5" style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
              <span className="grid size-10 shrink-0 place-items-center rounded-btn bg-ok/15 text-ok"><Ic n="check" s={20} w={2.6} /></span>
              <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-bold text-tx">{x.t}</b><small className="text-[12px] text-tx2">{x.doneAt ? new Date(x.doneAt).toLocaleDateString('ko-KR') + ' 완료' : '완료'} · 좋아요 {roadFans(x)}</small></span>
              <button type="button" onClick={e => edit(x, e.currentTarget)} className="btn sm btn-fill">열기</button>
            </div>
          ))}
          {!done.length && <Empty icon="archive" mood="sleepy" t="보관함이 비어 있어요" sub="완료한 계획이 여기 차곡차곡 쌓여요." />}
        </div>
      )}
      <Morph m={m} place="sheet" width={480} label="계획">{ed && <Edit key={ed.id || "new"} S={S} x0={ed} />}</Morph>
    </>
  )
}

function Card({ S, x, i, onEdit, onNext }: { S: Studio; x: Road; i: number; onEdit: (el: HTMLElement) => void; onNext: () => void }) {
  const works = useStore(s => s.works)
  const W = x.w ? works.find(w => w.id === x.w) : undefined
  const ck = x.ck || []
  const key = x.st === 'test' ? (x.ph || 'alpha') : x.st
  const nx = NEXT[key]
  return (
    <div className="card rise rounded-card p-3.5" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
      <button type="button" onClick={e => onEdit(e.currentTarget.parentElement as HTMLElement)} className="press-soft block w-full text-left">
        <span className="flex items-center gap-2 text-[12px] font-semibold text-tx2"><StatusTag x={x} /><Ic n="calendar" s={12} />{dueL(x.due)}{x.pub === false && <span className="flex items-center gap-1 rounded-tag bg-fill px-1.5 py-0.5 text-[10.5px] font-black text-tx2"><Ic n="eyeOff" s={11} />비공개</span>}<span className="ml-auto flex items-center gap-1"><Ic n="heart" s={12} />{roadFans(x)}</span></span>
        <b className="mt-1.5 block text-[16px] font-extrabold leading-snug text-tx">{x.t}</b>
        {x.d && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-tx2">{x.d}</p>}
        {x.st === 'test' && <div className="mt-2.5"><PhaseSteps ph={x.ph} /></div>}
        <span className="mt-2.5 flex items-center gap-2.5"><span className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-fill"><span className="bar block h-full rounded-[3px]" style={{ width: (+(x.p || 0)) + '%', background: stColor(x) }} /></span><small className="w-9 text-right text-[11.5px] font-bold tabular-nums text-tx2">{+(x.p || 0)}%</small></span>
        {ck.length > 0 && <span className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-tx2"><Ic n="check" s={13} w={2.4} className="text-ok" />할 일 {ck.filter(c => c.ok).length}/{ck.length}{ck.find(c => !c.ok) && <span className="truncate text-tx3">· 다음: {ck.find(c => !c.ok)!.t}</span>}</span>}
        {W && <span className="mt-2.5 flex items-center gap-2 rounded-btn bg-fill p-2"><AppIcon w={W} size={24} /><b className="truncate text-[13px] text-tx">{W.title}</b></span>}
      </button>
      <div className="mt-3 flex items-center gap-2">
        <span className="flex -space-x-1.5">{(x.who || []).slice(0, 4).map(u => <Avatar key={u} uid={u} size={26} ring />)}</span>
        {x.from && <span className="flex items-center gap-1 rounded-tag bg-accsoft px-1.5 py-0.5 text-[11px] font-bold text-acctx"><Ic n="idea" s={12} />팀 아이디어</span>}
        <span className="flex-1" />
        {x.st === 'test' && x.rec && <span className="flex items-center gap-1 rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: stColor(x), background: stColor(x) + '22' }}><Ic n="flask" s={12} />테스터 {nTesters(x)}{x.cap ? '/' + x.cap : ''} · 모집 중</span>}
        {nx && <button type="button" onClick={onNext} className={cx('btn sm', nx[0].st === 'done' ? 'bg-ok/15 text-ok' : 'btn-soft')}>{nx[0].st === 'done' ? <Ic n="check" s={14} w={2.6} /> : <Ic n="arrowR" s={14} w={2.4} />}{nx[1]}</button>}
      </div>
    </div>
  )
}

/* 계획 쓰기 · 고치기 */
function Edit({ S, x0 }: { S: Studio; x0: Partial<Road> }) {
  const works = useStore(s => s.works), members = useStore(s => s.members), me = useStore(s => s.me)
  const close = useMorphClose()
  const [f, setF] = useState<Partial<Road>>({ ...x0 })
  const [ck, setCk] = useState('')
  const [busy, setBusy] = useState(false)
  const up = (p: Partial<Road>) => setF(o => ({ ...o, ...p }))
  const W = works.filter(w => w.studio === S.id)
  const team = [S.by, ...(S.members || [])].filter((x, i, a) => x && a.indexOf(x) === i) as string[]
  const isEdit = !!x0.id
  const save = async () => { if (busy) return; setBusy(true); const ok = await space.rdSave(S.id, f); setBusy(false); if (ok) { vib([6, 24, 10]); close() } }
  const L = f.ck || []
  return (
    <div>
      <SheetHead title={isEdit ? '계획 고치기' : '새 계획'} sub={isEdit ? (f.st === 'done' ? '보관함에 있는 완료된 계획이에요' : '바꾼 내용은 STORE 로드맵에 바로 보여요') : '다음에 만들 것을 적어 두면 크루가 기대돼요를 눌러요'} />
      <div className="flex flex-col gap-3">
        <input data-autofocus value={f.t || ''} onChange={e => up({ t: e.target.value.slice(0, 60) })} placeholder="예: 멀티 플레이 · 친구와 같이 달리기" className={FIELD + ' h-12 font-bold'} />
        <textarea value={f.d || ''} onChange={e => up({ d: e.target.value.slice(0, 600) })} rows={3} placeholder="무엇을 · 왜 만드는지" className={FIELD + ' resize-none p-3.5 text-[15px] leading-relaxed'} />
        <div className="grid grid-cols-4 gap-1.5">{(['plan', 'doing', 'test', 'done'] as const).map(k => (
          <button key={k} type="button" onClick={() => { up({ st: k, ph: k === 'test' ? (f.ph || 'alpha') : null }); vib(5) }} className="press h-10 rounded-ctl text-[13px] font-extrabold transition-colors duration-300" style={f.st === k ? { background: RD_ST[k].c, color: '#101418' } : { background: 'var(--c-fill)', color: RD_ST[k].c }}>{RD_ST[k].l}</button>))}</div>
        {f.st === 'test' && <div className="swap-in rounded-btn bg-fill p-3"><p className="mb-2 text-[12.5px] font-bold text-tx2">테스트 단계 · {PHASE[(f.ph || 'alpha') as Phase].s}</p><PhaseSteps ph={f.ph || 'alpha'} onPick={p => up({ ph: p })} /></div>}
        {f.st === 'test' && <TestSetup S={S} f={f} up={up} saved={isEdit ? (roadOf(S).find(r => r.id === x0.id) as Road) : undefined} />}
        {f.st !== 'done' && <div className="rounded-btn bg-fill px-3.5 py-2"><Range label="진행률" show={(f.p || 0) + '%'} value={+(f.p || 0)} onChange={v => up({ p: Math.round(v) })} min={0} max={100} step={5} /></div>}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[12px] font-bold text-tx2">언제쯤<input type="month" value={f.due || ''} onChange={e => up({ due: e.target.value })} className={FIELD + ' h-11 px-3 text-[15px] font-semibold'} /></label>
          <div className="flex flex-col gap-1 text-[12px] font-bold text-tx2"><span>연결할 작품</span><Select wide label="연결할 작품" value={f.w || 'none'} onChange={v => up({ w: v === 'none' ? null : v })} options={[{ value: 'none', label: '없음' }, ...W.map(w => ({ value: w.id, label: w.title }))]} /></div>
        </div>
        {team.length > 1 && <div><p className="mb-1.5 text-[12.5px] font-bold text-tx2">담당자</p><div className="flex flex-wrap gap-1.5">{team.map(u => { const on = (f.who || []).includes(u); return (
          <button key={u} type="button" onClick={() => { up({ who: on ? (f.who || []).filter(x => x !== u) : [...(f.who || []), u] }); vib(5) }} className={cx('press flex h-9 items-center gap-1.5 rounded-ctl pl-1 pr-3 text-[13px] font-bold transition-colors', on ? 'bg-accsoft text-acctx ring-1 ring-acctx/40' : 'bg-fill text-tx2')}><Avatar uid={u} size={26} />{nickOf(members, u, me)}{on && <Ic n="check" s={13} w={2.6} />}</button>) })}</div></div>}
        <div><p className="mb-1.5 text-[12.5px] font-bold text-tx2">할 일 {L.length ? L.filter(c => c.ok).length + '/' + L.length : ''}</p>
          <div className="flex flex-col gap-1">{L.map((c, i) => (
            <div key={i} className="flex items-center gap-2 rounded-btn bg-fill px-2 py-1.5">
              <button type="button" aria-label="했어요" onClick={() => { const n = [...L]; n[i] = { ...c, ok: !c.ok }; up({ ck: n }); vib(5) }} className={cx('grid size-7 shrink-0 place-items-center rounded-[9px] transition-colors', c.ok ? 'bg-ok text-white' : 'ring-2 ring-line')}>{c.ok && <Ic n="check" s={15} w={3} className="ok-pop" />}</button>
              <span className={cx('min-w-0 flex-1 truncate text-[14px]', c.ok ? 'text-tx3 line-through' : 'text-tx')}>{c.t}</span>
              <button type="button" aria-label="빼기" onClick={() => up({ ck: L.filter((_, j) => j !== i) })} className="grid size-7 place-items-center text-tx3"><Ic n="x" s={14} /></button>
            </div>))}</div>
          <form onSubmit={e => { e.preventDefault(); if (!ck.trim()) return; up({ ck: [...L, { t: ck.trim(), ok: false }] }); setCk('') }} className="mt-1.5 flex gap-2"><input value={ck} onChange={e => setCk(e.target.value.slice(0, 80))} placeholder="할 일 추가" className={FIELD + ' h-10 text-[14px]'} /><button type="submit" className="btn sm btn-fill !h-10">추가</button></form>
        </div>
        <Switch label="STORE에 공개" sub="끄면 팀만 봐요" checked={f.pub !== false} onChange={v => up({ pub: v })} />
      </div>
      <div className="mt-5 flex gap-2.5">
        {isEdit && <button type="button" aria-label="지우기" onClick={async () => { close(); await new Promise(r => setTimeout(r, 300)); await space.rdDel(S.id, x0.id!) }} className="btn btn-fill !w-12 !px-0 text-bad"><Ic n="trash" s={19} /></button>}
        <button type="button" onClick={close} className="btn btn-fill flex-1">취소</button>
        <button type="button" onClick={() => { if (!(f.t || '').trim()) { toast('계획 이름을 적어 주세요.', 'err'); return } save() }} disabled={busy} className="btn btn-acc flex-[1.4]">{busy ? '저장하는 중' : isEdit ? '저장' : '올리기'}</button>
      </div>
    </div>
  )
}

/* 테스터 모집 · 테스트 빌드 올리기 (테스트 단계일 때) */
function TestSetup({ S, f, up, saved }: { S: Studio; f: Partial<Road>; up: (p: Partial<Road>) => void; saved?: Road }) {
  const nav = useNav()
  const [mode, setMode] = useState<'file' | 'link'>('file'), [url, setUrl] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  const tb = saved && saved.tb
  const c = PHASE[(f.ph || 'alpha') as Phase].c
  const upFile = async () => { if (!saved) return; const [file] = await pickFile('.html,.htm,text/html'); if (!file) return; setBusy(true); const code = await file.text(); const ok = await space.testBuild(S.id, saved, { kind: 'code', code, note }); setBusy(false); if (ok) { setNote(''); vib([6, 24, 10]) } }
  const upLink = async () => { if (!saved) return; setBusy(true); const ok = await space.testBuild(S.id, saved, { kind: 'link', url, note }); setBusy(false); if (ok) { setUrl(''); setNote(''); vib([6, 24, 10]) } }
  const tryIt = async (el: HTMLElement) => { if (!saved || !tb) return; const base = { id: 'test-' + saved.id, studio: S.id, title: saved.t, cover: { e: '🧪', c: [c, '#1A1030'] }, kind: tb.kind, url: tb.url, _test: { rid: saved.id, sid: S.id, ph: saved.ph || null, v: tb.v, w: saved.w || null } } as any; if (tb.kind === 'code') nav.preview({ ...base, _code: await act.testCode(saved.id) }, { from: el }); else nav.preview(base, { from: el }) }
  return (
    <div className="swap-in rounded-btn p-3" style={{ background: c + '14', boxShadow: `inset 0 0 0 1px ${c}33` }}>
      <Switch label="테스터 모집" sub="STORE 로드맵 카드에 [참여하기]가 생겨요" checked={!!f.rec} onChange={v => { up({ rec: v }); vib(5) }} />
      {f.rec && <div className="swap-in mt-2 flex items-center justify-between gap-2"><span className="text-[12.5px] font-bold text-tx2">정원</span>
        <Select label="테스터 정원" value={String(f.cap || 0)} onChange={v => up({ cap: +v })} options={[{ value: '0', label: '제한 없음' }, ...[5, 10, 20, 50].map(n => ({ value: String(n), label: n + '명' }))]} /></div>}
      {saved && nTesters(saved) > 0 && <div className="mt-2.5 flex items-center gap-2"><span className="flex -space-x-1.5">{Object.keys(saved.ts || {}).slice(0, 6).map(u => <Avatar key={u} uid={u} size={24} ring />)}</span><small className="text-[12px] font-bold text-tx2">테스터 {nTesters(saved)}명이 참여했어요</small></div>}
      <div className="mt-3 border-t border-line pt-3">
        <p className="flex items-center justify-between text-[12.5px] font-bold text-tx2"><span>테스트 빌드</span>{tb && <span className="text-tx3">v{tb.v} · {tb.kind === 'code' ? bytes(tb.size) || '코드' : '링크'} · {ago(tb.at)}</span>}</p>
        {!saved ? <p className="mt-1.5 text-[12.5px] text-tx3">계획을 먼저 저장하면 빌드를 올릴 수 있어요.</p> : <>
          {tb && <Btn v="soft" size="md" className="mt-2 w-full" icon={<Ic n="play" s={15} fill />} onClick={(e: any) => tryIt(e.currentTarget)}>v{tb.v} 미리 열기{tb.note ? ' · ' + tb.note : ''}</Btn>}
          <div className="mt-2"><Seg size="sm" value={mode} onChange={setMode} options={[{ value: 'file', label: <><Ic n="file" s={13} />HTML 파일</> }, { value: 'link', label: <><Ic n="link" s={13} />사이트 주소</> }]} /></div>
          <input value={note} onChange={e => setNote(e.target.value.slice(0, 120))} placeholder="이번 빌드에서 볼 것 (예: 진동 세기 3단계)" className={FIELD + ' mt-2 h-10 text-[14px]'} />
          {mode === 'link' && <input value={url} onChange={e => setUrl(e.target.value.trim())} inputMode="url" autoCapitalize="off" placeholder="https://" className={FIELD + ' mt-2 h-10 text-[14px]'} />}
          <Btn v="acc" size="md" className="mt-2 w-full" wrap="w-full" disabled={busy || (mode === 'link' && !/^https:\/\//.test(url))} icon={<Ic n="upload" s={15} />} onClick={mode === 'file' ? upFile : upLink}>{busy ? '올리는 중' : tb ? 'v' + (tb.v + 1) + ' 올리기' : '첫 빌드 올리기'}</Btn>
        </>}
      </div>
    </div>
  )
}
