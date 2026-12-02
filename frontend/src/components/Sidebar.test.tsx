import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Sidebar from "./Sidebar";

function stubCards(known: boolean[]) {
  const cards = known.map((isKnown, index) => ({
    id: String(index),
    question: `Q${index}`,
    answer: `A${index}`,
    topic: "",
    known: isKnown,
  }));
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify(cards), { status: 200, headers: { "Content-Type": "application/json" } }),
    ),
  );
}

function renderSidebar(path = "/new", onLogout = vi.fn()) {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <MemoryRouter initialEntries={[path]}>
        <Sidebar onLogout={onLogout} />
      </MemoryRouter>
    </SWRConfig>,
  );
  return onLogout;
}

beforeEach(() => stubCards([]));
afterEach(() => vi.unstubAllGlobals());

describe("Sidebar", () => {
  it("links to every page", () => {
    renderSidebar();
    const links: [RegExp, string][] = [
      [/new cards/i, "/new"],
      [/learning/i, "/learning"],
      [/mastered/i, "/mastered"],
      [/progress/i, "/progress"],
      [/profile/i, "/profile"],
    ];
    for (const [name, href] of links) {
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
    }
  });

  it("marks only the current page as active", () => {
    renderSidebar("/progress");
    expect(screen.getByRole("link", { name: /progress/i }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /learning/i }).getAttribute("aria-current")).toBeNull();
  });

  it("calls onLogout when Log out is clicked", async () => {
    const onLogout = renderSidebar();
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));
    expect(onLogout).toHaveBeenCalledOnce();
  });

  it("shows how many cards are in Learning and Mastered", async () => {
    stubCards([true, false, false]);
    renderSidebar();
    expect((await screen.findByRole("link", { name: /learning/i })).textContent).toMatch(/2/);
    expect(screen.getByRole("link", { name: /mastered/i }).textContent).toMatch(/1/);
  });

  it("shows no counts while the cards are not loaded", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    renderSidebar();
    expect(screen.getByRole("link", { name: /learning/i }).textContent).toBe("Learning");
  });
});
