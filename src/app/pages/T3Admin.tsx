// THRE3RIC 관리 (운영진): TRICK REWARD 상품 · 주문(교환 보내기 · 충전 확인) · 설정(배너 · 적립률 · 충전 묶음 · 계좌 · 오늘의 앱 배경) · 지급
// 설정은 config/t3 한 문서에 저장돼요 (DKO 규칙상 운영진만 고쳐요).
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { admin, putImg, useStore } from '@/lib/store'
import { ago, won, type Order, type RwItem, type T3Cfg } from '@/lib/core'
import { Avatar, Btn, Coin, Empty, FIELD, Img, Pt, Seg, Select, SheetHead, Switch, cx, nickOf, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { bankLine, bankReady } from '@/config/bank'
import { Morph, useMorph, useMorphClose } from '../morph'
import { editPhoto } from '../PhotoEditor'
import PageHead from './PageHead'
import { ItemArt } from './Reward'

export default function T3Admin({ tab = 'items' }: { tab?: 'items' | 'orders' | 'set' }) {
  const isAdmin = useStore(s => s.isAdmin), orders = useStore(s => s.orders)
  const sc = useRef<HTMLDivElement>(null)
  const [v, setV] = useState(tab)
  const nP = orders.filter(o => o.status === 'pending').length
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="THRE3RIC 관리" at={80} />
      <div className="px-5 pt-[calc(var(--sat)+60px)]">
        <p className="text-[11.5px] font-black tracking-[0.2em] text-tx3">ADMIN</p>
        <h1 className="-mt-0.5 text-[30px] font-black tracking-[-0.03em] text-tx">THRE3RIC 관리</h1>
        {!isAdmin ? <Empty icon="lock" t="운영진만 볼 수 있어요" /> : <>
          <Seg className="mt-4" value={v} onChange={setV} options={[{ value: 'items', label: <><Ic n="gift" s={14} />상품</> }, { value: 'orders', label: <><Ic n="inbox" s={14} />주문</>, n: nP || undefined }, { value: 'set', label: <><Ic n="sliders" s={14} />설정</> }]} />
          <div key={v} className="swap-in mt-4">{v === 'items' ? <Items /> : v === 'orders' ? <Orders /> : <Settings />}</div>
        </>}
      </div>
      <div className="h-[calc(var(--sab)+110px)]" />
    </div>
  )
}

