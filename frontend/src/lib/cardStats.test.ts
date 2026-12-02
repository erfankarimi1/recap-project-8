import { describe, expect, it } from "vitest";
import { cardStats } from "./cardStats";
import type { Card } from "../types/types";

function cards(known: boolean[]): Card[] {
  return known.map((isKnown, index) => ({
    id: String(index),
    question: `Q${index}`,
    answer: `A${index}`,
    topic: "",
    known: isKnown,
  }));
}

describe("cardStats", () => {
  it("returns zeros for no cards, without dividing by zero", () => {
    expect(cardStats([])).toEqual({ total: 0, learning: 0, mastered: 0, percent: 0 });
  });

  it("counts learning (known: false) and mastered (known: true)", () => {
    expect(cardStats(cards([true, false, false, false]))).toEqual({
      total: 4,
      learning: 3,
      mastered: 1,
      percent: 25,
    });
  });

  it("rounds the percentage to a whole number", () => {
    expect(cardStats(cards([true, false, false])).percent).toBe(33);
    expect(cardStats(cards([true, true, false])).percent).toBe(67);
  });

  it("reaches 100% when every card is known", () => {
    expect(cardStats(cards([true, true])).percent).toBe(100);
  });
});
