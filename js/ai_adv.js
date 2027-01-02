// 상급 AI 추론 및 전술 상태 유지 모듈 (ai_adv.js)
// - 외부 파라미터 분리: ai_tuning_params.json (브라우저 file:// 호환을 위해 기본값을 내장하고 setAiAdvParams로 덮어쓰기 가능)
// - 일반 스크립트 전역 공유(import/export 없음), index.html에서 aibuild.js 직후 불러옴

const AI_ADV_STATES = [
  'ALL_IN_MID',
  'PIVOT_TOP',
  'CONTEST_BOTTOM',
  'SPLIT_PUSH',
  'DEFEND_MID_HOLD',
  'COUNTER_OBJECTIVE',
  'TRADE_EMPTY_LANE',
  'CONTAIN_AND_MACRO',
  'GREEDY_SCALE_AND_CONTROL'
];

const AI_ADV_DEFAULT_PARAMS = {
  // 추론 임계값 (검증 시드 1위 FT1_R4 반영)
  hiddenRatioLow: 0.33,
  hiddenRatioHigh: 0.48,
  topPivotThreshold: 57,
  bottomContestThreshold: 63,
  splitPushThreshold: 53,
  forceSwitchScore: 91,
  // 상태별 최소 유지 쿨타임 (실제 초)
  holdMid: 16,
  holdSplit: 34,
  holdTop: 47,
  holdBottom: 36,
  // 전환 비용 가중치
  switchingCostPenalty: 1.61
};

let AI_ADV_PARAMS = { ...AI_ADV_DEFAULT_PARAMS };
let AI_ADV_VERBOSE = false; // 브라우저 디버그나 단일 테스트 시 true로 켜면 한 줄 콘솔 로그 출력

function setAiAdvParams(next) {
  if (!next || typeof next !== 'object') return AI_ADV_PARAMS;
  AI_ADV_PARAMS = { ...AI_ADV_DEFAULT_PARAMS, ...next };
  return AI_ADV_PARAMS;
}

// 상태별 기본 유지 쿨타임 조회
function aiAdvHoldTime(state, p = AI_ADV_PARAMS) {
  if (state === 'ALL_IN_MID' || state === 'DEFEND_MID_HOLD') return p.holdMid;
  if (state === 'SPLIT_PUSH' || state === 'TRADE_EMPTY_LANE' || state === 'CONTAIN_AND_MACRO') return p.holdSplit;
  if (state === 'PIVOT_TOP' || state === 'GREEDY_SCALE_AND_CONTROL') return p.holdTop;
  if (state === 'CONTEST_BOTTOM' || state === 'COUNTER_OBJECTIVE') return p.holdBottom;
  return p.holdMid;
}

// 진영별 상급 AI 상태 컨테이너
function newAiAdv() {
  return {
    state: 'ALL_IN_MID',
    stateSince: 0,
    lastEval: -999,
    lastPeriodicLog: -999,
    pauseMacro: false,
    comboDisrupt: false,
    comboTags: [],
    topSuspicion: 0,
    bottomSuspicion: 0,
    hiddenGap: 0,
    hiddenRatio: 0,
    expectedEnemyGold: 0,
    observedMidValue: 0,
    topAbsentSec: 0,
    botAbsentSec: 0,
    lastEnemyTopSeen: 0,
    lastEnemyBotSeen: 0,
    enemyMidLoss: 0,
    switches: 0,
    reverts10s: 0,
    prevState: null,
    prevSwitchAt: -999,
    lastScores: {},
    logs: []
  };
}

