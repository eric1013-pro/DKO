// 데이터 연결: DKO와 같은 Firebase(overwatche3-6508d)의 같은 자리(artifacts/dko-overwatch-crew/public/data)를 읽고 써요.
// 주소에 ?demo 를 붙이면 연결 없이 예시 데이터로 움직여요 (화면 확인 · 테스트용).
import { accountKey, emailOf, padPw, isBanned, type Member } from './core'

export type Unsub = () => void
export interface Backend {
  mode: 'firebase' | 'demo'
  uid: string | null
  restore(): Promise<Member | null>
  login(id: string, pw: string): Promise<Member>
  logout(): Promise<void>
  sub(col: string, cb: (rows: any[]) => void): Unsub
  /** 한 칸이 값과 같은 문서만 (규칙상 본인 것만 읽을 수 있는 컬렉션: orders · notifs) */
  subWhere(col: string, field: string, value: any, cb: (rows: any[]) => void): Unsub
  subDoc(col: string, id: string, cb: (row: any | null) => void): Unsub
  /** 최근 것만: 한 칸 기준 내림차순 n개 (채팅 · 글 목록) — 받은 뒤 오름차순으로 돌려줘요 */
  subRecent(col: string, field: string, n: number, cb: (rows: any[]) => void): Unsub
  /** 한 칸이 값과 같은 문서를 n개까지 (방 메시지 · 댓글) */
  listWhere(col: string, field: string, value: any, n: number): Promise<any[]>
  get(col: string, id: string): Promise<any | null>
  add(col: string, obj: any): Promise<string>
  update(col: string, id: string, patch: any): Promise<void>
  remove(col: string, id: string): Promise<void>
  inc(col: string, id: string, field: string, n: number): Promise<void>
  set(col: string, id: string, obj: any): Promise<void>
  /** 여러 숫자를 한 번에 올리면서 다른 칸도 같이 고쳐요 (점 경로 가능: 'ph.d20430') */
  bump(col: string, id: string, inc: Record<string, number>, patch: any): Promise<void>
}

const CFG = {
  apiKey: 'AIzaSyDSKD8s5zrfSWsakM01pyRmuTRHa7vmZgA',
  authDomain: 'overwatche3-6508d.firebaseapp.com',
  projectId: 'overwatche3-6508d',
  storageBucket: 'overwatche3-6508d.firebasestorage.app',
  messagingSenderId: '462686197585',
  appId: '1:462686197585:web:0a23aee3fa142f149ca570',
}
const P = 'artifacts/dko-overwatch-crew/public/data/'

export class AuthErr extends Error { constructor(public code: string, msg: string) { super(msg) } }

export async function createFirebase(): Promise<Backend> {
  const [{ initializeApp }, A, F] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')])
  const app = initializeApp(CFG)
  const auth = A.getAuth(app)
  const db = F.getFirestore(app)
  const col = (c: string) => F.collection(db, P + c)
  const ref = (c: string, id: string) => F.doc(db, P + c + '/' + id)
  const getMember = async (uid: string) => { const s = await F.getDoc(ref('members', uid)); return s.exists() ? ({ ...(s.data() as any), id: s.id } as Member) : null }
  const B: Backend = {
    mode: 'firebase', uid: null,
    restore: () => new Promise(res => { const off = A.onAuthStateChanged(auth, async u => { off(); if (!u) return res(null); try { const m = await getMember(u.uid); if (!m || isBanned(m)) { if (m) await A.signOut(auth); return res(null) } B.uid = u.uid; res(m) } catch { res(null) } }) }),
    async login(id, pw) {
      const key = accountKey(id); if (!key) throw new AuthErr('empty', 'DKO 아이디를 적어 주세요.')
      let ek = key
      try { const ad = await F.getDoc(ref('accounts', encodeURIComponent(key))); if (!ad.exists()) throw new AuthErr('notFound', '이 아이디로 가입한 DKO 계정이 없어요. DKO 앱에서 먼저 가입해 주세요.'); const d: any = ad.data(); if (d && d.of) ek = d.of }
      catch (e: any) { if (e instanceof AuthErr) throw e; throw new AuthErr('network', '연결이 불안정해요. 잠시 뒤 다시 해 주세요.') }
      try { await A.signInWithEmailAndPassword(auth, emailOf(ek), padPw(pw)) }
      catch (e: any) { if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(e && e.code)) throw new AuthErr('wrong', '비밀번호가 맞지 않아요.'); throw new AuthErr('network', '로그인하지 못했어요. 잠시 뒤 다시 해 주세요.') }
      const m = await getMember(auth.currentUser!.uid)
      if (!m) { await A.signOut(auth); throw new AuthErr('notFound', 'DKO 회원 정보를 찾지 못했어요. DKO 앱에서 한 번 로그인해 주세요.') }
      if (isBanned(m)) { await A.signOut(auth); throw new AuthErr('banned', '운영진이 이용을 잠시 제한했어요.') }
      B.uid = m.id; return m
    },
    async logout() { await A.signOut(auth); B.uid = null },
    sub: (c, cb) => F.onSnapshot(col(c), s => cb(s.docs.map(d => ({ ...(d.data() as any), id: d.id }))), () => cb([])),
    subWhere: (c, f, v, cb) => F.onSnapshot(F.query(col(c), F.where(f, '==', v)), s => cb(s.docs.map(d => ({ ...(d.data() as any), id: d.id }))), () => cb([])),
    subDoc: (c, id, cb) => F.onSnapshot(ref(c, id), s => cb(s.exists() ? { ...(s.data() as any), id: s.id } : null), () => cb(null)),
    subRecent: (c, f, n, cb) => F.onSnapshot(F.query(col(c), F.orderBy(f, 'desc'), F.limit(n)), s => cb(s.docs.map(d => { const x: any = { ...(d.data({ serverTimestamps: 'estimate' }) as any), id: d.id }; if (x.sts && x.sts.toMillis) x.sts = x.sts.toMillis(); return x }).reverse()), () => cb([])),
    listWhere: async (c, f, v, n) => (await F.getDocs(F.query(col(c), F.where(f, '==', v), F.limit(n)))).docs.map(d => ({ ...(d.data() as any), id: d.id })),
    get: async (c, id) => { const s = await F.getDoc(ref(c, id)); return s.exists() ? { ...(s.data() as any), id: s.id } : null },
    // DKO 채팅과 같은 순서 맞추기: 서버 시각(sts)과 내 시각(lt)을 같이 적어요
    add: async (c, o) => (await F.addDoc(col(c), c === 'messages' ? { ...o, sts: F.serverTimestamp(), lt: Date.now() } : o)).id,
    update: (c, id, p) => F.updateDoc(ref(c, id), p),
    remove: (c, id) => F.deleteDoc(ref(c, id)),
    inc: (c, id, f, n) => F.setDoc(ref(c, id), { [f]: F.increment(n) }, { merge: true }),
    set: (c, id, o) => F.setDoc(ref(c, id), o),
    bump: (c, id, inc, p) => F.updateDoc(ref(c, id), { ...p, ...Object.fromEntries(Object.entries(inc).map(([k, n]) => [k, F.increment(n)])) }),
  }
  return B
}

