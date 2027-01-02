if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 처음부터 끝까지 이어지는 튜토리얼 하나와, 따로 고르는 세력 배우기(faction). LESSONS에서 faction이 아닌 단원은 차례로 이어짐. 수치는 config.js의 TUTOR·COST·TURN·TURN_GOLD·RUSH_PRICE·OUTSKIRT에서 동적으로 읽음
const mineTowers=k=>S.p[0].towers.filter(t=>t.kind==k&&t.lane!==null);
const mineOf=k=>S.p[0].towers.find(t=>t.kind==k);
const shopAt=(c,k)=>()=>shopTab===c?WIDE&&shopTier[c]?`[data-panel="${c}"] [data-page="0"]`:`[data-buy="${k}"]`:`[data-cat="${c}"]`;
const rushCostOf=k=>Math.round(COST[k]*RUSH_PRICE/100);
const tutorVars=()=>({
 inf:COST.inf,archer:COST.archer,cannon:COST.cannon,net:COST.net,netUses:SPELLS.net.uses,
 knight:COST.knight,turn:realTime(TURN),tGold:turnGold(),startGold:GOLD[0],
 rushPct:RUSH_PRICE-100,infRush:rushCostOf('inf'),
 supIn:BUILDINGS.supply.income,supOut:Math.round(BUILDINGS.supply.income*OUTSKIRT.k),
 supCost:COST.supply,supEarned:S.learn?.earned||0,
 ch2Foes:TUTOR.ch2.foes,ch2Loss:TUTOR.ch2.loss,
 ch3Foes:TUTOR.ch3.foes,ch3Turns:TUTOR.ch3.turns,
 ch4Inf:TUTOR.ch4.inf,ch4Angels:TUTOR.ch4.angels,
 ch5Need:TUTOR.ch5.hold,ch5Held:S.learn?.held||0,
 buildTime:realTime(BUILD.time),spellMax:SPELL_MAX,aegisCap:AEGIS.cap,loot:S.learn?.loot||0,scaleTime:realTime(DRAGON.scales[0][0]),
 postOne:Math.round(postBase(1)),postTwo:Math.round(postBase(1)*2),postTop:Math.round(postBase(1)*POSTS[1].cap),
 ch6Goal:TUTOR.ch6.goal,ch6Dmg:Math.floor(Math.max(0,S.p[1].base.max-S.p[1].base.hp)),
 royalCount:TACTICS.muster.count,
 kNeed:TUTOR.kingdom.need,kWait:S.learn?standingCount():0,kGoal:TUTOR.kingdom.goal,
 miracleCost:MIRACLE_COST,prayerFaith:BUILDINGS.prayer.faith,
 vowFaith:QUESTS.devotion.faith,absFaith:QUESTS.absolute.faith,
 acMana:TUTOR.academy.mana,acFoes:TUTOR.academy.foes,
 fireMana:SPELLS.fire.mana,
 fireHeat:Math.round(SPELLS.fire.mana*(1+OVERLOAD.base)),
 fireVsChill:SPELLS.fire.vsChill,
 manaWellLo:BUILDINGS.manawell.mana[0],manaWellHi:BUILDINGS.manawell.mana[1],
 acadTurnMana:NATIONS.academy.mana.turn,
 heroGoal:QUESTS.herocall.goals[0].n,
 heroStart:QUESTS.herocall.goals[0].n-3,
 heroStacks:Math.min(QUESTS.herocall.goals[0].n,S.p[0].stacks||0),
 heroTargets:UNITS.hero.stack.targets
});
const fmtTutor=s=>String(s).replace(/\{(\w+)\}/g,(_,k)=>tutorVars()[k]??'{'+k+'}');
const loadTutorDone=()=>{try{return new Set(JSON.parse(localStorage.getItem(TUTOR.key)||'[]'))}catch{return new Set()}};
const saveTutorDone=id=>{try{const s=loadTutorDone();s.add(id);localStorage.setItem(TUTOR.key,JSON.stringify([...s]))}catch{}};
const tutorOff=f=>!!S.learn&&(LESSONS[S.learn.ch]?.off||[]).includes(f);
const tutorLanes=()=>S.learn?(LESSONS[S.learn.ch]?.lanes||[1]):[0,1,2];
const tutorStep=()=>S.learn?LESSONS[S.learn.ch]?.steps[S.learn.i]:null;
const learning=()=>!!S.learn&&!S.waiting;
const learnHold=()=>learning()&&(!tutorStep()?.run||!!S.learn.aside||!!S.learn.done||!!S.learn.fail);

// 장별 실습 추천 자리 (가운데 길 기준: laneMore(1)=32.25 → 최소 off=87.25)
const tutorPos={
 unit(s,off=0){const q=onLane(1,point(1,s));return{x:q.x-q.dir.y*off,y:q.y+q.dir.x*off}},
 tower(s,off=92){const q=onLane(1,point(1,s));return{x:q.x-q.dir.y*off,y:q.y+q.dir.x*off}},
 wall(s){return wallSpot(0,1,s)}
};
function clearAndBuy(k,p,isWall=false){
 const ok=buy(0,k);if(!ok)return null;
 if(UNITS[k]){const u=S.p[0].roster.at(-1);if(p)placeUnit(0,u,p);else musterMid(0,u);return u}
 const t=S.p[0].towers.at(-1);if(p)placeTower(t,p);else planTower(t);
 if(!isWall&&t.lane===null)planTower(t);
 return t;
}
function spawnFoeWave(n,kind='inf'){
 const b=S.p[1].base;
 for(let i=0;i<n;i++){
  const q=onLane(1,point(1,len(1)-95-(i%3)*22)),off=((i%2)*2-1)*(Math.floor(i/2)*14);
  sortie(1,kind,1,q.x-q.dir.y*off,q.y+q.dir.x*off);
 }
 note(b,`적 ${nameOf(kind)} ${n}기 출격!`,'#ff6b6b');
}
// 화면을 그곳으로 옮김. 지도 전체가 보일 때(휴대폰의 처음 화면)는 옮길 필요가 없음
function panTo(p){if(p&&(WIDE||zoom>1.01))moveLook((p.x-HALF)/50,(p.y-HALF)/50)}
function angelReadyForNet(){
 const angels=S.units.filter(u=>u.side===1&&u.kind=='angel'&&u.hp>0&&!(u.net>0));
 if(!angels.length)return false;
 const sup=S.learn.supply,allies=S.units.filter(u=>u.side===0&&u.hp>0);
 return angels.some(a=>a.hp<a.max||allies.some(u=>dist(u,a)<=TUTOR.ch4.angelIn)||sup&&sup.hp>0&&dist(sup,a)<=TUTOR.ch4.supplyIn);
}
// 중갑 보병이 방금 스킬을 썼는지 (스킬 이펙트로 앎)
const heavySkilled=()=>S.fx.some(f=>f.skill=='bash'&&!f.side);
// '용과 보물': 용과 비늘갉이를 연습용으로 약하게 함. 상대 쪽 비늘갉이는 이미 쓰러진 것으로 침
function weakenWild(){
 const T=TUTOR.dragon,b=S.dens[0].beast,D=S.dragon;
 if(b){b.hp=b.max=T.gnawer;b.dealt=[0,0]}if(D){D.hp=D.max=T.hp;D.dealt=[0,0];D.felled[1]=true}
}
const eggHome=()=>S.p[0].rewards.some(o=>o.k=='gnawer')||!!S.learn.used?.includes('gnawer');
const cardIn=()=>S.p[0].rewards.find(o=>o.k!='gnawer')?.k,cardUsed=()=>!!S.learn.used?.some(k=>k!='gnawer'),chestHome=()=>!!cardIn()||cardUsed();
const noTreasure=()=>S.turn>=TUTOR.dragon.failTurn&&!chestHome();
function standingCount(){return S.units.filter(u=>u.side===0&&u.hp>0&&u.stand).length}
function tutorStandSpot(){
 const s=(TUTOR.kingdom.standMin+TUTOR.kingdom.standMax)/2,q=onLane(1,point(1,s));
 return{x:q.x,y:q.y,r:TACTICS.stand.r};
}
function tutorCardOk(id){
 if(!S.learn)return true;
 const st=tutorStep();if(!st||!st.allowCard)return true;
 return st.allowCard==='anyEdict'?EDICTS.includes(id):[].concat(st.allowCard).includes(id);
}
// 세력 장에서 칙령, 계시, 연구 고르기 화면을 띄울 단계인지. 띄울 단계(allowCard, keepVows)면 true, 아니면 false, 세력 장이 아니면 null(평소 규칙대로)
function tutorVows(){
 if(!S.learn||!LESSONS[S.learn.ch]?.faction)return null;
 const st=tutorStep();return!!(st?.allowCard||st?.keepVows);
}
function setupKingdomPart2(withHero=false,targetI=null){
 const ch=LESSONS.findIndex(c=>c.id=='kingdom');
 const i=targetI??LESSONS[ch].steps.findIndex(s=>s.part===2);
 reset();
 begin('kingdom','kingdom',false,false,{ch,i,part:2,earned:0,held:0,waveTurn:0,turnDmg:0,stepBought:{},done:false,fail:null});
 S.p[0].gold=COST.hero;S.p[1].gold=0;
 S.p[0].stacks=QUESTS.herocall.goals[0].n-3;
 S.p[0].rank=0;S.p[0].quests={};
 for(let j=0;j<3;j++){const u={id:newId(),kind:'inf',lane:1,paid:COST.inf};S.p[0].roster.push(u);placeUnit(0,u,tutorPos.unit(195,(j-1)*24))}
 if(withHero){
  clearAndBuy('hero',tutorPos.unit(175,0));
  autoQuest(0);
  questFold.herocall=false;
 }
 S.learn.i=i;say('');learnKey=null;
}
function tutorAllowUse(kind,k,x,y){
 if(!S.learn)return true;
 const st=tutorStep();if(!st)return true;
 if(kind==='card'){if(!st.allowCard)return true;return st.allowCard==='anyEdict'?EDICTS.includes(k):[].concat(st.allowCard).includes(k)}
 if(kind==='tactic'){
  if(st.allowAll||LESSONS[S.learn.ch]?.allowAll&&st.run)return true;
  if(!st.allowTactic||![].concat(st.allowTactic).includes(k)){tell(0,'지금은 다른 것을 할 차례예요.');return false}
  if(k==='stand'&&st.standIn){
   const n=near(1,{x,y}),s=project(1,{x,y});
   if(n.d>TACTICS.stand.r||s<TUTOR.kingdom.standMin||s>TUTOR.kingdom.standMax){tell(0,'반짝이는 곳에 위치 사수를 놓아 주세요.');return false}
  }
  return true;
 }
 if(kind==='miracle'){
  if(st.allowAll||LESSONS[S.learn.ch]?.allowAll&&st.run)return true;
  if(!st.allowMiracle||![].concat(st.allowMiracle).includes(k)){tell(0,'지금은 기적을 쓸 차례가 아니에요.');return false}
  return true;
 }
 if(kind==='spell'){
  if(st.allowAll||LESSONS[S.learn.ch]?.allowAll&&st.run)return true;
  if(!st.allowSpell||![].concat(st.allowSpell).includes(k)){tell(0,'지금은 그 주문을 쓸 차례가 아니에요.');return false}
  return true;
 }
 return true;
}

