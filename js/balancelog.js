// P0~P2 밸런스 패치 재검증용 기록 모듈 (balancelog.js)
// - 게임 로직·밸런스 수치 변경 없음, 읽기 전용 훅만 연결
// - 사용: 콘솔에서 setMatchLabel('M1'~'M5'), exportBalanceLog('csv'|'json'), clearBalanceLog()

let BALANCE_LOG_ON = true;
let BALANCE_MATCH_LABEL = '';
let BALANCE_LOGS = [];
const BAL_STORE_KEY = 'balanceLogs_v1';

try {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(BAL_STORE_KEY) : null;
  if (saved) BALANCE_LOGS = JSON.parse(saved) || [];
} catch (_) {}

let _bal = null;
function _newBalSide() {
  return {
    topCaps: 0,
    turretSec: 0,
    midMaxStacks: 0,
    midLoots: 0,
    midLootGold: 0,
    eggPicks: 0,
    eggDone: 0,
    eggGoldSum: 0,
    eggDoubleSpells: 0,
    firstSkelSec: null,
    skelR1: 0,
    quests: { spellbreak: null, skywatch: null, harmbird: null },
    greatgateAt: null,
    bombardAt: null,
    quakeDmg: 0,
    totalDmg: 0,
    runeOk: false
  };
}

function balLogReset() {
  if (!BALANCE_LOG_ON) { _bal = null; return; }
  _bal = {
    label: BALANCE_MATCH_LABEL || '',
    elapsedSec: 0,
    sides: [_newBalSide(), _newBalSide()],
    done: false
  };
}

function setMatchLabel(label) {
  BALANCE_MATCH_LABEL = String(label || '').trim();
  if (_bal) _bal.label = BALANCE_MATCH_LABEL;
  return BALANCE_MATCH_LABEL;
}

function balLogTick(dt) {
  if (!BALANCE_LOG_ON || !_bal || _bal.done || S.phase !== 'round') return;
  _bal.elapsedSec += dt;
  if (S.turret && S.turret.owner !== null && !(S.turret.wait > 0)) {
    _bal.sides[S.turret.owner].turretSec += dt;
  }
  const stamp = () => `R${S.round}T${S.turn}(${Math.round(_bal.elapsedSec)}s)`;
  for (let s = 0; s < 2; s++) {
    const P = S.p[s], B = _bal.sides[s];
    if (!B.greatgateAt && P.towers.some(t => t.kind === 'greatgate' && built(t))) B.greatgateAt = stamp();
    if (!B.bombardAt && P.towers.some(t => t.kind === 'bombard' && built(t))) B.bombardAt = stamp();
    if (!B.runeOk && (P.towers.some(t => t.kind === 'runewall' && built(t)) || S.units.some(u => u.side === s && u.kind === 'runegolem'))) B.runeOk = true;
  }
}

function balLogPost(idx, side, lootGold) {
  if (!BALANCE_LOG_ON || !_bal) return;
  const B = _bal.sides[side];
  if (idx === 0) B.topCaps++;
  else if (idx === 1 && lootGold > 0) { B.midLoots++; B.midLootGold += lootGold; }
}

function balLogMidCap(side, run) {
  if (!BALANCE_LOG_ON || !_bal) return;
  if (run >= (POSTS[1]?.cap || 5)) _bal.sides[side].midMaxStacks++;
}

function balLogEggPick(side) {
  if (!BALANCE_LOG_ON || !_bal) return;
  _bal.sides[side].eggPicks++;
}

function balLogEggHatch(side, gold, spellCount) {
  if (!BALANCE_LOG_ON || !_bal) return;
  const B = _bal.sides[side];
  B.eggDone++;
  B.eggGoldSum += gold;
  if (spellCount >= 2) B.eggDoubleSpells++;
}

function balLogSkel(side) {
  if (!BALANCE_LOG_ON || !_bal) return;
  const B = _bal.sides[side];
  if (B.firstSkelSec === null) B.firstSkelSec = Math.round(_bal.elapsedSec);
  if (S.round === 1) B.skelR1++;
}

function balLogQuest(side, id) {
  if (!BALANCE_LOG_ON || !_bal) return;
  if (id === 'spellbreak' || id === 'skywatch' || id === 'harmbird') {
    _bal.sides[side].quests[id] = `R${S.round}T${S.turn}`;
  }
}

function balLogDmg(side, dmg, isQuake) {
  if (!BALANCE_LOG_ON || !_bal || !(dmg > 0) || (side !== 0 && side !== 1)) return;
  _bal.sides[side].totalDmg += dmg;
  if (isQuake) _bal.sides[side].quakeDmg += dmg;
}

function _autoMatchLabel() {
  if (_bal.label) return _bal.label;
  const n0 = S.p[0].nation, n1 = S.p[1].nation;
  const b0 = _bal.sides[0], b1 = _bal.sides[1];
  if (b0.bombardAt || b1.bombardAt || b0.runeOk || b1.runeOk) return 'M5';
  if ((n0 === 'holy' && b0.skelR1 > 0) || (n1 === 'holy' && b1.skelR1 > 0)) return 'M4';
  if (b0.eggPicks + b1.eggPicks > 0) return 'M2';
  if ((n0 === 'academy' && n1 === 'kingdom') || (n1 === 'academy' && n0 === 'kingdom')) return 'M1';
  if (b0.topCaps > 0 || b1.topCaps > 0) return 'M3';
  return 'AUTO';
}

