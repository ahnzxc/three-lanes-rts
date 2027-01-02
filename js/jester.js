// 왕국의 궁정 광대: 공격하지 않고 적과 거리를 두고 춤추다가, 가까운 적 유닛이 스킬을 쓰면 '조롱의 거울'로 이로운 것은 복제하고 해로운 것은 시전자의 환영상이 나타나 되돌려 씀. 수치는 config.js의 UNITS.jester.jest, 모형과 이펙트와 소리는 jesterfx.js
// S.images: 거울에서 나타나 적의 스킬을 쓰는 환영상. u.mirrorCd: 다시 쓸 때까지 남은 시간, u.mirAura: 복제한 지휘관의 오라가 남은 시간(받은 유닛 1명에게만), P.jester: 이번 게임에서 해금했는지
const jestOf=()=>UNITS.jester.jest;
const isJester=u=>!!UNITS[u.kind]?.jest&&!u.phantom;

// ---- 해금 ----
// 숲속 교역소에서 물건을 사거나 용의 알이 본부에 도착할 때마다 굴림 (forest.js의 buyMarket, gnawer.js의 hatch)
function jesterFind(side){
 const P=S.p[side];if(S.learn||P.jester||!tierIn(S.p[side].nation,'jester')||Math.random()>=UNITS.jester.found)return false;
 P.jester=true;note(P.base,'궁정 광대 해금!','#ffd76a');
 tell(side,'떠돌던 광대가 궁정에 찾아왔습니다! 궁정 광대를 살 수 있습니다.'+(tierOpen('jester',side)?'':' (1라운드가 끝난 뒤부터)'));return true;
}

