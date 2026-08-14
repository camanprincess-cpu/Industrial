import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAudioContextSpy, loadPresentation } from './helpers/loadPresentation.js';

describe('playSound', () => {
  let window;
  let audio;

  beforeEach(() => {
    window = loadPresentation();
    audio = createAudioContextSpy(window);
  });

  it('schedules a descending sawtooth burst for the wrong sound', () => {
    window.playSound('wrong');

    const osc = audio.oscillators[0];
    expect(osc.type).toBe('sawtooth');
    expect(osc.started).toBe(true);
    expect(osc.stoppedAt).toBeCloseTo(0.2);
    expect(osc.frequency.events).toEqual([
      { kind: 'set', value: 150, time: 0 },
      { kind: 'ramp', value: 60, time: 0.2 },
    ]);
  });

  it('schedules a longer square sweep for the eject sound', () => {
    window.playSound('eject');

    const osc = audio.oscillators[0];
    expect(osc.type).toBe('square');
    expect(osc.stoppedAt).toBeCloseTo(0.6);
    expect(osc.frequency.events).toEqual([
      { kind: 'set', value: 400, time: 0 },
      { kind: 'set', value: 800, time: 0.1 },
      { kind: 'ramp', value: 100, time: 0.6 },
    ]);
  });

  it('creates but never starts an oscillator for an unknown sound', () => {
    window.playSound('nope');

    expect(audio.oscillators).toHaveLength(1);
    expect(audio.oscillators[0].started).toBe(false);
    expect(audio.oscillators[0].type).toBeNull();
  });

  it('falls back to webkitAudioContext when AudioContext is unavailable', () => {
    const webkit = window.AudioContext;
    window.AudioContext = undefined;
    window.webkitAudioContext = webkit;

    window.playSound('wrong');

    expect(audio.created).toBe(1);
  });

  it('swallows errors when audio is blocked by the browser', () => {
    const log = vi.spyOn(window.console, 'log').mockImplementation(() => {});
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;

    expect(() => window.playSound('wrong')).not.toThrow();
    expect(log).toHaveBeenCalledWith('Audio playback restricted');

    log.mockRestore();
  });
});
