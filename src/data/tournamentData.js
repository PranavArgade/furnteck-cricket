export const MAX_OVERS = 5;
export const MAX_LEGAL_BALLS = MAX_OVERS * 6; // 30 legal balls per innings

export const TOURNAMENT_RULES = [
  'Each match will be of 5 overs.',
  'Bowling Calculation: 2/1/1/1 (4 Bowlers).',
  'Time Limit will be followed. Otherwise penalty will be given.',
  'Speed Limit will be maintained.',
  'Any team found misbehaving will be disqualified from the tournament or the player will be banned for that match.',
  'If Match No.1 is in progress, the team playing in Match No.2 must be ready.',
  "Umpire's decision will be final.",
];

export const AWARD_DEFINITIONS = [
  { key: 'winnerTrophy', label: 'Winner Trophy', type: 'team', accent: 'gold' },
  { key: 'runnerTrophy', label: 'Runner Trophy', type: 'team', accent: 'silver' },
  { key: 'manOfTheSeries', label: 'Man of the Series', type: 'player', accent: 'gold' },
  { key: 'bestBatsman', label: 'Best Batsman', type: 'player', accent: 'sky' },
  { key: 'bestBowler', label: 'Best Bowler', type: 'player', accent: 'red' },
  { key: 'bestFielder', label: 'Best Fielder', type: 'player', accent: 'emerald' },
];

export const INITIAL_TEAMS = {
  '7-warriors': {
    id: '7-warriors',
    name: '7 Warriors',
    shortName: '7W',
    group: 'A',
    color: '#facc15',
    players: [
      { id: '7w-1', jersey: '18', name: 'DATTA', size: 'XL' },
      { id: '7w-2', jersey: '45', name: 'VISHAL', size: 'M' },
      { id: '7w-3', jersey: '7', name: 'JADHAV', size: 'XXL' },
      { id: '7w-4', jersey: '1', name: 'SANTOSH', size: 'L' },
      { id: '7w-5', jersey: '22', name: 'GAURANG', size: 'XL' },
      { id: '7w-6', jersey: '12', name: 'ANUP', size: 'L' },
      { id: '7w-7', jersey: '23', name: 'ROHINI', size: 'S' },
    ],
  },
  'elite-challengers': {
    id: 'elite-challengers',
    name: 'Elite Challengers',
    shortName: 'EC',
    group: 'A',
    color: '#38bdf8',
    players: [
      { id: 'ec-1', jersey: '20', name: 'SUDARSHAN', size: 'M' },
      { id: 'ec-2', jersey: '12', name: 'PRATHAMESH', size: 'XXL' },
      { id: 'ec-3', jersey: '2', name: 'DNYANESHWAR', size: 'L' },
      { id: 'ec-4', jersey: '29', name: 'MAYUR', size: 'XL' },
      { id: 'ec-5', jersey: '31', name: 'GYAN', size: 'XL' },
      { id: 'ec-6', jersey: '9', name: 'NAVNATH', size: 'XL' },
    ],
  },
  'the-royal-warriors': {
    id: 'the-royal-warriors',
    name: 'The Royal Warriors',
    shortName: 'TRW',
    group: 'A',
    color: '#a855f7',
    players: [
      { id: 'trw-1', jersey: '1', name: 'DEEPAK', size: 'L' },
      { id: 'trw-2', jersey: '83', name: 'PRANAV', size: 'XXL' },
      { id: 'trw-3', jersey: '27', name: 'AMIT', size: 'L' },
      { id: 'trw-4', jersey: '13', name: 'DANNY', size: 'M' },
      { id: 'trw-5', jersey: '0', name: 'TANVIR', size: 'XL' },
      { id: 'trw-6', jersey: '4', name: 'TANUJ', size: 'XL' },
      { id: 'trw-7', jersey: '11', name: 'SAKSHI', size: 'S' },
    ],
  },
  'royal-strikers': {
    id: 'royal-strikers',
    name: 'Royal Strikers',
    shortName: 'RS',
    group: 'B',
    color: '#ef4444',
    players: [
      { id: 'rs-1', jersey: '18', name: 'SANDIP', size: 'M' },
      { id: 'rs-2', jersey: '77', name: 'LALIT', size: 'L' },
      { id: 'rs-3', jersey: '1', name: 'KAIBALYA', size: 'M' },
      { id: 'rs-4', jersey: '7', name: 'NAGESH', size: 'XL' },
      { id: 'rs-5', jersey: '6', name: 'KARINA', size: 'M' },
      { id: 'rs-6', jersey: '45', name: 'ADITI', size: 'M' },
      { id: 'rs-7', jersey: '11', name: 'SWAPNIL', size: 'M' },
    ],
  },
  'game-changers': {
    id: 'game-changers',
    name: 'Game Changers',
    shortName: 'GC',
    group: 'B',
    color: '#22c55e',
    players: [
      { id: 'gc-1', jersey: '28', name: 'MANOHAR', size: 'XXL' },
      { id: 'gc-2', jersey: '18', name: 'AKSHAY', size: 'XL' },
      { id: 'gc-3', jersey: '16', name: 'SAYALI', size: 'L' },
      { id: 'gc-4', jersey: '18', name: 'VISHWAJIT', size: 'L' },
      { id: 'gc-5', jersey: '25', name: 'HR', size: 'XL' },
      { id: 'gc-6', jersey: '45', name: 'AKSHAY', size: 'L' },
      { id: 'gc-7', jersey: '47', name: 'VIKAS', size: 'XL' },
    ],
  },
  'knight-riders': {
    id: 'knight-riders',
    name: 'Knight Riders',
    shortName: 'KR',
    group: 'B',
    color: '#f97316',
    players: [
      { id: 'kr-1', jersey: '27', name: 'KRISHNA', size: 'XL' },
      { id: 'kr-2', jersey: '45', name: 'RAMESH', size: 'L' },
      { id: 'kr-3', jersey: '1122', name: 'SAGAR', size: 'L' },
      { id: 'kr-4', jersey: '9', name: 'KUNAL', size: 'XL' },
      { id: 'kr-5', jersey: '16', name: 'PALLAVI', size: 'M' },
      { id: 'kr-6', jersey: '7', name: 'ANANAD', size: 'L' },
      { id: 'kr-7', jersey: '29', name: 'GANESH', size: 'XL' },
    ],
  },
};

