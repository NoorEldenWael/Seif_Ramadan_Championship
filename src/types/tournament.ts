export type Language = 'ar' | 'en';

export type GroupId = 'A' | 'B';

export type MatchStage = 'group' | 'qf' | 'sf' | 'final';

export type MatchStatus = 'upcoming' | 'finished';

export type CardType = 'yellow' | 'red';

export type AppRoute =
  | { name: 'home' }
  | { name: 'schedule' }
  | { name: 'groups' }
  | { name: 'knockout' }
  | { name: 'stats' }
  | { name: 'teams' }
  | { name: 'team'; teamId: string }
  | { name: 'match'; matchId: string }
  | { name: 'admin-login' }
  | { name: 'admin-hub' }
  | { name: 'admin-add-team'; teamId?: string }
  | { name: 'admin-enter-result'; matchId?: string };

export interface Player {
  id: string;
  nameAr: string;
  nameEn: string;
  isGoalkeeper?: boolean;
}

export interface Team {
  id: string;
  nameAr: string;
  nameEn: string;
  group: GroupId;
  accent: 'primary' | 'secondary';
  players: Player[];
}

export interface GoalEvent {
  id: string;
  playerId: string;
  teamId: string;
}

export interface CardEvent {
  id: string;
  playerId: string;
  teamId: string;
  type: CardType;
}

export interface Match {
  id: string;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homePlaceholderAr?: string;
  homePlaceholderEn?: string;
  awayPlaceholderAr?: string;
  awayPlaceholderEn?: string;
  stage: MatchStage;
  group?: GroupId;
  bracketSlot?: string;
  dateAr: string;
  dateEn: string;
  dayTitleAr: string;
  dayTitleEn: string;
  timeAr: string;
  timeEn: string;
  pitchAr: string;
  pitchEn: string;
  status: MatchStatus;
  homeScore: number;
  awayScore: number;
  goals: GoalEvent[];
  cards: CardEvent[];
  motmPlayerId?: string;
  youtubeUrl?: string;
  nextBracketMatchId?: string;
  nextBracketSide?: 'home' | 'away';
}

export interface Sponsor {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  accent: 'primary' | 'secondary';
  order: number;
  logoDataUrl?: string;
}

export interface TournamentAwards {
  championTeamId: string | null;
  topScorerOverride: string | null;
  bestGkOverride: string | null;
}

export interface RecentChange {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  actionRoute?: AppRoute;
  modalType?: 'match' | 'sponsor' | 'awards';
}

export interface StandingRow {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
}

export interface ScorerRow {
  player: Player;
  team: Team;
  goals: number;
}

export interface CardRow {
  player: Player;
  team: Team;
  yellowCards: number;
  redCards: number;
  suspended: boolean;
}

export interface CleanSheetRow {
  player: Player;
  team: Team;
  cleanSheets: number;
}
