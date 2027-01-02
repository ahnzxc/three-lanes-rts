if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 온라인 대전(PvP). PeerJS의 공개 중개 서버로 상대를 찾고, 찾은 뒤에는 두 브라우저가 직접 연결됨
// 방장(host)만 게임을 계산하고(내가 0번, 상대가 1번 진영), 참가자(guest)는 명령을 보내고 받은 상태를 그리기만 함
// 참가자도 자기가 왼쪽 아래 0번 진영으로 보이도록, 방장이 진영을 바꾸고 좌표의 x와 y를 맞바꿔 보냄.
// 이렇게 뒤집으면 두 본부만 자리를 바꾸고 길 번호와 드래곤의 위치는 그대로임
const LOBBY='threelane-autobattle-v331-'; // 수치나 주고받는 형식을 바꾸면 v 뒤의 숫자를 올릴 것 (버전이 다른 사람과 만나지 않게)
const SLOTS=4,SEND_MS=100,LOST_MS=12000;
// job: 상대 찾기를 취소하면 늘어나서 이전 시도가 모두 무효가 됨. seq: 내가 보낸 명령 수, ack: 방장이 처리한 명령 수
const NET={role:null,conn:null,peer:null,job:0,seq:0,ack:0,sent:0,heard:0};
const has=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
const netSend=m=>{if(NET.conn&&NET.conn.open)NET.conn.send(JSON.stringify(m))};
const parse=s=>{try{const m=JSON.parse(s);return m&&typeof m=='object'?m:{}}catch(e){return{}}};
function dropPeer(){const p=NET.peer;NET.peer=null;if(p)p.destroy()}
function leaveNet(){NET.job++;NET.role=NET.conn=null;dropPeer()}

// 상대 찾기: 정해진 이름의 대기 자리를 차지해 보고, 이미 누가 있으면 그 사람에게 연결함
// room(방 코드)이 있으면 자리 이름에 코드가 들어가서, 같은 코드를 넣은 사람끼리만 만남
const cleanRoom=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12),ROOM_MIN=4;
function findMatch(nation,status,room=''){
 leaveNet();
 const place=LOBBY+(room?'room-'+room+'-':'');
 const job=NET.job,alive=p=>job===NET.job&&!NET.conn&&(!p||NET.peer===p);
 const again=(n,ms)=>setTimeout(()=>{if(alive())claim(n)},ms+Math.random()*700);
 function claim(n){
  dropPeer();n%=SLOTS;const p=NET.peer=new Peer(place+n);
  p.on('open',()=>{
   if(!alive(p))return;status(room?'방 코드 '+room+'\n같은 코드를 입력한 상대를 기다리는 중입니다…':'접속한 다른 플레이어를 기다리는 중입니다…');
   if(n>0)setTimeout(()=>{if(alive(p))claim(0)},10000+Math.random()*5000); // 앞자리에서 기다리는 사람과 엇갈리지 않게
  });
  p.on('connection',c=>c.on('data',s=>{
   const m=parse(s);
   if(NET.conn===c){hostGot(m);return}
   if(m.t!='hello')return;
   if(!alive(p)||!PLAYABLE.includes(m.nation)){c.send(JSON.stringify({t:'busy'}));return}
   NET.conn=c;NET.role='host';NET.ack=NET.sent=0;NET.heard=performance.now();
   c.on('close',lost);c.on('error',lost);
   netSend({t:'start',nation});begin(nation,m.nation,true);p.disconnect(); // 대기 자리를 비워 줌. 상대와의 연결은 유지됨
  }));
  p.on('error',e=>{if(!alive(p))return;if(e.type=='unavailable-id')join(n);else{status('연결 서버에 닿지 못했습니다. 다시 시도하는 중입니다…');again(0,3000)}});
  p.on('disconnected',()=>{if(alive(p))again(0,1500)});
 }
 function join(n){
  dropPeer();const p=NET.peer=new Peer();
  status('다른 플레이어에게 연결하는 중입니다…');
  setTimeout(()=>{if(alive(p))claim(n+1)},9000); // 자리 주인이 응답하지 않으면 다음 자리로
  p.on('open',()=>{
   if(!alive(p))return;const c=p.connect(place+n,{reliable:true});
   c.on('open',()=>c.send(JSON.stringify({t:'hello',nation})));
   c.on('data',s=>{
    const m=parse(s);
    if(NET.conn===c){guestGot(m);return}
    if(!alive(p))return;
    if(m.t=='busy')again(0,300);
    if(m.t=='start'&&PLAYABLE.includes(m.nation)){
     NET.conn=c;NET.role='guest';NET.seq=NET.sent=0;NET.heard=performance.now();
     c.on('close',lost);c.on('error',lost);begin(nation,m.nation,true)}
   });
  });
  p.on('error',()=>{if(alive(p))again(0,500)});
 }
 claim(0);
}
function lost(){
 if(!NET.conn)return;NET.conn=null;dropPeer();
 if(S.pvp)chatLine(null,'상대와의 연결이 끊어졌습니다.');
 if(S.pvp&&!S.over)gameOver('상대와의 연결이 끊어졌습니다');
}
addEventListener('pagehide',()=>{lost();dropPeer()}); // 창을 닫으면 상대에게 바로 알려지도록 연결을 끊음
// 매 프레임 부름: 방장은 상태를, 참가자는 살아 있다는 신호를 보냄
function netTick(now){
 if(!NET.conn)return;
 if(now-NET.heard>LOST_MS){lost();return}
 if(now-NET.sent<(NET.role=='host'?SEND_MS:2000))return;
 NET.sent=now;
 if(NET.role=='guest')netSend({t:'ping'});
 else{const d=NET.conn.dataChannel;if(!d||d.bufferedAmount<300000)netSend(snapshot())} // 밀려 있으면 건너뜀
}

