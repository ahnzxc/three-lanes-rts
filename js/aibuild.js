// AI의 1라운드 빌드. 모의 전투로 고른 구성과 운영을 그대로 따라 하고, 본 상대에 맞춰 살 유닛을 바꿈 (2라운드부터는 ai.js의 일반 판단)
// start: 가운데 길에 놓을 유닛, top: 윗길에 놓을 유닛, back: 윗길 본부 가까이에 놓을 건물, guard: 가운데 길 앞쪽에 놓을 건물, walls: 가운데 길에 놓을 [설치물, 본부에서 잰 거리]
// spells: 처음 살 주문, later: 라운드 중에 먼저 살 주문, loop: 턴마다 차례로 살 유닛, hold: 위치 사수로 모으는 [시작, 전진] 시각(초)
// muster: 총동원령을 켜 두는 턴 수, path: 성국의 첫 선택, scout: 2번째 턴에 윗길 거점으로 보낼 유닛, weave: 점화와 순간 결빙을 번갈아 써서 비전 검사를 강화
const AI_BUILDS={
 muster:{nation:'kingdom',name:'총동원 러시',start:{inf:10},muster:4,loop:['inf']},
 supply:{nation:'kingdom',name:'보급고 확장',back:{supply:4},guard:{tower:1},start:{inf:5},loop:['inf'],scout:'inf'},
 fork:{nation:'kingdom',name:'두 갈래 거점',start:{inf:8},top:{inf:1},spells:['rush'],loop:['inf']},
 hold:{nation:'kingdom',name:'사수 후 진군',walls:[['wall',340]],start:{archer:4,inf:3},loop:['inf','archer'],hold:[[0,97],[112,217]]},
 hero:{nation:'kingdom',name:'용사 육성',guard:{tower:1},walls:[['wall',340]],start:{hero:1,inf:5},loop:['inf'],hold:[[0,157]],scout:'inf'},
 fort:{nation:'kingdom',name:'성채',back:{engineer:2},guard:{tower:2,furnace:1},walls:[['wall',360],['wall',320]],start:{inf:2},loop:['archer','inf'],hold:[[0,247]]},
 zealot:{nation:'holy',name:'자폭 러시',start:{zealot:10},loop:['zealot']},
 descent:{nation:'holy',name:'강림 안정형',back:{altar:2},top:{zealot:2},start:{templar:3},loop:['templar']},
 allin:{nation:'holy',name:'강림 올인형',back:{altar:4},top:{zealot:4},loop:['templar']},
 heal:{nation:'holy',name:'치유 행군',start:{templar:4,priest:2},loop:['templar','templar','priest'],scout:'zealot'},
 grave:{nation:'holy',name:'묘지',path:'forbidden',start:{templar:3,necro:1,zealot:2},spells:['raise'],loop:['templar','necro']},
 blade:{nation:'academy',name:'비전 돌격',start:{spellblade:8},spells:['ignite','freeze'],loop:['spellblade'],weave:true},
 snipe:{nation:'academy',name:'빙결 저격',start:{golem:1,froster:2,adept:2},spells:['blizzard','fire'],loop:['golem','adept','froster'],scout:'spellblade'},
 mercury:{nation:'academy',name:'공방 확장',back:{workshop:2},guard:{icespire:1},start:{golem:2,adept:1},spells:['fire'],later:['blizzard'],loop:['golem','froster','adept']},
 golem:{nation:'academy',name:'골렘 전선',start:{golem:4,adept:1},spells:['fire'],later:['blizzard','freeze'],loop:['golem','adept'],scout:'spellblade'},
 pots:{nation:'academy',name:'마나 포격',start:{golem:2,manapot:6},spells:['fire','blizzard'],later:['freeze'],loop:['golem','manapot']},
 school:{nation:'kingdom',name:'기사 사관학교',guard:{tower:2},start:{squire:6,inf:1},loop:['archer','inf'],hold:[[0,120]]},
 forge:{nation:'kingdom',name:'대장간 일당백',back:{engineer:4},guard:{tower:2},top:{inf:1},start:{hero:1,inf:1},loop:['inf','archer'],hold:[[0,157]]},
 wagon:{nation:'kingdom',name:'마차 강습 & 그물',guard:{furnace:1,tower:1},start:{inf:4,archer:1},spells:['oil'],loop:['inf','archer']},
 siege:{nation:'kingdom',name:'정찰 거포 & 재건',back:{engineer:4},guard:{tower:2},walls:[['wall',360],['wall',320]],top:{scout:1},start:{inf:2},loop:['archer','inf'],hold:[[0,247]]},
 plague:{nation:'holy',name:'순교 역병',path:'balance',start:{martyr:2,templar:2,priest:1},spells:['plague','ascend'],loop:['martyr','necro','templar']},
 shepherd:{nation:'holy',name:'순례 목자',path:'absolute',back:{prayer:2},top:{pilgrim:1},start:{pilgrim:1,templar:3,priest:1},later:['judgment','heal'],loop:['templar','priest','templar']},
 inquis:{nation:'holy',name:'이단심문',path:'balance',start:{templar:4,priest:2},later:['hush','heal'],loop:['templar','templar','priest']},
 rune:{nation:'academy',name:'룬 골렘 합체',start:{golem:4,adept:1},spells:['blizzard'],later:['fire','freeze'],loop:['golem','adept']},
 illusion:{nation:'academy',name:'비전 연마 환술',back:{manawell:2},start:{spellblade:7},spells:['bolt','decoy','ignite'],later:['freeze','vanish'],loop:['spellblade','spellblade','adept']},
 broom:{nation:'academy',name:'빗자루 비행 법사',start:{golem:1,froster:2,adept:2},spells:['blizzard','fire'],loop:['golem','adept','froster']},
 star:{nation:'academy',name:'행성 방어선(별)',guard:{crystal:1,icespire:1,moon:1,mercury:1},start:{golem:1,adept:1},spells:['fire'],loop:['golem','adept']}
};
// 상성표: 왼쪽 빌드가 AI_FOES 순서의 상대를 이긴 비율(%). 2026-12-28에 한 쌍마다 10판씩 겨룬 결과이고, 판 수가 적어 50 쪽으로 조금 당김. 유닛, 건물, 주문의 수치를 크게 바꾸면 맞지 않을 수 있음
const AI_FOES=Object.keys(AI_BUILDS),AI_ODDS={
 muster:[50,86,14,86,14,36,14,86,86,50,50,29,14,29,57,14],
 supply:[14,50,14,86,14,86,43,86,50,43,36,14,71,86,43,64],
 fork:[86,86,50,86,14,86,14,86,86,43,21,21,79,86,57,14],
 hold:[14,14,14,50,14,14,21,14,50,14,14,14,21,14,14,14],
 hero:[86,86,86,86,50,14,14,14,14,86,86,86,50,14,14,21],
 fort:[64,14,14,86,86,50,21,14,14,14,79,86,14,14,14,14],
 zealot:[86,57,86,79,86,79,50,29,50,36,14,86,21,21,21,14],
 descent:[14,14,14,86,86,86,71,50,57,21,14,14,86,86,86,29],
 allin:[14,50,14,50,86,86,50,43,50,50,14,14,79,86,57,57],
 heal:[50,57,57,86,14,86,64,79,50,50,43,29,50,79,57,43],
 grave:[50,64,79,86,14,21,86,86,86,57,50,79,71,86,71,21],
 blade:[71,86,79,86,14,14,14,86,86,71,21,50,50,64,64,14],
 snipe:[86,29,21,79,50,86,79,14,21,50,29,50,50,36,43,79],
 mercury:[71,14,14,86,86,86,79,14,14,21,14,36,64,50,86,86],
 golem:[43,57,43,86,86,86,79,14,43,43,29,36,57,14,50,86],
 pots:[86,36,86,86,79,86,86,71,43,57,79,86,21,14,14,50]
};
// 유닛을 섞어 짜는 상대(예전 AI)를 이긴 비율(%). 빌드마다 36판
const AI_FORM={muster:63,supply:78,fork:85,hold:65,hero:85,fort:25,school:56,forge:80,wagon:26,siege:69,plague:44,shepherd:74,inquis:39,rune:44,illusion:5,broom:33,star:67,zealot:45,descent:28,allin:80,heal:85,grave:90,blade:93,snipe:75,mercury:13,golem:83,pots:80};
const aiOdds=(a,b)=>{const v=AI_ODDS[a]?.[AI_FOES.indexOf(b)];return v===undefined?.5:v/100};
const AI_FAR={kingdom:'archer',holy:'priest',academy:'froster'}; // 공중 유닛을 상대할 1티어 원거리 유닛
const aiBook=nation=>AI_FOES.filter(id=>AI_BUILDS[id].nation===nation);
// 상대가 어떤 빌드인지 짐작: 본 유닛과 건물이 그 빌드의 구성과 겹치는 정도(가격 기준). 아무것도 못 봤으면 모두 같음
function aiGuess(){
 const M=S.mind,seen={};let sum=0;for(const m of M.seen)for(const k in m)seen[k]=(seen[k]||0)+m[k]*worth(k);for(const id in M.towers){const k=M.towers[id].kind;seen[k]=(seen[k]||0)+worth(k)}for(const k in seen)sum+=seen[k];
 return aiBook(S.p[0].nation).map(id=>{
  if(!sum)return[id,1];const b=AI_BUILDS[id],mix={};let all=0;
  for(const o of[b.start,b.top,b.back,b.guard])for(const k in o||{})mix[k]=(mix[k]||0)+o[k]*worth(k);for(const[k]of b.walls||[])mix[k]=(mix[k]||0)+worth(k);for(const k of b.loop)mix[k]=(mix[k]||0)+worth(k);for(const k in mix)all+=mix[k];
  let same=0;for(const k in seen)same+=Math.min(seen[k]/sum,(mix[k]||0)/all);return[id,.05+same*same]});
}
// 짐작한 상대에게 이길 확률
function aiChance(id,guess=aiGuess()){let n=0,sum=0;for(const[f,w]of guess){n+=w*aiOdds(id,f);sum+=w}return sum?n/sum:.5}
const AI_NEW_K=new Set(['school','forge','wagon','siege','plague','shepherd','inquis','rune','illusion','broom','star']);
const aiFormOf=id=>(S.advAi||!AI_NEW_K.has(id)?AI_FORM[id]:Math.round(AI_FORM[id]*.75));
const aiPlanForm=(id,b)=>(S.advAi||!AI_NEW_K.has(id)?b.form:Math.round(b.form*.75));
// 상대 세력의 빌드들에게 이길 확률과 AI_FORM을 반씩 봄. 이길 확률이 높은 빌드를 더 자주 고르되, 늘 같은 빌드만 쓰지는 않음. 일반 AI는 신규 빌드의 가중치를 조금 낮춤
const aiOpen=()=>{const g=aiGuess();return aiPick(aiBook(S.p[1].nation),id=>Math.max(.05,(aiChance(id,g)+aiFormOf(id)/100)/2-.25)**1.5)||null};
const aiBuildNow=()=>S.round===1?AI_BUILDS[S.mind.build]:null;

