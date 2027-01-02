// 좌상단 숲의 숲속 교역소(MARKET_AT)와 윗길 거점 연동 무적 포탑(고대 감시탑, OUTPOST). 수치는 config.js
const BAG=1000; // 교역소 1회용 주문(P.bag)의 순서 오프셋 (일반 주문 인덱스, LOAN=99와 겹치지 않게)

// ---- 고대 감시탑 (무적 포탑, 윗길 거점 연동) ----
const newTurret=()=>({owner:null,wait:0,cd:0,aim:null});
const turretTier=()=>OUTPOST.tiers[Math.min(OUTPOST.tiers.length-1,Math.max(0,S.round-1))];
const turretActive=()=>S.turret.owner!==null&&!(S.turret.wait>0);
// 윗길 거점 주인이 바뀔 때 잠시 정지한 뒤 새 진영 편으로 전환 (neutral.js의 takePost에서 호출)
function turretShift(side){
 if(S.turret.owner===side)return;
 S.turret.owner=side;S.turret.wait=OUTPOST.wait;S.turret.cd=0;S.turret.aim=null;
 const col=side?'#ff6b6b':'#4da3ff';
 const pDur=2.2*flowRate();
 S.fx.push({side,x:OUTPOST.x,y:OUTPOST.y,r:46,life:.9,line:col,fill:col+'44'},{turretPulse:pDur,side,x:EDGE,y:EDGE,life:pDur,full:pDur});
 note(OUTPOST,'고대 감시탑 전환 중…',col);
}
function turretStep(dt){
 if(typeof tutorOff=='function'&&tutorOff('turret'))return;
 const T=S.turret;
 if(T.owner===null){T.aim=null;return}
 if(T.wait>0){T.wait=Math.max(0,T.wait-dt);T.aim=null;if(T.wait<=1e-6){T.wait=0;note(OUTPOST,'고대 감시탑 가동!',T.owner?'#ff6b6b':'#4da3ff')}return}
 T.cd-=dt;if(T.cd>1e-6)return;
 const cfg=turretTier();
 const pool=S.units.filter(u=>u.side!==T.owner&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&dist(OUTPOST,u)<=OUTPOST.range+u.r);
 if(!pool.length){T.cd=0;T.aim=null;return}
 const foes=[];for(let i=0;i<cfg.targets&&pool.length;i++)foes.push(pool.splice(rand(pool.length),1)[0]); // 매 공격마다 범위 내 무작위 선택
 T.cd=OUTPOST.cd;T.aim={x:foes[0].x,y:foes[0].y};
 for(const u of foes){
  const dmg=cfg.flat+u.max*cfg.pct;
  if(riftTake(u,T.owner,{x:OUTPOST.x,y:OUTPOST.y},{n:dmg,k:'relic'}))continue; // 뫼비우스 궤도기구
  const lag=Math.min(SHOTS.relic.slow,.1+dist(OUTPOST,u)/1600);
  scorch(u,dmg,false,'',{k:'relic',from:OUTPOST,side:T.owner,lag},{tx:OUTPOST.x,ty:OUTPOST.y,src:'turret',tier:Math.min(3,Math.max(1,S.round))});
  if(u.hp>0&&!(u.miracle>0)){u.tSlow=OUTPOST.slowTime;u.tSlowRate=cfg.slow}
 }
}

