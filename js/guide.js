// 설명 글. config.js 다음에 불러옴 (수치는 PACE까지 적용된 실제 값을 읽어 옴)
// GUIDE[종류]: 첫 줄은 마우스를 올렸을 때 보이는 짧은 설명(한 문장, 30자 안팎, 수치 없이), 나머지 줄은 '자세히' 창에만 보이는 설명
// 체력, 공격력, 범위, 마나, 횟수 같은 기본 수치는 info.js의 statsOf가 따로 붙이므로 여기에 적지 않아도 됨. 그 밖의 수치는 숫자로 적지 말고 config.js에서 읽어 올 것
// '스킬: '로 시작하면 강조됨. '이름+'은 '냉기 통달'로 숙련된 주문의 설명
const EDICT_CREED={edictMarch:'검을 한데 모아 적의 성벽을 넘는다.',edictHold:'성벽 곁에서 한 걸음도 물러서지 않는다.',edictThrive:'변방을 일구어 나라의 곳간을 채운다.'};
const QUEST_GUIDE={},GUIDE=(()=>{
 const U=UNITS,B=BUILDINGS,P=SPELLS,T=TACTICS,M=MIRACLES,I=ITEMS,C=TROVE.cards;
 const sec=n=>secs(n),pct=n=>Math.round(n*100)+'%',times=s=>Math.round(s.time/s.every)+'번';
 const burn=`화상: ${sec(BURN.time)} 동안 계속 피해를 받고, 회복량이 ${pct(1-BURN.heal)} 줄어듦`,chill=`빙결: ${sec(CHILL.time)} 동안 이동 속도 ${pct(1-CHILL.move)}, 공격 속도 ${pct(1-CHILL.slow)} 감소`;
 const air='근접 유닛에게 공격받지 않고, 낮은 설치물을 넘어감',alone='살아 있는 동안에는 다시 출격하지 않음',ground='공중 유닛은 공격하지 못함',once='여러 채여도 효과는 겹치지 않음';
 const curse=`본부의 체력이 ${P.raise.toll}보다 많아야 쓸 수 있음`,golem=`원거리 유닛의 공격이 빗나갈 확률 +${pct(U.golem.dodge)}`,own='전장에 남은 영역은 무효화로 사라질 수 있음';
 const S=U.hero.stack,au=U.commander.skill.aura,br=U.mastersmith.skill.breath,q=U.giantgolem.skill.quake,hl=U.fallen.skill.hell;
 const Q=(id,...more)=>QUEST_GUIDE[id]=more;
 const azure=`'${QUESTS.azureflame.name}'을 완료하고 마나 ${DRAKE.azure.mana} 이상에서 쓰면 푸른 불꽃: 직접 피해 +${pct(DRAKE.azure.dmg)}, 저항해도 피해가 줄지 않음`;
 // ---- 퀘스트: '자세히'에만 보이는 글. 짧은 목표와 보상은 config.js의 QUESTS
 Q('squires','대기 칸에 있는 종자도 셈','누가 처치했든, 살아 있는 종자 바로 근처에서 쓰러진 적이면 셈');
 Q('order','윗길과 가운데 거점이 모두 필요',`턴 시작 시(새 유닛 출격 전) 윗길·가운데 길에 살아 있는 기사(달리는 마차에 탄 기사 포함)가 ${QUESTS.order.goals[0].knights}기 이상이어야 1턴을 셈 (아랫길·대기 칸·환영·종자·붉은 늑대 제외)`,'기사가 모자란 턴은 세지 않고 센 턴은 남음. 거점을 하나라도 빼앗기면 처음부터 다시 셈');
 Q('hillking','턴이 시작되는 순간에만 확인하므로, 도중에 빼앗겼다가 되찾아도 됨','가운데 거점을 차지한 동안 턴마다 그곳에서 보병 1기가 출격',`차지한 거점(윗길 포함) 주변에서 1티어 아군 유닛의 공격 속도 +${pct(QUESTS.hillking.rally.haste)}`);
 Q('recon','설치물은 세지 않음','표시는 라운드가 끝나면 사라지고, 다음 라운드에 다시 찾으면 또 셈',`완료하면 표시된 건물이 우리에게 받는 모든 피해 +${pct(QUESTS.recon.mark)}. 주문도 포함`);
 Q('skywatch','시야에서 적 공중 유닛(빗자루·그물로 추락한 상태 포함)을 발견하면 시작됨','아군 유닛과 공격 건물이 처치한 적 공중 유닛(환영 제외)을 셈',`완료하면 아군 유닛이 적 공중 유닛(포획 그물로 추락한 유닛 포함)을 공격할 때 공격 속도 +${pct(QUESTS.skywatch.haste)}`, `포획 그물의 라운드당 사용 횟수 +${QUESTS.skywatch.netBonus}회`);
 Q('harmbird','대공 경계 완료 후 자동으로 이어짐','포획 그물로 추락한 상태인 적 공중 유닛(빗자루 포함)에게 유닛·건물·본부·주문이 준 피해를 모두 셈',`완료하면 추락한 공중 유닛 공격 시 공격 속도 +${pct(QUESTS.harmbird.haste)}, 적 공중 유닛(추락 포함) 공격 시 적 최대 체력의 ${pct(QUESTS.harmbird.maxHp)}만큼 추가 피해`);
 Q('spellbreak','적 주문·유닛 스킬로 아군 유닛이 방해 효과나 화상에 걸리면 자동 시작(일반 기본 공격 제외)',`그 순간부터 ${secs(QUESTS.spellbreak.window)} 안에 진영 내 모든 아군 유닛이 적 유닛에게 가한 누적 피해 합계를 셈`,`완료하면 왕국 버프 주문(전력 질주·돌격 진형·휠윈드·방패 들기) 지속 중 받는 주문·스킬 피해 ${pct(QUESTS.spellbreak.guard)} 감소`);
 Q('lonely','이어지지 않아도 되고, 길이 바뀌어도 됨. 한 턴에 1번만 셈',`일당백: 주변에 다른 아군이 없는 동안 받는 피해 ${pct(1-SOLO.guard)} 감소, 생명력 흡수 ${pct(SOLO.drain)}`,'이번 게임 동안, 한 길로 혼자 출격한 유닛마다 발동');
 Q('herocall','시골 용사의 근처에서 적이 쓰러질 때마다 스택이 쌓임','시작하기 전에 쌓은 스택도 셈',`깨어난 용사: 가까운 적 ${S.targets}명을 동시에 공격`);
 Q('holysword','순서는 상관없고, 드래곤은 누가 처치해도 됨','상자는 어느 아군이 가져와도 됨',`궁극의 용사: 공격할 때 충격파를 쏘고, 방해 효과의 시간이 ${pct(1-S.tough)} 줄어듦`);
 Q('fortify','건물과 설치물을 모두 셈','4개보다 적은 턴이 있어도 센 수는 남음');
 Q('cityplan','최대 체력이 아니라 지금 체력으로 셈','공병대 기지가 매 턴 본부의 체력을 늘려 줌');
 Q('craftsoul','장인 아이템을 완성하거나 구조물과 본부가 피해를 받으면 셈','둘 중 하나만 채우면 완료');
 Q('bulwark',`우리 건물이나 설치물에서 ${QUESTS.bulwark.goals[0].r} 안에서 쓰러진 적 유닛을 셈. 누가 처치했든 됨`,'본부의 체력은 최대 체력이 아니라 지금 체력으로 셈',`재건: 매 턴 시작에, 이번 라운드에 부서진 구조물 중 가장 비싼 하나가 체력 ${pct(QUESTS.bulwark.rebuild)}로 원래 자리에 되살아남`,'그 자리에 다른 구조물을 놓았으면 그다음으로 비싼 것이 되살아남');
 Q('pilgrimway','순례자 한 명이 한 번만 셈. 이미 우리 거점이어도 됨','한 턴의 인원이 차서 보상을 받지 못한 순례자도 셈');
 Q('passion',`1라운드(준비 시간 포함)에 성국 건물(설치물 제외) ${PASSION.need}채를 놓으면 왼쪽 창에 나타남`,'저절로 시작하지 않으며 준비 시간에 서약하기를 눌러야 시작됨',`서약한 동안 아군 유닛은 윗길과 가운데 길 거점을 ${PASSION.edge} 지난 곳에서 멈추며(범위 ${PASSION.standR}, 추격 ${PASSION.chase}), 적 본부를 공격 대상으로 고르지 않음`,'적 본부의 체력이 실제로 줄면(유닛, 건물, 주문, 스킬, 화상, 용의 보물 모두) 즉시 실패함. 상대가 저주 등으로 스스로 쓴 체력은 세지 않음',`완성된 아군 건물 ${PASSION.r} 안(가운데 길 ${PASSION.r+MID_REACH})에서 적 유닛 ${PASSION.kills}기를 처치하거나 이동 불가로 만들면 완료 (본부, 설치물, 환영, 자폭, 희생 제외, 1기당 1회)`,`순교의 대가: 완성된 아군 건물 같은 범위 안에서 적 유닛이 쓰러질 때마다 ${PASSION.martyr.gold}G (한 턴 최대 ${PASSION.martyr.cap}G, 자폭 포함·환영 제외)`);
 Q('bastion',`턴이 끝날 때 원래 가격 ${PASSION.bastion.price}G 이상인 완성된 성국 건물이 ${PASSION.bastion.min}채 이상 서 있으면 1번, 모두 ${PASSION.bastion.turns}번이면 완료 (설치물과 짓는 중 제외)`,'연속이 아니어도 되고 라운드가 바뀌어도 센 수는 이어짐',`심판의 빛: 라운드 중 본부 ${PASSION.smite.r} 안에 적 유닛(환영 제외) ${PASSION.smite.least}명 이상 모이면 실제 ${secs(PASSION.smite.delay)} 뒤 그 범위의 적 유닛 모두에게 피해 ${PASSION.smite.dmg}·기절 ${secs(PASSION.smite.stun)} (공중 포함, 건물 제외, 저항 굴림 적용, 턴당 1회)`);
 Q('rapture',`2단계를 3라운드 전에 완료하면 3라운드 1~${PASSION.rapture.turns}번째 턴 끝까지, 3라운드 도중 완료하면 다음 턴부터 ${PASSION.rapture.turns}턴 끝까지 본부가 살아 있으면 승리`,'양쪽이 같은 턴에 완료하면 본부 체력 비율 → 지금 체력 순으로 비교하고, 같으면 다음 턴에 다시 비교함','같은 순간에 본부가 파괴되면 파괴가 먼저라 패배');
 Q('demonlord','마왕성을 놓으면 시작됨',`바치는 순간의 남은 체력으로 셈. 윗길의 마왕성은 ${BUILDINGS.demoncastle.throne.upper}배. 두 채가 바친 것을 모두 합침`,'완료하면 모든 마왕성이 더는 건물을 바치지 않고, 그 길에 마왕이 없을 때마다 턴 시작에 1기씩 부름');
 Q('ritual','제단이 매 턴 가장 가까운 아군을 바침. 여러 채면 각각 1명씩','대천사나 타천사 중 1명을 무작위로 바로 받음. 1라운드에도 배치할 수 있음','완료하면 제단은 더 바치지 않음');
 Q('sevenseals','아랫길의 중립 용은 누가 잡아도 셈. 용의 맹약의 용은 세지 않음','3라운드에서 다음 턴이 시작될 때 우리 본부가 살아 있으면 봉인이 하나 풀림',`완료하면 3라운드의 턴 시작에 출격하고, 쓰러지면 ${U.bahamut.back}턴 뒤에 다시 출격`);
 Q('worthier','공양 제단을 놓거나 저주 : 희생을 사면 시작됨','배치 칸에서 출격한 유닛만 세며, 앞서 센 제물보다 비싼(원래 가격) 유닛을 바칠 때마다 1','값이 같거나 싼 유닛은 세지 않고 기준 가격은 그대로 유지됨','강림 의식이 끝나도 저주 : 희생으로 이어 갈 수 있음');
 Q('golemry','퀘스트를 시작한 뒤에 쓰러진 것만 셈. 환영은 제외','찰흙, 룬, 꼬마, 거대 골렘의 공격이 모두 빙결을 걺');
 Q('philstone','찰흙, 룬, 꼬마, 거대 골렘을 모두 셈');
 Q('apex','처음 고른 연구를 완료하면 남은 두 연구가 저절로 함께 시작됨(자동 시작된 연구는 그만둘 수 없음)',`원소 융합: 직전에 쓴 주문과 속성(화염, 냉기, 비전)이 다른 주문의 마나 -${pct(APEX.cut)}(최소 1)`,`직전이 화염이면 이번 주문에 맞은 적에게 화상 ${secs(BURN.time)}, 냉기면 빙결 ${secs(CHILL.time)}`,`직전이 비전이면 주문을 쓴 곳에서 가장 가까운 아군 1명의 환영이 ${secs(APEX.mirageSec)} 동안 나타나 대신 맞음. 아군이 없으면 생략`,'궁극기, 마력 폭주나 비술 잉크로 공짜인 주문, 교역소의 1회용 주문, 마개조된 차원문은 제외. 그 밖의 1회용 주문에는 효과만 붙음','직전 속성은 라운드가 끝나면 사라짐');
 const near=n=>Math.round(n*1000)/10+'%',grown=(c,per,what)=>`성장: 완료한 뒤 효과를 켠 동안에만 목표와 똑같이 세어 ${per}마다 ${what}${near(c.grow.add)}(최대 ${near(c.grow.max)}). 다른 칙령으로 바꿔도 성장한 것은 남음`;
 Q('edictMarch',`중심 거리 ${EDICT.march.r} 안에 자신을 포함해 아군 유닛 ${EDICT.march.min}명 이상이 모이면 공격력 +${+(EDICT.march.pow*100).toFixed(1)}% (환영·마차·수레 제외, 돌격 진형 등 더한 뒤 곱함)`,'기본 공격과 휠윈드에만 적용. 목표는 방벽·라운드 감소 뒤 실제로 줄어든 체력 기준(본부 2배)',grown(EDICT.march,`피해 ${EDICT.march.grow.per}`,'공격력 +'));
 Q('edictHold',`완성된 아군 구조물 ${EDICT.hold.r}(가운데 길 +${MID_REACH}) 안의 아군 유닛이 받는 피해 -${+(EDICT.hold.pow*100).toFixed(1)}% (걷는 요새·짓는 중 제외)`,'다른 피해 감소 뒤 마지막에 곱하며 방어막에도 적용',grown(EDICT.hold,`처치 ${EDICT.hold.grow.per}명`,'피해 -'));
 Q('edictThrive',`턴이 시작될 때마다 완성된 이득 건물 1채를 ${EDICT.thrive.near}번(본부에서 ${OUTSKIRT.r} 이상 떨어진 외곽이면 ${EDICT.thrive.far}번), 가운데 거점 골드를 받으면 ${EDICT.thrive.post}번으로 셈. 한 턴 최대 ${EDICT.thrive.turnCap}번`,'이득 건물: 보급고, 공병대 기지, 대장간, 왕실 은행, 세관. 본부 근처의 건물도 세지만 외곽 효과는 외곽의 건물에만 붙음',`외곽 효과 +${Math.round((OUTSKIRT.k-1)*100)}% → +${Math.round(EDICT.thrive.pow*100)}% (왕실 은행·세관은 그대로)`, `매 턴 시작(다른 수입 전) 보유 골드의 ${pct(EDICT.thrive.rate)} 이자(최대 ${EDICT.thrive.cap}G, 반올림, 총동원 중에도 지급)`,grown(EDICT.thrive,`${EDICT.thrive.grow.per}번`,'외곽 효과 +')+`. 이자의 최대도 ${EDICT.thrive.grow.cap}G씩 늘어남`);
 Q('monarch',`패권, 방위, 부흥 정책 ${MONARCH.need}종을 모두 완료하면 달성. 정책은 한 라운드에 하나씩만 완료할 수 있음. 다른 칙령은 세지 않음`,`완료한 정책 1종마다 출격하는 왕실 보병의 기본 공격력과 체력 +${Math.round(MONARCH.buff*100)}% (최대 ${MONARCH.need}종, +${Math.round(MONARCH.buff*MONARCH.need*100)}%, 반올림 없음)`,`완료 시 총동원령 왕실 보병이 ${TACTICS.muster.count}명 → ${TACTICS.muster.count+MONARCH.more}명 (켜 둔 채 완료하면 모자란 ${MONARCH.more}명이 바로 가운데 길에 배치)`,`완료 후 출격한 왕실 보병은 스킬 '왕명 집행' 획득: 몸 사이 거리 ${MONARCH.skill.decree.r} 안 같은 길의 적 유닛 중 체력+방어막이 최대 체력의 ${Math.round(MONARCH.skill.decree.hpRate*100)}%보다 적은 적 1명을 즉시 처치하고 체력 ${MONARCH.skill.decree.heal} 회복(회복 굴림)`,`여럿이면 최대 체력이 큰 적, 같으면 가까운 적. 건물·설치물·본부·드래곤·비늘갉이·환영·은신·공중·설치물 너머·불멸은 제외`);
 Q('manaflow','실제로 얻은 마나만 셈. 최대치를 넘어 사라진 것은 제외',`턴이 시작될 때 마나가 ${MANA_FLOW.below} 이하이면 ${MANA_FLOW.mana}을 더 얻음`);
 Q('condense','한 번에 가지고 있는 마나로 셈',`쓸 수 있는 주문이 ${SPELL_MAX}종류에서 ${CONDENSE.spells}종류로 늘어남`);
 Q('nokill',`비전투 주문: ${PEACE.calm.map(k=>P[k].name).join(', ')}`,`직접 피해 주문(${PEACE.harm.map(k=>P[k].name).join(', ')})을 쓰면 0회부터 다시 셈. 그 밖의 불이익은 없음`,'1회용 주문도 똑같이 셈. 교역소의 주문은 어느 쪽도 아님',`'${P.modgate.name}'을 쓰지 않은 채 직접 피해 주문을 쓰면 그 주문은 사라짐`);
 Q('nonlethal',`진행하는 동안 비전투 주문의 마나 -${pct(PEACE.cut)}. 완료하면 -${pct(PEACE.cutDone)}`,`비전투 주문은 같은 속성을 이어 써도 마나가 +${pct(PEACE.ease.rate)}씩, 최대 +${pct(PEACE.ease.max)}까지만 늘어남`,`완료하면 쓸 수 있는 주문이 ${PEACE.spells}종류로 늘고, 아군 유닛이 적 건물과 설치물에 주는 피해 +${Math.round((PEACE.raze-1)*100)}%`,`완료한 뒤에도 직접 피해 주문(1회용 포함)을 쓰거나 그만두면 영구 실패: 효과가 모두 사라지고 ${secs(PEACE.fine.time)} 동안 과부하가 ${PEACE.fine.heat}단계 높아짐. 가진 마나는 줄지 않음`,`마나 최대치 ${PEACE.mana}는 실패해도 돌아오지 않음`);
 Q('stars','행성 6종(수성, 금성, 화성, 목성, 토성, 달) 중 서로 다른 3종 이상을 완성해 둔 채로 턴이 시작되면 완료',`소행성 고리: 모든 행성 건물(달, 천왕성, 해왕성 포함) 둘레를 소행성 ${ASTEROID.n}개가 반지름 ${ASTEROID.r}로 돌며 닿는 적에게 피해 ${ASTEROID.dmg}`,`사랑의 금성의 공격력이 ${B.icespire.atk} → ${B.icespire.star.atk}, 체력이 ${B.icespire.hp} → ${B.icespire.hp+B.icespire.star.hp}으로 오르고 겹침 피해 감소가 해제됨`);
 Q('align','필요한 행성: 수성, 금성, 화성, 목성, 토성, 달','이어지지 않은 턴이어도 됨');
 Q('cosmos','필요한 행성: 수성, 금성, 화성, 목성, 토성, 달, 천왕성, 해왕성','모두 완성해 둔 채로 턴이 한 번 시작되면 완료');
 Q('pension','모든 연금술 공방에 쌓인 중첩의 합으로 셈. 꺼내거나 공방이 부서져도 센 수는 남음',`완료하는 순간과 매 턴 시작에 모든 공방이 중첩 1당 ${B.workshop.vault.shield}의 보호막(최대 ${B.workshop.vault.shieldMax})을 얻음`,'목성의 보호막과는 겹치지 않고 큰 쪽만 적용되며, 골드를 꺼내면 보호막도 사라짐');
 Q('alchgold','연금 보장을 진행하는 동안 꺼낸 골드도 함께 셈',`모든 연금술 공방에서 꺼낼 때 받는 골드가 중첩² × ${B.workshop.vault.rate}에서 중첩² × ${B.workshop.vault.gold}로 2배 증가`);
 const wild=`쓰러질 때까지 우리가 준 피해가 최대 체력의 ${pct(DRAKE.share)}를 넘으면 셈. 마지막에 누가 쓰러뜨렸는지는 상관없음`,wildDmg='유닛, 건물, 주문, 스킬, 화상의 피해를 모두 세고, 실제로 줄어든 체력만 셈';
 Q('drakestudy',`${QUESTS.drakestudy.round}라운드 준비 시간에 저절로 시작됨. 어느 쪽 둥지의 비늘갉이든 됨`,wild,wildDmg,'이미 전장에 있는 길들인 새끼 용도 바로 강해짐');
 Q('azureflame',`'${QUESTS.drakestudy.name}'을 완료하기 전에 쓰러진 용은 세지 않지만, 살아 있는 용에게 이미 준 피해는 셈`,wild,wildDmg,`푸른 불꽃: 주문을 쓰기 직전의 마나가 ${DRAKE.azure.mana} 이상이면 ${DRAKE.azure.spells.map(k=>P[k].name).join(', ')}에 적용. 점화와 화상에는 적용되지 않음`);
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
 sapper:['건설을 빠르게 하고 본부를 수리',`같은 길의 ${U.sapper.fix.r} 안에 짓는 중인 구조물이 있으면 우선 참여해 진행 속도 +${pct(U.sapper.fix.boost)} (건물당 1명)`, `짓는 중인 구조물이 없으면 다친 본부를 1초에 체력 ${perSec(U.sapper.fix.hp/PACE)} 회복 (동시 최대 ${U.sapper.fix.maxBase}기)`,'고칠 것이 없으면 전진하고, 사거리 안에 적이 있으면 먼저 싸움'],
 knight:['스킬: 뭉친 적을 뚫고 돌진',`스킬: 앞의 적이 ${U.knight.skill.dash.least}명 이상이면 최대 ${U.knight.skill.dash.len}까지 돌진해, 지나간 적 유닛 모두에게 피해 ${U.knight.skill.dash.dmg}`,'적 설치물은 뚫지 못하고, 위치 사수로 멈춘 동안에는 쓰지 않음',`공격받을 때마다 피해 ${U.knight.armor} 감소. 주문과 스킬에는 적용되지 않음`],
 wagon:['근접 유닛을 태우고 적진까지 달림',`배치한 근접 유닛을 끌어다 놓으면 ${U.wagon.cargo.most}명까지 탐. 탄 유닛은 따로 출격하지 않고, 빈 마차는 출격하지 않음`,'배치 범위 밖에 놓은 위치 사수 깃발에 닿으면 자동으로 내림 (배치 범위 안의 위치 사수는 지나침)','달리는 마차를 누르면 바로 내림',`내린 병사는 ${U.wagon.cargo.raid} 안의 이득 창출 건물을 우선해 적 건물부터 공격하고, 마차는 다음 턴에 다시 출격`,`적 설치물에 막히거나, 적 본부에서 ${U.wagon.cargo.edge} 떨어진 곳에 닿으면 저절로 내림`,'마차가 부서져도 병사가 체력 손실이나 기절 없이 내림','공격하지 않고, 아랫길로는 갈 수 없음'],
 jester:['적이 쓴 스킬을 흉내 내 복제하거나 되돌려 줌','공격하지 않고, 적과 거리를 두고 춤춤. 춤에는 아무 효과가 없음',`조롱의 거울: ${U.jester.jest.r} 안에서 적 유닛이 스킬을 쓰면 발동. 재사용 대기 ${sec(U.jester.jest.rest)}`,'회복, 방어막 같은 이로운 스킬은 가장 가까운 아군 유닛(없으면 광대)에게 복제',`피해, 기절 같은 해로운 스킬은 시전자의 환영상이 나타나 그 적에게 똑같이 씀. 피해와 효과의 시간은 ${pct(U.jester.jest.rate)}이고, 주변의 적도 맞음. 원래 스킬을 막지는 못함`,`흉내 낼 수 없는 이로운 스킬은 방어막 ${U.jester.jest.shield}로 바뀜`,'광대가 여럿이어도 스킬 하나에는 가장 가까운 하나만 반응',`숲속 교역소에서 물건을 사거나 용의 알이 본부에 도착할 때마다 ${pct(U.jester.found)} 확률로 해금`],
 crusher:['적의 보호막을 부수는 중갑 전사',`보호막(속성 보호막 포함)에 피해 ×${U.crusher.sunder}. 남는 피해는 체력에 그대로 들어감`,`스킬: 땅을 내리쳐 앞쪽 길이 ${U.crusher.skill.slam.r}의 부채꼴 안 적에게 피해 ${U.crusher.skill.slam.dmg}과 균열. 보호막이 있는 적이 닿아야 사용`,`균열: ${sec(U.crusher.skill.slam.fissure.time)} 동안 보호막 ${pct(1-U.crusher.skill.slam.fissure.cut)} 감소. 새로 얻는 보호막도 줄고, 끝나도 되돌아오지 않음`,`보호막을 가진 적을 맞힐 때마다 방어막 ${U.crusher.skill.slam.gain}을 ${sec(U.crusher.skill.slam.time)} 동안 얻음`,'공중 유닛과 본부는 스킬에 맞지 않음'],
 catapult:['건물과 본부에 큰 피해, 뭉친 적에게도 피해',`건물을 칠 때만 사거리 ${Math.round(U.catapult.siegeFar)} (유닛·설치물·본부·드래곤은 ${Math.round(U.catapult.range)})`,`맞은 적에게서 ${U.catapult.rubble.r} 안의 다른 지상 유닛에게도 같은 피해 ${U.catapult.atk*U.catapult.rubble.rate}`,`건물과 본부에 ${U.catapult.siege}배 피해. 설치물에는 적용되지 않음`],
 siegetower:['멀리서 구조물만 부수는 거대한 탑',`건물, 설치물, 본부만 공격하고 적 유닛은 무시함`,`공격하면 ${sec(U.siegetower.volley.fall)} 뒤, 겨눈 것을 가운데로 길을 따라 포탄 ${U.siegetower.volley.n}개가 한 줄로 떨어짐. 포탄마다 반지름 ${U.siegetower.volley.r}에 피해 ${U.siegetower.atk}`,`스킬: 과열 포격. 주변 ${U.siegetower.skill.overheat.seek} 안에 보이는 적 건물 모두에 포탄이 수직으로 떨어져 피해 ${Math.round(U.siegetower.atk*U.siegetower.skill.overheat.rate)}`,'보이는 적 건물이 없으면 에너지가 가득 찬 채로 기다림. 설치물과 본부는 과열 포격에 맞지 않음',`본부가 이번 게임에서 얻은 체력의 ${pct(U.siegetower.grown)}만큼 체력이 늘어남`,'얻은 체력은 공병대 기지로 늘어난 것과 회복한 것을 모두 셈'],
 commander:['스킬: 주변 아군을 잠시 강하게 만듦',`스킬: ${sec(au.time)} 동안 주변 ${au.r} 안의 아군이 공격 속도 +${pct(au.haste)}, 공격으로 받는 피해 ${pct(1-au.guard)} 감소`,'여러 명이어도 효과는 겹치지 않음'],
 king:['보병을 이끌고 출격','턴이 지날 때마다 함께 나오는 보병이 1명씩 늘어남'],
 marshal:['맞을수록 강해지고, 적을 처치하면 회복',`공격받을 때마다 공격력 +${U.marshal.rage}. 쓰러지면 처음부터`,`적 유닛을 처치하면 체력을 모두 회복하고, 주변 기사의 체력을 ${U.marshal.rally.hp} 회복`,alone],
 artisan:['모든 아군 구조물과 본부를 수리',`같은 길의 ${U.artisan.tend.r} 안에서 다친 건물과 설치물을 찾아가 1초에 체력 ${perSec(U.artisan.tend.hp/PACE)} 회복`,`수리 중인 공격 건물은 공격 속도 +${pct(U.artisan.tend.haste)} (건물당 1명)`,'구조물이 멀쩡하면 본부를 고치고, 둘 다 멀쩡하면 전진','근처에 장인 배치가 켜진 빈 대장간이 있으면 대기나 위치 사수 중에도 들어가 일함'],
 mastersmith:['몸 둘레를 태우는 불의 고리와 불 뿜기를 가진 장인 영웅',`패시브 불의 고리: 실제 ${secs(U.mastersmith.ring.every)}마다 주변 ${U.mastersmith.ring.r} 안의 적 유닛(공중·환영·비늘갉이 포함)에게 화염 피해 ${U.mastersmith.ring.dmg}과 화상 (건물·본부·드래곤 제외)`,`불 뿜기를 시작할 때마다 고리 범위가 ${U.mastersmith.ring.grow}씩 커져 최대 ${U.mastersmith.ring.max}까지 유지됨 (유닛별 적용, 새로 출격하면 ${U.mastersmith.ring.r}부터)`,`기름 웅덩이 안의 지상 적은 고리와 화상 피해 +${pct(P.oil.burn-1)}`,'침묵·기절·수면·상대 무효화 영역 안에서는 고리가 꺼짐 (이미 걸린 화상은 이어짐)',`스킬: ${sec(br.time)} 동안 앞쪽의 적 유닛과 구조물에게 피해 ${br.dmg}씩 ${times(br)} (화상 없음)`,'불을 다 뿜으면 장인 아이템 하나를 만듦','본부와 드래곤은 맞지 않음'],
 royal:['치명타 확률이 높은 보병','총동원령으로만 받음. 출격한 턴에는 본부가 공격하지 못함',`완료한 정책 1종마다 출격 시 기본 공격력·체력 +${Math.round(MONARCH.buff*100)}% (최대 +${Math.round(MONARCH.buff*MONARCH.need*100)}%)`,`군주론 완료 후 출격하면 에너지와 스킬 '왕명 집행' 획득: 몸 사이 거리 ${MONARCH.skill.decree.r} 안 같은 길의 적(체력+방어막 < 최대 체력 ${Math.round(MONARCH.skill.decree.hpRate*100)}%) 1명 즉시 처치, 자신 체력 ${MONARCH.skill.decree.heal} 회복(회복 굴림)`],
 tower:['적을 한 명씩 빠르게 공격'],
 bombard:['사거리 무제한으로 맵 전역을 포격',`에너지가 가득 차면(${sec(B.bombard.bomb.every)}) 범위 ${B.bombard.bomb.splash}에 피해 ${B.bombard.bomb.dmg} 폭발 포탄 발사`,'척후병이 찾은 적 건물(고가 우선) → 시야 안의 적 건물/설치물 → 락온된 적 본부 → 적 유닛 밀집 지점 순으로 조준',`적 본부가 ${sec(B.bombard.bomb.lock.on)} 동안 끊기지 않고 보이면 락온되고, ${sec(B.bombard.bomb.lock.off)} 동안 보이지 않으면 풀림. 본부에는 피해의 ${pct(B.bombard.bomb.lock.rate)}만 줌`,'진영당 1채만 건설 가능','명중 굴림이 적용되며, 표시가 남은 건물이 이미 사라졌으면 떨어진 뒤 표시가 지워짐'],
 mortar:['멀리 모인 지상 적을 박격포로 포격',`사거리 ${B.mortar.mortar.min}~${B.mortar.mortar.max}(가운데 길 +${MID_REACH}). ${secs(B.mortar.mortar.every)}마다 ${secs(B.mortar.mortar.fall)} 뒤 범위 ${B.mortar.mortar.r}의 지상 적에게 피해 ${B.mortar.mortar.dmg}`,`최소 사거리 ${B.mortar.mortar.min} 안에 지상 적이 있으면 '사각'으로 멈춤. 공중 유닛·건물·본부 제외(걷는 요새는 피격)`],
 ironcloud:['두 거점에 6발의 강철 포격을 퍼부음',`에너지가 가득 차면(${secs(B.ironcloud.cloud.every)}) 윗길·가운데 길 거점 중 지상 적이 많은 곳에 ${B.ironcloud.cloud.n}발 포격 (반경 ${B.ironcloud.cloud.r}, 피해 ${B.ironcloud.cloud.dmg})`,'한 유닛은 한 번의 포격에 1발만 맞음 (빗나가도 1발로 셈). 공중·건물·본부 제외(걷는 요새는 피격)'],
 cannon:['멀리서 여럿에게 피해',`맞은 적에게서 ${B.cannon.splash.r} 안의 다른 적에게도 같은 피해`,'사거리가 가장 김',ground],
 furnace:['적의 발밑에 용암 웅덩이를 만듦',`용암 덩이가 떨어지면 피해 ${B.furnace.pool.hit}, 웅덩이는 ${sec(B.furnace.pool.time)} 동안 ${sec(B.furnace.pool.every)}마다 피해 ${B.furnace.atk}과 화상`,burn,ground],
 supply:['매 턴 골드를 얻음',`매 턴 시작에 ${B.supply.income}골드`,far(more(B.supply.income)+'골드')],
 royalbank:['보유한 골드에 이자를 지급',`매 턴 시작 시 현재 보유 골드의 ${pct(B.royalbank.interest)}를 이자로 받음 (상한 없음)`,far(`이자율 ${pct(B.royalbank.interest*OUTSKIRT.k)}`),'진영당 1채만 건설 가능'],
 customs:['본부로 금화 수레를 보내 거리에 비례해 골드 획득',`매 턴 시작 시 상단 수레(체력 ${B.customs.customs.hp})가 본부로 출발`, `도착 시 직선 거리 100당 ${B.customs.customs.per}골드 (외곽 효과와 별개)`, `도중에 파괴되면 상대가 보상의 ${pct(B.customs.customs.loot)}를 약탈`,`원정 수레 강화: ${B.customs.up.round}라운드부터 정보 창에서 한 번 (${B.customs.up.cost}골드, 라운드 중에는 ${Math.round(B.customs.up.cost*RUSH_PRICE/100)}골드). 체력 +${B.customs.up.hp}, 되돌릴 수 없음`,`강화하면 다음 턴 시작부터 상단 수레 대신 징발 수레(체력 ${B.customs.up.tribute.hp})가 같은 길의 가장 먼 아군 전선까지(최대 거점까지) 다녀오고, 다녀온 가장 먼 지점과 본부의 직선 거리 100당 ${B.customs.up.tribute.per}골드. 도중에 파괴되면 그때까지 쌓인 보상의 ${pct(B.customs.up.tribute.loot)}를 약탈당함`, '진영당 1채만 건설 가능'],
 cart:['세관에서 본부로 가는 금화 수레','공격하지 않으며 본부에 도착하면 골드를 주고 사라짐','상대가 파괴하면 보상의 일부를 약탈당함'],
 tribute:['강화한 세관에서 전선(최대 거점)까지 다녀오는 수레','공격하지 않으며 본부로 귀환하면 다녀온 최대 거리에 비례해 골드를 줌','상대가 파괴하면 현재까지 쌓인 보상의 일부를 약탈당함'],
 commandpost:['같은 길 최전방 아군 무리에게 상황별 주문을 자동 시전',`에너지가 가득 차면(${sec(B.commandpost.command.every)}) 최전방 아군 무리 상황을 판단해 발동`,'아군이 소수이고 근접 전투 중: 휠윈드 2회 (1기면 연속 2회)','치열한 전투 중 불리하면 방패 들기, 유리하면 돌격 진형','비전투 중 위치 사수가 아니면 전력 질주, 위치 사수 중이면 뒤쪽 아군에게 전력 질주','모든 조건에 해당되지 않으면 무작위 주문 시전 · 길목당 1채 제한'],
 greatgate:['공중 유닛까지 막는 초대형 성문',`피해를 받을 때마다 ${B.greatgate.armor} 감소`,`${sec(B.greatgate.boil.every)}마다 주변 ${B.greatgate.boil.r} 안의 지상 적에게 끓는 기름(피해 ${B.greatgate.boil.dmg}, ${sec(B.greatgate.boil.slow)}간 이동속도 -${pct(1-B.greatgate.boil.rate)})`,'진영당 1채만 건설 가능'],
 leadtower:['두꺼운 납판으로 마력을 차폐하는 주문 방어 건물','같은 길에 최대 2채까지 배치 가능하며 에너지 바(0~100)를 공유(2채면 충전 속도 1.5배)',`적 마나 주문(소모 마나 × ${B.leadtower.lead.manaMul})·비마나 주문(+${B.leadtower.lead.spellFlat})·유닛 스킬(+${B.leadtower.lead.skillFlat})에 해당 길 아군이 피격될 때 시전 1회당 1번 충전`,'에너지 100 도달 시 다음 턴 해당 길 출격 유닛 전체에게 1체력 특수 차폐막 부여','1채: 마법(주문·스킬) 피해·CC 완전 면역, 물리·속성 기본 공격 1회 피격 시 해제','2채 공유: 속성 기본 공격까지 완전 면역(순수 물리 공격 1회 피격 시에만 해제)'],
 engineer:['매 턴 본부의 체력을 늘림',`매 턴 시작에 본부의 체력과 최대 체력 +${B.engineer.baseHp}`,far('본부 체력 +'+more(B.engineer.baseHp)),'기지가 부서져도 늘어난 체력은 유지되고, 여러 채면 겹침'],
 school:['종자를 기사로 키움',`같은 길의 ${B.school.drill.r} 안에 있는 종자를 받아, 다음 턴에 기사로 내보냄`,`최대 ${B.school.drill.cap}명까지 받음`],
 smithy:['턴이 끝날 때 확률이 쌓여 아이템 완성',`매 턴 종료 시 완성 확률이 +${B.smithy.work.solo}% (장인 투입 시 +${B.smithy.work.crew}%) 쌓이고, 성공하면 장인 아이템 완성 후 0%로 초기화`,far(`턴당 증가 +${B.smithy.work.solo*OUTSKIRT.k}% (장인 투입 시 +${B.smithy.work.crew*OUTSKIRT.k}%)`),'장인 없이도 천천히 돌아가고, 정보 창에서 장인 배치를 켜거나 끌 수 있음'],
 wall:['지상의 적을 막음','아군은 지나가고, 공중 유닛은 넘어감'],
 rampart:['공중 유닛까지 막는 튼튼한 벽',`피해를 받을 때마다 ${B.rampart.armor} 감소`],
 rush:['아군이 저지 불가 상태로 매우 빨라짐',`${sec(P.rush.time)} 동안 범위 안의 아군 이동 속도 ${P.rush.speed}배`,'효과 중 기절, 속박, 빙결 감속을 무시함'],
 charge:['아군의 공격력이 잠시 늘어남',`${sec(P.charge.time)} 동안 공격력이 근접 유닛은 1R +${P.charge.atk.near[0]} / 2R +${P.charge.atk.near[1]} / 3R +${P.charge.atk.near[2]}, 원거리 유닛은 1R +${P.charge.atk.far[0]} / 2R +${P.charge.atk.far[1]} / 3R +${P.charge.atk.far[2]}`,'공격력이 낮은 유닛이 많을수록 좋음. 겹치지 않음'],
 taunt:['아군 1명이 주변 적의 공격을 끌어옴',`가장 가까운 아군 1명에게서 ${P.taunt.pull} 안, 같은 길의 적 유닛이 ${sec(P.taunt.time)} 동안 기본 공격으로 그 유닛만 노림`,`도발한 유닛은 ${sec(P.taunt.time)} 동안 받는 모든 피해 ${pct(1-P.taunt.guard)} 감소`,'걸릴 적이 없으면 주문을 쓰지 않음. 방해 효과가 아니며 공중 유닛도 걸림','도발한 유닛이 쓰러지거나 은신하면 바로 풀림. 위치 사수 중인 적은 자리 지키며 사거리 안의 도발 유닛을 우선 공격'],
 firearrow:['아군 원거리 유닛이 불화살을 쏨',`범위 ${P.firearrow.r} 안의 아군 원거리 유닛이 실제 ${sec(P.firearrow.time)} 동안 화염 속성 공격으로 화상을 입힘`,`화상의 피해는 ${sec(PACE)}마다 ${BURN.dmg}, 구조물과 본부에는 ${BURN.raze}. 빙결에 걸린 적에게 ${BURN.vsChill}배`,'기름 웅덩이 안의 지상 적에게는 화염·화상 피해가 더 크게 들어감'],
 fortress:['쇠뇌탑이나 대포가 일어서서 적 본부로 돌격',`완성된 아군 쇠뇌탑·대포 1채가 실제 ${secs(P.fortress.shake+P.fortress.rise)} 동안 일어서서 기본 속도의 ${pct(P.fortress.speed)}로 적 본부까지 전진`,'적 유닛은 지나치며 쏘고, 앞을 막는 적 설치물과 본부 앞에서 멈춰 쏨 (대포 주변 피해는 본부 제외)','적 유닛·본부·공격 건물의 표적이 되며, 기절·속박·빙결·밀치기·무효화에 걸리지 않음','원래 자리는 바로 비고 팔거나 재건·용의 허물로 되살릴 수 없음'],
 demolish:['아군 건물 1채를 폭파해 주변 적을 타격',`완성된 아군 건물 1채(설치물·본부·걷는 요새 제외)를 실제 ${secs(P.demolish.delay)} 뒤 폭파`,`폭파 시 범위 ${P.demolish.blast} 안의 적 유닛 모두(공중·은신·길 무관)에게 남은 체력만큼 주문 피해 (최대 ${P.demolish.cap}, 저항 굴림 적용)`,'골드 환급·재건·용의 허물·상대 파괴 집계에서 제외. 대기 중 판매 불가, 무효화로 취소 가능'],
 truce:['길 하나의 모든 전투를 잠시 멈춤',`가장 가까운 길 하나에 실제 ${sec(P.truce.time)} 동안 휴전 선언`,'그 길의 유닛·건물·설치물은 공격·스킬 금지, 모든 피해 0. 본부와 드래곤은 다른 길의 적과 그대로 싸움','적 앞에서는 지나치지 않고 멈춰 대기. 무효화로 사라지지 않음'],
 heir:['표식 유닛이 쓰러지면 능력치를 아군에게 승계',`아군 유닛 1명에게 표식을 남김. 쓰러지면 같은 길 ${P.heir.pass} 안의 가장 가까운 아군 1명이 최대 체력(현재 체력도 증가)과 공격력(일시 효과 제외)을 물려받음`,'물려받은 능력치는 다시 넘어가지 않으며, 투석기의 건물 3배 피해도 적용되지 않음','환영·수송 마차·수레·관측 구체·공성탑·용 제외'],
 wasteland:['우리 쪽 길을 황무지로 만들어 적 보급을 끊음',`윗길·가운데 길 중 가까운 길의 우리 절반을 실제 ${sec(P.wasteland.time)} 동안 황무지로 만듦`,`황무지 안 적 유닛의 회복·방어막·에너지 ${pct(1-P.wasteland.cut)} 감소, 실제 ${sec(P.wasteland.every)}마다 공격력 -${pct(P.wasteland.step)} (최대 -${pct(P.wasteland.cap)})`,'가운데 거점의 턴 시작 골드·탈환 보상·중첩 진행 정지. 그 길의 아군 보급고·왕실 은행·세관도 골드 수입 정지'],
 convert:['적의 이득 건물을 영구히 우리 것으로 전환',`시야에 보이는 완성된 적 이득 건물(세관 포함) 1채에 실제 ${secs(P.convert.pray)} 동안 기도를 걸어 빼앗음`,`상대 유닛이 같은 길 건물 앞뒤 ${P.convert.breakR} 안에 ${secs(P.convert.breakT)} 머물거나 무효화에 지워지면 끊김 (횟수·골드 미복구)`,'한 번에 1채만 기도 가능하며, 한 번 쓴 뒤에는 팔 수 없음','보급고·왕실 은행·공병대 기지·기도실·목자의 탑·토성·해왕성은 원래 효과를 유지하고, 나머지는 매 턴 가격의 '+pct(P.convert.rate)+' 골드 지급. 외곽 효과·재건·판매·이동 제외'],
 talion:['아군 유닛이 받은 공격 피해를 절반씩 되돌려 줌',`범위 ${P.talion.r} 안 아군 유닛 모두에게 실제 ${sec(P.talion.time)} 동안 반사 부여`,`명중 굴림 공격의 절반만 받고 절반을 돌려줌 (공격 1회당 최대 ${P.talion.cap}, 적 본부에는 반사 없음)`,'가시관과 겹치면 더 큰 피해만 적용. 정화·침묵·무효화로 풀리지 않음'],
 deathless:[sec(P.deathless.delay)+' 뒤 유닛의 체력이 1 아래로 내려가지 않는 뜰을 만듦',`범위 ${P.deathless.r}에 실제 ${secs(P.deathless.delay)} 뒤 피어나 ${secs(P.deathless.hold)} 동안 지속`,'뜰 안의 유닛(아군·적 모두)은 체력이 1 아래로 내려가지 않음. 자폭·희생·공양 제단·포식은 그대로 일어남','무효화로 기다리는 씨앗과 생긴 뜰을 모두 지울 수 있음'],
 gatekeeper:['쓰러지면 작은 영원의 뜰 씨앗을 남김',`사망 능력: 쓰러진 자리에 씨앗을 남겨 실제 ${secs(U.gatekeeper.garden.delay)} 뒤 범위 ${U.gatekeeper.garden.r}의 작은 영원의 뜰이 ${secs(U.gatekeeper.garden.hold)} 동안 피어남`,'장송 사제 곁에서는 지속 시간 연장. 침묵 중 사망·환영·철수는 발동하지 않음'],
 shield:['아군이 방어막을 얻음',`범위 안의 아군마다 방어막 ${P.shield.amount}. 시간 제한 없음`,'겹치지 않고 다시 채워짐'],
 whirl:['근접 유닛 1명이 돌며 주변을 벰',`모두 ${P.whirl.hits}번, 주변의 적 유닛 모두에게 공격력의 ${pct(P.whirl.rate)} 피해. 공격이 빠른 유닛일수록 빨리 돎`,`도는 동안 이동 속도 +${pct(P.whirl.speed-1)}, 치명타 확률 +${pct(P.whirl.crit)}, 공격받을 때 빗나갈 확률 +${pct(P.whirl.dodge)}`,'구조물에는 피해가 없고, 기절하거나 잠들면 끝남'],
 oil:['지상의 적을 느리게 하는 기름',`${sec(P.oil.time)} 동안 안에 있는 지상의 적이 ${pct(1-P.oil.slow)} 느려지고, 화염 피해(화상·전장 용광로·명장의 불 뿜기와 불의 고리 포함)를 ${pct(P.oil.burn-1)} 더 받음`,`움직이는 지상 적은 ${sec(P.oil.trip.every)}마다 ${pct(P.oil.trip.rate)} 확률로 넘어져 ${sec(P.oil.trip.stun)} 기절 (웅덩이당 1명 최대 1번)`],
 net:['적을 묶어 움직이지 못하게 함',`본부에서 날아가 적 1명과 ${P.net.blast} 안의 적을 모두 ${sec(P.net.time)} 묶음. 멀수록 늦게 도착`,'그물을 쏜 쪽 유닛은 직접 맞은 적 → 함께 묶인 가까운 적 순으로 우선 공격 (사거리 밖 '+P.net.chase+'까지 추격, 위치 사수·투석기는 사거리 안만)','묶인 적도 공격은 할 수 있음','공중 유닛은 땅에 떨어져 근접 유닛에게도 맞음'],
 // 성국
 templar:['큰 방패를 든 튼튼한 병사'],
 pilgrim:['거점을 지나면 골드와 신앙심을 얻음',`길목 거점을 통과하면 ${U.pilgrim.alms.gold}골드와 신앙심 ${U.pilgrim.alms.faith}`,`한 턴에 ${U.pilgrim.alms.most}명까지, 한 명이 한 번만. '${QUESTS.pilgrimway.name}'을 완료하면 ${QUESTS.pilgrimway.most}명까지`],
 martyr:['쓰러지면 아군을 회복시키고 적을 속박 (사망 능력)',`쓰러지면 주변 ${U.martyr.relic.r} 안에서 많이 다친 아군 ${U.martyr.relic.n}명까지 체력 ${U.martyr.relic.hp} 회복`,`같은 범위의 적 유닛 모두 ${sec(U.martyr.relic.root)} 속박. 움직이지 못하지만 공격은 함`,`'${P.sacrifice.name}'으로 바치거나 포식당해도 발동함`],
 apostate:['강하지만, 무덤을 쓰지 않으면 적이 되어 일어남',`쓰러지고 ${sec(U.apostate.sin.wait)} 안에 무덤을 쓰지 않으면 체력 ${pct(U.apostate.sin.hp)}로 적이 되어 일어남`,`쓰러지면 주변 ${U.apostate.sin.r} 안의 사령술사와 무덤 기사의 에너지 +${U.apostate.sin.energy}`,'둘은 이 무덤부터 씀',`'${P.raise.name}'는 발동까지 ${sec(P.raise.delay)}가 걸려 배신을 막지 못함`,'침묵에 걸린 채 쓰러지거나 제물로 바쳐지면 에너지를 주지 않고 배신하지도 않음','일어난 배교자는 한 번만 싸우고, 라운드가 끝나면 남은 배신은 취소됨'],
 graveknight:['스킬: 무덤을 삼켜 회복하고 강해짐',`스킬: 주변 ${U.graveknight.skill.devour.r} 안의 무덤 하나를 없애 체력 ${U.graveknight.skill.devour.hp} 회복, 공격력 +${U.graveknight.skill.devour.atk}`,`공격력은 +${U.graveknight.skill.devour.most}까지 쌓이고, 쓰러지면 사라짐`,`우리 ${U.apostate.name}의 무덤을 먼저 쓰고, 더 강해지거나 회복할 것이 없어도 씀`,'언데드라서 성불과 퇴치의 피해를 받음. 아군의 성불도 맞음'],
 pope:['스킬: 주변 아군을 모두 회복',`스킬: 주변 ${U.pope.skill.absolve.r} 안의 아군 모두 체력 ${U.pope.skill.absolve.hp} 회복, 기절과 속박과 빙결을 풂`,`가진 신앙심 100마다 회복량 +${U.pope.skill.absolve.per}, 최대 ${U.pope.skill.absolve.most}`],
 casket:['쓰러지면 강한 악마가 나옴 (사망 능력)',`쓰러진 자리에서 악마가 나옴. 체력 ${U.fiend.hp}, 공격력 ${U.fiend.atk}, 공격 간격 ${sec(U.fiend.cd)}`,`악마는 ${sec(U.fiend.bound)} 동안 가만히 있다가(받는 피해 +${pct(U.fiend.boundVuln-1)}) 싸우기 시작하고, 그 뒤 ${sec(U.fiend.span)}가 지나면 사라짐. 가만히 있는 동안에도 공격받음`,'악마는 한 번에 1기뿐. 새로 나오면 먼저 있던 악마는 사라짐',`'${P.sacrifice.name}'으로 바치거나 포식당하면 원하는 때에 꺼낼 수 있음`],
 silentmonk:['쓰러지면 주변 적을 침묵시킴 (사망 능력)',`쓰러지면(역병·희생·포식 포함) 몸 사이 거리 ${U.silentmonk.hushDeath.r} 안의 적 유닛 모두가 실제 ${secs(U.silentmonk.hushDeath.time)} 침묵`,'공중·은신 포함, 건물·본부·드래곤 제외. 남은 침묵 시간이 더 길면 유지','환영·철수·침묵 중에는 발동하지 않음'],
 dirgepriest:['주변 아군의 사망 능력을 강화',`범위 ${U.dirgepriest.dirge.r} 안에서 다른 아군의 사망 능력이 발동하면 강해짐 (중첩 불가)`,'순교자: 회복 2회·속박 2배 / 광신도: 적 유닛에만 절반 피해 추가 폭발 / 봉인된 궤: 악마 체력 +50% / 성물함: 복제 +1기 / 침묵의 수도자: 침묵 '+sec(U.silentmonk.hushDeath.dirgeTime),'사제가 살아 있고 침묵이 아닐 때만 적용'],
 reliquary:['아군을 먹고 쓰러질 때 복제를 토해 냄 (사망 능력)',`출격 실제 ${secs(U.reliquary.devour.wait)} 뒤 같은 길 ${U.reliquary.devour.r} 안의 가장 가까운 1·2티어 아군을 삼킴 (기절·수면·침묵 시 대기)`,`쓰러지면 먹이의 복제를 체력 ${pct(U.reliquary.devour.cloneHp)}로 토해 냄 (삼킨 지 실제 ${secs(U.reliquary.devour.full)} 경과 시 2기)`,`복제는 실제 ${secs(U.reliquary.devour.decayEvery)}마다 최대 체력의 ${pct(U.reliquary.devour.decay)}를 잃음 (무덤·신앙심·재출격 없음, 광신도 복제 자폭 피해 ${U.reliquary.devour.zealotDmg})`,'한 번에 1기만 가질 수 있으며 살아 있는 동안 출격·판매 불가'],
 fiend:['봉인된 궤에서 나온 악마',`나온 뒤 ${sec(U.fiend.bound)} 동안 움직이지도 공격하지도 못하며 받는 피해 +${pct(U.fiend.boundVuln-1)}`,`깨어난 뒤 ${sec(U.fiend.span)}가 지나면 사라짐`],
 crusader:['목자의 탑에서 나온 영혼',`지금까지 얻은 신앙심의 ${pct(U.crusader.zeal)}만큼 체력이 늘어난 채로 출격`],
 priest:['스킬: 가장 많이 다친 아군을 회복',`스킬: 주변 ${U.priest.skill.heal.r} 안에서 가장 많이 다친 다른 아군의 체력 ${U.priest.skill.heal.hp} 회복`],
 zealot:['적에게 닿으면 자폭 (사망 능력)',`부딪친 적에게 피해 ${U.zealot.atk}, 주변의 다른 적에게 피해 ${U.zealot.splashAtk}. 건물과 본부도 맞음`,'맞아서 쓰러지거나 희생·포식되면 터지지 않음','기절, 수면, 속박 등 이동할 수 없는 동안 받는 공격이 반드시 치명타','공중 유닛에게는 닿지 않음'],
 paladin:['스킬: 자신을 회복하고 주변 아군에게 방어막',`스킬: 자신의 체력 ${U.paladin.skill.self.hp} 회복, 주변 ${U.paladin.skill.self.r} 안의 아군에게 방어막 ${U.paladin.skill.self.shield}`],
 inquisitor:['스킬: 상대가 쓴 주문을 훔침','스킬: 상대가 이번 라운드에 쓴 주문 중 하나를 무작위로 얻어 한 번 쓸 수 있음','이번 라운드가 끝날 때까지 유지되고, 한 번에 하나만 가질 수 있음'],
 necro:['스킬: 무덤에서 해골 병사를 일으킴',`스킬: 주변 ${U.necro.skill.raise.r} 안의 가장 가까운 무덤 하나를 해골 병사로 바꿈`,'어느 진영의 무덤이든 쓸 수 있음',`우리 ${U.apostate.name}의 무덤을 먼저 씀`],
 angel:['날아다니며 멀리서 공격',air],
 seraph:['스킬: 앞쪽에 칼을 떨어뜨림',`스킬: 앞쪽의 적 유닛 모두에게 피해 ${U.seraph.skill.swords.dmg}`,'공중 유닛도 공격할 수 있음',air],
 bahamut:['빛의 숨결로 적을 태우고 아군을 치유',`스킬: 정화의 숨결. 앞쪽 부채꼴의 적 모두에게 피해 ${U.bahamut.skill.radiance.dmg}씩 ${times(U.bahamut.skill.radiance)}, 아군 유닛은 체력 ${U.bahamut.skill.radiance.heal}씩 회복`,'숨결은 피해를 주기 전에 적 유닛의 방어막과 시간이 정해진 이로운 효과를 지움. 기절, 수면, 침묵에 끊김',`성스러운 비늘: 받는 모든 피해 -${pct(U.bahamut.scales.base)}. ${U.bahamut.scales.r} 안에 완성된 아군 건물이 있으면 대신 -${pct(U.bahamut.scales.near)}`,`마지막 축복: 쓰러질 때 ${U.bahamut.blessing.r} 안의 아군에게 방어막 ${U.bahamut.blessing.shield}`,'에너지는 저절로만 참. 공중 유닛도 공격함',alone],
 sixwing:['적 2명을 동시에 쏘고 아군을 날개로 살림',`한 번에 적 ${U.sixwing.multi2}명을 각각 공격(유닛·건물·본부·드래곤 모두 대상, 명중 별도 굴림)`,`여섯 날개: ${U.sixwing.sixWings.r} 안(길 무관)의 아군 유닛이 쓰러질 순간 날개 1개로 체력 ${pct(U.sixwing.sixWings.hpRate)}로 살림 (1회 출격당 1번, 세라핌·소환·부활·복제·환영 제외)`, `타오르는 자: 쓴 날개마다 공격 속도 +${pct(U.sixwing.sixWings.haste)} (침묵 중에도 유지)`,air],
 holyegg:['오래 지키면 세라핌이 부화함',`매 턴 시작에 완성되어 있으면 +1(외곽 +${B.holyegg.egg.out}), ${B.holyegg.egg.need}에 도달하면 ${U[B.holyegg.egg.hatch].name}이 부화해 바로 출격`,'외곽에서는 10번째 턴, 안쪽에서는 15번째 턴에 부화. 부화한 뒤에는 알을 다시 살 수 없음','상대에게 위치와 진행도를 알리지 않음'],
 fallen:['스킬: 앞쪽에 지옥불을 일으킴',`스킬: ${sec(hl.time)} 동안 앞쪽 넓은 곳의 적 유닛에게 피해 ${hl.dmg}씩 ${times(hl)}`],
 statue:['적이 오면 깨어나 직접 싸움',`범위 안에 적이 들어오거나 범위 밖 같은 길 적 유닛에게 기본 공격을 받으면 깨어나 걸어가 때림`, `맞은 적은 ${sec(B.statue.stun)} 기절`, `원래 자리에서 범위 + ${B.statue.wake.leash}보다 멀어지거나 죽거나 은신하면 잊고 돌아가 굳음`, `턴이 시작될 때 굳어 있으면 체력 ${B.statue.wake.heal} 회복`],
 wardstone:['앞쪽 길에 적을 막는 결계를 만듦',`결계의 체력은 ${B.barrier.hp}. ${secs(B.barrier.mend.after)} 동안 피해를 받지 않으면 조금씩 회복`,'자폭 폭발이 결계 뒤의 같은 길 아군과 본부로 번지지 않게 막음','부서지면 다다음 턴에 다시 생김. 결계석이 부서지면 다시 생기지 않음'],
 prayer:['매 턴 신앙심을 얻음',`매 턴 시작에 신앙심 ${B.prayer.faith}`,far('신앙심 '+more(B.prayer.faith))],
 shepherd:['매 턴 성전사의 영혼을 내보냄',`매 턴 시작에 가까운 길로 1명 출격. 체력 ${U.crusader.hp}, 공격력 ${U.crusader.atk}`,far('2턴마다 1기 더 출격(1기·2기 번갈아)'),`체력은 지금까지 얻은 신앙심의 ${pct(U.crusader.zeal)}만큼 더 많음. 신앙심을 써도 줄지 않음`,'영혼은 쓰러져도 무덤과 신앙심을 남기지 않음'],
 heavengate:['근처에서 쓰러진 유닛을 모아 혼혈 천사를 내보냄',`범위 ${B.heavengate.gate.r}(가운데 길 +${MID_REACH}) 안의 아군·적 유닛 ${B.heavengate.gate.need}명이 쓰러지면 ${U[B.heavengate.gate.spawn].name} 1기 출격`,far(`1명당 ${B.heavengate.gate.out}명으로 셈 (반올림 없이 누적)`),'환영, 관측 구체, 해골 병사, 자폭, 공양·희생, 천국의 문에서 나온 천사는 세지 않음',`한 턴 최대 ${B.heavengate.gate.most}기, 이미 내보낸 턴에는 ${B.heavengate.gate.need}까지만 쌓이고 다음 턴 시작에 출격`,'나온 천사는 한 번만 출격하며 무덤과 신앙심을 남기지 않음'],
 ossuary:['매 턴 시작에 주변 무덤으로 아군 건물을 수리',`범위 ${B.ossuary.ossuary.r}(가운데 길 +${MID_REACH}) 안의 가장 싼 무덤(상대 우선, 최대 ${B.ossuary.ossuary.cap}개)을 써서 다친 아군 건물마다 무덤당 ${B.ossuary.ossuary.heal} 회복`,far(`무덤당 회복량이 ${Math.round(B.ossuary.ossuary.heal*OUTSKIRT.k)}으로 증가`),'납골당 자신, 짓는 중인 건물, 설치물(결계 포함), 본부는 고치지 않음','쓴 무덤은 금기된 타락의 무덤 소모로 셈 (신앙심·죄악 미지급)'],
 revivalshrine:['에너지가 차면 가장 강한 아군을 무덤에서 되살림',`실제 ${secs(B.revivalshrine.shrine.every)}마다 에너지가 가득 차면 범위 ${B.revivalshrine.shrine.r}(가운데 길 +${MID_REACH}) 안의 가장 비싼 아군 무덤 1개를 체력 ${pct(B.revivalshrine.shrine.hpRate)}로 되살림`,'상대 무덤, 역병으로 남은 적 무덤, 대기 중인 부활·되살리기 범위 안의 무덤은 고르지 않음','되살아난 유닛은 한 번만 싸우며 다시 쓰러져도 무덤과 신앙심을 남기지 않음','쓴 무덤은 금기된 타락의 무덤 소모로 셈 (신앙심 미사용, 금기 중에도 작동)'],
 censer:['적의 다음 공격을 빗나가게 함',`${sec(B.censer.smoke.every)}마다 범위 ${B.censer.zone}(가운데 길 +${MID_REACH}) 안의 적 유닛 모두에게 죄책감 1`,`죄책감이 ${B.censer.smoke.max}이 되면 그 적의 다음 기본 공격 한 번이 반드시 빗나가고 사라짐`,'스킬과 자폭은 막지 못함','범위가 겹친 향로가 여러 채여도 한 채의 몫만 쌓임'],
 stigmata:['방해에 걸린 적에게 성흔을 새김',`범위 ${B.stigmata.zone}(가운데 길 +${MID_REACH}) 안에서 방해 상태인 적 유닛에게 저절로 새김`,`성흔이 있는 적이 아군 유닛에게 피해를 받으면 성흔이 터지며 추가 피해 ${B.stigmata.brand.dmg}`,`한 적에게 하나만. 터진 뒤 ${sec(B.stigmata.brand.rest)} 동안은 다시 새겨지지 않음. 건물과 주문의 피해로는 터지지 않음`],
 mercywell:['적의 방해가 끝날 때마다 아군을 치유할 물을 모음',`범위 ${B.mercywell.zone}(가운데 길 +${MID_REACH}) 안에서 적 유닛의 방해 효과가 끝나거나 풀릴 때마다 1방울`,`${B.mercywell.drip.need}방울마다 범위 안에서 체력 비율이 가장 낮은 아군 유닛(평균 ${B.mercywell.drip.unit})이나 건물(평균 ${B.mercywell.drip.tower})을 회복`,`다친 아군이 없으면 ${B.mercywell.drip.most}방울까지 모아 둠`],
 chapel:['턴마다 보호막과 회복을 영구히 키움',`매 턴 시작에 완성되어 있으면 우리 진영이 얻는 보호막과 회복 +${pct(B.chapel.devout.up)} (최대 ${B.chapel.devout.max}번, +${pct(B.chapel.devout.up*B.chapel.devout.max)})`,'예배당이 부서져도 쌓인 것은 남음. 본부의 회복에는 적용되지 않음'],
 oathstone:['같은 길의 건물이 부서지는 것을 막아 줌',`부서지려는 성국 건물이 ${sec(B.oathstone.vow.time)} 동안 체력 1로 무적이 됨`,`그 순간 주변 ${B.oathstone.vow.r} 안의 적은 ${sec(B.oathstone.vow.hush)} 동안 침묵에 걸리고 이동 속도 ${pct(B.oathstone.vow.slow)} 감소`,`${sec(B.oathstone.vow.every)}에 한 번. 본부, 설치물, 비석은 지키지 못함`],
 belfry:['종을 울려 아군을 지키고 적의 방해를 이어 줌',`에너지가 1초에 ${perSec(B.belfry.toll.rate)}씩 차고, 같은 길에서 아군이 회복하거나 적이 방해에 걸릴 때마다 ${B.belfry.toll.gain} 더 참 (${sec(B.belfry.toll.rest)}에 한 번)`,`가득 차면 같은 길의 아군 유닛 모두에게 최대 체력의 ${pct(B.belfry.toll.shield)}만큼 방어막. 종루의 방어막끼리는 더해지지 않고 다시 채워짐`,'같은 길의 적에게 걸린 방해 효과의 시간이 처음부터 다시 흐름'],
 cloister:['방해에 걸린 적의 스킬을 막음',`범위 ${B.cloister.zone}(가운데 길 +${MID_REACH}) 안에서 방해 상태인 적이 스킬을 쓰려는 순간 취소시키고, ${sec(B.cloister.quiet.hush)} 침묵과 에너지 ${pct(B.cloister.quiet.drain)} 감소`,`막으면 주변 ${B.cloister.quiet.r} 안의 아군 유닛과 건물이 ${sec(B.cloister.quiet.time)} 동안 최대 체력의 ${pct(B.cloister.quiet.shield)}만큼 속성 피해만 막는 보호막`,`화염, 냉기, 비전 피해에만 쓰이고 보통 공격은 막지 못함. ${sec(B.cloister.quiet.every)}에 한 번`],
 elquine:['자리를 지키는 거대한 얼음 정령',`주변 ${U.elquine.frost.r} 안의 적 유닛은 계속 빙결에 걸림`,`기본 공격에 맞은 적은 ${sec(U.elquine.quell.time)} 기절. 같은 적은 ${sec(U.elquine.quell.rest)}에 한 번만`,'마차와 수레, 비늘갉이, 보스급 유닛은 기절하지 않음',`${sec(P.elquines.upkeep.every)}마다 마나 ${P.elquines.upkeep.mana}를 쓰고, 마나가 ${P.elquines.upkeep.low} 이하가 되면 돌아감`],
 bloodaltar:['같은 길의 출격 유닛을 바쳐 거대한 악마를 부름',`턴 시작에 같은 길로 출격한 아군 유닛을 모두 제물로 바침. 바친 유닛은 쓰러진 것으로 세고, 금기된 타락의 무덤 소모에 1기마다 1씩 더함`,`${sec(B.bloodaltar.rite.wait)} 뒤 '${U.beris.name}' 1기가 출격. 체력 = ${B.bloodaltar.rite.hp} + 바친 유닛의 최대 체력 합 x ${B.bloodaltar.rite.rate} (최대 ${B.bloodaltar.rite.cap.toLocaleString()})`,'의식이 시작된 뒤에는 베리스가 쓰러질 때까지 더 바치지 않음','제단이 부서지면 의식이 취소되고, 이미 나온 베리스도 쓰러짐','준비 시간에는 의식이 흐르지 않고, 라운드가 끝나면 베리스는 사라지고 제단은 다시 제물을 받음'],
 demoncastle:['아군 건물을 바쳐 마왕을 부름',`'마왕 소환'을 완료하기 전에는 매 턴 시작에 같은 길에서 가장 가까운 아군 건물 1채를 파괴 (본부, 설치물, 마왕성 자신은 제외)`,`바친 건물의 남은 체력이 ${QUESTS.demonlord.goals[0].n.toLocaleString()}만큼 모이면 완료. 윗길에서는 ${B.demoncastle.throne.upper}배로 셈`,`완료하면 더 파괴하지 않고, 매 턴 시작에 그 길에 마왕이 없으면 '${U.asmodeus.name}' 1기가 강림`,'마왕이 쓰러지면 마왕성이 무너지고, 마왕성이 부서지면 마왕도 쓰러짐','한 길에 1채'],
 beris:['제물로 태어난 거대한 좀비',`${sec(U.beris.regen.every)}마다 최대 체력의 ${Math.round(U.beris.regen.rate*1000)/10}% 회복`,`스킬: 선혈의 향연. 주변 ${U.beris.skill.bloodfeast.r} 안의 적 유닛에게 피해 ${U.beris.skill.bloodfeast.dmg}. 준 피해의 ${pct(U.beris.skill.bloodfeast.drain)}만큼 회복하고, 맞은 적이 ${sec(U.beris.skill.bloodfeast.time)} 동안 베리스만 공격`,'피의 제단이 부서지면 함께 쓰러짐'],
 asmodeus:['적 건물부터 부수는 마왕',`${U.asmodeus.prowl} 안의 적 건물을 적 유닛보다 먼저 공격하고, 건물과 본부에 ${U.asmodeus.siege}배 피해`,`스킬: 멸망의 참격. 앞으로 길이 ${U.asmodeus.skill.hellcleave.len}의 땅을 갈라 지상의 적 유닛에게 피해 ${U.asmodeus.skill.hellcleave.dmg}, 건물과 설치물에 ${Math.round(U.asmodeus.skill.hellcleave.dmg*U.asmodeus.skill.hellcleave.raze)}. 맞은 건물은 ${sec(U.asmodeus.skill.hellcleave.numb)} 동안 작동하지 않음`,'마왕이 쓰러지면 마왕성도 무너지고, 마왕성이 부서지면 마왕도 쓰러짐'],
 bonegolem:['무덤을 모아 만든 뼈의 거인',`체력 ${U.bonegolem.hp} + 무덤 x ${U.bonegolem.grow.hp}, 공격력 ${U.bonegolem.atk} + 무덤 x ${U.bonegolem.grow.atk}`,`뼈 파편: 공격이 맞으면 주변 ${U.bonegolem.chips.r} 안의 다른 적에게 공격력의 ${pct(U.bonegolem.chips.rate)} 피해`,`${sec(U.bonegolem.decay.every)}마다 최대 체력의 ${pct(U.bonegolem.decay.rate)}를 잃음 (약 ${secs(U.bonegolem.decay.every/U.bonegolem.decay.rate,0)})`],
 altar:['매 턴 아군 1명을 제물로 바침','매 턴 가장 가까운 아군 유닛 1명이 쓰러짐','\'강림 의식\' 계시에 필요하고, 완료하면 더 바치지 않음'],
 bell:['주변의 적을 주기적으로 기절시킴',`에너지가 가득 차면 범위 안의 적 유닛 모두 ${sec(B.bell.stun)} 기절`,'처음에 에너지가 가득 찬 채로 시작하고, 저절로 차거나 범위 안에서 유닛이 쓰러질 때마다 많이 참. 해골 병사는 제외'],
 thorncrown:['공격한 적에게 피해를 되돌려 줌',`범위 안의 지상 적이 아군이나 구조물을 공격할 때마다 그 적에게 피해 ${B.thorncrown.avenge}`,`가시관 자신이 공격받으면 피해 ${B.thorncrown.avengeSelf}`,'스스로 공격하지 않아, 지킬 아군이 많고 적의 공격이 잦을수록 좋음','공중 유닛에게는 통하지 않음',once],
 madonna:['주변 아군의 피해를 대신 받고 모이면 치유함',`범위 ${B.madonna.weep.r}(가운데 길 +${MID_REACH}) 안 아군 유닛 피해의 ${pct(B.madonna.weep.share)}를 대신 받아 절반만 체력이 줄어듦`,`넘어온 피해가 ${B.madonna.weep.need} 쌓일 때마다 범위 안 아군 모두를 ${B.madonna.weep.heal} 회복. 매 턴 시작 ${B.madonna.weep.rest} 회복`,'길마다 1채(최대 2채). 눈에는 눈 뒤, 방어막 전에 적용'],
 swordangel:['적이 5명 이상 모이면 칼로 내리쳐 밀어냄',`같은 길 범위 ${B.swordangel.smite.r}(가운데 길 +${MID_REACH}) 안 보이는 적이 ${B.swordangel.smite.min}명 이상이면 ${secs(B.swordangel.smite.wind)} 뒤 피해 ${B.swordangel.smite.dmg}`,`살아남은 지상 적을 ${B.swordangel.smite.push} 밀어냄(달의 밀어내기와 쿨 공유). ${secs(B.swordangel.smite.every)}마다 발동`],
 heal:['아군 1명을 크게, 주변 아군을 조금 회복',`누른 곳에서 ${P.heal.main.r} 안의 가장 가까운 아군 1명은 ${sec(P.heal.time)}에 걸쳐 체력 ${P.heal.main.hp} 회복`,`범위 안의 나머지 아군은 ${sec(P.heal.time)}에 걸쳐 체력 ${P.heal.hp} 회복`],
 ascend:['무덤을 신앙심과 본부 체력으로 바꿈',`무덤과 언데드(해골 병사, 무덤 기사) 하나마다 신앙심 ${P.ascend.faith}, 본부 체력 ${P.ascend.base} 회복`,`언데드는 피해 ${P.ascend.dmg}. 아군의 것도 맞음`],
 sanctum:['무덤을 소모해 회복 지역을 만듦',`범위 안에 무덤이 ${P.sanctum.graves}개 이상 있어야 하고, 모두 소모함`,`${sec(P.sanctum.delay)} 뒤 안에 있는 아군이 ${sec(PACE)}마다 체력 ${P.sanctum.hp} 회복. 라운드가 끝날 때까지 남음`,own],
 banish:['언데드, 악마, 천사에게 큰 피해',`해골 병사, 무덤 기사, 타천사, 풀려난 악마, 대천사, 혼혈 천사 적을 ${sec(P.banish.stun)} 동안 기절시킴`,`피해 ${P.banish.dmg} + 대상의 최대 체력의 ${pct(P.banish.rate)}. 대천사나 타천사처럼 체력이 많은 적일수록 크게 다침`],
 nullify:['적의 영역과 방어막을 지우고 주문을 막음','범위 안의 적 주문과 스킬 영역, 적 유닛의 방어막을 모두 없앰',`${sec(P.nullify.time)} 동안 상대는 그 안에 주문을 쓸 수 없음`,`그동안 안에 있는 적 마법생물은 받는 피해 +${pct(P.nullify.magic-1)} (${Object.values(U).filter(u=>u.magic).map(u=>u.name).join(', ')})`],
 fuse:['무덤을 모아 해골 골렘을 만듦',`${sec(P.fuse.delay)} 뒤 범위 안의 우리 무덤을 가까운 것부터 최대 ${P.fuse.cap}기 소모 (10기 이상 권장). 남는 무덤은 그대로이고, 하나도 없으면 실패`,`체력 ${U.bonegolem.hp} + 무덤 x ${U.bonegolem.grow.hp}, 공격력 ${U.bonegolem.atk} + 무덤 x ${U.bonegolem.grow.atk}. 10기면 ${(U.bonegolem.hp+U.bonegolem.grow.hp*10).toLocaleString()}과 ${Math.round(U.bonegolem.atk+U.bonegolem.grow.atk*10)}, 15기면 ${(U.bonegolem.hp+U.bonegolem.grow.hp*15).toLocaleString()}과 ${Math.round(U.bonegolem.atk+U.bonegolem.grow.atk*15)}`,`뼈 파편: 공격이 맞으면 주변 ${U.bonegolem.chips.r} 안의 다른 적에게 공격력의 ${pct(U.bonegolem.chips.rate)} 피해`,`${sec(U.bonegolem.decay.every)}마다 최대 체력의 ${pct(U.bonegolem.decay.rate)}를 잃음`,'기다리는 동안 무효화로 사라질 수 있음',curse],
 defile:['아군 1명을 모두를 공격하는 괴물로 바꿈',`${sec(P.defile.time)} 동안 쓰러지거나 침묵에 걸리지 않으면 그 자리에서 '부정한 흉물'이 됨`,`흉물: 체력 ${P.defile.beast.hp.toLocaleString()}, 공격력 ${P.defile.beast.atk}, 공격 간격 ${sec(P.defile.beast.cd)}. 태어난 곳에서 ${P.defile.beast.roam} 안을 돌아다니며 아군과 적의 유닛, 건물을 모두 공격 (본부와 공중 유닛 제외)`,`${sec(P.defile.beast.every)}마다 최대 체력의 ${Math.round(P.defile.beast.decay*1000)/10}%를 잃고, 라운드가 끝나면 사라짐`,'환영, 마차, 상자를 든 유닛, 베리스, 마왕, 바하무트는 고를 수 없음',curse],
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
 salam:['불 오라를 두른 소환수',`주변 ${U.salam.basks.r} 안의 적에게 ${sec(U.salam.basks.every)}마다 피해 ${U.salam.basks.dmg}과 화상`,`쓰러지면 큰 불의 정령 ${U.salam.brood.n}기가 나옴`],
 firesprite:['잠시 머무는 빠른 정령',`${sec(U.firesprite.span)} 뒤 사라짐. 사라지거나 쓰러질 때 터져 주변 ${U.firesprite.pop.r} 안의 적에게 피해 ${U.firesprite.pop.dmg}과 화상`],
 icewall:['시간이 지나면 녹는 얼음벽',`${sec(P.iceform.melt)} 동안 남음. 주변 ${P.iceform.r} 안의 적은 이동과 공격 속도 ${Math.round(100-100*P.iceform.slow)}% 감소`],
 minigolem:['룬 골렘에서 나뉜 작은 골렘'],
 giantgolem:['스킬: 지진을 일으킴',`스킬: ${sec(q.time)} 동안 주변의 지상 적 유닛에게 피해 ${q.dmg}+합친 골렘 수씩 ${times(q)}`,'합친 골렘이 많을수록 체력과 공격력이 큼'],
 froster:['공격으로 빙결을 걺',chill],
 skybroom:['마법사 1명을 날아다니게 함','견습 법사, 서리 마법사, 작열의 마녀, 거울 환술사, 마법 도둑에게 줄 수 있음',air],
 gargoyle:['날아다니고, 마법 피해를 받지 않음','주문과 스킬의 피해를 받지 않음. 빙결이나 기절은 걸림','공중 유닛도 공격할 수 있음',air],
 pyro:['여럿에게 피해와 화상',`맞은 적 주변의 적에게도 피해 ${U.pyro.splash.atk}`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',`건물에 ${U.pyro.siege}배 피해. 본부와 설치물은 제외`,`쓰러지면 불의 정령이 나와 가장 가까운 적이나 구조물로 달려가 자폭. 체력 ${U.emberling.hp}, 피해 ${U.emberling.atk}와 화상`,burn],
 emberling:['작열의 마녀가 쓰러지면 나오는 정령','적 유닛이나 구조물, 본부에 닿으면 자폭해 주변의 적 모두에게 피해와 화상',`${secs(U.emberling.dart.time)} 안에 닿지 못하면 그 자리에서 터짐`,'공중 유닛에게는 닿지 않음'],
 mirror:['스킬: 대신 맞는 환영을 만듦',`스킬: 가까운 아군의 환영(체력 ${U.mirror.skill.mirror.hp})을 ${sec(U.mirror.skill.mirror.time)} 동안 만듦`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임','에너지가 가득 찬 채로 출격'],
 manathief:['스킬을 쓰려는 적을 방해하는 표식을 붙임','기본 공격에 맞은 적 유닛에게 마법 표식을 붙임. 표식은 터지거나 정화로 풀릴 때까지 남고 겹치지 않음',`표식이 붙은 적이 스킬을 쓰기 직전에 에너지 ${U.manathief.brand.cost}를 없애 스킬을 늦추고, 반경 ${U.manathief.brand.r} 안의 적 유닛 모두에게 피해 ${U.manathief.brand.dmg}의 마나 폭발을 일으킴`,'사거리 안의 적 유닛 중 에너지가 가장 높은 유닛을 먼저 공격'],
 ringward:['우리 쪽 길을 지키며 주변의 적을 얼림',`스킬: 둘레 ${U.ringward.skill.ripple.r} 안의 지상 적 모두에게 피해 ${U.ringward.skill.ripple.dmg} + 시련의 토성의 중첩 × ${U.ringward.skill.ripple.up}(최대 ${U.ringward.skill.ripple.most})과 빙결`,'건물을 놓을 수 있는 곳의 바로 앞에 멈춰 지킴. 그 길에 우리 설치물이 있으면 그 바로 뒤',`토성이 '${P.cronus.name}'으로 행성을 삼키면 체력 ${U.ringward.feast}을 회복하고 에너지가 가득 참`,'아랫길에서는 다른 유닛처럼 공터에서 기다림. 1, 2라운드의 10번째 턴이 길어지면 전진','차원문이나 공간 이동으로 지킬 곳보다 앞에 나오면 멈추지 않고 전진'],
 cronus:['토성이 우리 행성을 삼키고 강해짐',`행성 하나가 사라지고 시련의 토성의 중첩 +${P.cronus.stack} (밀어당김의 달은 +${P.cronus.moon})`,`완성되어 있고 체력이 ${pct(P.cronus.hp)}보다 많이 남은 행성만. 골드는 돌려받지 못함`,'한 턴에 한 번. 토성이 여러 채면 중첩이 가장 많은 토성이 삼킴','전장의 고리 파수꾼이 모두 체력을 회복하고 에너지가 가득 참'],
 mirrorworld:['궁극기: 한 길의 아군을 공격하는 환영으로 복제',`고른 길의 아군마다 옆에 체력 ${pct(P.mirrorworld.hpRate)}, 지속 ${sec(P.mirrorworld.time)}의 공격 환영을 최대 ${P.mirrorworld.max}기 만듦`,'기본 공격과 효과가 그대로지만 스킬·방어막·사망 효과·환영 폭발은 없음','궁극기: 라운드당 1회, 마나 min(100, 최대 마나), 과부하·훔치기 제외'],
 midas:['궁극기: 적을 황금으로 굳혀 처치 시 골드 획득',`보이는 적 1명을 ${sec(P.midas.time)} 동안 기절(황금화). 그동안 쓰러지면 원래 가격만큼 골드 획득(최대 ${P.midas.cap}G. 헤카테는 몸 하나에 ${Math.round(bodyCost('hecate'))}G)`,'환영·소환 유닛은 0G, 희생·공양 제단은 제외','궁극기: 라운드당 1회, 마나 min(100, 최대 마나), 과부하·훔치기 제외'],
 singularity:['궁극기: 적을 중심으로 끌어당겨 큰 비전 피해',`시야 안 범위 ${P.singularity.r}에 ${sec(P.singularity.time)} 동안 적을 자기 길 따라 초당 ${P.singularity.pull}씩 끌어당김`,'끝나면 범위 안 적 유닛에게 비전 피해 '+P.singularity.dmg+'. 무효화로 사라질 수 있음','궁극기: 라운드당 1회, 마나 min(100, 최대 마나), 과부하·훔치기 제외'],
 hecate:['한 번 사면 세 길에 한 몸씩 출격','배치한 길에서는 그 자리에서, 다른 길에서는 본부에서 같은 거리에서 나옴. 유닛을 보낼 수 없는 길에는 나오지 않음',`함께 나온 몸이 쓰러지면 남은 몸의 공격력 +${pct(U.hecate.trio.up)}씩 (최대 ${U.hecate.atk*(1+U.hecate.trio.up*(U.hecate.trio.n-1))}). 체력은 회복하지 않음`,'지난 턴에 나온 몸이나 다른 헤카테와는 이어지지 않음. 환영도 제외','차원문은 그 문을 연 길의 몸에만 적용됨. 아랫길의 몸은 공터에서 기다림'],
 pluto:['주변의 모든 적에게 별똥별을 떨어뜨림',`${sec(U.pluto.star.every)}마다 주변 ${U.pluto.star.r} 안의 적 유닛, 구조물, 본부에 피해 ${U.pluto.star.dmg}`,'직접 공격하지 않고 적 본부로 나아감',`주변에서 적 유닛이 쓰러지면 마나 ${U.pluto.star.mana}`,alone],
 crystal:['한 적을 오래 쏠수록 강해지는 광선',`같은 적을 맞힐 때마다 공격력 +${pct(B.crystal.laser.up)}, 최대 ${B.crystal.laser.max}배`,`적이 바뀌면 ${sec(B.crystal.laser.shift)} 멈추고 처음부터`,'빙결에 걸린 적에게 반드시 치명타를 주고 빙결을 풂',burn],
 icespire:['주변의 적을 모두 공격하고 빙결',`같은 적이 ${sec(B.icespire.dup.time)} 안에 다른 금성의 파동을 또 맞으면 피해가 ${pct(B.icespire.dup.rate)}로 줄어듦 (빙결은 그대로)`,`'${QUESTS.stars.name}'을 완료하면 공격력 ${B.icespire.star.atk}, 체력 ${B.icespire.hp+B.icespire.star.hp}으로 강화되고 겹침 감소가 사라짐`,chill],
 observatory:['많이 쓰러뜨린 적의 약점을 분석',`거리 ${B.observatory.study.r} 안에서 같은 종류의 적 유닛 ${B.observatory.study.need}기가 쓰러지면 '약점 분석' 완료. 최대 ${B.observatory.study.max}종류`,`분석한 적은 이 건물이 있는 길에서 받는 피해가 늘어남. 거점 근처 ${Math.round(100*B.observatory.study.rate.post)}%, 거점보다 우리 쪽 ${Math.round(100*B.observatory.study.rate.home)}%, 적 쪽 ${100*B.observatory.study.rate.far}%`,'건물이 부서지면 기록이 모두 사라짐. 길마다 1채만 놓을 수 있음','환영은 세지 않음'],
 warper:['강한 적을 뒤로 되돌려 보냄',`에너지가 가득 차고 거리 ${B.warper.warp.r} 안에 적이 있으면, 체력이 가장 높은 적 유닛 ${B.warper.warp.most}기를 겨눔`,`${sec(B.warper.warp.cast)} 뒤 적 본부 쪽으로 ${B.warper.warp.back}만큼 순간이동시키고 ${sec(B.warper.warp.stun)} 경직시킴`,`에너지는 ${secs(ENERGY.max/B.warper.warp.rate,0)} 만에 가득 참. 시전 중에 부서지면 취소됨`,`되돌아간 적은 ${sec(B.warper.warp.rest)} 동안 다시 겨눠지지 않음. 마차와 대형 유닛은 제외`,'길마다 1채만 놓을 수 있음'],
 moon:['지상의 적을 주기적으로 밀어냄',`에너지가 가득 차고 범위 안에 지상 적이 ${B.moon.shove.crowd}명 이상 모이거나 거리 ${B.moon.shove.near} 안에 들어오면 ${B.moon.shove.d} 밀어냄 (대형 유닛은 절반)`,`에너지는 1초에 ${perSec(B.moon.shove.rate)}, 마나가 ${B.moon.shove.low} 이하이면 ${perSec(B.moon.shove.fast)} 참`,`밀려난 적은 ${secs(B.moon.shove.rest)} 동안 다시 밀리지 않음`,ground],
 manawell:['매 턴 마나를 얻음',`매 턴 시작에 마나 ${B.manawell.mana.join('~')}`,far('마나 '+B.manawell.mana.map(more).join('~'))],
 mercury:['이미 지은 우리 행성 하나의 능력을 흉내 냄',`금성과 달은 ${pct(B.mercury.mimic.icespire)}, 화성은 ${pct(B.mercury.mimic.crystal)}, 목성과 토성은 ${pct(B.mercury.mimic.jupiter)}의 세기로 흉내 냄`,'천왕성과 해왕성은 흉내 낼 수 없음','기본은 가장 가까운 행성. 건물을 눌러 정보 창에서 고르면 다음 턴(준비 시간에는 바로)에 바뀜','목성을 흉내 낼 때의 보호막은 목성의 보호막에 더해짐','목성이나 토성을 흉내 낼 때 외곽에 있으면 외곽 효과도 받음'],
 workshop:['중첩을 쌓아 원하는 때에 골드로 꺼냄',`매 턴 시작에 중첩이 1씩 쌓임(최대 ${B.workshop.vault.max}). 라운드가 바뀌어도 유지됨`,far(`중첩이 ${OUTSKIRT.k}씩 쌓임`),`건물을 눌러 '꺼내기'를 누르면 중첩² × ${B.workshop.vault.rate}골드('${QUESTS.alchgold.name}' 완료 시 × ${B.workshop.vault.gold})를 얻음`,'라운드 중에 꺼내기를 누르면 그 턴이 끝날 때 들어오고, 그 전에 부서지면 모두 잃음. 준비 시간에는 바로 받음'],
 jupiter:['아군 구조물에 보호막을 줌',`매 턴 시작에 넓은 범위의 건물과 설치물 보호막을 ${B.jupiter.guard.hp}까지 채움`,far('보호막 '+more(B.jupiter.guard.hp)),once],
 saturn:['매 턴 적 본부에 운석을 떨어뜨림',`첫 피해는 ${B.saturn.doom.dmg}. 피해를 입힐 때마다 다음 운석의 피해 +${B.saturn.doom.up}`,far(`첫 피해 ${more(B.saturn.doom.dmg)}, 중첩마다 +${more(B.saturn.doom.up)}`),'부서지거나 팔면 쌓인 피해도 사라짐'],
 uranus:['내 본부를 태양으로 각성시킴',`매 턴 시작에 본부가 최대 ${B.uranus.sun.targets}명을 동시에 공격하고 화상을 입힘`,`본부 사거리 +${B.uranus.sun.range}`,far(`동시 타격 ${more(B.uranus.sun.targets)}명, 사거리 +${more(B.uranus.sun.range)}`),'천왕성이 부서지거나 팔려도 그 턴 끝까지 유지',burn,once],
 neptune:['매 턴 적에게 거대한 해일을 보냄',`매 턴 시작에 지상 적이 가장 많이 모인 길로 심해의 조수를 발사`,`경로의 지상 적에게 피해 ${B.neptune.tide.dmg}, 빙결, 뒤로 ${B.neptune.tide.push} 밀어냄 (대형 유닛은 절반)`,far(`피해 ${more(B.neptune.tide.dmg)}, 밀어냄 ${more(B.neptune.tide.push)}`),ground,chill,once],
 surge:['다음 주문 몇 종의 마나가 들지 않음',`다음에 쓰는 서로 다른 주문 ${P.surge.count}종에 적용. 누르면 바로 쓰임`],
 runewall:['공격한 적의 줄에 큰 피해',`에너지가 가득하면, 처음 공격한 적과 그 양옆의 적 모두에게 피해 ${B.runewall.pulse.dmg}을 주고 에너지를 모두 씀`,`에너지는 적에게 공격받을 때마다 ${B.runewall.pulse.hit}, 우리가 주문을 쓸 때마다 ${B.runewall.pulse.cast} 참`,`적 유닛에게 공격받을 때마다 마나 ${B.runewall.tap}`,`주문을 쓸 때마다 체력 ${B.runewall.regrow} 회복`,'공중 유닛은 넘어감'],
 fire:['범위 피해와 화상. 건물에 강함',`피해 ${P.fire.dmg}, 건물과 본부에는 ${P.fire.raze}. 빙결에 걸린 적에게 ${P.fire.vsChill}배`,`시야가 닿는 곳에만 쓸 수 있고 ${sec(P.fire.fall)} 뒤 떨어짐. 떨어지기 전에 시야가 사라지면 취소됨`,burn,azure],
 abszero:['넓은 범위의 적을 모두 얼림',`적 유닛을 ${sec(P.abszero.time)} 기절시키고, 풀린 뒤에도 ${sec(P.abszero.more)} 더 빙결`,`적 건물은 ${sec(P.abszero.numb)} 동안 공격과 에너지를 쓰는 기능이 멈춤`,`마차, 수레와 비늘갉이는 기절하지 않고 이동 속도만 ${Math.round(100-100*P.abszero.slow)}% 감소`,chill],
 elquines:['자리를 지키는 얼음 정령을 부름',`시야가 닿는 길 위에 ${sec(P.elquines.delay)} 뒤 체력 ${U.elquine.hp}의 엘퀴네스가 나타남`,`주변 ${U.elquine.frost.r} 안의 적을 계속 빙결시키고, 기본 공격으로 ${sec(U.elquine.quell.time)} 기절시킴`,`있는 동안 ${sec(P.elquines.upkeep.every)}마다 마나 ${P.elquines.upkeep.mana}를 쓰고, 마나가 ${P.elquines.upkeep.low} 이하가 되면 바로 사라짐. 한 번에 1기`,chill],
 isolate:['범위 안의 모두를 멈추고 무적으로 만듦',`아군과 적의 유닛, 건물이 ${sec(P.isolate.time)} 동안 피해를 받지 않고 아무것도 하지 못함`,`풀린 뒤 ${sec(P.isolate.rest)} 동안은 다시 격리되지 않음`,'본부, 마차, 비늘갉이는 제외. 격리된 것은 겨눌 수도 없음'],
 salamander:['불을 피워 샐러맨더를 부름',`시야가 닿는 길 위에서 ${sec(P.salamander.omen)} 동안 불이 피어오르며 적 유닛에게 ${sec(P.salamander.every)}마다 피해 ${P.salamander.dmg}과 화상`,`그 뒤 체력 ${U.salam.hp}의 샐러맨더가 나타남. 주변 ${U.salam.basks.r} 안의 적에게 ${sec(U.salam.basks.every)}마다 피해 ${U.salam.basks.dmg}과 화상`,`샐러맨더가 쓰러지면 큰 불의 정령 ${U.salam.brood.n}기가 나옴(체력 ${U.firesprite.hp}, ${sec(U.firesprite.span)}). 정령은 사라질 때 터져 피해 ${U.firesprite.pop.dmg}`,burn],
 fault:['적의 무리를 다른 길의 출발 지점으로 보냄',`길 위에서 ${sec(P.fault.omen)} 동안 균열이 벌어진 뒤, 포탈이 ${sec(P.fault.time)} 동안 열림`,'포탈에 닿은 적 유닛은 적 본부 쪽 출발 지점으로 순간이동',`윗길에서 열면 가운데 길로, 가운데 길에서 열면 윗길로, 아랫길에서 열면 둘 중 무작위 한 길로 보냄`,`옮겨진 유닛은 싸우던 대상을 잊고 ${sec(P.fault.stun)} 경직`,`마차, 대형 유닛, 비늘갉이와 건물은 제외`,own],
 iceform:['길을 막는 얼음벽을 세움',`시야가 닿는 길 위에 체력 ${B.icewall.hp}의 벽. ${sec(P.iceform.melt)} 뒤 녹아 사라짐`,`주변 ${P.iceform.r} 안의 적은 빙결에 걸리고 이동과 공격 속도가 ${Math.round(100-100*P.iceform.slow)}% 감소`,'공중 유닛은 막지 못함. 아랫길에는 세울 수 없음',chill],
 encase:['위험한 아군 1명을 얼음으로 감쌈',`체력 비율이 가장 낮은 아군 유닛에게 ${sec(P.encase.time)} 동안 방어막 ${P.encase.shield}`,'그동안 그 유닛은 움직이지도 공격하지도 못함',`얼음이 풀릴 때 남은 방어막의 ${Math.round(100*P.encase.heal)}%만큼 체력 회복`],
 firewall:['길 위에 불길을 세움',`${sec(P.firewall.delay)} 뒤 ${sec(P.firewall.time)} 동안, 지나가는 적 유닛에게 ${sec(P.firewall.every)}마다 피해 ${P.firewall.dmg}과 화상`,`시야가 ${secs(P.firewall.lit)} 이상 이어진 길 위에만 쓸 수 있음`,burn,azure],
 ignite:['아군 2명의 공격이 화상을 입힘',`범위 안의 가까운 아군 ${P.ignite.most}명. ${sec(P.ignite.time)} 동안 그 유닛에게 맞은 적이 화상을 입음`,`화상의 피해는 ${sec(PACE)}마다 ${BURN.dmg}, 구조물과 본부에는 ${BURN.raze}. 빙결에 걸린 적에게 ${BURN.vsChill}배`,burn],
 blizzard:['계속 피해와 빙결을 주는 눈보라',`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 'blizzard+':['적을 묶고, 계속 피해와 빙결을 줌',`쓰는 순간 범위 안의 적 유닛을 ${sec(P.blizzard.master.root)} 속박. 공격은 할 수 있음`,`${sec(P.blizzard.time)} 동안 안에 있는 적 유닛과 구조물에게 피해 ${P.blizzard.dmg}씩 ${times(P.blizzard)}`,chill],
 freeze:['적 1명을 얼려 멈추게 함',`${sec(P.freeze.time)} 동안 빙결과 기절`],
 'freeze+':['적 1명을 오랫동안 얼려 멈추게 함',`${sec(P.freeze.master.time)} 동안 빙결과 기절`],
 bolt:['이어 쓸수록 강해지는 작은 폭발',`적 하나를 따라가 터지며, 바로 옆의 적 유닛에게도 피해 ${P.bolt.dmg}`,`과부하가 쌓일 때마다 피해가 2배. ${P.bolt.heatMax}번까지`,`맞은 적이 ${sec(P.bolt.siphon.time)} 안에 쓰러지면 마나 ${P.bolt.siphon.mana} 회복`],
 chain:['적에게서 적으로 번지는 번개',`첫 적에게 피해 ${P.chain.dmg}, 번질 때마다 +${P.chain.grow} (최대 ${P.chain.max})`,'가까운 적이 없을 때까지 번지므로, 적이 많이 늘어서 있을수록 강함'],
 vanish:[`아군 ${P.vanish.most}명을 잠시 은신시킴`,`${sec(P.vanish.time)} 동안. 은신한 채 하는 첫 공격은 반드시 치명타`,'공격하거나, 피해를 받거나, 적 건물에 가까이 가면 풀림','공중 유닛은 숨지 못함'],
 modgate:[`시전 시 최대 마나가 ${PEACE.mana}로 영구 감소하고 마나 압축이 중단되며, '아무튼 비살상임' 연구가 시작됩니다.`,'차원문처럼, 고른 길의 유닛이 다음 턴에 가장 멀리 나아간 아군이 있는 곳에서 출격',`이 차원문으로 나온 유닛은 ${secs(PEACE.time)} 동안 방어막 ${PEACE.shield}, 이동 속도 +${Math.round((PEACE.speed-1)*100)}%`,'마나가 들지 않고 과부하에도 영향이 없음','쓰지 않은 채 직접 피해 주문을 쓰면 사라짐. 팔 수 없음(0G)'],
 portal:['다음 출격을 최전선에서 시작','고른 길의 유닛이 다음 턴에, 그 길에서 가장 멀리 나아간 아군이 있는 곳에서 출격','턴이 시작될 때 그 길에 아군이 없으면 취소됨'],
 stargaze:['은신한 구체를 보내 먼 곳을 밝힘',`구체가 길을 따라 고른 곳까지 나아가 머물며, 늘 둘레(범위 ${P.stargaze.r})를 밝힘. 유닛과 같은 속도`,`체력 ${U.orb.hp}. 파괴되면 터지며 그 자리를 ${secs(P.stargaze.hold)} 동안 더 밝힘`,'파괴되지 않으면 라운드가 끝날 때까지 남음. 동시에 1개만 둘 수 있어, 새로 보내면 먼저 있던 구체는 사라짐','피해를 받거나 적 건물, 본부에 가까이 가면 모습이 드러남. 적 설치물에 막히면 그 앞에서 멈춤','아랫길은 상대 관문 앞까지'],
 decoy:['적의 공격을 대신 맞는 환영을 보냄',`고른 길로 환영 ${P.decoy.count}기(체력 ${P.decoy.hp})가 ${sec(P.decoy.time)} 동안 전진`,'환영은 공격하지 않음. 상대에게는 진짜처럼 보임'],
 haste:[`아군 ${P.haste.most}명과 건물 ${P.haste.towerMost}개까지 잠시 빨라짐`,`범위 안의 가까운 아군 ${P.haste.most}명과 공격·에너지 건물 ${P.haste.towerMost}개까지 ${sec(P.haste.time)} 동안 속도가 ${P.haste.rate}배`],
 push:['아군을 다른 길로 순간이동',`범위 안의 아군을 고른 뒤 갈 길을 고르면, ${sec(P.push.delay)} 뒤 이동`],
 forge:['골렘을 합쳐 거대 골렘을 만듦','범위 안의 아군 골렘을 모두 소모하고, 많이 합칠수록 강함','거대 골렘의 스킬: 주변에 지진을 일으킴'],
 meteor:['넓은 범위에 매우 큰 피해와 화상',`${sec(P.meteor.fall)} 뒤 떨어져 피해 ${P.meteor.dmg}. 본부에는 피해 없음`,burn,azure],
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
 muster:[`왕실 보병 ${T.muster.count}명을 받음 (군주론 완료 시 ${T.muster.count+MONARCH.more}명)`,`켜 둔 동안 매 턴 받는 기본 ${TURN_GOLD.join('/')}골드가 없음`,'왕실 보병이 출격한 턴에는 본부가 공격하지 못함','다시 누르면 해제'],
 // 용의 보물과 비늘갉이 보상
 gnawer:['길들인 새끼 용을 1회 출격시킴',`용의 알이 본부에 도착하면 길들인 새끼 용, 골드(${GNAWER.egg.goldBase}+턴×${GNAWER.egg.goldTurn}G, 상한 ${GNAWER.egg.goldMax}G), 교역소 1회용 주문 1개(+${pct(GNAWER.egg.extraRate)} 확률 추가 1개)를 얻음`,'라운드 중에 누르면 윗길과 가운데 길 중 적이 본부에 가장 가까이 온 길로 나옴',`첫 거점에 닿기 전까지 본부 수비 버프: 받는 피해 -${pct(1-GNAWER.homeGuard.dmg)}, 공격력 +${pct(GNAWER.homeGuard.atk-1)}, 이동 속도 +${pct(GNAWER.homeGuard.speed-1)}`,`${U.gnawer.sweep.every}번째 공격마다 앞쪽 적 ${U.gnawer.sweep.most}명까지 작은 화염 숨결로 공격 (화상 없음)`,`학회가 '${QUESTS.drakestudy.name}'을 완료하면 체력과 공격력 +${pct(DRAKE.whelp)} (체력 ${U.gnawer.hp} → ${Math.round(U.gnawer.hp*(1+DRAKE.whelp))}, 공격 ${U.gnawer.atk} → ${Math.round(U.gnawer.atk*(1+DRAKE.whelp))})`,'한 번만 나와 쓰러지면 끝'],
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
 beast:['죄악을 바쳐 바다의 일곱 머리 짐승을 소환',`금기된 타락 전용: 죄악 ${BEAST_COST}과 본부 체력 ${M.beast.toll}을 소모해 고른 길 본부 앞에서 '종말의 짐승' 출격 (동시 1기 제한)`,`마흔두 달의 혈세: 살아 있는 동안 내 본부 체력이 매초 ${perSec(U.beast.tax.dps)}씩 감소. 적 유닛 처치 시 ${U.beast.tax.killHeal}(소환수 절반), 건물 파괴 시 ${U.beast.tax.razeHeal} 회복`,`일곱 머리의 다중 저주: 최대 ${U.beast.multi.targets}기 동시 공격(단일 대상은 ${U.beast.multi.focus}배), 명중 시 ${pct(U.beast.multi.curseRate)} 확률로 노쇠·역병·부패 부여. 건물·본부에 ${U.beast.siege}배 피해, 공중 공격 가능`,`죽게 되었던 상처: 최초 치명상 시 ${secs(U.beast.revive.time)} 무적 치유 후 체력 ${pct(U.beast.revive.hp)}로 각성(주변 적 ${sec(U.beast.revive.stun)} 기절, 공격 속도 +${pct(U.beast.revive.haste)}). 침묵 중 사망 시 미발동`,`피바다의 행진: 지나간 자리에 피바다를 남겨 지상 적 둔화·지속 피해, 아군 언데드·악마 이동·공격 가속`,`주문·스킬 피해 ${pct(1-U.beast.spellGuard)} 감소, 방해 효과 시간 ${pct(1-U.beast.tough)} 감소`,`스킬: 에너지 100마다 묵시록 3인장 순환 — ① 전쟁(광역 피해 ${U.beast.skill.seal.warDmg}·약화) → ② 기근(광역 피해 ${U.beast.skill.seal.famineDmg}·화상·피해 ${pct(U.beast.skill.seal.famineLeech)} 본부 회복·적 신앙심/마나 증발) → ③ 죽음(광역 피해 ${U.beast.skill.seal.deathDmg}·역병·체력 ${pct(U.beast.skill.seal.exec)} 이하 처형 후 해골 소환)`],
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
