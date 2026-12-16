// DKO 안에서 열렸을 때의 다리: DKO가 이 앱을 같은 주소(…/store/ · …/space/) 안에 띄우면
// 로그인은 DKO와 그대로 이어지고, 여기서 보내는 말(postMessage)로 DKO가 닫기 · 공식 게임 · 충전 · 공유를 처리해요.
// STORE ↔ SPACE는 이제 한 앱이라 서로 오갈 때 DKO를 거치지 않아요.
import { setWorld } from './store'

export const DKO_URL = 'https://overwatche3-6508d.web.app'
/** E3가 올라가 있는 주소: github.io에서 열렸으면 그 저장소 주소, 아니면 지금 운영 중인 thre3ric-space- */
export const APP_URL = (() => { try { if (location.hostname === 'eric1013-pro.github.io') { const seg = location.pathname.split('/')[1]; if (/^thre3ric-(store|space-?)$/.test(seg)) return location.origin + '/' + seg + '/' } } catch { } return 'https://eric1013-pro.github.io/thre3ric-space-/' })()

let embedded: boolean | null = null
export function inDko() {
  if (embedded != null) return embedded
  let q = false
  try { q = new URLSearchParams(location.search).get('embed') === 'dko' || sessionStorage.getItem('t3-embed') === 'dko' } catch { }
  embedded = q && window.parent !== window
  try { if (embedded) sessionStorage.setItem('t3-embed', 'dko') } catch { }
  if (embedded) {
    const R = document.documentElement; R.classList.add('in-dko')
    // 안에 띄운 창(iframe)은 노치 · 홈 바 여백(env)을 0으로 받아요 → DKO가 재서 넘겨준 값을 써요
    try { const P = new URLSearchParams(location.search); const t = P.get('sat'), b = P.get('sab'); if (t) sessionStorage.setItem('t3-sat', t); if (b) sessionStorage.setItem('t3-sab', b)
      const T = sessionStorage.getItem('t3-sat'), B = sessionStorage.getItem('t3-sab'); if (T) R.style.setProperty('--sat', T + 'px'); if (B) R.style.setProperty('--sab', B + 'px') } catch { }
  }
  return embedded
}

// DKO가 다른 주소(github.io ↔ web.app)에서 띄워도 말이 닿게: 알려 준 출처(po)가 DKO 주소일 때만 그쪽으로 보내요
const PARENTS = ['https://eric1013-pro.github.io', 'https://overwatche3-6508d.web.app', 'https://overwatche3-6508d.firebaseapp.com']
let po: string | null = null
const parentOrigin = () => { if (po) return po; try { const q = new URLSearchParams(location.search).get('po') || sessionStorage.getItem('t3-po') || ''; if (PARENTS.includes(q)) { sessionStorage.setItem('t3-po', q); return (po = q) } } catch { } return (po = location.origin === 'null' ? '*' : location.origin) }
const send = (m: any) => { try { window.parent.postMessage(m, parentOrigin()) } catch { } }

/** DKO로 돌아가요: DKO 안이면 창을 닫고, 따로 열었으면 DKO로 가요. */
export function toDko() { if (inDko()) send({ t3: 'close' }); else location.href = DKO_URL }
/** SPACE로 (같은 앱 안에서 화면만 밀려요) */
export function openSpace(hash?: string) { setWorld('space'); if (hash) setTimeout(() => window.dispatchEvent(new CustomEvent('e3-go', { detail: hash })), 380) }
/** STORE로 */
export function openStore(hash?: string) { setWorld('store'); if (hash) setTimeout(() => { if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = hash }, 380) }
export function openMode(k: string) { if (inDko()) send({ t3: 'mode', k }); else window.open(DKO_URL, '_blank') }
export function openShop() { if (inDko()) send({ t3: 'shop' }); else window.open(DKO_URL, '_blank') }

/** DKO가 보내는 "이 화면으로 가 줘"(#/app/ID · #/studio/ID)를 받아요. */
export function listenDko() {
  if (!inDko()) return
  window.addEventListener('message', e => {
    if (e.source !== window.parent || !e.data || typeof e.data !== 'object') return
    if (e.data.t3 === 'go' && typeof e.data.hash === 'string') { if (location.hash === e.data.hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = e.data.hash }
  })
  send({ t3: 'ready' })
}
export const reportHash = (h: string) => { if (inDko()) send({ t3: 'hash', h }) }
/** 첫 화면에서 밀 때: DKO가 이 창 전체를 손가락 따라 옮겨요 */
export const dragDko = (x: number, anim: boolean) => send({ t3: 'drag', x, anim })

/** DKO 채팅 · 커뮤니티로 보내는 카드 (DKO의 공유 카드와 같은 모양: 채팅에서 누르면 이 화면이 열려요) */
export type ShareIt = { k: string; lab: string; t: string; s?: string; text?: string; link: { work?: string; studio?: string } }
export type Room = { id: string; name: string; sub?: string; k?: string }
let q = 0
function ask<T>(m: any, ms = 2500): Promise<T | null> {
  return new Promise(res => {
    const id = ++q; const t = setTimeout(() => { window.removeEventListener('message', f); res(null) }, ms)
    function f(e: MessageEvent) { if (e.source !== window.parent || !e.data || e.data.q !== id) return; clearTimeout(t); window.removeEventListener('message', f); res(e.data as T) }
    window.addEventListener('message', f); send({ ...m, q: id })
  })
}
export async function dkoRooms(): Promise<Room[] | null> { if (!inDko()) return null; const r = await ask<{ list: Room[] }>({ t3: 'rooms' }); return r && Array.isArray(r.list) ? r.list : null }
export async function dkoShare(room: string, it: ShareIt, note: string): Promise<boolean> { const r = await ask<{ ok: boolean }>({ t3: 'share', room, it, note }, 6000); return !!(r && r.ok) }
export function dkoWrite(it: ShareIt, note: string) { send({ t3: 'write', it, note }) }
