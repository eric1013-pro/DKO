// 모두 보기 목록
import { useRef } from 'react'
import { useStore } from '@/lib/store'
import { AppRow, Empty } from '../kit'
import { useNav } from '../nav'
import PageHead from './PageHead'

export default function ListPage({ title, ids, rank }: { title: string; ids: string[]; rank?: boolean }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const L = ids.map(id => works.find(w => w.id === id)).filter(Boolean) as any[]
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={title} at={50} />
      <h1 className="px-5 pb-3 pt-[calc(var(--sat)+70px)] text-[30px] font-black tracking-[-0.035em] text-tx">{title}</h1>
      {L.length ? L.map((w, i) => <AppRow key={w.id} w={w} i={i} rank={rank ? i + 1 : undefined} onOpen={nav.openApp} onRun={nav.run} />) : <Empty icon="inbox" t="아직 비어 있어요" />}
      <div className="h-[calc(var(--sab)+120px)]" />
    </div>
  )
}
