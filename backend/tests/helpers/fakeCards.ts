import { vi } from "vitest";
import { CardModel } from "../../src/models/Card.js";

export type StoredCard = {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
  userId: string;
};

type Filter = { _id?: string; userId?: string };

// A tiny in-memory stand-in for the Card model. Like MongoDB, it matches a card on exactly
// the keys that are in the filter: a route that forgets `userId` would match any owner.
// No real database is touched.
export function installFakeCards(initial: StoredCard[]) {
  const store = new Map(initial.map((card) => [card.id, { ...card }]));

  function find(filter: Filter) {
    const match = [...store.values()].find((card) =>
      Object.entries(filter).every(([key, value]) => String(key === "_id" ? card.id : card[key as keyof StoredCard]) === String(value)),
    );
    return match ?? null;
  }

  vi.spyOn(CardModel, "findOneAndUpdate").mockImplementation(((filter: Filter, update: Partial<StoredCard>) => {
    const card = find(filter);
    if (!card) return Promise.resolve(null);
    Object.assign(card, update);
    return Promise.resolve({ ...card });
  }) as never);

  vi.spyOn(CardModel, "findOneAndDelete").mockImplementation(((filter: Filter) => {
    const card = find(filter);
    if (!card) return Promise.resolve(null);
    store.delete(card.id);
    return Promise.resolve({ ...card });
  }) as never);

  return store;
}
