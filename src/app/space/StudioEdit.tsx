// 스튜디오 열기 · 꾸미기: 이름 · 로고(그림 · 사진 편집) · 색 · 소개 · 사이트 — STORE에 보이는 모습이 바로 바뀌어요
import { useRef, useState } from 'react'
import { space, useStore } from '@/lib/store'
import type { Studio } from '@/lib/core'
import { GLY } from '@/lib/sandbox'
import { FIELD, Gly, StudioLogo, cx, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { editPhoto } from '../PhotoEditor'
import { useNav } from '../nav'
import PageHead from '../pages/PageHead'
import { useCur } from './common'

export const EMO = [...new Set(Object.keys(GLY).filter(k => !k.includes('️')).concat(['⚡']))].slice(0, 16)
export const COLS: [string, string][] = [['#EC4899', '#1F2937'], ['#22D3EE', '#164E63'], ['#5BAFF9', '#0A1F44'], ['#B9DEFF', '#1579E6'], ['#F472B6', '#831843'], ['#FF8A3D', '#3A1206'], ['#9B6BFF', '#2E1065'], ['#34D399', '#064E3B'], ['#FFC233', '#78350F'], ['#F1F5F9', '#334155']]

export default function StudioEdit({ fresh }: { fresh?: boolean }) {
  const studios = useStore(s => s.studios)
  const nav = useNav()
  const { S } = useCur()
  const base: Partial<Studio> = fresh || !S ? { name: '', emoji: '🚀', col: COLS[0], bio: '', site: '', logo: null } : S
  const [f, setF] = useState<Partial<Studio>>({ ...base })
  const [busy, setBusy] = useState(false)
  const sc = useRef<HTMLDivElement>(null)
  const up = (p: Partial<Studio>) => setF(o => ({ ...o, ...p }))
  const isNew = fresh || !S
  const dirty = isNew || JSON.stringify([f.name, f.emoji, f.col, f.bio, f.site, f.logo]) !== JSON.stringify([S!.name, S!.emoji, S!.col, S!.bio, S!.site, S!.logo])
  const dup = !!(f.name || '').trim() && studios.some(x => x.id !== (isNew ? '' : S!.id) && x.name.toLowerCase() === String(f.name).trim().toLowerCase())
  const save = async () => { if (busy) return; setBusy(true); const id = await space.studioSave(f, isNew ? undefined : S!.id); setBusy(false); if (id) { vib([6, 24, 10]); nav.pop() } }
  const logo = async () => { const [file] = await pickFile('image/*'); if (!file) return; const r = await editPhoto(file, { aspect: 1, max: 256, title: '스튜디오 로고', text: false }); if (r) up({ logo: r.url }) }
  const C = f.col || COLS[0]
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={isNew ? '새 스튜디오' : '스튜디오 꾸미기'} at={10} />
      <div className="flex flex-col gap-4 px-5 pb-[calc(var(--sab)+40px)] pt-[calc(var(--sat)+68px)]">
        <div>
          <h1 className="text-[28px] font-black tracking-[-0.03em] text-tx">{isNew ? '내 스튜디오를 열어요' : '스튜디오 꾸미기'}</h1>
          <p className="mt-1 text-[14px] leading-relaxed text-tx2">{isNew ? '이름 · 로고 · 색만 고르면 바로 열려요. 나중에 언제든 바꿀 수 있어요.' : 'STORE에 보이는 모습이에요'}</p>
        </div>
        {/* 미리 보기 */}
        <section className="rim relative overflow-hidden rounded-hero p-5" style={{ background: `linear-gradient(150deg, ${C[1]}, color-mix(in oklab, ${C[1]} 45%, #0B0C0F) 85%)` }}>
          <span aria-hidden className="absolute -right-14 -top-16 size-48 rounded-full opacity-70 blur-xl transition-colors duration-500" style={{ background: C[0] }} />
          <div className="relative flex items-center gap-3.5">
            <button type="button" onClick={logo} className="press relative" aria-label="로고 사진"><span key={String(f.emoji) + C.join() + (f.logo ? 1 : 0)} className="ed-pop block"><StudioLogo S={f} size={68} /></span><span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-[10px] bg-white text-[#121212] shadow"><Ic n="camera" s={15} /></span></button>
            <div className="min-w-0 flex-1">
              <input value={f.name || ''} onChange={e => up({ name: e.target.value.slice(0, 24) })} placeholder="스튜디오 이름" className="h-11 w-full rounded-btn bg-black/35 px-3.5 text-[18px] font-black text-white outline-none ring-1 ring-white/15 placeholder:font-semibold placeholder:text-white/40 focus:ring-2 focus:ring-white/50" />
              <small className={cx('mt-1 block text-[11.5px]', dup ? 'font-bold text-[#FDA4AF]' : 'text-white/60')}>{dup ? '같은 이름의 스튜디오가 있어요' : isNew ? '2자 이상 · 최대 24자' : '팔로워 ' + Object.keys(S!.followers || {}).length + (S!.verified ? ' · 인증됨' : '')}</small>
            </div>
          </div>
          {f.bio && <p className="relative mt-3 line-clamp-2 text-[13.5px] text-white/80">{f.bio}</p>}
        </section>
        <Box t="상징" sub={f.logo ? '사진 로고를 쓰는 중이에요' : '그림을 고르거나 위 로고를 눌러 사진으로'} right={f.logo ? <button type="button" onClick={() => up({ logo: null })} className="btn sm btn-fill text-bad">사진 빼기</button> : undefined}>
          <div className="grid grid-cols-8 gap-1.5">{EMO.map(e => <button key={e} type="button" aria-label={e} onClick={() => up({ emoji: e, logo: null })} className={cx('press grid aspect-square place-items-center rounded-ctl text-[20px]', f.emoji === e && !f.logo ? 'bg-accsoft ring-2 ring-acctx' : 'bg-fill')}><Gly e={e} /></button>)}</div>
        </Box>
        <Box t="색">
          <div className="grid grid-cols-5 gap-2">{COLS.map(c => { const on = C[0] === c[0] && C[1] === c[1]; return <button key={c.join()} type="button" aria-label="색" onClick={() => up({ col: c })} className={cx('press relative aspect-square overflow-hidden rounded-btn', on && 'ring-2 ring-tx ring-offset-2 ring-offset-bg')} style={{ background: c[1] }}><span className="absolute -left-1/4 -top-1/2 h-[110%] w-[120%] rounded-full" style={{ background: c[0] }} />{on && <Ic n="check" s={16} w={3} className="ed-pop absolute inset-0 m-auto text-white drop-shadow" />}</button> })}</div>
        </Box>
        <Box t="소개">
          <textarea value={f.bio || ''} onChange={e => up({ bio: e.target.value.slice(0, 300) })} rows={3} placeholder="어떤 걸 만드는 스튜디오인지 한두 줄로 · STORE 발견의 '오늘의 스튜디오'에 나와요" className={FIELD + ' resize-none p-3.5 text-[15px] leading-relaxed'} />
          <input value={f.site || ''} onChange={e => up({ site: e.target.value.slice(0, 200) })} inputMode="url" placeholder="사이트 (선택) https://" className={FIELD + ' mt-2 h-11 text-[15px]'} />
        </Box>
        <button type="button" onClick={save} disabled={!dirty || busy || dup || (f.name || '').trim().length < 2} className="btn btn-acc w-full">{busy ? '저장하는 중…' : isNew ? '스튜디오 열기' : dirty ? '저장하기' : '저장했어요'}</button>
        {!isNew && <button type="button" onClick={() => { nav.pop(); setTimeout(() => nav.setSTab('team'), 50); setTimeout(() => window.dispatchEvent(new CustomEvent('e3-team', { detail: 'crew' })), 150) }} className="btn btn-glass w-full"><Ic n="users" s={18} />팀 멤버 · 역할 관리</button>}
        {!isNew && <button type="button" onClick={() => { nav.pop(); setTimeout(() => nav.push({ k: 'studio', fresh: true }), 380) }} className="btn btn-fill w-full"><Ic n="plus" s={18} />스튜디오 하나 더 열기</button>}
      </div>
    </div>
  )
}

function Box({ t, sub, right, children }: { t: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return <section className="card rise rounded-card p-4"><div className="flex items-start justify-between gap-2"><div><h3 className="text-[15.5px] font-extrabold text-tx">{t}</h3>{sub && <p className="mt-0.5 text-[12.5px] text-tx2">{sub}</p>}</div>{right}</div><div className="mt-3">{children}</div></section>
}
