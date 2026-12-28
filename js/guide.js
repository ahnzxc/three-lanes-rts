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
 Q('lonely','이어지지 않아도 되고, 길이 바뀌어도 됨. 한 턴에 1번만 셈',`일당백: 주변에 다른 아군이 없는 동안 받는 피해 ${pct(1-SOLO.guard)} 감소, 생명력 흡수 ${pct(SOLO.drain)}`,'이번 게임 동안, 한 길로 혼자 출격한 유닛마다 발동');
 Q('herocall','시골 용사의 근처에서 적이 쓰러질 때마다 스택이 쌓임','시작하기 전에 쌓은 스택도 셈',`깨어난 용사: 가까운 적 ${S.targets}명을 동시에 공격`);
 Q('holysword','순서는 상관없고, 드래곤은 누가 처치해도 됨','상자는 어느 아군이 가져와도 됨',`궁극의 용사: 공격할 때 충격파를 쏘고, 방해 효과의 시간이 ${pct(1-S.tough)} 줄어듦`);
 Q('fortify','건물과 설치물을 모두 셈','4개보다 적은 턴이 있어도 센 수는 남음');
 Q('cityplan','최대 체력이 아니라 지금 체력으로 셈','공병대 기지가 매 턴 본부의 체력을 늘려 줌');
 Q('craftsoul','공병과 장인이 회복시킨 건물과 설치물의 체력을 셈 (본부 제외)','본부의 체력은 한 번 달성하면 나중에 줄어도 유지됨');
 Q('ritual','제단이 매 턴 가장 가까운 아군을 바침. 여러 채면 각각 1명씩','대천사나 타천사 중 1명을 무작위로 바로 받음. 1라운드에도 배치할 수 있음','완료하면 제단은 더 바치지 않음');
 Q('golemry','퀘스트를 시작한 뒤에 쓰러진 것만 셈. 환영은 제외','찰흙, 룬, 꼬마, 거대 골렘의 공격이 모두 빙결을 걺');
 Q('philstone','찰흙, 룬, 꼬마, 거대 골렘을 모두 셈');
 Q('manaflow','실제로 얻은 마나만 셈. 최대치를 넘어 사라진 것은 제외',`턴이 시작될 때 마나가 ${MANA_FLOW.below} 이하이면 ${MANA_FLOW.mana}을 더 얻음`);
 Q('condense','한 번에 가지고 있는 마나로 셈',`쓸 수 있는 주문이 ${SPELL_MAX}종류에서 ${CONDENSE.spells}종류로 늘어남`);
 Q('align','필요한 행성: 수성, 금성, 화성, 목성, 토성','이어지지 않은 턴이어도 됨');
 Q('cosmos','필요한 행성: 수성, 금성, 화성, 목성, 토성, 천왕성, 해왕성','3라운드가 시작되는 순간에만 확인하므로, 놓치면 이번 게임에서는 완료할 수 없음');
 Q('critmax','유닛, 건물, 본부의 치명타를 모두 셈');
 const study='화염 숙련, 냉기 통달, 비전 연마는 한 번에 하나만 진행할 수 있음';
 Q('frostmaster','순서는 상관없고, 눈보라는 시작한 뒤에 쓴 것만 셈','이미 빙결에 걸린 적은 늘어난 시간만 셈',`냉기 주문의 마나 -${pct(1-FROST.mana)}`,`적 유닛을 빙결시킬 때마다 ${pct(FROST.rate)} 확률로 기절`,'눈보라와 순간 결빙이 2티어의 숙련된 주문으로 바뀜',study);
 Q('firemaster','건물과 설치물에 준 피해는 2배로 셈',`화상이 끝날 때마다 폭발해 주변의 적에게 피해 ${EMBER.dmg}`,'화상에 걸린 채로 쓰러져도 폭발함',study);
 Q('arcanemaster','과부하로 더 든 마나도 셈. 마나가 들지 않은 주문은 제외','차원문, 공간 이동, 시간 가속, 투명화를 받은 유닛마다 그 자리에 환영 생성 (이동했으면 도착한 곳)',`허상 부대의 환영 ${P.decoy.count}기 → ${ARCANA.decoy}기`,`거울 환술사가 ${pct(ARCANA.twin)} 확률로 환영 2기 생성`,'비전 주문의 피해를 입은 적 유닛은 에너지를 모두 잃음',study);
 const again='완료할 때마다 보상이 쌓이고 처음부터 다시 진행됨';
 Q('devotion','실제로 회복한 양만 셈','이미 출격한 유닛의 체력도 함께 늘어남',again);
 Q('justice','건물, 본부, 주문으로 처치한 것도 셈',again);
 Q('mercy','기절, 수면, 속박 등으로 움직이지 못하게 하면 셈. 유닛마다 한 번만','느려지기만 하는 빙결은 제외',again);
 Q('temperance','3라운드에는 500골드 이상이 필요','턴 골드를 받기 전의 골드로 셈. 모자란 턴이 있어도 센 수는 남음',again);
 Q('offering',`기도실마다 매 턴 얻는 신앙심이 ${BOON.faith} 늘어남`,'모자란 턴이 있어도 센 수는 남음',again);
 Q('mission','차지한 거점마다 1번씩 셈. 두 곳이면 한 턴에 2번','거점을 빼앗겨도 센 수는 남음',again);
 Q('absolute','시작한 뒤 얻은 신앙심을 모두 셈. 기적에 써도 줄지 않음','진행하는 동안 저주 주문을 쓰면 바로 실패하고, 다시 고를 수 없음','완료하면 저주 주문을 영구히 사거나 쓸 수 없음','한 번만 완료할 수 있음');
 Q('forbidden','목표 둘 중 하나만 달성하면 완료. 설치물은 건물로 세지 않음','진행하는 동안 축복 주문을 쓰면 바로 실패하고, 무작위 맹세 3개가 대신 나타남','완료하면 축복 주문을 더는 사거나 쓸 수 없음',again);
 return{
 // 왕국
 inf:['기본 병사'],
 squire:['기사 학교에 들어가면 기사가 됨',`같은 길의 ${B.school.drill.r} 안에 기사 학교가 있으면 들어가, 다음 턴에 기사로 출격`,'사거리 안에 적이 있으면 먼저 싸움'],
 archer:['뒤에서 쏘는 기본 사수'],
 hero:['근처에서 적이 쓰러질 때마다 강해짐',`스택 1마다 체력 +${S.hp}, 공격력 +${S.atk}. 누가 처치했든 쌓임`,'스택은 죽거나 라운드가 바뀌어도 유지됨','칙령을 완료하면 깨어난 용사, 궁극의 용사로 진화'],
 sapper:['다친 아군 설치물을 수리',`같은 길의 ${U.sapper.fix.r} 안에 다친 설치물이 있으면 찾아가 1초에 체력 ${U.sapper.fix.hp} 회복`,'라운드 중에 짓고 있는 설치물도 고쳐서 더 빨리 완성함','고칠 것이 없으면 전진하고, 사거리 안에 적이 있으면 먼저 싸움'],
 knight:['튼튼하고, 공격으로 받는 피해를 줄임',`공격받을 때마다 피해 ${U.knight.armor} 감소. 주문과 스킬에는 적용되지 않음`],
 catapult:['건물과 본부에 큰 피해',`건물과 본부에 ${U.catapult.siege}배 피해. 설치물에는 적용되지 않음`],
 commander:['스킬: 주변 아군을 잠시 강하게 만듦',`스킬: ${sec(au.time)} 동안 주변 ${au.r} 안의 아군이 치명타 확률 +${pct(au.crit)}, 공격으로 받는 피해 ${pct(1-au.guard)} 감소`,'여러 명이어도 효과는 겹치지 않음'],
 king:['보병을 이끌고 출격','턴이 지날 때마다 함께 나오는 보병이 1명씩 늘어남'],
 marshal:['맞을수록 강해지고, 적을 처치하면 회복',`공격받을 때마다 공격력 +${U.marshal.rage}. 쓰러지면 처음부터`,`적 유닛을 처치하면 체력을 모두 회복하고, 주변 기사의 체력을 ${U.marshal.rally.hp} 회복`,alone],
 artisan:['다친 아군 건물과 본부를 수리',`같은 길의 ${U.artisan.tend.r} 안에서 찾아가 1초에 체력 ${U.artisan.tend.hp} 회복`,'라운드 중에 짓고 있는 건물도 고쳐서 더 빨리 완성함','건물이 멀쩡하면 본부를 고치고, 둘 다 멀쩡하면 전진','비어 있고 멀쩡한 대장간을 만나면 들어가서 일함'],
 mastersmith:['스킬: 앞쪽으로 불을 뿜음',`스킬: ${sec(br.time)} 동안 앞쪽의 적 유닛과 구조물에게 피해 ${br.dmg}씩 ${times(br)}`,'불을 다 뿜으면 장인 아이템 하나를 만듦','본부와 드래곤은 맞지 않음'],
 royal:['치명타 확률이 높은 보병','총동원령으로만 받음. 출격한 턴에는 본부가 공격하지 못함'],
 tower:['적을 한 명씩 빠르게 공격'],
 cannon:['멀리서 여럿에게 피해',`맞은 적에게서 ${B.cannon.splash.r} 안의 다른 적에게도 같은 피해`,'사거리가 가장 김',ground],
 furnace:['적의 발밑에 용암 웅덩이를 만듦',`용암 덩이가 떨어지면 피해 ${B.furnace.pool.hit}, 웅덩이는 ${sec(B.furnace.pool.time)} 동안 ${sec(B.furnace.pool.every)}마다 피해 ${B.furnace.atk}과 화상`,burn,ground],
 supply:['매 턴 골드를 얻음',`매 턴 시작에 ${B.supply.income}골드`],
 engineer:['매 턴 본부의 체력을 늘림',`매 턴 시작에 본부의 체력과 최대 체력 +${B.engineer.baseHp}`,'기지가 부서져도 늘어난 체력은 유지되고, 여러 채면 겹침'],
 school:['종자를 기사로 키움',`같은 길의 ${B.school.drill.r} 안에 있는 종자를 받아, 다음 턴에 기사로 내보냄`,'받는 수에 제한 없음'],
 smithy:['장인이 들어와 장인 아이템을 만듦',`장인 1명이 들어와 있으면 매 턴 ${pct(B.smithy.work.rate)} 확률로 아이템 하나를 만듦`,'건물의 체력이 가득해야 장인이 들어옴'],
 wall:['지상의 적을 막음','아군은 지나가고, 공중 유닛은 넘어감'],
 rampart:['공중 유닛까지 막는 튼튼한 벽',`피해를 받을 때마다 ${B.rampart.armor} 감소`],
 rush:['아군이 잠시 빨라짐',`${sec(P.rush.time)} 동안 범위 안의 아군 이동 속도 +${pct(P.rush.speed-1)}`],
 charge:['아군의 공격력이 잠시 늘어남',`${sec(P.charge.time)} 동안 공격력이 근접 유닛은 +${P.charge.atk.near}, 원거리 유닛은 +${P.charge.atk.far}`,'공격력이 낮은 유닛이 많을수록 좋음. 겹치지 않음'],
 shield:['아군이 방어막을 얻음',`범위 안의 아군마다 방어막 ${P.shield.amount}. 시간 제한 없음`,'겹치지 않고 다시 채워짐'],
 whirl:['근접 유닛 1명이 돌며 주변을 벰',`모두 ${P.whirl.hits}번, 주변의 적 유닛 모두에게 공격력의 ${pct(P.whirl.rate)} 피해. 공격이 빠른 유닛일수록 빨리 돎`,`도는 동안 이동 속도 +${pct(P.whirl.speed-1)}, 치명타 확률 +${pct(P.whirl.crit)}, 공격받을 때 빗나갈 확률 +${pct(P.whirl.dodge)}`,'구조물에는 피해가 없고, 기절하거나 잠들면 끝남'],
 oil:['지상의 적을 느리게 하는 기름',`${sec(P.oil.time)} 동안 안에 있는 지상의 적이 ${pct(1-P.oil.slow)} 느려지고, 화염 피해를 ${pct(P.oil.burn-1)} 더 받음`],
 net:['적을 묶어 움직이지 못하게 함',`본부에서 날아가 적 1명과 바로 옆의 적을 모두 ${sec(P.net.time)} 묶음. 멀수록 늦게 도착`,'묶인 적도 공격은 할 수 있음','공중 유닛은 땅에 떨어져 근접 유닛에게도 맞음'],
 // 성국
 templar:['큰 방패를 든 튼튼한 병사'],
 pilgrim:['거점을 지나면 골드와 신앙심을 얻음',`길목 거점을 통과하면 ${U.pilgrim.alms.gold}골드와 신앙심 ${U.pilgrim.alms.faith}`,`한 턴에 ${U.pilgrim.alms.most}명까지, 한 명이 한 번만`],
 priest:['스킬: 가장 많이 다친 아군을 회복',`스킬: 주변 ${U.priest.skill.heal.r} 안에서 가장 많이 다친 다른 아군의 체력 ${U.priest.skill.heal.hp} 회복`],
 zealot:['적에게 닿으면 자폭','주변의 적 모두에게 피해. 건물과 본부도 맞음','공중 유닛에게는 닿지 않음'],
 paladin:['스킬: 자신의 체력을 회복',`스킬: 체력 ${U.paladin.skill.self.hp} 회복`],
 inquisitor:['스킬: 상대가 쓴 주문을 훔침','스킬: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 얻어 한 번 쓸 수 있음','다음 턴이 시작되면 사라지고, 한 번에 하나만 가질 수 있음'],
 necro:['스킬: 무덤에서 해골 병사를 일으킴',`스킬: 주변 ${U.necro.skill.raise.r} 안의 가장 가까운 무덤 하나를 해골 병사로 바꿈`,'어느 진영의 무덤이든 쓸 수 있음'],
 angel:['날아다니며 멀리서 공격',air],
 seraph:['스킬: 앞쪽에 칼을 떨어뜨림',`스킬: 앞쪽의 적 유닛 모두에게 피해 ${U.seraph.skill.swords.dmg}`,'공중 유닛도 공격할 수 있음',air],
 fallen:['스킬: 앞쪽에 지옥불을 일으킴',`스킬: ${sec(hl.time)} 동안 앞쪽 넓은 곳의 적 유닛에게 피해 ${hl.dmg}씩 ${times(hl)}`],
 statue:['적이 오면 깨어나 직접 싸움','범위 안에 적이 들어오면 걸어가 때리고, 없어지면 제자리로 돌아가 굳음',`맞은 적은 ${sec(B.statue.stun)} 기절`,`턴이 시작될 때 굳어 있으면 체력 ${B.statue.wake.heal} 회복`],
 wardstone:['앞쪽 길에 적을 막는 결계를 만듦',`결계의 체력은 ${B.barrier.hp}. ${B.barrier.mend.after}초 동안 피해를 받지 않으면 조금씩 회복`,'부서지면 다다음 턴에 다시 생김. 결계석이 부서지면 다시 생기지 않음'],
 prayer:['매 턴 신앙심을 얻음',`매 턴 시작에 신앙심 ${B.prayer.faith}`],
 altar:['매 턴 아군 1명을 제물로 바침','매 턴 가장 가까운 아군 유닛 1명이 쓰러짐','\'강림 의식\' 계시에 필요하고, 완료하면 더 바치지 않음'],
 bell:['주변의 적을 주기적으로 기절시킴',`에너지가 가득 차면 범위 안의 적 유닛 모두 ${sec(B.bell.stun)} 기절`,'에너지는 저절로 차고, 범위 안에서 유닛이 쓰러질 때마다 많이 참. 해골 병사는 제외'],
 thorncrown:['공격한 적에게 피해를 되돌려 줌',`범위 안의 지상 적이 아군이나 구조물을 공격할 때마다 그 적에게 피해 ${B.thorncrown.avenge}`,`가시관 자신이 공격받으면 피해 ${B.thorncrown.avengeSelf}`,'스스로 공격하지 않아, 지킬 아군이 많고 적의 공격이 잦을수록 좋음','공중 유닛에게는 통하지 않음',once],
 heal:['잠시 뒤 아군이 서서히 회복',`${sec(P.heal.delay)} 뒤 범위 안에 있는 아군이 1초마다 체력 ${P.heal.hp}씩 ${sec(P.heal.time)} 동안 회복`],
 recover:['아군 1명을 크게 회복',`${sec(P.recover.time)}에 걸쳐 체력 ${P.recover.hp} 회복`],
 ascend:['무덤을 신앙심과 본부 체력으로 바꿈',`무덤과 해골 병사 하나마다 신앙심 ${P.ascend.faith}, 본부 체력 ${P.ascend.base} 회복`,`해골 병사는 피해 ${P.ascend.dmg}. 아군의 것도 맞음`],
 sanctum:['무덤을 소모해 회복 지역을 만듦',`범위 안에 무덤이 ${P.sanctum.graves}개 이상 있어야 하고, 모두 소모함`,`${sec(P.sanctum.delay)} 뒤 안에 있는 아군이 1초마다 체력 ${P.sanctum.hp} 회복. 라운드가 끝날 때까지 남음`,own],
 banish:['언데드, 악마, 천사에게 큰 피해',`해골 병사, 타천사, 대천사, 혼혈 천사 적에게 피해 ${P.banish.dmg}과 ${sec(P.banish.stun)} 기절`],
 nullify:['적의 영역을 지우고 주문을 막음','범위 안의 적 주문과 스킬 영역을 모두 없앰',`${sec(P.nullify.time)} 동안 상대는 그 안에 주문을 쓸 수 없음`],
 raise:['무덤을 모두 해골 병사로 일으킴',`${sec(P.raise.delay)} 뒤 범위 안의 무덤이 모두 해골 병사가 됨`,curse],
 wither:['적 1명을 느리고 약하게 만듦',`${sec(P.wither.time)} 동안 이동 속도와 공격력 ${pct(1-P.wither.weak)} 감소`,curse],
 rot:['적 건물 1개가 더 큰 피해를 받음',`${sec(P.rot.time)} 동안 받는 피해 +${pct(P.rot.weak-1)}. 설치물에는 쓸 수 없음`,curse],
 plague:['적에게서 적으로 옮는 지속 피해',`${sec(P.plague.time)} 동안 ${sec(P.plague.every)}마다 피해 ${P.plague.dmg}`,`기절, 속박, 수면으로 움직이지 못하면 피해 +${pct(P.plague.held-1)}`,`걸린 채로 쓰러지면 가까운 적 ${P.plague.spread}명에게 옮음. ${P.plague.hops}번까지`,curse],
 sacrifice:['아군 1명을 바쳐 신앙심을 얻음',`제물이 1티어면 ${P.sacrifice.faith[0]}, 2티어면 ${P.sacrifice.faith[1]}, 3티어면 ${P.sacrifice.faith[2]}`,'체력이 가득 찬 아군만 바칠 수 있음'],
 dream:['적을 한 턴 동안 재움','피해를 받으면 깨어남'],
 purge:['적의 에너지를 없애 스킬을 막음',`${sec(P.purge.time)} 동안 에너지가 차지 않음. 켜져 있던 오라도 사라짐`],
 // 학회
 manapot:['스킬: 마나를 채움',`스킬: 우리 진영의 마나 ${U.manapot.skill.pour.mana.join('~')} 획득`,'공중 유닛도 공격할 수 있음',air],
 adept:['빙결, 화상에 걸린 적에게 반드시 치명타','치명타를 주면 투사체가 주변의 적 유닛에게 이어져 폭발',`폭발은 치명타 피해의 ${pct(U.adept.shatter.rate)}`],
 spellblade:['주문을 쓸수록 강해짐',`아군이 주문을 쓸 때마다 에너지 ${U.spellblade.attune}`,`스킬: 방어막 ${U.spellblade.skill.empower.shield}, 치명타 확률 +${pct(U.spellblade.skill.empower.crit)}. 쓰러질 때까지 쌓임`],
 golem:['원거리 공격을 잘 피하는 튼튼한 골렘',golem],
 runegolem:['쓰러지면 꼬마 골렘으로 나뉨',`주변 ${U.runegolem.split.r} 안에서 주문이 쓰이면 충전됨`,`충전된 채로 쓰러지면 꼬마 골렘 ${U.runegolem.split.n}기로 나뉨`,golem],
 minigolem:['룬 골렘에서 나뉜 작은 골렘'],
 giantgolem:['스킬: 지진을 일으킴',`스킬: ${sec(q.time)} 동안 주변의 지상 적 유닛에게 피해 ${q.dmg}+합친 골렘 수씩 ${times(q)}`,'합친 골렘이 많을수록 체력과 공격력이 큼'],
 froster:['공격으로 빙결을 걺',chill],
 skybroom:['마법사 1명을 날아다니게 함','견습 법사, 서리 마법사, 화염 마법사, 거울 환술사에게 줄 수 있음',air],
 gargoyle:['날아다니고, 마법 피해를 받지 않음','주문과 스킬의 피해를 받지 않음. 빙결이나 기절은 걸림','공중 유닛도 공격할 수 있음',air],
 pyro:['여럿에게 피해와 화상',`맞은 적 주변의 적에게도 피해 ${U.pyro.splash.atk}`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',`건물에 ${U.pyro.siege}배 피해. 본부와 설치물은 제외`,burn],
 mirror:['스킬: 대신 맞는 환영을 만듦',`스킬: 가까운 아군의 환영(체력 ${U.mirror.skill.mirror.hp})을 ${sec(U.mirror.skill.mirror.time)} 동안 만듦`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임','에너지가 가득 찬 채로 출격'],
 archmage:['세 가지 마법을 번갈아 사용',`서리: 피해 ${am.cycle[0].atk}과 빙결`,`화염: 피해 ${am.cycle[1].atk}과 화상. 주변의 적도 피해 ${am.cycle[1].splash.atk}`,`번개: ${am.cycle[2].targets}명에게 피해 ${am.cycle[2].atk}. ${sec(am.cycle[2].shield.time)} 동안 방어막 ${am.cycle[2].shield.hp}을 얻음`,'스킬: 내가 마지막으로 쓴 주문을, 마나가 들지 않는 1회용 주문으로 만듦'],
 pluto:['주변의 모든 적에게 별똥별을 떨어뜨림',`${sec(U.pluto.star.every)}마다 주변 ${U.pluto.star.r} 안의 적 유닛, 구조물, 본부에 피해 ${U.pluto.star.dmg}`,'직접 공격하지 않고 적 본부로 나아감',`주변에서 적 유닛이 쓰러지면 마나 ${U.pluto.star.mana}`,alone],
 crystal:['한 적을 오래 쏠수록 강해지는 광선',`같은 적을 맞힐 때마다 공격력 +${pct(B.crystal.laser.up)}, 최대 ${B.crystal.laser.max}배`,`적이 바뀌면 ${sec(B.crystal.laser.shift)} 멈추고 처음부터`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',burn],
 icespire:['주변의 적을 모두 공격하고 빙결',chill],
 manawell:['매 턴 마나를 얻음',`매 턴 시작에 마나 ${B.manawell.mana.join('~')}`],
 mercury:['여러 턴이 지나면 큰 골드를 얻음',`매 턴 중첩이 1씩 쌓이고, ${B.mercury.bank.n}번 쌓이면 ${B.mercury.bank.gold}골드`,'부서지거나 팔면 중첩도 사라짐'],
 jupiter:['아군 구조물에 보호막을 줌',`매 턴 시작에 넓은 범위의 건물과 설치물 보호막을 ${B.jupiter.guard.hp}까지 채움`,once],
 saturn:['매 턴 적 본부에 운석을 떨어뜨림',`첫 피해는 ${B.saturn.doom.dmg}. 피해를 입힐 때마다 다음 운석의 피해 +${B.saturn.doom.up}`,'부서지거나 팔면 쌓인 피해도 사라짐'],
 uranus:['매 턴 다른 행성을 강화',`수성: 중첩이 ${B.uranus.shift.stock}씩 쌓임`,`금성과 화성: 공격 간격 ${pct(1-B.uranus.shift.cd)} 감소`,`목성: 보호막 +${pct(B.uranus.shift.guard-1)}`,`토성: 피해 +${pct(B.uranus.shift.doom-1)}`,once],
 neptune:['가끔 1회용 주문 \'마력 폭주\'를 만듦',`매 턴 ${pct(B.neptune.tide)} 확률. 한 번에 1개만 가질 수 있음`,`마력 폭주: 다음에 쓰는 서로 다른 주문 ${P.surge.count}종의 마나가 들지 않음`],
 surge:['다음 주문 몇 종의 마나가 들지 않음',`다음에 쓰는 서로 다른 주문 ${P.surge.count}종에 적용. 누르면 바로 쓰임`],
 runewall:['때린 적에게 피해를 되돌려 줌',`근접 공격을 받을 때마다 피해 ${B.runewall.reflect}을 되돌려 줌`,`적 유닛에게 공격받을 때마다 마나 ${B.runewall.tap}`,`주문을 쓸 때마다 체력 ${B.runewall.regrow} 회복`,'공중 유닛은 넘어감'],
 fire:['범위 피해와 화상. 건물에 강함',`피해 ${P.fire.dmg}, 건물과 본부에는 ${P.fire.raze}. 빙결에 걸린 적에게 ${P.fire.vsChill}배`,'시야가 닿는 곳에만 쓸 수 있고, 떨어지기 전에 시야가 사라지면 취소됨',burn],
 firewall:['길 위에 불길을 세움',`${sec(P.firewall.delay)} 뒤 ${sec(P.firewall.time)} 동안, 지나가는 적 유닛에게 ${sec(P.firewall.every)}마다 피해 ${P.firewall.dmg}과 화상`,`시야가 ${P.firewall.lit}초 이상 이어진 길 위에만 쓸 수 있음`,burn],
 ignite:['아군 1명의 공격이 화상을 입힘',`${sec(P.ignite.time)} 동안 그 유닛에게 맞은 적이 화상을 입음`,`화상의 피해는 1초마다 ${BURN.dmg}, 구조물과 본부에는 ${BURN.raze}. 빙결에 걸린 적에게 ${BURN.vsChill}배`,burn],
 blizzard:['계속 피해와 빙결을 주는 눈보라',`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 'blizzard+':['적을 묶고, 계속 피해와 빙결을 줌',`쓰는 순간 범위 안의 적 유닛을 ${sec(P.blizzard.master.root)} 속박. 공격은 할 수 있음`,`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 freeze:['적 1명을 얼려 멈추게 함',`${sec(P.freeze.time)} 동안 빙결과 기절`],
 'freeze+':['적 1명을 오랫동안 얼려 멈추게 함',`${sec(P.freeze.master.time)} 동안 빙결과 기절`],
 bolt:['이어 쓸수록 강해지는 작은 폭발',`적 하나를 따라가 터지며, 바로 옆의 적 유닛에게도 피해 ${P.bolt.dmg}`,`과부하가 쌓일 때마다 피해가 2배. ${P.bolt.heatMax}번까지`,`맞은 적이 ${sec(P.bolt.siphon.time)} 안에 쓰러지면 마나 ${P.bolt.siphon.mana} 회복`],
 chain:['적에게서 적으로 번지는 번개',`첫 적에게 피해 ${P.chain.dmg}, 번질 때마다 +${P.chain.grow} (최대 ${P.chain.max})`,'가까운 적이 없을 때까지 번지므로, 적이 많이 늘어서 있을수록 강함'],
 vanish:[`아군 ${P.vanish.most}명을 잠시 은신시킴`,`${sec(P.vanish.time)} 동안. 은신한 채 하는 첫 공격은 반드시 치명타`,'공격하거나, 피해를 받거나, 적 건물에 가까이 가면 풀림','공중 유닛은 숨지 못함'],
 portal:['다음 출격을 최전선에서 시작','고른 길의 유닛이 다음 턴에, 그 길에서 가장 멀리 나아간 아군이 있는 곳에서 출격','턴이 시작될 때 그 길에 아군이 없으면 취소됨'],
 decoy:['적의 공격을 대신 맞는 환영을 보냄',`고른 길로 환영 ${P.decoy.count}기(체력 ${P.decoy.hp})가 ${sec(P.decoy.time)} 동안 전진`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임'],
 haste:['아군 1명이 잠시 두 배로 빨라짐',`${sec(P.haste.time)} 동안 이동, 공격, 저절로 차는 에너지가 ${P.haste.rate}배`],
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
 muster:[`왕실 보병 ${T.muster.count}명을 받음`,`켜 둔 동안 매 턴 받는 기본 ${TURN_GOLD}골드가 없음`,'왕실 보병이 출격한 턴에는 본부가 공격하지 못함','다시 누르면 해제'],
 // 용의 보물
 dEye:['본부가 넓은 범위의 적을 한꺼번에 공격',`${sec(C.dEye.time)} 동안 본부가 공격할 때마다 거리 ${C.dEye.r} 안의 모든 적이 맞음`,'길은 상관없고, 적마다 명중과 피해를 따로 굴림','남은 시간은 다음 라운드로 이어짐'],
 dFear:['모든 적 유닛이 달아나고 약해짐',`${sec(C.dFear.flee)} 동안 싸우지 못하고 자기 본부 쪽으로 달아남`,`그 뒤 ${sec(C.dFear.time)} 동안 공격력 ${pct(1-C.dFear.weak)} 감소`],
 dMolt:['부서진 우리 건물을 되살림',`이번 라운드에 부서진 건물과 설치물 중 비싼 것부터 ${C.dMolt.count}개`,`체력 ${pct(C.dMolt.hp)}로 원래 자리에 되살아남`],
 dPact:['용이 우리 편으로 싸움',`체력 ${U.wyrm.hp} + 우리 본부가 잃은 체력`,'윗길과 가운데 길 중 적이 우리 본부에 가장 가까이 온 길로 나아감',`여러 명을 함께 태우는 공격. 본부에 주는 피해는 ${pct(U.wyrm.gentle)}`,`스킬: 앞쪽의 적 유닛과 건물 모두에게 피해 ${U.wyrm.skill.inferno.dmg}과 화상`,'이 용이 쓰러질 때까지 드래곤이 다시 나타나지 않음'],
 dClaw:['모든 적 건물을 할퀴고 멈춤',`적 건물과 설치물이 지금 체력의 ${pct(C.dClaw.rate)}를 잃음`,`${sec(C.dClaw.time)} 동안 공격하지 못함. 본부는 제외`],
 dBreath:['용이 길을 따라 날며 불태움','가장 밀리는 길을 우리 본부에서 한가운데까지 날아감',`길 위의 적 유닛에게 피해 ${C.dBreath.dmg}과 화상`],
 dScale:['뒤진 만큼 본부의 체력을 회복',`두 본부의 체력 차이의 ${pct(C.dScale.rate)}만큼 회복`,'상대보다 체력이 낮지 않으면 효과가 없음','본부가 화상에 걸려 있으면 회복이 줄어듦'],
 dBlood:['모든 아군이 강해지고 흡혈함',`${sec(C.dBlood.time)} 동안 공격력 +${pct(C.dBlood.atk)}, 준 피해의 ${pct(C.dBlood.drain)}만큼 회복`,`본부가 잃은 체력 10%마다 공격력 +${pct(C.dBlood.more)} 추가`,'남은 시간은 다음 라운드로 이어짐'],
 dFang:['병력이 적은 만큼 병사가 나옴',`전장에 있는 양쪽 유닛의 가격 차이의 ${pct(C.dFang.rate)}만큼 용아병이 나옴 (최대 ${C.dFang.most}기)`,`용아병: 체력 ${U.fang.hp}, 공격력 ${U.fang.atk}의 근접 유닛`,'병력이 상대보다 적지 않으면 효과가 없음'],
 // 기적
 genesis:['잠시 뒤 본부의 체력을 모두 회복',`${sec(M.genesis.delay)} 뒤 회복. 그 전에 본부가 부서지면 소용없음`],
 undying:['아군 1명이 거의 죽지 않게 됨',`${sec(M.undying.time)} 동안 치명타를 제외한 모든 피해를 받지 않음`],
 revive:['무덤에서 강한 아군을 되살림',`범위 안의 아군 무덤 중 가장 강했던 유닛을 ${M.revive.count}명까지 체력이 가득 찬 채로 되살림`]
 };
})();