// ---- 숲속 교역소 ----
const newMarket=()=>({open:false,slots:[]});
const marketDiscount=(side,known=false)=>((known?S.posts[1].known[side]:S.posts[1].owner)===side)?MARKET_AT.discount:0;
const marketPrice=(side,kind,known=false)=>Math.round(MARKET_ITEMS[kind].cost*(1-marketDiscount(side,known)));
function pickMarketKind(exclude){
 const pool=MARKET_KINDS.filter(k=>!exclude.includes(k));
 return pool.length?pool[rand(pool.length)]:MARKET_KINDS[rand(MARKET_KINDS.length)];
}
function marketOpen(){
 S.market.open=true;const chosen=[];
 S.market.slots=[];
 for(let i=0;i<MARKET_AT.slots;i++){const k=pickMarketKind(chosen);chosen.push(k);S.market.slots.push({kind:k,sold:false})}
}
function marketTurn(){
 if(!S.market.open){marketOpen();return}
 for(let i=0;i<MARKET_AT.slots;i++){
  if(Math.random()>=MARKET_AT.swapRate)continue;
  const s=S.market.slots[i];
  const others=S.market.slots.filter((o,j)=>j!==i&&o&&!o.sold).map(o=>o.kind);
  const avoid=s&&!s.sold?[...others,s.kind]:others;
  S.market.slots[i]={kind:pickMarketKind(avoid),sold:false};
 }
}
const canBuyMarket=(side,idx)=>{
 if(S.over||S.waiting||S.phase!='round'||!S.market.open)return false;
 const slot=S.market.slots[idx];if(!slot||slot.sold)return false;
 const P=S.p[side],item=MARKET_ITEMS[slot.kind];if(!item||P.gold<marketPrice(side,slot.kind))return false;
 if(slot.kind=='m_ink'&&P.ink)return false;
 if(item.spell&&P.bag.length>=6)return false;
 return true;
};
// 긴급 비계 보강 적용: 현재 건설 중인 구조물에 진행도 +30% 및 실제 6초 피격 정지 면역
function applyBrace(side,only){
 const P=S.p[side],cfg=MARKET_ITEMS.m_scaffold;
 const list=only?[only]:P.towers.filter(t=>t.build===1&&t.hp>0&&t.lane!==null);
 if(!list.length){P.braceNext=true;return false}
 if(only)P.braceNext=false;
 for(const t of list){
  t.brace=Math.max(t.brace||0,cfg.brace);
  t.hp=Math.min(t.max,t.hp+t.max*cfg.boost);
  if(t.hp>=t.max-1e-6){finishBuild(t);note(t,'완성!','#8df09a');S.fx.push({side:t.side,x:t.x,y:t.y,r:t.r+16,life:.8,line:'#8df09a',fill:'#8df09a55'})}
  else note(t,'비계 보강!','#ffe08a');
 }
 return true;
}
function buyMarket(side,idx){
 if(!canBuyMarket(side,idx))return false;
 const P=S.p[side],slot=S.market.slots[idx],k=slot.kind,item=MARKET_ITEMS[k],price=marketPrice(side,k);
 P.gold-=price;slot.sold=true;
 if(item.spell){
  P.bag.push({id:newId(),k});
  tell(side,`숲속 교역소에서 '${item.name}'을(를) ${price}G에 구매했습니다. 대기 칸에서 사용하세요.`);
 }else if(k=='m_horn'){
  P.horn=Math.max(P.horn||0,item.time);
  S.fx.push({side,x:P.base.x,y:P.base.y,r:P.base.r+30,life:.7,line:'#a8ffb0',fill:'#4fdc6a44'});
  tell(side,`행군 피리! ${secs(item.time)} 동안 모든 아군 유닛의 이동 속도가 ${Math.round(item.speed*100)}% 증가합니다.`);
 }else if(k=='m_bell'){
  let n=0;
  for(const u of S.units)if(u.side===side&&u.hp>0&&!u.phantom&&unitSkill(u)){
   u.energy=Math.min(ENERGY.max,(u.energy||0)+item.energy);n++;
   S.fx.push({side,x:u.x,y:u.y,r:u.r+14,life:.45,line:'#5fd4ff',fill:'#5fd4ff33'});
  }
  tell(side,`작은 활력 종! 전장의 아군 스킬 유닛 ${n}기의 에너지가 +${item.energy} 충전되었습니다.`);
 }else if(k=='m_scaffold'){
  const hit=applyBrace(side);
  tell(side,hit?`긴급 비계 보강! 건설 중인 구조물의 진행도가 +${Math.round(item.boost*100)}% 오르고 ${secs(item.brace)}간 공격받아도 멈추지 않습니다.`:`긴급 비계 보강 예약! 다음에 짓는 구조물 1채에 진행도 +${Math.round(item.boost*100)}%와 ${secs(item.brace)} 보강이 자동 적용됩니다.`);
 }else if(k=='m_repair'){
  const bGot=healBase(side,item.base*dice(),true);let tCnt=0;
  for(const t of P.towers){const b=BUILDINGS[t.kind];if(!b||b.wall||!built(t)||t.hp>=t.max-1e-6)continue;
   const got=Math.min(t.max-t.hp,t.max*item.rate*healRate(t));if(got>0){t.hp+=got;tCnt++;note(t,'+'+Math.ceil(got),'#8df09a')}}
  tell(side,`성벽 보수재! 본부 체력 +${Math.ceil(bGot)}, 아군 건물 ${tCnt}채를 보수했습니다.`);
 }else if(k=='m_bond'){
  P.bonds.push({left:item.turns,gold:item.payout});
  tell(side,`단기 교역 어음 구매! ${item.turns}턴 뒤 시작 시 ${item.payout}G를 돌려받습니다.`);
 }else if(k=='m_ink'){
  P.ink=true;
  tell(side,`비술 잉크! 다음 1티어 주문 1회가 ${NATIONS[P.nation].mana?'마나 0(과부하 없음)':'사용 횟수 미소모(0회 남은 주문도 가능)'}로 발동합니다.`);
 }
 jesterFind(side);
 tell(1-side,`상대가 숲속 교역소에서 '${item.name}'을(를) 구매했습니다.`);
 return true;
}

// ---- 비술 잉크 (1티어 일반 주문 1회 무료) ----
const inkApplies=(side,k)=>{const sp=SPELLS[k];return!!sp&&!sp.market&&k!='surge'&&tierOf(k,side)===1};
const inkFree=(P,k)=>!!P.ink&&inkApplies(P.base.side,k);

