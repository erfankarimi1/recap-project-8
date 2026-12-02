import type { Result, UpdateResult } from "../types.js";

const MAX_QUESTION = 200;
const MAX_ANSWER = 500;
const MAX_TOPIC = 40;

export function validateCard(body: unknown): Result {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const { question, answer, topic } = body as Record<string, unknown>;

  if (typeof question !== "string" || question.trim() === "") {
    return { ok: false, error: "Question is required" };
  }
  if (question.trim().length > MAX_QUESTION) {
    return { ok: false, error: `Question must be at most ${MAX_QUESTION} characters` };
  }

  if (typeof answer !== "string" || answer.trim() === "") {
    return { ok: false, error: "Answer is required" };
  }
  if (answer.trim().length > MAX_ANSWER) {
    return { ok: false, error: `Answer must be at most ${MAX_ANSWER} characters` };
  }

  if (topic !== undefined && typeof topic !== "string") {
    return { ok: false, error: "Topic must be a string" };
  }
  const cleanTopic = topic?.trim() ?? "";
  if (cleanTopic.length > MAX_TOPIC) {
    return { ok: false, error: `Topic must be at most ${MAX_TOPIC} characters` };
  }

  return {
    ok: true,
    card: { question: question.trim(), answer: answer.trim(), topic: cleanTopic },
  };
}

// PUT replaces every field, so `known` must be a real boolean on top of the card checks.
export function validateCardUpdate(body: unknown): UpdateResult {
  const result = validateCard(body);
  if (!result.ok) return result;

  const { known } = body as Record<string, unknown>;
  if (typeof known !== "boolean") {
    return { ok: false, error: "Known must be true or false" };
  }

  return { ok: true, card: { ...result.card, known } };
}
