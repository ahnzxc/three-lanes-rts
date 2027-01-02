const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d');
// 전투의 속도: 공격 간격, 효과의 지속 시간, 계속 주는 피해와 회복의 간격이 모두 PACE배로 길어지고, 원거리 공격의 사거리도 그만큼 멀어짐
// 아래에 적힌 숫자는 PACE가 1일 때의 값이고, 이 파일의 맨 끝에서 한꺼번에 바뀜. 실제 게임에서 쓰이는 값은 바뀐 뒤의 값
const PACE=1.3,stretch=n=>Math.round(n*PACE*1000)/1000;
// 라운드의 기본 속도: 실제 1초에 게임 시간이 이만큼 흐름(준비 시간은 언제나 실제 시간 그대로). 흐르는 속도만 바꾸므로 밸런스는 그대로이고, 1로 되돌리면 시계와 설명의 초도 함께 되돌아옴
// 코드와 수치의 초는 모두 게임 시간. 화면에 초를 적을 때는 '초'를 직접 붙이지 말고 아래 함수로 실제 시간을 적을 것
const TEMPO=.75,realTime=(n,d=1)=>Math.round(n/TEMPO*10**d)/10**d;
const secs=(n,d)=>realTime(n,d)+'초'; // 걸리는 시간. d: 소수점 아래 자릿수
const leftTime=n=>Math.ceil(n/TEMPO-1e-6),secsLeft=n=>leftTime(n)+'초',secsTenth=n=>(n/TEMPO).toFixed(1)+'초'; // 남은 시간
const perSec=n=>Math.round(n*TEMPO*100)/100; // 게임 시간 1초마다 n이면 실제 1초마다
const SPEED=56.6,SIDE_SPEED=1.25,TURN=30,PREP=120,GOLD=[500,400,800];
const LANE_CAP={units:20,ace:1}; // 한 길에 배치할 수 있는 유닛 수와, 그중 3티어 유닛의 종류별 수 (board.js의 laneNo)
const TUTOR={key:'threelane-tutor-done',ch1:{foeBase:350},ch2:{foes:6,loss:100},ch3:{foes:3,turns:2,near:120},ch4:{inf:6,angels:2,near:120,angelIn:150,supplyIn:230},ch5:{foes:2,hold:2,failTurn:5,foeRun:2},ch6:{foeBase:3000,goal:500,waves:[{to:3,inf:3,archer:0},{to:6,inf:4,archer:1},{to:10,inf:5,archer:2}]},dragon:{heavy:3,inf:3,gnawer:150,hp:200,foeWait:4,failTurn:6},kingdom:{foeBase:1500,goal:300,standMin:400,standMax:600,need:9,failTurn:6,heroFoes:5,heroFailTurn:4},church:{hp:300,max:1500,f1:3,f2:10},academy:{mana:40,foes:12,near:150,minFoes:3,chillNeed:3,loss:100}};
const COST={perch:50,scout:40,wagon:150,siegetower:800,bombard:650,mortar:175,ironcloud:450,royalbank:300,customs:200,commandpost:550,greatgate:580,leadtower:225,pilgrim:50,bell:100,plague:50,net:50,oil:50,decoy:50,stargaze:50,vanish:50,artisan:100,smithy:200,mastersmith:800,squire:50,sapper:50,whirl:50,school:200,marshal:500,inf:50,heavyinf:150,crusher:225,jester:299,netter:150,hwacha:175,mercamp:150,archer:75,hero:125,rampart:200,commander:225,tower:75,cannon:100,furnace:75,supply:40,engineer:30,wall:40,fire:50,rush:50,charge:50,taunt:100,firearrow:100,fortress:300,demolish:200,truce:250,heir:250,wasteland:100,knight:200,catapult:250,king:800,rightarm:600,
 templar:75,priest:100,zealot:50,paladin:250,inquisitor:200,necro:125,wardstone:60,statue:75,thorncrown:75,madonna:175,swordangel:200,raise:50,dream:100,purge:100,angel:175,shield:100,prayer:35,altar:75,seraph:800,fallen:800,heal:50,ascend:50,sanctum:100,wither:100,rot:50,sacrifice:100,reap:100,banish:100,nullify:100,
 pope:700,casket:700,graveknight:175,martyr:75,apostate:75,silentmonk:200,dirgepriest:225,reliquary:250,gatekeeper:225,shepherd:200,heavengate:300,ossuary:175,revivalshrine:550,holyegg:150,sixwing:1000,hush:50,judgment:50,convert:250,talion:250,deathless:200,bloodaltar:600,demoncastle:200,censer:100,stigmata:110,mercywell:140,chapel:260,oathstone:245,belfry:270,cloister:265,defile:190,fuse:130,
 adept:75,spellblade:50,manapot:35,golem:100,runegolem:110,froster:100,skybroom:150,gargoyle:200,pyro:275,mirror:150,manathief:175,ringward:125,timestudent:175,walkobs:700,oortwhale:800,mobius:900,bookmark:100,hecate:800,dreamstar:800,crystal:100,icespire:75,moon:40,manawell:25,mercury:75,workshop:60,jupiter:400,saturn:300,uranus:300,neptune:300,pluto:888,runewall:125,firewall:100,ignite:50,blizzard:50,chain:100,freeze:50,bolt:50,push:100,portal:50,forge:100,haste:100,cronus:100,meteor:200,mirrorworld:300,midas:300,singularity:300,observatory:120,warper:165,abszero:200,isolate:170,elquines:210,salamander:190,fault:190,iceform:110,encase:100,
 hound:60,gladeguard:75,thornsprite:75,gladebow:100,rogue:125};
// 세력마다 살 수 있는 것. 티어: 2티어는 1라운드가, 3티어는 2라운드가 끝난 뒤부터 구매 가능
const NATIONS={
 kingdom:{name:'왕국',desc:'기사와 투석기, 국왕을 앞세운 정통 군대. 튼튼한 성벽과 다양한 건물로 버팁니다.',tactics:['stand','advance','retreat','muster'],quest:'칙령', // quest: 이 세력이 퀘스트를 부르는 이름
  tiers:[['inf','scout','squire','heavyinf','archer','hero','sapper','tower','cannon','furnace','supply','engineer','wall','rush','charge','whirl','oil','net'],['knight','crusher','jester','netter','wagon','catapult','commander','artisan','rampart','school','smithy','leadtower','customs','mortar','hwacha','mercamp','perch','shield','taunt','firearrow','wasteland'],['king','marshal','mastersmith','siegetower','rightarm','bombard','royalbank','commandpost','greatgate','ironcloud','fortress','demolish','truce','heir']]},
 holy:{name:'성국',desc:'쓰러진 유닛이 무덤과 신앙심을 남깁니다. 무덤에서 해골 병사를 일으키고, 신앙심을 모아 기적을 일으킵니다.',quest:'계시',miracles:['genesis','revive','undying','beast'],
  tiers:[['templar','pilgrim','martyr','apostate','priest','zealot','necro','statue','wardstone','prayer','altar','bell','thorncrown','censer','stigmata','holyegg','heal','ascend','raise','rot','plague','hush','judgment'],['paladin','inquisitor','graveknight','angel','silentmonk','dirgepriest','reliquary','gatekeeper','shepherd','heavengate','ossuary','madonna','swordangel','mercywell','demoncastle','purge','sanctum','banish','wither','sacrifice','reap','nullify','convert','fuse'],['seraph','fallen','casket','pope','sixwing','bahamut','revivalshrine','chapel','oathstone','belfry','cloister','bloodaltar','dream','talion','deathless','defile']]},
 academy:{name:'학회',desc:'마법을 연구하는 학자들의 도시. 빙결로 적을 늦추고, 빙결에 걸린 적을 화염으로 더 크게 태웁니다. 주문은 횟수 제한 없이 마나로 씁니다.',mana:{start:0,max:100,turn:15},quest:'연구', // mana: 진영이 함께 쓰는 마나. 처음 양, 최대치, 매 턴 시작에 얻는 양
  tiers:[['manapot','adept','spellblade','golem','runegolem','froster','crystal','icespire','moon','manawell','mercury','workshop','runewall','fire','ignite','blizzard','freeze','bolt','vanish','portal','decoy','stargaze'],['skybroom','gargoyle','pyro','mirror','manathief','ringward','timestudent','jupiter','saturn','observatory','warper','firewall','chain','push','haste','cronus','bookmark','forge','iceform','encase','salamander'],['hecate','pluto','dreamstar','walkobs','oortwhale','mobius','uranus','neptune','meteor','abszero','isolate','elquines','fault','mirrorworld','midas','singularity']]},
 // 1티어 유닛과 본부 모양만 있고 건물, 주문, 퀘스트는 아직 없음
 union:{draft:true,name:'연합',desc:'깊은 숲의 사냥꾼들. 길옆 덤불에 숨어 다가가 기습하고, 사냥감으로 표시한 적을 함께 쫓습니다.',
  tiers:[['hound','gladeguard','thornsprite','gladebow','rogue']]}
};
// 고를 수 있는 세력
// draft: 만드는 중. 시작 화면, 무작위, PvP, 모의 게임에서 모두 빠지고, 내 컴퓨터에서 파일로 열었을 때만 PvE에서 골라 볼 수 있음 (menu.js). 다 만들면 지울 것
const PLAYABLE=Object.keys(NATIONS).filter(n=>!NATIONS[n].draft);
// 퀘스트. needs 중 하나를 배치하면(needs가 없으면 처음부터) 저절로 시작되어 왼쪽 창에 나타남. 목표(goals)를 모두 달성하면 완료
// manual: 제약이 생기는 퀘스트라 저절로 시작되지 않고, 시작 버튼을 눌러야 함 (골드는 들지 않음)
// 목표의 type: own은 kind를 n개 가진 채로 턴 시작, near는 살아 있는 kind에게서 r 안에서 적 유닛 n명 처치(누가 처치했든), posts는 모든 거점(post가 있으면 POSTS의 그 순서 하나만)을 차지한 채로 연속 n번 턴 시작. 도중에 빼앗기면 바로 초기화되지만, starts가 있으면 턴이 시작되는 순간만 확인
// unlock: 완료하면 살 수 있게 되는 것, gold: 완료하면 받는 골드, next: 완료하면 무료로 바로 시작되는 연계 퀘스트(그쪽에는 after를 적음)
const STAR_PLANETS=['mercury','icespire','crystal','jupiter','saturn','moon']; // 수성, 금성, 화성, 목성, 토성, 달: '별 헤는 밤'과 '행성 정렬'에서 세는 행성
const RING_PLANETS=[...STAR_PLANETS,'uranus','neptune']; // 모든 행성 건물: '우주 합일'에 필요하고, '별 헤는 밤' 완료 시 소행성 고리가 돎
const MIMIC_LIST=['icespire','moon','crystal','jupiter','saturn']; // 소통의 수성이 흉내 낼 수 있는 행성
// 소행성 고리('별 헤는 밤' 보상): 행성 건물마다 n개, 반지름 r, spin초에 한 바퀴, 판정 반지름 hitR+유닛 반지름, 피해 dmg, 같은 소행성은 같은 적에게 rest초에 한 번
const ASTEROID={n:3,r:60,spin:3,hitR:18,dmg:8,rest:2};
// 전설 유닛의 내성 (game.js의 lofty, hampOf). hold: 기절, 수면, 속박(그물 포함), 침묵의 지속 시간 배수. 다른 길이나 뒤로 옮겨지지 않고, 환영으로 복제되거나 흉물이 되지 않음
const LEGEND={hold:.75};
const BIG_SHOVE=['siegetower','giantgolem','wyrm','pluto','fiend','beast','bahamut','beris','asmodeus','bonegolem','elquine','dreamstar','rightarm','walkobs','oortwhale','mobius']; // 밀어당김의 달에 절반만 밀리는 대형 유닛
// 일당백: '고독한 전사'를 완료한 뒤 한 길로 혼자 출격한 유닛의 효과 (quest.js의 questLone). alone 안에 다른 아군이 없는 동안 받는 피해에 guard를 곱하고, 준 피해의 drain만큼 회복
const SOLO={alone:150,guard:.75,drain:.3,line:'#ffb36b',fill:'#ff7a2e77'};
const STUDIES=['firemaster','frostmaster','arcanemaster']; // 학회가 시작할 때 셋 중 하나를 고르는 연구
// 학회의 용 연구 '비늘 채집'(drakestudy)과 '숨결 분석'(azureflame). share: 쓰러질 때까지 우리가 준 피해가 최대 체력의 이만큼을 넘으면 처치로 셈
// whelp: 길들인 새끼 용의 체력과 공격력 증가, mana: 매 턴 더 얻는 마나. azure: 주문(spells)을 쓰기 직전의 마나가 mana 이상이면 푸른 불꽃이 되고, dmg만큼 직접 피해가 늘고 저항해도 줄지 않음 (game.js의 azureNow)
const DRAKE={share:.5,scales:2,dragons:1,whelp:.3,mana:3,azure:{mana:50,dmg:.15,spells:['fire','firewall','meteor']}};
const EDICTS=['edictMarch','edictHold','edictThrive']; // 왕국이 첫 준비 시간(완료 후 다음 준비 시간)에 고르는 시작 칙령
// pow: 완료했을 때의 효과(march는 공격력 증가, hold는 받는 피해 감소, thrive는 외곽 효과). 완료한 뒤 효과가 켜져 있는 동안 목표와 똑같이 세어 grow.per마다 pow가 grow.add씩 grow.max까지 늘어남 (quest.js의 edictPow)
const EDICT={march:{r:100,min:4,baseMul:2,goal:1500,pow:.03,grow:{per:500,add:.005,max:.08}},hold:{r:150,goal:15,pow:.04,grow:{per:10,add:.005,max:.1}},
 thrive:{near:.5,far:1,post:2,turnCap:4,goal:12,rate:.03,pow:.55,cap:5,grow:{per:6,add:.01,max:.65,cap:1}}}; // cap: 이자의 한 턴 최대 골드, 성장마다 grow.cap씩 늘어남. thrive: 턴 시작마다 이득 건물 1채당 near번(외곽은 far번), 가운데 거점 골드를 받으면 post번, 한 턴 최대 turnCap번
