// @ts-nocheck
// 예전 DKO의 픽셀 캐릭터 · 프로필 사진 그리기 (그대로 옮김: 같은 m.av · m.pfp 값이면 같은 그림)
import { normKey } from './core'
const PASS_TRACK: any[] = []
const passOf = (m: any) => ({ premium: false, f: [], p: [] })
const PAL={
  blue:{m:'#3FA9F5',l:'#9ADBFF',d:'#1E6FB8',g:'#8CF6FF'}, silver:{m:'#AEB8C6',l:'#E6ECF4',d:'#6E7A8C',g:'#8CF6FF'},
  red:{m:'#F0606E',l:'#FFA6AE',d:'#B0303F',g:'#FFE08A'}, green:{m:'#4FCB97',l:'#A4F3D1',d:'#23875F',g:'#F2FFF9'},
  orange:{m:'#FF5A1A',l:'#FFD166',d:'#B86A00',g:'#FFF6D6'}, purple:{m:'#9B7BF2',l:'#CDBEFF',d:'#5E3FB8',g:'#FFD6FF'},
  gold:{m:'#F2C230',l:'#FFF3A8',d:'#A87508',g:'#FFFFFF'}, black:{m:'#3A4152',l:'#6A7489',d:'#1E2330',g:'#FF8A3D'},
  pink:{m:'#F27FB8',l:'#FFC2E0',d:'#B0457E',g:'#FFFFFF'}, emerald:{m:'#2BC48A',l:'#8EF0C7',d:'#147A55',g:'#E8FFF5'}
};
const BW=28, CW=36, CH=40, OX=4, OY=4, CHAR_CACHE=new Map();
/* 히어로: 역할에서 영감을 받은 DKO 오리지널 캐릭터 */
const PX_HEROES=[
  {id:'iron',n:'아이언',t:'강철 기사',role:'탱커',price:300,vars:[['silver','red'],['black','orange'],['gold','red']],desc:'커다란 방패로 팀을 지키는 기사',hand:'shield'},
  {id:'kage',n:'카게',t:'그림자 닌자',role:'딜러',price:300,vars:[['black','orange'],['purple','pink'],['gold','black']],desc:'소리 없이 뒤를 잡는 닌자',back:'katana'},
  {id:'dust',n:'더스트',t:'황야의 총잡이',role:'딜러',price:300,vars:[['orange','red'],['black','silver'],['gold','orange']],desc:'정오가 되면 나타나는 떠돌이 총잡이',hand:'pistol'},
  {id:'sera',n:'세라',t:'필드 메딕',role:'힐러',price:300,vars:[['emerald','silver'],['pink','silver'],['gold','silver']],desc:'전장 어디든 달려가는 의무관',back:'medkit'},
  {id:'owl',n:'아울',t:'정찰 저격수',role:'딜러',price:300,vars:[['green','orange'],['black','red'],['gold','blue']],desc:'높은 곳에서 모든 걸 보는 저격수',back:'rifle'},
  {id:'rook',n:'루크',t:'방벽 메카닉',role:'탱커',price:350,vars:[['blue','orange'],['black','red'],['gold','blue']],desc:'두꺼운 장갑과 방패로 전선을 미는 메카닉',hand:'shield',isNew:1},
  {id:'fang',n:'팽',t:'사이버 늑대',role:'딜러',price:350,vars:[['black','red'],['silver','blue'],['gold','black']],desc:'늑대 투구를 쓴 근접 돌격수',hand:'sword',isNew:1},
  {id:'nova',n:'노바',t:'우주 정찰병',role:'딜러',price:350,vars:[['silver','blue'],['orange','purple'],['gold','emerald']],desc:'궤도에서 내려온 장거리 정찰병',back:'rifle',isNew:1},
  {id:'pulse',n:'펄스',t:'홀로 서포터',role:'힐러',price:350,vars:[['purple','emerald'],['blue','pink'],['gold','purple']],desc:'빛 구슬로 팀을 감싸는 지원가',hand:'staff',isNew:1},
  {id:'gear',n:'기어',t:'전장 정비공',role:'힐러',price:350,vars:[['orange','gold'],['blue','silver'],['gold','black']],desc:'수리 공구 하나로 팀을 다시 세워요',back:'medkit',isNew:1},
  {id:'bit',n:'비트',t:'엑소 파일럿',role:'탱커',price:400,vars:[['orange','blue'],['purple','pink'],['gold','black']],desc:'강화 외골격을 입은 파일럿'},
  {id:'rhythm',n:'리듬',t:'비트메이커',role:'힐러',price:400,vars:[['green','orange'],['blue','pink'],['gold','purple']],desc:'음악으로 팀 사기를 올리는 DJ'},
  {id:'glitch',n:'글리치',t:'해커',role:'딜러',price:400,vars:[['purple','pink'],['black','emerald'],['gold','black']],desc:'시스템을 마음대로 주무르는 해커'},
  {id:'grizz',n:'그리즐',t:'곰 전사',role:'탱커',price:400,vars:[['orange','red'],['silver','blue'],['gold','red']],desc:'곰 가죽을 두른 북쪽의 전사',hand:'axe'},
  {id:'comet',n:'코멧',t:'우주 택배원',role:'딜러',price:450,hidden:true,soon:1,vars:[['silver','orange'],['blue','pink'],['gold','blue']],desc:'은하 어디든 하루 만에 배달해요',back:'jetpack',hand:'pistol'},
  {id:'mochi',n:'모찌',t:'찹쌀 요정',role:'힐러',price:450,hidden:true,soon:1,vars:[['pink','emerald'],['emerald','pink'],['gold','pink']],desc:'말랑한 기운으로 팀을 회복시켜요',hand:'staff'},
  {id:'tide',n:'타이드',t:'심해 잠수부',role:'탱커',price:450,hidden:true,soon:1,vars:[['blue','gold'],['black','orange'],['gold','blue']],desc:'깊은 바다의 압력도 버티는 잠수복',hand:'hammer'},
  {id:'chef',n:'셰프',t:'전장 요리사',role:'힐러',price:450,hidden:true,soon:1,vars:[['red','silver'],['black','gold'],['gold','red']],desc:'따뜻한 한 그릇으로 체력을 채워요',hand:'cup'},
  {id:'tiger',n:'호랑',t:'태권 파이터',role:'딜러',price:450,hidden:true,soon:1,vars:[['orange','red'],['black','blue'],['gold','black']],desc:'호랑이 후드를 쓴 발차기 달인'},
  {id:'volt',n:'볼트',t:'번개 마법사',role:'힐러',price:400,vars:[['blue','gold'],['purple','gold'],['gold','blue']],desc:'번개를 다루는 떠돌이 마법사',hand:'staff'}
];
PX_HEROES.forEach(h=>{ h.hidden0=!!h.hidden; });
const PX_HERO=Object.fromEntries(PX_HEROES.map(h=>[h.id,h]));
const VAR_NAMES=['시그니처','섀도우','골드 에디션'], VAR_PRICE=[0,120,220];
const SKINS={
  'head.basic':{n:'기본 헬멧',free:1},'head.round':{n:'둥근 헬멧',free:1},'head.cat':{n:'고양이 귀'},'head.knight':{n:'DKO 투구'},
  'face.e3':{n:'E3',free:1},'face.smile':{n:'미소',free:1},'face.visor':{n:'바이저',free:1},'face.wink':{n:'윙크'},'face.heart':{n:'하트 눈'},
  'body.basic':{n:'기본 몸',free:1},'body.hoodie':{n:'후드티',free:1},'body.suit':{n:'정장'},'body.armor':{n:'전투 아머'},
  'legs.basic':{n:'기본 다리',free:1},'legs.boots':{n:'부츠',free:1},'legs.hover':{n:'호버 부스터'},
  'deco.none':{n:'없음',free:1},'deco.antenna':{n:'안테나',free:1},'deco.halo':{n:'헤일로'},'deco.crown':{n:'황금 왕관'},'deco.wings':{n:'황금 날개'},'deco.aura':{n:'불꽃 오라'},
  'deco.headset':{n:'게이밍 헤드셋',price:60},'deco.cap':{n:'DKO 캡',price:50},'deco.horns':{n:'악마 뿔',price:80},'deco.flower':{n:'꽃 핀',price:40},
  'color.blue':{n:'블루',free:1},'color.silver':{n:'실버',free:1},'color.red':{n:'레드',free:1},'color.green':{n:'그린',free:1},'color.orange':{n:'오렌지'},'color.purple':{n:'퍼플'},'color.gold':{n:'골드 크롬'},
  'color.black':{n:'옵시디언',price:80},'color.pink':{n:'핑크',price:60},'color.emerald':{n:'에메랄드',price:80},
  'eye.none':{n:'없음',free:1},'eye.shades':{n:'선글라스',price:50},'eye.band':{n:'바이저 밴드',price:60},'eye.mask':{n:'복면',price:60},
  'back.none':{n:'없음',free:1},'back.cape':{n:'영웅 망토',price:90},'back.jetpack':{n:'제트팩',price:120},'back.angel':{n:'천사 날개',price:150},'back.katana':{n:'등 뒤 장검',price:80},'back.guitar':{n:'일렉 기타',price:100},'back.flag':{n:'DKO 깃발',price:70},
  'hand.none':{n:'없음',free:1},'hand.sword':{n:'장검',price:70},'hand.hammer':{n:'로켓 해머',price:110},'hand.staff':{n:'마법 지팡이',price:90},'hand.pistol':{n:'권총',price:60},'hand.shield':{n:'방패',price:90},'hand.cup':{n:'커피 한 잔',price:30},'hand.mic':{n:'마이크',price:50},
  'fx.none':{n:'없음',free:1},'fx.sparkle':{n:'반짝반짝',price:80},'fx.snow':{n:'눈송이',price:70},'fx.hearts':{n:'하트',price:70},'fx.bolt':{n:'전기 스파크',price:110}
};
const SKIN_CATS=[['base','캐릭터'],['var','에디션'],['head','머리'],['face','얼굴'],['body','몸'],['legs','다리'],['color','색상'],['deco','머리 장식'],['eye','눈 장식'],['back','등'],['hand','손'],['fx','효과']];
const ROBOT_ONLY=['head','face','body','legs','color'];
const POS_COLOR={'탱커':'blue','딜러':'red','힐러':'green','올라운더':'silver'};
const isTrick=m=>!!m&&m.auth==='admin'&&normKey(m.loginId)==='thre3ric';
function skinSource(key){ for(let t=1;t<PASS_TRACK.length;t++){ const x=PASS_TRACK[t]; if(x.f&&x.f.t==='skin'&&x.f.id===key) return {lane:'f',t}; if(x.p&&x.p.t==='skin'&&x.p.id===key) return {lane:'p',t}; } return null; }
function ownsSkin(m,key){ const s=SKINS[key]; if(!s) return false; if(s.free||isTrick(m)) return true; if(m&&m.owned&&m.owned['skin:'+key]) return true;
  const src=skinSource(key); if(!src) return false; const P=passOf(m); return src.lane==='f'?P.f.includes(src.t):(P.premium&&P.p.includes(src.t)); }
