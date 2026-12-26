import { flashcards, type Flashcard } from './kiip-data';

export function filterCards(topic: string, status: string, mastered: readonly number[]): Flashcard[] {
  return flashcards.filter(card =>
    (topic === 'all' || card.topic === topic) &&
    (status === 'all' || (status === 'mastered' ? mastered.includes(card.id) : !mastered.includes(card.id)))
  );
}

export function toggleMastered(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
}

export function nextIndex(index: number, direction: number, length: number): number {
  return length === 0 ? 0 : (index + direction + length) % length;
}