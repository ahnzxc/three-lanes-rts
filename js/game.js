let S,speed=1,paused=false,sel=null,drag=null,aim=false,pan=null;
const LOAN=99; // 1회용 주문을 가리키는 순서. 산 주문의 순서(0부터)와 겹치지 않는 숫자
// 유닛, 건물, 무덤 등의 번호. PvP에서 두 화면이 같은 것을 가리킬 때 씀 (참가자 화면에서 임시로 만든 것은 0)
let uid=0;const newId=()=>isGuest()?0:++uid;
// 처음 상태로 돌리고 시작 화면을 엶
function reset(){
 leaveNet();heard.clear(); // 효과음을 낸 이펙트의 번호
 // stacks: 시골 용사의 스택 (게임 내내 유지). spells: 주문 종류별로, 가진 주문마다 남은 재사용 대기 턴 수 (0이면 사용 가능)
 // rank: 시골 용사의 진화 단계 (0 시골 용사, 1 깨어난 용사, 2 궁극의 용사)
 // muster: 총동원령이 켜져 있는지. disarm: 이번 턴에 왕실 보병이 출격해 본부가 공격하지 못하는지
 // genesis: 만물 창조로 본부의 체력이 회복될 때까지 남은 시간 (0이면 기다리지 않음)
 // gates: 차원문을 열어 둔 거점의 순서(POSTS). 다음 턴 시작에 쓰고 비움
 // used: 이번 라운드에 쓴 주문의 종류. loan: 이단심문관이 얻어 온 1회용 주문의 종류 (없으면 null)
 // fresh: 이번 준비 시간에 산 주문의 종류. 라운드가 시작되기 전에는 산 가격 그대로 팔 수 있음
 // nation: 고른 세력 (고르기 전에는 null). mana: 학회가 주문에 쓰는 진영의 마나 (유닛의 에너지 u.energy와는 별개). last: 마지막으로 쓴 주문의 속성 (과부하 판정용, 라운드가 끝나면 지워짐)
 const side=(n)=>({nation:null,gold:GOLD[0],roster:[],towers:[],stacks:0,rank:0,mana:0,last:null,heat:0,quests:{},faith:0,vows:[],reroll:0,boons:{},muster:false,disarm:false,genesis:0,gates:[],used:[],loan:null,fresh:[],spells:Object.fromEntries(Object.keys(SPELLS).map(k=>[k,[]])),base:{side:n,hp:1500,max:1500,r:50,x:n?HI:LO,y:n?LO:HI,cd:0,base:true}});
 // waiting: 세력을 고르는 중. graves: 성국 유닛이 죽은 자리의 무덤
 // pvp: 다른 플레이어와 대전 중. ready: PvP에서 준비 완료를 누른 진영. lose: 본부가 파괴된 진영
 // posts: 거점(POSTS)마다 차지한 진영(owner)과 각 진영이 알고 있는 주인(known). 없으면 null
 S={posts:POSTS.map(()=>({owner:null,known:[null,null]})),pvp:false,ready:[false,false],lose:[false,false],waiting:true,graves:[],p:[side(0),side(1)],phase:'prep',round:1,turn:0,t:PREP,units:[],fx:[],zones:[],orders:[],falls:[],sanctums:[],hells:[],nulls:[],over:false,scout:[false,false],dragon:null,chest:null,mind:newMind()};
 sel=drag=null;aim=false;$('#over').style.display='none';say('');ui();showMenu('mode');
}
// 양쪽 세력이 정해지면 준비 시간이 시작됨
function begin(mine,foe,pvp){
 if(!S.waiting)return;
 S.p[0].nation=mine;S.p[1].nation=foe;S.p.forEach(P=>P.mana=NATIONS[P.nation].mana?.start||0);S.pvp=pvp;S.waiting=false;
 paused=false;$('#pause').textContent='일시정지';document.body.classList.toggle('pvp',pvp); // PvP에서는 배속과 일시정지를 숨김
 $('#nation').style.display='none';buildShop();buildTactics();vowPrep(0);vowPrep(1);if(!pvp)aiShop();
 say('상대는 '+NATIONS[S.p[1].nation].name+'입니다. 유닛을 산 뒤, 아래 대기 칸에서 지도의 파란 범위 안으로 하나씩 끌어다 놓으세요. 1라운드에는 아랫길을 쓸 수 없습니다.');ui();
}
const say=t=>$('#msg').textContent=t;
// 그 진영의 사람에게 보여 줄 안내
const tell=(side,t)=>{if(!side)say(t);else if(NET.role=='host')netSend({t:'say',m:t})};
function gameOver(text){S.over=true;$('#result').textContent=text;$('#over').style.display='grid'}
// PvP: 두 사람이 모두 준비를 마치면 바로 시작
function setReady(side,v){if(S.phase!='prep'||S.over)return;S.ready[side]=v;if(S.ready[0]&&S.ready[1])startRound()}

