// 공유: 받을 곳(채팅방 · DKO 커뮤니티)을 고르고, 한마디를 붙여 밀어서 보내요. 다른 앱 · 링크 복사도 한 번에.
// DKO 안에서 열었으면 내 채팅방 목록이 그대로 나오고 DKO가 대신 보내요(카드 모양 같음 · 누르면 이 화면이 열려요).
// 커뮤니티 글은 DKO 자유 게시판(cposts)에 공유 카드와 함께 올라가요. STORE 앱 화면 · 스튜디오 · 플레이어가 모두 이 창을 써요.
import { useEffect, useState, type ReactNode } from 'react'
import { act, toast } from '@/lib/store'
import { dkoRooms, dkoShare, inDko, type Room, type ShareIt } from '@/lib/bridge'
import { FIELD, Seg, SheetHead, SlideConfirm, cx, vib } from '../kit'
import { Morph, useMorphClose, type MorphCtl } from '../morph'
import { Ic } from '../icons'

const MAIN: Room = { id: 'all', name: 'DKO 메인 채팅', sub: '크루 모두' }

export default function ShareSheet({ m, it, url, head }: { m: MorphCtl; it: ShareIt; url: string; head: ReactNode }) {
  return <Morph m={m} place="sheet" width={460} label="공유하기"><Body it={it} url={url} head={head} open={m.isOpen} /></Morph>
}

function Body({ it, url, head, open }: { it: ShareIt; url: string; head: ReactNode; open: boolean }) {
  const close = useMorphClose()
  const [to, setTo] = useState<'chat' | 'post'>('chat')
  const [note, setNote] = useState(''), [title, setTitle] = useState(it.t)
  const [rooms, setRooms] = useState<Room[] | null>(null), [room, setRoom] = useState('all')
  useEffect(() => { if (!open) return; setNote(''); setTitle(it.t); setRoom('all'); if (inDko()) { setRooms(null); dkoRooms().then(L => setRooms(L && L.length ? L : [MAIN])) } else setRooms([MAIN]) }, [open])
  const R = (rooms || []).find(r => r.id === room) || MAIN
  const sendChat = async () => { const ok = inDko() ? await dkoShare(R.id, it, note) : await act.shareChat(it, note, R.id); if (!ok) throw new Error('fail'); toast(R.name + '에 보냈어요', 'ok'); setTimeout(close, 700) }
  const sendPost = async () => { const ok = await act.shareCommunity(it, title, note); if (!ok) throw new Error('fail'); toast('DKO 커뮤니티에 올렸어요', 'ok'); setTimeout(close, 700) }
  const text = it.t + (it.s ? ' · ' + it.s : '') + '\n' + url
  const other = async () => { try { if (navigator.share) { await navigator.share({ title: it.t, text: (note ? note + '\n' : '') + it.t, url }); return } await navigator.clipboard.writeText((note ? note + '\n' : '') + text); toast('내용을 복사했어요', 'ok') } catch { } }
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요', 'ok'); vib(6) } catch { toast(url) } }
  return (
    <div>
      <SheetHead title="공유하기" sub="받을 곳을 고르고 밀어서 보내요" />
      {/* 받는 사람에게 보일 카드 미리보기 (DKO의 공유 카드와 같은 모양) */}
      <div className="share-prev rise mb-4 flex items-center gap-3 rounded-[18px] p-3">
        <span className="shrink-0">{head}</span>
        <span className="min-w-0 flex-1"><small className="block text-[10.5px] font-black tracking-[0.1em] text-acctx">{it.lab || 'E3 STORE'}</small><b className="block truncate text-[15.5px] font-extrabold text-tx">{it.t}</b>{it.s && <small className="block truncate text-[12px] text-tx2">{it.s}</small>}</span>
        <Ic n="chevR" s={16} className="text-tx3" />
      </div>
      <Seg value={to} onChange={(v: 'chat' | 'post') => { setTo(v); vib(5) }} options={[{ value: 'chat', label: <><Ic n="chat" s={15} />채팅방</> }, { value: 'post', label: <><Ic n="edit" s={15} />커뮤니티 글</> }]} />
      <div key={to} className="swap-in mt-3">
        {to === 'chat' ? (
          <div className="no-bar -mx-1 flex max-h-[min(30vh,240px)] flex-col gap-1 overflow-y-auto px-1" role="radiogroup" aria-label="채팅방">
            {!rooms ? [0, 1, 2].map(i => <div key={i} className="skel h-[52px] rounded-[14px]" />) : rooms.map((r, i) => {
              const on = r.id === room
              return (
                <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => { setRoom(r.id); vib(4) }} className={cx('rise press flex items-center gap-3 rounded-[14px] p-2 text-left ring-1 transition-colors duration-200', on ? 'bg-accsoft ring-acc' : 'ring-transparent')} style={{ ['--d' as string]: i * 30 + 'ms' }}>
                  <span className={cx('grid size-9 shrink-0 place-items-center rounded-[11px] text-[10.5px] font-black', r.id === 'all' ? 'bg-acc text-white' : 'bg-fill text-tx')}>{r.id === 'all' ? 'DKO' : <Ic n="chat" s={17} />}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{r.name}</b>{r.sub && <small className="block truncate text-[12px] text-tx2">{r.sub}</small>}</span>
                  <span className={cx('grid size-[22px] place-items-center rounded-[7px] ring-2 transition-colors', on ? 'bg-acc text-white ring-acc' : 'ring-line')}>{on && <Ic n="check" s={13} w={3} className="ok-pop" />}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <input value={title} onChange={e => setTitle(e.target.value.slice(0, 60))} placeholder="글 제목" className={FIELD + ' h-12 font-bold'} />
        )}
        <div className="relative mt-2.5">
          <textarea value={note} onChange={e => setNote(e.target.value.slice(0, to === 'post' ? 2000 : 200))} rows={to === 'post' ? 3 : 2} placeholder={to === 'post' ? '어떤 점이 좋았는지 크루에게 소개해 주세요 (선택)' : '같이 보낼 한마디 (선택)'} className={FIELD + ' resize-none p-3.5 pr-14 leading-relaxed'} />
          {note && <span className="pointer-events-none absolute bottom-2.5 right-3 text-[11px] font-bold tabular-nums text-tx3">{note.length}/{to === 'post' ? 2000 : 200}</span>}
        </div>
        <div className="mt-3">
          {to === 'chat'
            ? <SlideConfirm key={'c' + room} okLabel="보냈어요" busyLabel="보내는 중" onConfirm={sendChat}>{'밀어서 ' + R.name + '에 보내기'}</SlideConfirm>
            : <SlideConfirm key="p" okLabel="올렸어요" busyLabel="올리는 중" onConfirm={sendPost}>밀어서 DKO 커뮤니티에 올리기</SlideConfirm>}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Quick ic="share" t="다른 앱으로" onClick={other} />
        <Quick ic="link" t="링크 복사" onClick={copy} />
      </div>
    </div>
  )
}
function Quick({ ic, t, onClick }: { ic: string; t: string; onClick: () => void }) {
  return <button type="button" onClick={() => { vib(5); onClick() }} className="press flex h-12 items-center justify-center gap-2 rounded-[14px] bg-fill text-[13.5px] font-bold text-tx ring-1 ring-line"><Ic n={ic} s={17} className="text-acctx" />{t}</button>
}
