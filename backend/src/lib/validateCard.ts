import type { Result } from "../types.js";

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
