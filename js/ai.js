const rand=n=>Math.floor(Math.random()*n);
const openLanes=()=>[0,1,2].filter(laneOpen);
const warLanes=()=>openLanes().filter(buildable); // 본부까지 이어지는 길. 아랫길은 드래곤을 노릴 때만 씀
// AI의 기억(S.mind). 안개 규칙을 지키려고, 실제로 본 것(aiWatch)만 담음. 라운드가 바뀌어도 이어짐
// seen: 길마다 본 상대 유닛의 종류별 수 (턴마다 절반으로 줄어 최근 것이 중요해짐), towers: 본 상대 건물과 설치물, fields: 상대의 주문이나 스킬 영역을 본 적이 있는지
// sky: 본 유닛 중 공중부양 빗자루를 탄 유닛의 가격 합 (seen처럼 턴마다 절반으로 줄어듦)
// main: 주로 공격하는 길, lone: '고독한 전사'와 일당백을 위해 1기만 보내는 길(없으면 null), rest: 길마다 다시 위치 사수를 쓸 수 있는 시각, next: 다음에 판단할 시각
// build: 1라운드에 고른 빌드(aibuild.js), loop: 그 빌드가 차례로 살 유닛, step: 지금까지 산 수, swaps: 빌드를 바꾼 횟수, plan: 2라운드에 고른 편성(AI_PLANS), lane: 2라운드에 병력을 모으는 길, raid: 2라운드에 드래곤을 노릴지
// volley: 마나탄을 이어 쏘는 중인지, path: 성국일 때 고를 길(PATHS)
const newMind=()=>({seen:[{},{},{}],towers:{},fields:false,main:1,lone:null,rest:[0,0,0],next:0,volley:false,sky:0,wings:[0,0],wingLane:1,build:null,loop:[],step:0,swaps:0,plan:null,raid:false,lane:1,path:aiPick(PATHS,id=>id=='balance'?4:3)});
// wings: 한 번에 본 적 공중 유닛의 가장 많은 수 [이번 턴, 지난 턴], wingLane: 그 길
const AI_THINK=.4; // 판단하는 간격(초). 한 번에 주문을 하나만 씀
const clock=()=>S.turn*TURN-S.t; // 이번 라운드가 시작된 뒤 흐른 시간
const worth=k=>UNITS[k]?.sacred?0:COST[k]||UNITS[k]?.value||40; // 소환된 유닛과 왕실 보병은 가격이 없음
const bodiesOf=k=>UNITS[k]?.pack||UNITS[k]?.trio?.n||1,bodyWorth=k=>worth(k)/bodiesOf(k); // 하나를 사면 나오는 몸의 수와, 전장에 있는 몸 하나의 가치 (사냥개, 헤카테)

// ---- 상대 읽기 ----
const aiThreat=l=>Object.entries(S.mind.seen[l]).reduce((n,[k,c])=>n+worth(k)*c,0);
const aiForts=l=>Object.values(S.mind.towers).filter(t=>t.lane===l).length;
const aiForce=l=>S.p[1].roster.reduce((n,u)=>n+(UNITS[u.kind].trio?goesTo(u,l)?bodyWorth(u.kind):0:u.lane===l?worth(u.kind):0),0); // 헤카테는 나가는 길마다 한 몸만큼
// 본 상대 유닛의 특징별 비율(가격 기준, 0~1). 아무것도 못 봤으면 모두 0
function aiRead(){
 const n={air:0,melee:0,ranged:0,swarm:0,heavy:0,armor:0,skill:0,race:0,immune:0};let sum=0;
 for(const seen of S.mind.seen)for(const k in seen){const u=UNITS[k],v=worth(k)*seen[k];sum+=v;
  if(u.air)n.air+=v;if(u.range<50)n.melee+=v;else n.ranged+=v;
  if(u.hp<=110)n.swarm+=v;if(u.hp>=200)n.heavy+=v;if(u.armor)n.armor+=v;if(u.skill)n.skill+=v;if(u.race)n.race+=v;if(u.immune)n.immune+=v}
 n.air+=S.mind.sky;if(sum)for(const k in n)n[k]/=sum;n.air=Math.min(1,n.air);
 n.forts=Object.values(S.mind.towers).filter(t=>!BUILDINGS[t.kind].wall).length;n.walls=Object.keys(S.mind.towers).length-n.forts;return n;
}
// 주문이 상대에게 얼마나 잘 맞는지 (e는 aiRead). 여기 없는 주문은 1
const AI_SPELL_FIT={
 fire:e=>1.2+e.swarm+Math.min(1,e.forts*.3),firewall:e=>1+e.swarm,blizzard:e=>1+e.swarm,chain:e=>1+e.swarm,meteor:e=>2+e.swarm,whirl:e=>1+e.swarm,dream:e=>1+e.swarm*.5,
 elquines:e=>S.p[1].towers.some(t=>t.kind=='manawell')?1+.5*e.swarm:.5,abszero:e=>1.5+.6*e.swarm,isolate:()=>S.p[1].base.hp<S.p[1].base.max*.7?1:.3,salamander:e=>1.5+.4*e.swarm,fault:e=>.9+.5*e.swarm,iceform:e=>.9+.5*e.melee-.5*e.air,encase:()=>S.p[1].roster.some(u=>worth(u.kind)>=250)?1:.4,
 ignite:()=>1.1,freeze:e=>.8+1.4*e.heavy,bolt:e=>.8+e.heavy,wither:e=>.6+1.4*e.heavy,purge:e=>.2+2.5*e.skill,hush:e=>.3+1.2*e.skill+e.armor+e.immune+.4*e.heavy,judgment:()=>S.p[1].faith>=60?1.6:.3,banish:e=>S.p[0].nation=='holy'?.2+4*e.race:0,
 rot:e=>e.forts?1.3:.4,nullify:()=>S.mind.fields?1.6:.4,rush:e=>.8+.6*e.ranged,charge:()=>1.1,taunt:()=>1.0,firearrow:e=>.7+.6*e.ranged,fortress:()=>1.2,demolish:e=>.9+.4*e.swarm,truce:()=>1.0,heir:()=>1.0,wasteland:e=>.9+.4*e.swarm,convert:e=>e.forts?1.3:.4,defile:()=>0,fuse:()=>S.p[1].base.hp>700&&S.graves.filter(q=>q.side===1).length>=AI_FUSE?1.4:0,talion:()=>1.1,deathless:()=>1.0,
 net:e=>.7+.6*e.heavy+1.5*e.air,oil:()=>owned(S.p[1],'furnace')?1.8:.5,plague:e=>.8+e.swarm,reap:e=>S.p[1].base.hp<S.p[1].base.max*.85?1.1+e.swarm:.5,decoy:()=>.8,stargaze:()=>S.mind.main===LOW.lane||Object.keys(S.mind.towers).length?.3:.6,vanish:()=>.8,mirrorworld:()=>1.1,midas:()=>1.1,singularity:e=>.9+.5*e.swarm,cronus:()=>owned(S.p[1],'saturn')?Math.min(2,.7*S.p[1].towers.filter(canSwallow).length):0,
 bookmark:e=>e.forts?1+Math.min(.6,e.forts*.2):.3,forge:()=>S.p[1].roster.filter(u=>UNITS[u.kind].golem).length>=4?2.5:.2,push:()=>.8,sanctum:()=>.7};
// k가 지금까지 본 상대에게 얼마나 잘 맞는지. 1이 보통, 클수록 좋음
function aiFit(k,e=aiRead()){
 if(SPELLS[k])return(AI_SPELL_FIT[k]?AI_SPELL_FIT[k](e):1)*(SPELLS[k].dmg?1-.8*e.immune:1); // 가고일에게는 피해 주문이 통하지 않음
 const u=UNITS[k],b=BUILDINGS[k];let m=1;if(ITEMS[k])return 1+.7*(e.melee-e.ranged); // 공중부양 빗자루: 공중 유닛과 같음
 if(u){
  if(u.jest)return .8+1.5*e.skill; // 궁정 광대: 스킬을 쓰는 적이 많을수록 좋음
  m*=u.range>=50||u.antiAir?1+e.air:1-.6*e.air; // 근접 유닛은 공중 유닛을 공격하지 못함
  if(u.air)m*=1+.7*(e.melee-e.ranged);
  if(u.splash||u.rubble||u.blast||u.trio||u.stack||u.skill?.hell||u.skill?.dash||u.skill?.breath||u.skill?.swords)m*=1+e.swarm;
  if(u.immune)m*=S.p[0].nation=='academy'?1.5:1+.4*e.skill;
  if(u.sunder)m*=S.p[0].nation=='holy'?1.8:S.p[0].nation=='academy'?1.2:.8; // 보호막을 얻는 것이 많은 세력에게
  if(u.plate)m*=S.p[0].nation=='academy'?1.3:1; // 견습 법사의 확정 치명타에 강함
  if(u.skill?.hurl)m*=.5+1.5*e.ranged+.3*Math.min(4,e.walls); // 왕의 오른팔: 설치물 뒤의 원거리 유닛이 많을 때
  if(u.skill?.rift)m*=.4+1.4*e.ranged+.2*Math.min(4,e.forts); // 뫼비우스 궤도기구: 원거리 유닛과 공격 건물이 많을 때
  if(u.volley)m*=.3+Math.min(1.7,e.forts*.4); // 공성탑: 구조물만 공격하므로 상대의 건물이 많을 때
  if(u.siege)m*=1+Math.min(1,e.forts*.3);
  if(u.hp>=200)m*=1+.4*e.ranged;
  if(u.atk>=40)m*=1+.5*e.heavy;else if(u.atk<=16)m*=1-.5*e.armor; // 약한 공격은 기사의 피해 감소에 거의 막힘
 }else if(b.wall){if(b.low)m*=1-.9*e.air;if(b.pulse)m*=.7+.6*e.swarm}
 else if(b.avenge)m*=(1+e.swarm)*(1-.9*e.air); // 공격하는 지상 적이 많을수록 좋음
 else if(b.atk){if(b.splash||b.nova)m*=1+e.swarm;else if(b.pool)m*=1+.5*e.swarm;else if(b.laser)m*=1+.7*e.heavy;else if(b.atk>=40)m*=1+.4*e.heavy;if(b.ground)m*=1-.9*e.air;if(S.p[1].base.hp<S.p[1].base.max*.7)m*=1.6}
 return m;
}

