// 성국의 피의 제단, 마왕성, 저주 : 부정한 흉물, 저주 : 융합의 규칙. 수치는 config.js, 모형과 이펙트와 소리는 infernalfx.js
// 피의 제단의 t.rite: 의식이 끝나 베리스가 나올 때까지 남은 시간(실제 초), t.sum: 바친 유닛의 최대 체력의 합. t.kin: 이 건물과 목숨이 이어진 유닛(베리스나 마왕). 그 유닛의 u.bond가 이 건물
// S.horrors: 부정한 흉물. 드래곤처럼 neutral이고 kind와 side가 없음. home: 나타난 자리(여기서 roam까지만 배회), to: 지금 걸어가는 곳, rotT: 지난 자해부터 흐른 시간
const upperLane=l=>l!==LOW.lane&&l!==1; // 마왕성이 1.5배로 세는 길. 아랫길에는 건물을 지을 수 없으므로 사실상 윗길
const berisHp=sum=>{const r=BUILDINGS.bloodaltar.rite;return Math.min(r.cap,Math.round(r.hp+sum*r.rate))};
// 제물이 바쳐지는 장면(infernalfx.js의 drawOfferings). how: blood(피의 제단의 잔), altar(공양 제단 위), blade(그 자리에서 칼에), maw(성물함 안), castle(마왕성이 건물을 삼킴). wait: 여럿일 때 차례로 끌려가게 늦추는 정도(0~.3)
const offerUp=(o,t,how,wait=0)=>castRite('offered',o.side,o.x,o.y,o.r||22,0,{kind:o.kind,how,wait,tx:t.x,ty:t.y});
// ---- 턴 시작 ----
// 출격이 끝난 직후: 이번 턴에 같은 길로 출격한 아군 유닛(S.units의 before번째부터)을 모두 바침. 의식이 진행 중이거나 베리스가 살아 있으면 받지 않음
function bloodTurn(side,before){
 for(const t of S.p[side].towers){
  const r=BUILDINGS[t.kind].rite;if(!r||!built(t)||t.rite>0||t.kin)continue;
  const list=S.units.slice(before).filter(u=>u.side===side&&u.lane===t.lane&&u.hp>0&&!u.phantom&&!u.turned&&!u.bond&&!UNITS[u.kind].sacred);if(!list.length)continue;
  let sum=0,life=0;list.forEach((u,i)=>{sum+=u.max;life+=u.hp;offerUp(u,t,'blood',Math.min(.3,i*.3/Math.max(4,list.length)));u.hp=0;u.suicide=true;note(u,'제물','#ff4a5a')});
  t.sum=sum;t.rite=r.wait;gainCrimson(side,life*.5);usedGraves(side,list.length); // 금기된 타락: 1기를 무덤 1개로 세고, 공양 제단처럼 바친 체력의 절반이 죄악
  castRite('bloodrite',side,t.x,t.y,70,0);note(t,`제물 ${list.length}기!`,'#ff4a5a');
  tell(side,`피의 제단이 ${list.length}기를 삼켰습니다. ${secs(r.wait)} 뒤 체력 ${berisHp(sum).toLocaleString()}의 ${nameOf('beris')}가 출격합니다.`);
 }
}
// 마왕성: '마왕 소환'을 완료하기 전에는 같은 길에서 가장 가까운 아군 건물 하나를 바치고, 완료한 뒤에는 그 길에 마왕이 없으면 하나를 내보냄
const offeringFor=t=>S.p[t.side].towers.filter(o=>o!==t&&o.lane===t.lane&&built(o)&&!o.march&&!BUILDINGS[o.kind].wall&&!BUILDINGS[o.kind].outpost).sort((a,b)=>dist(a,t)-dist(b,t))[0]||null;
function castleTurn(side){
 const P=S.p[side],done=()=>!!P.quests.demonlord?.done;
 for(const t of[...P.towers]){
  const c=BUILDINGS[t.kind].throne;if(!c||!built(t))continue;
  if(!done()){const o=offeringFor(t);if(o)feedCastle(side,t,o)}
  if(done()&&!t.kin){bindUnit(t,c.spawn,54);castRite('lordrise',side,t.kin.x,t.kin.y,70,t.kin.id);tell(side,`마왕 아스모데우스가 ${NAMES[t.lane]}에 강림했습니다!`);tell(1-side,'어디선가 마왕이 강림했습니다!')}
 }
}
function feedCastle(side,t,o){
 const P=S.p[side],k=upperLane(t.lane)?BUILDINGS[t.kind].throne.upper:1,n=o.hp*k;
 autoQuest(side);P.undo=P.undo.filter(e=>e.o!==o&&e.o!==t);o.hp=0;o.demolished=true;if(o.ward)o.ward.hp=0;spillCrew([o]);P.towers=P.towers.filter(q=>q!==o&&q!==o.ward); // demolished: 재건과 상대가 부순 건물로 세지 않음
 offerUp(o,t,'castle');note(t,'제물 +'+Math.round(n),'#ff7a5c');tell(side,`마왕성이 ${josa(nameOf(o.kind,side),'을','를')} 제물로 삼켰습니다. (+${Math.round(n)})`);
 questStep(side,(g,v)=>g.type=='feedhall'?v+n:v);
}
// 건물 t 앞의 길에 유닛을 내보내고 목숨을 이음
function bindUnit(t,kind){const q=onLane(t.lane,t);sortie(t.side,kind,t.lane,q.x,q.y);const u=S.units.at(-1);u.off={x:0,y:0};u.bond=t;t.kin=u;return u}
// ---- 매 순간 ----
// 한쪽이 사라지면 다른 쪽도 쓰러짐. 쓰러진 유닛을 세는 것들보다 먼저 불러야 함 (battle.js의 step)
function infernalStep(towers,dt){
 for(const t of towers){
  if(!(t.rite>0)||!built(t))continue; // 시간 격리 동안에는 멈춤
  t.rite-=dt;if(t.rite>1e-6)continue;t.rite=0;
  const u=bindUnit(t,'beris'),k=u.max/UNITS.beris.hp;u.max=u.hp=berisHp(t.sum)*k;t.sum=0; // k: 헌신의 맹세로 늘어난 비율
  castRite('berisrise',t.side,u.x,u.y,64,u.id);tell(t.side,`${nameOf('beris')}가 깨어나 출격했습니다! 피의 제단이 부서지면 함께 쓰러집니다.`);
 }
 for(const u of[...S.units]){
  const st=UNITS[u.kind],t=u.bond;
  if(u.hp>0&&!u.phantom&&!(u.iso>0)){
   if(st.regen){u.regenT=(u.regenT||0)+dt;if(u.regenT>=st.regen.every-1e-6){u.regenT-=st.regen.every;healUnit(u,u.max*st.regen.rate*dice(),true)}}
   if(st.decay){u.rotT=(u.rotT||0)+dt;if(u.rotT>=st.decay.every-1e-6){u.rotT-=st.decay.every;u.hp-=u.max*st.decay.rate;if((u.miracle>0||inGarden(u))&&u.hp<1)u.hp=1;if(u.hp<=1e-6){u.hp=0;u.suicide=true;castRite('bonefall',u.side,u.x,u.y,46)}}}
  }
  if(u.defile>0)defileUnit(u,dt);
  if(!t||u.phantom)continue;
  if(u.went){t.kin=null;continue} // 마지막 턴의 철수는 쓰러진 것이 아님
  if(t.hp<=0||!S.p[u.side].towers.includes(t)){if(u.hp>0){u.hp=0;u.suicide=true;note(u,'계약 소멸','#ff8a8a');castRite('unbound',u.side,u.x,u.y,50)}t.kin=null}
  else if(u.hp<=0){
   t.kin=null;
   if(BUILDINGS[t.kind].throne){t.hp=0;t.demolished=true;castRite('castlefall',t.side,t.x,t.y,74);tell(t.side,'마왕이 쓰러져 마왕성이 무너졌습니다.');tell(1-t.side,'마왕을 쓰러뜨렸습니다!')}
   else tell(t.side,`${nameOf('beris')}가 쓰러졌습니다. 피의 제단이 다음 턴부터 다시 제물을 받습니다.`)}
 }
 horrorStep(towers,dt);
}
// ---- 저주 : 부정한 흉물 ----
const canDefile=u=>{const s=UNITS[u.kind];return!u.phantom&&!u.turned&&!u.chest&&!u.bond&&!(u.hush>0)&&!(u.defile>0)&&!lofty(u.kind,u.side)&&!s.cargo&&!s.cart&&!s.tribute&&!s.star&&!s.dart&&!s.hawk&&!s.span&&s.hp>0};
function defileUnit(u,dt){
 const stop=why=>{u.defile=0;tell(u.side,`저주받은 ${josa(nameOf(u.kind,u.side),'이','가')} ${why} 부정한 흉물이 되지 못했습니다.`);S.fx.push({side:u.side,x:u.x,y:u.y,text:'저주 실패',col:'#c3ccd8',life:1})};
 if(u.hp<=0){stop('쓰러져');return}if(u.hush>0){stop('침묵에 걸려');return}if(u.iso>0)return;
 u.defile-=dt;if(u.defile>1e-6)return;u.defile=0;
 const s=SPELLS.defile.beast;S.units=S.units.filter(o=>o!==u);u.hp=0; // 쓰러진 것이 아니므로 무덤, 신앙심, 사망 능력, 처치로 세지 않음
 S.horrors.push({id:newId(),neutral:true,horror:true,by:u.side,lane:u.lane,home:{x:u.x,y:u.y},x:u.x,y:u.y,r:s.r,hp:s.hp,max:s.hp,atk:s.atk,cd:.4,rotT:0,dealt:[0,0],move:false,face:{x:u.x,y:u.y+1}});
 castRite('horrorrise',u.side,u.x,u.y,s.roam);for(const side of[0,1])tell(side,'부정한 흉물이 태어났습니다! 아군과 적을 가리지 않고 공격합니다.');
}
function horrorStep(towers,dt){
 const s=SPELLS.defile.beast;
 for(const h of S.horrors){
  if(h.hp<=0)continue;h.cd-=dt;h.move=false;h.rotT+=dt;
  if(h.rotT>=s.every-1e-6){h.rotT-=s.every;h.hp-=h.max*s.decay;if(h.hp<=1e-6){h.hp=0;continue}}
  let tg=null,best=1e9;
  for(const o of[...S.units,...towers]){if(o.hp<=0||o.veil>0||o.iso>0||isOrb(o)||airUnit(o)||laneTruce(o.lane)||dist(o,h.home)>s.roam+(o.r||22))continue;const d=dist(o,h)-h.r-(o.r||22);if(d<best){best=d;tg=o}}
  if(tg){h.to=null;h.face={x:tg.x,y:tg.y};
   if(best>s.range){h.move=true;stride(h,tg,best-s.range+1,dt);continue}
   if(h.cd<=0){h.cd=s.cd;h.blow=(h.blow||0)+1;strike(h,tg,h.atk)}continue}
  if(h.idle>0){h.idle-=dt;continue}
  if(!h.to){const a=Math.random()*Math.PI*2,d=s.roam*.75*Math.sqrt(Math.random());h.to={x:h.home.x+Math.cos(a)*d,y:h.home.y+Math.sin(a)*d}}
  h.move=true;h.face=h.to;stride(h,h.to,Infinity,dt*.7);if(dist(h,h.to)<2){h.to=null;h.idle=.5}
 }
 for(const h of S.horrors)if(h.hp<=0)castRite('horrorend',h.by,h.x,h.y,60);
 S.horrors=S.horrors.filter(h=>h.hp>0);
}
const liveHorrors=()=>S.horrors.filter(h=>h.hp>0);
// 비늘갉이와 흉물: 드래곤을 맞히지 않는 범위 피해가 함께 맞히는 중립
const strays=()=>[...beasts(),...liveHorrors()];
// 유닛이 맞서 싸울 가까운 흉물. 더 가까운 적이 있으면 적이 먼저 (battle.js의 step)
function horrorFor(u,far){
 if(!S.horrors.length||u.phantom||u.fetch||UNITS[u.kind].volley||UNITS[u.kind].razer)return null;
 const near=Math.max(AGGRO,Math.min(far,GAP_MAX));let tg=null,best=near;for(const h of S.horrors){if(h.hp<=0)continue;const d=gapTo(u,h);if(d<best){best=d;tg=h}}return tg;
}
// 공격 건물과 본부가 흉물을 쏨: 사거리 안에 더 가까운 적이 없을 때만. 수호상과 박격포대, 천둥포는 제외. 쏠 흉물이 있으면 true
function shootHorror(b,st,range,dt){
 if(!S.horrors.length||st.wake||!st.atk||b.hp<=0||b.base&&disarmed(b.side))return false;
 let h=null,best=range;for(const o of S.horrors)if(o.hp>0&&(b.base||o.lane===b.lane)&&dist(b,o)<best){best=dist(b,o);h=o}if(!h)return false;
 if(S.units.some(u=>u.side!==b.side&&u.hp>0&&!(u.veil>0)&&!(u.iso>0)&&(b.base||u.lane===b.lane)&&gunHits(b,u)&&dist(b,u)<best))return false;
 b.cd-=dt;if(b.cd<=0){b.cd=st.cd;if(!b.base)hawkCall(b,h);shot(b,h,st.atk,false,st.laser||st.pool?'fire':st.nova?'ice':'')}return true;
}
// ---- 저주 : 융합 ----
const fuseList=(side,x,y)=>gravesIn(x,y,SPELLS.fuse.r).filter(q=>q.side===side).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y})).slice(0,SPELLS.fuse.cap);
const fuseStats=n=>{const s=UNITS.bonegolem;return{hp:s.hp+s.grow.hp*n,atk:Math.round(s.atk+s.grow.atk*n)}};
function fuseGraves(side,x,y){
 const list=fuseList(side,x,y),n=list.length;
 if(!n){tell(side,'범위 안에 우리 무덤이 없어 융합에 실패했습니다.');S.fx.push({side,x,y,text:'융합 실패',col:'#c3ccd8',life:1.2});return}
 spendGraves(list);usedGraves(side,n);for(const q of list)castRite('fusesoul',side,q.x,q.y,11,0,{tx:x,ty:y});
 const l=[0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0].l;sortie(side,'bonegolem',l,x,y);
 const u=S.units.at(-1),f=fuseStats(n);u.max=u.hp=f.hp*u.max/UNITS.bonegolem.hp;u.rage=f.atk-UNITS.bonegolem.atk;u.bones=n;
 castRite('golemrise',side,x,y,70,u.id);tell(side,`무덤 ${n}기로 해골 골렘을 만들었습니다. 체력 ${Math.round(u.max).toLocaleString()}, 공격력 ${f.atk}.`);
}
// 해골 골렘의 기본 공격이 맞으면 주변의 다른 적 유닛과 구조물에 뼈 파편이 튐. 본부는 맞지 않음
function boneChips(u,tg,foes){
 const c=UNITS[u.kind].chips,n=atkOf(u)*c.rate;
 for(const f of[...foes,...strays()])if(f!==tg&&!f.base&&f.hp>0&&dist(tg,f)<=c.r)scorch(f,skillDmg(u,n),false,'',{k:'bone',from:tg,who:u.side});
 castRite('bonechip',u.side,tg.x,tg.y,c.r);
}
// ---- 마왕과 베리스의 스킬 (skill.js의 SKILLS) ----
// 마왕: 지금 먼저 노릴 적 건물. 앞을 설치물이 막고 있으면 설치물부터. 위치 사수로 멈춘 동안에는 보통 유닛처럼
function prowlFor(u,towers){
 const r=UNITS[u.kind].prowl;if(!r||u.phantom||u.stand||u.whirl>0)return null;
 const tg=towers.filter(t=>t.side!==u.side&&t.lane===u.lane&&t.hp>0&&!(t.iso>0)&&!t.dir&&gapTo(u,t)<=r+reachMore(t)).sort((a,b)=>gapTo(u,a)-gapTo(u,b))[0];if(!tg)return null;
 const dir=u.side?-1:1;return towers.filter(w=>w.dir&&!fliesOver(u,w)&&w.hp>0&&!w.build&&w.side!==u.side&&w.lane===u.lane&&along(w,u)*dir<0&&along(w,tg)*dir>0).sort((a,b)=>gapTo(u,a)-gapTo(u,b))[0]||tg;
}
// 마왕의 '멸망의 참격': 겨눈 쪽으로 길게 땅을 가름. 구조물은 더 크게 맞고 한동안 멈춤. 공중 유닛과 본부는 맞지 않음
function hellcleave(u,s,foes,towers){
 const ok=f=>f&&f.hp>0&&!f.base&&!f.neutral&&!(f.iso>0)&&gapTo(u,f)<=s.len,tg=ok(u.at)?u.at:foes.filter(ok).sort((a,b)=>!!BUILDINGS[b.kind]-!!BUILDINGS[a.kind]||gapTo(u,a)-gapTo(u,b))[0];if(!tg||tripped(u))return false;
 const reach=s.len+u.r,d=dist(u,tg)||1,x=(tg.x-u.x)/d,y=(tg.y-u.y)/d,on=f=>{const a=(f.x-u.x)*x+(f.y-u.y)*y;return a>-(f.r||22)&&a<=reach+(f.r||22)&&Math.abs((f.x-u.x)*y-(f.y-u.y)*x)<=s.half+(f.r||22)};
 u.face={x:tg.x,y:tg.y};note(u,'멸망의 참격!','#ff5a3c');
 for(const f of[...S.units.filter(o=>o.side!==u.side&&!airUnit(o)&&!isOrb(o)),...towers.filter(t=>t.side!==u.side),...strays()]){
  if(f.hp<=0||!on(f))continue;const b=!!BUILDINGS[f.kind];
  scorch(f,skillDmg(u,s.dmg*(b?s.raze:1)),true,'',{k:'slash',from:u,side:u.side,w:1.5,lag:.12+dist(u,f)/1400});if(b&&f.hp>0&&!BUILDINGS[f.kind].wall)f.numb=Math.max(f.numb||0,s.numb)}
 return castFx(u,'hellcleave',{tx:u.x+x*reach,ty:u.y+y*reach,half:s.half});
}
// 베리스의 '선혈의 향연': 주변 적의 피를 빨아들여 회복하고, 살아남은 적이 한동안 베리스를 노리게 함
function bloodfeast(u,s){
 const list=S.units.filter(o=>o.side!==u.side&&o.hp>0&&!isOrb(o)&&!immune(o)&&dist(o,u)<=s.r+o.r);if(!list.some(o=>!(o.veil>0))||tripped(u))return false;
 let took=0;note(u,'선혈의 향연!','#ff4a5a');
 for(const o of list){const was=Math.max(0,o.hp);scorch(o,skillDmg(u,s.dmg),true,'',{k:'dark',from:u,side:u.side});took+=was-Math.max(0,o.hp)}
 const got=healUnit(u,took*s.drain,true);if(got)note(u,'+'+Math.ceil(got),'#8df09a');
 const bait=canTaunt(u)?tauntHits(u.side,u):[];for(const o of list)if(o.hp>0&&bait.includes(o)){o.taunted=s.time;o.tauntBy=u}
 for(const o of list.slice(0,14))castRite('bloodpull',u.side,o.x,o.y,o.r,0,{tx:u.x,ty:u.y}); // 적마다 뜯겨 나온 피가 베리스에게 빨려 감
 return castFx(u,'bloodfeast',{r:s.r});
}
SKILLS.hellcleave=hellcleave;SKILLS.bloodfeast=bloodfeast;
Object.assign(FX_TIME,{hellcleave:1.3,bloodfeast:1.4});
Object.assign(RITE_TIME,{bloodrite:2,berisrise:1.8,lordrise:2.4,devoured:1.5,castlefall:1.8,unbound:1.3,defile:1.6,horrorrise:2,horrorend:1.5,fuse:1.6,fusesoul:1.2,golemrise:1.7,bonechip:.5,bonefall:1.3});
