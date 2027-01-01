// 성국의 극후반 퀘스트 '일곱 번째 봉인'과 그 보상인 성룡 바하무트. 수치는 config.js의 QUESTS.sevenseals와 UNITS.bahamut, 이펙트는 bahamutfx.js
// 봉인을 n개 풂. 7개를 넘는 것은 버림 (questStep). 양쪽이 성국이면 각자 셈
function breakSeals(side,n){
 const P=S.p[side],q=P.quests.sevenseals;if(!q||q.done)return;
 note(P.base,'봉인 +'+n,'#ffd76a');questStep(side,(g,v)=>g.type=='seal'?v+n:v);
 if(!q.done)tell(side,`봉인이 풀렸습니다. (${q.got[0]}/${QUESTS.sevenseals.goals[0].n})`);
}
// 턴이 시작될 때(아직 S.turn을 늘리기 전): 3라운드에서 앞 턴을 버텼으면 하나씩
function sealTurn(){if(S.round===QUESTS.sevenseals.out&&S.turn>=1)for(const side of[0,1])breakSeals(side,QUESTS.sevenseals.turn)}
// 용의 맹약처럼 고른 길과 본부 앞의 자리
const bahamutSpot=side=>{const l=pressedLane(side),p=point(l,side?len(l)-110:110);return{lane:l,x:p.x,y:p.y}};
// 쓰러진 뒤 다시 출격할 때까지 남은 턴 (0이면 다음 턴 시작에 출격). P.bahaBack: 다시 출격하는 턴
const bahamutLeft=side=>S.phase=='round'?Math.max(0,(S.p[side].bahaBack||0)-S.turn):0;
const bahamutAway=(side,k)=>k=='bahamut'&&(S.round<QUESTS.sevenseals.out||bahamutLeft(side)>0);
// 출격 직전: 처음이면 배치 칸에 넣고 길을 고름. AI는 출격할 때마다 새로 고르고, 사람은 전장에 없는 동안 직접 옮길 수 있음
function bahamutReady(side){
 const P=S.p[side];if(S.round!==QUESTS.sevenseals.out||!P.quests.sevenseals?.done)return;
 const r=P.roster.find(u=>u.kind=='bahamut');
 if(!r)P.roster.push({id:newId(),kind:'bahamut',paid:0,...bahamutSpot(side)});
 else if((r.lane===null||side&&!S.pvp)&&!soleOut(side,'bahamut')&&!bahamutLeft(side))Object.assign(r,bahamutSpot(side));
}
// 출격한 순간. 글과 소리는 안개와 관계없이 양쪽 모두에게
function bahamutRise(u){
 S.fx.push({id:newId(),advent:1,side:u.side,x:u.x,y:u.y,life:2.6,full:2.6});
 tell(u.side,'성룡 바하무트가 깨어났습니다! 우리 편으로 출격합니다.');tell(1-u.side,'성룡 바하무트가 깨어났습니다! 상대 편으로 출격했습니다.');
}
// 쓰러진 순간: 마지막 축복(침묵이면 없음)과, 다시 출격할 턴. '사망 능력'이 아니라서 장송 사제의 영향을 받지 않음
function bahamutFall(){
 for(const u of S.units){
  if(u.kind!='bahamut'||u.hp>0||u.phantom)continue;
  S.p[u.side].bahaBack=S.turn+UNITS.bahamut.back;tell(u.side,`성룡 바하무트가 쓰러졌습니다. ${UNITS.bahamut.back}턴 뒤에 다시 출격합니다.`);
  const b=traitOf(u,'blessing');if(!b)continue;
  note(u,'마지막 축복!','#ffe9a8');S.fx.push({side:u.side,x:u.x,y:u.y,r:b.r,life:.9,line:'#ffd76a',fill:'#fffdf233'});
  for(const o of S.units){
   if(o===u||o.side!==u.side||o.hp<=0||o.phantom||isOrb(o)||dist(o,u)>b.r)continue;
   const sh=b.shield*shieldMul(o);if(!(o.shield>=sh)){o.shield=sh;castRite('shielded',u.side,o.x,o.y,o.r,o.id)}}
 }
}
// 성스러운 비늘: 지금 줄어드는 피해의 비율. 완성된 아군 건물이 가까이 있으면 base 대신 near
function scaleCut(u){
 const s=traitOf(u,'scales');if(!s)return 0;
 return S.p[u.side].towers.some(t=>built(t)&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&dist(t,u)<=s.r)?s.near:s.base;
}
const scaleSeen=u=>isGuest()?u.scaled||0:scaleCut(u); // 화면용. 참가자는 안개 속의 건물을 모르므로 받은 값을 씀

