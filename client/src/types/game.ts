export interface CreateMatchRequest {
  hostPlayerId: string;
  pairCount: number;
  maxPlayers: number;
}
export interface MatchLobbyResponse {
  matchId: string;
  hostPlayerId: string;
  playerIds: string[];
  maxPlayers: number;
  totalCards: number;
  started: boolean;
  countdownEndEpochMs: number | null;
}
export interface CardFlipRequest {
  cardIndex: number;
}
export interface GameRoundUpdate {
  playerID: string;
  cardIndex: number;
  cardValue: string | null;
  secondCard: boolean;
  match: boolean;
  nextPlayerID: string | null;
  scores: Record<string, number>;
  gameOver: boolean;
}