// 왕국 '군주론': 정책(EDICTS) 3종을 모두 완료하면 달성. 1개마다 왕실 보병 공·체 +buff(need개까지). 완료 시 왕실 보병 +more명, '왕명 집행' 해금
const MONARCH={need:EDICTS.length,buff:.05,more:2,skill:{gain:[20,30],decree:{r:50,hpRate:.15,heal:30}}};
// 성국 3단계 연계 퀘스트 '수난의 시대 → 최후의 보루 → 구원의 날'. 거리는 공격 사거리가 아니므로 PACE로 늘리지 않음. smite.delay도 실제 초(PACE 미적용)
const PASSION={
 need:2,edge:40,standR:100,chase:180,
 kills:30,r:200,martyr:{gold:2,cap:30},
 bastion:{price:75,min:4,turns:8},
 smite:{r:300,least:5,delay:5,dmg:60,stun:1.5},
 rapture:{turns:10},warn:3
};
// '원소의 정점'의 보상 '원소 융합': 직전과 다른 속성의 주문을 쓰면 마나가 cut만큼 줄고 직전 속성의 효과(화염: 화상, 냉기: 빙결, 비전: mirageSec초 동안 환영)가 붙음. 판정은 game.js의 fuseOf
const APEX={cut:.25,mirageSec:2};
// late: 시작은 그대로 하고 숨은 채로 세다가, 왼쪽 창에만 늦게 보임. by: 무엇이 n이 되면 보이는지(got: 센 수, build: 놓은 구조물, mana: 가진 마나. post는 수가 아니라 n번 거점을 차지했을 때). text: 도감에 쓸 조건({n}은 수). 판정은 ui.js의 lateMet
// 학회의 공중 유닛 연구 '검은 고양이는 태우지 마시오'(blackcat)와 '발푸르기스의 밤'(walpurgis). 세는 유닛은 natives와 빗자루를 탈 수 있는 유닛(ITEMS.skybroom.users). 마나 화수분과 환영은 제외 (quest.js의 flockUnit)
// kinds종 이상이 같은 턴에 출격하기를 turns번. per: 살아 있는 종류 하나마다 늘어나는 공격 속도(most종까지). dmg: 두 번째 연구의 목표, price: 완료한 뒤 빗자루의 새 기본 가격, gift: 무료로 받는 아이템
const FLOCK={natives:['gargoyle','oortwhale'],kinds:3,turns:3,per:.05,most:6,dmg:2500,price:100,gift:'skybroom'};
const QUESTS={
 squires:{nation:'kingdom',name:'기사 양성',needs:['squire'],unlock:'school',next:'order',
  goals:[{type:'own',kind:'squire',n:6,text:'종자 6기를 가지고 턴 시작'},{type:'near',kind:'squire',r:50,n:20,text:'종자 근처에서 적 처치'}]},
 order:{nation:'kingdom',name:'기사단 결성',after:'squires',unlock:'marshal',
  goals:[{type:'posts',n:5,knights:4,text:'거점 2곳·기사 4기 유지하며 턴 시작'}]},
 // guard: 완료한 뒤, 목표의 거점(post)을 차지하고 있으면 턴이 시작될 때마다 그 거점에서 나오는 유닛 (game.js의 hillGuard)
 // rally: 완료한 뒤, 차지한 모든 거점에서 r 안에 있는 tier티어 아군 유닛의 공격 속도가 haste만큼 증가 (neutral.js의 hillTempo)
 hillking:{nation:'kingdom',name:'언덕의 왕',late:{by:'post',n:1,text:'가운데 거점을 처음 차지'},guard:'inf',rally:{r:200,tier:1,haste:.15},reward:'가운데 거점에서 매 턴 보병 출격, 거점 주변 아군 공격 속도 증가',
  goals:[{type:'posts',post:1,n:3,starts:true,text:'가운데 거점을 연속으로 유지'}]},
 // spy: kind가 찾아낸 적 건물(설치물 제외)의 수. 표시는 라운드가 끝나면 사라지므로 다음 라운드에 다시 찾으면 다시 셈. mark: 완료한 뒤, 표시된 건물에 주는 피해가 늘어나는 비율 (fog.js의 spyStep, spyHit)
 recon:{nation:'kingdom',name:'적진 정찰',needs:['scout'],mark:.15,reward:'척후병이 찾은 건물에 주는 피해 +15%',goals:[{type:'spy',kind:'scout',n:4,text:'척후병으로 적 건물 발견'}]},
 // sawAir: 시야에서 적 공중 유닛(빗자루·그물 추락 포함)을 발견하면 시작. airKill: 적 공중 유닛 처치(유닛+공격 건물). haste: 완료 시 적 공중 유닛(그물 추락 포함) 공격 시 공격 속도 증가. netBonus: 포획 그물 라운드당 사용 횟수 추가
 skywatch:{nation:'kingdom',name:'대공 경계',sawAir:true,haste:.40,netBonus:2,next:'harmbird',reward:'적 공중 유닛(추락 포함) 공격 시 아군 유닛 공속 +40%, 포획 그물 +2회',
  goals:[{type:'airKill',n:3,text:'유닛·건물로 적 공중 유닛 처치'}]},
 // netAirDmg: 포획 그물이나 투망꾼의 그물로 추락한 적 공중 유닛(빗자루 포함)에게 준 누적 피해. maxHp/haste: 완료 시 아군 유닛이 적 공중 유닛(추락 포함)을 공격할 때 최대 체력 비례 추가 피해 및 공속 증가
 harmbird:{nation:'kingdom',name:'저 새는 해로운 새다',after:'skywatch',maxHp:.05,haste:.20,unlock:'hwacha',reward:'대공 화차 해금, 추락 공중 유닛 공격 시 공속 +20%, 적 공중 유닛(추락 포함)에 적 최대 체력의 5% 추가 피해',
  goals:[{type:'netAirDmg',n:600,text:'그물(투망꾼 포함)로 추락한 공중 유닛에게 준 피해'}]},
 // spellTrig: 적 주문·유닛 스킬로 아군 유닛이 방해 효과나 화상에 걸리면 자동 시작(기본 공격 제외). window: 걸린 직후 피해 합산 시간(PACE 적용 전 5초 → 실제 6.5초). guard: 완료 시 버프 주문 지속 중 받는 주문·스킬 피해 감소율
 spellbreak:{nation:'kingdom',name:'주문 돌파',spellTrig:true,window:5,guard:.20,reward:'왕국 버프 주문 지속 중 받는 주문·스킬 피해 -20%',
  goals:[{type:'sbDmg',n:400,text:'방해·화상 직후 '+secs(stretch(5))+' 내 적 유닛에 가한 피해'}]},
 // lone은 어느 한 길로 유닛이 딱 1기만 출격한 턴, stack은 시골 용사의 스택(시작하기 전에 쌓은 것도 셈), monster는 kind의 r 안에서 처치된 중립 몬스터, chest는 본부로 가져온 보물 상자
 // evolve: 완료하면 시골 용사가 이 단계(S.p[side].rank)로 진화. reward: 창에 보이는 보상 글
 lonely:{nation:'kingdom',name:'고독한 전사',late:{by:'got',n:2,text:'한 길에 유닛을 1기만 출격시킨 턴이 {n}번'},reward:'혼자 출격한 유닛에게 \'일당백\' 발동',goals:[{type:'lone',n:5,text:'한 길에 유닛 1기만 출격'}]},
 herocall:{nation:'kingdom',name:'용사 찾기',needs:['hero'],evolve:1,next:'holysword',reward:'깨어난 용사로 진화',goals:[{type:'stack',n:40,text:'시골 용사의 스택'}]},
 holysword:{nation:'kingdom',name:'성검 찾기',after:'herocall',evolve:2,reward:'궁극의 용사로 진화',
  goals:[{type:'monster',kind:'hero',r:150,n:1,text:'깨어난 용사 근처에서 드래곤 처치'},{type:'chest',n:2,text:'보물 상자 가져오기'}]},
 fortify:{nation:'kingdom',name:'축성 명령',late:{by:'build',n:3,text:'건물과 설치물을 합쳐 {n}개 이상 배치'},needs:['tower','cannon','furnace','supply','engineer','wall','rampart','school','smithy','bombard','mortar','hwacha','ironcloud','leadtower'],unlock:'sapper',next:'craftsoul',goals:[{type:'keep',min:4,n:5,text:'구조물 4개 이상으로 턴 시작'}]},
 // basehp는 본부의 지금 체력(한 번 달성하면 유지), mend는 공병과 장인이 회복시킨 구조물의 체력 (craft.js)
 cityplan:{nation:'kingdom',name:'도시 설계',needs:['engineer'],unlock:'artisan',next:'bulwark',goals:[{type:'basehp',n:2000,text:'본부의 체력'}]},
 craftsoul:{nation:'kingdom',name:'장인 정신',after:'fortify',any:true,unlock:'mastersmith',goals:[{type:'craft',n:4,text:'장인 아이템 완성'},{type:'structDmg',n:3000,text:'구조물과 본부가 받은 피해'}]},
 // fort: 우리 구조물(건물과 설치물)의 r 안에서 쓰러진 적 유닛. rebuild: 완료한 뒤 매 턴 되살아나는 구조물의 체력 비율 (siege.js의 rebuildTurn)
 bulwark:{nation:'kingdom',name:'최선의 공격은 방어',after:'cityplan',any:true,rebuild:.5,unlock:'siegetower',perk:'매 턴 부서진 구조물 1개 재건',goals:[{type:'fort',r:150,n:60,text:'구조물 근처에서 적 유닛 처치'},{type:'basehp',n:2500,text:'본부의 체력'}]},
 // offer는 공양 제단이 처치한 아군 유닛. unlock은 여러 개일 수 있음. gift: 이 중 하나를 무작위로 바로 받음(티어와 관계없음)
 // alms: 순례자가 거점을 통과한 수(한 명이 한 번만. 보상을 받지 못한 순례자도 셈). most: 완료한 뒤 한 턴에 보상을 받는 순례자의 수 (neutral.js의 almsMost)
 pilgrimway:{nation:'holy',name:'순례길',needs:['pilgrim'],most:4,reward:'한 턴에 보상받는 순례자 2기 → 4기',goals:[{type:'alms',n:12,text:'순례자의 거점 통과'}]},
 // 3단계 연계 서약: 수난의 시대 → 최후의 보루 → 구원의 날 (quest.js의 oathOn, oathLine, oathTurnEnd, smiteStep)
 passion:{nation:'holy',name:'수난의 시대',manual:true,oath:true,next:'bastion',
  note:'유닛이 길 한가운데까지만 나아가고, 적 본부에 피해를 입히면 실패합니다',
  reward:`순교의 대가: 완성된 아군 건물 근처에서 적 유닛이 쓰러질 때마다 ${PASSION.martyr.gold}G (턴당 최대 ${PASSION.martyr.cap}G)`,
  goals:[{type:'passion',r:PASSION.r,n:PASSION.kills,text:'완성된 건물 근처 적 처치·이동 불가'}]},
 bastion:{nation:'holy',name:'최후의 보루',after:'passion',oath:true,next:'rapture',
  reward:`심판의 빛: 본부 ${PASSION.smite.r} 안 적 ${PASSION.smite.least}기 이상 시 실제 ${secs(PASSION.smite.delay)} 뒤 피해 ${PASSION.smite.dmg}·기절 ${secs(stretch(PASSION.smite.stun))} (턴당 1회)`,
  goals:[{type:'bastion',min:PASSION.bastion.min,price:PASSION.bastion.price,n:PASSION.bastion.turns,text:`${PASSION.bastion.price}G 이상 건물 ${PASSION.bastion.min}채로 턴 종료`}]},
 rapture:{nation:'holy',name:'구원의 날',after:'bastion',oath:true,
  reward:'완료 시 구원의 날로 승리',
  goals:[{type:'rapture',n:PASSION.rapture.turns,text:'3라운드 턴 종료까지 본부 생존'}]},
 ritual:{nation:'holy',name:'강림 의식',needs:['altar'],unlock:['seraph','fallen'],gift:['seraph','fallen'],goals:[{type:'offer',n:13,text:'제단에 아군 바치기'}]},
 // 성국 '더 귀한 제물을!' ('offering'은 공양의 맹세가 쓰므로 식별자는 worthier): 공양 제단 배치 또는 '저주 : 희생' 구매 시 자동 시작, 굶주린 성물함 해금
 // 극후반 퀘스트: 봉인 n개를 풀면 3라운드에 성룡 바하무트가 출격 (bahamut.js). dragon: 중립 용이 쓰러질 때, turn: 3라운드(out)에서 다음 턴을 맞을 때 풀리는 수
 // 마왕성: 매 턴 같은 길의 아군 건물을 바침. 바친 순간의 체력으로 세고, 윗길의 마왕성은 throne.upper배
 demonlord:{nation:'holy',name:'마왕 소환',needs:['demoncastle'],reward:'마왕성이 더는 건물을 바치지 않고, 그 길에 마왕 아스모데우스 강림',note:'마왕이 쓰러지면 마왕성도 무너짐',goals:[{type:'feedhall',n:1300,text:'마왕성에 바친 건물의 체력'}]},
 sevenseals:{nation:'holy',name:'일곱 번째 봉인',round:3,dragon:2,turn:1,out:3,reward:"3티어 유닛 '성룡 바하무트' 출격",note:'용 처치 +2 · 3라운드 버틴 턴 +1',goals:[{type:'seal',n:7,text:'봉인 풀기'}]},
 worthier:{nation:'holy',name:'더 귀한 제물을!',needs:['altar'],needsSpell:['sacrifice'],once:true,unlock:'reliquary',
  reward:'굶주린 성물함 해금',goals:[{type:'worthier',n:4,text:'더 비싼 유닛 바치기'}]},
 // 학회의 연구. fall은 쓰러진 아군 kind(없으면 골렘 유닛 모두). perk: 해금 말고도 얻는 것을 알리는 글 (효과는 golem.js의 golemChill)
 golemry:{nation:'academy',name:'골렘학 실험',needs:['golem'],unlock:'runegolem',next:'philstone',perk:'모든 골렘의 공격에 빙결 추가',goals:[{type:'fall',kind:'golem',n:11,text:'찰흙 골렘 사망'}]},
 philstone:{nation:'academy',name:'마흔아홉 번의 실패',after:'golemry',unlock:'forge',goals:[{type:'fall',n:49,text:'골렘 유닛 사망'}]},
 // crit은 치명타로 준 피해의 합, cast는 주문 kind를 쓰기, chill은 적(구조물 포함)에게 건 빙결 시간의 합(이미 걸려 있으면 늘어난 만큼만)
 // 보상의 효과는 game.js의 swing(critmax)과 iced(frostmaster)
 // well은 마나 샘과 마나 화수분에게서 실제로 얻은 마나 (마나가 가득 차서 넘친 만큼은 세지 않음). 보상의 효과는 MANA_FLOW와 game.js의 turnMana
 manaflow:{nation:'academy',name:'마나 순환',needs:['manawell','manapot'],reward:'마나가 적을 때 매 턴 마나 +10',goals:[{type:'well',n:125,text:'마나 샘, 화수분에서 얻은 마나'}]},
 // mana는 한 번에 가지고 있는 마나. 보상의 효과는 CONDENSE와 game.js의 spellMax, manaMax
 condense:{nation:'academy',name:'마나 압축',late:{by:'mana',n:51,text:'가진 마나 {n} 이상'},reward:'주문 10종류까지 사용, 마나 최대 125',goals:[{type:'mana',n:100,text:'한 번에 마나 모으기'}]},
 // calm은 비전투 주문(PEACE.calm)을 쓴 수. streak: 직접 피해 주문(PEACE.harm)을 쓰면 0부터 다시 셈. 연구 고르기(STUDIES)와는 별개로 함께 진행됨
 // nokill을 완료하면 1회용 주문 '마개조된 차원문'(modgate)을 받고, 그것을 쓰면 nonlethal이 시작됨. pledge: 완료한 뒤에도 그만두거나 어길 수 있고, 다시 시작할 수 없음 (quest.js의 peaceCast, breakPeace. 수치는 PEACE)
 nokill:{nation:'academy',name:'비살상 협약',late:{by:'got',n:1,text:'비전투 주문 {n}번 사용'},reward:"1회용 주문 '마개조된 차원문'",goals:[{type:'calm',streak:true,n:3,text:'비전투 주문만 이어서 쓰기'}]},
 nonlethal:{nation:'academy',name:'아무튼 비살상임',after:'nokill',pledge:true,note:'직접 피해 주문을 쓰면 영구 실패',reward:'주문 10종류까지 사용, 아군 유닛이 적 건물·설치물에 주는 피해 +15%, 비전투 주문 마나 -30%',goals:[{type:'calm',n:12,text:'비전투 주문 사용'}]},
 // planets는 kinds의 건물을 min종 이상(없으면 모두) 놓아 둔 채로 턴을 시작한 횟수 (맞지 않는 턴이 있어도 센 수는 남음)
 stars:{nation:'academy',name:'별 헤는 밤',needs:STAR_PLANETS,next:'align',reward:'모든 행성에 소행성 고리, 금성 강화(공격 23 · 체력 500), 겹친 금성 피해 감소 해제',goals:[{type:'planets',kinds:STAR_PLANETS,min:3,n:1,text:'서로 다른 행성 3종 이상으로 턴 시작'}]},
 align:{nation:'academy',name:'행성 정렬',after:'stars',unlock:['uranus','neptune'],next:'cosmos',goals:[{type:'planets',kinds:STAR_PLANETS,n:2,text:'행성 6종을 놓은 채 턴 시작'}]},
 cosmos:{nation:'academy',name:'우주 합일',after:'align',unlock:'pluto',goals:[{type:'planets',kinds:RING_PLANETS,n:1,text:'행성 8종을 놓은 채 턴 시작'}]},
 pension:{nation:'academy',name:'연금 보장',needs:['workshop'],next:'alchgold',reward:'완료 시와 매 턴 시작에 모든 공방에 중첩당 25 보호막(최대 200)',goals:[{type:'wstock',n:9,text:'연금술 공방에 중첩 쌓기'}]},
 alchgold:{nation:'academy',name:'황금 연성',after:'pension',reward:'연금술 공방에서 꺼낼 때 받는 골드 2배',goals:[{type:'wgold',n:400,text:'연금술 공방에서 골드 꺼내기'}]},
 critmax:{nation:'academy',name:'주문 극대화',late:{by:'got',n:1000,text:'치명타로 준 피해의 합 {n}'},reward:'치명타 피해 +25%',goals:[{type:'crit',n:4224,text:'치명타로 준 피해'}]},
 // spell: 한 게임에서 처음 고른 연구가 무료로 주는 주문 (quest.js의 giveSpell)
 // rival: 이 퀘스트들이 진행 중인 동안에는 시작할 수 없음 (완료하거나 그만두면 풀림). STUDIES의 셋은 게임을 시작할 때 카드 화면(vows.js)에서 하나를 고름
 frostmaster:{nation:'academy',name:'냉기 통달',manual:true,spell:'blizzard',rival:STUDIES,reward:'냉기 주문 강화, 빙결시킬 때 가끔 기절',
  goals:[{type:'cast',kind:'blizzard',n:1,text:'눈보라 사용'},{type:'chill',n:stretch(360),text:'적을 빙결시킨 시간(초)'}]},
 // elem은 속성(el) 피해의 합. raze: 적 구조물(건물과 설치물, 본부 제외)에게 준 피해를 몇 배로 셀지. 보상의 효과는 EMBER와 game.js의 flareStep
 firemaster:{nation:'academy',name:'화염 숙련',manual:true,spell:'fire',rival:STUDIES,reward:'화상이 끝날 때 폭발',goals:[{type:'elem',el:'fire',raze:2,n:3000,text:'화염 피해'}]},
 // spend는 속성(el) 주문에 실제로 쓴 마나의 합 (과부하로 더 든 것도 셈). 보상의 효과는 ARCANA와 skill.js의 mirage, sendDecoys, makePhantom, game.js의 arcaneHurt
 arcanemaster:{nation:'academy',name:'비전 연마',manual:true,spell:'bolt',rival:STUDIES,reward:'비전 주문이 환영을 만들고 적 에너지 제거, 파괴된 환영 폭발',goals:[{type:'spend',el:'arcane',n:120,text:'비전 주문에 쓴 마나'}]},
 apex:{nation:'academy',name:'원소의 정점',reward:'원소 융합: 직전과 다른 속성의 주문은 마나 -'+Math.round(APEX.cut*100)+'%, 직전 속성의 효과(화상, 빙결, 환영) 추가',goals:[{type:'studies',n:3,text:'냉기·화염·비전 연구 모두 완료'}]},
 // round: 이 라운드의 준비 시간부터 저절로 시작. wild는 처치한 중립 몬스터(prey: gnawer는 비늘갉이, dragon은 드래곤). 세는 법과 보상의 수치는 DRAKE
 drakestudy:{nation:'academy',name:'비늘 채집',round:2,next:'azureflame',reward:`길들인 새끼 용 체력·공격력 +${Math.round(DRAKE.whelp*100)}%, 매 턴 마나 +${DRAKE.mana}`,goals:[{type:'wild',prey:'gnawer',n:DRAKE.scales,text:'비늘갉이 처치'}]},
 azureflame:{nation:'academy',name:'숨결 분석',after:'drakestudy',reward:`마나 ${DRAKE.azure.mana} 이상에서 쓴 화염 주문이 푸른 불꽃이 됨(직접 피해 +${Math.round(DRAKE.azure.dmg*100)}%, 저항해도 피해가 줄지 않음)`,goals:[{type:'wild',prey:'dragon',n:DRAKE.dragons,text:'용 처치'}]},
 // gear: 배치한 유닛에게 이 아이템을 처음 주면 저절로 시작. 목표의 unit은 왼쪽 창의 수 뒤에 붙는 단위. 수치는 모두 FLOCK
 blackcat:{nation:'academy',name:'검은 고양이는 태우지 마시오',gear:'skybroom',next:'walpurgis',reward:`살아 있는 공중 유닛 종류마다 모든 공중 유닛 공격 속도 +${Math.round(FLOCK.per*100)}%(최대 +${Math.round(FLOCK.per*FLOCK.most*100)}%)`,goals:[{type:'flock',n:FLOCK.turns,unit:'턴',text:`서로 다른 공중 유닛 ${FLOCK.kinds}종 이상이 같은 턴에 출격`}]},
 walpurgis:{nation:'academy',name:'발푸르기스의 밤',after:'blackcat',reward:`공중부양 빗자루 ${FLOCK.price}G, 무료 빗자루 1개(다음 라운드마다, 3라운드는 10턴마다 1개 더)`,goals:[{type:'flyDmg',n:FLOCK.dmg,unit:'',text:'공중 유닛의 기본 공격 피해'}]},
 // 왕국 시작 칙령 3종: 한 번에 하나만 진행, 완료 시 다음 준비 시간부터 추가 선포 가능. 패시브는 완료한 것 중 하나만 활성(P.edict)
 edictMarch:{nation:'kingdom',name:'패권 정책',manual:true,edict:true,rival:EDICTS,reward:`${EDICT.march.min}기 이상 모인 아군 유닛 공격력 +${EDICT.march.pow*100}%, 이후 성장`,goals:[{type:'edictDmg',n:EDICT.march.goal,text:'적 건물·설치물·본부 피해(본부 2배)'}]},
 edictHold:{nation:'kingdom',name:'방위 정책',manual:true,edict:true,rival:EDICTS,reward:`완성된 아군 구조물 ${EDICT.hold.r} 안 아군 유닛 피해 -${EDICT.hold.pow*100}%, 이후 성장`,goals:[{type:'edictHold',r:EDICT.hold.r,n:EDICT.hold.goal,text:'완성된 아군 구조물 150 안 적 처치'}]},
 edictThrive:{nation:'kingdom',name:'부흥 정책',manual:true,edict:true,rival:EDICTS,reward:`외곽 효과 +50% → +${Math.round(EDICT.thrive.pow*100)}%, 턴 시작 보유 골드 ${EDICT.thrive.rate*100}% 이자(최대 ${EDICT.thrive.cap}G), 이후 성장`,goals:[{type:'edictThrive',n:EDICT.thrive.goal,text:`턴 시작마다 이득 건물 ${EDICT.thrive.near}번(외곽은 ${EDICT.thrive.far}번), 가운데 거점 골드 ${EDICT.thrive.post}번 (한 턴 최대 ${EDICT.thrive.turnCap}번)`}]},
 monarch:{nation:'kingdom',name:'군주론',reward:'왕실 보병 4기 · 왕명 집행',goals:[{type:'monarch',n:MONARCH.need,text:'정책 3종 완료'}]},
 // 맹세(vow): 성국은 첫 준비 시간에 길(PATHS) 하나를 고름. 절대선이나 균형을 고르면 나머지 맹세 중 VOW_SHOW개가 무작위로 나타나 저절로 진행되고, 금기를 고르면 그 맹세 하나만 진행됨
 // 완료할 때마다 보상이 쌓이고(BOON) 처음부터 다시 진행됨. once: 한 번만 완료. faith: 완료하면 받는 신앙심
 // breaks: 쓰면 바로 실패해 사라지는 주문의 갈래(SPELLS의 bless, curse). 완료하면 그 갈래의 주문을 더는 사거나 쓸 수 없음 (faith.js의 breakVow, spellShut)
 // 목표의 type: heal은 아군 유닛의 회복량, slay는 적 유닛 처치, daze는 기절, 수면, 속박 등으로 못 움직이게 된 적 유닛, save는 라운드마다 정해진 골드(gold)를 가지고 턴 시작,
 // hold는 턴이 시작될 때마다 차지하고 있는 거점의 수를 더함(이어지지 않아도 됨), keep은 놓아 둔 kind(없으면 건물과 설치물 모두, noWall이면 설치물 제외)가 min개 이상인 채로 턴 시작, raise는 무덤에서 일으킨 해골 병사, raze는 부서진 적 건물(설치물 제외). miracle은 기적 사용 횟수. any: 목표 중 하나만 달성하면 완료
 devotion:{nation:'holy',vow:true,name:'헌신의 맹세',faith:100,reward:'신앙심 100, 아군 체력 +5%',goals:[{type:'heal',n:1000,text:'아군 유닛 체력 회복'}]},
 justice:{nation:'holy',vow:true,name:'정의의 맹세',faith:100,reward:'신앙심 100, 치명타 확률 +2%',goals:[{type:'slay',n:100,text:'적 유닛 처치'}]},
 mercy:{nation:'holy',vow:true,name:'자비의 맹세',faith:100,reward:'신앙심 100, 모든 방해 효과 시간 +15%',goals:[{type:'daze',n:30,text:'적 유닛을 움직이지 못하게 하기'}]},
 temperance:{nation:'holy',vow:true,name:'절제의 맹세',faith:100,reward:'신앙심 100, 유닛 7% 할인',goals:[{type:'save',n:500,text:'턴 시작 시 가진 골드 합'}]},
 offering:{nation:'holy',vow:true,name:'공양의 맹세',faith:100,reward:'신앙심 100, 모든 건물 체력 +5%, 기도실 신앙심 +2',goals:[{type:'keep',noWall:true,min:4,n:4,text:'건물 4채 이상으로 턴 시작'}]},
 mission:{nation:'holy',vow:true,name:'선교의 계시',faith:100,reward:'신앙심 100, 거점 골드 +40%',goals:[{type:'hold',n:12,text:'거점을 차지한 채 턴 시작'}]},
 absolute:{nation:'holy',vow:true,once:true,breaks:'curse',name:'유일한 절대선',faith:250,reward:'신앙심 250',note:'고르면 \'심판\' 주문 해금. 저주 주문을 쓰면 실패하고, 완료한 뒤에도 쓸 수 없음',goals:[{type:'miracle',n:1,text:'기적 사용'}]},
 forbidden:{nation:'holy',vow:true,any:true,breaks:'bless',name:'금기된 타락',reward:'생명력 흡수 +8%, 해골 병사 치명타 +5%, 죄악(6,666)으로 종말 사용',note:'신앙심·기적·축복을 잃으며, 축복 주문을 쓰면 실패함',
  goals:[{type:'grave',n:25,text:'무덤 소모'},{type:'raze',n:2,text:'적 건물 파괴'}]}
};
const VOW_SHOW=3;
// 첫 준비 시간에 고르는 세 가지 길. 균형은 맹세가 아니라서 목표와 보상이 없음
const PATHS=['absolute','balance','forbidden'];
const BALANCE={name:'균형',desc:'축복과 저주를 모두 받아들입니다.',perk:'모든 주문 사용 가능'};
// 맹세를 완료할 때마다 쌓이는 보상. price만 곱해지고(0.93 x 0.93…) 나머지는 더해짐
const BOON={hp:.05,crit:.02,daze:.15,price:.93,faith:2,towerHp:.05,drain:.08,undead:.05,post:.4};
// 기적: 신앙심 MIRACLE_COST를 내고 라운드 중에 씀. 사지 않아도 처음부터 있고 재사용 대기가 없음. aim: 지도에서 쓸 곳을 고름
// 금기 전용 자원 '죄악'(P.crimson): 금기된 타락을 고르면 신앙심과 기적이 사라지고 대신 죄악이 쌓여 BEAST_COST에 도달하면 '종말' 사용 가능
const MIRACLE_COST=500,BEAST_COST=6666;
const MANA_WARN=70; // 상대 학회의 마나가 이만큼 모이면 화면 위에 경고 (miraclefx.js의 omenUi). 마나 최대치가 늘어도 그대로
const MIRACLES={
 // omen: 기적을 쓸 때 양쪽 화면에 크게 뜨는 글 (miraclefx.js)
 genesis:{name:'만물 창조',short:'창조',delay:10,omen:`${secs(stretch(10))} 뒤 본부의 체력이 모두 회복됩니다`},
 // 범위 안의 모든 아군 유닛의 방해 효과를 풀고, u.miracle 동안 체력이 1 아래로 내려가지 않으며 방해 효과에 면역 (game.js의 hurt, faith.js의 daze 등)
 undying:{name:'불멸',short:'불멸',aim:true,r:90,time:5,line:'#ffe08a',fill:'#ffd65a55',omen:'범위 안의 아군들이 잠시 쓰러지지 않습니다'},
 // delay: 발동까지 걸리는 시간 (실제 3초)
 revive:{name:'부활',short:'부활',aim:true,r:100,delay:3/PACE,count:5,line:'#fff3b0',fill:'#ffe08a55',omen:secs(3)+' 뒤 쓰러진 유닛들이 무덤에서 일어납니다'},
 // 금기된 타락 전용: 죄악 BEAST_COST + 본부 체력 toll을 내고 고른 길 본부 앞에서 '종말의 짐승' 소환 (동시 1기 제한)
 beast:{name:'종말',short:'종말',aim:true,r:60,crimson:BEAST_COST,toll:300,forbidden:true,line:'#e01e48',fill:'#6e102866',omen:'바다에서 일곱 머리의 짐승이 올라옵니다'}
};
const MIRACLE_SHOW=3.4; // 기적을 썼을 때의 이펙트가 보이는 시간(초). 배속과 관계없이 같음
// MAP: 지도 한 변. LO, HI: 본부. EDGE, FAR: 옆길
const MAP=1840,HALF=MAP/2,LO=MAP*.2,HI=MAP*.8,EDGE=MAP*.05,FAR=MAP-EDGE;
const LANES=[[[LO,HI],[EDGE,HI],[EDGE,EDGE],[HI,EDGE],[HI,LO]],[[LO,HI],[HI,LO]],[[LO,HI],[LO,FAR],[FAR,FAR],[FAR,LO],[HI,LO]]];
// 길목 거점: 길 한가운데를 마지막으로 통과한 유닛의 진영이 차지함. gold: 매 턴 시작에 받는 골드
// gold: 1라운드 기준 턴 시작 골드(0이면 골드 없음). POST_ROUND: 라운드별 배수(1R ×1, 2R ×1.5, 3R ×2). climb: 이어서 받을 때마다 기본 골드만큼 증가(cap이 있으면 최대 중첩). 라운드가 바뀌면 처음부터
// loot: 상대에게서 빼앗으면, 상대가 다음 턴에 받을 예정이던 골드의 lootMul배(반올림)를 바로 받음 (neutral.js의 lootPost)
const POST_ROUND=[1,1.5,2];
const POSTS=[{lane:0,x:EDGE,y:EDGE,name:'윗길 거점',gold:0},{lane:1,x:HALF,y:HALF,name:'가운데 거점',gold:10,climb:true,cap:5,loot:true,lootMul:1.5}];
const NAMES=['윗길','가운데','아랫길'];
// 이동 속도는 모든 유닛이 같고(SPEED), 윗길과 아랫길에서는 SIDE_SPEED배 (battle.js의 walk). range는 몸 가장자리 사이의 거리. cd는 공격 간격(초). r은 몸 크기(없으면 11)
const UNITS={
 inf:{name:'보병',hp:100,atk:15,cd:1,range:8},
 // 총동원령으로만 나오는 유닛(levy: 살 수도 팔 수도 없고, 출격한 턴에는 본부가 공격하지 못함). 보병과 같고 치명타 확률만 crit만큼 더 높음. 보병을 바꾸면 함께 맞출 것
 royal:{name:'왕실 보병',hp:100,atk:15,cd:1,range:8,crit:.05,levy:true},
 scout:{name:'척후병',hp:60,atk:6,cd:1,range:8,sight:350}, // sight: 시야(없으면 VISION.unit). 이 안에 든 적 건물을 라운드가 끝날 때까지 표시 (fog.js의 spyStep)
 squire:{name:'종자',hp:80,atk:15,cd:1,range:8}, // 기사 학교(drill)가 가까이 있으면 안으로 들어감
 // sole: 전장에 살아 있는 동안에는 대기(배치, 출격)할 수 없음. rage: 공격받을 때마다 늘어나는 공격력. rally: 적 유닛을 처치하면 자신은 모두 회복하고, r 안의 아군 kind는 hp만큼 회복
 marshal:{name:'붉은 늑대',hp:450,atk:60,cd:1.5,range:8,r:13,limit:1,sole:true,rage:10,rally:{r:150,kind:'knight',hp:100}},
 // 소수 정예. plate: 치명타로 늘어난 피해(밀집, 주문 극대화로 더 늘어난 것 포함)를 줄이는 비율. bash: 싸우는 적 1명을 방패로 밀쳐 time초 기절시킴 (실제 게임에서 1초)
 heavyinf:{name:'중갑 보병',hp:350,atk:42,cd:1.5,range:8,r:12,plate:.5,skill:{gain:[20,30],bash:{time:1/PACE}}},
 archer:{name:'쇠뇌병',hp:75,atk:16,cd:1.5,range:110},
 // limit: 게임 내내 살 수 있는 수. stack: near 안에서 적 유닛이 죽을 때마다 1씩 쌓이고, 1당 hp와 atk가 늘어남.
 // 퀘스트로 진화하면(단계는 S.p[side].rank) names의 이름으로 바뀜. 1단계부터 reach(몸 가장자리 사이 거리) 안의 적을 targets명까지 함께 공격
 // 2단계부터 wave: 공격할 때마다 앞쪽 len x 2*half 범위의 다른 적에게 공격력의 rate배. tough: 방해 효과의 지속 시간 배수
 hero:{name:'시골 용사',hp:100,atk:15,cd:1,range:8,limit:1,stack:{near:50,hp:5,atk:1,names:['깨어난 용사','궁극의 용사'],targets:3,reach:45,wave:{len:150,half:30,rate:.5},tough:.5}},
 sapper:{name:'공병',hp:70,atk:8,cd:1,range:8,fix:{hp:1.5,maxBase:2,boost:.25,r:300,stand:150}}, // fix: 같은 길의 r 안(앞뒤 모두)에 건설 중인 구조물이 있으면 우선 참여(진행 속도 +boost, 건물당 1명). 없으면 본부 수리(최대 maxBase기, 초당 hp). stand: 위치 사수 중 거리
 // tend: 같은 길의 r 안(앞뒤 모두)에 다친 아군 구조물(건물, 설치물 모두)이 있으면 옆에 붙어 1초에 hp만큼 수리. 공격 건물을 수리하면 공속 +haste(건물당 1명). stand: 위치 사수 중에 자기 자리에서 수리하러 가는 거리
 artisan:{name:'장인',hp:120,atk:10,cd:1,range:8,tend:{hp:7,haste:.15,r:300,stand:150}},
 // breath: 바라보는 쪽의 원뿔(길이 r, 절반 각도 arc)에 time초 동안 every초마다 dmg. 끝나면 장인 아이템 하나를 만듦
 // ring(불의 고리 패시브): 몸 둘레 r(70)에서 시작, 불 뿜기를 쓸 때마다 grow(15)씩 커져 max(120)까지. every(실제 1초)마다 화염 피해 dmg(15)와 화상(kindle). PACE 미적용
 mastersmith:{name:'잿불 명장',hp:850,atk:25,cd:1.75,range:8,r:13,ring:{r:70,grow:15,max:120,dmg:15,every:1},skill:{gain:[20,30],breath:{r:195,arc:Math.PI*2/9,time:3,every:.5,dmg:50}}},
 // armor: 공격받을 때마다 줄어드는 피해. dash: 적이 가장 많이 겹치는 쪽으로 len까지, 너비 2*half로 돌진해 지나간 적 유닛에게 dmg. 적이 least명은 있어야 씀. speed: 1초에 가는 거리(PACE와 관계없음)
 // sunder: 보호막에 주는 피해의 배수. pace: 보통 유닛에 대한 이동 속도(실제 약 1.04배)
 // slam: 길이 r(실제 거리), 좌우로 arc씩의 원뿔을 내리쳐 피해 dmg와 균열. 맞은 적의 보호막 하나마다 gain의 방어막을 time초 얻음. fissure: time초 동안 보호막이 cut배
 crusher:{name:'방패 파쇄병',hp:460,atk:43,cd:1.4,range:8,r:13,pace:1.35/PACE,sunder:1.5,skill:{gain:[20,30],slam:{r:125,arc:Math.PI*2/9,dmg:20,gain:25,time:10,fissure:{time:4,cut:.5}}}},
 // 공격하지 않는 지원 유닛. 퀘스트가 아니라 교역소나 용의 알에서 found의 확률로 해금됨. pace: 표준 1.45 (보통 유닛의 약 1.12배)
 // jest(조롱의 거울): r 안의 적 유닛이 스킬을 쓰면 복제하거나 rate배로 반사. rest: 재사용 대기(실제 12초), shield: 그대로 복제할 수 없는 이로운 스킬 대신 주는 방어막
 // near~far: 적과 지키는 거리, behind: 앞장선 아군보다 뒤에 서는 거리 (jester.js)
 // hurl: grab 안의 kinds 중 지금 체력이 가장 높은 아군 1명을 min~max 떨어진 적의 옆으로 던짐. 떨어진 곳 r 안의 적에게 던져진 유닛의 최대 체력 * rate(최대 most)의 피해. fly: 날아가는 시간(게임 시간, 화면에서는 0.8초), clear: 적 본부에서 이만큼은 떨어짐 (rightarm.js). PACE를 적용하지 않는 실제 값
 // cast: reach 안의 적 1명을 hold초 속박(대형은 BIG_SHOVE라 밀어당김의 달의 big배), 그물이 풀린 뒤 rest초 동안은 다시 고르지 않음, 묶인 채 쓰러지면 던진 투망꾼이 에너지 back을 돌려받음. 모두 게임 시간이고 PACE를 적용하지 않음 (netter.js)
 // hold의 2.625초는 화면 3.5초
 // 매 홰의 매. 살 수 없고, 홰를 단 건물이 공격하면 날아오름. leash: 건물의 사거리보다 이만큼 먼 대상까지 쫓음, swoop: 목표(적이나 홰)까지의 거리가 이만큼 늘 때마다 이동 속도가 처음의 1배씩 더 빨라짐, near: 포탄이 떨어질 자리에서 이 거리 안의 가장 가까운 적을 대상으로 함 (perch.js)
 hawk:{name:'매',hp:50,atk:10,cd:1,range:8,r:8,air:true,antiAir:true,summon:true,pace:1.6,sight:120,value:25,hawk:{leash:80,near:120,swoop:100}},
 netter:{name:'투망꾼',hp:115,atk:15,cd:.85,range:110,skill:{gain:[20,30],start:100,cast:{reach:180,hold:2.625,rest:2.25,back:50}}},
 rightarm:{name:'왕의 오른팔',hp:700,atk:45,cd:2,range:8,r:16,skill:{gain:[30,40],start:60,hurl:{kinds:['royal','inf','heavyinf','knight','crusher'],grab:90,min:80,max:280,r:60,rate:.5,most:150,fly:.6,clear:300}}},
 jester:{name:'궁정 광대',hp:200,atk:0,cd:1,range:120,pace:1.45/PACE,found:.2,jest:{r:175,near:120,far:155,behind:45,rest:12/PACE,rate:.65,shield:25}},
 knight:{name:'기사',hp:250,atk:45,cd:1.5,range:8,armor:8,skill:{gain:[20,30],start:80,dash:{len:130,half:30,dmg:50,least:2,speed:520}}},
 // 수송 마차(wagon.js). 싸우지 않고 달려 태운 근접 유닛을 내려놓음. cargo: most명까지(never는 탈 수 없음), 적 본부에서 edge 안으로는 들어가지 않고 내림(직선 거리)
 // raid: 내린 병사가 먼저 노리는 건물까지의 거리, hp와 stun: 마차가 부서졌을 때 병사의 체력 비율과 기절 시간(초. PACE로 바뀌지 않는 실제 값)
 wagon:{name:'수송 마차',hp:600,atk:0,cd:1,range:8,r:14,limit:1,cargo:{most:3,edge:300,raid:225,hp:1,stun:0,never:['king','marshal','mastersmith','rightarm','royal','wagon']}},
 // volley: 구조물과 본부만 공격. 공격하면 fall초 뒤, 겨눈 것을 가운데로 길을 따라 gap 간격으로 반지름 r의 포탄 n개가 떨어짐(siege.js). fall과 cd는 실제 게임의 초. 출격할 때 본부가 얻은 체력(S.p의 grown)에 grown을 곱한 만큼 체력이 늘어남
 // overheat(스킬 '과열 포격'): 몸 사이 거리 seek(기본 사거리 120의 1.6배) 안에 있고 지금 시야에 보이는 적 건물(설치물, 본부 제외)마다 포탄 하나가 수직으로 솟았다가(rise초) 그 위로 수직으로 떨어져(fall초) 공격력의 rate배 피해. 모두 PACE로 바뀌지 않는 실제 값이라 이름을 r, time으로 쓰지 말 것
 // gain: 2.5초마다 공격하면 저절로 차는 것과 더해 평균 10초쯤에 가득 참
 siegetower:{name:'공성탑',hp:650,grown:.3,atk:75,cd:2.5/PACE,range:120,r:16,volley:{n:3,gap:45,r:50,fall:1},skill:{gain:[15,25],overheat:{seek:192,rate:1.2,rise:.62,fall:.38}}},
 catapult:{name:'투석기',hp:450,atk:50,cd:2,range:120,siegeFar:175,r:14,siege:3,rubble:{r:38,rate:1}}, // siege: 건물과 본부에 주는 피해 배수. siegeFar: 건물(설치물·본부·드래곤 제외) 사거리. rubble: 맞은 적에게서 r(중심 사이 거리) 안의 다른 지상 적 유닛에게 공격력의 rate배 (siege는 적용되지 않음)
 // skill: 에너지가 가득 차면 쓰는 스킬(skill.js의 SKILLS). gain: 공격마다 얻는 에너지, start: 출격할 때의 에너지(없으면 0)
 commander:{name:'지휘관',hp:250,atk:20,cd:1.5,range:8,skill:{gain:[10,30],aura:{time:6,r:100,haste:.15,guard:.85}}},
 king:{name:'국왕',hp:500,atk:30,cd:2,range:8,r:13,escort:'inf'}, // escort: 턴이 지날수록 1명씩 더 데리고 나오는 유닛
 // 성국. heal은 r 안에서 체력 비율이 가장 낮은 다른 아군을, self는 자신을 회복. raise는 r 안의 무덤에서 유닛을 일으킴
 templar:{name:'성전 경비',hp:200,atk:25,cd:2,range:8},
 // alms: 길목 거점을 통과하면(한 명이 한 번만) 얻는 골드와 신앙심. most: 한 진영이 한 턴에 받을 수 있는 인원 (neutral.js의 pilgrimage)
 pilgrim:{name:'순례자',hp:90,atk:6,cd:1,range:8,alms:{gold:10,faith:5,most:2}},
 priest:{name:'사제',hp:100,atk:10,cd:1,range:110,col:'#fff3b0',skill:{gain:[30,50],heal:{hp:50,r:100}}},
 zealot:{name:'광신도',hp:45,atk:60,splashAtk:33,cd:1,range:8,blast:40,snareCrit:true}, // blast: 자폭 피해가 닿는 거리 (몸 가장자리 사이). splashAtk: 주변 대상 피해량. snareCrit: 이동 불가 상태일 때 받는 공격이 반드시 치명타
 paladin:{name:'성기사',hp:300,atk:50,cd:1.5,range:8,skill:{gain:[30,50],self:{hp:60,r:100,shield:35}}},
 // seize: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 1회용으로 얻음 (S.p[side].loan, 라운드가 끝날 때까지 유지)
 inquisitor:{name:'이단심문관',hp:230,atk:40,cd:1.5,range:8,skill:{gain:[25,35],seize:true}},
 necro:{name:'사령술사',hp:90,atk:10,cd:1/PACE,range:110,col:'#b48cff',skill:{gain:[35,50],raise:{r:150}}}, // cd: 실제 게임에서 1초
 // relic: 쓰러지면(누가 처치했든, 희생도 포함) r 안의 아군 유닛 중 많이 다친 순서로 n명까지 hp만큼 회복하고, r 안의 적 유닛은 모두 root초(PACE로 바뀌지 않는 실제 값) 동안 속박 (faith.js의 relicStep)
 martyr:{name:'순교자',hp:160,atk:5,cd:1,range:8,relic:{r:100,n:6,hp:35,root:1}},
 // sin: 쓰러지면 r 안의 사령술사와 무덤 기사마다 에너지 energy. 무덤을 wait초 안에 쓰지 않으면 상대편으로 체력의 hp만큼 일어남. r과 wait는 PACE로 바뀌지 않음 (faith.js의 sinStep)
 apostate:{name:'배교자',hp:260,atk:25,cd:1.5,range:8,sin:{r:180,energy:40,wait:7.5,hp:.8}},
 // devour: r 안의 무덤 하나를 소모해 hp만큼 회복하고, 쓰러질 때까지 공격력(u.rage)이 atk씩, 모두 most만큼까지 늘어남
 graveknight:{name:'무덤 기사',hp:220,atk:28,cd:1.5,range:8,r:12,race:'undead',skill:{gain:[30,50],devour:{r:150,hp:60,atk:6,most:60}}},
 // absolve: r 안의 아군 유닛(자신 포함)을 모두 hp + 신앙심 100마다 per(most까지)만큼 회복시키고 기절, 속박, 빙결을 풂
 pope:{name:'교황',hp:450,atk:25,cd:1.5,range:110,r:13,col:'#fff3b0',skill:{gain:[20,30],absolve:{r:150,hp:40,per:10,most:90}}},
 // unseal: 쓰러지면(누가 처치했든, 희생도 포함) 그 자리에서 나오는 유닛 (faith.js의 unsealStep)
 casket:{name:'봉인된 궤',hp:400,atk:17,cd:1.5,range:8,r:13,unseal:'fiend'},
 // silentmonk(침묵의 수도자): 사망 능력으로 몸 사이 거리 r(150) 안의 적 유닛에게 실제 time(4초, 장송 사제 시 6초) 침묵. PACE 미적용
 silentmonk:{name:'침묵의 수도자',hp:200,atk:15,cd:1.5,range:110,col:'#b8c4dc',hushDeath:{r:150,time:4,dirgeTime:6}},
 // dirgepriest(장송 사제): r(150) 안에서 다른 아군의 사망 능력이 발동하면 강화(중첩 불가). PACE 미적용
 dirgepriest:{name:'장송 사제',hp:180,atk:10,cd:1,range:110,col:'#a088cc',dirge:{r:150,zealotRate:.5,fiendHp:1.5,cloneAdd:1,gardenHold:5}},
 // 낙원의 문지기: 2티어, 225G. 사망 시 쓰러진 자리에 씨앗을 남겨 delay초(실제) 뒤 r 범위의 작은 영원의 뜰이 hold초(실제) 동안 피어남
 gatekeeper:{name:'낙원의 문지기',hp:220,atk:20,cd:1.5,range:8,col:'#f5f0d8',garden:{r:70,delay:3,hold:3}},
 // reliquary(굶주린 성물함): 진영당 1기(limit, sole). 출격 wait(3초) 뒤 r(120) 안의 1·2티어 아군을 삼키고, 쓰러지면 복제(체력 40%, 매초 4% 감소, 15초 경과 시 2기) 토해 냄. PACE 미적용
 reliquary:{name:'굶주린 성물함',hp:260,atk:20,cd:1.5,range:8,r:13,limit:1,sole:true,devour:{wait:3,r:120,full:15,cloneHp:.4,decay:.04,decayEvery:1,zealotDmg:30}},
 // 봉인된 궤에서만 나옴. bound: 나온 뒤 움직이지도 공격하지도 못하는 시간, span: 그 뒤 사라질 때까지의 시간 (둘 다 PACE로 바뀌지 않는 실제 초)
 // 피의 제단이 부르는 근접 탱커. 체력은 제물에 따라 정해짐(BUILDINGS.bloodaltar.rite). regen: every초마다 최대 체력의 rate 회복
 beris:{name:'선혈포식자 베리스',hp:400,atk:32,cd:1.5,range:8,r:18,race:'demon',summon:true,value:700,regen:{every:1,rate:.015},skill:{gain:[15,25],bloodfeast:{r:130,dmg:55,drain:.6,time:3}}}, // drain: 준 피해 중 회복하는 비율, time: 맞은 적이 베리스만 노리는 시간
 // 마왕성이 부르는 공성 유닛. prowl: 이 거리 안의 적 건물을 적 유닛보다 먼저 노림. hellcleave의 raze: 구조물에 주는 피해의 배수, numb: 맞은 건물이 멈추는 시간
 asmodeus:{name:'마왕 아스모데우스',hp:1000,atk:55,cd:1.5,range:8,r:18,siege:2,race:'demon',summon:true,value:600,prowl:220,skill:{gain:[20,30],hellcleave:{len:190,half:40,dmg:90,raze:1.5,numb:2}}},
 // 융합으로 나오는 해골 골렘. hp와 atk에 무덤 1개마다 grow를 더함. decay: every초마다 최대 체력의 rate만큼 스스로 깎임. chips: 맞은 적 주변의 다른 적이 받는 뼈 파편. pace: 공통 이동 속도의 배수(1초에 거리 41)
 bonegolem:{name:'해골 골렘',hp:200,atk:25,cd:1.5,range:21,r:17,pace:.73,race:'undead',summon:true,value:400,grow:{hp:80,atk:3.5},decay:{every:1,rate:.03},chips:{r:55,rate:.35}},
 fiend:{name:'풀려난 악마',hp:600,atk:25,cd:.6,range:8,r:15,race:'demon',summon:true,value:300,bound:8,boundVuln:1.33,span:20},
 // 목자의 탑에서만 나옴. zeal: 그 진영이 이번 게임에서 얻은 신앙심의 합(S.p의 grace)에 곱해 체력에 더하는 비율
 crusader:{name:'성전사의 영혼',hp:80,atk:14,cd:1,range:8,summon:true,value:75,zeal:.25},
 angel:{name:'혼혈 천사',hp:125,atk:15,cd:.8,range:100,col:'#ffe9a0',air:true,race:'angel'}, // air: 공중 유닛. 근접 유닛은 공격할 수 없음
 // antiAir: 근접이어도 공중 유닛을 공격할 수 있음. swords: 앞쪽 len x 2*half 범위에 칼 n개를 떨어뜨림
 seraph:{name:'대천사',hp:650,atk:18,cd:.65,range:8,r:13,air:true,antiAir:true,race:'angel',skill:{gain:[10,30],swords:{len:150,half:30,n:3,dmg:60}}},
 // 세라핌: 한 번에 적 2명 공격(multi2). 여섯 날개(sixWings): r 안(PACE 미적용)의 아군 유닛이 쓰러질 순간 날개 1개로 hpRate 체력으로 살림. 쓴 날개마다 공속 +haste
 // 성룡 바하무트: '일곱 번째 봉인'의 보상 (bahamut.js). sacred: 상점에 없고 팔 수 없으며, 무덤, 여섯 날개, 복제와 환영, 희생, 상자 줍기에서 제외됨. fangs: 용아병을 셀 때만 쓰는 가격, back: 쓰러진 뒤 다시 출격할 때까지의 턴, pace: 이동 속도 배수
 // radiance: 정화의 숨결(reach: 길이. r이나 len으로 적으면 PACE로 길어지므로 다른 이름을 씀), scales: 받는 피해의 감소(near: r 안에 완성된 아군 건물이 있을 때 base 대신), blessing: 쓰러질 때 r 안의 아군에게 채워 주는 방어막
 bahamut:{name:'성룡 바하무트',hp:1300,atk:45,cd:1.5,range:140,r:22,pace:.75,antiAir:true,race:'dragon',limit:1,sole:true,sacred:true,fangs:1000,back:3,energyMul:5,
  scales:{base:.2,near:.35,r:200},blessing:{r:250,shield:80},skill:{gain:[0,0],radiance:{reach:200,arc:34*Math.PI/180,time:3,every:1,dmg:60,heal:20}}},
 sixwing:{name:'세라핌',hp:800,atk:45,cd:1.5,range:120,r:14,air:true,antiAir:true,race:'angel',multi2:2,sixWings:{count:6,r:150,hpRate:.3,haste:.1}},
 // hell: ahead 앞을 가운데로 반지름 r에 지옥불. time초 동안 every초마다 dmg
 fallen:{name:'타천사',hp:666,atk:38,cd:1,range:8,r:13,race:'demon',skill:{gain:[10,30],hell:{ahead:80,r:90,time:3,every:.5,dmg:20}}},
 // 금기된 타락 전용 소환수('종말', 죄악 6,666). spellGuard: 주문·스킬 피해 배수, tough: 방해 지속시간 배수, energyMul: 자연 에너지 충전 배수
 // multi: 최대 targets기 동시 공격(단일 대상이면 focus배), 명중마다 curseRate 확률로 노쇠·역병·부패 부여
 // revive: 최초 치명상 시 time초(실제) 빈사 후 최대 체력 hp배 회복·각성(r 안 적 stun초 기절, 이후 공속 +haste). 침묵 중 사망 시 미발동
 // bloodSea: 이동하며 발밑에 피바다 장판 생성(적 둔화·지속피해, 아군 언데드·악마 가속). tax: 생존 중 초당(실제) 본부 체력 소모, 처치 시 본부 회복
 // skill.seal: 에너지 100마다 1 전쟁 → 2 기근 → 3 죽음 인장 순환
 beast:{name:'종말의 짐승',hp:1800,atk:85,cd:1.6,range:110,r:22,antiAir:true,siege:2,race:'demon',summon:true,value:1000,spellGuard:.5,tough:.5,energyMul:.6,
  multi:{targets:3,focus:1.5,curseRate:.35,curseTime:5},
  revive:{time:3,hp:.4,r:150,stun:2,haste:.35},
  bloodSea:{r:75,time:5,every:1,dmg:12,slow:.75,allySpeed:1.25,allyHaste:1.2,dropEvery:1.4},
  tax:{dps:18,killHeal:45,razeHeal:90},
  skill:{gain:[7,11],seal:{r:145,warDmg:95,warTime:3,famineDmg:75,famineLeech:.5,famineFaith:60,famineMana:15,deathDmg:70,exec:.2}}},
 // 학회. chill: 맞은 적 유닛에게 빙결을 검(냉기 속성 피해). sear: 맞은 적 모두에게 화상을 입힘(화염 속성 피해). thaw: 빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂
 adept:{name:'견습 법사',hp:70,atk:12,cd:1.65,range:110,col:'#ffe08a',shatter:{r:40,rate:.5,lag:.25}}, // shatter: 빙결이나 화상에 걸린 적에게는 반드시 치명타(빙결과 화상은 그대로 둠). 모든 치명타마다 투사체가 r(중심 사이 거리) 안의 다른 적 유닛에게 이어져, lag초 뒤 폭발해 rate배의 피해(치명타)를 줌
 // attune: 전장에 있는 동안 아군이 주문을 쓸 때마다 얻는 에너지. empower: 방어막 shield와, 죽을 때까지 유지되며 쌓이는 치명타 확률 crit(u.edge)을 얻음
 spellblade:{name:'비전 검사',hp:90,atk:12,cd:1,range:8,attune:40,skill:{gain:[5,10],empower:{shield:15,crit:.1}}},
 // pour: 우리 진영의 마나를 mana의 범위에서 무작위로 채움. gain은 저절로 차는 에너지까지 더해 평균 4번 공격할 때마다 가득 차는 값
 manapot:{name:'마나 화수분',hp:35,atk:5,cd:1.5,range:8,air:true,antiAir:true,magic:true,skill:{gain:[20,30],pour:{mana:[1,3]}}},
 golem:{name:'찰흙 골렘',hp:210,atk:14,cd:1.5,range:8,r:14,golem:true,magic:true,dodge:.15}, // magic: 마법생물. 상대의 무효화 영역 안에서 받는 피해가 늘어남. golem: 골렘 유닛. dodge: 원거리 유닛의 공격이 빗나갈 확률에 더하는 값 (game.js의 strike)
 // split: r 안에 주문이 쓰이면 충전되고, 충전된 채로 죽으면 kind n기로 나뉨
 runegolem:{name:'룬 골렘',hp:185,atk:14,cd:1.5,range:8,r:14,golem:true,magic:true,dodge:.15,split:{r:120,kind:'minigolem',n:2}},
 minigolem:{name:'꼬마 골렘',hp:55,atk:7,cd:1.5,range:8,r:8,golem:true,magic:true,summon:true},
 // 체력과 공격력에 소모한 골렘 수(u.count)를 곱함. quake: 그 자리에 time초 동안 every초마다 dmg(+소모한 골렘 수)를 주는 지역
 giantgolem:{name:'거대 골렘',hp:250,atk:12,cd:1.5,range:8,r:17,golem:true,magic:true,summon:true,skill:{gain:[20,40],quake:{r:110,time:5,every:1,dmg:36}}},
 froster:{name:'서리 마법사',hp:80,atk:10,cd:.9,range:110,col:'#8fe3ff',chill:true},
 // immune: 마법 피해(주문과 스킬)를 받지 않음. 빙결이나 기절 같은 부가 효과는 그대로 걸림 (game.js의 scorch)
 gargoyle:{name:'가고일',hp:170,atk:20,cd:1.2,range:8,air:true,antiAir:true,immune:true,magic:true},
 // splash: 맞은 적에게서 r(중심 사이 거리) 안의 다른 적에게 주는 피해. sparesBase: 본부에는 siege가 적용되지 않음
 // ember: 쓰러지면 그 자리에서 나오는 유닛 (golem.js의 emberRise)
 pyro:{name:'작열의 마녀',hp:110,atk:40,cd:2.5,range:110,col:'#ff7a2e',siege:2,sparesBase:true,thaw:true,sear:true,splash:{r:40,atk:20},ember:'emberling'},
 // 작열의 마녀가 쓰러진 자리에서만 나옴. dart: seek 안의 가장 가까운 적 유닛이나 구조물, 본부로 speed배 빠르게 달려감. 닿거나 time초(PACE로 바뀌지 않는 실제 값)가 지나면 자폭 (battle.js의 dartStep)
 emberling:{name:'불의 정령',hp:50,atk:45,cd:1,range:8,r:9,blast:40,sear:true,magic:true,summon:true,value:40,dart:{speed:1.8,time:3,seek:260}},
 mirror:{name:'거울 환술사',hp:120,atk:18,cd:1.3,range:110,col:'#d9c8ff',skill:{start:100,gain:[20,30],mirror:{r:150,hp:80,time:8}}}, // mirror: r 안의 가까운 아군부터 환영을 만듦. 환영은 공격하지 않음
 // hold: 우리 쪽 길에 멈춰 지키는 곳. 내 본부에서 길을 따라 잰 거리(mid 가운데 길, side 윗길)이고, 그 길에 우리 설치물이 있으면 그 바로 뒤 (game.js의 ringLine). r: 지키는 범위
 // ripple: 둘레 r의 지상 적에게 피해 dmg + 토성의 중첩 * up(최대 most)과 빙결. feast: 토성이 행성을 삼키는 순간 회복하는 체력(에너지도 가득 참)
 // range와 r은 아래의 PACE로 늘어나 실제 46, 90. 실제 사거리가 50보다 짧아 근접 유닛으로 셈
 ringward:{name:'고리 파수꾼',hp:260,atk:12,cd:1.5,range:37,feast:60,hold:{mid:400,side:610,r:100},skill:{gain:[20,30],ripple:{r:81,dmg:15,up:2,most:45}}},
 // borrow: 쓰러지면 다음 턴에 나올 자신을 그 자리에 미리 데려옴. hurry: 서로 link 안에 이어진 무리의 가속 오라. sizes: 2기, 3기, 4기, 5기 이상일 때의 반지름, per: 1기마다 늘어나는 공격 속도(최대 most), allies: 학생이 아닌 아군은 가장 비싼 이 수까지. catchUp: 같은 길의 gap보다 앞에 다른 학생이 있을 때의 이동 속도 (timestudent.js). 거리는 PACE를 적용하지 않는 실제 값
 timestudent:{name:'시간을 달리는 학생',hp:120,atk:22,cd:1.5,range:125,borrow:true,hurry:{link:80,sizes:[50,80,115,150],per:.1,most:.6,allies:3},catchUp:{gap:16,speed:1.5}},
 // brand: 기본 공격에 맞은 적 유닛에게 마법 표식(u.brand)을 붙임. 그 유닛이 스킬을 쓰기 직전에 에너지 cost를 없애고, 표식이 터져 r 안의 적 유닛에게 피해 dmg (skill.js의 tripped). 사거리 안의 적 유닛 중 에너지가 가장 높은 유닛부터 공격
 manathief:{name:'마법 도둑',hp:130,atk:18,cd:1.3,range:110,col:'#88d8ff',brand:{cost:25,dmg:25,r:50}},
 // trio: 배치하면 유닛을 넣을 수 있는 길마다 한 몸씩, 모두 n기까지 출격 (game.js의 trioSpots). 함께 나온 몸이 쓰러질 때마다 남은 몸의 공격력이 기본의 up배만큼 오름 (trioFall)
 hecate:{name:'갈림길의 마녀 헤카테',hp:300,atk:22,cd:1.5,range:110,trio:{n:3,up:.5}},
 // star: 공격하지 않고, r 안의 모든 적(유닛, 건물, 설치물, 본부)에게 every초마다 피해 dmg를 줌. slow: r 안에 적이 있을 때의 이동 속도 배수. mana: r 안에서 적 유닛이 죽을 때마다 얻는 진영의 마나
 pluto:{name:'종언의 명왕',hp:1000,atk:0,cd:1,range:8,r:20,limit:1,sole:true,magic:true,star:{r:140,every:.5,dmg:55,slow:.7,mana:10}},
 // wake: 배치하지 않고 대기 칸에 있다가, 한 턴에 주문으로 마나를 mana만큼 쓰면 fall초 뒤 마지막 주문을 쓴 곳에 떨어져 r 안의 적에게 피해 dmg와 기절 stun초(구조물은 피해 절반). clear: 적 본부에서 이만큼은 떨어짐 (dreamstar.js). wake와 nova의 값은 PACE를 적용하지 않는 실제 값
 // nova: 둘레 r의 적에게 피해 dmg + 이번 턴에 낸 마나 * per (최대 most)
 // carry: 출격하는 순간 드는 행성 능력. order는 고른 행성이 없을 때 드는 순서, 나머지는 행성마다의 수치. gap은 능력을 다시 쓰기까지의 시간, zone은 중심 사이의 거리 (walkobs.js). burst: 능력이 발동할 때(화성은 새 적을 처음 맞힐 때) 얻는 에너지, skill.gain은 그 밖의 기본 공격
 // surge: 앞으로 run만큼 나아가는 파도와, 그 뒤 shots번의 기본 공격을 본부의 '태양 각성'처럼 바꿈(most명 동시, 사거리 +more, 화상). 거리와 시간에 PACE를 적용하지 않음
 walkobs:{name:'천구 거상',hp:900,atk:35,cd:1.5,range:110,r:20,magic:true,burst:[18,22],
  carry:{order:['icespire','crystal','saturn','jupiter','moon'],icespire:{zone:160,dmg:20,gap:2},crystal:{zone:180,dmg:18,gap:.5,up:.25,max:2},saturn:{zone:300,hit:60,dmg:40,up:10,most:160,gap:6,fall:.8},jupiter:{zone:150,shield:60,gap:10},moon:{zone:150,d:80,gap:8}},
  skill:{gain:[4,6],surge:{shots:3,most:3,more:50,run:280,dmg:90,push:120}}},
 // razer: 적 유닛과 중립을 공격하지 않음. rain: ahead만큼 앞과 지나간 자리에 stay초 동안 남는 얼음비. gap초마다 지상의 적 유닛에게 피해와 빙결. near보다 멀어질 때마다 새 자리를 만듦. PACE를 적용하지 않음
 oortwhale:{name:'오르트고래',hp:1000,atk:35,cd:2,range:8,r:18,pace:.8,air:true,magic:true,siege:2,sparesBase:true,prowl:220,razer:true,rain:{ahead:20,zone:42,stay:3.75,gap:.75,dmg:5,near:20}},
 // rift: seek 안에 원거리 적이나 공격 건물이 있으면 hold초 동안 입구와 출구를 염. ahead: 입구가 기구의 앞에 서는 거리 [기본, 더 앞의 아군을 감쌀 때의 최대], glide: 입구가 따라 나가는 빠르기, zone: 입구 뒤로 보호하는 거리, most: 흡수하는 피해의 합, wait: 출구로 나오기까지, rate: 되돌리는 피해의 비율, beside: 출구와 적 사이, reach: 출구에서 겨누는 거리 (mobius.js). 모두 PACE를 적용하지 않는 실제 값
 mobius:{name:'뫼비우스 궤도기구',hp:750,atk:30,cd:1.5,range:117,r:20,magic:true,skill:{gain:[19,23],rift:{hold:3.75,wait:.375,seek:260,ahead:[60,130],glide:110,zone:150,most:500,rate:.7,beside:26,reach:120}}},
 dreamstar:{name:'꿈꾸는 별',hp:1400,atk:70,cd:2,range:8,r:18,limit:1,sole:true,magic:true,wake:{mana:70,fall:1.5,r:110,dmg:120,stun:.75,clear:300},skill:{gain:[25,35],nova:{r:140,dmg:90,per:.6,most:150}}},
 // 연합 (규칙은 hunt.js). pack: 한 번 사고 배치하면 함께 다니는 수. hunt: 출격 후 처음 맞힌 적 유닛을 사냥감으로 표시
 hound:{name:'사냥개',hp:44,atk:9,cd:1,range:8,r:9,pack:2,hunt:true},
 gladeguard:{name:'숲지기 창병',hp:130,atk:13,cd:1.2,range:30,bulwark:.7}, // bulwark: 원거리 유닛, 건물, 본부의 공격으로 받는 피해 배수
 thornsprite:{name:'가시 정령',hp:130,atk:16,cd:1,range:8,bush:10}, // bush: 죽은 자리 옆에 이 시간(초) 동안 덤불이 자람
 gladebow:{name:'숲그늘 궁수',hp:75,atk:17,cd:1.5,range:110,col:'#c8ff7a',skill:{gain:[15,25],pierce:{len:200,half:14,dmg:25}}}, // pierce: 앞쪽 len x 2*half 범위의 적 유닛을 모두 꿰뚫고 사냥감으로 표시
 rogue:{name:'도적',hp:90,atk:22,cd:1,range:8,sneak:true}, // sneak: 은신한 채 출격하고, 드러났다가도 스스로 다시 은신
 // 용의 보물 카드로 나오는 유닛 (trove.js). value: 가격 대신 쓰는 가치. gentle: 본부에 주는 피해의 배수(화상도 입히지 않음). splash, sear는 작열의 마녀와 같음
 wyrm:{name:'맹약의 용',hp:600,atk:45,cd:1.2,range:70,r:20,summon:true,value:800,gentle:.5,sear:true,splash:{r:45,atk:45},skill:{gain:[12,20],inferno:{len:200,arc:.6,dmg:70}}},
 // 용의 알을 본부로 가져오면 나오는 길들인 새끼 용 (gnawer.js). sweep: every번째 공격마다 작은 화염 숨결로 reach 안의 앞쪽 적 유닛을 모두 most명까지 때림(화상 없음, 야생 비늘갉이의 휩쓸기와 동일 판정)
 gnawer:{name:'길들인 새끼 용',hp:270,atk:20,cd:1.2,range:8,r:14,summon:true,value:150,sweep:{every:3,most:4,reach:26}},
 fang:{name:'용아병',hp:120,atk:16,cd:1,range:8,summon:true,value:75},
 // 샐러맨더 소환 (academy.js). basks: 몸 둘레의 불 오라(every초마다 dmg와 화상. 여러 마리가 겹쳐도 한 번만), brood: 쓰러지면 나오는 정령
 // 수호 엘퀴네스: anchor: 소환된 자리에서 움직이지 않음. range는 아래의 PACE로 늘어나 실제 65. quell: 기본 공격에 맞은 적이 기절하는 시간과, 같은 적이 다시 기절하기까지의 시간. frost: r(실제 거리) 안의 적에게 빙결을 hold초씩 이어 줌
 elquine:{name:'엘퀴네스',hp:1200,atk:60,cd:2.2,range:52,r:20,chill:true,magic:true,summon:true,value:210,anchor:true,quell:{time:3,rest:6},frost:{r:140,hold:.5}},
 salam:{name:'샐러맨더',hp:560,atk:32,cd:1.3,range:8,r:15,sear:true,magic:true,summon:true,value:190,basks:{r:70,every:1,dmg:8},brood:{kind:'firesprite',n:2}},
 // span: 남아 있는 시간. 시간이 다 되거나 쓰러지면 pop(반경 r에 피해 dmg와 화상). 작열의 마녀의 emberling과는 다른 유닛
 firesprite:{name:'큰 불의 정령',hp:150,atk:14,cd:.6,range:8,r:10,pace:1.4,sear:true,magic:true,summon:true,value:60,span:10,pop:{r:50,dmg:18}},
 orb:{name:'관측 구체',hp:75,atk:0,cd:1,range:8,r:9,summon:true,value:1,orb:true}, // 학회의 천체 관측 (orb.js). 체력이 다 떨어지면 터짐
 cart:{name:'상단 수레',hp:200,atk:0,cd:1,range:8,r:13,summon:true,value:1,cart:true}, // 왕국 세관에서 본부로 가는 금화 수레
 tribute:{name:'징발 수레',hp:250,atk:0,cd:1,range:8,r:13,summon:true,value:1,tribute:true}, // 왕국의 강화한 세관에서 전선(최대 거점)까지 다녀오는 수레
 skeleton:{name:'해골 병사',hp:45,atk:5,cd:.5,range:8,race:'undead',summon:true} // summon: 살 수 없고 소환으로만 나옴. 무덤을 남기지 않음 (P3: 체력 50→45, -10%)
};
// range는 중심 사이의 거리. wall은 길 위에 놓는 설치물
const BUILDINGS={
 // bomb: 사거리 무제한(r:0). every초마다 에너지(t.charge)가 차면 포탄을 쏨. 척후병이 표시한 적 건물 최우선(고가 우선), 없으면 시야 안의 적 건물/설치물, 없으면 락온된 적 본부, 없으면 적 유닛 밀집 지점. lock: 적 본부가 on초 동안 끊기지 않고 보이면 락온되고, off초 동안 이어서 보이지 않으면 풀림. 본부에는 피해의 rate배. fall: 떨어지기까지의 시간. 모두 PACE로 바뀌지 않는 실제 값 (siege.js의 bombStep)
 bombard:{name:'천둥포',hp:500,limit:1,bomb:{r:0,splash:75,dmg:330,every:15,fall:2,lock:{on:5,off:5,rate:.75}}},
 tower:{name:'쇠뇌탑',hp:500,atk:50,cd:1/PACE,range:190}, // cd: 실제 게임에서 1초
 cannon:{name:'대포',hp:450,atk:75,cd:2.5/PACE,range:250,ground:true,splash:{r:60,atk:75}}, // cd: 실제 게임에서 2.5초. splash: 맞은 적에게서 r(중심 사이 거리) 안의 다른 적에게 주는 피해. ground: 공중 유닛은 공격하지 못함(주변 피해도)
 // pool: 겨눈 적의 발밑으로 용암 덩이를 던져, 떨어진 곳에 반지름 r(넓은 가운데 길은 mid)의 작은 용암 웅덩이(S.hells의 lava)를 time초 동안 만듦. 떨어지는 순간 hit, 그 뒤로 every초마다 atk의 피해와 화상을 줌. pour: 던지기 시작해서 떨어지기까지의 시간(초). every와 pour는 PACE와 관계없는 실제 값
 furnace:{name:'전장 용광로',hp:450,atk:10,cd:4,range:160,ground:true,pool:{hit:36,r:22,mid:44,time:3,every:.5,pour:.6}},
 // 박격포대: 2티어, 175G, 진영당 2채. min~max(가운데 길 +22, 실제 값) 지상 적 밀집 지점에 every초(실제)마다 포격. fall: 떨어지기까지의 시간 [최소, 최대] 중 무작위(옆길은 유닛이 빠른 만큼 짧음. 혼자 걸어서 지나가는 적이 넷 중 하나쯤 맞게 맞춘 값). 사각(min 안)에 지상 적이 있으면 멈춤
 mortar:{name:'박격포대',hp:400,limit:2,mortar:{min:150,max:380,every:3,fall:[1.41,1.7],r:80,dmg:132}},
 // 강철 구름: 3티어, 450G, 진영당 1채. 윗길·가운데 길 거점(POSTS) 중 지상 적이 많은 곳을 every초(실제)마다 6발 포격(한 유닛은 포격당 1발만)
 ironcloud:{name:'강철 구름',hp:450,limit:1,cloud:{every:10,zone:130,n:6,gap:.2,fall:1.5,r:60,dmg:80,step:30,side:35}},
 supply:{name:'보급고',hp:200,income:10}, // income: 매 턴 시작에 받는 골드
 royalbank:{name:'왕실 은행',hp:250,limit:1,interest:.1}, // interest: 매 턴 시작 시 보유 골드의 이 비율만큼 이자 지급(상한 없음, 외곽 +50%)
 // customs: 매 턴 본부로 가는 상단 수레 생성. 도착 시 거리 100당 per골드, 파괴 시 상대가 loot 비율 약탈
 // up(원정 수레 강화): round라운드부터 한 번, cost골드(라운드 중에는 RUSH_PRICE). 체력 +hp, 다음 턴 시작부터 상단 수레 대신 tribute(같은 길 아군 최전선까지, 최대 거점까지 다녀오는 징발 수레. 최대 거리 100당 per골드). 강화한 건물은 t.envoy
 // rocket: zone 안의 같은 길에서 공중 적이 가장 많이 모인 곳에 불화살을 gap초 간격으로 waves번. 번마다 r 안의 공중 적 모두에게 dmg, slowTime초 동안 이동 속도 -(1-slow). PACE를 적용하지 않음 (netter.js)
 hwacha:{name:'대공 화차',hp:400,limit:2,rocket:{zone:300,r:90,waves:3,gap:.25,dmg:25,fall:.6,every:4,slow:.75,slowTime:3}},
 // hire: 매 턴 시작에 pool(1티어, 2티어) 중 1종이 찾아옴. odds는 2, 3라운드에 1티어가 올 확률. 가격은 원래의 rate배를 step 단위로 반올림(최소 low). 고용한 유닛은 stay초 동안 싸움. PACE를 적용하지 않음
 mercamp:{name:'용병 캠프',hp:300,limit:1,hire:{rate:.3,step:5,low:15,stay:30,odds:[.6,.3],pool:[['templar','priest','zealot','martyr','adept','golem','froster'],['paladin','angel','silentmonk','gatekeeper','gargoyle','pyro','mirror','manathief']]}},
 customs:{name:'세관',hp:290,limit:1,customs:{per:12,hp:200,speed:.75,loot:.6},up:{name:'원정 수레',round:3,cost:150,hp:60,tribute:{per:12,hp:250,speed:.85,loot:.6}}},
 commandpost:{name:'지휘소',hp:450,onePerLane:true,command:{every:30,r:150}}, // command: 길목당 1채. every초마다 에너지가 가득 차면 최전방 아군에게 상황별 주문 효과 자동 발동
 greatgate:{name:'수도 성채',hp:1600,limit:1,wall:true,armor:8,boil:{r:90,every:4,dmg:35,slow:3,rate:.65}}, // boil: 주변 지상 적에게 주기적으로 끓는 기름 피해와 감속. 공중 유닛까지 막음. 진영당 1채
 leadtower:{name:'납 차폐탑',hp:450,limit:2,lead:{manaMul:1.0,spellFlat:8,skillFlat:8,shareMul:1.5}}, // lead: 같은 길 최대 2채 공유 에너지 바(2채면 충전 1.5배). 적 마나 주문(×1.0)·비마나 주문(+8)·유닛 스킬(+8) 피격 시 충전. 100 도달 시 다음 출격 유닛 전체에 1체력 특수 차폐막(1채=마법·CC 면역/속성 공격 해제, 2채=속성 기본 공격까지 면역·순수 물리만 해제)
 engineer:{name:'공병대 기지',hp:90,baseHp:18}, // baseHp: 매 턴 시작에 늘려 주는 본부 체력(최대 체력도 함께)
 school:{name:'기사 학교',hp:250,drill:{r:150,from:'squire',to:'knight',cap:6}}, // drill: 같은 길의 r 안에 있는 아군 from이 최대 cap명까지 들어오고, 다음 턴 시작에 to가 되어 출격
 smithy:{name:'대장간',hp:300,work:{r:150,from:'artisan',solo:12,crew:25}}, // work: 비어 있고 토글이 켜져 있으면 r 안의 아군 from 1명이 들어옴. 매 턴 종료 시 확률 게이지가 solo(장인 투입 시 crew)%씩 오르고, 성공 시 아이템 완성 후 0 초기화
 wall:{name:'목책',hp:400,wall:true,low:true,thick:3}, // thick: 두께의 절반 (없으면 WALL_T). low: 낮아서 공중 유닛이 넘어감
 rampart:{name:'성벽',hp:1000,wall:true,armor:5}, // armor: 피해를 받을 때마다 줄어드는 양 (주문 포함)
 wardstone:{name:'결계석',hp:200,ward:60}, // ward: 결계를 만드는 곳까지의 거리 (길을 따라 앞쪽)
 barrier:{name:'결계',hp:350,wall:true,summon:true,mend:{after:8,hp:6}}, // 결계석이 만드는 설치물. 살 수 없음. mend: after초 동안 피해를 받지 않으면 1초마다 hp(평균)씩 회복 (둘 다 PACE로 바뀌지 않는 실제 값, game.js의 mendStep)
 prayer:{name:'기도실',hp:90,faith:7.5}, // faith: 매 턴 시작에 얻는 신앙심
 shepherd:{name:'목자의 탑',hp:250,flock:'crusader'}, // flock: 매 턴 시작에 가까운 길로 1명씩 내보내는 유닛
 // heavengate(천국의 문): 범위 r(200, 가운데 길 +MID_REACH, PACE 미적용) 안에서 쓰러진 아군·적(외곽이면 out배, 반올림 없이 누적)이 need(20)이 되면 혼혈 천사(spawn) 1기 출격
 heavengate:{name:'천국의 문',hp:400,limit:1,gate:{r:200,need:20,spawn:'angel',most:2,out:1.5}},
 // ossuary(납골당): 매 턴 시작(출격 전) 범위 r(200, 가운데 길 +22, PACE 미적용) 안의 가장 싼 무덤(최대 cap 3개, 상대 우선)으로 다친 아군 건물마다 heal(40, 외곽 60) 회복
 ossuary:{name:'납골당',hp:300,limit:2,ossuary:{r:200,heal:40,cap:3}},
 // revivalshrine(부활의 성소): 에너지(0→100, 실제 every 40초, PACE 미적용)가 가득 차면 범위 r(200, 가운데 길 +22, PACE 미적용) 안의 가장 비싼 아군 무덤을 체력 hpRate(0.4)로 되살림
 revivalshrine:{name:'부활의 성소',hp:450,limit:1,shrine:{r:200,every:40,hpRate:.4,scan:.5}},
 // 성스러운 알: 1티어, 150G, 진영당 1채. 턴 시작마다 +1(외곽 +1.5), need에 도달하면 hatch 유닛이 부화해 바로 출격 (earner 미포함)
 holyegg:{name:'성스러운 알',hp:350,limit:1,egg:{need:15,out:1.5,hatch:'sixwing'}},
 // rite: 매 턴 같은 길로 출격한 아군을 모두 바치고 wait초 뒤 베리스 출격. 체력 = hp + 제물의 최대 체력 합 x rate (최대 cap)
 bloodaltar:{name:'피의 제단',hp:450,limit:1,rite:{wait:45,hp:400,rate:1.2,cap:3500}},
 demoncastle:{name:'마왕성',hp:450,limit:2,onePerLane:true,throne:{spawn:'asmodeus',upper:1.5}}, // upper: 윗길에서 바친 건물을 세는 배수
 // 아래 7종의 zone은 실제 범위(가운데 길 +MID_REACH, PACE 미적용), 시간은 PACE가 1일 때의 값. gauge: 다시 쓸 수 있을 때까지를 에너지 막대로 보임. 규칙은 sanctuary.js
 // smoke: every초마다 범위 안의 적 유닛에게 죄책감 1, max이면 다음 기본 공격이 빗나감
 censer:{name:'참회의 향로',hp:260,zone:160,smoke:{every:2.5,max:3}},
 // brand: 방해 상태인 적에게 성흔. 아군 유닛에게 피해를 받으면 터지며 추가 피해 dmg. rest: 같은 적에게 다시 새겨지기까지
 stigmata:{name:'성흔의 제단',hp:280,zone:170,brand:{dmg:40,rest:4}},
 // drip: 적의 방해 효과가 끝날 때마다 1방울(최대 most), need방울마다 체력 비율이 가장 낮은 아군 회복
 mercywell:{name:'면죄의 우물',hp:360,zone:180,drip:{need:2,most:6,unit:62,tower:48}},
 // devout: 매 턴 시작에 중첩 1(최대 max), 중첩마다 그 진영의 보호막과 회복 +up
 chapel:{name:'영원한 예배당',hp:480,limit:1,devout:{up:.06,max:5}},
 // vow: 같은 길의 성국 건물이 부서지려 하면 time초 동안 체력 1로 무적. r 안의 적은 hush초 침묵과 이동 속도 -slow
 oathstone:{name:'거룩한 맹세의 비석',hp:450,gauge:true,vow:{time:3.5,every:18,r:90,hush:1.5,slow:.35}},
 // toll: rate: 1초마다 차는 에너지, gain: 같은 길의 회복이나 방해마다 차는 에너지(rest초에 한 번), shield: 최대 체력에 대한 방어막의 비율
 belfry:{name:'대성당의 종루',hp:490,gauge:true,toll:{rate:2,gain:3,rest:.5,shield:.04}},
 // quiet: 방해 상태인 적의 스킬을 every초에 한 번 막음. drain: 없애는 에너지의 비율, shield: r 안의 아군이 time초 동안 얻는 속성 피해 전용 보호막(최대 체력에 대한 비율)
 cloister:{name:'침묵의 회랑',hp:470,zone:200,gauge:true,quiet:{every:15,hush:2,drain:.5,r:110,shield:.12,time:6}},
 altar:{name:'공양 제단',hp:250,offer:true}, // offer: 매 턴 시작에 가장 가까운 아군 유닛 1명을 처치
 // knell: 에너지(t.charge)가 100이 되면 range 안의 적 유닛을 모두 stun초 기절시킴. rate: 1초마다(실제 시간) 차는 에너지, death: range 안에서 유닛(어느 진영이든, 해골 병사와 환영 제외)이 죽을 때마다 차는 에너지 (faith.js의 bellStep)
 bell:{name:'속죄의 종',hp:250,range:160,stun:1.5/PACE,knell:{rate:5,death:20,start:100}},
 // avenge: range 안의 지상 적 유닛이 우리 편을 공격할 때마다(빗나가도) 그 유닛이 받는 피해(평균). avengeSelf: 가시관 자신이 공격받았을 때의 피해. 스스로 공격하지 않음. 여러 채여도 한 번만 (faith.js의 avenge)
 thorncrown:{name:'응보의 가시관',hp:600,range:160,avenge:60,avengeSelf:18},
 // 눈물의 성모상: 2티어, 175G, 길마다 1채(최대 2채). 범위 r(실제, 가운데 +22) 안 아군 피해 25% 대신 받기(절반만 감소), need마다 범위 안 아군 heal 회복, 턴 시작 rest 회복
 madonna:{name:'눈물의 성모상',hp:550,limit:2,onePerLane:true,weep:{r:180,share:.25,cut:.5,need:300,heal:40,rest:100}},
 // 심판하는 천사상: 2티어, 200G. 같은 길 범위 r(실제, 가운데 +22) 안 보이는 적 min명 이상이면 wind초 뒤 dmg 피해 + push 밀어냄(달의 shove 공유)
 swordangel:{name:'심판하는 천사상',hp:500,smite:{r:200,min:5,every:10,wind:.7,dmg:110,push:80}},
 statue:{name:'수호상',hp:600,atk:60,cd:1.5,range:165,stun:1,wake:{reach:8,heal:100,leash:70}}, // heal: 굳어 있으면 턴이 시작될 때 회복하는 체력(평균, game.js의 stoneRest). stun: 맞은 적이 기절하는 시간(초). wake: 자기 자리(homeOf)에서 range 안에 적이 들어오면 깨어나 걸어가 싸우고, 없어지면 돌아와 굳음. reach: 때릴 수 있는 몸 사이 거리. leash: 범위 밖 기본 공격을 받았을 때 원래 자리에서 range+leash까지 추격 (실제 값)
 // laser: 한 적을 놓칠 때까지 계속 겨누는 광선. 맞힐 때마다 공격력이 up씩 늘어 max배까지(t.heat: 이어서 맞힌 횟수). shift: 겨누던 적이 없어진 뒤 멈추는 시간(초). cd와 shift는 실제 게임의 값
 crystal:{name:'갈등의 화성',hp:400,atk:18,cd:.5/PACE,range:170,orbit:true,laser:{up:.25,max:2,shift:1.5}},
 // nova: 자신을 중심으로 range 안의 적 유닛을 모두 공격. orbit: 변화의 천왕성이 공격 간격을 줄임. dup: 같은 적이 time초 안에 다른 금성에 또 맞으면 피해 rate배('별 헤는 밤' 완료 시 해제). star: '별 헤는 밤' 완료 시 공격력과 추가 체력
 icespire:{name:'사랑의 금성',hp:400,atk:18,cd:1.5,range:160,orbit:true,nova:true,chill:true,dup:{time:1.5,rate:.3},star:{atk:23,hp:100}},
 // shove: 에너지(t.charge)가 100이 되고 범위 안에 지상 적이 3명 이상 모이거나 near 안에 들어오면 d만큼 밀어냄(대형 유닛은 big배). rate: 초당 충전(마나 low 이하이면 fast), rest: 같은 적이 다시 밀리지 않는 시간(실제 초)
 moon:{name:'밀어당김의 달',hp:250,range:160,shove:{d:100,rate:5,fast:8,low:25,rest:4,near:100,crowd:3,big:.5,speed:250}},
 manawell:{name:'마나 샘',hp:76,mana:[3,5],limit:6}, // mana: 매 턴 시작에 얻는 진영의 마나(이 범위에서 무작위)
 // mimic: 이미 지은 우리 행성 하나(천왕성, 해왕성 제외)의 능력을 흉내 냄. 값은 능력의 배수
 mercury:{name:'소통의 수성',hp:300,limit:1,mimic:{icespire:1,moon:1,crystal:.75,jupiter:.4,saturn:.4}},
 // vault: 매 턴 중첩 1(외곽 1.5), 최대 max, 라운드가 바뀌어도 유지. 꺼내면 중첩² x rate('황금 연성' 완료 시 gold). '연금 보장' 완료 시 중첩당 shield(최대 shieldMax) 보호막
 workshop:{name:'연금술 공방',hp:250,limit:3,vault:{max:8,rate:1.5,gold:3,shield:25,shieldMax:200}},
 jupiter:{name:'행운의 목성',hp:300,guard:{r:1200,hp:125}}, // guard: 매 턴 시작에 r 안의 아군 건물과 설치물(자신 포함)의 보호막(t.shield)을 hp로 채움. 겹치지 않음
 saturn:{name:'시련의 토성',hp:300,doom:{dmg:20,up:20,rise:.5,fall:.5}}, // doom: 매 턴 시작에 적 본부에 운석을 떨어뜨림. 피해는 dmg+up*중첩(t.stock)이고, 피해를 입힐 때마다 중첩 1. rise: 하늘로 쏘아 올리는 시간(초), fall: 본부에 떨어지는 시간(초)
 // sun: 매 턴 시작에 내 본부(학회의 별탑)를 한 턴 동안 각성시킴(P.sun). 도중에 부서지거나 팔려도 그 턴 끝까지 유지. targets: 동시 타격 수, range: 추가 사거리, burn: 화상 부여
 uranus:{name:'변화의 천왕성',hp:300,sun:{targets:3,range:50,burn:true}},
 // tide: 매 턴 시작에 지상 적이 가장 많이 모인 길로 거대한 해일을 보냄(S.tides). dmg: 피해(저항 굴림), push: 밀어내는 거리, speed: 이동 속도, half: 파도 반폭(옆길 기준), depth: 진행 방향 판정 거리
 neptune:{name:'초월의 해왕성',hp:300,tide:{dmg:90,push:120,speed:520,half:48,depth:36}},
 // 표본 도감 연구실 (academy.js). r 안에서 죽은 적 유닛을 종류(병종)마다 세어 need(병종마다 다르게 하려면 needs)에 이르면 '약점 분석' 완료. 최대 max종류. 기록은 건물에 있어 부서지면 사라짐
 // 완료한 병종은 같은 길에서 받는 피해가 늘어남. 거점에서 길을 따라 zone 안이면 rate.post, 그보다 연구실 쪽 본부에 가까우면 rate.home, 적 본부에 가까우면 rate.far
 observatory:{name:'표본 도감 연구실',hp:340,onePerLane:true,study:{r:180,need:7,needs:{},max:3,zone:100,rate:{home:.22,post:.15,far:.075}}},
 // 공간 왜곡기 (academy.js). 에너지가 1초에 rate씩 차고, 가득 차면 r 안에서 체력이 가장 높은 적 유닛 most기를 겨눠 cast초 뒤 back만큼 뒤로 보냄. r의 leash배를 벗어나면 빗나감. stun: 도착한 뒤의 경직, rest: 공간 멀미
 warper:{name:'공간 왜곡기',hp:390,onePerLane:true,warp:{r:200,rate:8,cast:1.8,most:3,back:160,leash:1.3,stun:.4,rest:8}},
 icewall:{name:'빙벽',hp:390,wall:true,low:true,summon:true}, // 주문 '빙벽 조형'이 만드는 설치물. 살 수 없음. 수치는 SPELLS.iceform
 runewall:{name:'룬 장벽',hp:500,wall:true,low:true,pulse:{dmg:60,deep:32,hit:6,cast:15},regrow:50,tap:1}, // pulse: 에너지(t.charge, 처음에는 가득 참)가 100이면, 공격한 적을 가운데로 길을 가로지르는 띠(길 방향으로 앞뒤 deep) 안의 적 유닛 모두에게 dmg를 주고 0이 됨. hit: 그 뒤 적에게 공격받을 때마다, cast: 이 진영이 주문을 쓸 때마다 차는 에너지 (game.js의 runePulse). regrow: 이 진영이 주문을 쓸 때마다 회복하는 체력(평균). tap: 적 유닛의 공격에 맞을 때마다 이 진영이 얻는 마나
};
// 가운데 작은 공터와 무적 포탑(고대 감시탑, forest.js). 윗길 거점 점령 시 wait초(실제) 뒤 그 진영 편으로 작동. 지상 전용, 무적(어그로·주문 제외)
const MID_CLEARING={x:HALF,y:HALF,r:135};
const OUTPOST={x:1065,y:1065,r:24,range:295,sight:300,cd:1.6,wait:8,slowTime:2,tiers:[
 {targets:1,flat:9,pct:.03,slow:.15},   // 1라운드
 {targets:2,flat:15,pct:.045,slow:.22}, // 2라운드
 {targets:3,flat:24,pct:.075,slow:.30}  // 3라운드
]};
// 숲속 교역소 (forest.js): 좌상단 숲 중앙. 1라운드 1턴 시작 시 3칸 개점, 매 턴 시작마다 각 칸 50% 확률로 교체/재입고. 가운데 거점 점령 시 -30% 할인
const MARKET_AT={x:495,y:495,r:44,slots:3,discount:.3,swapRate:.5};
const MARKET_ITEMS={
 m_flare:{name:'정찰 신호탄',cost:50,spell:true,cat:'주문'},
 m_ward:{name:'작은 방어막 부적',cost:60,spell:true,cat:'주문'},
 m_gust:{name:'바람 주머니',cost:60,spell:true,cat:'주문'},
 m_cleanse:{name:'정화의 향로',cost:50,spell:true,cat:'주문'},
 m_duel:{name:'결투의 비약',cost:60,spell:true,cat:'주문'},
 m_drop:{name:'현장 용병 소집',cost:70,spell:true,cat:'주문'},
 m_drain:{name:'기력 교란탄',cost:60,spell:true,cat:'주문'},
 m_horn:{name:'행군 피리',cost:60,cat:'버프',time:20,speed:.1},
 m_bell:{name:'작은 활력 종',cost:60,cat:'버프',energy:18},
 m_scaffold:{name:'긴급 비계 보강',cost:50,cat:'건설',boost:.3,brace:6},
 m_repair:{name:'성벽 보수재',cost:70,cat:'회복',base:110,rate:.15},
 m_bond:{name:'단기 교역 어음',cost:60,cat:'경제',turns:3,payout:80},
 m_ink:{name:'비술 잉크',cost:50,cat:'주문'}
};
const MARKET_KINDS=Object.keys(MARKET_ITEMS);
const MARKET_SPELLS=MARKET_KINDS.filter(k=>MARKET_ITEMS[k].spell); // 1회용 주문 7종 (용의 알 본부 도착 시 무작위 1개 추가 지급)
// single: 범위 안에서 가장 가까운 아군 1명에게만 쓰는 주문
// 주문. cd는 다시 쓸 수 있을 때까지의 턴 수(학회의 주문은 cd 대신 mana: 쓸 때마다 드는 진영의 마나), r은 범위, ally는 아군 유닛에게 쓰는 주문
// 전술: 사지 않아도 처음부터 가지고 있고 재사용 대기가 없음. 가진 세력은 NATIONS의 tactics에 적음
// ahead: 근접 유닛이 멈추기 전에 더 나아가는 거리. chase: 범위 밖으로 이만큼까지는 자신들을 공격하는 적을 쫓아가 싸움. max: 한 진영이 동시에 둘 수 있는 곳의 수
const TACTICS={
 stand:{name:'위치 사수',short:'사수',r:100,ahead:40,chase:180,max:12,line:'#ffd27a',fill:'#ffd27a40'},
 advance:{name:'전진 명령',short:'전진',r:100,line:'#a8ffb0',fill:'#4fdc6a55'},
 // 턴마다 한 번. back: 명령한 곳에서 본부 쪽으로 물러나는 거리, home: 본부에서 이보다 가까이는 물러나지 않음, behind: 설치물이 있으면 모이는 곳의 가운데가 설치물에서 떨어진 거리, crit: 물러나는 동안 공격받을 때 늘어나는 치명타 확률
 retreat:{name:'후퇴 명령',short:'후퇴',r:100,back:250,home:200,behind:60,crit:.15,line:'#9fc4ff',fill:'#5f8fe055'},
 // toggle: 쓸 곳을 고르지 않고 누를 때마다 켜지고 꺼짐. 켜진 동안 unit을 count명 받음
 muster:{name:'총동원령',short:'총동원',toggle:true,unit:'royal',count:2}
};
// 학회 주문의 속성(el). 바로 앞에 쓴 주문과 속성이 같으면 과부하가 걸려 마나가 OVERLOAD.base만큼 더 듦. 이어 쓸 때마다 더 드는 비율이 2배가 되고 OVERLOAD.max까지 늘어남 (+50, 100, 200, 400%)
const ELEMENTS={fire:{name:'화염',col:'#ff9d5c'},ice:{name:'냉기',col:'#8fe3ff'},arcane:{name:'비전',col:'#c9b0ff'}},OVERLOAD={base:.5,max:4};
// uses: 한 라운드에 쓸 수 있는 횟수 (game.js의 spellLeft). 마나를 쓰는 학회의 주문에는 없음
const SPELLS={
 fire:{name:'화염구',mana:15,el:'fire',r:55,dmg:35,raze:56,vsChill:2,fall:2,sight:true, // fall: 떨어지는 데 걸리는 시간(초). 땅에 닿을 때 피해를 줌. raze: 건물과 본부에 주는 피해. vsChill: 빙결에 걸린 적에게 주는 피해 배수. sight: 떨어질 때까지 시야가 이어져야 함
line:'#ffd27a',fill:'#ff9d2e99'},
 rush:{name:'전력 질주',uses:4,r:100,ally:true,time:6,speed:2,line:'#a8ffb0',fill:'#4fdc6a66'}, // 효과 중 기절, 속박, 빙결 감속 무시(저지 불가)
 // 돌격 진형: time초(실제 값) 동안 기본 공격력이 근접 유닛은 +atk.near, 원거리 유닛은 +atk.far (game.js의 atkOf)
  charge:{name:'돌격 진형',uses:3,r:100,ally:true,time:6/PACE,atk:{near:[4,6,10],far:[6,9,15]},line:'#ffe45c',fill:'#ffe45c55'},
  taunt:{name:'도발',uses:5,r:60,ally:true,single:true,pull:150,time:4/PACE,guard:.75,line:'#ff6b6b',fill:'#ff4b4b44'},
  firearrow:{name:'불화살 장전',uses:3,r:100,ally:true,time:8/PACE,line:'#ff9d2e',fill:'#ff7a2e44'},
  // 걷는 요새: 완성된 우리 쇠뇌탑/대포 1채가 일어서서(shake+rise=1.5초, 실제 값) 부서질 때까지 적 본부로 돌격. 시간은 PACE 미적용
  fortress:{name:'걷는 요새',uses:1,r:60,kinds:['tower','cannon'],shake:.5,rise:1,speed:.5,fall:1,pit:5,lift:1.25,line:'#f2c14e',fill:'#ffe08a44'},
  // 초토화 작전: 완성된 우리 건물 1채(설치물·본부·걷는 요새 제외)를 delay초(실제) 뒤 폭파. blast 안 적 유닛에게 남은 체력만큼(최대 cap) 주문 피해
  demolish:{name:'초토화 작전',uses:1,r:60,blast:150,delay:2,cap:450,line:'#ff7a45',fill:'#ff572244'},
  // 휴전 선언: 가장 가까운 길 하나에 time초(실제) 동안 휴전. 공격·스킬 금지, 피해 0, 적은 지나치지 않고 대기
  truce:{name:'휴전 선언',uses:1,time:6/PACE,line:'#eef5ff',fill:'#dbeafe55'},
  // 왕위 계승: 아군 유닛 1명에게 표식. 쓰러지면 같은 길 pass 안 가장 가까운 아군 1명에게 최대 체력(현재 체력도 증가)과 공격력(일시 효과 제외) 승계
  heir:{name:'왕위 계승',uses:1,r:60,ally:true,single:true,pass:150,line:'#ffd54f',fill:'#ffe08a44'},
  // 청야전술: 윗길·가운데 길(아랫길 제외) 우리 본부~한가운데가 time초(실제 30초) 동안 황무지. 회복·방어막·에너지 절반(cut), every초(실제)마다 공격력 -step(최대 -cap)
  wasteland:{name:'청야전술',uses:2,time:30/PACE,every:5/PACE,step:.05,cap:.15,cut:.5,line:'#c4a46a',fill:'#8a6d3b55'},
  // 개종: 완성된 적 이득 건물 1채에 pray초(실제) 동안 기도해 영구히 아군 것으로 전환. breakR 안 적 유닛 breakT초(실제) 정지 시 끊김
  convert:{name:'개종',uses:3,r:60,pray:8,breakR:60,breakT:2,rate:.1,sight:100,line:'#ffd54f',fill:'#ffe08a44'},
  // 축복 : 눈에는 눈: 범위 안 아군 유닛 모두에게 time초(실제) 동안 반사. 명중 굴림 공격의 절반만 받고 절반을 돌려줌(공격 1회당 최대 cap)
  talion:{name:'축복 : 눈에는 눈',uses:2,r:120,ally:true,bless:true,time:6/PACE,cap:150,line:'#e6f4ff',fill:'#b8dcff44'},
  // 축복 : 영원의 뜰: delay초(실제) 뒤 범위 r에 hold초(실제) 동안 체력 1 하한 뜰 생성. foes: 적도 적용 여부
  deathless:{name:'축복 : 영원의 뜰',uses:2,r:130,bless:true,delay:10,hold:6,foes:true,line:'#d4ffe0',fill:'#b8ffd033'},
  // 걸린 유닛은 alone 안에 다른 아군 유닛이 없는 동안 받는 피해 x guard, 준 피해의 drain만큼 회복. 죽을 때까지 유지
 // 근접 유닛 1명이 기본 공격 간격(cd)의 pace배마다 한 번씩 모두 hits번, reach(몸 가장자리 사이 거리) 안의 적 유닛 모두에게 공격력의 rate배(치명타 확률 +crit). 그동안 기본 공격은 하지 않고 이동 속도 x speed, 공격받을 때 빗나갈 확률 +dodge (battle.js의 whirlStep, game.js의 swing)
 whirl:{name:'휠윈드',uses:5,r:60,ally:true,single:true,hits:8,pace:.5,rate:.5,crit:.1,dodge:.3,reach:60,speed:1.5,line:'#ffd27a',fill:'#e8ecf255'},
 // 아래의 /PACE가 붙은 시간은 실제 게임의 값
 // 포획 그물: 본부에서 날아가 고른 적을 따라가고, 닿으면 그 적과 blast 안의 다른 적 유닛을 모두 time초 동안 속박(u.root). 공중 유닛은 그동안 땅에 떨어짐(u.net). seek: 이 주문에 묶인 적은 이 거리(중심 사이) 안의 아군 유닛이 가장 먼저 노리고, 다가가는 동안 이동 속도 x hunt. chase: 투망꾼의 그물에 묶인 적을 쫓는 거리(사거리 밖). fall: 쏘는 데 걸리는 시간, speed: 1초에 날아가는 거리 (game.js의 netTime)
 net:{name:'포획 그물',uses:3,r:60,foe:'unit',blast:55,chase:40,seek:155,hunt:1.35,fall:.5,speed:900,time:5/PACE,line:'#e8d3a2',fill:'#b0905855'},
 // 기름 웅덩이: time초 동안 남는 영역(S.hells의 oil). 안에 있는 지상의 적 유닛은 이동 속도 x slow, 받는 불 피해 x burn. trip: 실제 every초마다 움직이는 적 지상 유닛이 rate 확률로 넘어져 stun초 기절(웅덩이당 1인 최대 1번, PACE 미적용)
 oil:{name:'기름 웅덩이',uses:3,r:100,time:8/PACE,slow:.5,burn:1.25,trip:{every:1,rate:.15,stun:1},line:'#c9a86a',fill:'#2a221888'},
 // 성국의 축복(bless)과 저주(curse). delay: 쓴 뒤 효과가 나타날 때까지의 시간(초). graves: 범위 안에 있어야 하는 무덤 수
 heal:{name:'축복 : 치유',uses:4,r:100,bless:true,ally:true,time:5,hp:40,main:{r:60,hp:140},line:'#8df09a',fill:'#8df09a44'}, // 바로 시작해 time초에 걸쳐 회복. main.r 안의 가장 가까운 1명은 모두 main.hp(u.recover), 범위 안의 나머지는 모두 hp(u.regen)
 ascend:{name:'축복 : 성불',uses:4,r:100,bless:true,faith:2,dmg:50,base:25,line:'#fff3b0',fill:'#fff3b055'}, // faith, base: 무덤 하나, 언데드 유닛 하나마다 얻는 신앙심과 본부가 회복하는 체력(평균). dmg: 언데드 유닛(어느 진영이든)이 받는 피해
 sanctum:{name:'축복 : 성역',uses:2,r:100,bless:true,delay:5,graves:8,hp:5,line:'#ffe08a',fill:'#ffe08a44'},
 // UNITS의 race(언데드, 악마, 천사)가 있는 적 유닛만 맞음. stun: 기절 시간(초)
 banish:{name:'축복 : 퇴치',uses:5,r:100,bless:true,dmg:110,rate:.3,stun:3,line:'#fff8d0',fill:'#ffe9a077'},
 // 범위 안의 적 스킬 영역과 주문 영역을 없애고, time초 동안 상대가 주문을 쓸 수 없는 영역(S.nulls)을 남김
 // 범위 안의 적 유닛의 방어막도 없앰. magic: 영역이 남아 있는 동안 그 안에 있는 적 마법생물(UNITS의 magic)이 받는 피해의 배수
 nullify:{name:'무효화',uses:2,r:160,time:10/PACE,magic:1.25,line:'#e4ecff',fill:'#8fa3c855'},
 // cap: 한 번에 되살리는 가장 많은 수 (가운데에서 가까운 무덤부터)
 raise:{name:'저주 : 되살리기',uses:3,curse:true,r:50,delay:13/PACE,graves:1,cap:6,toll:100,line:'#b48cff',fill:'#7a4fc066'},
 // foe: 범위 안에서 가장 가까운, 보이는 적 1명(unit) 또는 건물 1개(building)에게만 씀. any는 유닛, 건물, 설치물 중 하나. toll: 쓸 때 소모되는 내 본부의 체력
 wither:{name:'저주 : 노쇠',uses:4,curse:true,r:60,foe:'unit',toll:100,time:14,weak:.5,fragile:1.4,line:'#c58bff',fill:'#6a3f9066'}, // weak: 이동 속도와 공격력 배수, fragile: 받는 피해 배수
 rot:{name:'저주 : 부패',uses:3,curse:true,r:60,foe:'building',toll:100,time:6,weak:1.4,line:'#a8c04a',fill:'#6f803066'}, // weak: 받는 피해 배수
 // 역병: time초 동안 every초마다 dmg(이동할 수 없는 동안에는 x held). 걸린 채 죽으면 반경 blast 안에 boom의 폭발 피해를 주고, jump 안의 다른 적 spread명에게 옮음(hops번까지). 폭발로 역병 걸린 적이 쓰러지면 연쇄 폭발 (faith.js의 plagueSpread)
 plague:{name:'저주 : 역병',uses:3,curse:true,r:60,foe:'unit',toll:100,time:8/PACE,every:1/PACE,dmg:8,held:1.5,boom:35,blast:70,hops:3,spread:2,jump:70,line:'#b5d86a',fill:'#5a7a2a33'},
 sacrifice:{name:'저주 : 희생',uses:8,curse:true,r:60,ally:true,single:true,faith:[10,20,30],line:'#ff6b6b',fill:'#a0202055'}, // 체력이 가득 찬 아군만. faith: 제물의 티어(1, 2, 3)마다 얻는 신앙심. 티어가 없는 유닛(해골 병사)은 1티어로 침
 // 영혼 수확: delay초 뒤 time초 동안 남는 영역(S.hells의 reap). 안에서 유닛이 쓰러지면 본부 체력을 base만큼(해골 병사는 절반) 회복. 한 번에 cap까지
 reap:{name:'저주 : 영혼 수확',uses:3,curse:true,r:110,delay:5/PACE,time:8,base:25,cap:500,toll:100,line:'#e05a7a',fill:'#6a183055'},
 fuse:{name:'저주 : 융합',uses:2,curse:true,r:120,delay:30,cap:15,toll:100,line:'#c9d6a0',fill:'#5c6a3055'}, // cap: 한 번에 쓰는 무덤의 최대 수
 // beast: 저주를 버틴 유닛이 변하는 중립 괴물. roam: 나타난 자리에서 벗어나지 않는 거리, decay: every초마다 깎이는 최대 체력의 비율
 defile:{name:'저주 : 부정한 흉물',uses:2,curse:true,r:60,ally:true,single:true,time:10,toll:100,beast:{hp:1500,atk:60,cd:1.5,range:10,r:20,roam:150,every:1,decay:.025},line:'#b0e04a',fill:'#4a6a1a55'},
 dream:{name:'계시몽',uses:4,r:90,time:TURN,line:'#9fd0ff',fill:'#5f7fd866'}, // time: 잠드는 시간(초)
 // 침묵: time초 동안 적 유닛 1명이 스킬을 쓰지 못하고 고유한 특성도 사라짐 (u.hush, game.js의 traitOf)
 hush:{name:'침묵',uses:5,r:60,foe:'unit',time:8,line:'#cfd8ea',fill:'#5a678866'},
 // 심판: 맹세(vow)를 진행하거나 완료한 동안에만 사고 쓸 수 있음. 길 방향으로 앞뒤 r, 길을 가로질러 양옆 wide인 십자가(팔 너비의 절반 half) 안의 적 유닛에게 지금 신앙심만큼 피해. recharge: 한 번 쓴 뒤 신앙심을 이만큼 더 얻으면 다시 쓸 수 있음(라운드가 바뀌어도 회복되지 않음)
 judgment:{name:'심판',uses:1,recharge:'miracle',vow:'absolute',r:110,half:26,wide:70,line:'#fff3b0',fill:'#ffe08a66'},
 purge:{name:'축복 : 정화',bless:true,uses:3,r:100,time:6,hp:10,line:'#fff3b0',fill:'#fff3b055'}, // time: 적의 에너지가 막히는 시간(초), hp: 방해 효과가 풀린 아군이 회복하는 체력
 shield:{name:'방패 들기',uses:3,r:100,ally:true,amount:45,line:'#bfeaff',fill:'#7cc4f066'}, // 왕국의 주문. amount: 방어막의 양. 겹치지 않고 이만큼까지 다시 채움
 // 화염 장벽: lit초 동안 시야가 이어진 길 위에만 씀. delay초 뒤 길을 가로지르는 half(길 방향) x wide(너비, 둘 다 절반) 범위에서 time초 동안 every초마다 dmg. r: 누른 곳에서 길까지의 최대 거리
 firewall:{name:'화염 장벽',mana:20,el:'fire',r:60,lit:3,delay:5,time:6,every:.5,dmg:12,half:30,wide:48,line:'#ffb03a',fill:'#ff5a1e55'},
 // 점화: 아군 1명이 time초 동안, 공격한 적에게 화상(BURN)을 입힘
 ignite:{name:'점화',mana:6,el:'fire',r:80,ally:true,most:2,time:6,line:'#ffb03a',fill:'#ff7a2e55'},
 // 눈보라: time초 동안 남는 영역(S.hells의 ice). every초마다 적 유닛과 구조물에게 dmg와 빙결
 // master: '냉기 통달'을 완료하면 바뀌는 이름, 티어, 설명. root: 쓰는 순간 범위 안의 적 유닛이 속박되는 시간(초. 움직이지 못하지만 공격은 함), time: 순간 결빙의 시간(초)
 blizzard:{name:'눈보라',mana:12,el:'ice',r:85,time:10/PACE,every:1/PACE,dmg:3,master:{name:'숙련된 눈보라',tier:2,root:3},line:'#dff9ff',fill:'#8fe3ff66'},
 chain:{name:'연쇄 번개',mana:25,el:'arcane',r:80,dmg:40,grow:15,max:100,jump:90,line:'#a6ccff',fill:'#5560ff33'}, // r 안의 첫 적에게서 jump 안의 다음 적으로, 닿는 적이 없을 때까지 번짐(수 제한 없음). dmg: 첫 적의 피해, grow: 번질 때마다 늘어나는 피해, max: 가장 큰 피해
 freeze:{name:'순간 결빙',mana:5,el:'ice',r:60,foe:'unit',time:6,master:{name:'숙련된 순간 결빙',tier:2,time:10},line:'#dff9ff',fill:'#8fe3ff66'}, // time: 빙결과 기절 시간(초)
 bolt:{name:'마나탄',mana:7,el:'arcane',r:60,foe:'any',blast:40,dmg:8,heatMax:4,siphon:{time:1.5,mana:5},fall:1,line:'#d9c8ff',fill:'#b48cff55'}, // 고른 대상을 따라가 fall초 뒤 맞음. blast: 대상에게서 이 거리 안의 다른 적 유닛도 모두 같은 피해를 받음. heatMax: 피해가 2배로 커지는 과부하 횟수의 상한. siphon: 맞은 적 유닛이 time초 안에 죽으면 마나 회복 (battle.js의 siphonMana)
 push:{name:'공간 이동',mana:20,el:'arcane',r:80,ally:true,delay:3,line:'#d9c8ff',fill:'#b48cff66'}, // 고른 아군 유닛이 delay초 뒤 다른 길의 같은 비율 위치로 옮겨 감
 haste:{name:'시간 가속',mana:12,el:'arcane',r:80,ally:true,most:4,towerMost:1,time:5,rate:1.6,line:'#d9c8ff',fill:'#8f7bff55'}, // 범위 안의 가까운 아군 most명과 건물 towerMost개까지의 속도(이동, 공격, 에너지 충전, 고리 회전)에 rate를 곱함
 // 자식을 삼키는 토성: 누른 곳에서 r 안의 완성된 우리 행성 하나를 토성이 삼켜 중첩 +stack(달은 moon). hp: 남은 체력이 이 비율보다 많아야 함. turnly: 한 턴에 한 번 (game.js의 swallowPick)
 // 건물 하나에만 쓰는 시간 격리(o.iso, academy.js). time은 PACE를 적용하지 않는 게임 시간
 bookmark:{name:'봉인의 책갈피',mana:30,el:'arcane',r:60,foe:'building',time:7.5,line:'#e0664f',fill:'#8a5fd055'},
 cronus:{name:'자식을 삼키는 토성',mana:10,el:'arcane',r:60,own:true,turnly:true,stack:2,moon:1,hp:.5,line:'#ffd98a',fill:'#c09a5855'},
 portal:{name:'차원문',mana:5,el:'arcane',r:60,line:'#d9c8ff',fill:'#7a5fd077'}, // 다음 턴에 그 길의 유닛이, 그 길에서 가장 멀리 나아간 아군이 있는 곳에서 출격. r: 고른 곳에서 길까지의 최대 거리
 modgate:{name:'마개조된 차원문',r:60,line:'#ffb3f0',fill:'#c04fb077'}, // '비살상 협약'이 주는 1회용 주문. 살 수 없음. 차원문처럼 쓰고, 나온 유닛에게 방어막과 이동 속도 (S.p[side].modgate, PEACE)
 decoy:{name:'허상 부대',mana:10,el:'arcane',r:60,count:4,hp:40,time:25/PACE,line:'#d9c8ff',fill:'#b48cff55'}, // 고른 길의 본부 앞에서 공격하지 않는 환영 count명이 나와 time초 동안 전진 (skill.js의 sendDecoys)
 // 천체 관측 (orb.js): 은신한 구체가 고른 곳까지 길을 따라가 머물며 r 안을 밝힘. 파괴되면 그 자리를 hold초(실제 값) 동안 더 밝힘
 stargaze:{name:'천체 관측',mana:8,el:'arcane',r:250,hold:3,line:'#9fc4ff',fill:'#5f8fe844'},
 // 투명화: r 안의 가까운 아군부터 most명까지 time초 동안 은신(hunt.js). 은신한 채 하는 첫 공격은 대상과 관계없이 반드시 치명타(u.vanish)
 vanish:{name:'투명화',mana:15,el:'arcane',r:100,ally:true,most:3,time:8/PACE,line:'#d9c8ff',fill:'#8f7bff44'},
 surge:{name:'마력 폭주',count:4,r:0,line:'#9fb8ff',fill:'#5a6cff55'}, // 초월의 해왕성이 만드는 1회용 주문. 살 수 없음. 다음에 쓰는 주문 count종의 마나가 0 (S.p[side].free)
 forge:{name:'골렘 창조',mana:15,el:'arcane',r:130,ally:true,unit:'giantgolem',line:'#ffd27a',fill:'#c99b7866'}, // 범위 안의 아군 골렘을 모두 소모해 unit 하나로 합침
 meteor:{name:'유성 낙하',mana:65,el:'fire',r:110,dmg:200,fall:2,sparesBase:true,line:'#ff9d2e',fill:'#ff5a1e77'},
 // 학회 3티어 궁극기 (ult:true, uses:1, 마나 min(100, manaMax), 과부하·훔치기 제외)
 mirrorworld:{name:'거울 세계',ult:true,uses:1,mana:100,el:'arcane',r:60,hpRate:.3,max:20,time:10/PACE,line:'#d9c8ff',fill:'#b48cff55'},
 midas:{name:'현자의 돌',ult:true,uses:1,mana:100,el:'arcane',r:60,foe:'unit',cap:400,time:6/PACE,line:'#ffd54f',fill:'#ffe08a55'},
 // 절대영도: 적 유닛을 time초 기절, time+more초 빙결. 적 건물은 numb초 정지. 마차와 비늘갉이는 기절 대신 이동 속도가 slow배인 빙결만 (academy.js)
 abszero:{name:'절대영도',mana:60,el:'ice',r:130,time:3,more:2,numb:4,slow:.6,line:'#e8fbff',fill:'#8fe3ff66'},
 // 시간 격리: 범위 안의 모든 유닛과 건물이 time초 무적이고 멈춤. 풀린 뒤 rest초 동안 다시 격리되지 않음
 // delay초 뒤 그 자리에 엘퀴네스가 나옴. upkeep: 있는 동안 every초마다 mana를 쓰고, 마나가 low 이하가 되면 돌아감. r은 빙결 오라의 범위
 elquines:{name:'수호 엘퀴네스',mana:60,el:'ice',r:140,reach:60,sight:true,delay:5,unit:'elquine',upkeep:{every:1,mana:2,low:25},line:'#dff6ff',fill:'#5fc4ff33'},
 isolate:{name:'시간 격리',mana:55,el:'arcane',r:100,time:8,rest:6,line:'#d9c8ff',fill:'#7a5fd055'},
 // 샐러맨더 소환: omen초 동안 every초마다 적 유닛에게 dmg, 끝나면 그 자리에 unit
 salamander:{name:'샐러맨더 소환',mana:55,el:'fire',r:90,reach:60,sight:true,omen:2,every:.5,dmg:10,unit:'salam',line:'#ffb03a',fill:'#ff5a1e55'},
 // 차원 단층 개방: omen초 뒤 time초 동안 포탈이 열려, 닿은 적 유닛을 다른 길(to. 아랫길은 윗길과 가운데 길 중 무작위)의 출발 지점으로 보냄. stun: 도착한 뒤의 경직
 fault:{name:'차원 단층 개방',mana:60,el:'arcane',r:115,reach:60,omen:6,time:2,stun:.4,to:[[1],[0],[0,1]],line:'#b48cff',fill:'#5a35c055'},
 // 빙벽 조형: melt초 동안 남는 설치물. 둘레 r 안의 적은 빙결에 걸리고 이동과 공격 속도가 slow배
 iceform:{name:'빙벽 조형',mana:35,el:'ice',r:85,reach:60,sight:true,melt:15,slow:.7,line:'#dff9ff',fill:'#8fe3ff44'},
 // 결정화: 체력 비율이 가장 낮은 아군 1명을 time초 동안 얼음에 가두고 방어막 shield를 줌. 풀릴 때 남은 방어막의 heal배만큼 회복
 encase:{name:'결정화',mana:25,el:'ice',r:80,ally:true,time:3.5,shield:340,heal:.2,line:'#dff9ff',fill:'#8fe3ff66'},
 singularity:{name:'특이점',ult:true,uses:1,mana:100,el:'arcane',r:150,dmg:180,pull:60,sight:true,time:5/PACE,line:'#b48cff',fill:'#4a2c8a55'},
 // 숲속 교역소 1회용 주문 (market: true. 시간은 모두 실제 초이며 5종류 제한과 세력 퀘스트에 세지 않음)
 m_flare:{name:'정찰 신호탄',market:true,r:260,time:15,line:'#ffe08a',fill:'#ffe08a44'},
 m_ward:{name:'작은 방어막 부적',market:true,ally:true,r:80,most:3,shield:25,time:6,line:'#bfeaff',fill:'#7cc4f055'},
 m_gust:{name:'바람 주머니',market:true,r:75,shove:55,line:'#c9f3ff',fill:'#8fe3ff44'},
 m_cleanse:{name:'정화의 향로',market:true,ally:true,r:130,line:'#fff3b0',fill:'#fff3b044'},
 m_duel:{name:'결투의 비약',market:true,ally:true,single:true,r:60,hits:3,line:'#ffb03a',fill:'#ffb03a55'},
 m_drop:{name:'현장 용병 소집',market:true,r:60,needSight:true,fall:1.5,unit:'fang',line:'#ffe08a',fill:'#ff9d2e55'},
 m_drain:{name:'기력 교란탄',market:true,r:80,most:3,drain:25,line:'#d9b8ff',fill:'#9f7be055'},
};
// 장인 아이템 (craft.js): 대기 칸에서 끌어다 배치한 유닛에게 줌. 유닛마다 ITEM_MAX개까지이고, 같은 종류(set)는 하나만 듦
// drain: 기본 공격의 생명력 흡수, hp: 최대 체력, energy: 에너지 획득량, haste: 공격 속도. 단계마다 효과 전체를 적음(아래 단계와 더하지 않음)
// lv: 단계, set: 종류(1단계의 이름), up: 같은 것 2개를 합치면 되는 것, smith: 만들려면 배치한 명장이 있어야 함, sell: 대기 칸에서 팔 때의 골드. 대장간과 명장은 1단계만 만듦
// 3단계의 효과. 거리는 중심 사이이고 PACE로 바뀌지 않음. 기본 공격에 붙는 것(splash, melt)은 겨눈 적을 맞혔을 때만 (game.js의 strike)
// splash: 맞은 적에게서 r 안의 다른 적 유닛도 그 공격 피해의 rate배를 받고, 그 피해에도 생명력 흡수가 적용됨. lowDrain: 체력이 최대의 at 이하이면 생명력 흡수에 add를 더함. aura: 둘레의 적 유닛이 계속 화상에 걸리는 거리
// guts: 출격마다 한 번, 쓰러지는 대신 최대 체력의 이 비율로 버팀. scald: 이 유닛을 공격한 적 유닛이 화상에 걸림. skillCut: 적의 스킬로 받는 피해 감소
// refund: 스킬을 쓴 뒤 돌려받는 에너지(획득량 증가는 적용되지 않음). pop: 스킬을 쓰면 이 거리 안의 화상에 걸린 적이 모두 터짐(피해와 범위는 '화염 숙련'의 EMBER)
// melt: 대상의 지금 체력의 이 비율만큼 추가 피해, 맞은 대상은 화상
const ITEM_MAX=2;
const ITEMS={
 // 학회의 공중부양 빗자루. COST에 가격이 있는 아이템은 상점에서 사고팔며, 대장간에서는 나오지 않음. air: 준 유닛이 공중 유닛이 됨. users: 줄 수 있는 유닛 (한 유닛에 하나만)
 skybroom:{name:'공중부양 빗자루',air:true,users:['adept','froster','pyro','mirror','manathief','timestudent']},
 // 왕국의 매 홰. tower: 유닛이 아니라 공격 건물에 닮 (건물마다 하나, perch.js)
 perch:{name:'매 홰',tower:true},
 itemsword:{name:'장인의 검',lv:1,set:'itemsword',up:'itemsword2',sell:10,drain:.15},
 itemshield:{name:'장인의 방패',lv:1,set:'itemshield',up:'itemshield2',sell:10,hp:.3},
 itemstaff:{name:'장인의 지팡이',lv:1,set:'itemstaff',up:'itemstaff2',sell:10,energy:.3},
 itembow:{name:'장인의 활',lv:1,set:'itembow',up:'itembow2',sell:10,haste:.35},
 itemsword2:{name:'장인의 검 2단계',lv:2,set:'itemsword',up:'itemsword3',sell:20,drain:.2},
 itemshield2:{name:'장인의 방패 2단계',lv:2,set:'itemshield',up:'itemshield3',sell:20,hp:.4},
 itemstaff2:{name:'장인의 지팡이 2단계',lv:2,set:'itemstaff',up:'itemstaff3',sell:20,energy:.4},
 itembow2:{name:'장인의 활 2단계',lv:2,set:'itembow',up:'itembow3',sell:20,haste:.5},
 itemsword3:{name:'흑요석 검',lv:3,set:'itemsword',smith:true,sell:40,drain:.2,splash:{r:50,rate:.2},lowDrain:{at:.2,add:.2},aura:60},
 itemshield3:{name:'불씨 방패',lv:3,set:'itemshield',smith:true,sell:40,hp:.4,guts:.05,scald:true,skillCut:.2},
 itemstaff3:{name:'잿더미 지팡이',lv:3,set:'itemstaff',smith:true,sell:40,energy:.4,refund:20,pop:130},
 itembow3:{name:'쇳물 융해자',lv:3,set:'itembow',smith:true,sell:40,haste:.5,melt:.15}
};
// 외곽 효과: 본부 중심에서 r보다 먼 매 턴 이득 건물(보급고, 공병대 기지, 대장간, 기도실, 목자의 탑, 마나 샘, 연금술 공방, 목성, 토성, 천왕성, 해왕성)은 매 턴 효과가 k배 (board.js의 remote, yieldOf). r은 본부의 사거리(200, PACE 적용 뒤 239)보다 멀어 본부가 지켜 주지 못함
const OUTSKIRT={r:300,k:1.5},earner=k=>{const b=BUILDINGS[k];return!!b&&!!(b.income||b.interest||b.bank||b.vault||b.mana||b.faith||b.baseHp||b.work||b.flock||b.gate||b.ossuary||b.guard||b.doom||b.sun||b.tide)};
const CONVERT_KEEP=new Set(['supply','royalbank','engineer','prayer','shepherd','saturn','neptune']);
const isConvertible=t=>!!t&&t.lane!==null&&!t.build&&!BUILDINGS[t.kind]?.wall&&!BUILDINGS[t.kind]?.outpost&&(earner(mimicKind(t))||!!BUILDINGS[t.kind]?.customs);
const convertGold=t=>Math.round((COST[t.kind]||0)*SPELLS.convert.rate);
const ROAD_W=43; // 옆길 너비의 절반 (그리기용. 유닛의 배치 범위, 설치물의 너비, 덤불의 자리도 이것에 맞춰 둠)
// 가운데 길은 옆길보다 넓음. laneK: 길 너비에 비례하는 것에 곱하는 값, laneMore: 길 옆에 서는 것이 길 가운데에서 더 떨어지는 거리
const MID_K=1.75,laneK=l=>l===1?MID_K:1,laneMore=l=>ROAD_W*(laneK(l)-1);
// 가운데 길 옆의 건물은 길에서 더 떨어져 서므로, 사거리와 시야, 유닛이 드나들거나 수리하거나 노리는 거리도 그만큼 늘어남(PACE와 관계없는 실제 값). 설치물(dir)과 본부는 제외
// 건물의 사거리는 BUILDINGS의 range를 바로 쓰지 말고 rangeOf로 구할 것.
const MID_REACH=22,reachMore=t=>t&&t.lane===1&&!t.dir&&!t.base?MID_REACH:0,mimicKind=b=>b&&b.kind=='mercury'&&b.as||b?.kind;
const sunOf=side=>{const k=S.p[side]?.sun;if(!k)return null;const s=BUILDINGS.uranus.sun;return{targets:Math.round(s.targets*k),range:Math.round(s.range*k),burn:s.burn}};
const rangeOf=b=>{if(b.base){const sun=sunOf(b.side),r=BASE_GUN.range+(sun?sun.range:0);return S.p[b.side].eye>0?Math.max(r,TROVE.cards.dEye.r):r}const st=BUILDINGS[mimicKind(b)];return st.zone?st.zone+reachMore(b):st.study?st.study.r+reachMore(b):st.warp?st.warp.r+reachMore(b):st.rocket?st.rocket.zone+reachMore(b):st.bomb?.r||st.mortar?st.mortar.max+reachMore(b):st.weep?st.weep.r+reachMore(b):st.smite?st.smite.r+reachMore(b):st.mendAura?.r||st.lead?.r||st.gate?st.gate.r+reachMore(b):st.ossuary?st.ossuary.r+reachMore(b):st.shrine?st.shrine.r+reachMore(b):(st.range?st.range+reachMore(b):0)};
const flagSpot=q=>{const k=44+laneMore(q.lane)/2;return{x:q.x-k,y:q.y-k}}; // 길목 거점의 깃발이 서는 곳. 넓은 가운데 길을 가리지 않게 더 떨어짐
const WALL_W=46,WALL_T=8; // 설치물 너비와 두께의 절반. 너비는 laneK를 곱하고, 두께는 wallT로 구할 것
const wallT=t=>BUILDINGS[t.kind].thick||WALL_T;
const ENERGY={max:100,regen:2.5}; // 유닛의 에너지: 최대치, 1초마다 저절로 차는 양. 스킬이 있는 모든 유닛에 똑같이 적용
// 피해 굴림 (game.js의 rollHit, rollSave, dice). 적힌 피해는 평균값이고, 굴림마다 평균이 그대로 유지되도록 확률을 맞춰 둠. 하나를 바꾸면 나머지도 맞출 것
// 1) 공격은 명중 굴림: miss 확률로 빗나감(0배), 강타(hard배), 치명타(crit배, 확률은 CRIT). 유닛은 -10%+20%x.5=0, 건물과 본부는 -10%+10%x.5+5%=0
// 2) 주문, 스킬, 폭발, 불은 저항 굴림: 저항(low배)과 약점(high배)이 save의 확률로 하나씩
// 3) 그 뒤 피해 굴림: 6면 주사위 2개의 합 / 7 (0.29~1.71배, 평균 1)
const ROLL={miss:.1,hard:1.5,hardUnit:.2,hardTower:.1,crit:2,save:.25,low:.5,high:1.5};
// 밀집 (game.js의 crowdStep). r(중심 사이 거리) 안에 전투 중인 같은 종류(근접 또는 원거리)의 아군이 자신을 포함해 free명을 넘으면, 1명마다 빗나갈 확률이 far(원거리)나 near(근접)만큼 늘어남. most: ROLL.miss를 더한 최대치
// 아군 유닛이 적 유닛(r 안에 있거나, r 안의 아군 유닛을 공격하는 적)보다 많으면, 많은 수마다 적 유닛의 치명타로 받는 피해가 crit만큼 늘어남. critMost: 늘어나는 피해의 최대치
const CROWD={r:150,free:3,far:.05,near:.03,most:.45,crit:.12,critMost:1.2};
const AGGRO=120,CRIT=.05;
const CHILL={time:3,move:.7,slow:.8}; // 빙결: 지속 시간(초), 이동 속도 배수, 공격 속도 배수. 구조물에도 걸리지만 느려지지는 않음
// 화상: 작열의 마녀의 공격, 화염 주문, 점화를 받은 유닛의 공격에 맞으면 걸림. time초 동안 1초마다 dmg(구조물과 본부에는 raze), 빙결에 걸린 적에게는 vsChill배. heal: 걸린 동안 받는 회복량 배수. 겹치지 않고 시간만 다시 셈
const BURN={time:3,dmg:5,raze:10,vsChill:2,heal:.5};
const EMBER={dmg:10,r:60}; // '화염 숙련'의 보상: 화상이 끝날 때의 폭발 피해와 범위
const FROST={mana:.8,rate:.1,stun:1}; // '냉기 통달'의 보상: 냉기 주문의 마나 배수, 적 유닛을 빙결시킬 때 기절시킬 확률과 시간(초)
const ARCANA={decoy:6,twin:.5,burst:{dmg:22,r:65}}; // '비전 연마'의 보상: 허상 부대의 환영 수, 거울 환술사가 환영을 1기 대신 2기 만들 확률, 파괴된 환영의 비전 폭발 피해와 반경
const HIT_SLOW={time:.3,move:.5,every:1}; // 공격받은 유닛이 잠깐 느려지는 시간(실제 초)과 이동 속도 배수. 여럿에게 맞아도 every초(실제)에 한 번만
const MANA_FLOW={below:50,mana:10}; // '마나 순환'의 보상: 턴이 시작될 때 마나가 below 이하이면 더 얻는 마나
const CRIT_BOOST=1.25; // '주문 극대화'의 보상: 치명타 피해에 곱하는 값
const GAP_MAX=Math.round(8+(120-8)*PACE); // 본부와 드래곤을 공격할 수 있는 최대 거리. 반격받지 않는 곳에서 때리지 못하게 함
const TURN_GOLD=[30,45,60],RUSH_PRICE=120; // 라운드별 매 턴 시작에 양쪽이 받는 기본 골드(1R 30, 2R 45, 3R 60), 라운드 중 유닛, 구조물, 주문의 가격(원래 가격의 %)
const turnGold=()=>TURN_GOLD[Math.min(TURN_GOLD.length-1,Math.max(0,S.round-1))];
// 라운드 중에 놓은 건물과 설치물의 건설 (모두 PACE와 관계없는 실제 값). time: 공격받지 않을 때 걸리는 시간(초), start: 처음 체력의 비율, calm: 공격받은 뒤 다시 체력이 오르기까지의 시간(초)
const BUILD={near:300,time:30,start:.1,calm:3};
// 라운드가 끝났을 때의 건물 (설치물은 제외). heal: 살아남은 건물이 잃은 체력 중 회복하는 비율, price: 준비 시간에 부서진 건물을 복구하는 가격(원래 가격의 비율)
const MEND={heal:.5,price:.75};
const SPELL_MAX=5; // 한 진영이 한 게임에서 쓸 수 있는 주문의 종류 수 (1회용 주문은 제외). 실제 제한은 spellMax로 구할 것
const CONDENSE={spells:10,mana:125}; // '마나 압축'의 보상: 늘어난 주문 종류 제한과 마나 최대치
// 학회의 '비살상 협약' → '마개조된 차원문' → '아무튼 비살상임'. harm: 직접 피해 주문, calm: 비전투 주문 (1회용도 같음. 교역소 전용 주문은 어느 쪽도 아님)
// mana: 마개조된 차원문을 쓴 뒤의 마나 최대치(영구). shield, speed, time: 그 차원문으로 나온 유닛의 방어막, 이동 속도 배수, 지속 시간. sale: 마개조된 차원문을 쓴 뒤(아무튼 비살상임을 지키는 동안) 비전투 주문의 골드 가격에 곱하는 값. cutDone: 완료한 뒤 비전투 주문의 마나 할인
// ease: 비전투 주문의 과부하 비율(이어 쓸 때마다 rate씩, max까지). raze: 완료한 뒤 아군 유닛이 적 건물과 설치물에 주는 피해 배수. spells: 완료한 뒤의 주문 종류 제한
// fine: 어기거나 그만두면 time초(실제 값, 1턴) 동안 모든 주문의 과부하가 heat단계 높아짐
const PEACE={harm:['fire','firewall','blizzard','chain','bolt','meteor','singularity','salamander','elquines'],calm:['abszero','isolate','fault','iceform','encase','ignite','freeze','portal','stargaze','decoy','vanish','haste','forge','push','cronus','bookmark','mirrorworld','midas'],
 mana:75,shield:40,speed:1.25,time:5,sale:.5,cutDone:.3,ease:{rate:.25,max:.5},raze:1.15,spells:10,fine:{heat:2,time:30}};
