// 성국의 영원한 예배당, 면죄의 우물, 거룩한 맹세의 비석, 대성당의 종루, 참회의 향로, 성흔의 제단, 침묵의 회랑과, 학회의 주문 '수호 엘퀴네스'의 규칙. 수치는 config.js, 모형과 이펙트와 소리는 sanctuaryfx.js
// P.devout: 예배당이 쌓은 중첩(게임 내내 유지). u.guilt: 죄책감 표식(0~3, 3이면 다음 기본 공격이 빗나감), u.stigma: 성흔이 있는지, u.stigCd: 다시 성흔이 새겨질 수 있을 때까지(초)
// o.elw, o.elwT: 속성 피해만 막는 보호막의 남은 양과 시간. t.vowed: 맹세의 비석이 지켜 주어 무적인 시간. t.clock: 향로의 다음 연기까지. t.stock: 우물의 물방울 수
// u.hv: 지난 순간의 방해 효과 {종류: 남은 시간}, u.hm: 걸렸을 때의 시간 (종루가 갱신할 값)
const hamperOf=u=>HAMPERS.some(k=>k!='stigma'&&u[k]>0)||u.tSlow>0; // 방해 상태인지. 성흔만 있는 것은 제외
const HAMPER_TIMED=['stun','sleep','root','net','chill','wither','silence','hush','dread','cowed','plague','tSlow'],HAMPER_SEEN=[...HAMPERS,'tSlow'];
const devoutMul=side=>1+BUILDINGS.chapel.devout.up*(S.p[side]?.devout||0); // 성국의 보호막과 회복의 배수
const wardable=u=>u.hp>0&&!isOrb(u)&&!(u.miracle>0)&&!(u.iso>0)&&!warded(u); // 새 방해 효과를 받을 수 있는지
function hushUp(side,u,time){if(!wardable(u))return false;u.hush=Math.max(u.hush||0,time*mercyMul(side));u.aura=u.breath=0;reveal(u);return true}

// ---- 영원한 예배당 ----
// 매 턴 시작에 완성된 예배당이 있으면 중첩 1. 예배당이 부서져도 남음
function chapelTurn(side){
 const P=S.p[side],d=BUILDINGS.chapel.devout,t=P.towers.find(t=>t.kind=='chapel'&&built(t));if(!t||(P.devout||0)>=d.max)return;
 P.devout=(P.devout||0)+1;castRite('devoted',side,t.x,t.y,60);note(t,`영원한 기도 ${P.devout}/${d.max}`,'#fff3b0');
 if(P.devout>=d.max)tell(side,`영원한 예배당의 기도가 가득 찼습니다. 보호막과 회복이 ${Math.round(d.up*d.max*100)}% 늘어난 채로 이어집니다.`);
}

// ---- 회복과 방해를 알리는 종 ----
// 이번 순간에 그 길에서 회복이나 방해가 있었는지 [진영][길]. 종루가 읽은 뒤 지움
const rungs=[[false,false,false],[false,false,false]];
const rung=(side,lane)=>{if(rungs[side]&&lane>=0)rungs[side][lane]=true};
// 건물의 체력을 회복하고 실제로 회복한 양을 돌려줌
function mendTower(t,n){n=Math.min(n*healRate(t),t.max-t.hp);if(!(n>0)||t.hp<=0||t.iso>0)return 0;t.hp+=n;rung(t.side,t.lane);return n}

// ---- 거룩한 맹세의 비석 ----
// 성국의 건물(설치물과 비석 제외)이 부서지려는 순간. 막았으면 true (game.js의 hurt에서)
function oathSave(t){
 const b=BUILDINGS[t.kind];if(!b||b.wall||b.outpost||b.vow||t.build||t.march||t.lane===null||!NATIONS.holy.tiers.some(l=>l.includes(t.kind)))return false;
 const q=S.p[t.side].towers.find(o=>BUILDINGS[o.kind].vow&&o!==t&&o.lane===t.lane&&built(o)&&!(o.numb>0)&&(o.charge??ENERGY.max)>=ENERGY.max-1e-6);if(!q)return false;
 const v=BUILDINGS[q.kind].vow;t.hp=1;t.vowed=v.time;q.charge=0;
 castRite('vowed',t.side,t.x,t.y,v.r,0,{tx:q.x,ty:q.y});note(t,'거룩한 맹세!','#fff3b0');
 for(const u of S.units)if(u.side!==t.side&&dist(u,t)<=v.r+u.r&&hushUp(t.side,u,v.hush)){u.tSlow=Math.max(u.tSlow||0,v.hush*mercyMul(t.side));u.tSlowRate=Math.max(u.tSlowRate||0,v.slow)}
 return true;
}

