// 학회의 천구 거상, 오르트고래, 봉인의 책갈피. 수치는 config.js의 UNITS.walkobs, UNITS.oortwhale.rain, SPELLS.bookmark (거리와 시간에 PACE를 적용하지 않음)
// ---- 천구 거상 ----
// r.planet: 배치한 천문대가 들고 나가기로 고른 행성, u.carry: 출격할 때 든 행성(쓰러질 때까지 유지), u.orbit: 토성, 목성, 달의 능력을 다시 쓰기까지 남은 시간, u.ray와 u.rayHeat: 화성의 광선이 겨눈 적과 이어 맞힌 횟수
// u.ringUp: 토성의 중첩(토성이 없어져도 마지막으로 본 만큼), u.sunShots: 태양 각성 공격이 남은 횟수
const carryOf=()=>UNITS.walkobs.carry,isObs=u=>!!UNITS[u.kind]?.carry;
const ownPlanet=(side,k)=>S.p[side].towers.some(t=>t.kind===k&&built(t)&&!t.converted);
// 지금 출격하면 들 행성. 고른 행성이 없으면 정해진 순서로 있는 것, 하나도 없으면 null
const pickPlanet=(side,want)=>want&&ownPlanet(side,want)?want:carryOf().order.find(k=>ownPlanet(side,k))||null;
function setPlanet(side,r,kind){
 if(S.over||S.waiting||!r||!S.p[side].roster.includes(r)||!isObs(r)||kind!==null&&!MIMIC_LIST.includes(kind))return false;
 r.planet=kind;tell(side,kind?`천구 거상가 다음 출격부터 '${nameOf(kind)}'을 듭니다.`.replace(`'${nameOf(kind)}'을`,`'${josa(nameOf(kind),"'을","'를")}`):'천구 거상가 들 행성을 자동으로 고릅니다.');return true;
}
const heldStar=u=>u.phantom?null:traitOf(u,'carry')&&u.carry||null; // 침묵에 걸렸거나 환영이면 능력이 없음
const saturnUp=side=>Math.max(0,...S.p[side].towers.filter(t=>t.kind=='saturn'&&built(t)).map(t=>t.stock||0));
const starDmg=u=>{const c=carryOf().saturn;return Math.min(c.most,c.dmg+c.up*(u.ringUp||0))};
// 기본 공격이 닿는 거리. 금성과 화성을 들었으면 그 능력이 닿는 거리
function obsFar(u){
 const st=UNITS[u.kind];if(!st.carry||u.phantom||!traitOf(u,'carry'))return st.range;
 if(u.sunShots>0)return st.range+st.skill.surge.more;
 return u.carry=='icespire'||u.carry=='crystal'?st.carry[u.carry].zone-u.r:st.range;
}
const obsBurst=(u)=>{const[a,b]=UNITS.walkobs.burst;addEnergy(u,a+rand(b-a+1))};
const obsNear=(u,z)=>S.units.filter(o=>o.side!==u.side&&o.hp>0&&!isOrb(o)&&!(o.iso>0)&&!laneTruce(o.lane)&&dist(o,u)<=z+o.r);
// 기본 공격을 대신하는 것이 있으면 하고 true. 없으면 false를 돌려주어 보통의 기본 공격을 하게 함
function obsAttack(u,tg,foes,far){
 if(u.phantom||!traitOf(u,'carry'))return false;
 const st=UNITS[u.kind],from={x:u.x,y:u.y};
 if(u.sunShots>0){ // 천왕성으로 각성한 본부의 공격처럼
  const s=st.skill.surge,list=[tg,...foes.filter(f=>f!==tg&&f.hp>0&&sees(u,f)&&lowReach(u,f)&&gapTo(u,f)<=(f.base?Math.min(far,GAP_MAX):far)).sort((a,b)=>gapTo(u,a)-gapTo(u,b))].slice(0,s.most);
  u.sunShots--;u.cd=st.cd;reveal(u);u.sunny=true; // 불 모양의 탄 (impact.js)
  talionRun(u,ctx=>{for(const f of list)if(strike(u,f,atkOf(u),power(),false,true,'fire'))kindle(f,u.side);if(!tg.neutral)avenge(u,tg,ctx);else talionFlush(ctx,0)});
  u.sunny=false;gainEnergy(u);return true;
 }
 if(u.carry=='icespire'){
  const c=st.carry.icespire,list=obsNear(u,c.zone);if(!list.length)return false; // 둘레에 적 유닛이 없으면 구조물을 보통 공격으로 때림
  u.cd=c.gap;reveal(u);castRite('obsNova',u.side,u.x,u.y,c.zone);
  for(const o of list){if(riftTake(o,u.side,{x:u.x,y:u.y,src:'unit'},{n:skillDmg(u,c.dmg)*power(),k:'frost',el:'ice',frost:true}))continue;scorch(o,skillDmg(u,c.dmg)*power(),false,'ice',{k:'frost',from,side:u.side});if(o.hp>0)chillUp(o)}
  obsBurst(u);return true;
 }
 if(u.carry=='crystal'){
  const c=st.carry.crystal,ok=o=>!!o&&o.hp>0&&!o.went&&sees(u,o)&&lowReach(u,o)&&dist(o,u)<=c.zone+(o.r||0)&&(S.units.includes(o)||o===tg),hold=ok(u.ray);
  if(!hold){u.ray=tg;u.rayHeat=0}
  const t=u.ray;u.face=t;u.at=t;u.cd=c.gap;reveal(u);
  const n=skillDmg(u,c.dmg)*Math.min(c.max,1+c.up*u.rayHeat)*power();if(!riftTake(t,u.side,{x:u.x,y:u.y,src:'unit'},{n,k:'laser',el:'fire'})){scorch(t,n,false,'fire',{k:'beam',from,side:u.side});u.rayHeat++}
  if(hold)gainEnergy(u);else obsBurst(u);return true;
 }
 return false;
}
// 토성, 목성, 달. 쓸 대상이 없으면 false
const ORBITS={
 saturn(u,c,towers){
  const eye=eyes(u.side),near=o=>dist(o,u)<=c.zone+(o.r||0)&&seenBy(eye,o)&&!(o.iso>0)&&!laneTruce(o.lane);
  let at=towers.filter(t=>t.side!==u.side&&t.hp>0&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&near(t)).sort((a,b)=>dist(a,u)-dist(b,u))[0];
  if(!at){const list=S.units.filter(o=>o.side!==u.side&&o.hp>0&&!isOrb(o)&&near(o));at=list.map(o=>[list.filter(q=>dist(q,o)<=c.hit).length,-dist(o,u),o]).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0]?.[2]}
  if(!at)return false;
  S.shells.push({star:u.id,side:u.side,x:at.x,y:at.y,r:c.hit,dmg:skillDmg(u,starDmg(u)),t:c.fall});
  S.fx.push({id:newId(),stone:c.fall,side:u.side,x:at.x,y:at.y,r:c.hit,life:c.fall});return true;
 },
 jupiter(u,c){
  const list=S.units.filter(o=>o.side===u.side&&o.hp>0&&!o.phantom&&!isOrb(o)&&!(o.iso>0)&&dist(o,u)<=c.zone+o.r&&!(o.shield>=c.shield*shieldMul(o)-1e-6));if(!list.length)return false;
  castRite('obsWard',u.side,u.x,u.y,c.zone);for(const o of list){o.shield=Math.max(o.shield||0,c.shield*shieldMul(o));castRite('shielded',u.side,o.x,o.y,o.r,o.id)}return true;
 },
 moon(u,c){
  const v=BUILDINGS.moon.shove,list=obsNear(u,c.zone).filter(o=>!airUnit(o)&&!(o.veil>0)&&!(o.miracle>0)&&!(o.shoved>S.now)&&!inSing(o)&&!UNITS[o.kind].anchor);if(!list.length)return false;
  S.fx.push({moon:.55,x:u.x,y:u.y,r:c.zone,life:.55,side:u.side});
  for(const o of list){o.shoved=S.now+v.rest;o.dash=null;o.sv=c.d*(BIG_SHOVE.includes(o.kind)?v.big:1)}return true;
 }
};
function starLand(s){
 castRite('obsCrash',s.side,s.x,s.y,s.r);
 for(const o of[...S.units.filter(u=>!isOrb(u)),...S.p[1-s.side].towers.filter(t=>t.lane!==null)])if(o.side!==s.side&&o.hp>0&&!laneTruce(o.lane)&&dist(o,s)<=s.r+(o.r||0))scorch(o,s.dmg,true,'',{k:'rock',from:{x:s.x,y:s.y-1},side:s.side});
}
// 스킬: 앞으로 파도를 뿜고, 다음 몇 번의 기본 공격이 태양 각성으로 바뀜. 파도는 game.js의 tideStep이 움직임
SKILLS.surge=(u,s,foes)=>{
 if(!u.fighting||!foes.some(f=>f.hp>0)||tripped(u))return false;
 const at=project(u.lane,u),L=len(u.lane);
 S.tides.push({id:newId(),side:u.side,lane:u.lane,s:Math.max(62,Math.min(L-62,at)),run:s.run,hit:[],dmg:skillDmg(u,s.dmg),push:s.push});
 u.sunShots=s.shots;if(!u.image)u.cd=Math.min(u.cd,.3);return castFx(u,'surge',{n:s.shots});
};
// ---- 오르트고래의 얼음비 ----
// S.rains: {id, side, x, y, r, t:남은 시간, full, by:내리는 고래의 id, last:쓰러진 자리인지}. 겹친 곳에 있어도 한 번만 맞음(o.rained: 다음에 맞을 수 있는 시각)
function rainStep(dt){
 for(const u of S.units){
  const c=traitOf(u,'rain');if(!c||u.phantom||u.iso>0||u.went||u.gone)continue;
  const s=project(u.lane,u),dir=u.side?-1:1,a=point(u.lane,s),b=point(u.lane,Math.max(0,Math.min(len(u.lane),s+dir*c.ahead))),dead=u.hp<=0,x=u.x+(dead?0:b.x-a.x),y=u.y+(dead?0:b.y-a.y);
  const near=S.rains.filter(z=>z.by===u.id).at(-1);
  if(near&&!dead&&dist(near,{x,y})<c.near)near.t=c.stay;
  else S.rains.push({id:newId(),side:u.side,x,y,r:c.zone,t:c.stay,full:c.stay,by:u.id,...(dead?{last:true}:{})});
  if(dead)castRite('whaleFall',u.side,u.x,u.y,c.zone);
 }
 const c=UNITS.oortwhale.rain;
 for(const o of S.units){
  if(o.hp<=0||airUnit(o)||isOrb(o)||o.iso>0||laneTruce(o.lane)||o.rained>S.now+1e-6||!S.rains.some(z=>z.side!==o.side&&dist(z,o)<z.r+o.r))continue;
  o.rained=S.now+c.gap;scorch(o,c.dmg,false,'ice',{k:'frost',w:.6,soft:true,side:1-o.side});if(o.hp>0)chillUp(o);
 }
 for(const z of S.rains)z.t-=dt;S.rains=S.rains.filter(z=>z.t>1e-6);
}
function walkobsStep(towers,dt){
 for(const u of S.units){
  if(!isObs(u)||u.hp<=0||u.phantom||u.iso>0)continue;
  u.ringUp=Math.max(u.ringUp||0,u.carry=='saturn'?saturnUp(u.side):0);
  if(!u.fighting||u.carry!='crystal'||!heldStar(u)||u.sunShots>0||stopped(u)||u.ray&&(u.ray.hp<=0||!sees(u,u.ray))){u.ray=null;u.rayHeat=0}
  const k=heldStar(u),act=ORBITS[k];if(!act||stopped(u)||u.retreat||u.chest||u.dread>0||laneTruce(u.lane))continue;
  u.orbit=Math.max(0,(u.orbit||0)-dt*tempo(u));if(u.orbit>1e-6)continue;
  if(act(u,UNITS[u.kind].carry[k],towers)){u.orbit=UNITS[u.kind].carry[k].gap;reveal(u);obsBurst(u)}
 }
 rainStep(dt);
}
// ---- 봉인의 책갈피 ----
// 건물 하나에만 쓰는 시간 격리: t.iso가 남은 시간, t.booked는 처음의 시간(모양과 글자에 씀). 나머지 규칙은 academy.js의 시간 격리 그대로
const sealable=t=>built(t)&&!t.march&&!(t.isoGuard>0)&&!t.convert&&!(t.demolish>0)&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost;
function sealTower(side,t,mix){
 const time=SPELLS.bookmark.time;t.iso=t.booked=time;t.isoMix=mix?{side,mix}:null;t.aim=null;t.heat=0;
 castRite('bookmark',side,t.x,t.y,t.r+20,t.id);note(t,'봉인!','#ff9a86');
}