// ---- 길 고르기와 배치 ----
// 주로 공격할 길: 상대의 유닛과 건물이 적은 길. 상대가 골드를 많이 키운 가운데 거점은 탈환 보상이 커서 더 고름. 빼앗을 거점이나 드래곤, 보물 상자가 있으면 조금 더 고름
function aiAim(){
 const M=S.mind,score=l=>aiThreat(l)+aiForts(l)*100+rand(150)-POSTS.reduce((n,q,i)=>q.lane!==l||S.posts[i].owner===1?n:n+60+(q.loot&&q.gold&&S.posts[i].owner===0?2*postBase(i)*postRun(0,i)*(q.lootMul||1):0),0);
 M.main=warLanes().filter(l=>l!==M.lone).map(l=>[score(l),l]).sort((a,b)=>a[0]-b[0])[0][1];
}
// 길마다 필요한 전력. 상대가 많이 오는 길일수록, 주로 공격하는 길일수록 큼
function aiNeed(l){
 const M=S.mind,P=S.p[1];if(!laneOpen(l)||l===M.lone)return 0;
 if(!buildable(l))return lowPrize()?200:30;
 const hurt=P.base.hp<P.base.max*.4;let n=120+aiThreat(l)*(hurt?1.6:1.1);
 if(l===M.main)n*=hurt?1.2:S.p[0].disarm?2.2:1.7; // 상대 본부가 총동원령으로 공격하지 못하면 더 몰아붙임
 return n;
}
// 배교자의 무덤을 쓸 유닛(사령술사, 무덤 기사)의 수. l을 적으면 그 길에 배치한 것만
const aiHeirs=l=>S.p[1].roster.filter(u=>HEIRS.includes(u.kind)&&(l===undefined||u.lane===l)).length;
// 무덤을 쓸 유닛이 없는 길에 남은 배교자를, 있는 길로 옮김
// 내일을 빌리기: 그 길의 전력이 상대보다 클 때만 켬
function aiBorrow(){for(const r of S.p[1].roster)if(isStudent(r)&&r.lane!==null)r.want=aiForce(r.lane)>aiThreat(r.lane)?1:0}
// 던질 유닛이 모자라게 된 왕의 오른팔은 옮기고, 갈 길이 없으면 팖
function aiHurlers(){for(const u of S.p[1].roster.filter(u=>u.kind=='rightarm'&&u.lane!==null))if(hurlTeam(1,u.lane)<AI_HURL){const l=aiRoom(u)[0];if(l!==undefined)aiPlace(u,l);else sell(1,u)}}
function aiPenance(){aiHurlers();for(const u of S.p[1].roster)if(u.kind=='apostate'&&!aiHeirs(u.lane)){const l=aiLane(u.kind);if(aiHeirs(l)&&!laneNo(1,u,l))aiPlace(u,l)}}
function aiLane(k){
 const P=S.p[1],M=S.mind,ok=l=>l!==undefined&&l!==null&&laneOpen(l)&&l!==M.lone;
 if(k=='apostate'){const spare=l=>aiHeirs(l)-P.roster.filter(u=>u.kind==k&&u.lane===l).length,l=[0,1,2].filter(l=>ok(l)&&aiHeirs(l)).sort((a,b)=>spare(b)-spare(a))[0];if(l!==undefined)return l}
 if(k=='rightarm'||k===STUDENT){const l=aiRoom({kind:k,lane:null}).sort((a,b)=>k===STUDENT?aiGolems(b)-aiGolems(a):hurlTeam(1,b)-hurlTeam(1,a))[0];if(l!==undefined)return l}
 if(k=='oortwhale'){const l=aiRoom({kind:k,lane:null}).sort((a,b)=>aiSkies(b)-aiSkies(a))[0];if(l!==undefined)return l}
 if(k=='wagon')return M.lone===0?1:0; // 윗길로 (아랫길로는 가지 못함)
 if(k=='sapper'){const w=P.towers.find(t=>t.build===1&&ok(t.lane));if(w)return w.lane}
 if(k=='squire'){const s=P.towers.find(t=>t.kind=='school'&&ok(t.lane));if(s)return s.lane}
 if(k=='artisan'){const w=P.towers.find(t=>BUILDINGS[t.kind].work&&!t.pupils&&t.want!==0&&ok(t.lane))||P.towers.find(t=>t.hp<t.max&&ok(t.lane));if(w)return w.lane} // 빈 대장간이나 다친 구조물이 있는 길로
 if(k=='pilgrim'){const l=[0,1].filter(ok).sort((a,b)=>aiThreat(a)-aiThreat(b))[0];if(l!==undefined)return l} // 순례자: 거점이 있는 길 중 적이 적은 쪽으로
 if(k=='hero'&&P.rank==1&&S.dragon&&ok(2))return 2; // 성검 찾기: 깨어난 용사를 드래곤에게 보냄
 return openLanes().filter(ok).map(l=>[(aiForce(l)+worth(k)/2)/aiNeed(l)*aiJam(l,k)*(.85+Math.random()*.3),l]).sort((a,b)=>a[0]-b[0])[0][1];
}
// 밀집을 피하려고, 같은 종류(근접 또는 원거리)가 이미 많은 길은 덜 고르게 하는 배수
const aiJam=(l,k)=>1+Math.max(0,S.p[1].roster.filter(u=>u.lane===l&&isFar(u)===isFar({kind:k})).length+1-CROWD.free)*(isFar({kind:k})?CROWD.far:CROWD.near)*2;
// 유닛 u를 배치할 자리가 남은 길
// 꿈꾸는 별은 매 턴 얻는 마나(기본, 연구, 완성된 마나 샘의 평균)가 AI_DREAM 이상일 때만 삼. 산 뒤에는 이번 턴에 wake.mana를 채울 수 있을 때까지 마나를 모았다가 한꺼번에 씀(aiBurst). 이미 떨어진 턴에는 마나가 가득 찼을 때만 씀
const AI_DREAM=30,aiManaIn=()=>turnMana(1)+S.p[1].towers.filter(t=>built(t)&&BUILDINGS[t.kind].mana).reduce((n,t)=>{const[a,b]=BUILDINGS[t.kind].mana;return n+yieldOf(t,(a+b)/2)},0);
const DREAM_FOE=['meteor','fire','firewall','blizzard','chain','freeze','bolt','abszero','salamander'],DREAM_OWN=['ignite','haste'],DREAM_MIX=[...DREAM_FOE,...DREAM_OWN,'decoy']; // 몰아 쓸 때 쓰는 주문: 적에게, 아군에게, 길에
// 가진 주문을 이어 써서 모자란 마나 need를 채울 수 있는지. 과부하로 비싸지다가 몇 마나 모자라게 끝나는 것을 막음. Q는 P를 본뜬 가상의 상태, k는 먼저 쓸 주문
function aiCanFill(Q,need,own,k,seen=new Set()){
 if(need<=0)return true;const key=[need,Q.last,Q.heat,Q.mana].join();if(!k){if(seen.has(key))return false;seen.add(key)}
 for(const s of k?[k]:own){const n=manaCost(Q,s);if(!n||n>Q.mana)continue;
  if(aiCanFill(Object.assign(Object.create(Q),{mana:Q.mana-n,last:SPELLS[s].el,prior:SPELLS[s].el,heat:heatOf(Q,s)}),need-n,own,null,seen))return true}
 return false;
}
function aiBurst(k){
 const P=S.p[1];if(!dreamReady(1)||dreamStuck(1)||P.spent+P.mana<dreamWake().mana)return false;
 return aiCanFill(P,dreamWake().mana-P.spent,DREAM_MIX.filter(s=>SPELLS[s].mana&&P.spells[s].length&&canTry(P,s)&&!aiSworn(s)),k);
}
const aiSpellReady=(P,k)=>spellReady(P,k)&&(P.loan===k||!SPELLS[k].mana||!dreamOwn(1)||aiBurst(k)||P.mana>=manaMax(P));
const aiRoom=u=>warLanes().filter(l=>l!==S.mind.lone&&!laneNo(1,u,l)&&(u.kind!='apostate'||aiHeirs(l)>0)&&(u.kind!='rightarm'||hurlTeam(1,l)>=AI_HURL)&&(u.kind!=STUDENT||aiGolems(l)>=AI_GOLEMS)&&(u.kind!='oortwhale'||aiSkies(l)>=AI_WHALE)).sort((a,b)=>aiForce(a)-aiForce(b));
// 왕의 오른팔은 던질 유닛이 AI_HURL기 이상인 길에만. 시간을 달리는 학생은 앞에 설 골렘이 AI_GOLEMS기 이상인 길에만, 2라운드부터 모두 AI_STUDENTS기까지
const AI_HURL=3,AI_GOLEMS=2,AI_STUDENTS=3,aiGolems=l=>S.p[1].roster.filter(u=>u.lane===l&&UNITS[u.kind].golem).length,aiStudents=()=>S.p[1].roster.filter(u=>u.kind===STUDENT).length;
const aiHolds=k=>k=='walkobs'&&!MIMIC_LIST.some(p=>ownPlanet(1,p))?false:k===STUDENT&&(S.round<2||aiStudents()>=AI_STUDENTS)?false:UNITS[k]?.wake?aiManaIn()>=AI_DREAM:!UNITS[k]||aiRoom({kind:k,lane:null}).length>0;
// 근접 유닛은 배치 범위의 앞쪽에, 원거리 유닛은 뒤쪽에 세움
// ---- 투망꾼, 화차, 용병 캠프 (왕국)와 천문대, 고래 (학회) ----
const aiGuns=k=>{const b=BUILDINGS[k];return!!(b.atk||b.bomb||b.mortar||b.rocket||b.cloud)};
const AI_WHALE=2,aiWings=()=>Math.max(...S.mind.wings),aiSkies=l=>S.p[1].roster.filter(u=>u.lane===l&&u.kind!='oortwhale'&&airUnit(u)).length; // AI_WHALE: 고래는 우리 공중 유닛이 이만큼 있는 길에만
// 본 적 공중 유닛이 1~2기면 투망꾼과 쇠뇌탑, 3기 이상이고 해금했으면 대공 화차. 공중 적이 없으면 사지 않음
function aiSkyBuy(){
 const P=S.p[1],n=aiWings();if(P.nation!='kingdom'||S.round<2||!n)return;
 if(n>=3&&unlocked(1,'hwacha')){if(canBuy(1,'hwacha'))aiBuild('hwacha');return} // '저 새는 해로운 새다'를 완료하기 전에는 아래로 막음
 if(owned(P,'netter')<Math.min(n,3)&&canBuy(1,'netter'))aiRecruit('netter');
 if(!P.towers.some(t=>t.kind=='tower'&&t.lane===S.mind.wingLane)&&canBuy(1,'tower'))aiBuild('tower');
}
// 용병 캠프: 2라운드부터, 수입 건물을 갖춘 뒤에 1채. keep: 남겨 둘 골드
function aiCamp(keep){
 const P=S.p[1];if(P.nation!='kingdom'||S.round<2||owned(P,'mercamp')||P.gold<keep)return;
 if(!P.towers.some(t=>BUILDINGS[t.kind].income||BUILDINGS[t.kind].interest||BUILDINGS[t.kind].customs)&&!(canBuy(1,'supply')&&aiBuild('supply')))return;
 if(canBuy(1,'mercamp'))aiBuild('mercamp');
}
// 고용: first면 공중 적이 보일 때 공중을 칠 수 있는 용병만 (다른 것을 사기 전에), 아니면 살 것을 산 뒤 남은 골드로
function aiHire(first){
 for(const t of S.p[1].towers){if(!BUILDINGS[t.kind].hire||!t.guest||t.hired||hireNo(1,t))continue;
  const u=UNITS[t.guest];if(first&&!(aiWings()&&(u.range>=50||u.antiAir)))continue;hireMerc(1,t)}
}
// 천구 거상가 들 행성: 본 적 유닛이 많으면 금성, 적 건물이 많으면 토성, 그 밖에는 화성. 없는 행성이면 있는 것을 저절로 듦
function aiPlanets(){
 const list=S.p[1].roster.filter(isObs);if(!list.length)return;
 const n=S.mind.seen.reduce((a,s)=>a+Object.values(s).reduce((x,y)=>x+y,0),0),forts=Object.values(S.mind.towers).filter(t=>!BUILDINGS[t.kind].wall).length,k=forts>=3&&forts*2>=n?'saturn':n>=6?'icespire':'crystal';
 for(const r of list)if(r.planet!==k)setPlanet(1,r,k);
}
// 고래는 함께 날 유닛이 모자라게 되면 공중 유닛이 있는 길로 옮김
function aiWhales(){for(const u of S.p[1].roster)if(u.kind=='oortwhale'&&aiSkies(u.lane)<AI_WHALE){const l=aiRoom(u)[0];if(l!==undefined)aiPlace(u,l)}}
// 길이 가득 찼으면 본부까지 이어지는 다른 길 중 전력이 적은 곳으로. 이미 배치한 유닛은 그대로 둠
function aiPlace(u,lane=aiLane(u.kind)){
 if(laneNo(1,u,lane)){if(u.lane!==null)return;lane=aiRoom(u)[0];if(lane===undefined)return}
 const l=sideLane(1,lane),q=point(l,(UNITS[u.kind].range<50?165:95)+Math.random()*50);
 if(!placeUnit(1,u,toSide(1,{x:q.x+Math.random()*40-20,y:q.y+Math.random()*40-20}))||u.lane!==lane)randomUnit(1,u,lane);
}
// 공격 건물과 설치물은 상대가 많이 오는 길에, 나머지 건물은 한가한 길의 본부 가까이에 놓음. 수입 건물은 절반의 확률로 외곽 수입을 노림. 놓을 곳이 없으면 되팖
function aiBuild(k){
 if(!buy(1,k))return false;
 const t=S.p[1].towers.at(-1),b=BUILDINGS[k],guard=b.atk||b.wall||b.study||b.warp||b.mortar||b.rocket||b.ward||b.knell||b.avenge||b.shove||b.mimic,out=(earner(k)||!!b.egg)&&rand(2)>0;
 const lanes=warLanes().map(l=>[(aiThreat(l)+(l===S.mind.main?0:60))/(1+S.p[1].towers.filter(o=>o.lane===l&&(BUILDINGS[o.kind].atk||BUILDINGS[o.kind].wall)).length)+rand(80),l]).sort((x,y)=>guard?y[0]-x[0]:x[0]-y[0]).map(x=>x[1]);
 if(b.rocket||k=='tower'&&aiWings())lanes.sort((x,y)=>(y===S.mind.wingLane)-(x===S.mind.wingLane)); // 공중 적이 온 길에
 for(const lane of lanes)for(let i=0;i<40;i++){
  const l=sideLane(1,lane),[a,z]=b.wall?[230,endOf(WALL_S,l)]:guard?[220,endOf(TOWER_S,l)]:out?[270,endOf(TOWER_S,l)]:[TOWER_S[0],320],o=onLane(l,point(l,a+Math.random()*(z-a)));
  const off=b.wall?0:(rand(2)?1:-1)*((b.stun?56+rand(10):58+rand(70))+laneMore(l)),at=toSide(1,{x:o.x-o.dir.y*off,y:o.y+o.dir.x*off}); // 수호상은 깨어나는 범위가 좁으므로 길에 바짝 붙임
  if((!out||remoteAt(k,1,at))&&placeTower(t,at))return true}
 if(randomTower(t))return true;
 sell(1,t);return false;
}
const aiRecruit=k=>aiHolds(k)&&buy(1,k)&&(UNITS[k]&&aiPlace(S.p[1].roster.at(-1)),true); // 빗자루는 대기 칸에 두었다가 aiGear에서 줌
// '고독한 전사'와, 완료한 뒤의 일당백을 위해 비워 둘 길: 2라운드부터, 상대가 가장 적게 오는 길. 상대가 많이 오면 그만둠
function aiLone(){
 const P=S.p[1],M=S.mind;M.lone=null;if(P.nation!='kingdom'||S.round<2||P.roster.length<5)return;
 const all=[0,1,2].map(aiThreat),l=[0,1,2].filter(l=>!P.towers.some(t=>t.kind=='school'&&t.lane===l)).sort((a,b)=>all[a]-all[b])[0];
 if(all[l]<=Math.max(...all)*.5)M.lone=l;
}
// 이미 배치한 유닛을 옮김: 전력이 남는 길에서 모자란 길로. 차원문을 연 길의 유닛은 그대로 둠
function aiArrange(){
 const P=S.p[1],M=S.mind;aiLone();if(M.main===M.lone)aiAim();
 const gated=l=>P.gates.includes(l),free=u=>!u.ride&&!UNITS[u.kind].cargo&&!gated(u.lane)&&!(u.kind=='squire'&&owned(P,'school'))&&u.kind!='sapper'&&u.kind!='artisan'&&!['apostate','rightarm','oortwhale',STUDENT].includes(u.kind)&&!soleOut(1,u.kind)&&!UNITS[u.kind].sacred&&!UNITS[u.kind].trio; // 헤카테는 어느 길에 놓아도 같으므로 옮기지 않음
 if(M.lone!==null){
  const here=P.roster.filter(u=>u.lane===M.lone),plain=u=>!UNITS[u.kind].escort&&!UNITS[u.kind].levy&&!UNITS[u.kind].sole;
  const keep=here.find(plain)||P.roster.filter(u=>plain(u)&&u.lane!==null&&free(u)).sort((a,b)=>UNITS[b.kind].hp-UNITS[a.kind].hp)[0];
  for(const u of here)if(u!==keep)aiPlace(u);
  if(keep&&keep.lane!==M.lone)aiPlace(keep,M.lone)}
 const lanes=openLanes().filter(l=>l!==M.lone),ratio=l=>aiForce(l)/aiNeed(l);
 for(let i=0;i<Math.max(2,P.roster.length/4);i++){
  const a=lanes.reduce((x,y)=>ratio(y)>ratio(x)?y:x),b=lanes.reduce((x,y)=>ratio(y)<ratio(x)?y:x);if(ratio(a)<=ratio(b)*1.4+.1)break;
  const u=P.roster.filter(u=>u.lane===a&&free(u)&&!laneNo(1,u,b)&&(aiForce(b)+worth(u.kind))/aiNeed(b)<ratio(a)).sort(()=>Math.random()-.5)[0];if(!u)break;
  aiPlace(u,b)}
 aiPenance();aiWhales();
}
// 장인 아이템: 먼저 합친 뒤 배치한 유닛에게 나누어 줌. 같은 것을 든 유닛이 있으면 그 자리에서 합치고, 더 낮은 단계를 든 유닛은 바꿔 들며, 그다음이 빈칸. 지팡이는 스킬이 있는 유닛에게, 나머지는 자리가 남은 비싼 유닛부터. 혼자 보내는 유닛은 어차피 쓰러지기 쉬워 제외
function aiGear(){
 mergeAll(1);
 const want=(u,o)=>{const same=sameGear(u,o.kind);return same?same.kind===o.kind?3:ITEMS[o.kind].lv>ITEMS[same.kind].lv?2:0:(u.items||[]).length<ITEM_MAX?1:0};
 for(const o of[...S.p[1].items].sort((a,b)=>(ITEMS[b.kind].lv||0)-(ITEMS[a.kind].lv||0))){
  const flown=ITEMS[o.kind].air&&S.round>=3?S.p[1].roster.filter(u=>u.lane!==null&&flockKind(u.kind)&&airUnit(u)).map(u=>u.kind):[],fresh=u=>flown.includes(u.kind)?0:1; // 3라운드의 빗자루는 아직 날지 않는 종류부터
  const u=S.p[1].roster.filter(u=>canGear(1,u)&&!gearNo(1,o.kind,u)&&want(u,o)&&u.lane!==S.mind.lone&&!UNITS[u.kind].tend&&!UNITS[u.kind].levy).sort((a,b)=>want(b,o)-want(a,o)||fresh(b)-fresh(a)||bodyWorth(b.kind)-bodyWorth(a.kind))[0];
  if(u)equip(1,o,u)}
}
// 매 홰: 비싼 공격 건물부터 달고, 모두 most개가 될 때까지 더 삼. left: 남겨 둘 골드 (3라운드의 일반 판단만)
function aiPerch(most,left=0){
 const P=S.p[1];if(P.nation!='kingdom'||S.round<3)return;
 const free=()=>P.towers.filter(t=>t.lane!==null&&!perchNo(1,t)).sort((a,b)=>COST[b.kind]-COST[a.kind])[0],own=()=>P.towers.filter(t=>t.perch).length;
 for(let t;t=free();){let o=P.items.find(o=>o.kind=='perch');if(!o){if(own()>=most||P.gold-priceOf(1,'perch')<left||!buy(1,'perch'))return;o=P.items.at(-1)}if(!setPerch(1,o,t))return}
}
// '검은 고양이는 태우지 마시오': 날아다니는 종류가 하나 모자라면 가고일 1기를 삼 (3라운드의 일반 판단만)
function aiCat(){
 const P=S.p[1],q=()=>P.quests.blackcat;if(S.round<3||P.nation!='academy'||q()?.done)return;
 aiGear();autoQuest(1);if(q()&&!q().done&&flockPlan(1)===FLOCK.kinds-1&&!owned(P,'gargoyle')&&canBuy(1,'gargoyle'))aiRecruit('gargoyle');
}
// 퀘스트나 총동원령으로 받아 대기 칸에 있는 유닛을 배치
function aiGift(){S.p[1].roster.filter(u=>u.lane===null).forEach(u=>aiPlace(u))}

