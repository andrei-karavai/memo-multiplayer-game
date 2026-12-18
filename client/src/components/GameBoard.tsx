import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Client } from '@stomp/stompjs';
import type { TranslationDictionary } from '../i18n/translations';
import type { CardFlipRequest, GameRoundUpdate, MatchLobbyResponse } from '../types/game';
import { forfeitMatch } from '../api/lobbyApi';
import {
    playFlipSound,
    playGameOverOtherWinnerSound,
    playMatchSound,
    playMismatchSound,
    playVictorySound,
    playYourTurnSound
} from '../audio/soundEffects';


interface GameBoardProps {
    initialLobby: MatchLobbyResponse;
    playerName: string;
    t: TranslationDictionary;
    isMuted: boolean;
    onLeaveMatch: () => void;
}

interface CardSlot {
    index: number;
    value: string | null;
    isFlipped: boolean;
    isMatched: boolean;
}

const CARD_EMOJIS: Record<string, string> = {
    CARD_1: '🐶',
    CARD_2: '🐱',
    CARD_3: '🔥',    
    CARD_4: '🐳',
    CARD_5: '🐼',
    CARD_6: '🦁',
    CARD_7: '🐸',
    CARD_8: '🐒',
    CARD_9: '🦄',
    CARD_10: '🐌',
    CARD_11: '🐘',
    CARD_12: '♥️',
    CARD_13: '🦋',
    CARD_14: '🍎',
    CARD_15: '🍉',
    CARD_16: '🍕',
    CARD_17: '⚽',
    CARD_18: '🚀',
    CARD_19: '🎸',
    CARD_20: '🌟',
    CARD_21: '🌜',
    CARD_22: '💎',
    CARD_23: '🏰',
    CARD_24: '🌈',
}

function getCardEmoji (value: string | null): string {
    return value ? (CARD_EMOJIS[value] ?? value) : '🖼️';
}

function playEndGameSound(
    scores: Record<string, number>,
    playerName: string,
    isMuted: boolean
): void {
    const entries = Object.entries(scores);
    if (entries.length === 0) {
        return;
    }
    const highestScore = entries.reduce((max, [, score]) => Math.max(max, score), 0);
    const isWinner = (scores[playerName] ?? 0) === highestScore;
    if (isWinner) {
        playVictorySound(isMuted);
    } else {
        playGameOverOtherWinnerSound(isMuted);
    }
}

const TURN_DURATION_SEC = 45;

