import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { auth } from "../src/lib/auth.js";
import { CardModel } from "../src/models/Card.js";

function loggedInAs(id: string) {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({
    user: { id, name: "Test", email: "t@example.com" },
    session: { id: "s1" },
  } as never);
}

const saved = { id: "c1", question: "Q", answer: "A", topic: "web", known: false, userId: "user-1" };

afterEach(() => vi.restoreAllMocks());

describe("POST /api/cards", () => {
  it("creates a card for the logged-in user and answers 201", async () => {
    loggedInAs("user-1");
    const create = vi.spyOn(CardModel, "create").mockResolvedValue(saved as never);

    const response = await request(app)
      .post("/api/cards")
      .send({ question: " Q ", answer: "A", topic: "web" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: "c1", question: "Q", answer: "A", topic: "web", known: false });
    expect(create).toHaveBeenCalledWith({ question: "Q", answer: "A", topic: "web", userId: "user-1" });
  });

  it("ignores an owner or known value sent in the body", async () => {
    loggedInAs("user-1");
    const create = vi.spyOn(CardModel, "create").mockResolvedValue(saved as never);

    await request(app)
      .post("/api/cards")
      .send({ question: "Q", answer: "A", userId: "someone-else", known: true });

    expect(create).toHaveBeenCalledWith({ question: "Q", answer: "A", topic: "", userId: "user-1" });
  });

  it("answers 400 with a message for an invalid card and saves nothing", async () => {
    loggedInAs("user-1");
    const create = vi.spyOn(CardModel, "create");

    const response = await request(app).post("/api/cards").send({ question: "   ", answer: "A" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Question is required" });
    expect(create).not.toHaveBeenCalled();
  });

  it("answers 401 without a login", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const response = await request(app).post("/api/cards").send({ question: "Q", answer: "A" });
    expect(response.status).toBe(401);
  });
});

describe("GET /api/cards", () => {
  it("returns only the cards of the logged-in user", async () => {
    loggedInAs("user-1");
    const sort = vi.fn().mockResolvedValue([saved]);
    const find = vi.spyOn(CardModel, "find").mockReturnValue({ sort } as never);

    const response = await request(app).get("/api/cards");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: "c1", question: "Q", answer: "A", topic: "web", known: false }]);
    expect(find).toHaveBeenCalledWith({ userId: "user-1" });
  });
});

describe("GET /api/cards for two users", () => {
  it("gives each user only their own cards, and an empty list when they have none", async () => {
    const cardsByUser: Record<string, unknown[]> = {
      "user-1": [saved],
      "user-2": [],
    };
    vi.spyOn(CardModel, "find").mockImplementation(((filter: { userId: string }) => ({
      sort: vi.fn().mockResolvedValue(cardsByUser[filter.userId]),
    })) as never);

    loggedInAs("user-1");
    const first = await request(app).get("/api/cards");
    vi.restoreAllMocks();

    vi.spyOn(CardModel, "find").mockImplementation(((filter: { userId: string }) => ({
      sort: vi.fn().mockResolvedValue(cardsByUser[filter.userId]),
    })) as never);
    loggedInAs("user-2");
    const second = await request(app).get("/api/cards");

    expect(first.body).toHaveLength(1);
    expect(first.body[0].id).toBe("c1");
    expect(second.status).toBe(200);
    expect(second.body).toEqual([]);
  });
});

describe("cards API (ticket 7)", () => {
  it.todo("answers 404 for the card of another user");
});