// ---- 구매 ----
// 고를 확률의 기본값. 여기에 aiFit을 곱함. 없는 것은 따로 다룸(hero, school, altar와 3티어 유닛)
const AI_WEIGHT={
 inf:10,scout:4,wagon:8,heavyinf:12,squire:3,archer:22,sapper:5,artisan:5,knight:14,crusher:6,jester:4,catapult:9,commander:7,tower:9,cannon:6,mortar:6,furnace:8,supply:7,engineer:4,wall:4,rampart:4,
 templar:18,pilgrim:7,martyr:8,apostate:9,graveknight:9,shepherd:7,heavengate:7,ossuary:7,revivalshrine:7,holyegg:7,bell:6,priest:14,zealot:13,necro:11,paladin:9,dirgepriest:9,reliquary:9,inquisitor:7,silentmonk:7,gatekeeper:7,angel:10,statue:7,thorncrown:6,madonna:6,swordangel:6,wardstone:6,prayer:5,censer:5,stigmata:5,mercywell:5,chapel:6,oathstone:5,belfry:5,cloister:5,
 adept:12,spellblade:9,manapot:8,golem:12,runegolem:12,froster:9,skybroom:9,gargoyle:9,pyro:11,mirror:6,ringward:7,timestudent:8,crystal:9,icespire:6,moon:7,manawell:6,mercury:6,workshop:7,observatory:5,warper:6,jupiter:5,saturn:8,uranus:12,neptune:9,runewall:5,
 hound:14,gladeguard:12,thornsprite:10,gladebow:16,rogue:9};
