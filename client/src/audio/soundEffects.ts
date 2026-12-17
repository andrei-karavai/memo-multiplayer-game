let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined' || !window.AudioContext) {
        return null;
    }

    if (audioCtx === null) {
        audioCtx = new window.AudioContext();
    }
    if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
    }
    return audioCtx;

}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  delaySec: number = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const startTime = ctx.currentTime + delaySec;
  const endTime = startTime + durationSec;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gainNode.gain.setValueAtTime(0.15, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, endTime);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);
  
}

export function playFlipSound(isMuted: boolean): void {
  if (isMuted) {
    return;
  }
  playTone(520, 0.08, 'sine', 0);
}

export function playMatchSound(isMuted: boolean): void {
    if (isMuted) {return;}

    playTone(523.25, 0.14, 'sine', 0);
    playTone(783.99, 0.22, 'sine', 0.11);
}

export function playMismatchSound(isMuted: boolean): void {
    if (isMuted) {return;}

    playTone(329.63, 0.16, 'triangle', 0); 
    playTone(220.00, 0.24, 'triangle', 0.13);
}

export function playYourTurnSound(isMuted: boolean): void {
    if (isMuted) {return;}

    playTone(880.00, 0.18, 'sine', 0);    
}

export function playVictorySound(isMuted: boolean): void {
    if (isMuted) {return;}

    playTone(523.25, 0.14, 'triangle', 0);
    playTone(659.25, 0.14, 'triangle', 0.12);
    playTone(783.99, 0.14, 'triangle', 0.24);
    playTone(1046.50, 0.35, 'triangle', 0.36);

}

export function playGameOverOtherWinnerSound(isMuted: boolean): void {
    if (isMuted) {return;}

    playTone(392.00, 0.16, 'triangle', 0);
    playTone(329.63, 0.16, 'triangle', 0.14);
    playTone(261.63, 0.32, 'triangle', 0.28);

}