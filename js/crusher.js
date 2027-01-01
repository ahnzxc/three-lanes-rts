// 왕국의 방패 파쇄병: 보호막에 더 큰 피해(sunder), 스킬 '땅 내리치기'(slam), 디버프 '균열'. 수치는 config.js, 모형과 이펙트와 소리는 crusherfx.js
// o.fissure: 균열의 남은 시간(유닛, 건물, 설치물). 걸리는 순간 가진 보호막이 절반이 되고, 이어지는 동안 새로 얻는 보호막도 절반(shieldMul, crackMul). 끝나도 줄어든 보호막은 돌아오지 않음
const fissureOf=()=>UNITS.crusher.skill.slam.fissure;
const crackMul=o=>o.fissure>0?fissureOf().cut:1;
const sunderOf=u=>u&&UNITS[u.kind]&&traitOf(u,'sunder')||1; // 보호막에 주는 피해의 배수
const shielded=o=>(o.shield>0||o.elw>0)&&!hasLeadWard(o); // 납 차폐막은 보호막으로 치지 않음
// 균열을 걺. 이미 걸려 있으면 시간만 다시 셈(보호막이 거듭 반으로 줄지 않음)
function crackOpen(side,o,k=1){ // k: 시간의 배수 (궁정 광대의 반사)
 const f=fissureOf(),unit=!!UNITS[o.kind];if(o.hp<=0||o.iso>0||o.miracle>0||hasLeadWard(o))return;
 if(!(o.fissure>0))for(const k of['shield','spark','elw','crust','tolled'])if(o[k]>0)o[k]*=f.cut;
 o.fissure=Math.max(o.fissure||0,f.time*k*mercyMul(side)*(unit?tough(o):1));
}
// d 방향의 원뿔 안에서 맞는 적: 지상 유닛, 건물, 설치물. 본부, 드래곤, 비늘갉이, 공중 유닛은 제외
function slamList(u,d,s,towers){
 const cos=Math.cos(s.arc);
 return[...S.units.filter(o=>!airUnit(o)&&!isOrb(o)),...towers.filter(t=>t.lane!==null&&!t.base)].filter(o=>{const x=o.x-u.x,y=o.y-u.y,k=Math.hypot(x,y);return o.side!==u.side&&o.hp>0&&!(o.iso>0)&&!laneTruce(o.lane)&&k<=s.r+o.r&&(k<=u.r+o.r||x*d.x+y*d.y>=k*cos)});
}
// 보호막을 가진 적이 닿는 곳에 없으면 에너지가 찬 채로 기다림. 보호막이 가장 많이 맞는 쪽(같으면 가까운 적 쪽)을 내리침
function slam(u,s,foes,towers){
 if(u.whirl>0||u.chest)return false;
 const near1=[...S.units.filter(o=>!airUnit(o)&&!isOrb(o)),...towers.filter(t=>t.lane!==null&&!t.base)].filter(o=>o.side!==u.side&&o.hp>0&&(u.image?o===u.at:shielded(o))&&sees(u,o)&&!laneTruce(o.lane)&&dist(o,u)<=s.r+o.r);if(!near1.length)return false;
 const pick=near1.map(o=>{const k=dist(o,u)||1,d={x:(o.x-u.x)/k,y:(o.y-u.y)/k},list=slamList(u,d,s,towers);return{d,k,list,n:list.filter(shielded).length}}).sort((a,b)=>b.n-a.n||a.k-b.k)[0];
 if(tripped(u))return false;
 u.face={x:u.x+pick.d.x*s.r,y:u.y+pick.d.y*s.r};let n=0;
 for(const o of pick.list){const had=shielded(o);scorch(o,skillDmg(u,s.dmg),true,'',{k:'blunt',from:u,side:u.side,w:1.2,lag:.16});if(had){n++;castRite('shardburst',u.side,o.x,o.y,(o.r||22)+14,o.id)}crackOpen(u.side,o)}
 // 얻는 보호막은 time초 동안만 남음. 남아 있는 것과 더해지지 않고, 더 큰 쪽으로 새로 채워짐
 if(n){const mul=shieldMul(u);sparkUp(u,Math.max((u.spark||0)/mul,s.gain*n),s.time);note(u,'보호막 +'+Math.round(s.gain*n*mul),'#ffb84a')}
 return castFx(u,'slam',{by:u.id,r:s.r,tx:u.x+pick.d.x*s.r,ty:u.y+pick.d.y*s.r});
}
function fissureStep(towers,dt){for(const o of[...S.units,...towers])if(o.fissure>0&&!(o.iso>0))o.fissure=o.fissure-dt>1e-6?o.fissure-dt:0}
SKILLS.slam=slam;FX_TIME.slam=1.2;RITE_TIME.shardburst=.8;
