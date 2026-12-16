// 예시 데이터 (?demo · 미리보기 주소) — 연결 없이 화면을 둘러볼 수 있어요
import type { Member } from './core'

export const DEMO_ME: Member = { id: 'me', uid: 'me', nick: '트릭이', pos: '올라운더', tier: '다이아몬드', div: 2, dia: 120, bp: 740, mega: 2, drops: 3, dropsK: { gold: 1 }, team: 'zeta', pred: { x3: { w: 'b', s: '3:1', at: Date.now() - 3 * 86400000 } }, pass: { s: 'S1', premium: false, f: [1, 2], p: [] }, pfp: 'avatar', lastSeen: Date.now(), auth: 'admin', coins: 1240, tc: 86, rw: { pts: 13250, all: 21800 }, rwLog: [{ at: Date.now() - 5 * 3600000, n: 10, t: '네온 러너 · 3분 기록 달성', w: 'w7' }, { at: Date.now() - 26 * 3600000, n: 2, t: '픽셀 아트 보드 · 오늘 첫 실행', w: 'w4' }], tcLog: [{ at: Date.now() - 2 * 86400000, n: 100, t: '충전 · 입금 확인 (T7QX2)' }, { at: Date.now() - 86400000, n: -12, t: '픽셀 아트 보드', w: 'w4' }], owned: {}, stApps: ['w2', 'w3'], e3pic: null }
const H = 3600000, D = 86400000
const game = (title: string, bg: string, fg: string) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:${bg};color:${fg};font:600 18px system-ui;display:grid;place-items:center;touch-action:manipulation}b{font-size:64px}button{font:800 20px system-ui;padding:16px 28px;border:0;border-radius:18px;background:${fg};color:${bg}}</style></head><body><div style="text-align:center"><p>${title}</p><b id=n>0</b><p id=h></p><button onclick="n.textContent=++c;localStorage.setItem('c',c);if(c%20===0)parent.postMessage({t3reward:{id:'r'+c,n:3,why:c+'번 탭 달성'}},'*')">탭!</button><p><button id=pb style="font-size:14px;padding:10px 16px;opacity:.85">부스터 · 5 TC</button></p></div><script>var c=+localStorage.getItem('c')||0;n.textContent=c;h.textContent='저장된 점수가 이어져요';pb.onclick=function(){parent.postMessage({t3pay:{id:'b'+Date.now(),n:5,item:'부스터 x3'}},'*')};addEventListener('message',function(e){if(e.data&&e.data.t3payDone){h.textContent=e.data.ok?'부스터 3개 받았어요! 남은 TC '+e.data.bal:'결제를 취소했어요'}if(e.data&&e.data.t3rewardDone){h.textContent=e.data.got?'리워드 +'+e.data.got+'P!':'오늘 리워드 한도예요'}})</script></body></html>`
/** 예시 사진: 그라데이션 풍경 (SVG) */
const photo = (a: string, b: string, c: string, label: string) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="600" cy="140" r="70" fill="${c}" opacity=".9"/><path d="M0 380 Q 200 280 400 360 T 800 330 V500 H0Z" fill="#000" opacity=".25"/><path d="M0 430 Q 260 360 520 420 T 800 410 V500 H0Z" fill="#000" opacity=".35"/><text x="40" y="460" font-family="system-ui" font-weight="900" font-size="44" fill="#fff" opacity=".9">${label}</text></svg>`)
const face = (bg: string, fg: string) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${bg}"/><circle cx="60" cy="48" r="22" fill="${fg}"/><path d="M20 118c4-26 20-40 40-40s36 14 40 40z" fill="${fg}"/></svg>`)