// ---- 참회의 향로 ----
// 죄책감이 가득한 유닛의 기본 공격: 아무 효과 없이 빗나가고 표식이 사라짐 (battle.js의 step에서 attack 대신)
function pardon(u,tg){
 u.guilt=0;reveal(u);rolled=0;clash(u,tg,false,false,atkOf(u),'');note(tg,'빗나감','#c3ccd8');note(u,'죄책감','#c9b8ea');
 gainEnergy(u);if(!tg.neutral)avenge(u,tg);u.cd=u.pCd??UNITS[u.kind].cd;
}
// ---- 성흔의 제단 ----
// 성흔이 찍힌 유닛이 side의 유닛에게 피해를 받음: 성흔이 터지며 추가 피해
function branded(t,side){
 if(!(t.stigma>0)||t.side===side)return;const b=BUILDINGS.stigmata.brand;t.stigma=0;t.stigCd=b.rest;
 if(t.hp<=0)return;castRite('branded',side,t.x,t.y,t.r+14);scorch(t,b.dmg,true,'',{k:'holy',side,w:.9});
}
// ---- 침묵의 회랑 ----
// 방해 상태인 적이 스킬을 쓰려는 순간 (skill.js의 tripped에서). 막았으면 true
function sealedCast(u){
 if(!hamperOf(u)&&!(u.stigma>0)||u.miracle>0||u.iso>0||warded(u))return false;
 const t=S.p[1-u.side]?.towers.find(t=>BUILDINGS[t.kind].quiet&&built(t)&&!(t.numb>0)&&(t.charge??ENERGY.max)>=ENERGY.max-1e-6&&dist(t,u)<=rangeOf(t)+u.r);if(!t)return false;
 const q=BUILDINGS[t.kind].quiet;t.charge=0;u.energy=energyOf(u)*(1-q.drain);hushUp(t.side,u,q.hush);
 castRite('sealed',t.side,t.x,t.y,q.r,0,{tx:u.x,ty:u.y});note(u,'스킬 봉인!','#cfd8ea');
 for(const o of[...S.units,...S.p[t.side].towers])if(o.side===t.side&&o.hp>0&&!(UNITS[o.kind]&&isOrb(o))&&!o.phantom&&o.lane!==null&&!o.build&&dist(o,t)<=q.r+(o===t?0:o.r||22)){o.elw=Math.max(o.elw||0,o.max*q.shield*shieldMul(o));o.elwT=q.time}
 return true;
}