// 예상 누적 적 자원 vs 중앙 관측 병력·건물·교전 손실 격차로 미확인 투자량 및 콤보 파츠 추론
function inferEnemyInvestment(side, adv, p = AI_ADV_PARAMS) {
  const now = clock();
  const foe = 1 - side;
  const P = S.p[side];
  const M = S.minds ? S.minds[side] : S.mind;

  // 라운드/턴 기반 예상 누적 적 골드
  let expGold = 0;
  for (let r = 0; r < Math.min(S.round, GOLD.length); r++) expGold += GOLD[r];
  expGold += S.turn * turnGold();
  // 거점 보유 추정치 보정 (관측된 상대 거점만 반영)
  for (let i = 0; i < POSTS.length; i++) {
    if (S.posts[i].known[side] === foe) {
      expGold += Math.max(0, S.turn - 1) * postBase(i);
    }
  }
  adv.expectedEnemyGold = Math.round(expGold);

  // 관측된 중앙/상단/하단 적 병력 & 건물 가치
  const seen = M?.seen || [{}, {}, {}];
  const laneSeenVal = l => Object.entries(seen[l] || {}).reduce((n, [k, c]) => n + worth(k) * c, 0);
  const midUnits = laneSeenVal(1);
  const topUnits = laneSeenVal(0);
  const botUnits = S.round >= 2 ? laneSeenVal(2) : 0;

  let midTowers = 0, topTowers = 0;
  for (const t of Object.values(M?.towers || {})) {
    const v = COST[t.kind] || 60;
    if (t.lane === 1) midTowers += v;
    else if (t.lane === 0) topTowers += v;
  }

  // 중앙 관측 투자량 + 누적 손실 보정
  const obsMid = midUnits + midTowers + adv.enemyMidLoss * 0.5;
  adv.observedMidValue = Math.round(obsMid);

  // 미확인 자원 격차
  const knownSideVal = topUnits + topTowers + botUnits;
  const rawGap = Math.max(0, expGold - (obsMid + knownSideVal * 0.35));
  adv.hiddenGap = Math.round(rawGap);
  adv.hiddenRatio = expGold > 0 ? Math.max(0, Math.min(1, rawGap / expGold)) : 0;

  // 부재 시간 갱신
  const dt = adv.lastEval < 0 ? 0.5 : Math.max(0, now - adv.lastEval);
  if (topUnits >= 40 || topTowers > 0) adv.lastEnemyTopSeen = now;
  if (S.round >= 2 && botUnits >= 40) adv.lastEnemyBotSeen = now;
  adv.topAbsentSec = Math.max(0, now - adv.lastEnemyTopSeen);
  adv.botAbsentSec = S.round >= 2 ? Math.max(0, now - adv.lastEnemyBotSeen) : 0;

  // topSuspicion (0~100)
  let topSus = 0;
  if (adv.hiddenRatio >= p.hiddenRatioLow) {
    topSus += 28 + (adv.hiddenRatio - p.hiddenRatioLow) / Math.max(0.05, p.hiddenRatioHigh - p.hiddenRatioLow) * 35;
  }
  if (topUnits >= 40) topSus += 28 + Math.min(20, topUnits / 15);
  if (topTowers >= 35) topSus += 25 + Math.min(20, topTowers / 15);
  if (S.posts[0].known[side] === foe) topSus += 28;
  if (adv.topAbsentSec >= 12 && adv.hiddenRatio >= p.hiddenRatioLow) topSus += Math.min(15, adv.topAbsentSec * 0.6);
  adv.topSuspicion = Math.round(Math.max(0, Math.min(100, topSus)));

  // 2라운드 바텀 해금 규칙: round < 2일 때는 bottomSuspicion = 0 고정
  if (S.round < 2) {
    adv.bottomSuspicion = 0;
  } else {
    let botSus = 0;
    if (botUnits >= 40) botSus += 35 + Math.min(30, botUnits / 10);
    if (adv.hiddenRatio >= p.hiddenRatioHigh && S.posts[0].known[side] !== foe) botSus += 28;
    if (S.chest || (S.eggs && S.eggs.length > 0)) botSus += 22;
    if (S.units.some(u => u.side === foe && u.hp > 0 && u.lane === LOW.lane && u.chest)) botSus += 45;
    if (adv.botAbsentSec >= 15 && adv.hiddenRatio >= p.hiddenRatioHigh) botSus += 12;
    adv.bottomSuspicion = Math.round(Math.max(0, Math.min(100, botSus)));
  }

  // 특수 콤보 감지 (COMBO_DISRUPT)
  const tags = [];
  const allSeenUnits = { ...(seen[0] || {}), ...(seen[1] || {}), ...(seen[2] || {}) };
  const towerKinds = new Set(Object.values(M?.towers || {}).map(t => t.kind));
  if (towerKinds.has('school') || (allSeenUnits.squire || 0) >= 2) tags.push('school_egg');
  if ((allSeenUnits.necro || 0) >= 1 && (allSeenUnits.zealot || 0) >= 1) tags.push('grave_dragon');
  if ((allSeenUnits.manapot || 0) >= 3 || towerKinds.has('runewall') || (allSeenUnits.runegolem || 0) >= 2) tags.push('mana_rune');
  if ((allSeenUnits.pilgrim || 0) >= 1 || towerKinds.has('prayer') || towerKinds.has('shepherd')) tags.push('shepherd_pilgrim');
  if (towerKinds.has('bombard') || towerKinds.has('royalbank')) tags.push('thunder_econ');
  if (S.round >= 2 && adv.bottomSuspicion >= p.bottomContestThreshold) tags.push('bot_object');
  adv.comboTags = tags;
  adv.comboDisrupt = tags.length > 0;

  return { midUnits, topUnits, botUnits, midTowers, topTowers, dt };
}

