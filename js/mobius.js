// 학회의 뫼비우스 궤도기구: 앞에 입구를, 적의 뒷줄에 출구를 열어 날아오는 공격을 되돌림. 수치는 config.js의 UNITS.mobius.skill.rift (거리와 시간에 PACE를 적용하지 않음)
// S.rifts: 열려 있는 입구와 출구 {id, side, lane, x, y:입구, dir:적 쪽 방향, s:길을 따라 잰 입구의 자리(공터에서는 null), by:연 기구의 id, prey:출구가 붙어 있는 적, out:{x,y}, t:남은 시간, full, left:더 흡수할 수 있는 피해}
// S.spits: 흡수해서 출구로 나갈 공격 {z:입구, t:남은 시간, load}
// load: {n:굴리기 전의 피해, k:무기, el:속성, burn, frost, mix, r:범위 공격의 반지름, edge:가장자리의 피해, raze:구조물에 주는 피해, vsChill, ground:지상만, blue, boom:폭발의 모양}
const riftOf=()=>UNITS.mobius.skill.rift;
// 쏘아서 공격하는 건물인지. 직접 걸어가 때리는 수호상은 제외
const gunTower=t=>{const b=BUILDINGS[t.kind];return!!b&&!b.wall&&!b.wake&&(!!gunOf(t).atk||!!b.bomb||!!b.mortar||!!b.rocket||!!b.cloud)};
const riftSee=(eye,o)=>o.hp>0&&!(o.iso>0)&&seenBy(eye,o);
// 그 길의 보이는 원거리 적과 공격 건물
function riftPrey(side,lane){
 const eye=eyes(side);
 return{units:S.units.filter(o=>o.side!==side&&o.lane===lane&&!isOrb(o)&&!!UNITS[o.kind].atk&&isFar(o)&&riftSee(eye,o)),guns:S.p[1-side].towers.filter(t=>t.lane===lane&&built(t)&&gunTower(t)&&riftSee(eye,t))};
}
// 출구를 붙일 적: 가장 뒤(자기 본부 쪽)의 원거리 적, 없으면 가장 뒤의 공격 건물
function riftTail({units,guns},side,lane){
 const deep=o=>(side?-1:1)*project(lane,o);
 return[units,guns].map(l=>[...l].sort((a,b)=>deep(b)-deep(a))[0]).find(Boolean)||null;
}
// 출구는 그 적의 옆, 길을 가로지르는 쪽
function riftBeside(z,o){const d=z.s===null?z.dir:onLane(z.lane,o).dir,k=riftOf().beside+(o.r||0);return{x:o.x-d.y*k,y:o.y+d.x*k}}
// 입구가 설 자리: 기구의 앞. 더 앞에서 싸우는 아군이 있으면 그 바로 앞까지 나감
function riftAhead(u){
 const[lo,hi]=riftOf().ahead,sign=u.side?-1:1,at=project(u.lane,u);let n=lo;
 for(const o of S.units)if(o!==u&&o.side===u.side&&o.hp>0&&o.lane===u.lane&&!o.phantom&&!isOrb(o)&&!o.chest){const d=(project(u.lane,o)-at)*sign+o.r+12;if(d<=hi+20&&d>n)n=d}
 return Math.max(20,Math.min(len(u.lane)-20,at+sign*Math.min(hi,n)));
}
function riftPlace(z){const q=onLane(z.lane,point(z.lane,z.s)),k=z.side?-1:1;z.x=q.x;z.y=q.y;z.dir={x:q.dir.x*k,y:q.dir.y*k}}
SKILLS.rift=(u,s)=>{
 const prey=riftPrey(u.side,u.lane),ring=u.lane===LOW.lane&&inRing(u),sign=u.side?-1:1,at=project(u.lane,u);
 const near=[...prey.units,...prey.guns].filter(o=>dist(o,u)<=s.seek+(o.r||0)&&(ring||(project(u.lane,o)-at)*sign>-20)).sort((a,b)=>dist(a,u)-dist(b,u))[0];
 if(!near||tripped(u))return false;
 const z={id:newId(),side:u.side,lane:u.lane,s:null,by:u.id,t:s.hold,full:s.hold,left:s.most,prey:riftTail(prey,u.side,u.lane)};
 if(ring){const d=dist(near,u)||1;z.dir={x:(near.x-u.x)/d,y:(near.y-u.y)/d};z.x=u.x+z.dir.x*s.ahead[0];z.y=u.y+z.dir.y*s.ahead[0]}
 else{z.s=riftAhead(u);riftPlace(z)}
 z.out=riftBeside(z,z.prey);
 S.rifts=S.rifts.filter(o=>o.by!==u.id);S.rifts.push(z);
 return castFx(u,'rift',{tx:z.x,ty:z.y,ax:z.out.x,ay:z.out.y});
};
// t가 입구의 보호를 받는지: 같은 길의 아군(본부는 길과 관계없이) 중 입구보다 뒤쪽, 거리 zone 안
const riftGuards=(z,t)=>(t.base||t.lane===z.lane)&&t.lane!==null&&dist(t,z)<=riftOf().zone+(t.r||0)&&(t.x-z.x)*z.dir.x+(t.y-z.y)*z.dir.y<=(t.r||0)+4;
const riftFor=t=>S.rifts.find(z=>z.side===t.side&&z.t>0&&z.left>0&&riftGuards(z,t));
// 공격 하나를 빨아들임. from: 날아온 곳 {x, y}
function riftEat(z,from,load){
 const s=riftOf();z.left-=load.n;
 const k=has(SHOTS,load.k)?load.k:load.el=='fire'||load.k=='laser'?'fire':'arcane',lag=Math.min(.16,.05+dist(from,z)/2500);load.k=k;
 mark({x:z.x,y:z.y,r:0,id:0},k,{from,lag,side:1-z.side,guarded:true,w:blowWeight(load.n)},{tx:from.x,ty:from.y,src:from.src||'tower',sip:1,...(load.blue?{blue:1}:{})});
 const u=S.units.find(o=>o.id===z.by&&o.hp>0);if(u)castRite('riftPass',z.side,z.x,z.y,load.r||0,0,{tx:u.x,ty:u.y,k,big:load.r?1:0});
 S.spits.push({z,t:s.wait,load});
 if(z.left<=1e-6&&z.t>0){z.t=0;castRite('riftBreak',z.side,z.x,z.y,34,0,{tx:z.out.x,ty:z.out.y});note(z,'입구가 깨짐!','#7ff0dc')}
}
// t를 향한 공격 하나. 빨아들였으면 true
function riftTake(t,side,from,load){
 if(!S.rifts.length||t.side===undefined||t.side===side)return false;
 const z=riftFor(t);if(!z)return false;riftEat(z,from,load);return true;
}
// 한곳에 떨어져 터지는 공격. hits(t): t가 맞을지. 맞을 아군 중에 입구의 보호를 받는 것이 하나라도 있으면 통째로 빨아들임
function riftBlast(side,at,hits,load){
 if(!S.rifts.length)return false;
 const P=S.p[1-side];
 for(const t of[...S.units.filter(u=>u.side!==side&&!isOrb(u)),...P.towers.filter(t=>t.lane!==null),P.base]){
  if(t.hp<=0||!hits(t))continue;const z=riftFor(t);if(!z)continue;
  riftEat(z,at,load);return true;
 }
 return false;
}
// 유닛의 기본 공격 (game.js의 strike에서 부름). n: 굴리기 전의 피해
function riftStrike(u,tg,n,sure,el,burn){
 const st=UNITS[u.kind],area=st.splash||st.rubble;
 return riftTake(tg,u.side,{x:u.x,y:u.y,src:airUnit(u)?'air':'unit'},{n:n*(sure?ROLL.crit:1),k:weaponOf(u,el),el,burn:burn||el=='fire',frost:el=='ice',...(area?{r:area.r,edge:st.splash?st.splash.atk*power():n*area.rate,ground:!!st.rubble,boom:st.splash?'fire':'dust'}:{})});
}
// 건물과 본부의 공격 (game.js의 shot에서 부름)
function riftShot(b,t,n,sure,el){
 const a=gunOf(b).splash;
 return riftTake(t,b.side,{x:b.x,y:b.y,src:b.base?'base':'tower'},{n:n*(sure?ROLL.crit:1),k:weaponOf(b,el),el,burn:el=='fire',frost:el=='ice',...(a?{r:a.r,edge:a.atk,ground:!!gunOf(b).ground,boom:'shell'}:{})});
}
// 하늘에서 떨어지는 포탄 s (siege.js의 shellStep). 공성탑의 스킬(과열 포격)과 천구 거상의 운석은 유닛의 능력이라 빨아들이지 못함
function riftShell(s){
 if(!S.rifts.length||s.hot||s.star)return false;
 const near=t=>dist(t,s)<=s.r,unit=t=>!!UNITS[t.kind],ground=!!(s.mortar||s.cloud),open=t=>t.base||!laneTruce(t.lane);
 const hits=s.rocket?t=>unit(t)&&flyer(t)&&near(t):ground?t=>open(t)&&(unit(t)?!airUnit(t):!!t.march)&&near(t):s.b?t=>t.base?!!s.base:near(t):t=>!unit(t)&&near(t);
 return riftBlast(s.side,{x:s.x,y:s.y-1},hits,{n:s.dmg*(s.u&&!s.b?power():1),k:s.rocket?'arrow':'shell',r:s.r,ground,boom:'shell'});
}
// 직접 피해 주문: 화염구와 유성 (game.js의 burst)
function riftBurst({k,side,x,y,blue,mix}){
 const sp=SPELLS[k],up=azureDmg(blue);
 return riftBlast(side,{x,y},t=>!(t.base&&sp.sparesBase)&&dist(t,{x,y})<sp.r+t.r,{n:sp.dmg*up,raze:sp.raze&&sp.raze*up,vsChill:sp.vsChill,k:'fire',el:'fire',burn:true,mix,r:sp.r,blue,boom:'fire'});
}
// ---- 출구 ----
function riftSpit({z,load}){
 const s=riftOf(),q=z.out,side=z.side,e=1-side,by={from:{x:q.x,y:q.y-.1},k:load.k,side,art:true,firm:!!load.blue};
 const ok=t=>t.hp>0&&!isOrb(t)&&!(t.iso>0)&&!laneTruce(t.lane)&&!(load.ground&&airUnit(t)),foes=[...S.units.filter(u=>u.side===e&&ok(u)),...S.p[e].towers.filter(t=>t.lane!==null&&ok(t))]; // 본부는 맞지 않음
 const near=foes.filter(t=>!(t.veil>0)).map(t=>[dist(t,q)-(t.r||0),t]).filter(([d])=>d<=s.reach).sort((a,b)=>a[0]-b[0])[0],tg=near?near[1]:null,c=tg||{x:q.x,y:q.y};
 castRite('riftSpit',side,q.x,q.y,load.r||0,0,{k:load.k,...(tg?{tx:tg.x,ty:tg.y}:{})});
 const land=(t,n,first)=>{
  scorch(t,(load.raze&&BUILDINGS[t.kind]?load.raze:n)*(load.vsChill&&t.chill>0?load.vsChill:1)*s.rate,true,load.el||'',{...by,from:first?by.from:{x:c.x,y:c.y-.1},lag:first?.1:.14},first?{tx:q.x,ty:q.y,src:'tower',...(load.blue?{blue:1}:{})}:undefined);
  if(t.hp<=0)return;if(load.frost)chillUp(t);if(load.burn)kindle(t,side);fuseHit(side,t,load.mix);
 };
 if(tg)land(tg,load.n,true);if(!load.r)return;
 for(const t of foes)if(t!==tg&&t.hp>0&&dist(t,c)<load.r+(t.r||0))land(t,load.edge??load.n,false);
 if(load.boom=='dust')S.fx.push({side,x:c.x,y:c.y,r:load.r,life:.4,line:'#d8c8a8',fill:'#d8c8a833'});
 else if(load.boom=='bolt')castRite('boltHit',side,c.x,c.y,load.r,0,{lv:load.lv||0});
 else{const full=load.r>80?1.2:.9;S.fx.push({boom:true,x:c.x,y:c.y,r:load.r,side,flare:1,...(load.boom=='shell'?{soot:1}:{}),...(load.blue?{blue:1}:{}),life:full,full},{id:newId(),clash:'blast',res:'hit',w:load.r/70,a:0,to:0,side,x:c.x,y:c.y,life:.3,full:.3})}
 if(load.el=='fire')burnBushes(c.x,c.y,load.r);
}
function mobiusStep(dt){
 const s=riftOf();
 for(const z of S.rifts){
  if(z.t<=0)continue;z.t-=dt;
  // 입구는 기구와 아군이 나아간 만큼만 앞으로 따라 나가고, 뒤로는 물러나지 않음
  const u=S.units.find(o=>o.id===z.by&&o.hp>0);
  if(u&&z.s!==null&&u.lane===z.lane){const k=z.side?-1:1,d=(riftAhead(u)-z.s)*k;if(d>0){z.s+=k*Math.min(d,s.glide*dt);riftPlace(z)}}
  // 출구는 붙어 있던 적이 쓰러지면 다음으로 뒤에 있는 적 옆으로 옮겨 감. 보이는 적이 없으면 그 자리에 남음
  const on=o=>o&&o.hp>0&&!o.went&&o.lane===z.lane&&(S.units.includes(o)||S.p[1-z.side].towers.includes(o));
  if(!on(z.prey)){const o=riftTail(riftPrey(z.side,z.lane),z.side,z.lane);z.prey=o;if(o){z.out=riftBeside(z,o);castRite('riftMove',z.side,z.out.x,z.out.y,26)}}
  else if(seenBy(eyes(z.side),z.prey))z.out=riftBeside(z,z.prey);
  if(z.t<=1e-6)castRite('riftEnd',z.side,z.x,z.y,30,0,{tx:z.out.x,ty:z.out.y});
 }
 for(const p of S.spits){p.t-=dt;if(p.t<=1e-6)riftSpit(p)}
 S.spits=S.spits.filter(p=>p.t>1e-6);S.rifts=S.rifts.filter(z=>z.t>1e-6);
}
