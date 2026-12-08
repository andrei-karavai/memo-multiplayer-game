export type Language = 'en' | 'be' | 'de';
export interface TranslationDictionary {
  
  //01. Entry & Language:  
  appTitle: string;
  subtitle: string;
  languageLabel: string;
  playerNameLabel: string;
  playerNamePlaceholder: string;
  playerNameErrorEmpty: string;
  continueButton: string;

  //02. Lobby Browser & Creation:
  welcomeGreeting: string;
  changeNameButton: string;
  createLobbyTitle: string;
  pairCountLabel: string;
  maxPlayersLabel: string;
  createLobbyButton: string;
  openLobbiesTitle: string;
  refreshLobbiesButton: string;
  noOpenLobbies: string;
  joinButton: string;
  playersCountLabel: string;
  pairsCountLabel: string;
  
  //03. Waiting Room:
  waitingRoomTitle: string;
  roomCodeLabel: string;
  hostBadge: string;
  autoStartCountdown: string;
  waitingForPlayers: string;
  startNowButton: string;
  leaveLobbyButton: string;

  //04. Gameplay, Controls & End of Match:
  turnBannerYourTurn: string;
  turnBannerOpponentTurn: string;
  scoresTitle: string;
  cardsRemainingLabel: string;
  mismatchNotice: string;
  timeoutNotice: string;
  disconnectWarning: string;
  gameOverTitle: string;
  winnerBanner: string;
  playAgainButton: string;
  fullscreenToggle: string;
  muteToggle: string;
  unmuteToggle: string;
}
export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
    en: {
    // 01. Entry & Language
    appTitle: 'Memory Game',
    subtitle: 'Find all matching pairs!',
    languageLabel: 'English',
    playerNameLabel: 'Your Name',
    playerNamePlaceholder: 'Enter your name or emoji...',
    playerNameErrorEmpty: 'Please enter a name to play.',
    continueButton: 'Continue',

    // 02. Lobby Browser & Creation
    welcomeGreeting: 'Welcome,',
    changeNameButton: 'Change Name',
    createLobbyTitle: 'Create New Game',
    pairCountLabel: 'Card Pairs',
    maxPlayersLabel: 'Max Players',
    createLobbyButton: 'Create Room',
    openLobbiesTitle: 'Open Rooms',
    refreshLobbiesButton: 'Refresh',
    noOpenLobbies: 'No open rooms yet. Create one!',
    joinButton: 'Join',
    playersCountLabel: 'Players',
    pairsCountLabel: 'Pairs',

    // 03. Waiting Room
    waitingRoomTitle: 'Waiting Room',
    roomCodeLabel: 'Room Code',
    hostBadge: 'Host',
    autoStartCountdown: 'Starting in',
    waitingForPlayers: 'Waiting for players to join...',
    startNowButton: 'Start Now',
    leaveLobbyButton: 'Leave Room',

    // 04. Gameplay, Controls & End of Match
    turnBannerYourTurn: 'Your turn!',
    turnBannerOpponentTurn: 'Turn:',
    scoresTitle: 'Scores',
    cardsRemainingLabel: 'Pairs left',
    mismatchNotice: 'Not a match!',
    timeoutNotice: 'Time is up! Next player.',
    disconnectWarning: 'Player disconnected. Waiting to reconnect...',
    gameOverTitle: 'Game Over!',
    winnerBanner: 'Winner:',
    playAgainButton: 'Play Again',
    fullscreenToggle: 'Fullscreen',
    muteToggle: 'Mute Sound',
    unmuteToggle: 'Unmute Sound',
    },
    
    be: {
    // 01. Entry & Language
    appTitle: 'Гульня Memory',
    subtitle: 'Знайдзі ўсе аднолькавыя пары малюнкаў!',
    languageLabel: 'Беларуская',
    playerNameLabel: 'Тваё імя',
    playerNamePlaceholder: 'Напішы сваё імя, можна з смайлікамі...',
    playerNameErrorEmpty: 'Калі ласка напішы імя, каб працягнуць далей.',
    continueButton: 'Далей',

    // 02. Lobby Browser & Creation
    welcomeGreeting: 'Прывітанне,',
    changeNameButton: 'Змяніць імя',
    createLobbyTitle: 'Стварыць новую гульню',
    pairCountLabel: 'Колькасць параў карт',
    maxPlayersLabel: 'Макс. колькасць удзельнікаў',
    createLobbyButton: 'Стварыць гульнявое лобі',
    openLobbiesTitle: 'Наяўныя лобі',
    refreshLobbiesButton: 'Абнавіць',
    noOpenLobbies: 'Няма наяўных лобі. Ствары сваё!',
    joinButton: 'Далучыцца',
    playersCountLabel: 'Удзельнікі',
    pairsCountLabel: 'Пары',

    // 03. Waiting Room
    waitingRoomTitle: 'Зала чакання',
    roomCodeLabel: 'Код гэтай залы',
    hostBadge: 'Уладальнік',
    autoStartCountdown: 'Пачнецца праз',
    waitingForPlayers: 'Чакаем далучэння іншых удзельнікаў',
    startNowButton: 'Пачаць зараз!',
    leaveLobbyButton: 'Пакінуць залу',

    // 04. Gameplay, Controls & End of Match
    turnBannerYourTurn: 'Твая чарга!',
    turnBannerOpponentTurn: 'Гуляе:',
    scoresTitle: 'Вынікі',
    cardsRemainingLabel: 'Засталося параў',
    mismatchNotice: 'Розныя карты!',
    timeoutNotice: 'Час скончыўся! Наступны ўдзельнік.',
    disconnectWarning: 'Удзельнік адлучыўся. Пачакаем, мо вернецца...',
    gameOverTitle: 'Гульня скончана!',
    winnerBanner: 'Пераможца:',
    playAgainButton: 'Згуляць яшчэ раз',
    fullscreenToggle: 'На ўвесь экран',
    muteToggle: 'Адкл. гук',
    unmuteToggle: 'Укл. гук',
    },
    
    de: {
    // 01. Entry & Language
    appTitle: 'Memory-Spiel',
    subtitle: 'Finde alle passenden Paare!',
    languageLabel: 'Deutsch',
    playerNameLabel: 'Dein Name',
    playerNamePlaceholder: 'Gib deinen Namen oder ein Emoji ein...',
    playerNameErrorEmpty: 'Bitte gib einen Namen ein.',
    continueButton: 'Weiter',

    // 02. Lobby Browser & Creation
    welcomeGreeting: 'Willkommen,',
    changeNameButton: 'Name ändern',
    createLobbyTitle: 'Neues Spiel erstellen',
    pairCountLabel: 'Kartenpaare',
    maxPlayersLabel: 'Max. Spieler',
    createLobbyButton: 'Raum erstellen',
    openLobbiesTitle: 'Offene Räume',
    refreshLobbiesButton: 'Aktualisieren',
    noOpenLobbies: 'Noch keine offenen Räume. Erstelle einen!',
    joinButton: 'Beitreten',
    playersCountLabel: 'Spieler',
    pairsCountLabel: 'Paare',

    // 03. Waiting Room
    waitingRoomTitle: 'Warteraum',
    roomCodeLabel: 'Raumcode',
    hostBadge: 'Gastgeber',
    autoStartCountdown: 'Startet in',
    waitingForPlayers: 'Warte auf weitere Spieler...',
    startNowButton: 'Jetzt starten',
    leaveLobbyButton: 'Raum verlassen',

    // 04. Gameplay, Controls & End of Match
    turnBannerYourTurn: 'Du bist dran!',
    turnBannerOpponentTurn: 'Am Zug:',
    scoresTitle: 'Punkte',
    cardsRemainingLabel: 'Paare übrig',
    mismatchNotice: 'Leider kein Paar!',
    timeoutNotice: 'Zeit abgelaufen! Nächster Spieler.',
    disconnectWarning: 'Spieler getrennt. Warte auf Wiederverbindung...',
    gameOverTitle: 'Spiel vorbei!',
    winnerBanner: 'Gewinner:',
    playAgainButton: 'Nochmal spielen',
    fullscreenToggle: 'Vollbild',
    muteToggle: 'Ton aus',
    unmuteToggle: 'Ton an',
    }
};
export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGE_STORAGE_KEY = 'memo_language'; 