import {
  createEmptyInnings,
  MATCH_ORDER,
  MAX_LEGAL_BALLS,
  MAX_OVERS,
  TEAM_ORDER,
} from '../data/tournamentData.js';

/**
 * Format legal ball count into standard cricket overs notation (e.g., 14 -> "2.2", 30 -> "5.0")
 */
export function formatOvers(legalBalls = 0) {
  const safe = Math.max(0, Number(legalBalls) || 0);
  const overs = Math.floor(safe / 6);
  const balls = safe % 6;
  return `${overs}.${balls}`;
}

/**
 * Convert legal balls to decimal overs for Run Rate / NRR calculation
 */
export function ballsToDecimalOvers(legalBalls = 0) {
  return Math.max(0, Number(legalBalls) || 0) / 6;
}

/**
 * Calculate Current Run Rate
 */
export function calcRunRate(runs = 0, legalBalls = 0) {
  if (!legalBalls || legalBalls <= 0) return '0.00';
  return ((runs / legalBalls) * 6).toFixed(2);
}

/**
 * Calculate Required Run Rate in 2nd innings
 */
export function calcRequiredRunRate(target, runs = 0, legalBalls = 0) {
  if (!target) return null;
  const remainingRuns = Math.max(0, target - runs);
  const remainingBalls = Math.max(0, MAX_LEGAL_BALLS - legalBalls);
  if (remainingRuns === 0) return '0.00';
  if (remainingBalls === 0) return '—';
  return ((remainingRuns / remainingBalls) * 6).toFixed(2);
}

export function getTeamName(teams, teamId, placeholder = 'TBD') {
  if (teamId && teams?.[teamId]) return teams[teamId].name;
  return placeholder;
}

export function getTeamShort(teams, teamId, placeholder = 'TBD') {
  if (teamId && teams?.[teamId]) return teams[teamId].shortName;
  return placeholder.slice(0, 3).toUpperCase();
}

export function getPlayerById(teams, teamId, playerId) {
  if (!teamId || !playerId || !teams?.[teamId]) return null;
  return teams[teamId].players.find((p) => p.id === playerId) || null;
}

export function formatPlayerDisplay(player) {
  if (!player) return 'Not Selected';
  return `#${player.jersey} ${player.name}`;
}

export function getActiveInnings(match) {
  return match.currentInnings === 2 ? match.innings2 : match.innings1;
}

export function getActiveInningsKey(match) {
  return match.currentInnings === 2 ? 'innings2' : 'innings1';
}

export function getMaxWicketsForTeam(teams, teamId) {
  const squadSize = teams?.[teamId]?.players?.length || 7;
  // In cricket, all out occurs when squadSize - 1 wickets fall
  return Math.max(1, squadSize - 1);
}

/**
 * Analyze 2/1/1/1 Bowling Rule for an innings:
 * - Max 2 overs (12 legal balls) for any single bowler
 * - At most ONE bowler may exceed 1 over (> 6 legal balls) in an innings
 * - Max 4 bowlers per innings (2/1/1/1 format)
 * - Same bowler cannot bowl consecutive overs
 */