const tierIn=(n,k)=>NATIONS[n].tiers.findIndex(t=>t.includes(k))+1; // 그 세력에 없으면 0
const tierOf=k=>Object.keys(NATIONS).map(n=>tierIn(n,k)).find(t=>t);
const tierOpen=k=>S.round>=tierOf(k);
// 살 수 있는 수가 정해진 것을 이미 다 샀는지. 주문은 종류마다 1개, 모두 합쳐 SPELL_MAX개까지
const spellCount=P=>Object.values(P.spells).reduce((n,l)=>n+l.length,0);
const soldOut=(P,k)=>{if(SPELLS[k])return P.spells[k].length>0||spellCount(P)>=SPELL_MAX;const n=(UNITS[k]||BUILDINGS[k]||{}).limit;return!!n&&(UNITS[k]?P.roster:P.towers).filter(o=>o.kind==k).length>=n};
// 1, 2라운드의 마지막 턴: 더 출격하지 않으므로 유닛을 사거나 옮길 수 없음
const locked=()=>S.phase=='round'&&S.round<3&&S.turn>=10;
// 지금 사는 가격. 유닛과 주문은 라운드 중에 더 비쌈 (유닛은 교역소가 있으면 그대로)
const fairPrice=side=>S.p[side].towers.some(t=>t.lane!==null&&t.hp>0&&BUILDINGS[t.kind].fair);
const priceOf=(side,k)=>{if(BUILDINGS[k])return COST[k];const unit=!!UNITS[k],n=COST[k]*(unit?BOON.price**boon(side,'temperance'):1);return Math.round(S.phase=='round'&&!(unit&&fairPrice(side))?n*RUSH_PRICE/100:n)}; // 절제의 맹세로 유닛 할인
// 준비 시간에는 모두, 라운드 중에는 유닛과 주문만 살 수 있음. 주문은 마지막 턴에도 쓸 수 있으므로 언제나 가능
const canBuy=(side,k)=>{const P=S.p[side];return(S.phase=='prep'||!!SPELLS[k]||!!UNITS[k]&&!locked())&&!S.over&&!S.waiting&&tierIn(P.nation,k)>0&&tierOpen(k)&&unlocked(side,k)&&!blessShut(side,k)&&!soldOut(P,k)&&P.gold>=priceOf(side,k)};
function buy(side,k){
 if(!canBuy(side,k))return false;
 const P=S.p[side],price=priceOf(side,k);
 P.gold-=price;
 if(UNITS[k])P.roster.push({id:newId(),kind:k,lane:null,paid:Math.min(COST[k],price)}); // paid: 되팔 때의 가격 (할인받은 유닛을 비싸게 팔지 못하게)
 else if(SPELLS[k]){P.spells[k].push(0);if(S.phase=='prep')P.fresh.push(k)}
 else P.towers.push(newBuilding(k,side));
 return true;
}
// 판매 가격: 유닛은 원래 가격(할인받았으면 산 가격), 건물은 원래 가격에 남은 체력 비율을 곱함, 주문은 원래 가격의 절반(이번 준비 시간에 산 것은 원래 가격 전부). side는 주문을 파는 진영
const sellPrice=(o,side=0)=>SPELLS[o.kind]?Math.floor(COST[o.kind]*(S.p[side].fresh.includes(o.kind)?1:SPELL_REFUND)):UNITS[o.kind]?o.paid??COST[o.kind]:Math.floor(COST[o.kind]*Math.max(0,o.hp)/o.max);
// 건물과 주문은 준비 시간에만 팔 수 있음. 주문은 종류마다 1개뿐이라 o는 {kind}만 있으면 됨. 이미 출격한 유닛은 전장에 그대로 남음. 결계석을 팔면 결계도 사라짐(되팔아서 결계만 공짜로 남기지 못하게)
function sell(side,o){
 const P=S.p[side],unit=!!UNITS[o.kind];
 if(SPELLS[o.kind]){if(S.over||S.waiting||S.phase!='prep'||!P.spells[o.kind].length)return false;P.gold+=sellPrice(o,side);P.spells[o.kind].pop();P.fresh=P.fresh.filter(k=>k!=o.kind);return true}
 if(S.over||S.waiting||unit&&UNITS[o.kind].levy||!unit&&(S.phase!='prep'||BUILDINGS[o.kind].summon)||!(unit?P.roster:P.towers).includes(o))return false;
 P.gold+=sellPrice(o,side);
 if(unit)P.roster=P.roster.filter(u=>u!==o);else P.towers=P.towers.filter(t=>t!==o&&t!==o.ward);
 return true;
}
const newBuilding=(k,side)=>({id:newId(),kind:k,side,lane:null,hp:BUILDINGS[k].hp,max:BUILDINGS[k].hp,r:22,cd:0,x:0,y:0});
// 결계석(t)의 결계: 이미 있으면 결계석을 따라 옮기고, 없으면 새로 만듦. t.wait는 다시 만들 때까지 남은 시간
function setWard(t){
 if(!t.ward){if(t.wait>0)return;t.ward=newBuilding('barrier',t.side);S.p[t.side].towers.push(t.ward)}
 Object.assign(t.ward,{lane:t.lane},wardSpot(t.side,t.lane,t));
}
// 결계가 부서지면 다다음 턴 시작에 다시 만듦. 남은 시간은 라운드가 바뀌어도 이어짐
function wardStep(dt){
 for(const P of S.p)for(const t of P.towers.filter(t=>BUILDINGS[t.kind].ward&&t.lane!==null&&t.hp>0)){
  if(t.ward){if(t.ward.hp<=0){t.ward=null;t.wait=holdTime()}}
  else{t.wait-=dt;if(t.wait<=0)setWard(t)}
 }
}
function startRound(){
 S.phase='round';S.turn=0;sel=drag=null;S.graves=[];S.sanctums=[];S.ready=[false,false];S.scout=[false,false];
 S.p.forEach(P=>{P.fresh=[];P.towers.forEach(t=>t.burn=t.rot=0)}); // 지난 라운드에 붙은 불과 부패는 사라짐
 let m='라운드 시작! 반투명 유닛을 끌면 다음 턴의 길을 바꾸거나 팔 수 있습니다. 라운드 중에도 유닛과 주문을 살 수 있습니다(10% 비쌈).';
 if(S.round==1)m+=' 윗길과 가운데 길의 거점은 마지막으로 통과한 유닛의 진영이 차지합니다.';
 if(S.round==2){spawnDragon();m='라운드 시작! 아랫길 한가운데에 드래곤이 나타났습니다.'}
 tell(0,m);tell(1,m);startTurn();
}
// 왕실기사단장처럼 전장에 한 명만 있을 수 있는 유닛이 살아 있는지. 그동안에는 대기(배치, 출격)할 수 없음
const soleOut=(side,k)=>!!(UNITS[k]&&UNITS[k].sole)&&S.units.some(u=>u.side===side&&u.kind==k&&u.hp>0);
function startTurn(){
 S.turn++;S.t=TURN;questTurn(0);questTurn(1);
 if(S.turn>1&&!S.pvp)aiTurn();
 for(let side=0;side<2;side++){
  const P=S.p[side],before=S.units.length;P.disarm=false;P.loan=null; // 쓰지 않은 1회용 주문은 사라짐
  const paid=!P.muster; // 총동원령이 켜져 있으면 턴마다 받는 기본 골드가 없음 (거점과 건물의 골드는 그대로 받음)
  if(paid)P.gold+=TURN_GOLD;note(P.base,paid?'+'+TURN_GOLD+'G':'총동원: 기본 골드 없음',paid?'#f2c14e':'#ffb36b');
  POSTS.forEach((q,i)=>{if(q.gold&&S.posts[i].owner===side){const n=postGold(side,q);P.gold+=n;S.fx.push({side,x:q.x,y:q.y,text:'+'+n+'G',col:'#f2c14e',life:1})}});
  for(const k in P.spells)P.spells[k]=P.spells[k].map(c=>Math.max(0,c-1));
  for(const t of P.towers){const n=BUILDINGS[t.kind].income;if(n&&t.lane!==null){P.gold+=n;note(t,'+'+n+'G','#f2c14e')}}
  for(const t of P.towers){const n=BUILDINGS[t.kind].baseHp;if(n&&t.lane!==null){P.base.max+=n;P.base.hp+=n;note(t,'본부 +'+n,'#8df09a')}}
  for(const t of P.towers){const n=BUILDINGS[t.kind].faith;if(n&&t.lane!==null)gainFaith(side,n+BOON.faith*boon(side,'offering'),t)}
  gainPool(side,NATIONS[P.nation].mana?.turn||0);
  for(const t of P.towers){const n=BUILDINGS[t.kind].mana;if(n&&t.lane!==null&&gainPool(side,n))note(t,'마나 +'+n,'#8fc8ff')}
  const gates=openGates(side);
  for(const r of P.roster){
   if(r.lane===null||soleOut(side,r.kind))continue;
   const at=gates.includes(r.lane)?gateSpot(side,r):r;sortie(side,r.kind,r.lane,at.x,at.y);if(UNITS[r.kind].levy)P.disarm=true;
   // 국왕: 첫 턴에는 혼자, 이후 턴마다 호위 보병이 1명씩 늘어남
   const guard=UNITS[r.kind].escort;
   if(guard)for(let i=1;i<S.turn;i++)sortie(side,guard,r.lane,at.x+Math.random()*50-25,at.y+Math.random()*50-25);
   const band=UNITS[r.kind].band; // 대족장: 매 턴 같은 수의 기수와 함께 출격
   if(band)for(let i=0;i<band.n;i++)sortie(side,band.kind,r.lane,at.x+(i%2?24:-24),at.y+(i%2?24:-24));
  }
  // 기사 학교: 지난 턴까지 들어온 종자가 기사가 되어 나옴
  for(const t of P.towers)if(t.pupils>0&&t.lane!==null){
   for(let i=0;i<t.pupils;i++)sortie(side,BUILDINGS[t.kind].drill.to,t.lane,t.x+rand(31)-15,t.y+rand(31)-15);
   note(t,'기사 '+t.pupils+'명 출격!','#ffe08a');t.pupils=0}
  altarTurn(side);
  // 용병 여관: 여관이 있는 길로 1티어 유닛 1명이 무작위로 출격
  for(const t of P.towers)if(BUILDINGS[t.kind].inn&&t.lane!==null){
   const kinds=NATIONS[P.nation].tiers[0].filter(k=>UNITS[k]),q=point(t.lane,side?len(t.lane)-150:150);
   sortie(side,kinds[rand(kinds.length)],t.lane,q.x+Math.random()*40-20,q.y+Math.random()*40-20)}
  questLone(side,S.units.slice(before));hillGuard(side); // 거점에서 나온 유닛은 내가 출격시킨 것이 아니므로 '나 홀로 길에'에 세지 않음
 }
}
// '언덕의 왕'을 완료한 진영: 가운데 거점을 차지하고 있으면 거점 바로 앞에서 보병이 출격
function hillGuard(side){
 const{guard,goals:[{post}]}=QUESTS.hillking,q=POSTS[post];if(!S.p[side].quests.hillking?.done||S.posts[post].owner!==side)return;
 const p=point(q.lane,project(q.lane,q)+(side?-20:20));sortie(side,guard,q.lane,p.x,p.y);note(q,nameOf(guard)+' 출격!','#ffe08a');
}
// 차원문: (x,y)에서 가장 가까운 길의 거점에 열 수 있으면 거점의 순서(숫자), 없으면 이유(글)
function portalAt(side,x,y){
 if(locked())return'마지막 턴에는 더 출격하지 않으므로 차원문을 열 수 없습니다.';
 const n=[0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0],i=n.d<=SPELLS.portal.r?POSTS.findIndex(q=>q.lane===n.l):-1,P=S.p[side];
 if(i<0)return'거점이 있는 윗길이나 가운데 길 위를 누르세요.';
 if(S.posts[i].owner!==side)return'내가 차지한 거점에만 차원문을 열 수 있습니다.';
 if(nulled(side,POSTS[i]))return'무효화 영역 안에 있는 거점에는 차원문을 열 수 없습니다.';
 if(P.gates.includes(i))return'이미 차원문을 연 거점입니다.';
 return P.roster.some(u=>u.lane===n.l)?i:'그 길에 배치한 유닛이 없습니다. 먼저 유닛을 배치하세요.';
}
// 턴 시작: 열어 둔 차원문을 모두 쓰고, 거점에서 출격할 길 번호를 돌려줌. 그사이 빼앗긴 거점의 차원문은 사라짐
function openGates(side){
 const P=S.p[side],list=P.gates;P.gates=[];
 return list.filter(i=>{const q=POSTS[i],ok=S.posts[i].owner===side;
  if(ok)S.fx.push({side,x:q.x,y:q.y,r:70,life:.8,line:SPELLS.portal.line,fill:SPELLS.portal.fill});else tell(side,q.name+'을 빼앗겨 차원문이 사라졌습니다.');
  return ok}).map(i=>POSTS[i].lane);
}
// 차원문으로 나올 자리: 배치한 대형을 그대로 옮기되, 배치 범위의 맨 앞이 거점에 오게 함
function gateSpot(side,u){
 const l=u.lane,L=len(l),own=s=>side?L-s:s,o=onLane(l,u),off=(u.y-o.y)*o.dir.x-(u.x-o.x)*o.dir.y;
 const s=own(project(l,POSTS.find(q=>q.lane===l)))-UNIT_S[1]+own(project(l,u)),q=onLane(l,point(l,own(s)));
 return{x:q.x-q.dir.y*off,y:q.y+q.dir.x*off};
}
function sortie(side,kind,lane,x,y){
 const q=point(lane,project(lane,{x,y})),{hp:base,r=11,stack}=UNITS[kind],hp=(base+(stack?stack.hp*S.p[side].stacks:0))*(1+BOON.hp*boon(side,'devotion'));
 const off={x:Math.max(-28,Math.min(28,x-q.x)),y:Math.max(-28,Math.min(28,y-q.y))};
 const pen=S.p[side].towers.find(t=>BUILDINGS[t.kind].gallop&&t.lane===lane&&t.hp>0); // 말 우리
 S.units.push({id:newId(),side,kind,lane,x,y,off,hp,max:hp,r,cd:0,...(UNITS[kind].skill?{energy:UNITS[kind].skill.start||0}:{}),...(pen?{rush:BUILDINGS[pen.kind].gallop}:{})});
}
// 유랑 부족의 약탈: 적 유닛을 처치하거나 건물을 부순 진영이 골드를 얻음. mult는 처치한 유닛의 배수
function loot(side,t,mult=1){
 const P=S.p[side],unit=UNITS[t.kind];if(P.nation!='nomad'||t.phantom||(unit||BUILDINGS[t.kind]).summon)return;
 const pile=P.towers.find(o=>BUILDINGS[o.kind].greed&&o.lane!==null&&o.hp>0); // 전리품 더미
 const n=Math.round((unit?LOOT.unit:LOOT.building)*mult*(pile?BUILDINGS[pile.kind].greed:1));
 P.gold+=n;note(t,'+'+n+'G','#f2c14e');
}
// 유닛 u의 공격으로 t가 죽거나 부서졌을 때
function slain(u,t){
 if(u.neutral||t.base||t.neutral)return;
 const{loot:mult,spree,rally}=UNITS[u.kind];loot(u.side,t,mult);
 if(rally&&UNITS[t.kind]&&!t.phantom&&u.hp>0){ // 왕실기사단장
  u.hp=u.max;for(const o of S.units)if(o.side==u.side&&o.kind==rally.kind&&o.hp>0&&o.hp<o.max&&dist(o,u)<=rally.r)note(o,'+'+Math.ceil(healUnit(o,rally.hp*dice())),'#8df09a');
  S.fx.push({side:u.side,x:u.x,y:u.y,r:rally.r,life:.4,line:'#8df09a',fill:'#8df09a33'})}
 if(spree&&UNITS[t.kind]&&!t.phantom&&u.hp>0){u.spree=Math.min(spree.max,(u.spree||0)+spree.atk);healUnit(u,spree.heal*dice())} // 대족장
}
// 시골 용사: 스택은 진영마다 하나로 세므로, 전장에 여러 명 있어도 함께 강해짐
const awake=side=>S.p[side].rank>0; // '용사 찾기'를 완료했는지
const tough=u=>UNITS[u.kind].stack&&S.p[u.side].rank>1?UNITS[u.kind].stack.tough:1; // 방해 효과의 지속 시간 배수 (궁극의 용사)
// 일당백에 걸린 유닛 주변에 다른 아군 유닛이 없는지
const lone=u=>!S.units.some(o=>o!==u&&o.side===u.side&&o.hp>0&&dist(o,u)<=SPELLS.solo.alone);
const nameOf=(k,side=0)=>UNITS[k]&&UNITS[k].stack&&awake(side)?UNITS[k].stack.names[S.p[side].rank-1]:(UNITS[k]||BUILDINGS[k]||SPELLS[k]).name;
const atkOf=u=>{const{atk,stack}=UNITS[u.kind];return atk*(u.count||1)+(stack?stack.atk*S.p[u.side].stacks:0)+(u.spree||0)+(u.rage||0)};
// 유닛의 공격 속도 배수: 빙결, 전투의 함성, 전쟁 북꾼(여러 명이어도 한 번)
const tempo=u=>(u.chill>0?CHILL.slow:1)*(u.warcry>0?SPELLS.warcry.rate:1)*(S.p[u.side].nation=='nomad'&&S.units.some(d=>{const m=UNITS[d.kind].drum;return m&&d.side==u.side&&d.hp>0&&!stopped(d)&&dist(d,u)<=m.r})?UNITS.drummer.drum.rate:1);
// 방금 죽은 유닛마다, 근처에 살아 있는 적 시골 용사가 있으면 스택 1 (여러 명이 근처에 있어도 1)
function gainStacks(){
 const st=UNITS.hero.stack;
 for(const d of S.units){if(d.hp>0)continue;
  const side=1-d.side,heroes=d.phantom?[]:S.units.filter(u=>u.side==side&&u.kind=='hero'&&u.hp>0); // 환영은 세지 않음
  if(!heroes.some(h=>dist(h,d)<=st.near))continue;
  S.p[side].stacks++;
  for(const h of heroes){h.max+=st.hp;h.hp+=st.hp}
  questStacks(side);
 }
}
function endRound(){
 sel=drag=null;S.phase='prep';S.round++;S.t=PREP;S.turn=0;aim=false;S.hells=[];S.zones=[];S.orders=[];S.falls=[];S.nulls=[];
 S.p.forEach(P=>{P.gold+=GOLD[S.round-1];P.last=null;P.heat=0;P.disarm=false;P.gates=[];P.used=[];P.loan=null});vowPrep(0);vowPrep(1); // 건물의 체력은 회복되지 않고 그대로 이어짐
 if(!S.pvp)aiShop();
 for(let side=0;side<2;side++)tell(side,S.round+'라운드 준비 시간입니다. 골드가 지급되었습니다.'+(S.round==2?' 이제 아랫길에도 배치할 수 있습니다.':'')+(NATIONS[S.p[side].nation].tiers[S.round-1]?' '+S.round+'티어가 해금되었습니다.':''));
}
// 모든 피해가 거치는 곳. 자던 유닛은 깨어남. 방진 전개 중인 유닛과 성벽은 피해가 줄어듦. 줄어든 피해를 방어막이 체력보다 먼저 받음
// n: 주사위를 굴리기 전의 피해(빗나감, 강타, 저항 등은 이미 곱한 것), k: 주사위 배수(dice). 성벽의 감소는 주사위보다 먼저 빼서 평균이 이전과 비슷하게 함. 준 피해를 돌려줌
function hurt(t,n,k=1){
 const b=BUILDINGS[t.kind];if(b&&b.armor)n=Math.max(0,n-b.armor);let d=n*k;t.sleep=0;if(t.hold>0)d*=SPELLS.hold.guard;if(t.rot>0)d*=SPELLS.rot.weak;if(t.solo&&lone(t))d*=SPELLS.solo.guard;
 const s=t.shield>0?Math.min(t.shield,d):0;if(s)t.shield-=s;
 t.hp-=d-s;return d;
}
// 근접 유닛은 공중 유닛을 공격할 수 없음 (건물, 본부, 드래곤, 원거리 유닛은 가능)
const flying=u=>!!(UNITS[u.kind]&&UNITS[u.kind].air)&&!(u.net>0); // 그물에 걸린 공중 유닛은 땅에 있음
const canHit=(u,t)=>!(flying(t)&&UNITS[u.kind].range<50&&!UNITS[u.kind].antiAir); // 대천사는 근접이지만 공중 유닛도 공격함
// 공중 유닛은 목책을 공격하지 않고 넘어감 (성벽과 결계에는 막힘)
const fliesOver=(u,t)=>flying(u)&&!!BUILDINGS[t.kind].low;
// 유닛의 사거리. 원거리 유닛은 아군 등대 근처에서 늘어남(겹치지 않음). 본부와 드래곤은 GAP_MAX보다 멀리서 공격할 수 없음
function reachOf(u){
 const n=UNITS[u.kind].range;if(n<50)return n;
 if(u.dust>0)return SPELLS.dust.reach; // 모래 폭풍
 const t=S.p[u.side].towers.find(t=>{const b=BUILDINGS[t.kind].boost;return b&&t.lane!==null&&t.hp>0&&dist(t,u)<=b.r});return n+(t?BUILDINGS[t.kind].boost.range:0);
}
// 상륙 작전을 쓸 수 있는 길 번호. 길에서 벗어났거나, 보이지 않거나, 적 본부와 가까우면 null
function landLane(side,x,y){
 const p={x,y},n=[0,1,2].map(l=>near(l,p)).sort((a,b)=>a.d-b.d)[0];
 return n.d<=UNIT_W&&laneOpen(n.l)&&seenBy(eyes(side),p)&&dist(p,S.p[1-side].base)>=SPELLS.landing.away?n.l:null;
}
// 들소 떼가 달릴 길 번호. 길에서 벗어난 곳이면 null
function herdLane(x,y){const p={x,y},n=[0,1,2].map(l=>near(l,p)).sort((a,b)=>a.d-b.d)[0];return n.d<=UNIT_W+20&&laneOpen(n.l)?n.l:null}
// 무덤: 성국 유닛이 죽은 자리에 생기고 다음 라운드 시작에 사라짐. 어느 진영의 무덤이든 쓸 수 있음
function leaveGraves(){for(const u of S.units)if(u.hp<=0&&S.p[u.side].nation=='holy'&&!UNITS[u.kind].summon)S.graves.push({id:newId(),x:u.x,y:u.y,lane:u.lane,side:u.side,kind:u.kind})} // side, kind: 묻힌 유닛 (부활에 씀)
function raiseGraves(side,list){S.graves=S.graves.filter(q=>!list.includes(q));for(const q of list)sortie(side,'skeleton',q.lane,q.x,q.y);if(list.length)questStep(side,(g,n)=>g.type=='raise'?n+list.length:n)}
// 빙결: 적 유닛을 느리게 함. 겹치지 않고 시간만 다시 셈. thawRate는 화염이 빙결에 걸린 적에게 주는 피해 배수, thaw는 맞은 뒤 빙결을 풂(빗나가면 풀리지 않음)
function chillUp(t,time=CHILL.time){if(UNITS[t.kind])t.chill=Math.max(t.chill||0,time)} // 더 길게 남은 빙결은 줄이지 않음
const thawRate=t=>t.chill>0?CHILL.boost:1;
function thaw(t){if(t.chill>0){t.chill=0;note(t,'해빙!','#ff9d2e')}}
// 연쇄 번개: 보이는 적 중 가장 가까운 1명에게서 시작해 가까운 적으로 번짐. 맞을 적이 없으면 false
function chainBolt(side,x,y){
 const sp=SPELLS.chain,eye=eyes(side),left=S.units.filter(u=>u.side!=side&&u.hp>0);let at={x,y},ok=false;
 for(let i=0;i<sp.count;i++){
  const t=left.filter(u=>i?dist(u,at)<=sp.jump:dist(u,at)<sp.r+u.r&&seenBy(eye,u)).sort((a,b)=>dist(a,at)-dist(b,at))[0];if(!t)break;
  scorch(t,sp.dmg-sp.drop*i,true);S.fx.push({x:at.x,y:at.y,tx:t.x,ty:t.y,life:.4,col:'#ffe08a',w:5});left.splice(left.indexOf(t),1);at={x:t.x,y:t.y};ok=true}
 return ok;
}
// 공간 이동: 옮길 수 있는 유닛, 옮겨 갈 자리(지금 길에서의 위치 비율과 같은 곳), 실제로 옮기기. 상자를 든 유닛은 지름길로 돌아가게 되므로 제외
const canWarp=(side,u)=>u.side===side&&u.hp>0&&!u.chest;
const warpList=(side,x,y)=>blessed(side,'push',x,y).filter(u=>canWarp(side,u));
function warpSpot(u,to){const L=len(to),q=point(to,Math.max(40,Math.min(L-40,project(u.lane,u)/len(u.lane)*L)));return{x:q.x+u.off.x,y:q.y+u.off.y}}
function warp(f){
 for(const u of f.units){if(!S.units.includes(u)||!canWarp(f.side,u)||u.lane===f.to)continue;
  const q=warpSpot(u,f.to);for(const p of[{x:u.x,y:u.y},q])S.fx.push({side:f.side,x:p.x,y:p.y,r:u.r+14,life:.5,line:SPELLS.push.line,fill:SPELLS.push.fill});
  Object.assign(u,q,{lane:f.to,stand:null,school:null,face:null,flee:0,past:undefined})} // past: 순간이동으로 거점을 넘은 것은 차지한 것으로 치지 않음
}
// 자거나 기절해서 아무것도 못 하는 유닛
const stopped=u=>u.sleep>0||u.stun>0;
// 지도 위에 잠깐 뜨는 글자
function note(o,text,col){S.fx.push({x:o.x,y:o.y,text,col,life:1})}
// 피해 굴림. 확률과 배수는 config.js의 ROLL. 게임의 모든 피해는 swing, strike(공격)나 scorch(주문, 스킬, 폭발, 불)를 거침
const dice=()=>(rand(6)+rand(6)+2)/7;
// 회복 굴림: 적힌 회복량은 평균값이고, 피해와 같은 주사위(0.29~1.71배)만 곱함. 한 번에 회복하는 것은 n*dice(), 계속 회복하는 것은 1초 회복량*mendRoll(대상, 종류, dt)로 1초마다 새로 굴림
function mendRoll(o,key,dt){const m=o.mending||(o.mending={}),f=m[key]||(m[key]={t:0,k:1});if(f.t<=1e-6){f.t+=1;f.k=dice()}f.t-=dt;return f.k*dt}
const rollHit=(crit,hard)=>{const r=Math.random();return r>=1-crit?ROLL.crit:r<ROLL.miss?0:r>=1-crit-hard?ROLL.hard:1}; // crit이 1이면 빗나가지 않음
const rollSave=()=>{const r=Math.random();return r<ROLL.save?ROLL.low:r>=1-ROLL.save?ROLL.high:1};
// 공격 피해: 기사는 받을 때마다 일정량 감소 (화염구 같은 주문은 scorch를 써서 감소 없음). n과 k는 hurt와 같음
function hit(t,n,k){const u=UNITS[t.kind];n=Math.max(0,n-(u&&u.armor||0))*(t.mark>0?MARK:1);const d=hurt(t,u&&inAura(t)?n*UNITS.commander.skill.aura.guard:n,k);if(u&&u.rage)t.rage=(t.rage||0)+u.rage;return d}
// 공격 한 번(유닛, 건물, 본부, 드래곤). 빗나가면 아무 일도 없고 false. 빙결이나 기절처럼 맞은 뒤의 효과는 true일 때만 줄 것
function swing(t,n,crit,hard){
 const r=rollHit(crit,hard);if(!r){note(t,'빗나감','#c3ccd8');return false}
 if(t.miracle>0&&r<ROLL.crit)return true; // 불멸: 치명타가 아니면 피해가 없음 (빙결 같은 부가 효과는 걸림)
 const d=hit(t,n*r,dice());if(r===ROLL.crit)note(t,'치명타! '+Math.round(d),'#ffb03a');return true;
}
// 건물과 본부의 공격
const shot=(t,atk)=>swing(t,atk,CRIT,ROLL.hardTower);
// 주문, 스킬, 폭발, 불: 불멸에 걸린 유닛에게는 피해가 없음. 빗나가지 않고, 대상마다 저항 굴림과 피해 굴림을 따로 함. show: 준 피해를 숫자로 보여 줌 (여러 번 나누어 주는 피해는 글자가 너무 많아지므로 제외). blunt: 기사의 감소가 적용되는 폭발
function scorch(t,n,show,blunt){
 if(t.hp<=0||t.miracle>0)return;const r=rollSave(),d=(blunt?hit:hurt)(t,n*r,dice());
 if(show)note(t,(r<1?'저항 ':r>1?'약점! ':'')+Math.round(d),r<1?'#c3ccd8':r>1?'#ff7a5c':'#ffe9c0');
}
// 유닛(드래곤 포함)의 공격. 빗나가면 false
function strike(u,tg,atk,mult=1,sure=false){ // sure: 반드시 치명타
 const n=atk*mult*(u.wither>0?SPELLS.wither.weak:1),crit=sure?1:CRIT+(UNITS[u.kind]&&inAura(u)?UNITS.commander.skill.aura.crit:0)+postCrit(u)+(UNITS[u.kind]?.crit||0)+BOON.crit*boon(u.side,'justice');
 const alive=tg.hp>0,had=Math.max(0,tg.hp)+(tg.shield||0);
 if(!swing(tg,n,crit,ROLL.hardUnit))return false;
 if(alive&&tg.hp<=0)slain(u,tg);
 const b=BUILDINGS[tg.kind],me=UNITS[u.kind],drain=BOON.drain*boon(u.side,'forbidden')+(u.solo&&lone(u)?SPELLS.solo.drain:0);
 if(drain&&!me.blast)healUnit(u,(had-Math.max(0,tg.hp)-(tg.shield||0))*drain); // 금지된 맹세와 일당백의 생명력 흡수: 실제로 준 피해의 일부
 if(b&&b.reflect&&me&&me.range<50&&!me.air)scorch(u,b.reflect); // 룬 장벽
 return true;
}
// 진영의 마나. 최대치를 넘는 만큼은 사라지고, 라운드가 바뀌어도 유지됨. 실제로 얻은 양을 돌려줌
function gainPool(side,n){const P=S.p[side],m=NATIONS[P.nation].mana;if(!m)return 0;const was=P.mana;P.mana=Math.min(m.max,was+n);return P.mana-was}
const overloaded=(P,k)=>!!SPELLS[k].el&&P.last===SPELLS[k].el;
const manaCost=(P,k)=>Math.round((SPELLS[k].mana||0)*(overloaded(P,k)?OVERLOAD:1));
// P.heat: 같은 속성을 이어 써서 과부하된 횟수. 다른 속성의 주문을 쓰거나 라운드가 끝나면 0. heatOf는 지금 k를 쓰면 될 횟수
const heatOf=(P,k)=>overloaded(P,k)?P.heat+1:0;
const boltDmg=P=>SPELLS.bolt.dmg*2**Math.min(SPELLS.bolt.heatMax,heatOf(P,'bolt')); // 마나탄: 과부하 1번마다 피해 2배 (heatMax번까지)
const hasMana=(P,k)=>P.mana>=manaCost(P,k);
const spellReady=(P,k)=>P.loan===k||hasMana(P,k)&&P.spells[k].some(c=>c<=0);
// 다다음 턴 시작까지 남은 시간. 마지막 턴에는 다음 턴이 없으므로 TURN초마다 턴이 바뀌는 것으로 계산
const holdTime=()=>(S.t>0?S.t:(S.t%TURN+TURN)%TURN)+TURN;
// 휠윈드를 받을 수 있는 유닛: 근접 유닛만. 자폭하는 광신도, 공격하지 않는 환영과 상자를 든 유닛, 이미 돌고 있는 유닛은 제외
const canWhirl=u=>UNITS[u.kind].range<50&&!UNITS[u.kind].blast&&!u.phantom&&!u.chest&&!(u.whirl>0);
// 아군 주문을 (x,y)에 쓸 때 효과를 받을 유닛. single이면 가장 가까운 1명
function blessed(side,k,x,y){
 const sp=SPELLS[k],at={x,y},list=S.units.filter(u=>u.side==side&&u.hp>0&&dist(u,at)<sp.r+u.r&&!(k=='solo'&&u.solo)&&!(k=='whirl'&&!canWhirl(u))&&!(sp.single&&nulled(side,u))); // 일당백은 이미 걸린 유닛에게 다시 쓰지 않음
 return sp.single?list.sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,1):list;
}
// side의 상대가 만든 무효화 영역(S.nulls) 안인지. 영역 안을 가운데로 하는 주문과, 영역 안의 한 대상을 고르는 주문은 쓸 수 없음. 영역을 만든 진영은 그대로 쓸 수 있음
const nulled=(side,p)=>S.nulls.some(z=>z.side!==side&&dist(z,p)<z.r);
// 무효화: 가운데가 범위 안에 있는 적의 영역(지옥불, 지진, 성역, 방진, 발동을 기다리는 주문, 차원문)과 범위 안 지휘관의 오라를 없앰. 한 대상을 따라가는 마나탄은 제외
function nullify(side,x,y){
 const sp=SPELLS.nullify,e=1-side,at={x,y},hit=z=>z.side===e&&!z.tg&&dist(z,at)<sp.r;let n=0;
 const wipe=z=>{n++;S.fx.push({side,x:z.x,y:z.y,text:'무효화!',col:'#e4ecff',life:1})};
 for(const z of S.zones.filter(hit))for(const u of S.units)if(u.side===e&&dist(u,z)<z.r+u.r)u.hold=0; // 방진이 사라지면 멈춰 있던 유닛도 풀림
 for(const k of['hells','sanctums','zones','falls']){S[k].filter(hit).forEach(wipe);S[k]=S[k].filter(z=>!hit(z))}
 const P=S.p[e];P.gates=P.gates.filter(i=>dist(POSTS[i],at)>=sp.r||wipe(POSTS[i]));
 for(const u of S.units)if(u.side===e&&u.aura>0&&dist(u,at)<sp.r+u.r){u.aura=0;wipe(u)}
 S.nulls.push({side,x,y,r:sp.r,t:sp.time});
 if(n)tell(e,'상대의 무효화로 우리의 스킬 영역이나 주문 영역이 사라졌습니다.');
}
// 퇴치를 받을 적 유닛. 보이는 대상이 하나도 없으면 쓸 수 없음
const banishList=(side,x,y)=>S.units.filter(u=>u.side!==side&&u.hp>0&&UNITS[u.kind].race&&dist(u,{x,y})<SPELLS.banish.r+u.r);
// 성불을 받을 언데드 유닛 (어느 진영이든). 범위 안에 무덤도, 보이는 언데드도 없으면 쓸 수 없음
const soulList=(x,y)=>S.units.filter(u=>u.hp>0&&UNITS[u.kind].race=='undead'&&dist(u,{x,y})<SPELLS.ascend.r+u.r);
const canAscend=(side,x,y)=>gravesIn(x,y,SPELLS.ascend.r).length>0||soulList(x,y).some(u=>u.side===side||seenBy(eyes(side),u));
// 주문 사용. 쓰지 못했으면 false (아군 주문은 범위 안에 아군이, 되살리기와 성불과 성역은 무덤이 모자라면 쓰지 않음)
// i는 같은 주문을 여러 개 가졌을 때 쓸 주문의 순서. LOAN이면 1회용 주문(마나가 들지 않고, 쓰면 사라짐). 없으면 1회용 주문, 준비된 것 중 첫 번째 순서로 고름
// to, ids: 공간 이동으로 갈 길과 미리 고른 유닛의 번호. ids가 있으면 (x,y)는 그 유닛들의 한가운데이고, 너무 멀리 흩어진 유닛은 뺌
function cast(side,k,x,y,i=S.p[side].loan===k?LOAN:S.p[side].spells[k].findIndex(c=>c<=0),to,ids){
 const P=S.p[side],sp=SPELLS[k],loan=i===LOAN&&P.loan===k,inside=t=>dist(t,{x,y})<sp.r+t.r;
 if(S.over||S.phase!='round'||!loan&&(!(P.spells[k][i]<=0)||!hasMana(P,k))||blessShut(side,k)||sp.toll&&P.base.hp<=sp.toll)return false; // 본부의 체력을 다 쓰는 저주는 쓸 수 없음
 if(sp.graves&&gravesIn(x,y,sp.r).length<sp.graves)return false;
 if(sp.sight&&!seenBy(eyes(side),{x,y}))return false;
 const gate=k=='portal'?portalAt(side,x,y):null;if(typeof gate=='string')return false;
 if(gate!==null)({x,y}=POSTS[gate]); // 어디를 눌러도 문은 거점에 열림
 if(nulled(side,{x,y}))return false;
 const cost=manaCost(P,k),heat=heatOf(P,k),runes=runesNear(x,y);
 if(gate!==null)P.gates.push(gate);
 else if(k=='push'){
  if(![0,1,2].includes(to)||!laneOpen(to))return false;
  const units=(Array.isArray(ids)?S.units.filter(u=>ids.includes(u.id)&&canWarp(side,u)&&dist(u,{x,y})<sp.r*2+u.r):warpList(side,x,y)).filter(u=>u.lane!==to);
  if(!units.length)return false;S.falls.push({id:newId(),k,side,x,y,t:sp.delay,to,units});
 }else if(k=='forge'){if(!forgeGolem(side,x,y))return false
 }else if(k=='nullify')nullify(side,x,y);
 else if(k=='banish'){
  const list=banishList(side,x,y),eye=eyes(side);if(!list.some(u=>seenBy(eye,u)))return false;
  for(const u of list){scorch(u,sp.dmg,true);if(u.hp>0)daze(side,u,'stun',sp.stun);S.fx.push({side,x:u.x,y:u.y,r:u.r+16,life:.6,line:sp.line,fill:sp.fill})}
 }else if(k=='sacrifice'){
  const u=blessed(side,k,x,y)[0];if(!u)return false;
  u.hp=0;u.suicide=true;gainFaith(side,sp.faith,u);
 }else if(sp.foe){
  const t=cursed(side,k,x,y);if(!t)return false;
  if(k=='bolt')S.falls.push({id:newId(),k,side,x:t.x,y:t.y,t:sp.fall,tg:t,dmg:boltDmg(P)});
  else if(k=='freeze'){chillUp(t,sp.time);daze(side,t,'stun',sp.time);S.fx.push({x:t.x,y:t.y,r:t.r+25,life:.5,side,line:sp.line,fill:sp.fill})}
  else{t[k]=sp.time;S.fx.push({x:t.x,y:t.y,r:t.r+25,life:.5,side,line:sp.line,fill:sp.fill})}
 }else if(k=='ascend'){
  if(!canAscend(side,x,y))return false;
  const list=gravesIn(x,y,sp.r),souls=soulList(x,y);S.graves=S.graves.filter(q=>!list.includes(q));
  for(const u of souls){scorch(u,sp.dmg,true);if(u.hp<=0&&u.side===side)u.suicide=true;S.fx.push({side,x:u.x,y:u.y,r:u.r+16,life:.6,line:sp.line,fill:sp.fill})} // 스스로 쓰러뜨린 아군은 상대의 처치로 세지 않음
  const n=list.length+souls.length;gainFaith(side,n*sp.faith,{x,y});
  let mend=0;for(let i=0;i<n;i++)mend+=sp.base*dice();healBase(side,mend); // 하나마다 따로 굴림
 }else if(sp.delay){
  if(k=='sanctum'){const list=gravesIn(x,y,sp.r);S.graves=S.graves.filter(q=>!list.includes(q))}
  S.falls.push({id:newId(),k,side,x,y,t:sp.delay});
 }else if(sp.ally){
  const list=blessed(side,k,x,y);if(!list.length)return false;
  if(k=='shield')list.forEach(u=>u.shield=(u.shield||0)+sp.amount); // 남은 방어막에 더해짐
  else{const time=k=='hold'?holdTime():sp.time;list.forEach(u=>u[k]=time);
   if(k=='hold')S.zones.push({side,x,y,r:sp.r,t:time})}
  if(sp.single)S.fx.push({x:list[0].x,y:list[0].y,r:list[0].r+25,life:.5,side,line:sp.line,fill:sp.fill}); // 받은 유닛
 }else if(sp.run){ // 들소 몰이: 길 가운데로 맞춰 출발
  const l=herdLane(x,y);if(l===null)return false;
  const s=project(l,{x,y}),q=point(l,s);S.falls.push({id:newId(),k,side,lane:l,s,x:q.x,y:q.y,t:sp.fall,hit:new Set()});
 }else if(sp.fall)S.falls.push({id:newId(),k,side,x,y,t:sp.fall});
 else{
  if(k=='landing'){const l=landLane(side,x,y);if(l===null)return false;
   for(let i=0;i<sp.count;i++)sortie(side,sp.unit,l,x+(i%2?12:-12),y+(i%2?12:-12))}
  else if(k=='chain'){if(!chainBolt(side,x,y))return false}
  else for(const u of S.units){if(u.side==side||u.hp<=0||!inside(u))continue;
   if(k=='dream')daze(side,u,'sleep',sp.time);else if(k=='net')u.net=sp.time;else if(k=='dust')u.dust=sp.time;else if(k=='blizzard'){scorch(u,sp.dmg,true);chillUp(u)}else{u.energy=u.aura=0;u.silence=sp.time}}
 }
 S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW*(S.pvp?1:speed||1),side,line:sp.line,fill:sp.fill}); // 모든 주문은 쓴 자리에 범위를 잠깐 보여 줌
 if(sp.toll){P.base.hp-=sp.toll;note(P.base,'-'+sp.toll,'#ff6b6b')} // 저주: 내 본부의 체력을 소모
 if(sp.bless)blessUsed(side);
 for(const u of runes)if(S.units.includes(u)){u.runed=true;note(u,'충전!','#c9b0ff')} // 룬 골렘
 if(loan)P.loan=null;else if(sp.mana){P.mana-=cost;P.last=sp.el;P.heat=heat}else P.spells[k][i]=sp.cd;
 if(!P.used.includes(k))P.used.push(k);
 attuneAll(side);return true;
}
// 남아 있는 주문: 떨어지는 화염구와 방진 범위
function spellStep(dt){
 for(const f of S.falls){
  // 화염구: 떨어지기 전에 시야가 사라지면 취소. 쓴 마나는 돌려받지 않음
  if(SPELLS[f.k].sight&&!seenBy(eyes(f.side),f)){f.t=0;S.fx.push({side:f.side,x:f.x,y:f.y,text:'취소됨',col:'#aab4c3',life:1});tell(f.side,'시야가 사라져 '+SPELLS[f.k].name+' 발동이 취소되었습니다.');continue}
  // 마나탄: 대상을 따라가고, 대상이 먼저 죽으면 사라짐
  if(f.tg){if(f.tg.hp<=0){f.t=0;continue}f.x=f.tg.x;f.y=f.tg.y;f.t-=dt;if(f.t<=0){scorch(f.tg,f.dmg,true);S.fx.push({x:f.x,y:f.y,r:f.tg.r+10,life:.3,side:f.side,line:SPELLS[f.k].line,fill:SPELLS[f.k].fill})}continue}
  f.t-=dt;if(SPELLS[f.k].run)herdStep(f,dt);else if(f.t<=0)(f.k=='push'?warp:SPELLS[f.k].delay?ripen:burst)(f)}
 S.falls=S.falls.filter(f=>f.t>0);
 S.zones.forEach(z=>z.t-=dt);S.zones=S.zones.filter(z=>z.t>0);S.nulls.forEach(z=>z.t-=dt);S.nulls=S.nulls.filter(z=>z.t>0);
}
// 들소 떼: 길을 따라 달리며 부딪힌 지상의 적 유닛을 한 번씩만 침
function herdStep(f,dt){
 const sp=SPELLS[f.k];f.s+=(f.side?-1:1)*sp.run*dt;Object.assign(f,point(f.lane,f.s));
 for(const u of S.units)if(u.side!=f.side&&u.lane==f.lane&&u.hp>0&&!flying(u)&&!f.hit.has(u)&&dist(u,f)<sp.r+u.r){f.hit.add(u);scorch(u,sp.dmg,true);u.stun=Math.max(u.stun||0,sp.stun)}
}
// 화염구나 유성이 땅에 닿음
function burst({k,side,x,y}){
 const sp=SPELLS[k],e=1-side;
 [...S.units.filter(u=>u.side==e),...S.p[e].towers.filter(t=>t.lane!==null),...(sp.sparesBase?[]:[S.p[e].base]),...(S.dragon?[S.dragon]:[])]
  .forEach(t=>{if(dist(t,{x,y})<sp.r+t.r)scorch(t,(sp.raze&&(t.base||BUILDINGS[t.kind])?sp.raze:sp.dmg)*(sp.vsChill&&t.chill>0?sp.vsChill:1),true)});
 S.fx.push({boom:true,x,y,r:sp.r,life:.6,side});
}
// 1, 2라운드의 마지막 턴이 시작되고 20초가 지나면 위치 사수를 쓸 수 없음 (유닛이 계속 서 있어 라운드가 끝나지 않는 것을 막음)
const standOver=()=>locked()&&S.t<=0;
// 총동원령: 준비 시간에도 쓸 수 있고, 라운드가 바뀌어도 해제할 때까지 이어짐. 마지막 턴에는 더 출격하지 않으므로 해제만 가능
const canMuster=side=>{const P=S.p[side];return!S.over&&!S.waiting&&!!NATIONS[P.nation].tactics?.includes('muster')&&(P.muster||!locked())};
function muster(side){
 if(!canMuster(side))return false;
 const P=S.p[side],{unit,count}=TACTICS.muster;P.muster=!P.muster;
 if(P.muster)for(let i=0;i<count;i++)P.roster.push({id:newId(),kind:unit,lane:null,paid:0});
 else P.roster=P.roster.filter(u=>!UNITS[u.kind].levy); // 이미 출격한 왕실 보병은 전장에 남고, 본부는 이번 턴이 끝날 때까지 공격하지 못함
 return true;
}
// 왕실 보병이 출격한 턴에는 본부가 공격하지 못함. 1, 2라운드의 마지막 턴이 길어지면 20초 뒤 턴이 바뀐 것으로 보고 다시 공격함
const disarmed=side=>S.phase=='round'&&S.p[side].disarm&&S.t>0;
// 전술 사용. 쓰지 못했으면 false. S.orders: 위치 사수를 명령한 곳. 유닛의 u.stand.o가 자신을 멈춘 곳을 가리킴
function command(side,k,x,y){
 if(k=='muster')return muster(side);
 const list=NATIONS[S.p[side].nation]?.tactics,at={x,y};
 if(S.over||S.phase!='round'||!list||!list.includes(k))return false;
 const tc=TACTICS[k];
 if(k=='stand'){
  if(standOver()||S.orders.filter(o=>o.side==side).length>=tc.max||![0,1,2].some(l=>near(l,at).d<tc.r))return false;
  S.orders.push({side,x,y,r:tc.r});
 }else{
  // 멈춘 유닛이 1명이라도 범위 안에 있거나, 명령한 곳의 가운데가 범위 안이면 그곳의 명령이 끝남
  const done=S.orders.filter(o=>o.side==side&&(dist(o,at)<tc.r||S.units.some(u=>u.stand&&u.stand.o===o&&u.hp>0&&dist(u,at)<tc.r+u.r)));
  if(!done.length)return false;endStand(done);
 }
 S.fx.push({spell:true,x,y,r:tc.r,life:SPELL_SHOW*(S.pvp?1:speed||1),side,line:tc.line,fill:tc.fill});
 return true;
}
function endStand(done){S.orders=S.orders.filter(o=>!done.includes(o));for(const u of S.units)if(u.stand&&done.includes(u.stand.o))u.stand=null}
// 위치 사수 범위에 있거나 들어온 유닛에게 멈출 곳을 정해 줌. 근접 유닛은 길을 따라 조금 더 앞, 원거리 유닛은 그 자리. 범위 안에 아군 설치물이 있으면 모두 그 바로 뒤(여러 개면 가장 앞의 것). 이미 설치물을 지나간 유닛은 그 자리
function joinStand(u){
 if(u.stand)return;const o=S.orders.find(o=>o.side==u.side&&dist(o,u)<o.r+u.r);if(!o)return;
 const dir=u.side?-1:1,at=t=>project(u.lane,t);
 const walls=S.p[u.side].towers.filter(t=>t.dir&&t.lane===u.lane&&t.hp>0&&dist(t,o)<o.r+WALL_T);
 const wall=walls.filter(t=>along(t,u)*dir<0).sort((a,b)=>(at(b)-at(a))*dir)[0];
 const step=UNITS[u.kind].range<50&&!walls.length?Math.max(40,Math.min(len(u.lane)-40,at(u)+dir*TACTICS.stand.ahead)):null;
 u.stand={o,wall,s:wall?at(wall)-dir*(WALL_T+u.r+3):step}; // s가 null이면 다 온 것
}
// 설치물 뒤에 선 유닛(위치 사수, 수리 중인 공병)이 서로 밀려 설치물 앞으로 나가지 않게 함
function keepBehind(){
 for(const u of S.units){const w=u.stand&&u.stand.wall||u.fix;if(!w||w.hp<=0)continue;
  const dir=u.side?-1:1,over=along(w,u)*dir+WALL_T+u.r+1;if(over>0&&over<=2*(WALL_T+u.r)+2){u.x-=w.dir.x*over*dir;u.y-=w.dir.y*over*dir}}
}
// 멈춘 유닛이 다가가 싸울 적: 위치 사수 범위 안의 가장 가까운 적 유닛. 근접 유닛은 AGGRO 안의 적만, 원거리 유닛은 범위 안이면 거리와 관계없음. 앞을 막은 아군 설치물이 남아 있으면 그 안쪽으로 들어온 적만
function standFoe(u,foes){
 const{o,wall}=u.stand,dir=u.side?-1:1;let tg=null,best=UNITS[u.kind].range<50?AGGRO:1e9;
 for(const f of foes){if(!UNITS[f.kind]||f.hp<=0||dist(f,o)>=o.r+f.r||wall&&wall.hp>0&&along(wall,f)*dir>=0)continue;const d=gapTo(u,f);if(d<=best){best=d;tg=f}}
 return tg;
}
// 싸우고 있지 않은 유닛이 멈출 곳까지 걸어가거나 멈춰 있음. 범위 안의 적에게는 사거리가 닿을 때까지 다가가고, 적이 없어지면 있던 자리(t.back)로 돌아옴
function keepStand(u,foes,dt){
 const t=u.stand,spot=()=>{const p=point(u.lane,t.s);return{x:p.x+u.off.x,y:p.y+u.off.y}},foe=standFoe(u,foes);
 if(foe){t.back=t.back||(t.s===null?{x:u.x,y:u.y}:spot());t.s=null;t.away=true;walk(u,foe,dt);return}
 if(t.away){if(dist(u,t.back)<=12)t.away=false;else{walk(u,t.back,dt);return}} // t.back은 처음 자리를 계속 기억함(싸울 때마다 조금씩 밀리지 않게)
 if(t.s!==null){
  const s=project(u.lane,u),dir=u.side?-1:1,goal=spot();
  if((t.s-s)*dir<=3||dist(u,goal)<=5)t.s=null;else{walk(u,goal,dt);return}
 }
 u.halt=true;
}
// 방진 범위에 나중에 들어온 아군도 멈춤. 남은 시간이 같으므로 함께 풀림
function joinZones(u){for(const z of S.zones)if(z.side==u.side&&dist(u,z)<z.r+u.r)u.hold=Math.max(u.hold||0,z.t)}
// 20턴부터 매 턴 공격력 증가. 1, 2라운드의 마지막 턴이 길어지면 20초마다 턴이 바뀌는 것으로 계산 (서로 회복만 하며 끝나지 않는 것을 막음)
const power=()=>{const n=S.turn+(S.phase=='round'&&S.t<=0?1+Math.floor(-S.t/TURN):0);return n>=20?1+.1*(n-19):1};