export function GameBoard({ initialLobby, playerName, t, isMuted, onLeaveMatch }: GameBoardProps) {

    const [cards, setCards] = useState<CardSlot[]> (() =>
        Array.from({ length: initialLobby.totalCards }, (_, index) => ({
            index,
            value: null,
            isFlipped: false,
            isMatched: false,
        }))
    );

    const [activePlayerId, setActivePlayerId] = useState<string> (
        initialLobby.playerIds[0] ?? ''
    );

    const [scores, setScores] = useState<Record<string, number>>(() => {
        const initialScores: Record<string, number> = {};
            for (const id of initialLobby.playerIds) {
            initialScores[id] = 0;
        }
        return initialScores;
    });
    
    const [isBoardLocked, setIsBoardLocked] = useState<boolean>(false);
    const [spotlightCards, setSpotlightCards] = useState<CardSlot[]>([]);
    const [statusNotice, setStatusNotice] = useState<string>('');
    const [isGameOver, setIsGameOver] = useState<boolean>(false);
    const [turnDeadlineMs, setTurnDeadlineMs] = useState<number>(
        () => Date.now() + TURN_DURATION_SEC * 1000
    );
    const [secondsRemaining, setSecondsRemaining] = useState<number>(TURN_DURATION_SEC);


    const stompClientRef = useRef<Client | null>(null);
    const isMutedRef = useRef<boolean>(isMuted); isMutedRef.current = isMuted;
    const tRef = useRef<TranslationDictionary>(t); tRef.current = t;
    const firstFlippedRef = useRef<CardSlot | null>(null);
    const actionTimerRef = useRef<number | null>(null);


useEffect(() => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const brokerUrl = `${protocol}//${window.location.host}/ws?playerId=${encodeURIComponent(playerName)}`;

  const client = new Client({
    brokerURL: brokerUrl,
    onConnect: () => {
      client.subscribe(`/topic/match/${initialLobby.matchId}`, (message) => {
        const update = JSON.parse(message.body) as GameRoundUpdate;

        // CASE 1: Server 45-second turn timer ran out
        if (update.playerID === 'TIMEOUT') {
          setCards((prev) =>
            prev.map((c) => (c.isMatched ? c : { ...c, value: null, isFlipped: false }))
          );
          firstFlippedRef.current = null;
          setSpotlightCards([]);
          setIsBoardLocked(false);
          setStatusNotice(tRef.current.timeoutNotice);
          setTurnDeadlineMs(Date.now() + TURN_DURATION_SEC * 1000);
            if (update.nextPlayerID) {
            setActivePlayerId(update.nextPlayerID);
            if (update.nextPlayerID === playerName) {
              playYourTurnSound(isMutedRef.current);
            }
          }
          return;
        }

        // CASE 2: A player disconnected and forfeited after 60 seconds
        if (update.cardValue === 'DISCONNECTED') {
          setScores(update.scores);
          setStatusNotice(tRef.current.disconnectWarning);
          if (update.nextPlayerID) {
            setActivePlayerId(update.nextPlayerID);
            setTurnDeadlineMs(Date.now() + TURN_DURATION_SEC * 1000);
          }
          if (update.gameOver) {
            setIsGameOver(true);
            playEndGameSound(update.scores, playerName, isMutedRef.current);

          }
          return;
        }

        // CASE 3: First card of a turn flipped
        if (!update.secondCard) {
          const flippedSlot: CardSlot = {
            index: update.cardIndex,
            value: update.cardValue,
            isFlipped: true,
            isMatched: false,
          };
          firstFlippedRef.current = flippedSlot;
          setStatusNotice('');
          setCards((prev) =>
            prev.map((c) => (c.index === update.cardIndex ? flippedSlot : c))
          );
          setSpotlightCards([flippedSlot]);
          playFlipSound(isMutedRef.current);
          return;
        }

        // CASE 4: Second card of a turn flipped (either a MATCH or a MISMATCH)
        const firstSlot = firstFlippedRef.current;
        const secondSlot: CardSlot = {
          index: update.cardIndex,
          value: update.cardValue,
          isFlipped: true,
          isMatched: false,
        };

        setCards((prev) =>
          prev.map((c) => (c.index === update.cardIndex ? secondSlot : c))
        );
        setSpotlightCards(firstSlot ? [firstSlot, secondSlot] : [secondSlot]);

        if (update.match) {
          // 4A: MATCH! Update scores, celebrate for 700ms, then mark both cards removed
          setScores(update.scores);
          setIsBoardLocked(true);
          if (update.gameOver) {
              playEndGameSound(update.scores, playerName, isMutedRef.current);
          } else {
            playMatchSound(isMutedRef.current);
            setTurnDeadlineMs(Date.now() + TURN_DURATION_SEC * 1000);
          }

          actionTimerRef.current = window.setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.index === firstSlot?.index || c.index === update.cardIndex
                  ? { ...c, isFlipped: false, isMatched: true }
                  : c
              )
            );
            setSpotlightCards([]);
            firstFlippedRef.current = null;
            setIsBoardLocked(false);
            if (update.gameOver) {
              setIsGameOver(true);
            }
          }, 700);
        } else {
          // 4B: MISMATCH! Lock board for 1500ms so everyone sees both cards, then flip back & pass turn
          playMismatchSound(isMutedRef.current);
          setStatusNotice(tRef.current.mismatchNotice);
          setIsBoardLocked(true);

          actionTimerRef.current = window.setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.index === firstSlot?.index || c.index === update.cardIndex
                  ? { ...c, value: null, isFlipped: false }
                  : c
              )
            );
            setSpotlightCards([]);
            firstFlippedRef.current = null;
            setIsBoardLocked(false);
            if (update.nextPlayerID) {
              setActivePlayerId(update.nextPlayerID);
              setTurnDeadlineMs(Date.now() + TURN_DURATION_SEC * 1000);
              if (update.nextPlayerID === playerName) {
                playYourTurnSound(isMutedRef.current);
              }
            }
          }, 1500);
        }
      });
    },
  });

  stompClientRef.current = client;
  client.activate();

  // Cleanup function: runs automatically if the user leaves the match
  return () => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
    }
    stompClientRef.current = null;
    void client.deactivate();
  };
}, [initialLobby.matchId, playerName]);

    useEffect(() => {
        if (isGameOver) {
            return;
        }
        const updateRemaining = () => {
            const left = Math.max(0, Math.ceil((turnDeadlineMs - Date.now()) / 1000));
            setSecondsRemaining(left);
        };
        updateRemaining();
        const timerId = window.setInterval(updateRemaining, 250);
        return () => {
            window.clearInterval(timerId);
        };
    }, [turnDeadlineMs, isGameOver]);

