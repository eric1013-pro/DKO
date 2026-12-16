// 소식 쓰기: 사진 고르기 → 편집기(자르기 · 필터 · 조정 · 글자) → 제목 · 내용 · 연결할 작품 → 미리 보기 → 올리기
import { useRef, useState } from 'react'
import { space, useStore } from '@/lib/store'
import type { Comment } from '@/lib/core'
import { Btn, FIELD, Select, cx, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { editPhoto, type PhotoOut } from '../PhotoEditor'
import { NewsCard } from '../shared/News'
import { useNav } from '../nav'
import PageHead from '../pages/PageHead'
import { useCur } from './common'

export default function NewsEditor() {
  const works = useStore(s => s.works), uid = useStore(s => s.uid)
  const nav = useNav()
  const { S } = useCur()
  const sc = useRef<HTMLDivElement>(null)
  const [img, setImg] = useState<PhotoOut | null>(null), [file, setFile] = useState<File | null>(null)
  const [ti, setTi] = useState(''), [t, setT] = useState(''), [lk, setLk] = useState('none'), [busy, setBusy] = useState(false)
  if (!S) return null
  const W = works.filter(w => w.studio === S.id)
  const pick = async () => { const [f] = await pickFile('image/*'); if (!f) return; setFile(f); const r = await editPhoto(f, { max: 1280, title: '소식 사진' }); if (r) { setImg(r); vib([6, 24, 10]) } }
  const reedit = async () => { if (!file) return pick(); const r = await editPhoto(file, { max: 1280, title: '소식 사진' }); if (r) setImg(r) }
  const post = async () => { if (busy) return; setBusy(true); const ok = await space.newsPost(S.id, { ti, t, img: img && img.url, iw: img ? img.w : undefined, ih: img ? img.h : undefined, lk: lk === 'none' ? null : lk }); setBusy(false); if (ok) { vib([10, 40, 16]); nav.pop() } }
  const draft: Comment = { id: 'draft', w: 'news:' + S.id, uid: uid || '', ti: ti || '제목', t: t || (ti ? '' : '내용이 여기 보여요'), img: img && img.url, iw: img ? img.w : undefined, ih: img ? img.h : undefined, lk: lk === 'none' ? null : lk, at: Date.now(), ups: {} }
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="소식 쓰기" at={10} right={<button type="button" onClick={post} disabled={busy || (!ti.trim() && !t.trim() && !img)} className="btn sm btn-acc">{busy ? <Ic n="refresh" s={15} className="spin" /> : <Ic n="send" s={15} fill />}올리기</button>} />
      <div className="flex flex-col gap-4 px-5 pb-[calc(var(--sab)+40px)] pt-[calc(var(--sat)+68px)]">
        <h1 className="text-[28px] font-black tracking-[-0.03em] text-tx">소식 쓰기</h1>
        <p className="-mt-3 text-[14px] leading-relaxed text-tx2">{S.name}의 새 소식 · STORE 발견과 스튜디오 페이지에 바로 나와요</p>
        {/* 사진 */}
        {img ? (
          <div className="swap-in relative max-h-[62vh] overflow-hidden rounded-card ring-1 ring-line" style={{ aspectRatio: img.w / img.h + '' }}>
            <img src={img.url} alt="" className="size-full object-cover" />
            <div className="absolute inset-x-2 bottom-2 flex gap-2">
              <Btn v="glass" size="sm" className="text-white" icon={<Ic n="wand" s={15} />} onClick={reedit}>다시 편집</Btn>
              <Btn v="glass" size="sm" className="text-white" icon={<Ic n="image" s={15} />} onClick={pick}>다른 사진</Btn>
              <span className="flex-1" />
              <button type="button" aria-label="사진 빼기" onClick={() => { setImg(null); setFile(null) }} className="ibtn sm btn-glass text-bad"><Ic n="trash" s={15} /></button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={pick} className="press-soft card flex flex-col items-center gap-2 rounded-card border-2 border-dashed border-line py-10 text-center">
            <span className="grid size-14 place-items-center rounded-card bg-accsoft text-acctx"><Ic n="camera" s={26} /></span>
            <b className="text-[16px] font-extrabold text-tx">사진 넣기</b><small className="text-[12.5px] text-tx2">자르기 · 필터 · 조정 · 글자 얹기까지 바로 할 수 있어요</small>
          </button>
        )}
        <input value={ti} onChange={e => setTi(e.target.value.slice(0, 60))} placeholder="제목 · 예: DKO 카트 v2 · 부산 트랙" className={FIELD + ' h-12 text-[17px] font-bold'} />
        <textarea value={t} onChange={e => setT(e.target.value.slice(0, 1200))} rows={5} placeholder="무엇이 바뀌었는지, 만드는 과정, 테스트에 참여하는 법…" className={FIELD + ' resize-none p-3.5 text-[15px] leading-relaxed'} />
        <div className="flex items-center justify-between gap-3"><span className="text-[14px] font-bold text-tx2">연결할 작품</span><Select label="연결할 작품" value={lk} onChange={setLk} options={[{ value: 'none', label: '없음' }, ...W.map(w => ({ value: w.id, label: w.title }))]} /></div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-tx3"><Ic n="eye" s={14} />STORE에 보일 모습</p>
          <div className={cx(!ti && !t && !img && 'opacity-60')}><NewsCard n={draft} S={S} /></div>
        </div>
        <button type="button" onClick={post} disabled={busy || (!ti.trim() && !t.trim() && !img)} className="btn btn-acc w-full">{busy ? '올리는 중…' : '소식 올리기'}</button>
      </div>
    </div>
  )
}
