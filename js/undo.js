// 되돌리기: 사람이 한 구매와 판매를, 아직 게임에 영향을 주지 않았으면 마지막 것부터 하나씩 없던 일로 함 (AI는 쓰지 않음)
// S.p[side].undo: 되돌릴 수 있는 거래 [{id, buy, kind, gold, o(산 것이나 판 것. 주문은 null), …}]. 영향을 주는 순간 목록에서 빠짐
// 빠지는 때: 유닛과 놓여 있는 건물은 턴이 시작될 때(출격하거나 일함), 주문은 쓸 때, 라운드 중에 지은 건물은 '짓기'를 누를 때, 라운드 중에 판 건물은 그 자리가 위험해질 때, 모든 것은 라운드가 끝날 때
let undoId=0;
const tradeList=(P,o)=>UNITS[o.kind]?'roster':ITEMS[o.kind]?'items':'towers';
const holderOf=(P,i)=>P.roster.find(u=>(u.items||[]).includes(i))||P.towers.find(t=>t.perch===i); // 이 아이템을 가진, 배치한 유닛이나 매 홰를 단 건물
function logTrade(P,e){P.undo.push({id:++undoId,...e});if(P.undo.length>60)P.undo.shift()}
// 사람의 구매
function tradeBuy(side,k){
 if(!side&&typeof tutorCanBuy=='function'&&!tutorCanBuy(k))return false;
 const P=S.p[side],gold=P.gold,had=Object.keys(P.quests),paid=P.spellPaid[k],cast=SPELLS[k]&&SPELLS[k].uses&&!SPELLS[k].recharge&&S.phase=='round'?[P.casts[k]]:null;
 if(!recruit(side,k))return false;
 if(!side&&typeof tutorBought=='function')tutorBought(k);
 logTrade(P,{buy:true,kind:k,gold:gold-P.gold,o:SPELLS[k]?null:P[tradeList(P,{kind:k})].at(-1),had,paid,cast});return true;
}
// 라운드 중에 비운 자리가 위험한지. 팔았다가 되돌려서 공격이나 주문을 피하지 못하게, 한순간이라도 위험하면 되돌릴 수 없음
const unsafe=t=>t.flame>0||t.rot>0||S.units.some(u=>u.side!==t.side&&u.hp>0&&!(u.veil>0)&&dist(u,t)<BUILD.near)||[...S.falls,...S.shells,...S.hells].some(f=>f.side!==t.side&&dist(f,t)<150+(f.r||0));
// 사람의 판매
function tradeSell(side,o){
 const P=S.p[side],k=o.kind,spell=!!SPELLS[k],gold=P.gold,e={kind:k,o:spell?null:o,paid:P.spellPaid[k],gift:P.gift===k};
 if(!spell)Object.assign(e,{i:P[tradeList(P,o)].indexOf(o),was:{lane:o.lane,x:o.x,y:o.y,...(BUILDINGS[k]?{hp:o.hp}:{ride:o.ride||0})},ward:o.ward,wardHp:o.ward?.hp,gear:[...(o.items||[])],perch:o.perch||null,perchDown:!!o.perch?.down,riders:UNITS[k]?.cargo?ridersOf(P,o):[]});
 const live=!!BUILDINGS[k]&&o.lane!==null&&S.phase=='round',risky=!!BUILDINGS[k]?.outpost||live&&(o.pupils>0||unsafe(o)); // 안에 있던 종자나 장인은 이미 전장으로 나옴. 전진 토대 건물은 되돌리기 제외
 if(!sell(side,o))return false;
 if(!risky)logTrade(P,{...e,live,gold:P.gold-gold});return true;
}
// 더는 되돌릴 수 없게 된 거래인지: 산 것이 이미 없거나 짓기 시작했거나, 판 것을 다시 사서 더 가질 수 없음
function tradeDead(side,e){
 const P=S.p[side],{o,kind:k}=e;
 if(SPELLS[k])return e.buy?!P.spells[k].length:P.spells[k].length>0;
 if(!e.buy)return !!(UNITS[k]||BUILDINGS[k]||{}).limit&&soldOut(P,k);
 return ITEMS[k]?!P.items.includes(o)&&!holderOf(P,o):!P[tradeList(P,o)].includes(o)||!!BUILDINGS[k]&&S.phase=='round'&&o.lane!==null;
}
// 다음에 되돌릴 거래 (없으면 null)
function undoTop(side){const l=S.p[side].undo;while(l.length&&tradeDead(side,l.at(-1)))l.pop();return S.over||S.waiting?null:l.at(-1)||null}
// 지금은 되돌릴 수 없는 까닭, 되돌릴 수 있으면 ''
function undoNo(side,e){
 const P=S.p[side];if(e.buy)return'';
 if(P.gold<e.gold)return`판매를 되돌리려면 ${e.gold}골드가 필요합니다.`;
 return BUILDINGS[e.kind]&&e.was.lane!==null&&!towerAt(e.o,homeOf(e.o))?'그 자리에 다른 건물이 있어 되돌릴 수 없습니다.':'';
}
// 화면에 보여 줄 것. 참가자는 방장이 보낸 것을 씀
const undoView=side=>{const e=undoTop(side);return e?{id:e.id,kind:e.kind,buy:!!e.buy,gold:e.gold,no:undoNo(side,e)}:null};
// id: 버튼에 보이던 거래. 그사이 바뀌었으면 아무것도 하지 않음
function undoTrade(side,id){
 if(typeof tutorOff=='function'&&tutorOff('trade')&&!tutorStep()?.allowUndo){tell(side,'지금은 되돌릴 수 없어요.');return false}
 const P=S.p[side],e=undoTop(side);if(!e||e.id!==id)return false;
 const no=undoNo(side,e);if(no){tell(side,no);return false}
 P.undo.pop();P.gold+=e.buy?e.gold:-e.gold;(e.buy?unbuy:unsell)(side,P,e);
 tell(side,`${nameOf(e.kind,side)} ${e.buy?'구매':'판매'}를 되돌렸습니다: ${e.buy?'+':'-'}${e.gold}골드`);return true;
}
function backPaid(P,e){if(e.paid)P.spellPaid[e.kind]=e.paid;else delete P.spellPaid[e.kind]}
function unbuy(side,P,e){
 const{o,kind:k}=e;
 if(SPELLS[k]){const c=P.spells[k].pop();if(c>0)P.rest[k]=c;backPaid(P,e);if(e.cast){if(e.cast[0]===undefined)delete P.casts[k];else P.casts[k]=e.cast[0]}return}
 if(ITEMS[k]){const u=holderOf(P,o);if(u?.perch===o)dropPerch(side,u);else if(u)u.items=u.items.filter(i=>i!==o);P.items=P.items.filter(i=>i!==o);
  for(const id of Object.keys(P.quests))if(QUESTS[id].gear===k&&!e.had.includes(id)&&!P.quests[id].done&&!P.quests[id].got.some(n=>n>0)&&!P.roster.some(u=>(u.items||[]).some(i=>i.kind===k)))delete P.quests[id]; // 이것을 주어서 시작된 연구도 사라짐
  return}
 if(UNITS[k]){ungear(side,o);P.roster=P.roster.filter(u=>u!==o);if(UNITS[k].cargo)wagonSold(side,o)}
 else{dropPerch(side,o);P.towers=P.towers.filter(t=>t!==o&&(t!==o.ward||e.kept));if(e.ruin)P.ruins.push(e.ruin)} // 복구를 되돌리면 다시 부서진 채로 남음
 // 이것을 배치해서 저절로 나타난 퀘스트도 함께 사라짐. 필요한 것을 다른 것이 채우고 있으면 남음
 for(const id of Object.keys(P.quests)){const{needs}=QUESTS[id];if(needs&&!e.had.includes(id)&&!P.quests[id].done&&![...P.roster,...P.towers].some(t=>t.lane!==null&&needs.includes(t.kind)))delete P.quests[id]}
 // 성국 '수난의 시대': 서약하기 전에 건물을 되돌려 2채보다 적어지면 퀘스트도 사라짐. 서약한 뒤에는 남음
 if(P.oath===0&&P.oathOpen&&!P.quests.passion&&holyTowerCount(side)<PASSION.need)P.oathOpen=false;
}
function unsell(side,P,e){
 const{o,kind:k,was}=e;
 if(SPELLS[k]){P.spells[k].push(P.rest[k]||0);delete P.rest[k];backPaid(P,e);if(e.gift)P.gift=k;return}
 P[tradeList(P,o)].splice(e.i,0,o);if(ITEMS[k])return;
 Object.assign(o,was);
 if(BUILDINGS[k]){if(e.perch&&P.items.includes(e.perch)){P.items=P.items.filter(i=>i!==e.perch);o.perch=e.perch;e.perch.down=e.perchDown} // 달려 있던 매 홰도 그대로
  if(e.ward){e.ward.hp=e.wardHp;o.ward=e.ward;P.towers.push(e.ward)}else if(o.ghost)planClash(o,o)||!towerAt(o,o)?planTower(o):0;checkPlans(side);return}
 o.items=e.gear.filter(i=>P.items.includes(i));P.items=P.items.filter(i=>!o.items.includes(i)); // 그사이 다른 유닛에게 준 아이템은 그대로 둠
 if(o.lane!==null&&!o.ride){const l=o.lane;o.lane=null;if(laneNo(side,o,l))musterMid(side,o);else o.lane=l} // 그사이 그 길이 가득 찼으면 가운데 길이나 대기 칸으로
 for(const u of e.riders)if(o.lane!==null&&P.roster.includes(u)&&!u.ride&&!laneNo(side,u,o.lane))Object.assign(u,{ride:o.id,lane:o.lane,x:o.x,y:o.y});
 if(o.ride){const w=wagonOf(P,o);o.lane=null;if(w&&!laneNo(side,o,w.lane)&&ridersOf(P,w).length<=UNITS.wagon.cargo.most)Object.assign(o,{lane:w.lane,x:w.x,y:w.y});else{o.ride=0;o.lane=null;musterMid(side,o)}}
}
// 턴이 시작되기 직전: 주문, 주지 않은 아이템, 놓지 않은 건물의 거래만 남음. 가진 골드를 세는 퀘스트가 있으면 판매는 모두 빠짐
function undoTurn(side){
 const P=S.p[side],save=Object.keys(P.quests).some(id=>!P.quests[id].done&&QUESTS[id].goals.some(g=>g.type=='save'));
 P.undo=P.undo.filter(e=>(e.buy||!save)&&!UNITS[e.kind]&&(SPELLS[e.kind]||(e.buy?ITEMS[e.kind]?P.items.includes(e.o):e.o.lane===null:ITEMS[e.kind]||e.was.lane===null)));
 if((S.turn-1)%SPELL_REFILL==0)for(const e of P.undo)e.cast=null; // 주문의 횟수가 회복됨
}
const undoStep=()=>{for(const P of S.p)if(P.undo.some(e=>e.live))P.undo=P.undo.filter(e=>!e.live||!unsafe(e.o))};
const undoDrop=(P,k)=>{P.undo=P.undo.filter(e=>e.kind!==k)}; // 주문을 쓰거나 무료로 받음
