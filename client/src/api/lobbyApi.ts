import type { CreateMatchRequest, MatchLobbyResponse } from '../types/game';

const LOBBIES_BASE_URL = '/api/lobbies';

// Generic helper (<T> works just like a Java generic method <T>)
async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `HTTP error ${response.status}`;
    try {
      const errorBody = (await response.json()) as { error?: string };
      if (errorBody.error) {
        errorMessage = errorBody.error;
      }
    } catch {
      // Fallback if the error response was not valid JSON
    }
    throw new Error(errorMessage);
  }
  return (await response.json()) as T;
}

// 1. GET /api/lobbies
export async function fetchOpenLobbies(): Promise<MatchLobbyResponse[]> {
  
  const response = await fetch(LOBBIES_BASE_URL);
  return await parseResponse<MatchLobbyResponse[]>(response);
}

// 2. POST /api/lobbies/create
export async function createLobby(request: CreateMatchRequest): Promise<MatchLobbyResponse> {
  
    
    const response = await fetch(`${LOBBIES_BASE_URL}/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  return await parseResponse<MatchLobbyResponse>(response);
}

// 3. POST /api/lobbies/{matchId}/join?playerId=...
export async function joinLobby(matchId: string, playerId: string): Promise<MatchLobbyResponse> {
  
  const url = `${LOBBIES_BASE_URL}/${encodeURIComponent(matchId)}/join?playerId=${encodeURIComponent(playerId)}`;
    const response = await fetch(url, {
    method: 'POST',
  });
  return await parseResponse<MatchLobbyResponse>(response);
}

// 4. POST /api/lobbies/{matchId}/leave?playerId=...
export async function leaveLobby(matchId: string, playerId: string): Promise<MatchLobbyResponse> {
  const url = `${LOBBIES_BASE_URL}/${encodeURIComponent(matchId)}/leave?playerId=${encodeURIComponent(playerId)}`;
    const response = await fetch(url, {
    method: 'POST',
  });
  return await parseResponse<MatchLobbyResponse>(response);
}

// 5. POST /api/lobbies/{matchId}/start?requesterId=...
export async function startMatch(matchId: string, requesterId: string): Promise<MatchLobbyResponse> {
  const url = `${LOBBIES_BASE_URL}/${encodeURIComponent(matchId)}/start?requesterId=${encodeURIComponent(requesterId)}`;
    const response = await fetch(url, {
    method: 'POST',
  });
  return await parseResponse<MatchLobbyResponse>(response);
}

// 6. POST /api/lobbies/{matchId}/forfeit?playerId=...
export async function forfeitMatch(matchId: string, playerId: string): Promise<void> {
  const url = `${LOBBIES_BASE_URL}/${encodeURIComponent(matchId)}/forfeit?playerId=${encodeURIComponent(playerId)}`;
  const response = await fetch(url, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}`);
  }
}