function ownsHero(m,id){ if(id==='robot') return true; if(!PX_HERO[id]) return false; return isTrick(m)||!!(m&&m.owned&&m.owned['hero:'+id]); }
function ownsVar(m,id,v){ if(!v) return ownsHero(m,id); return isTrick(m)||!!(m&&m.owned&&m.owned['var:'+id+':'+v]); }
function avatarOf(m){
  const a=(m&&m.avatar)||{}; const d={base:'robot',var:0,head:'basic',face:'e3',body:'basic',legs:'basic',deco:'none',eye:'none',back:'none',hand:'none',fx:'none',color:POS_COLOR[m&&m.pos]||'blue'};
  const o={...d,...a};
  SKIN_CATS.forEach(([c])=>{ if(c==='base'||c==='var') return; if(!SKINS[c+'.'+o[c]]) o[c]=d[c]; });
  if(o.base!=='robot'&&!PX_HERO[o.base]) o.base='robot';
  if(!(o.var>=0&&o.var<=2)) o.var=0;
  return o;
}
const heroAv=(id,v)=>({...avatarOf({}),base:id,var:v||0});
const avKey=av=>[av.base,av.var,av.head,av.face,av.body,av.legs,av.deco,av.eye,av.back,av.hand,av.fx,av.color].join('|');

