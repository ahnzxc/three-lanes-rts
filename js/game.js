let S,speed=1,paused=false,sel=null,drag=null,aim=false,pan=null;
// 실제 1초에 흐르는 게임 시간. 라운드의 기본 속도(TEMPO)에 고른 배속을 곱하고, PvP에는 배속이 없음. 실제 시간으로 보여 줄 이펙트의 시간에도 곱함
const flowRate=()=>(S.phase=='round'?TEMPO:1)*(S.pvp?1:speed||1);
const LOAN=99; // 1회용 주문을 가리키는 순서. 산 주문의 순서(0부터)와 겹치지 않는 숫자
// 유닛, 건물, 무덤 등의 번호. PvP에서 두 화면이 같은 것을 가리킬 때 씀 (참가자 화면에서 임시로 만든 것은 0)
let uid=0;const newId=()=>isGuest()?0:++uid;
// 처음 상태로 돌리고 시작 화면을 엶
function reset(){
 leaveNet();chatClear();questSide=0;heard.clear();struck.clear(); // 효과음을 낸 이펙트의 번호
 // stacks: 시골 용사의 스택 (게임 내내 유지). spells: 주문 종류별로, 가진 주문마다 남은 재사용 대기 시간(초. 0이면 사용 가능). casts: 이번 라운드에 주문 종류별로 쓴 횟수(라운드 중에 사서 줄어든 횟수도 포함)
 // rank: 시골 용사의 진화 단계 (0 시골 용사, 1 깨어난 용사, 2 궁극의 용사)
 // muster: 총동원령이 켜져 있는지. disarm: 이번 턴에 왕실 보병이 출격해 본부가 공격하지 못하는지
 // genesis: 만물 창조로 본부의 체력이 회복될 때까지 남은 시간 (0이면 기다리지 않음)
 // fell: 이번 턴에 후퇴 명령을 썼는지
 // gates: 차원문을 열어 둔 길의 번호. 다음 턴 시작에 쓰고 비움
 // used: 이번 라운드에 쓴 주문의 종류. loan: 이단심문관이 훔친 1회용 주문의 종류 (없으면 null)
 // surge: 1회용 주문 '마력 폭주'를 가지고 있는지 (loan과 따로이고 쓸 때까지 남음). free: 마력 폭주의 효과 {n: 마나가 들지 않는 남은 주문 수, used: 이미 적용받은 주문}. 없으면 null
 // log: 최근에 쓴 주문 {id, k:종류, left:남은 횟수(횟수 제한이 없거나 1회용이면 null)}. 상대에게 알리는 데 씀 (ui.js의 castUi)
 // tried: 이 게임에서 한 번이라도 쓴 주문의 종류(1회용은 제외). spellMax종류까지
 // rest: 재사용 대기 중에 판 주문의 남은 시간. 다시 사면 이어짐 (팔았다 사서 대기를 없애지 못하게)
 // spellPaid: 원래 가격과 다르게 산 주문의 산 가격. 팔면 이 가격을 돌려받음. 라운드 중에 비싸게 산 것은 한 번 쓰면 지워져 원래 가격이 되고, 할인받아 산 것은 계속 남음(싸게 사서 비싸게 팔지 못하게)
 // modgate: '마개조된 차원문'을 가지고 있는지 (쓸 때까지 남음). modLane: 그것으로 문을 연 길. capped: 써서 마나 최대치가 영구히 줄었는지. fine: '아무튼 비살상임'을 어겨 과부하가 높아진 남은 시간
 // studied: 연구를 고른 적이 있는지 (무료 주문은 한 게임에 한 번). gift: 연구로 무료로 받아 아직 가지고 있는 주문. 팔아도 0골드
 // items: 대기 칸에 있는 장인 아이템. 유닛에게 준 것은 그 유닛의 items에 들어감 (craft.js)
 // spied: 이번 라운드에 척후병이 찾은 적 건물 (fog.js)
 // grown: 본부가 이번 게임에서 얻은 체력. 공성탑의 체력에 더해짐 (siege.js)
 // grace: 이번 게임에서 얻은 신앙심의 합 (써도 줄지 않음). verdict: '심판'을 쓴 뒤 얻은 신앙심
 // nation: 고른 세력 (고르기 전에는 null). mana: 학회가 주문에 쓰는 진영의 마나 (유닛의 에너지 u.energy와는 별개). last: 마지막으로 쓴 주문의 속성 (과부하 판정용, 라운드가 끝나면 지워짐)
 const side=(n)=>({undo:[],ruins:[],nation:null,gold:GOLD[0],spent:0,dreamt:false,alchGold:0,edict:null,edictNext:null,edictRound:0,roster:[],towers:[],stacks:0,rank:0,mana:0,last:null,prior:null,heat:0,quests:{},faith:0,crimson:0,path:null,vows:[],reroll:0,grace:0,verdict:0,offerMax:0,bahaBack:0,boons:{},oath:0,oathOpen:false,oathOrders:{},martyrG:0,smiteT:0,smiteUsed:0,usedConvert:false,eggHatched:false,jester:false,muster:false,disarm:false,fell:false,wall:0,owed:0,went:false,genesis:0,gates:[],used:[],loan:null,surge:false,modgate:false,modLane:null,capped:false,fine:0,sun:0,free:null,log:[],came:[],met:[],tried:[],casts:{},rest:{},spellPaid:{},studied:false,gift:null,items:[],hoard:null,rewards:[],troveWait:0,spied:[],lock:{on:false,t:0},grown:0,eye:0,blood:0,fallen:[],bag:[],horn:0,bonds:[],ink:false,braceNext:false,spells:Object.fromEntries(Object.keys(SPELLS).map(k=>[k,[]])),base:{side:n,hp:1500,max:1500,r:50,x:n?HI:LO,y:n?LO:HI,cd:0,base:true}});
 // waiting: 세력을 고르는 중. graves: 성국 유닛이 죽은 자리의 무덤
 // pvp: 다른 플레이어와 대전 중. ready: PvP에서 준비 완료를 누른 진영. lose: 본부가 파괴된 진영
 // posts: 거점(POSTS)마다 차지한 진영(owner)과 각 진영이 알고 있는 주인(known). 없으면 null. paid: 마지막으로 골드를 받은 진영, run: 그 진영이 이어서 받은 횟수, looted: 진영마다 마지막으로 탈환 보상을 받은 턴
 S={posts:POSTS.map(()=>({owner:null,known:[null,null],paid:null,run:0,looted:[0,0]})),market:newMarket(),turret:newTurret(),pvp:false,ready:[false,false],lose:[false,false],winWhy:null,waiting:true,graves:[],p:[side(0),side(1)],phase:'prep',round:1,turn:0,t:PREP,now:0,units:[],fx:[],orders:[],falls:[],drops:[],hurls:[],stones:[],shells:[],tides:[],rains:[],rifts:[],spits:[],sanctums:[],gardens:[],sights:[],hells:[],chips:[],bushes:[],nulls:[],sings:[],pits:[],wrecks:[],horrors:[],images:[],truces:[0,0,0],wastes:[null,null,null],lit:[[],[]],litWait:0,over:false,scout:[false,false],dragon:null,chest:null,dens:newDens(),eggs:[],nest:null,flights:[],mind:newMind()};
 sel=drag=null;aim=false;$('#over').style.display='none';say('');ui();showMenu('mode');
}
// 양쪽 세력이 정해지면 준비 시간이 시작됨
function begin(mine,foe,pvp,adv=false,learn=null){
 if(!S.waiting)return;
 S.learn=learn;S.p[0].nation=mine;S.p[1].nation=foe;S.p.forEach(P=>P.mana=NATIONS[P.nation].mana?.start||0);S.pvp=pvp;S.advAi=!pvp&&!!adv;S.waiting=false;
 paused=false;$('#pause').textContent='일시정지';document.body.classList.toggle('pvp',pvp); // PvP에서는 배속과 일시정지를 숨김
 if(typeof balLogReset==='function')balLogReset();
 $('#nation').style.display='none';$('#chat').hidden=!pvp;buildShop();buildTactics();vowPrep(0);vowPrep(1);if(!pvp)(S.advAi?aiAdvShop:aiShop)();
 if(typeof syncAiDbgUi==='function')syncAiDbgUi();
 say((S.advAi?'[상급 AI] ':'')+'상대는 '+NATIONS[S.p[1].nation].name+'입니다. 아래에서 유닛을 사고, 끌어서 옮기세요. 1라운드에는 아랫길을 쓸 수 없습니다.');ui();
}
const say=t=>$('#msg').textContent=t;
// 그 진영의 사람에게 보여 줄 안내
const tell=(side,t)=>{if(!side)say(t);else if(NET.role=='host')netSend({t:'say',m:t})};
function gameOver(text){if(S.learn){tutorOver(text);return}S.over=true;$('#result').textContent=text;$('#over').style.display='grid';if(typeof balLogFinish==='function')balLogFinish()}
// PvP: 두 사람이 모두 준비를 마치면 바로 시작
function setReady(side,v){if(S.phase!='prep'||S.over)return;S.ready[side]=v;if(S.ready[0]&&S.ready[1])startRound()}

