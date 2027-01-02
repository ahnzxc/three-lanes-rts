// u.root: 속박(움직이지 못하지만 공격과 스킬은 씀)이 남은 시간, u.rush: 전력 질주가 남은 시간, u.charge: 돌격 진형이 남은 시간
function walk(u,goal,dt){u.face=goal;if(u.root>0&&!(u.rush>0))return;const d=dist(u,goal)||1,v=SPEED*(UNITS[u.kind].pace||1)*catchUp(u)*(goal.net>0&&goal.netSpell&&goal.netBy===u.side&&!u.fighting&&!u.phantom?SPELLS.net.hunt:1)*(u.chest?CARRY.speed:u.lane===1?1:SIDE_SPEED)*(S.p[u.side].horn>0?1+MARKET_ITEMS.m_horn.speed:1)*(u.tSlow>0&&!(u.rush>0)?1-(u.tSlowRate||0):1)*(u.rush>0?SPELLS.rush.speed:1)*(u.haste>0?SPELLS.haste.rate:1)*(u.swift>0?PEACE.speed:1)*(u.whirl>0?SPELLS.whirl.speed:1)*chillMove(u)*(u.wither>0?SPELLS.wither.weak:1)*(oiled(u)&&!(u.miracle>0)?SPELLS.oil.slow:1)*(inBloodSea(u,false)&&!(u.rush>0)&&!(u.miracle>0)?UNITS.beast.bloodSea.slow:1)*(inBloodSea(u,true)?UNITS.beast.bloodSea.allySpeed:1)*(gnawGuardOn(u)?GNAWER.homeGuard.speed:1)*(u.jolt>0?HIT_SLOW.move:1)*dt;u.x+=(goal.x-u.x)/d*v;u.y+=(goal.y-u.y)/d*v;if(v>0)u.moved=true}
// 길을 따라 걸어갈 다음 지점. dir: 길 번호의 거리가 늘어나는 쪽이면 1, 줄어드는 쪽이면 -1. 본부 앞이면 null
// 길 안쪽으로 치우친 유닛은 모서리에서 다음 지점이 제자리와 겹치거나 뒤쪽에 놓여 영원히 멈추므로, 충분히 떨어지고 앞쪽(그곳의 길이 뻗은 쪽)에 있을 때까지 더 앞을 봄
function nextSpot(u,dir){
 if(u.lane===LOW.lane&&inRing(u)){const p=ringExit(dir),q={x:p.x+u.off.x,y:p.y+u.off.y};if(dist(u,q)>30)return q} // 나가는 곳에 거의 다 왔으면 아래처럼 길을 따라감
 const s=project(u.lane,u),end=len(u.lane)-40;if(s+dir*40<40||s+dir*40>end)return null;
 for(let n=40;;n+=20){const p=point(u.lane,s+dir*n),b=point(u.lane,s+dir*(n-1)),q={x:p.x+u.off.x,y:p.y+u.off.y};if(n>=200||dist(u,q)>=20&&(q.x-u.x)*(p.x-b.x)+(q.y-u.y)*(p.y-b.y)>0)return q}
}
// 투석기는 건물(설치물 제외)과 본부에, 이동 포병은 건물에만 더 큰 피해
const siege=(st,t)=>st.gentle&&t.base?st.gentle:st.siege&&(t.base&&!st.sparesBase||BUILDINGS[t.kind]&&!BUILDINGS[t.kind].wall)?st.siege:1;
// 목책은 같은 길의 적만 막음. 적이 목책 앞면을 넘어가면 되돌림. 이미 완전히 지나간 적은 그대로 둠(결계는 라운드 중에 다시 생기므로)
function blockWalls(towers){
 for(const t of towers){if(!t.dir||t.hp<=0||t.build)continue;const sign=t.side?-1:1;
  for(const u of S.units){if(u.side==t.side||u.lane!=t.lane||fliesOver(u,t))continue;
   const over=wallT(t)+u.r+1-along(t,u)*sign;if(over>0&&over<=2*(wallT(t)+u.r)+1){u.x+=t.dir.x*over*sign;u.y+=t.dir.y*over*sign}}}
}
// 1, 2라운드의 마지막 턴에 한쪽 유닛이 전멸하고 남은 유닛이 이동만 하는지. 그동안 게임이 MARCH_SPEED배로 빨라짐(main.js)
// 싸우거나 후퇴하는 유닛이 있거나, 남은 유닛이 건물, 본부, 드래곤의 사거리 안이거나, 발동을 기다리는 주문이나 스킬 영역이 있으면 전투 중으로 봄
function marching(){
 if(!locked()||S.over||wiped(0)===wiped(1)||S.falls.length||S.drops.length||S.hurls.length||S.stones.length||S.shells.length||S.hells.length||S.flights.length||S.horrors.length)return false;
 const left=S.units.filter(u=>u.hp>0&&!isOrb(u)),e=wiped(0)?0:1,D=woken();
 const guns=[...S.p[e].towers.filter(t=>built(t)&&(gunOf(t).atk||BUILDINGS[t.kind].mortar||BUILDINGS[t.kind].rocket)),...(disarmed(e)?[]:[S.p[e].base])];
 return!left.some(u=>u.fighting||u.retreat||guns.some(b=>BUILDINGS[b.kind]?.mortar?mortarHits(b).includes(u):BUILDINGS[b.kind]?.rocket?rocketHits(b).includes(u):gunHits(b,u)&&(b.base||u.lane==b.lane)&&dist(homeOf(b),u)<rangeOf(b))||D&&dist(D,u)-D.r-u.r<=D.range||beasts().some(b=>dist(b.den,u)<=GNAWER.near||b.mad>0));
}
const gunOf=b=>b.base?BASE_GUN:b.kind=='mercury'&&b.as=='icespire'?BUILDINGS.icespire:b.kind=='mercury'&&b.as=='crystal'?{...BUILDINGS.crystal,atk:BUILDINGS.crystal.atk*BUILDINGS.mercury.mimic.crystal}:BUILDINGS[b.kind];
const gunHits=(b,u)=>!(u.iso>0)&&!(gunOf(b).ground&&airUnit(u)); // 대포와 전장 용광로는 공중 유닛을 공격하지 못함
// 깨어난 수호상이 goal 쪽으로 최대 most만큼 걸음. 유닛과 같은 속도이고, 구조물이라 빙결에 느려지지 않음
function stride(b,goal,most,dt){
 const d=dist(b,goal),n=Math.min(d,most,SPEED*(b.lane===1?1:SIDE_SPEED)*dt);if(d>0){b.x+=(goal.x-b.x)/d*n;b.y+=(goal.y-b.y)/d*n}
}
// 자기 자리로 돌아가고, 다 오면 다시 굳음. 라운드가 끝났으면 준비 시간에도 이어서 돌아감
function goHome(b,dt){
 b.fighting=false;b.aim=null;if(!b.home)return;
 stride(b,b.home,Infinity,dt);if(dist(b,b.home)<.01){Object.assign(b,b.home);b.home=null}
}
// 깨어난 수호상끼리 겹치면 겨눈 적의 둘레를 따라 옆으로 벌어짐
function spread(b,tg,dt){
 const d=dist(b,tg)||1,x=-(tg.y-b.y)/d,y=(tg.x-b.x)/d;
 for(const o of S.p[b.side].towers){if(o===b||!o.home||o.hp<=0||dist(o,b)>=38)continue;
  const side=(b.x-o.x)*x+(b.y-o.y)*y,k=(Math.abs(side)>.5?Math.sign(side):b.id>o.id?1:-1)*SPEED*.5*dt;b.x+=x*k;b.y+=y*k}
}
// 수호상: 자기 자리에서 사거리 안에 들어온 같은 길의 적 중 지금 가장 가까운 적에게 다가가 때림. 사거리는 언제나 원래 자리에서 재므로 멀리 끌려 나가지 않음
function guardStep(b,dt){
 const st=BUILDINGS[b.kind],{reach,leash=0}=st.wake,range=rangeOf(b);b.cd-=dt;if(b.hp<=0){b.poke=null;return}
 let tg=null,best=1e9;
 for(const u of S.units){if(u.side===b.side||u.hp<=0||u.lane!==b.lane||u.veil>0||dist(homeOf(b),u)>=range)continue;const d=gapTo(b,u);if(d<best){best=d;tg=u}}
 if(!tg&&b.poke){
  const p=b.poke;
  if(S.units.includes(p)&&p.hp>0&&p.side!==b.side&&p.lane===b.lane&&!(p.veil>0)&&dist(homeOf(b),p)<=range+leash){tg=p;best=gapTo(b,p)}
  else b.poke=null;
 }
 if(!tg){goHome(b,dt);return}
 if(!b.home){b.home={x:b.x,y:b.y};S.fx.push({side:b.side,x:b.x,y:b.y,r:b.r+18,life:.5,line:'#fff3b0',fill:'#fff3b055'})}
 b.aim=tg;spread(b,tg,dt);best=gapTo(b,tg);b.fighting=best<=reach;
 if(!b.fighting){stride(b,tg,best-reach+4,dt);return} // 4: 조금 밀려도 싸움이 끊기지 않게 더 다가섬
 if(b.cd>0)return;
 b.cd=st.cd;if(shot(b,tg,st.atk)&&tg.hp>0)daze(b.side,tg,'stun',st.stun,true);
 S.fx.push({x:tg.x,y:tg.y,r:tg.r+10,life:.2,line:'#fff3b0',fill:'#fff3b066'});
}
// 갈등의 화성: 가장 가까운 적을 골라, 죽거나 사거리를 벗어나거나 숨을 때까지 같은 적만 공격. 광선이 이어지는 동안 b.aim이 있음(draw.js의 drawLaser)
function laserStep(b,st,dt){
 const{shift}=st.laser,range=rangeOf(b),ok=u=>u.side!==b.side&&u.hp>0&&u.lane===b.lane&&!(u.veil>0)&&!(u.iso>0)&&dist(b,u)<range;
 b.cd=Math.max(0,b.cd-dt);if(b.hp<=0)return;
 if(b.aim&&!(S.units.includes(b.aim)&&ok(b.aim))){b.aim=null;b.heat=0;b.cd=shift} // 쉬고 있었다면 이 시간이 이미 지나서 바로 쏨
 if(b.cd>1e-6)return;
 if(!b.aim){b.heat=0;let best=1e9;for(const u of S.units)if(ok(u)&&dist(b,u)<best){best=dist(b,u);b.aim=u}if(!b.aim)return}
 b.cd=st.cd;
 if(shot(b,b.aim,st.atk*laserRate(b),b.aim.chill>0,'fire')){b.heat++;thaw(b.aim);kindle(b.aim,b.side)} // 빗나가면 공격력이 늘지 않고, 쌓인 것은 그대로
}
const laserRate=b=>{const l=gunOf(b)?.laser;return l?Math.min(l.max,1+l.up*(b.heat||0)):1};
// 전장 용광로: 던진 용암 덩이(b.pour)가 처음 겨눈 적의 발밑을 따라가다가, 떨어진 자리에 작은 용암 웅덩이를 만듦. 그 적이 쓰러지면 마지막으로 있던 곳에 떨어짐. 피해는 faith.js의 hellStep
function pourStep(b,st,dt){
 const p=b.pour,u=p.tg;if(p.t<=0||b.hp<=0)return;
 if(S.units.includes(u)&&u.hp>0&&u.lane===b.lane&&dist(b,u)<rangeOf(b)){p.x=u.x;p.y=u.y}
 p.t-=dt;if(p.t>1e-6)return;p.t=0;
 const wide=b.lane===1?st.pool.mid:st.pool.r;if(riftBlast(b.side,{x:p.x,y:p.y-1},t=>!!UNITS[t.kind]&&!airUnit(t)&&dist(t,p)<wide+t.r,{n:st.pool.hit,k:'fire',el:'fire',burn:true,r:wide,ground:true,boom:'fire'}))return; // 뫼비우스 궤도기구
 const{time,every}=st.pool;S.hells.push({side:b.side,x:p.x,y:p.y,r:b.lane===1?st.pool.mid:st.pool.r,t:time,every,next:0,first:st.pool.hit,dmg:st.atk,lava:true,from:b});
 S.fx.push({id:newId(),clash:'blast',res:'hit',w:.6,a:0,to:0,side:b.side,x:p.x,y:p.y,life:.3,full:.3});
}
// 본부와 공격 건물
function marchStep(towers,dt){
 const sp=SPELLS.fortress;
 for(const p of S.pits)p.life-=dt;S.pits=S.pits.filter(p=>p.life>0);
 for(const w of S.wrecks)w.life-=dt;S.wrecks=S.wrecks.filter(w=>w.life>0);
 for(const b of towers){
  const m=b.march;if(!m||b.hp<=0||b.iso>0)continue;
  m.t+=dt;
  if(m.t<sp.shake+sp.rise-1e-6||laneTruce(b.lane)){m.stop=true;continue}
  const e=1-b.side,sign=b.side?-1:1,eBase=S.p[e].base;
  // 앞을 막는 적 설치물이 있으면 멈춰서 쏘아 부순 뒤 다시 전진
  const wall=towers.find(w=>w.side===e&&w.dir&&w.lane===b.lane&&!w.build&&w.hp>0&&along(w,b)*sign>0&&along(w,b)*sign<=wallT(w)+b.r+6);
  if(wall||gapTo(b,eBase)<=8){m.stop=true;continue}
  const dir=b.side?-1:1,q=onLane(b.lane,b),nxt=nextSpot({x:b.x,y:b.y,lane:b.lane,off:{x:0,y:0}},dir)||eBase;
  // 길 가운데로 부드럽게 붙으며 기본 속도의 절반으로 전진
  const tx=nxt.x+(q.x-b.x)*.35,ty=nxt.y+(q.y-b.y)*.35,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1;
  const v=SPEED*(b.lane===1?1:SIDE_SPEED)*sp.speed*dt;
  b.x+=dx/d*v;b.y+=dy/d*v;
  m.dir={x:dx/d,y:dy/d};m.walk+=v;m.stop=false;
 }
}
function convertTower(t,by){
 const old=t.side,recap=!!t.converted;
 if(t.pupils>0){spillCrew([t]);t.pupils=0}
 S.p[old].towers=S.p[old].towers.filter(o=>o!==t);
 S.p[by].towers.push(t);
 t.side=by;t.converted=!recap;t.convert=null;
 t.stock=0;t.gauge=0;t.charge=0;t.shield=0;t.order=false;t.shift=false;t.full=0;t.aim=t.pour=null;t.heat=0;t.want=null;t.as=null;
 S.p[by].spied=S.p[by].spied.filter(e=>e.id!==t.id);S.p[old].spied=S.p[old].spied.filter(e=>e.id!==t.id);
 note(t,recap?'되찾음!':'개종 완료!','#ffd54f');
 tell(by,recap?`${josa(nameOf(t.kind,by),'을','를')} 되찾았습니다!`:`${josa(nameOf(t.kind,by),'이','가')} 개종되어 우리 것이 되었습니다!`);
 tell(old,`우리 ${josa(nameOf(t.kind,old),'이','가')} 개종되어 넘어갔습니다!`);
 S.fx.push({side:by,x:t.x,y:t.y,r:t.r+30,life:.9,line:'#ffd54f',fill:'#ffe08a55'});
}
function convertStep(towers,dt){
 const sp=SPELLS.convert;
 for(const t of [...towers]){
  const c=t.convert;if(!c)continue;
  if(t.hp<=0||!S.p[t.side].towers.includes(t)){t.convert=null;continue}
  const ts=project(t.lane,t);
  const block=S.units.some(u=>u.side===t.side&&u.hp>0&&!u.phantom&&!isOrb(u)&&u.lane===t.lane&&Math.abs(project(t.lane,u)-ts)<=sp.breakR);
  if(block){c.brk+=dt;if(c.brk>=sp.breakT-1e-6){t.convert=null;note(t,'개종 끊김!','#ff9d6b');tell(c.by,'상대 유닛의 방해로 개종 기도가 끊겼습니다.');tell(t.side,'개종 기도를 끊었습니다!');continue}}
  else c.brk=0;
  c.t-=dt;if(c.t<=1e-6)convertTower(t,c.by);
 }
}
function shoot(b,dt){
 if(!b.base&&laneTruce(b.lane))return;
 const st=gunOf(b),range=rangeOf(b);if(!b.base)dt*=towerRate(b);if(b.numb>0){b.fighting=false;b.aim=null;b.heat=0;if(b.pour)pourStep(b,st,dt);return} // 용의 발톱
 if(shootHorror(b,st,range,dt))return;if(st.wake){guardStep(b,dt);return}if(st.laser){laserStep(b,st,dt);return}if(b.pour)pourStep(b,st,dt);
 b.cd-=dt;if(b.cd>0||b.hp<=0||b.base&&disarmed(b.side))return;
 const e=1-b.side,eBase=S.p[e].base,foes=[...S.units.filter(u=>u.side!=b.side&&u.hp>0&&!laneTruce(u.lane)&&gunHits(b,u)),...S.p[e].towers.filter(t=>t.march&&t.hp>0&&!laneTruce(t.lane)&&(b.base||t.lane===b.lane))];let tg=null,best=range; // 걷는 요새도 적 본부·공격 건물의 대상이 됨
 if(b.march){
  const sign=b.side?-1:1;
  const wall=S.p[e].towers.find(w=>w.dir&&w.lane===b.lane&&!w.build&&w.hp>0&&along(w,b)*sign>0&&dist(b,w)<range);
  if(wall)tg=wall;
  else if(eBase.hp>0&&gapTo(b,eBase)<=Math.min(range,GAP_MAX))tg=eBase;
 }
 if(!tg)for(const u of foes){if(!b.base&&u.lane!=b.lane||u.veil>0)continue;const d=dist(b,u);if(d<best){best=d;tg=u}}
 if(!tg)return;
 if(b.base&&S.p[b.side].eye>0){ // 용의 눈: 범위 안의 모든 적(길은 상관없음)을 한꺼번에. 맞은 적마다 따로 굴림
  b.cd=st.cd;const sun=sunOf(b.side);
  for(const u of foes)if(dist(b,u)<=range+u.r)if(shot(b,u,st.atk,false,sun&&'fire',b)&&sun?.burn)kindle(u,b.side);
  S.fx.push({gaze:.7,x:b.x,y:b.y,r:range,life:.7,side:b.side});return}
 if(b.base&&S.p[b.side].sun){ // 변화의 천왕성(태양 각성): 사거리 안의 가까운 적 최대 3명(외곽 5명)을 동시에 공격 + 화상
  const sun=sunOf(b.side);b.cd=st.cd;b.aim=tg;
  const picks=foes.filter(u=>!(u.veil>0)&&dist(b,u)<range).sort((a,c)=>dist(b,a)-dist(b,c)).slice(0,sun.targets);
  for(const u of picks)if(shot(b,u,st.atk,false,'fire',b)&&sun.burn)kindle(u,b.side);
  S.fx.push({side:b.side,x:b.x,y:b.y,r:b.r+24,life:.35,line:'#8df0e6',fill:'#ffbe3c44'});return}
 b.aim=tg;b.cd=st.cd;hawkCall(b,tg);
 if(st.nova){ // 사랑의 금성(및 흉내 낸 수성): 사방으로 퍼지는 얼음 파동. 같은 적이 짧은 시간 안에 다른 금성에 또 맞으면 피해 30%('별 헤는 밤' 완료 시 해제)
  const base=venusAtk(b),d=BUILDINGS.icespire.dup,free=starDone(b.side);
  for(const u of foes)if(dist(b,u)<=range+u.r){
   const V=u.vh,dup=!free&&V&&V.id!==b.id&&S.now-V.at<d.time;
   if(shot(b,u,base*(dup?d.rate:1),false,'ice',b)){chillUp(u);if(!dup)u.vh={id:b.id,at:S.now}}}
  S.fx.push({nova:.6,x:b.x,y:b.y,r:range,life:.6,side:b.side});return}
 if(st.pool){b.pour={tg,t:st.pool.pour,x:tg.x,y:tg.y};return} // 전장 용광로
 if(st.splash){ // 대포: 맞은 적 주변의 다른 적에게도 피해
  const{r,atk}=st.splash;
  talionRun(b,ctx=>{
   shot(b,tg,st.atk);
   if(b.lost!==tg)for(const u of foes)if(u!==tg&&!u.base&&dist(tg,u)<=r)shot(b,u,atk,false,'',tg);
   talionFlush(ctx,0);
  });
  if(b.lost!==tg)S.fx.push({boom:true,x:tg.x,y:tg.y,r,side:b.side,flare:1,soot:1,life:.9,full:.9});return} // soot: 연기가 짙은 포탄의 폭발 (모양만)
 if(shot(b,tg,st.atk,false,st.chill&&'ice')&&st.chill)chillUp(tg);
}
// 깨어난 용사: 겨눈 적 말고도 가까운 적을 함께 공격 (모두 합쳐 targets명). 맞은 적의 목록을 돌려줌
function cleave(u,tg,foes){
 const{targets,reach}=UNITS[u.kind].stack;
 const more=foes.filter(f=>f!==tg&&f.hp>0&&sees(u,f)&&gapTo(u,f)<=reach).sort((a,b)=>gapTo(u,a)-gapTo(u,b)).slice(0,targets-1);more.forEach(f=>strike(u,f,atkOf(u),power()));
 S.fx.push({x:u.x,y:u.y,r:reach+u.r,life:.15,line:'#ffe08a',fill:'#ffe08a44'});return[tg,...more];
}
// 궁극의 용사: 겨눈 적 쪽으로 나가는 충격파. 이번 공격에 이미 맞은 적(done)과 본부는 제외
function shockwave(u,tg,foes,done){
 const{len:L,half,rate}=UNITS[u.kind].stack.wave,d=dist(u,tg)||1,dx=(tg.x-u.x)/d,dy=(tg.y-u.y)/d;
 for(const f of foes){if(f.hp<=0||f.base||done.includes(f))continue;const x=f.x-u.x,y=f.y-u.y,a=x*dx+y*dy;
  if(a>=0&&a<=L+f.r&&Math.abs(x*dy-y*dx)<=half+f.r)strike(u,f,atkOf(u)*rate,power())}
 S.fx.push({wave:true,side:u.side,half,x:u.x,y:u.y,tx:u.x+dx*L,ty:u.y+dy*L,life:.4});
}
// 휠윈드: 주변의 적 유닛(길은 상관없음)과 드래곤을 모두 벰. 건물, 설치물, 본부는 맞지 않음. 일반 공격처럼 대상마다 명중 굴림을 함
function whirlHit(u){
 const{rate,reach,crit}=SPELLS.whirl;u.gust=crit;let struck=false; // gust: 휠윈드의 공격에만 더해지는 치명타 확률 (game.js의 strike)
 talionRun(u,ctx=>{
  for(const f of[...S.units.filter(o=>o.side!=u.side&&canHit(u,o)),...wilds()])if(f.hp>0&&gapTo(u,f)<=reach){strike(u,f,atkOf(u)*rate,power(),false,false);if(!f.neutral)struck=true}
  if(struck)avenge(u,undefined,ctx);else talionFlush(ctx,0);
 });
 u.gust=0;
}
// u.whirl: 남은 공격 횟수, u.spun: 지난 공격부터 흐른 시간. 맞을 적이 없어도 한 번으로 셈. 빙결과 시간 가속은 기본 공격처럼 간격에 적용됨
function whirlStep(u,dt){
 const every=UNITS[u.kind].cd*SPELLS.whirl.pace;u.spun=(u.spun||0)+dt*tempo(u);
 if(u.spun<every-1e-6)return;
 u.spun-=every;whirlHit(u);if(--u.whirl<=0)u.whirl=u.spun=0;
}
// 위치 사수로 멈춘 유닛의 자기 자리 (keepStand가 돌아오는 곳)
const postOf=u=>{const t=u.stand;if(t.back)return t.back;if(t.s===null)return{x:u.x,y:u.y};const p=point(u.lane,t.s);return{x:p.x+u.off.x,y:p.y+u.off.y}};
// 공병과 장인이 수리할 가장 가까운 것. m: UNITS의 fix나 tend, ok: 수리할 수 있는 종류인지. 위치 사수 중에는 자기 자리에서 m.stand 안만, 앞을 막은 설치물이 있으면 그것까지만
function mendPick(u,towers,m,ok){
 const dir=u.side?-1:1,wall=u.stand?.wall?.hp>0?u.stand.wall:null,home=u.stand&&{...postOf(u),r:u.r};let best=null,least=1e9;
 for(const t of towers){if(t.side!=u.side||t.lane!==u.lane||t.hp<=0||t.hp>=t.max-1e-6||BUILDINGS[t.kind]?.outpost||!ok(t)||wall&&t!==wall&&along(wall,t)*dir>0)continue;
  const d=gapTo(u,t);if(d<least&&d<=m.r+reachMore(t)&&(!home||gapTo(home,t)<=m.stand+reachMore(t))){least=d;best=t}}
 return best;
}
// 수리하러 나간 유닛은 끝나면 자기 자리로 돌아옴
function leavePost(u){const t=u.stand;if(t){t.back=postOf(u);t.s=null;t.away=true;t.foe=null}}
// 공병: 근처(같은 길 r, 위치 사수 중 stand)에 건설 중인 아군 구조물이 있으면 우선 참여(진행 속도 +25%, 건물당 1명). 없으면 본부 수리(최대 maxBase기, 초당 hp)
function repair(u,towers,dt){
 const cfg=UNITS[u.kind].fix,{hp,maxBase}=cfg;if(u.phantom)return false;
 const bld=mendPick(u,towers,cfg,t=>t.build===1);
 if(bld){
  u.fix=bld;leavePost(u);
  if(gapTo(u,bld)>6){walk(u,bld,dt);return true}
  u.halt=true;u.face={x:bld.x,y:bld.y};bld.boosted=true;
  return true;
 }
 const b=hurtBase(u,cfg);if(!b)return false;
 // 동시 본부 수리 인원 제한 (최대 maxBase기)
 const cur=S.units.filter(o=>o!==u&&o.side===u.side&&o.hp>0&&o.fix===b&&traitOf(o,'fix')).length;
 if(cur>=maxBase)return false;
 u.fix=b;leavePost(u);
 if(gapTo(u,b)>6){walk(u,b,dt);return true}
 u.halt=true;u.face={x:b.x,y:b.y};const n=Math.min(b.max-b.hp,hp*mendRoll(u,'fix',dt)*healRate(b));b.hp+=n;u.mended=(u.mended||0)+n;grow(u.side,n);
 u.fixed=(u.fixed||0)+dt;if(u.fixed>=PACE-.001){note(b,'수리 +'+Math.ceil(u.mended),'#8df09a');questBase(u.side);u.fixed=u.mended=0}
 return true;
}
// 피해를 준 순간의 타격 이펙트와 소리 (impact.js). 모든 공격과 주문, 스킬의 피해가 여기를 거침. 배속이어도 화면에는 HIT_TIME초 동안 보임
// k: 무기(impact.js의 WEAPON_FX), from: 피해가 온 곳(없으면 제자리에서 터짐), res: 굴림 결과, w: 세기, lag: 맞기까지의 시간(그동안 투사체가 날아감), side: 때린 진영(없으면 맞은 것이 보일 때만 보임)
// guarded: 방어막이나 불멸이 막음, soft: 화상처럼 약하게 이어지는 피해(움찔거리지 않고 작게), extra: 투사체를 그릴 때 쓰는 값
const HIT_TIME=.3,SOFT_MAX=40; // SOFT_MAX: 동시에 보이는 약한 타격의 수
const blowWeight=n=>Math.max(.75,Math.min(1.7,(n/15)**.35));
function mark(tg,k,{from,res='hit',w=1,lag=0,side,guarded,dead,soft},extra){
 if(soft&&S.fx.reduce((n,f)=>n+(f.soft?1:0),0)>=SOFT_MAX)return;
 const wall=!!tg.dir&&!!from,rate=flowRate(),life=(HIT_TIME+lag)*rate;let a=from?Math.atan2(tg.y-from.y,tg.x-from.x):-Math.PI/2,at;
 if(wall){ // 설치물은 넓으므로 때린 쪽의 앞면, 때린 것과 나란한 자리
  const d=tg.dir,s=Math.sign(along(tg,from))||1,o=Math.max(-26,Math.min(26,(from.y-tg.y)*d.x-(from.x-tg.x)*d.y));
  a=Math.atan2(-d.y*s,-d.x*s);at={x:tg.x-d.y*o+d.x*s*wallT(tg),y:tg.y+d.x*o+d.y*s*wallT(tg)};
 }else at=from?{x:tg.x-Math.cos(a)*tg.r*.6,y:tg.y-Math.sin(a)*tg.r*.6}:{x:tg.x,y:tg.y};
 S.fx.push({id:newId(),clash:k,mat:guarded?'ward':matterOf(tg),res,w:Math.round(w*100)/100,...(side===undefined?{}:{side}),...at,a,to:soft?0:tg.id||0,life,full:life,
  ...(lag?{lag:lag*rate}:{}),...(from?{}:{self:1}),...(soft?{soft:1}:{}),...(dead?{dead:1}:{}),...(UNITS[tg.kind]&&airUnit(tg)?{air:1}:{}),...extra});
}
// 유닛, 드래곤, 건물, 본부의 공격 한 번. 결과는 방금 굴린 rolled. from: 다른 곳에서 번진 피해면 그 가운데 (투사체 없이, 처음 맞은 것과 같은 때에 맞음)
function clash(u,tg,guarded,dead,atk,el,from){
 const st=UNITS[u.kind],melee=!!st&&st.range<50,k=st?.blast?'fire':weaponOf(u,el),fly=!melee&&!from&&has(SHOTS,k),d=dist(u,tg),tint=k=='fire'&&(u.kind=='wyrm'||u.neutral&&!u.den)?{blue:1}:k=='fire'&&u.kind=='gnawer'?{gold:1}:null; // blue: 용의 푸른 불, gold: 새끼 용의 노란 불 (모양만 다름)
 const lag=melee||!has(SHOTS,k)?0:from?.07:Math.min(SHOTS[k].slow||.1,.03+d/2500);
 mark(tg,k,{from:from||u,res:!rolled?'miss':rolled===ROLL.crit?'crit':rolled===ROLL.hard?'hard':'hit',w:blowWeight(melee?atkOf(u):atk),lag,side:u.side,guarded,dead},
  fly?{tx:u.x,ty:u.y,by:u.id||0,src:st?airUnit(u)?'air':'unit':u.base?'base':u.neutral?'dragon':'tower',...tint}:tint);
}
// 광신도와 불의 정령(화염 속성 피해와 화상): 가까운 적 모두(유닛, 건물, 본부, 드래곤)에게 피해를 주고 죽음
function explode(u,towers){
 const st=UNITS[u.kind],e=1-u.side,baseDmg=u.cloned?UNITS.reliquary.devour.zealotDmg:atkOf(u);
 const shieldWalls=towers.filter(w=>w.side==e&&w.kind=='barrier'&&built(w)&&w.dir&&w.lane===u.lane&&gapTo(u,w)<=st.blast);
 const blocked=new Set();
 talionRun(u,ctx=>{
  for(const f of [...S.units.filter(o=>o.side==e),...towers.filter(t=>t.side==e),...(oathOn(u.side)?[]:[S.p[e].base]),...wilds()]){
   if(f.hp<=0||!canHit(u,f)||gapTo(u,f)>st.blast)continue;
   const wall=shieldWalls.find(w=>f!==w&&(f.lane===w.lane||f.base)&&along(w,u)*along(w,f)<0);
   if(wall){blocked.add(wall);continue}
   const splashDmg=!u.cloned&&st.splashAtk!=null&&f!==u.at?st.splashAtk+(atkOf(u)-st.atk):baseDmg;
   if(strike(u,f,splashDmg,power(),false,true,st.sear&&'fire')&&st.sear)kindle(f,u.side);
  }
  talionFlush(ctx,0);
 });
 // 장송 사제가 근처에 있으면 같은 자리에서 적 유닛에게만 절반 피해로 한 번 더 폭발 (추가 연쇄 없음)
 if(u.kind=='zealot'&&dirgeOf(u)){
  const dmg2=Math.round(baseDmg*UNITS.dirgepriest.dirge.zealotRate);
  for(const f of S.units)if(f.side==e&&f.hp>0&&canHit(u,f)&&gapTo(u,f)<=st.blast)strike(u,f,dmg2,power(),false,true,'');
  S.fx.push({boom:true,x:u.x,y:u.y,r:st.blast+u.r,life:.7,full:.7,side:u.side});
 }
 for(const w of blocked)S.fx.push({side:w.side,x:w.x,y:w.y,r:34,life:.35,line:'#9fe2ff',fill:'#7cc4f044'});
 u.hp=0;u.suicide=true;S.fx.push({boom:true,x:u.x,y:u.y,r:st.blast+u.r,life:.8,full:.8,side:u.side},{id:newId(),clash:'blast',res:'hit',w:1,a:0,to:0,side:u.side,x:u.x,y:u.y,life:.3,full:.3});
}
// 불의 정령: 가장 가까운 적 유닛이나 구조물, 본부(없으면 깨어난 용과 비늘갉이)로 빠르게 달려가 자폭. 시간이 다 되면 그 자리에서 터짐. 가까이에 아무도 없으면 길을 따라 나아감. 전술은 따르지 않음
function dartStep(u,towers,dt){
 const{speed,time,seek}=UNITS[u.kind].dart,e=1-u.side,base=S.p[e].base;u.dart=(u.dart??time)-dt;
 const pick=list=>{let best=seek,tg=null;for(const f of list){const d=gapTo(u,f);if(f.hp>0&&d<best){best=d;tg=f}}return tg};
 const tg=pick([...S.units.filter(o=>o.side===e&&o.lane===u.lane&&canHit(u,o)&&sees(u,o)&&lowReach(u,o)),...towers.filter(t=>t.side===e&&t.lane===u.lane&&!fliesOver(u,t)),...(!oathOn(u.side)&&lowReach(u,base)?[base]:[])])||(u.lane===LOW.lane?pick(wilds()):null);
 if(u.dart<=1e-6||tg&&gapTo(u,tg)<=UNITS[u.kind].range){u.fighting=true;if(tg)u.at=tg;explode(u,towers);return}
 walk(u,tg||nextSpot(u,u.side?-1:1)||base,dt*speed);
}
// 종자가 들어갈 가장 가까운 기사 학교나, 장인이 들어갈 대장간 (같은 길만. 없으면 null)
const guild=t=>BUILDINGS[t.kind].drill||BUILDINGS[t.kind].work;
const roomy=t=>{const b=BUILDINGS[t.kind];return!t.build&&!(t.iso>0)&&(b.work?!t.pupils&&t.want!==0:!b.drill?.cap||(t.pupils||0)<b.drill.cap)}; // 대장간은 비어 있고 장인 배치 토글이 켜져 있으면 체력과 무관하게 입장 가능. 기사 학교는 cap명까지
const schoolFor=(u,towers)=>towers.filter(t=>{const d=guild(t);return d&&d.from==u.kind&&roomy(t)&&t.side==u.side&&t.lane===u.lane&&t.hp>0&&dist(t,u)<=d.r+reachMore(t)}).sort((a,b)=>dist(a,u)-dist(b,u))[0]||null;
// 대장간에 들어간 장인은 계속 안에 있음(t.pupils가 1). 학교에 닿은 종자는 전장에서 사라지고 다음 턴 시작에 기사로 나옴. 죽은 것이 아니므로 처치나 스택으로 세지 않음
function enroll(){
 S.units=S.units.filter(u=>{const t=u.school;if(!t||t.hp<=0||u.hp<=0||!roomy(t)||dist(t,u)>t.r+u.r+4)return true;t.pupils=(t.pupils||0)+1;note(t,BUILDINGS[t.kind].work?'장인이 일을 시작!':'입학!','#ffe08a');return false});
}
// 부서진 기사 학교와 대장간에서 안에 있던 종자와 장인이 나옴
function spillCrew(towers){
 for(const t of towers)if(t.hp<=0&&t.pupils>0)for(let i=0;i<t.pupils;i++)sortie(t.side,guild(t).from,t.lane,t.x+rand(31)-15,t.y+rand(31)-15);
}
// 1, 2라운드의 마지막 턴에 본부를 GOHOME초 동안 공격한 유닛은 철수(u.went). 죽은 것으로 세지 않음. 다음 출격이 없는 본부가 무너질 때까지 맞는 것을 막음
function goHomeStep(u,dt){
 if(!u.at||!u.at.base||!locked()||(u.siegeT=(u.siegeT||0)+dt)<GOHOME-1e-6)return false;
 u.went=true;S.fx.push({side:u.side,x:u.x,y:u.y,text:'철수',col:'#cfe3ff',life:1});const P=S.p[u.side];
 if(!P.went){P.went=true;tell(u.side,`마지막 턴에 상대 본부를 ${secs(GOHOME)} 동안 공격한 유닛은 철수합니다.`)}
 return true}
