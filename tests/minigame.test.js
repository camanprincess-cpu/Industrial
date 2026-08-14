import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAudioContextSpy, loadPresentation } from './helpers/loadPresentation.js';

describe('impostor mini-game', () => {
  let window;
  let audio;

  beforeEach(() => {
    window = loadPresentation();
    audio = createAudioContextSpy(window);
  });

  const cards = () => [...window.document.querySelectorAll('.game-card')];
  const overlay = () => window.document.getElementById('spaceOverlay');

  it('renders four cards that all start with a neutral tag', () => {
    expect(cards()).toHaveLength(4);
    for (const card of cards()) {
      expect(card.querySelector('.card-tag').textContent).toBe('SELECT CARD');
    }
  });

  describe('triggerWrongCard', () => {
    it('reveals the crewmate label on the clicked card only', () => {
      const [steamEngine, spinningJenny] = cards();

      window.triggerWrongCard(steamEngine, 'CREWMATE (1ST IR)');

      expect(steamEngine.querySelector('.card-tag').innerText).toBe('CREWMATE (1ST IR)');
      expect(steamEngine.querySelector('.card-tag').style.color).toBe('var(--border-green)');
      expect(spinningJenny.querySelector('.card-tag').textContent).toBe('SELECT CARD');
    });

    it('shakes the container and clears the shake after the timeout', () => {
      vi.useFakeTimers();
      try {
        const card = cards()[0];
        const container = window.document.getElementById('presentationContainer');

        window.triggerWrongCard(card, 'CREWMATE (1ST IR)');
        expect(container.classList.contains('shake')).toBe(true);
        expect(card.style.borderColor).toBe('rgb(255, 42, 95)');

        vi.advanceTimersByTime(400);
        expect(container.classList.contains('shake')).toBe(false);
        expect(card.style.borderColor).toBe('var(--border-green)');
      } finally {
        vi.useRealTimers();
      }
    });

    it('plays the wrong-answer sound and leaves the overlay closed', () => {
      window.triggerWrongCard(cards()[0], 'CREWMATE (1ST IR)');

      expect(audio.created).toBe(1);
      expect(audio.oscillators[0].type).toBe('sawtooth');
      expect(overlay().classList.contains('active')).toBe(false);
    });

    it('is wired to the crewmate cards via their click handlers', () => {
      const [steamEngine, , , telegraph] = cards();

      steamEngine.click();
      telegraph.click();

      expect(steamEngine.querySelector('.card-tag').innerText).toBe('CREWMATE (1ST IR)');
      expect(telegraph.querySelector('.card-tag').innerText).toBe('CREWMATE (2ND IR)');
      expect(overlay().classList.contains('active')).toBe(false);
    });
  });

  describe('triggerEjectSequence', () => {
    it('marks the card as the impostor and opens the overlay', () => {
      const smartphone = cards()[2];

      window.triggerEjectSequence(smartphone);

      const tag = smartphone.querySelector('.card-tag');
      expect(tag.innerText).toBe('IMPOSTOR!');
      expect(tag.style.color).toBe('var(--border-red)');
      expect(smartphone.style.borderColor).toBe('var(--border-red)');
      expect(overlay().classList.contains('active')).toBe(true);
    });

    it('plays the eject sound', () => {
      window.triggerEjectSequence(cards()[2]);

      expect(audio.created).toBe(1);
      expect(audio.oscillators[0].type).toBe('square');
    });

    it('is wired to the smartphone card only', () => {
      cards()[2].click();

      expect(overlay().classList.contains('active')).toBe(true);
    });
  });

  describe('closeEjectOverlay', () => {
    it('hides the overlay again', () => {
      window.triggerEjectSequence(cards()[2]);
      window.closeEjectOverlay();

      expect(overlay().classList.contains('active')).toBe(false);
    });

    it('is idempotent when the overlay is already closed', () => {
      window.closeEjectOverlay();
      window.closeEjectOverlay();

      expect(overlay().classList.contains('active')).toBe(false);
    });

    it('is wired to the return button', () => {
      window.triggerEjectSequence(cards()[2]);
      window.document.querySelector('.close-eject-btn').click();

      expect(overlay().classList.contains('active')).toBe(false);
    });
  });
});