const MARCH_SPEED=2; // 마지막 턴에 한쪽이 전멸하고 남은 유닛이 이동만 할 때의 배속 (고른 배속에 곱함)
const BASE_GUN={atk:80,cd:1,range:200}; // 본부의 공격. 사거리는 투석기가 본부를 때리는 거리(중심 사이 184)보다 길어야 함
const BASE_GUARD=[1,.67,.5]; // 라운드마다 본부가 받는 피해에 곱하는 값. 저주를 쓸 때처럼 스스로 소모하는 체력에는 적용되지 않음
const BASE_FLANK=.15; // 본부 양면 포위 보너스: 서로 다른 2개 이상의 길에서 적 유닛이 동시에 본부를 공격 중이면 본부가 받는 피해 증가 비율
// 본부 방벽: round라운드까지, 한 턴에 본부가 cap보다 많은 피해를 받으면 넘은 피해는 left배만 받음. 넘는 순간 공격한 쪽은 gold(매 턴 less씩 줄어듦)를 벌고 다음 라운드 준비 시간에 받음
const AEGIS={round:1,cap:250,left:.2,gold:130,less:10};
const GOHOME=10; // 1, 2라운드의 마지막 턴에 유닛이 본부를 이만큼(실제 초) 공격하면 철수
const baseGuard=()=>BASE_GUARD[S.round-1]??1,guardText=()=>baseGuard()<1?Math.round(100*(1-baseGuard()))+'%':'';
const RING_IN=170; // 아랫길 한가운데의 공터(lowroad.js의 RING)와 드래곤이 길 모퉁이에서 지도 안쪽으로 들어온 거리
// scales: 용의 비늘. 전투가 시작된 뒤 [실제 초까지, 받는 피해의 배수]. calm: 실제로 이만큼 공격하지도 받지도 않으면 전투가 끝난 것으로 봄. skill: 에너지가 가득 차면 쓰는 겁화 (trove.js의 inferno)
const DRAGON={x:FAR-RING_IN,y:FAR-RING_IN,r:30,hp:1200,atk:50,cd:1,range:120,scales:[[15,.25],[30,.75]],calm:8,skill:{gain:[12,20],inferno:{len:220,arc:.6,dmg:60}}};
const CHEST_SIGHT=150;
// 상자·알 운반 및 줍기 규칙 (모두 PACE로 바뀌지 않는 실제 값): 아랫길 가속 미적용 + 이동 속도 0.85배, 받는 피해 1.25배, 줍기 지연 1.8초(피격·방해 시 중단)
const CARRY={speed:.85,vuln:1.25,grab:1.8};
// 야생 비늘갉이 (gnawer.js). egg: 용의 알 본부 도착 보상 (골드 60 + 턴*10, 상한 200G / 기본 주문 1개 + 30% 확률 추가 1개, 칸 부족 시 개당 30G). homeGuard: 길들인 새끼 용 첫 거점 도달 전 본부 수비 버프
const GNAWER={stats:{2:{hp:450,atk:20,cd:1.2},3:{hp:600,atk:26,cd:1.3}},r:14,range:8,near:100,leash:190,mad:3,wait:2,sweep:UNITS.gnawer.sweep,egg:{goldBase:60,goldTurn:10,goldMax:200,extraRate:.30,fullGold:30},homeGuard:{dmg:.75,atk:1.15,speed:1.15}};
// 용의 보물 (trove.js). 드래곤의 상자를 주우면 갈래(set)마다 한 장씩 나옴. wait: 상자를 전달한 뒤 드래곤이 다시 나타날 때까지의 턴, show: 발동했을 때 큰 글과 빛이 보이는 시간
// 여기의 시간은 모두 실제 게임의 초 (PACE로 바뀌지 않음)
const TROVE={wait:3,cool:2,show:3.4,cards:{
 dEye:{set:'수비',name:'용의 눈',omen:'본부가 넓은 범위를 한꺼번에 공격합니다',r:300,time:TURN}, // r: 본부에서 잰 범위
 dFear:{set:'수비',name:'용의 공포',omen:'모든 적이 겁에 질려 달아납니다',flee:3,time:6,weak:.75}, // weak: 달아난 뒤 time초 동안의 공격력 배수
 dMolt:{set:'수비',name:'용의 허물',omen:'부서진 건물이 되살아나고 다친 건물이 회복됩니다',count:3,hp:.5,repair:.4},
 dPact:{set:'반격',name:'용의 맹약',omen:'용이 전장에 내려옵니다'},
 dClaw:{set:'반격',name:'용의 발톱',omen:'모든 건물이 찢기고 멈춥니다',rate:.25,time:6},
 dBreath:{set:'반격',name:'용의 숨결',omen:'용이 길을 따라 날며 불을 뿜습니다',dmg:160,speed:560},
 dScale:{set:'역전',name:'용의 저울',omen:'기울어진 본부의 체력이 되돌아옵니다',rate:.5,min:200},
 dBlood:{set:'역전',name:'용의 피',omen:'모든 유닛이 강해지고 피를 마십니다',time:15,atk:.15,more:.06,drain:.1}, // more: 본부가 잃은 체력 10%마다 더해지는 공격력
 dFang:{set:'역전',name:'용아병',omen:'용의 이빨에서 병사가 일어납니다',rate:.5,min:2,most:12} // rate: 양쪽 유닛의 가격 차이 중 병사로 바뀌는 비율
}};
const SPELL_WAIT=5,SPELL_REFILL=10; // 주문은 쓰면 다음 턴 시작까지 기다림. 마지막 턴에는 SPELL_WAIT초. SPELL_REFILL턴마다 쓸 수 있는 횟수가 모두 회복 (3라운드)
const SPELL_SHOW=1; // 주문을 썼을 때 범위가 보이는 시간(초). 배속과 관계없이 같음
// 연합의 규칙 (hunt.js)
const VEIL={again:3,quick:1,tower:100,base:200,ambush:6}; // 은신: 드러난 뒤 다시 숨을 수 있을 때까지의 시간, 도적이 적을 처치했을 때의 그 시간, 적 건물과 본부에서 드러나는 거리, 기습을 다시 할 수 있을 때까지의 시간
const PREY={time:6,crit:.15}; // 사냥감: 지속 시간, 연합 유닛의 공격에 맞을 때 더해지는 치명타 확률
const BUSH={r:40,off:81,after:3,max:12}; // 덤불: 반지름, 길 가운데에서 덤불 가운데까지의 거리, 나온 뒤에도 은신이 이어지는 시간, 한 진영의 최대 수
const VISION={base:320,building:230,unit:200};
const bodyCost=k=>(COST[k]||0)/(UNITS[k]?.trio?.n||1); // 전장에 있는 몸 하나의 가격. 헤카테는 한 번 사면 여러 몸이 나오므로 나눔
// ---- 전투의 속도(PACE)를 한꺼번에 적용 ----
// 늘리지 않는 것: 이동 속도와 턴, 날아가거나 옮겨 가는 시간(화염구, 유성, 마나탄, 공간 이동, 화염 장벽이 서기까지, 토성의 운석), 1턴으로 정해진 계시몽
// 새 유닛, 건물, 주문의 수치도 PACE가 1일 때의 값으로 적으면 되고, 시간을 나타내는 새 항목을 만들면 여기에도 추가할 것
{
 const slow=(o,...keys)=>{for(const k of keys)if(o&&o[k])o[k]=stretch(o[k])};
 // 멀리서 쏘는 이점(근접 거리 near까지 다가오는 동안 쏘는 횟수)이 그대로이도록 사거리를 늘림
 const farther=(range,near)=>Math.round(near+(range-near)*PACE);
 for(const u of Object.values(UNITS)){
  slow(u,'cd','bush','span');slow(u.basks,'every');slow(u.shatter,'lag');slow(u.star,'every');slow(u.multi,'curseTime');slow(u.revive,'stun');slow(u.bloodSea,'time','every');slow(u.regen,'every');slow(u.decay,'every');slow(u.quell,'time','rest');slow(u.jest,'rest');slow(u.skill?.slam?.fissure,'time');
  const more=u.range>8?farther(u.range,8)-u.range:0,skills=Object.values(u.skill||{}).filter(s=>s&&typeof s=='object'&&!Array.isArray(s));u.range+=more;if(u.siegeFar)u.siegeFar=farther(u.siegeFar,8);
  for(const s of skills){slow(s,'time','every','warTime','numb');if(more)for(const k of['r','len'])if(s[k])s[k]+=more}} // 뒤로 물러선 만큼 스킬도 앞의 아군과 적에게 닿게
 for(const b of Object.values(BUILDINGS)){
  slow(b,'cd','stun');slow(b.pool,'time');slow(b.dup,'time');slow(b.mendAura,'every');slow(b.rite,'wait');slow(b.smoke,'every');slow(b.brand,'rest');slow(b.vow,'time','every','hush');slow(b.quiet,'time','every','hush');slow(b.toll,'rest');if(b.toll)b.toll.rate/=PACE;slow(b.warp,'cast','stun','rest');if(b.warp)b.warp.rate/=PACE; // 용암의 피해 간격은 그대로: 걸어서 지나가는 적이 용암에 머무는 시간은 늘지 않으므로
  if(b.range){const n=farther(b.range,41);b.range=b.range>VISION.building?n:Math.min(n,VISION.building)}} // 41: 건물에 붙은 근접 유닛까지의 거리. 대포 말고는 시야 밖까지 쏘지 않음
 slow(PEACE,'time');
 for(const k in SPELLS){const s=SPELLS[k];if(s.market)continue;if(k!='dream'&&k!='bookmark')slow(s,'time');slow(s,'every','stun','more','numb','rest','omen','melt');slow(s.siphon,'time');slow(s.upkeep,'every');slow(s.master,'root','time');slow(s.beast,'cd','every');if(['sanctum','raise','reap','fuse','elquines'].includes(k))slow(s,'delay')}
 slow(MIRACLES.genesis,'delay');slow(MIRACLES.revive,'delay');slow(MIRACLES.undying,'time');slow(CHILL,'time');slow(BURN,'time');slow(FROST,'stun');slow(APEX,'mirageSec');slow(QUESTS.spellbreak,'window');slow(PASSION.smite,'stun');
 slow(VEIL,'again','quick','ambush');slow(PREY,'time');slow(BUSH,'after');slow(BASE_GUN,'cd');slow(DRAGON,'cd');for(const s of Object.values(GNAWER.stats))slow(s,'cd');ENERGY.regen/=PACE;
 BASE_GUN.range=farther(BASE_GUN.range,69);DRAGON.range=farther(DRAGON.range,8); // 69: 본부에 붙은 근접 유닛까지의 거리
}
