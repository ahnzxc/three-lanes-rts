// 설명 글. config.js 다음에 불러옴 (수치는 PACE까지 적용된 실제 값을 읽어 옴)
// GUIDE[종류]: 첫 줄은 마우스를 올렸을 때 보이는 짧은 설명(한 문장, 30자 안팎, 수치 없이), 나머지 줄은 '자세히' 창에만 보이는 설명
// 체력, 공격력, 범위, 마나, 횟수 같은 기본 수치는 info.js의 statsOf가 따로 붙이므로 여기에 적지 않아도 됨. 그 밖의 수치는 숫자로 적지 말고 config.js에서 읽어 올 것
// '스킬: '로 시작하면 강조됨. '이름+'은 '냉기 통달'로 숙련된 주문의 설명
const QUEST_GUIDE={},GUIDE=(()=>{
 const U=UNITS,B=BUILDINGS,P=SPELLS,T=TACTICS,M=MIRACLES,I=ITEMS,C=TROVE.cards;
 const sec=n=>Math.round(n*10)/10+'초',pct=n=>Math.round(n*100)+'%',times=s=>Math.round(s.time/s.every)+'번';
 const burn=`화상: ${sec(BURN.time)} 동안 계속 피해를 받고, 회복량이 ${pct(1-BURN.heal)} 줄어듦`,chill=`빙결: ${sec(CHILL.time)} 동안 이동 속도 ${pct(1-CHILL.move)}, 공격 속도 ${pct(1-CHILL.slow)} 감소`;
 const air='근접 유닛에게 공격받지 않고, 낮은 설치물을 넘어감',alone='살아 있는 동안에는 다시 출격하지 않음',ground='공중 유닛은 공격하지 못함',once='여러 채여도 효과는 겹치지 않음';
 const curse=`본부의 체력이 ${P.raise.toll}보다 많아야 쓸 수 있음`,golem=`원거리 유닛의 공격이 빗나갈 확률 +${pct(U.golem.dodge)}`,own='전장에 남은 영역은 무효화로 사라질 수 있음';
 const S=U.hero.stack,au=U.commander.skill.aura,br=U.mastersmith.skill.breath,q=U.giantgolem.skill.quake,am=U.archmage,hl=U.fallen.skill.hell;
 const Q=(id,...more)=>QUEST_GUIDE[id]=more;
 // ---- 퀘스트: '자세히'에만 보이는 글. 짧은 목표와 보상은 config.js의 QUESTS
 Q('squires','대기 칸에 있는 종자도 셈','누가 처치했든, 살아 있는 종자 바로 근처에서 쓰러진 적이면 셈');
 Q('order','윗길과 가운데 거점이 모두 필요','하나라도 빼앗기면 처음부터 다시 셈');
 Q('hillking','턴이 시작되는 순간에만 확인하므로, 도중에 빼앗겼다가 되찾아도 됨','가운데 거점을 차지한 동안 턴마다 그곳에서 보병 1기가 출격',`차지한 거점(윗길 포함) 주변에서 1티어 아군 유닛의 공격 속도 +${pct(QUESTS.hillking.rally.haste)}`);
 Q('recon','설치물은 세지 않음','표시는 라운드가 끝나면 사라지고, 다음 라운드에 다시 찾으면 또 셈',`완료하면 표시된 건물이 우리에게 받는 모든 피해 +${pct(QUESTS.recon.mark)}. 주문도 포함`);
 Q('skywatch','시야에서 적 공중 유닛(빗자루·그물로 추락한 상태 포함)을 발견하면 시작됨','아군 유닛과 공격 건물이 처치한 적 공중 유닛(환영 제외)을 셈',`완료하면 아군 유닛이 적 공중 유닛(포획 그물로 추락한 유닛 포함)을 공격할 때 공격 속도 +${pct(QUESTS.skywatch.haste)}`, `포획 그물의 라운드당 사용 횟수 +${QUESTS.skywatch.netBonus}회`);
 Q('harmbird','대공 경계 완료 후 자동으로 이어짐','포획 그물로 추락한 상태인 적 공중 유닛(빗자루 포함)에게 유닛·건물·본부·주문이 준 피해를 모두 셈',`완료하면 추락한 공중 유닛 공격 시 공격 속도 +${pct(QUESTS.harmbird.haste)}, 적 공중 유닛(추락 포함) 공격 시 적 최대 체력의 ${pct(QUESTS.harmbird.maxHp)}만큼 추가 피해`);
 Q('spellbreak','적 주문·유닛 스킬로 아군 유닛이 방해 효과나 화상에 걸리면 자동 시작(일반 기본 공격 제외)',`그 순간부터 ${QUESTS.spellbreak.window}초 안에 진영 내 모든 아군 유닛이 적 유닛에게 가한 누적 피해 합계를 셈`,`완료하면 왕국 버프 주문(전력 질주·돌격 진형·휠윈드·방패 들기) 지속 중 받는 주문·스킬 피해 ${pct(QUESTS.spellbreak.guard)} 감소`);
 Q('lonely','이어지지 않아도 되고, 길이 바뀌어도 됨. 한 턴에 1번만 셈',`일당백: 주변에 다른 아군이 없는 동안 받는 피해 ${pct(1-SOLO.guard)} 감소, 생명력 흡수 ${pct(SOLO.drain)}`,'이번 게임 동안, 한 길로 혼자 출격한 유닛마다 발동');
 Q('herocall','시골 용사의 근처에서 적이 쓰러질 때마다 스택이 쌓임','시작하기 전에 쌓은 스택도 셈',`깨어난 용사: 가까운 적 ${S.targets}명을 동시에 공격`);
 Q('holysword','순서는 상관없고, 드래곤은 누가 처치해도 됨','상자는 어느 아군이 가져와도 됨',`궁극의 용사: 공격할 때 충격파를 쏘고, 방해 효과의 시간이 ${pct(1-S.tough)} 줄어듦`);
 Q('fortify','건물과 설치물을 모두 셈','4개보다 적은 턴이 있어도 센 수는 남음');
 Q('cityplan','최대 체력이 아니라 지금 체력으로 셈','공병대 기지가 매 턴 본부의 체력을 늘려 줌');
 Q('craftsoul','장인 아이템을 완성하거나 구조물과 본부가 피해를 받으면 셈','둘 중 하나만 채우면 완료');
 Q('bulwark',`우리 건물이나 설치물에서 ${QUESTS.bulwark.goals[0].r} 안에서 쓰러진 적 유닛을 셈. 누가 처치했든 됨`,'본부의 체력은 최대 체력이 아니라 지금 체력으로 셈',`재건: 매 턴 시작에, 이번 라운드에 부서진 구조물 중 가장 비싼 하나가 체력 ${pct(QUESTS.bulwark.rebuild)}로 원래 자리에 되살아남`,'그 자리에 다른 구조물을 놓았으면 그다음으로 비싼 것이 되살아남');
 Q('pilgrimway','순례자 한 명이 한 번만 셈. 이미 우리 거점이어도 됨','한 턴의 인원이 차서 보상을 받지 못한 순례자도 셈');
 Q('ritual','제단이 매 턴 가장 가까운 아군을 바침. 여러 채면 각각 1명씩','대천사나 타천사 중 1명을 무작위로 바로 받음. 1라운드에도 배치할 수 있음','완료하면 제단은 더 바치지 않음');
 Q('golemry','퀘스트를 시작한 뒤에 쓰러진 것만 셈. 환영은 제외','찰흙, 룬, 꼬마, 거대 골렘의 공격이 모두 빙결을 걺');
 Q('philstone','찰흙, 룬, 꼬마, 거대 골렘을 모두 셈');
 Q('manaflow','실제로 얻은 마나만 셈. 최대치를 넘어 사라진 것은 제외',`턴이 시작될 때 마나가 ${MANA_FLOW.below} 이하이면 ${MANA_FLOW.mana}을 더 얻음`);
 Q('condense','한 번에 가지고 있는 마나로 셈',`쓸 수 있는 주문이 ${SPELL_MAX}종류에서 ${CONDENSE.spells}종류로 늘어남`);
 Q('nokill',`비전투 주문: ${PEACE.calm.map(k=>P[k].name).join(', ')}`,`직접 피해 주문(${PEACE.harm.map(k=>P[k].name).join(', ')})을 쓰면 0회부터 다시 셈. 그 밖의 불이익은 없음`,'1회용 주문도 똑같이 셈. 교역소의 주문은 어느 쪽도 아님',`'${P.modgate.name}'을 쓰지 않은 채 직접 피해 주문을 쓰면 그 주문은 사라짐`);
 Q('nonlethal',`진행하는 동안 비전투 주문의 마나 -${pct(PEACE.cut)}. 완료하면 -${pct(PEACE.cutDone)}`,`비전투 주문은 같은 속성을 이어 써도 마나가 +${pct(PEACE.ease.rate)}씩, 최대 +${pct(PEACE.ease.max)}까지만 늘어남`,`완료하면 쓸 수 있는 주문이 ${PEACE.spells}종류로 늘고, 아군 유닛이 적 건물과 설치물에 주는 피해 +${Math.round((PEACE.raze-1)*100)}%`,`완료한 뒤에도 직접 피해 주문(1회용 포함)을 쓰거나 그만두면 영구 실패: 효과가 모두 사라지고 ${PEACE.fine.time}초 동안 과부하가 ${PEACE.fine.heat}단계 높아짐. 가진 마나는 줄지 않음`,`마나 최대치 ${PEACE.mana}는 실패해도 돌아오지 않음`);
 Q('stars','행성 6종(수성, 금성, 화성, 목성, 토성, 달) 중 서로 다른 3종 이상을 완성해 둔 채로 턴이 시작되면 완료',`소행성 고리: 모든 행성 건물(달, 천왕성, 해왕성 포함) 둘레를 소행성 ${ASTEROID.n}개가 반지름 ${ASTEROID.r}로 돌며 닿는 적에게 피해 ${ASTEROID.dmg}`,`사랑의 금성의 공격력이 ${B.icespire.atk} → ${B.icespire.star.atk}, 체력이 ${B.icespire.hp} → ${B.icespire.hp+B.icespire.star.hp}으로 오르고 겹침 피해 감소가 해제됨`);
 Q('align','필요한 행성: 수성, 금성, 화성, 목성, 토성 (달은 제외)','이어지지 않은 턴이어도 됨');
 Q('cosmos','필요한 행성: 수성, 금성, 화성, 목성, 토성, 천왕성, 해왕성','모두 완성해 둔 채로 턴이 한 번 시작되면 완료');
 Q('pension','모든 연금술 공방에 쌓인 중첩의 합으로 셈. 꺼내거나 공방이 부서져도 센 수는 남음',`완료하는 순간과 매 턴 시작에 모든 공방이 중첩 1당 ${B.workshop.vault.shield}의 보호막(최대 ${B.workshop.vault.shieldMax})을 얻음`,'목성의 보호막과는 겹치지 않고 큰 쪽만 적용되며, 골드를 꺼내면 보호막도 사라짐');
 Q('alchgold','연금 보장을 진행하는 동안 꺼낸 골드도 함께 셈',`모든 연금술 공방에서 꺼낼 때 받는 골드가 중첩² × ${B.workshop.vault.rate}에서 중첩² × ${B.workshop.vault.gold}로 2배 증가`);
 Q('critmax','유닛, 건물, 본부의 치명타를 모두 셈');
 const study='화염 숙련, 냉기 통달, 비전 연마는 한 번에 하나만 진행할 수 있음',free=id=>`이번 게임에서 처음 고른 연구이면 '${P[QUESTS[id].spell].name}' 주문을 무료로 받음. 팔아도 0골드`;
 Q('frostmaster','순서는 상관없고, 눈보라는 시작한 뒤에 쓴 것만 셈','이미 빙결에 걸린 적은 늘어난 시간만 셈',`냉기 주문의 마나 -${pct(1-FROST.mana)}`,`적 유닛을 빙결시킬 때마다 ${pct(FROST.rate)} 확률로 기절`,'눈보라와 순간 결빙이 2티어의 숙련된 주문으로 바뀜',free('frostmaster'),study);
 Q('firemaster','건물과 설치물에 준 피해는 2배로 셈',`화상이 끝날 때마다 폭발해 주변의 적에게 피해 ${EMBER.dmg}`,'화상에 걸린 채로 쓰러져도 폭발함',free('firemaster'),study);
 Q('arcanemaster','과부하로 더 든 마나도 셈. 마나가 들지 않은 주문은 제외','차원문, 공간 이동, 시간 가속, 투명화를 받은 유닛마다 그 자리에 환영 생성 (이동했으면 도착한 곳)',`허상 부대의 환영 ${P.decoy.count}기 → ${ARCANA.decoy}기`,`거울 환술사가 ${pct(ARCANA.twin)} 확률로 환영 2기 생성`,`적에게 파괴된 환영이 폭발해 반경 ${ARCANA.burst.r} 안의 적 유닛에게 피해 ${ARCANA.burst.dmg} (수명이 다해 사라진 환영은 제외)`,'비전 주문의 피해를 입은 적 유닛은 에너지를 모두 잃음',free('arcanemaster'),study);
 const again='완료할 때마다 보상이 쌓이고 처음부터 다시 진행됨';
 Q('devotion','실제로 회복한 양만 셈','이미 출격한 유닛의 체력도 함께 늘어남',again);
 Q('justice','건물, 본부, 주문으로 처치한 것도 셈',again);
 Q('mercy','기절, 수면, 속박 등으로 움직이지 못하게 하면 셈. 유닛마다 한 번만','느려지기만 하는 빙결은 목표에 세지 않음','완료할 때마다 기절, 수면, 속박, 빙결, 노쇠, 침묵, 에너지 봉인, 역병, 공포 등 모든 방해 효과 시간이 15%씩 늘어남',again);
 Q('temperance','턴 골드를 받기 전에 가지고 있던 골드를 매 턴 시작마다 더함','완료할 때마다 유닛 가격이 거듭 7%씩 줄어듦',again);
 Q('offering','설치물(결계)은 건물로 세지 않음',`완료할 때마다 모든 건물(설치물 제외)의 체력이 ${pct(BOON.towerHp)} 늘어나고, 기도실마다 매 턴 얻는 신앙심이 ${BOON.faith} 늘어남`,'이미 지어 둔 건물의 체력도 함께 늘어남','모자란 턴이 있어도 센 수는 남음',again);
 Q('mission','차지한 거점마다 1번씩 셈. 두 곳이면 한 턴에 2번','거점을 빼앗겨도 센 수는 남음',again);
 Q('absolute',`고른 동안 '${P.judgment.name}' 주문을 살 수 있음. 실패하거나 그만두면 쓸 수 없음`,'아무 기적이나 1회 사용하면 완료','진행하는 동안 저주 주문을 쓰면 바로 실패하고, 다시 고를 수 없음','완료하면 저주 주문을 영구히 사거나 쓸 수 없음','한 번만 완료할 수 있음');
 Q('forbidden','목표 둘 중 하나만 달성하면 완료. 사령술사·되살리기·무덤 기사 등으로 무덤을 소모하면 셈. 설치물은 건물로 세지 않음',`고르면 신앙심과 기적이 사라지고 전용 자원 '죄악'(최대 ${BEAST_COST})이 활성화됨. 유닛 사망으로는 신앙심·죄악을 얻지 않으며, 기도실·순례자·희생 등 신앙심을 주는 효과는 대신 죄악을 줌`,'추가 죄악 누적: 저주 시전 본부 소모·영혼 수확(적 사망) 본부 회복 100%, 아군 생명력 흡수 실제 회복량·희생/공양 제단 아군 체력 50%',`죄악이 ${BEAST_COST}에 도달하면 금기 능력 '${M.beast.name}'으로 종말의 짐승 소환 가능`,'진행하는 동안 축복 주문을 쓰면 바로 실패하고 신앙심과 기적이 돌아오며, 무작위 맹세 3개가 대신 나타남','완료하면 축복 주문을 더는 사거나 쓸 수 없음',again);
 const far=n=>`외곽(본부에서 ${OUTSKIRT.r}보다 먼 곳)에 놓으면 ${n}. 본부의 공격이 닿지 않아 스스로 지켜야 함`,more=n=>Math.round(n*OUTSKIRT.k);
 return{
 // 왕국
 inf:['기본 병사'],
 scout:['시야가 넓어 적 건물을 찾아냄',`시야 ${U.scout.sight}. 다른 유닛은 ${VISION.unit}`,'찾아낸 적 건물은 라운드가 끝날 때까지 지도에 표시됨. 설치물은 제외','전투력은 거의 없음'],
 squire:['기사 학교에 들어가면 기사가 됨',`같은 길의 ${B.school.drill.r} 안에 기사 학교가 있으면 들어가, 다음 턴에 기사로 출격`,'사거리 안에 적이 있으면 먼저 싸움'],
 heavyinf:['적은 수로 싸우는 정예. 치명타에 강함',`스킬: 싸우는 적 1명을 방패로 밀쳐 ${sec(U.heavyinf.skill.bash.time)} 동안 기절시킴`,`치명타로 늘어난 피해를 ${pct(U.heavyinf.plate)} 줄여 받음`,'광역 공격에 잘 버티지만, 기절하거나 여럿에게 둘러싸이면 약함'],
 archer:['뒤에서 쏘는 기본 사수'],
 hero:['근처에서 적이 쓰러질 때마다 강해짐',`스택 1마다 체력 +${S.hp}, 공격력 +${S.atk}. 누가 처치했든 쌓임`,'스택은 죽거나 라운드가 바뀌어도 유지됨','칙령을 완료하면 깨어난 용사, 궁극의 용사로 진화'],
 sapper:['건설을 빠르게 하고 본부를 수리',`같은 길의 ${U.sapper.fix.r} 안에 짓는 중인 구조물이 있으면 우선 참여해 진행 속도 +${pct(U.sapper.fix.boost)} (건물당 1명)`, `짓는 중인 구조물이 없으면 다친 본부를 1초에 체력 ${U.sapper.fix.hp} 회복 (동시 최대 ${U.sapper.fix.maxBase}기)`,'고칠 것이 없으면 전진하고, 사거리 안에 적이 있으면 먼저 싸움'],
 knight:['스킬: 뭉친 적을 뚫고 돌진',`스킬: 앞의 적이 ${U.knight.skill.dash.least}명 이상이면 최대 ${U.knight.skill.dash.len}까지 돌진해, 지나간 적 유닛 모두에게 피해 ${U.knight.skill.dash.dmg}`,'적 설치물은 뚫지 못하고, 위치 사수로 멈춘 동안에는 쓰지 않음',`공격받을 때마다 피해 ${U.knight.armor} 감소. 주문과 스킬에는 적용되지 않음`],
 wagon:['근접 유닛을 태우고 적진까지 달림',`배치한 근접 유닛을 끌어다 놓으면 ${U.wagon.cargo.most}명까지 탐. 탄 유닛은 따로 출격하지 않고, 빈 마차는 출격하지 않음`,'배치 범위 밖에 놓은 위치 사수 깃발에 닿으면 자동으로 내림 (배치 범위 안의 위치 사수는 지나침)','달리는 마차를 누르면 바로 내림',`내린 병사는 ${U.wagon.cargo.raid} 안의 이득 창출 건물을 우선해 적 건물부터 공격하고, 마차는 다음 턴에 다시 출격`,`적 설치물에 막히거나, 적 본부에서 ${U.wagon.cargo.edge} 떨어진 곳에 닿으면 저절로 내림`,'마차가 부서져도 병사가 체력 손실이나 기절 없이 내림','공격하지 않고, 아랫길로는 갈 수 없음'],
 catapult:['건물과 본부에 큰 피해, 뭉친 적에게도 피해',`건물을 칠 때만 사거리 ${Math.round(U.catapult.siegeFar)} (유닛·설치물·본부·드래곤은 ${Math.round(U.catapult.range)})`,`맞은 적에게서 ${U.catapult.rubble.r} 안의 다른 지상 유닛에게도 같은 피해 ${U.catapult.atk*U.catapult.rubble.rate}`,`건물과 본부에 ${U.catapult.siege}배 피해. 설치물에는 적용되지 않음`],
 siegetower:['멀리서 구조물만 부수는 거대한 탑',`건물, 설치물, 본부만 공격하고 적 유닛은 무시함`,`공격하면 ${sec(U.siegetower.volley.fall)} 뒤, 겨눈 것을 가운데로 길을 따라 포탄 ${U.siegetower.volley.n}개가 한 줄로 떨어짐. 포탄마다 반지름 ${U.siegetower.volley.r}에 피해 ${U.siegetower.atk}`,`스킬: 과열 포격. 주변 ${U.siegetower.skill.overheat.seek} 안에 보이는 적 건물 모두에 포탄이 수직으로 떨어져 피해 ${Math.round(U.siegetower.atk*U.siegetower.skill.overheat.rate)}`,'보이는 적 건물이 없으면 에너지가 가득 찬 채로 기다림. 설치물과 본부는 과열 포격에 맞지 않음',`본부가 이번 게임에서 얻은 체력의 ${pct(U.siegetower.grown)}만큼 체력이 늘어남`,'얻은 체력은 공병대 기지로 늘어난 것과 회복한 것을 모두 셈'],
 commander:['스킬: 주변 아군을 잠시 강하게 만듦',`스킬: ${sec(au.time)} 동안 주변 ${au.r} 안의 아군이 공격 속도 +${pct(au.haste)}, 공격으로 받는 피해 ${pct(1-au.guard)} 감소`,'여러 명이어도 효과는 겹치지 않음'],
 king:['보병을 이끌고 출격','턴이 지날 때마다 함께 나오는 보병이 1명씩 늘어남'],
 marshal:['맞을수록 강해지고, 적을 처치하면 회복',`공격받을 때마다 공격력 +${U.marshal.rage}. 쓰러지면 처음부터`,`적 유닛을 처치하면 체력을 모두 회복하고, 주변 기사의 체력을 ${U.marshal.rally.hp} 회복`,alone],
 artisan:['모든 아군 구조물과 본부를 수리',`같은 길의 ${U.artisan.tend.r} 안에서 다친 건물과 설치물을 찾아가 1초에 체력 ${U.artisan.tend.hp} 회복`,`수리 중인 공격 건물은 공격 속도 +${pct(U.artisan.tend.haste)} (건물당 1명)`,'구조물이 멀쩡하면 본부를 고치고, 둘 다 멀쩡하면 전진','근처에 장인 배치가 켜진 빈 대장간이 있으면 대기나 위치 사수 중에도 들어가 일함'],
 mastersmith:['스킬: 앞쪽으로 불을 뿜음',`스킬: ${sec(br.time)} 동안 앞쪽의 적 유닛과 구조물에게 피해 ${br.dmg}씩 ${times(br)}`,'불을 다 뿜으면 장인 아이템 하나를 만듦','본부와 드래곤은 맞지 않음'],
 royal:['치명타 확률이 높은 보병','총동원령으로만 받음. 출격한 턴에는 본부가 공격하지 못함'],
 tower:['적을 한 명씩 빠르게 공격'],
 bombard:['사거리 무제한으로 맵 전역을 포격',`에너지가 가득 차면(${sec(B.bombard.bomb.every)}) 범위 ${B.bombard.bomb.splash}에 피해 ${B.bombard.bomb.dmg} 폭발 포탄 발사`,'척후병이 찾은 적 건물(고가 우선) → 시야 안의 적 건물/설치물 → 락온된 적 본부 → 적 유닛 밀집 지점 순으로 조준',`적 본부가 ${sec(B.bombard.bomb.lock.on)} 동안 끊기지 않고 보이면 락온되고, ${sec(B.bombard.bomb.lock.off)} 동안 보이지 않으면 풀림. 본부에는 피해의 ${pct(B.bombard.bomb.lock.rate)}만 줌`,'진영당 1채만 건설 가능','명중 굴림이 적용되며, 표시가 남은 건물이 이미 사라졌으면 떨어진 뒤 표시가 지워짐'],
 cannon:['멀리서 여럿에게 피해',`맞은 적에게서 ${B.cannon.splash.r} 안의 다른 적에게도 같은 피해`,'사거리가 가장 김',ground],
 furnace:['적의 발밑에 용암 웅덩이를 만듦',`용암 덩이가 떨어지면 피해 ${B.furnace.pool.hit}, 웅덩이는 ${sec(B.furnace.pool.time)} 동안 ${sec(B.furnace.pool.every)}마다 피해 ${B.furnace.atk}과 화상`,burn,ground],
 supply:['매 턴 골드를 얻음',`매 턴 시작에 ${B.supply.income}골드`,far(more(B.supply.income)+'골드')],
 royalbank:['보유한 골드에 이자를 지급',`매 턴 시작 시 현재 보유 골드의 ${pct(B.royalbank.interest)}를 이자로 받음 (상한 없음)`,far(`이자율 ${pct(B.royalbank.interest*OUTSKIRT.k)}`),'진영당 1채만 건설 가능'],
 customs:['본부로 금화 수레를 보내 거리에 비례해 골드 획득',`매 턴 시작 시 상단 수레(체력 ${B.customs.customs.hp})가 본부로 출발`, `도착 시 직선 거리 100당 ${B.customs.customs.per}골드 (외곽 효과와 별개)`, `도중에 파괴되면 상대가 보상의 ${pct(B.customs.customs.loot)}를 약탈`, '진영당 1채만 건설 가능'],
 cart:['세관에서 본부로 가는 금화 수레','공격하지 않으며 본부에 도착하면 골드를 주고 사라짐','상대가 파괴하면 보상의 일부를 약탈당함'],
 requisition:['아군 전선까지 다녀온 거리에 비례해 골드를 획득',`매 턴 시작 시 징발 수레(체력 ${B.requisition.requisition.hp})가 같은 길의 가장 먼 아군 전선까지 이동 후 본부로 귀환`,'아군 전선이 거점 너머에 있어도 거점까지만 이동하며, 점령 거점이 없어도 작동',`귀환 시 다녀온 가장 먼 지점과 본부의 직선 거리 100당 ${B.requisition.requisition.per}골드 (외곽 효과와 별개)`, `도중에 파괴되면 상대가 현재까지 쌓인 보상의 ${pct(B.requisition.requisition.loot)}를 약탈`, '진영당 1채만 건설 가능'],
 tribute:['징발 기지에서 전선(최대 거점)까지 다녀오는 수레','공격하지 않으며 본부로 귀환하면 다녀온 최대 거리에 비례해 골드를 줌','상대가 파괴하면 현재까지 쌓인 보상의 일부를 약탈당함'],
 commandpost:['같은 길 최전방 아군 무리에게 상황별 주문을 자동 시전',`에너지가 가득 차면(${sec(B.commandpost.command.every)}) 최전방 아군 무리 상황을 판단해 발동`,'아군이 소수이고 근접 전투 중: 휠윈드 2회 (1기면 연속 2회)','치열한 전투 중 불리하면 방패 들기, 유리하면 돌격 진형','비전투 중 위치 사수가 아니면 전력 질주, 위치 사수 중이면 뒤쪽 아군에게 전력 질주','모든 조건에 해당되지 않으면 무작위 주문 시전 · 길목당 1채 제한'],
 greatgate:['공중 유닛까지 막는 초대형 성문',`피해를 받을 때마다 ${B.greatgate.armor} 감소`,`${sec(B.greatgate.boil.every)}마다 주변 ${B.greatgate.boil.r} 안의 지상 적에게 끓는 기름(피해 ${B.greatgate.boil.dmg}, ${sec(B.greatgate.boil.slow)}간 이동속도 -${pct(1-B.greatgate.boil.rate)})`,'진영당 1채만 건설 가능'],
 leadtower:['두꺼운 납판으로 마력을 차폐하는 주문 방어 건물','같은 길에 최대 2채까지 배치 가능하며 에너지 바(0~100)를 공유(2채면 충전 속도 1.5배)',`적 마나 주문(소모 마나 × ${B.leadtower.lead.manaMul})·비마나 주문(+${B.leadtower.lead.spellFlat})·유닛 스킬(+${B.leadtower.lead.skillFlat})에 해당 길 아군이 피격될 때 시전 1회당 1번 충전`,'에너지 100 도달 시 다음 턴 해당 길 출격 유닛 전체에게 1체력 특수 차폐막 부여','1채: 마법(주문·스킬) 피해·CC 완전 면역, 물리·속성 기본 공격 1회 피격 시 해제','2채 공유: 속성 기본 공격까지 완전 면역(순수 물리 공격 1회 피격 시에만 해제)'],
 engineer:['매 턴 본부의 체력을 늘림',`매 턴 시작에 본부의 체력과 최대 체력 +${B.engineer.baseHp}`,far('본부 체력 +'+more(B.engineer.baseHp)),'기지가 부서져도 늘어난 체력은 유지되고, 여러 채면 겹침'],
 school:['종자를 기사로 키움',`같은 길의 ${B.school.drill.r} 안에 있는 종자를 받아, 다음 턴에 기사로 내보냄`,`최대 ${B.school.drill.cap}명까지 받음`],
 smithy:['턴이 끝날 때 확률이 쌓여 아이템 완성',`매 턴 종료 시 완성 확률이 +${B.smithy.work.solo}% (장인 투입 시 +${B.smithy.work.crew}%) 쌓이고, 성공하면 장인 아이템 완성 후 0%로 초기화`,far(`턴당 증가 +${B.smithy.work.solo*OUTSKIRT.k}% (장인 투입 시 +${B.smithy.work.crew*OUTSKIRT.k}%)`),'장인 없이도 천천히 돌아가고, 정보 창에서 장인 배치를 켜거나 끌 수 있음'],
 wall:['지상의 적을 막음','아군은 지나가고, 공중 유닛은 넘어감'],
 rampart:['공중 유닛까지 막는 튼튼한 벽',`피해를 받을 때마다 ${B.rampart.armor} 감소`],
 rush:['아군이 저지 불가 상태로 매우 빨라짐',`${sec(P.rush.time)} 동안 범위 안의 아군 이동 속도 ${P.rush.speed}배`,'효과 중 기절, 속박, 빙결 감속을 무시함'],
 charge:['아군의 공격력이 잠시 늘어남',`${sec(P.charge.time)} 동안 공격력이 근접 유닛은 +${P.charge.atk.near}, 원거리 유닛은 +${P.charge.atk.far}`,'공격력이 낮은 유닛이 많을수록 좋음. 겹치지 않음'],
 shield:['아군이 방어막을 얻음',`범위 안의 아군마다 방어막 ${P.shield.amount}. 시간 제한 없음`,'겹치지 않고 다시 채워짐'],
 whirl:['근접 유닛 1명이 돌며 주변을 벰',`모두 ${P.whirl.hits}번, 주변의 적 유닛 모두에게 공격력의 ${pct(P.whirl.rate)} 피해. 공격이 빠른 유닛일수록 빨리 돎`,`도는 동안 이동 속도 +${pct(P.whirl.speed-1)}, 치명타 확률 +${pct(P.whirl.crit)}, 공격받을 때 빗나갈 확률 +${pct(P.whirl.dodge)}`,'구조물에는 피해가 없고, 기절하거나 잠들면 끝남'],
 oil:['지상의 적을 느리게 하는 기름',`${sec(P.oil.time)} 동안 안에 있는 지상의 적이 ${pct(1-P.oil.slow)} 느려지고, 화염 피해를 ${pct(P.oil.burn-1)} 더 받음`,`움직이는 지상 적은 ${sec(P.oil.trip.every)}마다 ${pct(P.oil.trip.rate)} 확률로 넘어져 ${sec(P.oil.trip.stun)} 기절 (웅덩이당 1명 최대 1번)`],
 net:['적을 묶어 움직이지 못하게 함',`본부에서 날아가 적 1명과 ${P.net.blast} 안의 적을 모두 ${sec(P.net.time)} 묶음. 멀수록 늦게 도착`,'그물을 쏜 쪽 유닛은 직접 맞은 적 → 함께 묶인 가까운 적 순으로 우선 공격 (사거리 밖 '+P.net.chase+'까지 추격, 위치 사수·투석기는 사거리 안만)','묶인 적도 공격은 할 수 있음','공중 유닛은 땅에 떨어져 근접 유닛에게도 맞음'],
 // 성국
 templar:['큰 방패를 든 튼튼한 병사'],
 pilgrim:['거점을 지나면 골드와 신앙심을 얻음',`길목 거점을 통과하면 ${U.pilgrim.alms.gold}골드와 신앙심 ${U.pilgrim.alms.faith}`,`한 턴에 ${U.pilgrim.alms.most}명까지, 한 명이 한 번만. '${QUESTS.pilgrimway.name}'을 완료하면 ${QUESTS.pilgrimway.most}명까지`],
 martyr:['쓰러지면 아군을 회복시키고 적을 속박',`쓰러지면 주변 ${U.martyr.relic.r} 안에서 많이 다친 아군 ${U.martyr.relic.n}명까지 체력 ${U.martyr.relic.hp} 회복`,`같은 범위의 적 유닛 모두 ${sec(U.martyr.relic.root)} 속박. 움직이지 못하지만 공격은 함`,`'${P.sacrifice.name}'으로 바쳐도 발동함`],
 graveknight:['스킬: 무덤을 삼켜 회복하고 강해짐',`스킬: 주변 ${U.graveknight.skill.devour.r} 안의 무덤 하나를 없애 체력 ${U.graveknight.skill.devour.hp} 회복, 공격력 +${U.graveknight.skill.devour.atk}`,`공격력은 +${U.graveknight.skill.devour.most}까지 쌓이고, 쓰러지면 사라짐`,'언데드라서 성불과 퇴치의 피해를 받음. 아군의 성불도 맞음'],
 pope:['스킬: 주변 아군을 모두 회복',`스킬: 주변 ${U.pope.skill.absolve.r} 안의 아군 모두 체력 ${U.pope.skill.absolve.hp} 회복, 기절과 속박과 빙결을 풂`,`가진 신앙심 100마다 회복량 +${U.pope.skill.absolve.per}, 최대 ${U.pope.skill.absolve.most}`],
 casket:['쓰러지면 강한 악마가 나옴',`쓰러진 자리에서 악마가 나옴. 체력 ${U.fiend.hp}, 공격력 ${U.fiend.atk}, 공격 간격 ${sec(U.fiend.cd)}`,`악마는 ${sec(U.fiend.bound)} 동안 가만히 있다가 싸우기 시작하고, 그 뒤 ${sec(U.fiend.span)}가 지나면 사라짐. 가만히 있는 동안에도 공격받음`,'악마는 한 번에 1기뿐. 새로 나오면 먼저 있던 악마는 사라짐',`'${P.sacrifice.name}'으로 바치면 원하는 때에 꺼낼 수 있음`],
 fiend:['봉인된 궤에서 나온 악마',`나온 뒤 ${sec(U.fiend.bound)} 동안 움직이지도 공격하지도 못함`,`깨어난 뒤 ${sec(U.fiend.span)}가 지나면 사라짐`],
 crusader:['목자의 탑에서 나온 영혼',`지금까지 얻은 신앙심의 ${pct(U.crusader.zeal)}만큼 체력이 늘어난 채로 출격`],
 priest:['스킬: 가장 많이 다친 아군을 회복',`스킬: 주변 ${U.priest.skill.heal.r} 안에서 가장 많이 다친 다른 아군의 체력 ${U.priest.skill.heal.hp} 회복`],
 zealot:['적에게 닿으면 자폭',`부딪친 적에게 피해 ${U.zealot.atk}, 주변의 다른 적에게 피해 ${U.zealot.splashAtk}. 건물과 본부도 맞음`,'기절, 수면, 속박 등 이동할 수 없는 동안 받는 공격이 반드시 치명타','공중 유닛에게는 닿지 않음'],
 paladin:['스킬: 자신을 회복하고 주변 아군에게 방어막',`스킬: 자신의 체력 ${U.paladin.skill.self.hp} 회복, 주변 ${U.paladin.skill.self.r} 안의 아군에게 방어막 ${U.paladin.skill.self.shield}`],
 inquisitor:['스킬: 상대가 쓴 주문을 훔침','스킬: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 얻어 한 번 쓸 수 있음','이번 라운드가 끝날 때까지 유지되고, 한 번에 하나만 가질 수 있음'],
 necro:['스킬: 무덤에서 해골 병사를 일으킴',`스킬: 주변 ${U.necro.skill.raise.r} 안의 가장 가까운 무덤 하나를 해골 병사로 바꿈`,'어느 진영의 무덤이든 쓸 수 있음'],
 angel:['날아다니며 멀리서 공격',air],
 seraph:['스킬: 앞쪽에 칼을 떨어뜨림',`스킬: 앞쪽의 적 유닛 모두에게 피해 ${U.seraph.skill.swords.dmg}`,'공중 유닛도 공격할 수 있음',air],
 fallen:['스킬: 앞쪽에 지옥불을 일으킴',`스킬: ${sec(hl.time)} 동안 앞쪽 넓은 곳의 적 유닛에게 피해 ${hl.dmg}씩 ${times(hl)}`],
 statue:['적이 오면 깨어나 직접 싸움',`범위 안에 적이 들어오거나 범위 밖 같은 길 적 유닛에게 기본 공격을 받으면 깨어나 걸어가 때림`, `맞은 적은 ${sec(B.statue.stun)} 기절`, `원래 자리에서 범위 + ${B.statue.wake.leash}보다 멀어지거나 죽거나 은신하면 잊고 돌아가 굳음`, `턴이 시작될 때 굳어 있으면 체력 ${B.statue.wake.heal} 회복`],
 wardstone:['앞쪽 길에 적을 막는 결계를 만듦',`결계의 체력은 ${B.barrier.hp}. ${B.barrier.mend.after}초 동안 피해를 받지 않으면 조금씩 회복`,'자폭 폭발이 결계 뒤의 같은 길 아군과 본부로 번지지 않게 막음','부서지면 다다음 턴에 다시 생김. 결계석이 부서지면 다시 생기지 않음'],
 prayer:['매 턴 신앙심을 얻음',`매 턴 시작에 신앙심 ${B.prayer.faith}`,far('신앙심 '+more(B.prayer.faith))],
 shepherd:['매 턴 성전사의 영혼을 내보냄',`매 턴 시작에 가까운 길로 1명 출격. 체력 ${U.crusader.hp}, 공격력 ${U.crusader.atk}`,far('2턴마다 1기 더 출격(1기·2기 번갈아)'),`체력은 지금까지 얻은 신앙심의 ${pct(U.crusader.zeal)}만큼 더 많음. 신앙심을 써도 줄지 않음`,'영혼은 쓰러져도 무덤과 신앙심을 남기지 않음'],
 altar:['매 턴 아군 1명을 제물로 바침','매 턴 가장 가까운 아군 유닛 1명이 쓰러짐','\'강림 의식\' 계시에 필요하고, 완료하면 더 바치지 않음'],
 bell:['주변의 적을 주기적으로 기절시킴',`에너지가 가득 차면 범위 안의 적 유닛 모두 ${sec(B.bell.stun)} 기절`,'처음에 에너지가 가득 찬 채로 시작하고, 저절로 차거나 범위 안에서 유닛이 쓰러질 때마다 많이 참. 해골 병사는 제외'],
 thorncrown:['공격한 적에게 피해를 되돌려 줌',`범위 안의 지상 적이 아군이나 구조물을 공격할 때마다 그 적에게 피해 ${B.thorncrown.avenge}`,`가시관 자신이 공격받으면 피해 ${B.thorncrown.avengeSelf}`,'스스로 공격하지 않아, 지킬 아군이 많고 적의 공격이 잦을수록 좋음','공중 유닛에게는 통하지 않음',once],
 heal:['잠시 뒤 아군이 서서히 회복',`${sec(P.heal.delay)} 뒤 범위 안에 있는 아군이 1초마다 체력 ${P.heal.hp}씩 ${sec(P.heal.time)} 동안 회복`],
 recover:['아군 1명을 크게 회복',`${sec(P.recover.time)}에 걸쳐 체력 ${P.recover.hp} 회복`],
 ascend:['무덤을 신앙심과 본부 체력으로 바꿈',`무덤과 언데드(해골 병사, 무덤 기사) 하나마다 신앙심 ${P.ascend.faith}, 본부 체력 ${P.ascend.base} 회복`,`언데드는 피해 ${P.ascend.dmg}. 아군의 것도 맞음`],
 sanctum:['무덤을 소모해 회복 지역을 만듦',`범위 안에 무덤이 ${P.sanctum.graves}개 이상 있어야 하고, 모두 소모함`,`${sec(P.sanctum.delay)} 뒤 안에 있는 아군이 1초마다 체력 ${P.sanctum.hp} 회복. 라운드가 끝날 때까지 남음`,own],
 banish:['언데드, 악마, 천사에게 큰 피해',`해골 병사, 무덤 기사, 타천사, 풀려난 악마, 대천사, 혼혈 천사 적을 ${sec(P.banish.stun)} 동안 기절시킴`,`피해 ${P.banish.dmg} + 대상의 최대 체력의 ${pct(P.banish.rate)}. 대천사나 타천사처럼 체력이 많은 적일수록 크게 다침`],
 nullify:['적의 영역과 방어막을 지우고 주문을 막음','범위 안의 적 주문과 스킬 영역, 적 유닛의 방어막을 모두 없앰',`${sec(P.nullify.time)} 동안 상대는 그 안에 주문을 쓸 수 없음`,`그동안 안에 있는 적 마법생물은 받는 피해 +${pct(P.nullify.magic-1)} (${Object.values(U).filter(u=>u.magic).map(u=>u.name).join(', ')})`],
 raise:['무덤을 해골 병사로 일으킴',`${sec(P.raise.delay)} 뒤 범위 안의 무덤이 ${P.raise.cap}개까지 해골 병사가 됨. 가운데에서 가까운 것부터`,curse],
 wither:['적 1명을 느리고 약하게 만듦',`${sec(P.wither.time)} 동안 이동 속도와 공격력 ${pct(1-P.wither.weak)} 감소, 받는 피해 +${pct(P.wither.fragile-1)}`,curse],
 rot:['적 건물 1개가 더 큰 피해를 받음',`${sec(P.rot.time)} 동안 받는 피해 +${pct(P.rot.weak-1)}. 설치물에는 쓸 수 없음`,curse],
 plague:['쓰러지면 폭발하며 옮고 아군 무덤을 남기는 지속 피해',`${sec(P.plague.time)} 동안 ${sec(P.plague.every)}마다 피해 ${P.plague.dmg} (움직이지 못하면 +${pct(P.plague.held-1)})`,`걸린 채로 쓰러지면 반경 ${P.plague.blast} 안의 적에게 피해 ${P.plague.boom}의 폭발을 일으키고, 가까운 적 ${P.plague.spread}명에게 옮음(${P.plague.hops}번까지)`,`폭발로 역병에 걸린 적이 쓰러지면 이어서 폭발하며, 쓰러진 자리에 아군 무덤을 남김(상대가 성국이어도 적 무덤 대신 아군 무덤만 남김)`,curse],
 sacrifice:['아군 1명을 바쳐 신앙심을 얻음',`제물이 1티어면 ${P.sacrifice.faith[0]}, 2티어면 ${P.sacrifice.faith[1]}, 3티어면 ${P.sacrifice.faith[2]}`,'체력이 가득 찬 아군만 바칠 수 있음'],
 reap:['범위 안에서 유닛이 쓰러지면 본부 체력 회복',`${sec(P.reap.delay)} 뒤 ${sec(P.reap.time)} 동안 남는 영역을 만듦`,`안에서 유닛(어느 진영이든, 환영 제외)이 쓰러질 때마다 본부 체력 ${P.reap.base} 회복 (해골 병사는 절반)`,`한 번에 최대 ${P.reap.cap}까지 회복. 겹쳐도 한 번만 적용`,own,curse],
 dream:['적을 한 턴 동안 재움','피해를 받으면 깨어남'],
 hush:['적 1명의 스킬과 특성을 막음',`${sec(P.hush.time)} 동안 스킬을 쓸 수 없음. 켜져 있던 오라와 불 뿜기도 끝남`,'고유한 특성이 사라짐: 피해 감소, 주문 면역, 회피, 추가 공격, 쓰러질 때의 효과 등','번지는 공격, 빙결, 화상, 자폭, 비행은 그대로'],
 judgment:['십자가 모양으로 신앙심만큼 피해','지금 가진 신앙심만큼 적 유닛에게 피해. 신앙심은 줄지 않음','건물, 설치물, 본부는 맞지 않음','한 번 쓴 뒤 기적을 쓰면 다시 쓸 수 있음. 라운드가 바뀌어도 그대로',`'${QUESTS.absolute.name}'을 고른 동안에만 쓸 수 있음. 실패하면 쓸 수 없음`],
 purge:['적의 스킬을 막고, 아군의 방해 효과를 풂',`기절, 수면, 속박, 빙결, 노쇠, 침묵, 역병 등이 풀린 아군은 체력 ${P.purge.hp} 회복`,`적은 ${sec(P.purge.time)} 동안 에너지가 차지 않음. 켜져 있던 오라도 사라짐`],
 // 학회
 manapot:['스킬: 마나를 채움',`스킬: 우리 진영의 마나 ${U.manapot.skill.pour.mana.join('~')} 획득`,'공중 유닛도 공격할 수 있음',air],
 adept:['빙결, 화상에 걸린 적에게 반드시 치명타','치명타를 주면 투사체가 주변의 적 유닛에게 이어져 폭발',`폭발은 치명타 피해의 ${pct(U.adept.shatter.rate)}`],
 spellblade:['주문을 쓸수록 강해짐',`아군이 주문을 쓸 때마다 에너지 ${U.spellblade.attune}`,`스킬: 방어막 ${U.spellblade.skill.empower.shield}, 치명타 확률 +${pct(U.spellblade.skill.empower.crit)}. 쓰러질 때까지 쌓임`],
 golem:['원거리 공격을 잘 피하는 튼튼한 골렘',golem],
 runegolem:['쓰러지면 꼬마 골렘으로 나뉨',`주변 ${U.runegolem.split.r} 안에서 주문이 쓰이면 충전됨`,`충전된 채로 쓰러지면 꼬마 골렘 ${U.runegolem.split.n}기로 나뉨`,golem],
 minigolem:['룬 골렘에서 나뉜 작은 골렘'],
 giantgolem:['스킬: 지진을 일으킴',`스킬: ${sec(q.time)} 동안 주변의 지상 적 유닛에게 피해 ${q.dmg}+합친 골렘 수씩 ${times(q)}`,'합친 골렘이 많을수록 체력과 공격력이 큼'],
 froster:['공격으로 빙결을 걺',chill],
 skybroom:['마법사 1명을 날아다니게 함','견습 법사, 서리 마법사, 작열의 마녀, 거울 환술사에게 줄 수 있음',air],
 gargoyle:['날아다니고, 마법 피해를 받지 않음','주문과 스킬의 피해를 받지 않음. 빙결이나 기절은 걸림','공중 유닛도 공격할 수 있음',air],
 pyro:['여럿에게 피해와 화상',`맞은 적 주변의 적에게도 피해 ${U.pyro.splash.atk}`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',`건물에 ${U.pyro.siege}배 피해. 본부와 설치물은 제외`,`쓰러지면 불의 정령이 나와 가장 가까운 적이나 구조물로 달려가 자폭. 체력 ${U.emberling.hp}, 피해 ${U.emberling.atk}와 화상`,burn],
 emberling:['작열의 마녀가 쓰러지면 나오는 정령','적 유닛이나 구조물, 본부에 닿으면 자폭해 주변의 적 모두에게 피해와 화상',`${U.emberling.dart.time}초 안에 닿지 못하면 그 자리에서 터짐`,'공중 유닛에게는 닿지 않음'],
 mirror:['스킬: 대신 맞는 환영을 만듦',`스킬: 가까운 아군의 환영(체력 ${U.mirror.skill.mirror.hp})을 ${sec(U.mirror.skill.mirror.time)} 동안 만듦`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임','에너지가 가득 찬 채로 출격'],
 archmage:['세 가지 마법을 번갈아 사용',`서리: 피해 ${am.cycle[0].atk}과 빙결`,`화염: 피해 ${am.cycle[1].atk}과 화상. 주변의 적도 피해 ${am.cycle[1].splash.atk}`,`번개: ${am.cycle[2].targets}명에게 피해 ${am.cycle[2].atk}. ${sec(am.cycle[2].shield.time)} 동안 방어막 ${am.cycle[2].shield.hp}을 얻음`,'스킬: 내가 마지막으로 쓴 주문을, 마나가 들지 않는 1회용 주문으로 만듦'],
 pluto:['주변의 모든 적에게 별똥별을 떨어뜨림',`${sec(U.pluto.star.every)}마다 주변 ${U.pluto.star.r} 안의 적 유닛, 구조물, 본부에 피해 ${U.pluto.star.dmg}`,'직접 공격하지 않고 적 본부로 나아감',`주변에서 적 유닛이 쓰러지면 마나 ${U.pluto.star.mana}`,alone],
 crystal:['한 적을 오래 쏠수록 강해지는 광선',`같은 적을 맞힐 때마다 공격력 +${pct(B.crystal.laser.up)}, 최대 ${B.crystal.laser.max}배`,`적이 바뀌면 ${sec(B.crystal.laser.shift)} 멈추고 처음부터`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',burn],
 icespire:['주변의 적을 모두 공격하고 빙결',`같은 적이 ${sec(B.icespire.dup.time)} 안에 다른 금성의 파동을 또 맞으면 피해가 ${pct(B.icespire.dup.rate)}로 줄어듦 (빙결은 그대로)`,`'${QUESTS.stars.name}'을 완료하면 공격력 ${B.icespire.star.atk}, 체력 ${B.icespire.hp+B.icespire.star.hp}으로 강화되고 겹침 감소가 사라짐`,chill],
 moon:['지상의 적을 주기적으로 밀어냄',`에너지가 가득 차고 범위 안에 지상 적이 ${B.moon.shove.crowd}명 이상 모이거나 거리 ${B.moon.shove.near} 안에 들어오면 ${B.moon.shove.d} 밀어냄 (대형 유닛은 절반)`,`에너지는 1초에 ${B.moon.shove.rate}, 마나가 ${B.moon.shove.low} 이하이면 ${B.moon.shove.fast} 참`,`밀려난 적은 ${B.moon.shove.rest}초 동안 다시 밀리지 않음`,ground],
 manawell:['매 턴 마나를 얻음',`매 턴 시작에 마나 ${B.manawell.mana.join('~')}`,far('마나 '+B.manawell.mana.map(more).join('~'))],
 mercury:['이미 지은 우리 행성 하나의 능력을 흉내 냄',`금성과 달은 ${pct(B.mercury.mimic.icespire)}, 화성은 ${pct(B.mercury.mimic.crystal)}, 목성과 토성은 ${pct(B.mercury.mimic.jupiter)}의 세기로 흉내 냄`,'천왕성과 해왕성은 흉내 낼 수 없음','기본은 가장 가까운 행성. 건물을 눌러 정보 창에서 고르면 다음 턴(준비 시간에는 바로)에 바뀜','목성을 흉내 낼 때의 보호막은 목성의 보호막에 더해짐','목성이나 토성을 흉내 낼 때 외곽에 있으면 외곽 효과도 받음'],
 workshop:['중첩을 쌓아 원하는 때에 골드로 꺼냄',`매 턴 시작에 중첩이 1씩 쌓임(최대 ${B.workshop.vault.max}). 라운드가 바뀌어도 유지됨`,far(`중첩이 ${OUTSKIRT.k}씩 쌓임`),`건물을 눌러 '꺼내기'를 누르면 중첩² × ${B.workshop.vault.rate}골드('${QUESTS.alchgold.name}' 완료 시 × ${B.workshop.vault.gold})를 얻음`,'라운드 중에 꺼내기를 누르면 그 턴이 끝날 때 들어오고, 그 전에 부서지면 모두 잃음. 준비 시간에는 바로 받음'],
 jupiter:['아군 구조물에 보호막을 줌',`매 턴 시작에 넓은 범위의 건물과 설치물 보호막을 ${B.jupiter.guard.hp}까지 채움`,far('보호막 '+more(B.jupiter.guard.hp)),once],
 saturn:['매 턴 적 본부에 운석을 떨어뜨림',`첫 피해는 ${B.saturn.doom.dmg}. 피해를 입힐 때마다 다음 운석의 피해 +${B.saturn.doom.up}`,far(`첫 피해 ${more(B.saturn.doom.dmg)}, 중첩마다 +${more(B.saturn.doom.up)}`),'부서지거나 팔면 쌓인 피해도 사라짐'],
 uranus:['내 본부를 태양으로 각성시킴',`매 턴 시작에 본부가 최대 ${B.uranus.sun.targets}명을 동시에 공격하고 화상을 입힘`,`본부 사거리 +${B.uranus.sun.range}`,far(`동시 타격 ${more(B.uranus.sun.targets)}명, 사거리 +${more(B.uranus.sun.range)}`),'천왕성이 부서지거나 팔려도 그 턴 끝까지 유지',burn,once],
 neptune:['매 턴 적에게 거대한 해일을 보냄',`매 턴 시작에 지상 적이 가장 많이 모인 길로 심해의 조수를 발사`,`경로의 지상 적에게 피해 ${B.neptune.tide.dmg}, 빙결, 뒤로 ${B.neptune.tide.push} 밀어냄 (대형 유닛은 절반)`,far(`피해 ${more(B.neptune.tide.dmg)}, 밀어냄 ${more(B.neptune.tide.push)}`),ground,chill,once],
 surge:['다음 주문 몇 종의 마나가 들지 않음',`다음에 쓰는 서로 다른 주문 ${P.surge.count}종에 적용. 누르면 바로 쓰임`],
 runewall:['공격한 적의 줄에 큰 피해',`에너지가 가득하면, 처음 공격한 적과 그 양옆의 적 모두에게 피해 ${B.runewall.pulse.dmg}을 주고 에너지를 모두 씀`,`에너지는 적에게 공격받을 때마다 ${B.runewall.pulse.hit}, 우리가 주문을 쓸 때마다 ${B.runewall.pulse.cast} 참`,`적 유닛에게 공격받을 때마다 마나 ${B.runewall.tap}`,`주문을 쓸 때마다 체력 ${B.runewall.regrow} 회복`,'공중 유닛은 넘어감'],
 fire:['범위 피해와 화상. 건물에 강함',`피해 ${P.fire.dmg}, 건물과 본부에는 ${P.fire.raze}. 빙결에 걸린 적에게 ${P.fire.vsChill}배`,`시야가 닿는 곳에만 쓸 수 있고 ${sec(P.fire.fall)} 뒤 떨어짐. 떨어지기 전에 시야가 사라지면 취소됨`,burn],
 firewall:['길 위에 불길을 세움',`${sec(P.firewall.delay)} 뒤 ${sec(P.firewall.time)} 동안, 지나가는 적 유닛에게 ${sec(P.firewall.every)}마다 피해 ${P.firewall.dmg}과 화상`,`시야가 ${P.firewall.lit}초 이상 이어진 길 위에만 쓸 수 있음`,burn],
 ignite:['아군 1명의 공격이 화상을 입힘',`${sec(P.ignite.time)} 동안 그 유닛에게 맞은 적이 화상을 입음`,`화상의 피해는 1초마다 ${BURN.dmg}, 구조물과 본부에는 ${BURN.raze}. 빙결에 걸린 적에게 ${BURN.vsChill}배`,burn],
 blizzard:['계속 피해와 빙결을 주는 눈보라',`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 'blizzard+':['적을 묶고, 계속 피해와 빙결을 줌',`쓰는 순간 범위 안의 적 유닛을 ${sec(P.blizzard.master.root)} 속박. 공격은 할 수 있음`,`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 freeze:['적 1명을 얼려 멈추게 함',`${sec(P.freeze.time)} 동안 빙결과 기절`],
 'freeze+':['적 1명을 오랫동안 얼려 멈추게 함',`${sec(P.freeze.master.time)} 동안 빙결과 기절`],
 bolt:['이어 쓸수록 강해지는 작은 폭발',`적 하나를 따라가 터지며, 바로 옆의 적 유닛에게도 피해 ${P.bolt.dmg}`,`과부하가 쌓일 때마다 피해가 2배. ${P.bolt.heatMax}번까지`,`맞은 적이 ${sec(P.bolt.siphon.time)} 안에 쓰러지면 마나 ${P.bolt.siphon.mana} 회복`],
 chain:['적에게서 적으로 번지는 번개',`첫 적에게 피해 ${P.chain.dmg}, 번질 때마다 +${P.chain.grow} (최대 ${P.chain.max})`,'가까운 적이 없을 때까지 번지므로, 적이 많이 늘어서 있을수록 강함'],
 vanish:[`아군 ${P.vanish.most}명을 잠시 은신시킴`,`${sec(P.vanish.time)} 동안. 은신한 채 하는 첫 공격은 반드시 치명타`,'공격하거나, 피해를 받거나, 적 건물에 가까이 가면 풀림','공중 유닛은 숨지 못함'],
 modgate:[`시전 시 최대 마나가 ${PEACE.mana}로 영구 감소하고 마나 압축이 중단되며, '아무튼 비살상임' 연구가 시작됩니다.`,'차원문처럼, 고른 길의 유닛이 다음 턴에 가장 멀리 나아간 아군이 있는 곳에서 출격',`이 차원문으로 나온 유닛은 ${PEACE.time}초 동안 방어막 ${PEACE.shield}, 이동 속도 +${Math.round((PEACE.speed-1)*100)}%`,'마나가 들지 않고 과부하에도 영향이 없음','쓰지 않은 채 직접 피해 주문을 쓰면 사라짐. 팔 수 없음(0G)'],
 portal:['다음 출격을 최전선에서 시작','고른 길의 유닛이 다음 턴에, 그 길에서 가장 멀리 나아간 아군이 있는 곳에서 출격','턴이 시작될 때 그 길에 아군이 없으면 취소됨'],
 stargaze:['은신한 구체를 보내 먼 곳을 밝힘',`구체가 길을 따라 고른 곳까지 나아가 머물며, 늘 둘레(범위 ${P.stargaze.r})를 밝힘. 유닛과 같은 속도`,`체력 ${U.orb.hp}. 파괴되면 터지며 그 자리를 ${P.stargaze.hold}초 동안 더 밝힘`,'파괴되지 않으면 라운드가 끝날 때까지 남음. 동시에 1개만 둘 수 있어, 새로 보내면 먼저 있던 구체는 사라짐','피해를 받거나 적 건물, 본부에 가까이 가면 모습이 드러남. 적 설치물에 막히면 그 앞에서 멈춤','아랫길은 상대 관문 앞까지'],
 decoy:['적의 공격을 대신 맞는 환영을 보냄',`고른 길로 환영 ${P.decoy.count}기(체력 ${P.decoy.hp})가 ${sec(P.decoy.time)} 동안 전진`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임'],
 haste:[`아군 ${P.haste.most}명과 건물 ${P.haste.towerMost}개까지 잠시 빨라짐`,`범위 안의 가까운 아군 ${P.haste.most}명과 공격·에너지 건물 ${P.haste.towerMost}개까지 ${sec(P.haste.time)} 동안 속도가 ${P.haste.rate}배`],
 push:['아군을 다른 길로 순간이동',`범위 안의 아군을 고른 뒤 갈 길을 고르면, ${sec(P.push.delay)} 뒤 이동`],
 forge:['골렘을 합쳐 거대 골렘을 만듦','범위 안의 아군 골렘을 모두 소모하고, 많이 합칠수록 강함','거대 골렘의 스킬: 주변에 지진을 일으킴'],
 meteor:['넓은 범위에 매우 큰 피해와 화상',`${sec(P.meteor.fall)} 뒤 떨어져 피해 ${P.meteor.dmg}. 본부에는 피해 없음`,burn],
 // 연합
 hound:['2마리가 함께 다님','출격한 뒤 처음 문 적을 사냥감으로 표시'],
 gladeguard:['원거리 공격에 강한 창병',`원거리 유닛, 건물, 본부의 공격으로 받는 피해 ${pct(1-U.gladeguard.bulwark)} 감소`,'다른 근접 유닛보다 사거리가 김'],
 thornsprite:['쓰러진 자리에 덤불을 남김',`길옆의 덤불은 ${sec(U.thornsprite.bush)} 동안 남고, 아군이 숨어들 수 있음`],
 gladebow:['스킬: 적을 꿰뚫는 화살',`스킬: 앞쪽의 적 유닛 모두에게 피해 ${U.gladebow.skill.pierce.dmg}. 맞은 적을 사냥감으로 표시`],
 rogue:['은신한 채 출격해 기습','은신 중의 첫 공격은 반드시 치명타','적을 처치하면 금방 다시 숨음'],
 // 장인 아이템
 itemsword:['공격하면 체력을 회복',`기본 공격으로 준 피해의 ${pct(I.itemsword.drain)}만큼 회복`],
 itemshield:['최대 체력이 늘어남',`최대 체력 +${pct(I.itemshield.hp)}`],
 itemstaff:['에너지를 더 빨리 얻음',`에너지 획득량 +${pct(I.itemstaff.energy)}`,'스킬이 있는 유닛에게만 줄 수 있음'],
 itembow:['치명타 확률이 늘어남',`치명타 확률 +${pct(I.itembow.crit)}`],
 // 전술
 stand:['들어온 아군이 멈춰서 지킴','전진 명령을 받을 때까지 멈춤. 준비 시간에도 놓을 수 있음','근처에서 공격해 오는 적과 싸운 뒤 돌아와 진형을 갖춤','아군 설치물이 있으면 그 뒤에 섬',`한 번에 ${T.stand.max}곳까지`],
 advance:['멈춘 아군을 다시 전진시킴','준비 시간에는 놓아 둔 위치 사수를 지움'],
 retreat:['아군을 뒤로 물려 지키게 함','턴마다 한 번. 본부 쪽으로 물러난 뒤 그 자리를 위치 사수로 지킴','도중에 아군 설치물이 있으면 그 뒤에 섬',`물러나는 동안 치명타를 맞을 확률 +${pct(T.retreat.crit)}`],
 muster:[`왕실 보병 ${T.muster.count}명을 받음`,`켜 둔 동안 매 턴 받는 기본 ${TURN_GOLD.join('/')}골드가 없음`,'왕실 보병이 출격한 턴에는 본부가 공격하지 못함','다시 누르면 해제'],
 // 용의 보물과 비늘갉이 보상
 gnawer:['길들인 새끼 용을 1회 출격시킴',`알이 본부에 도착하면 길들인 새끼 용, 골드(${GNAWER.egg.goldBase}+턴×${GNAWER.egg.goldTurn}G, 상한 ${GNAWER.egg.goldMax}G), 교역소 1회용 주문 1개(+${pct(GNAWER.egg.extraRate)} 확률 추가 1개)를 얻음`,'라운드 중에 누르면 윗길과 가운데 길 중 적이 본부에 가장 가까이 온 길로 나옴',`첫 거점에 닿기 전까지 본부 수비 버프: 받는 피해 -${pct(1-GNAWER.homeGuard.dmg)}, 공격력 +${pct(GNAWER.homeGuard.atk-1)}, 이동 속도 +${pct(GNAWER.homeGuard.speed-1)}`,`${U.gnawer.sweep.every}번째 공격마다 앞쪽 적 ${U.gnawer.sweep.most}명까지 작은 화염 숨결로 공격 (화상 없음)`,'한 번만 나와 쓰러지면 끝'],
 dEye:['본부가 넓은 범위의 적을 한꺼번에 공격',`${sec(C.dEye.time)} 동안 본부가 공격할 때마다 거리 ${C.dEye.r} 안의 모든 적이 맞음`,'길은 상관없고, 적마다 명중과 피해를 따로 굴림','남은 시간은 다음 라운드로 이어짐','용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dFear:['모든 적 유닛이 달아나고 약해짐',`${sec(C.dFear.flee)} 동안 싸우지 못하고 자기 본부 쪽으로 달아남`,`그 뒤 ${sec(C.dFear.time)} 동안 공격력 ${pct(1-C.dFear.weak)} 감소`,'용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dMolt:['부서진 건물을 되살리고 다친 건물을 수리',`이번 라운드에 부서진 건물과 설치물 중 비싼 것부터 ${C.dMolt.count}개까지 체력 ${pct(C.dMolt.hp)}로 부활`,`남은 수만큼 살아 있는 다친 아군 건물의 체력을 ${pct(C.dMolt.repair)} 수리`,'용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dPact:['용이 우리 편으로 싸움',`체력 ${U.wyrm.hp} + 우리 본부가 잃은 체력`,'윗길과 가운데 길 중 적이 우리 본부에 가장 가까이 온 길로 나아감',`여러 명을 함께 태우는 공격. 본부에 주는 피해는 ${pct(U.wyrm.gentle)}`,`스킬: 앞쪽의 적 유닛과 건물 모두에게 피해 ${U.wyrm.skill.inferno.dmg}과 화상`,'이 용이 쓰러질 때까지 드래곤이 다시 나타나지 않음','용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dClaw:['모든 적 건물을 할퀴고 멈춤',`적 건물과 설치물이 지금 체력의 ${pct(C.dClaw.rate)}를 잃음`,`${sec(C.dClaw.time)} 동안 공격하지 못함. 본부는 제외`,'용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dBreath:['용이 길을 따라 날며 불태움','가장 밀리는 길을 우리 본부에서 한가운데까지 날아감',`길 위의 적 유닛에게 피해 ${C.dBreath.dmg}과 화상`,'용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dScale:['뒤진 만큼 본부의 체력을 회복',`두 본부의 체력 차이의 ${pct(C.dScale.rate)}만큼 회복 (최소 ${C.dScale.min} 보장)`,'본부가 화상에 걸려 있으면 회복이 줄어듦','용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dBlood:['모든 아군이 강해지고 흡혈함',`${sec(C.dBlood.time)} 동안 공격력 +${pct(C.dBlood.atk)}, 준 피해의 ${pct(C.dBlood.drain)}만큼 회복`,`본부가 잃은 체력 10%마다 공격력 +${pct(C.dBlood.more)} 추가`,'남은 시간은 다음 라운드로 이어짐','용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 dFang:['병력이 적은 만큼 병사가 나옴',`전장에 있는 양쪽 유닛의 가격 차이의 ${pct(C.dFang.rate)}만큼 용아병이 나옴 (최소 ${C.dFang.min}기 · 최대 ${C.dFang.most}기)`,`용아병: 체력 ${U.fang.hp}, 공격력 ${U.fang.atk}의 근접 유닛`,'용의 보물 사용 시 다음 턴까지 다른 용의 보물 사용 불가'],
 // 기적
 genesis:['잠시 뒤 본부의 체력을 모두 회복',`${sec(M.genesis.delay)} 뒤 회복. 그 전에 본부가 부서지면 소용없음`],
 undying:['범위 안 아군이 잠시 쓰러지지 않음',`범위 안 모든 아군 유닛의 방해 효과를 풀고, ${sec(M.undying.time)} 동안 체력이 1 아래로 내려가지 않으며 방해 효과에 면역`,'치명타·주문·스킬 피해도 막지만 희생·공양 제단·자폭은 예외'],
 revive:['잠시 뒤 무덤에서 강한 아군을 되살림',`${sec(M.revive.delay)} 뒤 범위 안 아군 무덤 중 가장 강했던 유닛을 ${M.revive.count}명까지 체력이 가득 찬 채로 되살림`,'무효화로 취소되지 않음'],
 beast:['죄악을 바쳐 바다의 일곱 머리 짐승을 소환',`금기된 타락 전용: 죄악 ${BEAST_COST}과 본부 체력 ${M.beast.toll}을 소모해 고른 길 본부 앞에서 '종말의 짐승' 출격 (동시 1기 제한)`,`마흔두 달의 혈세: 살아 있는 동안 내 본부 체력이 매초 ${U.beast.tax.dps}씩 감소. 적 유닛 처치 시 ${U.beast.tax.killHeal}(소환수 절반), 건물 파괴 시 ${U.beast.tax.razeHeal} 회복`,`일곱 머리의 다중 저주: 최대 ${U.beast.multi.targets}기 동시 공격(단일 대상은 ${U.beast.multi.focus}배), 명중 시 ${pct(U.beast.multi.curseRate)} 확률로 노쇠·역병·부패 부여. 건물·본부에 ${U.beast.siege}배 피해, 공중 공격 가능`,`죽게 되었던 상처: 최초 치명상 시 ${U.beast.revive.time}초 무적 치유 후 체력 ${pct(U.beast.revive.hp)}로 각성(주변 적 ${sec(U.beast.revive.stun)} 기절, 공격 속도 +${pct(U.beast.revive.haste)}). 침묵 중 사망 시 미발동`,`피바다의 행진: 지나간 자리에 피바다를 남겨 지상 적 둔화·지속 피해, 아군 언데드·악마 이동·공격 가속`,`주문·스킬 피해 ${pct(1-U.beast.spellGuard)} 감소, 방해 효과 시간 ${pct(1-U.beast.tough)} 감소`,`스킬: 에너지 100마다 묵시록 3인장 순환 — ① 전쟁(광역 피해 ${U.beast.skill.seal.warDmg}·약화) → ② 기근(광역 피해 ${U.beast.skill.seal.famineDmg}·화상·피해 ${pct(U.beast.skill.seal.famineLeech)} 본부 회복·적 신앙심/마나 증발) → ③ 죽음(광역 피해 ${U.beast.skill.seal.deathDmg}·역병·체력 ${pct(U.beast.skill.seal.exec)} 이하 처형 후 해골 소환)`],
 // 숲속 교역소 13종 (간단히)
 m_flare:['넓은 구역의 안개를 잠시 밝힘'],
 m_ward:['범위 안 아군에게 짧은 방어막'],
 m_gust:['범위 안 지상 적을 뒤로 밀어냄'],
 m_cleanse:['범위 안 아군의 해로운 효과 해제'],
 m_duel:['아군 1명의 다음 3회 공격 확정 치명타'],
 m_drop:['시야가 있는 길 위에 용아병 1기 투입'],
 m_drain:['범위 안 적들의 스킬 에너지 감소'],
 m_horn:['잠시 모든 아군 이동 속도 증가'],
 m_bell:['전장 아군 스킬 에너지 충전'],
 m_scaffold:['건설 중인 구조물 진행 가속·피격 무시'],
 m_repair:['본부와 아군 건물을 소폭 수리'],
 m_bond:['3턴 뒤 이자를 붙여 골드 회수'],
 m_ink:['다음 1티어 주문 1회 무료 사용']
 };
})();