export function analyzeBowlingRule(innings, teams) {
  const stats = innings?.bowlersStats || {};
  const bowlingTeamId = innings?.bowlingTeamId;
  const bowlersOverOne = [];
  const bowlersExceedingTwo = [];
  const distinctBowlersUsed = [];
  const warnings = [];

  for (const [playerId, s] of Object.entries(stats)) {
    const balls = s?.balls || 0;
    const totalActivity = balls + (s?.wides || 0) + (s?.noBalls || 0);
    const player = getPlayerById(teams, bowlingTeamId, playerId);
    const label = player ? formatPlayerDisplay(player) : playerId;

    if (totalActivity > 0) {
      distinctBowlersUsed.push({ playerId, label, balls });
    }
    if (balls > 12) {
      bowlersExceedingTwo.push({ playerId, label, balls });
    }
    if (balls > 6) {
      bowlersOverOne.push({ playerId, label, balls });
    }
  }

  if (bowlersExceedingTwo.length > 0) {
    warnings.push({
      severity: 'error',
      code: 'MAX_OVER_EXCEEDED',
      message: `2/1/1/1 Violation: ${bowlersExceedingTwo
        .map((b) => `${b.label} (${formatOvers(b.balls)} ov)`)
        .join(', ')} exceeded the 2-over bowler limit!`,
    });
  }

  if (bowlersOverOne.length > 1) {
    warnings.push({
      severity: 'error',
      code: 'MULTIPLE_TWO_OVER_BOWLERS',
      message: `2/1/1/1 Violation: More than one bowler has started a 2nd over (${bowlersOverOne
        .map((b) => `${b.label}: ${formatOvers(b.balls)}`)
        .join(', ')}). Only 1 bowler may bowl 2 overs!`,
    });
  }

  if (distinctBowlersUsed.length > 4) {
    warnings.push({
      severity: 'warning',
      code: 'TOO_MANY_BOWLERS',
      message: `2/1/1/1 Notice: ${distinctBowlersUsed.length} bowlers used in this innings (standard rule is 4 bowlers: 2/1/1/1).`,
    });
  }

  // Proactive alerts for currently selected bowler BEFORE they bowl the next ball
  const currentBowlerId = innings?.bowlerId;
  const legalBalls = innings?.legalBalls || 0;
  const ballLog = innings?.ballLog || [];

  if (currentBowlerId && legalBalls < MAX_LEGAL_BALLS) {
    const currentBalls = stats[currentBowlerId]?.balls || 0;
    const player = getPlayerById(teams, bowlingTeamId, currentBowlerId);
    const label = player ? formatPlayerDisplay(player) : 'Current bowler';

    // Consecutive over check when an over has just finished
    if (legalBalls > 0 && legalBalls % 6 === 0) {
      const lastLegal = [...ballLog].reverse().find((b) => b.isLegalBall);
      if (lastLegal && lastLegal.bowlerId === currentBowlerId) {
        warnings.push({
          severity: 'warning',
          code: 'CONSECUTIVE_OVER',
          message: `Over ${legalBalls / 6} complete! ${label} cannot bowl consecutive overs — select a different bowler.`,
        });
      }
    }

    if (currentBalls === 12) {
      warnings.push({
        severity: 'warning',
        code: 'BOWLER_AT_MAX',
        message: `${label} has completed their max quota of 2.0 overs. Select another bowler.`,
      });
    } else if (
      currentBalls === 6 &&
      bowlersOverOne.length >= 1 &&
      !bowlersOverOne.some((b) => b.playerId === currentBowlerId)
    ) {
      warnings.push({
        severity: 'warning',
        code: 'SECOND_OVER_SLOT_TAKEN',
        message: `2/1/1/1 Alert: ${bowlersOverOne[0].label} already claimed the 2-over slot. ${label} should not bowl a 2nd over!`,
      });
    }
  }

  return {
    hasViolation: warnings.some((w) => w.severity === 'error'),
    hasWarning: warnings.length > 0,
    warnings,
    bowlersOverOne,
    bowlersExceedingTwo,
    distinctBowlersUsed,
  };
}

/**
 * Create a lightweight undo snapshot of the match (excluding nested history)
 */
function createUndoSnapshot(match) {
  const { history, ...rest } = match;
  return structuredClone(rest);
}

/**
 * Apply Toss selection to a match and align innings 1 & 2 teams (if scoring hasn't started yet)
 */