/* ───────── 예시 데이터 (?demo) ───────── */
export function createDemo(seed: () => Record<string, any[]>, me: Member): Backend {
  const data: Record<string, any[]> = seed()
  const subs: Record<string, Set<(r: any[]) => void>> = {}
  const emit = (c: string) => { const L = data[c] || []; (subs[c] || new Set()).forEach(f => f(L.map(x => ({ ...x })))); docSubs.forEach(s => { if (s.c === c) s.cb(L.find(x => x.id === s.id) || null) }) }
  const docSubs = new Set<{ c: string; id: string; cb: (r: any) => void }>()
  const later = (f: () => void) => setTimeout(f, 30)
  const id = () => Math.random().toString(36).slice(2, 12)
  const setPath = (o: any, path: string, v: any) => { const ps = path.split('.'); let t = o; ps.slice(0, -1).forEach(k => { t = t[k] = t[k] || {} }); t[ps[ps.length - 1]] = v }
  const B: Backend = {
    mode: 'demo', uid: null,
    async restore() { if (sessionStorage.getItem('e3-demo-out')) return null; B.uid = me.id; return data.members.find(x => x.id === me.id) },
    async login() { sessionStorage.removeItem('e3-demo-out'); B.uid = me.id; return data.members.find(x => x.id === me.id) },
    async logout() { sessionStorage.setItem('e3-demo-out', '1'); B.uid = null },
    sub(c, cb) { (subs[c] = subs[c] || new Set()).add(cb); later(() => cb((data[c] || []).map(x => ({ ...x })))); return () => subs[c].delete(cb) },
    subWhere(c, f, v, cb) { return B.sub(c, r => cb(r.filter(x => x[f] === v))) },
    subRecent(c, f, n, cb) { return B.sub(c, r => cb(r.sort((a, b) => (a[f] || 0) - (b[f] || 0)).slice(-n))) },
    async listWhere(c, f, v, n) { return (data[c] || []).filter(x => x[f] === v).slice(0, n).map(x => ({ ...x })) },
    subDoc(c, i, cb) { const s = { c, id: i, cb }; docSubs.add(s); later(() => cb((data[c] || []).find(x => x.id === i) || null)); return () => docSubs.delete(s) },
    async get(c, i) { const x = (data[c] || []).find(x => x.id === i); return x ? { ...x } : null },
    async add(c, o) { const nid = id(); (data[c] = data[c] || []).push({ ...o, id: nid }); later(() => emit(c)); return nid },
    async update(c, i, p) { const x = (data[c] || []).find(x => x.id === i); if (!x) throw new Error('없음'); Object.entries(p).forEach(([k, v]) => k.includes('.') ? setPath(x, k, v) : (x[k] = v)); later(() => emit(c)) },
    async remove(c, i) { data[c] = (data[c] || []).filter(x => x.id !== i); later(() => emit(c)) },
    async inc(c, i, f, n) { const x = (data[c] || []).find(x => x.id === i); if (x) x[f] = (+x[f] || 0) + n; later(() => emit(c)) },
    async set(c, i, o) { const L = (data[c] = data[c] || []); const k = L.findIndex(x => x.id === i); if (k >= 0) L[k] = { ...o, id: i }; else L.push({ ...o, id: i }); later(() => emit(c)) },
    async bump(c, i, inc, p) { const x = (data[c] || []).find(x => x.id === i); if (!x) return; Object.entries(p).forEach(([k, v]) => k.includes('.') ? setPath(x, k, v) : (x[k] = v)); Object.entries(inc).forEach(([k, n]) => { const ps = k.split('.'); let t = x; ps.slice(0, -1).forEach(q => { t = t[q] = t[q] || {} }); const last = ps[ps.length - 1]; t[last] = (+t[last] || 0) + n }); later(() => emit(c)) },
  }
  ;(window as any).__t3demo = { data, emit }
  return B
}
