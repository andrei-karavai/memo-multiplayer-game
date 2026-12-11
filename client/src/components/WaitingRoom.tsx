import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { leaveLobby, startMatch } from '../api/lobbyApi';
import type { TranslationDictionary } from '../i18n/translations';
import type { MatchLobbyResponse } from '../types/game';

// 1. Props contract passed down from App.tsx
interface WaitingRoomProps {
  initialLobby: MatchLobbyResponse;
  playerName: string;
  t: TranslationDictionary;
  onLeaveRoom: () => void;
  onMatchStarted: (startedLobby: MatchLobbyResponse) => void;
}

export function WaitingRoom({
  initialLobby,
  playerName,
  t,
  onLeaveRoom,
  onMatchStarted,
}: WaitingRoomProps) {
  // 2. Live lobby snapshot updated by STOMP broadcasts from /topic/lobby/{matchId}
  const [lobby, setLobby] = useState<MatchLobbyResponse>(initialLobby);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const isHost = lobby.hostPlayerId === playerName;
  const canStartEarly = isHost && lobby.playerIds.length >= 2;

  // 3. Open STOMP WebSocket connection on mount & subscribe to /topic/lobby/{matchId}
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const brokerUrl = `${protocol}//${window.location.host}/ws?playerId=${encodeURIComponent(playerName)}`;

    const client = new Client({
      brokerURL: brokerUrl,
      onConnect: () => {
        client.subscribe(`/topic/lobby/${initialLobby.matchId}`, (message) => {
          const updated = JSON.parse(message.body) as MatchLobbyResponse;
          setLobby(updated);
          if (updated.started) {
            onMatchStarted(updated);
          }
        });
      },
    });

    client.activate();

    return () => {
      void client.deactivate();
    };
  }, [initialLobby.matchId, playerName, onMatchStarted]);

  // 4. Local 10-second auto-start countdown ticker when room reaches maxPlayers
  useEffect(() => {
    if (!lobby.countdownEndEpochMs) {
      setSecondsLeft(null);
      return;
    }

    const updateTimer = () => {
      const remainingMs = lobby.countdownEndEpochMs! - Date.now();
      setSecondsLeft(Math.max(0, Math.ceil(remainingMs / 1000)));
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(intervalId);
  }, [lobby.countdownEndEpochMs]);

  // 5. Host clicks "Start Now" -> POST /api/lobbies/{matchId}/start?requesterId=...
  async function handleStartNow(): Promise<void> {
    setIsBusy(true);
    setErrorMessage('');
    try {      
      const started = await startMatch(lobby.matchId, playerName);
      if (started) {
        onMatchStarted(started);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to start match.');
    } finally {
      setIsBusy(false);
    }
  }

  // 6. Player clicks "Leave Room" -> POST /api/lobbies/{matchId}/leave?playerId=...
  async function handleLeaveRoom(): Promise<void> {
    setIsBusy(true);
    setErrorMessage('');
    try {      
      await leaveLobby(lobby.matchId, playerName);
      onLeaveRoom();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to leave room.');
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="waiting-room">
      <div className="section-header">
        <h2>{t.waitingRoomTitle}</h2>
        <span className="room-code-badge">
          {t.roomCodeLabel}: <strong>{lobby.matchId}</strong>
        </span>
      </div>

      {errorMessage && <p className="error-text">{errorMessage}</p>}

      {/* Auto-start countdown OR waiting status banner */}
      {secondsLeft !== null ? (
        <p className="countdown-banner">
          {t.autoStartCountdown} <strong>{secondsLeft}s</strong>...
        </p>
      ) : (
        <p className="subtitle">{t.waitingForPlayers}</p>
      )}

      {/* Seated players list */}
      <div className="lobby-section">
        <h3>
          {t.playersCountLabel} ({lobby.playerIds.length}/{lobby.maxPlayers}) —{' '}
          {t.pairsCountLabel}: {lobby.totalCards / 2}
        </h3>
        <ul className="lobby-list">
          {lobby.playerIds.map((seatedPlayer) => (
            <li key={seatedPlayer} className="lobby-item">
              <span>{seatedPlayer}</span>
              {seatedPlayer === lobby.hostPlayerId && (
                <span className="host-badge">{t.hostBadge}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Action buttons: Start Now (Host only when >= 2 players) + Leave Room */}
      <div className="waiting-actions">
        {canStartEarly && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => void handleStartNow()}
            disabled={isBusy}
          >
            {t.startNowButton}
          </button>
        )}
        <button
          type="button"
          className="secondary-btn"
          onClick={() => void handleLeaveRoom()}
          disabled={isBusy}
        >
          {t.leaveLobbyButton}
        </button>
      </div>
    </div>
  );
}
