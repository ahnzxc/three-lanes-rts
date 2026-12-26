// u.hold: 방진 전개로 멈춰 있는 시간, u.root: 속박(움직이지 못하지만 공격과 스킬은 씀)이 남은 시간, u.rush: 전속력 돌파가 남은 시간
function walk(u,goal,dt){u.face=goal;if(u.hold>0||u.root>0)return;const d=dist(u,goal)||1,v=SPEED*(u.rush>0?SPELLS.rush.speed:1)*(u.haste>0?SPELLS.haste.rate:1)*(u.whirl>0?SPELLS.whirl.speed:1)*(u.net>0?SPELLS.net.slow:1)*(u.chill>0?CHILL.move:1)*(u.wither>0?SPELLS.wither.weak:1)*dt;u.x+=(goal.x-u.x)/d*v;u.y+=(goal.y-u.y)/d*v}
// 투석기는 건물(설치물 제외)과 본부에, 이동 포병은 건물에만 더 큰 피해
const siege=(st,t)=>st.siege&&(t.base&&!st.sparesBase||BUILDINGS[t.kind]&&!BUILDINGS[t.kind].wall)?st.siege:1;
// 목책은 같은 길의 적만 막음. 적이 목책 앞면을 넘어가면 되돌림. 이미 완전히 지나간 적은 그대로 둠(결계는 라운드 중에 다시 생기므로)
function blockWalls(towers){
 for(const t of towers){if(!t.dir||t.hp<=0)continue;const sign=t.side?-1:1;
  for(const u of S.units){if(u.side==t.side||u.lane!=t.lane||fliesOver(u,t))continue;
   const over=WALL_T+u.r+1-along(t,u)*sign;if(over>0&&over<=2*(WALL_T+u.r)+1){u.x+=t.dir.x*over*sign;u.y+=t.dir.y*over*sign}}}
}
// 1, 2라운드의 마지막 턴에 한쪽 유닛이 전멸하고 남은 유닛이 이동만 하는지. 그동안 게임이 MARCH_SPEED배로 빨라짐(main.js)
// 싸우는 유닛이 있거나, 남은 유닛이 건물, 본부, 드래곤의 사거리 안이거나, 발동을 기다리는 주문이나 스킬 영역이 있으면 전투 중으로 봄
function marching(){
 if(!locked()||S.over||wiped(0)===wiped(1)||S.falls.length||S.hells.length)return false;
 const left=S.units.filter(u=>u.hp>0),e=wiped(0)?0:1,D=S.dragon;
 const guns=[...S.p[e].towers.filter(t=>t.lane!==null&&t.hp>0&&BUILDINGS[t.kind].atk),...(disarmed(e)?[]:[S.p[e].base])];
 return!left.some(u=>u.fighting||guns.some(b=>gunHits(b,u)&&(b.base||u.lane==b.lane)&&dist(b,u)<gunOf(b).range)||D&&dist(D,u)-D.r-u.r<=D.range);
}
const gunOf=b=>b.base?BASE_GUN:BUILDINGS[b.kind];
const gunHits=(b,u)=>!(gunOf(b).ground&&flying(u)); // 수정 마탑은 공중 유닛을 공격하지 못함
// 본부와 공격 건물. 화염방사탑은 겨눈 방향의 원뿔 안에 있는 적을 모두 공격
function shoot(b,dt){
 const st=gunOf(b);
 b.cd-=dt;if(b.cd>0||b.hp<=0||b.base&&disarmed(b.side))return;
 const foes=S.units.filter(u=>u.side!=b.side&&u.hp>0&&gunHits(b,u));let tg=null,best=st.range;
 for(const u of foes){if(!b.base&&u.lane!=b.lane)continue;const d=dist(b,u);if(d<best){best=d;tg=u}}
 if(!tg)return;
 b.aim=tg;b.cd=st.cd;
 if(st.shots){ // 사격 망루: 가까운 적부터 여러 명
  foes.filter(u=>u.lane==b.lane&&dist(b,u)<st.range).sort((x,y)=>dist(b,x)-dist(b,y)).slice(0,st.shots)
   .forEach(u=>{shot(u,st.atk,b.side);S.fx.push({tower:true,x:b.x,y:b.y,tx:u.x,ty:u.y,life:.15})});return}
 if(st.stun){if(shot(tg,st.atk,b.side)&&tg.hp>0)daze(b.side,tg,'stun',st.stun);S.fx.push({x:tg.x,y:tg.y,r:tg.r+10,life:.2,line:'#fff3b0',fill:'#fff3b066'});return}
 if(st.splash){ // 대포: 맞은 적 주변의 다른 적에게도 피해
  const{r,atk}=st.splash;shot(tg,st.atk,b.side); // 맞은 적마다 따로 굴리므로, 겨눈 적이 빗나가도 주변은 맞을 수 있음
  for(const u of foes)if(u!==tg&&dist(tg,u)<=r)shot(u,atk,b.side);
  S.fx.push({tower:true,x:b.x,y:b.y,tx:tg.x,ty:tg.y,life:.2,col:'#3a3f4b',w:5},{boom:true,x:tg.x,y:tg.y,r,life:.6,side:b.side});return}
 if(!st.arc){if(shot(tg,st.atk,b.side,st.thaw&&tg.chill>0,st.chill&&'ice')){if(st.thaw)thaw(tg);if(st.chill)chillUp(tg)}S.fx.push({tower:!b.base,x:b.x,y:b.y,tx:tg.x,ty:tg.y,life:.15,...(st.col?{col:st.col,w:4}:{})});return}
 const a=Math.atan2(tg.y-b.y,tg.x-b.x);
 for(const u of foes){const k=Math.atan2(u.y-b.y,u.x-b.x)-a;if(dist(b,u)<=st.range+u.r&&Math.cos(k)>=Math.cos(st.arc))shot(u,st.atk,b.side)}
 S.fx.push({x:b.x,y:b.y,tx:tg.x,ty:tg.y,cone:a,arc:st.arc,reach:st.range,life:.35});
}
// 깨어난 용사: 겨눈 적 말고도 가까운 적을 함께 공격 (모두 합쳐 targets명). 맞은 적의 목록을 돌려줌
function cleave(u,tg,foes){
 const{targets,reach}=UNITS[u.kind].stack;
 const more=foes.filter(f=>f!==tg&&f.hp>0&&gapTo(u,f)<=reach).sort((a,b)=>gapTo(u,a)-gapTo(u,b)).slice(0,targets-1);more.forEach(f=>strike(u,f,atkOf(u),power()));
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
 const{rate,reach}=SPELLS.whirl;
 for(const f of[...S.units.filter(o=>o.side!=u.side&&canHit(u,o)),...(S.dragon?[S.dragon]:[])])if(f.hp>0&&gapTo(u,f)<=reach)strike(u,f,atkOf(u)*rate,power(),false,false);
}
// 공병: 앞쪽 가까이에 있는 다친 아군 설치물 바로 뒤로 가서 수리함. 수리할 것이 없으면 false. 위치 사수로 멈췄을 때는 앞을 막은 설치물만 수리
function repair(u,towers,dt){
 const{hp,ahead}=UNITS[u.kind].fix,dir=u.side?-1:1,back=t=>-along(t,u)*dir; // back: 설치물에서 뒤로 떨어진 거리
 const w=towers.filter(t=>t.dir&&t.side==u.side&&t.lane===u.lane&&t.hp>0&&t.hp<t.max&&back(t)>0&&gapTo(u,t)<=ahead&&(!u.stand||u.stand.wall===t)).sort((a,b)=>back(a)-back(b))[0];
 if(!w)return false;
 u.fix=w;
 if(gapTo(u,w)>6){ // 옆으로 벗어난 정도는 그대로 두고 설치물 바로 뒤로
  const o=u.off.x*w.dir.x+u.off.y*w.dir.y,k=-dir*(WALL_T+u.r+3)-o;walk(u,{x:w.x+u.off.x+w.dir.x*k,y:w.y+u.off.y+w.dir.y*k},dt);return true}
 u.halt=true;u.face={x:w.x,y:w.y};const n=Math.min(w.max-w.hp,hp*mendRoll(u,'fix',dt)*healRate(w));w.hp+=n;u.mended=(u.mended||0)+n;questMend(u.side,n);
 u.fixed=(u.fixed||0)+dt;if(u.fixed>=.999){note(w,'수리 +'+Math.ceil(u.mended),'#8df09a');u.fixed=u.mended=0}
 return true;
}
// 광신도: 가까운 적 모두(유닛, 건물, 본부, 드래곤)에게 피해를 주고 죽음
function explode(u,towers){
 const st=UNITS[u.kind],e=1-u.side;
 for(const f of [...S.units.filter(o=>o.side==e),...towers.filter(t=>t.side==e),S.p[e].base,...(S.dragon?[S.dragon]:[])])
  if(f.hp>0&&canHit(u,f)&&gapTo(u,f)<=st.blast)strike(u,f,atkOf(u),power());
 u.hp=0;u.suicide=true;S.fx.push({boom:true,x:u.x,y:u.y,r:st.blast+u.r,life:.6,side:u.side});
}
// 결투가: 같은 적을 때릴 때마다 늘어나는 공격력. 대상이 바뀌면 처음부터
function focusOn(u,tg){const f=UNITS[u.kind].focus;if(!f)return 0;u.focus=u.rival===tg?Math.min(f.max,u.focus+f.atk):0;u.rival=tg;return u.focus}
// 부서진 화약통 방책의 폭발
function burstKegs(towers){
 for(const t of towers){const b=BUILDINGS[t.kind].burst;if(!b||t.hp>0)continue;
  for(const u of S.units)if(u.side!=t.side&&u.hp>0&&dist(t,u)<=b.r+u.r)scorch(u,b.atk,true,true);
  S.fx.push({boom:true,x:t.x,y:t.y,r:b.r,life:.6,side:t.side})}
}
// 횃불꾼이 붙인 불: 1초마다 피해를 줌. 불에 타서 부서져도 불을 붙인 쪽이 약탈함
function burnStep(towers,dt){
 for(const t of towers){if(!(t.burn>0)||t.hp<=0)continue;
  t.burn-=dt;t.burnTick=(t.burnTick||0)+dt;if(t.burnTick<.999)continue;
  t.burnTick=0;scorch(t,UNITS.torch.burn.dps);if(t.hp<=0)loot(1-t.side,t)}
}
// 종자가 들어갈 가장 가까운 기사 학교나, 장인이 들어갈 대장간 (같은 길만. 없으면 null)
const guild=t=>BUILDINGS[t.kind].drill||BUILDINGS[t.kind].work;
const roomy=t=>!BUILDINGS[t.kind].work||!t.pupils&&t.hp>=t.max-1e-6; // 대장간은 비어 있고 체력이 가득할 때만 받음
const schoolFor=(u,towers)=>towers.filter(t=>{const d=guild(t);return d&&d.from==u.kind&&roomy(t)&&t.side==u.side&&t.lane===u.lane&&t.hp>0&&dist(t,u)<=d.r}).sort((a,b)=>dist(a,u)-dist(b,u))[0]||null;
// 대장간에 들어간 장인은 계속 안에 있음(t.pupils가 1). 학교에 닿은 종자는 전장에서 사라지고 다음 턴 시작에 기사로 나옴. 죽은 것이 아니므로 처치나 스택으로 세지 않음
function enroll(){
 S.units=S.units.filter(u=>{const t=u.school;if(!t||t.hp<=0||u.hp<=0||!roomy(t)||dist(t,u)>t.r+u.r+4)return true;t.pupils=(t.pupils||0)+1;note(t,BUILDINGS[t.kind].work?'장인이 일을 시작!':'입학!','#ffe08a');return false});
}
// 부서진 수레 방벽에서 숨어 있던 유닛이, 부서진 기사 학교와 대장간에서 안에 있던 종자와 장인이 나옴
function spillCrew(towers){
 for(const t of towers)if(t.hp<=0&&t.pupils>0)for(let i=0;i<t.pupils;i++)sortie(t.side,guild(t).from,t.lane,t.x+rand(31)-15,t.y+rand(31)-15);
 for(const t of towers){const c=BUILDINGS[t.kind].crew;if(c&&t.hp<=0)for(let i=0;i<c.n;i++)sortie(t.side,c.kind,t.lane,t.x+(i%2?12:-12),t.y+(i%2?12:-12))}
}
// 조상 토템: 주변 아군 유닛을 조금씩 회복 (여러 개여도 한 번)
function mendStep(towers,dt){
 const list=towers.filter(t=>BUILDINGS[t.kind].mend&&t.hp>0);if(!list.length)return;
 for(const u of S.units)if(u.hp>0&&u.hp<u.max&&!u.phantom){const t=list.find(t=>t.side==u.side&&dist(t,u)<=BUILDINGS[t.kind].mend.r);if(t)healUnit(u,BUILDINGS[t.kind].mend.hp*mendRoll(u,'totem',dt))}
}
// 유닛의 공격 한 번. 대마법사는 cycle의 마법을 차례로 사용
function attack(u,tg,foes,far){
 const st=UNITS[u.kind],mv=st.cycle?st.cycle[u.spin=((u.spin??-1)+1)%st.cycle.length]:st,charge=st.charge&&!u.charged&&UNITS[tg.kind]?st.charge:1,mult=t=>siege(st,t)*power()*(t===tg?charge:1);
 const el=mv.sear?'fire':mv.chill||st.golem&&golemChill(u.side)?'ice':''; // 피해의 속성
 const blow=(t,atk,sure)=>{const ok=strike(u,t,atk,mult(t),sure||!!mv.thaw&&t.chill>0,true,el);if(ok&&mv.thaw)thaw(t);if(ok&&mv.sear)kindle(t);return ok}; // 화염은 빙결에 걸린 적에게 반드시 치명타. 빗나가면 false
 const shatter=tg.chill>0&&st.shatter;
 const landed=blow(tg,(st.cycle?mv.atk:atkOf(u))+focusOn(u,tg),!!shatter);gainEnergy(u);
 if(charge>1&&landed){u.charged=true;note(u,'돌격!','#ffe08a')}
 if(shatter){for(const f of foes)if(f!==tg&&f.hp>0&&dist(tg,f)<=shatter.r){blow(f,atkOf(u)*shatter.rate,true);S.fx.push({shard:true,x:tg.x,y:tg.y,tx:f.x,ty:f.y,life:.5,side:u.side})}S.fx.push({emerald:true,x:tg.x,y:tg.y,r:shatter.r,life:.6,side:u.side})} // 견습 법사: 에메랄드 빛이 터지며 주변 적에게 파편이 튐
 if(landed){ // 맞았을 때만 생기는 효과
  if(mv.chill||st.golem&&golemChill(u.side))chillUp(tg);
  if(st.mark&&UNITS[tg.kind])tg.mark=st.mark;
  if(st.burn&&BUILDINGS[tg.kind])tg.burn=st.burn.time}
 if(st.kite&&UNITS[tg.kind]&&UNITS[tg.kind].range<50&&gapTo(u,tg)<=st.kite.near&&(u.kited||0)<st.kite.times){u.kited=(u.kited||0)+1;u.flee=st.kite.time}
 if(mv.splash){for(const f of foes)if(f!==tg&&f.hp>0&&dist(tg,f)<=mv.splash.r)blow(f,mv.splash.atk);S.fx.push(mv.splash.dust?{x:tg.x,y:tg.y,r:mv.splash.r,life:.25,line:'#e8cf98',fill:'#c9a86a66'}:{boom:true,x:tg.x,y:tg.y,r:mv.splash.r,life:.5,side:u.side})}
 if(mv.shield){sparkUp(u,mv.shield.hp,mv.shield.time);S.fx.push({side:u.side,x:u.x,y:u.y,r:u.r+16,life:.5,line:'#ffe08a',fill:'#ffe08a55'})} // 대마법사: 번개를 쏘면(빗나가도) 방어막
 if(mv.targets)foes.filter(f=>f!==tg&&f.hp>0&&gapTo(u,f)<=far).sort((a,b)=>gapTo(u,a)-gapTo(u,b)).slice(0,mv.targets-1)
  .forEach(f=>{blow(f,mv.atk);S.fx.push({unit:true,x:u.x,y:u.y,tx:f.x,ty:f.y,life:.2,col:mv.col,w:3})});
 if(st.stack&&awake(u.side)){const done=cleave(u,tg,foes);if(S.p[u.side].rank>1)shockwave(u,tg,foes,done)}
 u.cd=st.cd;if(st.range>50)S.fx.push({unit:true,air:airUnit(u),x:u.x,y:u.y,tx:tg.x,ty:tg.y,life:st.siege?.25:.15,...(mv.col?{col:mv.col,w:3}:st.siege?{col:'#d8d2c4',w:6}:{})});
}
function step(dt){
 if(S.over||paused||S.waiting)return;
 S.fx.forEach(f=>f.life-=dt);S.fx=S.fx.filter(f=>f.life>0);watchLit(dt);
 if(S.phase=='prep'){S.t-=dt;if(S.t<=0)startRound();return}
 spellStep(dt);
 if(standOver()&&S.orders.length){for(const side of new Set(S.orders.map(o=>o.side)))tell(side,'마지막 턴이 길어져 위치 사수가 풀렸습니다. 모든 유닛이 전진합니다.');endStand(S.orders)}
 const towers=[...S.p[0].towers,...S.p[1].towers].filter(t=>t.lane!==null);
 for(const u of S.units){
  const cc=dt/tough(u); // 방해 효과는 궁극의 용사에게서 두 배로 빨리 끝남
  u.fighting=u.halt=false;u.school=u.fix=null;if(u.silence>0)u.silence-=cc;
  if(u.hold>0)u.hold-=dt;if(u.rush>0)u.rush-=dt;if(u.haste>0)u.haste-=dt;if(u.ignite>0)u.ignite-=dt;if(u.aura>0)u.aura-=dt;if(u.sparkT>0&&(u.sparkT-=dt)<=1e-6)sparkUp(u,0,0);if(u.miracle>0)u.miracle-=dt;if(u.net>0)u.net-=cc;if(u.chill>0)u.chill-=cc;if(u.root>0)u.root-=cc;if(u.mark>0)u.mark-=dt;if(u.dust>0)u.dust-=cc;if(u.warcry>0)u.warcry-=dt;if(u.wither>0)u.wither-=cc;joinZones(u);
  const spin=u.whirl>0?u.whirl:0,beats=t=>Math.ceil(t/SPELLS.whirl.every-1e-6);if(spin)u.whirl=Math.max(0,spin-dt); // spin: 이번 순간에 휠윈드 중인지
  if(u.phantom&&(u.life-=dt)<=0){u.hp=0;continue}
  const hot=u.breath>0;if(hot)breathe(u,towers,dt); // 불 뿜기. 기절하거나 자는 동안에는 시간만 흐름
  if(stopped(u)){if(u.sleep>0)u.sleep-=cc;if(u.stun>0)u.stun-=cc;continue}
  u.cd-=dt*tempo(u);if(hot){u.fighting=u.halt=true;continue} // 불을 뿜는 동안에는 움직이거나 때리지 않고 에너지도 차지 않음
  chargeEnergy(u,dt);if(u.chest){u.whirl=0;carry(u,dt);continue}
  if(spin&&u.hp>0&&beats(u.whirl)<beats(spin))whirlHit(u); // every초마다 한 번. 기절하거나 자는 동안에는 시간만 흐름
  if(u.flee>0){ // 기마 궁수: 쏜 뒤 길을 따라 물러남
   u.flee-=dt;const p=point(u.lane,Math.max(40,Math.min(len(u.lane)-40,project(u.lane,u)+(u.side?40:-40))));walk(u,{x:p.x+u.off.x,y:p.y+u.off.y},dt);continue}
  joinStand(u);
  const st=UNITS[u.kind],D=u.phantom?null:S.dragon;
  const foes=[...S.units.filter(o=>o.side!=u.side&&o.lane==u.lane&&canHit(u,o)),...towers.filter(o=>o.side!=u.side&&o.lane==u.lane&&!fliesOver(u,o)),S.p[1-u.side].base];
  const far=u.phantom?8:reachOf(u),aggro=Math.max(AGGRO,far);
  let tg=null,best=1e9;
  const prey=spin&&foes.some(f=>UNITS[f.kind]&&f.hp>0&&gapTo(u,f)<=aggro); // 휠윈드 중에는 구조물보다 적 유닛을 먼저 쫓음
  for(const f of foes){if(f.hp<=0||prey&&!UNITS[f.kind])continue;const d=gapTo(u,f);if(d<best){best=d;tg=f}}
  // 주변에 적이 없을 때만 중립 유닛을 노림
  if(best>aggro){tg=null;if(D&&D.hp>0){const d=dist(u,D)-D.r-u.r;if(d<=AGGRO){best=d;tg=D}}}
  u.fighting=!!(tg&&best<=(tg.base||tg.neutral?Math.min(far,GAP_MAX):far));useSkill(u,foes,towers);
  if(u.fighting&&st.blast){if(u.hp>0)explode(u,towers);continue}
  if(u.fighting){u.face=tg;if(u.cd<=0&&!u.phantom&&!spin)attack(u,tg,foes,far);continue}
  if(st.fix&&repair(u,towers,dt))continue; // 사거리 안에 적이 있으면 먼저 싸움
  if(st.tend&&tend(u,towers,dt))continue; // 장인 (craft.js)
  if(u.stand){keepStand(u,foes,dt);continue}
  let goal;
  if(!u.phantom)u.school=schoolFor(u,towers);
  if(u.school)goal=u.school; // 사거리 안에 적이 없을 때만 들어감
  else if(tg)goal=tg;
  else if(S.chest&&!u.phantom&&u.lane===2&&dist(u,S.chest)<=CHEST_SIGHT){goal=S.chest;if(u.hp>0&&dist(u,goal)<=u.r+12){pickUp(u);continue}}
  else{const s=project(u.lane,u)+(u.side?-40:40);const p=point(u.lane,s);goal={x:p.x+u.off.x,y:p.y+u.off.y};
   if(s>len(u.lane)-40||s<40)goal=S.p[1-u.side].base}
  walk(u,goal,dt);
 }
 dragonStep(dt);
 // 겹친 유닛은 살짝 벌림
 for(let i=0;i<S.units.length;i++)for(let j=i+1;j<S.units.length;j++){
  const a=S.units[i],b=S.units[j];if(a.side!=b.side||a.lane!=b.lane)continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=18)continue;
  if(d<.1){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}
  const k=(18-d)/d*.15;if(!(a.hold>0||a.root>0||stopped(a))){a.x-=dx*k;a.y-=dy*k}if(!(b.hold>0||b.root>0||stopped(b))){b.x+=dx*k;b.y+=dy*k}
 }
 blockWalls(towers);keepBehind();postStep();
 for(const b of [...towers.filter(t=>BUILDINGS[t.kind].atk),S.p[0].base,S.p[1].base])shoot(b,dt);
 if(!S.pvp)aiStep();
 mendStep(towers,dt);faithStep(dt);genesisStep(dt);hellStep(dt);burnStep(towers,dt);igniteStep(towers,dt);for(const t of towers){if(t.rot>0)t.rot-=dt;if(t.chill>0)t.chill-=dt}
 burstKegs(towers);enroll();spillCrew(towers);
 dropChests();
 gainStacks();questNear();leaveGraves();mourn();splitGolems();razed(towers);
 S.units=S.units.filter(u=>u.hp>0);
 S.p.forEach(P=>P.towers=P.towers.filter(t=>t.hp>0));wardStep(dt);
 const a=S.p[0].base.hp<=0,b=S.p[1].base.hp<=0;
 if(a||b){S.lose=[a,b];gameOver(a&&b?'무승부':b?'승리!':'패배');return}
 S.t-=dt;
 const last=S.round<3&&S.turn>=10;
 if(last){
  if(!S.units.length)endRound();
  else for(const side of[0,1])if(wiped(side)&&!S.scout[side]){S.scout[side]=true;tell(side,'아군 유닛이 모두 쓰러졌습니다. 라운드가 끝날 때까지 상대 유닛의 시야를 함께 봅니다.')}}
 else if(S.t<=0)startTurn();
}
