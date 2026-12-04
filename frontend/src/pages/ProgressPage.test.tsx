import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig, useSWRConfig } from "swr";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProgressPage from "./ProgressPage";
import { CARDS_KEY } from "../hooks/useCards";

afterEach(() => vi.unstubAllGlobals());

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function cards(known: boolean[]) {
  return known.map((isKnown, index) => ({ id: String(index), question: `Q${index}`, answer: `A${index}`, topic: "", known: isKnown }));
}

// Reads the number that belongs to a label, e.g. "Learning" -> "3".
function stat(label: string) {
  return screen.getByText(label).parentElement?.textContent?.replace(label, "");
}

function Refresh() {
  const { mutate } = useSWRConfig();
  return <button onClick={() => mutate(CARDS_KEY)}>refresh</button>;
}

function renderPage() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false, dedupingInterval: 0 }}>
      <ProgressPage />
      <Refresh />
    </SWRConfig>,
  );
}

describe("ProgressPage", () => {
  it("shows the total, learning and mastered counts and a percentage bar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, cards([true, false, false, false]))));
    renderPage();

    const bar = await screen.findByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("25");
    expect(screen.getByText("25%")).toBeTruthy();
    expect(stat("Total")).toBe("4");
    expect(stat("Learning")).toBe("3");
    expect(stat("Mastered")).toBe("1");
  });

  it("shows 0% without errors when there are no cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, [])));
    renderPage();

    expect((await screen.findByRole("progressbar")).getAttribute("aria-valuenow")).toBe("0");
    expect(screen.getByText("0%")).toBeTruthy();
    expect(stat("Total")).toBe("0");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("updates when a card is added or its known value changes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(200, cards([false, false])))
      .mockResolvedValueOnce(json(200, cards([true, false, false])));
    vi.stubGlobal("fetch", fetchMock);
    renderPage();

    expect(await screen.findByText("0%")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /refresh/i }));

    expect(await screen.findByText("33%")).toBeTruthy();
    expect(stat("Total")).toBe("3");
  });

  it("shows a loading state while the cards are fetched", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    renderPage();
    expect(screen.getByText(/loading your progress/i)).toBeTruthy();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("shows an error with a retry when the cards cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(json(200, cards([true]))),
    );
    renderPage();

    expect((await screen.findByRole("alert")).textContent).toMatch(/could not load/i);
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect((await screen.findByRole("progressbar")).getAttribute("aria-valuenow")).toBe("100");
  });
});