const BASE_OFF=['quest','tactic','aegis','post','market','turret','trade'];
const LEARNED_4={inf:99,archer:99,cannon:99,tower:99,wall:99,supply:99,net:99};
const SKILL_SEEN=()=>heavySkilled()?'중갑 보병이 스킬로 적을 기절시켰어요! 싸우면 에너지가 차고, 가득 차면 스킬을 저절로 써요.':''; // 실습 도중 한 번 멈추고 보여 줄 글
const LESSONS=[
 {
  id:'first',title:'첫 출격',desc:'유닛은 매 턴 다시 나간다',
  gold:()=>COST.inf*3+COST.archer*2,
  off:BASE_OFF,
  init(){S.p[1].base.hp=S.p[1].base.max=TUTOR.ch1.foeBase},
  steps:[
   {text:'적 본부를 부수면 이기고, 내 본부가 부서지면 져요.'},
   {text:()=>WIDE?'빈 곳을 끌거나 화살표키를 누르면 화면이 움직여요. 마우스 휠을 굴리면 확대, 축소돼요.':'두 손가락을 벌리거나 \'확대\'를 누르면 가까이 보이고, 오므리면 다시 멀어져요. 확대한 뒤 빈 곳을 끌면 화면이 움직여요.',
    at:()=>WIDE?'#zoomOut':'#zoom',
    enter(){S.learn.camAt={x:look.x,z:look.z,zoom}},
    done:()=>S.learn.camAt&&(Math.hypot(look.x-S.learn.camAt.x,look.z-S.learn.camAt.z)>.5||Math.abs(zoom-S.learn.camAt.zoom)>.05)},
   {text:'반짝이는 보병을 눌러 3기 사 보세요. 1기에 {inf}골드예요.',allow:{inf:3},at:shopAt(0,'inf'),done:()=>S.p[0].roster.filter(u=>u.kind=='inf').length>=3},
   {text:'산 유닛은 길 위에 바로 서요. 1기를 끌어서 다른 자리로 옮겨 보세요.',
    enter(){shopTab=null;S.learn.movedFrom=S.p[0].roster.map(u=>({u,x:u.x,y:u.y}))},
    done:()=>S.learn.movedFrom?.some(a=>a.u.lane!==null&&(Math.hypot(a.u.x-a.x,a.u.y-a.y)>8))},
   {text:'멀리서 쏘는 쇠뇌병도 2기 사 보세요. 보병이 앞에서 맞아 주면 오래 쏠 수 있어요.',allow:{archer:2},at:shopAt(0,'archer'),done:()=>S.p[0].roster.filter(u=>u.kind=='archer').length>=2},
   {text:'잘못 샀다면 \'되돌리기\'를 눌러 보세요. 다음 턴이 시작되기 전에는 낸 골드를 그대로 돌려받아요.',allowUndo:true,at:()=>'#undo',done:()=>S.p[0].roster.filter(u=>u.kind=='archer').length<2},
   {text:'이제 쇠뇌병을 다시 1기 사세요.',allow:{archer:1},at:shopAt(0,'archer'),done:()=>S.p[0].roster.filter(u=>u.kind=='archer').length>=2},
   {text:'필요 없는 유닛은 판매 칸으로 끌면 원래 가격을 돌려받아요. 건물은 남은 체력만큼만 돌려받아요.',at:()=>'#sell'},
   {text:'\'준비 완료\'를 누르면 전투가 시작돼요. 유닛은 스스로 걸어가 싸워요.',allowReady:true,at:()=>'#ready',done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'유닛이 적 본부로 가고 있어요. 지켜보세요.',run:true,done:()=>S.turn>=2||S.p[1].base.hp<=0},
   {text:'{turn}초마다 새 턴이 와요. 한 번 산 유닛은 쓰러져도 매 턴 다시 나가요.'},
   {text:'이제 적 본부를 부숴 보세요.',run:true,done:()=>S.p[1].base.hp<=0,enter(){if(S.p[1].base.hp<=0)nextLesson()}},
   {text:'적 본부를 부쉈어요! 매 턴 다시 나가니, 유닛은 일찍 살수록 이득이에요.',end:true}
  ]
 },
 {
  id:'defense',title:'막는 법',desc:'건물은 저절로 돌아오지 않는다',
  gold:()=>COST.tower+COST.wall+COST.inf*3,
  off:BASE_OFF,
  practice:{
   failMsg:'적이 본부까지 왔어요. 쇠뇌탑을 길에 바짝 붙이고 그 앞에 목책을 놓아 보세요.',
   setup(){
    clearAndBuy('tower',tutorPos.tower(215,92));
    clearAndBuy('wall',tutorPos.wall(265),true);
    clearAndBuy('inf',tutorPos.unit(195,0));
    clearAndBuy('inf',tutorPos.unit(195,24));
    clearAndBuy('inf',tutorPos.unit(195,-24));
   },
   verify(){
    const t=mineTowers('tower')[0],w=mineTowers('wall')[0];
    if(!t||!w)return'쇠뇌탑과 목책이 모두 배치되지 않음';
    if(dist(t,w)>rangeOf(t))return'목책이 쇠뇌탑 사거리 밖';
    return'';
   }
  },
  steps:[
   {text:'이번에는 적이 쳐들어와요. 내 본부를 지켜야 해요.'},
   {text:'쇠뇌탑을 사서 가운데 길 옆에 놓아 보세요. 다가오는 적을 스스로 쏴요.',allow:{tower:1},at:()=>mineOf('tower')?'#tray [data-item="tower"]':shopAt(1,'tower')(),done:()=>mineTowers('tower').length>=1},
   {text:'목책을 사서 쇠뇌탑 가까운 길 위에 놓아 보세요. 적은 부숴야 지나가고, 우리 편은 그냥 지나가요.',allow:{wall:1},at:()=>mineOf('wall')?'#tray [data-item="wall"]':shopAt(1,'wall')(),
    done:()=>{const t=mineTowers('tower')[0],w=mineTowers('wall')[0];return!!t&&!!w&&dist(t,w)<=rangeOf(t)}},
   {text:'적 보병 {ch2Foes}기가 와요. 남은 골드로 더 준비하고 \'준비 완료\'를 누르세요.',allow:{inf:99,archer:99,tower:99,wall:99},allowReady:true,at:()=>'#ready',
    check(){const t=mineTowers('tower')[0],w=mineTowers('wall')[0];if(!t)return 1;if(!w||dist(t,w)>rangeOf(t))return 2;return-1},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'본부가 체력을 {ch2Loss} 잃기 전에 모두 막으세요.',run:true,noBuyMsg:'라운드 중에 사는 법은 조금 뒤에 배워요.',
    onTurn(n){if(n===1){spawnFoeWave(TUTOR.ch2.foes);S.learn.waveTurn=1}},
    fail:()=>S.p[0].base.max-S.p[0].base.hp>=TUTOR.ch2.loss||S.turn>=10,
    done:()=>S.learn.waveTurn>=1&&S.units.filter(u=>u.side===1&&u.hp>0).length===0},
   {text:'잘 막았어요! 유닛은 매 턴 다시 나가지만, 부서진 건물은 돌아오지 않아요. 라운드가 끝난 뒤 골드를 내야 복구할 수 있어요.'},
   {text:'건물은 자리를 지키고, 유닛은 적 본부까지 가요. 둘을 섞어 쓰세요.',end:true}
  ]
 },
 {
  id:'economy',title:'돈 쓰는 법',desc:'외곽은 더 벌지만 지켜야 한다',
  gold:()=>COST.supply+COST.tower+COST.inf*2+rushCostOf('inf')+rushCostOf('wall'),
  off:BASE_OFF,
  practice:{
   failMsg:'보급고가 부서졌어요. 쇠뇌탑을 보급고에 바짝 붙여 보세요.',
   setup(){
    const sup=clearAndBuy('supply',tutorPos.tower(340,92));
    clearAndBuy('tower',tutorPos.tower(340,148));
    clearAndBuy('inf',tutorPos.unit(220,-18));
    clearAndBuy('inf',tutorPos.unit(220,18));
    S.learn.supply=sup;
   },
   verify(){
    const s=mineTowers('supply')[0],t=mineTowers('tower')[0];
    if(!s||!t)return'보급고와 쇠뇌탑이 모두 배치되지 않음';
    if(!remote(s))return'보급고가 외곽이 아님';
    if(dist(s,t)>TUTOR.ch3.near)return`쇠뇌탑이 보급고에서 ${Math.round(dist(s,t))} 떨어짐`;
    return'';
   }
  },
  steps:[
   {text:'골드는 턴이 시작될 때마다 들어와요. 쓰지 않은 골드는 사라지지 않고 남아요.'},
   {text:'보급고를 사서 금색 원 밖으로 끌어다 놓으세요. 본부 옆이면 턴마다 {supIn}골드, 원 밖이면 {supOut}골드를 벌어요.',allow:{supply:1},at:()=>mineOf('supply')?'#tray [data-item="supply"]':shopAt(1,'supply')(),
    done:()=>{const s=mineTowers('supply')[0];if(s&&remote(s)){S.learn.supply=s;return true}return false}},
   {text:'원 밖은 본부가 지켜 주지 못해요. 쇠뇌탑을 보급고 바로 옆에 놓으세요.',allow:{tower:1},at:()=>mineOf('tower')?'#tray [data-item="tower"]':shopAt(1,'tower')(),
    done:()=>{const s=mineTowers('supply')[0],t=mineTowers('tower')[0];return!!s&&!!t&&dist(s,t)<=TUTOR.ch3.near}},
   {text:'보병도 2기 사 두세요.',allow:{inf:2},at:shopAt(0,'inf'),done:()=>S.p[0].roster.filter(u=>u.kind=='inf').length>=2},
   {text:'적 보병이 턴마다 {ch3Foes}기씩 와요. 보급고를 두 턴 동안 지키세요.',allowReady:true,at:()=>'#ready',
    check(){const s=mineTowers('supply')[0],t=mineTowers('tower')[0];if(!s||!remote(s))return 1;if(!t||dist(s,t)>TUTOR.ch3.near)return 2;if(S.p[0].roster.filter(u=>u.kind=='inf').length<2)return 3;return-1},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'기본 {tGold}골드와 보급고가 번 {supOut}골드가 들어왔어요.',
    onTurn(n){if(n<=TUTOR.ch3.turns)spawnFoeWave(TUTOR.ch3.foes)}},
   {text:'라운드 중에 사면 {rushPct}% 비싸고, 다음 턴부터 나가요. 보병을 {infRush}골드에 1기 더 사 보세요.',allow:{inf:1},at:shopAt(0,'inf'),
    done:()=>S.learn.stepBought?.inf>=1},
   {text:'건물도 라운드 중에 지을 수 있어요. 목책을 사서 보급고 앞에 놓고 \'짓기\'를 누르세요.',allow:{wall:1},at:()=>mineOf('wall')?'#plan [data-build]':shopAt(1,'wall')(),
    enter(){panTo(S.learn.supply)},done:()=>mineTowers('wall').length>=1},
   {text:'보급고를 지키세요. 건물은 짓는 데 {buildTime}초가 걸리고, 공격받는 동안에는 멈춰요.',run:true,allow:{inf:99,archer:99,tower:99,wall:99,supply:99},hud:()=>`보급고가 번 골드 ${S.learn?.earned||0} / 지은 값 ${COST.supply}`,
    onTurn(n){if(n<=TUTOR.ch3.turns)spawnFoeWave(TUTOR.ch3.foes)},
    fail:()=>{const s=S.learn.supply;return!s||s.hp<=0||!S.p[0].towers.includes(s)||S.turn>=10},
    done:()=>S.turn>=3},
   {text:'보급고가 {supEarned}골드를 벌어서 지은 값 {supCost}골드를 넘었어요! 일찍 지을수록 더 많이 벌어요.',end:true}
  ]
 },
 {
  id:'counter',title:'상성과 주문',desc:'뭉친 적은 대포, 날아온 적은 그물과 원거리',
  gold:()=>COST.cannon+COST.archer*4+COST.net,
  off:BASE_OFF,
  init(){
   const sup=newBuilding('supply',0);S.p[0].towers.push(sup);placeTower(sup,tutorPos.tower(340,92));S.learn.supply=sup;
   for(let i=0;i<3;i++){const u={id:newId(),kind:'inf',lane:1,paid:COST.inf};S.p[0].roster.push(u);placeUnit(0,u,tutorPos.unit(205,(i-1)*22))}
   const h={id:newId(),kind:'heavyinf',lane:1,paid:COST.heavyinf};S.p[0].roster.push(h);placeUnit(0,h,tutorPos.unit(228,0)); // 앞에서 싸워 스킬을 보여 줌
  },
  practice:{
   failMsg:'보급고가 부서졌어요. 그물로 떨어뜨린 적을 쇠뇌병과 보병이 함께 때리게 해 보세요.',
   setup(){
    clearAndBuy('cannon',tutorPos.tower(340,148));
    for(let i=0;i<4;i++)clearAndBuy('archer',tutorPos.unit(155,(i-1.5)*22));
    buy(0,'net');
   },
   verify(){
    const s=S.learn.supply,c=mineTowers('cannon')[0];
    if(!s||!remote(s))return'보급고가 외곽이 아님';
    if(!c)return'대포가 배치되지 않음';
    if(dist(s,c)>TUTOR.ch4.near)return`대포가 보급고에서 ${Math.round(dist(s,c))} 떨어짐`;
    return'';
   }
  },
  steps:[
   {text:'적마다 막는 방법이 달라요. 이번에는 뭉쳐 오는 적과 날아오는 적을 막아요.'},
   {text:'대포를 사서 보급고 바로 옆에 놓으세요. 맞은 적의 주변까지 한꺼번에 맞혀요.',allow:{cannon:1},at:()=>mineOf('cannon')?'#tray [data-item="cannon"]':shopAt(1,'cannon')(),
    done:()=>{const s=S.learn.supply,c=mineTowers('cannon')[0];return!!s&&!!c&&dist(s,c)<=TUTOR.ch4.near}},
   {text:'대포와 보병은 날아다니는 적을 못 때려요. 멀리서 쏘는 쇠뇌병을 4기 사세요.',allow:{archer:4},at:shopAt(0,'archer'),done:()=>S.p[0].roster.filter(u=>u.kind=='archer').length>=4},
   {text:'주문 \'포획 그물\'도 사세요. 날아다니는 적을 땅으로 끌어내려요.',allow:{net:1},at:shopAt(2,'net'),done:()=>S.p[0].spells.net.length>0},
   {text:'먼저 보병 {ch4Inf}기, 다음 턴에 날아다니는 혼혈 천사 {ch4Angels}기가 와요. 보급고를 지키세요.',allowReady:true,at:()=>'#ready',
    check(){const s=S.learn.supply,c=mineTowers('cannon')[0];if(!s||!c||dist(s,c)>TUTOR.ch4.near)return 1;if(S.p[0].roster.filter(u=>u.kind=='archer').length<4)return 2;if(!S.p[0].spells.net.length)return 3;return-1},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'대포가 뭉친 적을 어떻게 맞히는지 보세요.',run:true,aside:SKILL_SEEN,allow:LEARNED_4,
    onTurn(n){if(n===1){spawnFoeWave(TUTOR.ch4.inf,'inf');S.learn.waveTurn=1}else if(n===2){spawnFoeWave(TUTOR.ch4.angels,'angel');S.learn.waveTurn=2}},
    fail:()=>{const s=S.learn.supply;return!s||s.hp<=0||!S.p[0].towers.includes(s)||S.turn>=10},
    done:()=>angelReadyForNet()},
   {text:'포획 그물을 혼혈 천사에게 쓰세요. 땅에 떨어진 동안에는 보병도 때릴 수 있어요.',allow:LEARNED_4,allowSpell:['net'],at:()=>'#tray [data-item="net"]',
    done:()=>S.p[0].tried.includes('net')},
   {text:'남은 적을 모두 막으세요.',run:true,aside:SKILL_SEEN,allow:LEARNED_4,allowSpell:['net'],
    onTurn(n){if(n===2&&S.learn.waveTurn<2){spawnFoeWave(TUTOR.ch4.angels,'angel');S.learn.waveTurn=2}},
    fail:()=>{const s=S.learn.supply;return!s||s.hp<=0||!S.p[0].towers.includes(s)||S.turn>=10},
    done:()=>S.learn.waveTurn>=2&&S.units.filter(u=>u.side===1&&u.hp>0).length===0},
   {text:'에너지가 가득 차면 유닛이 스킬을 저절로 써요.',skip:()=>!!S.learn.asideSeen},
   {text:'주문은 써도 없어지지 않아요. 한 라운드에 {netUses}번까지 쓰고, 한 번 쓰면 다음 턴까지 기다려요.'},
   {text:'주문은 한 게임에 {spellMax}종류까지만 쓸 수 있어요. 어떤 주문을 쓸지 잘 고르세요.'},
   {text:'우리 유닛도 뭉치면 범위 공격에 한꺼번에 맞아요. 여러 종류를 섞어서 쓰세요.',end:true}
  ]
 },
 {
  id:'lanes',title:'세 갈래 길',desc:'거점과 길마다 다른 보상',
  gold:()=>COST.inf*5,
  off:['quest','tactic','aegis','market','trade'],
  lanes:[0,1],
  init(){Object.assign(S.posts[1],{owner:1,known:[1,1],paid:1,run:TUTOR.ch5.foeRun})}, // 가운데 거점은 적이 이미 foeRun번 이어서 골드를 받은 상태
  practice:{
   failMsg:'거점을 오래 지키지 못했어요. 가운데 길에 유닛을 더 모아 보세요.',
   setup(){
    clearAndBuy('inf',tutorPos.unit(190,-22));
    clearAndBuy('inf',tutorPos.unit(190,0));
    clearAndBuy('inf',tutorPos.unit(190,22));
    clearAndBuy('inf',tutorPos.unit(165,0));
    const q=onLane(0,point(0,180));
    clearAndBuy('inf',{x:q.x,y:q.y});
   },
   verify(){
    const top=S.p[0].roster.filter(u=>u.lane===0).length,mid=S.p[0].roster.filter(u=>u.lane===1).length;
    return top>=1&&mid>=4?'':`배치 오류: 윗길 ${top}, 가운데 ${mid}`;
   }
  },
  steps:[
   {text:'어두운 곳은 안개예요. 우리 유닛과 건물 가까이만 보여요.',enter(){panTo(point(1,len(1)*.5))}},
   {text:'가운데 길은 짧고, 윗길은 멀리 돌아가요. 유닛은 놓인 길로만 걸어가요.',enter(){panTo(point(0,len(0)*.5))}},
   {text:'아랫길은 2라운드부터 열려요. 용을 깨워 쓰러뜨리고 보물 상자를 본부로 가져오면 큰 도움을 받아요.',enter(){panTo(RING)}},
   {text:'보병을 5기 사세요.',allow:{inf:5},at:shopAt(0,'inf'),enter(){homeCam()},done:()=>S.p[0].roster.filter(u=>u.kind=='inf').length>=5},
   {text:'1기만 끌어서 윗길에 놓아 보세요.',done:()=>S.p[0].roster.filter(u=>u.lane===0).length>=1&&S.p[0].roster.filter(u=>u.lane===1).length>=4},
   {text:'깃발이 있는 곳이 거점이에요. 마지막으로 지나간 편이 차지하고, 지금은 적의 것이에요.',allowReady:true,at:()=>'#ready',
    check(){return S.p[0].roster.filter(u=>u.lane===0).length>=1&&S.p[0].roster.filter(u=>u.lane===1).length>=4?-1:4},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'가운데 거점을 빼앗아 보세요.',run:true,allow:LEARNED_4,enter(){panTo(POSTS[1])},
    onTurn(n){if(n<TUTOR.ch5.failTurn)spawnFoeWave(TUTOR.ch5.foes,'inf')},
    fail:()=>S.turn>=TUTOR.ch5.failTurn,
    done:()=>S.posts[1].owner===0},
   {text:'거점을 빼앗아 {loot}골드를 바로 얻었어요! 상대가 오래 차지했을수록 많이 받아요.'},
   {text:'가운데 거점을 차지한 채 새 턴을 두 번 이어서 맞으세요.',run:true,allow:LEARNED_4,hud:()=>`이어서 맞은 턴 ${S.learn?.held||0} / ${TUTOR.ch5.hold}`,
    onTurn(n){
     if(S.posts[1].owner===0)S.learn.held=(S.learn.held||0)+1;else S.learn.held=0;
     if(n<TUTOR.ch5.failTurn)spawnFoeWave(TUTOR.ch5.foes,'inf');
    },
    fail:()=>(S.learn.held||0)<TUTOR.ch5.hold&&S.turn>=TUTOR.ch5.failTurn,
    done:()=>(S.learn.held||0)>=TUTOR.ch5.hold},
   {text:'이어서 차지하면 턴마다 {postOne}, {postTwo}골드로 늘어나 최대 {postTop}골드가 돼요. 빼앗긴 채 턴이 바뀌면 처음부터예요.'},
   {text:'윗길 거점은 골드 대신 감시탑을 움직여요. 차지한 편을 도와 가운데 길의 적을 쏘고, 부서지지 않아요.',enter(){panTo(OUTPOST)}},
   {text:'라운드가 끝나면 거점은 다시 주인이 없어져요. 라운드가 뒤로 갈수록 거점의 골드도 커져요.',end:true}
  ]
 },
 {
  id:'rounds',title:'라운드의 흐름',desc:'1라운드 실전으로 익히기',
  gold:()=>GOLD[0],
  off:[],
  lanes:[0,1,2],
  allowAll:true,
  noTimeout:true,
  init(){S.p[1].base.hp=S.p[1].base.max=TUTOR.ch6.foeBase},
  practice:{
   failMsg:'유닛은 일찍 살수록 매 턴 다시 나가요. 첫 준비 시간에 골드를 다 써 보세요.',
   setup(){
    for(let i=0;i<6;i++)clearAndBuy('inf',tutorPos.unit(195,(i-2.5)*20));
    clearAndBuy('archer',tutorPos.unit(120,0));
    clearAndBuy('tower',tutorPos.tower(215,92));
    clearAndBuy('supply',tutorPos.tower(340,92));
   },
   verify(){
    const s=mineTowers('supply')[0],t=mineTowers('tower')[0];
    if(!s||!remote(s))return'보급고가 외곽이 아님';
    if(!t)return'쇠뇌탑이 배치되지 않음';
    return'';
   }
  },
  steps:[
   {text:'1라운드와 2라운드는 {10}턴이에요. 3라운드는 한쪽 본부가 부서질 때까지 이어져요.'.replace('{10}','10')},
   {text:'왼쪽은 칙령이에요. 목표를 채우면 새 유닛이나 능력을 얻어요.',at:()=>'#quests'},
   {text:'1라운드에는 본부에 방벽이 있어요. 한 턴에 {aegisCap} 넘게 맞으면 그 뒤의 피해가 크게 줄지만, 때린 편은 골드를 벌어요.'},
   {text:'이제 실전이에요! {startGold}골드로 준비해서, 내 본부를 지키며 적 본부의 체력을 {ch6Goal} 이상 깎으세요.',allowAll:true,allowReady:true,at:()=>'#ready',done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'배운 대로 싸워 보세요.',run:true,quiet:true,allowAll:true,hud:()=>`적 본부에 준 피해 {ch6Dmg} / {ch6Goal}`,
    onTurn(n){const w=TUTOR.ch6.waves.find(w=>n<=w.to);if(w){if(w.inf)spawnFoeWave(w.inf,'inf');if(w.archer)spawnFoeWave(w.archer,'archer')}},
    done:()=>S.turn>=10||S.round>=2},
   {text:'마지막 턴이에요. 이제 유닛을 살 수 없고, 전장의 유닛이 모두 쓰러지면 라운드가 끝나요.',hud:()=>`적 본부에 준 피해 {ch6Dmg} / {ch6Goal}`},
   {text:'',run:true,allowAll:true,hud:()=>`적 본부에 준 피해 {ch6Dmg} / {ch6Goal}`,done:()=>S.round>=2&&S.p[0].base.hp>0&&S.p[1].base.max-S.p[1].base.hp>=TUTOR.ch6.goal,
    fail:()=>S.p[0].base.hp<=0||S.round>=2&&S.p[1].base.max-S.p[1].base.hp<TUTOR.ch6.goal},
   {text:'라운드가 끝나면 골드를 받고 더 강한 2티어가 열려요. 기사를 1기 사 보세요.',allowAll:true,allow:{knight:1},at:shopAt(0,'knight'),
    done:()=>S.p[0].roster.some(u=>u.kind=='knight')},
   {text:'2라운드가 끝나면 3티어도 열려요. 마지막으로 아랫길의 용을 만나러 가요.',end:true}
  ]
 },
 {
  id:'dragon',title:'용과 보물',desc:'아랫길의 용을 깨워 보물을 가져온다',
  gold:()=>0,
  off:BASE_OFF,
  lanes:[2],
  init(){
   const T=TUTOR.dragon,put=(kind,n,s)=>{for(let i=0;i<n;i++){const q=onLane(2,point(2,s)),o=(i-(n-1)/2)*24,u={id:newId(),kind,lane:2,paid:COST[kind]};S.p[0].roster.push(u);placeUnit(0,u,{x:q.x-q.dir.y*o,y:q.y+q.dir.x*o})}};
   S.round=2;put('heavyinf',T.heavy,215);put('inf',T.inf,185);
   S.dens[0].beast=newBeast(0);S.dens[1].wait=T.foeWait;spawnDragon();weakenWild(); // 준비 시간에도 보이게 미리 놓음. 라운드가 시작될 때 원래 코드가 새로 만들면 다시 약하게 함
   S.sights.push({id:newId(),side:0,x:RING.x,y:RING.y,r:300,t:1e6,quiet:true}); // 공터와 둥지를 안개 없이 보여 줌
  },
  practice:{
   failMsg:'보물을 가져오지 못했어요. 다시 해 보세요.',
   setup(){},
   verify(){
    const T=TUTOR.dragon,n=k=>S.p[0].roster.filter(u=>u.kind==k&&u.lane===2).length;
    return n('heavyinf')===T.heavy&&n('inf')===T.inf?'':`배치 오류: 아랫길 중갑 보병 ${n('heavyinf')}, 보병 ${n('inf')}`;
   }
  },
  steps:[
   {text:'2라운드부터 아랫길에 용이 잠들어 있어요. 양쪽 둥지의 \'비늘갉이\'가 모두 쓰러지면 깨어나요.',enter(){panTo(RING)}},
   {text:'아랫길의 유닛은 한가운데까지만 가요. 이번에는 상대 쪽 비늘갉이를 쓰러뜨려 두고, 용도 약하게 했어요.',allowReady:true,at:()=>'#ready',done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'우리 쪽 비늘갉이와 싸우러 가요.',run:true,enter(){weakenWild();panTo(DENS[0])},fail:noTreasure,done:()=>!S.dens[0].beast},
   {text:'비늘갉이가 \'용의 알\'을 남겼어요. 본부로 가져가면 골드와 1회용 주문을 받고, 새끼 용도 부를 수 있어요.',enter(){panTo(S.eggs[0])},mark:()=>S.eggs[0]&&{...S.eggs[0],r:34}},
   {text:'용이 깨어났어요! 싸움을 시작하고 {scaleTime}초 동안은 비늘이 단단해서 피해를 적게 받아요.',run:true,enter(){panTo(RING)},fail:noTreasure,done:()=>!S.dragon},
   {text:'용이 \'보물 상자\'를 남겼어요. 1기가 주우러 가요.',run:true,fail:noTreasure,done:()=>!!S.p[0].hoard||chestHome()},
   {text:'카드를 한 장 고르세요. 상자가 본부에 도착하면 쓸 수 있어요.',at:()=>'#trove',done:()=>!S.p[0].hoard||!!S.p[0].hoard.pick},
   {text:'나르는 유닛은 느리고 상대에게도 보여요. 쓰러지면 상대가 빼앗아 갈 수 있어요.',run:true,enter(){panTo(S.p[0].base)},fail:noTreasure,done:eggHome},
   {text:'용의 알이 도착했어요! 대기 칸의 알을 눌러 새끼 용을 부르세요.',at:()=>'#tray [data-item="gnawer"]',done:()=>!!S.learn.used?.includes('gnawer')},
   {text:'보물 상자를 기다리세요.',run:true,fail:noTreasure,done:chestHome},
   {text:'보물이 도착했어요! 대기 칸의 카드를 눌러 써 보세요.',at:()=>`#tray [data-item="${cardIn()}"]`,next:()=>S.phase!='round'||S.p[0].troveWait>0||!cardIn(),done:cardUsed},
   {text:'용과 비늘갉이는 나중에 다시 나타나요. 아랫길에 유닛을 얼마나 보낼지 생각해 보세요.',end:true}
  ]
 },
 {
  id:'kingdom',nation:'kingdom',faction:true,title:'왕국',desc:'전술과 칙령으로 때를 맞춘다',
  gold:()=>0,
  off:['aegis','post','market','turret','trade'],
  init(){
   S.p[1].base.hp=S.p[1].base.max=TUTOR.kingdom.foeBase;
   for(let i=0;i<3;i++){const u={id:newId(),kind:'inf',lane:1,paid:COST.inf};S.p[0].roster.push(u);placeUnit(0,u,tutorPos.unit(195,(i-1)*24))}
  },
  practice:{
   failMsg:'유닛이 흩어졌어요. 위치 사수로 모았다가 함께 보내 보세요.',
   setup(){
    const q=tutorStandSpot();command(0,'stand',q.x,q.y);
   },
   verify(){return S.p[0].roster.filter(u=>u.kind=='inf'&&u.lane===1).length>=3?'':'보병 3기가 가운데 길에 배치되지 않음'}
  },
  get steps(){
   const hasEdict=typeof EDICTS!='undefined'&&EDICTS.length>0&&typeof canEdict=='function';
   const list=[
    {text:'왕국은 유닛에게 명령하는 \'전술\'을 써요. 처음부터 가지고 있고 골드가 들지 않아요.'},
    {text:'\'총동원령\'을 눌러 보세요. 왕실 보병 {royalCount}기가 공짜로 나와요.',allowTactic:['muster'],at:()=>'[data-tactic="muster"]',done:()=>!!S.p[0].muster},
    {text:'대신 본부가 공격하지 못하고, 턴마다 받는 기본 골드도 없어요. 이번에는 다시 눌러 끄세요.',allowTactic:['muster'],at:()=>'[data-tactic="muster"]',done:()=>!S.p[0].muster},
   ];
   if(hasEdict)list.push({text:'첫 준비 시간에는 칙령을 하나 직접 골라요. 목표를 채우면 계속 도움을 주는 효과를 얻어요.',allowCard:'anyEdict',
    enter(){S.vowShown=null;vowOpen=true},
    done:()=>EDICTS.some(id=>!!S.p[0].quests[id])});
   list.push(
    {text:'\'위치 사수\'를 반짝이는 곳에 놓으세요. 유닛이 그곳에서 멈춰 기다려요.',allowTactic:['stand'],standIn:true,at:()=>'[data-tactic="stand"]',
     done:()=>S.orders.some(o=>!o.side)},
    {text:'3기씩 가면 금방 쓰러져요. 모아서 함께 보내, 한 턴에 적 본부의 체력을 {kGoal} 깎아 보세요.',allowReady:true,at:()=>'#ready',done:()=>S.phase=='round'},
    {text:'유닛이 모일 때까지 기다리세요. {kWait} / {kNeed}기',run:true,allowTactic:['stand','advance','retreat'],hud:()=>`모인 유닛 {kWait} / {kNeed}기`,
     onTurn(){S.learn.turnDmg=0},
     fail:()=>S.turn>=TUTOR.kingdom.failTurn,
     done:()=>standingCount()>=TUTOR.kingdom.need},
    {text:'다 모였어요! \'전진 명령\'으로 한꺼번에 보내세요.',allowTactic:['advance'],at:()=>'[data-tactic="advance"]',
     done:()=>S.orders.filter(o=>!o.side).length===0},
    {text:'적 본부의 체력을 한 턴에 {kGoal} 깎으세요.',run:true,allowTactic:['stand','advance','retreat'],hud:()=>`이번 턴 적 본부 피해 ${Math.floor(S.learn?.turnDmg||0)} / {kGoal}`,
     onTurn(){S.learn.turnDmg=0},
     fail:()=>S.turn>=TUTOR.kingdom.failTurn,
     done:()=>(S.learn.turnDmg||0)>=TUTOR.kingdom.goal},
    {text:'밀릴 때는 \'후퇴 명령\'으로 물러날 수 있어요. 한 턴에 한 번이에요.'},
    {text:'조금씩 보내는 것보다 모아서 보내는 것이 강해요. 전술로 때를 맞추세요.'},
    {part:2,text:'칙령은 알맞은 유닛이나 건물을 놓으면 나타나기도 해요. \'시골 용사\'를 사 보세요.',allow:{hero:1},at:shopAt(0,'hero'),
     enter(){if(S.learn.part!==2)setupKingdomPart2(false,S.learn.i)},
     done:()=>S.p[0].roster.some(u=>u.kind=='hero')},
    {part:2,text:'왼쪽에 새 칙령 \'용사 찾기\'가 나타났어요! 눌러서 목표와 보상을 보세요.',at:()=>'[data-info="herocall"]',
     enter(){shopTab=null;autoQuest(0);questFold.herocall=true},
     done:()=>!!S.p[0].quests.herocall&&questFold.herocall===false},
    {part:2,text:'용사 가까이에서 적이 쓰러질 때마다 용사가 강해져요. 원래 {heroGoal}번이지만 이번에는 {heroStart}번까지 채워 두었어요.',allowReady:true,at:()=>'#ready',
     check(){return S.p[0].roster.some(u=>u.kind=='hero')?-1:LESSONS[S.learn.ch].steps.findIndex(s=>s.part===2)},
     done:()=>S.phase=='round',enter(){shopTab=null}},
    {part:2,text:'적과 싸워 칙령을 완료하세요. {heroStacks} / {heroGoal}',run:true,hud:()=>`적과 싸워 칙령을 완료하세요. {heroStacks} / {heroGoal}`,
     onTurn(){spawnFoeWave(TUTOR.kingdom.heroFoes,'inf')},
     fail:()=>S.turn>=TUTOR.kingdom.heroFailTurn&&!S.p[0].quests.herocall?.done,
     done:()=>!!S.p[0].quests.herocall?.done},
    {part:2,text:'칙령을 완료했어요! 용사가 \'깨어난 용사\'가 되어 한 번에 {heroTargets}기까지 공격해요.',
     enter(){const h=S.units.find(u=>u.side===0&&u.kind=='hero'&&u.hp>0);if(h)panTo(h)}},
    {part:2,text:'이어지는 칙령 \'성검 찾기\'도 열렸어요. 칙령을 차례로 이루면 점점 더 큰 보상을 받아요.',at:()=>'#quests'},
    {part:2,text:'칙령마다 목표가 달라요. 게임을 시작하면 왼쪽 창부터 살펴보세요.',end:true}
   );
   return list;
  }
 },
 {
  id:'church',nation:'holy',faction:true,title:'성국',desc:'신앙심과 맹세로 기적을 일으킨다',
  gold:()=>COST.prayer+COST.templar*2,
  off:['tactic','aegis','post','market','turret','trade'],
  init(){
   S.p[0].base.max=TUTOR.church.max;S.p[0].base.hp=TUTOR.church.hp;S.p[0].faith=0;
  },
  practice:{
   failMsg:'본부가 무너졌어요. 적이 닿기 전에 만물 창조를 쓰세요.',
   setup(){
    choosePath(0,'absolute');
    clearAndBuy('prayer',tutorPos.tower(180,92));
    clearAndBuy('templar',tutorPos.unit(210,-16));
    clearAndBuy('templar',tutorPos.unit(210,16));
    S.p[0].base.max=TUTOR.church.max;S.p[0].base.hp=TUTOR.church.hp;S.p[0].faith=0;
   },
   verify(){return mineTowers('prayer').length>=1&&S.p[0].roster.filter(u=>u.kind=='templar').length>=2?'':'기도실 또는 성전 경비 2기가 배치되지 않음'}
  },
  steps:[
   {text:'성국은 \'신앙심\'을 모아 \'기적\'을 일으켜요. 우리 유닛이 쓰러질 때마다 신앙심이 1 쌓여요.'},
   {text:'성국은 시작할 때 길을 하나 골라요. 이번에는 기적을 쓰면 이루어지는 \'유일한 절대선\'을 고르세요.',allowCard:['absolute'],
    enter(){S.vowShown=null;vowOpen=true},
    done:()=>S.p[0].path=='absolute'},
   {text:'이 맹세 셋은 저절로 진행돼요. 이룰 때마다 신앙심 {vowFaith}과 보상을 받아요.',keepVows:true,
    enter(){vowOpen=true}},
   {text:'기도실을 사서 본부 가까이에 놓으세요. 턴마다 신앙심을 {prayerFaith} 줘요.',allow:{prayer:1},at:()=>mineOf('prayer')?'#tray [data-item="prayer"]':shopAt(1,'prayer')(),
    enter(){vowOpen=false},
    done:()=>mineTowers('prayer').length>=1},
   {text:'앞에서 버티는 성전 경비를 2기 사세요.',allow:{templar:2},at:shopAt(0,'templar'),
    done:()=>S.p[0].roster.filter(u=>u.kind=='templar').length>=2},
   {text:'본부가 크게 다쳤는데 적이 오고 있어요. 두 턴 동안 오는 적에게서 본부를 지키세요.',allowReady:true,at:()=>'#ready',
    check(){if(mineTowers('prayer').length<1)return 3;if(S.p[0].roster.filter(u=>u.kind=='templar').length<2)return 4;return-1},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'싸움을 지켜보세요. 유닛이 쓰러지면 신앙심이 올라요.',run:true,
    onTurn(n){if(n===1){spawnFoeWave(TUTOR.church.f1,'inf');S.learn.waveTurn=1}else if(n===2){spawnFoeWave(TUTOR.church.f2,'inf');S.learn.waveTurn=2}},
    fail:()=>S.p[0].base.hp<=0,
    done:()=>S.turn>=2},
   {text:'기적에는 신앙심 {miracleCost}이 들어요. 보통은 오래 모아야 하지만, 이번에는 채워 드릴게요.'},
   {text:'기적 \'만물 창조\'를 쓰세요. 조금 뒤 본부의 체력이 모두 회복돼요.',allowMiracle:['genesis'],at:()=>'[data-miracle="genesis"]',
    enter(){S.p[0].faith=MIRACLE_COST},
    done:()=>!!S.p[0].quests.absolute?.done||S.p[0].genesis>0},
   {text:'많은 적이 와요. 회복된 본부로 버티세요.',run:true,
    onTurn(n){if(n===2&&S.learn.waveTurn<2){spawnFoeWave(TUTOR.church.f2,'inf');S.learn.waveTurn=2}},
    fail:()=>S.p[0].base.hp<=0,
    done:()=>S.learn.waveTurn>=2&&S.units.filter(u=>u.side===1&&u.hp>0).length===0},
   {text:'기적을 써서 \'유일한 절대선\'을 이루었어요! 신앙심 {absFaith}을 받고, 대신 저주 주문은 쓸 수 없어요.'},
   {text:'\'금기된 타락\'은 신앙심 대신 \'죄악\'을 모으는 길이에요. 저주 주문을 좋아하면 골라 보세요.',end:true}
  ]
 },
 {
  id:'academy',nation:'academy',faction:true,title:'학회',desc:'마나와 과부하로 주문을 이어 쓴다',
  gold:()=>COST.manawell+COST.blizzard+COST.golem*2+COST.adept*3,
  off:['tactic','aegis','post','market','turret','trade'],
  init(){S.p[0].mana=TUTOR.academy.mana},
  practice:{
   failMsg:'적이 본부까지 왔어요. 적이 뭉쳐 있을 때 눈보라와 화염구를 이어서 쓰세요.',
   setup(){
    startQuest(0,'firemaster');
    clearAndBuy('manawell',tutorPos.tower(180,92));
    buy(0,'blizzard');
    clearAndBuy('golem',tutorPos.unit(220,-18));
    clearAndBuy('golem',tutorPos.unit(220,18));
    for(let i=0;i<3;i++)clearAndBuy('adept',tutorPos.unit(135,(i-1)*24));
    S.p[0].mana=TUTOR.academy.mana;
   },
   verify(){return mineTowers('manawell').length>=1&&S.p[0].spells.blizzard.length>0&&S.p[0].roster.filter(u=>u.kind=='golem').length>=2&&S.p[0].roster.filter(u=>u.kind=='adept').length>=3?'':'마나 샘/눈보라/골렘/견습 법사 준비 미완료'}
  },
  steps:[
   {text:'학회의 주문은 횟수 제한이 없어요. 대신 \'마나\'를 써요.'},
   {text:'\'연구\'는 셋 중 하나를 골라 시작해요. \'화염 숙련\'을 고르면 주문 \'화염구\'를 공짜로 받아요.',allowCard:['firemaster'],
    enter(){S.vowShown=null;vowOpen=true},
    done:()=>!!S.p[0].quests.firemaster},
   {text:'마나는 턴마다 {acadTurnMana} 들어와요. 마나 샘을 사서 본부 가까이에 놓으면 {manaWellLo}~{manaWellHi}가 더 들어와요.',allow:{manawell:1},at:()=>mineOf('manawell')?'#tray [data-item="manawell"]':shopAt(1,'manawell')(),
    enter(){vowOpen=false},
    done:()=>mineTowers('manawell').length>=1},
   {text:'냉기 주문 \'눈보라\'도 사세요.',allow:{blizzard:1},at:shopAt(2,'blizzard'),
    done:()=>S.p[0].spells.blizzard.length>0},
   {text:'앞에서 막을 찰흙 골렘 2기와 뒤에서 쏠 견습 법사 3기를 사세요.',allow:{golem:2,adept:3},at:()=>S.p[0].roster.filter(u=>u.kind=='golem').length<2?shopAt(0,'golem')():shopAt(0,'adept')(),
    done:()=>S.p[0].roster.filter(u=>u.kind=='golem').length>=2&&S.p[0].roster.filter(u=>u.kind=='adept').length>=3},
   {text:'적 보병 {acFoes}기가 뭉쳐 와요. 이번에는 마나를 {acMana} 가지고 시작해요.',allowReady:true,at:()=>'#ready',
    check(){if(mineTowers('manawell').length<1)return 2;if(!S.p[0].spells.blizzard.length)return 3;if(S.p[0].roster.filter(u=>u.kind=='golem').length<2||S.p[0].roster.filter(u=>u.kind=='adept').length<3)return 4;return-1},
    done:()=>S.phase=='round',enter(){shopTab=null}},
   {text:'적이 가까이 올 때까지 기다리세요.',run:true,
    onTurn(n){if(n===1){spawnFoeWave(TUTOR.academy.foes,'inf');S.learn.waveTurn=1}},
    fail:()=>S.p[0].base.max-S.p[0].base.hp>=TUTOR.academy.loss,
    done:()=>{const foes=S.units.filter(u=>u.side===1&&u.hp>0),allies=S.units.filter(u=>u.side===0&&u.hp>0);return foes.filter(f=>allies.some(a=>dist(a,f)<=TUTOR.academy.near)).length>=TUTOR.academy.minFoes}},
   {text:'눈보라를 적이 모인 곳에 쓰세요. \'빙결\'에 걸린 적은 느려져요.',allowSpell:['blizzard'],at:()=>'#tray [data-item="blizzard"]',
    done:()=>S.p[0].last==='ice'},
   {text:'',run:true,allowSpell:['blizzard'],
    fail:()=>S.p[0].base.max-S.p[0].base.hp>=TUTOR.academy.loss,
    done:()=>S.units.filter(u=>u.side===1&&u.hp>0&&u.chill>0).length>=TUTOR.academy.chillNeed||S.falls.some(f=>f.k=='blizzard')},
   {text:'이제 화염구를 쓰세요. 빙결에 걸린 적에게는 피해가 {fireVsChill}배예요.',allowSpell:['fire'],at:()=>'#tray [data-item="fire"]',
    done:()=>S.p[0].last==='fire'},
   {text:'화염구의 마나가 {fireMana}에서 {fireHeat}으로 올랐어요. 같은 속성을 이어 쓰면 \'과부하\'로 점점 비싸져요.',at:()=>'#tray [data-item="fire"]'},
   {text:'다른 속성을 쓰면 과부하가 풀려요. 눈보라를 한 번 더 쓰세요.',allowSpell:['blizzard'],at:()=>'#tray [data-item="blizzard"]',
    done:()=>S.p[0].last==='ice'},
   {text:'남은 적을 막으세요. 화염구도 다시 쓸 수 있어요.',run:true,allowSpell:['blizzard','fire'],
    fail:()=>S.p[0].base.max-S.p[0].base.hp>=TUTOR.academy.loss,
    done:()=>S.learn.waveTurn>=1&&S.units.filter(u=>u.side===1&&u.hp>0).length===0},
   {text:'연구는 싸우는 동안 저절로 진행돼요. 첫 연구를 완료하면 나머지 두 연구도 저절로 시작돼요.',end:true}
  ]
 }
];