export const TEAM_ORDER = [
  '7-warriors',
  'elite-challengers',
  'the-royal-warriors',
  'royal-strikers',
  'game-changers',
  'knight-riders',
];

export function createEmptyInnings(battingTeamId = '', bowlingTeamId = '') {
  return {
    battingTeamId,
    bowlingTeamId,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: {
      wd: 0,
      nb: 0,
      bye: 0,
      lb: 0,
      penalty: 0,
    },
    strikerId: '',
    nonStrikerId: '',
    bowlerId: '',
    batsmenStats: {},
    bowlersStats: {},
    outPlayers: [],
    ballLog: [],
    allOut: false,
    completed: false,
  };
}

function createMatch({
  id,
  matchNumber,
  time,
  stage,
  group = null,
  teamAId = '',
  teamBId = '',
  teamAPlaceholder = 'TBD',
  teamBPlaceholder = 'TBD',
}) {
  return {
    id,
    matchNumber,
    title: `Match ${matchNumber}`,
    time,
    stage, // 'Group A' | 'Group B' | 'Semi-Final 1' | 'Semi-Final 2' | 'Final'
    group, // 'A' | 'B' | null
    teamAId,
    teamBId,
    teamAPlaceholder,
    teamBPlaceholder,
    status: 'Upcoming', // 'Upcoming' | 'Live' | 'Completed'
    tossWinnerId: '',
    tossDecision: '', // 'Bat' | 'Bowl'
    currentInnings: 1, // 1 | 2
    target: null,
    winnerId: '',
    resultText: '',
    innings1: createEmptyInnings(teamAId, teamBId),
    innings2: createEmptyInnings(teamBId, teamAId),
    history: [],
  };
}