// ---- 조롱의 거울 ----
// 이로운 스킬: 복제를 받은 유닛 o에게 효과를 줌. 아무 도움이 되지 않으면 false (그러면 다른 유닛에게 주거나, 거울을 쓰지 않음)
const jestShield=(o,n)=>{n*=shieldMul(o);if((o.shield||0)>=n-1e-6)return false;o.shield=n;castRite('shielded',o.side,o.x,o.y,o.r,o.id);return true};
const jestHeal=(o,n)=>{const got=healUnit(o,n*dice());if(got)note(o,'+'+Math.ceil(got),'#8df09a');return got>0};
const MIRROR_GOOD={
 aura:(o,s)=>{if(o.mirAura>=s.time-.5)return false;o.mirAura=s.time;note(o,'지휘!','#ffe08a');return true},
 heal:(o,s)=>jestHeal(o,s.hp),
 self:(o,s)=>{const a=jestHeal(o,s.hp),b=jestShield(o,s.shield);return a||b},
 absolve:(o,s,c)=>{const a=cleanse(o,['stun','root','net','chill']),b=jestHeal(o,absolveHeal(c.side));return a||b},
 devour:(o,s)=>jestHeal(o,s.hp),
 empower:(o,s)=>{o.shield=(o.shield||0)+s.shield*shieldMul(o);o.edge=(o.edge||0)+s.crit;return true},
 mirror:(o,s)=>{const k=UNITS[o.kind];if(o.turned||k.star||k.dart||k.hawk||lofty(o.kind,o.side)||k.anchor)return false;phantomOf(o,s).isMirrored=true;return true}
};
// 그대로 복제할 수 없는 이로운 스킬(무덤 일으키기, 마나 얻기, 1회용 주문 얻기)은 방어막으로 바꿈
const MIRROR_PLAIN=['raise','pour','seize','hurl','rift'];
// 공격, 방해 스킬: 거울에서 시전자의 환영상(S.images)이 나타나, 원래 스킬의 코드를 그대로 rate의 위력으로 씀 (mirrorCast). 범위, 이어지는 시간, 부가 효과는 원래 스킬과 같음
// 숫자는 환영상이 시전자에게서 떨어져 서는 거리(최대). 광대와 시전자를 잇는 선 위에서, 시전자가 반드시 맞는 곳까지 나아감. 0이면 바로 옆
const MIRROR_BAD={bash:0,cast:120,surge:90,decree:0,ripple:30,quake:40,bloodfeast:60,slam:70,seal:70,nova:70,hell:80,breath:95,dash:100,swords:110,inferno:130,hellcleave:140,pierce:160,radiance:160,overheat:999};
const mirrorKind=(type,s)=>MIRROR_GOOD[type]?'good':type in MIRROR_BAD?'bad':MIRROR_PLAIN.includes(type)||!(s?.dmg>0)?'plain':'bad';
// 복제를 받을 차례: 가장 가까운 아군 유닛, 그다음은 광대 자신
function mirrorTakers(j){
 const ally=S.units.filter(o=>o!==j&&o.side===j.side&&o.hp>0&&!o.phantom&&!(o.iso>0)&&!isOrb(o)&&!isCart(o)&&!isJester(o)&&dist(o,j)<=jestOf().r).sort((a,b)=>dist(a,j)-dist(b,j))[0];
 return ally?[ally,j]:[j];
}
// 환영상의 스킬이 건 상태 이상의 시간도 rate배로 줄임 (전부터 걸려 있던 만큼은 그대로)
const MIRROR_TIMES=['stun','sleep','root','net','chill','wither','flame','plague','fissure','numb','prey'];
// 시전자 c의 환영상을 만들어 스킬을 쓰게 함. 환영상은 S.units에 없어 공격받거나 세어지지 않음. 피해는 skillDmg의 power로 줄어듦. 나타난 환영상을 돌려주고, 쓸 수 없었으면 null
function mirrorCast(j,c,type,s,foes,towers){
 const k=jestOf().rate,{r=11}=UNITS[c.kind];if(c.hp<=0||c.iso>0||c.reborn===1)return null;
 const d=dist(j,c)||1,far=MIRROR_BAD[type]??80,gap=Math.min(d,Math.max(far,c.r+r+2)),face={x:c.x,y:c.y},MID=5e5;
 const im={id:newId(),image:true,isMirrored:true,power:k,kind:c.kind,side:j.side,lane:c.lane,x:c.x+(j.x-c.x)*gap/d,y:c.y+(j.y-c.y)*gap/d,off:{x:0,y:0},r,hp:MID,max:2*MID,face,at:c,fighting:true,count:c.count||0,of:c.side,decree:c.decree,life:1.3,full:1.3,
  ...(c.seal?{seal:c.seal-1}:{})}; // 종말의 짐승: 방금 쓴 것과 같은 인장
 const use={...s};for(const q of['hpRate','heal','exec','famineFaith','famineMana'])if(use[q])use[q]*=k;if(use.least)use.least=1;
 const all=[...S.units,...towers].filter(o=>o.side===c.side),was=all.map(o=>[MIRROR_TIMES.map(q=>o[q]||0),o.taunted,o.tauntBy]);
 let ok=!!SKILLS[type](im,use,foes.includes(c)?foes:[c,...foes],towers);
 if(type=='overheat'){ // 구조물만 노리는 스킬이라, 시전자에게도 포탄 하나가 떨어짐
  const time=s.rise+s.fall;S.shells.push({hot:c,side:j.side,x:c.x,y:c.y,r:0,dmg:skillDmg(im,UNITS[c.kind].atk*s.rate),t:time});S.fx.push({id:newId(),plunge:s.fall,r:c.r+14,side:j.side,x:c.x,y:c.y,life:time,full:time});
  if(!ok)castFx(im,'overheat',{n:1});ok=true;
 }
 if(!ok&&type=='decree'&&wardable(c)){scorch(c,skillDmg(im,c.max*s.hpRate),true,'',{k:'slash',from:im,side:j.side});ok=castFx(im,'decree',{by:im.id,tx:c.x,ty:c.y})} // 처형할 만큼 약한 적이 없으면 그만큼의 피해
 if(!ok)return null;
 all.forEach((o,i)=>{const[t,taunted,by]=was[i];MIRROR_TIMES.forEach((q,n)=>{if((o[q]||0)>t[n]+1e-6)o[q]=Math.max(t[n],o[q]*k)});if(o.tauntBy===im){o.taunted=taunted;o.tauntBy=by}}); // 도발은 되돌리지 않음(광대가 표적이 되므로)
 if(im.hp>MID+1e-6){const got=healUnit(j,im.hp-MID);if(got)note(j,'+'+Math.ceil(got),'#8df09a')} // 스킬로 회복한 체력과 얻은 보호막은 광대의 것
 if(im.spark>0)sparkUp(j,Math.max((j.spark||0)/shieldMul(j),im.spark*k),s.time);
 im.hp=MID;S.images.push(im);return im;
}
// 이어지는 스킬(불 뿜기, 정화의 숨결, 돌파)은 끝날 때까지 환영상이 남아서 씀
function imageStep(towers,dt){
 for(const u of S.images){
  u.life-=dt;if(u.breath>0)breathe(u,towers,dt);if(u.light>0)radiate(u,towers,dt);if(u.dash)dashStep(u,dt);
  if(u.breath>0||u.light>0||u.dash)u.life=Math.max(u.life,.3);
 }
 S.images=S.images.filter(u=>u.life>1e-6);
}
let mirroring=false; // 거울이 낸 효과가 다시 거울을 부르지 않게 함
// 유닛 c가 스킬 type을 막 씀 (skill.js의 useSkill). 준비된 광대 중 가장 가까운 하나만 반응함
function mockSkill(c,type,s,towers=[...S.p[0].towers,...S.p[1].towers].filter(t=>t.lane!==null&&t.hp>0)){
 if(mirroring||c.isMirrored||!UNITS[c.kind])return;
 const q=jestOf(),j=S.units.filter(o=>o.side!==c.side&&UNITS[o.kind].jest&&traitOf(o,'jest')&&!o.phantom&&o.hp>0&&!(o.mirrorCd>0)&&!stopped(o)&&!(o.dread>0)&&!o.chest&&!laneTruce(o.lane)&&dist(o,c)<=q.r).sort((a,b)=>dist(a,c)-dist(b,c))[0];if(!j)return;
 mirroring=true;
 try{
  const kind=mirrorKind(type,s);let to=c,ok=false,im=null;
  if(kind=='bad')ok=!!(im=mirrorCast(j,c,type,s,S.units.filter(o=>o.side===c.side&&o.hp>0&&!isOrb(o)&&!(o.veil>0)),towers));
  else for(const o of mirrorTakers(j))if(kind=='good'?MIRROR_GOOD[type](o,s,c):jestShield(o,q.shield)){to=o;ok=true;break}
  if(!ok)return; // 도움이 되지 않았으면 재사용 대기도 시작하지 않음
  j.mirrorCd=q.rest;j.face={x:c.x,y:c.y};reveal(j);note(j,im?'조롱의 거울 · 반사!':'조롱의 거울 · 복제!','#ffd76a');
  castRite('mocked',j.side,j.x,j.y,j.r+16,j.id,{by:j.id,tx:c.x,ty:c.y,good:kind=='bad'?0:1,isMirrored:1,...(im?dist(im,j)>24?{ax:im.x,ay:im.y}:{}:to!==c?{ax:to.x,ay:to.y}:{})});
 }finally{mirroring=false}
}
// 재사용 대기는 기절하거나 자거나 격리된 동안 흐르지 않음
function jesterStep(towers,dt){
 imageStep(towers,dt);
 for(const u of S.units){
  if(u.mirAura>0&&!(u.iso>0))u.mirAura=Math.max(0,u.mirAura-dt);
  if(u.mirrorCd>0&&!stopped(u)){u.mirrorCd-=dt;if(u.mirrorCd<1e-6)u.mirrorCd=0}}
}

