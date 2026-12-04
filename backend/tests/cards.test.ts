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

describe("PUT /api/cards/:id", () => {
  const id = "6740c1f0a1b2c3d4e5f60718";
  const body = { question: "New Q", answer: "New A", topic: "js", known: true };

  it("replaces the card of the logged-in user and answers 200", async () => {
    loggedInAs("user-1");
    const update = vi
      .spyOn(CardModel, "findOneAndUpdate")
      .mockResolvedValue({ ...saved, ...body } as never);

    const response = await request(app).put(`/api/cards/${id}`).send(body);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: "c1", question: "New Q", answer: "New A", topic: "js", known: true });
    expect(update).toHaveBeenCalledWith({ _id: id, userId: "user-1" }, body, expect.anything());
  });

  it("treats a missing topic as an empty topic", async () => {
    loggedInAs("user-1");
    const update = vi
      .spyOn(CardModel, "findOneAndUpdate")
      .mockResolvedValue({ ...saved, topic: "" } as never);

    await request(app).put(`/api/cards/${id}`).send({ question: "Q", answer: "A", known: false });

    expect(update).toHaveBeenCalledWith(
      { _id: id, userId: "user-1" },
      { question: "Q", answer: "A", topic: "", known: false },
      expect.anything(),
    );
  });

  it.each([
    ["an empty question", { ...body, question: "  " }, "Question is required"],
    ["a missing question", { answer: "A", known: true }, "Question is required"],
    ["a known value that is not a boolean", { ...body, known: "yes" }, "Known must be true or false"],
    ["a missing known", { question: "Q", answer: "A" }, "Known must be true or false"],
  ])("answers 400 and changes nothing for %s", async (_name, payload, message) => {
    loggedInAs("user-1");
    const update = vi.spyOn(CardModel, "findOneAndUpdate");

    const response = await request(app).put(`/api/cards/${id}`).send(payload);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: message });
    expect(update).not.toHaveBeenCalled();
  });

  it("answers 404 when the card does not exist or belongs to another user", async () => {
    loggedInAs("user-1");
    // the query includes the owner, so another user's card is simply not found
    vi.spyOn(CardModel, "findOneAndUpdate").mockResolvedValue(null as never);

    const response = await request(app).put(`/api/cards/${id}`).send(body);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Card not found" });
  });

  it("answers 404 for an id that is not valid, without querying the database", async () => {
    loggedInAs("user-1");
    const update = vi.spyOn(CardModel, "findOneAndUpdate");

    const response = await request(app).put("/api/cards/not-an-id").send(body);

    expect(response.status).toBe(404);
    expect(update).not.toHaveBeenCalled();
  });

  it("answers 401 without a login", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const response = await request(app).put(`/api/cards/${id}`).send(body);
    expect(response.status).toBe(401);
  });
});

describe("DELETE /api/cards/:id", () => {
  const id = "6740c1f0a1b2c3d4e5f60718";

  it("deletes the card of the logged-in user and answers 204 without a body", async () => {
    loggedInAs("user-1");
    const remove = vi.spyOn(CardModel, "findOneAndDelete").mockResolvedValue(saved as never);

    const response = await request(app).delete(`/api/cards/${id}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe("");
    // the owner is part of the query, so another user's card is never matched
    expect(remove).toHaveBeenCalledWith({ _id: id, userId: "user-1" });
  });

  it("answers 404 when the card does not exist or belongs to another user", async () => {
    loggedInAs("user-1");
    vi.spyOn(CardModel, "findOneAndDelete").mockResolvedValue(null as never);

    const response = await request(app).delete(`/api/cards/${id}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Card not found" });
  });

  it("answers 404 for an id that is not valid, without querying the database", async () => {
    loggedInAs("user-1");
    const remove = vi.spyOn(CardModel, "findOneAndDelete");

    const response = await request(app).delete("/api/cards/not-an-id");

    expect(response.status).toBe(404);
    expect(remove).not.toHaveBeenCalled();
  });

  it("answers 401 without a login and deletes nothing", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const remove = vi.spyOn(CardModel, "findOneAndDelete");

    const response = await request(app).delete(`/api/cards/${id}`);

    expect(response.status).toBe(401);
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("cards API (ticket 7)", () => {
  it.todo("answers 404 for the card of another user");
});