// 전환 비용 계산: 매몰 비용 + 라인 이동/재편 템포 공백 + 기회비용
function aiAdvSwitchingCost(side, fromState, toState, adv, p = AI_ADV_PARAMS) {
  if (fromState === toState) return 0;
  const P = S.p[side];
  const rosterVal = P.roster.reduce((n, u) => n + worth(u.kind), 0);
  const towerVal = P.towers.reduce((n, t) => n + (COST[t.kind] || 0), 0);

  // 매몰 비용 (기존 투자 효율 저하)
  let sunk = 4;
  if (fromState === 'ALL_IN_MID' && (toState === 'GREEDY_SCALE_AND_CONTROL' || toState === 'CONTAIN_AND_MACRO')) {
    sunk += Math.min(10, rosterVal * 0.012);
  } else if (fromState === 'GREEDY_SCALE_AND_CONTROL' && toState === 'ALL_IN_MID') {
    sunk += Math.min(12, towerVal * 0.02);
  } else if (fromState === 'DEFEND_MID_HOLD' && toState === 'GREEDY_SCALE_AND_CONTROL') {
    sunk += 8;
  }

  // 라인 이동/재편 템포 공백
  const laneChange = (
    (fromState === 'ALL_IN_MID' && (toState === 'PIVOT_TOP' || toState === 'CONTEST_BOTTOM')) ||
    (fromState === 'PIVOT_TOP' && toState === 'CONTEST_BOTTOM') ||
    (fromState === 'CONTEST_BOTTOM' && toState === 'PIVOT_TOP')
  ) ? 5 : 2;

  // 기회비용 (전환 시 상대에게 넘겨주는 거점/교역소 주도권)
  const oppCost = (S.posts[0].owner === side && toState === 'ALL_IN_MID') ? 6 : 2;

  return (sunk + laneChange + oppCost) * p.switchingCostPenalty;
}

// 한 줄 디버그 로그 + JSONL 기록
function aiAdvLog(side, adv, line, reason, remCool, score, isSwitch) {
  const sec = Math.round(clock());
  const rec = {
    t: sec,
    round: S.round,
    turn: S.turn,
    side,
    ev: isSwitch ? 'SWITCH' : 'TICK',
    from: adv.prevState,
    to: adv.state,
    score: Math.round(score),
    hiddenGap: adv.hiddenGap,
    hiddenRatio: +adv.hiddenRatio.toFixed(2),
    topSus: adv.topSuspicion,
    botSus: adv.bottomSuspicion,
    comboDisrupt: adv.comboDisrupt,
    comboTags: adv.comboTags,
    pauseMacro: adv.pauseMacro,
    reason,
    remCool: +Math.max(0, remCool).toFixed(1)
  };
  adv.logs.push(rec);
  if (adv.logs.length > 400) adv.logs.shift();
  if (AI_ADV_VERBOSE && isSwitch) {
    console.log(`[${sec}s][AI-ADV] ${adv.prevState}→${adv.state} | 점수 ${Math.round(score)} | 미확인 ${adv.hiddenGap}G(${Math.round(adv.hiddenRatio * 100)}%) | ${reason} | 잔여쿨 ${Math.max(0, remCool).toFixed(1)}s`);
  }
}