// 유닛의 공격 한 번
function attack(u,tg,foes,far){
 if(UNITS[u.kind].volley){volley(u,tg);return} // 공성탑 (siege.js)
 if(UNITS[u.kind].carry&&obsAttack(u,tg,foes,far))return; // 천구 거상 (walkobs.js)
 const st=UNITS[u.kind],mult=t=>siege(st,t)*power();
 const el=st.sear?'fire':st.chill||traitOf(u,'golem')&&golemChill(u.side)?'ice':''; // 피해의 속성
 const blow=(t,atk,sure,from)=>{const h=u.heirAtk||0,sg=h&&mult(t)>power(),ok=strike(u,t,sg?Math.max(0,atk-h):atk,mult(t),sure||!!st.thaw&&t.chill>0,true,el,from);if(sg&&t.hp>0)strike(u,t,h,power(),sure||!!st.thaw&&t.chill>0,false,el,from);if(ok&&st.thaw)thaw(t);if(ok&&st.sear&&!(t.base&&st.gentle))kindle(t,u.side);return ok}; // 화염은 빙결에 걸린 적에게 반드시 치명타. 빗나가면 false
 const shatter=traitOf(u,'shatter')&&(tg.chill>0||tg.flame>0),ambush=pounce(u,tg);reveal(u);u.slip=0; // 연합의 기습. 빗나가도 은신은 풀림
 const multi=traitOf(u,'multi'),extra=multi?foes.filter(f=>f!==tg&&f.hp>0&&sees(u,f)&&gapTo(u,f)<=(f.base||f.neutral?Math.min(far,GAP_MAX):far)).sort((a,b)=>gapTo(u,a)-gapTo(u,b)).slice(0,multi.targets-1):[];
 const multi2=!multi&&st.multi2?foes.filter(f=>f!==tg&&f.hp>0&&sees(u,f)&&gapTo(u,f)<=(f.base||f.neutral?Math.min(far,GAP_MAX):far)).sort((a,b)=>gapTo(u,a)-gapTo(u,b)).slice(0,st.multi2-1):[];
 const baseAtk=u.pAtk??atkOf(u)*(multi&&!extra.length?multi.focus:1);
 const curseHit=t=>{if(!multi||t.hp<=0||t.base||t.neutral||Math.random()>=multi.curseRate)return;
  if(UNITS[t.kind]){if(t.miracle>0)return;if(Math.random()<.5){t.wither=Math.max(t.wither||0,multi.curseTime*mercyMul(u.side));castRite('wither',u.side,t.x,t.y,t.r,t.id)}else{infect(t,1);castRite('plague',u.side,t.x,t.y,t.r,t.id)}}
  else if(BUILDINGS[t.kind]&&!BUILDINGS[t.kind].wall){t.rot=Math.max(t.rot||0,multi.curseTime);castRite('rot',u.side,t.x,t.y,t.r)}};
 const landed=talionRun(u,ctx=>{const ok=blow(tg,baseAtk,!!shatter||ambush);const cr=ok&&rolled===ROLL.crit;gainEnergy(u);if(ok)curseHit(tg);for(const f of extra)if(blow(f,atkOf(u),false))curseHit(f);for(const f of multi2)blow(f,atkOf(u),false);if(!tg.neutral)avenge(u,tg,ctx);else talionFlush(ctx,0);return{ok,cr}}),crit=landed.cr;
 if(crit&&traitOf(u,'shatter')){ // 견습 법사: 치명타마다 에메랄드 빛이 터지고, 투사체가 주변의 다른 적 유닛에게 이어짐
  const{r,lag}=st.shatter;S.fx.push({emerald:true,x:tg.x,y:tg.y,r,life:.6,side:u.side});
  for(const f of foes)if(f!==tg&&UNITS[f.kind]&&f.hp>0&&dist(tg,f)<=r){S.chips.push({u,tg:f,x:tg.x,y:tg.y,t:lag});S.fx.push({shard:lag,x:tg.x,y:tg.y,tx:f.x,ty:f.y,life:lag+.25,side:u.side})}}
 if(landed.ok){ // 맞았을 때만 생기는 효과
  if(st.chill||traitOf(u,'golem')&&golemChill(u.side))chillUp(tg);
  if(traitOf(u,'brand')&&UNITS[tg.kind]&&!tg.neutral&&tg.hp>0&&!(tg.miracle>0)&&!hasLeadWard(tg))tg.brand=1; // 마법 도둑의 표식 (skill.js의 tripped)
  if(traitOf(u,'hunt')&&!u.hunted&&track(tg))u.hunted=true} // 사냥개
 if(landed.ok&&traitOf(u,'quell'))quell(u,tg);
 if(landed.ok&&st.chips)boneChips(u,tg,foes); // 해골 골렘
 if(st.splash&&u.lost!==tg){for(const f of foes)if(f!==tg&&f.hp>0&&dist(tg,f)<=st.splash.r)blow(f,st.splash.atk,false,tg);S.fx.push({boom:true,x:tg.x,y:tg.y,r:st.splash.r,life:.6,full:.6,side:u.side,...(u.kind=='wyrm'?{blue:1}:{})})}
 if(st.rubble&&u.lost!==tg){const{r,rate}=st.rubble;for(const f of foes)if(f!==tg&&UNITS[f.kind]&&f.hp>0&&!airUnit(f)&&dist(tg,f)<=r)strike(u,f,atkOf(u)*rate,power(),false,true,el,tg);S.fx.push({side:u.side,x:tg.x,y:tg.y,r,life:.4,line:'#d8c8a8',fill:'#d8c8a833'})} // 투석기: 돌 조각이 주변의 지상 유닛에게 튐
 if(traitOf(u,'stack')&&awake(u.side)){const done=cleave(u,tg,foes);if(S.p[u.side].rank>1)shockwave(u,tg,foes,done)}
 if(traitOf(u,'sweep')){u.blows=(u.blows||0)+1;u.tail=u.blows%st.sweep.every===0;if(u.tail){sweepFx(u,tg,u.side);for(const f of sweepList(u,tg,foes.filter(f=>sees(u,f)),st.sweep))if(f!==tg)blow(f,atkOf(u))}} // 길들인 새끼 용의 작은 화염 숨결 (gnawer.js, 화상 없음)
 u.cd=u.pCd??st.cd;if(flockKind(u.kind))u.flock=flockUnit(u)?flockNow(u.side):0; // 드래곤을 공격한 것은 세지 않음
}
// 견습 법사의 이어진 투사체(S.chips): 정해진 시간 뒤 대상에게서 폭발. 그 전에 대상이 쓰러지면 사라지고, 쏜 유닛이 쓰러져도 폭발함. 이 치명타로는 다시 이어지지 않음
function chipStep(dt){
 for(const c of S.chips){c.t-=dt;if(c.t>1e-6||c.tg.hp<=0)continue;
  strike(c.u,c.tg,atkOf(c.u)*UNITS[c.u.kind].shatter.rate,power(),true,true,'',c);S.fx.push({emerald:true,x:c.tg.x,y:c.tg.y,r:26,life:.6,side:c.u.side})}
 S.chips=S.chips.filter(c=>c.t>1e-6);
}
// 명왕신: 적을 쫓지 않고 적 본부로만 나아감(설치물에는 막힘). 주변의 모든 적에게 별똥별을 떨어뜨리고, 적이 있으면 느려짐. 길은 상관없음
function starWalk(u,towers,dt){
 const{r,every,slow}=UNITS[u.kind].star,dmg=UNITS[u.kind].star.dmg,e=1-u.side,base=S.p[e].base,noBase=oathOn(u.side);
 const list=[...S.units.filter(o=>o.side===e),...towers.filter(t=>t.side===e),...(noBase?[]:[base]),...strays()].filter(o=>o.hp>0&&dist(o,u)<r+o.r);
 u.fighting=list.length>0;if(!noBase&&list.includes(base))u.at=base;u.star=(u.star??every)-dt*tempo(u);
 if(u.star<=1e-6){u.star+=every;for(const o of list)scorch(o,skillDmg(u,dmg)*razeUp(u.side,o),false,'',{k:'arcane',who:u.side})}
 if(noBase&&u.lane!==LOW.lane){const line=oathLine(u.side,u.lane);if(line){const dir=u.side?-1:1;if((project(u.lane,u)-line.s)*dir>=0){u.halt=true;u.face=nextSpot(u,dir)||base;return}}}
 if(gapTo(u,base)<=8){u.face=base;return}
 if(u.lane===LOW.lane&&(inRing(u)||lowDeep(u.side,u)>LOW_MID-LOW.zone)){const k=S.dragon?(u.side?1:-1)*(DRAGON.range+DRAGON.r+u.r+8)*Math.SQRT1_2:0,to={x:RING.x+k,y:RING.y-k};if(dist(u,to)<=5)u.halt=true;else walk(u,to,dt*(list.length?slow:1));return} // 아랫길에서는 공터의 가운데(드래곤이 있으면 그 사거리 바로 밖)까지만. 드래곤에게 피해를 줄 수 없으므로
 walk(u,nextSpot(u,u.side?-1:1)||base,dt*(list.length?slow:1));
}
// 세관 상단 수레: 아군 본부로 이동해 도착하면 보상 골드를 지급하고, 파괴되면 상대가 일부를 약탈함
function cartWalk(u,dt){
 const P=S.p[u.side],base=P.base;u.face=base;
 if(dist(u,base)<=55){P.gold+=u.reward;note(base,'+'+u.reward+'G','#f2c14e');tell(u.side,`세관 수레가 도착해 ${u.reward}골드를 받았습니다.`);u.hp=0;u.went=true;return}
 walk(u,base,dt*(u.speed||.75));
}
function cartLoot(){
 for(const u of S.units){
  if(!UNITS[u.kind].cart||u.hp>0||u.went)continue;
  const foe=1-u.side,n=Math.round((u.reward||0)*(u.loot||.6));
  if(n>0){S.p[foe].gold+=n;note(u,'약탈 +'+n+'G','#ff9d6b');tell(foe,`상대 세관 수레를 부숴 ${n}골드를 약탈했습니다.`);tell(u.side,`세관 수레가 약탈당했습니다! (상대 +${n}골드)`)}
 }
}
// 강화한 세관의 징발 수레: 같은 길목의 가장 먼 아군 전선(최대 거점 위치)까지 다녀옴. 귀환 시 본부에서 다녀온 최대 직선 거리(u.peak)에 비례해 골드 지급
function tributeGoal(u){
 const L=len(u.lane),side=u.side,toS=p=>side?L-project(u.lane,p):project(u.lane,p);
 const post=POSTS.find(p=>p.lane===u.lane),cap=post?toS(post):L;
 const allies=S.units.filter(o=>o.side===side&&o.lane===u.lane&&o.hp>0&&!o.phantom&&!isOrb(o)&&!isHawk(o)&&!UNITS[o.kind].cart&&!UNITS[o.kind].tribute);
 if(!allies.length)return null;
 const front=Math.min(cap,Math.max(...allies.map(toS)));
 return point(u.lane,side?L-front:front);
}
function tributeWalk(u,dt){
 const P=S.p[u.side],base=P.base,dBase=dist(u,base);
 if(dBase>(u.peak||0))u.peak=dBase;
 if(!u.back){
  const to=tributeGoal(u);
  if(!to||dist(u,to)<=22){u.back=true;note(u,'복귀 시작','#ffe08a')}
  else{u.face=to;walk(u,to,dt*(u.speed||.85));return}
 }
 u.face=base;
 if(dBase<=55){
  const gold=Math.max(1,Math.round((u.peak||0)/100*(u.per||12)));
  P.gold+=gold;note(base,'+'+gold+'G','#f2c14e');tell(u.side,`징발 수레가 귀환해 ${gold}골드를 가져왔습니다.`);
  u.hp=0;u.went=true;return;
 }
 walk(u,base,dt*(u.speed||.85));
}
function tributeLoot(){
 for(const u of S.units){
  if(!UNITS[u.kind].tribute||u.hp>0||u.went)continue;
  const foe=1-u.side,gold=Math.max(1,Math.round((u.peak||0)/100*(u.per||12))),n=Math.round(gold*(u.loot||.6));
  if(n>0){S.p[foe].gold+=n;note(u,'약탈 +'+n+'G','#ff9d6b');tell(foe,`상대 징발 수레를 부숴 ${n}골드를 약탈했습니다.`);tell(u.side,`징발 수레가 약탈당했습니다! (상대 +${n}골드)`)}
 }
}
// 지휘소: 길목당 1채. 실제 30초마다 에너지(t.charge)가 차면 같은 길 최전방 아군 무리에게 상황별 주문 효과를 발동
function demolishStep(towers,dt){
 const sp=SPELLS.demolish;
 for(const t of towers){
  if(!(t.demolish>0)||t.hp<=0)continue;
  t.demolish-=dt;if(t.demolish>1e-6)continue;
  t.demolish=0;
  const dmg=Math.min(sp.cap,Math.max(0,t.hp));
  for(const u of S.units)if(u.side!==t.side&&u.hp>0&&!isOrb(u)&&dist(u,t)<=sp.blast+u.r)scorch(u,dmg,true,'',{k:'fire',side:t.side,demolish:true});
  t.hp=0;t.demolished=true;
  S.fx.push({boom:true,x:t.x,y:t.y,r:sp.blast,side:t.side,flare:1,soot:1,life:1.2,full:1.2},{id:newId(),clash:'blast',res:'hit',w:1.3,a:0,to:0,side:t.side,x:t.x,y:t.y,life:.35,full:.35});
  note(t,'초토화!','#ff7a45');
 }
}
function laneSpellStep(dt){
 for(let l=0;l<3;l++)if(S.truces[l]>0)S.truces[l]=Math.max(0,S.truces[l]-dt);
 for(let l=0;l<2;l++)if(S.wastes[l]){S.wastes[l].t-=dt;if(S.wastes[l].t<=1e-6)S.wastes[l]=null}
 const sp=SPELLS.wasteland;
 for(const u of S.units){
  if(u.hp<=0||!inWaste(u)){u.hungerT=0;u.hunger=0;continue}
  u.hungerT=(u.hungerT||0)+dt;
  u.hunger=Math.min(sp.cap,Math.floor(u.hungerT/sp.every+1e-6)*sp.step);
 }
}
function commandStep(towers,dt){
 for(const b of towers){const c=BUILDINGS[b.kind].command;if(!c||!built(b)||b.numb>0||laneTruce(b.lane))continue;
  b.charge=Math.min(ENERGY.max,(b.charge||0)+dt*towerRate(b)*(ENERGY.max/c.every)*leadEnergyMul(b));
  if(b.charge<ENERGY.max-1e-6)continue;
  const L=len(b.lane),side=b.side,toS=p=>side?L-project(b.lane,p):project(b.lane,p);
  const my=S.units.filter(u=>u.side===side&&u.lane===b.lane&&u.hp>0&&!u.phantom&&!isOrb(u)&&!isHawk(u)&&!UNITS[u.kind].cart&&!UNITS[u.kind].tribute);
  if(!my.length)continue;
  my.sort((p,q)=>toS(q)-toS(p));const front=my[0];
  const allies=my.filter(u=>dist(u,front)<=c.r),foes=S.units.filter(u=>u.side!==side&&u.lane===b.lane&&u.hp>0&&!isOrb(u)&&!(u.veil>0)&&dist(u,front)<=c.r);
  const fighting=allies.some(u=>u.fighting),melee=allies.filter(u=>u.fighting&&canWhirl(u));
  let pick=null,spot=front;
  if(allies.length<foes.length&&melee.length){
   pick='whirl';
   if(melee.length>=2){melee[0].whirl=SPELLS.whirl.hits;melee[1].whirl=SPELLS.whirl.hits}
   else melee[0].whirl=SPELLS.whirl.hits*2;
   S.fx.push({side,x:melee[0].x,y:melee[0].y,r:SPELLS.whirl.r,life:.8,line:SPELLS.whirl.line,fill:SPELLS.whirl.fill});
  }else if(fighting){
   const aHp=allies.reduce((s,u)=>s+u.hp/u.max,0)/allies.length,fHp=foes.length?foes.reduce((s,u)=>s+u.hp/u.max,0)/foes.length:0;
   pick=(allies.length<foes.length||aHp<fHp)?'shield':'charge';
  }else if(!front.stand){
   pick='rush';
  }else{
   const back=my.find(u=>!u.stand);
   if(back){pick='rush';spot=back}
   else{const pool=['shield','charge','rush','whirl'];pick=pool[rand(pool.length)]}
  }
  b.charge=0;
  if(pick==='shield'){
   const list=my.filter(u=>dist(u,spot)<=SPELLS.shield.r);
   list.forEach(u=>{u.shield=Math.max(u.shield||0,SPELLS.shield.amount*shieldMul(u));u.kShield=true;castRite('shielded',side,u.x,u.y,u.r,u.id)});
   S.fx.push({side,x:spot.x,y:spot.y,r:SPELLS.shield.r,life:.9,line:SPELLS.shield.line,fill:SPELLS.shield.fill});
  }else if(pick==='charge'){
   const list=my.filter(u=>dist(u,spot)<=SPELLS.charge.r);
   list.forEach(u=>{u.charge=SPELLS.charge.time;castRite('charged',side,u.x,u.y,u.r,u.id)});
   S.fx.push({side,x:spot.x,y:spot.y,r:SPELLS.charge.r,life:.9,line:SPELLS.charge.line,fill:SPELLS.charge.fill});
  }else if(pick==='rush'){
   const list=my.filter(u=>dist(u,spot)<=SPELLS.rush.r);
   list.forEach(u=>{u.rush=SPELLS.rush.time});
   S.fx.push({side,x:spot.x,y:spot.y,r:SPELLS.rush.r,life:.9,line:SPELLS.rush.line,fill:SPELLS.rush.fill});
  }else if(pick==='whirl'&&!(allies.length<foes.length&&melee.length)){
   const m=my.find(canWhirl);if(m){m.whirl=SPELLS.whirl.hits;S.fx.push({side,x:m.x,y:m.y,r:SPELLS.whirl.r,life:.8,line:SPELLS.whirl.line,fill:SPELLS.whirl.fill})}
  }
  note(b,'지휘: '+SPELLS[pick].name,'#ffe08a');
 }
}
// 수도 성채: 주변 지상 적에게 주기적으로 끓는 기름을 부어 피해와 둔화를 줌
function gateBoilStep(towers,dt){
 for(const b of towers){const v=BUILDINGS[b.kind].boil;if(!v||!built(b)||b.numb>0||laneTruce(b.lane))continue;
  b.charge=Math.min(ENERGY.max,(b.charge||0)+dt*towerRate(b)*(ENERGY.max/v.every)*leadEnergyMul(b));
  if(b.charge<ENERGY.max-1e-6)continue;
  const foes=S.units.filter(u=>u.side!==b.side&&u.lane===b.lane&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&dist(b,u)<=v.r);
  if(!foes.length)continue;
  b.charge=0;S.fx.push({side:b.side,x:b.x,y:b.y,r:v.r,life:.6,line:'#ff9d2e',fill:'#ff7a2e44'});
  for(const u of foes){scorch(u,v.dmg,false,'fire',{k:'fire',w:1.1});if(u.hp>0&&!(u.miracle>0)){u.tSlow=Math.max(u.tSlow||0,v.slow);u.tSlowRate=Math.max(u.tSlowRate||0,1-v.rate)}}
 }
}
// 납 차폐탑 (리워크): 같은 길 최대 2채 공유 에너지 바(2채면 충전 1.5배). 100 도달 시 다음 출격 유닛 전체에 1체력 특수 차폐막(u.leadWard) 부여
const leadMax=t=>!!(t&&t.kind=='leadtower'&&built(t)&&!(t.numb>0)&&(t.charge||0)>=ENERGY.max-1e-6);
const hasLeadWard=t=>!!(t&&t.leadWard>0&&UNITS[t.kind]);
const leadTowerResist=()=>0;
const leadSuppressed=()=>false;
const leadEnergyMul=()=>1;
function leadTowerStep(){}
function leadWardCharge(side,lane,amount){
 if(amount<=0||lane===null||lane===undefined)return;
 const P=S.p[side];if(!P)return;
 const list=P.towers.filter(t=>t.kind=='leadtower'&&built(t)&&!(t.numb>0)&&t.lane===lane);
 if(!list.length)return;
 const v=BUILDINGS.leadtower.lead,n=list.length;
 const cur=list[0].charge||0;
 const next=Math.min(ENERGY.max,cur+amount*(n>=2?v.shareMul:1));
 for(const t of list)t.charge=next;
 if(next>=ENERGY.max){
  for(const t of list)t.charge=0;
  P.leadNext=P.leadNext||[0,0,0];
  P.leadNext[lane]=Math.max(P.leadNext[lane]||0,n>=2?2:1);
  for(const t of list)note(t,n>=2?'차폐 완충(2단계)!':'차폐 완충!','#c8f2ff');
  S.fx.push({side,x:list[0].x,y:list[0].y,r:48,life:.7,line:'#c8f2ff',fill:'#9db6d633'});
 }
}
function leadWardApply(side,list){
 const P=S.p[side];if(!P||!P.leadNext)return;
 const pending=P.leadNext;
 for(const u of list){
  const tier=pending[u.lane]||0;
  if(tier>0&&u.hp>0&&!u.phantom){
   u.leadWard=tier;
   u.shield=Math.max(u.shield||0,1);
   note(u,tier>=2?'강화 차폐막':'차폐막','#c8f2ff');
  }
 }
 for(const l of[0,1,2])if(list.some(u=>u.lane===l))pending[l]=0;
}
// 살아 있는 명왕신의 별똥별 범위 안에서 적 유닛이 죽을 때마다(누가 처치했든) 마나를 얻음. 명왕신이 여러 명이어도 한 번, 환영은 제외
function starMana(){
 const{r,mana}=UNITS.pluto.star;
 for(const d of S.units){if(d.hp>0||d.phantom)continue;const side=1-d.side;
  if(!S.units.some(u=>u.side===side&&UNITS[u.kind].star&&!u.phantom&&u.hp>0&&dist(u,d)<r+d.r))continue;
  const got=gainPool(side,mana);if(got)note(d,'마나 +'+got,'#8fc8ff')}
}
// 마나탄에 맞은 적 유닛이 u.siphon초 안에 죽으면(누가 처치했든) 마나를 회복. 환영과, 자폭하거나 희생된 유닛은 제외
function siphonMana(){for(const d of S.units)if(d.hp<=0&&d.siphon>0&&!d.phantom&&!d.suicide){const got=gainPool(1-d.side,SPELLS.bolt.siphon.mana);if(got)note(d,'마나 +'+got,'#c9a8ff')}}
// 가운데 길은 넓어서 유닛이 길옆 건물을 지나치기 쉬우므로, 자기를 공격한 건물(u.grudge. 빗나가도 셈)을 먼저 공격함. 다른 적과 싸우는 동안에는 돌아서지 않음. 여러 채면 처음 것이 부서질 때까지 바꾸지 않음
const GRUDGE=100; // 건물의 사거리에서 이만큼 더 멀어지면 잊음
const resents=(u,b)=>!!b&&b.hp>0&&b.lane===1&&u.lane===1&&dist(u,b)<=rangeOf(b)+GRUDGE;
function resent(u,b){if(UNITS[u.kind]&&BUILDINGS[b?.kind]&&!resents(u,u.grudge)&&resents(u,b))u.grudge=b}
// 지금 u가 먼저 노려야 할 건물. 환영, 위치 사수로 멈춘 유닛, 휠윈드 중인 유닛은 자기 규칙을 따름. 사거리가 닿지 않고 적 설치물이 앞을 막고 있으면 설치물부터
const reachFor=(u,f,far)=>!u.phantom&&UNITS[u.kind].siegeFar&&f&&BUILDINGS[f.kind]&&!BUILDINGS[f.kind].wall?UNITS[u.kind].siegeFar:far;
const wallBlocked=(u,f,towers)=>towers.some(w=>{const k=w.side?-1:1;return w.dir&&w.hp>0&&!w.build&&w.side!=u.side&&w.lane===u.lane&&!fliesOver(u,w)&&along(w,u)*k>0&&along(w,f)*k<0});
function grudgeOf(u,towers,far){
 const b=u.grudge;if(!b||u.phantom||u.stand||u.oathHold||u.whirl>0||!resents(u,b))return null;if(gapTo(u,b)<=reachFor(u,b,far))return b;
 return wallBlocked(u,b,towers)?null:b;
}
function netPick(u,open,towers,far){
 if(u.phantom||u.whirl>0)return null;
 const still=!!u.stand||!!UNITS[u.kind].siegeFar,maxD=far+(still?0:SPELLS.net.chase); // 포획 그물 주문(netSpell)에 묶인 적은 중심 사이 거리 seek 안이면 쫓아감
 let pick=null,best=1e9,main=false;
 for(const f of open){
  if(f.hp<=0||!UNITS[f.kind]||!(f.net>0)||f.netBy!==u.side)continue;
  const d=gapTo(u,f);if(d>maxD&&(still||!f.netSpell||dist(u,f)>SPELLS.net.seek)||d>far&&wallBlocked(u,f,towers))continue;
  const m=!!f.netMain;
  if(m&&!main||m===main&&d<best){main=m;best=d;pick=f}
 }
 return pick;
}
// 맞서 싸우지 않고 지나가는 적(공중 유닛을 때리지 못하는 근접 유닛, 상자를 든 유닛, 후퇴하는 유닛 등)을 때리는 근접 유닛은, 사거리 안에서도 멈추지 않고 바짝 따라붙음
// 멈춰서 때리면 적이 사거리를 막 벗어나고, 이동 속도가 같아 다시 닿지 못한 채 쫓기만 하게 됨
function trail(u,tg,far,dt){
 if(isFar(u)||u.phantom||u.stand||u.hp<=0||!UNITS[tg.kind]||tg.hp<=0||tg.fighting||!lowReach(u,tg)||gapTo(u,tg)<=far-6)return;
 u.trail=true;walk(u,tg,dt);
}
// 밀어당김의 달(및 달을 흉내 낸 수성): 에너지가 100이 되고 범위 안에 지상 적이 3명 이상 모이거나 100 안에 들어오면 밀어냄. 발동 후 1초 동안 보름달(t.full)
function moonStep(towers,dt){
 const v=BUILDINGS.moon.shove;
 for(const t of towers){
  if(t.full>0)t.full=Math.max(0,t.full-dt);
  if(!built(t)||t.numb>0||laneTruce(t.lane)||t.kind!='moon'&&t.as!='moon')continue;
  const P=S.p[t.side];
  t.charge=Math.min(ENERGY.max,(t.charge??ENERGY.max)+(P.mana<=v.low?v.fast:v.rate)*dt*towerRate(t)*leadEnergyMul(t));
  if(t.charge<ENERGY.max-1e-6)continue;
  const r=rangeOf(t),foes=S.units.filter(u=>u.side!==t.side&&u.hp>0&&u.lane===t.lane&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&!(u.miracle>0)&&!(u.shoved>S.now)&&!inSing(u)&&dist(t,u)<=r);
  if(!foes.length||foes.length<v.crowd&&!foes.some(u=>dist(t,u)<=v.near))continue;
  t.charge=0;t.full=1;S.fx.push({moon:.55,x:t.x,y:t.y,r,life:.55,side:t.side});
  for(const u of foes){u.shoved=S.now+v.rest;u.dash=null;u.sv=v.d*(BIG_SHOVE.includes(u.kind)?v.big:1)}
 }
 for(const u of S.units)if(u.sv>0&&u.hp>0){
  const s=project(u.lane,u),n=Math.min(u.sv,v.speed*dt),e=Math.max(60,Math.min(len(u.lane)-60,s+(u.side?n:-n))),a=point(u.lane,s),b=point(u.lane,e);
  u.sv-=n;u.x+=b.x-a.x;u.y+=b.y-a.y;
 }
}
// 소행성 고리('별 헤는 밤' 보상): 모든 행성 건물 둘레를 소행성 3개가 돌며 닿는 적에게 피해
function ringStep(towers,dt){
 const{n,r,spin,hitR,dmg,rest}=ASTEROID;
 for(const t of towers){
  if(!built(t)||t.numb>0||!starDone(t.side)||!RING_PLANETS.includes(t.kind))continue;
  t.ph=(t.ph||0)+dt*towerRate(t);
  for(let i=0;i<n;i++){
   const a=(t.ph/spin+i/n)*Math.PI*2,x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;
   for(const u of S.units){
    if(u.side===t.side||u.hp<=0||isOrb(u)||dist(u,{x,y})>hitR+u.r)continue;
    const k=t.id+'_'+i;u.rk||(u.rk={});if(u.rk[k]>S.now)continue;
    u.rk[k]=S.now+rest;scorch(u,dmg,false,'',{k:'rock',w:.7,soft:true,side:t.side});
   }
  }
 }
}
function step(dt){
 if(S.over||S.waiting)return;
 autoQuest(0);autoQuest(1);if(paused)return; // 멈춘 동안에 배치해도 퀘스트는 바로 시작됨
 S.fx.forEach(f=>f.life-=dt);S.fx=S.fx.filter(f=>f.life>0);watchLit(dt);
 if(S.phase=='prep'){for(const P of S.p)for(const t of P.towers)if(t.home)goHome(t,dt);pickMercury(0);pickMercury(1);S.t-=dt;if(S.t<=0)startRound();return}
 S.now+=dt;
 spellStep(dt);chipStep(dt);undoStep();
 if(standOver()&&S.orders.length){for(const side of new Set(S.orders.map(o=>o.side)))tell(side,'마지막 턴이 길어져 위치 사수가 풀렸습니다. 모든 유닛이 전진합니다.');endStand(S.orders)}
 const towers=[...S.p[0].towers,...S.p[1].towers].filter(t=>t.lane!==null);
 for(const t of towers)t.boosted=t.tuned=false;
 isoStep(dt);veilStep(dt);crowdStep();hurryStep();saluteKing();ringStand();standStep(dt);lowStep();fetchStep();
 for(const u of S.units){
  if(u.aloft)continue; // 이번 순간에 던져짐 (rightarm.js)
  if(u.iso>0){u.fighting=u.halt=u.trail=u.moved=false;u.at=null;continue} // 시간 격리: 남은 시간을 포함해 모두 멈춤 (academy.js)
  const cc=dt/tough(u),hold=dt/hampOf(u,'stun'); // 방해 효과는 궁극의 용사에게서 두 배로 빨리 끝남. hold: 기절, 수면, 속박, 그물, 침묵 (전설 유닛은 더 빨리 끝남)
  const gAt=u.grabHit?null:u.grabAt,gT=u.grabHit?0:(u.grab||0);u.grabHit=false;u.grab=0;u.grabAt=null;
  u.fighting=u.halt=u.trail=u.moved=false;u.school=u.fix=u.at=null;if(u.silence>0)u.silence-=cc;if(u.hush>0)u.hush-=hold;if(u.tSlow>0)u.tSlow-=dt;
  if(u.jolt>0)u.jolt-=dt;if(u.steady>0)u.steady-=dt;if(u.rush>0)u.rush-=dt;if(u.charge>0)u.charge-=dt;if(u.talion>0)u.talion-=dt;if(u.taunt>0)u.taunt-=dt;if(u.taunted>0){u.taunted-=dt;if(!(u.taunted>0)||!u.tauntBy||u.tauntBy.hp<=0||u.tauntBy.veil>0||!S.units.includes(u.tauntBy)){u.taunted=0;u.tauntBy=null}}if(u.siphon>0&&u.hp>0)u.siphon-=dt;if(u.haste>0)u.haste-=dt;if(u.swift>0)u.swift-=dt;if(u.ignite>0)u.ignite-=dt;if(u.aura>0)u.aura-=dt;if(u.sparkT>0&&(u.sparkT-=dt)<=1e-6)sparkUp(u,0,0);if(u.miracle>0)u.miracle-=dt;if(u.chill>0)u.chill-=cc;if(u.root>0)u.root-=hold;if(u.net>0)u.net-=hold;if(!(u.net>0)){u.netMain=false;u.netBy=null}if(u.wither>0)u.wither-=cc;if(u.dread>0)u.dread-=cc;if(u.cowed>0)u.cowed-=cc;
  if(u.chest&&!(u.miracle>0)&&(stopped(u)||u.root>0&&!(u.rush>0)||u.sv>0||u.dread>0))dropCarry(u); // 기절·수면·속박·밀치기·공포 시 보상 드롭
  const spin=u.whirl>0; // 이번 순간에 휠윈드 중인지
  if(u.phantom&&(u.life-=dt)<=0){u.hp=0;u.fade=true;continue}
  const hot=u.breath>0;if(hot)breathe(u,towers,dt); // 불 뿜기. 기절하거나 자는 동안에는 시간만 흐름
  if(u.light>0&&(stopped(u)||u.hush>0||u.dread>0))u.light=0; // 정화의 숨결은 기절, 수면, 침묵, 공포에 끊김 (bahamut.js)
  if(u.span>0&&fiendWait(u,dt))continue; // 풀려난 악마 (faith.js)
  if(u.reborn===1)continue; // 종말의 짐승: 치명상 치유 중 (faith.js의 beastStep)
  if(stopped(u)){u.whirl=u.spun=0;u.dash=null;if(u.sleep>0)u.sleep-=hold;if(u.stun>0)u.stun-=hold;if(u.gild>0)u.gild=u.stun>0?Math.min(u.gild,u.stun):0;continue}
  if(u.stun>0)u.stun-=hold;if(u.gild>0)u.gild=u.stun>0?Math.min(u.gild,u.stun):0; // 전력 질주로 기절을 무시하는 동안에도 기절 시간은 흐름
  u.cd-=dt*tempo(u);if(hot){u.fighting=u.halt=true;continue} // 불을 뿜는 동안에는 움직이거나 때리지 않고 에너지도 차지 않음
  if(u.light>0){chargeEnergy(u,dt);radiate(u,towers,dt);u.fighting=u.halt=true;continue} // 정화의 숨결: 멈춰 서서 내뿜지만 에너지는 참
  chargeEnergy(u,dt);if(u.chest){u.whirl=u.spun=0;carry(u,dt);continue}
  if(u.dread>0){u.dash=null;fleeStep(u,dt);continue}
  if(u.dash){if(u.root>0&&!(u.rush>0))u.dash=null;else{dashStep(u,dt);continue}} // 기사의 돌파 (skill.js)
  if(spin&&u.hp>0)whirlStep(u,dt); // 기절하거나 자면 위의 stopped에서 끝남
  if(UNITS[u.kind].star&&!u.phantom){starWalk(u,towers,dt);continue}
  if(UNITS[u.kind].cargo){wagonWalk(u,towers,dt);continue} // 수송 마차 (wagon.js)
  if(UNITS[u.kind].cart){cartWalk(u,dt);continue} // 세관 상단 수레
  if(UNITS[u.kind].tribute){tributeWalk(u,dt);continue} // 강화한 세관의 징발 수레
  if(isOrb(u)){orbWalk(u,towers,dt);continue} // 천체 관측 (orb.js)
  if(UNITS[u.kind].dart){dartStep(u,towers,dt);continue} // 불의 정령
  if(isHawk(u)&&!u.phantom){hawkStep(u,dt);continue} // 매 홰의 매 (perch.js)
  if(u.retreat){retreatStep(u,dt);continue}
  joinStand(u);joinOath(u);
  const st=UNITS[u.kind],noBase=oathOn(u.side);
  const foes=[...S.units.filter(o=>o.side!=u.side&&o.lane==u.lane&&canHit(u,o)),...towers.filter(o=>o.side!=u.side&&o.lane==u.lane&&!fliesOver(u,o)),...(noBase?[]:[S.p[1-u.side].base])],open=foes.filter(f=>sees(u,f)&&(lowReach(u,f)||!f.base&&gapTo(u,f)<=UNITS[u.kind].range)); // open: 은신하지 않아 겨눌 수 있는 적
  const far=u.phantom&&!u.atkPhantom?8:u.pRange??obsFar(u),reach=f=>reachFor(u,f,far),aggro=Math.max(AGGRO,far,u.phantom&&!u.atkPhantom?0:st.siegeFar||0,u.lane===LOW.lane?LOW.sight:0);
  if(st.jest&&!u.phantom){jesterWalk(u,open,dt);continue} // 궁정 광대 (jester.js)
  let tg=null,best=1e9;
  const prey=spin&&open.some(f=>UNITS[f.kind]&&f.hp>0&&gapTo(u,f)<=aggro); // 휠윈드 중에는 구조물보다 적 유닛을 먼저 쫓음
  if(!u.phantom&&st.siegeFar){
   for(const f of open){if(f.hp<=0||prey&&!UNITS[f.kind])continue;const d=gapTo(u,f);if(d<=(f.base||f.neutral?Math.min(far,GAP_MAX):reach(f))&&d<best){best=d;tg=f}}
  }
  if(!tg)for(const f of open){if(f.hp<=0||prey&&!UNITS[f.kind])continue;const d=gapTo(u,f);if(d<best){best=d;tg=f}}
  // 마법 도둑: 사거리 안의 적 유닛 중 에너지가 가장 높은 유닛부터. 같으면 가까운 유닛, 모두 0이면 평소처럼
  if(traitOf(u,'brand')&&(!u.phantom||u.atkPhantom)){let e=0,near=1e9;for(const f of open){if(f.hp<=0||!UNITS[f.kind])continue;const d=gapTo(u,f),n=energyOf(f);if(d<=far&&n>0&&(n>e||n===e&&d<near)){e=n;near=d;tg=f;best=d}}}
  // 엘퀴네스: 사거리 안에서 지금 기절시킬 수 있는 가장 가까운 적부터
  if(st.quell){let near=1e9;for(const f of open){if(f.hp<=0||!UNITS[f.kind]||stopped(f)||f.quelled>S.now||!quellable(f))continue;const d=gapTo(u,f);if(d<=far&&d<near){near=d;tg=f;best=d}}}
  // 아랫길 운반병 우선 표적: 추격 가능한 적 운반병이 있으면 호위병보다 우선 추적·공격
  if(u.lane===LOW.lane&&!prey){
   let cTg=null,cBest=1e9;
   for(const f of open){if(!f.chest||f.hp<=0||!lowReach(u,f))continue;const d=gapTo(u,f);if((u.post||d<=Math.max(aggro,LOW.chase))&&d<cBest){cBest=d;cTg=f}}
   if(cTg){tg=cTg;best=cBest}
  }
  // 주변에 적이 없을 때만 중립 유닛을 노림 (적 운반병 추격 중에는 제외)
  if(!(tg&&tg.chest)&&best>aggro+(tg&&BUILDINGS[tg.kind]?reachMore(tg):0)){tg=u.fetch?null:wildFor(u,far);if(tg)best=gapTo(u,tg)}else u.quarry=null; // 주우러 가는 유닛은 몬스터를 건드리지 않음
  const foul=horrorFor(u,far);if(foul&&!(tg&&tg.chest)&&gapTo(u,foul)<best){tg=foul;best=gapTo(u,foul)} // 부정한 흉물 (infernal.js)
  const inReach=()=>!!(tg&&best<=(tg.base||tg.neutral?Math.min(far,GAP_MAX):reach(tg))),foe=grudgeOf(u,towers,far);
  if(foe&&(u.razing||!inReach())){tg=foe;best=gapTo(u,foe)} // 사거리 안의 다른 적과 싸우는 동안에는 바꾸지 않음. razing: 이미 그 건물을 공격하던 중
  const loot=raidOf(u,towers);if(loot){tg=loot;best=gapTo(u,loot)} // 마차에서 내린 병사는 가까운 건물부터
  const keep=prowlFor(u,towers);if(keep){tg=keep;best=gapTo(u,keep)} // 마왕은 적 건물부터
  const caught=netPick(u,open,towers,far);if(caught){tg=caught;best=gapTo(u,caught)} // 포획 그물로 묶인 적 최우선
  const taunter=u.taunted>0&&u.tauntBy&&open.includes(u.tauntBy)&&u.tauntBy.hp>0?u.tauntBy:null;
  if(taunter&&(gapTo(u,taunter)<=reach(taunter)||!wallBlocked(u,taunter,towers))){tg=taunter;best=gapTo(u,taunter)}
  u.fighting=inReach();u.razing=u.fighting&&tg===foe;u.at=u.fighting?tg:null;if(goHomeStep(u,dt))continue;
  if(laneTruce(u.lane)){if(u.fighting){u.halt=true;u.face=tg;continue}}
  else{useSkill(u,open,towers);if(u.dash)continue;
   if(u.fighting&&st.blast){if(u.hp>0)explode(u,towers);continue}
   if(u.fighting){u.face=tg;if(u.cd<=0&&(!u.phantom||u.atkPhantom)&&!spin)u.guilt>=BUILDINGS.censer.smoke.max?pardon(u,tg):attack(u,tg,foes,far);trail(u,tg,far,dt);continue}}
  if(st.anchor&&!u.phantom){u.halt=true;continue} // 엘퀴네스는 자리를 지킴
  if(taunter&&tg===taunter&&!u.stand){walk(u,taunter,dt);continue}
  // 장인은 대기·위치 사수 중이라도 근처(150)에 토글 ON인 빈 대장간이 있으면 우선 입장
  if(traitOf(u,'tend')&&!u.phantom){const sm=schoolFor(u,towers);if(sm){u.school=sm;leavePost(u);walk(u,sm,dt);continue}}
  if(traitOf(u,'fix')&&repair(u,towers,dt))continue; // 사거리 안에 적이 있으면 먼저 싸움
  if(traitOf(u,'tend')&&tend(u,towers,dt))continue; // 장인 (craft.js)
  if(u.stand){keepStand(u,open,dt);continue}
  if(inSing(u)&&!(u.miracle>0)&&!(typeof hasLeadWard=='function'&&hasLeadWard(u))){u.halt=true;continue}
  let goal;
  if(!u.phantom)u.school=schoolFor(u,towers);
  if(u.school)goal=u.school; // 사거리 안에 적이 없을 때만 들어감
  else if(tg)goal=u.lane===LOW.lane&&tg.chest&&!inRing(tg)&&dist(u,tg)>140?nextSpot(u,u.side?-1:1)||tg:tg;
  else if(u.fetch&&(u.fetch===S.chest||S.eggs.includes(u.fetch))){
   goal=u.fetch;
   if(u.hp>0&&dist(u,goal)<=u.r+14){
    u.halt=true;u.face=goal;u.grabAt=goal;u.grab=(gAt===goal?gT:0)+dt;
    if(u.grab>=CARRY.grab-1e-6){u.grab=0;u.grabAt=null;if(goal===S.chest)pickUp(u);else pickEgg(u,goal)}
    continue;
   }
  } // 상자나 알 줍기 지연 (피격·방해 시 중단)
  else if(u.post){lowWait(u,dt);continue} // 아랫길 한가운데에서 기다림 (lowroad.js)
  else{const q=nextSpot(u,u.side?-1:1);goal=q?bushGoal(u)||q:S.p[1-u.side].base} // 길옆의 우리 덤불에 들름
  walk(u,goal,dt);
 }
 dragonStep(dt);gnawStep(dt);
 // 겹친 유닛은 살짝 벌림
 for(let i=0;i<S.units.length;i++)for(let j=i+1;j<S.units.length;j++){
  const a=S.units[i],b=S.units[j];if(a.side!=b.side||a.lane!=b.lane||isOrb(a)||isOrb(b))continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=18)continue;
  if(d<.1){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}
  const k=(18-d)/d*.15;if(!(a.root>0&&!(a.rush>0)||stopped(a))){a.x-=dx*k;a.y-=dy*k}if(!(b.root>0&&!(b.rush>0)||stopped(b))){b.x+=dx*k;b.y+=dy*k}
 }
 moonStep(towers,dt);marchStep(towers,dt);demolishStep(towers,dt);laneSpellStep(dt);convertStep(towers,dt);swordangelStep(towers,dt);
 blockWalls(towers);lowGates();keepBehind();postStep();isoPin();anchorPin();
 for(const b of [...towers.filter(t=>gunOf(t).atk&&!t.build&&!(t.iso>0)),S.p[0].base,S.p[1].base])shoot(b,dt);
 ringStep(towers,dt);
 if(!S.pvp){(S.advAi?aiAdvStep:aiStep)();aiBorrow()}
 faithStep(dt);gardenStep(dt);genesisStep(dt);beastStep(dt);hellStep(dt);plagueStep(dt);smiteStep(dt);bellStep(towers,dt);shrineStep(towers,dt);commandStep(towers,dt);gateBoilStep(towers,dt);leadTowerStep(towers,dt);stoneStep(dt);tideStep(dt);bombStep(towers,dt);mortarStep(towers,dt);rocketStep(towers,dt);cloudStep(towers,dt);shellStep(dt);dropStep(dt);hurlStep(dt);madonnaFlush(towers);troveStep(towers,dt);ringFireStep(dt);gearStep();distortStep(towers,dt);academyStep(towers,dt);igniteStep(towers,dt);mendStep(towers,dt);buildStep(towers,dt);forestStep(dt);reliquaryStep(dt);cloneDecayStep(dt);if(typeof balLogTick==='function')balLogTick(dt);for(const P of S.p)if(P.sbWin>0)P.sbWin=Math.max(0,P.sbWin-dt);for(const u of S.units)if(u.kShield&&!(u.shield>0))u.kShield=false;for(const t of towers){if(t.rot>0)t.rot-=dt;if(t.chill>0)t.chill-=dt;if(t.haste>0)t.haste-=dt}
 enroll();spillCrew(towers);wagonStep();orbStep(dt);spyStep();airSpot();
 dropChests();infernalStep(towers,dt);fissureStep(towers,dt);jesterStep(towers,dt);sanctuaryStep(towers,dt);
 netterStep(dt);walkobsStep(towers,dt);mobiusStep(dt);sinStep(dt);gainStacks();questNear();starMana();siphonMana();gildLoot();plagueSpread();bellMourn(towers);gateMourn(towers);leaveGraves();reapStep();mourn();splitGolems();emberRise();mirageBurst();spriteBurst(towers);salamanderFall();studyDeaths(towers);thornsLeft();relicStep();bahamutFall();hawkFall();unsealStep();heirPass(S.units);trioFall();borrowStep();razed(towers);
 cartLoot();tributeLoot();
 S.units=S.units.filter(u=>u.hp>0&&!u.went);
 S.p.forEach(P=>{for(const t of P.towers)if(t.hp<=0){if(t.march)S.wrecks.push({kind:t.kind,side:t.side,x:t.x,y:t.y,dir:t.march.dir,walk:t.march.walk,life:SPELLS.fortress.fall,full:SPELLS.fortress.fall});else if(!t.demolished&&!t.converted&&!BUILDINGS[t.kind].summon&&!BUILDINGS[t.kind].outpost)P.fallen.push({kind:t.kind,lane:t.lane,x:homeOf(t).x,y:homeOf(t).y,dir:t.dir})}P.towers=P.towers.filter(t=>t.hp>0)}); // fallen: 용의 허물 (걷는 요새·초토화·개종 제외)
 wardStep(dt);
 const a=S.p[0].base.hp<=0,b=S.p[1].base.hp<=0;
 if(a||b){S.lose=[a,b];gameOver(a&&b?'무승부':b?'승리!':'패배');return}
 S.t-=dt;spellRest(0,dt);spellRest(1,dt);
 const last=S.round<3&&S.turn>=10;
 if(last){
  if(lowDone()){if(!S.hells.some(z=>z.pyre)&&!S.stones.length&&!S.shells.length&&!S.drops.length&&!S.hurls.length&&!S.falls.some(f=>f.k=='revive'))endRound()} // 떨어지고 있는 토성의 운석, 포탄, 부활은 마저 발동
  else for(const side of[0,1])if(wiped(side)&&!S.scout[side]){S.scout[side]=true;tell(side,'아군 유닛이 모두 쓰러졌습니다. 라운드가 끝날 때까지 상대 유닛의 시야를 함께 봅니다.')}}
 else if(S.t<=0)startTurn();
}
