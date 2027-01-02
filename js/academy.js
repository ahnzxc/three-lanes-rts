// 학회의 표본 도감 연구실과 공간 왜곡기, 주문 절대영도, 시간 격리, 샐러맨더 소환, 빙벽 조형, 결정화, 차원 단층 개방. 수치는 config.js의 BUILDINGS와 SPELLS
// t.study: 연구실이 센 것 {병종: 죽은 수}. 건물에 있으므로 부서지면 함께 사라짐. t.cast: 왜곡기의 시전이 끝날 때까지 남은 시간, t.marks: 겨눈 유닛
// u.dizzy: 공간 멀미(다시 왜곡되지 않음)가 남은 시간, u.aimed: 왜곡기에 겨눠져 있는지(표시용), u.iso: 시간 격리가 남은 시간, u.isoGuard: 다시 격리되지 않는 시간, u.encase: 결정화가 남은 시간, u.rime과 u.bitter: 절대영도와 빙벽의 더 강한 빙결이 남은 시간
const ACADEMY_SPELLS=['abszero','isolate','salamander','iceform','encase','fault'],SPOT_SPELLS=['salamander','iceform','fault','elquines'];
const isCart=u=>{const st=UNITS[u.kind];return!!(st&&(st.cargo||st.cart||st.tribute))}; // 마차와 수레
const warded=u=>typeof hasLeadWard=='function'&&hasLeadWard(u);

// ---- 표본 도감 연구실 ----
const studyNeed=k=>{const s=BUILDINGS.observatory.study;return s.needs[k]||s.need};
const studyDone=t=>Object.keys(t.study||{}).filter(k=>t.study[k]>=studyNeed(k));
// 이번에 쓰러진 유닛을 셈. 환영, 관측 구체, 시간이 다 되어 사라진 것, 삼켜진 것은 제외하고 자폭은 셈. 길은 상관없음
function studyDeaths(towers){
 for(const t of towers){const s=BUILDINGS[t.kind].study;if(!s||!built(t))continue;
  for(const u of S.units){
   if(u.side===t.side||u.hp>0||u.phantom||isOrb(u)||u.went||u.gone||u.fade||u.eaten||u.merged||dist(u,t)>rangeOf(t)+u.r)continue;
   t.study=t.study||{};const n=t.study[u.kind]||0,need=studyNeed(u.kind);if(n>=need||studyDone(t).length>=s.max)continue;
   t.study[u.kind]=n+1;if(n+1<need)continue;
   castRite('studied',t.side,t.x,t.y,t.r+20);note(t,'약점 분석: '+nameOf(u.kind,1-t.side),'#9fe8d8');
   tell(t.side,`${nameOf(u.kind,1-t.side)}의 약점을 분석했습니다. ${NAMES[t.lane]}에서 받는 피해가 늘어납니다.`)}}
}
// 적 유닛 u의 약점을 분석해 둔 연구실 (없으면 undefined)
const studyOf=u=>UNITS[u.kind]&&S.p[1-u.side]?.towers.find(t=>t.study&&BUILDINGS[t.kind].study&&t.lane===u.lane&&built(t)&&t.study[u.kind]>=studyNeed(u.kind));
// 연구실의 진영에서 본 u의 자리에 따라 늘어나는 피해의 비율
function studyRate(t,u){
 const{zone,rate}=BUILDINGS[t.kind].study,q=POSTS.find(q=>q.lane===u.lane);if(!q)return rate.post;
 const d=(project(u.lane,u)-project(u.lane,q))*(t.side?-1:1);return Math.abs(d)<=zone?rate.post:d<0?rate.home:rate.far;
}
const studyHit=u=>{const t=studyOf(u);return t?1+studyRate(t,u):1};
// 지도와 정보 창에 적는 글: '분석 2/3 · 보병 4/6'. 아직 끝나지 않은 것은 가장 많이 센 병종 하나
function studyText(t){
 const s=BUILDINGS[t.kind].study,done=studyDone(t),next=done.length>=s.max?null:Object.entries(t.study||{}).filter(([k,n])=>n<studyNeed(k)).sort((a,b)=>b[1]-a[1])[0];
 return`분석 ${done.length}/${s.max}`+(next?` · ${nameOf(next[0],1-t.side)} ${next[1]}/${studyNeed(next[0])}`:'');
}

