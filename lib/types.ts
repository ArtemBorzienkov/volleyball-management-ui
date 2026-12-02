export interface AuthUser {
  id: string;
  email: string;
  /** Resolved server-side from the linked player — sign-up no longer asks for a name. */
  name: string;
  telegramNickname: string | null;
  role: string;
  playerId: string | null;
}

export interface Player {
  id: string;
  name: string;
  /** The player asked not to be named publicly — render playerDisplayName(), not `name`. */
  isAnonymous?: boolean;
  avatar?: string;
  gender?: "male" | "female";
  active: boolean;
  totalGames: number;
  totalWins: number;
  totalLosses: number;
  setsWon: number;
  setsLost: number;
  pointsScored: number;
  pointsConceded: number;
  tournamentsWon: number;
}

export interface Team {
  player1: Player;
  player2: Player;
}

export interface Game {
  id: string;
  team1: Team;
  team2: Team;
  score: {
    team1Sets: number;
    team2Sets: number;
    sets: { team1: number; team2: number }[];
  };
  date: string;
  location: string;
  eventId: string;
  winner: "team1" | "team2";
}

export interface Event {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  location: string;
  games: Game[];
  winners: Player[];
  status: "upcoming" | "ongoing" | "completed";
}

export interface PlayerStats {
  player: Player;
  winRate: number;
  avgPointsPerGame: number;
  avgPointsDiff: number;
  currentStreak: number;
  longestStreak: number;
}

export interface HeadToHead {
  player1: Player;
  player2: Player;
  gamesAsTeam: number;
  winsAsTeam: number;
  lossesAsTeam: number;
  winRateAsTeam: number;
  gamesAgainst: number;
  winsAgainst: number;
  lossesAgainst: number;
  winRateAgainst: number;
}

export interface TeamStats {
  player1: Player;
  player2: Player;
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  avgPointsDiff: number;
}

export interface MedalCounts {
  gold: number;
  silver: number;
  bronze: number;
}

export interface PlayerRanking {
  metric: string;
  player: Player;
  rank: number;
  value: number | MedalCounts; // Number for most metrics, MedalCounts for eventsWon metric
  totalEvents?: number; // Total events participated in (for eventsWon metric)
  eventsWon?: number; // Deprecated - use value.gold for eventsWon metric
}

export interface PlayerRankHistory {
  gameId: string;
  date: string;
  rank: number;
  rankChange: number;
}

export interface PlayerGameRowPlayer {
  id: string;
  name: string;
  /** The player asked not to be named publicly — render playerDisplayName(), not `name`. */
  isAnonymous?: boolean;
}

export interface PlayerGameRowTeam {
  player1: PlayerGameRowPlayer;
  player2: PlayerGameRowPlayer;
  points: number;
}

export interface PlayerRelationRecord {
  games: number;
  wins: number;
  losses: number;
  /** Equal points — neither side won. */
  draws: number;
  pointsFor: number;
  pointsAgainst: number;
}

/** The profile player's record with one other player, alongside them and against them. */
export interface PlayerRelation {
  player: PlayerGameRowPlayer;
  asPartner: PlayerRelationRecord;
  asOpponent: PlayerRelationRecord;
}

export interface PlayerGameRow {
  gameId: string;
  date: string;
  team1: PlayerGameRowTeam; // page player's team; page player is player1
  team2: PlayerGameRowTeam;
  rankChange: number;
  newRating: number;
}

export interface PlayerGamesResponse {
  games: PlayerGameRow[];
  total: number;
}

export interface FullPlayer extends Player {
  totalEvents: number;
  medals: MedalCounts;
  totalGames: number;
  winRate: number;
  rank: number;
  recentGames: string[]; // Array of 'win' | 'lose'
}

export interface OngoingEventCreator {
  id: string;
  name: string;
  /** The organiser is an account too — render playerDisplayName(), not `name`. */
  isAnonymous?: boolean;
}

export interface OngoingEventListItem {
  id: string;
  name: string;
  date: string;
  startTime: string | null;
  location: string | null;
  createdByUserId: string | null;
  createdBy: OngoingEventCreator | null;
  visibility: string;
  teamsCount: number;
  gamesCount: number;
  playedCount: number;
  teams: OngoingTeam[];
  soloPlayers: OngoingSoloPlayer[];
}

/** A court in fill order: the first one is used first in every round. `toRound: null` = to the end. */
export interface OngoingCourt {
  label: string;
  fromRound: number;
  toRound: number | null;
}