const tierIn=(n,k)=>NATIONS[n].tiers.findIndex(t=>t.includes(k))+1; // 그 세력에 없으면 0
// '냉기 통달'을 완료했는지와, 그 뒤 바뀌는 주문의 정보(SPELLS의 master. 바뀌지 않으면 null)
const iced=side=>!!S.p[side]?.quests.frostmaster?.done;
const masterOf=(side,k)=>iced(side)&&SPELLS[k]?.master||null;
const tierOf=(k,side)=>masterOf(side,k)?.tier||Object.keys(NATIONS).map(n=>tierIn(n,k)).find(t=>t);
const tierOpen=(k,side)=>S.round>=tierOf(k,side);
const tiersOf=side=>{const T=NATIONS[S.p[side].nation].tiers,all=T.flat();return T.map((l,i)=>all.filter(k=>tierOf(k,side)===i+1&&!UNITS[k]?.sacred))}; // 상점에 보일 티어별 목록
// 이 종류의 주문을 쓸 수 있는지: 이미 써 본 것이거나, 아직 spellMax종류를 다 쓰지 않았을 때
const spellMax=P=>Math.max(P.quests.condense?.done?CONDENSE.spells:SPELL_MAX,P.quests.nonlethal?.done?PEACE.spells:0); // '마나 압축'이나 '아무튼 비살상임'을 완료하면 늘어남
// 이번 라운드에 더 쓸 수 있는 횟수. 횟수 제한이 없는 주문(학회)은 Infinity. 팔았다 다시 사도 이어짐
const spellUses=(P,k)=>{const n=SPELLS[k].uses||0;return n?n+(k=='net'&&P?.quests.skywatch?.done?QUESTS.skywatch.netBonus:0):0};
const spellLeft=(P,k)=>{const n=spellUses(P,k);return n?Math.max(0,n-(P.casts[k]||0)):Infinity};
// 지금 사면 이번 라운드에 쓸 수 있는 횟수. 라운드 중에는 남은 턴(지금 턴 포함)의 비율만큼만(올림). 3라운드는 횟수가 회복되는 SPELL_REFILL턴을 한 묶음으로 봄. 팔았다 다시 사도 이미 줄어든 횟수보다 늘어나지 않음
const usesIfBought=(P,k)=>{const n=spellUses(P,k);return!n?Infinity:S.phase!='round'||SPELLS[k].recharge?spellLeft(P,k):Math.min(spellLeft(P,k),Math.ceil(n*(SPELL_REFILL-(S.turn-1)%SPELL_REFILL)/SPELL_REFILL))};
// 라운드가 끝나거나 SPELL_REFILL턴이 지나 횟수가 회복될 때 남는 것: 신앙심으로 재충전하는 심판
const keepCasts=P=>Object.fromEntries(Object.entries(P.casts).filter(([k])=>SPELLS[k].recharge));
const canTry=(P,k)=>P.tried.includes(k)||P.tried.length<spellMax(P);
// 살 수 있는 수가 정해진 것을 이미 다 샀는지. 주문은 종류마다 1개이고, spellMax종류를 쓴 뒤에는 써 본 것만 살 수 있음
const spellCount=P=>Object.values(P.spells).reduce((n,l)=>n+l.length,0);
// 전설 유닛: 한 진영이 1기만 가질 수 있는 유닛 (UNITS의 limit이 1)
const isLegend=k=>UNITS[k]?.limit===1,LEGEND_TEXT='전설 유닛은 1기만 가질 수 있음';
// 전설 유닛의 내성이 있는지: 시골 용사는 깨어난 용사부터. 이미 배치한 유닛의 종류와 진영으로 판정
const lofty=(k,side)=>isLegend(k)&&(!UNITS[k].stack||S.p[side].rank>0);
// 방해 효과 key가 유닛 u에게 남는 시간의 배수. 전설 유닛(수송 마차 제외)은 HOLDS만 줄고, 궁극의 용사처럼 tough가 있으면 더 짧은 쪽만. 침묵 중에도 적용됨
const HOLDS=['stun','sleep','root','net','hush'],HAMPED=[...HOLDS,'silence','chill','wither','dread','cowed'];
const hampOf=(u,key)=>HAMPED.includes(key)?Math.min(tough(u),HOLDS.includes(key)&&lofty(u.kind,u.side)&&!UNITS[u.kind].cargo?LEGEND.hold:1):1;
// 전설 유닛이 처음 전장에 나올 때와 배치에서 빠졌을 때를 안개와 관계없이 알림 (ui.js의 legendUi). P.came: 최근의 알림 {id, k, out:빠진 것인지}, P.met: 나왔다고 알린 것(게임 내내 유지)
// 성룡 바하무트는 전용 연출(bahamutRise)이 알림
const legendNews=(P,k,out)=>{P.came=[...P.came.slice(-5),{id:(P.came.at(-1)?.id||0)+1,k,out:out?1:0}]};
function herald(side,k){const P=S.p[side];if(!isLegend(k)||UNITS[k].sacred||P.met.includes(k))return;P.met.push(k);legendNews(P,k)}
// 턴이 시작될 때: 알린 전설 유닛이 팔렸거나 대기 칸에 있으면 빠졌다고 알림. 그 뒤 다시 나오면 처음처럼 알림. 배치하지 않는 꿈꾸는 별은 가지고만 있으면 됨
function legendGone(side){
 const P=S.p[side];P.met=P.met.filter(k=>{const on=P.roster.some(r=>r.kind===k&&(r.lane!==null||UNITS[k].wake));if(!on)legendNews(P,k,true);return on});
}
const soldOut=(P,k)=>{if(SPELLS[k])return P.spells[k].length>0||!canTry(P,k);if(k=='holyegg'&&P.eggHatched)return true;const n=(UNITS[k]||BUILDINGS[k]||{}).limit;return!!n&&(UNITS[k]?P.roster:P.towers.filter(o=>!o.converted)).filter(o=>o.kind==k).length>=n};
// 1, 2라운드의 마지막 턴: 더 출격하지 않으므로 유닛을 사거나 옮길 수 없음
const locked=()=>S.phase=='round'&&S.round<3&&S.turn>=10;
// 지금 사는 가격. 라운드 중에는 모두 더 비쌈
const costOf=(side,k)=>k==FLOCK.gift&&S.p[side]?.quests.walpurgis?.done?FLOCK.price:COST[k]; // 기본 가격. '발푸르기스의 밤'을 완료하면 빗자루가 싸짐
const priceOf=(side,k)=>{const unit=!!UNITS[k],n=costOf(side,k)*(unit?BOON.price**boon(side,'temperance'):peaceCalm(S.p[side],k)?PEACE.sale:1);return Math.round(S.phase=='round'?n*RUSH_PRICE/100:n)}; // 절제의 맹세로 유닛 할인, '아무튼 비살상임'으로 비전투 주문 할인
// 유닛은 마지막 턴부터 살 수 없음. 구조물과 주문은 마지막 턴에도 쓸모가 있으므로 언제나 가능
// 빗자루처럼 상점에서 사는 아이템은 유닛처럼 다룸
const canBuy=(side,k)=>{const P=S.p[side];return(S.phase=='prep'||!!SPELLS[k]||!!BUILDINGS[k]||(!!UNITS[k]||!!ITEMS[k])&&!locked())&&!S.over&&!S.waiting&&!UNITS[k]?.sacred&&tierIn(P.nation,k)>0&&tierOpen(k,side)&&unlocked(side,k)&&!spellShut(side,k)&&!soldOut(P,k)&&P.gold>=priceOf(side,k)};
function buy(side,k){
 if(!canBuy(side,k))return false;
 const P=S.p[side],price=priceOf(side,k);
 P.gold-=price;
 if(UNITS[k])P.roster.push({id:newId(),kind:k,lane:null,paid:Math.min(COST[k],price)}); // paid: 되팔 때의 가격 (할인받은 유닛을 비싸게 팔지 못하게)
 else if(ITEMS[k])P.items.push({id:newId(),kind:k,lane:null}); // 공중부양 빗자루
 else if(SPELLS[k]){if(SPELLS[k].uses&&S.phase=='round')P.casts[k]=spellUses(P,k)-usesIfBought(P,k);P.spells[k].push(P.rest[k]||0);delete P.rest[k];if(price!==COST[k])P.spellPaid[k]=price}
 else P.towers.push({...newBuilding(k,side),...(price>COST[k]?{paid:price}:{})}); // paid: 라운드 중에 비싸게 산 가격. 놓기 전에 팔면 돌려받음
 return true;
}
// 사람이 살 때: 유닛은 바로 가운데 길에 배치됨 (AI는 buy를 부르고 스스로 배치함). 전장에 살아 있어 배치할 수 없는 유닛은 대기 칸에 남음
function recruit(side,k){if(!buy(side,k))return false;if(UNITS[k])musterMid(side,S.p[side].roster.at(-1));else if(BUILDINGS[k])planTower(S.p[side].towers.at(-1));return true}
// 판매 가격: 유닛은 원래 가격(할인받았으면 산 가격), 건물은 원래 가격(복구한 건물은 복구한 가격 o.remade, 강화한 세관은 강화 가격도 더함)에 남은 체력 비율을 곱함, 주문은 원래 가격(라운드 중에 비싸게 사서 아직 쓰지 않았으면 산 가격)
const sellPrice=(o,side=0)=>SPELLS[o.kind]?S.p[side].gift===o.kind?0:S.p[side].spellPaid[o.kind]||COST[o.kind]:UNITS[o.kind]?o.paid??COST[o.kind]:ITEMS[o.kind]?o.free?0:costOf(side,o.kind)||ITEMS[o.kind].sell||0:o.build===2?COST[o.kind]:o.paid&&o.lane===null?o.paid:Math.floor(((o.remade||COST[o.kind])+(o.envoy?BUILDINGS[o.kind].up.cost:0))*Math.max(0,o.hp)/o.max);
// 언제든 팔 수 있지만, 라운드 중에 놓여 있는 건물과 설치물은 싸우지 않을 때만. 주문은 종류마다 1개뿐이라 o는 {kind}만 있으면 됨. 이미 출격한 유닛은 전장에 그대로 남음. 결계석을 팔면 결계도 사라짐(되팔아서 결계만 공짜로 남기지 못하게)
// 팔 수 없는 유닛이면 그 까닭, 아니면 ''. 팔아도 잃는 출격이 없어 골드만 공짜로 돌려받는 두 경우를 막음
// inFight: 라운드 중에 싸우고 있는 건물. 공격받은 지 BUILD.calm초가 지나지 않았거나(결계석은 결계도), 쏠 수 있는 적이 사거리 안에 있거나, 수호상이 깨어나 있음
const inFight=t=>t.cast>0||t.struck>0||t.ward?.struck>0||!!t.home||!!t.pour||!!(t.wind>0)||!!(gunOf(t)?.atk)&&built(t)&&S.units.some(u=>u.side!==t.side&&u.hp>0&&u.lane===t.lane&&!(u.veil>0)&&gunHits(t,u)&&dist(homeOf(t),u)<rangeOf(t))||!!BUILDINGS[t.kind]?.mortar&&built(t)&&mortarHits(t).length>0||!!BUILDINGS[t.kind]?.rocket&&built(t)&&rocketHits(t).length>0;
const noSell=(side,o)=>o.debt?debtNo():BUILDINGS[o.kind]?o.iso>0?'시간 격리에 걸린 건물은 팔 수 없습니다.':o.converted?'개종된 건물은 팔 수 없습니다.':o.convert?'개종 기도 중인 건물은 팔 수 없습니다.':o.march?'걷는 요새는 팔 수 없습니다.':o.demolish>0?'폭파 대기 중인 건물은 팔 수 없습니다.':S.phase=='round'&&o.lane!==null&&inFight(o)?'싸우는 중인 건물은 팔 수 없습니다. 주변의 적이 없어지고 '+secs(BUILD.calm)+'가 지나면 팔 수 있습니다.':'':SPELLS[o.kind]?o.kind=='convert'&&S.p[side].usedConvert?'개종 주문은 한 번 쓴 뒤 팔 수 없습니다.':'':!UNITS[o.kind]?'':UNITS[o.kind].sacred?nameOf(o.kind)+'는 팔 수 없습니다.':soleOut(side,o.kind)?nameOf(o.kind)+'은 전장에 살아 있는 동안 팔 수 없습니다.':locked()&&o.lane!==null?'마지막 턴에는 배치한 유닛을 팔 수 없습니다. 다음 준비 시간에 팔 수 있습니다.':'';
function sell(side,o){
 if(typeof tutorOff=='function'&&tutorOff('trade')){tell(side,'이 연습에서는 판매할 수 없어요.');return false}
 const P=S.p[side],unit=!!UNITS[o.kind];
 if(ITEMS[o.kind]){if(S.over||S.waiting||!P.items.includes(o))return false;P.gold+=sellPrice(o,side);P.items=P.items.filter(i=>i!==o);return true} // 유닛에게 준 것은 팔 수 없음
 if(SPELLS[o.kind]){if(S.over||S.waiting||!P.spells[o.kind].length||noSell(side,o))return false;P.gold+=sellPrice(o,side);delete P.spellPaid[o.kind];if(P.gift===o.kind)P.gift=null;const c=P.spells[o.kind].pop();if(c>0)P.rest[o.kind]=c;return true}
 if(S.over||S.waiting||unit&&UNITS[o.kind].levy||!unit&&BUILDINGS[o.kind].summon||!(unit?P.roster:P.towers).includes(o)||noSell(side,o))return false;
 P.gold+=sellPrice(o);
 if(unit)ungear(side,o); // 아이템은 대기 칸으로 돌아옴
 if(unit){P.roster=P.roster.filter(u=>u!==o);if(UNITS[o.kind].cargo)wagonSold(side,o)}else {
  dropPerch(side,o); // 매 홰는 대기 칸으로 돌아옴
  P.towers=P.towers.filter(t=>t!==o&&t!==o.ward);
  if(S.phase=='round'){o.hp=0;if(o.ward)o.ward.hp=0;if(!isGuest())spillCrew([o])}} // 체력을 0으로 해 이 건물을 겨누던 것이 멈추게 함. 안에 있던 종자와 장인은 밖으로 나옴
 return true;
}
const starDone=side=>!!S.p[side]?.quests.stars?.done;
const venusAtk=b=>starDone(b.side)?BUILDINGS.icespire.star.atk:BUILDINGS.icespire.atk;
// '별 헤는 밤' 완료 시: 이미 있는 사랑의 금성 체력과 최대 체력 증가
function starBuff(side){
 const plus=BUILDINGS.icespire.star.hp;
 for(const t of S.p[side].towers)if(t.kind=='icespire'&&!t.plus){t.plus=true;t.max+=plus;if(!t.build)t.hp+=plus}
}
const newBuilding=(k,side)=>{const plus=k=='icespire'&&starDone(side)?BUILDINGS.icespire.star.hp:0,hp=(BUILDINGS[k].hp+plus)*(BUILDINGS[k].wall||BUILDINGS[k].outpost?1:1+BOON.towerHp*boon(side,'offering'));return{id:newId(),kind:k,side,lane:null,hp,max:hp,r:22,cd:0,x:0,y:0,...(plus?{plus:true}:{}),...(BUILDINGS[k].pulse||BUILDINGS[k].shove?{charge:ENERGY.max}:{})}};
// 라운드 중에 놓은 건물과 설치물은 짓는 중(t.build)이라 체력이 낮고 작동하지 않음. 체력이 가득 차면 완성. 준비 시간에 놓은 것은 바로 완성
// built: 놓여 있고 완성된 것. 건물의 능력을 새로 만들면 이것으로 확인할 것. t.struck: 공격받은 뒤 남은 시간. 그동안 건설이 멈추고 팔 수 없음
const built=t=>t.lane!==null&&t.hp>0&&!t.build&&!(t.iso>0); // iso: 시간 격리에 걸려 멈춘 동안에는 작동하지 않음
function startBuild(t){t.build=1;t.struck=0;t.hp=t.max*BUILD.start;if(S.p[t.side]?.braceNext)applyBrace(t.side,t)}
function finishBuild(t){t.build=0;t.struck=0;t.brace=0;t.hp=t.max;if(BUILDINGS[t.kind].ward&&t.lane!==null)setWard(t)}
// 공격받지 않는 동안 BUILD.time(전진 토대는 OUTPOST.build.time)초에 걸쳐 체력이 오름. 공병 가속(t.boosted)이 있으면 진행 속도 +25%(건물당 1명). 장인의 수리는 여기에 더해짐. t.brace>0이면 공격받아도 멈추지 않음
function buildStep(towers,dt){
 for(const t of towers){const calm=!(t.struck>0)||t.brace>0;if(t.struck>0)t.struck-=dt;if(t.build!==1||t.hp<=0||t.iso>0)continue;
  const cfg=BUILDINGS[t.kind]?.outpost?OUTPOST.build:BUILD;
  if(calm)t.hp+=t.max*(1-cfg.start)/cfg.time*(t.boosted?1+UNITS.sapper.fix.boost:1)*dt;
  if(t.hp<t.max-1e-6)continue;
  finishBuild(t);note(t,'완성!','#8df09a');S.fx.push({side:t.side,x:t.x,y:t.y,r:t.r+16,life:.8,line:'#8df09a',fill:'#8df09a55'})}
}
// 결계석(t)의 결계: 이미 있으면 결계석을 따라 옮기고, 없으면 새로 만듦. t.wait는 다시 만들 때까지 남은 시간
function setWard(t){
 if(t.build)return; // 결계석이 완성되어야 결계가 생김
 if(!t.ward){if(t.wait>0)return;t.ward=newBuilding('barrier',t.side);S.p[t.side].towers.push(t.ward)}
 Object.assign(t.ward,{lane:t.lane},wardSpot(t.side,t.lane,t));
}
// 결계가 부서지면 다다음 턴 시작에 다시 만듦. 남은 시간은 라운드가 바뀌어도 이어짐
function wardStep(dt){
 for(const P of S.p)for(const t of P.towers.filter(t=>BUILDINGS[t.kind].ward&&built(t))){
  if(t.ward){if(t.ward.hp<=0){t.ward=null;t.wait=holdTime()}}
  else{t.wait-=dt;if(t.wait<=0)setWard(t)}
 }
}
function startRound(){
 const late=[0,1].map(side=>choosePath(side,'balance')); // 길을 고르지 않은 채로 라운드가 시작되면 균형
 settlePlans(0);settlePlans(1); // 흐릿하게만 보이던 건물을 놓음 (준비 시간이라 바로 완성됨)
 S.p.forEach(P=>P.ruins=[]); // 복구는 준비 시간에만
 S.phase='round';S.turn=0;S.now=0;sel=drag=null;S.graves=[];S.sanctums=[];S.ready=[false,false];S.scout=[false,false];
 S.p.forEach(P=>{[...P.towers,P.base].forEach(t=>t.rot=t.chill=t.flame=t.haste=t.fissure=0)}); // 지난 라운드에 붙은 불, 부패, 빙결, 가속은 사라짐
 let m='라운드 시작! 반투명 유닛을 끌면 다음 턴의 길을 바꾸거나 팔 수 있습니다. 라운드 중에도 유닛, 구조물, 주문을 살 수 있습니다('+(RUSH_PRICE-100)+'% 비쌈).';
 if(S.round==1)m+=' 윗길과 가운데 길의 거점은 마지막으로 통과한 유닛의 진영이 차지합니다. 이번 라운드에는 한 턴에 '+AEGIS.cap+'을 넘는 피해를 받은 본부를 방벽이 지킵니다.';
 denRound();if(S.round==2){spawnDragon();m='라운드 시작! 아랫길 한가운데에 용이 잠들어 있습니다. 양쪽 둥지의 비늘갉이가 모두 쓰러지면 깨어납니다. 비늘갉이가 남기는 용의 알을 본부로 가져오면 우리 편이 됩니다.'}
 for(const side of[0,1])tell(side,(late[side]?"맹세를 고르지 않아 '균형'으로 정해졌습니다. ":'')+m);startTurn();
}
// 붉은 늑대처럼 전장에 한 명만 있을 수 있는 유닛이 살아 있는지. 그동안에는 대기(배치, 출격)할 수 없음
const soleOut=(side,k)=>!!(UNITS[k]&&UNITS[k].sole)&&(S.units.some(u=>u.side===side&&u.kind==k&&u.hp>0&&!u.phantom&&!u.revived)||S.drops.some(f=>f.side===side&&f.kind===k)); // drops: 하늘에 떠 있는 꿈꾸는 별
// 주문의 재사용 대기 시간이 dt초 흐름
function spellRest(side,dt){
 const P=S.p[side];for(const k in P.spells)P.spells[k]=P.spells[k].map(c=>Math.max(0,c-dt));
 for(const k in P.rest)if((P.rest[k]-=dt)<=0)delete P.rest[k];
}
function startTurn(){
 const d0=S.p[0].base.hp<=0,d1=S.p[1].base.hp<=0;
 if(d0||d1){S.lose=[d0,d1];gameOver(d0&&d1?'무승부':d1?'승리!':'패배');return}
 if(S.turn>=1&&oathTurnEnd())return;
 sealTurn(); // 일곱 번째 봉인: 3라운드에서 턴을 버팀 (구원의 날의 승리가 먼저)
 S.turn++;undoTurn(0);undoTurn(1);perchTurn();S.t=TURN;if(S.nest!==null)S.nest--;denTurn();forestTurn();
 for(const P of S.p){P.martyrG=0;P.smiteUsed=0;if(P.edictNext){P.edict=P.edictNext;P.edictNext=null}}
 payWorkshops(S.p[0],false);payWorkshops(S.p[1],false); // 지난 턴에 꺼내기를 누른 공방 정산
 if(S.turn>0){smithyTurn(0);smithyTurn(1)} // 지난 턴 종료 시 대장간 확률 게이지 정산
 questTurn(0);questTurn(1);
 if(S.round>=3&&S.turn>1&&(S.turn-1)%SPELL_REFILL==0)for(const side of[0,1])if(broomGift(side))tell(side,`무료 '${nameOf(FLOCK.gift)}' 1개를 받았습니다.`);
 for(const side of[0,1]){const P=S.p[side];if(P.edict!='edictThrive')continue;const n=Math.min(thriveCap(side),Math.round(P.gold*EDICT.thrive.rate));if(n>0){P.gold+=n;note(P.base,'+'+n+'G (부흥 이자)','#f2c14e')}}
 if(S.turn>1&&!S.pvp)(S.advAi?aiAdvTurn:aiTurn)();
 for(const side of[0,1]){pickMercury(side);shiftTurn(side);guardTurn(side)} // 수성 흉내 → 천왕성 강화 → 목성 보호막 순서
 ossuaryTurn(); // 납골당: 양쪽 진영 동시 공정 배분 (출격 전)
 for(let side=0;side<2;side++){
  const P=S.p[side],before=S.units.length;P.disarm=P.fell=false;P.wall=0;P.alms=0;P.spent=0;P.dreamt=false;if(!P.loanKeep)P.loan=null; // 이단심문관이 훔친 주문은 loanKeep이라 라운드 끝까지 유지
  const works=P.towers.filter(built); // 짓는 중인 건물은 작동하지 않음
  // 성스러운 알: 완성되어 있으면 +1(외곽 +1.5). 15 도달 시 출격보다 먼저 부화해 바로 출격
  for(const t of [...works]){const e=BUILDINGS[t.kind].egg;if(!e||t.hp<=0)continue;
   t.brood=Math.round(((t.brood||0)+(remote(t)?e.out:1))*10)/10;
   if(t.brood>=e.need-1e-6){
    P.towers=P.towers.filter(o=>o!==t);P.eggHatched=true;
    const born={id:newId(),kind:e.hatch,lane:null,x:t.x,y:t.y,paid:0},full=laneNo(side,born,t.lane);if(!full)born.lane=t.lane;P.roster.push(born); // 그 길이 가득 찼으면 대기 칸으로
    if(!side||seenBy(eyes(0),t)){S.fx.push({beam:'genesis',side,x:t.x,y:t.y,life:1.1,full:1.1});playWide('miracle')}
    tell(side,'성스러운 알이 부화해 세라핌이 태어났습니다!'+(full?' 길에 자리가 없어 대기 칸에 있습니다.':''));
   }
  }
  const paid=!P.muster,tg=turnGold(); // 총동원령이 켜져 있으면 턴마다 받는 기본 골드가 없음 (거점과 건물의 골드는 그대로 받음)
  if(paid)P.gold+=tg;note(P.base,paid?'+'+tg+'G':'총동원: 기본 골드 없음',paid?'#f2c14e':'#ffb36b');
  POSTS.forEach((q,i)=>{const p=S.posts[i];if(postPays(side,i)){const n=postGold(side,i);p.run=postRun(side,i);p.paid=side;P.gold+=n;if(i===1&&typeof balLogMidCap==='function')balLogMidCap(side,p.run);S.fx.push({side,x:q.x,y:q.y,text:'+'+n+'G',col:'#f2c14e',life:1})}});
  spellRest(side,Infinity); // 기다리던 주문은 턴이 시작되면 모두 다시 쓸 수 있음
  if(S.turn>1&&P.troveWait>0)P.troveWait--; // 용의 보물 사용 시 다음 턴까지 사용 불가
  if((S.turn-1)%SPELL_REFILL==0){const left=keepCasts(P);if(Object.keys(P.casts).length>Object.keys(left).length)tell(side,'주문의 사용 횟수가 모두 회복되었습니다.');P.casts=left}
  const wasteOwn=t=>S.wastes?.[t.lane]?.side===side&&S.wastes[t.lane].t>0;
  for(const t of works)if(t.converted&&!CONVERT_KEEP.has(t.kind)){const n=convertGold(t);if(n>0&&!wasteOwn(t)){P.gold+=n;note(t,'+'+n+'G','#ffd54f')}}
  const live=works.filter(t=>!t.converted||CONVERT_KEEP.has(t.kind));
  for(const t of live){const n=yieldOf(t,BUILDINGS[t.kind].income||0);if(n&&!wasteOwn(t)){P.gold+=n;note(t,'+'+n+'G','#f2c14e');if(typeof tutorEarn=='function')tutorEarn(side,t,n)}}
  for(const t of live){const r=BUILDINGS[t.kind].interest;if(r&&!wasteOwn(t)){const rate=remote(t)?r*OUTSKIRT.k:r,n=Math.round(P.gold*rate);if(n>0){P.gold+=n;note(t,'+'+n+'G (이자)','#f2c14e')}}}
  for(const t of live){const c=BUILDINGS[t.kind].customs;if(!c||t.envoy||wasteOwn(t))continue;const reward=Math.max(1,Math.round(dist(t,P.base)/100*c.per));S.units.push({id:newId(),side,kind:'cart',lane:t.lane,x:t.x,y:t.y,off:{x:0,y:0},hp:c.hp,max:c.hp,r:UNITS.cart.r,cd:0,reward,loot:c.loot,speed:c.speed});note(t,`수레 출발 (${reward}G)`,'#f2c14e')}
  for(const t of live){const q=t.envoy&&BUILDINGS[t.kind].up?.tribute;if(!q||wasteOwn(t))continue;S.units.push({id:newId(),side,kind:'tribute',lane:t.lane,x:t.x,y:t.y,off:{x:0,y:0},hp:q.hp,max:q.hp,r:UNITS.tribute.r,cd:0,per:q.per,loot:q.loot,speed:q.speed,peak:dist(t,P.base),back:false});note(t,'징발 수레 출발','#ffe08a')}
  for(const t of live){const b=BUILDINGS[t.kind].bank;if(!b)continue;t.stock=(t.stock||0)+(remote(t)?OUTSKIRT.k:1);if(t.stock>=b.n){t.stock-=b.n;P.gold+=b.gold;note(t,'+'+b.gold+'G','#f2c14e')}}
  for(const t of live){const v=BUILDINGS[t.kind].vault;if(!v)continue;const prev=t.stock||0,next=Math.min(v.max,prev+(remote(t)?OUTSKIRT.k:1)),add=Math.max(0,next-prev);t.stock=next;if(add>0)questWStock(side,add)} // 연금술 공방 중첩
  wardWorkshops(side); // '연금 보장' 보호막
  for(const t of live)if(doomOf(t))callStone(t);
  for(const t of live){const n=yieldOf(t,BUILDINGS[t.kind].baseHp||0);if(n){P.base.max+=n;P.base.hp+=n;grow(side,n);note(t,'본부 +'+n,'#8df09a')}}
  chapelTurn(side);questBase(side);stoneRest(side);rebuildTurn(side);
  for(const t of live){const n=yieldOf(t,BUILDINGS[t.kind].faith||0);if(n)gainFaith(side,t.converted?n:yieldOf(t,BUILDINGS[t.kind].faith+BOON.faith*boon(side,'offering')),t)}
  gainPool(side,turnMana(side));
  for(const t of live){const m=BUILDINGS[t.kind].mana;if(!m)continue;const got=gainPool(side,Math.round(yieldOf(t,m[0]+rand(m[1]-m[0]+1))*(typeof leadEnergyMul=='function'?leadEnergyMul(t):1)));if(got){note(t,'마나 +'+got,'#8fc8ff');questWell(side,got)}}
  const gates=openGates(side);bahamutReady(side);legendGone(side);
  for(const r of P.roster){
   if(payDebt(r))continue; // 시간을 달리는 학생: 지난 턴에 미리 나왔으면 이번 턴은 쉼
   if(r.lane===null||soleOut(side,r.kind)||!goesOut(P,r)||bahamutAway(side,r.kind))continue;
   const trio=UNITS[r.kind].trio?newId():0; // 헤카테: 이번 출격에 함께 나온 몸의 묶음 번호
   for(const o of trio?trioSpots(side,r):[r]){
   const at=gates[o.lane]?gateSpot(side,o,gates[o.lane]):o,first=S.units.length;for(const q of packSpots(r.kind,at.x,at.y))sortie(side,r.kind,o.lane,q.x,q.y,r.items);if(trio)S.units.at(-1).trio=trio;if(UNITS[r.kind].borrow)S.units.at(-1).src=r.id;if(UNITS[r.kind].carry)S.units.at(-1).carry=pickPlanet(side,r.planet);if(UNITS[r.kind].cargo)loadUp(P,r,S.units.at(-1));if(r.kind=='bahamut')bahamutRise(S.units.at(-1));herald(side,r.kind);if(UNITS[r.kind].levy)P.disarm=true;
   // 국왕: 첫 턴에는 혼자, 이후 턴마다 호위 보병이 1명씩 늘어남
   const guard=UNITS[r.kind].escort;
   if(guard)for(let i=1;i<S.turn;i++)sortie(side,guard,o.lane,at.x+Math.random()*50-25,at.y+Math.random()*50-25);
   if(gates[o.lane]){const out=S.units.slice(first);if(gates.mod===o.lane)out.forEach(u=>{sparkUp(u,PEACE.shield,PEACE.time);u.swift=PEACE.time;note(u,'기습!',SPELLS.modgate.line)});out.forEach(mirage)} // 마개조된 차원문으로 나온 유닛만 방어막과 이동 속도를 얻음
   }
  }
  // 기사 학교: 지난 턴까지 들어온 종자가 기사가 되어 나옴
  for(const t of P.towers)if(t.pupils>0&&t.lane!==null&&!(t.iso>0)&&BUILDINGS[t.kind].drill){
   for(let i=0;i<t.pupils;i++)sortie(side,BUILDINGS[t.kind].drill.to,t.lane,t.x+rand(31)-15,t.y+rand(31)-15);
   note(t,'기사 '+t.pupils+'기 출격!','#ffe08a');t.pupils=0}
  // 목자의 탑: 탑과 가까운 길로 성전사의 영혼을 내보냄 (외곽이면 1.5씩 쌓여 1기·2기 번갈아 출격)
  for(const t of live){const k=BUILDINGS[t.kind].flock;if(!k||t.hp<=0)continue;
   t.stock=(t.stock||0)+(remote(t)?OUTSKIRT.k:1);const n=Math.floor(t.stock+1e-6);t.stock=Math.round((t.stock-n)*100)/100;
   const q=onLane(t.lane,t);
   for(let i=0;i<n;i++){const off=n>1?(i-(n-1)/2)*22:0;sortie(side,k,t.lane,q.x-q.dir.y*off,q.y+q.dir.x*off)}
   S.fx.push({side,x:t.x,y:t.y,tx:q.x,ty:q.y,life:.6,col:'#fff3b0',w:4},{side,x:q.x,y:q.y,r:26,life:.6,line:'#fff3b0',fill:'#ffe08a55'});
   note(t,nameOf(k)+(n>1?' '+n+'기!':'!'),'#fff3b0')}
  campTurn(side); // 용병 캠프 (netter.js)
  castleTurn(side);bloodTurn(side,before); // 마왕성, 피의 제단 (infernal.js). 이번 턴에 마왕성이 삼킬 제단이 유닛까지 바치지 않게 마왕성부터
  altarTurn(side);gateTurn(side);
  flockTurn(side,S.units.slice(before));questLone(side,S.units.slice(before));if(typeof leadWardApply=='function')leadWardApply(side,S.units.slice(before));hillGuard(side); // 거점에서 나온 유닛은 내가 출격시킨 것이 아니므로 '고독한 전사'와 일당백에 세지 않음
 }
 for(const side of[0,1])tideTurn(side); // 양쪽 유닛이 출격한 뒤에 지상 적이 가장 많이 모인 길로 심해의 조수를 보냄
 if(typeof tutorTurn=='function')tutorTurn();
}
// 연금술 공방: 꺼내기, '연금 보장' 보호막
const vaultRate=side=>S.p[side]?.quests.alchgold?.done?BUILDINGS.workshop.vault.gold:BUILDINGS.workshop.vault.rate;
const vaultPayOf=t=>Math.round(vaultRate(t.side)*(t.stock||0)**2);
const canCash=(side,t)=>!S.over&&!S.waiting&&!!t&&t.kind=='workshop'&&t.side===side&&built(t)&&(t.stock||0)>0&&!t.order;
function payOneWorkshop(P,t){
 const g=vaultPayOf(t);if(!(g>0))return 0;
 P.gold+=g;P.alchGold=(P.alchGold||0)+g;t.stock=0;t.order=false;if(S.phase=='prep')t.shield=0;
 note(t,'+'+g+'G','#f2c14e');questAlchGold(P.base.side);return g;
}
function cashWorkshop(side,t){
 if(!canCash(side,t))return false;
 if(S.phase=='prep'){const g=payOneWorkshop(S.p[side],t);tell(side,`연금술 공방에서 ${g}골드를 꺼냈습니다.`);return true}
 t.order=true;note(t,'꺼내기 예약','#ffe08a');tell(side,'이번 턴이 끝날 때 연금술 공방의 골드를 받습니다. 그 전에 부서지면 모두 잃습니다.');return true;
}
// 세관의 원정 수레 강화: 3라운드부터 완성된 내 세관마다 한 번. 다음 턴 시작부터 상단 수레 대신 징발 수레가 나옴. 되돌릴 수 없음
const envoyCost=t=>Math.round(BUILDINGS[t.kind].up.cost*(S.phase=='round'?RUSH_PRICE/100:1));
const envoyOpen=(side,t)=>!S.over&&!S.waiting&&!!t&&!!BUILDINGS[t.kind]?.up&&t.side===side&&built(t)&&!t.converted&&!t.envoy&&S.round>=BUILDINGS[t.kind].up.round;
const canEnvoy=(side,t)=>envoyOpen(side,t)&&S.p[side].gold>=envoyCost(t);
function sendEnvoy(side,t){
 if(!canEnvoy(side,t))return false;
 const P=S.p[side],up=BUILDINGS[t.kind].up;P.gold-=envoyCost(t);t.envoy=true;t.max+=up.hp;t.hp+=up.hp;
 P.undo=P.undo.filter(e=>e.o!==t); // 강화한 세관은 구매를 되돌릴 수 없음
 note(t,up.name+' 강화!','#ffe08a');S.fx.push({side,x:t.x,y:t.y,r:t.r+20,life:.8,line:'#ffe08a',fill:'#ffe08a55'});
 tell(side,'세관을 강화했습니다. 다음 턴 시작부터 징발 수레가 전선까지 다녀옵니다.');return true;
}
function payWorkshops(P,all){
 for(const t of P.towers)if(t.kind=='workshop'&&built(t)){if((t.order||all)&&(t.stock||0)>0)payOneWorkshop(P,t);else t.order=false}
}
function wardWorkshops(side){
 const P=S.p[side];if(!P.quests.pension?.done)return;const v=BUILDINGS.workshop.vault;
 for(const t of P.towers)if(t.kind=='workshop'&&built(t)&&(t.stock||0)>0)t.shield=Math.max(t.shield||0,Math.min(v.shieldMax,t.stock*v.shield)*crackMul(t));
}
// 소통의 수성: 이미 지은 우리 행성 하나의 능력을 흉내 냄. 기본은 가장 가까운 행성, 정보 창에서 고르면 다음 턴(준비 시간에는 바로)에 바뀜
function pickMercury(side){
 const P=S.p[side],m=P.towers.find(t=>t.kind=='mercury'&&built(t));if(!m)return;
 const list=P.towers.filter(t=>MIMIC_LIST.includes(t.kind)&&built(t));
 const next=m.want&&list.some(t=>t.kind==m.want)?m.want:list.sort((a,b)=>dist(a,m)-dist(b,m))[0]?.kind||null;
 if(m.as!==next){m.as=next;m.stock=0;m.heat=0;m.aim=null;m.cd=0;m.charge=next=='moon'?ENERGY.max:0}
}
function setMercury(side,t,kind){
 if(S.over||S.waiting||!t||t.kind!='mercury'||t.side!==side||t.lane===null)return false;
 if(kind!==null&&!MIMIC_LIST.includes(kind))return false;
 t.want=kind;if(S.phase=='prep')pickMercury(side);
 tell(side,kind?`소통의 수성이 '${nameOf(kind)}'을 흉내 내도록 설정했습니다.${S.phase=='round'?' 다음 턴부터 적용됩니다.':''}`:`소통의 수성이 가장 가까운 행성을 자동으로 흉내 냅니다.${S.phase=='round'?' 다음 턴부터 적용됩니다.':''}`);
 return true;
}
// 행운의 목성: 매 턴 시작에 범위 안의 아군 건물과 설치물의 보호막을 다시 채움. 목성이 여러 채여도 겹치지 않고, 목성이 없어졌으면 남은 보호막도 사라짐. 목성을 흉내 낸 수성은 40%(외곽이면 +50%)를 더함
function guardTurn(side){
 const list=S.p[side].towers.filter(t=>t.lane!==null&&t.hp>0),jupiters=list.filter(t=>BUILDINGS[t.kind].guard&&built(t)&&!t.converted);
 const mimic=list.find(t=>t.kind=='mercury'&&built(t)&&t.as=='jupiter');
 if(!jupiters.length&&!mimic&&list.some(t=>(t.kind=='jupiter'||t.as=='jupiter')&&t.iso>0))return; // 목성이 봉인된 동안에는 새로 채우지 않지만 남은 보호막은 그대로
 const bonus=mimic?Math.round(BUILDINGS.jupiter.guard.hp*BUILDINGS.mercury.mimic.jupiter*(remote(mimic)?OUTSKIRT.k:1)):0;
 for(const t of list){
  if(BUILDINGS[t.kind]?.outpost){t.shield=0;continue}
  let sh=Math.max(0,...jupiters.filter(j=>dist(j,t)<=BUILDINGS[j.kind].guard.r).map(j=>yieldOf(j,BUILDINGS[j.kind].guard.hp)));
  if(bonus&&dist(mimic,t)<=BUILDINGS.jupiter.guard.r)sh+=bonus;
  t.shield=sh*crackMul(t);
 }
}
// 변화의 천왕성: 이번 턴 동안 내 본부(학회의 별탑)를 각성시킴(P.sun: 0 꺼짐, 1 보통, OUTSKIRT.k 외곽). 그사이 천왕성이 부서지거나 팔려도 그 턴 끝까지 유지
function shiftTurn(side){
 const P=S.p[side],list=P.towers.filter(t=>built(t)&&!t.converted),suns=list.filter(t=>BUILDINGS[t.kind].sun),from=suns.find(remote)||suns[0]||null;
 P.sun=from?(remote(from)?OUTSKIRT.k:1):0;for(const t of list)t.shift=false;
 if(from){S.fx.push({side,x:from.x,y:from.y,tx:P.base.x,ty:P.base.y,life:.8,col:'#8df0e6',w:5});note(P.base,'태양 각성!','#8df0e6')}
}
// 초월의 해왕성: 매 턴 시작에 지상 적이 가장 많이 모인 길로 거대한 해일(심해의 조수)을 보냄. 여러 채여도 한 턴에 한 번만 발동(외곽 우선)
function tideTurn(side){
 const list=S.p[side].towers.filter(t=>built(t)&&BUILDINGS[t.kind].tide),from=list.find(remote)||list[0];if(!from)return;
 let lane=-1,best=0;
 for(let l=0;l<3;l++){
  const n=S.units.filter(u=>u.side!==side&&u.hp>0&&u.lane===l&&!airUnit(u)&&!isOrb(u)).length;
  if(n>best){best=n;lane=l}
 }
 if(lane<0)return;
 const v=BUILDINGS.neptune.tide,s=side?len(lane)-80:80,q=point(lane,s);
 S.tides.push({id:newId(),side,lane,s,hit:[],dmg:yieldOf(from,v.dmg),push:yieldOf(from,v.push)});
 note(from,'심해의 조수!','#5fc8ff');S.fx.push({side,x:from.x,y:from.y,tx:q.x,ty:q.y,life:.6,col:'#5fc8ff',w:4});
}
function tideStep(dt){
 const v=BUILDINGS.neptune.tide,big=BUILDINGS.moon.shove.big;
 for(const f of S.tides){
  const L=len(f.lane),step=v.speed*dt;f.s+=f.side?-step:step;if(f.run!==undefined)f.run-=step;
  for(const u of S.units){
   if(u.side===f.side||u.hp<=0||u.lane!==f.lane||airUnit(u)||isOrb(u)||f.hit.includes(u.id))continue;
   if(Math.abs(project(f.lane,u)-f.s)>v.depth+u.r)continue;
   f.hit.push(u.id);
   scorch(u,f.dmg??v.dmg,false,'frost',{k:'frost',w:1.2,art:f.run!==undefined});
   if(u.hp>0&&!(u.miracle>0)){chillUp(u);u.dash=null;if(!inSing(u))u.sv=Math.max(u.sv||0,(f.push??v.push)*(BIG_SHOVE.includes(u.kind)?big:1))}
  }
 }
 S.tides=S.tides.filter(f=>f.s>=60&&f.s<=len(f.lane)-60&&!(f.run<=0)); // run: 천구 거상의 파도가 더 나아갈 거리
}
// 시련의 토성(및 토성을 흉내 낸 수성): 적 본부에 떨어지는 운석(S.stones). 떨어지는 동안 토성이 부서져도 운석은 떨어지지만 중첩은 쌓이지 않음
const doomOf=t=>{const d=BUILDINGS[t.kind].doom;if(d)return d;if(t.kind=='mercury'&&t.as=='saturn'){const s=BUILDINGS.saturn.doom,k=BUILDINGS.mercury.mimic.saturn;return{dmg:s.dmg*k,up:s.up*k,rise:s.rise,fall:s.fall}}return null};
const stoneDmg=t=>{const d=doomOf(t);return d?yieldOf(t,d.dmg+d.up*(t.stock||0)):0};
// 이펙트는 발사(rise) → 낙하(stone) → 충돌(crash) 순서. 발사는 안개 속이어도 상대에게 보임
function callStone(t){const{rise,fall}=doomOf(t);S.stones.push({from:t,dmg:stoneDmg(t),t:rise+fall,fall});S.fx.push({side:t.side,x:t.x,y:t.y,rise,life:rise})}
function stoneStep(dt){
 for(const f of S.stones){const b=S.p[1-f.from.side].base,fall=f.fall??BUILDINGS.saturn.doom.fall,high=f.t>fall+1e-6;f.t-=dt;
  if(high&&f.t<=fall+1e-6)S.fx.push({side:f.from.side,x:b.x,y:b.y,stone:fall,life:fall});
  if(f.t>1e-6||b.hp<=0)continue;
  scorch(b,f.dmg,true,'',{k:'shell',w:1.7,side:f.from.side});S.fx[S.fx.length-1].side=f.from.side;f.from.stock=(f.from.stock||0)+1;S.fx.push({side:f.from.side,x:b.x,y:b.y,crash:.6,life:.6})} // side: 적 본부가 안개 속이어도 피해 숫자가 보이게
 S.stones=S.stones.filter(f=>f.t>1e-6);
}
// '언덕의 왕'을 완료한 진영: 가운데 거점을 차지하고 있으면 거점 바로 앞에서 보병이 출격
function hillGuard(side){
 const{guard,goals:[{post}]}=QUESTS.hillking,q=POSTS[post];if(!S.p[side].quests.hillking?.done||S.posts[post].owner!==side)return;
 const p=point(q.lane,project(q.lane,q)+(side?-20:20));sortie(side,guard,q.lane,p.x,p.y);note(q,nameOf(guard)+' 출격!','#ffe08a');
}
// 차원문이 열리는 곳: 그 길에서 가장 멀리 나아간 아군 유닛의 위치(길 가운데로 맞춤). s는 내 본부에서 잰 거리. 환영은 세지 않고, 아군이 없으면 null
function gateFront(side,l){
 const L=len(l),own=S.units.filter(u=>u.side===side&&u.lane===l&&u.hp>0&&!u.phantom).map(u=>{const s=project(l,u);return side?L-s:s});if(!own.length)return null;
 const s=Math.max(...own);return{s,...point(l,side?L-s:s)};
}
// (x,y)에서 가장 가까운 길에 차원문을 열 수 있으면 길 번호(숫자), 없으면 이유(글)
function portalAt(side,x,y){
 if(locked())return'마지막 턴에는 더 출격하지 않으므로 차원문을 열 수 없습니다.';
 const n=[0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0],l=n.l,P=S.p[side];
 if(n.d>SPELLS.portal.r*laneK(l))return'차원문을 열 길 위를 누르세요.';
 if(P.gates.includes(l))return'이미 차원문을 연 길입니다.';
 if(!P.roster.some(u=>goesTo(u,l)))return'그 길에 배치한 유닛이 없습니다. 먼저 유닛을 배치하세요.';
 const q=gateFront(side,l);if(!q)return'그 길에 전진 중인 아군 유닛이 없습니다.';
 return nulled(side,q)?'가장 앞선 아군이 무효화 영역 안에 있어 차원문을 열 수 없습니다.':l;
}
// 턴 시작(이번 턴의 유닛이 출격하기 전): 열어 둔 차원문을 모두 쓰고, 길 번호마다 그 순간의 도착 지점을 돌려줌. 그 길의 아군이 모두 쓰러졌으면 사라짐
function openGates(side){
 const P=S.p[side],to={mod:P.modLane}; // mod: 마개조된 차원문을 연 길
 for(const l of P.gates){const q=gateFront(side,l);
  if(q){to[l]=q;S.fx.push({side,x:q.x,y:q.y,r:70,life:.8,line:SPELLS.portal.line,fill:SPELLS.portal.fill})}else tell(side,NAMES[l]+'의 아군이 모두 쓰러져 차원문이 사라졌습니다. 유닛이 본부에서 출격합니다.')}
 P.gates=[];P.modLane=null;return to;
}
// 차원문으로 나올 자리: 배치한 대형을 그대로 옮기되, 배치 범위의 맨 앞이 도착 지점(to)에 오게 함. 원래 자리보다 뒤로 가지는 않음
function gateSpot(side,u,to){
 const l=u.lane,L=len(l),own=s=>side?L-s:s,o=onLane(l,u),off=(u.y-o.y)*o.dir.x-(u.x-o.x)*o.dir.y;
 const s=Math.max(0,to.s-UNIT_S[1])+own(project(l,u)),q=onLane(l,point(l,own(s)));
 return{x:q.x-q.dir.y*off,y:q.y+q.dir.x*off};
}
// 헤카테: 배치한 유닛 r이 나올 자리 [{lane,x,y}]. 배치한 길은 그 자리, 유닛을 넣을 수 있는 다른 길은 본부에서 길을 따라 잰 거리와 좌우 치우침이 같은 자리(좁은 길에서는 길 안으로 당김)
function trioSpots(side,r){
 const own=(l,s)=>side?len(l)-s:s,s=own(r.lane,project(r.lane,r)),o=onLane(r.lane,r),off=(r.y-o.y)*o.dir.x-(r.x-o.x)*o.dir.y;
 return[0,1,2].filter(l=>l===r.lane||laneOpen(l)).map(l=>{
  if(l===r.lane)return{lane:l,x:r.x,y:r.y};
  const q=onLane(l,point(l,own(l,s))),w=UNIT_W*laneK(l),k=Math.max(-w,Math.min(w,off));return{lane:l,x:q.x-q.dir.y*k,y:q.y+q.dir.x*k}});
}
// 배치한 유닛 u가 길 l로 출격하는지
const goesTo=(u,l)=>u.lane===l||u.lane!==null&&!!UNITS[u.kind].trio&&laneOpen(l);
// 헤카테: 이번 순간에 쓰러진 몸마다, 함께 나온(u.trio가 같은) 살아 있는 몸의 공격력이 오름. 철수(u.went)와 묶음에 들지 않는 환영은 제외
function trioFall(){
 for(const d of S.units){if(!d.trio||d.hp>0||d.went)continue;
  for(const u of S.units){if(u.trio!==d.trio||!(u.hp>0)||u.went||!traitOf(u,'trio'))continue;
   u.rage=(u.rage||0)+UNITS[u.kind].atk*UNITS[u.kind].trio.up;note(u,'이어받은 힘!','#d9a8ff');
   S.fx.push({side:u.side,x:u.x,y:u.y,r:u.r+26,life:.8,line:'#d9a8ff',fill:'#8a3cff44'})}}
}
function sortie(side,kind,lane,x,y,items=[]){
 const q=point(lane,project(lane,{x,y})),{hp:base,r=11,stack,grown,zeal}=UNITS[kind];
 const royalLv=kind=='royal'?monarchStep(side):0,decree=kind=='royal'&&!(typeof learning=='function'&&learning())&&!!S.p[side]?.quests.monarch?.done;
 const hp=((kind=='royal'?base*(100+MONARCH.buff*100*royalLv)/100:kind=='gnawer'?base*whelpK(side):base)+(grown?S.p[side].grown*grown:0)+(zeal?S.p[side].grace*zeal:0)+(stack?stack.hp*S.p[side].stacks:0))*(1+BOON.hp*boon(side,'devotion'))*(1+gearOf({items},'hp'));
 const far=32*laneK(lane),off={x:Math.max(-far,Math.min(far,x-q.x)),y:Math.max(-far,Math.min(far,y-q.y))};
 S.units.push({id:newId(),side,kind,lane,x,y,off,hp,max:hp,r,cd:0,...(items.length?{items:[...items]}:{}),...(kind=='royal'?{royalLv,...(decree?{decree:true,energy:0}:{})}:UNITS[kind].skill?{energy:UNITS[kind].skill.start||0}:{}),...(UNITS[kind].sneak?{veil:HIDDEN}:{}),...(kind==='gnawer'?{homeGuard:true}:{})});
}
// 한 번 배치하면 여러 마리가 다니는 유닛(UNITS의 pack)이 설 자리: 배치한 곳을 가운데로 길을 가로질러 나란히. 다른 유닛은 그 자리 하나
const PACK_GAP=26;
function packSpots(k,x,y){
 const n=UNITS[k].pack||1;if(n<2)return[{x,y}];
 const l=[0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0].l,{dir}=onLane(l,{x,y});
 return[...Array(n)].map((_,i)=>{const o=(i-(n-1)/2)*PACK_GAP;return{x:x-dir.y*o,y:y+dir.x*o}});
}
// 침묵(u.hush)에 걸린 동안 사라지는 유닛의 고유한 특성. 기본 공격의 모양(번지는 피해, 빙결, 화상, 자폭, 건물에 더 큰 피해)과 비행은 특성으로 치지 않음. 새 특성을 만들면 UNITS를 바로 읽지 말고 이것으로 읽을 것
const traitOf=(u,key)=>u.hush>0?undefined:UNITS[u.kind]?.[key];
// 유닛 u의 공격으로 t가 죽거나 부서졌을 때
function slain(u,t){
 if(u.neutral||t.base||t.neutral)return;
 const rally=traitOf(u,'rally'),sneak=traitOf(u,'sneak'),tax=traitOf(u,'tax');
 if(sneak&&UNITS[t.kind]&&!t.phantom)u.slip=VEIL.quick; // 도적
 if(tax){const n=BUILDINGS[t.kind]?tax.razeHeal:UNITS[t.kind]&&!t.phantom?tax.killHeal*(UNITS[t.kind].summon?.5:1):0;if(n)healBase(u.side,n*dice())} // 종말의 짐승: 적 처치·건물 파괴 시 본부 체력 회복
 if(rally&&UNITS[t.kind]&&!t.phantom&&u.hp>0){ // 붉은 늑대
  u.hp+=(u.max-u.hp)*healRate(u);for(const o of S.units)if(o.side==u.side&&o.kind==rally.kind&&o.hp>0&&o.hp<o.max&&dist(o,u)<=rally.r)note(o,'+'+Math.ceil(healUnit(o,rally.hp*dice())),'#8df09a');
  S.fx.push({side:u.side,x:u.x,y:u.y,r:rally.r,life:.4,line:'#8df09a',fill:'#8df09a33'})}
}
// 시골 용사: 스택은 진영마다 하나로 세므로, 전장에 여러 명 있어도 함께 강해짐
const awake=side=>S.p[side].rank>0; // '용사 찾기'를 완료했는지
const tough=u=>traitOf(u,'tough')||(traitOf(u,'stack')&&S.p[u.side].rank>1?UNITS[u.kind].stack.tough:1); // 방해 효과의 지속 시간 배수 (궁극의 용사, 종말의 짐승)
// 일당백에 걸린 유닛 주변에 다른 아군 유닛이 없는지
const lone=u=>!S.units.some(o=>o!==u&&o.side===u.side&&o.hp>0&&dist(o,u)<=SOLO.alone);
const nameOf=(k,side=0)=>UNITS[k]&&UNITS[k].stack&&awake(side)?UNITS[k].stack.names[S.p[side].rank-1]:masterOf(side,k)?.name||(UNITS[k]||BUILDINGS[k]||SPELLS[k]||ITEMS[k]||MARKET_ITEMS[k]||TROVE.cards[k]).name;
const chargeAtk=u=>{const a=SPELLS.charge.atk[isFar(u)?'far':'near'];return Array.isArray(a)?a[Math.min(2,Math.max(0,(S.round||1)-1))]:a};
const marchUnit=u=>!!UNITS[u.kind]&&!u.phantom&&!UNITS[u.kind].cart&&!UNITS[u.kind].tribute&&!UNITS[u.kind].cargo;
const edictMarchOn=u=>S.p[u.side]?.edict=='edictMarch'&&marchUnit(u)&&S.units.filter(o=>o.side===u.side&&o.hp>0&&marchUnit(o)&&dist(o,u)<=EDICT.march.r).length>=EDICT.march.min;
const nearAllyFort=(side,u)=>S.p[side].towers.some(t=>built(t)&&!t.march&&dist(t,u)<=EDICT.hold.r+reachMore(t));
const edictHoldOn=u=>S.p[u.side]?.edict=='edictHold'&&!!UNITS[u.kind]&&nearAllyFort(u.side,u);
const whelpK=side=>S.p[side]?.quests.drakestudy?.done?1+DRAKE.whelp:1; // '비늘 채집': 길들인 새끼 용의 체력과 공격력 배수
// 배치하고 출격을 기다리는 내 유닛(roster)에는 side가 없음. 정보 창과 수송 마차가 이런 유닛으로도 부르므로 u.side||0으로 읽을 것
const atkOf=u=>{const{atk,stack}=UNITS[u.kind],base=u.kind=='royal'?atk*(100+MONARCH.buff*100*(u.royalLv!==undefined?u.royalLv:monarchStep(u.side||0)))/100:u.kind=='gnawer'?atk*whelpK(u.side||0):atk;return((base*(u.count||1)+(stack?stack.atk*S.p[u.side||0].stacks:0)+(u.rage||0)+(u.charge>0?chargeAtk(u):0))*(edictMarchOn(u)?1+edictPow(u.side,'edictMarch'):1))*(gnawGuardOn(u)?GNAWER.homeGuard.atk:1)+(u.heirAtk||0)}; // 돌격 진형: 더하는 값이라 공격력이 낮은 유닛에게 더 이득. 패권 정책은 더한 뒤 곱함
// 유닛의 공격 속도 배수: 빙결, 시간 가속, 지휘관의 오라, 언덕의 왕, 종말의 짐승 각성, 피바다 아군 강화
const tempo=u=>chillSlow(u)*(1+(u.hurry||0))*(1+gearOf(u,'haste'))*(u.haste>0?SPELLS.haste.rate:1)*(inAura(u)?1+UNITS.commander.skill.aura.haste:1)*hillTempo(u)*airTempo(u)*flockTempo(u)*(u.reborn===2?1+UNITS.beast.revive.haste:1)*(inBloodSea(u,true)?UNITS.beast.bloodSea.allyHaste:1)*(u.kind=='sixwing'?1+(UNITS.sixwing.sixWings.count-(u.wings??UNITS.sixwing.sixWings.count))*UNITS.sixwing.sixWings.haste:1);
// 방금 죽은 유닛마다, 근처에 살아 있는 적 시골 용사가 있으면 스택 1 (여러 명이 근처에 있어도 1)
function gainStacks(){
 const st=UNITS.hero.stack;
 for(const d of S.units){if(d.hp>0)continue;
  const side=1-d.side,heroes=d.phantom?[]:S.units.filter(u=>u.side==side&&u.kind=='hero'&&u.hp>0); // 환영은 세지 않음
  if(!heroes.some(h=>dist(h,d)<=st.near))continue;
  S.p[side].stacks++;
  for(const h of heroes){const n=st.hp*(1+gearOf(h,'hp'));h.max+=n;h.hp+=n}
  questStacks(side);
 }
}
function endRound(){
 oathTurnEnd(); // 1, 2라운드의 10번째 턴 종료 시 '최후의 보루' 판정
 payWorkshops(S.p[0],false);payWorkshops(S.p[1],false); // 마지막 턴에 꺼내기를 누른 공방 정산. 누르지 않은 공방의 중첩은 다음 라운드로 이어짐
 smithyTurn(0);smithyTurn(1); // 마지막 턴 종료 시 대장간 확률 게이지 정산
 S.units=[];for(const q of S.graves)q.sin=0; // 아랫길에서 기다리던 유닛은 돌아가고, 배교자의 남은 배신은 취소됨
 sel=drag=null;S.phase='prep';S.round++;S.t=PREP;S.turn=0;aim=false;S.hells=[];S.chips=[];S.bushes=[];S.orders=[];S.falls=[];S.drops=[];S.hurls=[];S.stones=[];S.shells=[];S.smokes=[];S.gardens=[];S.tides=[];S.rains=[];S.rifts=[];S.spits=[];S.nulls=[];S.sings=[];S.pits=[];S.wrecks=[];S.horrors=[];S.images=[];S.truces=[0,0,0];S.wastes=[null,null,null];S.sights=[];S.flights=[];
 S.posts.forEach(p=>{p.owner=null;p.known=[null,null];p.paid=null;p.run=0}); // 라운드가 끝나면 거점과 고대 감시탑도 중립으로 초기화
 S.turret=newTurret();
 const spoils=S.p.map(P=>P.owed);S.p.forEach(P=>{P.undo=[];for(const r of P.roster)r.debt=false;if(P.edictNext){P.edict=P.edictNext;P.edictNext=null}P.gold+=GOLD[S.round-1]+P.owed;P.owed=P.wall=0;P.martyrG=P.smiteT=P.smiteUsed=0;P.went=false;P.spent=0;P.dreamt=false;P.last=P.prior=null;P.heat=0;P.disarm=P.fell=false;P.sun=0;P.horn=0;P.gates=[];P.modLane=null;P.fine=0;P.used=[];P.casts=keepCasts(P);P.loan=null;P.loanKeep=false;P.hoard=null;P.troveWait=0;markRuins(P);P.fallen=[];P.spied=[];P.lock=newLock();P.towers=P.towers.filter(t=>t.kind!='icewall');P.towers.forEach(t=>{t.booked=0;t.guest=null;t.hired=false;t.numb=t.iso=t.isoGuard=t.cast=0;t.marks=null;t.kin=null;t.shift=false;t.aim=t.pour=null;t.heat=t.struck=t.full=t.haste=t.brace=0;if(t.build===1)finishBuild(t)});healTowers(P)});spellRest(0,Infinity);spellRest(1,Infinity);vowPrep(0);vowPrep(1); // 살아남은 건물은 잃은 체력의 일부를 회복하고(healTowers), 부서진 건물은 준비 시간에 복구할 수 있음(markRuins). 설치물의 체력은 그대로 이어짐. 짓던 것은 준비 시간에 마저 지은 것으로 보고 완성됨
 perchTurn(); // 매는 모두 홰로 돌아와 회복함 (perch.js)
 const brooms=[broomGift(0),broomGift(1)];
 if(!S.pvp)(S.advAi?aiAdvShop:aiShop)();
 for(let side=0;side<2;side++)tell(side,S.round+'라운드 준비 시간입니다. 골드가 지급되었습니다.'+(S.p[side].ruins.length?` 부서진 건물 ${S.p[side].ruins.length}채를 원래 자리에 복구할 수 있습니다(원래 가격의 ${Math.round(MEND.price*100)}%).`:'')+(spoils[side]?` 방벽 보상 ${spoils[side]}골드도 받았습니다.`:'')+(brooms[side]?` 무료 '${nameOf(FLOCK.gift)}' 1개를 받았습니다.`:'')+(S.round==2?' 이제 아랫길에도 유닛을 보낼 수 있습니다.':'')+(guardText()?` 이번 라운드에는 양쪽 본부가 받는 피해가 ${guardText()} 줄어듭니다.`:'')+(NATIONS[S.p[side].nation].tiers[S.round-1]?' '+S.round+'티어가 해금되었습니다.':''));
}
// 본부 방벽. P.wall: 이번 턴에 본부가 받은 피해(줄이기 전), P.owed: 상대의 방벽을 넘어 벌어 둔 골드
const aegisOn=()=>S.phase=='round'&&S.round<=AEGIS.round&&!(typeof tutorOff=='function'&&tutorOff('aegis')),aegisGold=()=>Math.max(0,AEGIS.gold-AEGIS.less*(S.turn-1));
// 방벽을 거친 뒤의 피해. 상태는 바꾸지 않음
function aegisCut(side,d){if(!aegisOn())return d;const free=Math.min(d,Math.max(0,AEGIS.cap-S.p[side].wall));return free+(d-free)*AEGIS.left}
function aegisHit(side,d){
 if(!aegisOn()||!(d>0))return d;const P=S.p[side],Q=S.p[1-side],n=aegisCut(side,d),was=P.wall;P.wall+=d;
 if(was<AEGIS.cap&&P.wall>=AEGIS.cap){const g=aegisGold();Q.owed+=g;castRite('aegis',side,P.base.x,P.base.y,P.base.r+34);
  S.fx.push({side:1-side,x:P.base.x,y:P.base.y-60,text:'방벽 보상 +'+g+'G',col:'#f2c14e',life:1});
  tell(1-side,`상대 본부의 방벽이 발동했습니다. 이번 턴에는 피해가 ${Math.round(100-100*AEGIS.left)}% 줄어듭니다. 다음 준비 시간에 ${g}골드를 받습니다(모두 ${Q.owed}골드).`);
  tell(side,`우리 본부의 방벽이 발동해 이번 턴에 받는 피해가 ${Math.round(100-100*AEGIS.left)}% 줄어듭니다. 상대는 다음 준비 시간에 ${g}골드를 받습니다.`)}
 return n}