// ---- 공간 왜곡기 ----
// 겨눌 수 있는 유닛: 같은 길의 보이는 적. 마차, 대형 유닛, 명왕신, 바하무트, 불의 정령, 관측 구체, 불멸이거나 차폐막이 있거나 격리된 유닛, 공간 멀미가 남은 유닛은 제외
const warpable=(t,u)=>u.side!==t.side&&u.hp>0&&u.lane===t.lane&&!isCart(u)&&!isOrb(u)&&!BIG_SHOVE.includes(u.kind)&&!UNITS[u.kind].star&&!UNITS[u.kind].dart&&!UNITS[u.kind].hawk&&!lofty(u.kind,u.side)&&!(u.veil>0)&&!(u.miracle>0)&&!(u.iso>0)&&!(u.dizzy>0)&&!warded(u);
function distortStep(towers,dt){
 for(const u of S.units)u.aimed=false;
 for(const t of towers){const v=BUILDINGS[t.kind].warp;if(!v||!built(t)||t.numb>0||laneTruce(t.lane))continue; // 멈춰 있는 동안에는 시전도 함께 멈춤
  const r=rangeOf(t);
  if(t.cast>0){
   t.cast-=dt;
   if(t.cast>1e-6){for(const u of t.marks)if(u.hp>0)u.aimed=true;continue}
   for(const u of t.marks){if(!S.units.includes(u)||!warpable(t,u)||dist(u,t)>r*v.leash+u.r){note(t,'빗나감','#aab4c3');continue}distort(t,u,v)}
   t.cast=0;t.marks=null;t.charge=0;continue}
  t.charge=Math.min(ENERGY.max,(t.charge||0)+v.rate*dt*towerRate(t)*leadEnergyMul(t));if(t.charge<ENERGY.max-1e-6)continue;
  const list=S.units.filter(u=>warpable(t,u)&&dist(u,t)<=r+u.r).sort((a,b)=>b.hp-a.hp).slice(0,v.most);if(!list.length)continue;
  t.cast=v.cast;t.marks=list;for(const u of list)u.aimed=true;castRite('distort',t.side,t.x,t.y,t.r+26);
 }
}
// 유닛을 자기 본부 쪽으로 순간이동시킴. 싸우던 대상을 잊고 잠깐 굳음
function distort(t,u,v){
 const L=len(u.lane),s=project(u.lane,u),e=Math.max(60,Math.min(L-60,s+(u.side?v.back:-v.back))),a=point(u.lane,s),b=point(u.lane,e);
 castRite('distorted',t.side,u.x,u.y,u.r+12);u.x+=b.x-a.x;u.y+=b.y-a.y;castRite('distorted',t.side,u.x,u.y,u.r+12);
 Object.assign(u,{at:null,quarry:null,grudge:null,razing:false,dash:null,taunted:0,tauntBy:null,face:null,sv:0,past:undefined,dizzy:v.rest}); // past: 거점을 넘은 것으로 치지 않음
 daze(t.side,u,'stun',v.stun,true);
}

// ---- 빙결의 세기 ----
// 절대영도에 얼어붙은 마차와, 빙벽 둘레의 적은 보통 빙결보다 더 느려짐
const chillMove=u=>!(u.chill>0)||u.rush>0?1:u.rime>0?SPELLS.abszero.slow:u.bitter>0?SPELLS.iceform.slow:CHILL.move;
const chillSlow=u=>!(u.chill>0)||u.rush>0?1:u.bitter>0?SPELLS.iceform.slow:CHILL.slow;