export type RotationSeeding = "tiered" | "balanced";

export interface OngoingEventConfig {
  gamesPerPair: number;
  /** In fill order. A scheduled game's `court` is its 1-based position in this list. */
  courts: OngoingCourt[];
  maxTeams: number | null;
  scheme: string;
  groupCount: number;
  qualifiersPerGroup: number | null;
  rotationRounds: number;
  /** fullRotation only: `tiered` (round 1 is a ladder already) or `balanced` (equal groups first). */
  rotationSeeding: RotationSeeding;
  visibility: string;
  allowSoloRegistration: boolean;
  /** Pairs cannot register: everyone enters alone and the organiser forms the teams. */
  soloOnlyRegistration?: boolean;
  /** Rule keys the organiser switched off; everything not listed shows on the Rules tab. */
  hiddenRules?: string[];
}

export interface OngoingTeamPlayer {
  id: string;
  name: string;
  /** The player asked not to be named publicly — render playerDisplayName(), not `name`. */
  isAnonymous?: boolean;
  avatar?: string;
}

export interface OngoingTeam {
  id: string;
  player1: OngoingTeamPlayer;
  player2: OngoingTeamPlayer;
  rating: number;
  groupIndex: number | null;
  /** When the entry was made — a real instant, unlike the tournament's date-only `date`. */
  registeredAt?: string;
}

export interface OngoingSoloPlayer {
  id: string;
  player: OngoingTeamPlayer;
  rating: number;
  /** When the entry was made — a real instant, unlike the tournament's date-only `date`. */
  registeredAt?: string;
}

export interface OngoingSoloPair {
  player1: OngoingTeamPlayer;
  player2: OngoingTeamPlayer;
  rating: number;
}

export interface OngoingSoloPairPreview {
  pairs: OngoingSoloPair[];
  unpaired: OngoingTeamPlayer[];
}

export interface OngoingGame {
  id: string;
  eventId: string;
  team1Id: string | null;
  team2Id: string | null;
  team1Points: number | null;
  team2Points: number | null;
  round: number;
  court: number;
  order: number;
  phase: string;
  bracketRound: number | null;
  bracketSlot: number | null;
  thirdPlace: boolean;
  /** fullRotation only: the group this fixture belongs to, and who played each side. */
  groupIndex: number | null;
  side1Players: OngoingTeamPlayer[];
  side2Players: OngoingTeamPlayer[];
}

export interface OngoingRotationStanding {
  place: number;
  player: OngoingTeamPlayer;
  rating: number;
  played: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  pointsDiff: number;
  /** A balanced round only: place across every group — it decides the player's group next round. */
  overallPlace?: number;
}

export interface OngoingRotationGroup {
  groupIndex: number;
  standings: OngoingRotationStanding[];
}

export interface OngoingRotationRound {
  round: number;
  isComplete: boolean;
  /** Groups of equal strength (a balanced round 1): no up/down — the next round regroups by overall place. */
  isBalanced: boolean;
  groups: OngoingRotationGroup[];
}

export interface OngoingRotationState {
  totalRounds: number;
  /** 0 until the first round is generated. */
  currentRound: number;
  isFinished: boolean;
  rounds: OngoingRotationRound[];
  finalStandings: OngoingRotationStanding[];
}

export interface OngoingEvent {
  id: string;
  name: string;
  date: string;
  startTime: string | null;
  location: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string | null;
  config: OngoingEventConfig;
  teams: OngoingTeam[];
  soloPlayers: OngoingSoloPlayer[];
  games: OngoingGame[];
  /** Null for every scheme but fullRotation. */
  rotation: OngoingRotationState | null;
}

export interface OngoingOpenEvent {
  id: string;
  name: string;
  date: string;
  startTime: string | null;
  location: string | null;
  maxTeams: number | null;
  teamsCount: number;
  createdByUserId: string | null;
  createdBy: OngoingEventCreator | null;
  teams: OngoingTeam[];
  visibility: string;
  allowSoloRegistration: boolean;
  soloOnlyRegistration?: boolean;
  soloPlayers: OngoingSoloPlayer[];
  scheme: string;
  groupCount: number;
  /** A result has been recorded, so the roster is locked — the tournament is still listed. */
  hasStarted?: boolean;
  /** The registration deadline has not passed yet. */
  registrationOpen?: boolean;
}

export interface OngoingStandingsRow {
  place: number;
  team: OngoingTeam;
  played: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
}
