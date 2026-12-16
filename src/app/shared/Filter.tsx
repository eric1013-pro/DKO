// 고급 필터: Liquid Glass 데모의 GlassMenu 예제(라디오 · 체크 · 하위 메뉴)를 E3에 맞게 다듬었어요.
//  - 버튼의 유리가 그대로 메뉴로 자라요 (GlassMenu 'grow')
//  - 정렬(라디오) · 보기(체크: 오리지널 · 무료 · 테스터 모집 · 안 해 본 것 · 별점 4 이상) · 가격대(하위 메뉴)
//  - 켜진 필터는 아래에 칩으로 남고, 칩의 ×로 하나씩 끌 수 있어요
import { type ReactNode } from 'react'
import { useStore } from '@/lib/store'
import { avg, isOrig, nStars, price, recruiting, roadPub, type Studio, type Work } from '@/lib/core'
import { GlassMenu, GlassMenuCheckboxItem, GlassMenuContent, GlassMenuGroup, GlassMenuLabel, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuSeparator, GlassMenuSub, GlassMenuSubContent, GlassMenuSubTrigger, GlassMenuTrigger, GlassMenuItem } from '@/components/liquid-glass/glass-menu'
import { Coin, cx, vib } from '../kit'
import { Ic } from '../icons'

export type F = { orig?: boolean; free?: boolean; test?: boolean; fresh?: boolean; star4?: boolean; pr?: 'any' | 'low' | 'mid' | 'high' }
export const SORTS2: { value: string; label: string; icon: string }[] = [{ value: 'rec', label: '추천순', icon: 'sparkle' }, { value: 'hot', label: '많이 연 순', icon: 'flame' }, { value: 'new', label: '최신순', icon: 'clock' }, { value: 'star', label: '평점순', icon: 'star' }, { value: 'name', label: '이름순', icon: 'text' }]
const CHECKS: [keyof F, string, string][] = [['orig', '오리지널만', 'ribbon'], ['free', '무료만', 'gift'], ['test', '테스터 모집 중', 'flask'], ['fresh', '아직 안 해 본 것', 'eye'], ['star4', '별점 4 이상', 'star']]
const PR: [NonNullable<F['pr']>, string][] = [['any', '전체 가격'], ['low', '1 – 10 TC'], ['mid', '11 – 50 TC'], ['high', '51 TC 이상']]

export const nOn = (f: F) => CHECKS.filter(([k]) => f[k]).length + (f.pr && f.pr !== 'any' ? 1 : 0)
export function applyF(L: Work[], f: F, studios: Studio[], uid: string | null) {
  const testing = new Set(studios.flatMap(S => roadPub(S).filter(recruiting).map(x => x.w).filter(Boolean)) as string[])
  return L.filter(w => {
    const p = price(w)
    if (f.orig && !isOrig(w)) return false
    if (f.free && p) return false
    if (f.test && !testing.has(w.id)) return false
    if (f.fresh && uid && (w.pd || {})[uid] != null) return false
    if (f.star4 && !(nStars(w) && avg(w) >= 4)) return false
    if (f.pr === 'low' && !(p >= 1 && p <= 10)) return false
    if (f.pr === 'mid' && !(p >= 11 && p <= 50)) return false
    if (f.pr === 'high' && !(p > 50)) return false
    return true
  })
}