// ---- 1라운드의 준비 ----
// 본부에서 s만큼 떨어진 곳들에 차례로 놓아 봄
function aiSet(k,lane,at){
 if(!buy(1,k))return false;const t=S.p[1].towers.at(-1),l=sideLane(1,lane),side=rand(2)?1:-1;
 for(const s of at)for(const off of BUILDINGS[k].wall?[0]:[58,-58,70,-70,90,-90,115,-115,130,-130]){
  const o=onLane(l,point(l,s)),d=(off+Math.sign(off)*laneMore(l))*side;if(placeTower(t,toSide(1,{x:o.x-o.dir.y*d,y:o.y+o.dir.x*d})))return true}
 if(randomTower(t))return true;sell(1,t);return false;
}
function aiSend(k,lane=1){if(!aiHolds(k)||!buy(1,k))return false;const u=S.p[1].roster.at(-1);if(UNITS[k]){if(lane===1)musterMid(1,u);if(u.lane===null)aiPlace(u,lane)}return true}
// 총동원령 등으로 받아 대기 칸에 있는 유닛을 가운데 길에 배치
function aiLevy(){for(const u of S.p[1].roster.filter(u=>u.lane===null)){musterMid(1,u);if(u.lane===null)aiPlace(u,1)}}
// 학회: 무료로 받을 주문이 살 주문(list)에 들어 있는 연구를 골라 그만큼 골드를 아낌
function aiStudy(list=[]){const id=aiPick(STUDIES.filter(id=>list.includes(QUESTS[id].spell)&&canQuest(1,id)&&!S.p[1].studied),()=>1);if(id)startQuest(1,id)}
function aiPrep(){
 const P=S.p[1],M=S.mind,id=aiOpen(),b=AI_BUILDS[id];if(!b)return false;
 M.build=id;M.loop=[...b.loop];M.step=0;M.rest=[0,0,0];M.next=0;M.volley=false;P.plan=null;choosePath(1,b.path||(b.spells||b.back?'balance':M.path));
 aiStudy(b.spells);
 const each=(o,f)=>{for(const k in o||{})for(let i=0;i<o[k];i++)f(k)};
 const out=S.advAi?rand(2)>0:rand(4)===0; // 수입 건물은 상급 AI는 절반, 일반 AI는 4분의 1 확률로 외곽 수입을 노림
 // 일반 AI는 신규 왕국 빌드의 초반 규모를 조금 낮춰 사용 (상급 AI는 그대로)
 const soft=S.advAi||!AI_NEW_K.has(id)?null:{engineer:2,squire:5};
 const cap=(o)=>!soft||!o?o:Object.fromEntries(Object.entries(o).map(([k,n])=>[k,soft[k]?Math.min(n,soft[k]):n]));
 each(cap(b.back),k=>aiSet(k,0,out&&earner(k)?[540,500,570,460,420,330,280]:[330,280,230,180,130,400,450,500]));each(b.guard,k=>aiSet(k,1,[330,300,270,240,210,180]));for(const[k,s]of b.walls||[])aiSet(k,1,[s,s-20,s+20]);
 each(b.top,k=>aiSend(k,0));each(cap(b.start),k=>aiSend(k));for(const k of b.spells||[])buy(1,k);
 if(b.muster){muster(1);aiLevy()}aiQuest();return true;
}
// ---- 1라운드의 턴 ----
// 윗길로 오는 적이 그 길의 아군보다 많은지. 그러면 건물을 짓거나 버티는 빌드는 새로 사는 유닛을 윗길로 보냄 (몰아치는 빌드는 병력이 갈라지면 더 약해져 보내지 않음)
const aiPressed=()=>{const t=aiThreat(0);return t>=50&&t>aiForce(0)*1.2};
// 상성이 너무 불리하면 유닛을 팔고 빌드를 바꿈. 라운드 중에도 유닛은 원래 가격에 팔 수 있어 사는 값 20%만 손해. 이미 출격한 유닛은 전장에 남음
// 본 것이 충분하고(saw: 가격 합), 이길 확률이 low보다 낮고, 바꾸면 gain 넘게 오를 때만. 이리저리 바꾸며 골드를 버리지 않게 한 라운드에 most번까지
const AI_SWITCH={saw:150,low:.42,gain:.2,most:2};
// 라운드 중에는 건물이 비싸고 짓는 데 시간이 걸리므로, 건물 없이 되는 빌드로만 바꿈
const aiCanSwitch=b=>!b.back&&!b.guard&&!b.walls;
function aiSwitch(){
 const P=S.p[1],M=S.mind,X=AI_SWITCH;if(locked()||S.turn<2||M.swaps>=X.most||[0,1,2].reduce((n,l)=>n+aiThreat(l),0)<X.saw)return false;
 const g=aiGuess(),now=aiChance(M.build,g);if(now>=X.low)return false;
 const best=aiBook(P.nation).filter(id=>id!==M.build&&aiCanSwitch(AI_BUILDS[id])).map(id=>[aiChance(id,g),id]).sort((a,b)=>b[0]-a[0])[0];
 if(!best||best[0]<now+X.gain)return false;
 const id=best[1],b=AI_BUILDS[id],want={};for(const o of[b.start,b.top])for(const k in o||{})want[k]=(want[k]||0)+o[k];
 M.swaps++;M.build=id;M.loop=[...b.loop];M.step=0;if(P.muster)muster(1);
 // 새 빌드에 없거나 필요한 수보다 많은 유닛을 팔아, 새 빌드의 처음 구성부터 채움. 남는 골드는 aiFollow가 차례로 삼
 for(const u of[...P.roster])if(u.paid>0&&!b.loop.includes(u.kind)&&owned(P,u.kind)>(want[u.kind]||0))sell(1,u);
 for(const k of b.spells||[])if(!P.spells[k].length)buy(1,k);
 for(const k in want)while(owned(P,k)<want[k]&&aiSend(k));
 return true;
}
function aiFollow(){
 aiSwitch();const P=S.p[1],M=S.mind,b=aiBuildNow(),e=aiRead();
 if(b.muster&&P.muster&&S.turn>b.muster)muster(1);
 aiLevy();
 for(const k of b.later||[])if(!P.spells[k].length)buy(1,k);
 if(b.scout&&S.turn===2)aiSend(b.scout,0);
 for(let i=0;i<20;i++){
  let k=M.loop[M.step%M.loop.length];
  if(e.air>.2&&UNITS[k].range<50&&!UNITS[k].antiAir&&M.step%2)k=AI_FAR[P.nation]; // 공중 유닛을 보면 절반은 원거리 유닛으로
  if(!aiSend(k,(b.back||b.guard||b.hold)&&aiPressed()?0:1))break;M.step++}
 aiQuest();
}
// 위치 사수로 병력을 모았다가 정해 둔 시각에 전진
function aiHold(b){
 const c=clock(),mine=S.orders.filter(o=>o.side===1);if(!b.hold)return;
 if(!locked()&&b.hold.some(([a,z])=>c>=a&&c<z)){if(!mine.length){const p=toSide(1,point(sideLane(1,1),290));command(1,'stand',p.x,p.y)}}
 else for(const o of mine)command(1,'advance',o.x,o.y);
}
// 점화와 순간 결빙을 번갈아 써서 과부하 없이 비전 검사의 에너지를 채움
function aiWeave(watch){
 const P=S.p[1],own=S.units.filter(u=>u.side===1&&u.hp>0&&u.kind=='spellblade'),busy=own.filter(u=>u.fighting);if(!busy.length||busy.length<Math.min(3,own.length))return;
 const foes=S.units.filter(u=>u.side===0&&u.hp>0&&seenBy(watch,u)).sort((a,b)=>b.hp-a.hp),cheap=k=>P.spells[k].length&&manaCost(P,k)<=6;
 const ice=()=>cheap('freeze')&&foes.some(u=>cast(1,'freeze',u.x,u.y)),fire=()=>cheap('ignite')&&busy.some(u=>!(u.ignite>0)&&cast(1,'ignite',u.x,u.y));
 if(P.last=='ice')fire();else ice()||fire();
}