/** 예시 통계: 날마다 연 크루 수 (최근 20일) */
function hist(seed: number, base: number) { const d = Math.floor((Date.now() + 9 * 3600000) / 86400000); const o: Record<string, number> = {}; let s = seed; for (let i = 0; i < 20; i++) { s = (s * 9301 + 49297) % 233280; o['d' + (d - i)] = Math.max(0, Math.round(base * (0.55 + s / 233280) * (1 + (20 - i) / 40))) } return o }
export function demoSeed() {
  const t = Date.now()
  const studios = [
    { id: 's1', name: 'THRE3RIC STUDIO', emoji: '⚡', col: ['#5BAFF9', '#0A1F44'], bio: 'DKO를 만드는 개발 스튜디오. 크루가 매일 여는 앱과 게임을 만들어요.', members: ['me', 'u1'], roles: { me: '리드 · 개발', u1: '기획 · 테스트' }, by: 'me', followers: { u1: t - 12 * D, u2: t - 6 * D, u3: t - 2 * D, u4: t - 5 * H }, verified: true, createdAt: t - 60 * D,
      road: [
        { id: 'r1', t: '멀티 플레이 · 친구와 같이 달리기', d: '크루원 4명까지 같은 트랙에서 실시간으로 달려요.\n방 만들기와 초대 링크도 함께 나와요.', st: 'doing', due: ym(0), p: 64, w: 'w2', pub: true, fans: { u1: t, u2: t }, at: t - 9 * D, up: t - 2 * H, who: ['me', 'u1'], ck: [{ t: '방 만들기', ok: true }, { t: '초대 링크', ok: true }, { t: '동기화 지연 줄이기', ok: false }] },
        { id: 'r2', t: '랭킹 시즌 2', d: '2주마다 바뀌는 시즌과 보상 칭호', st: 'plan', due: ym(1), p: 12, w: 'w1', pub: true, fans: { u3: t }, at: t - 5 * D, who: ['u1'] },
        { id: 'r3', t: '모바일 조작 개선', d: '터치 감도와 진동 피드백을 다듬어요. 베타 테스터를 모집해요!', st: 'test', ph: 'beta', due: ym(0), p: 86, w: 'w2', pub: true, fans: { u3: t }, at: t - 3 * D, who: ['me'], rec: true, cap: 10, ts: { u2: t - D, u4: t - 5 * H }, tb: { kind: 'code', size: 3100, parts: 1, v: 2, at: t - 6 * H, note: '진동 세기 3단계' } },
        { id: 'r6', t: '새 트랙 · 일리오스', d: '바다 위 절벽 코스', st: 'test', ph: 'alpha', due: ym(1), p: 55, w: 'w2', pub: true, fans: { u2: t, u4: t }, at: t - 2 * D, rec: true, cap: 5, ts: {}, tb: null },
        { id: 'r4', t: '튜토리얼', d: '처음 여는 크루를 위한 30초 안내', st: 'done', due: ym(-1), p: 100, w: 'w1', pub: true, fans: { u1: t }, at: t - 20 * D, doneAt: t - 4 * D },
      ] },
    { id: 's2', name: 'NEON LAB', emoji: '🧪', col: ['#22D3EE', '#0D3E7C'], bio: '실험적인 웹 장난감을 만드는 작은 연구소. 매주 하나씩 새 실험을 올려요.', members: ['u2'], by: 'u2', followers: { me: t }, createdAt: t - 30 * D,
      road: [{ id: 'r5', t: '픽셀 보드 실시간 같이 그리기', d: '', st: 'plan', due: ym(2), p: 5, w: 'w4', pub: true, fans: {}, at: t - D }] },
    { id: 's3', name: '질풍 게임즈', emoji: '🔥', col: ['#FF8A3D', '#3A1206'], bio: '짧고 굵은 아케이드 게임. 3분 안에 끝나는 한 판을 만들어요.', members: ['u3'], by: 'u3', followers: { u1: t }, createdAt: t - 12 * D, road: [] },
  ]
  const W = (id: string, studio: string, title: string, cat: string, e: string, c: [string, string], desc: string, o: any = {}) => ({ id, studio, title, cat, kind: 'code', orig: !!o.orig, og: o.og || null, ogSt: o.ogSt || (o.orig ? 'ok' : null), ogAt: o.orig ? t - 3 * D : undefined, cover: { e, c }, desc, tags: o.tags || [], likes: o.likes || {}, stars: o.stars || {}, plays: o.plays || 0, pd: o.pd || {}, ph: hist(id.charCodeAt(1) * 31, Math.max(1, (o.plays || 100) / 120)), pc: { u1: 6, u2: 3, u3: 1, u4: 2 }, ver: o.ver || 1, sales: o.sales || {}, notes: o.notes || [{ v: 1, t: '첫 공개', at: t - 10 * D }], createdAt: o.at || t - 10 * D, updatedAt: o.at || t - 2 * D, pick: !!o.pick, price: o.price || 0, by: { s1: 'me', s2: 'u2', s3: 'u3' }[studio], remix: true, size: 4200, shots: [] })
  const works = [
    W('w1', 's1', '에임 연습장', 'game', '🎯', ['#5BAFF9', '#0A1F44'], '반응 속도와 트래킹을 연습해요.\n하루 3분이면 충분해요.', { orig: true, og: { since: ym(-5), note: '에임 연습을 매일 3분만 하자는 생각에서 시작했어요. 크루 12명과 감도를 맞추고, 튜토리얼까지 다섯 달을 다듬었어요.' }, tags: ['에임', '연습'], likes: { u1: t, u2: t, u3: t }, stars: { u1: 5, u2: 4, u3: 5 }, plays: 1820, pd: { u1: 1, u2: 1, u3: 1 }, pick: true, ver: 3, notes: [{ v: 3, t: '모바일 조작 감도 조절 추가', at: t - 2 * D }, { v: 2, t: '튜토리얼', at: t - 6 * D }, { v: 1, t: '첫 공개', at: t - 12 * D }], at: t - 12 * D }),
    W('w2', 's1', 'DKO 카트', 'game', '🏎️', ['#B9DEFF', '#1579E6'], 'DKO 월드 분위기의 카트 레이싱.\n드리프트로 부스터를 모아요.', { sales: { u3: { at: t - 8 * H, p: 30, c: 'tc' } }, orig: true, og: { since: ym(-3), note: '드리프트 손맛 하나만 보고 시작했어요. 부산 트랙은 팀이 직접 걸어 본 해안 도로를 옮겼어요.' }, tags: ['레이싱', '멀티'], likes: { u1: t, me: t }, stars: { u1: 5, u3: 4 }, plays: 960, ver: 2, notes: [{ v: 2, t: '새 트랙 "부산"', at: t - D }, { v: 1, t: '첫 공개', at: t - 8 * D }], at: t - 8 * D, price: 300 }),
    W('w3', 's1', '내전 팀 짜기', 'tool', '🛠️', ['#5BAFF9', '#0D3E7C'], '실력과 포지션을 보고 공평하게 팀을 나눠 줘요.', { tags: ['내전', '도구'], likes: { u2: t }, stars: { u2: 5 }, plays: 640 }),
    W('w4', 's2', '픽셀 아트 보드', 'art', '🎨', ['#22D3EE', '#0A1F44'], '같이 그리는 32×32 픽셀 보드', { tags: ['아트'], likes: { u3: t }, stars: { u3: 4 }, plays: 210, price: 120, at: t - 3 * H }),
    W('w5', 's2', '패치 노트 뷰어', 'web', '🌐', ['#B9DEFF', '#5BAFF9'], '오버워치 패치 노트를 한곳에 모아 봐요.', { tags: ['오버워치'], plays: 330 }),
    W('w6', 's2', '사운드 실험실', 'lab', '🎵', ['#0D3E7C', '#020814'], '탭하면 음이 쌓이는 작은 신시사이저', { tags: ['음악', '실험'], plays: 120, at: t - 5 * H }),
    W('w7', 's3', '네온 러너', 'game', '🚀', ['#FF8A3D', '#3A1206'], '끝없이 달리는 네온 러너. 3분 기록 도전!', { orig: true, ogSt: 'wait', og: { since: ym(-2), note: '3분 안에 끝나는 한 판을 위해 장애물 패턴을 40가지 만들고 크루 테스트로 20가지만 남겼어요.' }, tags: ['아케이드', '액션'], likes: { u1: t, u4: t }, stars: { u1: 4, u4: 5 }, plays: 540, at: t - 2 * D }),
  ]
  const codes = [...works.map((w, i) => ({ id: w.id, code: game(w.title, ['#020814', '#0A1F44', '#0D3E7C'][i % 3], '#B9DEFF'), n: 1, by: w.by })), { id: 'tb_r3', code: game('DKO 카트 · 베타 v2', '#2E1065', '#F0A6FF'), n: 1, by: 'me' }]
  const members = [{ ...DEMO_ME }, { id: 'u1', nick: '야건', e3pic: face('#0D3E7C', '#B9DEFF') }, { id: 'u2', nick: '보라색오리', e3pic: face('#4A1D6E', '#E9D5FF') }, { id: 'u3', nick: '질풍' }, { id: 'u4', nick: '하늘' }]
  const workcm = [
    { id: 'c1', w: 'w1', uid: 'u1', t: '트래킹 모드 진짜 좋아요. 매일 3판씩 해요', at: t - 5 * H },
    { id: 'c2', w: 'w1', uid: 'u3', t: '감도 저장되면 좋겠어요', at: t - 2 * D, fb: 'idea', st: 'open', ups: { u1: 1 } },
    { id: 'c3', w: 'w2', uid: 'u2', t: '부산 트랙 최고', at: t - 9 * H },
    { id: 'c4', w: 'w2', uid: 'u4', t: '드리프트 중에 가끔 벽을 통과해요', at: t - 3 * H, fb: 'bug', st: 'open', ups: { u1: 1, u2: 1 } },
    { id: 'c5', w: 'w2', uid: 'u2', t: '베타 진동 2단계가 제일 좋아요. 3단계는 너무 세요', at: t - 4 * H, fb: 'idea', st: 'open', ups: {}, bt: 'beta', rd: 'r3' },
    { id: 'n1', w: 'news:s1', uid: 'me', ti: 'DKO 카트 v2 · 부산 트랙', t: '바닷가를 끼고 도는 새 트랙이 열렸어요. 드리프트 구간이 길어서 부스터를 모으기 좋아요!', img: photo('#1579E6', '#0A1F44', '#FFD36B', 'BUSAN'), iw: 800, ih: 500, lk: 'w2', at: t - D, ups: { u1: 1, u2: 1 } },
    { id: 'n2', w: 'news:s2', uid: 'u2', ti: '이번 주 실험: 사운드 실험실', t: '탭할수록 음이 쌓여요. 헤드폰 끼고 해 보세요.', img: photo('#0D3E7C', '#020814', '#22D3EE', 'SOUND LAB'), iw: 800, ih: 500, lk: 'w6', at: t - 5 * H, ups: {} },
    { id: 'n3', w: 'news:s3', uid: 'u3', ti: '네온 러너 첫 공개', t: '3분 기록 도전! 랭킹은 다음 업데이트에서 나와요.', img: null, at: t - 2 * D, ups: { me: 1 } },
    { id: 'c6', w: 'w4', uid: 'me', t: '색 팔레트가 정말 예뻐요. 파스텔도 있으면 좋겠어요', at: t - 2 * D },
    { id: 'c7', w: 'w4', uid: 'u2', re: 'c6', t: '고마워요! 다음 주에 파스텔 팔레트 넣을게요', at: t - 3 * H },
    { id: 't1', w: 'team:s1', uid: 'u1', t: '멀티 방 만들기 테스트해 봤는데 4명까지 잘 돼요', at: t - 6 * H, ups: { me: 'fire' } },
    { id: 't2', w: 'team:s1', uid: 'me', t: '좋아요! 동기화 지연만 줄이면 베타 갈 수 있을 듯', at: t - 5.5 * H, ups: {} },
    { id: 't3', w: 'team:s1', uid: 'u1', t: '카트에 경적 버튼 넣으면 어때요? 누르면 이모지가 머리 위에 떠요', idea: true, at: t - 3 * H, ups: { me: 'up' } },
    { id: 't4', w: 'team:s1', uid: 'u1', t: '[사진]', img: photo('#B9DEFF', '#1579E6', '#fff', 'TRACK SKETCH'), iw: 800, ih: 500, at: t - 2 * H, ups: {} },
  ]
  const it = (id: string, name: string, cat: string, pts: number, o: any = {}) => ({ id, name, cat, pts, on: true, img: null, stock: null, tag: null, desc: '', how: '보관함에 도착한 쿠폰 번호를 매장이나 앱에서 보여 주세요.', ...o })
  const config = [{ id: 't3', rw: { open: true, banner: { t: 'TRICK REWARD 상점 오픈!', s: '게임을 플레이하고, 다양한 리워드를 교환하세요!' }, rate: { first: 10, work: 300, day: 1000 },
    items: [it('i1', '버거 세트 쿠폰', 'food', 15000, { tag: 'limit', stock: 5, desc: '버거 · 감자튀김 · 음료 세트' }), it('i2', '아이스 아메리카노', 'food', 12000, { tag: 'hot' }), it('i3', '앱 마켓 기프트카드 1만원', 'card', 10000), it('i4', '간편결제 포인트 7천원', 'card', 7000, { tag: 'new' }),
      it('i5', '문화상품권 1만원', 'voucher', 7000), it('i6', '배달 쿠폰 1만원', 'voucher', 8000), it('i7', '랜덤 게임 아이템 쿠폰', 'game', 5000, { tag: 'hot' }), it('i8', 'DKO 프리미엄 패스 1주', 'game', 3000, { tag: 'new', stock: 20 })] },
    tc: { bank: '', dotRate: 10 }, look: { today: 'aurora' } }]
  const orders = [
    { id: 'o1', uid: 'u2', nick: '하늘', kind: 't3rw', status: 'pending', item: { id: 'i7', name: '랜덤 게임 아이템 쿠폰', pts: 5000, img: null, cat: 'game' }, pts: 5000, memo: '', code: 'RQ2K8D', createdAt: t - 3 * H },
    { id: 'o2', uid: 'u3', nick: '보라색오리', kind: 't3tc', status: 'pending', tc: 550, won: 5000, depositor: '김보라', code: 'TX81LM', coins: 0, createdAt: t - 5 * H },
    { id: 'o3', uid: 'me', nick: '트릭이', kind: 't3rw', status: 'done', item: { id: 'i2', name: '아이스 아메리카노', pts: 12000, img: null, cat: 'food' }, pts: 12000, code: 'RA9P2Z', gift: { code: '9182-4410-2231', note: '전국 매장에서 써요 · 유효기간 2027. 3. 6' }, doneAt: t - 20 * H, createdAt: t - 2 * D },
  ]
  // DKO 채팅 · 방 · 커뮤니티 예시
  const M = (id: string, uid: string, nick: string, text: string, ago: number, o: any = {}) => ({ id, room: 'all', uid, nick, pos: o.pos || '딜러', tier: o.tier || '다이아몬드', div: 3, text, createdAt: t - ago, ...o })
  const messages = [
    M('m0', 'sys', 'DKO', '어제 내전 MVP는 야건 님!', 26 * H, { sys: 'mvp', body: '7표를 받았어요 · 축하해 주세요' }),
    M('m1', 'u1', '야건', '오늘 밤 10시 내전 하실 분 🔥', 3 * H, { pos: '탱커', tier: '마스터', reacts: { u2: '🔥', u3: '🔥', me: '👍' } }),
    M('m2', 'u2', '보라색오리', '저요! 힐러 자리 비었나요?', 3 * H - 4 * 60000, { pos: '힐러', tier: '플래티넘' }),
    M('m3', 'me', '트릭이', '힐 두 자리 비었어요. 딜러는 꽉 찼어요', 3 * H - 2 * 60000, { pos: '올라운더', replyTo: { id: 'm2', nick: '보라색오리', text: '저요! 힐러 자리 비었나요?' } }),
    M('m4', 'u3', '질풍', '[사진]', 2 * H, { pos: '딜러', tier: '그랜드마스터', img: photo('#1C2541', '#0B132B', '#D97706', 'POTG'), w: 800, h: 450, reacts: { u1: '😂' } }),
    M('m5', 'u4', '하늘', '방금 겐지로 5킬 팟지 떴어요 ㅋㅋ', 2 * H - 60000, { pos: '딜러', tier: '골드' }),
    M('m6', 'u1', '야건', '부산 쟁탈 연습 먼저 한 판 하죠', 40 * 60000, { pos: '탱커', tier: '마스터' }),
    M('m7', 'me', '트릭이', 'E3 STORE에 DKO 카트 v2 올라왔어요! 한 번씩 달려 보세요', 12 * 60000, { pos: '올라운더', shr: { k: 'work', lab: 'E3 STORE', t: 'DKO 카트', s: 'DKO 월드 분위기의 카트 레이싱', link: { work: 'w2' } } }),
  ]
  const rooms = [{ id: 'r1', name: '내전 조율방', desc: '오늘 밤 내전 팀 짜기', by: 'u1', byNick: '야건', members: ['me', 'u1', 'u2', 'u3'], createdAt: t - 3 * D }]
  const P = (id: string, ch: string, uid: string, nick: string, title: string, body: string, ago: number, o: any = {}) => ({ id, ch, uid, nick, title, body, votes: {}, nc: 0, createdAt: t - ago, ...o })
  const cposts = [
    P('p1', 'free', 'u2', '보라색오리', '이번 시즌 힐러 뭐가 제일 좋아요?', '키리코 vs 주노 고민 중이에요. 다들 뭐 하시나요?', 5 * H, { flair: '질문', votes: { u1: 1, me: 1, u3: 1 }, nc: 2 }),
    P('p2', 'clip', 'u3', '질풍', '겐지 4킬 칼날 · 리장 타워', '마지막 튕기기가 킬포인트', 9 * H, { flair: '팟지', imgs: [photo('#0B132B', '#1C2541', '#5BC0DE', 'GENJI 4K')], votes: { u1: 1, u2: 1, u4: 1, me: 1 }, nc: 3 }),
    P('p3', 'tips', 'u1', '야건', '라인하르트 방벽 관리 기본 3가지', '1. 방벽은 아끼는 게 아니라 돌리는 것\n2. 돌진은 퇴로 보고\n3. 화염강타는 방벽 깨기 직전에', 26 * H, { flair: '탱커', votes: { u2: 1, u3: 1, u4: 1, me: 1 }, nc: 5 }),
    P('p4', 'free', 'me', '트릭이', 'DKO 새 버전 미리보기 중이에요', '디자인을 E3와 같은 유리 느낌으로 통일하고 있어요. 써 보고 의견 주세요!', 50 * 60000, { flair: '잡담', votes: { u1: 1 }, nc: 1, shr: { k: 'work', lab: 'E3 STORE', t: 'DKO 카트', s: 'DKO 월드 분위기의 카트 레이싱', link: { work: 'w2' } } }),
  ]
  const ccomments = [
    { id: 'cc1', post: 'p1', ch: 'free', uid: 'u1', nick: '야건', text: '주노 기동성이 미쳤어요', createdAt: t - 4 * H, votes: { me: 1 } },
    { id: 'cc2', post: 'p1', ch: 'free', uid: 'u4', nick: '하늘', text: '키리코 스즈 하나로 팀 살려요', createdAt: t - 3 * H, votes: {} },
    { id: 'cc3', post: 'p4', ch: 'free', uid: 'u1', nick: '야건', text: '탭 바 느낌 좋네요', createdAt: t - 30 * 60000, votes: {} },
  ]
  const st = (uid: string, nick: string, pos: string, tier: string) => ({ uid, nick, pos, tier, div: 3 })
  const parties = [
    { id: 'pa1', title: '다이아 경쟁전 같이 가요', mode: '경쟁전', lo: '플래티넘', hi: '마스터', roles: { 탱커: 0, 딜러: 1, 힐러: 1 }, maxMembers: 5, uid: 'u1', hostNick: '야건', participants: [st('u1', '야건', '탱커', '마스터'), st('u3', '질풍', '딜러', '그랜드마스터'), st('u2', '보라색오리', '힐러', '플래티넘')], createdAt: t - 25 * 60000 },
    { id: 'pa2', title: '빠대 가볍게 한 판', mode: '빠른 대전', roles: { 탱커: 1, 딜러: 0, 힐러: 1 }, maxMembers: 5, uid: 'u4', hostNick: '하늘', participants: [st('u4', '하늘', '딜러', '골드')], createdAt: t - 8 * 60000 },
  ]
  const tonight = new Date(); tonight.setHours(22, 0, 0, 0); const T0 = tonight.getTime() < t ? tonight.getTime() + D : tonight.getTime()
  const events = [
    { id: 'e1', title: 'DKO 정기 내전 · 5대5', type: '내전', size: 5, maxAttendees: 10, start: T0, end: T0 + 2 * H, uid: 'u1', attendees: [st('u1', '야건', '탱커', '마스터'), st('me', '트릭이', '올라운더', '다이아몬드'), st('u2', '보라색오리', '힐러', '플래티넘'), st('u3', '질풍', '딜러', '그랜드마스터')], createdAt: t - D },
    { id: 'e2', title: '부산 쟁탈 집중 연습', type: '연습', size: 6, maxAttendees: 12, start: T0 + 2 * D, end: T0 + 2 * D + 90 * 60000, uid: 'me', attendees: [st('me', '트릭이', '올라운더', '다이아몬드')], createdAt: t - 2 * H },
  ]
  const dd = (id: string, a: string, an: string, ap: string, b: string, bn: string, bp: string, sa: number | null, sb: number | null, ago: number, o: any = {}) => ({ id, type: 'rec', a, aNick: an, aPos: ap, b, bNick: bn, bPos: bp, rule: 'FT5', preds: {}, createdAt: t - ago, ...(sa != null ? { sa, sb, win: sa === sb ? 'draw' : sa > sb! ? a : b, status: 'done', playedAt: t - ago, recAt: t - ago, by: a } : {}), ...o })
  const duels = [
    dd('d1', 'u1', '야건', '탱커', 'u3', '질풍', '딜러', 5, 3, 3 * D), dd('d2', 'u3', '질풍', '딜러', 'me', '트릭이', '올라운더', 5, 4, 2 * D), dd('d3', 'me', '트릭이', '올라운더', 'u4', '하늘', '딜러', 5, 1, D),
    dd('d4', 'u2', '보라색오리', '힐러', 'u4', '하늘', '딜러', 2, 5, 20 * H), dd('d5', 'u1', '야건', '탱커', 'me', '트릭이', '올라운더', 5, 2, 10 * H),
    { id: 'd6', type: 'ch', a: 'u3', aNick: '질풍', aPos: '딜러', b: 'me', bNick: '트릭이', bPos: '올라운더', rule: 'FT7', msg: '겐지 미러 한 판?', status: 'open', preds: { u1: 'a', u2: 'b' }, createdAt: t - 40 * 60000 },
    { id: 'd7', type: 'ch', a: 'u1', aNick: '야건', aPos: '탱커', b: 'u2', bNick: '보라색오리', bPos: '힐러', rule: '50점 데스매치', status: 'accepted', preds: { u3: 'a' }, createdAt: t - 2 * H },
  ]
  const esmatches = [
    { id: 'x1', a: 'zeta', b: 'cr', stage: 'World Finals · 결승', bo: 7, at: t + 5 * H, status: 'open', createdAt: t - D },
    { id: 'x2', a: 't1', b: 'tm', stage: 'World Finals · 준결승', bo: 5, at: t + 2 * D, status: 'open', createdAt: t - D },
    { id: 'x3', a: 'falcons', b: 'zeta', stage: 'World Finals · 8강', bo: 5, at: t - 2 * D, status: 'done', sa: 1, sb: 3, winner: 'b', doneAt: t - 2 * D + 3 * H, createdAt: t - 4 * D },
  ]
  return { studios, works, workcode: codes, members, workcm, accounts: [], config, orders, notifs: [], messages, rooms, cposts, ccomments, channels: [], parties, events, duels, esmatches }
}
function ym(k: number) { const d = new Date(); const x = new Date(d.getFullYear(), d.getMonth() + k, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') }
