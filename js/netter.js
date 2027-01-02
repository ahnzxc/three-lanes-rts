// 왕국의 투망꾼, 화차, 용병 캠프. 수치는 config.js의 UNITS.netter.skill.cast, BUILDINGS.hwacha.rocket, BUILDINGS.mercamp.hire (모두 PACE를 적용하지 않는 게임 시간)
// ---- 투망꾼 ----
// u.caught: 투망꾼의 그물에 걸린 적 {u: 던진 투망꾼(거울의 환영상이면 null)}, u.netRest: 그물이 풀린 뒤 다시 걸리지 않는 시간이 남은 양
const castOf=()=>UNITS.netter.skill.cast;
const netHold=t=>castOf().hold*(BIG_SHOVE.includes(t.kind)?BUILDINGS.moon.shove.big:1);
const unitCost=k=>bodyCost(k)||UNITS[k]?.value||0;
// 투망꾼 u가 지금 그물을 던질 적: 공중 유닛이 먼저, 그 안에서는 가장 비싼 유닛, 같으면 가까운 유닛. 거울의 환영상은 시전자를 먼저 노림
function netPrey(u,s=castOf()){
 const eye=eyes(u.side),list=S.units.filter(o=>o.side!==u.side&&o.hp>0&&!o.went&&!o.phantom&&!isOrb(o)&&!(o.veil>0)&&!(o.iso>0)&&!(o.miracle>0)&&!(o.rush>0)&&!(o.root>0)&&!(o.net>0)&&!o.caught&&!(o.netRest>0)&&o.reborn!==1
  &&!hasLeadWard(o)&&!laneTruce(o.lane)&&dist(o,u)<=s.reach&&seenBy(eye,o));
 if(u.image&&list.includes(u.at))return u.at;
 return list.sort((a,b)=>airUnit(b)-airUnit(a)||unitCost(b.kind)-unitCost(a.kind)||dist(a,u)-dist(b,u))[0]||null;
}
SKILLS.cast=(u,s)=>{
 const t=netPrey(u,s);if(!t||tripped(u))return false;
 const time=netHold(t)*mercyMul(u.side);
 if(airUnit(t))note(t,'추락!',SPELLS.net.line);
 t.root=Math.max(t.root||0,time);t.net=Math.max(t.net||0,time);t.netBy=u.side;t.netMain=true;t.netSpell=false;t.caught={u:u.image?null:u};
 reveal(t);snared(u.side,t);spellBreakTrigger(t.side);u.face=t;
 return castFx(u,'cast',{tx:t.x,ty:t.y,to:t.id});
};
// 그물이 풀리면 한동안 다시 걸리지 않고, 묶인 채 쓰러지면 던진 투망꾼이 에너지를 돌려받음. 쓰러진 유닛이 사라지기 전에 부름
function netterStep(dt){
 for(const u of S.units){
  if(u.iso>0)continue;
  if(u.caught){
   if(u.hp<=0){const c=u.caught.u;if(u.net>0&&c&&c.hp>0&&S.units.includes(c)&&!(c.silence>0)){c.energy=Math.min(ENERGY.max,energyOf(c)+castOf().back);note(c,'에너지 +'+castOf().back,'#8fd8ff')}u.caught=null}
   else if(!(u.net>0)){u.caught=null;u.netRest=castOf().rest}
  }else if(u.netRest>0)u.netRest-=dt;
  if(u.merc>0&&(u.merc-=dt)<=1e-6){u.merc=0;if(u.hp>0){if(u.chest)dropCarry(u);u.went=true;note(u,'계약 종료','#f2c14e')}} // 용병: 죽은 것으로 세지 않고 떠남
 }
}
// ---- 화차 ----
// 화차 b가 겨눌 수 있는 적: 같은 길에서 보이는 공중 유닛 (그물에 걸려 떨어진 것 포함)
const rocketHits=b=>{const r=rangeOf(b),eye=eyes(b.side);return S.units.filter(u=>u.side!==b.side&&u.hp>0&&u.lane===b.lane&&flyer(u)&&!isOrb(u)&&!(u.iso>0)&&dist(b,u)<=r&&seenBy(eye,u))};
function rocketStep(towers,dt){
 for(const b of towers){
  const m=BUILDINGS[b.kind].rocket;if(!m||!built(b)||b.numb>0)continue;
  b.cd=Math.max(0,(b.cd||0)-dt*towerRate(b));if(b.cd>1e-6||laneTruce(b.lane))continue;
  if(!S.units.some(u=>u.side!==b.side&&flyer(u)&&u.lane===b.lane)){b.aim=null;continue}
  const list=rocketHits(b);if(!list.length){b.aim=null;continue}
  const near=u=>list.filter(o=>dist(o,u)<=m.r).length,best=list.map(u=>[near(u),-dist(b,u),u]).sort((a,c)=>c[0]-a[0]||c[1]-a[1])[0][2];
  const x=best.x,y=best.y,last=m.fall+m.gap*(m.waves-1);b.cd=m.every;b.aim={x,y,hp:1};hawkCall(b,best);
  for(let i=0;i<m.waves;i++)S.shells.push({rocket:b,side:b.side,x,y,r:m.r,dmg:m.dmg,t:m.fall+m.gap*i});
  // 쏘는 모습은 화차가 보일 때만, 떨어질 자리는 안개와 관계없이 양쪽 모두에게
  S.fx.push({id:newId(),salvo:last+.35,side:b.side,x:b.x,y:b.y,tx:x,ty:y,life:last+.35},{id:newId(),arrows:last+.3,r:m.r,side:b.side,x,y,life:last+.3});
 }
}
function rocketLand(s){
 const m=BUILDINGS.hwacha.rocket;
 for(const u of S.units){if(u.side===s.side||u.hp<=0||!flyer(u)||isOrb(u)||u.iso>0||laneTruce(u.lane)||dist(u,s)>s.r)continue;
  if(shot(s.rocket,u,s.dmg,false,'',{x:u.x,y:u.y-1})&&u.hp>0&&!(u.miracle>0)){
   const cut=1-m.slow;u.tSlowRate=u.tSlow>0?Math.max(u.tSlowRate||0,cut):cut;u.tSlow=Math.max(u.tSlow||0,m.slowTime)}} // 겹치지 않고 더 큰 쪽만
}
// ---- 용병 캠프 ----
// t.guest: 이번 턴에 찾아온 유닛, t.last: 지난번에 온 유닛, t.hired: 이번 턴에 이미 고용했는지. u.merc: 고용한 유닛이 떠날 때까지 남은 시간
const hireOf=()=>BUILDINGS.mercamp.hire;
const hirePrice=k=>{const h=hireOf();return Math.max(h.low,Math.round(COST[k]*h.rate/h.step+1e-9)*h.step)};
function pickGuest(last){
 const h=hireOf(),low=Math.random()<h.odds[Math.max(0,Math.min(h.odds.length-1,S.round-2))],list=h.pool[low?0:1].filter(k=>k!==last);return list[rand(list.length)];
}
function campTurn(side){
 for(const t of S.p[side].towers)if(BUILDINGS[t.kind].hire&&built(t)){t.guest=t.last=pickGuest(t.last);t.hired=false;note(t,nameOf(t.guest)+' 도착','#f2c14e')}
}
// 고용할 수 없으면 까닭, 있으면 빈 글
function hireNo(side,t){
 if(S.over||!t||t.side!==side||!BUILDINGS[t.kind]?.hire||t.lane===null||t.hp<=0)return'고용할 수 없습니다.';
 if(S.phase!='round')return'용병은 라운드의 매 턴 시작에 찾아옵니다.';
 if(t.build)return'아직 짓는 중입니다.';if(t.iso>0)return'시간이 멈춰 있습니다.';if(t.numb>0)return'캠프의 작동이 멈춰 있습니다.';
 if(!t.guest)return'다음 턴이 시작되면 용병이 찾아옵니다.';if(t.hired)return'이번 턴에는 이미 고용했습니다.';
 return S.p[side].gold<hirePrice(t.guest)?'골드가 모자랍니다.':'';
}
function hireMerc(side,t){
 const no=hireNo(side,t);if(no){if(t)tell(side,no);return false}
 const q=onLane(t.lane,t),n=hirePrice(t.guest);S.p[side].gold-=n;t.hired=true;
 sortie(side,t.guest,t.lane,q.x,q.y);const u=S.units.at(-1);u.merc=hireOf().stay;u.off={x:0,y:0};
 note(t,'-'+n+'G','#f2c14e');castRite('hired',side,q.x,q.y,26,u.id);tell(side,`${nameOf(u.kind)}을 고용했습니다. ${secs(u.merc)} 동안 싸웁니다.`.replace(nameOf(u.kind)+'을',josa(nameOf(u.kind),'을','를')));
 return true;
}
