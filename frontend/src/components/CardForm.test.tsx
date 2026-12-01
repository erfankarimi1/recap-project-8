import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import CardForm from "./CardForm";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("CardForm", () => {
  it("shows the error message when the API answers 400", async () => {
    stubFetch(400, { error: "Question is required" });
    render(<CardForm onCreated={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(/answer/i), "An answer");
    await userEvent.click(screen.getByRole("button", { name: /add card/i }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/question is required/i);
  });

  it("sends the card, clears the form and calls onCreated on success", async () => {
    const fetchMock = stubFetch(201, { id: "1", question: "Q", answer: "A", topic: "", known: false });
    const onCreated = vi.fn();
    render(<CardForm onCreated={onCreated} />);

    await userEvent.type(screen.getByLabelText(/question/i), "Q");
    await userEvent.type(screen.getByLabelText(/answer/i), "A");
    await userEvent.click(screen.getByRole("button", { name: /add card/i }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/cards",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ question: "Q", answer: "A", topic: "" }) }),
    );
    expect((screen.getByLabelText(/question/i) as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