function _buildRow(side) {
  const B = _bal.sides[side];
  const eggRate = B.eggPicks ? Math.round(100 * B.eggDone / B.eggPicks) + '%' : '-';
  const eggAvgG = B.eggDone ? Math.round(B.eggGoldSum / B.eggDone) : 0;
  const quakePct = B.totalDmg > 0 ? (100 * B.quakeDmg / B.totalDmg).toFixed(1) + '%' : '0%';
  return {
    진영: side === 0 ? '내 진영(0)' : '상대(1)',
    세력: S.p[side].nation,
    윗길점령: B.topCaps,
    감시탑s: Math.round(B.turretSec),
    가운데5중첩: B.midMaxStacks,
    탈환회수: B.midLoots,
    탈환G: B.midLootGold,
    알도착_시도: `${B.eggDone}/${B.eggPicks}(${eggRate})`,
    알평균G: eggAvgG,
    알2주문: B.eggDoubleSpells,
    첫해골s: B.firstSkelSec ?? '-',
    R1해골: B.skelR1,
    주문돌파: B.quests.spellbreak || '-',
    대공경계: B.quests.skywatch || '-',
    해로운새: B.quests.harmbird || '-',
    수도성채: B.greatgateAt || '-',
    천둥포: B.bombardAt || '-',
    지진피해: `${Math.round(B.quakeDmg)}(${quakePct})`,
    룬성립: B.runeOk ? 'Y' : 'N'
  };
}

function _csvHeader() {
  return ['label','n0','n1','winner','round','turn','sec','side','nation','topCaps','turretSec','mid5Stack','midLoots','midLootGold','eggDone','eggPicks','eggAvgG','egg2Spell','firstSkelSec','skelR1','spellbreak','skywatch','harmbird','greatgateAt','bombardAt','quakeDmg','quakePct','runeOk'].join(',');
}
function _recToCsvLines(rec) {
  return rec.sides.map((B, s) => {
    const qPct = B.totalDmg > 0 ? (100 * B.quakeDmg / B.totalDmg).toFixed(1) : '0';
    const eggAvg = B.eggDone ? Math.round(B.eggGoldSum / B.eggDone) : 0;
    return [
      rec.label, rec.nations[0], rec.nations[1], rec.winner, rec.round, rec.turn, rec.sec,
      s, rec.nations[s], B.topCaps, Math.round(B.turretSec), B.midMaxStacks, B.midLoots, B.midLootGold,
      B.eggDone, B.eggPicks, eggAvg, B.eggDoubleSpells, B.firstSkelSec ?? '', B.skelR1,
      B.quests.spellbreak || '', B.quests.skywatch || '', B.quests.harmbird || '',
      B.greatgateAt || '', B.bombardAt || '', Math.round(B.quakeDmg), qPct, B.runeOk ? 'Y' : 'N'
    ].join(',');
  });
}

function balLogFinish() {
  if (!BALANCE_LOG_ON || !_bal || _bal.done) return;
  _bal.done = true;
  const winner = S.lose[0] && S.lose[1] ? 'draw' : S.lose[0] ? 1 : 0;
  const rec = {
    at: new Date().toISOString(),
    label: _autoMatchLabel(),
    nations: [S.p[0].nation, S.p[1].nation],
    winner,
    round: S.round,
    turn: S.turn,
    sec: Math.round(_bal.elapsedSec),
    sides: _bal.sides
  };
  BALANCE_LOGS.push(rec);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(BAL_STORE_KEY, JSON.stringify(BALANCE_LOGS));
  } catch (_) {}
  if (typeof console !== 'undefined') {
    console.log(`[BAL-LOG] 매치업=${rec.label} | ${rec.nations[0]} vs ${rec.nations[1]} | 승자=${winner} | R${rec.round}T${rec.turn} (${rec.sec}s)`);
    if (console.table) console.table([_buildRow(0), _buildRow(1)]);
    console.log('[BAL-CSV]\n' + _recToCsvLines(rec).join('\n'));
  }
}

function exportBalanceLog(format = 'csv') {
  const out = format === 'json'
    ? JSON.stringify(BALANCE_LOGS)
    : [_csvHeader(), ...BALANCE_LOGS.flatMap(_recToCsvLines)].join('\n');
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(out).catch(() => {});
  }
  if (typeof console !== 'undefined') console.log(out);
  return out;
}

function clearBalanceLog() {
  BALANCE_LOGS = [];
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(BAL_STORE_KEY); } catch (_) {}
  return true;
}

if (typeof window !== 'undefined') {
  window.BALANCE_LOG_ON = BALANCE_LOG_ON;
  window.setMatchLabel = setMatchLabel;
  window.exportBalanceLog = exportBalanceLog;
  window.clearBalanceLog = clearBalanceLog;
  window.BALANCE_LOGS = BALANCE_LOGS;
}