// 상태 평가 및 전이 실행
function updateTacticalState(side, adv, p = AI_ADV_PARAMS) {
  if (!adv) return null;
  const now = clock();
  const P = S.p[side];
  const obs = inferEnemyInvestment(side, adv, p);
  adv.lastEval = now;

  const hpRate = P.base.hp / Math.max(1, P.base.max);
  const foeHpRate = S.p[1 - side].base.hp / Math.max(1, S.p[1 - side].base.max);
  const myForceAll = P.roster.reduce((n, u) => n + worth(u.kind), 0);
  const myFortMid = P.towers.filter(t => t.lane === 1 && !BUILDINGS[t.kind].outpost).length;
  const foeFortMid = obs.midTowers >= 75 ? Math.max(1, Math.round(obs.midTowers / 100)) : 0;
  const ownTop = S.posts[0].owner === side;
  const ownMid = S.posts[1].owner === side;

  // 상태별 점수 산출 (0~100 스케일)
  const sc = {
    ALL_IN_MID: 42 + (foeHpRate < 0.65 ? 20 : 0) + (foeFortMid === 0 ? 12 : -18) + (adv.hiddenRatio < p.hiddenRatioLow ? 8 : -8),
    PIVOT_TOP: 25 + (adv.topSuspicion >= p.topPivotThreshold ? 26 : adv.topSuspicion * 0.25) + (foeFortMid >= 1 ? 22 : 0) + (!ownTop ? 14 : -16),
    SPLIT_PUSH: 34 + (adv.hiddenRatio >= p.hiddenRatioLow ? 16 : 4) + (adv.topSuspicion >= p.splitPushThreshold ? 22 : 8) + (!ownTop ? 12 : -4) + (adv.comboDisrupt ? 10 : 0),
    DEFEND_MID_HOLD: 20 + (obs.midUnits >= 220 ? 22 : 0) + (hpRate < 0.80 ? 32 : hpRate < 0.92 ? 12 : 0) + (myFortMid >= 1 ? 10 : 0),
    TRADE_EMPTY_LANE: 24 + (obs.midUnits >= 200 && adv.topSuspicion < 45 ? 18 : 0) + (!ownTop && foeFortMid === 0 ? 16 : 0) + (S.round >= 2 && adv.bottomSuspicion >= p.bottomContestThreshold ? 14 : 0),
    CONTAIN_AND_MACRO: 22 + (foeFortMid >= 2 ? 28 : 0) + (ownMid ? 18 : 0) + (ownTop ? 16 : 0) + (hpRate >= 0.85 ? 10 : -15),
    GREEDY_SCALE_AND_CONTROL: 20 + (obs.midUnits < 150 && hpRate >= 0.92 ? 28 : -10) + (adv.comboTags.includes('thunder_econ') ? 10 : 0) + (S.round === 1 && S.turn <= 4 ? 8 : -6),
    CONTEST_BOTTOM: -999,
    COUNTER_OBJECTIVE: -999
  };

  // 2라운드 바텀 해금 규칙
  if (S.round >= 2) {
    sc.CONTEST_BOTTOM = 15 + (adv.bottomSuspicion >= p.bottomContestThreshold ? 25 : adv.bottomSuspicion * 0.25) + (adv.comboTags.includes('bot_object') ? 14 : 0) + (hpRate < 0.65 ? -20 : 0);
    sc.COUNTER_OBJECTIVE = 18 + (adv.bottomSuspicion >= p.bottomContestThreshold ? 38 : 0) + (foeFortMid === 0 ? 16 : 0) + (hpRate >= 0.70 ? 10 : -15);
  }

  // 특수 콤보 차단 우선 가중치
  if (adv.comboDisrupt) {
    sc.SPLIT_PUSH += 12;
    sc.PIVOT_TOP += adv.comboTags.includes('shepherd_pilgrim') || adv.comboTags.includes('school_egg') ? 14 : 4;
    if (S.round >= 2 && adv.comboTags.includes('bot_object')) sc.COUNTER_OBJECTIVE += 12;
  }

  adv.lastScores = sc;

  // 최고 점수 후보 탐색
  let bestState = adv.state, bestScore = sc[adv.state];
  for (const st of AI_ADV_STATES) {
    if (sc[st] > bestScore) { bestScore = sc[st]; bestState = st; }
  }

  const curScore = sc[adv.state];
  const holdDur = aiAdvHoldTime(adv.state, p);
  const elapsed = now - adv.stateSince;
  const remCool = Math.max(0, holdDur - elapsed);
  const swCost = aiAdvSwitchingCost(side, adv.state, bestState, adv, p);

  // 예외 규칙: 본진 위기 긴급 전환 / 고확신 강제 전환
  const emergency = hpRate < 0.55 && obs.midUnits >= 180 && adv.state !== 'DEFEND_MID_HOLD';
  const forceSwitch = bestScore >= p.forceSwitchScore && bestScore - curScore > 12;

  let shouldSwitch = false;
  let reason = '';
  if (emergency) {
    bestState = 'DEFEND_MID_HOLD';
    bestScore = sc.DEFEND_MID_HOLD;
    shouldSwitch = true;
    reason = 'EMERGENCY_OVERRIDE(본진 위기)';
  } else if (bestState !== adv.state) {
    if (forceSwitch) {
      shouldSwitch = true;
      reason = `FORCE_SWITCH(고확신 ${Math.round(bestScore)}>=${p.forceSwitchScore})`;
    } else if (remCool <= 0 && (bestScore - curScore) > swCost) {
      shouldSwitch = true;
      reason = adv.comboDisrupt ? `COMBO_DISRUPT(${adv.comboTags[0]})` : `NET_GAIN(+${Math.round(bestScore - curScore)}>${Math.round(swCost)})`;
    }
  }

  if (shouldSwitch && bestState !== adv.state) {
    // 10초 내 직전 상태 복귀(진동) 계측
    if (adv.prevState === bestState && (now - adv.prevSwitchAt) <= 10) adv.reverts10s++;
    adv.prevState = adv.state;
    adv.prevSwitchAt = now;
    adv.state = bestState;
    adv.stateSince = now;
    adv.switches++;
    adv.pauseMacro = (bestState === 'DEFEND_MID_HOLD');
    aiAdvLog(side, adv, null, reason, remCool, bestScore, true);
  } else {
    adv.pauseMacro = (adv.state === 'DEFEND_MID_HOLD');
    if (now - adv.lastPeriodicLog >= 4) {
      adv.lastPeriodicLog = now;
      aiAdvLog(side, adv, null, 'PERIODIC', remCool, curScore, false);
    }
  }

  return adv.state;
}

