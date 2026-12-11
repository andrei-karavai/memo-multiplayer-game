import { useState } from 'react';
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

        <button
          type="button"
          className="icon-btn"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? t.unmuteToggle : t.muteToggle}
          title={isMuted ? t.unmuteToggle : t.muteToggle}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>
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
              onLobbyJoined={(lobby) => setCurrentLobby(lobby)}
            />
          </section>
        ) : !currentLobby.started ? (
          <WaitingRoom
            initialLobby={currentLobby}
            playerName={playerName}
            t={t}
            onLeaveRoom={() => setCurrentLobby(null)}
            onMatchStarted={(startedLobby) => setCurrentLobby(startedLobby)}
          />
        ) : (
          <section className="game-placeholder">
            <h2>
              {t.appTitle} — {currentLobby.matchId}
            </h2>
            <p className="subtitle">
              {t.playersCountLabel}: {currentLobby.playerIds.join(', ')} ({currentLobby.totalCards / 2} {t.pairsCountLabel})
            </p>
            <p className="subtitle">Stage 4 Live Game Board will mount here next!</p>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setCurrentLobby(null)}
            >
              {t.leaveLobbyButton}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