const isMyTurn: boolean = activePlayerId === playerName;
const remainingPairs: number = cards.filter((card) => !card.isMatched).length / 2;
const gridColumns: number = initialLobby.totalCards > 36 ? 8 : 6;

function handleCardClick(card: CardSlot): void {
    if (!isMyTurn ||
        isBoardLocked ||
        isGameOver ||
        card.isFlipped ||
        card.isMatched) {

        return;
    }

    const client = stompClientRef.current;

    if (!client || !client.connected) {

        return;
    }

    const payload: CardFlipRequest = { cardIndex: card.index };

    client.publish(
        {
            destination: `/app/match/${initialLobby.matchId}/flip`,
            body: JSON.stringify(payload),
        }
    )

}

async function handleLeaveClick(): Promise<void> {
    if (!isGameOver) {
        try {
            await forfeitMatch(initialLobby.matchId, playerName);
        } catch {
            // Ignore if match already ended or disconnected
        }
    }
    onLeaveMatch();
}

    const scoreEntries = Object.entries(scores);
    const highestScore = scoreEntries.reduce((max, [, score]) => Math.max(max, score), 0);
    const winners = scoreEntries
        .filter(([, score]) => score === highestScore)
        .map(([id]) => id);

    return (
        <section className="game-board">
            <div className="game-header">
                <div className={isMyTurn ? 'turn-banner my-turn' : 'turn-banner'}>
                    {isGameOver
                        ? t.gameOverTitle
                        : isMyTurn
                            ? t.turnBannerYourTurn
                            : `${t.turnBannerOpponentTurn} ${activePlayerId}`}
                </div>

                <div className="game-header-actions">
          <span className="pairs-badge">
            {t.cardsRemainingLabel}: <strong>{remainingPairs}</strong>
          </span>
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => void handleLeaveClick()}
                    >
                        {t.leaveLobbyButton}
                    </button>
                </div>
            </div>

            {!isGameOver && (
                <div
                    className="turn-timer-track"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={TURN_DURATION_SEC}
                    aria-valuenow={secondsRemaining}
                >
                    <div
                        className={secondsRemaining <= 10 ? 'turn-timer-fill urgent' : 'turn-timer-fill'}
                        style={{ width: `${(secondsRemaining / TURN_DURATION_SEC) * 100}%` }}
                    />
                </div>
            )}


            <div className="scoreboard">
                {scoreEntries.map(([id, score]) => (
                    <div
                        key={id}
                        className={id === activePlayerId && !isGameOver ? 'score-pill active' : 'score-pill'}
                    >
                        <span className="score-name">{id}</span>
                        <strong className="score-value">{score}</strong>
                    </div>
                ))}
            </div>

            {statusNotice && <p className="status-notice">{statusNotice}</p>}

            {!isGameOver && (
                <div className="spotlight-popover" aria-live="polite">
                    {spotlightCards.length === 0 ? (
                        <span className="spotlight-placeholder">🃏</span>
                    ) : (
                        spotlightCards.map((slot) => (
                            <div key={slot.index} className="spotlight-card">
                                <span className="spotlight-emoji">{getCardEmoji(slot.value)}</span>
                            </div>
                        ))
                    )}
                </div>
            )}

            {isGameOver ? (
                <div className="game-over-card">
                    <h3>{t.gameOverTitle}</h3>
                    <p className="winner-text">
                        {t.winnerBanner} <strong>{winners.join(', ')}</strong>
                    </p>
                    <button
                        type="button"
                        className="primary-btn"
                        onClick={onLeaveMatch}
                    >
                        {t.playAgainButton}
                    </button>
                </div>
            ) : (
                <div
                    className="card-grid"
                    style={{ '--grid-cols': gridColumns } as CSSProperties}
                >
                    {cards.map((card) => (
                        <button
                            key={card.index}
                            type="button"
                            className={
                                card.isMatched
                                    ? 'memory-card matched'
                                    : card.isFlipped
                                        ? 'memory-card flipped'
                                        : 'memory-card'
                            }
                            disabled={!isMyTurn || isBoardLocked || card.isFlipped || card.isMatched}
                            onClick={() => handleCardClick(card)}
                            aria-label={`Card ${card.index + 1}`}
                        >
                            {card.isFlipped ? getCardEmoji(card.value) : '?'}
                        </button>
                    ))}
                </div>
            )}
        </section>
    );

}