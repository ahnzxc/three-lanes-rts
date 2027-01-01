// 연합의 규칙: 은신, 기습, 사냥감, 덤불. 수치는 config.js의 VEIL, PREY, BUSH와 UNITS
// u.veil: 은신이 남은 시간 (도적은 드러날 때까지 이어짐), u.bare: 다시 숨을 수 있을 때까지의 시간, u.lurk: 다시 기습할 수 있을 때까지의 시간
// u.slip: 도적이 적을 처치한 뒤 다시 숨을 때까지의 시간, u.prey: 사냥감으로 표시된 시간, u.been: 이미 들른 덤불의 번호
// 은신한 유닛이 상대의 화면과 주문에 보이지 않는 것은 fog.js의 seenBy에서 처리함. S.bushes: 덤불 {id, side, lane, x, y, r, t}
const HIDDEN=1e9;
// u가 o를 겨눌 수 있는지. 은신한 유닛끼리는 서로 볼 수 있음
const sees=(u,o)=>!(o.iso>0)&&(!(o.veil>0)||u.veil>0);
// 은신이 풀림. 이미 드러난 유닛도 다시 숨을 때까지의 시간을 처음부터 셈
function reveal(u){u.veil=0;u.vanish=false;u.bare=VEIL.again}
const hampered=u=>u.sleep>0||u.stun>0||u.root>0||u.chill>0||u.silence>0||u.hush>0||u.wither>0||u.dread>0; // 방해 효과를 받는 중
const exposed=u=>{const e=S.p[1-u.side];return dist(u,e.base)<VEIL.base||e.towers.some(t=>t.lane!==null&&t.hp>0&&dist(u,t)<VEIL.tower)}; // 적 건물, 설치물, 본부와 가까움
const canVeil=u=>u.hp>0&&!u.phantom&&!u.chest&&!airUnit(u)&&!(u.prey>0)&&!hampered(u)&&!exposed(u);
// 은신 중의 첫 공격이 기습인지 (반드시 치명타). 적 유닛에게만, 유닛마다 VEIL.ambush초에 한 번
function pounce(u,t){if(u.veil>0&&u.vanish){note(u,'기습!','#d9c8ff');return true} // 학회의 투명화: 대상과 횟수의 제한이 없음
 if(!(u.veil>0)||!UNITS[t.kind]||u.lurk>0)return false;u.lurk=VEIL.ambush;note(u,'기습!','#c8ff7a');return true}
