import type { Card } from "../types.js";

type CardSource = Card;

// Public shape of a card: no _id, __v or owner.
export function toCard(doc: CardSource): Card {
  return {
    id: doc.id,
    question: doc.question,
    answer: doc.answer,
    topic: doc.topic,
    known: doc.known,
  };
}
