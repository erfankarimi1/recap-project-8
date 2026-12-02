import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import CardItem from "./CardItem";
import type { Card } from "../types/types";

afterEach(() => vi.unstubAllGlobals());

const card: Card = { id: "abc", question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "web", known: false };

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function lastRequest(fetchMock: ReturnType<typeof vi.fn>) {
  const [url, init] = fetchMock.mock.calls[0];
  return { url, method: init.method, body: JSON.parse(init.body) };
}

describe("CardItem", () => {
  it("shows the question and topic, and hides the answer until the card is clicked", async () => {
    render(<CardItem card={card} onChanged={vi.fn()} />);
    expect(screen.getByText("What is CORS?")).toBeTruthy();
    expect(screen.getByText("web")).toBeTruthy();

    // the answer is in the page for the flip animation, but hidden from view and screen readers
    const answer = screen.getByText("Cross-Origin Resource Sharing");
    expect(answer.closest("[aria-hidden]")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("button", { name: /show answer/i }).getAttribute("aria-expanded")).toBe("false");

    await userEvent.click(screen.getByRole("button", { name: /show answer/i }));

    expect(answer.closest("[aria-hidden]")?.getAttribute("aria-hidden")).toBe("false");
    expect(screen.getByRole("button", { name: /show question/i }).getAttribute("aria-expanded")).toBe("true");
  });

  it("flips back to the question on a second click", async () => {
    render(<CardItem card={card} onChanged={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: /show answer/i }));
    await userEvent.click(screen.getByRole("button", { name: /show question/i }));
    expect(screen.getByRole("button", { name: /show answer/i }).getAttribute("aria-expanded")).toBe("false");
  });

  it("does not flip when Known, Edit or Delete is used", async () => {
    stubFetch(200, { ...card, known: true });
    render(<CardItem card={card} onChanged={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    await userEvent.click(screen.getByRole("button", { name: /^cancel$/i }));
    expect(screen.getByRole("button", { name: /show answer/i }).getAttribute("aria-expanded")).toBe("false");
  });

  it("marks the card as known by sending the current text with known: true", async () => {
    const fetchMock = stubFetch(200, { ...card, known: true });
    const onChanged = vi.fn();
    render(<CardItem card={card} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("checkbox", { name: /known/i }));

    await waitFor(() => expect(onChanged).toHaveBeenCalledOnce());
    expect(lastRequest(fetchMock)).toEqual({
      url: "/api/cards/abc",
      method: "PUT",
      body: { question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "web", known: true },
    });
  });

  it("marks a known card as not known again", async () => {
    const fetchMock = stubFetch(200, { ...card, known: false });
    render(<CardItem card={{ ...card, known: true }} onChanged={vi.fn()} />);

    const checkbox = screen.getByRole("checkbox", { name: /known/i }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    await userEvent.click(checkbox);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    expect(lastRequest(fetchMock).body.known).toBe(false);
  });

  it("edits question, answer and topic and keeps the known value", async () => {
    const fetchMock = stubFetch(200, card);
    const onChanged = vi.fn();
    render(<CardItem card={{ ...card, known: true }} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: /edit/i }));
    const question = screen.getByLabelText(/question/i);
    await userEvent.clear(question);
    await userEvent.type(question, "New question");
    const topic = screen.getByLabelText(/topic/i);
    await userEvent.clear(topic);
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => expect(onChanged).toHaveBeenCalledOnce());
    expect(lastRequest(fetchMock).body).toEqual({
      question: "New question",
      answer: "Cross-Origin Resource Sharing",
      topic: "",
      known: true,
    });
    expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
  });

  it("shows the API's message in the edit form when it answers 400", async () => {
    stubFetch(400, { error: "Question is required" });
    render(<CardItem card={card} onChanged={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: /edit/i }));
    await userEvent.clear(screen.getByLabelText(/question/i));
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/question is required/i);
    expect(screen.getByRole("button", { name: /save/i })).toBeTruthy();
  });

  it("discards the changes on cancel and sends nothing", async () => {
    const fetchMock = stubFetch(200, card);
    render(<CardItem card={card} onChanged={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: /edit/i }));
    await userEvent.type(screen.getByLabelText(/question/i), " more");
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.getByText("What is CORS?")).toBeTruthy();
    expect(screen.queryByLabelText(/question/i)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows an error when marking as known fails", async () => {
    stubFetch(404, { error: "Card not found" });
    render(<CardItem card={card} onChanged={vi.fn()} />);

    await userEvent.click(screen.getByRole("checkbox", { name: /known/i }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/card not found/i);
  });
});

describe("CardItem delete", () => {
  // A real 204 has no body at all.
  function stubDelete(response: Response) {
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("asks for confirmation before deleting and sends nothing yet", async () => {
    const fetchMock = stubDelete(new Response(null, { status: 204 }));
    render(<CardItem card={card} onChanged={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));

    expect(screen.getByText(/delete this card\?/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /yes, delete/i })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the card and sends nothing when the confirmation is cancelled", async () => {
    const fetchMock = stubDelete(new Response(null, { status: 204 }));
    const onChanged = vi.fn();
    render(<CardItem card={card} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.queryByText(/delete this card\?/i)).toBeNull();
    expect(screen.getByText("What is CORS?")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("sends DELETE /api/cards/:id when confirmed and refreshes the list", async () => {
    const fetchMock = stubDelete(new Response(null, { status: 204 }));
    const onChanged = vi.fn();
    render(<CardItem card={card} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    await userEvent.click(screen.getByRole("button", { name: /yes, delete/i }));

    await waitFor(() => expect(onChanged).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledWith("/api/cards/abc", expect.objectContaining({ method: "DELETE" }));
  });

  it("shows the API's message and keeps the card when the delete fails", async () => {
    stubDelete(new Response(JSON.stringify({ error: "Card not found" }), { status: 404, headers: { "Content-Type": "application/json" } }));
    const onChanged = vi.fn();
    render(<CardItem card={card} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    await userEvent.click(screen.getByRole("button", { name: /yes, delete/i }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/card not found/i);
    expect(onChanged).not.toHaveBeenCalled();
    expect(screen.getByText("What is CORS?")).toBeTruthy();
  });
});
