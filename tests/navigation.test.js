import { beforeEach, describe, expect, it } from 'vitest';
import { loadPresentation, TOTAL_SLIDES } from './helpers/loadPresentation.js';

describe('changeSlide', () => {
  let window;

  beforeEach(() => {
    window = loadPresentation();
  });

  const activeSlideIds = () =>
    [...window.document.querySelectorAll('.slide.active')].map((el) => el.id);

  it('starts on the first slide with prev disabled and next enabled', () => {
    expect(activeSlideIds()).toEqual(['slide-1']);
    expect(window.document.getElementById('prevBtn').disabled).toBe(true);
    expect(window.document.getElementById('nextBtn').disabled).toBe(false);
    expect(window.document.getElementById('slideCounter').textContent).toBe(
      `PAGE 1 / ${TOTAL_SLIDES}`,
    );
  });

  it('advances one slide at a time and keeps exactly one slide active', () => {
    window.changeSlide(1);

    expect(activeSlideIds()).toEqual(['slide-2']);
    expect(window.document.getElementById('slideCounter').innerText).toBe(
      `PAGE 2 / ${TOTAL_SLIDES}`,
    );
    expect(window.document.getElementById('prevBtn').disabled).toBe(false);
  });

  it('goes back to the previous slide and re-disables prev on slide 1', () => {
    window.changeSlide(1);
    window.changeSlide(-1);

    expect(activeSlideIds()).toEqual(['slide-1']);
    expect(window.document.getElementById('prevBtn').disabled).toBe(true);
    expect(window.document.getElementById('slideCounter').innerText).toBe(
      `PAGE 1 / ${TOTAL_SLIDES}`,
    );
  });

  it('disables next on the last slide after walking the whole deck', () => {
    for (let i = 1; i < TOTAL_SLIDES; i += 1) {
      window.changeSlide(1);
      expect(activeSlideIds()).toEqual([`slide-${i + 1}`]);
    }

    expect(window.document.getElementById('slideCounter').innerText).toBe(
      `PAGE ${TOTAL_SLIDES} / ${TOTAL_SLIDES}`,
    );
    expect(window.document.getElementById('nextBtn').disabled).toBe(true);
    expect(window.document.getElementById('prevBtn').disabled).toBe(false);
  });

  it('is driven by the nav buttons', () => {
    window.document.getElementById('nextBtn').click();
    expect(activeSlideIds()).toEqual(['slide-2']);

    window.document.getElementById('prevBtn').click();
    expect(activeSlideIds()).toEqual(['slide-1']);
  });

  it('has a slide element for every page in the counter', () => {
    for (let i = 1; i <= TOTAL_SLIDES; i += 1) {
      expect(window.document.getElementById(`slide-${i}`)).not.toBeNull();
    }
    expect(window.document.getElementById(`slide-${TOTAL_SLIDES + 1}`)).toBeNull();
  });
});
