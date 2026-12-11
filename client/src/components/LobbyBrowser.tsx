import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { createLobby, fetchOpenLobbies, joinLobby } from '../api/lobbyApi';
import type { TranslationDictionary } from '../i18n/translations';
import type { MatchLobbyResponse } from '../types/game';

// 1. Props contract passed down from App.tsx
interface LobbyBrowserProps {
  playerName: string;
  t: TranslationDictionary;
  onLobbyJoined: (lobby: MatchLobbyResponse) => void;
}

export function LobbyBrowser({ playerName, t, onLobbyJoined }: LobbyBrowserProps) {
  // 2. State for creating a new lobby (server allows 16..24 pairs and 2..4 players)
  const [pairCount, setPairCount] = useState<number>(16);
  const [maxPlayers, setMaxPlayers] = useState<number>(2);

  // 3. State for the list of open rooms, loading indicator, and error banner
  const [lobbies, setLobbies] = useState<MatchLobbyResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // 4. Fetch all open waiting rooms from GET /api/lobbies
  async function loadLobbies(): Promise<void> {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchOpenLobbies();
      setLobbies(data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load lobbies.');
    } finally {
      setIsLoading(false);
    }
  }

  // 5. Automatically load open rooms ONCE when LobbyBrowser first appears on screen
  useEffect(() => {
    void loadLobbies();
  }, []);

  // 6. Handle "Create Room" form submission -> POST /api/lobbies/create
  async function handleCreateSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage('');
    try {
      const data = await createLobby({ hostPlayerId: playerName, pairCount, maxPlayers });
      onLobbyJoined(data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create room.');
    }
  }

  // 7. Handle clicking "Join" on an open room -> POST /api/lobbies/{matchId}/join
  async function handleJoinClick(matchId: string): Promise<void> {
    setErrorMessage('');
    try {      
      const data = await joinLobby(matchId, playerName);
      onLobbyJoined(data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to join room.');
    }
  }

  return (
    <div className="lobby-browser">
      {errorMessage && <p className="error-text">{errorMessage}</p>}

      {/* SECTION A: Create New Room Form */}
      <section className="lobby-section">
        <h3>{t.createLobbyTitle}</h3>
        <form className="lobby-form" onSubmit={handleCreateSubmit}>
          <label htmlFor="pair-count-select">{t.pairCountLabel}</label>
          <select
            id="pair-count-select"
            value={pairCount}
            onChange={(e) => setPairCount(Number(e.target.value))}
          >            
            <option value={16}>16</option>
            <option value={18}>18</option>
            <option value={20}>20</option>
            <option value={22}>22</option>
            <option value={24}>24</option>
          </select>

          <label htmlFor="max-players-select">{t.maxPlayersLabel}</label>
          <select
            id="max-players-select"
            value={maxPlayers}
            onChange={(e) => setMaxPlayers(Number(e.target.value))}
          >            
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
          </select>

          <button type="submit" className="primary-btn">
            {t.createLobbyButton}
          </button>
        </form>
      </section>

      {/* SECTION B: Open Rooms List */}
      <section className="lobby-section">
        <div className="section-header">
          <h3>{t.openLobbiesTitle}</h3>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => void loadLobbies()}
            disabled={isLoading}
          >
            {t.refreshLobbiesButton}
          </button>
        </div>

        {lobbies.length === 0 ? (
          <p className="subtitle">{t.noOpenLobbies}</p>
        ) : (
          <ul className="lobby-list">
            {lobbies.map((room) => (
              <li key={room.matchId} className="lobby-item">
                <div className="lobby-item-info">
                  <strong>{room.hostPlayerId}</strong> ({room.matchId})
                  <span>
                    {t.playersCountLabel}: {room.playerIds.length}/{room.maxPlayers} |{' '}
                    {t.pairsCountLabel}: {room.totalCards / 2}
                  </span>
                </div>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => void handleJoinClick(room.matchId)}
                >
                  {t.joinButton}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
