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

afterEach(() => vi.restoreAllMocks());

describe("route protection", () => {
  it("answers 401 for /api/cards without a login", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const response = await request(app).get("/api/cards");
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  it("lets a logged-in user reach /api/cards", async () => {
    loggedInAs("user-1");
    vi.spyOn(CardModel, "find").mockReturnValue({ sort: vi.fn().mockResolvedValue([]) } as never);
    const response = await request(app).get("/api/cards");
    expect(response.status).toBe(200);
  });

  it("keeps /api/health public", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
  });

  it("has no /api/users route", async () => {
    loggedInAs("user-1");
    const response = await request(app).get("/api/users");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Not found" });
  });
});