function checkTutorSetup(ch){
 const c=LESSONS[ch];if(!c?.practice?.verify)return'';
 return c.practice.verify();
}
// 통합 튜토리얼: 이어서 배우는 단원들. 끝내거나 건너뛴 단원은 저장되어 나갔다 와도 이어짐
const coreLessons=()=>LESSONS.filter(c=>!c.faction);
function coreNow(){const done=loadTutorDone(),core=coreLessons(),next=core.find(c=>!done.has(c.id));return{next,all:!next,part:!!next&&core.some(c=>done.has(c.id))}}
function startCore(again){
 const{next}=coreNow(),fresh=again||!next;
 if(fresh)try{localStorage.setItem(TUTOR.key,JSON.stringify(LESSONS.filter(c=>c.faction&&loadTutorDone().has(c.id)).map(c=>c.id)))}catch{}
 startLearn(LESSONS.indexOf(fresh?coreLessons()[0]:next));
}
// 튜토리얼 전체에서 얼마나 왔는지 (%)
function corePercent(){const core=coreLessons(),at=core.indexOf(LESSONS[S.learn.ch]),sum=a=>a.reduce((n,c)=>n+c.steps.length,0);return Math.floor((sum(core.slice(0,at))+S.learn.i)/sum(core)*100)}
function tutorCards(){
 const done=loadTutorDone(),{next,all,part}=coreNow();
 return[
  part?['core','learn','이어서 하기',`튜토리얼을 '${next.title}'부터 이어서 배웁니다.`]:['core','learn',(all?'✓ ':'')+'튜토리얼','기본 규칙을 처음부터 끝까지 이어서 배웁니다.'],
  ...part?[['again','learn','처음부터','튜토리얼을 처음부터 다시 배웁니다.']]:[],
  ...LESSONS.filter(c=>c.faction).map(c=>[c.id,c.nation=='kingdom'?'king':c.nation,(done.has(c.id)?'✓ ':'')+c.title,c.desc,[],'faction'])];
}
function startLearn(ch=0){
 const c=LESSONS[ch];if(!c)return;
 reset();
 begin(c.nation||'kingdom','kingdom',false,false,{ch,i:0,earned:0,held:0,waveTurn:0,turnDmg:0,stepBought:{},done:false,fail:null});
 S.p[0].gold=c.gold();S.p[1].gold=0;
 c.init?.();
 c.steps[0].enter?.();
 say('');learnKey=null;
}
function retryPractice(){
 const ch=S.learn.ch,c=LESSONS[ch];if(!c?.practice)return;
 if(c.id=='kingdom'&&S.learn.part===2){
  const startI=c.steps.findIndex(s=>s.part===2&&s.allowReady);
  setupKingdomPart2(true,startI);
  return;
 }
 const startI=Math.max(0,c.steps.findIndex(s=>s.check||s.allowReady));
 reset();
 begin(c.nation||'kingdom','kingdom',false,false,{ch,i:startI,earned:0,held:0,waveTurn:0,turnDmg:0,stepBought:{},done:false,fail:null});
 S.p[0].gold=c.gold();S.p[1].gold=0;
 c.init?.();
 c.practice.setup();
 c.steps[startI].enter?.();
 say('');learnKey=null;
}
function tutorCanBuy(k){
 if(!S.learn)return true;
 const st=tutorStep();if(!st)return false;
 if(st.noBuyMsg){tell(0,st.noBuyMsg);return false}
 if(st.allowAll||LESSONS[S.learn.ch]?.allowAll&&st.run)return true;
 const allow=st.allow;
 if(!allow||!allow[k]){
  const want=allow&&Object.keys(allow)[0];
  tell(0,want?`지금은 ${nameOf(want)}${josa(nameOf(want),'을','를').slice(nameOf(want).length)} 살 차례예요.`:'지금은 구매할 차례가 아니에요.');
  return false;
 }
 const bought=(S.learn.stepBought||{})[k]||0;
 if(bought>=allow[k]){tell(0,`${nameOf(k)} 구매는 충분해요.`);return false}
 return true;
}
function tutorBought(k){if(S.learn){S.learn.stepBought=S.learn.stepBought||{};S.learn.stepBought[k]=(S.learn.stepBought[k]||0)+1}}
function tutorCanReady(){
 if(!S.learn)return true;
 const st=tutorStep();
 if(!st?.allowReady){tell(0,'아직 준비 완료를 누를 차례가 아니에요.');return false}
 if(st.check){const back=st.check();if(back>=0){S.learn.i=back;S.learn.stepBought={};tell(0,'배치를 다시 확인해 주세요.');return false}}
 return true;
}
function tutorEarn(side,t,n){if(!side&&S.learn&&t===S.learn.supply)S.learn.earned=(S.learn.earned||0)+n}
function tutorTurn(){
 if(!S.learn)return;
 // '준비 완료'를 누른 순간의 첫 턴은 아직 그 단계에 있으므로, 바로 이어질 실습 단계의 것을 부름
 const now=tutorStep(),st=now?.allowReady&&!now.onTurn?LESSONS[S.learn.ch].steps[S.learn.i+1]:now;
 if(st?.onTurn)st.onTurn(S.turn);
}
function tutorOver(text){
 if(!S.learn)return;
 const c=LESSONS[S.learn.ch],last=c.steps.length-1;
 if(c.id=='first'){
  if(S.turn<=1&&S.learn.i<last-2){S.learn.i=last-2;S.learn.stepBought={};return}
  S.learn.i=last;S.learn.done=true;saveTutorDone(c.id);return;
 }
 if(c.id=='rounds'){
  S.learn.fail=`내 본부 ${Math.max(0,Math.ceil(S.p[0].base.hp))} / 적 본부에 준 피해 ${Math.floor(Math.max(0,S.p[1].base.max-S.p[1].base.hp))}. ${c.practice.failMsg}`;
  return;
 }
 S.learn.fail=c.practice?.failMsg||text;
}
function nextLesson(to){
 if(!S.learn)return;
 const c=LESSONS[S.learn.ch];let n=to??S.learn.i+1;while(c.steps[n]?.skip?.())n++;
 if(n>=c.steps.length){saveTutorDone(c.id);S.learn.done=true;return}
 S.learn.i=n;S.learn.stepBought={};
 const st=c.steps[n];st.enter?.();
 if(st.end){saveTutorDone(c.id);S.learn.done=true}
}
let learnKey=null;
function learnUi(){
 $('#coach').classList.toggle('cards',learning()&&vowOpen); // 고르기 화면이 떠 있으면 안내 글을 그 위(아래쪽)에 보임
 document.body.classList.toggle('questing',learning()&&S.learn.part===2&&!!S.p[0].quests.herocall); // 왕국 장의 칙령 실습: '용사 찾기'가 나타난 뒤에는 왼쪽 칙령 창도 보임
 if(!learning()){
  if(learnKey!==''){learnKey='';const d=$('#coach');d.innerHTML='';d.hidden=true;document.body.classList.remove('learning');document.querySelectorAll('.point').forEach(b=>b.classList.remove('point'))}
  return;
 }
 const c=LESSONS[S.learn.ch],st=c.steps[S.learn.i];
 if(!S.learn.fail&&!S.learn.done&&!S.learn.aside&&!S.learn.asideSeen&&st.aside){S.learn.aside=st.aside();S.learn.asideSeen=!!S.learn.aside}
 if(!S.learn.fail&&!S.learn.done&&!S.learn.aside){
  if(st.fail?.()){
   S.learn.fail=c.id=='kingdom'&&S.learn.part===2?'아직 칙령을 완료하지 못했어요. 용사 곁에서 적이 쓰러져야 해요.':c.id=='rounds'?`내 본부 ${Math.max(0,Math.ceil(S.p[0].base.hp))} / 적 본부에 준 피해 ${Math.floor(Math.max(0,S.p[1].base.max-S.p[1].base.hp))}. ${c.practice.failMsg}`:c.practice?.failMsg||'실습에 실패했어요.';
  }else if(st.done?.()){nextLesson()}
 }
 const cur=S.learn.aside?{text:S.learn.aside}:c.steps[S.learn.i],isEnd=S.learn.done||!!cur.end,isFail=!!S.learn.fail;
 const core=!c.faction,lastCore=core&&c===coreLessons().at(-1),head=core?`튜토리얼 ${lastCore&&isEnd?100:corePercent()}% · ${c.title}`:`세력 배우기 · ${c.title} ${S.learn.i+1}/${c.steps.length}`;
 const rawText=isFail?S.learn.fail:(typeof cur.text=='function'?cur.text():cur.text);
 const hud=cur.hud?`<small class="hud">${fmtTutor(cur.hud())}</small>`:'';
 const hideText=!!st.quiet&&S.turn===1&&S.t<TURN-5;
 const html=hideText?'':isFail
  ?`<small>${head}</small><b>다시 해 볼까요?</b><p>${fmtTutor(rawText)}</p><div><button data-learn="menu">나가기</button>${core?'<button data-learn="skipCh">건너뛰기</button>':''}<button data-learn="retry" class="go">다시 하기</button></div>`
  :isEnd
  ?`<small>${head}</small><b>${lastCore?'튜토리얼을 마쳤어요!':core?'잘했어요!':'완료!'}</b><p>${fmtTutor(rawText)}</p><div>${core&&!lastCore?'<button data-learn="menu">나가기</button><button data-learn="nextCh" class="go">계속</button>':'<button data-learn="menu">세력 배우기</button><button data-learn="pve" class="go">실전 하러 가기</button>'}</div>`
  :`<small>${head}</small>${hud}${rawText?`<p>${fmtTutor(rawText)}</p>`:''}<div><button data-learn="menu">나가기</button>${core?'<button data-learn="skipCh">건너뛰기</button>':''}${cur.done&&!cur.next?.()?'':`<button data-learn="next" class="go">다음</button>`}</div>`;
 if(html!==learnKey){learnKey=html;const d=$('#coach');d.innerHTML=html;d.hidden=!html;document.body.classList.toggle('learning',!!html)}
 const spot=!isFail&&!isEnd&&!hideText&&cur.at?$(cur.at()):null;
 document.querySelectorAll('.point').forEach(b=>{if(b!==spot)b.classList.remove('point')});
 spot?.classList.add('point');
}
$('#coach').addEventListener('click',e=>{
 const b=e.target.closest('[data-learn]');if(!b||!learning())return;
 const act=b.dataset.learn;
 if(act=='menu'){reset();homeCam();showMenu('tutor');return}
 if(act=='pve'){reset();homeCam();showMenu('level');return}
 if(act=='retry'){retryPractice();return}
 if(act=='nextCh'||act=='skipCh'){
  const core=coreLessons(),c=core[core.indexOf(LESSONS[S.learn.ch])+1];
  saveTutorDone(LESSONS[S.learn.ch].id); // 건너뛴 단원도 지나간 것으로 봄 (이어서 할 때 되돌아가지 않게)
  homeCam();if(c)startLearn(LESSONS.indexOf(c));else{reset();showMenu('tutor')}
  return;
 }
 if(act=='next'){if(S.learn.aside)S.learn.aside=null;else nextLesson();return}
});