/* ── 상품 ── */
function Items() {
  const cfg = useStore(s => s.cfg)
  const add = useMorph()
  const L = [...cfg.rw.items].sort((a, b) => (a.ord || 0) - (b.ord || 0))
  const move = (id: string, d: number) => { const A = [...L]; const i = A.findIndex(x => x.id === id), j = i + d; if (j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; vib(4); admin.saveCfg(c => ({ ...c, rw: { ...c.rw, items: A.map((x, k) => ({ ...x, ord: k })) } })) }
  return (
    <>
      <Btn v="acc" mref={add.ref} wrap="w-full" className="w-full" icon={<Ic n="plus" s={18} w={2.4} />} onClick={() => add.open()}>상품 추가</Btn>
      <Morph m={add} place="center" width={400} label="상품 추가"><ItemEdit /></Morph>
      <div className="mt-3 flex flex-col gap-2">
        {L.map((x, i) => <ItemRow key={x.id} x={x} i={i} up={() => move(x.id, -1)} down={() => move(x.id, 1)} first={i === 0} last={i === L.length - 1} />)}
        {!L.length && <Empty icon="gift" t="아직 상품이 없어요" sub="위의 [상품 추가]로 첫 상품을 올려요. 사진 · 포인트 · 재고를 정할 수 있어요." />}
      </div>
    </>
  )
}
function ItemRow({ x, i, up, down, first, last }: { x: RwItem; i: number; up: () => void; down: () => void; first: boolean; last: boolean }) {
  const cats = useStore(s => s.cfg.rw.cats)
  const m = useMorph()
  return (
    <div className={cx('card rise flex items-center gap-3 rounded-[20px] p-2.5', x.on === false && 'opacity-55')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
      <span className="w-14 shrink-0 overflow-hidden rounded-[14px]"><ItemArt x={x} h={56} /></span>
      <button ref={m.ref as any} type="button" onClick={() => m.open()} className="min-w-0 flex-1 text-left">
        <b className="block truncate text-[14.5px] font-extrabold text-tx">{x.name}</b>
        <small className="flex items-center gap-1 text-[12px] text-tx2"><Pt size={12} />{x.pts.toLocaleString()} · {(cats.find(c => c.id === x.cat) || { l: x.cat }).l}{x.stock != null ? ' · 재고 ' + x.stock : ''}{x.on === false ? ' · 숨김' : ''}</small>
      </button>
      <span className="flex flex-col gap-1"><button type="button" aria-label="위로" disabled={first} onClick={up} className="press grid size-7 place-items-center rounded-[8px] bg-fill text-tx2 disabled:opacity-30"><Ic n="chevU" s={14} w={2.6} /></button><button type="button" aria-label="아래로" disabled={last} onClick={down} className="press grid size-7 place-items-center rounded-[8px] bg-fill text-tx2 disabled:opacity-30"><Ic n="chevD" s={14} w={2.6} /></button></span>
      <Morph m={m} place="center" width={400} label={x.name}><ItemEdit x={x} /></Morph>
    </div>
  )
}
function ItemEdit({ x }: { x?: RwItem }) {
  const cats = useStore(s => s.cfg.rw.cats)
  const close = useMorphClose()
  const [f, setF] = useState<RwItem>(() => x || { id: 'i' + Date.now().toString(36), name: '', cat: (cats[0] || { id: 'food' }).id, pts: 5000, img: null, stock: null, tag: null, desc: '', how: '', on: true, ord: 999 })
  const [busy, setBusy] = useState(false)
  const up = (p: Partial<RwItem>) => setF(o => ({ ...o, ...p }))
  const photo = async () => { const [file] = await pickFile('image/*'); if (!file) return; const r = await editPhoto(file, { aspect: 4 / 3, max: 640, title: '상품 사진', text: false }); if (r) { setBusy(true); try { up({ img: await putImg(r.url) }) } finally { setBusy(false) } } }
  const save = async () => { if (!f.name.trim() || f.pts <= 0) return; setBusy(true); const ok = await admin.saveCfg(c => ({ ...c, rw: { ...c.rw, items: x ? c.rw.items.map(y => y.id === x.id ? f : y) : [...c.rw.items, { ...f, ord: c.rw.items.length }] } })); setBusy(false); if (ok) { vib([6, 24, 8]); close() } }
  const del = async () => { if (!x) return; setBusy(true); const ok = await admin.saveCfg(c => ({ ...c, rw: { ...c.rw, items: c.rw.items.filter(y => y.id !== x.id) } })); setBusy(false); if (ok) close() }
  return (
    <div>
      <SheetHead title={x ? '상품 고치기' : '상품 추가'} sub="크루가 TRICK 포인트로 바꿔 가는 상품이에요" />
      <button type="button" onClick={photo} className="press relative block w-full overflow-hidden rounded-[18px]"><ItemArt x={f} h={140} /><span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-[10px] bg-black/55 px-2 py-1 text-[12px] font-bold text-white"><Ic n="camera" s={13} />{busy ? '올리는 중' : f.img ? '사진 바꾸기' : '사진 올리기'}</span></button>
      {f.img && <button type="button" onClick={() => up({ img: null })} className="mt-1 text-[12px] font-bold text-tx3">사진 빼고 그림으로</button>}
      <div className="mt-3 flex flex-col gap-2.5">
        <input value={f.name} onChange={e => up({ name: e.target.value.slice(0, 30) })} placeholder="상품 이름 (예: 아이스 아메리카노)" className={FIELD + ' h-11 text-[15px] font-bold'} />
        <div className="flex gap-2">
          <Select label="분류" value={f.cat} onChange={v => up({ cat: v })} options={cats.map(c => ({ value: c.id, label: c.l, icon: c.ic }))} />
          <label className="flex flex-1 items-center gap-1.5 text-[13px] font-bold text-tx2"><Pt size={18} /><input type="number" inputMode="numeric" value={f.pts || ''} onChange={e => up({ pts: Math.max(0, Math.round(+e.target.value || 0)) })} className={FIELD + ' h-11 flex-1 px-3 text-[15px] font-black'} />P</label>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold text-tx2">재고</span>
          <input type="number" inputMode="numeric" value={f.stock == null ? '' : f.stock} onChange={e => up({ stock: e.target.value === '' ? null : Math.max(0, Math.round(+e.target.value)) })} placeholder="제한 없음" className={FIELD + ' h-10 !w-28 px-3 text-[14px]'} />
          <Select label="표시" value={f.tag || 'none'} onChange={v => up({ tag: v === 'none' ? null : v as any })} options={[{ value: 'none', label: '표시 없음' }, { value: 'limit', label: '한정 수량' }, { value: 'new', label: 'NEW' }, { value: 'hot', label: '인기' }]} />
        </div>
        <input value={f.desc || ''} onChange={e => up({ desc: e.target.value.slice(0, 80) })} placeholder="한 줄 설명 (예: 버거 · 감자튀김 · 음료 세트)" className={FIELD + ' h-10 text-[14px]'} />
        <textarea value={f.how || ''} onChange={e => up({ how: e.target.value.slice(0, 200) })} rows={2} placeholder="사용 방법 (예: 보관함의 쿠폰 번호를 매장에서 보여 주세요)" className={FIELD + ' resize-none p-3 text-[14px]'} />
        <Switch label="상점에 보이기" checked={f.on !== false} onChange={v => up({ on: v })} />
      </div>
      <div className="mt-4 flex gap-2">
        {x && <Btn v="fill" className="!text-bad" icon={<Ic n="trash" s={15} />} onClick={del}>지우기</Btn>}
        <Btn v="acc" className="flex-1" wrap="flex-1" disabled={busy || !f.name.trim() || !f.pts} onClick={save}>{busy ? '저장하는 중' : x ? '저장' : '올리기'}</Btn>
      </div>
    </div>
  )
}

/* ── 주문 ── */
function Orders() {
  const orders = useStore(s => s.orders)
  const [k, setK] = useState<'t3rw' | 't3tc'>('t3rw')
  const L = orders.filter(o => o.kind === k).sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || (b.createdAt - a.createdAt))
  const n = (x: string) => orders.filter(o => o.kind === x && o.status === 'pending').length
  return (
    <>
      <Seg size="sm" value={k} onChange={setK} options={[{ value: 't3rw', label: <><Pt size={13} />상품 교환</>, n: n('t3rw') || undefined }, { value: 't3tc', label: <><Coin size={13} />코인 충전</>, n: n('t3tc') || undefined }]} />
      <div key={k} className="swap-in mt-3 flex flex-col gap-2.5">
        {L.map((o, i) => <OrderRow key={o.id} o={o} i={i} />)}
        {!L.length && <Empty icon="inbox" mood="happy" t="주문이 없어요" />}
      </div>
    </>
  )
}
function OrderRow({ o, i }: { o: Order; i: number }) {
  const members = useStore(s => s.members), me = useStore(s => s.me)
  const [mode, setMode] = useState<'none' | 'send' | 'no'>('none')
  const [code, setCode] = useState(''), [note, setNote] = useState(''), [img, setImg] = useState<string | null>(null), [why, setWhy] = useState(''), [busy, setBusy] = useState(false)
  const pend = o.status === 'pending'
  const go = async (f: () => Promise<boolean>) => { setBusy(true); const ok = await f(); setBusy(false); if (ok) setMode('none') }
  const photo = async () => { const [file] = await pickFile('image/*'); if (!file) return; const r = await editPhoto(file, { max: 900, title: '쿠폰 사진', text: false }); if (r) { setBusy(true); try { setImg(await putImg(r.url)) } finally { setBusy(false) } } }
  return (
    <div className={cx('card rise overflow-hidden rounded-[20px]', !pend && 'opacity-70')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-3 p-3">
        {o.kind === 't3rw' ? <span className="w-12 shrink-0 overflow-hidden rounded-[12px]"><ItemArt x={{ img: o.item && o.item.img, cat: (o.item && o.item.cat) || 'gift', name: '' }} h={48} /></span> : <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-accsoft"><Coin size={30} /></span>}
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[14.5px] font-extrabold text-tx">{o.kind === 't3rw' ? (o.item && o.item.name) : (o.tc || 0).toLocaleString() + ' TC · ' + won(o.won || 0)}</b>
          <small className="flex items-center gap-1.5 text-[12px] text-tx2"><Avatar uid={o.uid} size={16} />{o.nick || nickOf(members, o.uid, me)} · {ago(o.createdAt)} · {o.code}</small>
          {o.kind === 't3tc' && <small className="block text-[12px] font-bold text-tx">입금자명 {o.depositor}</small>}
          {o.memo && <small className="block text-[12px] text-tx2">메모 · {o.memo}</small>}
        </span>
        <span className={cx('rounded-[8px] px-2 py-0.5 text-[11px] font-black', pend ? 'bg-[#F5C04A] text-[#3A2400]' : o.status === 'done' ? 'bg-ok/15 text-ok' : 'bg-bad/15 text-bad')}>{pend ? '대기' : o.status === 'done' ? '완료' : '반려'}</span>
      </div>
      {pend && mode === 'none' && <div className="flex gap-2 border-t border-line p-2.5">
        <Btn v="fill" size="md" className="!text-bad" onClick={() => setMode('no')}>{o.kind === 't3rw' ? '반려' : '거절'}</Btn>
        <span className="flex-1" />
        {o.kind === 't3rw' ? <Btn v="acc" size="md" icon={<Ic n="send" s={14} />} onClick={() => setMode('send')}>보내기</Btn> : <Btn v="acc" size="md" disabled={busy} icon={<Ic n="check" s={15} w={2.6} />} onClick={() => go(() => admin.approveTc(o))}>입금 확인 · 넣기</Btn>}
      </div>}
      {mode === 'send' && <div className="swap-in flex flex-col gap-2 border-t border-line p-3">
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="쿠폰 · 기프티콘 번호" className={FIELD + ' h-11 font-mono text-[15px]'} />
        <div className="flex items-center gap-2"><Btn v="fill" size="md" icon={<Ic n="image" s={14} />} onClick={photo}>{img ? '사진 바꾸기' : '쿠폰 사진'}</Btn>{img && <span className="h-10 w-14 overflow-hidden rounded-[8px]"><Img src={img} className="size-full object-cover" /></span>}</div>
        <input value={note} onChange={e => setNote(e.target.value)} placeholder="안내 (유효기간 · 쓰는 곳)" className={FIELD + ' h-10 text-[14px]'} />
        <div className="flex gap-2"><Btn v="fill" size="md" onClick={() => setMode('none')}>취소</Btn><Btn v="acc" size="md" className="flex-1" wrap="flex-1" disabled={busy || (!code.trim() && !img)} onClick={() => go(() => admin.sendGift(o, { code, img, note }))}>{busy ? '보내는 중' : '보관함으로 보내기'}</Btn></div>
        <p className="text-[11.5px] text-tx3">주문은 그 크루와 운영진만 볼 수 있어요.</p>
      </div>}
      {mode === 'no' && <div className="swap-in flex flex-col gap-2 border-t border-line p-3">
        <input value={why} onChange={e => setWhy(e.target.value)} placeholder={o.kind === 't3rw' ? '반려 사유 (포인트는 자동으로 돌려줘요)' : '거절 사유 (예: 입금이 확인되지 않았어요)'} className={FIELD + ' h-11 text-[14px]'} />
        <div className="flex gap-2"><Btn v="fill" size="md" onClick={() => setMode('none')}>취소</Btn><Btn v="bad" size="md" className="flex-1" wrap="flex-1" disabled={busy || why.trim().length < 2} onClick={() => go(() => admin.reject(o, why))}>{o.kind === 't3rw' ? '반려하고 돌려주기' : '거절'}</Btn></div>
      </div>}
      {o.status === 'done' && o.gift && o.gift.code && <p className="border-t border-line px-3 py-2 font-mono text-[12.5px] text-tx2">{o.gift.code}</p>}
    </div>
  )
}

/* ── 설정 ── */
function Settings() {
  const cfg = useStore(s => s.cfg)
  const [f, setF] = useState<T3Cfg>(cfg)
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(f) !== JSON.stringify(cfg)
  const rw = (p: Partial<T3Cfg['rw']>) => setF(o => ({ ...o, rw: { ...o.rw, ...p } }))
  const tc = (p: Partial<T3Cfg['tc']>) => setF(o => ({ ...o, tc: { ...o.tc, ...p } }))
  const look = (p: Partial<T3Cfg['look']>) => setF(o => ({ ...o, look: { ...o.look, ...p } }))
  const bgPhoto = async () => { const [file] = await pickFile('image/*'); if (!file) return; const r = await editPhoto(file, { aspect: 3 / 4, max: 900, title: '오늘의 앱 배경', text: false }); if (r) { setBusy(true); try { look({ today: 'photo', todayImg: await putImg(r.url) }) } finally { setBusy(false) } } }
  return (
    <div className="flex flex-col gap-3">
      <Box t="TRICK REWARD 상점">
        <Switch label="상점 열기" checked={f.rw.open} onChange={v => rw({ open: v })} />
        <input value={f.rw.banner.t} onChange={e => rw({ banner: { ...f.rw.banner, t: e.target.value.slice(0, 30) } })} placeholder="배너 제목" className={FIELD + ' mt-2 h-10 text-[14px] font-bold'} />
        <input value={f.rw.banner.s} onChange={e => rw({ banner: { ...f.rw.banner, s: e.target.value.slice(0, 60) } })} placeholder="배너 설명" className={FIELD + ' mt-2 h-10 text-[13.5px]'} />
      </Box>
      <Box t="적립률 (TRICK 포인트)">
        {([['first', '하루 첫 실행'], ['work', '작품 하나 · 하루 한도'], ['day', '모두 합쳐 · 하루 한도']] as const).map(([k, l]) => (
          <label key={k} className="flex items-center justify-between gap-2 py-1 text-[13.5px] font-bold text-tx2">{l}<span className="flex items-center gap-1"><input type="number" inputMode="numeric" value={f.rw.rate[k]} onChange={e => rw({ rate: { ...f.rw.rate, [k]: Math.max(0, Math.round(+e.target.value || 0)) } })} className={FIELD + ' h-10 !w-28 px-3 text-right text-[14px] font-black'} />P</span></label>
        ))}
      </Box>
      <Box t="THRE3RIC COIN 충전">
        {f.tc.packs.map((p, i) => (
          <div key={i} className="flex items-center gap-1.5 py-1">
            <Coin size={18} /><input type="number" value={p.tc} onChange={e => tc({ packs: f.tc.packs.map((q, j) => j === i ? { ...q, tc: Math.max(1, +e.target.value || 0) } : q) })} className={FIELD + ' h-10 !w-20 px-2 text-[14px] font-bold'} />
            <span className="text-[12px] text-tx3">+덤</span><input type="number" value={p.bonus || 0} onChange={e => tc({ packs: f.tc.packs.map((q, j) => j === i ? { ...q, bonus: Math.max(0, +e.target.value || 0) } : q) })} className={FIELD + ' h-10 !w-16 px-2 text-[14px]'} />
            <input type="number" value={p.won} onChange={e => tc({ packs: f.tc.packs.map((q, j) => j === i ? { ...q, won: Math.max(0, +e.target.value || 0) } : q) })} className={FIELD + ' h-10 flex-1 px-2 text-right text-[14px]'} /><span className="text-[12px] text-tx3">원</span>
            <button type="button" aria-label="빼기" onClick={() => tc({ packs: f.tc.packs.filter((_, j) => j !== i) })} className="press grid size-8 place-items-center rounded-[9px] text-tx3"><Ic n="x" s={14} /></button>
          </div>
        ))}
        <button type="button" onClick={() => tc({ packs: [...f.tc.packs, { tc: 100, won: 1000 }] })} className="press mt-1 flex items-center gap-1 text-[13px] font-bold text-acctx"><Ic n="plus" s={14} />묶음 추가</button>
        <div className="mt-2 flex items-start gap-2 rounded-[12px] bg-fill px-3 py-2.5 text-[12.5px] leading-relaxed text-tx2"><Ic n="info" s={15} className="mt-0.5 shrink-0 text-acctx" /><span>입금 계좌는 저장소의 <code className="rounded-[5px] bg-bg/60 px-1 text-[11.5px] text-tx">src/config/bank.ts</code> 파일에서 직접 적어요. 지금: <b className={bankReady() ? 'text-ok' : 'text-[#F5C04A]'}>{bankReady() ? bankLine() : '비어 있어요 (충전 요청이 잠겨 있어요)'}</b></span></div>
        <label className="mt-2 flex items-center justify-between text-[13.5px] font-bold text-tx2">1 TC를 D-ot 몇 개로?<input type="number" value={f.tc.dotRate} onChange={e => tc({ dotRate: Math.max(1, Math.round(+e.target.value || 1)) })} className={FIELD + ' h-10 !w-24 px-3 text-right text-[14px] font-black'} /></label>
      </Box>
      <Box t="오늘의 앱 배경">
        <div className="grid grid-cols-5 gap-1.5">{(['aurora', 'mesh', 'waves', 'stars', 'photo'] as const).map(k => (
          <button key={k} type="button" onClick={() => k === 'photo' ? bgPhoto() : look({ today: k })} className={cx('press flex flex-col items-center gap-1 rounded-[12px] p-1.5 text-[11px] font-bold', f.look.today === k ? 'bg-accsoft text-acctx ring-1 ring-acc' : 'bg-fill text-tx2')}>
            <span className={cx('h-10 w-full overflow-hidden rounded-[8px]', 'bgp-' + k)}>{k === 'photo' && f.look.todayImg && <Img src={f.look.todayImg} className="size-full object-cover" />}</span>{({ aurora: '오로라', mesh: '물결 면', waves: '파도', stars: '별빛', photo: busy ? '올리는 중' : '사진' })[k]}
          </button>))}</div>
      </Box>
      <Grant />
      <div className="sticky bottom-[calc(var(--sab)+96px)] z-10"><Btn v="acc" className="w-full" wrap="w-full" disabled={!dirty || busy} onClick={async () => { setBusy(true); await admin.saveCfg(() => f); setBusy(false) }}>{dirty ? '설정 저장' : '저장됨'}</Btn></div>
    </div>
  )
}
function Box({ t, children }: { t: string; children: ReactNode }) { return <div className="card rounded-[20px] p-3.5"><b className="mb-2 block text-[14px] font-extrabold text-tx">{t}</b>{children}</div> }

/** 지급: 크루를 닉네임으로 찾아 THRE3RIC COIN · TRICK 포인트 보내기 */
function Grant() {
  const members = useStore(s => s.members)
  const [q, setQ] = useState(''), [uid, setUid] = useState<string | null>(null), [k, setK] = useState<'tc' | 'pts'>('pts'), [n, setN] = useState(1000), [why, setWhy] = useState(''), [busy, setBusy] = useState(false)
  const L = useMemo(() => q.trim() ? Object.values(members).filter(m => (m.nick || '').toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5) : [], [q, members])
  const sel = uid ? members[uid] : null
  return (
    <Box t="지급 (이벤트 · 보상)">
      {sel ? <div className="flex items-center gap-2 rounded-[12px] bg-fill p-2"><Avatar m={sel} size={28} /><b className="flex-1 text-[14px] text-tx">{sel.nick}</b><button type="button" onClick={() => setUid(null)} className="text-[12px] font-bold text-tx3">바꾸기</button></div>
        : <><input value={q} onChange={e => setQ(e.target.value)} placeholder="닉네임으로 찾기" className={FIELD + ' h-10 text-[14px]'} />{L.map(m => <button key={m.id} type="button" onClick={() => { setUid(m.id); setQ('') }} className="press-soft mt-1 flex w-full items-center gap-2 rounded-[10px] p-1.5 text-left"><Avatar m={m} size={24} /><span className="text-[13.5px] font-bold text-tx">{m.nick}</span></button>)}</>}
      <div className="mt-2 flex items-center gap-2"><Seg size="sm" value={k} onChange={setK} options={[{ value: 'pts', label: <><Pt size={13} />포인트</> }, { value: 'tc', label: <><Coin size={13} />코인</> }]} /><input type="number" value={n} onChange={e => setN(Math.round(+e.target.value || 0))} className={FIELD + ' h-10 !w-28 px-3 text-right text-[14px] font-black'} /></div>
      <input value={why} onChange={e => setWhy(e.target.value.slice(0, 40))} placeholder="사유 (예: 12월 랭킹 1위)" className={FIELD + ' mt-2 h-10 text-[14px]'} />
      <Btn v="soft" size="md" className="mt-2 w-full" disabled={!uid || !n || busy} onClick={async () => { setBusy(true); const ok = await admin.grant(uid!, k, n, why); setBusy(false); if (ok) { setWhy(''); vib([6, 24, 8]) } }}>{busy ? '보내는 중' : '보내기'}</Btn>
    </Box>
  )
}