export function createInitialTournamentState() {
  const matches = {
    m1: createMatch({
      id: 'm1',
      matchNumber: 1,
      time: '8:30 AM',
      stage: 'Group B',
      group: 'B',
      teamAId: 'royal-strikers',
      teamBId: 'game-changers',
    }),
    m2: createMatch({
      id: 'm2',
      matchNumber: 2,
      time: '9:10 AM',
      stage: 'Group A',
      group: 'A',
      teamAId: '7-warriors',
      teamBId: 'elite-challengers',
    }),
    m3: createMatch({
      id: 'm3',
      matchNumber: 3,
      time: '9:50 AM',
      stage: 'Group B',
      group: 'B',
      teamAId: 'royal-strikers',
      teamBId: 'knight-riders',
    }),
    m4: createMatch({
      id: 'm4',
      matchNumber: 4,
      time: '10:30 AM',
      stage: 'Group A',
      group: 'A',
      teamAId: '7-warriors',
      teamBId: 'the-royal-warriors',
    }),
    m5: createMatch({
      id: 'm5',
      matchNumber: 5,
      time: '11:10 AM',
      stage: 'Group B',
      group: 'B',
      teamAId: 'game-changers',
      teamBId: 'knight-riders',
    }),
    m6: createMatch({
      id: 'm6',
      matchNumber: 6,
      time: '11:50 AM',
      stage: 'Group A',
      group: 'A',
      teamAId: 'elite-challengers',
      teamBId: 'the-royal-warriors',
    }),
    m7: createMatch({
      id: 'm7',
      matchNumber: 7,
      time: 'Semi-Final 1',
      stage: 'Semi-Final 1',
      group: null,
      teamAId: '',
      teamBId: '',
      teamAPlaceholder: 'Group A Topper',
      teamBPlaceholder: 'Group B 2nd Place',
    }),
    m8: createMatch({
      id: 'm8',
      matchNumber: 8,
      time: 'Semi-Final 2',
      stage: 'Semi-Final 2',
      group: null,
      teamAId: '',
      teamBId: '',
      teamAPlaceholder: 'Group A 2nd Place',
      teamBPlaceholder: 'Group B Topper',
    }),
    m9: createMatch({
      id: 'm9',
      matchNumber: 9,
      time: 'Grand Final',
      stage: 'Final',
      group: null,
      teamAId: '',
      teamBId: '',
      teamAPlaceholder: 'Winner of Match 7',
      teamBPlaceholder: 'Winner of Match 8',
    }),
  };

  return {
    teams: structuredClone(INITIAL_TEAMS),
    matches,
    liveMatchId: 'm1',
    awards: {
      winnerTrophy: { value: '', teamId: '' },
      runnerTrophy: { value: '', teamId: '' },
      manOfTheSeries: { value: '', teamId: '', playerId: '' },
      bestBatsman: { value: '', teamId: '', playerId: '' },
      bestBowler: { value: '', teamId: '', playerId: '' },
      bestFielder: { value: '', teamId: '', playerId: '' },
    },
    lastUpdated: Date.now(),
  };
}

export const MATCH_ORDER = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9'];

function clampInt(val, min, max, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(num)));
}

function cleanText(val, maxLen = 120) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLen);
}

const VALID_STATUSES = new Set(['Upcoming', 'Live', 'Completed']);
const VALID_TOSS_DECISIONS = new Set(['', 'Bat', 'Bowl']);

/**
 * Hydrates and sanitizes state returned from Firebase RTDB or localStorage so missing
 * empty arrays/objects stripped by Firebase or malformed values never break rendering or scoring.
 */