// ---- 매 순간 (battle.js의 step에서, 쓰러진 것을 치우기 전) ----
function sanctuaryStep(towers,dt){
 for(const o of[...S.units,...towers])if(o.elwT>0&&!(o.iso>0)){o.elwT-=dt;if(o.elwT<=1e-6||!(o.elw>1e-6))o.elw=o.elwT=0}
 for(const u of S.units)if(u.stigCd>0&&!(u.iso>0))u.stigCd-=dt;
 const act=towers.filter(t=>t.hp>0&&built(t)&&!(t.numb>0)),foes=t=>S.units.filter(u=>u.side!==t.side&&wardable(u)&&dist(u,t)<=rangeOf(t)+u.r);
 for(const t of towers)if(t.vowed>0&&!(t.iso>0))t.vowed=Math.max(0,t.vowed-dt);
 for(const t of act){const b=BUILDINGS[t.kind];
  if(b.vow||b.quiet)t.charge=Math.min(ENERGY.max,(t.charge??ENERGY.max)+ENERGY.max/(b.vow||b.quiet).every*dt); // 다시 쓸 수 있을 때까지를 에너지 막대로 보여 줌
  if(b.smoke){t.clock=(t.clock??b.smoke.every)-dt;if(t.clock<=1e-6){
   const list=foes(t).filter(u=>(u.guilt||0)<b.smoke.max&&!(u.censed>S.now));if(!list.some(u=>!(u.veil>0)))t.clock=0; // 범위 안에 적이 없으면 준비된 채로 기다림. u.censed: 향로가 여러 채여도 적마다 every초에 한 번만 쌓임
   else{t.clock=b.smoke.every;castRite('censed',t.side,t.x,t.y,rangeOf(t));for(const u of list){u.guilt=(u.guilt||0)+1;u.censed=S.now+b.smoke.every-.06;reveal(u)}}}}
  if(b.brand)for(const u of foes(t))if(!(u.stigma>0)&&!(u.stigCd>0)&&!(u.veil>0)&&hamperOf(u)){u.stigma=1;castRite('stigma',t.side,u.x,u.y,u.r+10,u.id)}
 }
 // 방해 효과가 새로 걸리거나(다시 걸려 길어진 것 포함) 끝난 것을 지난 순간과 비교해 찾음
 const wells=act.filter(t=>BUILDINGS[t.kind].drip),bells=act.filter(t=>BUILDINGS[t.kind].toll),watch=[0,1].map(s=>[...wells,...bells].some(t=>t.side!==s)); // watch[진영]: 그 진영의 유닛을 지켜볼지
 for(const u of S.units){
  if(!watch[u.side]){u.hv=null;continue}if(u.hp<=0||u.iso>0||isOrb(u))continue;
  const was=u.hv,now={};let ended=0;u.hm=u.hm||{};
  for(const k of HAMPER_SEEN){const v=u[k]>0?u[k]:0,w=was?.[k]||0;if(v)now[k]=v;if(v>w+1e-6){u.hm[k]=v;if(was)rung(1-u.side,u.lane)}else if(w&&!v)ended++}
  u.hv=now;if(!ended)continue;
  for(const t of wells)if(t.side!==u.side&&dist(u,t)<=rangeOf(t)+u.r){const d=BUILDINGS[t.kind].drip;t.stock=Math.min(d.most,(t.stock||0)+ended);castRite('drop',t.side,u.x,u.y,9,0,{tx:t.x,ty:t.y})}
 }
 for(const t of wells)wellPour(t);
 for(const t of bells){const v=BUILDINGS[t.kind].toll;t.tollT=Math.max(0,(t.tollT||0)-dt);t.charge=Math.min(ENERGY.max,(t.charge||0)+v.rate*dt);
  if(rungs[t.side][t.lane]&&t.tollT<=1e-6){t.tollT=v.rest;t.charge=Math.min(ENERGY.max,t.charge+v.gain)}
  if(t.charge>=ENERGY.max-1e-6)tollBell(t)}
 for(const r of rungs)r.fill(false);
 elquineStep(dt);
}
// 면죄의 우물: 물이 모이면 범위 안에서 체력 비율이 가장 낮은 아군 유닛이나 건물을 회복. 다친 아군이 없으면 물을 모아 둠
function wellPour(t){
 const d=BUILDINGS[t.kind].drip,r=rangeOf(t);
 while((t.stock||0)>=d.need){
  const o=[...S.units.filter(u=>u.side===t.side&&!u.phantom&&!isOrb(u)),...S.p[t.side].towers.filter(o=>o.lane!==null&&!o.build)].filter(o=>o.hp>0&&o.hp<o.max-1e-6&&!(o.iso>0)&&dist(o,t)<=r+(o.r||22)).sort((a,b)=>a.hp/a.max-b.hp/b.max||dist(a,t)-dist(b,t))[0];if(!o)return;
  t.stock-=d.need;const n=UNITS[o.kind]?healUnit(o,d.unit*dice()):mendTower(o,d.tower*dice());
  if(n>0)note(o,'+'+Math.ceil(n),'#8df09a');castRite('absolved',t.side,o.x,o.y,(o.r||22)+8,UNITS[o.kind]?o.id:0,{tx:t.x,ty:t.y});
 }
}
// 대성당의 종루: 그 길의 아군 모두에게 방어막, 방해 상태인 적의 방해 시간을 처음으로. 받을 유닛이 없으면 가득 찬 채로 기다림
function tollBell(t){
 const v=BUILDINGS[t.kind].toll,own=S.units.filter(u=>u.side===t.side&&u.lane===t.lane&&u.hp>0&&!u.phantom&&!isOrb(u)&&!(u.iso>0)),foe=S.units.filter(u=>u.side!==t.side&&u.lane===t.lane&&wardable(u)&&HAMPER_TIMED.some(k=>u[k]>0));
 if(!own.length&&!foe.length)return;t.charge=0;castRite('tolled',t.side,t.x,t.y,90);note(t,'종이 울립니다!','#fff3b0');
 // u.tolled: u.shield 중 종루로 얻은 양. 더해지지 않고 다시 채워짐
 for(const u of own){const old=Math.min(u.tolled||0,u.shield||0);u.tolled=Math.max(old,u.max*v.shield*shieldMul(u));u.shield=(u.shield||0)-old+u.tolled;castRite('shielded',t.side,u.x,u.y,u.r,u.id)}
 for(const u of foe){for(const k of HAMPER_TIMED)if(u[k]>0){u[k]=Math.max(u[k],u.hm?.[k]||0);if(u.hv)u.hv[k]=u[k]}castRite('renewed',t.side,u.x,u.y,u.r+8,u.id)}
}

