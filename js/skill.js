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
const FX_TIME={aura:1.2,heal:1.1,self:1,raise:1.3,swords:1,hell:1.1,quake:1,mirror:1,barrage:1.3,hook:.7,empower:1,seize:1.3,echo:1.2,breath:1,pour:.9,pierce:.8};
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
 mirror:makePhantom,barrage,hook,seize,echo,breath:openBreath,pierce // openBreath는 craft.js, pierce는 hunt.js
};
// 이단심문관: 상대가 이번 라운드에 쓴 주문 중 하나를 1회용으로 얻음. 다음 턴이 시작되면 사라짐(startTurn). 이미 가지고 있거나 얻을 주문이 없으면 에너지가 찬 채로 기다림
// 성국이 쓸 수 없는 주문은 제외: 골렘 창조(소모할 골렘이 없음), 금지된 맹세를 완료한 뒤의 축복
function seize(u){
 const P=S.p[u.side],list=P.loan?[]:S.p[1-u.side].used.filter(k=>k!='forge'&&!blessShut(u.side,k));if(!list.length)return false;
 P.loan=list[rand(list.length)];note(u,'이단 심문!','#ff9d6b');
 tell(u.side,`이단심문관이 '${SPELLS[P.loan].name}'의 1회용 주문을 얻었습니다. 다음 턴이 시작되면 사라집니다.`);return castFx(u,'seize');
}
// 대마법사: 우리 진영이 마지막으로 쓴 주문을 1회용으로 만듦. 마나는 들지 않지만 과부하는 늘어남(cast). 이미 1회용이 있거나 쓴 주문이 없으면 에너지가 찬 채로 기다림
function echo(u){
 const P=S.p[u.side],k=P.recent;if(P.loan||!k||blessShut(u.side,k))return false;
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
// 거울 환술사: 가장 가까운 아군의 환영. 공격하지 않고, 시간이 지나면 사라짐. 명왕신은 고르지 않음
function makePhantom(u,m){
 if(!engaged(u,m.r))return false;
 const t=S.units.filter(o=>o!==u&&o.side==u.side&&o.hp>0&&!o.phantom&&!UNITS[o.kind].star&&dist(o,u)<=m.r).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(!t)return false;
 sortie(u.side,t.kind,t.lane,t.x+rand(21)-10,t.y+rand(21)-10,t.items); // 빗자루를 탄 아군의 환영도 날아다님
 const p=S.units.at(-1);Object.assign(p,{hp:m.hp,max:m.hp,phantom:true,life:m.time,veil:0});
 return castFx(u,'mirror',{tx:p.x,ty:p.y});
}
// 대제독의 함포: 주변에서 적 유닛과 건물이 가장 많이 모인 곳을 포격. 주문처럼 저항 굴림을 함
function barrage(a,{sight,r,dmg}){
 const e=1-a.side,foes=[...S.units.filter(u=>u.side==e),...S.p[e].towers.filter(t=>t.lane!==null)].filter(f=>f.hp>0&&dist(a,f)<=sight);
 const open=foes.filter(f=>!(f.veil>0));if(!open.length)return false;
 const near=f=>foes.filter(o=>dist(o,f)<=r),c=open.reduce((m,f)=>near(f).length>near(m).length?f:m);
 near(c).forEach(f=>scorch(f,skillDmg(a,dmg),true));note(a,'함포!','#ffe08a');return castFx(a,'barrage',{x:c.x,y:c.y,tx:a.x,ty:a.y,r}); // 여기서는 tx, ty가 대제독의 자리
}
// 갈고리 선원: 같은 길의 가장 가까운 원거리 적을 자기 앞으로 끌어옴. 아군 설치물 너머의 적은 끌어오지 않음(안쪽으로 들이지 않게)
function hook(u,{r},foes,towers){
 const s=u.side?-1:1,behind=f=>towers.some(w=>w.dir&&w.side==u.side&&w.lane==u.lane&&w.hp>0&&along(w,u)*s<0&&along(w,f)*s>0);
 const f=foes.filter(f=>f.hp>0&&UNITS[f.kind]&&UNITS[f.kind].range>50&&gapTo(u,f)<=r&&!behind(f)).sort((a,b)=>dist(u,a)-dist(u,b))[0];
 if(!f)return false;
 castFx(u,'hook',{tx:f.x,ty:f.y});note(u,'갈고리!','#ffe08a');
 const d=dist(u,f)||1,k=Math.min(d,u.r+f.r+6)/d;f.x=u.x+(f.x-u.x)*k;f.y=u.y+(f.y-u.y)*k;return true;
}
