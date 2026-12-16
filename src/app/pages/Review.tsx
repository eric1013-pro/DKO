// 오리지널 심사 (운영진): 신청된 작품을 보고 승인하거나, 사유를 적어 반려해요.
// 승인되면 아이콘에 금빛 띠 · 앱 화면의 제작 이야기 · 발견의 'E3 오리지널' 줄에 나와요.
import { useRef, useState, type CSSProperties } from 'react'
import { space, useStore } from '@/lib/store'
import { ago, catL, fnum, isOrig, nPlayers, roadOf, type Work } from '@/lib/core'
import { AppIcon, Btn, Empty, FIELD, OgChip, Seg, StudioLogo, cx, nickOf, vib } from '../kit'
import { Ic } from '../icons'
import { useNav } from '../nav'
import PageHead from './PageHead'

export default function Review() {
  const works = useStore(s => s.works), isAdmin = useStore(s => s.isAdmin)
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState<'wait' | 'done'>('wait')
  const wait = works.filter(w => w.orig && w.ogSt === 'wait').sort((a, b) => (a.ogAt || 0) - (b.ogAt || 0))
  const done = works.filter(w => w.orig && (w.ogSt === 'ok' || w.ogSt === 'no')).sort((a, b) => (b.ogAt || 0) - (a.ogAt || 0))
  const L = v === 'wait' ? wait : done
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="오리지널 심사" at={80} />
      <div className="px-5 pt-[calc(var(--sat)+64px)]">
        <h1 className="text-[30px] font-black tracking-[-0.03em] text-tx">오리지널 심사</h1>
        <p className="mt-1 text-[13.5px] leading-relaxed text-tx2">기획부터 공개까지 공들였는지 봐요. 제작 이야기 · 버전 기록 · 완료한 계획이 기준이에요.</p>
        {!isAdmin ? <Empty icon="lock" t="운영진만 볼 수 있어요" /> : <>
          <Seg className="mt-4" value={v} onChange={setV} options={[{ value: 'wait', label: <><Ic n="clock" s={14} />심사 대기</>, n: wait.length || undefined }, { value: 'done', label: <><Ic n="check" s={14} />처리함</>, n: done.length || undefined }]} />
          <div key={v} className="swap-in mt-4 flex flex-col gap-3">
            {L.map((w, i) => <Item key={w.id} w={w} i={i} />)}
            {!L.length && <Empty icon="ribbon" mood={v === 'wait' ? 'happy' : 'calm'} t={v === 'wait' ? '기다리는 신청이 없어요' : '아직 처리한 심사가 없어요'} sub={v === 'wait' ? '새 신청이 오면 알림 센터에도 떠요.' : undefined} />}
          </div>
        </>}
      </div>
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}

function Item({ w, i }: { w: Work; i: number }) {
  const studios = useStore(s => s.studios), members = useStore(s => s.members), me = useStore(s => s.me)
  const nav = useNav()
  const S = studios.find(x => x.id === w.studio)
  const [no, setNo] = useState(false), [why, setWhy] = useState(''), [busy, setBusy] = useState(false)
  const og = w.og || {}
  const since = og.since ? new Date(og.since + '-01').getTime() : 0
  const months = since ? Math.max(1, Math.round(((w.createdAt || Date.now()) - since) / (30.4 * 86400000))) : 0
  const doneN = roadOf(S).filter(x => x.w === w.id && x.st === 'done').length
  const checks: [string, boolean][] = [['기획 시작 시기', !!since], ['제작 이야기 40자 이상', (og.note || '').length >= 40], ['버전 2 이상', (w.ver || 1) >= 2], ['완료한 로드맵 계획', doneN > 0]]
  const pass = checks.filter(c => c[1]).length
  const decide = async (ok: boolean) => { if (busy) return; setBusy(true); const r = await space.ogReview(w, ok, why); setBusy(false); if (r) { vib(ok ? [6, 30, 10] : 8); setNo(false) } }
  return (
    <div className={cx('card rise overflow-hidden rounded-card', isOrig(w) && 'orig-glow')} style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-3 p-3.5">
        <button type="button" onClick={e => nav.run(w, { from: e.currentTarget })} className="press inline-grid rounded-[14px]"><AppIcon w={{ ...w, ogSt: 'ok' }} size={58} /></button>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5"><b className="truncate text-[16px] font-extrabold text-tx">{w.title}</b><OgChip w={w} /></span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-tx2">{S && <StudioLogo S={S} size={16} />}{S ? S.name : ''} · {catL(w.cat)} · v{w.ver || 1}</span>
          <span className="text-[11.5px] text-tx3">신청 {ago(w.ogAt)} · 연 크루 {fnum(nPlayers(w))} · {nickOf(members, w.by || '', me)}</span>
        </span>
      </div>
      <div className="border-t border-line px-3.5 py-3">
        {since > 0 && <p className="text-[12.5px] font-bold text-[#F5C04A]">기획 {og.since!.replace('-', '. ')} → 공개 · {months}개월</p>}
        {og.note ? <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-tx">{og.note}</p> : <p className="text-[13px] text-tx3">제작 이야기를 적지 않았어요</p>}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">{checks.map(([l, ok]) => <span key={l} className={cx('flex items-center gap-1.5 rounded-[9px] px-2 py-1.5 text-[11.5px] font-bold', ok ? 'bg-ok/12 text-ok' : 'bg-fill text-tx3')}><Ic n={ok ? 'check' : 'minus'} s={12} w={2.6} />{l}</span>)}</div>
        <p className="mt-1.5 text-right text-[11px] font-bold text-tx3">기준 {pass}/4 충족</p>
        {w.ogSt === 'no' && w.ogWhy && <p className="mt-2 rounded-[10px] bg-[#FF8A9A]/12 px-3 py-2 text-[12.5px] text-[#FF8A9A]">반려 사유 · {w.ogWhy}</p>}
      </div>
      {no && <div className="swap-in px-3.5 pb-3"><textarea data-autofocus value={why} onChange={e => setWhy(e.target.value.slice(0, 200))} rows={2} placeholder="예: 기획 과정과 크루 테스트 이야기를 더 적어 주세요" className={FIELD + ' resize-none p-3 text-[14px]'} /></div>}
      <div className="flex gap-2 border-t border-line p-3">
        <Btn v="fill" size="md" className="!px-3" icon={<Ic n="play" s={14} fill />} onClick={(e: any) => nav.run(w, { from: e.currentTarget })}>해 보기</Btn>
        <span className="flex-1" />
        {w.ogSt !== 'no' && (no ? <Btn v="bad" size="md" disabled={busy || why.trim().length < 4} onClick={() => decide(false)}>반려 보내기</Btn> : <Btn v="fill" size="md" className="!text-bad" onClick={() => setNo(true)}>반려</Btn>)}
        {w.ogSt !== 'ok' && <Btn v="acc" size="md" disabled={busy} icon={<Ic n="ribbon" s={15} fill />} onClick={() => decide(true)}>승인</Btn>}
      </div>
    </div>
  )
}