const AI_ACE={kingdom:['marshal','king','mastersmith','siegetower','rightarm'],holy:['seraph','fallen','pope','casket','sixwing'],academy:['hecate','pluto','dreamstar','walkobs','oortwhale','mobius'],union:[]};
const AI_SPELLS=n=>n=='academy'?[2,4,spellMax(S.p[1])]:[1,3,5]; // 라운드마다 갖추려는 주문의 수. 학회는 마나로 쓰므로 더 많이
// 가중치에 비례해 하나를 고름. 모두 0이면 undefined
function aiPick(list,f){const w=list.map(k=>Math.max(0,f(k)));let r=Math.random()*w.reduce((a,b)=>a+b,0);return list.find((k,i)=>w[i]>0&&(r-=w[i])<0)}
const aiGoods=()=>NATIONS[S.p[1].nation].tiers.flat().filter(k=>canBuy(1,k)&&aiHolds(k));
// 절대선이나 금기의 맹세를 지키는 동안에는 그 맹세를 깨는 주문을 사거나 쓰지 않음
const aiDark=()=>!!S.p[1].quests.forbidden,aiSworn=k=>{const q=S.p[1].quests[shutBy(k)];return!!q&&!q.done};
const aiSpellPick=(most=1e9)=>{const e=aiRead();return aiPick(aiGoods().filter(k=>SPELLS[k]&&COST[k]<=most&&!aiSworn(k)),k=>aiFit(k,e)*(k=='raise'&&aiDark()?3:1))};
function aiWeight(k,e,bought){
 const P=S.p[1],n=owned(P,k),b=BUILDINGS[k];if(k=='ironcloud')return!n&&P.gold>=900?99:0;let w=AI_WEIGHT[k]||0;if(!w)return 0;
 if(b){
  const cheap=k=='prayer'||k=='manawell';
  if(n>=(cheap?4:3)||(bought[k]||0)>=(cheap?2:1))return 0;
  if((b.income||b.bank||b.vault||b.mana||b.faith||b.flock)&&S.round==1)w*=2; // 매 턴 얻는 것은 일찍 살수록 이득
  if(P.quests.fortify&&!P.quests.fortify.done&&P.towers.length<4)w*=2.5; // 축성 명령: 구조물 4개
  if(P.vows.includes('offering')&&!b.wall&&P.towers.filter(t=>!BUILDINGS[t.kind].wall).length<4)w*=2.5; // 공양의 맹세: 성국 건물 4채
 }
 if(b?.guard&&(n||P.towers.length<3))return 0; // 행운의 목성: 겹치지 않으므로 1채만, 지킬 건물이 있을 때만
 if((b?.sun||b?.tide||b?.avenge||b?.warp)&&n||b?.study&&n>=2)return 0; // 천왕성과 해왕성, 효과가 겹치지 않는 응보의 가시관은 1채만
 if(STAR_PLANETS.includes(k)&&!n&&!P.quests.stars?.done&&planetCount(P,STAR_PLANETS)>=1)w*=2.5; // 별 헤는 밤: 서로 다른 행성 3종 채움
 if(STAR_PLANETS.includes(k)&&!n&&S.round>1&&!P.quests.align?.done&&planetCount(P,STAR_PLANETS)>=2)w*=3; // 행성 정렬: 모자란 행성을 채움
 if(k=='squire')w=!P.quests.squires?.done&&n<6?14:owned(P,'school')&&n<8?14:3;
 if(k=='sapper'&&(n>=2||!P.towers.some(t=>t.build===1&&t.lane!==null)&&P.base.hp>=P.base.max*.9))return 0;
 if(k=='artisan'){const empty=P.towers.some(t=>BUILDINGS[t.kind].work&&!t.pupils&&t.want!==0&&t.lane!==null);if(n>=2||!empty&&P.base.hp>P.base.max*.8&&!P.towers.some(t=>t.lane!==null&&t.hp<t.max))return 0;if(empty)w*=3}
 if(k=='engineer'&&P.nation=='kingdom'&&!P.quests.bulwark?.done)w*=1.7; // 도시 설계와 최선의 공격은 방어: 본부의 체력을 늘림
 if(ITEMS[k]&&P.roster.filter(u=>fitsGear(k,u,1)).length<=P.items.filter(o=>o.kind==k).length)return 0; // 빗자루를 줄 유닛이 있을 때만
 if(k=='pilgrim'&&n>=almsMost(1))return 0; // 한 턴에 보상을 받는 인원까지만
 if(k=='wagon'&&(n||P.roster.filter(u=>canRide(u.kind)).length<5))return 0; // 태우고도 근접 유닛이 남을 때만 1대
 if(k=='scout'&&owned(P,'bombard'))w*=3; // 천둥포는 척후병이 찾은 적 건물을 최우선으로 쏨
 if(k=='jester'&&n)return 0; // 공격하지 않으므로 1명만 (해금 여부는 canBuy가 확인)
 if(k=='scout'&&n)return 0; // 전투력이 거의 없으므로 1명만
 if(k=='apostate'&&n>=aiHeirs())return 0; // 무덤을 쓸 사령술사와 무덤 기사의 수까지만
 if(k=='manapot'&&n>=6)return 0; // 너무 많으면 마나가 넘치고 전투력이 모자람
 if(k=='golem'&&!P.quests.golemry?.done)w*=1.4;
 if((k=='necro'||k=='graveknight')&&aiDark())w*=2;
 return w*aiFit(k,e);
}
// 상대에게 맞지 않는 유닛은 팔아서 다른 유닛으로 바꿈 (유닛은 산 가격을 모두 돌려받음). 퀘스트에 필요한 유닛은 남김
function aiTrade(){
 const P=S.p[1],e=aiRead(),keep=u=>!(u.paid>0)||!!UNITS[u.kind].cargo||!!u.ride||AI_ACE[P.nation].includes(u.kind)||['hero','sapper','artisan'].includes(u.kind)||u.kind=='squire'&&!P.quests.squires?.done||u.kind=='golem'&&!P.quests.golemry?.done;
 P.roster.filter(u=>!keep(u)&&aiFit(u.kind,e)<.75).slice(0,Math.ceil(P.roster.length/3)).forEach(u=>sell(1,u));
 P.roster.filter(u=>u.kind=='apostate').slice(aiHeirs()).forEach(u=>sell(1,u)); // 무덤을 쓸 유닛보다 많은 배교자
}
// 부서진 건물의 복구: 가진 골드의 30%까지. 싸우는 건물을 먼저, 같으면 비싼 것부터. 마친 공양 제단처럼 곧 팔 것은 제외
function aiMend(){
 const P=S.p[1];let left=P.gold*.3;const gun=o=>{const b=BUILDINGS[o.kind];return b.atk||b.bomb||b.mortar||b.rocket||b.cloud||b.avenge||b.smite?1:0};
 for(const o of P.ruins.filter(o=>o.kind!='altar').sort((a,b)=>gun(b)-gun(a)||COST[b.kind]-COST[a.kind])){const n=ruinPrice(o);if(n<=left&&!ruinNo(1,o)&&mendRuin(1,o.id))left-=n}
}
function aiShop(){
 if(S.learn)return; // 튜토리얼의 상대는 스스로 움직이지 않음
 for(const t of S.p[1].towers)if(canCash(1,t)&&(t.stock||0)>=3)cashWorkshop(1,t); // 준비 시간에는 쌓인 공방 골드를 꺼내 쇼핑에 씀
 aiMend();
 if(S.round===1&&aiPrep())return; // 1라운드는 정해 둔 빌드대로 (aibuild.js)
 if(S.round===2&&aiRally())return; // 2라운드는 정해 둔 편성을 한 길에 모음
 const P=S.p[1],M=S.mind,can=k=>canBuy(1,k),bought={};M.rest=[0,0,0];M.next=0;M.volley=false;P.plan=null;choosePath(1,M.path);
 M.lone=null;aiAim();aiTrade();
 if(!P.muster&&P.base.hp>600)muster(1); // 총동원령이 없는 세력은 아무 일도 없음
 if(P.nation=='holy'){ // 강림 의식을 마치면 쓸모없어진 제단은 팖
  const ritual=P.quests.ritual;if(ritual&&ritual.done)P.towers.filter(t=>t.kind=='altar').forEach(t=>sell(1,t));
  else if(!owned(P,'altar')&&can('altar')&&Math.random()<.4)aiBuild('altar');
 }
 aiGift();aiCat();const e=aiRead();
 aiSkyBuy();aiCamp(400);aiPerch(2,300);
 if(can('marshal'))aiRecruit('marshal');
 const ace=aiPick(AI_ACE[P.nation].filter(k=>can(k)&&aiHolds(k)),k=>aiFit(k,e));if(ace&&Math.random()<.6)aiRecruit(ace);
 if(can('bombard')&&!owned(P,'bombard')&&P.gold>=1400&&e.forts>=2&&aiBuild('bombard')&&!owned(P,'scout'))aiRecruit('scout');
 if(can('school')&&!owned(P,'school'))aiBuild('school');
 if(can('hero')&&Math.random()<(S.round>1?.6:.35))aiRecruit('hero');
 if(can('smithy')&&!owned(P,'smithy'))aiBuild('smithy');
 // 주문: 1라운드부터, 가진 골드의 일부로 상대에게 맞는 것을 삼
 let bricks=P.gold*.3,purse=P.gold*(P.nation=='academy'?.3:S.round>1?.25:.2); // 유닛은 매 턴 다시 출격하므로, 건물(bricks)과 주문(purse)에 쓰는 골드에는 상한을 둠
 P.tried.length>=spellMax(P)&&Object.keys(SPELLS).filter(k=>P.spells[k].length&&!canTry(P,k)).forEach(k=>sell(1,{kind:k})); // 더는 쓸 수 없는 주문은 팖
 while(spellCount(P)<AI_SPELLS(P.nation)[S.round-1]){const k=aiSpellPick(purse);if(!k||!buy(1,k))break;purse-=COST[k]}
 aiQuest();
 for(let i=0;i<200;i++){
  const k=aiPick(aiGoods().filter(k=>!SPELLS[k]),k=>BUILDINGS[k]&&COST[k]>bricks?0:aiWeight(k,e,bought));if(!k)break;
  if(BUILDINGS[k]){bought[k]=(bought[k]||0)+1;bricks-=COST[k];aiBuild(k);if(perchFits(k))aiPerch(2,150)}else if(!aiRecruit(k))break;
 }
 aiQuest();aiArrange();aiGear();aiPerch(2);aiCat();aiLoad();aiPlanets();
}
// ---- 퀘스트 ----
// 대부분은 저절로 시작되므로, 직접 시작해야 하는 것(manual)만 고름. 하지 않을 맹세는 바꿀 기회가 있을 때 바꿈
const AI_VOWS=['devotion','justice','mercy','temperance','mission','offering'];
// 처음 고르는 연구는 그 속성의 주문을 무료로 주므로 언제나 고를 만함
function aiReady(id){
 const P=S.p[1];if(QUESTS[id].spell&&!P.studied)return true;
 if(id=='frostmaster')return P.spells.blizzard.length>0; // 냉기 통달: 눈보라를 산 뒤에
 if(id=='firemaster')return P.roster.some(u=>u.kind=='pyro')||Object.keys(SPELLS).some(k=>SPELLS[k].el=='fire'&&P.spells[k].length>0); // 화염 숙련: 화상을 입힐 수 있을 때
 if(id=='arcanemaster')return Object.keys(SPELLS).some(k=>SPELLS[k].el=='arcane'&&P.spells[k].length>0); // 비전 연마: 비전 주문이 있을 때
 return true;
}
function aiEdictPick(){
 const P=S.p[1];if(P.nation!='kingdom'||S.learn)return null;
 const guns=P.towers.filter(t=>t.lane!==null&&!!gunOf(t)?.atk).length;
 return thriveTowers(1,t=>t.lane!==null)>=2?'edictThrive':guns>=2?'edictHold':'edictMarch';
}
function aiQuest(){
 const P=S.p[1];
 if(P.nation=='kingdom'&&!S.learn){
  const want=aiEdictPick();
  if(S.phase=='prep'&&want&&P.quests[want]?.done&&P.edict!==want)switchEdict(1,want);
  if(canEdict(1)){const ord=[want,...EDICTS].filter((v,i,a)=>v&&a.indexOf(v)===i);const pick=ord.find(id=>canQuest(1,id));if(pick)startQuest(1,pick)}
 }
 while(P.reroll>0){const other=P.vows.find(id=>!AI_VOWS.includes(id)&&canReroll(1,id)&&!P.quests[id]?.got[0]);if(!other||!rerollVow(1,other))break}
 // 셋 중 하나만 진행할 수 있는 연구는 그 속성의 주문을 많이 가진 것을 더 자주 고름
 const el={firemaster:'fire',frostmaster:'ice',arcanemaster:'arcane'},id=aiPick(Object.keys(QUESTS).filter(id=>QUESTS[id].manual&&!QUESTS[id].oath&&!QUESTS[id].edict&&canQuest(1,id)&&aiReady(id)),id=>1+Object.keys(SPELLS).filter(k=>SPELLS[k].el==el[id]&&P.spells[k].length).length);
 if(id)startQuest(1,id);
}