// ---- 정화의 숨결. u.light: 남은 시간, u.lightDir: 내뿜는 방향(쓸 때 정해지고 바뀌지 않음) ----
// 부채꼴 안에 있는지. 몸에 붙은 것은 방향과 관계없이 맞음 (명장의 불 뿜기와 같음)
function inRadiance(u,d,o){const{reach,arc}=UNITS.bahamut.skill.radiance,x=o.x-u.x,y=o.y-u.y,k=Math.hypot(x,y);return k<=reach+o.r&&(k<=u.r+o.r||x*d.x+y*d.y>=k*Math.cos(arc))}
// foes: 겨눌 수 있는 적 (battle.js의 step. 서약한 동안에는 적 본부가 빠져 있음)
function openRadiance(u,s,foes){
 const tg=(u.image?[u.at]:[...foes,...wilds()]).filter(o=>o.hp>0&&!immune(o)&&dist(o,u)<=s.reach+o.r).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(!tg||tripped(u))return false;
 const d=dist(tg,u)||1;u.lightDir={x:(tg.x-u.x)/d,y:(tg.y-u.y)/d};u.light=s.time;u.face={x:u.x+u.lightDir.x*s.reach,y:u.y+u.lightDir.y*s.reach};
 note(u,'정화의 숨결!','#ffe9a8');return castFx(u,'radiance',{tx:u.face.x,ty:u.face.y});
}
// 남은 시간이 있는 이로운 효과. 새 버프를 만들면 여기에도 추가할 것. 불멸, 오라, 장비, 쌓인 공격력, 횟수로 세는 것(휠윈드, 결투의 비약)은 지우지 않음
const TIMED_BOONS=['rush','charge','talion','taunt','haste','swift','ignite','regen','recover','vanish'];
function purify(o){
 if(!UNITS[o.kind])return;
 o.shield=o.spark=o.sparkT=o.elw=0;o.kShield=false;for(const k of TIMED_BOONS)if(o[k]>0)o[k]=0;
}
function radiate(u,towers,dt){
 const s=UNITS.bahamut.skill.radiance,d=u.lightDir,beats=t=>Math.ceil(t/s.every-1e-6),was=u.light;u.light=was-dt>1e-6?was-dt:0;
 u.face={x:u.x+d.x*s.reach,y:u.y+d.y*s.reach};if(u.hp<=0||beats(u.light)>=beats(was)||laneTruce(u.lane))return;
 const base=S.p[1-u.side].base,foes=[...S.units.filter(o=>o.side!==u.side),...towers.filter(t=>t.side!==u.side),...(oathOn(u.side)?[]:[base]),...wilds()].filter(o=>o.hp>0&&inRadiance(u,d,o));
 for(const o of foes){purify(o);scorch(o,skillDmg(u,s.dmg),false,'',{k:'holy',from:u,side:u.side})}
 for(const o of S.units){if(o===u||o.side!==u.side||o.hp<=0||o.phantom||isOrb(o)||!inRadiance(u,d,o))continue;const got=healUnit(o,s.heal*(u.power??1)*dice());if(got)note(o,'+'+Math.ceil(got),'#ffe08a')}
}
