import { Router } from "express";
import { validateCard } from "../lib/validateCard.js";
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

export { cardsRouter as cards };
