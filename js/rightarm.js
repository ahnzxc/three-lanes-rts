// 왕의 오른팔(왕국): 가까운 근접 아군을 집어 설치물 너머 적 뒷줄로 던지는 거인. 수치는 UNITS.rightarm.skill.hurl (PACE를 적용하지 않는 실제 값)
// S.hurls: 날아가는 유닛 {id, side, kind, u, lane, x,y:떨어질 자리, ox,oy:던진 자리, t:남은 시간, full, dmg, by:던진 거인}. 날아가는 동안 S.units에 없어 겨눠지거나 맞지 않고, 걸린 효과의 시간도 멈춤
const hurlOf=()=>UNITS.rightarm.skill.hurl;
// 전장에서 잠시 뺌: 이 유닛을 겨누던 것은 대상이 쓰러진 것으로 봄. 공간 이동을 기다리던 것도 취소 (꿈꾸는 별도 함께 씀)
function leaveField(u){
 const gone={...u,hp:0};S.units=S.units.filter(o=>o!==u);
 for(const o of[...S.units,...S.falls,...S.chips,...S.images,...S.shells,...S.horrors,...beasts(),...(S.dragon?[S.dragon]:[]),...S.p.flatMap(P=>[P.base,...P.towers])]){
  for(const k in o)if(o[k]===u)o[k]=gone;
  if(o.dash&&o.dash.hits)o.dash.hits=o.dash.hits.filter(h=>h.f!==u)}
 for(const f of S.falls)if(f.units)f.units=f.units.filter(o=>o!==u);
}
// 다시 땅에 섬: 체력, 에너지, 걸린 효과는 그대로. 싸우던 대상과 명령은 잊고, 거점을 넘은 것으로 치지 않음
function joinField(u,lane,x,y){
 Object.assign(u,{lane,x,y,off:{x:0,y:0},at:null,quarry:null,grudge:null,razing:false,raid:false,dash:null,taunted:0,tauntBy:null,face:null,sv:0,past:undefined,stand:null,retreat:null,halt:false,fighting:false,school:null,whirl:0,breath:0,aloft:false});
 S.units.push(u);
}
// 던질 아군: 같은 길의 가까운 kinds 중 지금 체력이 가장 높은 것 (같으면 가까운 것)
const hurlable=(u,o,s=hurlOf())=>o!==u&&o.side===u.side&&o.lane===u.lane&&s.kinds.includes(o.kind)&&o.hp>=o.max/2&&o.hp>0&&!o.aloft&&dist(o,u)<=s.grab&&!o.phantom&&!stopped(o)&&!(o.root>0)&&!(o.net>0)&&!(o.iso>0)&&!o.chest&&!o.dash&&!(o.whirl>0)&&!(o.breath>0)&&!(o.light>0)&&!(o.dread>0)&&!(o.sv>0)&&!o.retreat;
const hurlMate=(u,s=hurlOf())=>S.units.filter(o=>hurlable(u,o,s)).sort((a,b)=>b.hp-a.hp||dist(a,u)-dist(b,u))[0]||null;
// u의 본부에서 p까지 u의 길을 따라 잰 거리
const deepFor=(u,p)=>wentFar({side:u.side,lane:u.lane,x:p.x,y:p.y});
// 적 공격 건물인지 (완성된 것만)
const hurlGun=t=>built(t)&&!BUILDINGS[t.kind].wall&&!!(gunOf(t).atk||BUILDINGS[t.kind].bomb||BUILDINGS[t.kind].mortar||BUILDINGS[t.kind].rocket||BUILDINGS[t.kind].cloud);
// 대상 f의 옆에서 유닛 o가 설 자리. 길 안이고, 설치물과 겹치지 않으며, 설치물을 사이에 두지 않는 곳. 없으면 null
function hurlSpot(u,o,f,towers,s=hurlOf()){
 const L=u.lane,q=onLane(L,f),wide=32*laneK(L),d=q.dir,gap=f.r+o.r+2,ring=L===LOW.lane&&inRing(f),walls=towers.filter(t=>t.dir&&t.lane===L&&t.hp>0),base=S.p[1-u.side].base;
 const side=(f.x-q.x)*-d.y+(f.y-q.y)*d.x,lat=ring?0:side,at=(v,w)=>ring?{x:f.x-d.y*v+d.x*w,y:f.y+d.x*v+d.y*w}:{x:q.x-d.y*v+d.x*w,y:q.y+d.x*v+d.y*w},in0=side>0?-1:1,list=[];
 if(BUILDINGS[f.kind])for(const w of[0,20,-20,40,-40])list.push(at(Math.max(-wide,Math.min(wide,lat)),w)); // 건물: 그 옆의 길 위
 else list.push(at(lat+in0*gap,0),at(lat-in0*gap,0),at(lat,gap),at(lat,-gap),at(lat+in0*gap*.7,gap*.7),at(lat+in0*gap*.7,-gap*.7));
 const ok=p=>{
  const n=near(L,p);if(!(ring&&inRing(p,-o.r))&&n.d>wide+.5)return false;
  if(deepFor(u,p)<=wentFar(u)||dist(p,base)<s.clear)return false;
  if(L===LOW.lane&&!inRing(p)&&lowDeep(u.side,p)>LOW_MID)return false; // 아랫길은 공터까지만
  return walls.every(t=>{const a=along(t,p),b=along(t,f);return Math.abs(a)>wallT(t)+o.r+1&&(BUILDINGS[f.kind]||a*b>0||Math.abs(b)<1)||dist(t,p)>200});
 };
 return list.find(ok)||null;
}
// 떨어질 곳: 보이는 원거리 지상 유닛 중 가장 먼 것 → 공격 건물 중 가장 가까운 것 옆. 수도 성채 너머로는 던지지 못함
function hurlAim(u,o,towers,s=hurlOf()){
 const list=eyes(u.side),go=wentFar(u),gates=towers.filter(t=>t.side!==u.side&&t.kind=='greatgate'&&t.lane===u.lane&&t.dir&&built(t));
 const open=f=>{const d=dist(f,u);return f.side!==u.side&&f.lane===u.lane&&f.hp>0&&d>=s.min&&d<=s.max&&deepFor(u,f)>go&&sees(u,f)&&seenBy(list,f)&&!gates.some(t=>along(t,u)*along(t,f)<0)};
 const far=S.units.filter(f=>open(f)&&isFar(f)&&UNITS[f.kind].atk>0&&!airUnit(f)&&!isOrb(f)).sort((a,b)=>dist(b,u)-dist(a,u)),guns=towers.filter(f=>open(f)&&hurlGun(f)).sort((a,b)=>dist(a,u)-dist(b,u));
 for(const f of[...far,...guns]){const p=hurlSpot(u,o,f,towers,s);if(p&&!gates.some(t=>along(t,u)*along(t,p)<0))return p}
 return null;
}
const hurlDmg=(o,s=hurlOf())=>Math.min(s.most,o.max*s.rate);
function hurl(u,s,foes,towers){
 const o=hurlMate(u,s);if(!o)return false;const p=hurlAim(u,o,towers,s);if(!p||tripped(u))return false;
 const from={ox:o.x,oy:o.y};o.aloft=true;leaveField(o);
 S.hurls.push({id:newId(),side:u.side,kind:o.kind,u:o,lane:u.lane,x:p.x,y:p.y,ox:u.x,oy:u.y,t:s.fly,full:s.fly,dmg:skillDmg(u,hurlDmg(o,s)),by:u});
 u.face={x:p.x,y:p.y};note(u,'던지기!','#ffe08a');return castFx(u,'hurl',{by:u.id,tx:p.x,ty:p.y,gx:from.ox,gy:from.oy});
}
function hurlStep(dt){if(!S.hurls.length)return;for(const f of S.hurls)if((f.t-=dt)<=1e-6)hurlLand(f);S.hurls=S.hurls.filter(f=>f.t>1e-6)}
// 착지: 둘레의 적 지상 유닛에게 피해. 건물과 설치물은 절반, 본부와 중립은 제외
function hurlLand(f){
 const s=hurlOf(),by={k:'blunt',side:f.side,from:f.by},close=t=>dist(t,f)<=s.r+t.r;
 joinField(f.u,f.lane,f.x,f.y);castRite('hurlLand',f.side,f.x,f.y,s.r);
 for(const t of S.units.filter(t=>t.side!==f.side&&t.hp>0&&!airUnit(t)&&!isOrb(t)&&close(t)))scorch(t,f.dmg,true,'',by);
 for(const t of S.p[1-f.side].towers)if(t.lane!==null&&t.hp>0&&close(t))scorch(t,f.dmg/2,true,'',by);
}
// 배치한 길에 함께 던질 아군이 있는지 (내 화면의 안내에만 씀)
const hurlTeam=(side,l)=>S.p[side].roster.filter(r=>r.lane===l&&!r.ride&&hurlOf().kinds.includes(r.kind)).length;
// 국왕과 같은 길이면 출격할 때 인사 (모습만)
function saluteKing(){
 for(const u of S.units)if(u.kind=='rightarm'&&!u.phantom&&!u.greeted){u.greeted=true;if(S.units.some(k=>k.kind=='king'&&k.side===u.side&&k.lane===u.lane&&k.hp>0&&!k.phantom))castRite('salute',u.side,u.x,u.y,u.r+10,u.id)}
}
