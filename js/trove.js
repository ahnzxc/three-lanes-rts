// 용의 보물: 드래곤의 상자를 주우면 갈래(수비, 반격, 역전)마다 한 장씩 카드 3장이 나오고, 본부에 도착하면 고른 카드가 발동함. 종류와 수치는 config.js의 TROVE
// S.p[side].hoard: 상자를 나르는 동안의 카드 {cards:카드 3장, pick:고른 카드(고르기 전에는 null)}. 상자를 떨어뜨리면 사라짐
// S.p[side].eye, blood: 용의 눈과 용의 피가 남은 시간. 라운드 중에만 흐르고 다음 라운드로 이어짐. S.p[side].fallen: 이번 라운드에 부서진 건물과 설치물
// u.dread: 용의 공포로 달아나는 시간, u.cowed: 공격력이 줄어 있는 시간, t.numb: 용의 발톱에 맞은 건물이 공격하지 못하는 시간
// S.nest: 상자를 전달한 뒤 드래곤이 다시 나타날 때까지 남은 턴 (기다리지 않으면 null), S.flights: 길을 따라 날며 불을 뿜는 용(용의 숨결)
const troveSets=[...new Set(Object.values(TROVE.cards).map(c=>c.set))];
const dealTrove=()=>troveSets.map(s=>{const l=Object.keys(TROVE.cards).filter(k=>TROVE.cards[k].set==s);return l[rand(l.length)]});
// 도착할 때까지는 다른 카드로 바꿀 수 있음
function pickTrove(side,id){const h=S.p[side].hoard;if(!h||S.over||!h.cards.includes(id))return false;h.pick=id;return true}
// 상자가 본부에 도착함: 고른 카드를 대기 칸(P.rewards)에 넣어 원할 때 쓸 수 있게 함
function openTrove(side){
 const P=S.p[side],h=P.hoard||{cards:dealTrove(),pick:null},lucky=!h.pick,id=h.pick||h.cards[rand(h.cards.length)],c=TROVE.cards[id];P.hoard=null;
 P.rewards.push({id:newId(),k:id});S.nest=TROVE.wait;
 tell(side,(lucky?'카드를 고르지 않아 무작위로 정해졌습니다. ':'')+`용의 보물 '${c.name}'${josa(c.name,'이','가')} 대기 칸에 들어왔습니다. 라운드 중에 원할 때 누르세요!`);
 tell(1-side,'상대가 용의 보물을 본부로 가져갔습니다!');
}
// 대기 칸에 보관한 드래곤/비늘갉이 보상을 사용함 (용의 보물은 사용 시 다음 턴까지 사용 불가)
function useReward(side,rid){
 if(S.over||S.phase!='round')return false;
 const P=S.p[side],idx=P.rewards.findIndex(o=>o.id===rid);if(idx<0)return false;
 const {k}=P.rewards[idx],learnt=()=>{if(S.learn&&!side)(S.learn.used||(S.learn.used=[])).push(k)}; // 튜토리얼: 쓴 보상
 if(k=='gnawer'){P.rewards.splice(idx,1);learnt();hatchNow(side);return true}
 if(P.troveWait>0){tell(side,`용의 보물은 다음 턴까지 사용할 수 없습니다. (${P.troveWait}턴 뒤 사용 가능)`);return false}
 const c=TROVE.cards[k],b=P.base;if(!c)return false;
 P.rewards.splice(idx,1);P.troveWait=TROVE.cool;learnt();
 const got=TROVE_FX[k](side,c),life=TROVE.show*(S.pvp?1:speed||1);
 S.fx.push({id:newId(),trove:k,side,x:b.x,y:b.y,life,full:life});
 tell(side,`'${c.name}' 발동! ${got}`);
 tell(1-side,`상대가 용의 보물 '${c.name}'${josa(c.name,'을','를').slice(-1)} 발동했습니다!`);
 return true;
}
// 적이 우리 본부에 가장 가까이 온 길 (윗길과 가운데 길만. 적이 없으면 가운데)
const troveDeep=(side,o)=>{const s=project(o.lane,o);return side?len(o.lane)-s:s}; // 우리 본부에서 길을 따라 잰 거리
function pressedLane(side){let l=1,best=1e9;for(const u of S.units){if(u.side===side||u.hp<=0||u.lane===LOW.lane||isOrb(u))continue;const d=troveDeep(side,u);if(d<best){best=d;l=u.lane}}return l}
const lostRate=b=>Math.max(0,Math.min(1,1-b.hp/b.max));
// 용의 저울이 회복하는 양(최소 200 보장), 용의 피의 공격력 배수
const scaleHeal=side=>{const c=TROVE.cards.dScale;return Math.max(c.min,(S.p[1-side].base.hp-S.p[side].base.hp)*c.rate)};
const bloodGain=side=>{const c=TROVE.cards.dBlood;return c.atk+c.more*Math.floor(lostRate(S.p[side].base)*10+1e-6)};
const bloodOf=u=>UNITS[u.kind]&&S.p[u.side]?.blood>0?1+bloodGain(u.side):1;
// 용아병의 수: 전장에 있는 유닛의 가격 차이로 정함 (최소 2기 보장). list: 셀 유닛 (화면과 AI는 보이는 것만 셈)
const armyWorth=(side,list)=>list.reduce((n,u)=>n+(u.side===side&&u.hp>0&&!u.phantom?(UNITS[u.kind].fangs||worth(u.kind))*(u.count||1)/(UNITS[u.kind].pack||1):0),0);
const fangCount=(side,list=S.units)=>{const c=TROVE.cards.dFang,d=Math.max(0,armyWorth(1-side,list)-armyWorth(side,list));return Math.max(c.min,Math.min(c.most,Math.round(d*c.rate/worth('fang'))))};
const moltList=side=>[...S.p[side].fallen].sort((a,b)=>COST[b.kind]-COST[a.kind]).slice(0,TROVE.cards.dMolt.count);
const moltRepairList=(side,left)=>left<=0?[]:S.p[side].towers.filter(t=>built(t)&&t.hp<t.max-1e-6&&!BUILDINGS[t.kind].outpost&&t.kind!='barrier').sort((a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0)).slice(0,left);
// 카드마다의 효과. 무슨 일이 일어났는지 글로 돌려줌
const TROVE_FX={
 dEye(side,c){S.p[side].eye=c.time;return'본부의 공격이 넓은 범위의 적을 한꺼번에 맞힙니다.'},
 dFear(side,c){
  let n=0;const mul=mercyMul(side);for(const u of S.units)if(u.side!==side&&u.hp>0&&!(u.miracle>0)){n++;if(u.stand)leavePost(u);u.dread=c.flee*mul;u.cowed=(c.flee+c.time)*mul;u.whirl=u.spun=u.breath=0;reveal(u)}
  return n?'모든 적이 겁에 질려 달아납니다.':'전장에 적이 없어 효과가 없습니다.'},
 dMolt(side,c){
  const list=moltList(side),reps=moltRepairList(side,c.count-list.length);
  for(const o of list)revive(side,o,c.hp); // siege.js
  for(const t of reps){const got=Math.min(t.max-t.hp,t.max*c.repair*healRate(t));if(got>0){t.hp+=got;note(t,'+'+Math.ceil(got),'#8df09a')}}
  const msg=[];if(list.length)msg.push(`부서진 ${josa(list.map(t=>BUILDINGS[t.kind].name).join(', '),'이','가')} 되살아났습니다.`);
  if(reps.length)msg.push(`다친 건물 ${reps.length}채를 수리했습니다.`);
  return msg.length?msg.join(' '):'되살리거나 수리할 건물이 없어 효과가 없습니다.'},
 dPact(side){
  const b=S.p[side].base,l=pressedLane(side),p=point(l,side?len(l)-110:110);sortie(side,'wyrm',l,p.x,p.y);const u=S.units.at(-1);u.hp=u.max=UNITS.wyrm.hp+Math.max(0,b.max-b.hp);u.off={x:0,y:0};
  return`용이 우리 편으로 ${NAMES[l]}에 나타났습니다.`},
 dClaw(side,c){
  const list=S.p[1-side].towers.filter(t=>t.lane!==null&&t.hp>0);
  for(const t of list){t.hp*=1-c.rate;t.numb=c.time;S.fx.push({id:newId(),claws:true,x:t.x,y:t.y,life:1,full:1})}
  return list.length?`적 건물과 설치물 ${list.length}개를 할퀴었습니다.`:'적의 건물이 없어 효과가 없습니다.'},
 dBreath(side,c){const l=pressedLane(side);S.flights.push({id:newId(),side,lane:l,s:0,mark:0,hit:new Set(),...point(l,side?len(l):0)});return`용이 ${NAMES[l]}을 따라 날며 불을 뿜습니다.`},
 dScale(side){const n=scaleHeal(side),b=S.p[side].base,got=n?healBase(side,n):0;return got?`본부의 체력이 ${Math.ceil(got)} 회복되었습니다.`:'본부의 체력이 가득 차 있어 효과가 없습니다.'},
 dBlood(side,c){S.p[side].blood=c.time;return`모든 아군의 공격력이 ${Math.round(bloodGain(side)*100)}% 늘고, 준 피해의 일부만큼 회복합니다.`},
 dFang(side){
  const n=fangCount(side),l=pressedLane(side);
  for(let i=0;i<n;i++){const p=onLane(l,point(l,side?len(l)-(150-Math.floor(i/4)*24):150-Math.floor(i/4)*24)),o=(i%4-1.5)*20;sortie(side,'fang',l,p.x-p.dir.y*o,p.y+p.dir.x*o)}
  return n?`용아병 ${n}기가 ${NAMES[l]}에 나타났습니다.`:'전장의 병력이 상대보다 적지 않아 효과가 없습니다.'}
};
// 매 순간: 지속 시간, 날아가는 용, 드래곤의 재등장
function troveStep(towers,dt){
 for(const P of S.p){if(P.fine>0)P.fine=Math.max(0,P.fine-dt);if(P.eye>0)P.eye=Math.max(0,P.eye-dt);if(P.blood>0)P.blood=Math.max(0,P.blood-dt)}
 for(const t of towers)if(t.numb>0)t.numb-=dt;
 const c=TROVE.cards.dBreath;
 for(const f of S.flights){
  const L=len(f.lane),was=f.s;f.s+=c.speed*dt;const q=onLane(f.lane,point(f.lane,f.side?L-f.s:f.s)),k=f.side?-1:1;f.x=q.x;f.y=q.y;f.dx=q.dir.x*k;f.dy=q.dir.y*k;
  while(f.mark<f.s){const p=point(f.lane,f.side?L-f.mark:f.mark);S.fx.push({boom:true,x:p.x,y:p.y,r:52*laneK(f.lane)**.5,life:.8,full:.8,side:f.side,blue:1});f.mark+=58}
  for(const u of S.units){if(u.side===f.side||u.hp<=0||u.lane!==f.lane||f.hit.has(u.id))continue;const d=troveDeep(f.side,u);if(d>f.s||d<was-70)continue;
   f.hit.add(u.id);scorch(u,c.dmg,true,'fire',{k:'fire',w:1.4,side:f.side},{blue:1});kindle(u,f.side)}}
 S.flights=S.flights.filter(f=>f.s<len(f.lane)/2);
 if(S.nest!==null&&S.nest<=0&&!S.units.some(u=>u.kind=='wyrm'&&u.hp>0&&!u.phantom)){S.nest=null;spawnDragon();for(const side of[0,1])tell(side,'아랫길 한가운데에 드래곤이 잠든 채로 다시 나타났습니다. 양쪽 비늘갉이가 모두 쓰러지면 깨어납니다.')}
}
// 용의 공포: 자기 본부 쪽으로 달아남. 싸우거나 스킬을 쓰지 않음
function fleeStep(u,dt){const home=S.p[u.side].base;u.whirl=u.spun=0;if(dist(u,home)>home.r+u.r+10)walk(u,nextSpot(u,u.side?1:-1)||home,dt)}
// 용의 스킬 '겁화': 바라보는 쪽 원뿔 안의 적을 한꺼번에 태움. 중립 드래곤은 두 진영의 유닛을, 맹약의 용은 적 유닛과 건물, 설치물을 맞힘. 본부는 맞지 않음
function inferno(u,s,towers=[]){
 const f=u.face;if(!f)return false;const d=dist(u,f)||1,x=(f.x-u.x)/d,y=(f.y-u.y)/d,cos=Math.cos(s.arc);
 const list=[...S.units,...towers].filter(o=>{const a=o.x-u.x,b=o.y-u.y,k=Math.hypot(a,b);return(u.neutral||o.side!==u.side)&&o.hp>0&&k<=s.len+o.r&&(k<=u.r+o.r+6||a*x+b*y>=k*cos)});
 if(!list.some(o=>!(o.veil>0)&&!immune(o))||tripped(u))return false;
 for(const o of list){scorch(o,u.neutral?s.dmg:skillDmg(u,s.dmg),true,'fire',{k:'fire',from:u,w:1.3,lag:.08+dist(u,o)/900},{blue:1});kindle(o,u.side)}
 note(u,'겁화!','#7fb8ff');return castFx(u,'inferno',{tx:u.x+x*s.len,ty:u.y+y*s.len,r:s.len});
}
