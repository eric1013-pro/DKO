// SPACE 공통: 지금 고른 스튜디오 · 스튜디오 바꾸기 · 스튜디오가 없을 때
import { setSid, useStore } from '@/lib/store'
import { canEdit, type Studio } from '@/lib/core'
import { SpaceAppIcon } from '@/brand/Wordmark'
import { Btn, StudioLogo } from '../kit'
import { Ic } from '../icons'
import { Morph, MenuHead, MenuItem, MenuSep, useMorph } from '../morph'
import { useNav } from '../nav'

export function useCur(): { S?: Studio; mine: Studio[]; ready: boolean } {
  const studios = useStore(s => s.studios), uid = useStore(s => s.uid), sid = useStore(s => s.sid), ready = useStore(s => s.stReady)
  const mine = studios.filter(S => canEdit(uid, false, S))
  return { S: mine.find(S => S.id === sid) || mine[0], mine, ready }
}

/** 스튜디오 바꾸기 (로고 버튼이 그 자리에서 목록으로 늘어나요) */
export function StudioSwitch({ S }: { S: Studio }) {
  const { mine } = useCur()
  const nav = useNav()
  const m = useMorph()
  return (
    <>
      <Btn v="navy" size="lg" label="스튜디오 바꾸기" mref={m.ref} className="!h-11 gap-1.5 !pl-[4px] !pr-2.5" onClick={() => m.open()} icon={<StudioLogo S={S} size={36} />}><Ic n="chevD" s={15} w={2.4} className="text-tx2" /></Btn>
      <Morph m={m} place="anchor" width={280} dim={false} label="스튜디오 바꾸기">
        <MenuHead><b className="block text-[15px] font-extrabold text-tx">내 스튜디오 {mine.length}곳</b><span className="text-[12px] text-tx2">바꾸면 작품 · 로드맵 · 팀이 그 스튜디오로 바뀌어요</span></MenuHead>
        <MenuSep />
        {mine.map((x, i) => <MenuItem key={x.id} i={i} onSelect={() => setSid(x.id)} right={x.id === S.id ? <Ic n="check" s={17} w={2.6} className="text-acctx" /> : undefined}><span className="flex items-center gap-2.5"><StudioLogo S={x} size={26} />{x.name}</span></MenuItem>)}
        <MenuSep />
        <MenuItem i={mine.length} icon="sliders" onSelect={() => nav.push({ k: 'studio' })}>스튜디오 꾸미기 · 설정</MenuItem>
        <MenuItem i={mine.length + 1} icon="plus" onSelect={() => nav.push({ k: 'studio', fresh: true })}>새 스튜디오 열기</MenuItem>
      </Morph>
    </>
  )
}

export function NoStudio({ what }: { what: string }) {
  const nav = useNav()
  return (
    <div className="rise mx-5 mt-2 flex flex-col items-center rounded-hero p-7 text-center card">
      <SpaceAppIcon size={64} />
      <b className="mt-4 text-[19px] font-black text-tx">스튜디오를 먼저 열어요</b>
      <p className="mt-1.5 text-[14px] leading-relaxed text-tx2">{what}은(는) 스튜디오 안에서 해요.<br />이름 · 상징 · 색만 고르면 바로 열려요.</p>
      <Btn v="acc" className="mt-5" icon={<Ic n="plus" s={18} w={2.4} />} onClick={() => nav.push({ k: 'studio', fresh: true })}>스튜디오 열기</Btn>
    </div>
  )
}
