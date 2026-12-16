// SPACE 작품: 올린 작품(미리 실행 · 고치기 · 업데이트) / 소식(사진 · 글 올리기)
import { useState, type CSSProperties } from 'react'
import { act, useStore } from '@/lib/store'
import { ago, avg, bytes, catL, fnum, nLikes, nPlayers, price } from '@/lib/core'
import { AppIcon, Leaving, OgChip, Seg, Select, Sort, cx } from '../kit'
import { Ic } from '../icons'
import { NewsCard, newsOf } from '../shared/News'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { StudioOverview } from './Home'
import { NoStudio, StudioSwitch, useCur } from './common'

const SORT = [{ value: 'up', label: '최근 고친 순', icon: 'clock' }, { value: 'hot', label: '많이 연 순', icon: 'flame' }, { value: 'star', label: '별점 순', icon: 'star' }, { value: 'fb', label: '반응 많은 순', icon: 'chat' }]

export default function Works() {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid)
  const nav = useNav()
  const { S } = useCur()
  const [v, setV] = useState<'works' | 'news'>('works')
  const [so, setSo] = useState('up')
  const [gone, setGone] = useState<Record<string, 1>>({})
  if (!S) return <><Head title="작품" /><StudioOverview /></>
  const nc = (id: string) => cms.filter(c => c.w === id && !c.re).length
  const W = works.filter(w => w.studio === S.id).sort((a, b) => so === 'hot' ? (+(b.plays || 0)) - (+(a.plays || 0)) : so === 'star' ? avg(b) - avg(a) : so === 'fb' ? nc(b.id) - nc(a.id) : (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
  const news = newsOf(cms, S.id)
  return (
    <>
      <Head title="작품" sub={S.name} right={<StudioSwitch S={S} />} />
      <StudioOverview />
      <div className="mt-7 px-5"><Seg value={v} onChange={setV} options={[{ value: 'works', label: <><Ic n="box" s={15} />작품</>, n: W.length }, { value: 'news', label: <><Ic n="image" s={15} />소식</>, n: news.length }]} /></div>
      {v === 'works' ? (
        <div key="w" className="swap-in">
          <div className="mt-4 px-5">
            <button type="button" onClick={() => nav.edit()} className="press-soft rise rim-acc relative flex w-full items-center gap-4 overflow-hidden rounded-hero p-4 text-left card">
              <span aria-hidden className="absolute -right-10 -top-12 size-40 rounded-full bg-acc opacity-20 blur-xl" />
              <span className="btn-acc relative grid size-14 place-items-center rounded-[18px] text-white"><Ic n="plus" s={28} w={2.4} /></span>
              <span className="relative"><b className="block text-[18px] font-black text-tx">새 작품 올리기</b><small className="text-[13px] text-tx2">HTML 파일 · 코드 붙여넣기 · 사이트 연결</small></span>
            </button>
          </div>
          {W.length > 1 && <div className="mt-6 flex items-center justify-between px-5"><span className="text-[14px] font-bold text-tx2">올린 작품 {W.length}</span><Sort label="정렬" value={so} onChange={setSo} options={SORT} /></div>}
          <div className="mt-3 flex flex-col gap-2.5 px-5">
            {W.map((w, i) => (
              <div key={w.id} className="card rise rounded-card p-3" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
                <button type="button" onClick={() => nav.edit(w.id)} className="press-soft flex w-full items-center gap-3 text-left">
                  <AppIcon w={w} size={56} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5"><b className="truncate text-[16px] font-extrabold text-tx">{w.title}</b><em className="shrink-0 rounded-tag bg-accsoft px-1.5 py-0.5 text-[10.5px] font-black not-italic text-acctx">v{w.ver || 1}</em>{w.orig && <OgChip w={w} />}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-tx2"><Ic n={w.kind === 'link' ? 'link' : 'code'} s={12} />{catL(w.cat)}{w.kind === 'code' && w.size ? ' · ' + bytes(w.size) : ''}{price(w) ? ' · ' + price(w) + ' TC' : ' · 무료'} · {ago(w.updatedAt || w.createdAt)}</span>
                    <span className="mt-1.5 flex items-center gap-3 text-[12px] font-semibold text-tx2"><span className="flex items-center gap-1"><Ic n="play" s={11} />{fnum(+(w.plays || 0))}</span><span className="flex items-center gap-1"><Ic n="users" s={12} />{nPlayers(w)}</span><span className="flex items-center gap-1"><Ic n="heart" s={11} />{nLikes(w)}</span><span className="flex items-center gap-1"><Ic n="star" s={11} />{avg(w) ? avg(w).toFixed(1) : '–'}</span><span className="flex items-center gap-1"><Ic n="chat" s={11} />{nc(w.id)}</span></span>
                  </span>
                </button>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button type="button" onClick={() => nav.preview(w)} className="btn sm btn-fill"><Ic n="play" s={14} />미리 실행</button>
                  <button type="button" onClick={() => nav.edit(w.id)} className="btn sm btn-soft"><Ic n="edit" s={14} />고치기</button>
                  <button type="button" onClick={() => nav.openApp(w)} className="btn sm btn-fill"><Ic n="bag" s={14} />STORE</button>
                </div>
              </div>
            ))}
            {!W.length && <p className="rounded-card bg-fill py-10 text-center text-[14px] leading-relaxed text-tx2">아직 올린 작품이 없어요.<br />위의 [새 작품 올리기]로 시작해 보세요.</p>}
          </div>
        </div>
      ) : (
        <div key="n" className="swap-in">
          <div className="mt-4 px-5">
            <button type="button" onClick={() => nav.push({ k: 'news' })} className="press-soft rise rim-acc relative flex w-full items-center gap-4 overflow-hidden rounded-hero p-4 text-left card">
              <span className="btn-acc relative grid size-14 place-items-center rounded-[18px] text-white"><Ic n="camera" s={26} /></span>
              <span className="relative"><b className="block text-[18px] font-black text-tx">소식 쓰기</b><small className="text-[13px] text-tx2">사진을 고르고 다듬어서 · STORE 발견에 나와요</small></span>
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-3 px-5">
            {news.map((n, i) => <Leaving key={n.id} gone={!!gone[n.id]}><NewsCard n={n} S={S} i={i} onDelete={n.uid === uid ? () => { setGone(g => ({ ...g, [n.id]: 1 })); setTimeout(() => act.uncomment(n.id), 440) } : undefined} /></Leaving>)}
            {!news.length && <p className={cx('rounded-card bg-fill py-10 text-center text-[14px] leading-relaxed text-tx2')}>아직 올린 소식이 없어요.<br />업데이트 미리 보기, 만드는 과정을 사진으로 나눠 보세요.</p>}
          </div>
        </div>
      )}
    </>
  )
}
