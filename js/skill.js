// 유닛의 에너지와 스킬. 수치는 config.js의 ENERGY와 UNITS의 skill
// u.energy: 지금 에너지. 저절로 조금씩 차고(chargeEnergy), 공격할 때마다 더 참(gainEnergy). 가득 차면 모두 소모하며 스킬을 씀(useSkill)
// 학회가 주문에 쓰는 진영의 마나(S.p[side].mana)와는 별개
const energyOf=u=>u.energy||0;
// 정화에 걸린 동안(silence)에는 차지 않음
function addEnergy(u,n){if(UNITS[u.kind].skill&&!(u.silence>0))u.energy=Math.min(ENERGY.max,energyOf(u)+n*(1+gearOf(u,'energy')))}
const chargeEnergy=(u,dt)=>addEnergy(u,ENERGY.regen*(u.haste>0?SPELLS.haste.rate:1)*dt);
// 아군이 주문을 쓸 때마다 에너지를 얻는 유닛(비전 검사)
function attuneAll(side){for(const u of S.units){const n=UNITS[u.kind].attune;if(n&&u.side===side&&u.hp>0&&!stopped(u))addEnergy(u,n)}}
function gainEnergy(u){const s=UNITS[u.kind].skill;if(s)addEnergy(u,s.gain[0]+rand(s.gain[1]-s.gain[0]+1))}
// 환영은 에너지가 차는 것처럼 보이지만 스킬은 쓰지 않음. 정화에 걸린 동안에도 쓰지 못함
function useSkill(u,foes,towers){
 const s=UNITS[u.kind].skill;if(!s||u.phantom||u.hp<=0||u.silence>0||energyOf(u)<ENERGY.max-1e-6)return;
 const type=Object.keys(SKILLS).find(k=>s[k]);if(SKILLS[type](u,s[type],foes,towers)){u.energy=0;reveal(u)}
}
// 스킬 이펙트를 남김. 모양은 skillfx.js의 SKILL_FX, 숫자는 보이는 시간(초). o의 x, y는 이펙트의 중심(없으면 유닛의 자리), tx, ty는 이어지는 곳
const FX_TIME={aura:1.2,heal:1.1,self:1,raise:1.3,swords:1,hell:1.1,quake:1,mirror:1,empower:1,seize:1.3,echo:1.2,breath:1,pour:.9,pierce:.8,inferno:1.5};
function castFx(u,skill,o){S.fx.push({id:newId(),skill,side:u.side,x:u.x,y:u.y,life:FX_TIME[skill],full:FX_TIME[skill],...o});return true}
// 자신이나 r 안의 아군이 싸우고 있는지. 전진하는 동안 스킬을 헛되이 쓰지 않게 함
const engaged=(u,r)=>u.fighting||S.units.some(o=>o.side==u.side&&o.hp>0&&o.fighting&&dist(o,u)<=r);
// 스킬의 종류마다 효과. 쓸 대상이 없으면 false를 돌려주고, 에너지가 가득 찬 채로 기다림
const SKILLS={
 aura(u,s){if(!engaged(u,s.r))return false;u.aura=s.time;note(u,'지휘!','#ffe08a');return castFx(u,'aura',{r:s.r})},
 heal(u,s){return mendOne(u,S.units.filter(o=>o!==u&&o.side==u.side&&o.hp>0&&dist(o,u)<=s.r),s.hp)},
 self(u,s){return mendOne(u,[u],s.hp)},
 raise(u,s){
  const q=S.graves.filter(q=>dist(q,u)<=s.r).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(!q)return false;
  raiseGraves(u.side,[q]);return castFx(u,'raise',{tx:q.x,ty:q.y});
 },
 swords:(u,s)=>{if(!dropSwords(u,s))return false;const d=ahead(u);return castFx(u,'swords',{n:s.n,tx:u.x+d.x*s.len,ty:u.y+d.y*s.len})}, // faith.js
 hell:(u,s)=>openHell(u,s)&&castFx(u,'hell',{x:S.hells.at(-1).x,y:S.hells.at(-1).y,r:s.r}),
 quake:(u,s)=>openQuake(u,s)&&castFx(u,'quake',{r:s.r}), // golem.js
 // 비전 검사: 싸우지 않을 때도 바로 씀. 방어막과 치명타 확률(u.edge) 모두 사라지지 않고 쌓이므로 헛되지 않음
 empower(u,s){u.shield=(u.shield||0)+s.shield;u.edge=(u.edge||0)+s.crit;return castFx(u,'empower')},
 // 마나 화수분: 진영의 마나를 채움. 마나가 이미 가득하면 에너지가 찬 채로 기다림. 싸우지 않을 때도 바로 씀
 pour(u,s){const[lo,hi]=s.mana,got=gainPool(u.side,lo+rand(hi-lo+1));if(!got)return false;questWell(u.side,got);note(u,'마나 +'+got,'#8fc8ff');return castFx(u,'pour')},
 mirror:makePhantom,seize,echo,breath:openBreath,pierce,inferno:(u,s,foes,towers)=>inferno(u,s,towers) // openBreath는 craft.js, pierce는 hunt.js
};
// 이단심문관: 상대가 이번 라운드에 쓴 주문 중 하나를 1회용으로 얻음. 다음 턴이 시작되면 사라짐(startTurn). 이미 가지고 있거나 얻을 주문이 없으면 에너지가 찬 채로 기다림
// 성국이 쓸 수 없는 주문은 제외: 골렘 창조(소모할 골렘이 없음), 절대선이나 금기의 맹세를 완료해 막힌 주문
function seize(u){
 const P=S.p[u.side],list=P.loan?[]:S.p[1-u.side].used.filter(k=>k!='forge'&&!spellShut(u.side,k));if(!list.length)return false;
 P.loan=list[rand(list.length)];note(u,'이단 심문!','#ff9d6b');
 tell(u.side,`이단심문관이 '${SPELLS[P.loan].name}'의 1회용 주문을 얻었습니다. 다음 턴이 시작되면 사라집니다.`);return castFx(u,'seize');
}
// 대마법사: 우리 진영이 마지막으로 쓴 주문을 1회용으로 만듦. 마나는 들지 않지만 과부하는 늘어남(cast). 이미 1회용이 있거나 쓴 주문이 없으면 에너지가 찬 채로 기다림
function echo(u){
 const P=S.p[u.side],k=P.recent;if(P.loan||!k||spellShut(u.side,k))return false;
 P.loan=k;note(u,'주문 메아리!','#ffe08a');
 tell(u.side,`대마법사가 '${nameOf(k,u.side)}'의 1회용 주문을 만들었습니다. 다음 턴이 시작되면 사라집니다.`);return castFx(u,'echo');
}
// list에서 체력 비율이 가장 낮은 유닛을 회복
function mendOne(u,list,hp){
 list=list.filter(o=>o.hp<o.max);if(!list.length)return false;
 const t=list.reduce((a,b)=>b.hp/b.max<a.hp/a.max?b:a),n=healUnit(t,hp*dice());
 note(t,'+'+Math.ceil(n),'#8df09a');return t===u?castFx(u,'self'):castFx(u,'heal',{tx:t.x,ty:t.y});
}
// 유닛이 아군 지휘관의 오라 안에 있는지 (오라가 겹쳐도 효과는 한 번)
const inAura=u=>S.units.some(c=>c.aura>0&&c.side==u.side&&c.hp>0&&dist(c,u)<=UNITS[c.kind].skill.aura.r);
// 허상 부대: 누른 곳의 길(없거나 닫혀 있으면 null), 나오는 곳(본부 앞), 환영을 보냄. 그 길에 배치한 유닛의 모습을 따르고, 없으면 다른 길의 유닛, 그것도 없으면 찰흙 골렘과 견습 법사
function decoyLane(x,y){const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];return n.d<=SPELLS.decoy.r*laneK(n.l)?n.l:null}
const decoySpot=(side,l,s=110)=>point(l,side?len(l)-s:s);
function sendDecoys(side,l){
 const{hp,time}=SPELLS.decoy,count=arcane(side)?ARCANA.decoy:SPELLS.decoy.count,plain=u=>{const s=UNITS[u.kind];return u.lane!==null&&!s.star&&!s.sole&&!s.blast&&!s.pack&&!s.levy},all=S.p[side].roster.filter(plain),here=all.filter(u=>u.lane===l),from=(here.length?here:all).map(u=>u.kind);
 const kinds=[...Array(count)].map((_,i)=>from.length?from[rand(from.length)]:i%2?'adept':'golem').sort((a,b)=>UNITS[a].range-UNITS[b].range); // 근접이 앞
 kinds.forEach((kind,i)=>{const p=decoySpot(side,l,150-Math.floor(i/2)*30);sortie(side,kind,l,p.x+rand(31)-15,p.y+rand(31)-15);Object.assign(S.units.at(-1),{hp,max:hp,phantom:true,life:time,veil:0})});
}
// 유닛 t의 환영을 바로 옆에 만듦. m: 환영의 체력(hp)과 남는 시간(time)
function phantomOf(t,m){
 sortie(t.side,t.kind,t.lane,t.x+rand(21)-10,t.y+rand(21)-10,t.items); // 빗자루를 탄 아군의 환영도 날아다님
 return Object.assign(S.units.at(-1),{hp:m.hp,max:m.hp,phantom:true,life:m.time,veil:0});
}
// 학회의 '비전 연마': 차원문, 공간 이동, 시간 가속, 투명화의 영향을 받은 유닛마다 거울 환술사의 것과 같은 환영을 하나 만듦. 환영과 명왕신은 제외
function mirage(u){
 if(!arcane(u.side)||u.phantom||u.hp<=0||UNITS[u.kind].star)return;
 const p=phantomOf(u,UNITS.mirror.skill.mirror);S.fx.push({side:u.side,x:p.x,y:p.y,r:p.r+14,life:.6,line:'#d9c8ff',fill:'#b48cff66'});
}
// 거울 환술사: 가까운 아군부터 환영을 만듦. '비전 연마'를 완료하면 쓸 때마다 ARCANA.twin의 확률로 1기 대신 2기를 만들고, 아군이 모자라면 같은 아군의 환영을 더 만듦. 공격하지 않고, 시간이 지나면 사라짐. 명왕신은 고르지 않음
function makePhantom(u,m){
 if(!engaged(u,m.r))return false;
 const list=S.units.filter(o=>o!==u&&o.side==u.side&&o.hp>0&&!o.phantom&&!UNITS[o.kind].star&&dist(o,u)<=m.r).sort((a,b)=>dist(a,u)-dist(b,u));if(!list.length)return false;
 for(let i=0,n=arcane(u.side)&&Math.random()<ARCANA.twin?2:1;i<n;i++){const p=phantomOf(list[i%list.length],m);castFx(u,'mirror',{tx:p.x,ty:p.y})}
 return true;
}
