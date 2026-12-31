// 학회의 '천체 관측': 은신한 마법 구체가 길을 따라 목표 위치까지 나아가 그곳에 머물며, 그동안 늘 둘레를 밝힘. 체력이 다 떨어지면 터지고, 터진 자리를 잠시 더 밝힘. 수치는 config.js의 SPELLS.stargaze와 UNITS.orb
// 구체는 S.units의 환영(u.phantom)이라 거점, 퀘스트, 처치 수에 들지 않음. u.goal: 목표 위치
// S.sights: 터진 뒤 밝혀진 곳 {id, side, x, y, r, t}. 시야는 fog.js의 eyes, 은신은 hunt.js의 veilStep에서 처리함
const isOrb=u=>!!UNITS[u.kind]?.orb;
// 누른 곳의 목표 위치 {lane, x, y}. 길 위가 아니거나 닫힌 길이면 null. 아랫길은 상대 관문 앞까지, 공터에서는 누른 곳 그대로
function orbGoal(side,x,y){
 if(laneOpen(LOW.lane)&&inRing({x,y},-20))return{lane:LOW.lane,x,y};
 const l=decoyLane(x,y);if(l===null)return null;
 const L=len(l),s=project(l,{x,y}),far=l===LOW.lane?LOW_MID+LOW.gate-60:L-95,deep=Math.max(170,Math.min(far,side?L-s:s));
 return{lane:l,...decoySpot(side,l,deep)};
}
// 한 진영에 하나만. 새로 보내면 먼저 있던 것은 터지지 않고 사라짐 (체력을 0으로 해 겨누던 것이 멈추게 함)
function sendOrb(side,goal){
 for(const u of S.units)if(isOrb(u)&&u.side===side){u.hp=0;S.fx.push({side,x:u.x,y:u.y,r:u.r+14,life:.5,line:SPELLS.stargaze.line,fill:SPELLS.stargaze.fill})}
 S.units=S.units.filter(u=>!(isOrb(u)&&u.side===side));
 const p=decoySpot(side,goal.lane);sortie(side,'orb',goal.lane,p.x,p.y);
 Object.assign(S.units.at(-1),{phantom:true,life:HIDDEN,veil:HIDDEN,goal:{x:goal.x,y:goal.y}});
}
// 유닛과 같은 속도로 길을 따라감. 도착하면 그대로 머물고, 적 설치물에 막히면 그 앞에서 기다림
function orbWalk(u,towers,dt){
 const dir=u.side?-1:1,left=wagonDeep(u.side,u.lane,u.goal)-wagonDeep(u.side,u.lane,u);
 const stuck=towers.some(w=>w.dir&&w.hp>0&&!w.build&&w.side!==u.side&&w.lane===u.lane&&along(w,u)*dir<0&&gapTo(u,w)<=4);
 if(stuck||dist(u,u.goal)<=4){u.halt=true;return}
 const straight=left<40||u.lane===LOW.lane&&inRing(u)&&inRing(u.goal);
 u.face=u.goal;walk(u,!straight&&nextSpot(u,dir)||u.goal,dt);
}
// 터진 구체는 전장에서 사라지고 그 자리가 밝아짐
function orbStep(dt){
 S.sights.forEach(z=>z.t-=dt);S.sights=S.sights.filter(z=>z.t>1e-6);
 const gone=S.units.filter(u=>isOrb(u)&&u.hp<=0);if(!gone.length)return;
 const{r,hold}=SPELLS.stargaze;
 for(const u of gone){S.sights.push({id:newId(),side:u.side,x:u.x,y:u.y,r,t:hold});castRite('stargazed',u.side,u.x,u.y,r)}
 S.units=S.units.filter(u=>!gone.includes(u));
}

// ---- 그리기 ---- 내 구체의 목표 위치와, 지금 밝혀진 곳. 상대의 것은 보이지 않음
function drawOrbs(now){
 for(const u of S.units)if(isOrb(u)&&!u.side&&u.goal){const{x,y}=u.goal;if(dist(u,u.goal)<=6)continue;ring(x,y,SPELLS.stargaze.r,'#9fc4ff66');ring(x,y,12+4*Math.sin(now*.4),SPELLS.stargaze.line,SPELLS.stargaze.fill)}
 for(const z of S.sights)if(!z.side&&!z.quiet)ring(z.x,z.y,z.r,z.flare?SPELLS.m_flare.line:SPELLS.stargaze.line,z.flare?'#ffe08a18':'#9fc4ff1c');
}
