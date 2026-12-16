// DKO 크루 앱의 상수 · 모양 — 예전 DKO(index.html)와 같은 값 · 같은 문서 모양을 그대로 써요 (데이터 호환)
export const POS: Record<string, { k: string; ic: string; en: string; short: string; c: string }> = {
  탱커: { k: 'tank', ic: 'shield', en: 'TANK', short: '탱', c: '#5BC0DE' },
  딜러: { k: 'dps', ic: 'sword', en: 'DPS', short: '딜', c: '#F2694B' },
  힐러: { k: 'sup', ic: 'cross', en: 'SUP', short: '힐', c: '#4FD19C' },
  올라운더: { k: 'flex', ic: 'sparkle', en: 'FLEX', short: '플렉스', c: '#F4D6B0' },
}
export const POSES = Object.keys(POS)
export const ROLE_LABEL: Record<string, string> = { 탱커: '돌격', 딜러: '공격', 힐러: '지원' }
export const TIERS: [string, string, number][] = [['브론즈', '#B07A4A', 1], ['실버', '#9AA4B2', 2], ['골드', '#D4AF37', 3], ['플래티넘', '#3FB8AE', 4], ['에메랄드', '#2BC48A', 5],
  ['다이아몬드', '#5D95F5', 6], ['마스터', '#A57BF2', 7], ['그랜드마스터', '#FF5A1A', 8], ['챔피언', '#F0607E', 9]]
export const TIER: Record<string, { c: string; s: number }> = Object.fromEntries(TIERS.map(([n, c, s]) => [n, { c, s }]))
export const HERO_DB: [string, string, string[]][] = [
  ['탱커', '개시자', ['D.Va', '둠피스트', '레킹볼', '윈스턴', '해저드']],
  ['탱커', '투사', ['로드호그', '마우가', '오리사', '자리야']],
  ['탱커', '강건한 자', ['D.Mon', '도미나', '라마트라', '라인하르트', '시그마', '정커퀸']],
  ['딜러', '전문가', ['메이', '바스티온', '솔저: 76', '시메트라', '엠레', '정크랫', '토르비욘']],
  ['딜러', '수색가', ['시에라', '에코', '파라', '프레야']],
  ['딜러', '측면 공격가', ['겐지', '리퍼', '벤데타', '벤처', '시온', '안란', '트레이서']],
  ['딜러', '명사수', ['소전', '애쉬', '위도우메이커', '캐서디', '한조']],
  ['힐러', '전술가', ['루시우', '바티스트', '솜브라', '아나', '제트팩 캣', '젠야타']],
  ['힐러', '의무관', ['라이프위버', '메르시', '모이라', '키리코']],
  ['힐러', '생존왕', ['독트린', '미즈키', '브리기테', '우양', '일리아리', '주노']],
]
export const HEROES = HERO_DB.flatMap(g => g[2])
export const MAP_DB: [string, string, string[]][] = [
  ['호위', '#FF5A1A', ['66번 국도', '감시 기지: 지브롤터', '그림스뵈튼', '도라도', '리알토', '샴발리 수도원', '서킷 로얄', '쓰레기촌', '하바나']],
  ['혼합', '#B98CFF', ['네온 교차로', '눔바니', '미드타운', '블리자드 월드', '아이헨발데', '왕의 길', '파라이수', '할리우드']],
  ['쟁탈', '#4AA8F2', ['남극 반도', '네팔', '리장 타워', '부산', '사모아', '오아시스', '일리오스']],
  ['밀기', '#4FD19C', ['뉴 퀸 스트리트', '루나사피', '이스페란사', '콜로세오']],
  ['플래시포인트', '#F0607E', ['뉴 정크 시티', '수라바사', '아틀리스']],
]
export const MAPS = MAP_DB.flatMap(g => g[2])
export const REACTS = ['❤️', '✅', '😂', '🔥', '👍', '😮']
export const ONLINE_MS = 3 * 60 * 1000
export const ADMINS = [{ id: 'LKH', nick: '야건', rank: '크루장' }, { id: 'Thre3ric', nick: '트릭이', rank: '개발자' }]

/** 채팅 메시지 (messages) — room: 'all'(메인) | 'rm:방ID' */
export type Msg = {
  id: string; room: string; uid: string; nick?: string; pos?: string; tier?: string; div?: number; admin?: boolean
  text?: string; img?: string; w?: number; h?: number; sticker?: string; video?: { u: string; p?: string; w?: number; h?: number; d?: number }
  sys?: string; body?: string; replyTo?: { id: string; nick?: string; text?: string }; mentions?: string[]; reacts?: Record<string, string>
  deleted?: boolean; createdAt: number; sts?: number; shr?: Share; roulette?: any; poll?: any
}
/** 채팅 · 글에 붙는 공유 카드 (DKO ShareCard29) */
export type Share = { k: string; lab?: string; t: string; s?: string; link?: any }
export type Room = { id: string; name: string; desc?: string; by?: string; byNick?: string; members?: string[]; createdAt?: number; last?: number }
/** 커뮤니티 글 (cposts) · 댓글 (ccomments) */
export type CPost = { id: string; ch: string; uid: string; nick?: string; title?: string; body?: string; imgs?: string[]; img?: string; votes?: Record<string, number>; nc?: number; createdAt: number; shr?: Share; poll?: any; tags?: string[]; pin?: boolean; qn?: number; rp?: Record<string, number> }
export type CComment = { id: string; post: string; ch?: string; uid: string; nick?: string; text?: string; img?: string; stk?: string; parent?: string; createdAt: number; votes?: Record<string, number> }

/** 메시지 시간: 휴대폰 시계가 서로 달라도 뒤에 보낸 말이 앞으로 가지 않게 (예전 DKO와 같은 규칙) */
let lastMsg = 0
export const seeMsg = (t: number) => { if (t > lastMsg && t < Date.now() + 120000) lastMsg = t }
export const msgNow = () => Math.max(Date.now(), lastMsg + 1)

export const isOnline = (m?: { lastSeen?: number; stealth?: boolean; auth?: string } | null) => !!m && !(m.stealth && m.auth === 'admin') && Date.now() - (m.lastSeen || 0) < ONLINE_MS
export const hhmm = (t: number) => { const d = new Date(t); const h = d.getHours(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') }
export const dayStart = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
export const dayLabel = (t: number) => { const diff = Math.round((dayStart(Date.now()) - dayStart(t)) / 86400000); if (diff === 0) return '오늘'; if (diff === 1) return '어제'; const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + '일월화수목금토'[d.getDay()] + '요일' }
export const voteSum = (v?: Record<string, number>) => Object.values(v || {}).reduce((a, b) => a + (+b || 0), 0)