// ---- 움직임 ----
// 본부에서 길을 따라 나아간 거리
const wentFar=u=>u.lane===LOW.lane?lowDeep(u.side,u):u.side?len(u.lane)-project(u.lane,u):project(u.lane,u);
// open: 겨눌 수 있는 적 (battle.js의 step). 적 유닛, 설치물, 본부와 near~far의 거리를 지키고, 적이 없으면 앞장선 아군의 조금 뒤를 따라감. 길옆의 건물은 아군을 따라 지나침
function jesterWalk(u,open,dt){
 const q=jestOf(),dir=u.side?-1:1;u.fighting=false;u.at=null;
 const allies=S.units.filter(o=>o!==u&&o.side===u.side&&o.lane===u.lane&&o.hp>0&&!o.phantom&&!isOrb(o)&&!isCart(o)&&!isJester(o));
 // 마지막 턴에 함께 싸울 아군이 없으면 철수 (광대만 남아 라운드가 끝나지 않는 것을 막음)
 if(locked()&&!allies.length){u.went=true;S.fx.push({side:u.side,x:u.x,y:u.y,text:'철수',col:'#cfe3ff',life:1});return}
 const rest=()=>{u.halt=true;u.back=u.near=false};
 if(inSing(u)&&!(u.miracle>0)&&!hasLeadWard(u)){rest();return}
 if(u.stand){keepStand(u,[],dt);return} // 위치 사수: 정해진 자리에서 춤춤
 let tg=null,d=1e9;for(const f of open){if(f.hp<=0||BUILDINGS[f.kind]&&!f.dir)continue;const n=dist(u,f);if(n<d){d=n;tg=f}}
 if(tg&&d<=q.r){
  // 경계에서 앞뒤로 떨지 않게, 한번 움직이면 조금 더 감
  const mid=(q.near+q.far)/2;
  u.back=d<q.near||!!u.back&&d<mid;u.near=!u.back&&(d>q.far||!!u.near&&d>mid);
  const face={x:tg.x,y:tg.y},goal=u.back?nextSpot(u,-dir):u.near&&u.lane!==LOW.lane?tg:null;
  if(goal&&(!u.back||wentFar(u)>110))walk(u,goal,dt);else u.halt=true;
  u.face=face;return;
 }
 u.back=u.near=false;
 if(u.post){lowWait(u,dt);return}
 if(allies.length&&wentFar(u)>Math.max(...allies.map(wentFar))-q.behind){rest();return}
 walk(u,nextSpot(u,dir)||S.p[1-u.side].base,dt);
}
