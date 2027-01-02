export type GameTone = 'hit' | 'miss' | 'pull' | 'reward' | 'start';

const TONES: Readonly<Record<GameTone, readonly number[]>> = {
  hit: [660, 880],
  miss: [220, 160],
  pull: [420, 560, 760],
  reward: [620, 820, 1040],
  start: [330, 660],
};

let context: AudioContext | null = null;

export function playGameTone(tone: GameTone): void {
  playIfAudio(gameAudioContext(), TONES[tone]);
}

function playIfAudio(audio: AudioContext | null, frequencies: readonly number[]): void {
  if (audio) { playToneSequence(audio, frequencies); }
}

function gameAudioContext(): AudioContext | null {
  return 'AudioContext' in window ? audioContext() : null;
}

function audioContext(): AudioContext {
  context ??= new AudioContext();
  resumeIfSuspended(context);
  return context;
}

function resumeIfSuspended(audio: AudioContext): void {
  if (audio.state === 'suspended') { void audio.resume().catch(() => undefined); }
}

function playToneSequence(audio: AudioContext, frequencies: readonly number[]): void {
  frequencies.forEach((frequency, index) => playToneAt(audio, frequency, index));
}

function playToneAt(audio: AudioContext, frequency: number, index: number): void {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  configureAndSchedule(oscillator, frequency, audio.currentTime + index * 0.07);
  quietGain(gain);
  wireTone(oscillator, gain, audio.destination);
}

function configureAndSchedule(oscillator: OscillatorNode, frequency: number, start: number): void {
  oscillator.frequency.value = frequency;
  oscillator.start(start);
  oscillator.stop(start + 0.09);
}

function quietGain(gain: GainNode): void {
  gain.gain.value = 0.04;
}

function wireTone(oscillator: OscillatorNode, gain: GainNode, destination: AudioNode): void {
  oscillator.connect(gain).connect(destination);
}

