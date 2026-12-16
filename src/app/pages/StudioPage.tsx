// 스튜디오 페이지(STORE): 팔로우 · 팀 · 소식 · 개발 로드맵(진행 / 보관함) · 작품
import { useEffect, useRef, useState } from 'react'
import { act, useStore } from '@/lib/store'
import { APP_URL } from '@/lib/bridge'
import { canEdit, rank, roadProg, roadPub, studioVars } from '@/lib/core'
import { AppRow, Avatar, Btn, Empty, IBtn, Seg, Select, Sort, StudioLogo, cx, nickOf, vib } from '../kit'
import { Ic } from '../icons'
import { useMorph } from '../morph'
import { RoadCard } from '../shared/Road'
import { NewsCard, newsOf } from '../shared/News'
import { SORTS, sortBy } from '../store/Browse'
import { useNav } from '../nav'
import PageHead from './PageHead'
import ShareSheet from './ShareSheet'

export default function StudioPage({ id, sec }: { id: string; sec?: 'road' | 'news' | 'test' }) {
  const theme = useStore(s => s.theme), studios = useStore(s => s.studios), works = useStore(s => s.works), uid = useStore(s => s.uid), cms = useStore(s => s.cms), members = useStore(s => s.members), me = useStore(s => s.me)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null), roadRef = useRef<HTMLElement>(null), newsRef = useRef<HTMLElement>(null)
  const S = studios.find(x => x.id === id)
  const [f, setF] = useState<'open' | 'done'>('open'), [so, setSo] = useState('rec'), [allNews, setAllNews] = useState(false)
  const shareM = useMorph()
  useEffect(() => { const r = sec === 'road' || sec === 'test' ? roadRef : sec === 'news' ? newsRef : null; if (r) setTimeout(() => r.current && r.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 420) }, [sec, !!S])
  if (!S) return <div ref={sc} className="h-full overflow-y-auto"><PageHead scroller={sc} /><Empty icon="building" t="스튜디오를 찾지 못했어요" /></div>
  const W = rank(works.filter(w => w.studio === S.id))
  const L = roadPub(S), open = L.filter(x => x.st !== 'done'), done = L.filter(x => x.st === 'done').sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))
  const fol = !!(S.followers || {})[uid || '']
  const nf = Object.keys(S.followers || {}).length
  const C = S.col || ['#5BAFF9', '#0A1F44']
  const team = [S.by, ...(S.members || [])].filter((x, i, a) => x && a.indexOf(x) === i) as string[]
  const news = newsOf(cms, S.id)
  const mine = canEdit(uid, false, S)
  const url = APP_URL + '?store#/studio/' + S.id
  return (
    <div ref={sc} className="pg st-theme h-full overflow-y-auto overscroll-contain" style={studioVars(S.col, theme === 'light' || (theme === 'system' && matchMedia('(prefers-color-scheme: light)').matches)) as any}>
      <PageHead scroller={sc} title={S.name} at={150} right={<IBtn n="share" label="공유" mref={shareM.ref} onClick={() => shareM.open()} />} />
      <div className="relative overflow-hidden pb-8 pt-[calc(var(--sat)+70px)]" style={{ background: `linear-gradient(180deg, ${C[1]}, ${C[1]} 50%, var(--c-bg))` }}>
        <span aria-hidden className="absolute -left-20 -top-24 size-[300px] rounded-full opacity-70 blur-xl" style={{ background: C[0] }} />
        <div className="relative flex flex-col items-center px-6 text-center">
          <span className="app-pop"><StudioLogo S={S} size={92} /></span>
          <h1 className="mt-3 flex items-center gap-1.5 text-[26px] font-black tracking-[-0.025em] text-white">{S.name}{S.verified && <Ic n="badge" s={22} fill className="text-[#B9DEFF]" />}</h1>
          {S.bio && <p className="mt-1.5 max-w-[340px] text-[14.5px] leading-relaxed text-white/80">{S.bio}</p>}
          <p className="mt-2 text-[13px] font-semibold text-white/65">팔로워 {nf} · 작품 {W.length}{L.length ? ' · 로드맵 ' + L.length : ''}</p>
          {S.site && <a href={S.site} target="_blank" rel="noopener" className="press mt-2 flex items-center gap-1 text-[13px] font-bold text-white/85"><Ic n="globe" s={14} />{S.site.replace(/^https?:\/\//, '').slice(0, 40)}</a>}
        </div>
      </div>
      <div className="relative -mt-3 flex justify-center gap-2.5 px-5">
        {S.off ? <Btn v="acc" wrap="min-w-[150px]" className="w-full" icon={<Ic n="play" s={17} fill />} onClick={(e: any) => { const w = W[0]; if (w) nav.run(w, { from: e.currentTarget }) }}>{S.name} 열기</Btn>
          : <Btn v={fol ? 'navy' : 'acc'} className="min-w-[130px]" icon={<Ic n={fol ? 'check' : 'plus'} s={17} w={2.6} />} onClick={() => { act.follow(S); vib(8) }}><span key={fol ? 1 : 0} className="act-swap">{fol ? '팔로잉' : '팔로우'}</span></Btn>}
        {mine && <Btn v="navy" icon={<Ic n="sliders" s={17} />} onClick={() => nav.goSpace('works')}>SPACE에서 관리</Btn>}
      </div>

      {/* 팀 */}
      <section className="mt-9 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-tx">함께 만드는 팀 <small className="text-[14px] font-bold text-tx3">{team.length}</small></h2>
        <div className="no-bar -mx-5 flex gap-3 overflow-x-auto px-5">{team.map((u, i) => (
          <div key={u} className="rise flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center" style={{ ['--d' as string]: i * 40 + 'ms' }}>
            <Avatar uid={u} size={56} /><b className="w-full truncate text-[13px] font-bold text-tx">{nickOf(members, u, me)}</b>
            <small className="-mt-1 w-full truncate text-[11px] text-tx3">{(S.roles || {})[u] || (u === S.by ? '만든 사람' : '멤버')}</small>
          </div>))}</div>
      </section>

      {news.length > 0 && (
        <section ref={newsRef} className="mt-9 scroll-mt-[calc(var(--sat)+64px)] px-5">
          <h2 className="mb-3 text-[22px] font-extrabold text-tx">소식 <small className="text-[14px] font-bold text-tx3">{news.length}</small></h2>
          <div className="flex flex-col gap-3">{(allNews ? news : news.slice(0, 2)).map((n, i) => <NewsCard key={n.id} n={n} S={S} i={i} />)}</div>
          {news.length > 2 && !allNews && <button type="button" onClick={() => setAllNews(true)} className="btn md btn-soft mt-3 w-full">소식 {news.length - 2}개 더 보기</button>}
        </section>
      )}

      {L.length > 0 && (
        <section ref={roadRef} className="mt-10 scroll-mt-[calc(var(--sat)+64px)] px-5">
          <div className="flex items-end justify-between gap-3">
            <div><h2 className="text-[22px] font-extrabold text-tx">개발 로드맵</h2><p className="text-[13px] text-tx2">전체 진행률 {roadProg(L)}% · 완료 {done.length} / {L.length}</p></div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-[4px] bg-fill"><span className="bar block h-full rounded-[4px]" style={{ width: roadProg(L) + '%', background: 'linear-gradient(90deg, var(--c-acc), var(--c-cy))' }} /></div>
          <Seg className="mt-4" value={f} onChange={setF} options={[{ value: 'open', label: <><Ic n="road" s={15} />진행</>, n: open.length }, { value: 'done', label: <><Ic n="archive" s={15} />보관함</>, n: done.length }]} />
          <div key={f} className="swap-in mt-3 flex flex-col gap-3">{(f === 'open' ? open : done).map((x, i) => <RoadCard key={x.id} S={S} x={x} i={i} />)}{(f === 'open' ? open : done).length === 0 && <p className="py-6 text-center text-[14px] text-tx2">{f === 'open' ? '진행 중인 계획이 없어요' : '아직 완료한 계획이 없어요'}</p>}</div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-2 flex items-center justify-between gap-3 px-5"><h2 className="text-[22px] font-extrabold text-tx">작품 <small className="ml-1 text-[14px] font-bold text-tx3">{W.length}</small></h2>{W.length > 1 && <Sort label="정렬" value={so} onChange={setSo} options={SORTS} />}</div>
        {W.length ? sortBy(W, so).map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />) : <Empty icon="box" t="아직 올린 작품이 없어요" sub="첫 작품이 올라오면 여기에 나와요." />}
      </section>
      <div className="h-[calc(var(--sab)+120px)]" />
      <ShareSheet m={shareM} url={url} head={<StudioLogo S={S} size={48} />} it={{ k: 'studio', lab: 'E3 STORE 스튜디오', t: S.name, s: (S.bio || '').slice(0, 80), text: url, link: { studio: S.id } }} />
    </div>
  )
}