/** 정렬 · 필터 버튼: 누르면 버튼의 유리가 메뉴로 자라요 */
export function FilterMenu({ f, setF, so, setSo }: { f: F; setF: (f: F) => void; so: string; setSo: (v: string) => void }) {
  const n = nOn(f)
  const cur = SORTS2.find(x => x.value === so) || SORTS2[0]
  const set = (p: Partial<F>) => { setF({ ...f, ...p }); vib(5) }
  return (
    <GlassMenu>
      <GlassMenuTrigger aria-label="정렬 · 필터" className={cx('flt-trig !h-10 !rounded-[12px] !px-3 !text-[13.5px] !font-extrabold', n > 0 && 'on')}>
        <Ic n="sliders" s={16} />{cur.label}{n > 0 && <b className="ml-0.5 grid h-5 min-w-5 place-items-center rounded-[6px] bg-acc px-1 text-[11px] font-black text-white">{n}</b>}
      </GlassMenuTrigger>
      <GlassMenuContent align="end" className="flt-menu !min-w-[244px] !rounded-[22px] !p-1.5">
        <GlassMenuGroup>
          <GlassMenuLabel className="!text-[11.5px] !font-extrabold">정렬</GlassMenuLabel>
          <GlassMenuRadioGroup value={so} onValueChange={(v: any) => { setSo(String(v)); vib(5) }}>
            {SORTS2.map(s => <GlassMenuRadioItem key={s.value} value={s.value} className={ROW}><Ic n={s.icon} s={16} />{s.label}</GlassMenuRadioItem>)}
          </GlassMenuRadioGroup>
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuGroup>
          <GlassMenuLabel className="!text-[11.5px] !font-extrabold">보기</GlassMenuLabel>
          {CHECKS.map(([k, l, ic]) => <GlassMenuCheckboxItem key={k} value={k} checked={!!f[k]} onCheckedChange={(v: boolean) => set({ [k]: v } as Partial<F>)} className={ROW}><Ic n={ic} s={16} />{l}</GlassMenuCheckboxItem>)}
          <GlassMenuSub>
            <GlassMenuSubTrigger className={ROW}><Coin size={16} />가격대<span className="ml-auto text-[12px] font-bold opacity-60">{(PR.find(p => p[0] === (f.pr || 'any')) || PR[0])[1]}</span></GlassMenuSubTrigger>
            <GlassMenuSubContent className="!rounded-[20px] !p-1.5">
              <GlassMenuRadioGroup value={f.pr || 'any'} onValueChange={(v: any) => set({ pr: v })}>
                {PR.map(([k, l]) => <GlassMenuRadioItem key={k} value={k} className={ROW}>{l}</GlassMenuRadioItem>)}
              </GlassMenuRadioGroup>
            </GlassMenuSubContent>
          </GlassMenuSub>
        </GlassMenuGroup>
        {n > 0 && <><GlassMenuSeparator /><GlassMenuItem onClick={() => set({ orig: false, free: false, test: false, fresh: false, star4: false, pr: 'any' })} className={ROW + ' !text-[#FF8A9A]'}><Ic n="x" s={16} />필터 모두 끄기</GlassMenuItem></>}
      </GlassMenuContent>
    </GlassMenu>
  )
}
const ROW = '!h-10 !rounded-[12px] !gap-2.5 !px-3 !text-[14px] !font-semibold'

/** 켜진 필터 칩 (× 로 하나씩 끄기) */
export function FilterChips({ f, setF, extra }: { f: F; setF: (f: F) => void; extra?: ReactNode }) {
  const on: [string, string, Partial<F>][] = [...CHECKS.filter(([k]) => f[k]).map(([k, l, ic]) => [l, ic, { [k]: false }] as [string, string, Partial<F>]), ...(f.pr && f.pr !== 'any' ? [[(PR.find(p => p[0] === f.pr) || PR[0])[1], 'tc', { pr: 'any' }] as [string, string, Partial<F>]] : [])]
  if (!on.length && !extra) return null
  return (
    <div className="no-bar -mx-5 mb-2 flex gap-1.5 overflow-x-auto px-5">
      {on.map(([l, ic, off]) => (
        <button key={l} type="button" onClick={() => { setF({ ...f, ...off }); vib(5) }} className="ed-pop press flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-accsoft pl-2 pr-2.5 text-[12.5px] font-bold text-acctx ring-1 ring-acctx/25">
          {ic === 'tc' ? <Coin size={13} /> : <Ic n={ic} s={13} />}{l}<Ic n="x" s={12} w={2.4} className="opacity-70" />
        </button>
      ))}
      {extra}
    </div>
  )
}

/** 필터 상태를 이 기기에 기억해요 */
export function loadF(key: string): F { try { return JSON.parse(localStorage.getItem('e3-f-' + key) || '{}') || {} } catch { return {} } }
export function saveF(key: string, f: F) { try { localStorage.setItem('e3-f-' + key, JSON.stringify(f)) } catch { } }
export const useFilterData = () => ({ studios: useStore(s => s.studios), uid: useStore(s => s.uid) })