// ---- 턴마다 ----
const aiValue=list=>list.reduce((n,u)=>n+bodyWorth(u.kind),0); // 전장에 있는 유닛의 가격 합
function aiTurn(){
 if(S.learn)return;
 const P=S.p[1],M=S.mind,watch=eyes(1),left=u=>u.side?project(u.lane,u):len(u.lane)-project(u.lane,u); // left: 상대 본부까지 남은 거리
 const foes=S.units.filter(u=>u.side==0&&u.hp>0&&!isOrb(u)&&seenBy(watch,u)),own=S.units.filter(u=>u.side==1&&u.hp>0&&!isOrb(u));
 // 위험: 적이 본부 앞까지 왔거나, 이번 턴에 닿을 수 있는 적을 그 길의 아군이 막지 못할 때
 const danger=foes.some(u=>left(u)<500)||[0,1].some(l=>{const f=aiValue(foes.filter(u=>u.lane===l&&left(u)<1250));return f>0&&f>aiValue(own.filter(u=>u.lane===l))});
 for(const seen of M.seen)for(const k in seen){seen[k]/=2;if(seen[k]<.2)delete seen[k]}
 M.sky/=2;M.wings=[0,M.wings[0]];aiPlanets();
 if(!aiBuildNow()){aiSkyBuy();if(!danger)aiCamp(260)}
 if(aiBuildNow())return aiFollow();
 if(aiPlanNow())return aiMarch(danger);
 if(S.turn%3==0)aiAim();
 if(Math.random()<.3)P.plan=null;
 // 총동원령: 본부가 안전할 때만 켜 둠
 if(P.muster?danger||P.base.hp<500:!danger&&P.base.hp>600)muster(1);
 aiGift();aiArrange();aiQuest();aiGear();if(!danger)aiPerch(3,60);aiCat();
 // 턴마다 모인 골드로 상대에게 맞는 유닛과 주문을 더 삼. 위험하면 있는 대로 유닛을 삼. 절제의 맹세가 있고 안전할 때는 일부 골드를 남겨 둠
 const e=aiRead(),save=P.quests.temperance&&!danger&&P.gold>=120,spare=()=>save?P.gold-100:P.gold;
 if(!danger&&spellCount(P)<Math.min(spellMax(P),AI_SPELLS(P.nation)[S.round-1]+1)&&Math.random()<.4){const k=aiSpellPick(spare()*.9);if(k)buy(1,k)}
 // 새 건물은 다 짓는 데 시간이 걸리므로, 위험하지 않을 때 가끔 골드의 절반까지만
 if(!danger&&Math.random()<.35){const k=aiPick(aiGoods().filter(k=>BUILDINGS[k]&&priceOf(1,k)<=spare()*.5),k=>aiWeight(k,e,{}));if(k)aiBuild(k)}
 for(let i=0;i<20&&(danger||Math.random()<.7);i++){
  const k=aiPick(aiGoods().filter(k=>(UNITS[k]||ITEMS[k])&&priceOf(1,k)<=spare()),k=>AI_ACE[P.nation].includes(k)?25*aiFit(k,e):k=='hero'?6:aiWeight(k,e,{}));
  if(!k||!aiRecruit(k))break}
 aiGear();aiCat();aiLoad();aiForest();
}
// AI의 숲속 교역소 활용
function aiForest(){
 const P=S.p[1];
 if(!S.market.open||S.phase!='round')return;
 const disc=marketDiscount(1)>0;if(Math.random()>(disc?.55:.28))return;
 const order=S.market.slots.map((s,i)=>[s,i]).filter(([s,i])=>s&&!s.sold&&!MARKET_ITEMS[s.kind].spell&&canBuyMarket(1,i)).sort(()=>Math.random()-.5);
 for(const[s,i]of order){
  const k=s.kind;
  if(k=='m_repair'&&P.base.hp>P.base.max*.85&&!P.towers.some(t=>!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&built(t)&&t.hp<t.max*.8))continue;
  if(k=='m_scaffold'&&!P.towers.some(t=>t.build===1&&t.hp>0))continue;
  if(k=='m_bell'&&S.units.filter(u=>u.side===1&&u.hp>0&&UNITS[u.kind].skill).length<2)continue;
  if(k=='m_bond'&&(S.round==3&&S.turn>12||S.round<3&&S.turn>7))continue;
  if(k=='m_ink'&&!Object.keys(P.spells).some(sk=>P.spells[sk].length&&inkApplies(1,sk)))continue;
  if(buyMarket(1,i))break;
 }
}