/* ═════════ 캐릭터 그리기 v2 ═════════ */
const SK='#F4C9A0', SKD='#D9A27A', HAIR='#2E2420';
function charCanvas(av,frame){
  const key=avKey(av)+'|'+frame;
  let cv=CHAR_CACHE.get(key); if(cv) return cv;
  cv=document.createElement('canvas'); cv.width=CW; cv.height=CH; const g=cv.getContext('2d'); g.translate(OX,OY);
  const hero=av.base!=='robot'?PX_HERO[av.base]:null;
  const V=hero?hero.vars[av.var||0]:null;
  const P=hero?PAL[V[0]]:(PAL[av.color]||PAL.blue), A=hero?PAL[V[1]]:PAL.orange;
  const r=(x,y,w,h,c)=>{ if(w<=0||h<=0) return; g.fillStyle=c; g.fillRect(x,y,w,h); };
  const mir=(x,y,w,h,c)=>{ r(x,y,w,h,c); r(BW-x-w,y,w,h,c); };
  const cut=(x,y,w,h,n)=>{ for(let i=0;i<n;i++){ g.clearRect(x,y+i,n-i,1); g.clearRect(x+w-(n-i),y+i,n-i,1); g.clearRect(x,y+h-1-i,n-i,1); g.clearRect(x+w-(n-i),y+h-1-i,n-i,1); } };
  const walk=frame[0]==='w'?+frame[1]:-1, jump=frame==='j', odd=frame==='i1'||walk===1||walk===3;
  const fi=jump?5:(frame[0]==='w'?2+walk:+frame[1]||0);
  const hover=!hero&&av.legs==='hover';
  const by=(frame==='i1'?1:0)+((walk===1||walk===3)?-1:0)+(jump?-1:0)+(hover?-1:0);
  const hy=5+by, y0=18+by;
  const la=jump?-3:walk===0?-1:walk===2?1:0, ra=jump?-3:walk===0?1:walk===2?-1:0;
  const back=av.back!=='none'?av.back:(hero&&hero.back)||'none';
  const hand=av.hand!=='none'?av.hand:(hero&&hero.hand)||'none';
  /* 등 */
  if(back==='cape'){ r(7,y0,14,9,'#B0303F'); r(8,y0+9,12,2+(odd?1:0),'#8A2231'); r(7,y0,1,9,'#D04050'); }
  if(back==='jetpack'){ mir(3,y0,4,7,'#6E7A8C'); mir(3,y0,4,1,'#AEB8C6'); mir(4,y0+7,2,odd?3:2,'#FF5A1A'); mir(4,y0+9,2,1,'#FFD166'); }
  if(back==='angel'||(hero&&av.deco==='wings')){ const wy=14+by+((odd||jump)?-2:0); const c1=back==='angel'?'#E6ECF4':'#F2C230', c2=back==='angel'?'#FFFFFF':'#FFF3A8';
    [[2,4],[1,6],[1,7],[1,7],[2,7],[3,7],[4,7],[6,7]].forEach(([a,b],i)=>{ mir(a,wy+i,b-a+1,1,c1); if(i>0&&i<5) mir(a+2,wy+i,Math.max(0,b-a-2),1,c2); }); }
  if(back==='katana'){ for(let i=0;i<16;i++) r(5+i,y0+9-i,1,2,i>12?'#B0303F':'#E6ECF4'); r(17,y0-3,3,1,'#FFD166'); }
  if(back==='guitar'){ for(let i=0;i<11;i++) r(9+i,y0+3-i,1,1,'#6B4A2A'); r(3,y0+3,7,6,'#F0505F'); r(4,y0+4,5,4,'#B0303F'); r(5,y0+5,2,2,'#1E2330'); }
  if(back==='flag'){ r(4,hy-3,1,26,'#AEB8C6'); r(5,hy-3,9,6,'#FF5A1A'); r(6,hy-2,3,1,'#0B0B0D'); r(10,hy,3,1,'#FFFFFF'); }
  if(back==='rifle'){ for(let i=0;i<20;i++) r(1+i,y0+9-Math.floor(i*.65),1,2,'#3A4152'); r(9,y0+1,4,2,'#1E2330'); r(10,y0,2,1,A.m); }
  if(back==='medkit'){ r(3,y0+1,6,7,'#F2F5FA'); r(3,y0+1,6,1,'#FFFFFF'); r(4,y0+4,4,1,P.m); r(5,y0+3,2,3,P.m); }
  if(!hero){
  if(av.deco==='wings'){ const wy=14+by+((odd||jump)?-2:0); [[2,4],[1,6],[1,7],[1,7],[2,7],[3,7],[4,7],[6,7]].forEach(([a,b],i)=>{ mir(a,wy+i,b-a+1,1,'#F2C230'); if(i>0&&i<5) mir(a+2,wy+i,Math.max(0,b-a-2),1,'#FFF3A8'); }); mir(1,wy+2,1,2,'#A87508'); }
  if(hover){ r(9,26+by,10,2,P.d); r(10,28+by,8,1,'#2A3350'); r(11,29+by,6,2,'#FFD166'); r(12,31+by,4,odd?3:2,'#FF5A1A'); r(13,(odd?34:33)+by,2,1,'#F0505F'); }
  else {
    const ldx=jump?-1:walk>=0?[-1,0,1,0][walk]:0, rdx=jump?1:walk>=0?[1,0,-1,0][walk]:0;
    const ll=jump?2:walk===0?1:0, rl=jump?2:walk===2?1:0; const boots=av.legs==='boots';
    r(10+ldx,26,3,6-ll,P.d); r(15+rdx,26,3,6-rl,P.d);
    if(boots){ r(9+ldx,29-ll,5,4,P.l); r(9+ldx,32-ll,5,1,P.m); r(9+ldx,30-ll,5,1,'#F2F5FA'); r(14+rdx,29-rl,5,4,P.l); r(14+rdx,32-rl,5,1,P.m); r(14+rdx,30-rl,5,1,'#F2F5FA'); }
    else { r(9+ldx,31-ll,4,2,'#2A3350'); r(15+rdx,31-rl,4,2,'#2A3350'); }
  }
  const la=jump?-3:walk===0?-1:walk===2?1:0, ra=jump?-3:walk===0?1:walk===2?-1:0;
  let armC=P.d, handC=P.l;
  if(av.body==='hoodie'){ r(8,y0,12,8,P.l); r(8,y0+7,12,1,P.m); r(9,y0,10,1,P.m); r(11,y0+5,6,2,P.m); r(12,y0+1,1,2,'#FFFFFF'); r(15,y0+1,1,2,'#FFFFFF'); armC=P.l; handC=P.m; }
  else if(av.body==='suit'){ r(8,y0,12,8,'#1E2640'); r(8,y0+7,12,1,'#10162A'); r(12,y0,4,3,'#F2F5FA'); r(13,y0+1,2,4,'#FF5A1A'); r(11,y0,1,3,'#2C3760'); r(16,y0,1,3,'#2C3760'); armC='#1E2640'; }
  else if(av.body==='armor'){ r(8,y0,12,8,P.m); r(10,y0+1,8,4,P.l); r(10,y0+4,8,1,P.d); r(13,y0+2,2,2,P.g); r(8,y0+6,12,1,'#FFD166'); r(8,y0+7,12,1,P.d); mir(5,y0-1,4,3,P.l); mir(5,y0+1,4,1,P.d); }
  else { r(8,y0,12,8,P.m); r(8,y0,12,1,P.l); r(8,y0+7,12,1,P.d); r(9,y0+1,1,5,P.l); r(13,y0+3,2,2,P.g); }
  r(6,y0+1+la,2,5,armC); r(6,y0+5+la,2,1,handC); r(20,y0+1+ra,2,5,armC); r(20,y0+5+ra,2,1,handC);
  let sx=7, sw=14;
  if(av.head==='knight'){
    r(6,hy,16,14,P.m); cut(6,hy,16,14,3); r(8,hy,12,1,P.l); r(6,hy+3,16,1,P.l); r(6,hy+13,16,1,'#FFD166');
    r(8,hy+5,12,3,'#0B1020'); r(12,hy+8,4,5,'#0B1020'); r(10,hy+6,2,1,P.g); r(16,hy+6,2,1,P.g);
    r(12,hy-4,4,5,'#FF5A1A'); r(11,hy-3,1,3,'#FF5A1A'); r(16,hy-3,1,3,'#FF5A1A'); r(13,hy-5,2,1,'#FFD166'); r(12,hy-4,1,4,'#FFD166');
    r(19,hy+1,1,2,'#0B0B0D'); r(18,hy+3,1,1,'#0B0B0D');
  } else {
    if(av.head==='round'){ r(6,hy,16,13,P.m); cut(6,hy,16,13,4); r(10,hy,8,1,P.l); r(8,hy+12,12,1,P.d); mir(4,hy+5,2,4,P.d); sx=8; sw=12; }
    else { r(5,hy,18,13,P.m); cut(5,hy,18,13,2); r(7,hy,14,1,P.l); r(5,hy+2,1,8,P.l); r(7,hy+12,14,1,P.d); mir(3,hy+4,2,5,P.d); mir(3,hy+5,1,3,P.l);
      if(av.head==='cat'){ mir(6,hy-1,4,1,P.m); mir(7,hy-2,3,1,P.m); mir(8,hy-3,1,1,P.m); mir(7,hy-1,2,1,'#FF9CA6'); } }
    const sy=hy+3; r(sx,sy,sw,8,'#0B1020'); r(sx,sy,1,1,P.m); r(sx+sw-1,sy,1,1,P.m); r(sx,sy+7,1,1,P.m); r(sx+sw-1,sy+7,1,1,P.m); r(sx+1,sy+1,3,1,'#1C2A4A');
    const G=P.g, cx=14;
    if(av.face==='smile'||av.face==='wink'){ r(cx-4,sy+2,2,2,G); if(av.face==='wink') r(cx+2,sy+3,3,1,G); else r(cx+2,sy+2,2,2,G); r(cx-2,sy+6,4,1,G); r(cx-3,sy+5,1,1,G); r(cx+2,sy+5,1,1,G); }
    else if(av.face==='visor'){ r(cx-5,sy+3,10,2,G); r(cx-5,sy+3,3,1,'#FFFFFF'); }
    else if(av.face==='heart'){ [cx-5,cx+2].forEach(x=>{ r(x,sy+2,1,1,'#FF6F9C'); r(x+2,sy+2,1,1,'#FF6F9C'); r(x,sy+3,3,1,'#FF6F9C'); r(x+1,sy+4,1,1,'#FF6F9C'); }); r(cx-1,sy+6,2,1,G); }
    else { const ex=cx-4, tx=cx+1, y=sy+2; r(ex,y,3,1,G); r(ex,y,1,5,G); r(ex,y+2,3,1,G); r(ex,y+4,3,1,G); r(tx,y,3,1,G); r(tx+2,y,1,5,G); r(tx,y+2,3,1,G); r(tx,y+4,3,1,G); }
  }
  if(av.deco==='antenna'){ r(13,hy-3,2,3,P.d); r(12,hy-5,4,2,P.g); }
  if(av.deco==='halo'){ r(9,hy-5,10,1,'#FFD166'); r(8,hy-4,1,1,'#FFD166'); r(19,hy-4,1,1,'#FFD166'); r(9,hy-3,10,1,'#F0A61E'); }
  if(av.deco==='crown'){ r(8,hy-1,12,2,'#FFD166'); r(8,hy-3,2,2,'#FFD166'); r(13,hy-4,2,3,'#FFD166'); r(18,hy-3,2,2,'#FFD166'); r(8,hy-1,12,1,'#FFF3A8'); r(10,hy,1,1,'#F0505F'); r(13,hy,2,1,'#4AA8F2'); r(17,hy,1,1,'#F0505F'); }

  } else {
    const id=hero.id; const legC=id==='iron'||id==='bit'||id==='rook'?P.d:'#2A3350', bootC=id==='dust'||id==='grizz'?'#6B4A2A':'#1E2330';
    const ldx=jump?-1:walk>=0?[-1,0,1,0][walk]:0, rdx=jump?1:walk>=0?[1,0,-1,0][walk]:0, ll=jump?2:walk===0?1:0, rl=jump?2:walk===2?1:0;
    r(10+ldx,26,3,6-ll,legC); r(15+rdx,26,3,6-rl,legC); r(9+ldx,31-ll,4,2,bootC); r(15+rdx,31-rl,4,2,bootC);
    let sleeve=P.m, torso=P.m;
    if(id==='sera'){ torso='#F2F5FA'; sleeve='#F2F5FA'; }
    if(id==='mochi'||id==='chef'||id==='tiger'){ torso=id==='mochi'?'#FBF6EF':'#F4F6FA'; sleeve=torso; }
    if(id==='volt'){ r(8,y0+6,12,4,P.m); }
    if(id==='dust'){ r(7,y0,14,7,P.m); r(7,y0+2,14,1,A.m); r(7,y0+4,14,1,P.l); }
    else if(id==='bit'){ r(7,y0,14,8,P.m); r(9,y0+1,10,4,P.l); r(12,y0+2,4,2,A.m); r(7,y0+7,14,1,P.d); }
    else { r(8,y0,12,8,torso); r(8,y0,12,1,id==='sera'?'#FFFFFF':P.l); r(8,y0+7,12,1,id==='sera'?'#C9D1DF':P.d); }
    if(id==='iron'){ r(13,y0+2,2,3,A.m); r(8,y0+5,12,1,'#5A4632'); }
    if(id==='kage'){ r(8,y0+5,12,1,A.m); r(10,y0+1,1,4,P.d); }
    if(id==='sera'){ r(13,y0,2,8,P.m); r(9,y0+2,2,2,P.m); }
    if(id==='owl'){ r(8,y0+3,12,1,P.d); r(9,y0+1,2,2,'#6B4A2A'); }
    if(id==='rhythm'){ r(12,y0+2,4,1,'#FFFFFF'); r(13,y0+3,2,3,'#FFFFFF'); r(8,y0+6,12,1,A.m); }
    if(id==='glitch'){ r(10,y0+4,8,3,P.d); r(13,y0+1,2,2,A.m); }
    if(id==='grizz'){ r(8,y0,12,8,P.m); r(9,y0+1,2,6,P.l); r(17,y0+1,2,6,P.l); r(8,y0+5,12,1,A.m); }
    if(id==='volt'){ r(13,y0,2,8,A.m); r(9,y0+3,2,1,A.l); }
    if(id==='rook'){ r(7,y0,14,8,P.m); r(9,y0+2,10,3,P.d); r(12,y0+3,4,1,A.l); mir(5,y0-1,4,3,P.l); r(7,y0+7,14,1,P.d); }
    if(id==='fang'){ r(8,y0+3,12,1,A.m); r(13,y0,2,8,P.d); r(9,y0+5,2,2,A.d); }
    if(id==='nova'){ r(8,y0+2,12,1,A.m); r(10,y0+4,2,2,A.l); r(16,y0+4,2,2,P.d); }
    if(id==='pulse'){ r(12,y0+2,4,4,A.m); r(13,y0+3,2,2,'#FFFFFF'); r(8,y0+7,12,1,A.d); }
    if(id==='gear'){ mir(9,y0,2,4,A.m); r(9,y0+4,10,1,P.d); r(15,y0+5,3,2,A.l); }
    /* v27.3.2 공개 예정 캐릭터 */
    if(id==='comet'){ r(8,y0+2,12,1,A.m); r(12,y0+3,4,3,'#C8964E'); r(12,y0+3,4,1,'#E2B46A'); r(13,y0+4,2,1,'#8A5A2B'); }
    if(id==='mochi'){ r(8,y0+5,12,1,A.m); r(13,y0+1,2,2,P.m); r(8,y0,12,1,'#FFFFFF'); }
    if(id==='tide'){ r(7,y0,14,8,P.m); r(7,y0+2,14,1,'#C9A34A'); r(12,y0+3,4,4,'#C9A34A'); r(13,y0+4,2,2,'#123049'); r(7,y0+7,14,1,P.d); }
    if(id==='chef'){ r(12,y0+1,1,1,'#1E2330'); r(15,y0+1,1,1,'#1E2330'); r(12,y0+3,1,1,'#1E2330'); r(15,y0+3,1,1,'#1E2330'); r(9,y0+5,10,3,A.m); r(9,y0+5,10,1,A.l); r(8,y0,12,1,P.m); }
    if(id==='tiger'){ r(13,y0,2,2,SK); r(12,y0+2,1,1,'#D8DCE4'); r(15,y0+2,1,1,'#D8DCE4'); r(8,y0+5,12,1,'#1A1A1A'); r(12,y0+5,1,3,'#1A1A1A'); r(15,y0+5,1,2,'#1A1A1A'); r(8,y0+3,12,1,P.m); }
    const thick=id==='bit'||id==='iron'||id==='grizz'||id==='rook'||id==='tide';
    r(6-(thick?1:0),y0+1+la,2+(thick?1:0),5,sleeve===P.m?P.d:sleeve); r(6,y0+5+la,2,1,thick?P.d:SK); r(20,y0+1+ra,2+(thick?1:0),5,sleeve===P.m?P.d:sleeve); r(20,y0+5+ra,2,1,thick?P.d:SK);
    const face=(fx,fy,w,h)=>{ r(fx,fy,w,h,SK); r(fx,fy+h-1,w,1,SKD); };
    const eyes=(y,c)=>{ r(11,y,2,2,c||'#1A1F2C'); r(15,y,2,2,c||'#1A1F2C'); r(11,y,1,1,'#FFFFFF'); r(15,y,1,1,'#FFFFFF'); };
    if(id==='iron'){ r(8,hy+1,12,12,P.m); cut(8,hy+1,12,12,2); r(9,hy+1,10,1,P.l); r(10,hy+6,8,1,'#0B1020'); r(13,hy+7,2,3,'#0B1020'); r(8,hy+11,12,1,P.d); r(12,hy-3,4,4,A.m); r(13,hy-5,2,2,A.l); r(11,hy-1,1,2,A.d); }
    else if(id==='kage'){ r(8,hy+1,12,12,P.d); cut(8,hy+1,12,12,3); face(10,hy+5,8,3); r(11,hy+6,2,1,'#1A1F2C'); r(15,hy+6,2,1,'#1A1F2C'); r(10,hy+8,8,3,P.m); r(7,y0-1,14,2,A.m); r(19,y0+1,3,1,A.m); r(21,y0+2+(odd?1:0),2,2,A.m); }
    else if(id==='dust'){ face(9,hy+3,10,9); eyes(hy+6); r(9,hy+9,10,3,A.m); r(9,hy-2,10,4,P.d); r(9,hy+1,10,1,A.l); r(5,hy+2,18,2,P.d); r(5,hy+2,18,1,P.m); }
    else if(id==='sera'){ r(8,hy+1,12,5,P.m); r(8,hy+4,2,7,P.m); r(18,hy+4,2,7,P.m); face(10,hy+4,8,8); eyes(hy+7); r(13,hy+10,2,1,'#C46A5A'); r(10,hy-1,8,3,'#F2F5FA'); r(13,hy-1,2,3,P.m); r(12,hy,4,1,P.m); }
    else if(id==='owl'){ r(8,hy+1,12,12,P.d); cut(8,hy+1,12,12,3); face(10,hy+5,8,6); r(9,hy+5,10,3,'#1A1F2C'); r(10,hy+6,3,1,A.m); r(15,hy+6,3,1,A.m); r(13,hy+9,2,1,'#C46A5A'); r(8,hy+1,12,1,P.m); }
    else if(id==='bit'){ r(7,hy+1,14,12,P.m); cut(7,hy+1,14,12,3); r(9,hy+5,10,4,'#0B1020'); r(10,hy+6,8,1,A.l); r(10,hy+7,3,1,A.m); mir(5,hy+5,2,4,A.m); r(9,hy+1,10,1,P.l); r(13,hy-2,2,3,A.m); }
    else if(id==='rhythm'){ face(9,hy+3,10,9); r(9,hy+1,10,3,HAIR); r(9,hy+3,2,2,HAIR); eyes(hy+7); r(12,hy+10,4,1,'#C46A5A'); r(8,hy,12,1,A.d); mir(6,hy+4,3,6,A.m); mir(6,hy+5,1,4,A.l); }
    else if(id==='glitch'){ r(8,hy+1,12,12,P.m); cut(8,hy+1,12,12,3); face(10,hy+4,8,7); r(9,hy+6,10,2,A.m); r(10,hy+6,3,1,A.l); r(13,hy+9,2,1,'#C46A5A'); r(8,hy+1,12,2,P.d); }
    else if(id==='grizz'){ r(8,hy,12,6,P.m); mir(8,hy-2,3,3,P.m); mir(9,hy-1,1,1,P.d); face(10,hy+5,8,7); eyes(hy+6); r(10,hy+9,8,3,'#6B4A2A'); r(8,hy+5,2,4,P.m); r(18,hy+5,2,4,P.m); r(11,hy+2,6,1,P.d); }
    else if(id==='volt'){ face(10,hy+3,8,9); eyes(hy+6); r(10,hy+9,8,3,'#E6ECF4'); r(9,hy+3,2,6,'#E6ECF4'); r(17,hy+3,2,6,'#E6ECF4'); r(7,hy+2,14,2,P.d); r(10,hy-1,8,3,P.m); r(12,hy-4,5,3,P.m); r(14,hy-6,3,2,P.m); r(13,hy,2,1,A.l); r(14,hy-1,1,1,A.l); }
    else if(id==='rook'){ r(8,hy+1,12,12,P.m); cut(8,hy+1,12,12,2); r(8,hy+1,12,1,P.l); r(9,hy+5,10,3,'#0B1020'); r(10,hy+6,8,1,A.l); r(11,hy+6,2,1,'#FFFFFF'); r(8,hy+11,12,1,P.d); r(18,hy-2,1,3,P.d); r(17,hy-3,3,1,A.m); }
    else if(id==='fang'){ r(8,hy+1,12,12,P.d); cut(8,hy+1,12,12,3); mir(8,hy-2,3,4,P.d); mir(9,hy-1,1,2,A.m); r(9,hy+6,10,2,A.m); r(10,hy+6,3,1,A.l); r(15,hy+6,3,1,A.l); r(10,hy+10,8,2,P.m); r(11,hy+11,1,1,'#FFFFFF'); r(16,hy+11,1,1,'#FFFFFF'); }
    else if(id==='nova'){ r(8,hy,12,1,P.l); r(7,hy+1,1,11,P.l); r(20,hy+1,1,11,P.l); r(8,hy+12,12,1,P.l); face(10,hy+4,8,7); eyes(hy+7); r(10,hy+2,8,2,A.m); r(10,hy+4,2,2,A.m); r(17,hy+2,2,1,'#FFFFFF'); r(18,hy+3,1,1,'#FFFFFF'); r(8,hy+11,12,1,P.m); }
    else if(id==='pulse'){ r(8,hy+1,12,12,P.m); cut(8,hy+1,12,12,3); face(10,hy+4,8,8); eyes(hy+7,A.d); r(13,hy+10,2,1,'#C46A5A'); r(9,hy+1,10,3,P.l); r(13,hy-5,2,2,A.l); r(12,hy-4,4,1,A.m); r(12,hy-6,1,1,A.l); r(15,hy-6,1,1,A.l); }
    else if(id==='comet'){ r(7,hy,14,13,'#BFE9FF'); cut(7,hy,14,13,4); r(8,hy+1,12,1,'#E8F8FF'); face(10,hy+4,8,7); eyes(hy+7); r(13,hy+10,2,1,'#C46A5A'); r(10,hy+2,8,2,HAIR); r(9,hy+2,2,2,'#FFFFFF'); r(7,hy+12,14,1,P.d); r(19,hy-3,1,3,P.d); r(18,hy-5,3,2,A.l); r(19,hy-6,1,1,'#FFFFFF'); }
    else if(id==='mochi'){ r(8,hy+1,12,12,'#FBF7F2'); cut(8,hy+1,12,12,4); r(9,hy+2,10,1,'#FFFFFF'); r(8,hy+10,12,2,'#EFE6DA'); eyes(hy+6); r(9,hy+8,2,1,'#FF9CB5'); r(17,hy+8,2,1,'#FF9CB5'); r(13,hy+9,2,1,'#C46A5A'); r(13,hy-2,1,3,'#3FA548'); r(11,hy-3,2,1,'#57C05A'); r(14,hy-3,2,1,'#57C05A'); r(17,hy+1,2,1,A.l); }
    else if(id==='tide'){ r(7,hy,14,13,'#C9A34A'); cut(7,hy,14,13,3); r(8,hy+1,12,1,'#E6C66A'); r(10,hy+4,8,6,'#7A5A1A'); r(11,hy+5,6,4,'#123049'); r(12,hy+5,2,1,'#5FA8D8'); r(12,hy+7,1,1,'#FFFFFF'); r(15,hy+7,1,1,'#FFFFFF'); mir(8,hy+6,1,1,'#7A5A1A'); r(13,hy-2,2,2,'#7A5A1A'); r(12,hy-3,4,1,'#9C7A2A'); r(7,hy+11,14,2,P.d); }
    else if(id==='chef'){ face(9,hy+4,10,8); eyes(hy+7); r(11,hy+10,6,1,HAIR); r(10,hy+11,2,1,HAIR); r(16,hy+11,2,1,HAIR); r(9,hy+1,10,3,'#F4F6FA'); r(8,hy-4,12,5,'#FFFFFF'); r(9,hy-6,4,2,'#FFFFFF'); r(15,hy-6,4,2,'#FFFFFF'); r(12,hy-7,4,2,'#FFFFFF'); r(8,hy+3,12,1,'#D9DEE8'); r(9,hy+2,10,1,A.m); }
    else if(id==='tiger'){ r(8,hy,12,12,'#F29A2E'); cut(8,hy,12,12,3); mir(8,hy-2,3,3,'#F29A2E'); mir(9,hy-1,1,1,'#FFD9A8'); r(12,hy,1,3,'#2A1A10'); r(15,hy,1,3,'#2A1A10'); r(8,hy+4,2,1,'#2A1A10'); r(18,hy+4,2,1,'#2A1A10'); r(8,hy+7,1,2,'#2A1A10'); r(19,hy+7,1,2,'#2A1A10'); face(10,hy+4,8,7); eyes(hy+6); r(13,hy+9,2,1,'#C46A5A'); r(10,hy+3,8,1,'#E8283F'); r(20,hy+3,2,1,'#E8283F'); r(21,hy+4,1,2,'#E8283F'); }
    else if(id==='gear'){ face(9,hy+4,10,8); r(8,hy+1,12,4,A.m); r(7,hy+4,14,1,A.d); r(12,hy,4,1,A.l); r(10,hy+6,8,2,'#1A1F2C'); r(11,hy+6,2,1,A.l); r(15,hy+6,2,1,A.l); r(12,hy+10,4,1,'#C46A5A'); r(9,hy+9,2,2,HAIR); r(17,hy+9,2,2,HAIR); }
    if(av.deco==='antenna'){ r(13,hy-3,2,3,P.d); r(12,hy-5,4,2,P.g); }
    if(av.deco==='halo'){ r(9,hy-6,10,1,'#FFD166'); r(8,hy-5,1,1,'#FFD166'); r(19,hy-5,1,1,'#FFD166'); r(9,hy-4,10,1,'#F0A61E'); }
    if(av.deco==='crown'){ r(8,hy-1,12,2,'#FFD166'); r(8,hy-3,2,2,'#FFD166'); r(13,hy-4,2,3,'#FFD166'); r(18,hy-3,2,2,'#FFD166'); r(8,hy-1,12,1,'#FFF3A8'); r(13,hy,2,1,'#4AA8F2'); }
  }
  /* 머리·눈 장식 */
  const ey=hero?hy+6:hy+5;
  if(av.deco==='headset'){ r(8,hy-1,12,1,'#1E2330'); mir(5,hy+4,3,5,'#1E2330'); mir(5,hy+5,1,3,'#FF5A1A'); r(17,hy+10,3,1,'#AEB8C6'); }
  if(av.deco==='cap'){ r(8,hy-1,12,3,'#FF5A1A'); r(8,hy-1,12,1,'#FFD166'); r(18,hy+1,5,1,'#B86A00'); r(12,hy,4,1,'#0B0B0D'); }
  if(av.deco==='horns'){ mir(8,hy-2,2,3,'#B0303F'); mir(7,hy-4,2,2,'#F0505F'); }
  if(av.deco==='flower'){ r(18,hy,3,3,'#FF8FB8'); r(19,hy+1,1,1,'#FFD166'); r(17,hy+1,1,1,'#FF8FB8'); }
  if(av.eye==='shades'){ r(9,ey,10,2,'#0B0B0D'); r(10,ey,2,1,'#55638F'); r(15,ey,2,1,'#55638F'); }
  if(av.eye==='band'){ r(8,ey,12,2,'#FF5A1A'); r(9,ey,10,1,'#FFD166'); }
  if(av.eye==='mask'){ r(9,ey+3,10,3,'#1E2330'); r(10,ey+3,8,1,'#3A4152'); }
  /* 손 */
  const hx=20, hh=y0+4+ra;
  if(hand==='sword'){ r(22,hh-10,1,10,'#E6ECF4'); r(21,hh-10,1,9,'#AEB8C6'); r(20,hh,4,1,'#FFD166'); r(21,hh+1,1,2,'#6B4A2A'); }
  if(hand==='hammer'){ r(21,hh-8,1,11,'#6B4A2A'); r(18,hh-12,8,4,'#6E7A8C'); r(18,hh-12,8,1,'#AEB8C6'); r(26,hh-11,1,2,'#FF5A1A'); }
  if(hand==='staff'){ r(21,hh-11,1,15,'#8A5A2B'); r(20,hh-14,3,3,A.l); r(21,hh-13,1,1,'#FFFFFF'); }
  if(hand==='pistol'){ r(21,hh-1,5,2,'#3A4152'); r(21,hh-1,5,1,'#6A7489'); r(21,hh+1,1,2,'#6B4A2A'); }
  if(hand==='shield'){ r(20,y0-2+ra,7,11,'#AEB8C6'); r(21,y0-1+ra,5,9,hero?P.d:'#6E7A8C'); r(22,y0+2+ra,3,3,'#FF5A1A'); r(23,y0+1+ra,1,5,'#FF5A1A'); }
  if(hand==='cup'){ r(21,hh-1,3,3,'#F2F5FA'); r(21,hh-1,3,1,'#6B4A2A'); r(22,hh-3-(odd?1:0),1,1,'#E6ECF4'); }
  if(hand==='mic'){ r(21,hh-3,2,2,'#AEB8C6'); r(21,hh-1,1,3,'#1E2330'); }
  if(hand==='axe'){ r(21,hh-9,1,12,'#6B4A2A'); r(22,hh-9,3,4,'#AEB8C6'); r(25,hh-8,1,2,'#E6ECF4'); }
  /* 효과 */
  if(av.fx==='sparkle'){ [[1,4],[24,8],[3,22],[25,24],[13,-3]].forEach(([x,y],i)=>{ if((i+fi)%2===0){ r(x,y,1,3,'#FFF3A8'); r(x-1,y+1,3,1,'#FFF3A8'); } }); }
  if(av.fx==='snow'){ for(let i=0;i<6;i++){ const x=(i*5+3)%28, y=((i*7+fi*3)%30)-2; r(x,y,1,1,'#FFFFFF'); } }
  if(av.fx==='hearts'){ const yy=hy-2-(fi%3); r(22,yy,1,1,'#F0607E'); r(24,yy,1,1,'#F0607E'); r(22,yy+1,3,1,'#F0607E'); r(23,yy+2,1,1,'#F0607E'); }
  if(av.fx==='bolt'){ const s=fi%2?1:0; r(1+s,10,2,1,'#8CF6FF'); r(2+s,11,1,2,'#8CF6FF'); r(1+s,13,2,1,'#8CF6FF'); r(24-s,16,2,1,'#FFF3A8'); r(25-s,17,1,2,'#FFF3A8'); r(24-s,19,2,1,'#FFF3A8'); }
  g.setTransform(1,0,0,1,0,0);
  const img=g.getImageData(0,0,CW,CH), d=img.data, o=new Uint8ClampedArray(d);
  const Aa=(x,y)=>x>=0&&y>=0&&x<CW&&y<CH&&d[(y*CW+x)*4+3]>0;
  for(let y=0;y<CH;y++) for(let x=0;x<CW;x++){ if(!Aa(x,y)&&(Aa(x-1,y)||Aa(x+1,y)||Aa(x,y-1)||Aa(x,y+1))){ const i=(y*CW+x)*4; o[i]=11; o[i+1]=15; o[i+2]=24; o[i+3]=255; } }
  g.putImageData(new ImageData(o,CW,CH),0,0);
  CHAR_CACHE.set(key,cv); return cv;
}
/* 프로필 이미지용 상반신 */
const PFP_CACHE=new Map();
function pfpSrc(av){ const k=avKey(av); if(PFP_CACHE.has(k)) return PFP_CACHE.get(k);
  const src=charCanvas(av,'i0'); const cv=document.createElement('canvas'); cv.width=24; cv.height=24; const g=cv.getContext('2d');
  g.drawImage(src,6,2,24,24,0,0,24,24); const u=cv.toDataURL(); PFP_CACHE.set(k,u); return u; }
function pfpAv(m){ const p=m&&m.pfp; if(!p||p==='letter') return null; if(p==='avatar'||p==='anim') return avatarOf(m); if(p.startsWith('hero:')){ const [,id,v]=p.split(':'); return PX_HERO[id]?heroAv(id,+v||0):null; } return null; }

export { PAL, CW, CH, PX_HEROES, PX_HERO, SKINS, avatarOf, heroAv, avKey, charCanvas, pfpSrc, pfpAv, ownsSkin, ownsHero }
