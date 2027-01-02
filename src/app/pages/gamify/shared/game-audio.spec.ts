import { afterEach, expect, it, vi } from 'vitest';
import { playGameTone } from './game-audio';

function oscillatorMock() {
  return {
    frequency: { value: 0 },
    connect: vi.fn().mockReturnThis(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}

function gainMock() {
  return {
    gain: { value: 1 },
    connect: vi.fn(),
  };
}

function audioMock() {
  const oscillator = oscillatorMock();
  const createOscillator = vi.fn(() => oscillator);
  const createGain = vi.fn(() => gainMock());
  const resume = vi.fn().mockResolvedValue(undefined);
  return { state: 'suspended', currentTime: 0, destination: {}, createOscillator, createGain, resume, oscillator };
}
function stubAudio() {
  const audio = audioMock();
  vi.stubGlobal('AudioContext', function audioConstructor() { return audio; });
  return audio;
}

afterEach(() => vi.unstubAllGlobals());

it('中断した音声コンテキストを再開してから効果音を鳴らす', () => {
  const audio = stubAudio();
  playGameTone('hit');
  expect(audio.resume).toHaveBeenCalled();
  expect(audio.oscillator.start).toHaveBeenCalled();
});
