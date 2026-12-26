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
    color: '#f97316',
    logo: '/teams/7-warriors.jpg',
    impactPlayerId: '',
    players: [
      { id: '7w-1', jersey: '18', name: 'DATTA' },
      { id: '7w-2', jersey: '45', name: 'VISHAL' },
      { id: '7w-3', jersey: '7', name: 'JADHAV' },
      { id: '7w-4', jersey: '1', name: 'SANTOSH' },
      { id: '7w-5', jersey: '22', name: 'GAURANG' },
      { id: '7w-6', jersey: '12', name: 'ANUP' },
      { id: '7w-7', jersey: '23', name: 'ROHINI' },
    ],
  },
  'elite-challengers': {
    id: 'elite-challengers',
    name: 'Elite Challengers',
    shortName: 'EC',
    group: 'A',
    color: '#0284c7',
    logo: '/teams/elite-challengers.jpg',
    impactPlayerId: '',
    players: [
      { id: 'ec-1', jersey: '20', name: 'SUDARSHAN' },
      { id: 'ec-2', jersey: '12', name: 'PRATHAMESH' },
      { id: 'ec-3', jersey: '2', name: 'DNYANESHWAR' },
      { id: 'ec-4', jersey: '29', name: 'MAYUR' },
      { id: 'ec-5', jersey: '31', name: 'GYAN' },
      { id: 'ec-6', jersey: '9', name: 'NAVNATH' },
      { id: 'ec-7', jersey: '13', name: 'RUTUJA' },
    ],
  },
  'the-royal-warriors': {
    id: 'the-royal-warriors',
    name: 'The Royal Warriors',
    shortName: 'TRW',
    group: 'A',
    color: '#7c3aed',
    logo: '/teams/the-royal-warriors.jpg',
    impactPlayerId: '',
    players: [
      { id: 'trw-1', jersey: '1', name: 'DEEPAK' },
      { id: 'trw-2', jersey: '83', name: 'PRANAV' },
      { id: 'trw-3', jersey: '27', name: 'AMIT' },
      { id: 'trw-4', jersey: '13', name: 'DANNY' },
      { id: 'trw-5', jersey: '0', name: 'TANVIR' },
      { id: 'trw-6', jersey: '4', name: 'TANUJ' },
      { id: 'trw-7', jersey: '11', name: 'SAKSHI' },
    ],
  },
  'royal-strikers': {
    id: 'royal-strikers',
    name: 'Royal Strikers',
    shortName: 'RS',
    group: 'B',
    color: '#dc2626',
    logo: '/teams/royal-strikers.jpg',
    impactPlayerId: '',
    players: [
      { id: 'rs-1', jersey: '18', name: 'SANDIP' },
      { id: 'rs-2', jersey: '77', name: 'LALIT' },
      { id: 'rs-3', jersey: '1', name: 'KAIBALYA' },
      { id: 'rs-4', jersey: '7', name: 'NAGESH' },
      { id: 'rs-5', jersey: '6', name: 'KARINA' },
      { id: 'rs-6', jersey: '45', name: 'ADITI' },
      { id: 'rs-7', jersey: '11', name: 'SWAPNIL' },
    ],
  },
  'game-changers': {
    id: 'game-changers',
    name: 'Game Changers',
    shortName: 'GC',
    group: 'B',
    color: '#16a34a',
    logo: '/teams/game-changers.jpg',
    impactPlayerId: '',
    players: [
      { id: 'gc-1', jersey: '28', name: 'MANOHAR' },
      { id: 'gc-2', jersey: '18', name: 'AKSHAY' },
      { id: 'gc-3', jersey: '16', name: 'SAYALI' },
      { id: 'gc-4', jersey: '18', name: 'VISHWAJIT' },
      { id: 'gc-5', jersey: '25', name: 'HR' },
      { id: 'gc-6', jersey: '45', name: 'AKSHAY' },
      { id: 'gc-7', jersey: '47', name: 'VIKAS' },
    ],
  },
  'knight-riders': {
    id: 'knight-riders',
    name: 'Knight Riders',
    shortName: 'KR',
    group: 'B',
    color: '#ea580c',
    logo: '/teams/knight-riders.jpg',
    impactPlayerId: '',
    players: [
      { id: 'kr-1', jersey: '27', name: 'KRISHNA' },
      { id: 'kr-2', jersey: '45', name: 'RAMESH' },
      { id: 'kr-3', jersey: '1122', name: 'SAGAR' },
      { id: 'kr-4', jersey: '9', name: 'KUNAL' },
      { id: 'kr-5', jersey: '16', name: 'PALLAVI' },
      { id: 'kr-6', jersey: '7', name: 'ANANAD' },
      { id: 'kr-7', jersey: '29', name: 'GANESH' },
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
    fielderStats: {},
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
    umpire1: '',
    umpire2: '',
    impactPlayerAId: '',
    impactPlayerBId: '',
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

function toArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val);
  return [];
}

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
        const removedIds = new Set(
          toArray(incomingTeam.removedPlayerIds).filter((x) => typeof x === 'string')
        );
        const basePlayers = base.teams[teamId].players.filter((p) => !removedIds.has(p.id));
        const baseIds = new Set(base.teams[teamId].players.map((p) => p.id));

        // Preserve any custom players added by Sports Committee (supports both Array and Firebase object-map shapes)
        const extraPlayers = toArray(incomingTeam.players)
          .filter(
            (p) =>
              p &&
              typeof p === 'object' &&
              typeof p.id === 'string' &&
              p.id.trim().length > 0 &&
              !baseIds.has(p.id) &&
              !removedIds.has(p.id)
          )
          .slice(0, 25)
          .map((p) => ({
            id: cleanText(p.id, 40),
            jersey: cleanText(String(p.jersey ?? ''), 8) || 'IP',
            name: cleanText(p.name, 40) || 'PLAYER',
            isCustom: true,
          }));

        const mergedPlayers = [...basePlayers, ...extraPlayers];
        const validPlayerIds = new Set(mergedPlayers.map((p) => p.id));
        const impactPlayerId =
          typeof incomingTeam.impactPlayerId === 'string' &&
          validPlayerIds.has(incomingTeam.impactPlayerId)
            ? incomingTeam.impactPlayerId
            : '';

        teams[teamId] = {
          ...base.teams[teamId],
          name: cleanText(incomingTeam.name, 60) || base.teams[teamId].name,
          shortName: cleanText(incomingTeam.shortName, 8) || base.teams[teamId].shortName,
          logo: base.teams[teamId].logo,
          impactPlayerId,
          removedPlayerIds: Array.from(removedIds),
          players: mergedPlayers,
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
      fielderStats:
        inn.fielderStats && typeof inn.fielderStats === 'object' && !Array.isArray(inn.fielderStats)
          ? inn.fielderStats
          : {},
      outPlayers: toArray(inn.outPlayers).filter((x) => typeof x === 'string'),
      ballLog: toArray(inn.ballLog).filter((b) => b && typeof b === 'object'),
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
        umpire1: cleanText(incoming.umpire1, 60),
        umpire2: cleanText(incoming.umpire2, 60),
        impactPlayerAId:
          typeof incoming.impactPlayerAId === 'string' ? incoming.impactPlayerAId : '',
        impactPlayerBId:
          typeof incoming.impactPlayerBId === 'string' ? incoming.impactPlayerBId : '',
        currentInnings: incoming.currentInnings === 2 ? 2 : 1,
        target:
          incoming.target !== null && incoming.target !== undefined
            ? clampInt(incoming.target, 1, 999, null)
            : null,
        winnerId: typeof incoming.winnerId === 'string' ? incoming.winnerId : '',
        resultText: cleanText(incoming.resultText, 140),
        innings1: hydrateInnings(incoming.innings1, def.innings1),
        innings2: hydrateInnings(incoming.innings2, def.innings2),
        history: toArray(incoming.history).slice(-40),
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