// 현재 TacticalState에 따른 목표 라인 비율·행동 방침 반환
function aiAdvPolicy(adv) {
  const st = adv ? adv.state : 'ALL_IN_MID';
  switch (st) {
    case 'ALL_IN_MID':               return { top: 0.00, bot: 0.00, marketAggro: false, pauseMacro: false };
    case 'PIVOT_TOP':                return { top: 0.36, bot: 0.00, marketAggro: true,  pauseMacro: false };
    case 'CONTEST_BOTTOM':           return { top: 0.15, bot: 0.32, marketAggro: false, pauseMacro: false };
    case 'SPLIT_PUSH':               return { top: 0.35, bot: 0.00, marketAggro: true,  pauseMacro: false };
    case 'DEFEND_MID_HOLD':          return { top: 0.00, bot: 0.00, marketAggro: false, pauseMacro: true  };
    case 'COUNTER_OBJECTIVE':        return { top: 0.25, bot: 0.00, marketAggro: true,  pauseMacro: false };
    case 'TRADE_EMPTY_LANE':         return { top: 0.30, bot: 0.15, marketAggro: true,  pauseMacro: false };
    case 'CONTAIN_AND_MACRO':        return { top: 0.32, bot: 0.20, marketAggro: true,  pauseMacro: false };
    case 'GREEDY_SCALE_AND_CONTROL': return { top: 0.25, bot: 0.00, marketAggro: true,  pauseMacro: false };
    default:                         return { top: 0.00, bot: 0.00, marketAggro: false, pauseMacro: false };
  }
}

