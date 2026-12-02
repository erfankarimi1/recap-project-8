import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { auth } from "../src/lib/auth.js";
import { installFakeCards, type StoredCard } from "./helpers/fakeCards.js";

const cardId = "6740c1f0a1b2c3d4e5f60718";

const cardOfUserA: StoredCard = {
  id: cardId,
  question: "What does CORS stand for?",
  answer: "Cross-Origin Resource Sharing",
  topic: "web",
  known: false,
  userId: "user-a",
};

const newValues = { question: "Hacked", answer: "Hacked", topic: "", known: true };

function loggedInAs(id: string) {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({
    user: { id, name: id, email: `${id}@example.com` },
    session: { id: "s1" },
  } as never);
}

let store: Map<string, StoredCard>;

beforeEach(() => {
  store = installFakeCards([cardOfUserA]);
});

afterEach(() => vi.restoreAllMocks());

describe("a user cannot reach the card of another user", () => {
  it("answers 404 to a PUT and leaves the card unchanged", async () => {
    loggedInAs("user-b");

    const response = await request(app).put(`/api/cards/${cardId}`).send(newValues);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Card not found" });
    expect(store.get(cardId)).toEqual(cardOfUserA);
  });

  it("answers 404 to a DELETE and the card still exists", async () => {
    loggedInAs("user-b");

    const response = await request(app).delete(`/api/cards/${cardId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Card not found" });
    expect(store.has(cardId)).toBe(true);
  });

  it("gives the same answer as for an id that does not exist, so ids do not leak", async () => {
    loggedInAs("user-b");

    const foreign = await request(app).delete(`/api/cards/${cardId}`);
    const unknown = await request(app).delete("/api/cards/6740c1f0a1b2c3d4e5f60999");

    expect(foreign.status).toBe(unknown.status);
    expect(foreign.body).toEqual(unknown.body);
  });
});

describe("the owner can still reach their own card (so the 404s above are not a side effect)", () => {
  it("lets the owner edit the card", async () => {
    loggedInAs("user-a");

    const response = await request(app).put(`/api/cards/${cardId}`).send(newValues);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: cardId, question: "Hacked", known: true });
    expect(store.get(cardId)?.question).toBe("Hacked");
  });

  it("lets the owner delete the card", async () => {
    loggedInAs("user-a");

    const response = await request(app).delete(`/api/cards/${cardId}`);

    expect(response.status).toBe(204);
    expect(store.has(cardId)).toBe(false);
  });
});