// ---- 교역소 1회용 주문 타깃팅 및 발동 ----
function dropSpot(side,x,y){
 const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];
 if(!n||n.d>SPELLS.m_drop.r*laneK(n.l))return'시야가 있는 길 위를 누르세요.';
 const l=n.l,q=point(l,n.s);
 if(l===LOW.lane&&lowDeep(side,q)>LOW_MID+LOW.ring*.85)return'아랫길은 공터까지만 투입할 수 있습니다.';
 if(!seenSpot(side,{x,y},SPELLS.m_drop.r))return'시야가 닿는 곳에만 투입할 수 있습니다.';
 if(nulled(side,{x,y}))return'상대의 무효화 영역 안에는 사용할 수 없습니다.';
 return{lane:l,x:q.x,y:q.y};
}
function finishDrop({side,x,y,lane}){
 const l=lane!==undefined?lane:[0,1,2].map(i=>near(i,{x,y})).sort((a,b)=>a.d-b.d)[0].l;
 sortie(side,SPELLS.m_drop.unit,l,x,y);
 note({x,y},'용병 투입!','#ffe08a');
 S.fx.push({side,x,y,r:42,life:.6,line:'#ffe08a',fill:'#ff9d2e44'});
}
function castMarketSpell(side,k,x,y){
 const sp=SPELLS[k],at={x,y};
 if(k=='m_flare'){
  S.sights.push({id:newId(),side,x,y,r:sp.r,t:sp.time,flare:true});
  S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});
  note(at,'신호탄!','#ffe08a');return true;
 }
 if(k=='m_ward'){
  const list=S.units.filter(u=>u.side===side&&u.hp>0&&!isOrb(u)&&dist(u,at)<sp.r+u.r).sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,sp.most);
  if(!list.length)return false;
  list.forEach(u=>{sparkUp(u,sp.shield,sp.time);S.fx.push({side,x:u.x,y:u.y,r:u.r+12,life:.45,line:sp.line,fill:sp.fill})});
  S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});return true;
 }
 if(k=='m_gust'){
  const big=BUILDINGS.moon.shove.big;
  const list=S.units.filter(u=>u.side!==side&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.miracle>0)&&dist(u,at)<sp.r+u.r);
  list.forEach(u=>{u.dash=null;u.sv=Math.max(u.sv||0,sp.shove*(BIG_SHOVE.includes(u.kind)?big:1))});
  S.fx.push({moon:.45,x,y,r:sp.r,life:.45,side},{spell:true,x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});return true;
 }
 if(k=='m_cleanse'){
  const keys=[...HAMPERS,'flame','tSlow'];
  const list=S.units.filter(u=>u.side===side&&u.hp>0&&!isOrb(u)&&dist(u,at)<sp.r+u.r);
  if(!list.length)return false;
  list.forEach(u=>{if(cleanse(u,keys))note(u,'정화!','#fff3b0')});
  S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});return true;
 }
 if(k=='m_duel'){
  const u=S.units.filter(u=>u.side===side&&u.hp>0&&!isOrb(u)&&!u.phantom&&!UNITS[u.kind].star&&!UNITS[u.kind].cargo&&dist(u,at)<sp.r+u.r).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!u)return false;
  u.duelCrit=(u.duelCrit||0)+sp.hits;
  note(u,'확정 치명타 ×'+u.duelCrit,'#ffb03a');
  S.fx.push({x:u.x,y:u.y,r:u.r+22,life:.55,side,line:sp.line,fill:sp.fill});return true;
 }
 if(k=='m_drop'){
  const q=dropSpot(side,x,y);if(typeof q=='string')return false;
  S.falls.push({id:newId(),k,side,x:q.x,y:q.y,lane:q.lane,t:sp.fall});
  S.fx.push({spell:true,x:q.x,y:q.y,r:sp.r,life:sp.fall,side,line:sp.line,fill:sp.fill});return true;
 }
 if(k=='m_drain'){
  const eye=eyes(side);
  const list=S.units.filter(u=>u.side!==side&&u.hp>0&&!u.phantom&&unitSkill(u)&&seenBy(eye,u)&&dist(u,at)<sp.r+u.r).sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,sp.most);
  if(!list.length)return false;
  list.forEach(u=>{u.energy=Math.max(0,(u.energy||0)-sp.drain);note(u,'에너지 -'+sp.drain,'#d9b8ff')});
  S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});return true;
 }
 return false;
}

// ---- 매 프레임 / 매 턴 갱신 ----
function forestStep(dt){
 turretStep(dt);
 for(const P of S.p){
  if(P.horn>0)P.horn=Math.max(0,P.horn-dt);
  for(const t of P.towers)if(t.brace>0)t.brace=Math.max(0,t.brace-dt);
 }
}
function forestTurn(){
 if(typeof tutorOff=='function'&&tutorOff('market'))return;
 marketTurn();
 for(const side of[0,1]){
  const P=S.p[side];
  if(P.bonds.length){
   const next=[];
   for(const b of P.bonds){if(--b.left<=0){P.gold+=b.gold;note(P.base,'어음 +'+b.gold+'G','#f2c14e');tell(side,`단기 교역 어음이 만기되어 ${b.gold}G를 받았습니다.`)}else next.push(b)}
   P.bonds=next;
  }
 }
}