export function applyTossToMatch(match, tossWinnerId, tossDecision) {
  const next = structuredClone(match);
  next.tossWinnerId = tossWinnerId || '';
  next.tossDecision = tossWinnerId ? tossDecision || '' : '';

  if (next.tossWinnerId && next.tossDecision && next.teamAId && next.teamBId) {
    const otherTeamId = next.tossWinnerId === next.teamAId ? next.teamBId : next.teamAId;
    const batFirstId = next.tossDecision === 'Bat' ? next.tossWinnerId : otherTeamId;
    const bowlFirstId = next.tossDecision === 'Bat' ? otherTeamId : next.tossWinnerId;

    // Only auto-reassign innings teams if no deliveries have been bowled yet
    const hasBalls =
      (next.innings1.ballLog?.length || 0) > 0 ||
      next.innings1.runs > 0 ||
      (next.innings2.ballLog?.length || 0) > 0;

    if (!hasBalls) {
      next.innings1 = createEmptyInnings(batFirstId, bowlFirstId);
      next.innings2 = createEmptyInnings(bowlFirstId, batFirstId);
    }
  }

  return next;
}

/**
 * Record a single delivery (run, extra, or wicket) with full 5-over cricket rules
 *
 * delivery: {
 *   type: 'RUN' | 'WD' | 'NB' | 'BYE' | 'LB' | 'WICKET',
 *   runs: number,            // runs off bat (for RUN/NB) or extra runs (for BYE/LB/WD additional runs)
 *   wicketType?: string,     // 'Bowled' | 'Caught' | 'Run Out' | 'Stumped' | 'LBW' | 'Hit Wicket'
 *   dismissedPlayerId?: string,
 *   nextBatsmanId?: string,
 *   runOutRuns?: number      // runs completed before run-out
 * }
 */
