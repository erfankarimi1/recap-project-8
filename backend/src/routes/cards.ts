import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { validateCard, validateCardUpdate } from "../lib/validateCard.js";
import { toCard } from "../lib/toCard.js";
import { CardModel } from "../models/Card.js";

const cardsRouter = Router();

// GET /api/cards: only the cards of the logged-in user
cardsRouter.get("/", async (request, response) => {
  const cards = await CardModel.find({ userId: response.locals.userId }).sort({ createdAt: -1 });
  response.json(cards.map(toCard));
});

// POST /api/cards: the owner comes from the session, never from the body
cardsRouter.post("/", async (request, response) => {
  const result = validateCard(request.body);
  if (!result.ok) {
    response.status(400).json({ error: result.error });
    return;
  }

  const card = await CardModel.create({ ...result.card, userId: response.locals.userId });
  response.status(201).json(toCard(card));
});

// PUT /api/cards/:id: replaces question, answer, topic and known.
// Unknown, invalid or foreign ids are all a 404 (never 403), so ids of others do not leak.
cardsRouter.put("/:id", async (request, response) => {
  const id = String(request.params.id);
  if (!isValidObjectId(id)) {
    response.status(404).json({ error: "Card not found" });
    return;
  }

  const result = validateCardUpdate(request.body);
  if (!result.ok) {
    response.status(400).json({ error: result.error });
    return;
  }

  const card = await CardModel.findOneAndUpdate(
    { _id: id, userId: response.locals.userId },
    result.card,
    { new: true, runValidators: true },
  );
  if (!card) {
    response.status(404).json({ error: "Card not found" });
    return;
  }

  response.json(toCard(card));
});

// DELETE /api/cards/:id: 204 without a body. Unknown, invalid or foreign ids are a 404.
cardsRouter.delete("/:id", async (request, response) => {
  const id = String(request.params.id);
  if (!isValidObjectId(id)) {
    response.status(404).json({ error: "Card not found" });
    return;
  }

  const card = await CardModel.findOneAndDelete({ _id: id, userId: response.locals.userId });
  if (!card) {
    response.status(404).json({ error: "Card not found" });
    return;
  }

  response.status(204).send();
});

export { cardsRouter as cards };
