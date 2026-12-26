const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d');
const SPEED=56.6,TURN=20,PREP=120,GOLD=[500,750,1000];
const COST={artisan:100,smithy:200,mastersmith:800,squire:50,sapper:50,solo:50,whirl:50,school:200,marshal:500,inf:50,archer:75,hero:125,rampart:200,commander:350,tower:75,cannon:150,flame:100,supply:100,engineer:75,wall:75,fire:100,rush:100,hold:100,knight:200,catapult:300,king:800,
 templar:75,priest:100,zealot:50,paladin:250,inquisitor:250,necro:125,wardstone:125,statue:100,raise:50,dream:150,purge:75,angel:250,shield:100,prayer:70,altar:75,seraph:800,fallen:800,heal:50,recover:75,ascend:50,sanctum:100,wither:50,rot:75,sacrifice:50,banish:50,nullify:100,
 pike:75,musket:100,sailor:100,duelist:150,fieldgun:300,balloon:325,admiral:800,watch:100,beacon:75,inn:125,market:100,powder:100,net:75,landing:150,
 adept:75,spellblade:75,manapot:35,golem:100,runegolem:110,froster:100,skybroom:175,gargoyle:200,pyro:275,mirror:150,archmage:800,crystal:100,icespire:75,manawell:75,mercury:125,jupiter:400,saturn:300,uranus:300,neptune:300,pluto:1000,runewall:125,firewall:125,ignite:25,blizzard:75,chain:75,freeze:25,bolt:25,push:125,portal:50,forge:75,haste:100,meteor:200,
 hound:60,gladeguard:75,thornsprite:75,gladebow:100,rogue:125};