export function recordDelivery(match, delivery, teams) {
  const activeBefore = getActiveInnings(match);
  if (match.status === 'Completed') return match;
  if (activeBefore.legalBalls >= MAX_LEGAL_BALLS || activeBefore.allOut) return match;
  if (match.currentInnings === 2 && match.target && activeBefore.runs >= match.target) return match;

  const next = structuredClone(match);
  const snapshot = createUndoSnapshot(match);
  next.history = [...(match.history || []).slice(-39), snapshot];

  const innKey = getActiveInningsKey(next);
  const inn = next[innKey];

  const { type, runs = 0 } = delivery;
  const strikerId = inn.strikerId;
  const nonStrikerId = inn.nonStrikerId;
  const bowlerId = inn.bowlerId;

  const ensureBatter = (pid) => {
    if (!pid) return null;
    if (!inn.batsmenStats[pid]) {
      inn.batsmenStats[pid] = { runs: 0, balls: 0, fours: 0, sixes: 0, out: false, dismissal: '' };
    }
    return inn.batsmenStats[pid];
  };

  const ensureBowler = (pid) => {
    if (!pid) return null;
    if (!inn.bowlersStats[pid]) {
      inn.bowlersStats[pid] = { balls: 0, runs: 0, wickets: 0, wides: 0, noBalls: 0 };
    }
    return inn.bowlersStats[pid];
  };

  const batter = ensureBatter(strikerId);
  const bowler = ensureBowler(bowlerId);
  ensureBatter(nonStrikerId);

  let isLegalBall = true;
  let totalRunsAdded = 0;
  let runsForStrikeRotation = 0;
  let label = String(runs);
  let badgeType = 'run';

  if (type === 'RUN') {
    totalRunsAdded = runs;
    runsForStrikeRotation = runs;
    inn.runs += totalRunsAdded;
    inn.legalBalls += 1;

    if (batter) {
      batter.runs += runs;
      batter.balls += 1;
      if (runs === 4) batter.fours += 1;
      if (runs === 6) batter.sixes += 1;
    }
    if (bowler) {
      bowler.balls += 1;
      bowler.runs += runs;
    }

    label = runs === 0 ? '•' : String(runs);
    badgeType = runs === 4 ? 'four' : runs === 6 ? 'six' : runs === 0 ? 'dot' : 'run';
  } else if (type === 'WD') {
    isLegalBall = false;
    const extraRuns = runs; // 0 for standard 1-run wide, or additional runs taken
    totalRunsAdded = 1 + extraRuns;
    runsForStrikeRotation = extraRuns;
    inn.runs += totalRunsAdded;
    inn.extras.wd += totalRunsAdded;

    if (bowler) {
      bowler.runs += totalRunsAdded;
      bowler.wides += 1;
    }

    label = extraRuns > 0 ? `WD+${extraRuns}` : 'WD';
    badgeType = 'extra';
  } else if (type === 'NB') {
    isLegalBall = false;
    const batRuns = runs; // runs scored off the no-ball
    totalRunsAdded = 1 + batRuns;
    runsForStrikeRotation = batRuns;
    inn.runs += totalRunsAdded;
    inn.extras.nb += 1;

    if (batter) {
      batter.runs += batRuns;
      batter.balls += 1; // standard cricket: batter faces the delivery on a no-ball
      if (batRuns === 4) batter.fours += 1;
      if (batRuns === 6) batter.sixes += 1;
    }
    if (bowler) {
      bowler.runs += totalRunsAdded;
      bowler.noBalls += 1;
    }

    label = batRuns > 0 ? `NB+${batRuns}` : 'NB';
    badgeType = 'extra';
  } else if (type === 'BYE') {
    const byeRuns = Math.max(1, runs);
    totalRunsAdded = byeRuns;
    runsForStrikeRotation = byeRuns;
    inn.runs += totalRunsAdded;
    inn.extras.bye += byeRuns;
    inn.legalBalls += 1;

    if (batter) {
      batter.balls += 1;
    }
    if (bowler) {
      bowler.balls += 1;
    }

    label = byeRuns === 1 ? 'B1' : `B${byeRuns}`;
    badgeType = 'extra';
  } else if (type === 'LB') {
    const lbRuns = Math.max(1, runs);
    totalRunsAdded = lbRuns;
    runsForStrikeRotation = lbRuns;
    inn.runs += totalRunsAdded;
    inn.extras.lb += lbRuns;
    inn.legalBalls += 1;

    if (batter) {
      batter.balls += 1;
    }
    if (bowler) {
      bowler.balls += 1;
    }

    label = lbRuns === 1 ? 'LB1' : `LB${lbRuns}`;
    badgeType = 'extra';
  } else if (type === 'WICKET') {
    const runOutRuns = delivery.wicketType === 'Run Out' ? Number(delivery.runOutRuns || 0) : 0;
    totalRunsAdded = runOutRuns;
    runsForStrikeRotation = runOutRuns;
    inn.runs += runOutRuns;
    inn.wickets += 1;
    inn.legalBalls += 1;

    const outId = delivery.dismissedPlayerId || strikerId;
    const outBatter = ensureBatter(outId);

    if (batter) {
      batter.balls += 1;
      if (runOutRuns > 0) batter.runs += runOutRuns;
    }
    if (outBatter) {
      outBatter.out = true;
      outBatter.dismissal = delivery.wicketType || 'Out';
    }
    if (outId && !inn.outPlayers.includes(outId)) {
      inn.outPlayers.push(outId);
    }

    if (bowler) {
      bowler.balls += 1;
      bowler.runs += runOutRuns;
      if (delivery.wicketType !== 'Run Out') {
        bowler.wickets += 1;
      }
    }

    // Replace dismissed batsman with next batsman
    if (outId === strikerId) {
      inn.strikerId = delivery.nextBatsmanId || '';
    } else if (outId === nonStrikerId) {
      inn.nonStrikerId = delivery.nextBatsmanId || '';
    }

    if (delivery.nextBatsmanId) {
      ensureBatter(delivery.nextBatsmanId);
    }

    label = runOutRuns > 0 ? `W+${runOutRuns}` : 'W';
    badgeType = 'wicket';
  }

  // Append to ballLog
  inn.ballLog.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    overDisplay: formatOvers(inn.legalBalls),
    type,
    runs: totalRunsAdded,
    label,
    badgeType,
    isLegalBall,
    strikerId,
    bowlerId,
    wicketType: delivery.wicketType || null,
  });

  // Auto-strike rotation on odd runs (1, 3, etc. -> swap; 0, 2, 4, 6 -> same strike)
  const canRotateStrike = Boolean(inn.strikerId && inn.nonStrikerId);
  if (type !== 'WICKET' && runsForStrikeRotation % 2 === 1 && canRotateStrike) {
    const temp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = temp;
  }

  // Auto-strike rotation at end of over (every 6th legal ball)
  const overCompleted = isLegalBall && inn.legalBalls > 0 && inn.legalBalls % 6 === 0;
  if (overCompleted && inn.strikerId && inn.nonStrikerId) {
    const temp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = temp;
  }

  // Check innings completion conditions
  const maxWickets = getMaxWicketsForTeam(teams, inn.battingTeamId);
  if (inn.wickets >= maxWickets) {
    inn.allOut = true;
    inn.completed = true;
  }
  if (inn.legalBalls >= MAX_LEGAL_BALLS) {
    inn.completed = true;
  }

  // Auto-check 2nd innings chase completion
  if (next.currentInnings === 2 && next.target && inn.runs >= next.target) {
    inn.completed = true;
  }

  if (next.status === 'Upcoming') {
    next.status = 'Live';
  }

  return next;
}

