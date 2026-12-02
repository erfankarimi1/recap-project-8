import type { Card } from "../types/types";

// With only `known` in the API: learning = not known, mastered = known.
export function cardStats(cards: Card[]) {
  const total = cards.length;
  const mastered = cards.filter((card) => card.known).length;
  const percent = total === 0 ? 0 : Math.round((mastered / total) * 100);

  return { total, learning: total - mastered, mastered, percent };
}