export function hydrateTournamentState(raw) {
  const base = createInitialTournamentState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  const teams = { ...base.teams };
  if (raw.teams && typeof raw.teams === 'object') {
    for (const teamId of Object.keys(base.teams)) {
      const incomingTeam = raw.teams[teamId];
      if (incomingTeam && typeof incomingTeam === 'object') {
        teams[teamId] = {
          ...base.teams[teamId],
          name: cleanText(incomingTeam.name, 60) || base.teams[teamId].name,
          shortName: cleanText(incomingTeam.shortName, 8) || base.teams[teamId].shortName,
          players: Array.isArray(incomingTeam.players)
            ? incomingTeam.players
            : base.teams[teamId].players,
        };
      }
    }
  }

  const hydrateInnings = (inn, fallback) => {
    if (!inn || typeof inn !== 'object') return fallback;
    const rawExtras = inn.extras && typeof inn.extras === 'object' ? inn.extras : {};
    return {
      battingTeamId: typeof inn.battingTeamId === 'string' ? inn.battingTeamId : fallback.battingTeamId,
      bowlingTeamId: typeof inn.bowlingTeamId === 'string' ? inn.bowlingTeamId : fallback.bowlingTeamId,
      runs: clampInt(inn.runs, 0, 999, 0),
      wickets: clampInt(inn.wickets, 0, 10, 0),
      legalBalls: clampInt(inn.legalBalls, 0, MAX_LEGAL_BALLS, 0),
      extras: {
        wd: clampInt(rawExtras.wd, 0, 200, 0),
        nb: clampInt(rawExtras.nb, 0, 200, 0),
        bye: clampInt(rawExtras.bye, 0, 200, 0),
        lb: clampInt(rawExtras.lb, 0, 200, 0),
        penalty: clampInt(rawExtras.penalty, -100, 100, 0),
      },
      strikerId: typeof inn.strikerId === 'string' ? inn.strikerId : '',
      nonStrikerId: typeof inn.nonStrikerId === 'string' ? inn.nonStrikerId : '',
      bowlerId: typeof inn.bowlerId === 'string' ? inn.bowlerId : '',
      batsmenStats:
        inn.batsmenStats && typeof inn.batsmenStats === 'object' && !Array.isArray(inn.batsmenStats)
          ? inn.batsmenStats
          : {},
      bowlersStats:
        inn.bowlersStats && typeof inn.bowlersStats === 'object' && !Array.isArray(inn.bowlersStats)
          ? inn.bowlersStats
          : {},
      outPlayers: Array.isArray(inn.outPlayers)
        ? inn.outPlayers.filter((x) => typeof x === 'string')
        : [],
      ballLog: Array.isArray(inn.ballLog) ? inn.ballLog.filter((b) => b && typeof b === 'object') : [],
      allOut: Boolean(inn.allOut),
      completed: Boolean(inn.completed),
    };
  };

  const matches = {};
  for (const mId of MATCH_ORDER) {
    const def = base.matches[mId];
    const incoming = raw.matches?.[mId];
    if (!incoming || typeof incoming !== 'object') {
      matches[mId] = def;
    } else {
      const status = VALID_STATUSES.has(incoming.status) ? incoming.status : def.status;
      const tossDecision = VALID_TOSS_DECISIONS.has(incoming.tossDecision)
        ? incoming.tossDecision
        : '';
      matches[mId] = {
        ...def,
        teamAId: typeof incoming.teamAId === 'string' ? incoming.teamAId : def.teamAId,
        teamBId: typeof incoming.teamBId === 'string' ? incoming.teamBId : def.teamBId,
        status,
        tossWinnerId: typeof incoming.tossWinnerId === 'string' ? incoming.tossWinnerId : '',
        tossDecision,
        currentInnings: incoming.currentInnings === 2 ? 2 : 1,
        target:
          incoming.target !== null && incoming.target !== undefined
            ? clampInt(incoming.target, 1, 999, null)
            : null,
        winnerId: typeof incoming.winnerId === 'string' ? incoming.winnerId : '',
        resultText: cleanText(incoming.resultText, 140),
        innings1: hydrateInnings(incoming.innings1, def.innings1),
        innings2: hydrateInnings(incoming.innings2, def.innings2),
        history: Array.isArray(incoming.history) ? incoming.history.slice(-40) : [],
      };
    }
  }

  const awards = { ...base.awards };
  if (raw.awards && typeof raw.awards === 'object') {
    for (const def of AWARD_DEFINITIONS) {
      const incomingAward = raw.awards[def.key];
      if (incomingAward && typeof incomingAward === 'object') {
        awards[def.key] = {
          ...base.awards[def.key],
          value: cleanText(incomingAward.value, 80),
          teamId: typeof incomingAward.teamId === 'string' ? incomingAward.teamId : '',
          ...(def.type === 'player'
            ? {
                playerId:
                  typeof incomingAward.playerId === 'string' ? incomingAward.playerId : '',
              }
            : {}),
        };
      }
    }
  }

  return {
    teams,
    matches,
    liveMatchId: raw.liveMatchId && matches[raw.liveMatchId] ? raw.liveMatchId : 'm1',
    awards,
    lastUpdated: Number.isFinite(Number(raw.lastUpdated)) ? Number(raw.lastUpdated) : Date.now(),
  };
}
