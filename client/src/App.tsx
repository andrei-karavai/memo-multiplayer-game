import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  TRANSLATIONS,
  type Language,
} from './i18n/translations';
import { LobbyBrowser } from './components/LobbyBrowser';
import type { MatchLobbyResponse } from './types/game';
import { WaitingRoom } from './components/WaitingRoom';
import { GameBoard } from './components/GameBoard';
import './App.css';

export const PLAYER_NAME_STORAGE_KEY = 'memo_player_name';

const SUPPORTED_LANGUAGES: Language[] = ['en', 'be', 'de'];

function App() {
  // 1. Lazy-initialize language from localStorage (fallback to DEFAULT_LANGUAGE)
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.includes(saved as Language)) {
      return saved as Language;
    }
    return DEFAULT_LANGUAGE;
  });

  // 2. Lazy-initialize saved UTF-8 playerName from localStorage
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem(PLAYER_NAME_STORAGE_KEY) ?? '';
  });

  // 3. Controlled text input + validation error + sound mute state
  const [nameInput, setNameInput] = useState<string>(playerName);
  const [nameError, setNameError] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentLobby, setCurrentLobby] = useState<MatchLobbyResponse | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
      () => Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    function handleFullscreenChange(): void {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  function handleToggleFullscreen(): void {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }



  // Active dictionary for the currently selected language
  const t = TRANSLATIONS[language];

  // Update state + localStorage when user clicks EN / BE / DE
  function handleLanguageChange(newLang: Language): void {
    setLanguage(newLang);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
  }

  // Validate UTF-8 name, save to localStorage, and enter lobby view
  function handleNameSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed: string = nameInput.trim();
    if (trimmed.length === 0) {
      setNameError(t.playerNameErrorEmpty);
      return;
    } else {
      setNameError('');
      localStorage.setItem(PLAYER_NAME_STORAGE_KEY, trimmed);
      setPlayerName(trimmed);
    }
  }

  // Return to name entry screen while keeping current input pre-filled
  function handleChangeName(): void {
    setNameInput(playerName);
    setNameError('');
    setPlayerName('');
    setCurrentLobby(null);    
  }


  function handleLobbyJoined(lobby: MatchLobbyResponse): void {
    if (lobby.playerIds.length > 0) {
      const assignedName = lobby.playerIds[lobby.playerIds.length - 1];
      setPlayerName(assignedName);
    }
    setCurrentLobby(lobby);
  }

  function handleReturnToLobbyBrowser(): void {
    const savedName = localStorage.getItem(PLAYER_NAME_STORAGE_KEY)?.trim();
    if (savedName) {
      setPlayerName(savedName);
    }
    setCurrentLobby(null);
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="language-switcher" role="group" aria-label={t.languageLabel}>
          {SUPPORTED_LANGUAGES.map((langCode) => (
            <button
              key={langCode}
              type="button"
              className={language === langCode ? 'lang-btn active' : 'lang-btn'}
              onClick={() => handleLanguageChange(langCode)}
            >
              {TRANSLATIONS[langCode].languageLabel}
            </button>
          ))}
        </div>

        <div className="top-bar-actions">
          <button
              type="button"
              className="icon-btn"
              onClick={handleToggleFullscreen}
              aria-label={t.fullscreenToggle}
              title={t.fullscreenToggle}
          >
            {isFullscreen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
            ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
            )}
          </button>

          <button
              type="button"
              className="icon-btn"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? t.unmuteToggle : t.muteToggle}
              title={isMuted ? t.unmuteToggle : t.muteToggle}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      <main className="main-card">
        {!playerName ? (
          <section className="entry-section">
            <h1>{t.appTitle}</h1>
            <p className="subtitle">{t.subtitle}</p>

            <form className="name-form" onSubmit={handleNameSubmit}>
              <label htmlFor="player-name-input">{t.playerNameLabel}</label>
              <input
                id="player-name-input"
                type="text"
                maxLength={24}
                value={nameInput}
                placeholder={t.playerNamePlaceholder}
                onChange={(e) => setNameInput(e.target.value)}
              />
              {nameError && <p className="error-text">{nameError}</p>}
              <button type="submit" className="primary-btn">
                {t.continueButton}
              </button>
            </form>
          </section>
        ) : !currentLobby ? (
          <section className="lobby-view">
            <div className="welcome-row">
              <h2>
                {t.welcomeGreeting} <span>{playerName}</span>
              </h2>
              <button type="button" className="secondary-btn" onClick={handleChangeName}>
                {t.changeNameButton}
              </button>
            </div>
            <LobbyBrowser
              playerName = {playerName}
              t={t}
              onLobbyJoined={handleLobbyJoined}
            />
          </section>
        ) : !currentLobby.started ? (
          <WaitingRoom
            initialLobby={currentLobby}
            playerName={playerName}
            t={t}
            onLeaveRoom={handleReturnToLobbyBrowser}
            onMatchStarted={(startedLobby) => setCurrentLobby(startedLobby)}
          />
        ) : (

            <GameBoard
                initialLobby={currentLobby}
                playerName={playerName}
                t={t}
                isMuted={isMuted}
                onLeaveMatch={handleReturnToLobbyBrowser}
            />

        )}
      </main>
    </div>
  );
}

export default App;
