// 유닛의 에너지와 스킬. 수치는 config.js의 ENERGY와 UNITS의 skill
// u.energy: 지금 에너지. 저절로 조금씩 차고(chargeEnergy), 공격할 때마다 더 참(gainEnergy). 가득 차면 모두 소모하며 스킬을 씀(useSkill)
// 학회가 주문에 쓰는 진영의 마나(S.p[side].mana)와는 별개
const energyOf=u=>u.energy||0;
const unitSkill=u=>u.kind=='royal'?u.decree?MONARCH.skill:null:UNITS[u.kind].skill||null;
// 정화에 걸린 동안(silence)에는 차지 않음
function addEnergy(u,n){if(unitSkill(u)&&!(u.silence>0))u.energy=Math.min(ENERGY.max,energyOf(u)+n*(1+gearOf(u,'energy'))*(typeof leadEnergyMul=='function'?leadEnergyMul(u):1)*(inWaste(u)?SPELLS.wasteland.cut:1))}
const chargeEnergy=(u,dt)=>addEnergy(u,ENERGY.regen*(UNITS[u.kind].energyMul||1)*(u.haste>0?SPELLS.haste.rate:1)*dt);
// 아군이 주문을 쓸 때마다 에너지를 얻는 유닛(비전 검사)
function attuneAll(side){for(const u of S.units){const n=traitOf(u,'attune');if(n&&u.side===side&&u.hp>0&&!stopped(u))addEnergy(u,n)}}
function gainEnergy(u){const s=unitSkill(u);if(s)addEnergy(u,s.gain[0]+rand(s.gain[1]-s.gain[0]+1))}
// 환영은 에너지가 차는 것처럼 보이지만 스킬은 쓰지 않음. 정화에 걸린 동안에도 쓰지 못함
function useSkill(u,foes,towers){
 const s=unitSkill(u);if(!s||u.phantom||u.hp<=0||u.silence>0||u.hush>0||laneTruce(u.lane)||energyOf(u)<ENERGY.max-1e-6)return;
 const type=Object.keys(SKILLS).find(k=>s[k]);if(SKILLS[type](u,s[type],foes,towers)){u.energy=gearOf(u,'refund');gearPop(u,towers);reveal(u);mockSkill(u,type,s[type],towers)}
}
// 마법 도둑의 표식: 스킬의 조건이 모두 갖춰져 막 쓰려는 순간에 부름. 표식이 있으면 에너지를 없애고 그 자리에서 터지며 true를 돌려줌(이번 스킬은 쓰지 못하고, 에너지를 다시 채워야 함)
// 새 스킬을 만들면 쓸 대상을 확인한 뒤, 효과를 내기 전에 if(tripped(u))return false; 를 넣을 것
function tripped(u){
 if(sealedCast(u))return true; // 침묵의 회랑 (sanctuary.js)
 if(!(u.brand>0))return false;
 const{cost,dmg,r}=UNITS.manathief.brand,side=1-u.side;u.brand=0;u.energy=Math.max(0,energyOf(u)-cost);
 note(u,'에너지 -'+cost,'#88d8ff');castRite('brandPop',side,u.x,u.y,r);
 for(const o of S.units)if(o.side===u.side&&o.hp>0&&!isOrb(o)&&dist(o,u)<r+o.r)scorch(o,dmg,o!==u,'',{k:'arcane',side}); // 표식이 붙은 유닛은 피해 숫자 대신 '에너지 -25'를 보여 줌
 return true;
}
// 스킬 이펙트를 남김. 모양은 skillfx.js의 SKILL_FX, 숫자는 보이는 시간(초). o의 x, y는 이펙트의 중심(없으면 유닛의 자리), tx, ty는 이어지는 곳
const FX_TIME={aura:1.2,heal:1.1,self:1,raise:1.3,swords:1,hell:1.1,quake:1,mirror:1,empower:1,seize:1.3,breath:1,pour:.9,pierce:.8,inferno:1.5,bash:.7,dash:.8,absolve:1.4,devour:1.1,seal:1.6,overheat:1.2,decree:1,ripple:1,radiance:1.2,nova:1.3,hurl:1.1,cast:.8,surge:1.4,rift:1.2};
function castFx(u,skill,o){S.fx.push({id:newId(),skill,side:u.side,x:u.x,y:u.y,life:FX_TIME[skill],full:FX_TIME[skill],...o});return true}
// 교황의 스킬이 회복시키는 체력(평균). 가진 신앙심이 많을수록 큼
const absolveHeal=side=>{const{hp,per,most}=UNITS.pope.skill.absolve;return Math.min(most,hp+per*Math.floor(S.p[side].faith/100))};
// 고리 파수꾼의 스킬 피해(평균). 완성된 우리 토성 중 가장 많은 중첩을 따름
const rippleDmg=side=>{const{dmg,up,most}=UNITS.ringward.skill.ripple;return Math.min(most,dmg+up*Math.max(0,...S.p[side].towers.filter(t=>t.kind=='saturn'&&built(t)).map(t=>t.stock||0)))};
// 자신이나 r 안의 아군이 싸우고 있는지. 전진하는 동안 스킬을 헛되이 쓰지 않게 함
const engaged=(u,r)=>u.fighting||S.units.some(o=>o.side==u.side&&o.hp>0&&o.fighting&&dist(o,u)<=r);
// 스킬의 종류마다 효과. 쓸 대상이 없으면 false를 돌려주고, 에너지가 가득 찬 채로 기다림
const SKILLS={
 aura(u,s){if(!engaged(u,s.r)||tripped(u))return false;u.aura=s.time;note(u,'지휘!','#ffe08a');return castFx(u,'aura',{r:s.r})},
 heal(u,s){return mendOne(u,S.units.filter(o=>o!==u&&o.side==u.side&&o.hp>0&&dist(o,u)<=s.r),s.hp)},
 self(u,s){
  const allies=S.units.filter(o=>o.side==u.side&&o.hp>0&&!isOrb(o)&&dist(o,u)<=s.r);
  const needHeal=u.hp<u.max-1e-6,needShield=engaged(u,s.r)&&allies.some(o=>!(o.shield>=s.shield*shieldMul(o)-1e-6));
  if(!needHeal&&!needShield||tripped(u))return false;
  if(needHeal){const n=healUnit(u,s.hp*dice());if(n)note(u,'+'+Math.ceil(n),'#8df09a')}
  for(const o of allies){const sh=s.shield*shieldMul(o);if(!(o.shield>=sh))castRite('shielded',u.side,o.x,o.y,o.r,o.id);o.shield=Math.max(o.shield||0,sh)}
  return castFx(u,'self',{r:s.r});
 },
 raise(u,s){
  const q=graveFor(u,s.r);if(!q||tripped(u))return false;
  raiseGraves(u.side,[q]);return castFx(u,'raise',{tx:q.x,ty:q.y});
 },
 // 교황: 다치거나 기절, 속박, 빙결에 걸린 아군이 있어야 씀
 absolve(u,s){
  const bad=['stun','root','net','chill'],list=S.units.filter(o=>o.side===u.side&&o.hp>0&&!o.phantom&&!isOrb(o)&&dist(o,u)<=s.r),n=absolveHeal(u.side);
  if(!list.some(o=>o.hp<o.max-1e-6||bad.some(k=>o[k]>0))||tripped(u))return false;
  for(const o of list){cleanse(o,bad);const got=healUnit(o,n*dice());if(got)note(o,'+'+Math.ceil(got),'#8df09a')}
  return castFx(u,'absolve',{r:s.r});
 },
 // 무덤 기사: 무덤을 삼켜 회복하고 강해짐. 더 강해질 수 없고 다치지도 않았으면 기다림
 devour(u,s){
  const q=graveFor(u,s.r);if(!q||!(q.sin>0)&&(u.rage||0)>=s.most&&u.hp>=u.max-1e-6||tripped(u))return false;
  spendGraves([q]);usedGraves(u.side,1);u.rage=Math.min(s.most,(u.rage||0)+s.atk);const got=healUnit(u,s.hp*dice());if(got)note(u,'+'+Math.ceil(got),'#8df09a');
  return castFx(u,'devour',{tx:q.x,ty:q.y});
 },
 // 고리 파수꾼: 둘레의 지상 적 모두에게 피해와 빙결. 토성의 중첩이 많을수록 강함. 보이는 지상 적이 없으면 기다림
 ripple(u,s){
  const list=S.units.filter(o=>o.side!==u.side&&o.hp>0&&!airUnit(o)&&!isOrb(o)&&dist(o,u)<=s.r+o.r);if(!list.some(o=>!(o.veil>0))||tripped(u))return false;
  for(const o of list){scorch(o,skillDmg(u,rippleDmg(u.of??u.side)),true,'ice',{k:'frost',from:u,side:u.side});if(o.hp>0&&!(o.miracle>0))chillUp(o)}
  return castFx(u,'ripple',{r:s.r});
 },
 // 종말의 짐승: 묵시록 3인장 순환 (1 전쟁 → 2 기근 → 3 죽음)
 seal(u,s){
  const e=1-u.side,eUnits=S.units.filter(o=>o.side===e&&o.hp>0&&!isOrb(o)&&dist(o,u)<=s.r+o.r);
  const eTowers=S.p[e].towers.filter(t=>t.lane!==null&&t.hp>0&&dist(t,u)<=s.r+t.r);
  if(!eUnits.some(o=>!(o.veil>0))&&!eTowers.length||tripped(u))return false;
  const phase=u.seal=((u.seal||0)%3)+1;
  if(phase===1){ // 전쟁의 인장: 광역 화염 피해 + 적 유닛 약화(노쇠)
   note(u,'전쟁의 인장!','#ff6b4a');
   for(const o of[...eUnits,...eTowers])scorch(o,skillDmg(u,s.warDmg),true,'fire',{k:'fire',from:u,side:u.side});
   for(const o of eUnits)if(o.hp>0&&!(o.miracle>0))o.wither=Math.max(o.wither||0,s.warTime*mercyMul(u.side));
  }else if(phase===2){ // 기근의 인장: 광역 어둠 피해 + 화상(회복 감소) + 피해의 50% 본부 회복 + 상대 신앙심/마나 증발
   note(u,'기근의 인장!','#d4a6ff');let total=0;
   for(const o of[...eUnits,...eTowers]){const before=Math.max(0,o.hp)+(o.shield||0);scorch(o,skillDmg(u,s.famineDmg),true,'',{k:'dark',from:u,side:u.side});total+=Math.max(0,before-Math.max(0,o.hp)-(o.shield||0));if(UNITS[o.kind]&&o.hp>0)kindle(o,u.side)}
   if(total>0)healBase(u.side,total*s.famineLeech);
   if(S.p[e].nation=='holy'&&S.p[e].faith>0){const lost=Math.min(S.p[e].faith,s.famineFaith);S.p[e].faith-=lost;if(lost>0)note(S.p[e].base,'신앙심 -'+Math.round(lost),'#d4a6ff')}
   if(S.p[e].nation=='academy'&&S.p[e].mana>0){const lost=Math.min(S.p[e].mana,s.famineMana);S.p[e].mana-=lost;if(lost>0)note(S.p[e].base,'마나 -'+Math.round(lost),'#d4a6ff')}
  }else{ // 죽음의 인장: 광역 어둠 피해 + 역병 + 체력 20% 이하 즉시 처형 및 해골 병사 소환
   note(u,'죽음의 인장!','#a6e86b');const tax=UNITS.beast.tax;
   for(const o of eUnits){
    scorch(o,skillDmg(u,s.deathDmg),true,'',{k:'dark',from:u,side:u.side});
    if(o.hp>0){infect(o,1);if(!o.phantom&&!(o.miracle>0)&&!(o.iso>0)&&o.hp<=o.max*s.exec){o.hp=0;note(o,'처형!','#ff3b52');emberSave(o)}}
    if(o.hp<=0&&!o.phantom){sortie(u.side,'skeleton',o.lane,o.x,o.y);healBase(u.side,tax.killHeal*(UNITS[o.kind].summon?.5:1)*dice())}
   }
  }
  return castFx(u,'seal',{r:s.r,phase});
 },
 swords:(u,s)=>{if(!dropSwords(u,s))return false;const d=ahead(u);return castFx(u,'swords',{n:s.n,tx:u.x+d.x*s.len,ty:u.y+d.y*s.len})}, // faith.js
 hell:(u,s)=>openHell(u,s)&&castFx(u,'hell',{x:S.hells.at(-1).x,y:S.hells.at(-1).y,r:s.r}),
 quake:(u,s)=>openQuake(u,s)&&castFx(u,'quake',{r:s.r}), // golem.js
 // 비전 검사: 싸우지 않을 때도 바로 씀. 방어막과 치명타 확률(u.edge) 모두 사라지지 않고 쌓이므로 헛되지 않음
 empower(u,s){if(tripped(u))return false;u.shield=(u.shield||0)+s.shield*shieldMul(u);u.edge=(u.edge||0)+s.crit;return castFx(u,'empower')},
 // 마나 화수분: 진영의 마나를 채움. 마나가 이미 가득하면 에너지가 찬 채로 기다림. 싸우지 않을 때도 바로 씀
 pour(u,s){const P=S.p[u.side];if(!NATIONS[P.nation].mana||P.mana>=manaMax(P)||tripped(u))return false;const[lo,hi]=s.mana,got=gainPool(u.side,lo+rand(hi-lo+1));if(!got)return false;questWell(u.side,got);note(u,'마나 +'+got,'#8fc8ff');return castFx(u,'pour')},
 nova:(u,s)=>nova(u,s), // dreamstar.js
 hurl:(u,s,foes,towers)=>hurl(u,s,foes,towers), // rightarm.js
 mirror:makePhantom,seize,bash,overheat,dash,breath:openBreath,pierce,inferno:(u,s,foes,towers)=>inferno(u,s,towers),decree,radiance:openRadiance // openRadiance는 bahamut.js, openBreath는 craft.js, overheat는 siege.js, pierce는 hunt.js
};
// 왕실 보병(군주론 완료 후 출격): 몸 사이 거리 r 안 같은 길의 적 유닛 중 (체력+방어막 < 최대 체력*hpRate)인 적 1명을 즉시 처치하고 체력 heal 회복
function decree(u,s,foes,towers){
 const ok=o=>o.side!==u.side&&o.lane===u.lane&&o.hp>0&&!!UNITS[o.kind]&&o.kind!='gnawer'&&!o.phantom&&!isOrb(o)&&sees(u,o)&&canHit(u,o)&&!wallBlocked(u,o,towers)&&!(o.miracle>0)&&!(o.iso>0)&&!inGarden(o)&&o.reborn!==1&&gapTo(u,o)<=s.r&&o.hp+(o.shield||0)<o.max*s.hpRate;
 const tg=S.units.filter(ok).sort((a,b)=>b.max-a.max||gapTo(u,a)-gapTo(u,b))[0];if(!tg||tripped(u))return false;
 u.face={x:tg.x,y:tg.y};tg.hp=0;
 if(UNITS[tg.kind]&&!tg.phantom&&!tg.revived&&!tg.cloned&&!tg.turned&&!tg.gated&&!tg.suicide&&!tg.eaten&&tg.kind!='sixwing'&&!UNITS[tg.kind].sacred&&!tg.wingSaved){
  const sw=UNITS.sixwing.sixWings;
  const savior=S.units.filter(w=>w.side===tg.side&&w.kind=='sixwing'&&w.hp>0&&!w.phantom&&traitOf(w,'sixWings')&&(w.wings??sw.count)>0&&gapTo(tg,w)<=sw.r).sort((a,b)=>gapTo(tg,a)-gapTo(tg,b))[0];
  if(savior){savior.wings=(savior.wings??sw.count)-1;tg.hp=Math.max(1,tg.max*sw.hpRate);tg.wingSaved=true;note(tg,'여섯 날개!','#ffe08a');S.fx.push({side:tg.side,x:savior.x,y:savior.y,tx:tg.x,ty:tg.y,life:.65,col:'#ffe08a',w:3})}
 }
 if(tg.hp<=0&&!tg.phantom&&!tg.reborn&&!tg.suicide&&traitOf(tg,'revive')){
  tg.hp=1;tg.reborn=1;tg.reviveT=UNITS[tg.kind].revive.time;tg.dash=null;cleanse(tg);note(tg,'치명상 치유 중!','#ff4a5a');castRite('beastWound',tg.side,tg.x,tg.y,tg.r+30,tg.id);
 }
 emberSave(tg);note(tg,'왕명 집행','#ffe08a');
 if(tg.hp<=0){slain(u,tg);const got=healUnit(u,s.heal*dice());if(got)note(u,'+'+Math.ceil(got),'#8df09a')}
 return castFx(u,'decree',{by:u.id,tx:tg.x,ty:tg.y});
}
// 중갑 보병: 겨눈 적을 방패로 밀쳐 기절시킴. 이미 기절하거나 자는 적이면 바로 앞의 다른 적을 고르고, 없으면 기다림. 피해는 없음. 건물, 본부, 드래곤에는 쓰지 못함
function bash(u,{time},foes){
 if(!u.fighting||u.whirl>0)return false;
 const ok=f=>f.hp>0&&!!UNITS[f.kind]&&!stopped(f)&&gapTo(u,f)<=UNITS[u.kind].range+4,t=u.at&&!u.at.neutral&&ok(u.at)?u.at:foes.filter(ok).sort((a,b)=>gapTo(u,a)-gapTo(u,b))[0];if(!t||tripped(u))return false;
 u.face={x:t.x,y:t.y};daze(u.side,t,'stun',time);reveal(t);mark(t,'blunt',{from:u,res:'hard',w:1.3,side:u.side});
 return castFx(u,'bash',{by:u.id,tx:t.x,ty:t.y});
}
// 기사의 돌파: 적이 가장 많이 겹치는 쪽으로 돌진해, 마지막으로 벤 적의 바로 뒤에서 멈춤. 적 설치물과 본부는 뚫지 못하고 그 앞에서 멈춤
// 위치 사수로 멈춘 동안, 속박되거나 휠윈드를 도는 동안에는 쓰지 않음. 싸우기 전에도 적이 닿으면 바로 씀. 공중 유닛은 맞지 않음
function dash(u,{len:L,half,dmg,least},foes,towers){
 if(u.stand||u.root>0&&!(u.rush>0)||u.whirl>0||u.chest)return false;
 const seen=foes.filter(f=>f.hp>0&&UNITS[f.kind]),walls=towers.filter(t=>t.side!==u.side&&t.dir&&t.lane===u.lane&&t.hp>0&&!t.build),base=S.p[1-u.side].base;
 const on=(f,x,y,stop)=>{const a=(f.x-u.x)*x+(f.y-u.y)*y;return a>0&&a<=stop&&Math.abs((f.x-u.x)*y-(f.y-u.y)*x)<=half+f.r};
 let best=null;
 for(const f of seen){
  const d=dist(u,f);if(d<1||d>L)continue;const x=(f.x-u.x)/d,y=(f.y-u.y)/d;let cap=Infinity;
  for(const w of walls){const v=x*w.dir.x+y*w.dir.y,far=-along(w,u);if(v*far>0)cap=Math.min(cap,far/v-(wallT(w)+u.r+2)/Math.abs(v))}
  const a=(base.x-u.x)*x+(base.y-u.y)*y,o=(base.x-u.x)*y-(base.y-u.y)*x,q=(base.r+u.r+2)**2-o*o;if(a>0&&q>0)cap=Math.min(cap,a-Math.sqrt(q));
  if(u.lane===LOW.lane){const end=LOW_MID+LOW.gate-LOW.thick-u.r-1;for(let n=0;n<=L+40;n+=4)if(lowDeep(u.side,{x:u.x+x*n,y:u.y+y*n})>end){cap=Math.min(cap,n-4);break}} // 아랫길의 상대 관문 앞까지만
  const n=seen.filter(f=>on(f,x,y,Math.min(L,cap))).length;if(cap>0&&n>=least&&(!best||n>best.n||n===best.n&&d<best.d))best={n,d,x,y,cap};
 }
 if(!best||tripped(u))return false;
 const{x,y,cap}=best,hits=S.units.filter(f=>f.side!==u.side&&f.hp>0&&canHit(u,f)&&on(f,x,y,Math.min(L,cap))).map(f=>({f,a:(f.x-u.x)*x+(f.y-u.y)*y})),go=Math.min(cap,Math.max(...hits.map(h=>h.a+h.f.r))+u.r+4);
 let to={x:u.x+x*go,y:u.y+y*go};
 if(!(u.lane===LOW.lane&&inRing(to))){const q=onLane(u.lane,to),d=dist(q,to),wide=32*laneK(u.lane);if(d>wide)to={x:q.x+(to.x-q.x)*wide/d,y:q.y+(to.y-q.y)*wide/d}} // 길이 꺾이는 곳에서 길 밖으로 나가지 않게
 u.dash={from:{x:u.x,y:u.y},to,go,s:0,dmg:skillDmg(u,dmg),hits};note(u,'돌파!','#dfe9ff');return castFx(u,'dash',{by:u.id,tx:to.x,ty:to.y});
}
// 돌진하는 동안: 지나가는 순간 벰. 기절, 속박, 달아남으로 끊기면 아직 지나지 않은 적은 맞지 않음
function dashStep(u,dt){
 const D=u.dash,{from,to}=D;D.s=Math.min(D.go,D.s+UNITS[u.kind].skill.dash.speed*dt);const k=D.s/D.go;
 u.x=from.x+(to.x-from.x)*k;u.y=from.y+(to.y-from.y)*k;u.face={x:to.x+(to.x-from.x),y:to.y+(to.y-from.y)};u.fighting=true;
 for(const h of D.hits)if(!h.done&&(h.a<=D.s+u.r||k>=1)){h.done=true;scorch(h.f,D.dmg,true,'',{k:'slash',from,side:u.side,art:true})}
 if(k>=1)u.dash=null;
}
// 이단심문관: 상대가 이번 라운드에 쓴 주문 중 하나를 1회용으로 얻음. 이번 라운드가 끝날 때까지 유지됨(endRound). 이미 가지고 있거나 얻을 주문이 없으면 에너지가 찬 채로 기다림
// 성국이 쓸 수 없는 주문은 제외: 골렘 창조(소모할 골렘이 없음), 수호 엘퀴네스(유지할 마나가 없음), 절대선이나 금기의 맹세를 완료해 막힌 주문
function seize(u){
 const P=S.p[u.side],list=P.loan?[]:S.p[1-u.side].used.filter(k=>k!='forge'&&k!='elquines'&&!spellShut(u.side,k));if(!list.length||tripped(u))return false;
 P.loan=list[rand(list.length)];P.loanKeep=true;note(u,'이단 심문!','#ff9d6b');
 tell(u.side,`이단심문관이 '${SPELLS[P.loan].name}'의 1회용 주문을 얻었습니다. 이번 라운드가 끝날 때까지 쓸 수 있습니다.`);return castFx(u,'seize');
}
// list에서 체력 비율이 가장 낮은 유닛을 회복
function mendOne(u,list,hp){
 list=list.filter(o=>o.hp<o.max);if(!list.length||tripped(u))return false;
 const t=list.reduce((a,b)=>b.hp/b.max<a.hp/a.max?b:a),n=healUnit(t,hp*dice());
 note(t,'+'+Math.ceil(n),'#8df09a');return t===u?castFx(u,'self'):castFx(u,'heal',{tx:t.x,ty:t.y});
}
// 유닛이 아군 지휘관의 오라 안에 있는지 (오라가 겹쳐도 효과는 한 번)
const inAura=u=>u.mirAura>0||S.units.some(c=>c.aura>0&&c.side==u.side&&c.hp>0&&dist(c,u)<=UNITS[c.kind].skill.aura.r);
// 허상 부대: 누른 곳의 길(없거나 닫혀 있으면 null), 나오는 곳(본부 앞), 환영을 보냄. 그 길에 배치한 유닛의 모습을 따르고, 없으면 다른 길의 유닛, 그것도 없으면 찰흙 골렘과 견습 법사
function decoyLane(x,y){const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];return n.d<=SPELLS.decoy.r*laneK(n.l)?n.l:null}
const decoySpot=(side,l,s=110)=>point(l,side?len(l)-s:s);
function sendDecoys(side,l){
 const{hp,time}=SPELLS.decoy,count=arcane(side)?ARCANA.decoy:SPELLS.decoy.count,plain=u=>{const s=UNITS[u.kind];return u.lane!==null&&!s.star&&!s.sole&&!lofty(u.kind,side)&&!s.blast&&!s.pack&&!s.levy},all=S.p[side].roster.filter(plain),here=all.filter(u=>goesTo(u,l)),from=(here.length?here:all).map(u=>u.kind);
 const kinds=[...Array(count)].map((_,i)=>from.length?from[rand(from.length)]:i%2?'adept':'golem').sort((a,b)=>UNITS[a].range-UNITS[b].range); // 근접이 앞
 kinds.forEach((kind,i)=>{const p=decoySpot(side,l,150-Math.floor(i/2)*30);sortie(side,kind,l,p.x+rand(31)-15,p.y+rand(31)-15);Object.assign(S.units.at(-1),{hp,max:hp,phantom:true,life:time,veil:0})});
}
// 유닛 t의 환영을 바로 옆에 만듦. m: 환영의 체력(hp)과 남는 시간(time)
function phantomOf(t,m){
 sortie(t.side,t.kind,t.lane,t.x+rand(21)-10,t.y+rand(21)-10,t.items); // 빗자루를 탄 아군의 환영도 날아다님
 return Object.assign(S.units.at(-1),{hp:m.hp,max:m.hp,phantom:true,life:m.time,veil:0});
}
// 학회의 '비전 연마': 차원문, 공간 이동, 시간 가속, 투명화의 영향을 받은 유닛마다 거울 환술사의 것과 같은 환영을 하나 만듦. 환영과 명왕신, 전설 유닛(lofty)은 제외
const canMirage=u=>!u.phantom&&!u.turned&&u.hp>0&&!isOrb(u)&&!UNITS[u.kind].star&&!UNITS[u.kind].dart&&!UNITS[u.kind].hawk&&!lofty(u.kind,u.side)&&!UNITS[u.kind].anchor;
function mirageOf(u,m){const p=phantomOf(u,m);S.fx.push({side:u.side,x:p.x,y:p.y,r:p.r+14,life:.6,line:'#d9c8ff',fill:'#b48cff66'})}
function mirage(u){if(arcane(u.side)&&canMirage(u))mirageOf(u,UNITS.mirror.skill.mirror)}
// '원소 융합'(직전 속성이 비전): 주문을 쓴 곳에서 가장 가까운 아군 1명의 환영을 잠깐 만듦. 아군이 없으면 생략. 거리 제한은 없음
function fuseMirage(side,x,y){
 const at={x,y},u=S.units.filter(u=>u.side===side&&canMirage(u)).sort((a,b)=>dist(a,at)-dist(b,at))[0];
 if(u)mirageOf(u,{hp:UNITS.mirror.skill.mirror.hp,time:APEX.mirageSec});
}
// 거울 세계: 고른 길의 아군 유닛마다 바로 옆에 공격하는 환영을 1기씩 만듦 (최대 20기, 비싼 유닛부터)
function castMirrorWorld(side,l){
 const sp=SPELLS.mirrorworld;
 const eligible=S.units.filter(u=>u.side===side&&u.lane===l&&u.hp>0&&!u.phantom&&!u.turned&&!UNITS[u.kind].star&&!isOrb(u)&&!UNITS[u.kind].dart&&!UNITS[u.kind].hawk&&!lofty(u.kind,u.side)&&!UNITS[u.kind].anchor).sort((a,b)=>bodyCost(b.kind)-bodyCost(a.kind)).slice(0,sp.max);
 if(!eligible.length)return false;
 for(const src of eligible){
  const hp=Math.max(1,Math.round(src.max*sp.hpRate));
  sortie(side,src.kind,l,src.x+rand(21)-10,src.y+rand(21)-10,src.items);
  const p=S.units.at(-1);
  Object.assign(p,{hp,max:hp,phantom:true,atkPhantom:true,life:sp.time,veil:0,pAtk:atkOf(src),pCd:UNITS[src.kind].cd,pRange:UNITS[src.kind].range});
  S.fx.push({side,x:p.x,y:p.y,r:p.r+14,life:.6,line:'#d9c8ff',fill:'#b48cff66'});
 }
 return true;
}
// '비전 연마': 공격이나 주문으로 파괴된 환영(수명 종료 u.fade 및 거울 세계 환영 제외)이 폭발해 주변 적 유닛에게 피해
function mirageBurst(){
 const{dmg,r}=ARCANA.burst;
 for(const u of S.units){
  if(!u.phantom||u.atkPhantom||u.hp>0||u.fade||!arcane(u.side))continue;
  for(const o of S.units)if(o.side!==u.side&&o.hp>0&&!isOrb(o)&&dist(o,u)<r+o.r)scorch(o,dmg,false,'',{k:'arcane',from:u,side:u.side});
  S.fx.push({side:u.side,x:u.x,y:u.y,r,life:.45,line:'#d9c8ff',fill:'#9f7bff55'});
 }
}
// 거울 환술사: 가까운 아군부터 환영을 만듦. '비전 연마'를 완료하면 쓸 때마다 ARCANA.twin의 확률로 1기 대신 2기를 만들고, 아군이 모자라면 같은 아군의 환영을 더 만듦. 공격하지 않고, 시간이 지나면 사라짐. 명왕신은 고르지 않음
function makePhantom(u,m){
 if(!engaged(u,m.r))return false;
 const list=S.units.filter(o=>o!==u&&o.side==u.side&&o.hp>0&&!o.phantom&&!o.turned&&!UNITS[o.kind].star&&!UNITS[o.kind].dart&&!UNITS[o.kind].hawk&&!lofty(o.kind,o.side)&&!UNITS[o.kind].anchor&&dist(o,u)<=m.r).sort((a,b)=>dist(a,u)-dist(b,u));if(!list.length||tripped(u))return false;
 for(let i=0,n=arcane(u.side)&&Math.random()<ARCANA.twin?2:1;i<n;i++){const p=phantomOf(list[i%list.length],m);castFx(u,'mirror',{tx:p.x,ty:p.y})}
 return true;
}