// 내 조작. 참가자는 화면에 바로 반영하고 방장에게도 알림(방장의 답이 오면 그 상태로 맞춰짐)
function order(m){NET.seq++;netSend({t:'cmd',n:NET.seq,...m})}
const isGuest=()=>NET.role=='guest';
const act={
 buy(k){if(!isGuest())return tradeBuy(0,k);if(!canBuy(0,k))return false;order({c:'buy',k});return true},
 unit(u,p){const ok=placeUnit(0,u,p);if(ok&&isGuest())order({c:'unit',id:u.id,x:p.x,y:p.y});return ok},
 tower(t,p){const ok=placeTower(t,p);if(ok&&isGuest())order({c:'tower',id:t.id,x:p.x,y:p.y});return ok},
 plan(t,p){const ok=movePlan(t,p);if(ok&&isGuest())order({c:'plan',id:t.id,x:p.x,y:p.y});return ok}, // 라운드 중에 아직 짓지 않은 건물의 자리만 옮김
 undo(id){if(!isGuest())return undoTrade(0,id);order({c:'undo',id});return true}, // 구매와 판매 되돌리기 (undo.js)
 mend(id){if(!isGuest())return mendRuin(0,id);const o=S.p[0].ruins.find(o=>o.id===id);if(!o||ruinNo(0,o))return false;order({c:'mend',id});return true}, // 부서진 건물 복구
 sell(o){const ok=isGuest()?sell(0,o):tradeSell(0,o);if(ok&&isGuest())order({c:'sell',id:o.id,k:SPELLS[o.kind]?o.kind:undefined});return ok},
 board(u,w){const ok=board(0,u,w);if(ok&&isGuest())order({c:'board',id:u.id,to:w.id});return ok}, // 수송 마차
 unload(u){if(!isGuest())return unload(0,u);if(!canUnload(0,u))return false;order({c:'unload',id:u.id});return true},
 perch(o,t){const ok=setPerch(0,o,t);if(ok&&isGuest())order({c:'perch',id:o.id,to:t.id});return ok}, // 매 홰를 건물에 닮
 item(o,u){const ok=equip(0,o,u);if(ok&&isGuest())order({c:'item',id:o.id,to:u.id});return ok}, // 장인 아이템
 merge(a,b){const ok=mergeGear(0,a,b);if(ok&&isGuest())order({c:'merge',id:a.id,to:b.id});return ok},
 mergeAll(){const n=mergeAll(0);if(n&&isGuest())order({c:'mergeAll'});return n},
 fillGear(){const n=fillGear(0);if(n&&isGuest())order({c:'fillGear'});return n},
 cast(k,x,y,i,to,ids){const ok=cast(0,k,x,y,i,to,ids);if(ok&&isGuest())order({c:'cast',k,x,y,i,to,ids});return ok},
 tactic(k,x=0,y=0){
  if(isGuest()&&TACTICS[k].toggle){if(!canMuster(0))return false;order({c:'tactic',k,x,y});return true} // 왕실 보병의 번호는 방장이 정함
  const ok=command(0,k,x,y);if(ok&&isGuest())order({c:'tactic',k,x,y});return ok},
 quest(k){if(!isGuest())return startQuest(0,k);if(!canQuest(0,k))return false;order({c:'quest',k});return true},
 quit(k){if(!isGuest())return quitQuest(0,k);if(!canQuit(0,k))return false;order({c:'quit',k});return true},
 edict(k){if(!isGuest())return switchEdict(0,k);if(!S.p[0].quests[k]?.done)return false;order({c:'edict',k});return true},
 resetWorthier(){if(!isGuest())return resetWorthier(0);order({c:'resetWorthier'});return true},
 path(k){if(!isGuest())return choosePath(0,k);if(!canPath(0,k))return false;order({c:'path',k});return true}, // 나타나는 맹세는 방장이 정함
 reroll(k){if(!isGuest())return rerollVow(0,k);if(!canReroll(0,k))return false;order({c:'reroll',k});return true}, // 무엇으로 바뀌는지는 방장이 정함
 miracle(k,x=0,y=0){const ok=useMiracle(0,k,x,y);if(ok&&isGuest())order({c:'miracle',k,x,y});return ok},
 trove(k){const ok=pickTrove(0,k);if(ok&&isGuest())order({c:'trove',k});return ok}, // 용의 보물
 reward(id){if(!isGuest())return useReward(0,id);const o=S.p[0].rewards.find(r=>r.id===id);if(S.phase!='round'||S.over||!o||o.k!='gnawer'&&S.p[0].troveWait>0)return false;order({c:'reward',id});return true}, // 드래곤·비늘갉이 보상 사용
 cash(t){if(!isGuest())return cashWorkshop(0,t);if(!canCash(0,t))return false;order({c:'cash',id:t.id});return true}, // 연금술 공방 꺼내기
 envoy(t){if(!isGuest())return sendEnvoy(0,t);if(!canEnvoy(0,t))return false;order({c:'envoy',id:t.id});return true}, // 세관의 원정 수레 강화
 hire(t){if(!isGuest())return hireMerc(0,t);const no=hireNo(0,t);if(no){say(no);return false}order({c:'hire',id:t.id});return true}, // 용병 캠프 고용
 planet(r,k){const ok=setPlanet(0,r,k);if(ok&&isGuest())order({c:'planet',id:r.id,k});return ok}, // 천구 거상가 들 행성 고르기
 smithyWant(t,v){if(!isGuest())return setSmithyWant(0,t,v);if(!t||!BUILDINGS[t.kind].work)return false;order({c:'smithyWant',id:t.id,v:v?1:0});return true}, // 대장간 장인 배치 토글
 ossuaryWant(t,v){if(!isGuest())return setOssuaryWant(0,t,v);if(!t||!BUILDINGS[t.kind].ossuary)return false;order({c:'ossuaryWant',id:t.id,v:v?1:0});return true}, // 납골당 무덤 사용 토글
 borrowWant(r,v){if(!isGuest())return setBorrow(0,r,v);if(!r||!isStudent(r))return false;r.want=v?1:0;order({c:'borrowWant',id:r.id,v:v?1:0});return true}, // 내일을 빌리기 켜고 끄기
 mimic(t,k){if(!isGuest())return setMercury(0,t,k);if(!t||t.kind!='mercury'||t.lane===null)return false;order({c:'mimic',id:t.id,k});return true}, // 소통의 수성 흉내 행성 고르기
 market(i){if(!isGuest())return buyMarket(0,i);if(!canBuyMarket(0,i))return false;order({c:'market',i});return true}, // 숲속 교역소 구매
 ready(){
  if(!S.pvp){startRound();return}
  const v=!S.ready[0];if(isGuest()){S.ready[0]=v;order({c:'ready',v})}else setReady(0,v)}
};
// 방장이 참가자의 명령을 받음. 믿을 수 없는 입력이므로 값과 규칙을 모두 다시 확인
function hostGot(m){
 NET.heard=performance.now();if(m.t=='chat')chatGot(m.m);if(m.t!='cmd')return;
 NET.ack=+m.n||0;if(S.over)return;
 const P=S.p[1],at={x:m.y,y:m.x},ok=Number.isFinite(m.x)&&Number.isFinite(m.y); // 뒤집힌 좌표를 되돌림
 if(m.c=='buy')tradeBuy(1,m.k);
 else if(m.c=='undo')undoTrade(1,m.id);
 else if(m.c=='mend')mendRuin(1,m.id);
 else if(m.c=='trove')pickTrove(1,m.k);
 else if(m.c=='reward')useReward(1,m.id);
 else if(m.c=='quest'){if(has(QUESTS,m.k))startQuest(1,m.k)}
 else if(m.c=='quit'){if(has(QUESTS,m.k))quitQuest(1,m.k)}
 else if(m.c=='edict'){if(has(QUESTS,m.k))switchEdict(1,m.k)}
 else if(m.c=='resetWorthier')resetWorthier(1);
 else if(m.c=='path')choosePath(1,m.k);
 else if(m.c=='reroll'){if(has(QUESTS,m.k))rerollVow(1,m.k)}
 else if(m.c=='ready')setReady(1,!!m.v);
 else if(m.c=='sell'){const o=has(SPELLS,m.k)?{kind:m.k}:[...P.roster,...P.towers,...P.items].find(o=>o.id===m.id);if(o)tradeSell(1,o)}
 else if(m.c=='item'){const o=P.items.find(o=>o.id===m.id),u=P.roster.find(u=>u.id===m.to);if(o&&u)equip(1,o,u)}
 else if(m.c=='perch')setPerch(1,P.items.find(o=>o.id===m.id),P.towers.find(t=>t.id===m.to));
 else if(m.c=='merge')mergeGear(1,P.items.find(o=>o.id===m.id),P.items.find(o=>o.id===m.to));
 else if(m.c=='mergeAll')mergeAll(1);
 else if(m.c=='fillGear')fillGear(1);
 else if(m.c=='board'){const u=P.roster.find(u=>u.id===m.id),w=P.roster.find(u=>u.id===m.to);if(u&&w)board(1,u,w)}
 else if(m.c=='unload')unload(1,S.units.find(u=>u.id===m.id));
 else if(m.c=='cash'){const t=P.towers.find(t=>t.id===m.id);if(t)cashWorkshop(1,t)}
 else if(m.c=='envoy'){const t=P.towers.find(t=>t.id===m.id);if(t)sendEnvoy(1,t)}
 else if(m.c=='hire'){const t=P.towers.find(t=>t.id===m.id);if(t)hireMerc(1,t)}
 else if(m.c=='planet')setPlanet(1,P.roster.find(r=>r.id===m.id),m.k===null||MIMIC_LIST.includes(m.k)?m.k:null);
 else if(m.c=='smithyWant'){const t=P.towers.find(t=>t.id===m.id);if(t)setSmithyWant(1,t,!!m.v)}
 else if(m.c=='ossuaryWant'){const t=P.towers.find(t=>t.id===m.id);if(t)setOssuaryWant(1,t,!!m.v)}
 else if(m.c=='borrowWant')setBorrow(1,P.roster.find(r=>r.id===m.id),!!m.v);
 else if(m.c=='mimic'){const t=P.towers.find(t=>t.id===m.id);if(t)setMercury(1,t,m.k===null||has(BUILDINGS,m.k)?m.k:null)}
 else if(m.c=='market'){if(Number.isInteger(m.i))buyMarket(1,m.i)}
 else if(!ok)return;
 else if(m.c=='unit'){const u=P.roster.find(u=>u.id===m.id);if(u&&!locked())placeUnit(1,u,at)}
 else if(m.c=='plan'){const t=P.towers.find(t=>t.id===m.id);if(t&&ok)movePlan(t,at)}
 else if(m.c=='tower'){const t=P.towers.find(t=>t.id===m.id);if(t&&!BUILDINGS[t.kind].summon)placeTower(t,at)}
 else if(m.c=='cast'&&has(SPELLS,m.k)&&Number.isInteger(m.i))cast(1,m.k,at.x,at.y,m.i,m.to,m.ids);
 else if(m.c=='miracle'&&has(MIRACLES,m.k))useMiracle(1,m.k,at.x,at.y);
 else if(m.c=='tactic')command(1,m.k,at.x,at.y);
}

