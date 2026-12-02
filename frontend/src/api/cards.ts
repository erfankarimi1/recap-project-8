import type { Card, NewCard } from "../types/types";

// Turns a non-2xx response into an Error carrying the API's { error } message.
async function failure(response: Response): Promise<Error> {
  try {
    const body = await response.json();
    if (typeof body?.error === "string") return new Error(body.error);
  } catch {
    // not JSON: fall through to the generic message
  }
  return new Error(`Request failed (${response.status})`);
}

export async function fetchCards(url: string): Promise<Card[]> {
  const response = await fetch(url);
  if (!response.ok) throw await failure(response);
  return response.json();
}

export async function createCard(card: NewCard): Promise<Card> {
  const response = await fetch("/api/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(card),
  });
  if (!response.ok) throw await failure(response);
  return response.json();
}

// DELETE answers 204 without a body, so there is nothing to parse.
export async function deleteCard(id: string): Promise<void> {
  const response = await fetch(`/api/cards/${id}`, { method: "DELETE" });
  if (!response.ok) throw await failure(response);
}

// PUT replaces all four fields, so a "known" checkbox sends the current text too.
export async function updateCard(id: string, card: Omit<Card, "id">): Promise<Card> {
  const response = await fetch(`/api/cards/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(card),
  });
  if (!response.ok) throw await failure(response);
  return response.json();
}