// 세력마다 살 수 있는 것. 티어: 2티어는 1라운드가, 3티어는 2라운드가 끝난 뒤부터 구매 가능
const NATIONS={
 kingdom:{name:'왕국',desc:'기사와 투석기, 국왕을 앞세운 정통 군대. 튼튼한 성벽과 다양한 건물로 버팁니다.',tactics:['stand','advance','muster'],quest:'칙령', // quest: 이 세력이 퀘스트를 부르는 이름
  tiers:[['inf','squire','archer','hero','sapper','tower','cannon','flame','supply','engineer','wall','rush','hold','solo','whirl'],['knight','catapult','commander','artisan','rampart','school','smithy'],['king','marshal','mastersmith']]},
 holy:{name:'성국',desc:'쓰러진 유닛이 무덤과 신앙심을 남깁니다. 무덤에서 해골 병사를 일으키고, 신앙심을 모아 기적을 일으킵니다.',quest:'계시',miracles:['genesis','revive','undying'],
  tiers:[['templar','priest','zealot','necro','statue','wardstone','prayer','altar','heal','recover','ascend','raise','rot'],['paladin','inquisitor','angel','dream','purge','shield','sanctum','banish','wither','sacrifice','nullify'],['seraph','fallen']]},
 league:{shelved:true,name:'자유 도시 연합',desc:'왕 없이 상인과 용병이 뭉친 항구 도시들. 창과 방패로 막고, 뒤에서 총과 대포로 쏩니다.',
  tiers:[['pike','musket','sailor','duelist','watch','beacon','inn','market','powder','net'],['fieldgun','balloon','landing'],['admiral']]},
 academy:{name:'학회',desc:'마법을 연구하는 학자들의 도시. 빙결로 적을 늦추고, 빙결에 걸린 적을 화염으로 더 크게 태웁니다. 주문은 재사용 대기 없이 마나로 씁니다.',mana:{start:30,max:100,turn:10},quest:'연구', // mana: 진영이 함께 쓰는 마나. 처음 양, 최대치, 매 턴 시작에 얻는 양
  tiers:[['manapot','adept','spellblade','golem','runegolem','froster','crystal','icespire','manawell','mercury','runewall','fire','firewall','ignite','blizzard','chain','freeze','bolt','portal'],['skybroom','gargoyle','pyro','mirror','jupiter','saturn','push','haste','forge'],['archmage','pluto','uranus','neptune','meteor']]},
 // 1티어 유닛과 본부 모양만 있고 건물, 주문, 퀘스트는 아직 없음
 union:{draft:true,name:'연합',desc:'깊은 숲의 사냥꾼들. 길옆 덤불에 숨어 다가가 기습하고, 사냥감으로 표시한 적을 함께 쫓습니다.',
  tiers:[['hound','gladeguard','thornsprite','gladebow','rogue']]}
};
// 고를 수 있는 세력. shelved: 보류 중이라 시작 화면, 무작위, PvP, 모의 게임에서 모두 빠짐. 지우면 되살아남
// draft: 만드는 중. 보류 중인 것과 똑같이 빠지지만, 내 컴퓨터에서 파일로 열었을 때만 PvE에서 골라 볼 수 있음 (menu.js). 다 만들면 지울 것
const PLAYABLE=Object.keys(NATIONS).filter(n=>!NATIONS[n].shelved&&!NATIONS[n].draft);
// 퀘스트. needs 중 하나를 배치하면(needs가 없으면 처음부터) 왼쪽 창에 나타나고, QUEST_COST 골드를 내면 시작됨. 목표(goals)를 모두 달성하면 완료
// 목표의 type: own은 kind를 n개 가진 채로 턴 시작, near는 살아 있는 kind에게서 r 안에서 적 유닛 n명 처치(누가 처치했든), posts는 모든 거점(post가 있으면 POSTS의 그 순서 하나만)을 차지한 채로 연속 n번 턴 시작
// unlock: 완료하면 살 수 있게 되는 것, gold: 완료하면 받는 골드, next: 완료하면 무료로 바로 시작되는 연계 퀘스트(그쪽에는 after를 적음)
const QUEST_COST=25;
const ORBIT=['mercury','icespire','crystal','jupiter','saturn']; // 수성, 금성, 화성, 목성, 토성: '행성 정렬'에 필요하고, 변화의 천왕성이 강화하는 건물
const QUESTS={
 squires:{nation:'kingdom',name:'기사 양성',needs:['squire'],unlock:'school',next:'order',
  goals:[{type:'own',kind:'squire',n:6,text:'종자 6명을 가지고 턴 시작'},{type:'near',kind:'squire',r:50,n:20,text:'종자 바로 근처에서 적 유닛 20명 처치'}]},
 order:{nation:'kingdom',name:'기사단 결성',after:'squires',unlock:'marshal',
  goals:[{type:'posts',n:5,text:'윗길과 가운데 거점을 모두 차지한 채로 5턴 시작 (빼앗기면 초기화)'}]},
 // guard: 완료한 뒤, 목표의 거점(post)을 차지하고 있으면 턴이 시작될 때마다 그 거점에서 나오는 유닛 (game.js의 hillGuard)
 hillking:{nation:'kingdom',name:'언덕의 왕',guard:'inf',reward:'가운데 거점을 차지한 동안 턴이 시작될 때마다 그곳에서 보병 1기 출격',perk:'이제 가운데 거점을 차지한 동안 턴이 시작될 때마다 그곳에서 보병 1기가 출격합니다',
  goals:[{type:'posts',post:1,n:3,text:'가운데 거점을 차지한 채로 연속 3턴 시작 (빼앗기면 초기화)'}]},
 // lone은 어느 한 길로 유닛이 딱 1기만 출격한 턴, stack은 시골 용사의 스택(시작하기 전에 쌓은 것도 셈), monster는 kind의 r 안에서 처치된 중립 몬스터, chest는 본부로 가져온 보물 상자
 // evolve: 완료하면 시골 용사가 이 단계(S.p[side].rank)로 진화. reward: 창에 보이는 보상 글
 lonely:{nation:'kingdom',name:'나 홀로 길에',unlock:'solo',goals:[{type:'lone',n:7,text:'어느 한 길로 유닛을 1기만 출격시킨 턴 7회'}]},
 herocall:{nation:'kingdom',name:'용사 찾기',needs:['hero'],evolve:1,next:'holysword',reward:'시골 용사가 깨어난 용사로 진화',perk:'시골 용사가 깨어난 용사로 진화했습니다! 이제 가까운 적 3명을 동시에 공격합니다',goals:[{type:'stack',n:40,text:'시골 용사의 스택 40 이상 쌓기'}]},
 holysword:{nation:'kingdom',name:'성검 찾기',after:'herocall',evolve:2,reward:'깨어난 용사가 궁극의 용사로 진화',perk:'깨어난 용사가 궁극의 용사로 진화했습니다! 공격할 때 충격파를 쏘고, 방해 효과를 절반만 받습니다',
  goals:[{type:'monster',kind:'hero',r:150,n:1,text:'깨어난 용사 근처에서 드래곤 처치'},{type:'chest',n:1,text:'보물 상자를 본부로 가져오기'}]},
 fortify:{nation:'kingdom',name:'축성 명령',needs:['tower','cannon','flame','supply','engineer','wall','rampart','school','smithy'],unlock:'sapper',goals:[{type:'keep',min:4,n:5,text:'구조물(건물과 설치물)을 4개 이상 놓아 둔 채로 5턴 시작'}]},
 // basehp는 본부의 지금 체력(한 번 달성하면 유지), mend는 공병과 장인이 회복시킨 구조물의 체력 (craft.js)
 cityplan:{nation:'kingdom',name:'도시 설계',needs:['engineer'],unlock:'smithy',next:'craftsoul',goals:[{type:'basehp',n:2000,text:'본부의 체력 2000 달성'}]},
 craftsoul:{nation:'kingdom',name:'장인 정신',after:'cityplan',unlock:'mastersmith',goals:[{type:'mend',n:1000,text:'구조물(건물과 설치물)의 체력을 모두 합쳐 1000 회복'},{type:'basehp',n:2500,text:'본부의 체력 2500 달성'}]},
 // offer는 공양 제단이 처치한 아군 유닛. unlock은 여러 개일 수 있음. gift: 이 중 하나를 무작위로 바로 받음(티어와 관계없음)
 ritual:{nation:'holy',name:'강림 의식',needs:['altar'],unlock:['seraph','fallen'],gift:['seraph','fallen'],goals:[{type:'offer',n:10,text:'공양 제단으로 아군 유닛 10명 처치'}]},
 // 학회의 연구. fall은 쓰러진 아군 kind(없으면 골렘 유닛 모두). perk: 해금 말고도 얻는 것을 알리는 글 (효과는 golem.js의 golemChill)
 golemry:{nation:'academy',name:'골렘학 실험',needs:['golem'],unlock:'runegolem',next:'philstone',perk:'모든 골렘 유닛의 공격에 빙결 효과 추가',goals:[{type:'fall',kind:'golem',n:11,text:'찰흙 골렘 11기 사망'}]},
 philstone:{nation:'academy',name:'현자의 돌',after:'golemry',unlock:'forge',goals:[{type:'fall',n:49,text:'골렘 유닛 49기 사망'}]},
 // crit은 치명타로 준 피해의 합, cast는 주문 kind를 쓰기, chill은 적(구조물 포함)에게 건 빙결 시간의 합(이미 걸려 있으면 늘어난 만큼만)
 // 보상의 효과는 game.js의 swing(critmax)과 iced(frostmaster)
 // well은 마나 샘과 마나 화수분에게서 실제로 얻은 마나 (마나가 가득 차서 넘친 만큼은 세지 않음). 보상의 효과는 MANA_FLOW와 game.js의 turnMana
 manaflow:{nation:'academy',name:'마나 순환',needs:['manawell','manapot'],reward:'마나가 50 이하일 때 매 턴 얻는 마나 +10',perk:'이제 턴이 시작될 때 마나가 50 이하이면 마나를 10 더 얻습니다',goals:[{type:'well',n:125,text:'마나 샘과 마나 화수분에게서 마나를 모두 합쳐 125 얻기'}]},
 // mana는 한 번에 가지고 있는 마나. 보상의 효과는 CONDENSE와 game.js의 spellMax, manaMax
 condense:{nation:'academy',name:'마나 압축',reward:'쓸 수 있는 주문이 12종류로 증가, 마나 최대치 150으로 증가',perk:'이제 주문을 12종류까지 쓸 수 있고, 마나를 150까지 모을 수 있습니다',goals:[{type:'mana',n:100,text:'마나 100 달성'}]},
 // planets는 kinds의 건물을 모두 놓아 둔 채로 턴을 시작한 횟수 (맞지 않는 턴이 있어도 센 수는 남음). round: 그 라운드의 첫 턴에만 셈
 align:{nation:'academy',name:'행성 정렬',needs:ORBIT,unlock:['uranus','neptune'],next:'cosmos',goals:[{type:'planets',kinds:ORBIT,n:2,text:'수성, 금성, 화성, 목성, 토성을 모두 놓아 둔 채로 2턴 시작'}]},
 cosmos:{nation:'academy',name:'우주 합일',after:'align',unlock:'pluto',note:'3라운드가 시작되는 순간에만 확인함',goals:[{type:'planets',kinds:[...ORBIT,'uranus','neptune'],round:3,n:1,text:'행성 정렬의 다섯 행성과 천왕성, 해왕성을 모두 놓아 둔 채로 3라운드 시작'}]},
 critmax:{nation:'academy',name:'주문 극대화',reward:'치명타로 가하는 피해 +25%',perk:'이제 치명타로 가하는 피해가 25% 늘어납니다',goals:[{type:'crit',n:1000,text:'치명타로 피해를 모두 합쳐 1000 주기'}]},
 // rival: 이 퀘스트가 진행 중인 동안에는 시작할 수 없음 (서로 적어 둠. 완료하면 풀림)
 frostmaster:{nation:'academy',name:'냉기 통달',rival:'firemaster',note:'화염 숙련과 동시에 진행할 수 없음',reward:'냉기 주문의 마나 -20%, 적 유닛 빙결 시 10% 확률로 기절, 눈보라와 순간 결빙이 2티어로 강화',perk:'냉기 주문의 마나 소모가 20% 줄고, 적 유닛을 빙결시킬 때 10% 확률로 기절시킵니다. 눈보라와 순간 결빙은 2티어 \'숙련된\' 주문으로 업그레이드되었습니다',
  goals:[{type:'cast',kind:'blizzard',n:1,text:'눈보라 시전'},{type:'chill',n:360,text:'적에게 건 빙결 시간을 모두 합쳐 360초 달성'}]},
 // elem은 속성(el) 피해의 합. raze: 적 구조물(건물과 설치물, 본부 제외)에게 준 것만. 보상의 효과는 EMBER와 game.js의 flareStep
 firemaster:{nation:'academy',name:'화염 숙련',rival:'frostmaster',note:'냉기 통달과 동시에 진행할 수 없음',reward:'적에게 걸린 화상이 끝날 때 폭발해 주변의 적에게 피해',perk:'이제 적에게 걸린 화상이 끝날 때 폭발해 주변의 적에게 피해를 줍니다',goals:[{type:'elem',el:'fire',raze:true,n:1000,text:'적 구조물(건물과 설치물)에 화염 속성 피해 1000 주기'}]},
 // 맹세(vow): 게임을 시작할 때 VOW_SHOW개가 무작위로 나타남. 완료할 때마다 보상이 쌓이고(BOON) 처음부터 다시 진행됨. faith: 완료하면 받는 신앙심
 // 목표의 type: heal은 아군 유닛의 회복량, slay는 적 유닛 처치, daze는 기절하거나 잠든 적 유닛, save는 라운드마다 정해진 골드(gold)를 가지고 턴 시작,
 // hold는 턴이 시작될 때마다 차지하고 있는 거점의 수를 더함(이어지지 않아도 됨), keep은 놓아 둔 kind(없으면 건물과 설치물 모두)가 min개 이상인 채로 턴 시작, raise는 무덤에서 일으킨 해골 병사, raze는 부서진 적 건물(설치물 제외). any: 목표 중 하나만 달성하면 완료
 devotion:{nation:'holy',vow:true,name:'헌신의 맹세',faith:100,reward:'신앙심 100, 아군 유닛의 체력 +5%',goals:[{type:'heal',n:1000,text:'아군 유닛의 체력을 1000 회복'}]},
 justice:{nation:'holy',vow:true,name:'정의의 맹세',faith:100,reward:'신앙심 100, 아군 유닛의 치명타 확률 +2%',goals:[{type:'slay',n:100,text:'적 유닛 100명 처치'}]},
 mercy:{nation:'holy',vow:true,name:'자비의 맹세',faith:100,reward:'신앙심 100, 적 유닛의 기절과 수면 시간 +10%',goals:[{type:'daze',n:50,text:'적 유닛 50명을 기절시키거나 재우기'}]},
 temperance:{nation:'holy',vow:true,name:'절제의 맹세',faith:100,reward:'신앙심 100, 유닛 가격 5% 할인',goals:[{type:'save',gold:[250,375,500],n:5,text:'250골드(2라운드는 375, 3라운드는 500) 이상 가지고 5턴 시작'}]},
 offering:{nation:'holy',vow:true,name:'공양의 맹세',faith:100,reward:'신앙심 100, 기도실의 신앙심 +3',goals:[{type:'keep',kind:'prayer',min:4,n:4,text:'기도실을 4개 이상 놓아 둔 채로 4턴 시작'}]},
 mission:{nation:'holy',vow:true,name:'선교의 계시',faith:100,reward:'신앙심 100, 거점으로 얻는 효과 +40%',goals:[{type:'hold',n:12,text:'턴이 시작될 때 거점을 모두 합쳐 12번 유지하기 (거점마다 1번씩 셈)'}]},
 forbidden:{nation:'holy',vow:true,any:true,name:'금지된 맹세',reward:'아군 유닛의 공격에 생명력 흡수 +10%. 대신 축복 주문을 더는 쓸 수 없음',note:'진행하는 동안 다른 맹세는 중단됨. 축복 주문을 쓰면 초기화됨',
  goals:[{type:'raise',n:25,text:'무덤에서 해골 병사 25명 일으키기'},{type:'raze',n:2,text:'적 건물 2개 파괴 (설치물 제외)'}]}
};
const VOW_SHOW=3;
// 맹세를 완료할 때마다 쌓이는 보상. price만 곱해지고(0.95 x 0.95…) 나머지는 더해짐
const BOON={hp:.05,crit:.02,daze:.1,price:.95,faith:3,drain:.1,post:.4};
// 기적: 신앙심 MIRACLE_COST를 내고 라운드 중에 씀. 사지 않아도 처음부터 있고 재사용 대기가 없음. aim: 지도에서 쓸 곳을 고름
const MIRACLE_COST=500;
const MIRACLES={
 // omen: 기적을 쓸 때 양쪽 화면에 크게 뜨는 글 (miraclefx.js)
 genesis:{name:'만물 창조',short:'창조',delay:15,desc:'15초 뒤 본부의 체력을 모두 회복',omen:'15초 뒤 본부의 체력이 모두 회복됩니다'},
 // 유닛의 u.miracle에 남은 시간을 넣음. 치명타가 아닌 피해를 모두 막는 것은 game.js의 swing과 scorch
 undying:{name:'불멸',short:'불멸',aim:true,r:60,time:8,line:'#ffe08a',fill:'#ffd65a55',desc:'아군 1명이 잠시 치명타를 제외한 모든 피해를 받지 않음',omen:'한 유닛이 잠시 불멸의 몸이 됩니다'},
 revive:{name:'부활',short:'부활',aim:true,r:100,count:5,line:'#fff3b0',fill:'#ffe08a55',desc:'범위 안의 아군 무덤에서 가장 강했던 유닛을 5명까지 되살림',omen:'쓰러진 유닛들이 무덤에서 일어납니다'}
};
const MIRACLE_SHOW=3.4; // 기적을 썼을 때의 이펙트가 보이는 시간(초). 배속과 관계없이 같음
// MAP: 지도 한 변. LO, HI: 본부. EDGE, FAR: 옆길
const MAP=1840,HALF=MAP/2,LO=MAP*.2,HI=MAP*.8,EDGE=MAP*.05,FAR=MAP-EDGE;
const LANES=[[[LO,HI],[EDGE,HI],[EDGE,EDGE],[HI,EDGE],[HI,LO]],[[LO,HI],[HI,LO]],[[LO,HI],[LO,FAR],[FAR,FAR],[FAR,LO],[HI,LO]]];
// 길목 거점: 길 한가운데를 마지막으로 통과한 유닛의 진영이 차지함. gold: 매 턴 시작에 받는 골드, crit: 그 진영 유닛의 치명타 확률 증가
const POSTS=[{lane:0,x:EDGE,y:EDGE,name:'윗길 거점',crit:.05},{lane:1,x:HALF,y:HALF,name:'가운데 거점',gold:10}];
const NAMES=['윗길','가운데','아랫길'];
// 이동 속도는 모든 유닛이 같음(SPEED). range는 몸 가장자리 사이의 거리. cd는 공격 간격(초). r은 몸 크기(없으면 11)
const UNITS={
 inf:{name:'보병',hp:100,atk:15,cd:1,range:8},
 // 총동원령으로만 나오는 유닛(levy: 살 수도 팔 수도 없고, 출격한 턴에는 본부가 공격하지 못함). 보병과 같고 치명타 확률만 crit만큼 더 높음. 보병을 바꾸면 함께 맞출 것
 royal:{name:'왕실 보병',hp:100,atk:15,cd:1,range:8,crit:.05,levy:true},
 squire:{name:'종자',hp:80,atk:15,cd:1,range:8}, // 기사 학교(drill)가 가까이 있으면 안으로 들어감
 // sole: 전장에 살아 있는 동안에는 대기(배치, 출격)할 수 없음. rage: 공격받을 때마다 늘어나는 공격력. rally: 적 유닛을 처치하면 자신은 모두 회복하고, r 안의 아군 kind는 hp만큼 회복
 marshal:{name:'왕실기사단장',hp:450,atk:60,cd:1.5,range:8,r:13,limit:1,sole:true,rage:10,rally:{r:150,kind:'knight',hp:100}},
 archer:{name:'쇠뇌병',hp:75,atk:16,cd:1.5,range:110},
 // limit: 게임 내내 살 수 있는 수. stack: near 안에서 적 유닛이 죽을 때마다 1씩 쌓이고, 1당 hp와 atk가 늘어남.
 // 퀘스트로 진화하면(단계는 S.p[side].rank) names의 이름으로 바뀜. 1단계부터 reach(몸 가장자리 사이 거리) 안의 적을 targets명까지 함께 공격
 // 2단계부터 wave: 공격할 때마다 앞쪽 len x 2*half 범위의 다른 적에게 공격력의 rate배. tough: 방해 효과의 지속 시간 배수
 hero:{name:'시골 용사',hp:100,atk:15,cd:1,range:8,limit:1,stack:{near:50,hp:5,atk:1,names:['깨어난 용사','궁극의 용사'],targets:3,reach:45,wave:{len:150,half:30,rate:.5},tough:.5}},
 sapper:{name:'공병',hp:70,atk:8,cd:1,range:8,fix:{hp:8,ahead:60}}, // fix: ahead 안의 앞쪽에 다친 아군 설치물이 있으면 그 뒤에 서서 1초에 hp만큼 수리
 // tend: 같은 길의 r 안에 다친 아군 건물(설치물 제외)이 있으면 옆에 붙어 1초에 hp만큼 수리
 artisan:{name:'장인',hp:120,atk:10,cd:1,range:8,tend:{hp:7,r:150}},
 // breath: 바라보는 쪽의 원뿔(길이 r, 절반 각도 arc)에 time초 동안 every초마다 dmg. 끝나면 장인 아이템 하나를 만듦
 mastersmith:{name:'전설의 대장장이',hp:850,atk:25,cd:1.75,range:8,r:13,skill:{gain:[20,30],breath:{r:130,arc:Math.PI*2/9,time:3,every:.5,dmg:50}}},
 knight:{name:'기사',hp:250,atk:50,cd:1.5,range:8,armor:6}, // armor: 공격받을 때마다 줄어드는 피해
 catapult:{name:'투석기',hp:450,atk:50,cd:2,range:120,r:14,siege:3}, // siege: 건물과 본부에 주는 피해 배수
 // skill: 에너지가 가득 차면 쓰는 스킬(skill.js의 SKILLS). gain: 공격마다 얻는 에너지, start: 출격할 때의 에너지(없으면 0)
 commander:{name:'지휘관',hp:250,atk:20,cd:1.5,range:8,skill:{gain:[10,30],aura:{time:6,r:100,crit:.1,guard:.9}}},
 king:{name:'국왕',hp:500,atk:30,cd:2,range:8,r:13,escort:'inf'}, // escort: 턴이 지날수록 1명씩 더 데리고 나오는 유닛
 // 성국. heal은 r 안에서 체력 비율이 가장 낮은 다른 아군을, self는 자신을 회복. raise는 r 안의 무덤에서 유닛을 일으킴
 templar:{name:'성전 경비',hp:200,atk:25,cd:2,range:8},
 priest:{name:'사제',hp:100,atk:10,cd:1,range:110,col:'#fff3b0',skill:{gain:[30,50],heal:{hp:50,r:100}}},
 zealot:{name:'광신도',hp:45,atk:75,cd:1,range:8,blast:40}, // blast: 자폭 피해가 닿는 거리 (몸 가장자리 사이)
 paladin:{name:'성기사',hp:200,atk:50,cd:1.5,range:8,skill:{gain:[30,50],self:{hp:40}}},
 // seize: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 1회용으로 얻음 (S.p[side].loan)
 inquisitor:{name:'이단심문관',hp:150,atk:40,cd:1.5,range:8,skill:{gain:[10,20],seize:true}},
 necro:{name:'사령술사',hp:80,atk:10,cd:1,range:110,col:'#b48cff',skill:{gain:[30,50],raise:{r:150}}},
 angel:{name:'혼혈 천사',hp:125,atk:15,cd:.8,range:100,col:'#ffe9a0',air:true,race:'angel'}, // air: 공중 유닛. 근접 유닛은 공격할 수 없음
 // antiAir: 근접이어도 공중 유닛을 공격할 수 있음. swords: 앞쪽 len x 2*half 범위에 칼 n개를 떨어뜨림
 seraph:{name:'대천사',hp:650,atk:18,cd:.65,range:8,r:13,air:true,antiAir:true,race:'angel',skill:{gain:[10,30],swords:{len:150,half:30,n:3,dmg:60}}},
 // hell: ahead 앞을 가운데로 반지름 r에 지옥불. time초 동안 every초마다 dmg
 fallen:{name:'타천사',hp:666,atk:38,cd:1,range:8,r:13,race:'demon',skill:{gain:[10,30],hell:{ahead:80,r:90,time:3,every:.5,dmg:20}}},
 // 자유 도시 연합. splash: 맞은 적에게서 r(중심 사이 거리) 안의 다른 적에게 주는 피해
 pike:{name:'장창 방패병',hp:140,atk:14,cd:1.2,range:30},
 musket:{name:'화승총병',hp:70,atk:36,cd:2.5,range:120,col:'#ffd27a'},
 sailor:{name:'갈고리 선원',hp:120,atk:16,cd:1,range:8,skill:{start:100,gain:[1,3],hook:{r:110}}}, // hook: r 안의 원거리 적 1명을 끌어옴
 duelist:{name:'결투가',hp:130,atk:18,cd:1,range:8,focus:{atk:3,max:15}}, // focus: 같은 적을 때릴 때마다 늘어나는 공격력
 fieldgun:{name:'이동 포병',hp:300,atk:70,cd:3.5,range:150,r:14,siege:2,sparesBase:true,splash:{r:50,atk:35}}, // sparesBase: 본부에는 siege가 적용되지 않음
 balloon:{name:'열기구 폭격병',hp:160,atk:40,cd:2.5,range:20,air:true,splash:{r:50,atk:40}},
 admiral:{name:'대제독',hp:450,atk:40,cd:1.5,range:8,r:13,skill:{gain:[3,6],barrage:{sight:200,r:70,dmg:60}}}, // barrage: sight 안에서 적이 가장 많이 모인 곳을 포격
 // 학회. chill: 맞은 적 유닛에게 빙결을 검(냉기 속성 피해). sear: 맞은 적 모두에게 화상을 입힘(화염 속성 피해). thaw: 빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂
 adept:{name:'견습 법사',hp:70,atk:14,cd:1.5,range:110,col:'#ffe08a',shatter:{r:40,rate:.5}}, // shatter: 빙결에 걸린 적에게는 반드시 치명타이고, r(중심 사이 거리) 안의 다른 적도 rate배의 피해를 받음. 빙결은 그대로 둠
 // attune: 전장에 있는 동안 아군이 주문을 쓸 때마다 얻는 에너지. empower: 방어막 shield와, 죽을 때까지 유지되며 쌓이는 치명타 확률 crit(u.edge)을 얻음
 spellblade:{name:'비전 검사',hp:90,atk:12,cd:1,range:8,attune:40,skill:{gain:[5,10],empower:{shield:20,crit:.2}}},
 // pour: 우리 진영의 마나를 mana의 범위에서 무작위로 채움. gain은 저절로 차는 에너지까지 더해 평균 4번 공격할 때마다 가득 차는 값
 manapot:{name:'마나 화수분',hp:55,atk:8,cd:1.5,range:8,skill:{gain:[20,30],pour:{mana:[1,4]}}},
 golem:{name:'찰흙 골렘',hp:240,atk:14,cd:1.5,range:8,r:14,golem:true}, // golem: 골렘 유닛
 // split: r 안에 주문이 쓰이면 충전되고, 충전된 채로 죽으면 kind n기로 나뉨
 runegolem:{name:'룬 골렘',hp:210,atk:14,cd:1.5,range:8,r:14,golem:true,split:{r:120,kind:'minigolem',n:2}},
 minigolem:{name:'꼬마 골렘',hp:55,atk:7,cd:1.5,range:8,r:8,golem:true,summon:true},
 // 체력과 공격력에 소모한 골렘 수(u.count)를 곱함. quake: 그 자리에 time초 동안 every초마다 dmg(+소모한 골렘 수)를 주는 지역
 giantgolem:{name:'거대 골렘',hp:250,atk:12,cd:1.5,range:8,r:17,golem:true,summon:true,skill:{gain:[20,40],quake:{r:110,time:5,every:1,dmg:30}}},
 froster:{name:'서리 마법사',hp:80,atk:10,cd:1.5,range:110,col:'#8fe3ff',chill:true},
 // immune: 마법 피해(주문과 스킬)를 받지 않음. 빙결이나 기절 같은 부가 효과는 그대로 걸림 (game.js의 scorch)
 gargoyle:{name:'가고일',hp:170,atk:20,cd:1.2,range:8,air:true,antiAir:true,immune:true},
 pyro:{name:'화염 마법사',hp:130,atk:45,cd:2.5,range:110,col:'#ff7a2e',siege:2,sparesBase:true,thaw:true,sear:true,splash:{r:40,atk:22.5}},
 mirror:{name:'거울 환술사',hp:120,atk:15,cd:1.5,range:110,col:'#d9c8ff',skill:{start:100,gain:[20,30],mirror:{r:150,hp:80,time:8}}}, // mirror: r 안의 가장 가까운 아군의 환영을 만듦. 환영은 공격하지 않음
 // cycle: 공격할 때마다 차례로 쓰는 마법. targets: 함께 맞는 적의 수
 // cycle의 shield: 그 마법을 쓸 때 time초 동안 얻는 방어막(다시 얻으면 새로 채움). echo: 우리 진영이 마지막으로 쓴 주문을 1회용으로 만듦. gain은 5번쯤 공격하면 가득 차는 양
 archmage:{name:'대마법사',hp:350,atk:20,cd:2,range:120,r:13,cycle:[{atk:20,chill:true,col:'#8fe3ff'},{atk:60,thaw:true,sear:true,splash:{r:50,atk:30},col:'#ff7a2e'},{atk:40,targets:3,shield:{hp:300,time:6},col:'#ffe08a'}],skill:{gain:[15,18],echo:true}},
 // star: 공격하지 않고, r 안의 모든 적(유닛, 건물, 설치물, 본부)에게 every초마다 피해 dmg를 줌. slow: r 안에 적이 있을 때의 이동 속도 배수. mana: r 안에서 적 유닛이 죽을 때마다 얻는 진영의 마나
 pluto:{name:'명왕신',hp:1000,atk:0,cd:1,range:8,r:20,limit:1,sole:true,star:{r:140,every:.5,dmg:55,slow:.7,mana:10}},
 // 연합 (규칙은 hunt.js). pack: 한 번 사고 배치하면 함께 다니는 수. hunt: 출격 후 처음 맞힌 적 유닛을 사냥감으로 표시
 hound:{name:'사냥개',hp:44,atk:9,cd:1,range:8,r:9,pack:2,hunt:true},
 gladeguard:{name:'숲지기 창병',hp:130,atk:13,cd:1.2,range:30,bulwark:.7}, // bulwark: 원거리 유닛, 건물, 본부의 공격으로 받는 피해 배수
 thornsprite:{name:'가시 정령',hp:130,atk:16,cd:1,range:8,bush:10}, // bush: 죽은 자리 옆에 이 시간(초) 동안 덤불이 자람
 gladebow:{name:'숲그늘 궁수',hp:75,atk:17,cd:1.5,range:110,col:'#c8ff7a',skill:{gain:[15,25],pierce:{len:200,half:14,dmg:25}}}, // pierce: 앞쪽 len x 2*half 범위의 적 유닛을 모두 꿰뚫고 사냥감으로 표시
 rogue:{name:'도적',hp:90,atk:22,cd:1,range:8,sneak:true}, // sneak: 은신한 채 출격하고, 드러났다가도 스스로 다시 은신
 skeleton:{name:'해골 병사',hp:50,atk:5,cd:.5,range:8,race:'undead',summon:true} // summon: 살 수 없고 소환으로만 나옴. 무덤을 남기지 않음
};
// range는 중심 사이의 거리. arc는 원뿔 범위의 절반 각도. wall은 길 위에 놓는 설치물
const BUILDINGS={
 tower:{name:'쇠뇌탑',hp:500,atk:50,cd:1,range:190},
 cannon:{name:'대포',hp:400,atk:75,cd:3,range:250,splash:{r:60,atk:40}}, // splash: 맞은 적에게서 r(중심 사이 거리) 안의 다른 적에게 주는 피해
 flame:{name:'화염방사탑',hp:400,atk:35,cd:.75,range:150,arc:Math.PI*2/9},
 supply:{name:'보급고',hp:400,income:25}, // income: 매 턴 시작에 받는 골드
 engineer:{name:'공병대 기지',hp:300,baseHp:50}, // baseHp: 매 턴 시작에 늘려 주는 본부 체력(최대 체력도 함께)
 school:{name:'기사 학교',hp:250,drill:{r:150,from:'squire',to:'knight'}}, // drill: 같은 길의 r 안에 있는 아군 from이 들어오고, 다음 턴 시작에 to가 되어 출격
 smithy:{name:'대장간',hp:300,work:{r:150,from:'artisan',rate:.25}}, // work: 체력이 가득할 때 r 안의 아군 from 1명이 들어오고, 그 뒤로 매 턴 시작에 rate의 확률로 장인 아이템을 만듦
 wall:{name:'목책',hp:400,wall:true,low:true}, // low: 낮아서 공중 유닛이 넘어감
 rampart:{name:'성벽',hp:1000,wall:true,armor:5}, // armor: 피해를 받을 때마다 줄어드는 양 (주문 포함)
 wardstone:{name:'결계석',hp:200,ward:60}, // ward: 결계를 만드는 곳까지의 거리 (길을 따라 앞쪽)
 barrier:{name:'결계',hp:500,wall:true,summon:true}, // 결계석이 만드는 설치물. 살 수 없음
 prayer:{name:'기도실',hp:150,faith:15}, // faith: 매 턴 시작에 얻는 신앙심
 altar:{name:'공양 제단',hp:300,offer:true}, // offer: 매 턴 시작에 가장 가까운 아군 유닛 1명을 처치
 statue:{name:'수호상',hp:400,atk:35,cd:1.5,range:85,stun:1}, // stun: 맞은 적이 기절하는 시간(초)
 watch:{name:'사격 망루',hp:450,atk:45,cd:1.5,range:180,shots:2}, // shots: 동시에 공격하는 적의 수
 beacon:{name:'등대',hp:300,sight:400,boost:{r:120,range:20}}, // sight: 시야. boost: r 안의 아군 원거리 유닛 사거리 증가
 inn:{name:'용병 여관',hp:400,inn:true,limit:1}, // inn: 매 턴 1티어 유닛 1명을 출격시킴. limit: 한 번에 가질 수 있는 수
 market:{name:'교역소',hp:400,income:15,fair:true}, // fair: 라운드 중에 사는 유닛이 비싸지지 않음
 powder:{name:'화약통 방책',hp:350,wall:true,low:true,burst:{r:60,atk:60}}, // burst: 부서질 때 주변 적에게 주는 피해
 crystal:{name:'갈등의 화성',hp:400,atk:44,cd:1.2,range:170,orbit:true,thaw:true,sear:true,ground:true,col:'#ff6a3d'}, // ground: 공중 유닛은 공격하지 못함
 icespire:{name:'사랑의 금성',hp:400,atk:15,cd:1.5,range:160,orbit:true,chill:true,col:'#5fe3d6'}, // orbit: 변화의 천왕성이 공격 간격을 줄임
 manawell:{name:'마나 샘',hp:180,mana:5,limit:3}, // mana: 매 턴 시작에 얻는 진영의 마나
 mercury:{name:'소통의 수성',hp:275,bank:{n:5,gold:250}}, // bank: 매 턴 시작에 중첩(t.stock)이 1씩 쌓이고, n이 되면 gold를 얻고 0으로 돌아감
 jupiter:{name:'행운의 목성',hp:300,guard:{r:1200,hp:125}}, // guard: 매 턴 시작에 r 안의 아군 건물과 설치물(자신 포함)의 보호막(t.shield)을 hp로 채움. 겹치지 않음
 saturn:{name:'시련의 토성',hp:300,doom:{dmg:15,up:15,rise:.5,fall:.5}}, // doom: 매 턴 시작에 적 본부에 운석을 떨어뜨림. 피해는 dmg+up*중첩(t.stock)이고, 피해를 입힐 때마다 중첩 1. rise: 하늘로 쏘아 올리는 시간(초), fall: 본부에 떨어지는 시간(초)
 // shift: 매 턴 시작에 한 턴 동안 다른 행성을 강화(t.shift). 겹치지 않음. stock: 수성이 얻는 중첩, cd: 화성과 금성의 공격 간격 배수, guard: 목성의 보호막 배수, doom: 토성의 피해 배수
 uranus:{name:'변화의 천왕성',hp:300,shift:{stock:2,cd:.7,guard:1.5,doom:1.25}},
 neptune:{name:'초월의 해왕성',hp:300,tide:.25}, // tide: 매 턴 시작에 1회용 주문 '마력 폭주'를 얻을 확률
 runewall:{name:'룬 장벽',hp:500,wall:true,low:true,reflect:8,regrow:50,tap:1}, // reflect: 근접 공격을 받을 때마다 때린 유닛이 받는 피해. regrow: 이 진영이 주문을 쓸 때마다 회복하는 체력(평균). tap: 적 유닛의 공격에 맞을 때마다 이 진영이 얻는 마나
};
// single: 범위 안에서 가장 가까운 아군 1명에게만 쓰는 주문
// 주문. cd는 다시 쓸 수 있을 때까지의 턴 수(학회의 주문은 cd 대신 mana: 쓸 때마다 드는 진영의 마나), r은 범위, ally는 아군 유닛에게 쓰는 주문
// 전술: 사지 않아도 처음부터 가지고 있고 재사용 대기가 없음. 가진 세력은 NATIONS의 tactics에 적음
// ahead: 근접 유닛이 멈추기 전에 더 나아가는 거리. max: 한 진영이 동시에 둘 수 있는 곳의 수
const TACTICS={
 stand:{name:'위치 사수',short:'사수',r:100,ahead:40,max:12,line:'#ffd27a',fill:'#ffd27a40',desc:'범위에 들어온 아군이 전진 명령을 받을 때까지 멈춰서 지킴. 아군 설치물이 있으면 그 뒤에 섬'},
 advance:{name:'전진 명령',short:'전진',r:100,line:'#a8ffb0',fill:'#4fdc6a55',desc:'위치 사수로 멈춘 아군을 다시 전진시킴'},
 // toggle: 쓸 곳을 고르지 않고 누를 때마다 켜지고 꺼짐. 켜진 동안 unit을 count명 받음
 muster:{name:'총동원령',short:'총동원',toggle:true,unit:'royal',count:2,desc:'왕실 보병 2명을 받음. 켜 둔 동안 턴마다 받는 기본 골드가 없고, 왕실 보병이 출격한 턴에는 본부가 공격하지 못함. 다시 누르면 해제'}
};
// 학회 주문의 속성(el). 바로 앞에 쓴 주문과 속성이 같으면 과부하가 걸려 마나가 OVERLOAD배로 듦. 거듭해도 더 늘지는 않음
const ELEMENTS={fire:{name:'화염',col:'#ff9d5c'},ice:{name:'냉기',col:'#8fe3ff'},arcane:{name:'비전',col:'#c9b0ff'}},OVERLOAD=1.25;
const SPELLS={
 fire:{name:'화염구',mana:40,el:'fire',r:80,dmg:50,raze:80,vsChill:2,fall:1,sight:true, // fall: 떨어지는 데 걸리는 시간(초). 땅에 닿을 때 피해를 줌. raze: 건물과 본부에 주는 피해. vsChill: 빙결에 걸린 적에게 주는 피해 배수. sight: 떨어질 때까지 시야가 이어져야 함
line:'#ffd27a',fill:'#ff9d2e99'},
 rush:{name:'전속력 돌파',cd:5,r:100,ally:true,time:3,speed:1.5,line:'#a8ffb0',fill:'#4fdc6a66'},
 // 걸린 유닛은 alone 안에 다른 아군 유닛이 없는 동안 받는 피해 x guard, 준 피해의 drain만큼 회복. 죽을 때까지 유지
 solo:{name:'일당백',cd:3,r:60,ally:true,single:true,time:Infinity,alone:150,guard:.5,drain:.3,line:'#ffb36b',fill:'#ff7a2e55'},
 // 근접 유닛 1명이 time초 동안 every초마다, reach(몸 가장자리 사이 거리) 안의 적 유닛 모두에게 공격력의 rate배. 그동안 기본 공격은 하지 않고 이동 속도 x speed (battle.js의 whirlHit)
 whirl:{name:'휠윈드',cd:3,r:60,ally:true,single:true,time:2.5,every:.5,rate:.45,reach:60,speed:1.5,line:'#ffd27a',fill:'#e8ecf255'},
 hold:{name:'방진 전개',cd:5,r:100,ally:true,guard:.9,line:'#ffffff',fill:'#c9d6ff66'}, // guard: 받는 피해에 곱하는 값
 // 성국의 축복(bless)과 저주. delay: 쓴 뒤 효과가 나타날 때까지의 시간(초). graves: 범위 안에 있어야 하는 무덤 수
 heal:{name:'축복 : 치유',cd:2,r:100,bless:true,delay:5,time:5,hp:10,line:'#8df09a',fill:'#8df09a44'}, // time초 동안 1초마다 hp씩 회복
 recover:{name:'축복 : 회복',cd:2,r:60,bless:true,ally:true,single:true,time:5,hp:125,line:'#8df09a',fill:'#8df09a55'}, // time초에 걸쳐 모두 hp만큼 회복
 ascend:{name:'축복 : 성불',cd:2,r:100,bless:true,faith:2,dmg:50,base:25,line:'#fff3b0',fill:'#fff3b055'}, // faith, base: 무덤 하나, 언데드 유닛 하나마다 얻는 신앙심과 본부가 회복하는 체력(평균). dmg: 언데드 유닛(어느 진영이든)이 받는 피해
 sanctum:{name:'축복 : 성역',cd:1,r:100,bless:true,delay:5,graves:8,hp:5,line:'#ffe08a',fill:'#ffe08a44'},
 // UNITS의 race(언데드, 악마, 천사)가 있는 적 유닛만 맞음. stun: 기절 시간(초)
 banish:{name:'축복 : 퇴치',cd:2,r:100,bless:true,dmg:120,stun:3,line:'#fff8d0',fill:'#ffe9a077'},
 // 범위 안의 적 스킬 영역과 주문 영역을 없애고, time초 동안 상대가 주문을 쓸 수 없는 영역(S.nulls)을 남김
 nullify:{name:'무효화',cd:4,r:160,time:10,line:'#e4ecff',fill:'#8fa3c855'},
 raise:{name:'저주 : 되살리기',cd:2,r:50,delay:10,graves:1,toll:100,line:'#b48cff',fill:'#7a4fc066'},
 // foe: 범위 안에서 가장 가까운, 보이는 적 1명(unit) 또는 건물 1개(building)에게만 씀. any는 유닛, 건물, 설치물 중 하나. toll: 쓸 때 소모되는 내 본부의 체력
 wither:{name:'저주 : 노쇠',cd:2,r:60,foe:'unit',toll:100,time:6,weak:.5,line:'#c58bff',fill:'#6a3f9066'}, // weak: 이동 속도와 공격력 배수
 rot:{name:'저주 : 부패',cd:2,r:60,foe:'building',toll:100,time:6,weak:1.4,line:'#a8c04a',fill:'#6f803066'}, // weak: 받는 피해 배수
 sacrifice:{name:'저주 : 희생',cd:1,r:60,ally:true,single:true,faith:25,line:'#ff6b6b',fill:'#a0202055'},
 dream:{name:'계시몽',cd:3,r:90,time:TURN,line:'#9fd0ff',fill:'#5f7fd866'}, // time: 잠드는 시간(초)
 purge:{name:'정화',cd:3,r:100,time:6,line:'#fff3b0',fill:'#fff3b055'}, // time: 에너지가 막히는 시간(초)
 shield:{name:'보호',cd:2,r:100,ally:true,amount:30,line:'#bfeaff',fill:'#7cc4f066'}, // amount: 방어막의 양
 net:{name:'그물 투척',cd:3,r:90,time:4,slow:.5,line:'#e8cf98',fill:'#c9a86a55'}, // slow: 이동 속도 배수. 공중 유닛은 그동안 땅에 떨어짐
 landing:{name:'상륙 작전',cd:5,r:40,unit:'pike',count:2,away:250,line:'#bfeaff',fill:'#5fa9bd66'}, // away: 적 본부에서 떨어져야 하는 거리
 // 화염 장벽: lit초 동안 시야가 이어진 길 위에만 씀. delay초 뒤 길을 가로지르는 half(길 방향) x wide(너비, 둘 다 절반) 범위에서 time초 동안 every초마다 dmg. r: 누른 곳에서 길까지의 최대 거리
 firewall:{name:'화염 장벽',mana:50,el:'fire',r:60,lit:3,delay:3,time:6,every:.5,dmg:10,half:30,wide:48,line:'#ffb03a',fill:'#ff5a1e55'},
 // 점화: 아군 1명이 time초 동안, 공격한 적에게 화상(BURN)을 입힘
 ignite:{name:'점화',mana:10,el:'fire',r:60,ally:true,single:true,time:6,line:'#ffb03a',fill:'#ff7a2e55'},
 // 눈보라: time초 동안 남는 영역(S.hells의 ice). every초마다 적 유닛과 구조물에게 dmg와 빙결
 // master: '냉기 통달'을 완료하면 바뀌는 이름, 티어, 설명. root: 쓰는 순간 범위 안의 적 유닛이 속박되는 시간(초. 움직이지 못하지만 공격은 함), time: 순간 결빙의 시간(초)
 blizzard:{name:'눈보라',mana:25,el:'ice',r:85,time:10,every:1,dmg:3,master:{name:'숙련된 눈보라',tier:2,root:3,desc:'쓰는 순간 범위 안의 적을 잠시 속박해 움직이지 못하게 하고(공격은 가능), 한동안 눈보라가 남아 안의 적에게 계속 피해와 빙결을 줌'},line:'#dff9ff',fill:'#8fe3ff66'},
 chain:{name:'연쇄 번개',mana:30,el:'arcane',r:80,dmg:60,drop:10,count:5,jump:90,line:'#ffe08a',fill:'#ffe08a44'}, // r 안의 첫 적에게서 jump 안의 다음 적으로 count명까지. drop: 번질 때마다 줄어드는 피해
 freeze:{name:'순간 결빙',mana:20,el:'ice',r:60,foe:'unit',time:6,master:{name:'숙련된 순간 결빙',tier:2,time:10,desc:'적 유닛 1명을 오랫동안 얼려 움직이지 못하게 함'},line:'#dff9ff',fill:'#8fe3ff66'}, // time: 빙결과 기절 시간(초)
 bolt:{name:'마나탄',mana:10,el:'arcane',r:60,foe:'any',dmg:5,heatMax:5,fall:1,line:'#d9c8ff',fill:'#b48cff55'}, // 고른 대상을 따라가 fall초 뒤 맞음. heatMax: 피해가 2배로 커지는 과부하 횟수의 상한
 push:{name:'공간 이동',mana:40,el:'arcane',r:80,ally:true,delay:3,line:'#d9c8ff',fill:'#b48cff66'}, // 고른 아군 유닛이 delay초 뒤 다른 길의 같은 비율 위치로 옮겨 감
 haste:{name:'시간 가속',mana:30,el:'arcane',r:60,ally:true,single:true,time:6,rate:2,line:'#d9c8ff',fill:'#8f7bff55'}, // 아군 1명의 이동 속도, 공격 속도, 저절로 차는 에너지에 rate를 곱함
 portal:{name:'차원문',mana:5,el:'arcane',r:60,line:'#d9c8ff',fill:'#7a5fd077'}, // 내가 차지한 거점에 문을 열어, 다음 턴에 그 길의 유닛이 거점에서 출격. r: 고른 곳에서 길까지의 최대 거리
 surge:{name:'마력 폭주',count:4,r:0,line:'#9fb8ff',fill:'#5a6cff55'}, // 초월의 해왕성이 만드는 1회용 주문. 살 수 없음. 다음에 쓰는 주문 count종의 마나가 0 (S.p[side].free)
 forge:{name:'골렘 창조',mana:40,el:'arcane',r:130,ally:true,unit:'giantgolem',line:'#ffd27a',fill:'#c99b7866'}, // 범위 안의 아군 골렘을 모두 소모해 unit 하나로 합침
 meteor:{name:'유성 낙하',mana:80,el:'fire',r:110,dmg:200,fall:2,sparesBase:true,line:'#ff9d2e',fill:'#ff5a1e77'},
};
// 장인 아이템 (craft.js): 대기 칸에서 끌어다 배치한 유닛에게 줌. 유닛마다 ITEM_MAX개까지이고, 같은 것을 겹치면 효과가 더해짐
// drain: 기본 공격의 생명력 흡수, hp: 최대 체력, energy: 에너지 획득량, crit: 치명타 확률
const ITEM_MAX=2;
const ITEMS={
 // 학회의 공중부양 빗자루. COST에 가격이 있는 아이템은 상점에서 사고팔며, 대장간에서는 나오지 않음. air: 준 유닛이 공중 유닛이 됨. users: 줄 수 있는 유닛 (한 유닛에 하나만)
 skybroom:{name:'공중부양 빗자루',air:true,users:['adept','froster','pyro','mirror'],desc:'견습 법사, 서리 마법사, 화염 마법사, 거울 환술사가 타고 날아다님. 근접 유닛에게 공격받지 않고 목책을 넘어감'},
 itemsword:{name:'장인의 검',drain:.15,desc:'기본 공격으로 준 피해의 일부만큼 체력을 회복'},
 itemshield:{name:'장인의 방패',hp:.3,desc:'최대 체력이 늘어남'},
 itemstaff:{name:'장인의 지팡이',energy:.3,desc:'에너지를 더 빨리 얻음. 스킬이 있는 유닛에게만 줄 수 있음'},
 itembow:{name:'장인의 활',crit:.15,desc:'치명타 확률이 늘어남'}
};
const WALL_W=40,WALL_T=8; // 목책 너비와 두께의 절반
// 구매 버튼 설명. 고를 때 필요한 특징만 짧게 적고 자세한 수치는 적지 않음. 갈래, 마나, 재사용 대기, 해금 조건은 ui.js가 따로 붙임(tagsOf, needOf)
const DESC={
 // 왕국
 inf:'기본 병사',squire:'값싼 병사. 가까운 기사 학교에 들어가 다음 턴에 기사가 됨',archer:'뒤에서 쏘는 기본 사수',
 hero:'근처에서 적이 쓰러질 때마다 강해지고, 칙령을 완료하면 진화',sapper:'손상된 아군 설치물을 만나면 멈춰서 수리',
 knight:'튼튼하고, 공격받을 때마다 피해를 줄임',catapult:'느리지만 건물과 본부에 큰 피해',commander:'스킬: 잠시 주변 아군의 치명타 확률을 올리고 받는 피해를 줄임',
 king:'턴이 지날수록 더 많은 보병을 이끌고 출격',marshal:'공격받을수록 강해지고, 적을 처치하면 자신과 주변 기사를 회복. 살아 있는 동안에는 다시 출격하지 않음',
 artisan:'손상된 아군 건물을 만나면 옆에 붙어 수리. 멀쩡한 대장간을 만나면 들어가서 일함',mastersmith:'스킬: 앞쪽으로 불을 뿜어 적을 계속 태우고, 끝나면 장인 아이템 하나를 만듦',
 smithy:'장인 1명이 들어오면, 매 턴 낮은 확률로 유닛을 강화하는 장인 아이템을 만듦',
 royal:'총동원령으로 받은, 치명타 확률이 높은 보병. 출격한 턴에는 본부가 공격하지 못함',
 tower:'적을 한 명씩 공격',cannon:'사거리가 가장 길고, 맞은 적 주변에도 피해',flame:'앞쪽의 적을 한꺼번에 공격',
 supply:'매 턴 골드를 얻음',engineer:'매 턴 본부의 체력이 늘어남',school:'가까운 종자를 받아 다음 턴에 기사로 내보냄',
 wall:'적을 막음. 공중 유닛은 넘어감',rampart:'공중 유닛까지 막는 매우 튼튼한 벽',
 rush:'범위 안의 아군이 잠시 빨라짐',hold:'범위 안의 아군이 다다음 턴까지 멈추고 피해를 덜 받음',solo:'아군 1명에게 쓰러질 때까지 유지. 주변에 다른 아군이 없으면 받는 피해가 크게 줄고, 공격할 때 체력을 회복',
 whirl:'아군 근접 유닛 1명이 잠시 빨라지고, 빙글빙글 돌며 주변의 적을 모두 벰. 구조물에는 피해를 주지 못함',
 // 성국
 templar:'큰 방패를 든 튼튼한 병사',priest:'스킬: 가장 많이 다친 주변 아군을 회복',zealot:'적에게 닿으면 자폭해 주변에 큰 피해',paladin:'스킬: 자신의 체력을 회복',
 inquisitor:'스킬: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 얻어 한 번 쓸 수 있음. 다음 턴이 시작되면 사라짐',
 necro:'스킬: 가까운 무덤에서 해골 병사를 일으킴',angel:'근접 유닛에게 공격받지 않고 목책을 넘어감',
 seraph:'공중 유닛도 공격함. 스킬: 앞쪽에 칼을 떨어뜨려 적들에게 큰 피해',fallen:'스킬: 앞쪽 넓은 곳에 지옥불을 일으켜 계속 피해를 줌',
 statue:'맞은 적을 잠시 기절시킴. 사거리가 짧으니 길에 바짝 붙일 것',wardstone:'앞쪽 길에 적을 막는 결계를 만듦. 부서져도 얼마 뒤 다시 생김',
 prayer:'매 턴 신앙심을 얻음',altar:'매 턴 가장 가까운 아군 1명을 제물로 바침. \'강림 의식\' 계시에 필요',
 heal:'5초 뒤, 범위 안의 아군이 서서히 회복',recover:'아군 1명의 체력을 많이 회복',
 ascend:'무덤과 언데드를 정화해 신앙심을 얻고 본부를 회복. 아군 해골 병사도 피해를 받음',sanctum:'무덤을 8개 이상 소모해, 5초 뒤 아군을 계속 회복하는 성역을 만듦',
 banish:'언데드, 악마, 천사 적에게 큰 피해를 주고 기절시킴',nullify:'넓은 범위에서 적의 주문과 스킬 영역을 없애고, 잠시 상대가 주문을 쓸 수 없게 함',
 raise:'10초 뒤, 범위 안의 무덤을 모두 해골 병사로 일으킴',wither:'적 유닛 1명을 잠시 느리고 약하게 만듦',rot:'적 건물 1개가 잠시 더 큰 피해를 받음 (설치물 제외)',sacrifice:'아군 1명을 제물로 바쳐 신앙심을 얻음',
 dream:'범위 안의 적을 1턴 동안 재움. 피해를 받으면 깨어남',purge:'범위 안 적의 에너지를 없애고, 잠시 스킬을 쓰지 못하게 함',shield:'범위 안의 아군에게 방어막을 줌',
 // 학회
 adept:'빙결에 걸린 적에게 반드시 치명타를 주고, 그 주변에도 피해',spellblade:'아군이 주문을 쓸 때마다 에너지를 얻음. 스킬: 방어막을 얻고 치명타 확률이 계속 쌓임',
 manapot:'값싸고 약한 근접 유닛. 스킬: 우리 진영의 마나를 채움',
 golem:'체력이 높은 골렘',runegolem:'가까이에서 주문이 쓰이면 충전되고, 충전된 채로 쓰러지면 꼬마 골렘 2기로 나뉨',froster:'맞은 적에게 빙결을 걸어 느리게 함',
 gargoyle:'근접 유닛에게 공격받지 않고, 주문과 스킬의 피해도 받지 않음',pyro:'범위 피해와 화상. 빙결에 걸린 적에게 반드시 치명타를 주고, 건물에 더 큰 피해',mirror:'스킬: 가까운 아군의 환영을 만들어 대신 맞게 함',archmage:'서리(빙결), 화염(화상), 번개를 번갈아 사용. 번개를 쏠 때 잠시 큰 방어막을 얻음. 스킬: 내가 마지막으로 쓴 주문을, 마나가 들지 않는 1회용 주문으로 만듦',
 crystal:'맞은 적에게 화상을 입힘. 빙결에 걸린 적에게 반드시 치명타. 공중 유닛은 공격하지 못함',icespire:'맞은 적에게 빙결을 걸어 느리게 함',manawell:'매 턴 마나를 얻음',mercury:'매 턴 중첩이 쌓이고, 다 쌓이면 많은 골드를 얻음',uranus:'매 턴 수성, 금성, 화성, 목성, 토성을 강화함. 여러 채여도 겹치지 않음',neptune:'매 턴 낮은 확률로 1회용 주문 \'마력 폭주\'를 만듦',pluto:'공격하지 않고 적 본부로 나아가며, 주변의 모든 적에게 별똥별을 떨어뜨림. 근처에서 적 유닛이 쓰러지면 마나를 얻음. 살아 있는 동안에는 다시 출격하지 않음',surge:'다음에 쓰는 서로 다른 주문 4종의 마나 소모가 없어짐',jupiter:'넓은 범위의 아군 건물과 설치물에 보호막을 줌. 매 턴 다시 채워지고, 여러 채여도 겹치지 않음',saturn:'매 턴 적 본부에 운석을 떨어뜨림. 피해를 입힐 때마다 다음 운석이 계속 강해짐',runewall:'근접 공격을 한 적에게 피해를 되돌려 주고, 공격받을 때마다 마나를 얻음. 주문을 쓰면 체력을 회복. 공중 유닛은 넘어감',
 fire:'시야가 닿는 곳에 떨어지는 범위 피해와 화상. 건물과 빙결에 걸린 적에게 더 강함. 떨어지기 전에 시야가 사라지면 취소됨',meteor:'잠시 뒤 떨어져 넓은 범위에 매우 큰 피해와 화상. 본부에는 피해 없음',
 firewall:'3초 이상 시야가 이어진 길 위에 잠시 뒤 불길을 세워, 지나가는 적 유닛에게 계속 피해와 화상을 줌',blizzard:'한동안 눈보라가 남아, 안에 있는 적 유닛과 구조물에게 계속 피해와 빙결을 줌',ignite:'아군 1명의 무기에 잠시 불을 붙임. 공격받은 적은 화상을 입어 계속 불타고 회복량이 줄어듦. 구조물과 빙결에 걸린 적은 더 큰 피해를 받음',freeze:'적 유닛 1명을 얼려 잠시 움직이지 못하게 함',chain:'적 유닛 5명까지 번지는 번개',bolt:'약하지만 싼 한 발. 같은 속성을 이어 쓸수록 피해가 2배씩 커짐',
 haste:'아군 1명의 이동, 공격, 에너지 회복이 잠시 두 배로 빨라짐',push:'범위 안의 아군을 잠시 뒤 다른 길로 순간이동',portal:'내가 차지한 거점에 열면, 다음 턴에 그 길의 유닛이 거점에서 출격',forge:'범위 안의 골렘을 모두 합쳐 거대 골렘을 만듦. 많이 합칠수록 강함',
 // 연합
 hound:'2마리가 함께 다님. 출격한 뒤 처음 문 적을 사냥감으로 표시',gladeguard:'원거리 공격으로 받는 피해가 적고, 다른 근접 유닛보다 사거리가 김',thornsprite:'쓰러진 자리의 길옆에, 아군이 숨어들 수 있는 덤불이 잠시 자람',
 gladebow:'스킬: 앞쪽의 적을 모두 꿰뚫는 화살을 쏘고 사냥감으로 표시',rogue:'은신한 채 출격해 적 유닛을 기습. 적을 처치하면 금방 다시 숨음',
 // 자유 도시 연합 (보류 중)
 pike:'다른 근접 유닛보다 사거리가 김',musket:'느리지만 한 발이 강함',sailor:'스킬: 원거리 적 1명을 갈고리로 끌어옴',duelist:'같은 적을 때릴수록 강해짐',fieldgun:'사거리가 긴 범위 공격. 건물에 더 큰 피해',
 balloon:'지상의 적에게 폭탄을 떨어뜨림. 공중 유닛은 공격하지 못함',admiral:'스킬: 적이 가장 많이 모인 곳을 포격',watch:'두 명을 동시에 공격',beacon:'시야가 넓고, 주변 원거리 아군의 사거리를 늘림',inn:'매 턴 1티어 유닛 1명이 무작위로 출격',
 market:'매 턴 골드를 얻음. 라운드 중에도 유닛이 비싸지지 않음',powder:'부서지면 폭발해 주변의 적에게 피해. 공중 유닛은 넘어감',net:'범위 안의 적을 느리게 하고 공중 유닛을 떨어뜨림',landing:'시야가 닿는 길 위에 장창 방패병 2명을 내려보냄'
};
const ENERGY={max:100,regen:2}; // 유닛의 에너지: 최대치, 1초마다 저절로 차는 양. 스킬이 있는 모든 유닛에 똑같이 적용
// 피해 굴림 (game.js의 rollHit, rollSave, dice). 적힌 피해는 평균값이고, 굴림마다 평균이 그대로 유지되도록 확률을 맞춰 둠. 하나를 바꾸면 나머지도 맞출 것
// 1) 공격은 명중 굴림: miss 확률로 빗나감(0배), 강타(hard배), 치명타(crit배, 확률은 CRIT). 유닛은 -10%+20%x.5=0, 건물과 본부는 -10%+10%x.5+5%=0
// 2) 주문, 스킬, 폭발, 불은 저항 굴림: 저항(low배)과 약점(high배)이 save의 확률로 하나씩
// 3) 그 뒤 피해 굴림: 6면 주사위 2개의 합 / 7 (0.29~1.71배, 평균 1)
const ROLL={miss:.1,hard:1.5,hardUnit:.2,hardTower:.1,crit:2,save:.25,low:.5,high:1.5};
const AGGRO=120,CRIT=.05;
const CHILL={time:3,move:.7,slow:.8}; // 빙결: 지속 시간(초), 이동 속도 배수, 공격 속도 배수. 구조물에도 걸리지만 느려지지는 않음
// 화상: 화염 마법사의 공격, 대마법사의 화염, 화염 주문, 점화를 받은 유닛의 공격에 맞으면 걸림. time초 동안 1초마다 dmg(구조물과 본부에는 raze), 빙결에 걸린 적에게는 vsChill배. heal: 걸린 동안 받는 회복량 배수. 겹치지 않고 시간만 다시 셈
const BURN={time:3,dmg:5,raze:10,vsChill:2,heal:.5};
const EMBER={dmg:10,r:60}; // '화염 숙련'의 보상: 화상이 끝날 때의 폭발 피해와 범위
const FROST={mana:.8,rate:.1,stun:1}; // '냉기 통달'의 보상: 냉기 주문의 마나 배수, 적 유닛을 빙결시킬 때 기절시킬 확률과 시간(초)
const MANA_FLOW={below:50,mana:10}; // '마나 순환'의 보상: 턴이 시작될 때 마나가 below 이하이면 더 얻는 마나
const CRIT_BOOST=1.25; // '주문 극대화'의 보상: 치명타 피해에 곱하는 값
const GAP_MAX=120; // 본부와 드래곤을 공격할 수 있는 최대 거리. 반격받지 않는 곳에서 때리지 못하게 함
const TURN_GOLD=20,RUSH_PRICE=110; // 매 턴 시작에 양쪽이 받는 골드, 라운드 중 유닛과 주문의 가격(원래 가격의 %)
const SPELL_MAX=6; // 한 진영이 한 게임에서 쓸 수 있는 주문의 종류 수 (1회용 주문은 제외). 실제 제한은 spellMax로 구할 것
const CONDENSE={spells:12,mana:150}; // '마나 압축'의 보상: 늘어난 주문 종류 제한과 마나 최대치
const MARCH_SPEED=2; // 마지막 턴에 한쪽이 전멸하고 남은 유닛이 이동만 할 때의 배속 (고른 배속에 곱함)
const BASE_GUN={atk:80,cd:1,range:200}; // 본부의 공격. 사거리는 투석기가 본부를 때리는 거리(중심 사이 184)보다 길어야 함
const DRAGON={x:FAR,y:FAR,r:30,hp:1200,atk:50,cd:1,range:120};
const CHEST_GOLD=1000,CHEST_SIGHT=150;
const SPELL_SHOW=1; // 주문을 썼을 때 범위가 보이는 시간(초). 배속과 관계없이 같음
// 연합의 규칙 (hunt.js)
const VEIL={again:3,quick:1,tower:100,base:200,ambush:6}; // 은신: 드러난 뒤 다시 숨을 수 있을 때까지의 시간, 도적이 적을 처치했을 때의 그 시간, 적 건물과 본부에서 드러나는 거리, 기습을 다시 할 수 있을 때까지의 시간
const PREY={time:6,crit:.15}; // 사냥감: 지속 시간, 연합 유닛의 공격에 맞을 때 더해지는 치명타 확률
const BUSH={r:40,off:75,after:3,max:12}; // 덤불: 반지름, 길 가운데에서 덤불 가운데까지의 거리, 나온 뒤에도 은신이 이어지는 시간, 한 진영의 최대 수
const VISION={base:320,building:230,unit:200};
