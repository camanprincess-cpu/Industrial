import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const indexPath = fileURLToPath(new URL('../../index.html', import.meta.url));

export function loadPresentation() {
  const dom = new JSDOM(readFileSync(indexPath, 'utf8'), {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  });
  return dom.window;
}

export function createAudioContextSpy(window) {
  const calls = { oscillators: [], created: 0 };

  class FakeAudioContext {
    constructor() {
      this.currentTime = 0;
      this.destination = { connections: [] };
      calls.created += 1;
    }

    createOscillator() {
      const osc = {
        type: null,
        started: false,
        stoppedAt: null,
        frequency: { events: [] },
        connect: (node) => {
          osc.connectedTo = node;
        },
        start: () => {
          osc.started = true;
        },
        stop: (time) => {
          osc.stoppedAt = time;
        },
      };
      osc.frequency.setValueAtTime = (value, time) =>
        osc.frequency.events.push({ kind: 'set', value, time });
      osc.frequency.exponentialRampToValueAtTime = (value, time) =>
        osc.frequency.events.push({ kind: 'ramp', value, time });
      calls.oscillators.push(osc);
      return osc;
    }

    createGain() {
      const gain = {
        gain: { events: [] },
        connect: (node) => {
          gain.connectedTo = node;
        },
      };
      gain.gain.setValueAtTime = (value, time) =>
        gain.gain.events.push({ kind: 'set', value, time });
      gain.gain.linearRampToValueAtTime = (value, time) =>
        gain.gain.events.push({ kind: 'ramp', value, time });
      return gain;
    }
  }

  window.AudioContext = FakeAudioContext;
  window.webkitAudioContext = undefined;
  return calls;
}

export const TOTAL_SLIDES = 11;