// 본부 양면 포위: 서로 다른 2개 이상의 길(윗길·가운데 길)에서 적 유닛이 동시에 본부 사거리(BASE_GUN.range) 안에 들어와 있으면 본부가 받는 피해 +BASE_FLANK
function baseFlanked(side){
 if(S.pvp&&isGuest())return!!S.p[side].flank;
 if(S.phase!='round')return false;
 const b=S.p[side].base,r=BASE_GUN.range;let first=-1;
 for(const u of S.units){
  if(u.side===side||u.hp<=0||u.phantom||isOrb(u)||u.dread>0||u.retreat||dist(b,u)>r)continue;
  if(first<0)first=u.lane;else if(u.lane!==first)return true;
 }
 return false;
}
const baseFlank=side=>baseFlanked(side)?1+BASE_FLANK:1;
// 모든 피해가 거치는 곳. 자던 유닛은 깨어남. 성벽은 피해가 줄어듦. 줄어든 피해를 방어막이 체력보다 먼저 받음
// n: 주사위를 굴리기 전의 피해(빗나감, 강타, 저항 등은 이미 곱한 것), k: 주사위 배수(dice). 성벽의 감소는 주사위보다 먼저 빼서 평균이 이전과 비슷하게 함. 준 피해를 돌려줌
const laneTruce=l=>l!==null&&l!==undefined&&(S.truces?.[l]||0)>0;
function inWaste(u,foeOnly=true){
 if(!u||u.lane===null||u.lane===undefined||u.lane===LOW.lane)return null;
 const w=S.wastes?.[u.lane];if(!w||!(w.t>0))return null;
 if(foeOnly&&u.side===w.side)return null;
 if(nulled(w.side,u))return null;
 const s=project(u.lane,u),mid=len(u.lane)/2;
 return(w.side===0?s<=mid:s>=mid)?w:null;
}
const shieldMul=u=>crackMul(u)*(UNITS[u.kind]&&inWaste(u)?SPELLS.wasteland.cut:1)*devoutMul(u.side);
const canHeir=u=>!!u&&UNITS[u.kind]&&u.hp>0&&!u.phantom&&!u.neutral&&!UNITS[u.kind].cargo&&!UNITS[u.kind].cart&&!UNITS[u.kind].tribute&&!isOrb(u)&&!UNITS[u.kind].volley&&!UNITS[u.kind].razer&&!isHawk(u)&&u.merc===undefined;
function heirPass(list){
 for(const d of list){
  if(!d.heirMark||d.hp>0||d.went||d.gone||d.fade)continue;
  d.heirMark=false;
  const r=S.units.filter(o=>o!==d&&o.side===d.side&&o.lane===d.lane&&canHeir(o)&&dist(o,d)<=SPELLS.heir.pass).sort((a,b)=>dist(a,d)-dist(b,d))[0];
  if(!r)continue;
  const passHp=Math.max(0,d.max-(d.heirHp||0));
  const{atk,stack}=UNITS[d.kind];
  const passAtk=Math.max(0,atk*(d.count||1)+(stack?stack.atk*S.p[d.side].stacks:0)+(d.rage||0));
  r.max+=passHp;r.hp+=passHp;r.heirHp=(r.heirHp||0)+passHp;r.heirAtk=(r.heirAtk||0)+passAtk;r.heirDone=true;
  note(r,'왕위 계승!','#ffd54f');
  S.fx.push({side:r.side,x:d.x,y:d.y,tx:r.x,ty:r.y,life:.7,col:'#ffd54f',w:3},{side:r.side,x:r.x,y:r.y,r:r.r+20,life:.7,line:'#ffd54f',fill:'#ffe08a44'});
 }
}
let _talionAct=null;
function talionRun(by,fn){
 const prev=_talionAct,ctx={by,cap:SPELLS.talion.cap,used:0,back:[]};
 _talionAct=ctx;
 try{return fn(ctx)}finally{_talionAct=prev}
}
function reflectHurt(tg,dmg,fromSide){
 if(!tg||tg.hp<=0||tg.base||tg.neutral||tg.reborn===1||tg.iso>0||laneTruce(tg.lane)||!(dmg>0))return 0;
 const s=tg.shield>0?Math.min(tg.shield,dmg):0;if(s){tg.shield-=s;if(tg.spark>0)tg.spark=Math.max(0,tg.spark-s)}
 tg.hp-=dmg-s;
 if((tg.miracle>0||inGarden(tg))&&tg.hp<1)tg.hp=1;
 emberSave(tg);
 if(BUILDINGS[tg.kind])questStructDmg(tg.side,dmg-s);
 if(fromSide!==undefined&&fromSide!==tg.side)spellBreakDmg(fromSide,tg,dmg);
 return dmg;
}
function talionFlush(ctx,thornDmg=0){
 if(!ctx||!ctx.back.length)return false;
 if(thornDmg>=ctx.used)return false;
 for(const r of ctx.back){reflectHurt(r.by,r.dmg,r.side);if(r.side===0||seenBy(eyes(0),r.by))S.fx.push({side:r.side,x:r.by.x,y:r.by.y,r:r.by.r+12,life:.25,line:'#e6f4ff',fill:'#b8dcff55'})}
 return true;
}
function makeGarden({side,x,y,r,delay=0,hold,foes}){
 const z={id:newId(),side,x,y,r,delay:Math.max(0,delay),t:delay>0?delay:hold,hold,foes:foes??SPELLS.deathless.foes,seed:delay>0};
 S.gardens.push(z);return z;
}
function inGarden(t){
 if(!t||!UNITS[t.kind])return false;
 return(S.gardens||[]).some(z=>!z.seed&&z.t>0&&(z.foes||z.side===t.side)&&dist(t,z)<z.r+t.r);
}
function gardenStep(dt){
 const list=S.gardens||[],next=[];
 for(const z of list){
  z.t-=dt;if(z.t>1e-6){next.push(z);continue}
  if(z.seed){
   const blocked=next.some(o=>!o.seed&&(o.foes||o.side===z.side)&&dist(z,o)<=o.r)||list.some(o=>o!==z&&!o.seed&&o.t>1e-6&&(o.foes||o.side===z.side)&&dist(z,o)<=o.r);
   if(blocked)continue;
   z.seed=false;z.t=z.hold;castRite('deathless',z.side,z.x,z.y,z.r);next.push(z);
  }
 }
 S.gardens=next;
}
// who: 때린 진영 (중립 몬스터에게 준 피해를 진영마다 셈. 몬스터가 때린 것이면 없음)
let shieldBite=1; // 지금 주는 피해가 보호막을 깎는 배수 (방패 파쇄병). elemHit처럼 정하고 읽음
let elemHit=false; // 지금 주는 피해가 속성(화염, 냉기, 비전) 피해인지. swing과 scorch가 정하고 hurt가 읽음
function hurt(t,n,k=1,refBy=null,who=refBy?.side){
 const elem=elemHit,bite=shieldBite;elemHit=false;shieldBite=1;if(t.vowed>0||t.aloft)return 0; // vowed: 거룩한 맹세의 비석
 if(t.reborn===1||t.iso>0)return 0; // 종말의 짐승: 치명상 치유 중에는 무적. iso: 시간 격리
 if(!t.base&&!t.neutral&&laneTruce(t.lane))return 0; // 휴전 선언: 그 길의 모든 피해 0
 const b=BUILDINGS[t.kind];if(b&&b.armor&&!t.build)n=Math.max(0,n-b.armor);let d=n*k;t.sleep=0;if(b&&d>0)t.struck=BUILD.calm;if(d>0)reveal(t);if(d>0&&t.grab>0){t.grab=0;t.grabHit=true}if(t.rot>0)d*=SPELLS.rot.weak;if(t.wither>0)d*=SPELLS.wither.fragile;if(t.bound>0&&UNITS[t.kind]?.boundVuln)d*=UNITS[t.kind].boundVuln;if(t.chest)d*=CARRY.vuln;if(gnawGuardOn(t))d*=GNAWER.homeGuard.dmg;if(b)d*=spyHit(t);else d*=studyHit(t);if(t.base)d=aegisHit(t.side,d*baseGuard()*baseFlank(t.side));if(t.solo&&lone(t))d*=SOLO.guard;if(UNITS[t.kind]?.magic&&nulled(t.side,t))d*=SPELLS.nullify.magic;if(t.asleep)return 0;if(t.neutral&&d>0){if(t.den)t.mad=GNAWER.mad;else if(!t.horror){rouse(t);d*=scaleOf(t)}} // 잠든 드래곤은 무적
 if(t.kind=='bahamut')d*=1-scaleCut(t); // 성스러운 비늘
 if(t.taunt>0)d*=SPELLS.taunt.guard; // 도발한 유닛 받는 모든 피해 -25% (방어막보다 먼저)
 // 축복 : 눈에는 눈 (방어막 차감 직전 절반 분할 및 반사)
 if(refBy&&t.talion>0&&d>0&&UNITS[t.kind]){
  const half=d*.5;d=half;
  if(!refBy.base&&!refBy.neutral&&(UNITS[refBy.kind]||BUILDINGS[refBy.kind])&&refBy.hp>0){
   const cap=SPELLS.talion.cap;
   if(_talionAct&&_talionAct.by===refBy){const put=Math.min(half,Math.max(0,cap-_talionAct.used));_talionAct.used+=put;if(put>0)_talionAct.back.push({by:refBy,dmg:put,side:t.side})}
   else reflectHurt(refBy,Math.min(half,cap),t.side);
  }
 }
 // 눈물의 성모상: 방어막 차감 직전 25%를 대신 받음(절반만 감소). 눈에는 눈 뒤, 방어막 전
 if(UNITS[t.kind]&&!t.phantom&&!isOrb(t)&&!t.suicide&&!t.eaten&&d>0){
  let m=null,best=1e9;
  for(const o of S.p[t.side].towers){const w=BUILDINGS[o.kind].weep;if(!w||!built(o)||o.hp<=0||o.vowed>0)continue;const r=rangeOf(o),dd=dist(o,t);if(dd<=r&&dd<best){best=dd;m=o}}
  if(m){
   const w=BUILDINGS[m.kind].weep,want=d*w.share,take=Math.min(want,m.hp/w.cut);
   d-=take;m.hp-=take*w.cut;m.wept=(m.wept||0)+take;
   if(m.hp<=1e-6){m.hp=0;m.wept=0;oathSave(m)}
   if(t.side===0||seenBy(eyes(0),m)&&seenBy(eyes(0),t))S.fx.push({side:t.side,x:t.x,y:t.y,tx:m.x,ty:m.y,life:.35,col:'#8fc8ff',w:2});
  }
 }
 if(UNITS[t.kind]&&edictHoldOn(t))d*=1-edictPow(t.side,'edictHold'); // 방위 정책: 모든 감소 뒤 마지막에 곱함 (반올림 없음, 방어막에도 적용)
 const e=elem&&t.elw>0?Math.min(t.elw,d*bite):0;if(e)t.elw-=e; // 침묵의 회랑의 속성 보호막부터
 const left=Math.max(0,d-e/bite),s=t.shield>0?Math.min(t.shield,left*bite):0,through=s>=left*bite?0:left-s/bite;if(s){t.shield-=s;if(t.tolled>t.shield)t.tolled=t.shield;if(t.spark>0)t.spark=Math.max(0,t.spark-s)} // 시간이 지나면 사라질 방어막부터 줄어듦
 const wasHp=t.hp;t.hp-=through;if(b&&t.hp<=0)oathSave(t);if(t.dealt&&t.dealt[who]!==undefined)t.dealt[who]+=Math.max(0,wasHp)-Math.max(0,t.hp); // 남은 체력을 넘는 피해는 세지 않음
 if((t.miracle>0||inGarden(t))&&t.hp<1)t.hp=1;
 if(S.learn&&t.base&&t.side===1&&LESSONS[S.learn.ch]?.id=='rounds'&&t.hp<1)t.hp=1;
 if(S.learn&&t.base&&t.side===1&&wasHp>t.hp)S.learn.turnDmg=(S.learn.turnDmg||0)+(wasHp-t.hp);
 if(t.hp<=0&&UNITS[t.kind]&&!t.phantom&&!t.revived&&!t.cloned&&!t.turned&&!t.gated&&!t.suicide&&!t.eaten&&t.kind!='sixwing'&&!UNITS[t.kind].sacred&&!t.wingSaved){
  const sw=UNITS.sixwing.sixWings;
  const savior=S.units.filter(w=>w.side===t.side&&w.kind=='sixwing'&&w.hp>0&&!w.phantom&&traitOf(w,'sixWings')&&(w.wings??sw.count)>0&&gapTo(t,w)<=sw.r).sort((a,b)=>gapTo(t,a)-gapTo(t,b))[0];
  if(savior){savior.wings=(savior.wings??sw.count)-1;t.hp=Math.max(1,t.max*sw.hpRate);t.wingSaved=true;note(t,'여섯 날개!','#ffe08a');S.fx.push({side:t.side,x:savior.x,y:savior.y,tx:t.x,ty:t.y,life:.65,col:'#ffe08a',w:3})}
 }
 emberSave(t);
 if(t.base&&wasHp>t.hp)oathBaseHit(1-t.side);
 if(t.hp<=0&&!t.phantom&&!t.reborn&&!t.suicide&&traitOf(t,'revive')){ // 종말의 짐승: 최초 치명상 시 3초 빈사 후 체력 40%로 각성 (침묵 중이면 미발동)
  t.hp=1;t.reborn=1;t.reviveT=UNITS[t.kind].revive.time;t.dash=null;cleanse(t);note(t,'치명상 치유 중!','#ff4a5a');castRite('beastWound',t.side,t.x,t.y,t.r+30,t.id)}
 if(d>0&&b&&b.mend)t.calm=0;
 if(d>0&&(t.base||b))questStructDmg(t.side,through,!!t.base);
 return d;
}
// 결계: 한동안 피해를 받지 않으면 체력을 조금씩 회복. t.calm: 마지막으로 피해를 받은 뒤 지난 시간. 라운드 중에만 흐름
function mendStep(towers,dt){for(const t of towers){const m=BUILDINGS[t.kind].mend;if(!m||t.hp<=0||t.hp>=t.max)continue;t.calm=(t.calm||0)+dt;if(t.calm>=m.after)t.hp=Math.min(t.max,t.hp+m.hp*PACE*mendRoll(t,'mend',dt)*healRate(t))}} // PACE: mendRoll이 나눈 것을 되돌려 실제 1초마다 회복하게 함
// 정해진 시간 동안만 남는 방어막. u.spark: u.shield 중에서 사라질 양, u.sparkT: 남은 시간. 다시 얻으면 더해지지 않고 새로 채워짐
function sparkUp(u,hp,time){hp*=shieldMul(u);u.shield=Math.max(0,(u.shield||0)-(u.spark||0))+hp;u.spark=hp;u.sparkT=time}
// 밀집: 매 순간 유닛마다 늘어난 빗나갈 확률(u.jam)과 적 유닛에게 받는 치명타 피해(u.mob)를 구함. 길은 상관없음
// 우리 환영은 세지 않지만 적의 환영은 보통 유닛처럼 셈. 은신한 적도 세지 않음. 화면에는 표시하지 않음
// 적은 r 안에 있거나, r 안의 우리 유닛을 공격하고 있으면(o.at, 거리와 관계없이) 셈. 사거리가 긴 적이 멀리서 쏜다는 이유로 빠지지 않게 함
const isFar=u=>UNITS[u.kind].range>=50;
function crowdStep(){
 const{r,free,far,near,most,crit,critMost}=CROWD,all=S.units.filter(u=>u.hp>0&&!isOrb(u));
 for(const u of all){
  let same=0,more=0,mates=0; // same: 전투 중인(사거리 안에 겨눈 적이 있는, u.fighting) 같은 종류의 아군 수(자신 포함), mates: 아군 유닛 수(자신 포함), more: 아군 유닛 수(자신 포함) - 적 유닛 수
  const hits=o=>o.side!==u.side&&!o.phantom&&!!UNITS[o.at?.kind]&&o.at.side===u.side&&dist(o.at,u)<=r;
  for(const o of all){if(o!==u&&dist(o,u)>r&&!hits(o))continue;
   if(o.side!==u.side){if(!(o.veil>0))more--}
   else if(o===u||!o.phantom){more++;mates++;if((o===u||o.fighting)&&isFar(o)===isFar(u))same++}}
  u.jam=Math.min(most-ROLL.miss,Math.max(0,same-free)*(isFar(u)?far:near));u.mob=mates>1?Math.min(critMost,Math.max(0,more)*crit):0} // 혼자 있는 유닛은 늘어나지 않음
}
// 근접 유닛은 공중 유닛을 공격할 수 없음 (건물, 본부, 드래곤, 원거리 유닛은 가능)
const airUnit=u=>!!UNITS[u.kind]&&!(u.net>0)&&(!!UNITS[u.kind].air||gearOf(u,'air')>0); // 원래 공중 유닛이거나, 공중부양 빗자루를 탄 유닛
const flyer=u=>!!UNITS[u.kind]&&(!!UNITS[u.kind].air||gearOf(u,'air')>0); // 원래 공중 유닛이거나 빗자루를 탄 유닛(포획 그물로 추락한 상태 포함)
const airTempo=u=>{if(!u.at||!flyer(u.at)||u.side===u.at.side)return 1;const qs=S.p[u.side]?.quests;return(qs?.skywatch?.done?1+QUESTS.skywatch.haste:1)*(qs?.harmbird?.done&&u.at.net>0?1+QUESTS.harmbird.haste:1)};
const canHit=(u,t)=>!(airUnit(t)&&UNITS[u.kind].range<50&&!UNITS[u.kind].antiAir)&&!((UNITS[u.kind].volley||UNITS[u.kind].razer)&&UNITS[t.kind]); // 대천사는 근접이지만 공중 유닛도 공격함. 공성탑은 유닛을 공격하지 않음
// 공중 유닛은 목책을 공격하지 않고 넘어감 (성벽과 결계에는 막힘)
const fliesOver=(u,t)=>airUnit(u)&&(!!BUILDINGS[t.kind].low||isHawk(u)&&!!BUILDINGS[t.kind].wall); // 매 홰의 매만 모든 설치물을 넘어감
// 무덤: 성국 유닛이 죽은 자리에 생기고 다음 라운드 시작에 사라짐. 역병에 걸린 채 죽은 적은(상대가 성국이어도) 역병을 건 쪽의 아군 무덤만 남김. 어느 진영의 무덤이든 쓸 수 있음
function leaveGraves(){
 for(const u of S.units){
  const sin=u.hp<=0&&sinful(u);if(sin)sinEnergy(u);
  if(u.hp>0||u.phantom||u.gated||u.revived||u.cloned||u.eaten||u.turned||u.merc!==undefined||UNITS[u.kind].summon||UNITS[u.kind].sacred)continue;
  if(u.plagued)S.graves.push({id:newId(),x:u.x,y:u.y,lane:u.lane,side:1-u.side,kind:u.kind,fromPlague:true});
  else if(S.p[u.side].nation=='holy')S.graves.push({id:newId(),x:u.x,y:u.y,lane:u.lane,side:u.side,kind:u.kind,...(sin?{sin:UNITS[u.kind].sin.wait}:{})});
 }
} // side, kind: 묻힌 유닛 (부활에 씀). sin: 배교자가 배신하기까지 남은 시간 (faith.js의 sinStep)
// 되살리기로 일으킬 무덤: 가운데에서 가까운 것부터 SPELLS.raise.cap개까지
const raiseList=(x,y)=>gravesIn(x,y,SPELLS.raise.r).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y})).slice(0,SPELLS.raise.cap);
function raiseGraves(side,list){spendGraves(list);for(const q of list){sortie(side,'skeleton',q.lane,q.x,q.y);if(typeof balLogSkel==='function')balLogSkel(side)}usedGraves(side,list.length)}
// 빙결: 적 유닛을 느리게 함. 건물과 설치물에도 걸리지만 느려지지는 않음(본부와 드래곤에는 걸리지 않음). 겹치지 않고 시간만 다시 셈. thaw는 화염에 맞은 뒤 빙결을 풂(빗나가면 풀리지 않음)
function chillUp(t,time=CHILL.time,fromSpell=false){
 const unit=UNITS[t.kind],side=1-t.side;if(!unit&&!BUILDINGS[t.kind]||t.hp<=0||t.iso>0||t.miracle>0||typeof hasLeadWard=='function'&&hasLeadWard(t))return;
 time*=mercyMul(side);const more=time-Math.max(0,t.chill||0);
 if(more>0){t.chill=time;questStep(side,(g,n)=>g.type=='chill'?n+more:n)} // 더 길게 남은 빙결은 줄이지 않음
 if(fromSpell&&unit&&t.side!==side)spellBreakTrigger(t.side);
 if(unit&&iced(side)&&Math.random()<FROST.rate)stunUp(side,t,FROST.stun);
}
function stunUp(side,t,time){if(!(t.stun>time*mercyMul(side)))daze(side,t,'stun',time)} // 더 길게 남은 기절은 줄이지 않음
// 화상: 걸린 적은 PACE초마다 화염 속성 피해를 받고 회복량이 줄어듦. 다시 걸리면 시간만 다시 셈. t.flame: 남은 시간
// t.flameBy: 마지막으로 불을 붙인 진영 (중립 몬스터가 화상으로 받은 피해를 그 진영이 준 것으로 셈)
function kindle(t,side){if(t.hp<=0||t.iso>0||typeof hasLeadWard=='function'&&hasLeadWard(t))return;if(!(t.flame>0))t.flameTick=0;t.flame=BURN.time;t.flameBy=side}
const healRate=t=>(t.flame>0?BURN.heal:1)*(t.base||t.side===undefined?1:devoutMul(t.side))*(UNITS[t.kind]&&inWaste(t)?SPELLS.wasteland.cut:1); // 받는 회복량의 배수. 회복하는 것을 새로 만들 때 healUnit과 healBase를 거치지 않으면 직접 곱할 것
function igniteStep(towers,dt){
 const{dmg,raze,vsChill}=BURN;
 for(const t of[...S.units,...towers,S.p[0].base,S.p[1].base,...wilds()]){
  if(!(t.flame>0)||t.hp<=0)continue;t.flame-=dt;t.flameTick+=dt;if(t.flame<=1e-6){t.flame=0;t.flared=true}if(t.flameTick<PACE-.001)continue;
  t.flameTick=0;scorch(t,(t.base||BUILDINGS[t.kind]?raze:dmg)*(t.chill>0?vsChill:1),false,'fire',{k:'fire',w:.6,soft:true,who:t.flameBy})}
 flareStep(towers);
}
// '화염 숙련': 화상이 끝나거나, 화상에 걸린 채로 쓰러지면 폭발해 그 진영의 유닛, 구조물, 본부에 피해. 폭발은 화상을 입히지 않지만, 폭발로 쓰러진 적이 화상에 걸려 있었으면 이어서 폭발함
function flareStep(towers){
 const all=[...S.units,...towers,S.p[0].base,S.p[1].base];let t;
 while(t=all.find(o=>o.flared||o.flame>0&&o.hp<=0)){
  t.flared=false;if(t.hp<=0)t.flame=0;const pop=t.popped;t.popped=false;if(!pop&&!S.p[1-t.side].quests.firemaster?.done)continue; // popped: 잿더미 지팡이
  for(const o of all)if(o.side===t.side&&o.hp>0&&dist(o,t)<EMBER.r+o.r)scorch(o,EMBER.dmg,false,'fire',{k:'fire',from:o===t?null:t});
  S.fx.push({boom:true,x:t.x,y:t.y,r:EMBER.r,life:.6,full:.6,side:1-t.side})}
 for(const o of wilds())o.flared=false; // 중립 몬스터는 적이 아니라서 폭발하지 않음
}
// '비전 연마'를 완료했는지
const arcane=side=>!!S.p[side]?.quests.arcanemaster?.done;
// 비전 주문의 피해. '비전 연마'를 완료했으면 피해를 입은 적 유닛의 에너지를 없앰 (불멸이거나 면역이라 피해가 없으면 그대로). 새 비전 피해 주문도 scorch 대신 이것을 쓸 것
function arcaneHurt(side,t,n,by){const hits=t.hp>0&&!(t.miracle>0)&&!immune(t);scorch(t,n,true,'',by);if(hits&&arcane(side)&&UNITS[t.kind]?.skill)t.energy=0}
function thaw(t){if(t.chill>0){t.chill=0;note(t,'해빙!','#ff9d2e')}}
// 연쇄 번개: 보이는 적 중 가장 가까운 1명에게서 시작해, 닿는 적이 없을 때까지 가까운 적으로 번짐. 한 적은 한 번만 맞음. 맞을 적이 없으면 false
// 연쇄 번개: 누른 곳에서 r 안의 가장 가까운, first인 적부터 차례로 맞을 유닛들. chainDmg는 i번째(0부터) 적이 받는 피해
const chainDmg=i=>Math.min(SPELLS.chain.max,SPELLS.chain.dmg+SPELLS.chain.grow*i);
function chainPath(list,x,y,first=()=>true){
 const sp=SPELLS.chain,left=[...list],path=[];let at={x,y};
 for(;;){const t=left.filter(u=>path.length?dist(u,at)<=sp.jump:dist(u,at)<sp.r+u.r&&first(u)).sort((a,b)=>dist(a,at)-dist(b,at))[0];if(!t)return path;path.push(t);left.splice(left.indexOf(t),1);at=t}
}
function chainBolt(side,x,y,mix){
 const eye=eyes(side),path=chainPath(S.units.filter(u=>u.side!=side&&u.hp>0),x,y,u=>seenBy(eye,u)).map(t=>({t,x:t.x,y:t.y}));
 const cut=path.findIndex(({t},i)=>{const p=i?path[i-1]:{x:t.x,y:t.y-60};return riftTake(t,side,p,{n:chainDmg(i),k:'arcane',mix})}),end=path.length; // 입구에 빨려 들면 그곳에서 끊김
 if(cut>=0)path.length=cut;
 path.forEach(({t},i)=>{const from=i?path[i-1]:null;arcaneHurt(side,t,chainDmg(i),{k:'spark',from,lag:Math.min(.5,.02+i*.05)});fuseHit(side,t,mix);const p=chainDmg(i)/SPELLS.chain.max;castRite('chainArc',side,from?from.x:t.x,from?from.y:t.y,t.r,0,{i,p,...(from?{tx:t.x,ty:t.y}:{})})}); // 번질수록 굵어짐. 모양은 ritefx.js, 시각은 그곳의 chainLag와 같게
 return end>0;
}
// 공간 이동: 옮길 수 있는 유닛, 옮겨 갈 자리(지금 길에서의 위치 비율과 같은 곳), 실제로 옮기기. 상자를 든 유닛은 지름길로 돌아가게 되므로 제외
const canWarp=(side,u)=>u.side===side&&u.hp>0&&!u.chest&&!u.anchor&&!isOrb(u)&&!isHawk(u);
const warpList=(side,x,y)=>blessed(side,'push',x,y).filter(u=>canWarp(side,u));
// 아랫길로는 한가운데까지만
function warpSpot(u,to){const L=len(to),s=Math.max(40,Math.min(L-40,project(u.lane,u)/len(u.lane)*L)),most=LOW_MID-LOW.hold,q=point(to,to!==LOW.lane?s:u.side?Math.max(L-most,s):Math.min(most,s));return{x:q.x+u.off.x,y:q.y+u.off.y}}
function warp(f){
 for(const u of f.units){if(!S.units.includes(u)||!canWarp(f.side,u)||u.lane===f.to)continue;
  const q=warpSpot(u,f.to);for(const p of[{x:u.x,y:u.y},q])S.fx.push({side:f.side,x:p.x,y:p.y,r:u.r+14,life:.5,line:SPELLS.push.line,fill:SPELLS.push.fill});
  Object.assign(u,q,{lane:f.to,stand:null,school:null,face:null,past:undefined});mirage(u)} // past: 순간이동으로 거점을 넘은 것은 차지한 것으로 치지 않음
}
// 적이 부은 기름 웅덩이 위에 있는 지상 유닛인지와, 그때 받는 불 피해의 배수. 겹쳐도 한 번만
const oiled=u=>S.hells.some(z=>z.oil&&z.side!==u.side&&inHell(z,u))&&!!UNITS[u.kind]&&!airUnit(u);
const oilBurn=t=>oiled(t)?SPELLS.oil.burn:1;
// 포획 그물이 본부에서 날아가는 데 걸리는 시간
const netTime=(side,p)=>SPELLS.net.fall+dist(S.p[side].base,p)/SPELLS.net.speed;
// 그물이 떨어짐: 범위 안의 적 유닛을 모두 속박. 공중 유닛은 땅에 떨어짐(airUnit)
function netLand({side,x,y,tg}){
 const sp=SPELLS.net;castRite('netted',side,x,y,sp.blast);
 for(const u of S.units){if(u.side===side||u.hp<=0||u.miracle>0||dist(u,{x,y})>=sp.blast+u.r)continue;
  if(typeof hasLeadWard=='function'&&hasLeadWard(u)){note(u,'차폐 면역','#c8f2ff');continue}
  if(airUnit(u))note(u,'추락!',sp.line);const mt=sp.time*mercyMul(side);u.root=Math.max(u.root||0,mt);u.net=Math.max(u.net||0,mt);u.netBy=side;u.netSpell=true;if(u===tg)u.netMain=true;reveal(u);snared(side,u);spellBreakTrigger(u.side)}
}
// 자거나 기절해서 아무것도 못 하는 유닛
const stopped=u=>u.sleep>0||u.stun>0&&!(u.rush>0)||u.bound>0||u.iso>0||u.encase>0; // bound: 풀려난 악마가 깨어나기를 기다리는 중. 전력 질주 중에는 기절 무시
const snareCrit=t=>!!UNITS[t.kind]?.snareCrit&&(stopped(t)||t.root>0); // 광신도: 이동 불가 상태일 때 받는 공격이 반드시 치명타
// 지도 위에 잠깐 뜨는 글자
function note(o,text,col){S.fx.push({x:o.x,y:o.y,text,col,life:1})}
// 피해 굴림. 확률과 배수는 config.js의 ROLL. 게임의 모든 피해는 swing, strike(공격)나 scorch(주문, 스킬, 폭발, 불)를 거침
const dice=()=>(rand(6)+rand(6)+2)/7;
// 회복 굴림: 적힌 회복량은 평균값이고, 피해와 같은 주사위(0.29~1.71배)만 곱함. 한 번에 회복하는 것은 n*dice(), 계속 회복하는 것은 1초 회복량*mendRoll(대상, 종류, dt)로 PACE초마다 새로 굴림 (회복 속도도 PACE로 나뉨)
function mendRoll(o,key,dt){const m=o.mending||(o.mending={}),f=m[key]||(m[key]={t:0,k:1});dt/=PACE;if(f.t<=1e-6){f.t+=1;f.k=dice()}f.t-=dt;return f.k*dt}
let rolled=1; // 마지막 명중 굴림의 결과(배수). 타격 이펙트(battle.js의 clash)에만 씀
const rollHit=(crit,hard,miss)=>{const r=Math.random();return r>=1-crit?ROLL.crit:r<miss?0:r>=1-crit-hard?ROLL.hard:1}; // crit이 1이면 빗나가지 않음
const rollSave=()=>{const r=Math.random();return r<ROLL.save?ROLL.low:r>=1-ROLL.save?ROLL.high:1};
// 공격 피해: 기사는 받을 때마다 일정량 감소 (화염구 같은 주문은 scorch를 써서 감소 없음). n과 k는 hurt와 같음
function hit(t,n,k,refBy=null,who){const u=UNITS[t.kind];n=Math.max(0,n-(traitOf(t,'armor')||0));const d=hurt(t,u&&inAura(t)?n*UNITS.commander.skill.aura.guard:n,k,refBy,who);if(traitOf(t,'rage'))t.rage=(t.rage||0)+u.rage;return d}
// 공격받은 유닛은 아주 잠깐 느려짐(battle.js의 walk). 빗나간 공격도 셈. u.jolt: 남은 시간, u.steady: 다시 느려질 수 있을 때까지의 시간
function jolt(t){if(UNITS[t.kind]&&!(t.steady>0)){t.jolt=HIT_SLOW.time;t.steady=HIT_SLOW.every}}
// 공격 한 번(유닛, 건물, 본부, 드래곤). 빗나가면 아무 일도 없고 false. 빙결이나 기절처럼 맞은 뒤의 효과는 true일 때만 줄 것
// miss: 빗나갈 확률. ROLL.miss에, 유닛은 밀집으로 늘어난 만큼(u.jam), 원거리 유닛이 찰흙 골렘과 룬 골렘을 공격할 때는 UNITS의 dodge를 더함. 휠윈드를 도는 유닛은 누가 공격하든 더 잘 피함
// side: 공격한 진영 (드래곤은 없음), harsh: 치명타일 때 더 곱하는 값 (밀집. 유닛의 공격에만)
// els: 피해의 속성 목록 (fire, ice). 후퇴하는 유닛은 누가 공격하든 치명타를 더 잘 맞음
function swing(t,n,crit,hard,miss,side,harsh,el1,el2,refBy=null){
 const els=[el1,el2];
 jolt(t);if(BUILDINGS[t.kind])t.struck=BUILD.calm; // 빗나간 공격도 건설을 멈춤
 if(typeof hasLeadWard=='function'&&hasLeadWard(t)){
  if(els.some(Boolean)&&t.leadWard>=2){note(t,'속성 면역','#c8f2ff');return false}
 }
 if(els.includes('fire'))n*=oilBurn(t);
 const r=rolled=rollHit(crit+(t.retreat?TACTICS.retreat.crit:0),hard,miss+(t.whirl>0&&!stopped(t)?SPELLS.whirl.dodge:0));if(!r){note(t,'빗나감','#c3ccd8');return false}
 if(typeof hasLeadWard=='function'&&hasLeadWard(t)){t.leadWard=0;if(t.shield===1&&!(t.spark>0))t.shield=0;note(t,'차폐 해제','#c8f2ff')}
 const big=r===ROLL.crit,P=S.p[side],full=r*(big&&P?.quests.critmax?.done?CRIT_BOOST:1)*(big?harsh:1),plate=big&&traitOf(t,'plate')||0,d=(elemHit=els.some(Boolean),shieldBite=sunderOf(refBy),hit)(t,n*(plate?1+(full-1)*(1-plate):full),dice(),refBy,side); // plate: 중갑 보병은 치명타로 늘어난 만큼만 줄여 받음
 tally(t,d,els);flockHit(refBy,t,d);
 if(P)spellBreakDmg(side,t,d);
 if(typeof balLogDmg==='function'&&side!==undefined)balLogDmg(side,d,false);
 if(big){note(t,'치명타! '+Math.round(d),'#ffb03a');if(P)questStep(side,(g,v)=>g.type=='crit'?v+d:v)}
 return true;
}
// 건물과 본부(b)의 공격. sure: 반드시 치명타, from: 다른 곳에서 번진 피해면 그 가운데(타격 이펙트에만 씀)
function shot(b,t,atk,sure,el,from){
 if((!from||from===b)&&S.rifts.length&&!BUILDINGS[b.kind]?.wake&&riftShot(b,t,atk,sure,el)){b.lost=t;return false}b.lost=null; // 뫼비우스 궤도기구의 입구가 빨아들임
 const alive=t.hp>0,guarded=t.shield>0||t.miracle>0&&t.hp<=1.01,ok=swing(t,atk*farGuard(t),sure||snareCrit(t)?1:CRIT,ROLL.hardTower,ROLL.miss,b.side,1,el,undefined,b);resent(t,b);
 if(alive&&t.hp<=0&&(BUILDINGS[b.kind]?.atk||BUILDINGS[b.kind]?.rocket||BUILDINGS[b.kind]?.bomb)&&flyer(t)&&!t.phantom&&b.side!==t.side)questStep(b.side,(g,v)=>g.type=='airKill'?v+1:v);
 clash(b,t,guarded,t.hp<=0,atk,el,from);return ok;
}
// 속성 피해를 퀘스트에 셈. 화상을 입히는 피해와 화상은 화염(fire), 빙결을 입히는 피해는 냉기(ice). 화면에 뜨는 숫자 그대로 셈 (남은 체력보다 큰 피해도 그대로)
function tally(t,d,els){if(t.neutral)return;if(flyer(t)&&t.net>0&&d>0)questStep(1-t.side,(g,n)=>g.type=='netAirDmg'?n+d:n);if(els.some(Boolean))questStep(1-t.side,(g,n)=>g.type=='elem'&&els.includes(g.el)?n+d*(BUILDINGS[t.kind]&&g.raze||1):n)}
// 주문, 스킬, 폭발, 불: 빗나가지 않고 대상마다 저항 굴림과 피해 굴림을 따로 함 (불멸 중에는 hurt에서 체력 1 이하로 내려가지 않음). show: 준 피해를 숫자로 보여 줌
const immune=t=>!!traitOf(t,'immune'); // 가고일: 주문과 스킬의 피해를 받지 않음. 공격은 그대로 받음
// by.who: 때린 진영(없으면 by.side, by.from의 진영). 중립 몬스터를 맞힐 수 있는 것은 셋 중 하나로 넘길 것. by.firm: 저항해도 피해가 줄지 않음 (푸른 불꽃)
function scorch(t,n,show,el,by,extra){ // el: 피해의 속성, by: 타격 이펙트 {k:무기, 그 밖은 battle.js의 mark와 같음}, extra: 투사체 등 추가 정보
 if(t.hp<=0||t.reborn===1)return;
 if(by&&by.from&&UNITS[by.from.kind]&&t.side!==undefined&&t.lane!==undefined&&by.from.side!==t.side&&typeof leadWardCharge=='function')leadWardCharge(t.side,t.lane,BUILDINGS.leadtower.lead.skillFlat);
 if(typeof hasLeadWard=='function'&&hasLeadWard(t)){if(by)mark(t,by.k,{w:.6,...by,guarded:true},extra);if(show)note(t,'차폐 면역','#c8f2ff');return}
 if(immune(t)){if(by)mark(t,by.k,{w:.75,...by,guarded:true},extra);if(show)note(t,'면역','#c3ccd8');return}
 const sg=traitOf(t,'spellGuard');if(sg)n*=sg; // 종말의 짐승: 주문·스킬 피해 감소
 const sbCut=UNITS[t.kind]&&S.p[t.side]?.quests.spellbreak?.done&&kingdomBuffed(t)?QUESTS.spellbreak.guard:0; // 주문 돌파: 왕국 버프 주문 지속 중 받는 주문·스킬 피해 -20%
 const leadCut=typeof leadTowerResist=='function'?leadTowerResist(t,by):0; // 납 차폐탑: 저항 발동 시 -50%, 주문 돌파와 합산 상한 -50%
 const totalCut=Math.min(.50,sbCut+leadCut);if(totalCut>0)n*=1-totalCut;
 if(el=='fire'||by?.k=='fire')n*=oilBurn(t);
 const gearCut=gearOf(t,'skillCut');if(gearCut&&bySkill(t,by))n*=1-gearCut; // 불씨 방패
 const save=rollSave(),r=by?.firm?Math.max(1,save):save,guarded=t.shield>0||t.elw>0||t.vowed>0||t.miracle>0&&t.hp<=1.01,d=(elemHit=el=='fire'||el=='ice'||['fire','frost','arcane','spark'].includes(by?.k),shieldBite=sunderOf(by?.from),hurt)(t,n*r,dice(),null,by?.who??by?.side??by?.from?.side);tally(t,d,[el]);
 if(typeof balLogDmg==='function'&&by&&by.side!==undefined)balLogDmg(by.side,d,!!by.quake);
 if(by&&by.side!==undefined&&by.side!==t.side)spellBreakDmg(by.side,t,d);
 if(el=='fire'&&by&&by.k=='fire'&&by.side!==undefined&&by.side!==t.side&&UNITS[t.kind])spellBreakTrigger(t.side);
 if(by)mark(t,by.k,{w:blowWeight(n*r),res:r>1?'hard':'hit',...by,guarded,dead:t.hp<=0},extra);
 if(show)note(t,(r<1?'저항 ':r>1?'약점! ':'')+Math.round(d),r<1?'#c3ccd8':r>1?'#ff7a5c':'#ffe9c0');
 if(t.stigma>0&&by&&(by.foot||by.from&&UNITS[by.from.kind]&&by.from.side!==t.side))branded(t,1-t.side); // 유닛의 스킬로도 성흔이 터짐
}
// 화염 장벽이 설 자리(길 가운데와 방향). 쓸 수 없으면 까닭을 글로 돌려줌
function firewallSpot(side,x,y){
 const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];
 if(n.d>SPELLS.firewall.r*laneK(n.l))return'화염 장벽은 길 위에만 세울 수 있습니다. 길 위를 누르세요.';
 const q=onLane(n.l,{x,y});
 if(nulled(side,q))return'상대의 무효화 영역 안에는 주문을 쓸 수 없습니다.';
 return litLong(side,q)?q:'시야가 '+secs(SPELLS.firewall.lit)+' 이상 이어진 곳에만 쓸 수 있습니다.';
}
// 생명력 흡수: 실제로 준 피해 n의 k배를 회복 (죄악 50% 반영)
function drainHeal(u,n,k){if(!(k>0)||!(n>0))return;const got=healUnit(u,n*k);if(got>0)gainCrimson(u.side,got*.5)}
// 유닛(드래곤 포함)의 공격. 빗나가면 false
function strike(u,tg,atk,mult=1,sure=false,basic=true,el,from){ // sure: 반드시 치명타, basic: 기본 공격 (장인의 검, 결투의 비약이 적용됨), from: 다른 곳에서 번진 피해면 그 가운데
 const duel=basic&&u.duelCrit>0;if(duel){sure=true;u.duelCrit--}
 const birdDmg=UNITS[u.kind]&&flyer(tg)&&u.side!==tg.side&&S.p[u.side]?.quests.harmbird?.done?tg.max*QUESTS.harmbird.maxHp:0;
 const main=basic&&!from&&!!u.items&&!!UNITS[u.kind]&&tg===u.at,melt=main?gearOf(u,'melt'):0; // 3단계 장인 아이템은 기본 공격으로 겨눈 적에게만
 const n=(atk*mult+birdDmg+Math.max(0,tg.hp)*melt)*(UNITS[u.kind]?razeUp(u.side,tg):1)*bloodOf(u)*(u.cowed>0?TROVE.cards.dFear.weak:1)*(u.wither>0?SPELLS.wither.weak:1)*(u.hunger>0?1-u.hunger:1)*(UNITS[u.kind]?.range>=50?farGuard(tg):1),crit=sure||snareCrit(tg)?1:CRIT+preyCrit(u,tg)+(traitOf(u,'crit')||0)+(u.edge||0)+(u.gust||0)+BOON.crit*boon(u.side,'justice')+(UNITS[u.kind]?.race=='undead'?BOON.undead*boon(u.side,'forbidden'):0); // 금기된 타락: 언데드만
 if(!from){u.lost=null;if(S.rifts.length&&UNITS[u.kind]&&isFar(u)&&riftStrike(u,tg,UNITS[tg.kind]?n:n*power()/mult/razeUp(u.side,tg),crit>=1,el,u.ignite>0||melt>0)){u.lost=tg;return false}} // 뫼비우스 궤도기구의 입구가 빨아들임 (mobius.js). 건물에만 커지는 몫은 빼고 되돌림
 const alive=tg.hp>0,had=Math.max(0,tg.hp)+(tg.shield||0),guarded=tg.shield>0||tg.miracle>0&&tg.hp<=1.01;
 const broke=tg.shield>0||tg.elw>0;
 const ok=swing(tg,n,crit,ROLL.hardUnit,ROLL.miss+(u.jam||0)+(UNITS[u.kind]?.range>=50&&traitOf(tg,'dodge')||0),u.side,UNITS[u.kind]?1+(tg.mob||0):1,el,(u.ignite>0||melt>0)&&'fire',u);const roll=rolled;clash(u,tg,guarded,alive&&tg.hp<=0,atk*mult,el,from); // 타격 이펙트와 소리
 runePulse(u,tg);
 if(basic&&UNITS[u.kind]&&BUILDINGS[tg.kind]?.wake&&u.side!==tg.side&&u.lane===tg.lane&&!u.phantom&&(!tg.poke||!S.units.includes(tg.poke)||tg.poke.hp<=0||tg.poke.veil>0))tg.poke=u;
 if(UNITS[u.kind]&&u.side!==tg.side&&!tg.phantom&&gearWith(tg,'scald'))kindle(u,tg.side); // 불씨 방패: 빗나간 공격도 셈
 if(!ok)return false;
 if(broke&&sunderOf(u)>1)castRite('shardburst',u.side,tg.x,tg.y,(tg.r||22)+6,tg.id); // 보호막 파편
 if(tg.stigma>0&&UNITS[u.kind])branded(tg,u.side);
 if(u.ignite>0||melt)kindle(tg,u.side);
 if(alive&&tg.hp<=0){slain(u,tg);if(UNITS[u.kind]&&flyer(tg)&&!tg.phantom&&u.side!==tg.side)questStep(u.side,(g,v)=>g.type=='airKill'?v+1:v)}
 const b=BUILDINGS[tg.kind],me=UNITS[u.kind],drain=BOON.drain*boon(u.side,'forbidden')+(u.solo&&lone(u)?SOLO.drain:0)+(basic&&u.items?gearDrain(u):0)+(me&&S.p[u.side].blood>0?TROVE.cards.dBlood.drain:0);
 if(!me?.blast)drainHeal(u,had-Math.max(0,tg.hp)-(tg.shield||0),drain); // 금기된 타락, 일당백, 장인의 검의 생명력 흡수: 실제로 준 피해의 일부
 if(b&&b.tap&&!tg.build&&me&&gainPool(tg.side,b.tap))note(tg,'마나 +'+b.tap,'#8fc8ff');
 if(main){gearHit(u,tg,UNITS[tg.kind]?n*roll:atk*power()*roll);rolled=roll} // 투석기의 건물 추가 피해와 쇳물 융해자의 추가 피해는, 건물을 때렸을 때 주변의 유닛에게 이어지지 않음
 return true;
}
// 룬 장벽 t가 적 유닛 u에게 공격받음(빗나가도): 에너지가 가득하면 u가 선 곳을 가운데로 길을 가로지르는 띠 안의 적 유닛 모두에게 피해를 주고, 아니면 에너지가 조금 참
function runePulse(u,t){
 const p=BUILDINGS[t.kind]?.pulse;if(!p||!UNITS[u.kind]||!built(t)||t.numb>0)return;
 if((t.charge||0)<ENERGY.max-1e-6){t.charge=Math.min(ENERGY.max,(t.charge||0)+p.hit*(typeof leadEnergyMul=='function'?leadEnergyMul(t):1));return}
 const d=t.dir,at=along(t,u),x=t.x+d.x*at,y=t.y+d.y*at,wide=WALL_W*laneK(t.lane);t.charge=0;
 castRite('pulse',t.side,x,y,p.deep,0,{tx:x-d.y*wide,ty:y+d.x*wide});
 for(const o of S.units)if(o.side!==t.side&&o.hp>0&&o.lane===t.lane&&!isOrb(o)&&Math.abs(along(t,o)-at)<=p.deep+o.r)scorch(o,p.dmg,true,'',{k:'arcane',from:t,side:t.side});
}
const manaMax=P=>P.capped?PEACE.mana:P.quests.condense?.done?CONDENSE.mana:NATIONS[P.nation].mana?.max||0; // 마나의 최대치. '마나 압축'을 완료하면 늘어남
// 진영의 마나. 최대치를 넘는 만큼은 사라지고, 라운드가 바뀌어도 유지됨. 실제로 얻은 양을 돌려줌
function gainPool(side,n){const P=S.p[side],m=NATIONS[P.nation].mana;if(!m)return 0;const was=P.mana;P.mana=Math.min(manaMax(P),was+n);const got=P.mana-was;questMana(side);return got}
// 턴이 시작될 때 얻는 마나. '마나 순환'을 완료했고 마나가 적으면 더 얻고, '비늘 채집'을 완료하면 늘 더 얻음
const turnMana=side=>{const P=S.p[side],n=NATIONS[P.nation].mana?.turn||0;return n&&n+(P.quests.manaflow?.done&&P.mana<=MANA_FLOW.below?MANA_FLOW.mana:0)+(P.quests.drakestudy?.done?DRAKE.mana:0)};
// 룬 장벽: 이 진영이 주문을 쓸 때마다 체력을 회복 (회복 굴림)
// 턴이 시작될 때 제자리에 굳어 있는 수호상의 체력 회복. 깨어나 있으면(home이 있으면) 회복하지 않음
function stoneRest(side){for(const t of S.p[side].towers){const h=BUILDINGS[t.kind].wake?.heal||BUILDINGS[t.kind].weep?.rest;if(!h||!built(t)||t.home||t.hp>=t.max)continue;const n=Math.min(t.max-t.hp,h*dice()*healRate(t));t.hp+=n;rung(t.side,t.lane);note(t,'+'+Math.ceil(n),'#8df09a')}}
function regrow(side){for(const t of S.p[side].towers){const{regrow:h,pulse}=BUILDINGS[t.kind];if(!h||!built(t))continue;if(pulse)t.charge=Math.min(ENERGY.max,(t.charge||0)+pulse.cast);if(t.hp>=t.max)continue;const n=Math.min(t.max-t.hp,h*dice()*healRate(t));t.hp+=n;note(t,'+'+Math.ceil(n),'#8df09a');questMend(side,n)}}
const overloaded=(P,k)=>!SPELLS[k].ult&&!!SPELLS[k].el&&P.last===SPELLS[k].el;
const isFree=(P,k)=>!SPELLS[k].ult&&(!!P.free&&!!SPELLS[k].mana&&!P.free.used.includes(k)||inkFree(P,k)); // 마력 폭주 또는 비술 잉크로 마나가 들지 않는 주문인지
// 지금 k를 쓰면 과부하로 더 드는 마나의 비율 (0이면 과부하 없음)
// '아무튼 비살상임'을 지키는 동안 비전투 주문은 조금씩만 늘고, 어긴 뒤 한동안은 모든 주문이 몇 단계 높아짐(P.fine)
const overRate=(P,k)=>{const n=heatOf(P,k)+(P.fine>0?PEACE.fine.heat:0);return!n?0:peaceCalm(P,k)?Math.min(PEACE.ease.max,PEACE.ease.rate*n):Math.min(OVERLOAD.max,OVERLOAD.base*2**(n-1))};
// 원소 융합: 지금 k를 쓰면 붙을 직전 속성 (발동하지 않으면 null). P.prior: 직전에 쓴 주문의 속성. P.last와 같지만 마력 폭주로 공짜로 쓴 주문은 기록하지 않음
// 궁극기와, 마력 폭주나 비술 잉크로 공짜인 주문은 발동하지 않음. loan: 1회용 주문으로 쓰는지 (마나는 들지 않고 효과만 붙음)
const fuseOf=(P,k,loan)=>{const sp=SPELLS[k];return fusionOn(P)&&P.prior&&sp.el&&!sp.ult&&P.prior!==sp.el&&(loan||!isFree(P,k))?P.prior:null};
// 원소 융합으로 맞은 적에게 화상이나 빙결을 걺. mix: cast에서 정해져 S.falls와 S.hells의 mix로 이어지는 직전 속성
function fuseHit(side,t,mix){
 if(t.hp<=0||t.side===side)return;
 if(mix=='fire'){kindle(t,side);if(UNITS[t.kind]&&t.flame>0)spellBreakTrigger(t.side)}else if(mix=='ice')chillUp(t,CHILL.time,true);
}
const manaCost=(P,k,plain)=>SPELLS[k].ult?Math.min(SPELLS[k].mana,manaMax(P)):!plain&&isFree(P,k)?0:Math.max((peaceCut(P,k)||fuseOf(P,k))&&SPELLS[k].mana?1:0,Math.round((SPELLS[k].mana||0)*(1-peaceCut(P,k))*(fuseOf(P,k)?1-APEX.cut:1)*(SPELLS[k].el=='ice'&&P.quests.frostmaster?.done?FROST.mana:1)*(plain?1:1+overRate(P,k)))); // plain: 과부하를 빼고 셈
// P.heat: 같은 속성을 이어 써서 과부하된 횟수. 다른 속성의 주문을 쓰거나 라운드가 끝나면 0. heatOf는 지금 k를 쓰면 될 횟수
const heatOf=(P,k)=>overloaded(P,k)?P.heat+1:0;
const boltDmg=P=>SPELLS.bolt.dmg*2**Math.min(SPELLS.bolt.heatMax,heatOf(P,'bolt')); // 마나탄: 과부하 1번마다 피해 2배 (heatMax번까지)
const hasMana=(P,k)=>P.mana>=manaCost(P,k);
const spellReady=(P,k)=>P.loan===k||canTry(P,k)&&hasMana(P,k)&&(spellLeft(P,k)>0||inkFree(P,k))&&P.spells[k].some(c=>c<=0);
// 다다음 턴 시작까지 남은 시간. 마지막 턴에는 다음 턴이 없으므로 TURN초마다 턴이 바뀌는 것으로 계산
const holdTime=()=>(S.t>0?S.t:(S.t%TURN+TURN)%TURN)+TURN;
// 휠윈드를 받을 수 있는 유닛: 근접 유닛만. 자폭하는 광신도, 공격하지 않는 환영과 상자를 든 유닛, 이미 돌고 있는 유닛은 제외
const canWhirl=u=>UNITS[u.kind].range<50&&!isHawk(u)&&!UNITS[u.kind].cargo&&!UNITS[u.kind].blast&&!u.phantom&&!u.chest&&!(u.whirl>0)&&!(u.breath>0)&&!u.retreat;
// 아군 주문을 (x,y)에 쓸 때 효과를 받을 유닛. single이면 가장 가까운 1명, most가 있으면 가까운 순서로 그만큼
const towerRate=t=>(t.haste>0?SPELLS.haste.rate:1)*(t.tuned?1+UNITS.artisan.tend.haste:1);
// 시간 가속이 적용되는 건물: 완성된 아군 건물(설치물 제외) 중 공격·에너지·고리 효과가 있는 건물 최대 towerMost개
const hasteable=t=>{const b=BUILDINGS[t.kind];return!!b&&!b.wall&&built(t)&&(!!gunOf(t).atk||!!b.shove||t.as=='moon'||!!b.knell||!!b.warp||!!b.bomb||!!b.mortar||!!b.rocket||!!b.cloud||starDone(t.side)&&RING_PLANETS.includes(t.kind))};
const hasteTowers=(side,x,y)=>{const sp=SPELLS.haste,at={x,y};return S.p[side].towers.filter(t=>hasteable(t)&&dist(t,at)<sp.r+t.r).sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,sp.towerMost)};
function blessed(side,k,x,y){
 const sp=SPELLS[k],at={x,y},list=S.units.filter(u=>u.side==side&&u.hp>0&&!isOrb(u)&&!(u.iso>0)&&dist(u,at)<sp.r+u.r&&!(k=='sacrifice'&&(u.turned||u.hp<u.max-1e-6||UNITS[u.kind].sacred))&&!(k=='whirl'&&!canWhirl(u))&&!(k=='defile'&&!canDefile(u))&&!((k=='ignite'||k=='firearrow')&&(u.phantom||u.chest||UNITS[u.kind].star||k=='firearrow'&&!isFar(u)))&&!(k=='haste'&&u.phantom)&&!(k=='vanish'&&!canVanish(u))&&!(sp.single&&nulled(side,u)));
 const most=sp.single?1:sp.most;return most?list.sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,most):list;
}
// 치유를 (x,y)에 쓸 때 크게 회복할 1명 (main.r 안의 가장 가까운 아군. 상대의 무효화 영역 안에 있는 유닛은 제외). 없으면 undefined
const healMain=(side,x,y)=>{const at={x,y};return blessed(side,'heal',x,y).filter(u=>dist(u,at)<SPELLS.heal.main.r+u.r&&!nulled(side,u)).sort((a,b)=>dist(a,at)-dist(b,at))[0]};
// side의 상대가 만든 무효화 영역(S.nulls) 안인지. 영역 안을 가운데로 하는 주문과, 영역 안의 한 대상을 고르는 주문은 쓸 수 없음. 영역을 만든 진영은 그대로 쓸 수 있음
const nulled=(side,p)=>S.nulls.some(z=>z.side!==side&&dist(z,p)<z.r);
// 무효화: 가운데가 범위 안에 있는 적의 영역(지옥불, 지진, 눈보라, 성역, 발동을 기다리는 주문, 차원문)과 범위 안 지휘관의 오라를 없앰. 한 대상을 따라가는 마나탄과 포획 그물은 제외
function nullify(side,x,y){
 const sp=SPELLS.nullify,e=1-side,at={x,y},hit=z=>z.side===e&&!z.tg&&!MIRACLES[z.k]&&dist(z,at)<sp.r;let n=0;
 const wipe=z=>{n++;S.fx.push({side,x:z.x,y:z.y,text:'무효화!',col:'#e4ecff',life:1})};
 for(const k of['hells','rains','rifts','sanctums','gardens','falls','bushes','sights','sings']){S[k].filter(hit).forEach(wipe);S[k]=S[k].filter(z=>!hit(z))}
 const P=S.p[e];P.gates=P.gates.filter(l=>{const q=gateFront(e,l);return!q||dist(q,at)>=sp.r||wipe(q)});if(!P.gates.includes(P.modLane))P.modLane=null;
 for(const u of S.units)if(u.side===e&&u.aura>0&&dist(u,at)<sp.r+u.r){u.aura=0;wipe(u)}
 S.images=S.images.filter(u=>u.side!==e||dist(u,at)>=sp.r+u.r); // 궁정 광대의 환영상
 for(const u of S.units)if(u.side===e&&u.breath>0&&dist(u,at)<sp.r+u.r){u.breath=0;wipe(u)} // 끊긴 불 뿜기로는 아이템을 만들지 못함
 for(const u of S.units)if(u.side===e&&(u.shield>0||u.elw>0)&&dist(u,at)<sp.r+u.r){u.shield=u.spark=u.sparkT=u.elw=0;wipe(u)} // 방어막
 for(const t of S.p[e].towers)if(t.demolish>0&&dist(t,at)<sp.r){t.demolish=0;wipe(t)} // 초토화 작전 취소
 for(const t of S.p[side].towers)if(t.convert&&t.convert.by===e&&dist(t,at)<sp.r){t.convert=null;wipe(t)} // 개종 기도 취소
 S.nulls.push({side,x,y,r:sp.r,t:sp.time});
 if(n)tell(e,'상대의 무효화로 우리의 스킬 영역이나 주문 영역이 사라졌습니다.');
}
// 자식을 삼키는 토성: 삼킬 행성 t와 삼키는 토성 sat(중첩이 가장 많은 것, 같으면 가까운 것). 쓸 수 없으면 까닭(글)
const canSwallow=t=>RING_PLANETS.includes(t.kind)&&t.kind!='saturn'&&built(t)&&!t.convert&&t.hp>t.max*SPELLS.cronus.hp;
function swallowPick(side,x,y){
 const sp=SPELLS.cronus,at={x,y},own=S.p[side].towers,sats=own.filter(t=>t.kind=='saturn'&&built(t));if(!sats.length)return'완성된 시련의 토성이 있어야 합니다.';
 const near=own.filter(t=>RING_PLANETS.includes(t.kind)&&t.kind!='saturn'&&t.lane!==null&&dist(t,at)<sp.r+t.r).sort((a,b)=>dist(a,at)-dist(b,at));if(!near.length)return'토성에게 먹일 행성 근처를 누르세요.';
 const t=near.find(t=>canSwallow(t)&&!nulled(side,t));if(!t)return near[0].build?'아직 짓고 있는 행성은 먹일 수 없습니다.':near[0].hp<=near[0].max*sp.hp?'체력이 절반보다 많이 남은 행성만 먹일 수 있습니다.':'지금은 이 행성을 먹일 수 없습니다.';
 return{t,sat:sats.sort((a,b)=>(b.stock||0)-(a.stock||0)||dist(a,t)-dist(b,t))[0],n:t.kind=='moon'?sp.moon:sp.stack};
}
function swallow(side,{t,sat,n}){
 const P=S.p[side];P.undo=P.undo.filter(e=>e.o!==t);t.hp=0;t.demolished=true;sat.stock=(sat.stock||0)+n; // demolished: 재건, 용의 허물, 상대가 부순 건물로 세지 않음
 castRite('swallow',side,t.x,t.y,t.r+20,0,{tx:sat.x,ty:sat.y});note(sat,'중첩 +'+n,SPELLS.cronus.line);
 for(const u of S.units){const h=traitOf(u,'feast');if(!h||u.side!==side||u.hp<=0||u.phantom)continue;const got=healUnit(u,h*dice());if(got)note(u,'+'+Math.ceil(got),'#8df09a');addEnergy(u,ENERGY.max)} // 고리 파수꾼
}
// 심판의 십자가: (x,y)에서 가장 가까운 길의 방향으로 길게 섬. crossHits: 그 안에 든 유닛인지, judged: 맞을 적 유닛
const crossAt=(x,y)=>({x,y,...fireStrip(x,y)});
function crossHits(z,o){const{r,half,wide}=SPELLS.judgment,a=Math.abs(along(z,o)),b=Math.abs((o.x-z.x)*z.dir.y-(o.y-z.y)*z.dir.x);return a<=r+o.r&&b<=half+o.r||a<=half+o.r&&b<=wide+o.r}
const judged=(side,x,y)=>{const z=crossAt(x,y);return S.units.filter(u=>u.side!==side&&u.hp>0&&crossHits(z,u))};
// 방해 효과를 풂. 풀린 것이 있으면 true
const HAMPERS=['stun','sleep','root','net','chill','wither','silence','hush','dread','cowed','plague','brand','guilt','stigma','fissure'];
function cleanse(u,keys=HAMPERS){let n=0;for(const k of keys)if(u[k]>0){u[k]=0;if(k=='stun')u.gild=0;n++}return n>0}
// 퇴치를 받을 적 유닛. 보이는 대상이 하나도 없으면 쓸 수 없음
const banishList=(side,x,y)=>S.units.filter(u=>u.side!==side&&u.hp>0&&UNITS[u.kind].race&&UNITS[u.kind].race!='dragon'&&dist(u,{x,y})<SPELLS.banish.r+u.r);
// 성불을 받을 언데드 유닛 (어느 진영이든). 범위 안에 무덤도, 보이는 언데드도 없으면 쓸 수 없음
const soulList=(x,y)=>S.units.filter(u=>u.hp>0&&UNITS[u.kind].race=='undead'&&dist(u,{x,y})<SPELLS.ascend.r+u.r);
const canAscend=(side,x,y)=>gravesIn(x,y,SPELLS.ascend.r).length>0||soulList(x,y).some(u=>u.side===side||seenBy(eyes(side),u));
// 지금 쓰면 푸른 불꽃이 되는 주문인지: '숨결 분석'을 완료했고, 비용을 내기 전의 마나가 충분할 때. 쓴 순간에 정해져 S.falls와 S.hells의 blue로 끝까지 이어짐
const azureNow=(P,k)=>!!P.quests.azureflame?.done&&DRAKE.azure.spells.includes(k)&&P.mana>=DRAKE.azure.mana;
const azureDmg=blue=>blue?1+DRAKE.azure.dmg:1;
// 주문 사용. 쓰지 못했으면 false (아군 주문은 범위 안에 아군이, 되살리기와 성불과 성역은 무덤이 모자라면 쓰지 않음)
// i는 같은 주문을 여러 개 가졌을 때 쓸 주문의 순서. LOAN이면 1회용 주문(마나가 들지 않고, 쓰면 사라짐. 학회의 과부하는 늘어남). 없으면 1회용 주문, 준비된 것 중 첫 번째 순서로 고름
// to, ids: 공간 이동으로 갈 길과 미리 고른 유닛의 번호. ids가 있으면 (x,y)는 그 유닛들의 한가운데이고, 너무 멀리 흩어진 유닛은 뺌
const logCast=(P,k,left)=>{P.log=[...P.log.slice(-5),{id:(P.log.at(-1)?.id||0)+1,k,left}]};
function cast(side,k,x,y,i=S.p[side].loan===k?LOAN:S.p[side].spells[k].findIndex(c=>c<=0),to,ids){
 if(!side&&typeof tutorAllowUse=='function'&&!tutorAllowUse('spell',k))return false;
 const P=S.p[side],sp=SPELLS[k],loan=i===LOAN&&P.loan===k,inside=t=>dist(t,{x,y})<sp.r+t.r;
 if(i>=BAG){ // 숲속 교역소 1회용 주문 (5종류 제한·세력 퀘스트·과부하 미적용)
  const bi=i-BAG;if(S.over||S.phase!='round'||!sp?.market||!P.bag[bi]||P.bag[bi].k!==k)return false;
  if(k!='m_drop'&&nulled(side,{x,y}))return false;
  if(!castMarketSpell(side,k,x,y))return false;
  P.bag.splice(bi,1);logCast(P,k,null);return true;
 }
 if(k=='surge'){ // 마력 폭주: 쓸 곳을 고르지 않음. 남은 효과가 있으면 처음부터 다시 셈
  if(S.over||S.phase!='round'||!P.surge)return false;
  P.surge=false;P.free={n:sp.count,used:[]};note(P.base,'마력 폭주!',sp.line);S.fx.push({side,x:P.base.x,y:P.base.y,r:P.base.r+30,life:.8,line:sp.line,fill:sp.fill});logCast(P,k,null);attuneAll(side);regrow(side);return true}
 if(k=='modgate'){ // 마개조된 차원문: 차원문과 같은 규칙으로 열고, 마나와 과부하에는 영향이 없음
  if(S.over||S.phase!='round'||!P.modgate)return false;
  const l=portalAt(side,x,y);if(typeof l=='string')return false;
  const q=gateFront(side,l),runes=runesNear(q.x,q.y);P.modgate=false;P.gates.push(l);P.modLane=l;
  S.fx.push({spell:true,x:q.x,y:q.y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill});for(const u of runes){u.runed=true;note(u,'충전!','#c9b0ff')}
  openPeace(side);logCast(P,k,null);attuneAll(side);regrow(side);return true}
 const usedInk=!loan&&inkFree(P,k);
 if(S.over||S.phase!='round'||!loan&&(!(P.spells[k][i]<=0)||!hasMana(P,k)||!canTry(P,k)||!(spellLeft(P,k)||usedInk))||spellShut(side,k)||sp.toll&&P.base.hp<=sp.toll)return false; // 본부의 체력을 다 쓰는 저주는 쓸 수 없음
 if(sp.graves&&gravesIn(x,y,sp.r).length<sp.graves)return false;
 if(sp.sight&&!seenSpot(side,{x,y},sp.r))return false;
 const gate=k=='portal'?portalAt(side,x,y):null;if(typeof gate=='string')return false;
 if(gate!==null)({x,y}=gateFront(side,gate)); // 길의 어디를 눌러도 문은 가장 앞선 아군에게 열림
 const mask=k=='decoy'||k=='mirrorworld'?decoyLane(x,y):null; // 허상 부대·거울 세계: 길의 어디를 눌러도 판정
 if(k=='decoy'){if(mask===null)return false;({x,y}=decoySpot(side,mask))}
 if(k=='mirrorworld'){if(mask===null)return false}
 const orb=k=='stargaze'?orbGoal(side,x,y):null; // 천체 관측: 구체는 본부 앞에서 나옴
 if(k=='stargaze'){if(!orb)return false;({x,y}=decoySpot(side,orb.lane))}
 if(k=='firewall'){const q=firewallSpot(side,x,y);if(typeof q=='string')return false;({x,y}=q)} // 길 가운데로 맞춤
 const spot=SPOT_SPELLS.includes(k)?castSpot(side,k,x,y):null;if(typeof spot=='string')return false;if(spot)({x,y}=spot); // 빙벽, 샐러맨더, 차원 단층의 자리
 if(nulled(side,{x,y}))return false;
 const cost=manaCost(P,k),heat=heatOf(P,k),runes=runesNear(x,y),free=isFree(P,k),mix=fuseOf(P,k,loan),tint={...(azureNow(P,k)?{blue:1}:{}),...(mix?{mix}:{})};let focus=null; // focus: 한 대상에게 쓴 주문의 대상 (이펙트에만 씀)
 if(gate!==null)P.gates.push(gate);
 else if(k=='push'){
  if(![0,1,2].includes(to)||!laneOpen(to))return false;
  const units=(Array.isArray(ids)?S.units.filter(u=>ids.includes(u.id)&&canWarp(side,u)&&dist(u,{x,y})<sp.r*2+u.r):warpList(side,x,y)).filter(u=>u.lane!==to);
  if(!units.length)return false;S.falls.push({id:newId(),k,side,x,y,t:sp.delay,to,units});
 }else if(k=='forge'){if(!forgeGolem(side,x,y))return false
 }else if(k=='cronus'){const q=swallowPick(side,x,y);if(typeof q=='string')return false;swallow(side,q)
 }else if(k=='nullify')nullify(side,x,y);
 else if(k=='decoy')sendDecoys(side,mask);
 else if(k=='mirrorworld'){if(!castMirrorWorld(side,mask))return false}
 else if(k=='singularity'){S.sings.push({id:newId(),side,x,y,r:sp.r,t:sp.time,full:sp.time})}
 else if(k=='stargaze')sendOrb(side,orb);
 else if(k=='oil')S.hells.push({side,x,y,r:sp.r,t:sp.time,oil:true,tripped:[]});
 else if(k=='blizzard'){
  S.hells.push({side,x,y,r:sp.r,t:sp.time,every:sp.every,next:sp.every,dmg:sp.dmg,ice:true,mix});
  const root=masterOf(side,k)?.root;if(root)for(const u of S.units)if(u.side!==side&&u.hp>0&&!(u.miracle>0)&&inside(u)){u.root=Math.max(u.root||0,root*mercyMul(side));snared(side,u)} // 속박
 }else if(k=='banish'){
  const list=banishList(side,x,y),eye=eyes(side),foul=liveHorrors().filter(inside);if(![...list,...foul].some(u=>seenBy(eye,u)))return false;for(const h of foul)scorch(h,sp.dmg+h.max*sp.rate,true,'',{k:'holy',side}); // 부정한 흉물도 악마
  for(const u of list){scorch(u,sp.dmg+u.max*sp.rate,true,'',{k:'holy'});if(u.hp>0)daze(side,u,'stun',sp.stun);castRite('banished',side,u.x,u.y,u.r,u.id)}
 }else if(k=='judgment'){
  const list=judged(side,x,y),eye=eyes(side),{dir}=crossAt(x,y);if(P.faith<1||!list.some(u=>seenBy(eye,u)))return false;
  castRite('judgment',side,x,y,sp.r,0,{tx:x+dir.x*sp.r,ty:y+dir.y*sp.r});if(!loan)P.verdict=0;for(const u of list)if(!riftTake(u,side,{x:u.x,y:u.y-60},{n:P.faith,k:'holy'}))scorch(u,P.faith,true,'',{k:'holy',lag:.12});
 }else if(k=='sacrifice'){
  const u=blessed(side,k,x,y)[0];if(!u)return false;
  const sacHp=u.hp,baseGain=sp.faith[(tierOf(u.kind,side)||1)-1];breakVow(side,k);offerUp(u,u,'blade');u.hp=0;u.suicide=true;
  if(hasForbidden(side)){const got=gainCrimson(side,baseGain+sacHp*.5);if(got>0)note(u,'죄악 +'+(Math.round(got*10)/10),'#d94b6b')}
  else gainFaith(side,baseGain,u);
  questWorthier(side,u);heirPass([u]);focus=u; // 희생으로 얻는 신앙심이 절대선의 맹세를 채우기 전에 실패시킴. 금기 상태에서는 신앙심 대신 죄악 + 바친 체력의 절반을 죄악으로 획득
 }else if(sp.foe){
  const t=cursed(side,k,x,y);if(!t)return false;
  if(k=='bolt')S.falls.push({id:newId(),k,side,x:t.x,y:t.y,t:sp.fall,tg:t,dmg:boltDmg(P),mix});
  else if(k=='net'){S.falls.push({id:newId(),k,side,x:t.x,y:t.y,t:netTime(side,t),tg:t});castRite('netShot',side,P.base.x,P.base.y,P.base.r)}
  else if(k=='plague'){infect(t,sp.hops);focus=t}
  else if(k=='bookmark'){sealTower(side,t,mix);focus=t} // walkobs.js
  else if(k=='freeze'){const time=masterOf(side,k)?.time||sp.time;chillUp(t,time);stunUp(side,t,time);fuseHit(side,t,mix);S.fx.push({x:t.x,y:t.y,r:t.r+25,life:.5,side,line:sp.line,fill:sp.fill})}
  else if(k=='midas'){daze(side,t,'stun',sp.time);if(!(t.miracle>0)&&!(typeof hasLeadWard=='function'&&hasLeadWard(t))&&t.stun>0){t.gild=t.stun;note(t,'황금화!','#ffd54f')}else note(t,'면역','#ffe08a');focus=t}
  else if(t.miracle>0)note(t,'면역','#ffe08a');
  else{t[k]=sp.time*(k=='rot'?1:mercyMul(side));focus=t;if(k=='hush'){t.aura=t.breath=0;reveal(t)}} // 침묵: 켜져 있던 오라와 불 뿜기도 끝남
 }else if(k=='ascend'){
  if(!canAscend(side,x,y))return false;
  breakVow(side,k); // 금기된 타락 진행 중 성불을 쓰면 먼저 실패 처리해 신앙심으로 돌아오게 함
  const list=gravesIn(x,y,sp.r),souls=soulList(x,y);spendGraves(list);
  for(const u of souls){scorch(u,sp.dmg,true,'',{k:'holy'});if(u.hp<=0&&u.side===side)u.suicide=true;castRite('soul',side,u.x,u.y,u.r)} // 스스로 쓰러뜨린 아군은 상대의 처치로 세지 않음
  for(const q of list)castRite('soul',side,q.x,q.y,11);
  const n=list.length+souls.length;gainFaith(side,n*sp.faith,{x,y});
  let mend=0;for(let i=0;i<n;i++)mend+=sp.base*dice();healBase(side,mend); // 하나마다 따로 굴림
 }else if(k=='fortress'){
  const at={x,y},t=P.towers.filter(o=>built(o)&&!o.march&&!(o.demolish>0)&&sp.kinds.includes(o.kind)&&dist(o,at)<sp.r+o.r&&!nulled(side,o)).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!t)return false;
  const q=onLane(t.lane,t),d=t.side?{x:-q.dir.x,y:-q.dir.y}:{x:q.dir.x,y:q.dir.y};
  P.undo=P.undo.filter(e=>e.o!==t);
  S.pits.push({side,x:t.x,y:t.y,life:sp.pit,full:sp.pit});
  t.march={t:0,walk:0,dir:d,stop:false};
  castRite('fortress',side,t.x,t.y,44);note(t,'요새 기동!','#ffe08a');focus=t;
 }else if(k=='demolish'){
  const at={x,y},t=P.towers.filter(o=>built(o)&&!o.march&&!(o.demolish>0)&&!BUILDINGS[o.kind].wall&&!BUILDINGS[o.kind].outpost&&dist(o,at)<sp.r+o.r&&!nulled(side,o)).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!t)return false;
  P.undo=P.undo.filter(e=>e.o!==t);
  t.demolish=sp.delay;note(t,'폭파 대기!','#ff7a45');castRite('demolish',side,t.x,t.y,sp.blast);focus=t;
 }else if(k=='truce'){
  const l=[0,1,2].filter(laneOpen).sort((a,b)=>near(a,{x,y}).d-near(b,{x,y}).d)[0];
  if(l===undefined||laneTruce(l))return false;
  S.truces[l]=sp.time;castRite('truce',side,x,y,80);tell(0,'휴전 선언! 잠시 동안 이 길의 모든 전투가 멈춥니다.');tell(1,'휴전 선언! 잠시 동안 이 길의 모든 전투가 멈춥니다.');
 }else if(k=='heir'){
  const at={x,y},u=S.units.filter(o=>o.side===side&&canHeir(o)&&!o.heirMark&&dist(o,at)<sp.r+o.r&&!nulled(side,o)).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!u)return false;
  u.heirMark=true;focus=u;note(u,'왕위 계승 표식','#ffd54f');castRite('heir',side,u.x,u.y,u.r+20,u.id);
 }else if(k=='wasteland'){
  const l=[0,1].sort((a,b)=>near(a,{x,y}).d-near(b,{x,y}).d)[0];
  S.wastes[l]={side,t:sp.time};castRite('wasteland',side,x,y,100);tell(side,'청야전술이 선포되었습니다. 아군 영역이 황무지가 됩니다.');
 }else if(k=='deathless'){
  makeGarden({side,x,y,r:sp.r,delay:sp.delay,hold:sp.hold,foes:sp.foes});
  castRite('deathless',side,x,y,sp.r);
 }else if(k=='convert'){
  if(S.p[1-side].towers.some(o=>o.convert?.by===side))return false;
  const at={x,y},eye=eyes(side),t=S.p[1-side].towers.filter(o=>isConvertible(o)&&seenBy(eye,o)&&!nulled(side,o)&&dist(o,at)<sp.r+o.r).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!t)return false;
  S.p[1-side].undo=S.p[1-side].undo.filter(e=>e.o!==t);
  t.convert={by:side,t:sp.pray,brk:0};P.usedConvert=true;focus=t;
  castRite('convert',side,t.x,t.y,t.r+26);note(t,'개종 기도 중…','#ffd54f');
  tell(1-side,`우리 ${josa(nameOf(t.kind,1-side),'이','가')} 개종당하는 중입니다! 주변에 유닛을 세워 끊으세요.`);
 }else if(ACADEMY_SPELLS.includes(k)){const got=castAcademy(side,k,{x,y},spot,mix);if(!got)return false;if(got!==true)focus=got // 절대영도, 시간 격리, 샐러맨더 소환, 빙벽 조형, 결정화 (academy.js)
 }else if(k=='heal'){ // 한 번의 주문으로 한 유닛에 두 회복을 함께 걸지 않음
  const list=blessed(side,k,x,y),main=healMain(side,x,y);if(!list.length)return false;
  for(const u of list)if(u===main)u.recover=sp.time;else u.regen=sp.time;
  if(main)castRite('recover',side,main.x,main.y,main.r,main.id);
 }else if(sp.delay){
  if(k=='sanctum'){spendGraves(gravesIn(x,y,sp.r))}
  S.falls.push({id:newId(),k,side,x,y,t:sp.delay,...tint});
 }else if(k=='taunt'){
  const at={x,y},u=S.units.filter(o=>o.side===side&&o.hp>0&&canTaunt(o)&&dist(o,at)<sp.r+o.r&&!(sp.single&&nulled(side,o))).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!u)return false;
  const foes=tauntHits(side,u);if(!foes.length)return false;
  reveal(u);u.taunt=sp.time;
  for(const f of foes){f.taunted=sp.time;f.tauntBy=u}
  castRite('taunt',side,u.x,u.y,sp.pull,u.id);focus=u;
 }else if(sp.ally){
  const list=blessed(side,k,x,y),ht=k=='haste'?hasteTowers(side,x,y):[];if(!list.length&&!ht.length||k=='shield'&&!list.some(u=>!(u.shield>=sp.amount*shieldMul(u))))return false; // 모두 방어막이 가득하면 횟수를 쓰지 않음
  if(k=='shield')list.forEach(u=>{u.shield=Math.max(u.shield||0,sp.amount*shieldMul(u));u.kShield=true;castRite('shielded',side,u.x,u.y,u.r,u.id)}); // 겹치지 않고 다시 채워짐
  else if(k=='vanish')list.forEach(u=>{vanishUp(u);castRite('vanished',side,u.x,u.y,u.r);mirage(u)}); // 이펙트가 숨은 유닛을 따라가 위치를 알리지 않게 번호는 넘기지 않음
  else{list.forEach(u=>{if(k=='firearrow')u.ignite=Math.max(u.ignite||0,sp.time);else u[k]=sp.hits||sp.time;if(k=='haste')mirage(u);if(k=='charge')castRite('charged',side,u.x,u.y,u.r,u.id)});ht.forEach(t=>{t.haste=sp.time})} // hits: 시간이 아니라 남은 공격 횟수 (휠윈드)
  if(sp.single)focus=list[0];
  if(sp.single&&!RITE_TIME[k])S.fx.push({x:list[0].x,y:list[0].y,r:list[0].r+25,life:.5,side,line:sp.line,fill:sp.fill}); // 받은 유닛
 }else if(sp.fall){S.falls.push({id:newId(),k,side,x,y,t:sp.fall,...tint});if(k=='fire')castRite('fireShot',side,P.base.x,P.base.y,P.base.r,0,tint.blue?{blue:1}:{})} // 화염구는 본부에서 쏘아 올림
 else{
  if(k=='chain'){if(!chainBolt(side,x,y,mix))return false}
  else for(const u of S.units){if(u.hp<=0||!inside(u))continue;
   if(u.side==side){if(k=='purge'&&cleanse(u)){note(u,'+'+Math.ceil(healUnit(u,sp.hp*dice())),'#8df09a');castRite('freed',side,u.x,u.y,u.r,u.id)}continue} // 정화: 아군은 방해 효과가 풀림
   if(k=='dream')daze(side,u,'sleep',sp.time);else if(!(u.miracle>0)){u.energy=u.aura=0;u.silence=sp.time*mercyMul(side);castRite('purged',side,u.x,u.y,u.r,u.id)}}
 }
 if(k=='bolt')S.fx=S.fx.filter(f=>!(f.bolt&&f.side===side&&dist(f,{x,y})<sp.r)); // 이어 쏜 마나탄의 범위가 겹쳐 유닛을 가리지 않게
 if(k!='firewall'&&k!='stargaze'&&k!='judgment'&&sp.r)S.fx.push({spell:true,...(k=='bolt'?{bolt:true}:{}),x,y,r:sp.r,life:SPELL_SHOW*flowRate(),side,line:sp.line,fill:sp.fill}); // 모든 주문은 쓴 자리에 범위를 잠깐 보여 줌 (화염 장벽은 네모 범위가 서기 전부터 보이므로 제외)
 if(RITE_TIME[k]&&k!='judgment'){if(sp.delay)castRite(sp.bless?'bless':'curse',side,x,y,sp.r);else if(focus)castRite(k,side,focus.x,focus.y,focus.r,UNITS[focus.kind]&&focus.id);else castRite(k,side,x,y,k=='stargaze'?45:sp.r)} // 성국의 주문
 if(sp.toll){P.base.hp-=sp.toll;note(P.base,'-'+sp.toll,'#ff6b6b');gainCrimson(side,sp.toll)} // 저주: 내 본부의 체력을 소모 (100% 죄악 획득)
 breakVow(side,k);
 for(const u of runes)if(S.units.includes(u)){u.runed=true;note(u,'충전!','#c9b0ff')} // 룬 골렘
 if(loan){P.loan=null;P.loanKeep=false;if(NATIONS[P.nation].mana&&sp.el&&!sp.ult){P.last=P.prior=sp.el;P.heat=heat}}else if(sp.ult){P.mana-=cost;P.spells[k][i]=locked()?SPELL_WAIT:Math.max(0,S.t);P.casts[k]=(P.casts[k]||0)+1;questStep(side,(g,n)=>g.type=='spend'&&g.el==sp.el?n+cost:n)}else if(sp.mana){if(usedInk){P.ink=false;note(P.base,'비술 잉크!','#ffe08a')}else{if(isFree(P,k)){P.free.used.push(k);if(--P.free.n<=0)P.free=null}P.mana-=cost;P.last=sp.el;if(!free)P.prior=sp.el;P.heat=heat;questStep(side,(g,n)=>g.type=='spend'&&g.el==sp.el?n+cost:n)}}else{P.spells[k][i]=locked()?SPELL_WAIT:Math.max(0,S.t);if(usedInk){P.ink=false;note(P.base,'비술 잉크!','#ffe08a')}else P.casts[k]=(P.casts[k]||0)+1}
 if(mix){S.fx.push({side,x,y,text:'원소 융합!',col:ELEMENTS[mix].col,life:1});if(mix=='arcane')fuseMirage(side,x,y)}
 if(sp.turnly&&!loan)P.spells[k][i]=Math.max(0,holdTime()-TURN); // 학회의 주문이지만 다음 턴까지 기다림
 if(!loan)undoDrop(P,k);if(!loan&&P.spellPaid[k]>COST[k])delete P.spellPaid[k]; // 비싸게 산 것은 한 번이라도 쓰면 원래 가격에 팔림. 할인받아 산 것은 계속 산 가격
 if(!loan&&!P.tried.includes(k))P.tried.push(k);
 logCast(P,k,loan||!sp.uses?null:spellLeft(P,k));
 if(!sp.ally&&!sp.own&&typeof leadWardCharge=='function'){const _ln=[0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0]?.l;const _v=BUILDINGS.leadtower.lead;if(_ln!==undefined)leadWardCharge(1-side,_ln,sp.mana?sp.mana*_v.manaMul:_v.spellFlat)}
 if(!sp.ult&&!sp.own&&!P.used.includes(k))P.used.push(k);
 questStep(side,(g,n)=>g.type=='cast'&&g.kind==k?n+1:n);
 peaceCast(side,k);
 attuneAll(side);regrow(side);
 dreamSpend(side,loan||usedInk||!sp.mana?0:cost,x,y); // 꿈꾸는 별 (dreamstar.js)
 return true;
}
// 남아 있는 주문: 떨어지는 화염구와 무효화 영역
function spellStep(dt){
 for(const f of S.falls){
  const sp=SPELLS[f.k]||MIRACLES[f.k];
  // 화염구: 떨어지기 전에 시야가 사라지면 취소. 쓴 마나는 돌려받지 않음
  if(sp.sight&&!seenSpot(f.side,f,sp.r)){f.t=0;S.fx.push({side:f.side,x:f.x,y:f.y,text:'취소됨',col:'#aab4c3',life:1});tell(f.side,'시야가 사라져 '+sp.name+' 발동이 취소되었습니다.');continue}
  // 포획 그물: 대상을 따라가고, 대상이 먼저 쓰러지면 마지막으로 있던 곳에 떨어짐
  if(f.k=='net'){if(f.tg.hp>0&&S.units.includes(f.tg)){f.x=f.tg.x;f.y=f.tg.y}f.t-=dt;if(f.t<=1e-6){f.t=0;netLand(f)}continue}
  // 마나탄: 대상을 따라가 터지며 좁은 범위의 적 유닛도 함께 맞음. 대상이 먼저 죽으면 사라짐
  if(f.tg){if(f.tg.hp<=0){f.t=0;continue}f.x=f.tg.x;f.y=f.tg.y;f.t-=dt;if(f.t<=0){const near=SPELLS[f.k].blast;const lv=boltLevel(f);if(riftBlast(f.side,{x:f.x,y:f.y-1},t=>t===f.tg||!!UNITS[t.kind]&&dist(t,f)<near+t.r,{n:f.dmg,k:'arcane',mix:f.mix,r:near,boom:'bolt',lv}))continue;castRite('boltHit',f.side,f.x,f.y,near,0,{lv});for(const o of[f.tg,...S.units.filter(u=>u!==f.tg&&u.side!==f.side&&u.hp>0&&dist(u,f)<near+u.r)]){if(o!==f.tg)castRite('boltArc',f.side,f.x,f.y,o.r,0,{lv,tx:o.x,ty:o.y});if(UNITS[o.kind]&&!(o.miracle>0)&&!immune(o))o.siphon=SPELLS.bolt.siphon.time;arcaneHurt(f.side,o,f.dmg,{k:'arcane',from:o===f.tg?null:{x:f.x,y:f.y}});fuseHit(f.side,o,f.mix)}}continue}
  f.t-=dt;if(f.t<=0)(f.k=='revive'?finishRevive:f.k=='push'?warp:f.k=='m_drop'?finishDrop:sp.delay?ripen:burst)(f)}
 S.falls=S.falls.filter(f=>f.t>0);
 S.nulls.forEach(z=>z.t-=dt);S.nulls=S.nulls.filter(z=>z.t>0);
 singStep(dt);
}
// 특이점: 5초 동안 범위 안 적 유닛을 자기 길을 따라 중심으로 끌어당기고, 끝나면 비전 피해 180
const inSing=u=>(S.sings||[]).some(z=>z.side!==u.side&&z.t>0&&dist(u,z)<z.r+u.r);
function singStep(dt){
 const sp=SPELLS.singularity,big=BUILDINGS.moon.shove.big,next=[];
 for(const z of S.sings||[]){
  z.t-=dt;
  const pull=sp.pull*dt;
  for(const u of S.units){
   if(u.side===z.side||u.hp<=0||!UNITS[u.kind]||isOrb(u)||u.miracle>0||typeof hasLeadWard=='function'&&hasLeadWard(u)||dist(u,z)>=z.r+u.r)continue;
   const cs=project(u.lane,z),us=project(u.lane,u),ds=cs-us;
   if(Math.abs(ds)<1)continue;
   const step=Math.min(Math.abs(ds),pull*(BIG_SHOVE.includes(u.kind)?big:1)),ns=us+(ds>0?step:-step);
   const blocked=S.p.some(P=>P.towers.some(w=>w.dir&&w.hp>0&&!w.build&&w.side!==u.side&&w.lane===u.lane&&!fliesOver(u,w)&&(us-project(u.lane,w))*(ns-project(u.lane,w))<=0));
   if(blocked)continue;
   const a=point(u.lane,us),b=point(u.lane,ns);
   u.x+=b.x-a.x;u.y+=b.y-a.y;
  }
  if(z.t>1e-6){next.push(z);continue}
  for(const u of S.units){
   if(u.side===z.side||u.hp<=0||!UNITS[u.kind]||isOrb(u)||dist(u,z)>=z.r+u.r)continue;
   arcaneHurt(z.side,u,sp.dmg,{k:'arcane',from:{x:z.x,y:z.y}});
  }
  S.fx.push({side:z.side,x:z.x,y:z.y,r:z.r,life:.55,line:sp.line,fill:sp.fill});
 }
 S.sings=next;
}
function gildLoot(){
 const cap=SPELLS.midas.cap;
 for(const u of S.units){
  if(u.hp>0||!(u.gild>0)||u.suicide||u.eaten||u.gone||u.fade||u.went)continue;
  u.gild=0;
  const g=u.phantom?0:Math.min(cap,Math.round(bodyCost(u.kind)));
  if(g>0){const side=1-u.side;S.p[side].gold+=g;note(u,'+'+g+'G (황금)','#ffd54f')}
 }
}
// 화염구나 유성이 땅에 닿음
function burst({k,side,x,y,blue,mix}){
 if(riftBurst({k,side,x,y,blue,mix}))return; // 뫼비우스 궤도기구
 const sp=SPELLS[k],e=1-side;if(sp.el=='fire')burnBushes(x,y,sp.r);
 [...S.units.filter(u=>u.side==e),...S.p[e].towers.filter(t=>t.lane!==null),...(sp.sparesBase?[]:[S.p[e].base]),...wilds()]
  .forEach(t=>{if(t.hp<=0||dist(t,{x,y})>=sp.r+t.r)return;scorch(t,(sp.raze&&(t.base||BUILDINGS[t.kind])?sp.raze:sp.dmg)*(sp.vsChill&&t.chill>0?sp.vsChill:1)*azureDmg(blue),true,sp.el,{k:'fire',from:{x,y},who:side,firm:blue},blue?{blue:1}:undefined);if(sp.el=='fire')kindle(t,side);fuseHit(side,t,mix)});
 S.fx.push({boom:true,x,y,r:sp.r,side,flare:1,...(blue?{blue:1}:{}),life:sp.r>80?1.2:.9,full:sp.r>80?1.2:.9},{id:newId(),clash:'blast',res:'hit',w:sp.r/70,a:0,to:0,side,x,y,life:.3,full:.3}); // blast: 폭발음
}
// 1, 2라운드의 마지막 턴이 시작되고 한 턴의 시간(TURN)이 지나면 위치 사수를 쓸 수 없음 (유닛이 계속 서 있어 라운드가 끝나지 않는 것을 막음)
const standOver=()=>locked()&&S.t<=0;
// 총동원령: 준비 시간에도 쓸 수 있고, 라운드가 바뀌어도 해제할 때까지 이어짐. 마지막 턴에는 더 출격하지 않으므로 해제만 가능
const canMuster=side=>{const P=S.p[side];return!S.over&&!S.waiting&&!!NATIONS[P.nation].tactics?.includes('muster')&&(P.muster||!locked())};
function muster(side){
 if(!canMuster(side))return false;
 const P=S.p[side],{unit}=TACTICS.muster;P.muster=!P.muster;
 if(P.muster){const need=Math.max(0,musterCount(side)-P.roster.filter(u=>UNITS[u.kind].levy).length);for(let i=0;i<need;i++)P.roster.push({id:newId(),kind:unit,lane:null,paid:0})}
 else{P.roster.filter(u=>UNITS[u.kind].levy).forEach(u=>ungear(side,u));P.roster=P.roster.filter(u=>!UNITS[u.kind].levy)} // 이미 출격한 왕실 보병은 전장에 남고, 본부는 이번 턴이 끝날 때까지 공격하지 못함
 return true;
}
// 왕실 보병이 출격한 턴에는 본부가 공격하지 못함. 1, 2라운드의 마지막 턴이 길어지면 TURN초 뒤 턴이 바뀐 것으로 보고 다시 공격함
const disarmed=side=>S.phase=='round'&&S.p[side].disarm&&S.t>0;
// 전술 사용. 쓰지 못했으면 false. S.orders: 위치 사수를 명령한 곳. 유닛의 u.stand.o가 자신을 멈춘 곳을 가리킴
function command(side,k,x,y){
 if(!side&&typeof tutorAllowUse=='function'&&!tutorAllowUse('tactic',k,x,y))return false;
 if(k=='muster'){if(!muster(side))return false;S.p[side].roster.filter(u=>UNITS[u.kind].levy&&u.lane===null).forEach(u=>musterMid(side,u));return true} // 받은 왕실 보병은 바로 가운데 길에 배치됨 (AI는 muster를 부르고 스스로 배치함)
 const list=NATIONS[S.p[side].nation]?.tactics,at={x,y};
 if(S.over||S.waiting||!list||!list.includes(k))return false; // 준비 시간에도 미리 놓거나 지울 수 있음
 const tc=TACTICS[k];
 if(k=='retreat'){if(!fallBack(side,at))return false}
 else if(k=='stand'){
  if(standOver()||S.orders.filter(o=>o.side==side).length>=tc.max||![0,1,2].some(l=>near(l,at).d<tc.r))return false;
  S.orders.push({side,x,y,r:tc.r});
 }else{
  // 멈춘 유닛이 1명이라도 범위 안에 있거나, 명령한 곳의 가운데가 범위 안이면 그곳의 명령이 끝남
  const done=S.orders.filter(o=>o.side==side&&(dist(o,at)<tc.r||S.units.some(u=>(u.stand||u.retreat)?.o===o&&u.hp>0&&dist(u,at)<tc.r+u.r)));
  if(!done.length)return false;endStand(done);
 }
 S.fx.push({spell:true,x,y,r:tc.r,life:SPELL_SHOW*flowRate(),side,line:tc.line,fill:tc.fill});
 return true;
}
function endStand(done){S.orders=S.orders.filter(o=>!done.includes(o));for(const u of S.units){if(u.stand&&done.includes(u.stand.o))u.stand=null;if(u.retreat&&done.includes(u.retreat.o))u.retreat=null}}
// 후퇴 명령. u.retreat: 물러나는 중인 유닛의 {o:모일 곳(S.orders), wall:그 앞의 아군 설치물, s:멈출 곳(길을 따라 잰 거리)}
const canRetreat=side=>S.phase=='round'&&!S.over&&!S.waiting&&!standOver()&&!S.p[side].fell;
// 길마다 물러날 유닛과 모일 곳 [{l,units,wall,s,x,y}]. x, y는 모일 곳의 가운데. 상자를 든 유닛, 환영, 휠윈드나 불 뿜기 중인 유닛, 이미 물러나는 유닛과, 모일 곳보다 앞에 있지 않은 유닛은 제외
function retreatPlan(side,at){
 const{r,back,home,behind}=TACTICS.retreat,dir=side?-1:1,plan=[];
 for(const l of[0,1,2]){
  const L=len(l),deep=p=>l===LOW.lane&&inRing(p)?LOW_MID-LOW.hold:side?L-project(l,p):project(l,p),along=d=>side?L-d:d; // deep: 본부에서 길을 따라 잰 거리. 아랫길의 공터 안은 모두 같게 봐서 공터 밖의 길로 물러남
  const near=S.units.filter(u=>u.side===side&&u.lane===l&&u.hp>0&&!u.chest&&!UNITS[u.kind].cargo&&!isHawk(u)&&!u.phantom&&!u.retreat&&!(u.whirl>0)&&!(u.breath>0)&&dist(u,at)<r+u.r);if(!near.length)continue;
  const from=deep(at),to=Math.max(home,from-back);
  const wall=S.p[side].towers.filter(t=>t.dir&&t.lane===l&&t.hp>0&&deep(t)<from&&deep(t)>to-behind).sort((a,b)=>deep(b)-deep(a))[0];
  const stop=wall?deep(wall)-wallT(wall)-14:to,units=near.filter(u=>deep(u)-stop>=20);if(!units.length)continue;
  plan.push({l,units,wall,s:along(stop),...point(l,along(Math.max(40,wall?deep(wall)-behind:to)))});
 }
 return plan;
}
// 모일 곳은 그 길의 유닛만 멈추는 위치 사수(o.lane)가 됨. 바로 그 자리에 이미 위치 사수가 있으면 함께 씀
function fallBack(side,at){
 if(!canRetreat(side))return false;
 const plan=retreatPlan(side,at),mine=S.orders.filter(o=>o.side===side),old=p=>mine.find(o=>(o.lane===undefined||o.lane===p.l)&&dist(o,p)<40);
 if(!plan.length||mine.length+plan.filter(p=>!old(p)).length>TACTICS.stand.max)return false;
 const used=[];
 for(const p of plan){
  let o=old(p);if(!o)S.orders.push(o={side,x:p.x,y:p.y,r:TACTICS.stand.r,lane:p.l});
  o.fought=true;o.calm=0;used.push(o); // 도착하면 진형을 갖춤
  for(const u of p.units){u.stand=null;u.retreat={o,wall:p.wall,s:p.s}}
 }
 // 물러난 자리에 아무도 남지 않은 위치 사수는 끝남 (다시 전진할 때 그곳에서 또 멈추지 않게)
 endStand(mine.filter(o=>!used.includes(o)&&dist(o,at)<TACTICS.retreat.r&&!S.units.some(u=>u.hp>0&&u.stand?.o===o)));
 return S.p[side].fell=true;
}
// 물러나는 동안에는 공격, 스킬, 수리를 하지 않음. 다 오면 그 자리에서 위치 사수로 멈춤
function retreatStep(u,dt){
 const t=u.retreat,dir=u.side?-1:1;
 if((project(u.lane,u)-t.s)*dir>3){const p=point(u.lane,t.s);walk(u,nextSpot(u,-dir)||{x:p.x+u.off.x,y:p.y+u.off.y},dt);return}
 u.retreat=null;u.stand={o:t.o,wall:t.wall,s:null};u.halt=true;u.face=nextSpot(u,dir)||S.p[1-u.side].base;
}
// 위치 사수 범위에 있거나 들어온 유닛에게 멈출 곳을 정해 줌. 근접 유닛은 길을 따라 조금 더 앞, 원거리 유닛은 그 자리. 범위 안에 아군 설치물이 있으면 모두 그 바로 뒤(여러 개면 가장 앞의 것). 이미 설치물을 지나간 유닛은 그 자리
function joinStand(u){
 if(u.stand)return;const o=S.orders.find(o=>o.side==u.side&&(o.lane===undefined||o.lane===u.lane)&&dist(o,u)<o.r+u.r);if(!o)return;
 const dir=u.side?-1:1,at=t=>project(u.lane,t);
 const walls=S.p[u.side].towers.filter(t=>t.dir&&t.lane===u.lane&&t.hp>0&&dist(t,o)<o.r+wallT(t));
 const wall=walls.filter(t=>along(t,u)*dir<0).sort((a,b)=>(at(b)-at(a))*dir)[0];
 const step=UNITS[u.kind].range<50&&!walls.length?Math.max(40,Math.min(len(u.lane)-40,at(u)+dir*TACTICS.stand.ahead)):null;
 u.stand={o,wall,s:wall?at(wall)-dir*(wallT(wall)+u.r+3):step}; // s가 null이면 다 온 것
}
function joinOath(u){
 if(u.lane===LOW.lane||!oathOn(u.side)||u.oathHold||u.stand)return;
 const line=oathLine(u.side,u.lane);if(!line)return;
 const dir=u.side?-1:1,s=project(u.lane,u);
 if((s-line.s)*dir>=-PASSION.standR*.5||dist(u,line)<PASSION.standR+u.r){
  const beyond=(s-line.s)*dir>4,o=oathOrderOf(u.side,u.lane,line);
  u.oathHold=true;u.stand={o,wall:null,s:beyond?null:line.s,back:beyond?{x:u.x,y:u.y}:null};
 }
}
// 고리 파수꾼: 우리 쪽 길의 정해진 곳(설치물이 있으면 가장 앞의 것 바로 뒤)에 위치 사수처럼 멈춤. P.ringOrders[길]이 그곳이고 S.orders에는 넣지 않음. 아랫길에서는 다른 유닛처럼 공터에서 기다림
// 1, 2라운드의 10번째 턴이 TURN초를 넘기면 풀려서 전진함. 이미 그곳보다 60 넘게 앞에 있으면(차원문, 공간 이동) 멈추지 않고 전진함
function ringLine(side,l){
 const h=UNITS.ringward.hold,L=len(l),dir=side?-1:1,at=t=>project(l,t),wall=S.p[side].towers.filter(t=>t.dir&&t.lane===l&&built(t)).sort((a,b)=>(at(b)-at(a))*dir)[0]||null;
 return{wall,s:wall?at(wall)-dir*(wallT(wall)+14):side?L-(l==1?h.mid:h.side):l==1?h.mid:h.side};
}
function ringStand(){
 const late=standOver();
 for(const side of[0,1])for(const l of[0,1,2]){
  if(l===LOW.lane)continue;const P=S.p[side],mine=S.units.filter(u=>u.side===side&&u.lane===l&&u.hp>0&&UNITS[u.kind].hold&&!u.phantom);if(!mine.length)continue;
  if(late){for(const u of mine)if(u.stand?.o.ring)u.stand=null;continue}
  const{wall,s}=ringLine(side,l),dir=side?-1:1,p=point(l,s),all=P.ringOrders||={},o=all[l]||={ring:true,side,lane:l,r:UNITS.ringward.hold.r,s:null};
  if(o.s===null||o.wall!==wall||Math.abs(o.s-s)>4){Object.assign(o,{x:p.x,y:p.y,s,wall,fought:false,calm:0});for(const u of mine)if(u.stand?.o===o){if((s-project(l,u))*dir>60)u.stand=null;else Object.assign(u.stand,{wall,s,back:null,away:false,formed:false})}} // 설치물을 새로 놓거나 부서지면 자리를 옮김
  for(const u of mine){if(u.stand||u.retreat)continue;const d=(s-project(l,u))*dir;if(Math.abs(d)<=60)u.stand={o,wall,s}}
 }
}
// 설치물 뒤에 선 유닛(위치 사수, 수리 중인 공병)이 서로 밀려 설치물 앞으로 나가지 않게 함
function keepBehind(){
 for(const u of S.units){const w=u.stand&&u.stand.wall||u.halt&&u.fix;if(!w||!w.dir||w.hp<=0)continue; // 건물을 수리하는 장인은 제외
  const dir=u.side?-1:1,over=along(w,u)*dir+wallT(w)+u.r+1;if(over>0&&over<=2*(wallT(w)+u.r)+2){u.x-=w.dir.x*over*dir;u.y-=w.dir.y*over*dir}}
}
// f가 위치 사수 o로 멈춘 유닛을 공격하고 있는지. f.at: 이번 순간 사거리 안에 겨눈 것 (battle.js의 step)
const besets=(f,o)=>f.at?.stand?.o===o&&f.at.hp>0||!!UNITS[f.kind].star&&!f.phantom&&S.units.some(u=>u.stand?.o===o&&u.hp>0&&dist(u,f)<UNITS[f.kind].star.r+u.r);
// 멈춘 유닛이 다가가 싸울 가장 가까운 적 유닛. 범위 안의 적(근접 유닛은 AGGRO 안만)과, 범위 밖 chase 안에서 이곳의 아군을 공격하는 적. 한번 쫓기 시작한 적은 chase를 벗어날 때까지 쫓음
// 앞을 막은 아군 설치물이 남아 있으면 그 안쪽으로 들어온 적만
const canTaunt=u=>!u.phantom&&!u.chest&&!UNITS[u.kind].cargo&&!UNITS[u.kind].cart&&!UNITS[u.kind].tribute&&!isOrb(u)&&!u.retreat;
const tauntHits=(side,u)=>S.units.filter(f=>f.side!==side&&f.hp>0&&f.lane===u.lane&&!(f.veil>0)&&!f.phantom&&!f.chest&&!UNITS[f.kind].cargo&&!UNITS[f.kind].cart&&!UNITS[f.kind].tribute&&!isOrb(f)&&!UNITS[f.kind].volley&&!UNITS[f.kind].razer&&!UNITS[f.kind].star&&!UNITS[f.kind].dart&&!UNITS[f.kind].hawk&&!f.retreat&&!(f.whirl>0)&&dist(f,u)<=SPELLS.taunt.pull&&canHit(f,u));
function standFoe(u,foes){
 const t=u.stand,{o,wall}=t,dir=u.side?-1:1;let tg=null,best=1e9;
 for(const f of foes){if(!UNITS[f.kind]||f.hp<=0||wall&&wall.hp>0&&along(wall,f)*dir>=0)continue;
  const d=gapTo(u,f),out=dist(f,o)-f.r-o.r;
  if(out<0&&(isFar(u)||d<=AGGRO)||out<TACTICS.stand.chase&&(f===t.foe||besets(f,o))){
   if(u.taunted>0&&f===u.tauntBy)return f;
   if(d<best){best=d;tg=f}
  }}
 return tg;
}
// 싸우고 있지 않은 유닛이 멈출 곳까지 걸어가거나 멈춰 있음. 적에게는 사거리가 닿을 때까지 다가가고, 적이 없어지면 자기 자리(t.back)로 돌아옴
function keepStand(u,foes,dt){
 const t=u.stand,dir=u.side?-1:1,spot=()=>{const p=point(u.lane,t.s);return{x:p.x+u.off.x,y:p.y+u.off.y}},foe=t.foe=standFoe(u,foes);
 if(foe){t.back=t.back||(t.s===null?{x:u.x,y:u.y}:spot());t.s=null;t.away=true;walk(u,foe,dt);return}
 if(t.away){if(dist(u,t.back)<=6){t.away=false;u.face=nextSpot(u,dir)||S.p[1-u.side].base}else{walk(u,t.back,dt);return}} // 돌아오면 다시 적 쪽을 봄
 if(t.s!==null){
  const s=project(u.lane,u),goal=spot();
  if(t.o.ring&&(s-t.s)*dir>14){walk(u,nextSpot(u,-dir)||goal,dt);return} // 고리 파수꾼: 지킬 곳이 뒤로 옮겨졌으면 길을 따라 돌아감
  if((t.s-s)*dir<=3||dist(u,goal)<=5)t.s=null;else{walk(u,goal,dt);return}
 }
 u.halt=true;
}
const heldBy=o=>S.units.filter(u=>u.stand?.o===o&&u.hp>0&&!u.chest&&!u.phantom); // 위치 사수 o로 멈춘 유닛
// 위치 사수마다 전투가 끝났는지 살펴, 끝나면 진형을 갖추게 함. 한 번 싸운 곳(o.fought)은 나중에 들어온 유닛도 진형에 넣음
function standStep(dt){
 const list=[...S.orders];
 for(const side of[0,1])if(oathOn(side))for(const l of[0,1]){const o=S.p[side].oathOrders?.[l];if(o)list.push(o)}
 for(const P of S.p)list.push(...Object.values(P.ringOrders||{}));
 for(const o of list){
  const held=heldBy(o);
  if(held.some(u=>u.fighting||u.stand.foe?.hp>0)){o.fought=true;o.calm=0;continue}
  o.calm=(o.calm||0)+dt;if(!o.fought||o.calm<.5)continue; // 적이 잠깐 끊긴 것이면 자리를 옮기지 않음
  if(o.calm-dt<.5||held.some(u=>!u.stand.formed))for(const l of[0,1,2])for(const wall of new Set(held.filter(u=>u.lane===l).map(wallOf)))formUp(o,l,wall,held.filter(u=>u.lane===l&&wallOf(u)===wall));
 }
}
const wallOf=u=>u.stand.wall?.hp>0?u.stand.wall:null;
// 진형: 근접 유닛이 앞줄, 원거리 유닛이 뒷줄. 설치물이 있으면 그 바로 뒤부터, 없으면 사수 범위의 가운데를 중심으로 섬. 줄이 많으면 범위를 벗어나지 않게 간격을 좁힘
const FORM={row:4,gap:24,side:20};
function formUp(o,l,wall,list){
 const dir=o.side?-1:1,k=laneK(l),n=near(l,o),half=Math.sqrt(Math.max(0,o.r*o.r-n.d*n.d))*.85,ahead=u=>project(l,u)*dir;
 const across=u=>{const q=onLane(l,u);return(u.y-q.y)*q.dir.x-(u.x-q.x)*q.dir.y},rows=[];
 for(const far of[false,true]){const part=list.filter(u=>isFar(u)===far).sort((a,b)=>ahead(b)-ahead(a));while(part.length)rows.push(part.splice(0,FORM.row).sort((a,b)=>across(a)-across(b)))}
 const lead=wall?project(l,wall)-dir*(wallT(wall)+14):null,room=wall?Math.max(0,(lead-n.s)*dir+half):2*half,gap=Math.min(FORM.gap,room/Math.max(1,rows.length-1)),front=wall?lead:n.s+dir*gap*(rows.length-1)/2;
 rows.forEach((row,i)=>{const q=onLane(l,point(l,Math.max(40,Math.min(len(l)-40,front-dir*gap*i))));
  row.forEach((u,j)=>{const w=(j-(row.length-1)/2)*FORM.side*k;Object.assign(u.stand,{back:{x:q.x-q.dir.y*w,y:q.y+q.dir.x*w},s:null,away:true,formed:true})})});
}
// 20턴부터 매 턴 공격력 증가. 1, 2라운드의 마지막 턴이 길어지면 TURN초마다 턴이 바뀌는 것으로 계산 (서로 회복만 하며 끝나지 않는 것을 막음)
const power=()=>{const n=S.turn+(S.phase=='round'&&S.t<=0?1+Math.floor(-S.t/TURN):0);return n>=20?1+.1*(n-19):1};
