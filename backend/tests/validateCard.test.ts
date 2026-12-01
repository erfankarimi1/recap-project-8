import { describe, expect, it } from "vitest";
import { validateCard } from "../src/lib/validateCard.js";
import { toCard } from "../src/lib/toCard.js";

const valid = { question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "web" };

function errorOf(body: unknown) {
  const result = validateCard(body);
  if (result.ok) throw new Error("expected an error");
  return result.error;
}

describe("validateCard", () => {
  it("accepts a valid card", () => {
    expect(validateCard(valid)).toEqual({ ok: true, card: valid });
  });

  it("rejects a missing or non-object body", () => {
    expect(errorOf(undefined)).toMatch(/object/i);
    expect(errorOf(null)).toMatch(/object/i);
    expect(errorOf("text")).toMatch(/object/i);
  });

  it("rejects an empty, whitespace or non-string question", () => {
    expect(errorOf({ ...valid, question: "" })).toMatch(/question is required/i);
    expect(errorOf({ ...valid, question: "   " })).toMatch(/question is required/i);
    expect(errorOf({ ...valid, question: 123 })).toMatch(/question is required/i);
    expect(errorOf({ answer: "a" })).toMatch(/question is required/i);
  });

  it("rejects an empty, whitespace or non-string answer", () => {
    expect(errorOf({ ...valid, answer: "" })).toMatch(/answer is required/i);
    expect(errorOf({ ...valid, answer: "  " })).toMatch(/answer is required/i);
    expect(errorOf({ ...valid, answer: null })).toMatch(/answer is required/i);
  });

  it("enforces the length limits (200, 500, 40) after trimming", () => {
    expect(validateCard({ ...valid, question: "q".repeat(200) }).ok).toBe(true);
    expect(errorOf({ ...valid, question: "q".repeat(201) })).toMatch(/question.*200/i);
    expect(validateCard({ ...valid, answer: "a".repeat(500) }).ok).toBe(true);
    expect(errorOf({ ...valid, answer: "a".repeat(501) })).toMatch(/answer.*500/i);
    expect(validateCard({ ...valid, topic: "t".repeat(40) }).ok).toBe(true);
    expect(errorOf({ ...valid, topic: "t".repeat(41) })).toMatch(/topic.*40/i);
    expect(validateCard({ ...valid, question: `  ${"q".repeat(200)}  ` }).ok).toBe(true);
  });

  it("makes topic optional and rejects a non-string topic", () => {
    expect(validateCard({ question: "q", answer: "a" })).toEqual({
      ok: true,
      card: { question: "q", answer: "a", topic: "" },
    });
    expect(validateCard({ ...valid, topic: "" })).toMatchObject({ ok: true });
    expect(errorOf({ ...valid, topic: 5 })).toMatch(/topic/i);
  });

  it("returns trimmed values", () => {
    expect(validateCard({ question: "  q  ", answer: " a ", topic: " t " })).toEqual({
      ok: true,
      card: { question: "q", answer: "a", topic: "t" },
    });
  });
});

describe("toCard", () => {
  it("returns only id, question, answer, topic and known", () => {
    const doc = { id: "abc", _id: "x", __v: 0, userId: "u1", question: "q", answer: "a", topic: "t", known: false };
    expect(toCard(doc)).toEqual({ id: "abc", question: "q", answer: "a", topic: "t", known: false });
  });
});