// ---- 주문, 기적, 전술 ----
// 용의 보물: 상자를 줍자마자, 보이는 상황에서 가장 도움이 될 카드를 고름. 점수는 효과를 골드로 어림한 값
function aiTrove(watch){
 const P=S.p[1],h=P.hoard;if(!h||h.pick)return;
 const lost=lostRate(P.base),seen=S.units.filter(u=>u.side===1||seenBy(watch,u)),foes=seen.filter(u=>!u.side&&u.hp>0),deep=u=>troveDeep(1,u),l=foes.filter(u=>u.lane!==LOW.lane).sort((a,b)=>deep(a)-deep(b))[0]?.lane??1,sum=list=>list.reduce((n,u)=>n+bodyWorth(u.kind),0);
 const score={
  dEye:()=>150+sum(foes.filter(u=>dist(u,P.base)<600))*.8+lost*400,dFear:()=>sum(foes)*(.3+lost*.45),dMolt:()=>{const rev=moltList(1);return rev.reduce((n,t)=>n+COST[t.kind],0)+moltRepairList(1,TROVE.cards.dMolt.count-rev.length).reduce((n,t)=>n+(COST[t.kind]||0)*.4,0)},
  dPact:()=>300+lost*450,dClaw:()=>Object.values(S.mind.towers).length*65,dBreath:()=>sum(foes.filter(u=>u.lane===l&&deep(u)<len(l)/2))*1.1,
  dScale:()=>Math.min(scaleHeal(1),P.base.max-P.base.hp)*(.8+lost),dBlood:()=>armyWorth(1,seen)*bloodGain(1),dFang:()=>fangCount(1,seen)*75};
 pickTrove(1,h.cards.map(k=>[score[k](),k]).sort((a,b)=>b[0]-a[0])[0][1]);
}
// 전투 중 AI_THINK초마다: 보고, 전술과 주문을 씀
function aiWorkshop(){
 const P=S.p[1],v=BUILDINGS.workshop.vault;
 for(const t of P.towers){
  if(!canCash(1,t)||(t.stock||0)<3)continue;
  if(t.hp<t.max*.6||(t.stock||0)+(remote(t)?OUTSKIRT.k:1)>v.max||S.round<3&&S.turn>=10)cashWorkshop(1,t);
 }
}
// 대기 칸에 들어온 드래곤/비늘갉이 보상은 라운드 중에 AI가 사용함 (용의 보물 쿨다운 중에도 비늘갉이는 계속 사용)
function aiRewards(){const P=S.p[1];for(const o of[...P.rewards]){if(o.k!='gnawer'&&P.troveWait>0)continue;useReward(1,o.id)}}
// 용의 알 등으로 얻은 교역소 1회용 주문(P.bag) 활용
function aiBag(watch){
 const P=S.p[1];if(!P.bag.length||S.phase!='round')return;
 const allies=S.units.filter(u=>u.side===1&&u.hp>0&&!u.phantom&&!isOrb(u));
 const foes=S.units.filter(u=>u.side===0&&u.hp>0&&!isOrb(u)&&seenBy(watch,u));
 for(let bi=0;bi<P.bag.length;bi++){
  const k=P.bag[bi].k;let at=null;
  if(k=='m_gust'){
   const car=foes.find(u=>u.chest&&!airUnit(u)&&!(u.miracle>0));
   at=car||foes.find(u=>!airUnit(u)&&!(u.miracle>0)&&foes.filter(o=>!airUnit(o)&&dist(u,o)<SPELLS.m_gust.r).length>=2);
  }else if(k=='m_ward'){
   at=allies.find(u=>u.fighting||u.hp<u.max*.85);
  }else if(k=='m_cleanse'){
   at=allies.find(u=>[...HAMPERS,'flame','tSlow'].some(h=>u[h]>0));
  }else if(k=='m_duel'){
   at=allies.filter(u=>u.fighting&&!(u.duelCrit>0)).sort((a,b)=>bodyWorth(b.kind)-bodyWorth(a.kind))[0];
  }else if(k=='m_drain'){
   at=foes.find(u=>UNITS[u.kind].skill&&(u.energy||0)>=45);
  }else if(k=='m_drop'){
   const t=foes.find(u=>u.chest&&lowDeep(1,u)<LOW_MID+LOW.ring*.8)||allies.find(u=>u.fighting);
   if(t&&typeof dropSpot(1,t.x,t.y)!=='string')at=t;
  }else if(k=='m_flare'){
   if(S.round>1&&lowPrize()&&!seenBy(watch,RING))at=RING;
   else if(foes.length)at=foes[0];
  }
  if(at&&cast(1,k,at.x,at.y,BAG+bi))return;
 }
}
function aiStep(){
 if(S.learn)return;
 const M=S.mind;if(clock()<M.next)return;M.next=clock()+AI_THINK;
 aiWorkshop();aiRewards();
 const watch=eyes(1);aiWatch(watch);aiTrove(watch);aiBag(watch);aiHire(S.t>TURN-4);const b=aiBuildNow(),h=b||aiPlanNow();if(b||h&&h.hold)aiHold(h);else aiTactics(watch);if(b&&b.weave)aiWeave(watch);else aiCast(watch);
}
// 마나로 쓰는 주문은 하나를 골라(P.plan) 그 마나를 남겨 둠. 싼 주문만 쓰다가 유성 낙하를 못 쓰는 것을 막음. 마나가 가득 차면 무엇이든 씀
// 과부하가 걸리지 않는 속성을 먼저 고름. 마나탄은 BOLT_SAVE만큼 모은 뒤 이어 쏘아(M.volley) 피해를 키우고, 그동안 다른 주문은 쓰지 않음
const BOLT_SAVE=53; // 4발(7+11+14+21)을 이어 쏠 수 있는 마나. 5번째는 35가 더 듦
// '마나 압축'을 하는 동안, 본부가 절반보다 튼튼하고 마나가 HOARD 이상이면 주문을 참고 끝까지 모음. 1라운드에는 번 마나를 바로 쓰는 편이 훨씬 강해 참지 않음
const HOARD=60,aiHoard=P=>S.round>1&&!!P.quests.condense&&!P.quests.condense.done&&P.mana>=HOARD&&P.base.hp>P.base.max/2;
function aiAfford(P,k){
 if(!SPELLS[k].mana||P.loan===k||aiBurst())return true;const M=S.mind;if(aiHoard(P))return false;
 if(M.volley)return k=='bolt';
 const cost=manaCost(P,k);
 // 과부하가 심한(+200% 이상) 주문은 다른 속성의 주문이 있으면 쓰지 않음. 과부하 때문에 마나 최대치로도 못 쓰게 된 계획은 버림
 if(k!='bolt'&&cost&&overRate(P,k)>=2&&Object.keys(SPELLS).some(s=>SPELLS[s].el&&SPELLS[s].el!==SPELLS[k].el&&P.spells[s].length&&canTry(P,s)))return false;
 if(P.plan&&manaCost(P,P.plan)>manaMax(P))P.plan=null;
 if(!P.plan){
  const own=Object.keys(SPELLS).filter(s=>SPELLS[s].mana&&s!='portal'&&s!='cronus'&&(s!='forge'||S.units.filter(u=>u.side==1&&UNITS[u.kind].golem).length>3)&&P.spells[s].length&&canTry(P,s)),cool=own.filter(s=>s=='bolt'||!overloaded(P,s)),e=aiRead();
  P.plan=aiPick(cool.length?cool:own,s=>aiFit(s,e))||null}
 if(!P.plan||P.mana>=manaMax(P))return true;
 if(P.plan=='bolt')return P.mana-cost>=BOLT_SAVE;
 return k==P.plan||P.mana-cost>=SPELLS[P.plan].mana;
}
// 여러 명에게 쓰는 주문은 가장 많이 모인 곳에, 1명에게 쓰는 주문(min이 1)은 목록의 앞에서부터 씀
const AI_FUSE=10; // 융합은 우리 무덤이 이만큼 모인 곳에만. 부정한 흉물, 피의 제단, 마왕성은 스스로 병력과 건물을 잃으므로 AI가 사지 않음
const AI_GRAVES=SPELLS.raise.cap; // 되살리기는 무덤이 이만큼 모인 곳에만 (금기의 맹세를 하는 동안에는 하나 적게). 횟수가 적고 본부의 체력을 쓰므로 아낌
function aiCast(watch){
 const P=S.p[1],M=S.mind,own=S.units.filter(u=>u.side==1&&u.hp>0&&!u.chest&&!isOrb(u)),mid=u=>project(u.lane,u)/len(u.lane); // mid: 0은 상대 본부, 1은 내 본부
 if(P.surge&&!P.free&&Object.keys(SPELLS).filter(k=>P.spells[k].length&&canTry(P,k)).length>1)cast(1,'surge',0,0,LOAN);
 let done=false; // 한 번에 하나만 씀
 const use=(k,list,near,min=4,sure=false)=>{
  if(done||!list.length||!aiSpellReady(P,k)||!sure&&!aiAfford(P,k)||aiSworn(k))return;
  if(P.loan===k&&!P.loanKeep&&S.t<6)min=Math.max(1,min-2); // 곧 사라질 1회용 주문은 아끼지 않음
  if(SPELLS[k].mana&&aiBurst())min=Math.max(1,min-2); // 꿈꾸는 별을 깨우려고 몰아 쓰는 중
  else if(SPELLS[k].mana&&P.mana>=70&&min>2&&k!='firewall')min--; // 마나가 넉넉하면 조금 덜 모였어도 씀
  const count=u=>list.reduce((n,o)=>n+(dist(o,u)<near),0);
  const best=min>1?list.map(u=>[count(u),u]).filter(c=>c[0]>=min).sort((a,b)=>b[0]-a[0]).map(c=>c[1]):list;
  for(const u of best.slice(0,8))if(cast(1,k,u.x,u.y)){done=true;if(k==P.plan&&!M.volley)P.plan=null;return}};
 const seen=S.units.filter(u=>u.side==0&&u.hp>0&&!isOrb(u)&&seenBy(watch,u)),foes=seen.filter(u=>!(u.miracle>0)&&!(u.iso>0)&&!immune(u)&&!(inGarden(u)&&u.hp<=1.01)); // 불멸·영원의 뜰 체력 1 적에게는 피해 주문을 아낌
 const forts=S.p[0].towers.filter(t=>t.lane!==null&&t.hp>0&&seenBy(watch,t)),base=S.p[0].base,pending=u=>S.falls.reduce((n,f)=>n+(f.tg===u?f.dmg||0:0),0);
 const strong=(list,hp)=>list.filter(u=>u.chest||u.fighting&&u.max>=hp).sort((a,b)=>!!b.chest-!!a.chest||b.max-a.max); // 보물 상자를 든 적을 가장 먼저 노림
 // 금기 전용 능력 '종말': 죄악 6,666이 차고 본부 체력이 충분하면 주력 길로 소환
 if(canMiracle(1,'beast')&&P.base.hp>600){const l=warLanes().includes(M.main)?M.main:1,q=decoySpot(1,l,130);useMiracle(1,'beast',q.x,q.y)}
 // 기적: 본부가 많이 다쳤으면 만물 창조, 아니면 비싼 유닛의 무덤이 모인 곳에 부활, 그것도 없으면 싸우다 다친 아군이 모인 곳에 불멸
 if(!hasForbidden(1)&&P.faith>=MIRACLE_COST){
  if(P.base.hp<=P.base.max/2&&!(P.genesis>0))useMiracle(1,'genesis');
  else{const q=S.graves.find(q=>q.side===1&&!S.falls.some(f=>f.k=='revive'&&f.side===1&&dist(f,q)<MIRACLES.revive.r)&&reviveList(1,q.x,q.y).reduce((n,o)=>n+(COST[o.kind]||40),0)>=700);if(q)useMiracle(1,'revive',q.x,q.y);
   else{const need=P.quests.absolute&&!P.quests.absolute.done?350:450,u=own.find(u=>{if(!u.fighting||u.hp>=u.max*.6||u.miracle>0)return false;const g=undyingList(1,u.x,u.y).filter(o=>o.fighting&&!(o.miracle>0));return g.reduce((n,o)=>n+worth(o.kind),0)>=need||g.length>=3&&g.filter(o=>o.hp<o.max*.6).length>=2});if(u)useMiracle(1,'undying',u.x,u.y)}}}
 // 무효화는 보이는 적의 영역에, 정화는 싸우면서 에너지가 많이 찼거나 오라를 켠 적에게
 use('nullify',[...S.hells,...S.sanctums,...S.falls].filter(z=>z.side===0&&!z.tg&&!z.lava&&!MIRACLES[z.k]&&seenBy(watch,z)),1,1);
 use('purge',seen.filter(u=>u.aura>0||UNITS[u.kind].skill&&u.max>=200&&u.fighting&&energyOf(u)>=ENERGY.max*.6),100,1);
 use('purge',seen.filter(u=>UNITS[u.kind].skill&&u.fighting&&energyOf(u)>=ENERGY.max*.5),100,2);
 use('nullify',seen.filter(u=>u.fighting&&(u.shield>=60||UNITS[u.kind].magic)),SPELLS.nullify.r,5); // 방어막이 두껍거나 마법생물이 많이 모여 싸우는 곳
 use('purge',own.filter(u=>stopped(u)&&!(u.bound>0)||u.root>0||u.wither>0||u.hush>0||u.silence>0),100,3); // 묶인 아군이 많은 곳
 use('hush',strong(seen,200).filter(u=>!(u.hush>0)&&(energyOf(u)>=ENERGY.max*.5||['armor','immune','plate','stack','rage'].some(k=>UNITS[u.kind][k]))),1,1);
 // 봉인된 궤: 적과 곧 마주칠 때 바쳐 악마를 꺼냄. 이미 악마가 있으면 기다림
 if(!own.some(u=>u.kind=='fiend'))use('sacrifice',own.filter(u=>u.kind=='casket'&&u.hp>=u.max-1e-6&&foes.some(f=>f.lane===u.lane&&dist(f,u)<260)),1,1);
 // 심판: 십자가 안의 적에게 줄 피해(남은 체력까지만)가 충분할 때
 if(!done&&aiSpellReady(P,'judgment')&&P.faith>=40){const gain=u=>judged(1,u.x,u.y).filter(o=>foes.includes(o)).reduce((n,o)=>n+Math.min(o.hp,P.faith),0),[n,u]=foes.map(u=>[gain(u),u]).sort((a,b)=>b[0]-a[0])[0]||[0];if(n>=350)use('judgment',[u],1,1)}
 // 마나탄: 마나를 모은 뒤 싸우는 강한 적이나 건물에 이어 쏨. 이미 날아가는 것으로 처치할 수 있는 적은 제외
 if(P.plan=='bolt'||M.volley){
  const prey=[...strong(foes,180),...forts.filter(t=>own.some(u=>u.fighting&&u.lane===t.lane&&dist(u,t)<200))].filter(t=>t.hp>pending(t));
  if(!M.volley&&P.mana>=BOLT_SAVE&&prey.length&&aiSpellReady(P,'bolt'))M.volley=true;
  if(M.volley){use('bolt',prey,1,1);if(!done)M.volley=false,P.plan=null}}
 // 빙결에 걸린 적이 모여 있으면 화염구가 2배
 use('fire',foes.filter(u=>u.chill>0&&(u.fighting||stopped(u))),SPELLS.fire.r,3,!M.volley&&overRate(P,'fire')<2);
 use('meteor',foes.filter(u=>u.fighting||stopped(u)),110,3); // 떨어지는 동안 피하지 못하게 싸우는 적에게
 // 절대영도와 샐러맨더는 싸우는 무리에, 빙벽은 아군이 적은 길로 다가오는 무리의 앞에, 결정화는 곧 쓰러질 비싼 아군에게. 시간 격리는 본부 가까이에서 크게 밀릴 때만
 use('abszero',foes.filter(u=>u.fighting&&!stopped(u)),SPELLS.abszero.r,6);
 if(P.mana>=90&&!elquineOf(1).length)use('elquines',foes.filter(u=>u.fighting||stopped(u)),SPELLS.elquines.r,5); // 소환한 뒤에도 마나를 계속 쓰므로 마나가 넉넉할 때만
 use('salamander',foes.filter(u=>u.fighting||stopped(u)),SPELLS.salamander.r,4);
 use('fault',foes.filter(u=>u.fighting&&mid(u)>.5&&faultable({side:1,lane:u.lane,got:[]},u)),SPELLS.fault.r,6); // 전조가 길므로, 우리 쪽 깊숙이 들어와 싸우느라 머물 무리에게
 use('encase',own.filter(u=>u.fighting&&!u.phantom&&!(u.encase>0)&&bodyWorth(u.kind)>=200&&u.hp<u.max*.3&&encasePick(1,u.x,u.y)===u),1,1);
 use('isolate',foes.filter(u=>u.fighting&&mid(u)>.7&&own.filter(o=>dist(o,u)<150).length<=2),SPELLS.isolate.r,5);
 if(!done&&aiSpellReady(P,'iceform')&&aiAfford(P,'iceform')){const u=foes.filter(u=>!u.fighting&&!airUnit(u)&&buildable(u.lane)&&mid(u)>.45&&foes.filter(o=>dist(o,u)<100).length>=4).sort((a,b)=>mid(b)-mid(a))[0];if(u){const q=point(u.lane,project(u.lane,u)+90);if(cast(1,'iceform',q.x,q.y)){done=true;if(P.plan=='iceform')P.plan=null}}}
 use('fire',foes.filter(u=>u.fighting||stopped(u)),SPELLS.fire.r,3);
 use('firewall',foes.filter(u=>foes.some(o=>o.lane===u.lane&&(o.fighting||stopped(o))&&dist(o,u)<SPELLS.firewall.wide)),SPELLS.firewall.wide,6); // 싸우느라 5초 뒤에도 그 자리에 있을 무리에게. 마나가 넉넉해도 6명 이상일 때만
 // 건물: 여럿이 모여 있거나 아군이 공격하고 있을 때. 본부는 화염구로 끝낼 수 있을 만큼 약할 때
 if(base.hp<=aegisCut(0,210*baseGuard()*baseFlank(0))&&seenBy(watch,base))use('fire',[base],1,1,!M.volley);
 use('fire',forts.filter(t=>t.chill>0&&t.hp>60),1,1);use('fire',forts,SPELLS.fire.r,2);if(P.mana>=90)use('fire',forts.filter(t=>t.hp>40),1,1);
 use('meteor',forts.filter(t=>!BUILDINGS[t.kind].wall),110,2);
 use('dream',seen.filter(u=>!stopped(u)),90,3);use('dream',seen.filter(u=>u.chest&&!stopped(u)),1,1);
 // 퇴치는 싸우는 강한 대상 1명이나 약한 대상 3명에게
 const unholy=foes.filter(u=>UNITS[u.kind].race);use('banish',unholy.filter(u=>u.fighting&&u.max>=100),1,1);use('banish',unholy,100,3);
 // 골렘 창조는 싸우는 골렘이 있고 4기 이상 모인 곳에
 const golems=own.filter(u=>UNITS[u.kind].golem&&!u.count&&!u.phantom);if(golems.some(u=>u.fighting))use('forge',golems,SPELLS.forge.r);
 // 눈보라는 영역이 남으므로, 싸우느라 그 자리에 머물 무리와 그 옆의 구조물에. 이미 내 눈보라가 있는 곳은 피함
 use('blizzard',[...foes,...forts].filter(o=>!S.hells.some(z=>z.ice&&z.side===1&&dist(z,o)<z.r)&&foes.some(f=>(f.fighting||stopped(f))&&dist(f,o)<SPELLS.blizzard.r)),SPELLS.blizzard.r,3);
 // 점화는 싸우는 아군 중 여러 명을 때리는 유닛, 자주 때리는 유닛부터
 use('ignite',own.filter(u=>u.fighting&&!u.phantom&&!(u.ignite>0)&&!stopped(u)&&u.hp>u.max*.4).sort((a,b)=>!!UNITS[b.kind].splash-!!UNITS[a.kind].splash||UNITS[a.kind].cd-UNITS[b.kind].cd),SPELLS.ignite.r,2);
 // 시간 가속은 싸우는 아군이 3명 이상 모인 곳, 비싼 아군 1명, 또는 적이 사거리 안에 든 공격·달 건물에게. 곧 죽거나 막 걸린 것은 제외
 use('haste',own.filter(u=>u.fighting&&!u.phantom&&!(u.haste>0)&&!stopped(u)&&u.hp>u.max*.4),SPELLS.haste.r,3);
 use('haste',own.filter(u=>u.fighting&&!u.phantom&&!(u.haste>0)&&!stopped(u)&&bodyWorth(u.kind)*(u.count||1)>=300&&u.hp>u.max*.5).sort((a,b)=>bodyWorth(b.kind)*(b.count||1)-bodyWorth(a.kind)*(a.count||1)),1,1);
 use('haste',P.towers.filter(t=>hasteable(t)&&!(t.haste>0)&&!(t.numb>0)&&seen.filter(f=>dist(f,t)<=rangeOf(t)).length>=2),1,1);
 // 봉인의 책갈피는 아군 3기 이상이 사거리 안에 든 공격 건물 중 가장 비싼 것에
 use('bookmark',forts.filter(t=>aiGuns(t.kind)&&!(t.iso>0)&&sealable(t)&&!(t.numb>0)&&own.filter(u=>!u.phantom&&(BUILDINGS[t.kind].rocket?flyer(u):BUILDINGS[t.kind].mortar?!airUnit(u):gunHits(t,u))&&(BUILDINGS[t.kind].bomb||dist(u,t)<=rangeOf(t)+u.r)).length>=3).sort((a,b)=>COST[b.kind]-COST[a.kind]),1,1);
 // 투명화는 곧 적과 마주칠, 숨을 수 있는 아군 3명 이상이 모인 곳에
 use('vanish',own.filter(u=>canVanish(u)&&!u.fighting&&seen.some(f=>dist(f,u)<230)),SPELLS.vanish.r,3);
 // 연쇄 번개는 가장 큰 피해를 주는 순서로 번지는 적부터. 5명쯤(마나가 넉넉하면 4명) 맞을 때만
 if(!done&&aiSpellReady(P,'chain')){const total=u=>chainPath(seen,u.x,u.y).reduce((n,t,i)=>n+(foes.includes(t)?chainDmg(i):0),0),[n,u]=foes.map(u=>[total(u),u]).sort((a,b)=>b[0]-a[0])[0]||[0];if(n>=(P.mana>=70||P.loan==='chain'&&S.t<6?220:330))use('chain',[u],1,1)}
 // 포획 그물은 상자를 든 적, 아군 근접 유닛 곁의 공중 유닛, 싸우는 아주 튼튼한 적에게. 그런 적이 없으면 아직 싸우지 않고 다가오는 무리에
 const loose=seen.filter(u=>!stopped(u)&&!(u.root>0)&&!S.falls.some(f=>f.k=='net'&&f.side===1&&f.tg===u));
 use('net',loose.filter(u=>u.chest||airUnit(u)&&own.some(o=>!canHit(o,u)&&dist(o,u)<120)||u.fighting&&u.max>=400).sort((a,b)=>!!b.chest-!!a.chest||b.max-a.max),1,1);
 use('net',loose.filter(u=>!u.fighting&&own.some(o=>dist(o,u)<250)),SPELLS.net.blast,4);
 // 기름은 우리 전장 용광로의 사거리 안이나 불을 뿜는 명장 앞의 무리에. 불이 없으면 다가오는 큰 무리에
 const hot=u=>P.towers.some(t=>BUILDINGS[t.kind].pool&&t.lane===u.lane&&dist(t,u)<rangeOf(t))||own.some(o=>UNITS[o.kind].skill?.breath&&dist(o,u)<UNITS[o.kind].skill.breath.r),dry=foes.filter(u=>!airUnit(u)&&!oiled(u));
 use('oil',dry.filter(hot),SPELLS.oil.r,3);use('oil',dry.filter(u=>!u.fighting),SPELLS.oil.r,6);
 // 허상 부대는 턴이 시작된 직후, 주로 공격하는 길로 새 유닛과 함께
 if(!done&&S.t>TURN-3&&aiSpellReady(P,'decoy')&&(aiAfford(P,'decoy')||P.mana>=60&&!M.volley&&!aiHoard(P))){const l=laneOpen(M.main)?M.main:1,q=decoySpot(1,l);if(cast(1,'decoy',q.x,q.y)){done=true;if(P.plan=='decoy')P.plan=null}}
 // 천체 관측은 턴이 시작된 직후, 주로 공격하는 길의 상대 건물 자리로. 날아가고 있는 구체가 있으면 기다림
 if(!done&&S.t>TURN-6&&!S.units.some(u=>u.side===1&&isOrb(u))&&aiSpellReady(P,'stargaze')&&aiAfford(P,'stargaze')){const l=buildable(M.main)&&laneOpen(M.main)?M.main:1,q=decoySpot(1,l,len(l)-330);if(cast(1,'stargaze',q.x,q.y)){done=true;if(P.plan=='stargaze')P.plan=null}}
 // 순간 결빙은 강한 적이나 상자를 든 적 1명에게, 마나탄은 그것으로 처치할 수 있는 적에게
 use('taunt',own.filter(u=>u.fighting&&canTaunt(u)&&u.max>=250&&u.hp>=u.max*.5&&tauntHits(1,u).length>=3),1,1);
 use('firearrow',own.filter(u=>isFar(u)&&u.fighting&&!u.phantom&&!(u.ignite>0)&&!stopped(u)),SPELLS.firearrow.r,2);
 use('fortress',P.towers.filter(t=>built(t)&&!t.march&&!(t.demolish>0)&&SPELLS.fortress.kinds.includes(t.kind)&&t.hp>=t.max*.6&&own.filter(u=>u.lane===t.lane&&(t.side?project(t.lane,u)<project(t.lane,t):project(t.lane,u)>project(t.lane,t))).length>=4),1,1);
 use('demolish',P.towers.filter(t=>built(t)&&!t.march&&!(t.demolish>0)&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&t.hp>=200&&seen.filter(u=>dist(u,t)<=SPELLS.demolish.blast+u.r).length>=4||built(t)&&!t.march&&!(t.demolish>0)&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&t.hp>=200&&seen.filter(u=>dist(u,t)<=SPELLS.demolish.blast+u.r).reduce((n,u)=>n+(bodyCost(u.kind)||40),0)>=500),1,1);
 if(!done&&aiSpellReady(P,'truce')&&S.t<=6){const l=openLanes().find(l=>!laneTruce(l)&&seen.filter(u=>u.lane===l&&u.fighting).length>=2&&own.filter(u=>u.lane===l).length*2<=seen.filter(u=>u.lane===l).length);if(l!==undefined){const q=point(l,len(l)/2);if(cast(1,'truce',q.x,q.y))done=true}}
 use('heir',own.filter(u=>u.fighting&&canHeir(u)&&!u.heirMark&&tierOf(u.kind,1)>=3&&u.hp<=u.max*.5&&own.some(o=>o!==u&&o.lane===u.lane&&canHeir(o)&&dist(o,u)<=SPELLS.heir.pass)),1,1);
 if(!done&&aiSpellReady(P,'wasteland')){const l=[0,1].find(l=>!(S.wastes[l]?.t>0)&&seen.filter(u=>u.lane===l&&project(l,u)>=len(l)/2).length>=5);if(l!==undefined){const q=point(l,len(l)*.75);if(cast(1,'wasteland',q.x,q.y))done=true}}
 if(!done&&aiSpellReady(P,'convert')&&!S.p[0].towers.some(o=>o.convert?.by===1)){const prey=forts.filter(t=>isConvertible(t)&&(COST[t.kind]||0)>=200&&!seen.some(u=>u.lane===t.lane&&!u.phantom&&!isOrb(u)&&Math.abs(project(t.lane,u)-project(t.lane,t))<=SPELLS.convert.breakR)).sort((a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0))[0];if(prey&&cast(1,'convert',prey.x,prey.y))done=true}
 use('talion',own.filter(u=>u.fighting&&own.filter(o=>o.fighting&&dist(o,u)<=SPELLS.talion.r).length>=4&&[...seen,...forts].filter(f=>dist(f,u)<=260).length>=3),1,1);
 if(own.some(u=>u.kind=='pope')||aiSpellReady(P,'heal'))use('deathless',own.filter(u=>u.fighting),SPELLS.deathless.r,5);
 if(!done&&aiSpellReady(P,'mirrorworld')){const ml=warLanes().find(l=>own.filter(u=>u.lane===l&&u.fighting).length>=8);if(ml!==undefined){const q=point(ml,len(ml)/2);if(cast(1,'mirrorworld',q.x,q.y))done=true}}
 use('midas',seen.filter(u=>bodyCost(u.kind)>=400&&u.hp<=u.max*.6&&own.filter(o=>o.fighting&&dist(o,u)<=150).length>=4),1,1);
 // '자식을 삼키는 토성'은 곧 부서질 행성이나, 싸우는 고리 파수꾼이 밀릴 때 체력 비율이 낮은 행성부터
 if(!done&&aiSpellReady(P,'cronus')){const list=P.towers.filter(canSwallow).sort((a,b)=>a.hp/a.max-b.hp/b.max),hard=own.some(u=>u.kind=='ringward'&&u.fighting&&u.hp<u.max*.7);if(list.length&&(list[0].hp<list[0].max*.8||hard||P.mana>=80)&&cast(1,'cronus',list[0].x,list[0].y))done=true}
 use('singularity',seen,SPELLS.singularity.r,6);
 use('freeze',strong(seen,200).filter(u=>!stopped(u)),1,1);
 use('bolt',foes.filter(u=>u.hp<=boltDmg(P)&&!pending(u)),1,1);
 if(arcane(1))use('bolt',foes.filter(u=>UNITS[u.kind].skill&&worth(u.kind)>=200&&u.fighting&&energyOf(u)>=ENERGY.max*.7&&!pending(u)),1,1); // '비전 연마': 곧 스킬을 쓸 강한 적의 에너지를 없앰
 // 공간 이동은 적 3명 이상이 본부 가까이 왔는데 막는 아군이 적은 길로, 다른 길에서 싸우지 않는 아군 3명 이상을 보냄
 // 그런 길이 없으면, 강한 적과 마주친 길의 아군 4명 이상을 적이 보이지 않는 길로 빼돌려 공격함
 if(!done&&aiSpellReady(P,'push')&&aiAfford(P,'push')){
  const near=(list,n)=>list.find(u=>list.filter(o=>dist(o,u)<SPELLS.push.r).length>=n),go=(c,to)=>{if(c&&cast(1,'push',c.x,c.y,undefined,to)){done=true;if(P.plan=='push')P.plan=null}};
  const to=openLanes().find(l=>seen.filter(u=>u.lane===l&&mid(u)>.7).length>=3&&own.filter(u=>u.lane===l&&mid(u)>.6).length<2);
  if(to!==undefined)go(near(own.filter(u=>u.lane!==to&&!u.fighting&&mid(u)>.6),3),to);
  else{const flank=warLanes().filter(l=>!seen.some(u=>u.lane===l)).sort((a,b)=>aiThreat(a)+aiForts(a)*100-aiThreat(b)-aiForts(b)*100)[0];
   if(flank!==undefined)go(near(own.filter(u=>!u.fighting&&mid(u)<.65&&aiValue(seen.filter(f=>f.lane===u.lane))>1.3*aiValue(own.filter(o=>o.lane===u.lane))),4),flank)}}
 // 차원문은 턴이 끝나기 직전에, 유닛을 3명 이상 배치했고 아군이 길의 1/3 넘게 나아간 길 중 가장 많이 나아간 곳으로
 if(!done&&S.t<2&&aiSpellReady(P,'portal')&&(aiAfford(P,'portal')||P.mana>=60&&!M.volley&&!aiHoard(P))){
  const far=l=>(gateFront(1,l)?.s||0)/len(l),l=warLanes().filter(l=>P.roster.filter(u=>goesTo(u,l)).length>=3&&far(l)>1/3).sort((a,b)=>far(b)-far(a)).find(l=>{const q=gateFront(1,l);return portalAt(1,q.x,q.y)===l});
  if(l!==undefined){const q=gateFront(1,l);done=cast(1,'portal',q.x,q.y)}}
 const graves=S.graves.filter(q=>seenBy(watch,q));
 use('sanctum',graves,100,8);if(P.base.hp>700)use('raise',graves,SPELLS.raise.r,aiDark()?AI_GRAVES-1:AI_GRAVES);
 if(P.base.hp>700&&!S.falls.some(f=>f.k=='fuse'&&f.side===1))use('fuse',S.graves.filter(q=>q.side===1),SPELLS.fuse.r,AI_FUSE);
 // 성불은 무덤과 적 언데드가 4개(본부가 많이 다쳤으면 2개) 이상 모인 곳에. 아군 해골 병사가 휘말리는 곳은 피함
 use('ascend',[...graves,...foes.filter(u=>UNITS[u.kind].race=='undead')].filter(q=>!soulList(q.x,q.y).some(u=>u.side===1)),100,P.base.hp<P.base.max*.7?2:4);
 // 치유는 많이 다친 튼튼한 아군, 없으면 다친 채 싸우는 아군 3명, 저주는 본부의 체력이 넉넉할 때 강한 적과 공격받는 건물에, 희생은 기적까지 조금 남았을 때 다치지 않은 싼 아군에게
 use('heal',own.filter(u=>u.fighting&&u.max>=180&&u.hp<u.max*.6&&!(u.recover>0)).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp)),1,1); // 가장 많이 다친 튼튼한 아군에게
 use('heal',own.filter(u=>u.fighting&&u.hp<u.max*.8),100,3);
 if(P.base.hp>700){
  use('plague',foes.filter(u=>!(u.plague>0)&&u.max<=150),SPELLS.plague.jump,4); // 옮아갈 약한 적이 모인 곳에
  use('wither',strong(seen,200).filter(u=>!(u.wither>0)),1,1);
  use('rot',forts.filter(t=>!BUILDINGS[t.kind].wall&&t.hp>80&&own.some(u=>u.fighting&&u.lane===t.lane&&gapTo(u,t)<=UNITS[u.kind].range)),1,1)}
 if(P.base.hp>500&&P.base.hp<P.base.max*.88)use('reap',[...own,...seen].filter(u=>u.fighting&&!S.hells.some(z=>z.reap&&z.side===1&&dist(z,u)<z.r)&&!S.falls.some(f=>f.k=='reap'&&f.side===1&&dist(f,u)<SPELLS.reap.r)),SPELLS.reap.r,6);
 if(!hasForbidden(1)&&P.faith<MIRACLE_COST&&P.faith+11*spellLeft(P,'sacrifice')>=MIRACLE_COST)use('sacrifice',own.filter(u=>u.hp>=u.max&&!u.turned&&!UNITS[u.kind].sacred&&worth(u.kind)<=75).sort((a,b)=>worth(a.kind)-worth(b.kind)),1,1);
 use('rush',own.filter(u=>!u.stand&&!(u.rush>0)&&(u.stun>0||u.root>0||u.chill>0)),100,3); // 기절, 속박, 빙결 감속 돌파
 use('rush',own.filter(u=>!u.fighting&&!u.stand&&!(u.rush>0)&&mid(u)<.5),100,3);
 // 휠윈드는 닿는 적이 3명 이상인 근접 아군 중 공격력이 가장 높은 1명에게
 use('whirl',own.filter(u=>canWhirl(u)&&!stopped(u)&&foes.filter(f=>canHit(u,f)&&gapTo(u,f)<=SPELLS.whirl.reach).length>=3).sort((a,b)=>atkOf(b)-atkOf(a)),1,1);
 // 방패 들기는 싸우는 아군이 3명 이상 모인 곳에
 use('charge',own.filter(u=>u.fighting&&!(u.charge>0)),100,4); // 돌격 진형은 싸우는 아군이 4명 이상 모인 곳에
  use('shield',own.filter(u=>u.fighting&&!(u.shield>0)),100,3);
 // 꿈꾸는 별을 깨우려고 이미 마나를 쓰기 시작했는데 알맞은 대상이 없으면, 비싼 주문부터 가까이 있는 적에게라도 써서 이번 턴에 채움 (아니면 쓴 마나가 헛됨)
 if(!done&&aiBurst()&&P.spent>0){const near=[...foes].sort((a,b)=>!!b.fighting-!!a.fighting||mid(b)-mid(a)),mate=own.filter(u=>!u.phantom).sort((a,b)=>!!b.fighting-!!a.fighting);
  for(const k of Object.keys(SPELLS).filter(k=>SPELLS[k].mana&&!SPELLS[k].ult&&aiSpellReady(P,k)).sort((a,b)=>manaCost(P,b)-manaCost(P,a))){if(done)break;
   if(DREAM_FOE.includes(k))use(k,near,1,1,true);else if(DREAM_OWN.includes(k))use(k,mate,1,1,true);else if(k=='decoy')use(k,[decoySpot(1,laneOpen(M.main)?M.main:1)],1,1,true)}}
}
// 위치 사수와 전진 명령(왕국): 밀리는 길에서는 본부 앞(설치물이 있으면 그 뒤)에 멈춰 다음 턴의 아군을 모은 뒤 함께 나아감
const AI_STAND={at:330,wait:50,group:7,rest:40}; // 본부에서 잰 거리, 가장 오래 기다리는 시간(초), 이만큼 모이면 전진, 전진한 뒤 다시 쓸 때까지의 시간(초)
// 후퇴 명령: 곧 다음 턴의 아군이 나올 때, 본부에서 멀리 나가 크게 밀리는 무리를 물려 합류시킴. 등 뒤로 쏘는 원거리 적이 많으면 쓰지 않음
const AI_RETREAT={far:450,near:250,odds:1.6,soon:15}; // 본부에서 잰 가장 짧은 거리, 적과의 거리, 적의 가치가 이 배수를 넘으면, 다음 턴까지 남은 시간(초)
function aiRetreat(l,mine,foes){
 const{far,near,odds,soon}=AI_RETREAT,L=len(l),deep=u=>L-project(l,u);if(!canRetreat(1)||S.t>soon)return false;
 const out=mine.filter(u=>!u.stand&&!u.phantom&&deep(u)>far&&deep(u)<L*.75),group=u=>out.filter(o=>dist(o,u)<TACTICS.retreat.r),c=out.sort((a,b)=>group(b).length-group(a).length)[0];
 if(!c||group(c).length<3)return false;
 const press=foes.filter(f=>dist(f,c)<near);
 return aiValue(press)>odds*aiValue(group(c))&&press.filter(isFar).length*2<=press.length&&command(1,'retreat',c.x,c.y);
}
function aiTactics(watch){
 if(!NATIONS[S.p[1].nation].tactics)return;const M=S.mind,now=clock();
 for(const l of warLanes()){
  const L=len(l),mine=S.units.filter(u=>u.side==1&&u.lane===l&&u.hp>0&&!u.chest&&!isOrb(u)),foes=S.units.filter(u=>u.side==0&&u.lane===l&&u.hp>0&&!isOrb(u)&&seenBy(watch,u)),o=S.orders.find(o=>o.side==1&&o.lane===l);
  if(o){
   const held=mine.filter(u=>u.stand&&u.stand.o===o),age=now-o.born;
   const pelted=held.some(u=>u.hp<u.max*.7)&&foes.length&&!foes.some(f=>dist(f,o)<o.r+f.r); // 범위 밖에서 일방적으로 맞는 중
   if(locked()||age>=AI_STAND.wait||held.length>=AI_STAND.group&&age>=10||pelted){command(1,'advance',o.x,o.y);M.rest[l]=now+AI_STAND.rest}
   continue}
  if(locked()||now<M.rest[l]||l===M.lone)continue;
  if(aiRetreat(l,mine,foes)){for(const o of S.orders)if(o.side===1&&o.lane===l&&o.born===undefined)o.born=now;continue}
  const w=S.p[1].towers.filter(t=>t.dir&&t.lane===l&&t.hp>0).sort((a,b)=>project(l,a)-project(l,b))[0],s=w?project(l,w)+40:L-AI_STAND.at;
  const back=mine.filter(u=>project(l,u)>s-40),press=foes.filter(u=>project(l,u)>L*.35); // back: 아직 멈출 곳을 지나지 않은 아군
  if(back.length<2||foes.some(u=>project(l,u)>s-60)||aiValue(press)<=1.3*aiValue(mine))continue;
  const p=point(l,s);if(command(1,'stand',p.x,p.y))Object.assign(S.orders.at(-1),{lane:l,born:now});
 }
}