// 학회의 투명화: 받을 수 있는 유닛, 은신시키기. 방금 싸운 유닛도 바로 숨음. 별똥별로 싸우는 명왕신과 이미 은신한 유닛은 제외
const canVanish=u=>canVeil(u)&&!(u.veil>0)&&!UNITS[u.kind].star;
function vanishUp(u){u.bare=0;u.veil=SPELLS.vanish.time;u.vanish=true}
// 적 유닛을 사냥감으로 표시. 표시했으면 true
function track(t){if(!UNITS[t.kind]||t.phantom||t.hp<=0)return false;t.prey=PREY.time;reveal(t);return true}
const preyCrit=(u,t)=>t.prey>0&&S.p[u.side]?.nation=='union'?PREY.crit:0;
const farGuard=t=>traitOf(t,'bulwark')||1; // 숲지기 창병: 원거리 공격으로 받는 피해의 배수
// 턴마다가 아니라 매 순간: 시간을 줄이고, 숨을 수 있는 유닛을 숨기고, 숨을 수 없게 된 유닛을 드러냄
function veilStep(dt){
 S.bushes.forEach(b=>b.t-=dt);S.bushes=S.bushes.filter(b=>b.t>0);
 for(const u of S.units){
  for(const k of['prey','lurk','bare','veil'])if(u[k]>0)u[k]-=dt;
  if(isOrb(u)){u.veil=exposed(u)||u.bare>0?0:HIDDEN;continue} // 관측 구체: 적 건물과 본부 가까이에서, 또는 피해를 받은 뒤 잠시 드러남
  if(u.slip>0&&(u.slip-=dt)<=1e-6)u.bare=0;
  const{sneak}=UNITS[u.kind],inside=S.bushes.some(b=>b.side===u.side&&dist(b,u)<=b.r);
  if(!(u.veil>0)&&!sneak&&!inside)continue;
  if(!canVeil(u)){if(u.veil>0)reveal(u);continue}
  if(!(u.bare>0))u.veil=sneak?HIDDEN:Math.max(u.veil||0,inside?BUSH.after:0)}
}
// 덤불이 자랄 자리: p에서 가장 가까운 길가. 윗길과 아랫길은 지도 안쪽, 가운데 길은 p에 가까운 쪽. 다른 길, 건물, 거점, 드래곤과 겹치면 길을 따라 옮김. 없으면 null
function bushSpot(lane,p){
 const L=len(lane),from=project(lane,p),c=lane===1?p:{x:HALF,y:HALF};
 const free=q=>[0,1,2].every(l=>near(l,q).d>=BUSH.off+laneMore(l)-1)&&S.p.every(P=>dist(P.base,q)>=P.base.r+BUSH.r+20&&P.towers.every(t=>t.lane===null||t.hp<=0||dist(homeOf(t),q)>=BUSH.r+t.r))
  &&POSTS.every(o=>dist(flagSpot(o),q)>=BUSH.r+15)&&dist(DRAGON,q)>=DRAGON.r+BUSH.r+10&&DENS.every(o=>dist(o,q)>=BUSH.r+45); // 거점은 깃발이 서 있는 곳
 for(let d=0;d<=400;d+=10)for(const s of d?[from-d,from+d]:[from]){
  if(s<60||s>L-60)continue;
  const o=onLane(lane,point(lane,s)),n={x:-o.dir.y,y:o.dir.x},k=(BUSH.off+laneMore(lane))*((c.x-o.x)*n.x+(c.y-o.y)*n.y>=0?1:-1),q={x:o.x+n.x*k,y:o.y+n.y*k};
  if(free(q))return q}
 return null;
}
function growBush(side,lane,p,time){
 const q=bushSpot(lane,p);if(!q)return;
 S.bushes.push({id:newId(),side,lane,...q,r:BUSH.r,t:time});
 const mine=S.bushes.filter(b=>b.side===side);if(mine.length>BUSH.max)S.bushes=S.bushes.filter(b=>b!==mine[0]); // 가장 오래된 것이 사라짐
}
// 이번에 죽은 가시 정령
function thornsLeft(){for(const u of S.units){const t=traitOf(u,'bush');if(t&&u.hp<=0&&!u.phantom)growBush(u.side,u.lane,u,t)}}
// 화염구와 유성: 가운데가 범위 안에 있는 덤불을 태움. 화염 장벽은 길 위에만 서서 덤불의 가운데까지 닿지 않음
function burnBushes(x,y,r){
 const lit=S.bushes.filter(b=>dist(b,{x,y})<r);S.bushes=S.bushes.filter(b=>!lit.includes(b));
 for(const b of lit)S.fx.push({boom:true,x:b.x,y:b.y,r:b.r,life:.7,full:.7,side:b.side});
}
// 전진하던 유닛이 들를 덤불. 가운데 가까이에 닿으면 들른 것으로 치고 멈추지 않고 길로 돌아감. 방금 싸워서 숨지 못하거나 이미 숨어 있는 도적은 지나침
function bushGoal(u){
 if(!S.bushes.length||u.veil>BUSH.after||u.bare>1.5*PACE||!canVeil(u))return null;
 const s=project(u.lane,u),k=u.side?-1:1,ahead=b=>(project(b.lane,b)-s)*k;
 const b=S.bushes.filter(b=>b.side===u.side&&b.lane===u.lane&&!u.been?.includes(b.id)&&ahead(b)>-25&&ahead(b)<90).sort((a,b)=>ahead(a)-ahead(b))[0];if(!b)return null;
 if(dist(u,b)>22)return b;
 u.been=[...(u.been||[]),...S.bushes.filter(o=>dist(o,b)<b.r*2).map(o=>o.id)];return null; // 겹친 덤불은 함께 들른 것으로 침
}
// 숲그늘 궁수의 스킬: 가장 가까운 적 유닛 쪽으로 일직선의 화살. 길은 상관없고 공중 유닛도 맞음. 건물, 본부, 드래곤은 맞지 않음
function pierce(u,{len:L,half,dmg},foes){
 const t=foes.filter(f=>f.hp>0&&UNITS[f.kind]&&dist(u,f)<=L+f.r).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(!t||tripped(u))return false;
 const d=dist(u,t)||1,x=(t.x-u.x)/d,y=(t.y-u.y)/d;u.face={x:t.x,y:t.y};
 for(const f of S.units){const a=(f.x-u.x)*x+(f.y-u.y)*y;if(f.side===u.side||f.hp<=0||a<0||a>L+f.r||Math.abs((f.x-u.x)*y-(f.y-u.y)*x)>half+f.r)continue;
  scorch(f,skillDmg(u,dmg),true,'',{k:'arrow',from:u,lag:Math.min(.12,.02+a/2000)});track(f)}
 return castFx(u,'pierce',{tx:u.x+x*L,ty:u.y+y*L});
}
