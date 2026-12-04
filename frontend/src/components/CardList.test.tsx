import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig } from "swr";
import { afterEach, describe, expect, it, vi } from "vitest";
import CardList from "./CardList";

afterEach(() => vi.unstubAllGlobals());

function renderList(filter?: "all" | "learning" | "mastered") {
  // fresh SWR cache per test, no automatic retries
  return render(
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false, dedupingInterval: 0 }}>
      <CardList filter={filter} />
    </SWRConfig>,
  );
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const card = { id: "1", question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "web", known: false };

describe("CardList", () => {
  it("shows a loading state while the cards are being fetched", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    renderList();
    expect(screen.getByText(/loading your cards/i)).toBeTruthy();
  });

  it("shows an empty state when there are no cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [])));
    renderList();
    expect(await screen.findByText(/no cards yet/i)).toBeTruthy();
  });

  it("shows the cards when there are some", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [card])));
    renderList();
    expect(await screen.findByText("What is CORS?")).toBeTruthy();
    expect(screen.queryByText(/no cards yet/i)).toBeNull();
  });

  it("shows an error state when the backend cannot be reached, and retries", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(json(200, [card]));
    vi.stubGlobal("fetch", fetchMock);
    renderList();

    expect((await screen.findByRole("alert")).textContent).toMatch(/could not load/i);
    expect(screen.queryByText(/no cards yet/i)).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText("What is CORS?")).toBeTruthy();
  });

  it("shows the API's error message when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(401, { error: "Not logged in" })));
    renderList();
    expect((await screen.findByRole("alert")).textContent).toMatch(/not logged in/i);
  });

  it("refreshes the list with the new values after a card is changed", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(200, [card])) // first load
      .mockResolvedValueOnce(json(200, { ...card, known: true })) // the PUT
      .mockResolvedValueOnce(json(200, [{ ...card, known: true }])); // reload after the PUT
    vi.stubGlobal("fetch", fetchMock);
    renderList();

    const checkbox = (await screen.findByRole("checkbox", { name: /known/i })) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    await userEvent.click(checkbox);

    await waitFor(() => {
      expect((screen.getByRole("checkbox", { name: /known/i }) as HTMLInputElement).checked).toBe(true);
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("CardList filters", () => {
  const learning = { ...card, id: "1", question: "Still learning this" };
  const mastered = { ...card, id: "2", question: "Already know this", known: true };

  it("shows only cards that are not known in the learning view", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [learning, mastered])));
    renderList("learning");
    expect(await screen.findByText("Still learning this")).toBeTruthy();
    expect(screen.queryByText("Already know this")).toBeNull();
  });

  it("shows only known cards in the mastered view", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [learning, mastered])));
    renderList("mastered");
    expect(await screen.findByText("Already know this")).toBeTruthy();
    expect(screen.queryByText("Still learning this")).toBeNull();
  });

  it("shows every card in the default view", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [learning, mastered])));
    renderList();
    expect(await screen.findByText("Still learning this")).toBeTruthy();
    expect(screen.getByText("Already know this")).toBeTruthy();
  });

  it("has its own empty message in each view", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [mastered])));
    renderList("learning");
    expect(await screen.findByText(/nothing to learn right now/i)).toBeTruthy();
  });

  it("has an empty message for the mastered view when no card is known", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [learning])));
    renderList("mastered");
    expect(await screen.findByText(/no mastered cards yet/i)).toBeTruthy();
  });

  it("moves a card out of the learning view when it is marked as known", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(200, [learning])) // first load
      .mockResolvedValueOnce(json(200, { ...learning, known: true })) // the PUT
      .mockResolvedValueOnce(json(200, [{ ...learning, known: true }])); // reload after the PUT
    vi.stubGlobal("fetch", fetchMock);
    renderList("learning");

    await userEvent.click(await screen.findByRole("checkbox", { name: /known/i }));

    expect(await screen.findByText(/nothing to learn right now/i)).toBeTruthy();
    expect(screen.queryByText("Still learning this")).toBeNull();
  });
});

describe("CardList delete", () => {
  it("removes a card from the list after it is deleted", async () => {
    const other = { ...card, id: "2", question: "Another card" };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(200, [card, other])) // first load
      .mockResolvedValueOnce(new Response(null, { status: 204 })) // the DELETE
      .mockResolvedValueOnce(json(200, [other])); // reload after the DELETE
    vi.stubGlobal("fetch", fetchMock);
    renderList();

    expect(await screen.findByText("What is CORS?")).toBeTruthy();
    await userEvent.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    await userEvent.click(screen.getByRole("button", { name: /yes, delete/i }));

    await waitFor(() => expect(screen.queryByText("What is CORS?")).toBeNull());
    expect(screen.getByText("Another card")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