// ---- 상급 AI PvE 전용 진입점 (기존 js/ai.js 로직을 수정하지 않고 분리 래핑) ----
let AI_ADV_DEBUG = false; // 게임 내 디버그 버튼(#aiDbg) 또는 콘솔 toggleAiAdvDebug()로 제어
const aiAdvGet = () => {
  const M = S.minds ? S.minds[1] : S.mind;
  if (!M.adv) M.adv = newAiAdv();
  return M.adv;
};
function syncAiDbgUi() {
  const btn = document.querySelector('#aiDbg');
  const box = document.querySelector('#aiDbgInfo');
  if (!btn || !box) return;
  const show = !S.pvp && !!S.advAi;
  btn.hidden = !show;
  btn.textContent = AI_ADV_DEBUG ? 'AI 로그: 켜짐' : 'AI 로그: 꺼짐';
  box.hidden = !(show && AI_ADV_DEBUG);
  if (show && AI_ADV_DEBUG) renderAiDbgInfo(aiAdvGet());
}
function toggleAiAdvDebug(force) {
  AI_ADV_DEBUG = typeof force === 'boolean' ? force : !AI_ADV_DEBUG;
  AI_ADV_VERBOSE = AI_ADV_DEBUG;
  syncAiDbgUi();
  return AI_ADV_DEBUG;
}
function renderAiDbgInfo(adv) {
  const box = document.querySelector('#aiDbgInfo');
  if (!box || box.hidden || !adv) return;
  const last = [...adv.logs].reverse().find(o => o.ev === 'SWITCH');
  const combo = adv.comboDisrupt ? adv.comboTags.join(',') : '없음';
  box.textContent =
    `상태: ${adv.state}${adv.pauseMacro ? ' (확장정지)' : ''}\n` +
    `미확인: ${adv.hiddenGap}G (${Math.round(adv.hiddenRatio * 100)}%)\n` +
    `의심: 탑 ${adv.topSuspicion} / 바텀 ${adv.bottomSuspicion}\n` +
    `콤보 차단: ${combo}\n` +
    `전환 ${adv.switches}회 (10초 복귀 ${adv.reverts10s}회)` +
    (last ? `\n최근: ${last.from}→${last.to} (${last.reason})` : '');
}
function aiAdvMarket(aggro) {
  if (!S.market || !S.market.open) return;
  const P = S.p[1], reserve = aggro ? 25 : 65;
  for (let i = 0; i < S.market.slots.length; i++) {
    const sl = S.market.slots[i];
    if (!sl || sl.sold) continue;
    const price = marketPrice(1, sl.kind);
    if (canBuyMarket(1, i) && P.gold >= price + reserve) {
      if (aggro || marketDiscount(1) > 0 || ['m_bond', 'm_horn', 'm_bell', 'm_repair', 'm_drop'].includes(sl.kind)) {
        buyMarket(1, i);
        break;
      }
    }
  }
}
function aiAdvApplyPolicy(adv) {
  const P = S.p[1], pol = aiAdvPolicy(adv);
  // DEFEND_MID_HOLD 시 pauseMacro = true로 추가 경제 확장 보류
  if (!pol.pauseMacro && (adv.state === 'CONTAIN_AND_MACRO' || adv.state === 'GREEDY_SCALE_AND_CONTROL')) {
    const econ = P.nation === 'kingdom' ? 'supply' : P.nation === 'holy' ? 'prayer' : 'mercury';
    if (owned(P, econ) < 3 && canBuy(1, econ)) aiBuild(econ);
  }
  aiAdvMarket(pol.marketAggro);
  // 목표 라인 비율에 따라 대기 중인 일반 유닛 재배치 (2R 미만 바텀 진입 차단)
  const all = P.roster.reduce((n, u) => n + worth(u.kind), 0) || 1;
  const movable = u => !UNITS[u.kind].cargo && !UNITS[u.kind].tend && !UNITS[u.kind].levy && !UNITS[u.kind].sacred && !UNITS[u.kind].trio && !['apostate', 'rightarm', 'oortwhale', STUDENT].includes(u.kind);
  if (pol.top > 0) {
    for (const u of P.roster) {
      if (aiForce(0) / all >= pol.top) break;
      if (u.lane === 1 && movable(u)) aiPlace(u, 0);
    }
  }
  if (S.round >= 2 && pol.bot > 0) {
    for (const u of P.roster) {
      if (aiForce(LOW.lane) / all >= pol.bot) break;
      if (u.lane === 1 && movable(u)) aiPlace(u, LOW.lane);
    }
  }
  aiPenance();
}
function aiAdvShop() {
  const adv = aiAdvGet();
  adv.stateSince = 0;
  adv.lastEval = -999;
  aiShop();
  updateTacticalState(1, adv);
  aiAdvApplyPolicy(adv);
  renderAiDbgInfo(adv);
}
function aiAdvTurn() {
  const adv = aiAdvGet();
  aiTurn();
  updateTacticalState(1, adv);
  aiAdvApplyPolicy(adv);
  renderAiDbgInfo(adv);
}
function aiAdvStep() {
  aiStep();
  const adv = aiAdvGet();
  if (clock() - adv.lastEval >= AI_THINK) {
    updateTacticalState(1, adv);
    if (AI_ADV_DEBUG) renderAiDbgInfo(adv);
  }
}
(function wireAiDbgBtn() {
  const btn = document.querySelector('#aiDbg');
  if (btn && btn.addEventListener) btn.addEventListener('click', () => toggleAiAdvDebug());
})();