// ---- 2라운드 ----
// 유닛과 주문은 준비 시간에 산 가격을 모두 돌려받으므로, 편성을 새로 짜서 한 길에 모음. 여러 길에 흩어 놓으면 한 길로 몰려오는 적에게 뚫림
// loop: 차례로 살 유닛(되풀이), spells: 갖출 주문, muster: 총동원령을 켬, guard: 가운데 길 앞쪽에 갖출 건물(1라운드에 남은 것도 셈), hold: 위치 사수로 모으는 시각. 왕국은 유닛만으로는 다른 세력에 밀려, 탑 옆에서 모았다가 나감. form: 2026-12-28에 강한 편성 6가지와 겨룬 승률(%)
const AI_LINE=[[0,125],[150,245]]; // 위치 사수로 모으는 [시작, 전진] 시각(초)
const AI_PLANS={
 bastion:{nation:'kingdom',name:'탑과 기사',loop:['knight','archer','archer'],guard:{tower:4},hold:AI_LINE,spells:['shield'],form:52},
 bowline:{nation:'kingdom',name:'탑과 쇠뇌',loop:['inf','archer','archer'],guard:{tower:4},hold:AI_LINE,spells:['shield'],form:48},
 kiln:{nation:'kingdom',name:'탑과 용광로',loop:['inf','inf','archer'],guard:{tower:2,furnace:2},hold:AI_LINE,spells:['shield'],form:48},
 levy:{nation:'kingdom',name:'탑과 총동원',loop:['inf','inf','archer'],guard:{tower:4},hold:AI_LINE,spells:['shield'],muster:true,form:43},
 surge:{nation:'kingdom',name:'보병 돌격',loop:['inf'],spells:['shield','whirl'],form:11},
 school:{nation:'kingdom',name:'기사 사관학교',loop:['squire','squire','archer'],guard:{tower:2,school:1},spells:['shield','charge'],form:56},
 forge:{nation:'kingdom',name:'대장간 일당백',loop:['knight','archer','inf'],guard:{tower:2,smithy:1},spells:['shield','whirl'],form:80},
 wagon:{nation:'kingdom',name:'마차 강습 & 그물',loop:['catapult','archer','knight','inf'],guard:{furnace:1,tower:2},spells:['net','shield','oil'],form:26},
 siege:{nation:'kingdom',name:'정찰 거포 & 재건',loop:['archer','archer','inf'],guard:{tower:3,cannon:1},hold:AI_LINE,spells:['shield'],form:69},
 plague:{nation:'holy',name:'순교 역병',loop:['martyr','graveknight','priest','templar'],guard:{bell:1},spells:['plague','wither','ascend','heal'],form:44},
 shepherd:{nation:'holy',name:'순례 목자',loop:['templar','priest','paladin'],guard:{wardstone:1,shepherd:2},spells:['judgment','heal'],form:74},
 inquis:{nation:'holy',name:'이단심문',loop:['inquisitor','paladin','priest','templar'],spells:['nullify','purge','wither','heal'],form:39},
 rune:{nation:'academy',name:'룬 골렘 합체',loop:['runegolem','runegolem','adept'],guard:{runewall:1},spells:['blizzard','fire','freeze','haste'],form:44},
 illusion:{nation:'academy',name:'비전 연마 환술',loop:['mirror','spellblade','adept'],spells:['bolt','decoy','haste','chain','vanish'],form:5},
 broom:{nation:'academy',name:'빗자루 비행 법사',loop:['gargoyle','pyro','adept','froster'],spells:['blizzard','fire','haste'],form:33},
 star:{nation:'academy',name:'행성 방어선(별)',loop:['golem','adept','froster'],guard:{crystal:2,icespire:2,moon:2,mercury:1},spells:['blizzard','fire'],form:67},
 pyre:{nation:'holy',name:'자폭과 묘지',loop:['zealot','zealot','zealot','necro'],spells:['raise'],form:85},
 fervor:{nation:'holy',name:'자폭과 사제',loop:['zealot','zealot','zealot','priest'],form:67},
 vigil:{nation:'holy',name:'경비와 사제',loop:['templar','templar','priest'],spells:['heal'],form:46},
 clayfire:{nation:'academy',name:'골렘과 화염',loop:['golem','adept','golem','adept','pyro'],spells:['blizzard','fire','freeze'],form:100},
 clayfrost:{nation:'academy',name:'골렘과 서리',loop:['golem','adept','adept','froster'],spells:['blizzard','fire','freeze'],form:96},
 clayblade:{nation:'academy',name:'골렘과 비전 검사',loop:['golem','adept','spellblade'],spells:['blizzard','fire','freeze'],form:79},
 battery:{nation:'academy',name:'마나 포격',loop:['golem','golem','manapot','manapot','manapot'],spells:['fire','blizzard','freeze'],form:70}
};
const aiPlanNow=()=>S.round===2?AI_PLANS[S.mind.plan]:null;
// 1라운드에 본 상대에게 맞는 정도(aiFit)와 form을 함께 봄
const aiDraft=()=>{const e=aiRead();return aiPick(Object.keys(AI_PLANS).filter(id=>AI_PLANS[id].nation===S.p[1].nation),id=>{const b=AI_PLANS[id];return(aiPlanForm(id,b)/100+.1)*b.loop.reduce((n,k)=>n+aiFit(k,e),0)/b.loop.length})||null};
// 병력을 모을 길: 대개 가장 짧은 가운데(모의 전투에서 옆길보다 크게 유리). 가끔 윗길. 아랫길은 본부까지 이어지지 않음
const aiFocus=()=>Math.random()<.85?1:0;
function aiPlanBuy(b,lane){
 const M=S.mind,P=S.p[1],e=aiRead();
 for(let i=0,miss=0;i<80&&miss<b.loop.length;i++){
  let k=b.loop[M.step%b.loop.length];
  if(e.air>.2&&UNITS[k].range<50&&!UNITS[k].antiAir&&M.step%2)k=AI_FAR[P.nation];
  if(!UNITS[k]?.golem&&P.nation=='academy'&&aiGolems(lane)>=AI_GOLEMS&&priceOf(1,STUDENT)<=P.gold&&aiHolds(STUDENT)&&Math.random()<.5)k=STUDENT; // 앞에 설 골렘이 있으면 가끔 시간을 달리는 학생
  M.step++;if(aiSend(k,lane))miss=0;else miss++}
}
function aiRally(){
 const P=S.p[1],M=S.mind,id=aiDraft(),b=AI_PLANS[id];if(!b)return false;
 M.plan=id;M.raid=Math.random()<.5;M.lane=M.main=b.guard?1:aiFocus();M.step=0;M.rest=[0,0,0];M.next=0;M.volley=false;M.lone=null;P.plan=null;
 // 1라운드의 유닛이 남으면 비율이 어긋나므로 모두 팔고 처음부터 삼. 스택을 쌓은 시골 용사만 남김
 for(const u of[...P.roster])if(u.paid>0&&!(u.kind=='hero'&&P.stacks>=10))sell(1,u);
 for(const k in SPELLS)if(P.spells[k].length&&P.gift!==k&&!(b.spells||[]).includes(k))sell(1,{kind:k});
 P.towers.filter(t=>t.kind=='altar').forEach(t=>sell(1,t)); // 매 턴 아군을 처치하므로 병력을 모을 때는 손해
 if(!!P.muster!==!!b.muster)muster(1);
 for(const k of b.spells||[])if(!P.spells[k].length)buy(1,k);
 for(const k in b.guard||{})for(let n=P.towers.filter(t=>t.kind===k&&t.lane===1).length;n<(S.advAi||!AI_NEW_K.has(id)||k!='tower'?b.guard[k]:Math.max(1,b.guard[k]-1));n++)aiSet(k,1,[330,300,270,240,210]);
 for(const u of P.roster)if(u.lane!==M.lane)aiShift(u,M.lane);
 aiSkyBuy();aiCamp(500);aiQuest();aiPlanBuy(b,M.lane);aiQuest();aiGear();return true;
}
function aiShift(u,lane){if(lane===1){musterMid(1,u);if(u.lane!==1)aiPlace(u,1)}else aiPlace(u,lane)}
// 다른 길로 오는 적을 막을 만큼만 옮기고, 필요 없어지면 다시 모음. cover: 본 적의 가치에 곱함, most: 옮기는 병력의 최대 비율, back: 가운데에서 본 적의 가치가 이만큼이면 가운데로 돌아옴
const AI_COVER={from:120,cover:.9,most:.6,back:300,raid:.3}; // raid: 드래곤을 노릴 때 아랫길로 보내는 비율
function aiCover(){
 const P=S.p[1],M=S.mind,X=AI_COVER,all=P.roster.reduce((n,u)=>n+worth(u.kind),0),free=u=>!soleOut(1,u.kind)&&!UNITS[u.kind].trio,held=l=>P.roster.reduce((n,u)=>n+(UNITS[u.kind].trio&&goesTo(u,l)?bodyWorth(u.kind):0),0); // held: 그 길로 나가는 헤카테의 몫
 if(M.lane!==1&&aiThreat(1)>=X.back)M.lane=M.main=1; // 옆길로 가다가도 가운데로 큰 병력이 오면 돌아옴
 for(const l of openLanes()){
  if(l===M.lane)continue;const t=aiThreat(l);let need=!buildable(l)?M.raid&&lowPrize()?all*X.raid:0:t<X.from?0:Math.min(t*X.cover,all*X.most);if(need>0)need=Math.max(0,need-held(l)); // 아랫길의 적은 본부까지 오지 못하므로 막지 않음
  for(const u of P.roster.filter(u=>u.lane===l&&free(u))){if(need>0)need-=worth(u.kind);else aiShift(u,M.lane)}
  for(const u of P.roster.filter(u=>u.lane===M.lane&&free(u))){if(need<=0)break;need-=worth(u.kind);aiShift(u,l)}}
}
function aiMarch(danger){
 const P=S.p[1],M=S.mind,b=aiPlanNow();
 if(P.muster?danger&&P.base.hp<700:b.muster&&!danger)muster(1);
 for(const u of P.roster.filter(u=>u.lane===null))aiShift(u,M.lane);
 for(const k of b.spells||[])if(!P.spells[k].length)buy(1,k);
 aiQuest();aiPlanBuy(b,M.lane);aiCover();aiGear();
}