// ---- 주문 ----
// 빙벽, 샐러맨더, 차원 단층이 설 자리. 쓸 수 없으면 까닭(글)
function castSpot(side,k,x,y){
 const sp=SPELLS[k],ice=k=='iceform',n=[0,1,2].filter(l=>laneOpen(l)&&(!ice||buildable(l))).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];
 if(!n||n.d>sp.reach*laneK(n.l)&&!(n.l===LOW.lane&&inRing({x,y})))return ice?'빙벽은 윗길과 가운데 길 위에만 세울 수 있습니다.':k=='fault'?'차원 단층은 길 위에만 열 수 있습니다. 길 위를 누르세요.':k=='elquines'?'엘퀴네스는 길 위에만 소환할 수 있습니다. 길 위를 누르세요.':'샐러맨더는 길 위에만 소환할 수 있습니다. 길 위를 누르세요.';
 if(sp.sight&&!seenSpot(side,{x,y}))return'시야가 닿는 곳에만 쓸 수 있습니다. 밝은 곳을 누르세요.';
 if(!ice)return{x,y,lane:n.l};
 const s=project(n.l,{x,y});if(s<WALL_S[0]||s>len(n.l)-WALL_S[0])return'본부에 너무 가까워 빙벽을 세울 수 없습니다.';
 const q={...wallSpot(side,n.l,s),lane:n.l},at=project(n.l,q);
 return S.p.some(P=>P.towers.some(w=>w.dir&&w.hp>0&&w.lane===n.l&&Math.abs(project(n.l,w)-at)<wallT(w)+WALL_T+4))?'다른 설치물과 겹쳐 빙벽을 세울 수 없습니다.':q;
}
// 시간 격리를 받을 수 있는 유닛과 건물. 이미 격리되었거나 면역이 남은 것, 마차, 관측 구체, 적의 차폐막 유닛은 제외
const canIso=(side,o)=>o.hp>0&&!(o.iso>0)&&!(o.isoGuard>0)&&(UNITS[o.kind]?!isCart(o)&&!isOrb(o)&&!(o.side!==side&&warded(o)):o.lane!==null&&!o.march);
const isoList=(side,x,y)=>[...S.units,...S.p.flatMap(P=>P.towers)].filter(o=>canIso(side,o)&&dist(o,{x,y})<SPELLS.isolate.r+o.r);
// 결정화를 받을 아군 1명: 체력 비율이 가장 낮은 유닛. 상자를 든 유닛은 떨어뜨리게 되므로 제외
const encasePick=(side,x,y)=>blessed(side,'encase',x,y).filter(u=>!u.phantom&&!u.chest&&!isCart(u)&&!(u.encase>0)&&!(u.reborn===1)&&!nulled(side,u)).sort((a,b)=>a.hp/a.max-b.hp/b.max||dist(a,{x,y})-dist(b,{x,y}))[0];
// 쓰지 못했으면 false, 한 대상에게 썼으면 그 유닛, 아니면 true
// mix: 원소 융합으로 붙는 직전 속성 (game.js의 fuseHit)
function castAcademy(side,k,at,spot,mix){
 const sp=SPELLS[k],inside=o=>dist(o,at)<sp.r+o.r;
 if(k=='abszero'){
  for(const b of beasts())if(inside(b)){b.rime=sp.time+sp.more;note(b,'얼어붙음','#8fe3ff');fuseHit(side,b,mix)}
  for(const u of S.units){if(u.side===side||u.hp<=0||isOrb(u)||!inside(u))continue;
   if(u.miracle>0||u.iso>0||warded(u)){note(u,'면역','#ffe08a');continue}
   reveal(u);if(isCart(u))u.rime=(sp.time+sp.more)*mercyMul(side);else stunUp(side,u,sp.time);chillUp(u,sp.time+sp.more,true);fuseHit(side,u,mix)}
  for(const t of S.p[1-side].towers)if(t.lane!==null&&t.hp>0&&!(t.iso>0)&&inside(t)){t.numb=Math.max(t.numb||0,sp.numb);fuseHit(side,t,mix)}
  return true}
 if(k=='isolate'){
  const list=isoList(side,at.x,at.y),eye=eyes(side);if(!list.some(o=>o.side===side||seenBy(eye,o)))return false;
  for(const o of list){o.iso=sp.time;o.booked=0;o.isoMix=mix&&o.side!==side?{side,mix}:null; // 격리된 동안에는 걸리지 않으므로 풀릴 때 걺
   o.isoAt={x:o.x,y:o.y};if(BUILDINGS[o.kind]){o.aim=null;o.heat=0}}
  return true}
 if(k=='salamander'){S.hells.push({side,x:at.x,y:at.y,r:sp.r,t:sp.omen,every:sp.every,next:sp.every,dmg:sp.dmg,pyre:true,mix,lane:spot.lane});return true}
 if(k=='fault'){S.hells.push({side,x:at.x,y:at.y,r:sp.r,t:sp.omen+sp.time,fault:true,mix,lane:spot.lane,to:sp.to[spot.lane].length>1?-1:sp.to[spot.lane][0],got:[]});return true}
 if(k=='iceform'){S.p[side].towers.push({...newBuilding('icewall',side),lane:spot.lane,x:spot.x,y:spot.y,dir:spot.dir,melt:sp.melt});if(mix)for(const u of S.units)if(!isOrb(u)&&inside(u))fuseHit(side,u,mix);return true}
 const u=encasePick(side,at.x,at.y);if(!u)return false; // 결정화
 u.dash=null;u.whirl=u.breath=0;u.encase=sp.time;u.crust=u.shield||0;u.shield=u.crust+sp.shield*shieldMul(u);u.chill=Math.max(u.chill||0,sp.time);return u;
}
// 샐러맨더의 전조 (faith.js의 hellStep에서 매 순간). 건물과 본부는 맞지 않음
function pyreStep(z,dt){
 z.next-=dt;
 if(z.next<=1e-6){z.next+=z.every;for(const u of S.units)if(u.side!==z.side&&u.hp>0&&!isOrb(u)&&inHell(z,u)){scorch(u,z.dmg,false,'fire',{k:'fire',soft:true,side:z.side});kindle(u,z.side);fuseHit(z.side,u,z.mix)}}
 if(z.t>1e-6)return;
 sortie(z.side,SPELLS.salamander.unit,z.lane,z.x,z.y);castRite('salamanderUp',z.side,z.x,z.y,z.r*.7);note(z,'샐러맨더!','#ff9d2e');
}
// ---- 차원 단층 (S.hells의 fault) ----
// to: 보낼 길. 아랫길에서 열면 포탈이 열리는 순간 정해지고 그 전에는 -1. got: 이미 보낸 유닛의 id. 남은 시간 t가 time보다 길면 아직 전조
const faultOpen=z=>z.t<=SPELLS.fault.time+1e-6;
// 같은 길의 적 유닛만. 마차와 수레, 대형 유닛, 명왕신, 바하무트, 불의 정령, 관측 구체, 불멸이거나 차폐막이 있거나 격리된 유닛은 제외. 은신한 유닛은 드러나며 옮겨짐
const faultable=(z,u)=>u.side!==z.side&&u.hp>0&&u.lane===z.lane&&!z.got.includes(u.id)&&!isCart(u)&&!isOrb(u)&&!BIG_SHOVE.includes(u.kind)&&!UNITS[u.kind].star&&!UNITS[u.kind].dart&&!UNITS[u.kind].hawk&&!lofty(u.kind,u.side)&&!(u.miracle>0)&&!(u.iso>0)&&!warded(u);
// 자기 본부 쪽의 출발 지점: 배치 범위 안에 차례로 나누어 섬
function faultSpot(u,l,i){
 const s=UNIT_S[0]+20+i%6*24,q=point(l,u.side?len(l)-s:s),far=32*laneK(l),hold=v=>Math.max(-far,Math.min(far,v)),off={x:hold(u.off?.x||0),y:hold(u.off?.y||0)};
 return{x:q.x+off.x,y:q.y+off.y,off};
}
function faultStep(z){
 if(!faultOpen(z))return;const sp=SPELLS.fault;
 if(!z.open){z.open=true;if(z.to<0)z.to=sp.to[z.lane][Math.floor(Math.random()*sp.to[z.lane].length)];castRite('faultUp',z.side,z.x,z.y,z.r);note(z,NAMES[z.to]+'로!','#8ff5ea')}
 for(const u of S.units){if(!faultable(z,u)||!inHell(z,u))continue;
  dropCarry(u);const q=faultSpot(u,z.to,z.got.length);z.got.push(u.id);castRite('distorted',z.side,u.x,u.y,u.r+8);
  // 싸우던 대상, 위치 사수, 후퇴, 돌진을 모두 잊음. past: 거점을 넘은 것으로 치지 않음
  Object.assign(u,q,{lane:z.to,at:null,quarry:null,grudge:null,razing:false,raid:false,dash:null,taunted:0,tauntBy:null,face:null,sv:0,past:undefined,stand:null,retreat:null,oathHold:false,school:null,whirl:0,breath:0});
  reveal(u);daze(z.side,u,'stun',sp.stun);fuseHit(z.side,u,z.mix);castRite('faultOut',z.side,u.x,u.y,u.r+16,u.id)}
 if(z.t<=1e-6&&z.got.length){const n=z.got.length,to=NAMES[z.to];tell(z.side,`차원 단층이 적 유닛 ${n}기를 ${to}의 출발 지점으로 보냈습니다.`);tell(1-z.side,`우리 유닛 ${n}기가 차원 단층에 휩쓸려 ${to}의 출발 지점으로 옮겨졌습니다.`)}
}
// 시간 격리가 걸린 것의 시간만 흐름. 다른 시간은 battle.js의 step이 건너뛰어 모두 멈춤
function isoStep(dt){
 for(const o of[...S.units,...S.p.flatMap(P=>P.towers)]){
  if(o.iso>0){if((o.iso-=dt)<=1e-6){o.iso=0;o.booked=0;o.isoAt=null;o.isoGuard=SPELLS.isolate.rest;if(o.isoMix)fuseHit(o.isoMix.side,o,o.isoMix.mix);o.isoMix=null}}else if(o.isoGuard>0)o.isoGuard-=dt}
}
// 격리된 유닛은 밀치기, 해일, 끌어당김, 겹침으로도 움직이지 않음
function isoPin(){for(const u of S.units)if(u.iso>0&&u.isoAt){u.x=u.isoAt.x;u.y=u.isoAt.y;u.sv=0}}
function academyStep(towers,dt){
 const ice=SPELLS.iceform;
 for(const u of S.units){if(u.iso>0)continue;for(const k of['dizzy','rime','bitter'])if(u[k]>0)u[k]-=dt;
  if(u.encase>0&&u.hp>0&&(u.encase-=dt)<=1e-6){ // 결정이 깨짐: 남은 방어막은 사라지고 일부가 체력이 됨
   u.encase=0;const left=Math.max(0,(u.shield||0)-u.crust);u.shield=Math.max(0,(u.shield||0)-left);if(u.spark>u.shield)u.spark=u.shield;
   const got=left?healUnit(u,left*SPELLS.encase.heal*dice()):0;if(got>0)note(u,'+'+Math.ceil(got),'#8df09a');castRite('encaseEnd',u.side,u.x,u.y,u.r+10)}}
 for(const t of towers){if(t.kind!='icewall'||t.hp<=0||t.iso>0)continue;
  if((t.melt-=dt)<=1e-6){t.hp=0;castRite('icewallEnd',t.side,t.x,t.y,WALL_W*laneK(t.lane));continue}
  for(const u of S.units){if(u.side===t.side||u.hp<=0||u.iso>0||u.miracle>0||isOrb(u)||warded(u)||dist(u,t)>=ice.r+u.r)continue;
   if(!(u.chill>0))chillUp(u,.5);else u.chill=Math.max(u.chill,.5);u.bitter=.5}} // 안에 있는 동안 이어짐. 들어올 때 한 번만 빙결을 건 것으로 셈
 baskStep(dt);
}
// 샐러맨더의 불 오라. 여러 마리가 겹쳐도 한 유닛은 every초에 한 번만 맞음 (t.basked)
function baskStep(dt){
 const{r,every,dmg}=UNITS.salam.basks,hot=S.units.filter(u=>u.kind=='salam'&&u.hp>0&&!u.phantom&&!stopped(u)&&traitOf(u,'basks')&&!nulled(u.side,u));
 for(const t of S.units){if(t.basked>0)t.basked-=dt;if(t.hp<=0||t.basked>1e-6||isOrb(t))continue;
  const u=hot.find(u=>u.side!==t.side&&dist(u,t)<=r+t.r);if(u){t.basked=every;scorch(t,dmg,false,'fire',{k:'fire',w:.75,soft:true,side:u.side});kindle(t,u.side)}}
}
// 큰 불의 정령이 쓰러지거나 시간이 다 되면 터짐. 터져서 쓰러진 정령도 이어서 터짐. 본부와 드래곤은 맞지 않음
function spriteBurst(towers){
 let u;
 while(u=S.units.find(u=>u.kind=='firesprite'&&(u.hp<=0||u.gone)&&!u.burst)){
  u.burst=true;const p=!u.phantom&&traitOf(u,'pop');if(!p)continue;
  for(const o of[...S.units,...towers])if(o.side!==u.side&&o.hp>0&&o.lane!==null&&!isOrb(o)&&dist(o,u)<=p.r+o.r){scorch(o,p.dmg,false,'fire',{k:'fire',from:{x:u.x,y:u.y},side:u.side});kindle(o,u.side)}
  S.fx.push({boom:true,x:u.x,y:u.y,r:p.r,life:.6,full:.6,side:u.side},{id:newId(),clash:'blast',res:'hit',w:.6,a:0,to:0,side:u.side,x:u.x,y:u.y,life:.3,full:.3})}
}
// 쓰러진 샐러맨더(환영과 침묵에 걸린 것은 제외)의 자리에서 큰 불의 정령이 나옴
function salamanderFall(){
 for(const u of S.units.filter(u=>u.kind=='salam'&&u.hp<=0&&!u.phantom)){
  const b=traitOf(u,'brood');if(!b)continue;
  for(let i=0;i<b.n;i++){sortie(u.side,b.kind,u.lane,u.x+(i%2?12:-12),u.y+(i%2?12:-12));S.units.at(-1).span=UNITS[b.kind].span}
  S.fx.push({side:u.side,x:u.x,y:u.y,r:u.r+20,life:.5,line:'#ffd65a',fill:'#ff7a2e66'});note(u,'불의 정령 '+b.n+'기!','#ff9d2e')}
}