// ---- 수호 엘퀴네스 ----
const elquineOf=side=>S.units.filter(u=>u.side===side&&u.kind=='elquine'&&u.hp>0&&!u.gone);
// 소환 대기가 끝남 (faith.js의 ripen). 이미 있던 엘퀴네스는 새로 온 것으로 바뀜
function callElquine(side,x,y){
 const l=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0].l;for(const u of elquineOf(side))banishElquine(u);
 sortie(side,'elquine',l,x,y);const u=S.units.at(-1);u.anchor={x,y};u.veil=0;u.upT=0;note(u,'엘퀴네스!','#8fe3ff');
}
function banishElquine(u,why){u.gone=true;castRite('elquineEnd',u.side,u.x,u.y,60);if(why)tell(u.side,why)}
// 기본 공격이 맞은 적: 기절. 마차와 보스급은 빙결만. 같은 적은 rest초에 한 번만 기절
const quellable=t=>!isCart(t)&&!UNITS[t.kind].star&&!UNITS[t.kind].sacred&&t.kind!='beast';
function quell(u,t){
 const q=UNITS[u.kind].quell;if(t.neutral){if(t!==S.dragon)t.rime=Math.max(t.rime||0,q.time);return} // 비늘갉이: 느려지기만 함
 if(!UNITS[t.kind]||t.hp<=0||!quellable(t)||t.quelled>S.now)return;
 stunUp(u.side,t,q.time);if(t.stun>0){t.quelled=S.now+q.rest;castRite('quelled',u.side,t.x,t.y,t.r+12,t.id)}
}
function elquineStep(dt){
 for(const u of S.units){const st=UNITS[u.kind];if(!st.anchor||u.hp<=0||u.gone||u.phantom||u.iso>0)continue;
  const P=S.p[u.side],{every,mana,low}=SPELLS.elquines.upkeep;
  u.upT=(u.upT||0)+dt;while(u.upT>=every-1e-6){u.upT-=every;P.mana=Math.max(0,P.mana-mana)}
  if(P.mana<=low){banishElquine(u,`마나가 ${low} 이하가 되어 엘퀴네스가 돌아갔습니다.`);continue}
  const f=!stopped(u)&&!nulled(u.side,u)&&traitOf(u,'frost');if(!f)continue;
  for(const o of S.units)if(o.side!==u.side&&wardable(o)&&dist(o,u)<=f.r+o.r){if(!(o.chill>0))chillUp(o,f.hold);else o.chill=Math.max(o.chill,f.hold)}}
}
// 엘퀴네스는 밀리거나 끌려가지 않고 소환된 자리를 지킴 (battle.js의 step에서 모든 움직임 뒤)
function anchorPin(){for(const u of S.units)if(u.anchor){u.x=u.anchor.x;u.y=u.anchor.y;u.sv=0;u.stand=u.retreat=null}}
