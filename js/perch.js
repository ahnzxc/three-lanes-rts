// 왕국의 매 홰와 매. 빗자루를 유닛에게 주듯이, 놓아 둔 공격 건물에 겹쳐 답니다(건물마다 1개). 수치는 config.js의 ITEMS.perch, UNITS.hawk
// t.perch: 건물에 단 홰 {id, kind:'perch', hp: 쉬는 매의 체력 비율(0~1), down: 쓰러졌거나 아직 준비되지 않아 다음 턴 시작을 기다리는지, out: 날고 있는 매(유닛), tg: 건물이 마지막으로 쏜 대상}
// 전장의 매: u.perchT(홰를 단 건물), u.prize(지금 함께 공격하는 대상). 놓지 않은 홰는 S.p[side].items에 있음
const hawkOf=()=>UNITS.hawk.hawk,isHawk=u=>!!UNITS[u.kind]?.hawk;
const perchFits=k=>{const b=BUILDINGS[k];return!!b&&!b.wall&&!!(b.atk||b.bomb||b.mortar||b.rocket||b.cloud)}; // 공격 기능이 있는 건물 (상점의 '공격 건물')
// 건물 t에 홰를 달 수 없는 까닭, 달 수 있으면 ''
function perchNo(side,t){
 if(S.over||S.waiting||!t||!S.p[side].towers.includes(t)||t.hp<=0)return'매 홰는 놓아 둔 내 공격 건물에만 달 수 있습니다.';
 if(!perchFits(t.kind))return'매 홰는 공격하는 건물에만 달 수 있습니다.';
 if(t.lane===null&&!t.ghost)return'건물을 먼저 지도에 놓은 뒤에 달 수 있습니다.';
 if(t.perch)return'이미 매 홰가 있는 건물입니다.';
 return locked()?'마지막 턴에는 매 홰를 달 수 없습니다.':'';
}
function setPerch(side,o,t){
 const P=S.p[side];if(o?.kind!=='perch'||!P.items.includes(o)||perchNo(side,t))return false;
 P.items=P.items.filter(i=>i!==o);Object.assign(o,{hp:1,down:S.phase=='round',out:null,tg:null});t.perch=o;return true; // 라운드 중에 달면 다음 턴 시작부터. 옮겨 달아 쓰러진 매를 바로 되살리는 것을 막음
}
// 건물에서 홰를 떼어 대기 칸으로 (건물을 팔거나 구매를 되돌릴 때). 날고 있던 매는 떠남
function dropPerch(side,t){
 const o=t.perch;if(!o)return null;t.perch=null;if(o.out)o.out.went=true;Object.assign(o,{out:null,tg:null});S.p[side].items.push(o);return o;
}
// 턴 시작과 라운드 종료: 쓰러진 매가 되살아나고 쉬는 매의 체력이 가득 참. 날고 있는 매는 그대로
function perchTurn(){
 for(const P of S.p)for(const t of P.towers){const o=t.perch;if(!o||o.out&&o.out.hp>0&&S.units.includes(o.out))continue;
  const back=o.down&&S.phase=='round'&&!t.build;Object.assign(o,{hp:1,down:false,out:null,tg:null});if(back)castRite('hawkBack',t.side,t.x,t.y,t.r+6)}
}
// 매가 쫓을 수 있는 대상인지. 천둥포와 강철 구름은 먼 곳을 쏘므로 거리 제한이 없음
const hawkPrey=(b,o)=>!!o&&o.hp>0&&o.side!==b.side&&!o.went&&!isOrb(o)&&!(o.veil>0)&&!(o.iso>0)&&!laneTruce(o.lane)&&(o.base?!oathOn(b.side):o.neutral?S.horrors.includes(o):UNITS[o.kind]?S.units.includes(o):S.p[o.side].towers.includes(o)&&o.lane!==null)
 &&(!!BUILDINGS[b.kind].bomb||!!BUILDINGS[b.kind].cloud||dist(b,o)-(o.r||0)<=rangeOf(b)+hawkOf().leash);
// 건물 b가 tg를 쏘는 순간마다 부름. 포탄처럼 자리를 겨누면 그 자리에서 가장 가까운 적이 대상
function hawkCall(b,tg){
 const o=b.perch;if(!o)return;
 if(tg.id==null&&!tg.base){
  const e=1-b.side,far=!!BUILDINGS[b.kind].bomb,at=tg,list=[...S.units.filter(u=>u.lane===b.lane||far||BUILDINGS[b.kind].cloud),...(far?[...S.p[e].towers,S.p[e].base]:S.p[e].towers.filter(t=>t.march))].filter(f=>hawkPrey(b,f)&&dist(f,at)-(f.r||0)<=hawkOf().near);
  tg=list.sort((p,q)=>dist(p,at)-dist(q,at))[0]}
 if(!hawkPrey(b,tg))return;o.tg=tg;
 if(o.out){o.out.prize=tg;return}
 if(o.down)return;
 sortie(b.side,'hawk',b.lane,b.x,b.y);const u=S.units.at(-1);u.hp=Math.max(1,u.max*o.hp);u.off={x:0,y:0};u.perchT=b;u.prize=tg;u.face=tg;o.out=u;
 castRite('hawkCry',b.side,b.x,b.y,b.r+8);
}
// 목표까지의 거리에 비례해 빨라짐. 매는 적 설치물을 모두 넘어감 (game.js의 fliesOver)
const swoopK=(u,goal)=>1+dist(u,goal)/hawkOf().swoop;
function swoop(u,goal,dt){walk(u,goal,dt*swoopK(u,goal))}
// 전장의 매: 대상에게 날아가 공격하고, 대상이 없어지면 홰로 돌아와 앉음
function hawkStep(u,dt){
 const b=u.perchT,o=b?.perch;
 if(!b||b.hp<=0||o?.out!==u||!S.p[u.side].towers.includes(b)){u.went=true;return} // 돌아갈 홰가 없어지면 떠남
 const tg=u.prize=hawkPrey(b,u.prize)?u.prize:null;
 if(tg){
  const d=gapTo(u,tg),reach=UNITS.hawk.range;if(tg.lane!=null&&dist(u,tg)<hawkOf().near)u.lane=tg.lane; // 천둥포를 따라 먼 길로 날아간 매는 그 길의 적에게 맞음
  u.fighting=d<=reach;if(!u.fighting){swoop(u,tg,dt);return}
  u.at=u.face=tg;if(u.cd<=0)u.guilt>=BUILDINGS.censer.smoke.max?pardon(u,tg):attack(u,tg,[tg],reach);trail(u,tg,reach,dt);return}
 const d=dist(u,b);if(d<b.r+40)u.lane=b.lane;
 if(d>6){swoop(u,b,dt);return}
 o.hp=Math.max(0,Math.min(1,u.hp/u.max));o.out=null;u.went=true;
}
// 쓰러진 매는 다음 턴 시작에 되살아남. 쓰러진 유닛이 사라지기 전에 부름
function hawkFall(){for(const u of S.units)if(u.hp<=0&&isHawk(u)&&u.perchT?.perch?.out===u){const o=u.perchT.perch;o.out=null;o.down=true}}
// 정보 창의 글: [상태, 좋은지]
const perchState=o=>o.out?['매가 날고 있음','good']:o.down?['다음 턴에 매가 돌아옴','bad']:o.hp<1?['매가 쉬는 중 · 체력 '+Math.max(1,Math.round(o.hp*100))+'%','good']:['매가 준비됨','good'];
