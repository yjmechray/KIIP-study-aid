import { describe, expect, it } from 'vitest';
import { flashcards, topics } from '../lib/kiip-data';
import { filterCards, nextIndex, toggleMastered } from '../lib/study';

describe('Original flashcard study behavior', () => {
  it('preserves all 48 complete bilingual questions across 10 topics', () => {
    expect(flashcards.map(card => card.id)).toEqual(Array.from({ length: 48 }, (_, i) => i + 1));
    expect(topics).toHaveLength(10);
    for (const card of flashcards) {
      expect(card.qKo.length).toBeGreaterThan(0);
      expect(card.qEn.length).toBeGreaterThan(0);
      expect(card.aKo.length).toBeGreaterThan(0);
      expect(card.aEn).toHaveLength(card.aKo.length);
    }
  });
  it('filters mastered and review cards without losing the selected topic', () => {
    expect(filterCards('Adaptation & Immigration', 'mastered', [1, 4]).map(card => card.id)).toEqual([1]);
    expect(filterCards('Adaptation & Immigration', 'review', [1, 4]).map(card => card.id)).toEqual([2, 3]);
  });
  it('allows marking and unmarking a card once', () => {
    expect(toggleMastered([1], 2)).toEqual([1, 2]);
    expect(toggleMastered([1, 2], 2)).toEqual([1]);
  });
  it('wraps navigation safely at both ends of the deck', () => {
    expect(nextIndex(47, 1, 48)).toBe(0);
    expect(nextIndex(0, -1, 48)).toBe(47);
    expect(nextIndex(0, 1, 0)).toBe(0);
  });
});