/**
 * Undo last recorded ball / action using snapshot stack
 */
export function undoLastBall(match) {
  if (!match.history || match.history.length === 0) return match;
  const previous = structuredClone(match.history[match.history.length - 1]);
  previous.history = match.history.slice(0, -1);
  return previous;
}

/**
 * Switch from 1st Innings to 2nd Innings
 */
export function switchToSecondInnings(match) {
  const next = structuredClone(match);
  const snapshot = createUndoSnapshot(match);
  next.history = [...(match.history || []).slice(-39), snapshot];

  next.innings1.completed = true;
  next.target = next.innings1.runs + 1;
  next.currentInnings = 2;

  // Ensure innings2 teams are opposite of innings1
  if (!next.innings2.battingTeamId || next.innings2.battingTeamId === next.innings1.battingTeamId) {
    next.innings2.battingTeamId = next.innings1.bowlingTeamId;
    next.innings2.bowlingTeamId = next.innings1.battingTeamId;
  }

  return next;
}

/**
 * Compute match winner and human-readable result string
 */
export function computeMatchResult(match, teams) {
  const i1 = match.innings1;
  const i2 = match.innings2;
  const team1Name = getTeamName(teams, i1.battingTeamId, match.teamAPlaceholder);
  const team2Name = getTeamName(teams, i2.battingTeamId, match.teamBPlaceholder);

  if (i2.runs > i1.runs) {
    const maxWkts = getMaxWicketsForTeam(teams, i2.battingTeamId);
    const wktsLeft = Math.max(1, maxWkts - i2.wickets);
    return {
      winnerId: i2.battingTeamId,
      resultText: `${team2Name} won by ${wktsLeft} wicket${wktsLeft === 1 ? '' : 's'}`,
    };
  }

  if (i1.runs > i2.runs) {
    const margin = i1.runs - i2.runs;
    return {
      winnerId: i1.battingTeamId,
      resultText: `${team1Name} won by ${margin} run${margin === 1 ? '' : 's'}`,
    };
  }

  return {
    winnerId: 'TIE',
    resultText: 'Match Tied',
  };
}

/**
 * Finalize match as Completed
 */
export function finalizeMatch(match, teams, customResultText = '') {
  const next = structuredClone(match);
  const snapshot = createUndoSnapshot(match);
  next.history = [...(match.history || []).slice(-39), snapshot];

  next.innings1.completed = true;
  next.innings2.completed = true;
  next.status = 'Completed';

  const { winnerId, resultText } = computeMatchResult(next, teams);
  next.winnerId = winnerId;
  next.resultText = customResultText.trim() || resultText;

  return next;
}

/**
 * Auto-calculate Points Table for Group A and Group B from Completed group-stage matches
 */