// 방장 → 참가자: 참가자 쪽에서 본 상태. 참가자의 시야 밖에 있는 것은 보내지 않음
const r1=v=>Math.round(v*10)/10;
function snapshot(){
 const w=eyes(1),see=o=>seenBy(w,o),me=S.p[1],foe=S.p[0],seen=o=>o.side===1||see(o);
 const XY=o=>[r1(o.y),r1(o.x)],stale=new Set(S.fx.filter(f=>f.clash).slice(0,-80)); // stale: 큰 난전에서 보내는 양이 너무 커지지 않게, 타격 이펙트는 최근 80개까지만 보냄
 const tower=t=>[t.id,t.kind,t.lane,...XY(t),r1(t.hp),t.max,r1(t.cd),t.dir?[-t.dir.y,-t.dir.x]:0,t.aim&&t.aim.hp>0?XY(t.aim):0,t.side===1&&t.pupils||0,t.rot>0?1:0,t.chill>0?1:0,t.flame>0?1:0,(t.side===1||doomOf(t)||BUILDINGS[t.kind].gate)&&t.stock||0,r1(t.shield||0),t.shift?1:0,t.home?[...XY(t.home),t.fighting?1:0]:0,t.heat||0,t.pour&&S.phase=='round'?XY(t.pour):0,r1(t.charge||0),t.numb>0?1:0,t.build===2?4:t.build?t.brace>0?5:t.struck>0?2:1:t.side===1&&t.struck>0?3:0,t.side===1&&t.paid||0,t.side===1&&t.ghost?1:0,t.side===1&&t.order?1:0,t.as||0,t.side===1?(BUILDINGS[t.kind].ossuary?(t.want===0?0:1):(t.want||0)):0,t.full>0?r1(t.full):0,t.haste>0?1:0,t.side===1?Math.round(t.gauge||0):0,t.tuned?1:0,t.march?[r1(t.march.t),r1(t.march.walk),r1(t.march.dir.y),r1(t.march.dir.x),t.march.stop?1:0]:0,r1(t.demolish||0),t.converted?1:0,t.convert?[1-t.convert.by,r1(t.convert.t),r1(t.convert.brk)]:0,t.side===1?r1(t.brood||0):0,t.blind?1:0,r1(t.wept||0),r1(t.wind||0),t.envoy?1:0,t.study||0,r1(t.cast>0?t.cast:0),t.iso>0?t.booked>0?-Math.max(.1,r1(t.iso)):1:0,r1(t.melt||0),r1(t.rite||0),t.side===1?Math.round(t.sum||0):0,t.kin?1:0,r1(t.vowed||0),r1(t.elw||0),t.fissure>0?1:0,t.side===1&&t.remade||0,t.side===1&&t.guest||0,t.side===1&&t.hired?1:0,t.perch?[t.perch.id,t.perch.down?1:0,t.perch.out?1:0,Math.round(t.perch.hp*100)]:0]; // iso: 책갈피의 봉인은 남은 시간을 음수로 보냄. guest: 이번 턴의 용병은 그 진영만 앎. // 상대 학교에 들어간 종자 수와 공방의 중첩은 알려 주지 않음
 const side=(P,mine)=>({nation:P.nation,stacks:P.stacks,rank:P.rank,disarm:P.disarm?1:0,wall:Math.round(P.wall),flank:(mine||see(P.base))&&baseFlanked(P.base.side)?1:0,oath:P.oath||0,devout:P.devout||0,smiteT:r1(P.smiteT||0),eye:r1(P.eye),blood:r1(P.blood),sun:P.sun?r1(P.sun):0,genesis:mine||see(P.base)?r1(P.genesis):0,omen:!mine&&(NATIONS[P.nation].miracles&&!hasForbidden(P.base.side)&&P.faith>=MIRACLE_COST||NATIONS[P.nation].mana&&P.mana>=MANA_WARN)?1:0,bomen:!mine&&NATIONS[P.nation].miracles&&hasForbidden(P.base.side)&&(P.crimson||0)>=BEAST_COST?1:0,hp:r1(P.base.hp),max:P.base.max,flame:P.base.flame>0&&(mine||see(P.base))?1:0,lock:P.lock.on?1:0,lockT:mine?r1(P.lock.t):0,
  roster:(mine?P.roster:[]).map( // 상대의 대기 중 유닛은 시야 안이어도 알려 주지 않음
u=>[u.id,u.kind,u.lane,...XY(u),u.paid??COST[u.kind],(u.items||[]).map(o=>[o.id,o.kind,o.free?1:0]),u.ride||0,u.debt?1:0,u.want===0?0:1,u.planet||0]),
  towers:P.towers.filter(t=>mine||t.lane!==null&&(see(t)||t.converted||t.convert)).map(tower)});
 return{t:'state',ack:NET.ack,round:S.round,turn:S.turn,time:r1(S.t),phase:S.phase,fast:S.fast?1:0,ready:[S.ready[1],S.ready[0]],
  over:S.over?(S.winWhy=='rapture'?S.lose[0]?'구원의 날로 승리':'적의 구원의 날로 패배':S.lose[0]&&S.lose[1]?'무승부':S.lose[0]?'승리!':'패배'):0,winWhy:S.winWhy||null,martyrG:me.martyrG||0,offerMax:me.offerMax||0,bahaBack:me.bahaBack||0,eggHatched:me.eggHatched?1:0,jester:me.jester?1:0,
  posts:S.posts.map(p=>p.known[1]===null?null:1-p.known[1]),runs:S.posts.map(p=>p.known[1]!==null&&p.paid===p.owner?p.run:0),turret:[S.turret.owner===null?null:1-S.turret.owner,r1(S.turret.wait||0)],market:{open:S.market.open?1:0,slots:S.market.slots.map(s=>s?[s.kind,s.sold?1:0]:0)},bag:me.bag.map(o=>[o.id,o.k]),rewards:me.rewards.map(o=>[o.id,o.k]),troveWait:me.troveWait||0,horn:r1(me.horn||0),ink:me.ink?1:0,braceNext:me.braceNext?1:0,bonds:me.bonds.map(b=>[b.left,b.gold]),p:[side(me,true),side(foe,false)],gold:me.gold,alchGold:me.alchGold||0,undo:undoView(1),grown:r1(me.grown),grace:me.grace,verdict:me.verdict,mana:me.mana,spent:me.spent,dreamt:me.dreamt?1:0,last:me.last,prior:me.prior,heat:me.heat,spells:Object.fromEntries(Object.entries(me.spells).map(([k,l])=>[k,l.map(r1)])),casts:me.casts,spellPaid:me.spellPaid,studied:me.studied?1:0,edict:me.edict,edictNext:me.edictNext,edictRound:me.edictRound||0,gift:me.gift,tried:me.tried,quests:me.quests,faith:me.faith,crimson:Math.floor(me.crimson||0),path:me.path,vows:me.vows,reroll:me.reroll,boons:me.boons,foeQuests:foeView(foe).quests,foeBoons:foeView(foe).boons,foeSpells:Object.keys(SPELLS).filter(k=>foe.spells[k].length),foeCasts:foe.casts,foeTried:foe.tried,foeLoan:foe.loan,foeLog:foe.log,came:me.came,foeCame:foe.came,muster:me.muster,fell:me.fell?1:0,gates:me.gates,loan:me.loan,surge:me.surge?1:0,free:me.free,peace:[me.modgate?1:0,me.capped?1:0,r1(me.fine),me.modLane],items:me.items.map(o=>[o.id,o.kind,o.free?1:0]),hoard:me.hoard,spied:me.spied.map(e=>[e.kind,...XY(e)]),nest:S.nest,flights:S.flights.filter(seen).map(f=>[f.id,1-f.side,...XY(f),f.dy||0,f.dx||0]),tides:S.tides.map(f=>[f.id,1-f.side,f.lane,r1(len(f.lane)-f.s)]),
  ruins:me.ruins.map(o=>[o.id,o.kind,o.lane,...XY(o)]),fallen:me.fallen.map(t=>t.kind), // hoard: 상대가 뽑은 카드는 알려 주지 않음. // omen: 상대가 기적을 쓸 수 있는지만 알려 주고 신앙심의 양은 알려 주지 않음. 상대에게 켜 둔 총동원령은 알려 주지 않음 (본부가 공격하지 못하는 것은 disarm으로 보임)
  units:S.units.filter(seen).map(u=>[u.id,u.kind,1-u.side,u.lane,...XY(u),r1(u.hp),r1(u.max),r1(u.cd),
   (u.fighting?1:0)|(u.chest?2:0)|(u.rush>0?8:0)|(u.sleep>0?16:0)|(u.stun>0?32:0)|(u.silence>0?64:0)|(u.miracle>0?128:0)|(u.chill>0?512:0)|(u.phantom&&u.side===1?1024:0)|(u.halt?16384:0)|(u.wither>0?32768:0)|(u.regen>0?65536:0)|(u.runed?131072:0)|(u.fix&&u.halt?262144:0)|(u.solo?524288:0)|(u.recover>0?1048576:0)|(u.whirl>0?2097152:0)|(u.breath>0?4194304:0)|(u.ignite>0?8388608:0)|(u.flame>0?16777216:0)|(u.root>0?33554432:0)|(u.haste>0?67108864:0)|(u.veil>0?134217728:0)|(u.prey>0?268435456:0)|(u.siphon>0?536870912:0)|(u.retreat?1073741824:0), // 상대의 환영은 알려 주지 않음
   u.face?XY(u.face):0,r1(u.energy||0),r1(u.aura||0),r1(u.shield||0),u.rage||0,u.count||0,u.items?u.items.map(o=>o.kind):0,u.edge||0,(u.net>0?1:0)|(u.plague>0?2:0)|(u.charge>0?4:0)|(u.dread>0?8:0)|(u.cowed>0?16:0)|(u.egg?32:0)|(u.cargo&&u.side===1?u.cargo.length<<6:0)|(u.hush>0?256:0)|Math.ceil(Math.max(0,u.bound||0))<<9|Math.ceil(Math.max(0,u.span||0))<<13|Math.min(3,u.duelCrit||0)<<18|(u.reborn||0)<<20|(u.seal||0)<<22|(u.tSlow>0?1:0)<<24|(u.tSlow>0?Math.round((u.tSlowRate||0)*100):0)<<25,r1(u.grab||0),u.swift>0?1:0,u.ringR||0,u.ate||0,r1(u.ateAge||0),(u.taunt>0?1:0)|(u.taunted>0?2:0)|(u.heirMark?4:0)|(u.heirDone?8:0)|(u.brand>0?16:0)|(u.iso>0?32:0)|(u.encase>0?64:0)|(u.dizzy>0?128:0)|(u.aimed?256:0)|(u.bitter>0?512:0)|(u.rime>0?1024:0)|(u.mirAura>0?2048:0)|(u.turned?4096:0)|(u.borrowed?8192:0)|(u.embered?16384:0),Math.round((u.hunger||0)*100),u.kind=='sixwing'?(u.wings??UNITS.sixwing.sixWings.count):0,u.wingSaved?1:0,r1(u.talion||0),r1(u.gild||0),u.atkPhantom&&u.side===1?1:0,(edictMarchOn(u)?1:0)|(edictHoldOn(u)?2:0)|(u.decree?4:0)|((u.royalLv||0)<<3),u.kind=='bahamut'?[Math.round(scaleCut(u)*100),r1(u.light>0?u.light:0),...(u.light>0?[Math.round(u.lightDir.y*1e3)/1e3,Math.round(u.lightDir.x*1e3)/1e3]:[])]:0,r1(u.defile>0?u.defile:0),u.bones||0,(u.guilt||0)|(u.stigma>0?4:0)|(u.fissure>0?8:0),r1(u.elw||0),r1(u.mirrorCd||0),u.merc>0?Math.max(.1,r1(u.merc)):0,isObs(u)?[u.carry||0,r1(u.orbit||0),u.ray&&u.ray.hp>0?u.ray.base?-1:u.ray.id:0,u.rayHeat||0,u.sunShots||0,u.ringUp||0]:0]), // 천구 거상: 든 행성, 다음 능력까지, 광선이 겨눈 것(-1은 본부)
  graves:S.graves.filter(seen).map(q=>[q.id,q.lane,...XY(q),q.side===1?q.kind:0,r1(q.sin||0)]), // 상대의 무덤에 누가 묻혔는지는 알려 주지 않음
  hells:S.hells.filter(seen).map(z=>[1-z.side,...XY(z),z.r,z.fault?9:z.pyre?8:z.blood?7:z.reap?6:z.oil?5:z.lava?4:z.ice?3:z.dir?2:z.quake?1:0,r1(z.t),z.blue?1:0,z.fault?z.to:-1]),
  rains:S.rains.filter(seen).map(z=>[z.id,1-z.side,...XY(z),z.r,r1(z.t),z.last?1:0]), // 오르트고래의 얼음비
  rifts:S.rifts.filter(z=>seen(z)||see(z.out)).map(z=>[z.id,1-z.side,z.lane,seen(z)?XY(z):0,[z.dir.y,z.dir.x],z.side===1||see(z.out)?XY(z.out):0,Math.round(z.t*100)/100,z.full,Math.round(z.left),z.by]), // 뫼비우스 궤도기구의 입구와 출구. 보이지 않는 쪽의 자리는 보내지 않음
  sanctums:S.sanctums.filter(seen).map(z=>[1-z.side,...XY(z),z.r]),
  gardens:(S.gardens||[]).map(z=>[z.id,1-z.side,...XY(z),z.r,z.seed?1:0,r1(z.t),z.hold,z.foes?1:0]),
 sings:(S.sings||[]).map(z=>[z.id,1-z.side,...XY(z),z.r,r1(z.t),z.full]),
  bushes:S.bushes.filter(seen).map(b=>[b.id,1-b.side,...XY(b),b.r]),
  falls:S.falls.filter(seen).map(f=>[f.id,1-f.side,...XY(f),f.t,f.k,...(f.units&&f.side===1?[f.to,f.units.map(u=>u.id)]:f.dmg?[null,null,f.dmg]:f.blue?[null,null,0,1]:[])]),
  drops:S.drops.map(f=>[f.id,1-f.side,f.lane,...XY(f),r1(f.t),f.full,f.ox!==undefined&&(f.side===1||see({x:f.ox,y:f.oy}))?[r1(f.oy),r1(f.ox)]:0]), // 꿈꾸는 별: 떨어질 자리는 안개 속이어도 알려 줌. 뛰어오른 자리는 시야 안일 때만
  hurls:S.hurls.filter(f=>f.side===1||see(f)||see({x:f.ox,y:f.oy})).map(f=>[f.id,1-f.side,f.kind,f.lane,...XY(f),r1(f.oy),r1(f.ox),Math.round(f.t*100)/100,f.full]), // 던져진 유닛: 출발, 도착, 남은 시간
  nulls:S.nulls.map(z=>[1-z.side,...XY(z),z.r,r1(z.t)]), // 참가자의 주문이 막히므로 안개 속이어도 알려 줌
  sights:S.sights.filter(z=>z.side===1).map(z=>[...XY(z),z.r,z.flare?1:0]),goals:S.units.filter(u=>u.side===1&&u.goal).map(u=>[u.id,...XY(u.goal)]), // 천체 관측과 정찰 신호탄: 밝혀진 곳과 구체의 목표는 그 진영만 앎
  orders:S.orders.filter(seen).map(o=>[1-o.side,...XY(o),o.r]),
  images:S.images.filter(seen).map(u=>[u.id,1-u.side,u.kind,...XY(u),XY(u.face),r1(u.life),u.breath>0?1:0,r1(u.light||0),u.lightDir?[u.lightDir.y,u.lightDir.x]:0]),
  horrors:S.horrors.filter(seen).map(h=>[h.id,...XY(h),r1(h.hp),h.max,r1(h.cd),XY(h.face),XY(h.home),(h.move?1:0)|(h.flame>0?2:0)]),
  pits:(S.pits||[]).filter(seen).map(p=>[1-p.side,...XY(p),r1(p.life),p.full]),
  smokes:(S.smokes||[]).filter(seen).map(k=>[1-k.side,...XY(k),k.r,r1(k.life),k.full]),
  wrecks:(S.wrecks||[]).filter(seen).map(w=>[w.kind,1-w.side,...XY(w),r1(w.life),w.full]),
  truces:(S.truces||[0,0,0]).map(r1),
  wastes:(S.wastes||[null,null,null]).map(w=>w&&w.t>0?[1-w.side,r1(w.t)]:0),
  fx:S.fx.filter(f=>!stale.has(f)&&(f.side===1||f.miracle||f.trove||f.wake||f.advent||f.rise||f.arrows||see(f)||f.tx!==undefined&&!f.salvo&&see({x:f.tx,y:f.ty}))).map(f=>{
   const o={...f,x:r1(f.y),y:r1(f.x)};if(f.tx!==undefined){o.tx=r1(f.ty);o.ty=r1(f.tx)}if(f.ax!==undefined){o.ax=r1(f.ay);o.ay=r1(f.ax)}
   if((f.miracle&&f.miracle!='genesis'||f.advent)&&f.side===0&&!see(f))o.x=o.y=null; // 기적을 쓴 것은 알려 주되, 안개 속이면 어디인지는 알려 주지 않음
   if(f.side!==undefined)o.side=1-f.side;if(f.clash){o.a=Math.round((Math.PI/2-f.a)*100)/100;for(const k of['life','full','lag'])if(f[k])o[k]=Math.round(f[k]*1000)/1000}return o}),
  dragon:S.dragon&&see(S.dragon)?[r1(S.dragon.hp),S.dragon.face?XY(S.dragon.face):0,S.dragon.flame>0?1:0,r1(S.dragon.energy),S.dragon.war===null?-1:r1(S.dragon.war),S.dragon.asleep?1:0,S.dragon.felled[1]?1:0,S.dragon.felled[0]?1:0]:0,
  drake:(q=>q?[Math.floor(q.n),Math.round(q.need)]:0)(drakeView(1)), // 용에게 준 피해는 그 진영의 것만
  dens:[1,0].map(i=>{const{beast:b,wait}=S.dens[i];return[b&&b.hp>0&&see(b)?[b.id,...XY(b),r1(b.hp),b.max,r1(b.cd),b.face?XY(b.face):0,(b.move?1:0)|(b.flame>0?2:0)|(b.blows?4:0)]:0,wait]}),eggs:S.eggs.filter(see).map(o=>[o.id,...XY(o)]),chest:S.chest&&see(S.chest)?XY(S.chest):0};
}
function guestGot(m){
 NET.heard=performance.now();
 if(m.t=='say')say(String(m.m));
 else if(m.t=='chat')chatGot(m.m);
 // 내가 방금 보낸 명령이 반영되기 전의 상태는 건너뜀 (놓은 유닛이 잠깐 되돌아가 보이지 않게)
 else if(m.t=='state'&&!S.over&&!(m.ack<NET.seq)){try{applyState(m)}catch(e){console.error(e)}}
}
// 받은 상태를 S에 옮김. 같은 id는 같은 객체를 계속 써야 3D 모형과 끌기가 이어짐
function applyState(m){
 const old=new Map();for(const list of[S.units,S.eggs,S.graves,S.flights,S.falls,S.drops,S.hurls,S.bushes,...S.p.flatMap(P=>[P.roster,P.towers,P.items])])for(const o of list)if(o.id)old.set(o.id,o);
 const get=(id,o)=>Object.assign(old.get(id)||{id:+id},o),pt=a=>a?{x:+a[0],y:+a[1]}:null;
 const quests=o=>Object.fromEntries(Object.keys(QUESTS).filter(id=>has(o,id)).map(id=>[id,{done:!!o[id].done,got:QUESTS[id].goals.map((g,i)=>+o[id].got[i]||0),...(EDICTS.includes(id)?{grow:+o[id].grow||0}:{})}])),boons=o=>Object.fromEntries(Object.keys(QUESTS).filter(id=>has(o,id)).map(id=>[id,+o[id]||0]));
 const gears=a=>(a||[]).filter(known(ITEMS)).map(([id,kind,free])=>get(id,{kind,lane:null,free:!!free})),lane=l=>l===null?null:l===0||l===1||l===2?l:1,known=kinds=>a=>has(kinds,a[1]);
 if(m.phase!=S.phase){sel=drag=null;aim=false}
 Object.assign(S,{round:+m.round,turn:+m.turn,t:+m.time,phase:m.phase=='round'?'round':'prep',fast:!!m.fast,ready:[!!m.ready[0],!!m.ready[1]],winWhy:m.winWhy||null});
 m.p.forEach((q,side)=>{
  const P=S.p[side];if(side>1)return;
  if(side){P.faith=q.omen?MIRACLE_COST:0;P.mana=q.omen?MANA_WARN:0;P.crimson=q.bomen?BEAST_COST:0} // 경고(miraclefx.js의 omenUi)에만 씀
  P.stacks=+q.stacks;P.eye=+q.eye||0;P.blood=+q.blood||0;P.sun=+q.sun||0;P.disarm=!!q.disarm;P.wall=Math.max(0,+q.wall||0);P.flank=!!q.flank;P.oath=+q.oath||0;P.devout=Math.max(0,Math.min(BUILDINGS.chapel.devout.max,+q.devout||0));P.smiteT=+q.smiteT||0;P.genesis=+q.genesis||0;P.rank=Math.max(0,Math.min(UNITS.hero.stack.names.length,Math.floor(+q.rank)||0));P.base.hp=+q.hp;P.base.max=+q.max;P.base.flame=q.flame?1:0;P.lock={on:!!q.lock,t:+q.lockT||0};
  P.roster=q.roster.filter(known(UNITS)).map(([id,kind,l,x,y,paid,items,ride,debt,want,planet])=>get(id,{planet:MIMIC_LIST.includes(planet)?planet:null,debt:!!debt,want:want?1:0,kind,lane:lane(l),x:+x,y:+y,paid:+paid,items:gears(items),ride:+ride||0}));
  P.towers=q.towers.filter(known(BUILDINGS)).map(([id,kind,l,x,y,hp,max,cd,dir,aimAt,pupils,rot,chill,flame,stock,shield,shift,home,heat,pour,charge,numb,build,paid,ghost,order,as,want,full,haste,gauge,tuned,march,demolish,converted,convert,brood,blind,wept,wind,envoy,study,cast,iso,melt,rite,sum,kin,vowed,elw,fissure,remade,guest,hired,perch])=>{const was=old.get(id),glide=was&&was.home&&Math.hypot(was.x-x,was.y-y)<60;return get(id,{kind,side,lane:lane(l),nx:+x,ny:+y,...(glide?{}:{x:+x,y:+y}),home:pt(home),fighting:!!(home&&home[2]),hp:+hp,max:+max,cd:+cd,r:22,outpost:!!BUILDINGS[kind]?.outpost,rot:rot?1:0,chill:chill?1:0,flame:flame?1:0,haste:haste?1:0,pupils:+pupils||0,stock:+stock||0,shield:+shield||0,shift:!!shift,heat:+heat||0,pour:pt(pour),charge:+charge||0,numb:numb?1:0,build:build==4?2:build==1||build==2||build==5?1:0,brace:build==5?1:0,struck:build==2||build==3?1:0,paid:+paid||0,ghost:!!ghost,order:!!order,as:has(BUILDINGS,as)?as:null,want:(BUILDINGS[kind].work||BUILDINGS[kind].ossuary)?(want===0?0:1):(has(BUILDINGS,want)?want:null),full:+full||0,gauge:+gauge||0,tuned:!!tuned,march:march?{t:+march[0]||0,walk:+march[1]||0,dir:{x:+march[2]||0,y:+march[3]||0},stop:!!march[4]}:null,demolish:+demolish||0,converted:!!converted,convert:convert?{by:convert[0]?1:0,t:+convert[1]||0,brk:+convert[2]||0}:null,brood:+brood||0,blind:!!blind,wept:+wept||0,wind:+wind||0,envoy:!!envoy&&!!BUILDINGS[kind].up,study:study&&typeof study=='object'?Object.fromEntries(Object.entries(study).filter(([k])=>has(UNITS,k)).map(([k,n])=>[k,+n||0])):null,cast:+cast||0,iso:iso<0?-iso:iso?1:0,booked:iso<0?SPELLS.bookmark.time:0,guest:has(UNITS,guest)?guest:null,hired:!!hired,perch:Array.isArray(perch)?{id:+perch[0],kind:'perch',lane:null,down:!!perch[1],out:perch[2]?{}:null,hp:Math.max(0,Math.min(1,+perch[3]/100||0))}:null,melt:+melt||0,rite:+rite||0,sum:+sum||0,bonded:!!kin,vowed:+vowed||0,elw:+elw||0,fissure:fissure?1:0,remade:+remade||0,...(dir?{dir:pt(dir)}:{}),aim:aimAt?{...pt(aimAt),hp:1}:null})}); // 깨어난 수호상은 다음 상태까지 부드럽게 옮김(guestTick)
 });
 const card=k=>has(TROVE.cards,k);S.nest=m.nest===null?null:+m.nest||0;S.p[0].fallen=m.fallen.filter(k=>has(BUILDINGS,k)).map(kind=>({kind}));S.p[0].ruins=(m.ruins||[]).filter(a=>has(BUILDINGS,a[1])).map(([id,kind,l,x,y])=>({id:+id,kind,lane:lane(l),x:+x,y:+y}));S.p[0].spied=m.spied.filter(a=>has(BUILDINGS,a[0])).map(([kind,x,y])=>({kind,x:+x,y:+y}));S.p[0].hoard=m.hoard?{cards:m.hoard.cards.filter(card),pick:card(m.hoard.pick)?m.hoard.pick:null}:null;
 S.flights=m.flights.map(([id,side,x,y,dx,dy])=>{const fresh=!old.has(id);return get(id,{side:side?1:0,nx:+x,ny:+y,dx:+dx,dy:+dy,...(fresh?{x:+x,y:+y}:{})})});
 S.tides=(m.tides||[]).map(([id,side,l,s])=>get(id,{side:side?1:0,lane:lane(l),s:+s,hit:[]}));
 S.posts=POSTS.map((q,i)=>{const o=m.posts[i]===0||m.posts[i]===1?m.posts[i]:null;const run=Math.max(0,Math.floor(+m.runs[i])||0);return{owner:o,known:[o,o],paid:run?o:null,run}});
 S.turret=m.turret?{owner:m.turret[0]===0||m.turret[0]===1?m.turret[0]:null,wait:+m.turret[1]||0,cd:0,aim:null}:newTurret();
 S.market=m.market?{open:!!m.market.open,slots:(m.market.slots||[]).map(s=>s&&has(MARKET_ITEMS,s[0])?{kind:s[0],sold:!!s[1]}:null)}:newMarket();
 S.p[0].bag=(m.bag||[]).filter(a=>has(SPELLS,a[1])).map(([id,k])=>({id:+id,k}));
 S.p[0].rewards=(m.rewards||[]).filter(a=>a[1]=='gnawer'||has(TROVE.cards,a[1])).map(([id,k])=>({id:+id,k}));
 S.p[0].troveWait=+m.troveWait||0;
 S.p[0].horn=+m.horn||0;S.p[0].ink=!!m.ink;S.p[0].braceNext=!!m.braceNext;S.p[0].bonds=(m.bonds||[]).map(([left,gold])=>({left:+left||0,gold:+gold||0}));
 S.p[0].items=gears(m.items);S.p[0].gold=+m.gold;S.p[0].alchGold=+m.alchGold||0;S.p[0].martyrG=+m.martyrG||0;S.p[0].offerMax=+m.offerMax||0;S.p[0].bahaBack=+m.bahaBack||0;S.p[0].eggHatched=!!m.eggHatched;S.p[0].jester=!!m.jester;const un=m.undo;S.p[0].undoSeen=un&&(has(UNITS,un.kind)||has(BUILDINGS,un.kind)||has(SPELLS,un.kind)||has(ITEMS,un.kind))?{id:+un.id,kind:un.kind,buy:!!un.buy,gold:+un.gold||0,no:String(un.no||'')}:null;S.p[0].grown=+m.grown||0;S.p[0].grace=+m.grace||0;S.p[0].verdict=+m.verdict||0;S.p[0].loan=has(SPELLS,m.loan)?m.loan:null;S.p[0].studied=!!m.studied;S.p[0].edict=EDICTS.includes(m.edict)?m.edict:null;S.p[0].edictNext=EDICTS.includes(m.edictNext)?m.edictNext:null;S.p[0].edictRound=+m.edictRound||0;S.p[0].gift=has(SPELLS,m.gift)?m.gift:null;S.p[0].surge=!!m.surge;const pc=m.peace||[];S.p[0].modgate=!!pc[0];S.p[0].capped=!!pc[1];S.p[0].fine=+pc[2]||0;S.p[0].modLane=[0,1,2].includes(pc[3])?pc[3]:null;S.p[0].free=m.free?{n:+m.free.n||0,used:m.free.used.filter(k=>has(SPELLS,k))}:null;S.p[0].tried=m.tried.filter(k=>has(SPELLS,k));S.p[0].muster=!!m.muster;S.p[0].fell=!!m.fell;S.p[0].gates=m.gates.filter(l=>[0,1,2].includes(l));S.p[0].mana=+m.mana||0;S.p[0].spent=+m.spent||0;S.p[0].dreamt=!!m.dreamt;S.p[0].last=has(ELEMENTS,m.last)?m.last:null;S.p[0].prior=has(ELEMENTS,m.prior)?m.prior:null;S.p[0].heat=+m.heat||0;for(const k in SPELLS){S.p[0].spells[k]=(m.spells[k]||[]).map(Number);S.p[0].casts[k]=has(m.casts,k)?+m.casts[k]||0:0;S.p[0].spellPaid[k]=has(m.spellPaid,k)?+m.spellPaid[k]||0:0}
 S.p[0].quests=quests(m.quests);S.p[1].quests=quests(m.foeQuests);S.p[1].boons=boons(m.foeBoons); // 상대의 퀘스트는 왼쪽 창에 보여 줌
 // 상대의 주문: 가진 것, 이번 라운드에 쓴 횟수, 써 본 종류, 최근에 쓴 것. 재사용 대기와 마나는 받지 않음
 const F=S.p[1],mine=k=>has(SPELLS,k);for(const k in SPELLS){F.spells[k]=m.foeSpells.includes(k)?[0]:[];F.casts[k]=has(m.foeCasts,k)?+m.foeCasts[k]||0:0}
 [m.came,m.foeCame].forEach((l,i)=>S.p[i].came=(Array.isArray(l)?l:[]).slice(-6).filter(c=>c&&has(UNITS,c.k)&&isLegend(c.k)).map(c=>({id:+c.id||0,k:c.k,out:c.out?1:0})));
 F.tried=m.foeTried.filter(mine);F.loan=mine(m.foeLoan)?m.foeLoan:null;F.log=m.foeLog.filter(c=>mine(c.k)).map(c=>({id:+c.id||0,k:c.k,left:c.left===null?null:+c.left||0}));
 Object.assign(S.p[0],{faith:+m.faith||0,crimson:+m.crimson||0,reroll:+m.reroll||0,path:PATHS.includes(m.path)?m.path:null,vows:m.vows.filter(id=>has(QUESTS,id)),boons:boons(m.boons)});
 S.units=m.units.filter(known(UNITS)).map(([id,kind,side,l,x,y,hp,max,cd,bits,face,energy,aura,shield,rage,count,items,edge,more,grab,swift,ringR,ate,ateAge,tb,hg,wings,ws,talion,gild,atkPh,eb,holy,defile,bones,marks,elw,mirrorCd,merc,obs])=>{
  const fresh=!old.has(id),on=b=>bits&b?1:0;
  const u=get(id,{merc:+merc||0,...(obs&&UNITS[kind].carry?{carry:MIMIC_LIST.includes(obs[0])?obs[0]:null,orbit:+obs[1]||0,rayTo:+obs[2]||0,rayHeat:+obs[3]||0,sunShots:Math.max(0,Math.min(9,+obs[4]||0)),ringUp:+obs[5]||0}:{}),kind,side:side?1:0,lane:lane(l),nx:+x,ny:+y,hp:+hp,max:+max,cd:+cd,r:UNITS[kind].r||11,fighting:!!on(1),chest:!!on(2),rush:on(8),sleep:on(16),stun:on(32),silence:on(64),miracle:on(128),chill:on(512),phantom:on(1024),halt:!!on(16384),wither:on(32768),regen:on(65536),runed:!!on(131072),fix:!!on(262144),solo:!!on(524288),recover:on(1048576),whirl:on(2097152),breath:on(4194304),ignite:on(8388608),flame:on(16777216),root:on(33554432),haste:on(67108864),veil:on(134217728),prey:on(268435456),siphon:on(536870912),retreat:on(1073741824),net:more&1?1:0,plague:more&2?1:0,charge:more&4?1:0,dread:more&8?1:0,cowed:more&16?1:0,egg:!!(more&32),hush:more&256?1:0,swift:swift?1:0,ringR:+ringR||0,ate:has(UNITS,ate)?ate:null,ateAge:+ateAge||0,taunt:tb&1?1:0,taunted:tb&2?1:0,heirMark:!!(tb&4),heirDone:!!(tb&8),brand:tb&16?1:0,iso:tb&32?1:0,encase:tb&64?1:0,dizzy:tb&128?1:0,aimed:!!(tb&256),bitter:tb&512?1:0,rime:tb&1024?1:0,hunger:(+hg||0)/100,wings:kind=='sixwing'?+wings:undefined,wingSaved:!!ws,talion:+talion||0,gild:+gild||0,defile:+defile||0,bones:+bones||0,guilt:marks&3,stigma:marks&4?1:0,fissure:marks&8?1:0,elw:+elw||0,mirrorCd:+mirrorCd||0,mirAura:tb&2048?1:0,turned:!!(tb&4096),borrowed:!!(tb&8192),embered:!!(tb&16384),atkPhantom:!!atkPh,eMarch:!!(eb&1),...(kind=='bahamut'?{scaled:(+holy?.[0]||0)/100,light:+holy?.[1]||0,lightDir:holy?.[1]?{x:+holy[2]||0,y:+holy[3]||0}:null}:{}),eHold:!!(eb&2),...(kind=='royal'?{decree:!!(eb&4),royalLv:(eb>>3)&3}:{}),bound:more>>9&15,span:more>>13&31,duelCrit:more>>18&3,reborn:more>>20&3,seal:more>>22&3,tSlow:more>>24&1,tSlowRate:(more>>25&63)/100,cargo:more>>6&3?Array(more>>6&3).fill(0):null,edge:+edge||0,items:(items||[]).filter(k=>has(ITEMS,k)).map(kind=>({kind})),count:+count||0,face:pt(face),energy:+energy,aura:+aura,shield:+shield,rage:+rage||0,grab:+grab||0,off:{x:id%28,y:0}});
  if(fresh||Math.hypot(u.nx-u.x,u.ny-u.y)>120){u.x=u.nx;u.y=u.ny}
  return u});
 for(const u of S.units)if(isObs(u))u.ray=!u.rayTo?null:u.rayTo<0?S.p[1-u.side].base:[...S.units,...S.p[1-u.side].towers].find(o=>o.id===u.rayTo)||null;
 {const far=-9999,at=p=>p?{x:+p[0],y:+p[1]}:{x:far,y:far};S.rifts=(m.rifts||[]).map(([id,side,lane,p,d,o,t,full,left,by])=>({id:+id||0,side:side?1:0,lane:+lane||0,...at(p),dir:{x:+d[0],y:+d[1]},out:at(o),t:+t||0,full:+full||1,left:+left||0,by:+by||0}))}
 S.rains=(m.rains||[]).map(([id,side,x,y,r,t,last])=>({id:+id||0,side:side?1:0,x:+x,y:+y,r:+r,t:+t||0,last:!!last}));
 hurryStep(); // 가속 오라는 보이는 학생으로 스스로 셈
 S.graves=m.graves.map(([id,l,x,y,kind,sin])=>get(id,{lane:lane(l),x:+x,y:+y,sin:+sin||0,...(has(UNITS,kind)?{side:0,kind}:{side:1,kind:null})}));
 S.hells=m.hells.map(([side,x,y,r,type,t,blue,to])=>({blue:blue?1:0,side:side?1:0,x:+x,y:+y,r:+r,quake:type===1,ice:type===3,lava:type===4,oil:type===5,reap:type===6,blood:type===7,pyre:type===8,fault:type===9,to:[0,1].includes(to)?to:-1,t:+t||0,...(type===2?fireStrip(+x,+y):{})}));
 S.sanctums=m.sanctums.map(([side,x,y,r])=>({side:side?1:0,x:+x,y:+y,r:+r}));
 S.gardens=(m.gardens||[]).map(([id,side,x,y,r,seed,t,hold,foes])=>get(id,{side:side?1:0,x:+x,y:+y,r:+r,seed:!!seed,t:+t||0,hold:+hold||0,foes:!!foes}));
 S.sings=(m.sings||[]).map(([id,side,x,y,r,t,full])=>get(id,{side:side?1:0,x:+x,y:+y,r:+r,t:+t||0,full:+full||0}));
 S.bushes=m.bushes.map(([id,side,x,y,r])=>get(id,{side:side?1:0,x:+x,y:+y,r:+r}));
 S.falls=m.falls.map(([id,side,x,y,t,k,to,ids,dmg,blue])=>{const fresh=!old.has(id),f=get(id,{k:has(SPELLS,k)&&(SPELLS[k].fall||SPELLS[k].delay)||has(MIRACLES,k)&&MIRACLES[k].delay?k:'fire',side:side?1:0,nx:+x,ny:+y,t:+t,dmg:+dmg||0,blue:blue?1:0,...(ids?{to:lane(to),units:S.units.filter(u=>ids.includes(u.id))}:{})});if(fresh){f.x=f.nx;f.y=f.ny}return f});
 S.drops=(m.drops||[]).map(([id,side,l,x,y,t,full,from])=>get(id,{kind:DREAM,side:side?1:0,lane:lane(l),x:+x,y:+y,t:+t||0,full:+full||1,...(from?{ox:+from[0],oy:+from[1]}:{})}));
 S.hurls=(m.hurls||[]).filter(a=>has(UNITS,a[2])).map(([id,side,kind,l,x,y,ox,oy,t,full])=>get(id,{side:side?1:0,kind,lane:lane(l),x:+x,y:+y,ox:+ox,oy:+oy,t:+t||0,full:+full||1}));
 S.nulls=m.nulls.map(([side,x,y,r,t])=>({side:side?1:0,x:+x,y:+y,r:+r,t:+t}));
 S.sights=m.sights.map(([x,y,r,flare])=>({side:0,x:+x,y:+y,r:+r,flare:!!flare}));for(const[id,x,y]of m.goals){const u=S.units.find(u=>u.id===id);if(u)u.goal={x:+x,y:+y}}
 S.orders=m.orders.map(([side,x,y,r])=>({side:side?1:0,x:+x,y:+y,r:+r}));
 S.smokes=(m.smokes||[]).map(([side,x,y,r,life,full])=>({side:side?1:0,x:+x,y:+y,r:+r,life:+life||0,full:+full||1}));
 S.truces=(m.truces||[0,0,0]).map(v=>+v||0);
 S.wastes=(m.wastes||[0,0,0]).map(w=>w?{side:w[0]?1:0,t:+w[1]||0}:null);
 S.images=(m.images||[]).filter(([,,k])=>has(UNITS,k)).map(([id,side,kind,x,y,face,life,breath,light,dir])=>({id:+id,image:true,side:side?1:0,kind,x:+x,y:+y,r:UNITS[kind].r||11,face:pt(face)||{x:+x,y:+y+1},life:+life||0,full:1.3,breath:breath?1:0,light:+light||0,lightDir:dir?{x:+dir[0]||0,y:+dir[1]||0}:null}));
 S.horrors=(m.horrors||[]).map(([id,x,y,hp,max,cd,face,home,bits])=>{const was=S.horrors.find(h=>h.id===+id)||{id:+id,x:+x,y:+y};return Object.assign(was,{neutral:true,horror:true,nx:+x,ny:+y,r:SPELLS.defile.beast.r,hp:+hp,max:+max,cd:+cd,face:pt(face)||{x:+x,y:+y+1},home:pt(home),move:!!(bits&1),flame:bits&2?1:0})});
 S.pits=(m.pits||[]).map(([side,x,y,life,full])=>({side:side?1:0,x:+x,y:+y,life:+life||0,full:+full||5}));
 S.wrecks=(m.wrecks||[]).map(([kind,side,x,y,life,full])=>({kind,side:side?1:0,x:+x,y:+y,life:+life||0,full:+full||1}));
 S.dens=DENS.map((den,i)=>{const[b,wait]=m.dens[i];if(!b)return{beast:null,wait:wait===null?null:+wait||0};const[id,x,y,hp,max,cd,face,bits]=b,was=S.dens[i].beast,o=was&&was.id===+id?was:{id:+id,x:+x,y:+y};return{wait:null,beast:Object.assign(o,{neutral:true,den,nx:+x,ny:+y,r:GNAWER.r,hp:+hp,max:+max,cd:+cd,every:GNAWER.stats[S.round>2?3:2].cd,face:pt(face)||RING,move:!!(bits&1),flame:bits&2?1:0,blows:bits&4?1:0})}});
 S.drakeSeen=m.drake?{n:+m.drake[0]||0,need:+m.drake[1]||0}:null;
 S.eggs=m.eggs.map(([id,x,y])=>get(id,{x:+x,y:+y}));
 S.fx=m.fx;S.chest=pt(m.chest);
 S.dragon=m.dragon?Object.assign(S.dragon||{...DRAGON,max:DRAGON.hp,neutral:true},{hp:+m.dragon[0],face:pt(m.dragon[1]),flame:m.dragon[2]?1:0,energy:+m.dragon[3]||0,war:m.dragon[4]>=0?+m.dragon[4]:null,asleep:!!m.dragon[5],felled:[!!m.dragon[6],!!m.dragon[7]]}):null;
 if(m.over)gameOver(String(m.over));
}
// 참가자: 다음 상태가 올 때까지 유닛을 부드럽게 옮기고 시간을 흘려 보냄
function guestTick(dt){
 if(S.over||S.waiting)return;
 const k=Math.min(1,dt*12);dt*=flowRate();watchLit(dt); // k: 옮기는 것은 실제 시간, 나머지는 게임 시간
 for(const o of[...S.units,...S.falls,...S.flights,...strays()])if(o.nx!==undefined){o.x+=(o.nx-o.x)*k;o.y+=(o.ny-o.y)*k}
 for(const h of S.horrors)h.cd-=dt;for(const P of S.p)for(const t of P.towers){if(t.rite>0)t.rite=Math.max(.01,t.rite-dt);if(t.booked>0&&t.iso>0)t.iso=Math.max(.01,t.iso-dt)}for(const z of S.rains)z.t=Math.max(0,z.t-dt);for(const z of S.rifts)z.t=Math.max(0,z.t-dt);for(const u of S.units)if(u.merc>0)u.merc=Math.max(.01,u.merc-dt);
 for(const u of S.units){u.cd-=dt;if(u.defile>0)u.defile=Math.max(.01,u.defile-dt);if(u.light>0)u.light=Math.max(.01,u.light-dt)}
 for(const P of S.p)for(const t of P.towers){t.cd-=dt;if(t.home&&t.nx!==undefined){t.x+=(t.nx-t.x)*k;t.y+=(t.ny-t.y)*k}}
 S.t-=dt;S.falls.forEach(f=>f.t=Math.max(0,f.t-dt));for(const f of[...S.drops,...S.hurls])f.t=Math.max(0,f.t-dt);S.fx.forEach(f=>f.life-=dt);S.fx=S.fx.filter(f=>f.life>0);
}