export function calculatePointsTable(tournament) {
  const teams = tournament?.teams || {};
  const matches = tournament?.matches || {};

  const initRow = (teamId) => ({
    teamId,
    teamName: teams[teamId]?.name || teamId,
    shortName: teams[teamId]?.shortName || '',
    group: teams[teamId]?.group || '',
    played: 0,
    won: 0,
    lost: 0,
    tied: 0,
    points: 0,
    runsScored: 0,
    oversFaced: 0,
    runsConceded: 0,
    oversBowled: 0,
    nrr: 0,
  });

  const tableMap = {};
  for (const teamId of TEAM_ORDER) {
    if (teams[teamId]) {
      tableMap[teamId] = initRow(teamId);
    }
  }

  for (const mId of MATCH_ORDER) {
    const m = matches[mId];
    if (!m || !m.group || m.status !== 'Completed') continue;

    const i1 = m.innings1;
    const i2 = m.innings2;
    const t1 = tableMap[i1.battingTeamId];
    const t2 = tableMap[i2.battingTeamId];
    if (!t1 || !t2) continue;

    t1.played += 1;
    t2.played += 1;

    if (m.winnerId === i1.battingTeamId) {
      t1.won += 1;
      t1.points += 2;
      t2.lost += 1;
    } else if (m.winnerId === i2.battingTeamId) {
      t2.won += 1;
      t2.points += 2;
      t1.lost += 1;
    } else if (m.winnerId === 'TIE') {
      t1.tied += 1;
      t2.tied += 1;
      t1.points += 1;
      t2.points += 1;
    }

    // Standard cricket NRR: if a team is bowled all out, overs faced = full allotted overs (5.0)
    const t1MaxWkts = getMaxWicketsForTeam(teams, i1.battingTeamId);
    const t2MaxWkts = getMaxWicketsForTeam(teams, i2.battingTeamId);

    const i1Overs =
      i1.allOut || i1.wickets >= t1MaxWkts
        ? MAX_OVERS
        : ballsToDecimalOvers(i1.legalBalls || MAX_LEGAL_BALLS);

    const i2Overs =
      i2.allOut || i2.wickets >= t2MaxWkts
        ? MAX_OVERS
        : ballsToDecimalOvers(i2.legalBalls || MAX_LEGAL_BALLS);

    t1.runsScored += i1.runs;
    t1.oversFaced += i1Overs;
    t1.runsConceded += i2.runs;
    t1.oversBowled += i2Overs;

    t2.runsScored += i2.runs;
    t2.oversFaced += i2Overs;
    t2.runsConceded += i1.runs;
    t2.oversBowled += i1Overs;
  }

  for (const row of Object.values(tableMap)) {
    const forRate = row.oversFaced > 0 ? row.runsScored / row.oversFaced : 0;
    const againstRate = row.oversBowled > 0 ? row.runsConceded / row.oversBowled : 0;
    const rawNrr = forRate - againstRate;
    row.nrr = row.played > 0 && Number.isFinite(rawNrr) ? Number(rawNrr.toFixed(3)) : 0;
  }

  const sortRows = (rows) =>
    rows.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.nrr !== a.nrr) return b.nrr - a.nrr;
      if (b.won !== a.won) return b.won - a.won;
      return a.teamName.localeCompare(b.teamName);
    });

  const groupA = sortRows(Object.values(tableMap).filter((r) => r.group === 'A'));
  const groupB = sortRows(Object.values(tableMap).filter((r) => r.group === 'B'));

  return { groupA, groupB };
}

/**
 * Format NRR with explicit +/- sign
 */
export function formatNRR(nrr = 0) {
  const num = Number(nrr) || 0;
  if (num > 0) return `+${num.toFixed(3)}`;
  return num.toFixed(3);
}

/**
 * Helper to get last N balls from active innings
 */
export function getLastBalls(innings, count = 6) {
  const log = innings?.ballLog || [];
  return log.slice(-count);
}
